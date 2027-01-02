'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function MarbleMachine({
  label,
  children,
  onTouch,
  running = true,
  movable = true,
  marbles = 9,
  radius = 12,
  gravity = 15,
  bounce = 30,
  gap = 1300,
  lift = 260,
}: MarbleMachineProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ running, movable, gravity, bounce, gap, lift });
  const machine = useRef<ReturnType<typeof createMachine>>(null);
  const told = useRef(onTouch);

  useEffect(() => {
    live.current = { running, movable, gravity, bounce, gap, lift };
    told.current = onTouch;
    machine.current?.wake();
  }, [running, movable, gravity, bounce, gap, lift, onTouch]);

  useEffect(() => {
    const made = createMachine(root.current!, [marbles, radius], () => live.current, (touch) => told.current?.(touch));
    machine.current = made;
    return () => made.stop();
  }, [marbles, radius]);

  return (
    <div ref={root} className="marbles" role="group" aria-label={label} data-movable={movable || undefined}>
      <style href="marble-machine" precedence="component">{css}</style>
      <canvas className="marbles-under" aria-hidden="true" />
      {children}
      <canvas className="marbles-over" aria-hidden="true" />
    </div>
  );
}

export type MarbleTouch = { part: HTMLElement; along: number; power: number; landed: boolean };

export type MarbleMachineProps = {
  label: string;
  children: ReactNode;
  onTouch?: (touch: MarbleTouch) => void;
  running?: boolean;
  movable?: boolean;
  marbles?: number;
  radius?: number;
  gravity?: number;
  bounce?: number;
  gap?: number;
  lift?: number;
};

type Settings = { running: boolean; movable: boolean; gravity: number; bounce: number; gap: number; lift: number };
type Part = { element: HTMLElement; x: number; y: number; wide: number; tall: number; round: number; turn: number; cos: number; sin: number; dx: number; dy: number; vx: number; vy: number };
type Marble = { x: number; y: number; vx: number; vy: number; turn: number; colour: number; lifted: boolean; low: boolean; on: Part | null; along: number; felt: Map<HTMLElement, number>; still: number; markX: number; markY: number; stuck: number; ghost: number };

function createMachine(root: HTMLElement, [many, R]: [number, number], read: () => Settings, tell: (touch: MarbleTouch) => void) {
  const [under, over] = root.querySelectorAll(':scope > canvas') as unknown as [HTMLCanvasElement, HTMLCanvasElement];
  const [low, high] = [under.getContext('2d')!, over.getContext('2d')!];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const rate = 240;
  const top = R + 16;
  let [width, height, ratio] = [0, 0, 1];
  let parts: Part[] = [];
  let sprites: [HTMLCanvasElement, HTMLCanvasElement][] = [];
  let iron = '';
  let time = 0;
  let released = -Infinity;
  let spare = 0;
  let seen = true;
  let frame = 0;
  let last = 0;
  let grip: { part: Part; pointer: number; x: number; y: number; dx: number; dy: number; moved: boolean } | null = null;
  const moves = new Map<HTMLElement, [number, number]>();
  const all: Marble[] = Array.from({ length: many }, (_, n) => ({
    x: 0, y: 0, vx: 0, vy: 0, turn: 0, colour: n, lifted: true, low: false, on: null, along: 0, felt: new Map(), still: 0, markX: 0, markY: 0, stuck: 0, ghost: 0,
  }));

  const liftX = () => width - R - 12;
  const wallX = () => width - R * 2 - 22;
  const floorAt = (x: number) => height - 30 + (x / width) * 12;

  function measure() {
    parts = [...root.children]
      .filter((each): each is HTMLElement => each instanceof HTMLElement && each.tagName !== 'CANVAS' && each.tagName !== 'STYLE' && each.dataset.through === undefined)
      .map((element) => {
        const style = getComputedStyle(element);
        const [wide, tall] = [element.offsetWidth, element.offsetHeight];
        const turn = ((parseFloat(style.rotate) || 0) * Math.PI) / 180;
        const corner = parseFloat(style.borderTopLeftRadius) || 0;
        const round = Math.min(wide / 2, tall / 2, style.borderTopLeftRadius.includes('%') ? (corner * Math.min(wide, tall)) / 100 : corner);
        const [dx, dy] = moves.get(element) ?? [0, 0];
        const before = parts.find((part) => part.element === element);
        return Object.assign(before ?? { vx: 0, vy: 0 }, { element, wide, tall, turn, round, cos: Math.cos(turn), sin: Math.sin(turn), dx, dy, x: element.offsetLeft + wide / 2 + dx, y: element.offsetTop + tall / 2 + dy }) as Part;
      });
  }

  function meet(marble: Marble, part: Part) {
    const [px, py] = [marble.x - part.x, marble.y - part.y];
    const reach = part.wide / 2 + part.tall / 2 + R;
    if (Math.abs(px) > reach || Math.abs(py) > reach) return false;
    const [lx, ly] = [px * part.cos + py * part.sin, py * part.cos - px * part.sin];
    const [qx, qy] = [Math.abs(lx) - part.wide / 2 + part.round, Math.abs(ly) - part.tall / 2 + part.round];
    const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const deep = R + part.round - outside - Math.min(Math.max(qx, qy), 0);
    if (deep <= 0) return false;
    let [nx, ny] = outside > 0 ? [Math.max(qx, 0) / outside, Math.max(qy, 0) / outside] : qx > qy ? [1, 0] : [0, 1];
    nx *= lx < 0 ? -1 : 1;
    ny *= ly < 0 ? -1 : 1;
    [nx, ny] = [nx * part.cos - ny * part.sin, nx * part.sin + ny * part.cos];
    marble.x += nx * deep;
    marble.y += ny * deep;
    const into = (marble.vx - part.vx) * nx + (marble.vy - part.vy) * ny;
    if (into < 0) {
      const back = into < -70 ? 1 + read().bounce / 100 : 1;
      marble.vx -= nx * into * back;
      marble.vy -= ny * into * back;
    }
    const along = Math.min(1, Math.max(0, lx / part.wide + 1 / 2));
    const landed = time - (marble.felt.get(part.element) ?? -Infinity) > 0.25;
    const power = Math.min(1, Math.max(0, -into) / 560);
    marble.felt.set(part.element, time);
    if (landed || marble.on !== part || Math.abs(along - marble.along) > 0.02) {
      marble.on = part;
      marble.along = along;
      tell({ part: part.element, along, power, landed });
      part.element.dispatchEvent(new CustomEvent('marble', { bubbles: true, detail: { along, power, landed } }));
    }
    return true;
  }

  function home(marble: Marble) {
    Object.assign(marble, { lifted: true, low: false, vx: 0, vy: 0, on: null, stuck: 0, still: 0, ghost: 0, y: Math.max(marble.y, height - 40) });
  }

  function step(s: number) {
    const { running, gravity, gap, lift } = read();
    time += s;
    let ceiling = top;
    for (const marble of all.filter(({ lifted }) => lifted).sort((a, b) => a.y - b.y)) {
      marble.y = Math.max(ceiling, marble.y - lift * s);
      marble.x += (liftX() - marble.x) * Math.min(1, s * 14);
      ceiling = marble.y + R * 2 + 4;
      if (!running || marble.y > top + 0.5 || (time - released) * 1000 < gap) continue;
      released = time;
      Object.assign(marble, { lifted: false, vx: -105 - 50 * ((marble.colour * 0.37 + time) % 1), vy: 0, markX: marble.x, markY: marble.y });
    }

    for (const marble of all) {
      if (marble.lifted) continue;
      if (!running) marble.low = true;
      marble.vy += gravity * 100 * s;
      marble.x += marble.vx * s;
      marble.y += marble.vy * s;
      if (marble.ghost <= 0 && !marble.low) for (const part of parts) if (meet(marble, part)) marble.vx *= 1 - 0.5 * s;
      marble.ghost -= s;
      const spout = top + R + 1 + (width - marble.x) * 0.06;
      if (marble.x > wallX() - R * 3 && marble.y < top + R * 2 && marble.y > spout - R) {
        marble.y = spout - R;
        marble.vy = Math.min(0, marble.vy);
      }
      const floor = floorAt(marble.x) - R;
      if (marble.y > floor) {
        marble.y = floor;
        marble.low = true;
        marble.vy *= marble.vy > 90 ? -0.26 : 0;
        marble.vx += (270 - marble.vx) * Math.min(1, s * 1.4);
      }
      if (marble.x < R + 2) {
        marble.x = R + 2;
        marble.vx = Math.abs(marble.vx) * 0.5;
      }
      const shut = wallX() - R;
      if (marble.x > shut && marble.y > top + R * 2 && marble.y < height - 30 - R * 3) {
        marble.x = shut;
        marble.vx = -Math.abs(marble.vx) * 0.4;
      }
      if (marble.x > wallX() && marble.y > height / 2) home(marble);
      marble.turn += (marble.vx / R) * s;
      marble.still += s;
      if (marble.still > 0.7) {
        const far = Math.hypot(marble.x - marble.markX, marble.y - marble.markY);
        Object.assign(marble, { still: 0, markX: marble.x, markY: marble.y, stuck: far > R * 1.5 ? 0 : marble.stuck + 1 });
        if (marble.stuck > 1) marble.ghost = 1.2;
        else if (marble.stuck) {
          marble.vx += (marble.stuck % 2 ? 1 : -1) * 110;
          marble.vy -= 190;
        }
      }
    }

    for (let i = 0; i < many; i++) {
      for (let j = i + 1; j < many; j++) {
        const [a, b] = [all[i]!, all[j]!];
        if (a.lifted || b.lifted) continue;
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const far = Math.hypot(dx, dy);
        if (far >= R * 2 || !far) continue;
        const [nx, ny, deep] = [dx / far, dy / far, R - far / 2];
        a.x -= nx * deep;
        a.y -= ny * deep;
        b.x += nx * deep;
        b.y += ny * deep;
        const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (into >= 0) continue;
        const push = into * 0.9;
        a.vx += nx * push;
        a.vy += ny * push;
        b.vx -= nx * push;
        b.vy -= ny * push;
      }
    }
  }

  function blow(colour: string): [HTMLCanvasElement, HTMLCanvasElement] {
    const make = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.ceil((R * 2 + 2) * ratio);
      const pen = canvas.getContext('2d')!;
      pen.scale(ratio, ratio);
      pen.translate(R + 1, R + 1);
      pen.beginPath();
      pen.arc(0, 0, R, 0, 7);
      pen.clip();
      return [canvas, pen] as const;
    };
    const glow = (pen: CanvasRenderingContext2D, x: number, y: number, from: number, to: number, stops: [number, string][]) => {
      const fill = pen.createRadialGradient(x, y, from, x, y, to);
      for (const [at, tone] of stops) fill.addColorStop(at, tone);
      pen.fillStyle = fill;
      pen.fillRect(-R, -R, R * 2, R * 2);
    };
    const [swirl, a] = make();
    glow(a, 0, 0, 0, R, [[0, `color-mix(in srgb, ${colour}, white 30%)`], [0.72, colour], [1, `color-mix(in srgb, ${colour}, black 36%)`]]);
    a.lineCap = 'round';
    for (const [turn, tint, thick] of [[0.4, `color-mix(in srgb, ${colour}, white 78%)`, 0.34], [0.86, `color-mix(in srgb, ${colour}, white 44%)`, 0.16]] as const) {
      a.save();
      a.rotate(turn);
      a.strokeStyle = tint;
      a.lineWidth = R * thick;
      a.beginPath();
      a.moveTo(-R * 0.86, -R * 0.12);
      a.bezierCurveTo(-R * 0.3, -R * 0.75, R * 0.3, R * 0.75, R * 0.86, R * 0.12);
      a.stroke();
      a.restore();
    }
    const [gloss, b] = make();
    glow(b, 0, 0, R * 0.3, R, [[0, 'rgb(0 0 0 / 0)'], [0.72, 'rgb(0 0 0 / 0.07)'], [1, 'rgb(0 0 0 / 0.5)']]);
    glow(b, R * 0.42, R * 0.5, 0, R * 0.62, [[0, 'rgb(255 255 255 / 0.42)'], [1, 'rgb(255 255 255 / 0)']]);
    b.fillStyle = 'rgb(255 255 255 / 0.95)';
    b.beginPath();
    b.ellipse(-R * 0.36, -R * 0.44, R * 0.26, R * 0.16, -0.7, 0, 7);
    b.fill();
    return [swirl, gloss];
  }

  function glass(pen: CanvasRenderingContext2D, { x, y, turn, colour }: Marble) {
    const [swirl, gloss] = sprites[colour % sprites.length]!;
    const size = R * 2 + 2;
    pen.save();
    pen.translate(x, y);
    pen.save();
    pen.rotate(turn);
    pen.drawImage(swirl, -size / 2, -size / 2, size, size);
    pen.restore();
    pen.drawImage(gloss, -size / 2, -size / 2, size, size);
    pen.restore();
  }

  function draw() {
    if (!width || !sprites.length) return;
    for (const pen of [low, high]) {
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, width, height);
    }
    low.lineCap = 'round';
    for (const [thick, tone] of [[R * 2 + 12, iron], [R * 2 + 4, `color-mix(in srgb, ${iron}, white 15%)`]] as const) {
      low.strokeStyle = tone;
      low.lineWidth = thick;
      low.beginPath();
      low.moveTo(liftX(), top);
      low.lineTo(liftX(), height + 40);
      low.stroke();
    }
    low.fillStyle = `color-mix(in srgb, ${iron}, white 36%)`;
    const pitch = R * 2.6;
    for (let y = height - ((time * read().lift) % pitch); y > top; y -= pitch) low.fillRect(liftX() - 3, y, 6, 2);
    low.fillStyle = iron;
    low.beginPath();
    low.moveTo(0, floorAt(0));
    low.lineTo(wallX() + 4, floorAt(wallX()));
    low.lineTo(wallX() + 4, height);
    low.lineTo(0, height);
    low.fill();
    low.strokeStyle = iron;
    low.lineWidth = 7;
    low.beginPath();
    low.moveTo(wallX() - R * 3, top + R + 5 + (width - wallX() + R * 3) * 0.06);
    low.lineTo(liftX() - R, top + R + 4 + R * 0.18);
    low.stroke();
    for (const marble of all) {
      if (marble.lifted) {
        glass(low, marble);
        continue;
      }
      high.fillStyle = 'rgb(20 8 0 / 0.17)';
      for (const grow of [0.8, 1.05]) {
        high.beginPath();
        high.arc(marble.x + R * 0.3, marble.y + R * 0.66, R * grow, 0, 7);
        high.fill();
      }
      high.globalAlpha = marble.ghost > 0 ? 0.5 : 1;
      glass(high, marble);
      high.globalAlpha = 1;
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.034));
    last = now;
    for (spare += seconds * rate; spare >= 1; spare--) step(1 / rate);
    for (const part of parts) if (grip?.part !== part) [part.vx, part.vy] = [0, 0];
    draw();
    const waiting = all.filter(({ lifted }) => lifted).sort((a, b) => a.y - b.y);
    const packed = waiting.length === many && waiting.every(({ y }, n) => y < top + n * (R * 2 + 4) + 1);
    frame = seen && !calm.matches && !(packed && !read().running) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !width || !seen || calm.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function dress() {
    const style = getComputedStyle(root);
    iron = style.getPropertyValue('--iron').trim();
    sprites = style.getPropertyValue('--glass').trim().split(/\s*,\s*/).map(blow);
  }

  function fit() {
    const first = !width;
    [width, height, ratio] = [root.clientWidth, root.clientHeight, Math.min(2, devicePixelRatio || 1)];
    if (!width || !height) return;
    for (const canvas of [under, over]) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    dress();
    measure();
    if (first) {
      all.forEach((marble, n) => Object.assign(marble, { x: liftX(), y: top + n * (R * 2 + 4) }));
      for (let n = 0; n < rate * 6; n++) step(1 / rate);
    }
    draw();
    wake();
  }

  const stays = 'input[type=range], [role=slider], select, textarea, [data-stays]';
  root.addEventListener('pointerdown', (event) => {
    const target = event.target as Element;
    const part = parts.find(({ element }) => element.contains(target));
    if (!part || event.button !== 0 || !read().movable || target.closest(stays)) return;
    grip = { part, pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: part.dx, dy: part.dy, moved: false };
  }, listen);
  root.addEventListener('pointermove', (event) => {
    if (event.pointerId !== grip?.pointer) return;
    const { part } = grip;
    const [mx, my] = [event.clientX - grip.x, event.clientY - grip.y];
    if (!grip.moved) {
      if (Math.hypot(mx, my) < 7) return;
      grip.moved = true;
      root.setPointerCapture(event.pointerId);
      part.element.toggleAttribute('data-held', true);
    }
    place(part, grip.dx + mx, grip.dy + my);
  }, listen);
  const drop = (event: PointerEvent) => {
    if (event.pointerId !== grip?.pointer) return;
    const { part, moved } = grip;
    grip = null;
    if (!moved) return;
    part.element.toggleAttribute('data-held', false);
    root.addEventListener('click', (click) => {
      click.stopPropagation();
      click.preventDefault();
    }, { capture: true, once: true });
    setTimeout(() => root.dispatchEvent(new MouseEvent('click')));
  };
  root.addEventListener('pointerup', drop, listen);
  root.addEventListener('pointercancel', drop, listen);
  root.addEventListener('keydown', (event) => {
    const ways: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
    const way = ways[event.key];
    const part = parts.find(({ element }) => element.contains(event.target as Element));
    if (!way || !part || !event.altKey || !read().movable) return;
    event.preventDefault();
    place(part, part.dx + way[0], part.dy + way[1]);
  }, listen);

  function place(part: Part, dx: number, dy: number) {
    const [homeX, homeY] = [part.x - part.dx, part.y - part.dy];
    const lean = Math.abs(part.sin) * part.wide * 0.5 + part.tall / 2;
    const x = Math.max(part.wide / 2 + 4, Math.min(wallX() - part.wide / 2 - 6, homeX + dx));
    const y = Math.max(lean, Math.min(floorAt(x) - lean - R * 2 - 8, homeY + dy));
    part.vx = Math.max(-600, Math.min(600, (x - part.x) * 60));
    part.vy = Math.max(-600, Math.min(600, (y - part.y) * 60));
    Object.assign(part, { x, y, dx: x - homeX, dy: y - homeY });
    moves.set(part.element, [part.dx, part.dy]);
    part.element.style.translate = `${part.dx.toFixed(1)}px ${part.dy.toFixed(1)}px`;
    wake();
  }

  const resized = new ResizeObserver(fit);
  const watch = () => {
    resized.disconnect();
    resized.observe(root);
    for (const child of root.children) if (child.tagName !== 'CANVAS') resized.observe(child);
  };
  const grown = new MutationObserver(watch);
  const visible = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    wake();
  });
  fit();
  watch();
  grown.observe(root, { childList: true });
  visible.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      for (const each of [resized, grown, visible]) each.disconnect();
      quit.abort();
    },
  };
}

const css = `
.marbles {
  --iron: #17233f;
  --glass: #e03c31, #2f7fc4, #f3ecd9, #2b2d33, #7a3b72;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.marbles > canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.marbles > .marbles-over {
  z-index: 3;
}
:where(.marbles > :not(canvas)) {
  position: absolute;
  z-index: 1;
}
.marbles[data-movable] > :not(canvas, [data-through]) {
  cursor: grab;
  touch-action: none;
}
.marbles > [data-held] {
  z-index: 2;
  cursor: grabbing;
  filter: drop-shadow(0 16px 12px rgb(20 8 0 / 0.34));
}
`;
