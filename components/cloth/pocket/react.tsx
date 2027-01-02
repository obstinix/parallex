'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function Pocket({
  label,
  cards,
  onOut,
  peek = 44,
  rise = 52,
  bulge = 70,
  stiffness = 210,
  damping = 17,
}: PocketProps) {
  const [out, setOut] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ peek, rise, bulge, stiffness, damping });
  const pocket = useRef<ReturnType<typeof createPocket>>(null);
  const told = useRef(onOut);

  useEffect(() => {
    live.current = { peek, rise, bulge, stiffness, damping };
    told.current = onOut;
    pocket.current?.wake();
  }, [peek, rise, bulge, stiffness, damping, onOut]);

  useEffect(() => {
    const made = createPocket(root.current!, () => live.current, (ids) => {
      setOut(ids);
      told.current?.(ids);
    });
    pocket.current = made;
    return () => made.stop();
  }, [cards.length]);

  return (
    <div ref={root} className="pocket">
      <style href="pocket" precedence="component">{css}</style>
      <canvas className="pocket-back" aria-hidden="true" />
      <ul aria-label={label}>
        {cards.map(({ id, name, width, height, content }) => (
          <li key={id} className="pocket-card" data-id={id} style={{ width, height } as CSSProperties}>
            <div aria-hidden="true">{content}</div>
            <button type="button" aria-label={name} aria-pressed={out.includes(id)} />
          </li>
        ))}
      </ul>
      <canvas className="pocket-front" aria-hidden="true" />
    </div>
  );
}

export type PocketCard = { id: string; name: string; width: number; height: number; content: ReactNode };

export type PocketProps = {
  label: string;
  cards: PocketCard[];
  onOut?: (ids: string[]) => void;
  peek?: number;
  rise?: number;
  bulge?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { peek: number; rise: number; bulge: number; stiffness: number; damping: number };
type Phase = 'in' | 'leaving' | 'out' | 'entering';
type Card = {
  element: HTMLElement;
  id: string;
  wide: number;
  tall: number;
  phase: Phase;
  at: [x: number, y: number, turn: number];
  speed: [x: number, y: number, turn: number];
  spot: [x: number, y: number] | null;
};

function createPocket(root: HTMLElement, read: () => Settings, tell: (ids: string[]) => void) {
  const [back, front] = root.querySelectorAll('canvas') as unknown as [HTMLCanvasElement, HTMLCanvasElement];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const cards: Card[] = [...root.querySelectorAll<HTMLElement>('.pocket-card')].map((element) => ({
    element,
    id: element.dataset.id!,
    wide: element.offsetWidth,
    tall: element.offsetHeight,
    phase: 'in',
    at: [0, 0, 0],
    speed: [0, 0, 0],
    spot: null,
  }));
  const middle = (cards.length - 1) / 2;
  let [width, height, size, left, mouth] = [0, 0, 1, 0, 0];
  let grip: { card: Card; pointer: number; dx: number; dy: number; x: number; y: number; moved: boolean } | null = null;
  let near: [x: number, y: number] | null = null;
  let [full, filling] = [1, 0];
  let order = 4;
  let quick = false;
  let leather: CanvasPattern | null = null;
  let inner: CanvasPattern | null = null;
  let frame = 0;
  let last = 0;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 41.93 + 7.7) * 43758.5453;
    return wild - Math.floor(wild);
  };

  const side = 168;
  let grain: Float32Array | null = null;

  function scars() {
    const cell = 7;
    const many = side / cell;
    const made = new Float32Array(side * side);
    const wrap = (n: number) => (n + many) % many;
    const spots = Array.from({ length: many * many }, (_, seed) => [chance(seed) * cell, chance(seed + many * many) * cell] as const);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const [cx, cy] = [(x / cell) | 0, (y / cell) | 0];
        let one = Infinity;
        let two = Infinity;
        for (let j = -1; j <= 1; j++) {
          for (let i = -1; i <= 1; i++) {
            const spot = spots[wrap(cx + i) + wrap(cy + j) * many]!;
            const dx = (cx + i) * cell + spot[0] - x;
            const dy = (cy + j) * cell + spot[1] - y;
            const far = dx * dx + dy * dy;
            if (far < one) {
              two = one;
              one = far;
            } else if (far < two) two = far;
          }
        }
        made[y * side + x] = Math.min(1, (Math.sqrt(two) - Math.sqrt(one)) / (cell / 2));
      }
    }
    return made;
  }

  function tan(colour: string, pen: CanvasRenderingContext2D) {
    grain ??= scars();
    const tile = document.createElement('canvas');
    tile.width = tile.height = side;
    const ink = tile.getContext('2d')!;
    ink.fillStyle = colour;
    ink.fillRect(0, 0, side, side);
    const image = ink.getImageData(0, 0, side, side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const here = grain[y * side + x]!;
        const slope = here - grain[((y + 1) % side) * side + ((x + 1) % side)]!;
        const light = 0.9 + here * 0.11 - slope * 0.34;
        for (let k = 0; k <= 2; k++) image.data[(y * side + x) * 4 + k]! *= light;
      }
    }
    ink.putImageData(image, 0, 0);
    return pen.createPattern(tile, 'repeat')!;
  }

  function hide(swell: number) {
    const shape = new Path2D();
    shape.moveTo(-80, -58);
    shape.quadraticCurveTo(0, -48 + swell * 17, 80, -58);
    shape.bezierCurveTo(80 + swell * 7, -24, 76 + swell * 9, 6, 72, 26);
    shape.quadraticCurveTo(70, 38, 60, 44);
    shape.lineTo(8, 64);
    shape.quadraticCurveTo(0, 67, -8, 64);
    shape.lineTo(-60, 44);
    shape.quadraticCurveTo(-70, 38, -72, 26);
    shape.bezierCurveTo(-76 - swell * 9, 6, -80 - swell * 7, -24, -80, -58);
    return shape;
  }

  function place(canvas: HTMLCanvasElement) {
    const brush = canvas.getContext('2d')!;
    const ratio = canvas.width / width;
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    brush.clearRect(0, 0, width, height);
    brush.translate(width / 2, mouth + 56 * size);
    brush.scale(size, size);
    return brush;
  }

  function sew(brush: CanvasRenderingContext2D, path: Path2D) {
    brush.lineCap = 'round';
    for (const [shift, colour] of [[1.1, 'rgb(40 16 2 / 0.55)'], [0, '#f0d9b0']] as const) {
      brush.save();
      brush.translate(0, shift);
      brush.strokeStyle = colour;
      brush.lineWidth = 1.5;
      brush.setLineDash([4.4, 3.4]);
      brush.stroke(path);
      brush.restore();
    }
  }

  function draw() {
    if (!width) return;
    const swell = full * (read().bulge / 100);
    const behind = place(back);
    const lining = new Path2D();
    lining.moveTo(-80, -58);
    lining.quadraticCurveTo(0, -62 - swell * 9, 80, -58);
    lining.lineTo(74, 10);
    lining.lineTo(-74, 10);
    lining.closePath();
    behind.fillStyle = inner!;
    behind.fill(lining);
    const deep = behind.createLinearGradient(0, -66, 0, -24);
    deep.addColorStop(0, 'rgb(20 6 0 / 0.1)');
    deep.addColorStop(1, 'rgb(20 6 0 / 0.72)');
    behind.fillStyle = deep;
    behind.fill(lining);

    const brush = place(front);
    const shape = hide(swell);
    brush.save();
    brush.shadowColor = 'rgb(40 14 0 / 0.42)';
    brush.shadowBlur = (5 + swell * 9) * size;
    brush.shadowOffsetY = (2 + swell * 4) * size;
    brush.fillStyle = leather!;
    brush.fill(shape);
    brush.restore();
    brush.save();
    brush.clip(shape);
    const round = brush.createRadialGradient(-12, -16, 4, 0, -2, 96);
    round.addColorStop(0, `rgb(255 226 184 / ${(0.1 + swell * 0.3).toFixed(3)})`);
    round.addColorStop(0.5, `rgb(255 226 184 / ${(swell * 0.06).toFixed(3)})`);
    round.addColorStop(1, `rgb(46 16 0 / ${(0.16 + swell * 0.44).toFixed(3)})`);
    brush.fillStyle = round;
    brush.fillRect(-100, -70, 200, 150);
    for (const side of [-1, 1]) {
      const crease = brush.createLinearGradient(side * 79, 0, side * 52, 0);
      crease.addColorStop(0, `rgb(46 16 0 / ${(swell * 0.5).toFixed(3)})`);
      crease.addColorStop(0.55, `rgb(255 226 184 / ${(swell * 0.12).toFixed(3)})`);
      crease.addColorStop(1, 'rgb(46 16 0 / 0)');
      brush.fillStyle = crease;
      brush.fillRect(-100, -70, 200, 150);
    }
    const hem = new Path2D();
    hem.moveTo(-80, -58);
    hem.quadraticCurveTo(0, -48 + swell * 17, 80, -58);
    hem.lineTo(80, -38);
    hem.quadraticCurveTo(0, -28 + swell * 17, -80, -38);
    hem.closePath();
    brush.fillStyle = 'rgb(70 28 4 / 0.26)';
    brush.fill(hem);
    brush.restore();

    const mouthAt = (drop: number) => {
      const line = new Path2D();
      line.moveTo(-76, -58 + drop);
      line.quadraticCurveTo(0, -48 + drop + swell * 17, 76, -58 + drop);
      return line;
    };
    brush.strokeStyle = 'rgb(255 232 196 / 0.5)';
    brush.lineWidth = 1.3;
    brush.stroke(mouthAt(1));
    sew(brush, mouthAt(16));
    sew(brush, mouthAt(20.5));
    const round2 = new Path2D();
    round2.moveTo(-74 - swell * 5, -30);
    round2.bezierCurveTo(-72 - swell * 8, 2, -68, 12, -66, 25);
    round2.quadraticCurveTo(-64, 34, -56, 38);
    round2.lineTo(-7, 57);
    round2.quadraticCurveTo(0, 59, 7, 57);
    round2.lineTo(56, 38);
    round2.quadraticCurveTo(64, 34, 66, 25);
    round2.bezierCurveTo(68, 12, 72 + swell * 8, 2, 74 + swell * 5, -30);
    sew(brush, round2);
    const arcs = new Path2D();
    arcs.moveTo(-30, -6 + swell * 8);
    arcs.quadraticCurveTo(0, 32 + swell * 8, 30, -6 + swell * 8);
    arcs.moveTo(-36, 3 + swell * 8);
    arcs.quadraticCurveTo(0, 44 + swell * 8, 36, 3 + swell * 8);
    sew(brush, arcs);
    for (const side of [-1, 1]) {
      const metal = brush.createRadialGradient(side * 72 - 1.6, -49.6, 0.4, side * 72, -48, 5);
      metal.addColorStop(0, '#fff0c4');
      metal.addColorStop(0.45, '#d9ae52');
      metal.addColorStop(1, '#7d5916');
      brush.fillStyle = metal;
      brush.beginPath();
      brush.arc(side * 72, -48, 4.6, 0, 7);
      brush.fill();
    }
  }

  const rim = (card: Card) => mouth - (card.tall * size) / 4.4 + 6;

  const floor = (card: Card) => mouth + (card.tall * size) / 4.4 - 12 * size;

  function goal(card: Card, slot: number): [number, number, number] {
    const { peek, rise } = read();
    const home = width / 2 + (slot - middle) * 44 * size;
    if (grip?.card === card && grip.moved) {
      if (card.phase === 'in') return [home + Math.max(-9, Math.min(9, grip.x - home)), Math.min(grip.y, floor(card)), (slot - middle) * 5];
      return [grip.x, grip.y, Math.max(-22, Math.min(22, card.speed[0] * 0.018))];
    }
    if (card.phase === 'out') {
      const [x, y] = card.spot ?? [0.5 + (slot - middle) * 0.27, 0.27];
      return [x * width, y * height, (slot - middle) * 4 + (card.spot ? 3 : 0)];
    }
    if (card.phase !== 'in') return [home, rim(card), (slot - middle) * 3];
    let up = 0;
    if (near) {
      const [dx, dy] = [(near[0] - home) / (30 * size), Math.max(0, Math.abs(near[1] - mouth + 20) - 70 * size) / (40 * size)];
      up = Math.exp(-dx * dx) * Math.exp(-dy * dy);
    }
    return [home, mouth + (card.tall * size) / 4.4 - (peek + (slot % 2) * 15 + up * rise) * (size / 2), (slot - middle) * (5 - up * 2)];
  }

  function show(card: Card) {
    const [x, y, turn] = card.at;
    const scale = size / 2.2;
    card.element.style.transform = `translate(${(x - card.wide / 2).toFixed(2)}px, ${(y - card.tall / 2).toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
  }

  function raise(card: Card, over: boolean) {
    card.element.style.zIndex = over ? String(++order) : '1';
    card.element.toggleAttribute('data-out', over);
  }

  const report = () => tell(cards.filter(({ phase }) => phase === 'out' || phase === 'leaving').map(({ id }) => id));

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let fastest = 0;
    cards.forEach((card, slot) => {
      const to = goal(card, slot);
      const held = grip?.card === card && grip.moved;
      const hard = held ? 4 : 1;
      for (let k = 0; k <= 2; k++) {
        if (calm.matches || quick) {
          card.at[k] = to[k]!;
          card.speed[k] = 0;
          continue;
        }
        const pull = k < 2 ? hard : 1;
        card.speed[k] = card.speed[k]! + ((to[k]! - card.at[k]!) * stiffness * pull - card.speed[k]! * damping * Math.sqrt(pull) * 1.25) * seconds;
        card.at[k] = card.at[k]! + card.speed[k]! * seconds;
        fastest = Math.max(fastest, Math.abs(card.speed[k]!), Math.abs(to[k]! - card.at[k]!) * 9);
      }
      if (card.phase === 'in' && card.at[1] > floor(card)) {
        card.at[1] = floor(card);
        card.speed[1] *= -0.24;
      }
      if (card.phase === 'leaving' && card.at[1] < rim(card) + 12) {
        card.phase = 'out';
        raise(card, true);
      }
      if (card.phase === 'entering' && Math.abs(card.at[0] - to[0]) < 16 && Math.abs(card.at[1] - to[1]) < 12) {
        card.phase = 'in';
        raise(card, false);
      }
      show(card);
    });
    const wanted = cards.length ? cards.filter(({ phase }) => phase === 'in').length / cards.length : 0;
    filling += ((wanted - full) * 120 - filling * 11) * seconds;
    full = calm.matches || quick ? wanted : full + filling * seconds;
    fastest = Math.max(fastest, Math.abs(filling) * 60, Math.abs(wanted - full) * 200);
    draw();
    const settling = cards.some(({ phase }) => phase === 'leaving' || phase === 'entering');
    const jump = calm.matches || quick;
    quick = false;
    frame = settling || (!jump && fastest > 1) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !width) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function move(card: Card, out: boolean) {
    if (out && card.phase !== 'out') card.phase = card.phase === 'entering' ? 'out' : 'leaving';
    else if (!out && card.phase !== 'in') card.phase = card.phase === 'leaving' ? 'in' : 'entering';
    report();
    wake();
  }

  function fit() {
    [width, height] = [root.clientWidth, root.clientHeight];
    if (!width || !height) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    for (const canvas of [back, front]) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    size = Math.min((width * 0.86) / 176, height / 236);
    left = width / 2 - 84 * size;
    mouth = height - 134 * size;
    const style = getComputedStyle(root);
    leather ??= tan(style.getPropertyValue('--leather').trim(), front.getContext('2d')!);
    inner ??= tan(style.getPropertyValue('--inside').trim(), back.getContext('2d')!);
    const fine = new DOMMatrix().scale(Math.min(1, size / 2.2) / size);
    leather.setTransform(fine);
    inner.setTransform(fine);
    quick = true;
    wake();
  }

  const spot = (event: PointerEvent): [number, number] => {
    const box = root.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  root.addEventListener('pointermove', (event) => {
    near = spot(event);
    if (grip && event.pointerId === grip.pointer) {
      const { card } = grip;
      const [x, y] = [near[0] + grip.dx, near[1] + grip.dy];
      if (!grip.moved && Math.hypot(x - card.at[0], y - card.at[1]) < 6) return;
      grip.moved = true;
      grip.x = Math.max(30, Math.min(width - 30, x));
      grip.y = Math.max(30, Math.min(height - 30, y));
      if (card.phase !== 'out' && (card.phase !== 'in' || card.at[1] < rim(card))) {
        card.phase = 'out';
        raise(card, true);
        report();
      }
    }
    wake();
  }, listen);
  root.addEventListener('pointerleave', () => {
    near = null;
    wake();
  }, listen);
  for (const card of cards) {
    card.element.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const [x, y] = spot(event);
      card.element.setPointerCapture(event.pointerId);
      if (card.phase === 'out') raise(card, true);
      grip = { card, pointer: event.pointerId, dx: card.at[0] - x, dy: card.at[1] - y, x, y, moved: false };
      wake();
    }, listen);
    let dragged = false;
    for (const type of ['pointerup', 'pointercancel'] as const) {
      card.element.addEventListener(type, () => {
        if (grip?.card !== card) return;
        dragged = grip.moved;
        const [x, y] = card.at;
        const to = grip;
        grip = null;
        if (dragged && card.phase === 'in' && y < rim(card) + (card.tall * size) / 5) {
          card.spot = [to.x / width, Math.min(rim(card), to.y) / height];
          move(card, true);
        } else if (dragged && card.phase === 'out') {
          const over = x > left && x < width - left && y + (card.tall * size) / 4.4 > mouth + 14 * size;
          if (over) move(card, false);
          else card.spot = [x / width, y / height];
        }
        wake();
      }, listen);
    }
    card.element.addEventListener('click', (event) => {
      if (dragged && event.detail) {
        dragged = false;
        return;
      }
      card.spot = null;
      move(card, card.phase === 'in' || card.phase === 'entering');
    }, listen);
  }
  const resized = new ResizeObserver(fit);
  resized.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.pocket {
  --leather: #b9703a;
  --inside: #6f3d1c;
  position: relative;
  width: 100%;
  height: 100%;
  user-select: none;
}
.pocket canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.pocket-front {
  z-index: 2;
}
.pocket ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.pocket-card {
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  touch-action: none;
}
.pocket-card div {
  height: 100%;
  filter: drop-shadow(0 2px 3px rgb(40 14 0 / 0.34));
}
.pocket-card button {
  position: absolute;
  inset: 0;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: grab;
}
.pocket-card[data-out] div {
  filter: drop-shadow(0 12px 14px rgb(40 14 0 / 0.3));
}
.pocket-card button:active {
  cursor: grabbing;
}
.pocket-card button:focus-visible {
  outline: 4px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.pocket-card div {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.pocket-card:active div {
  scale: 0.97;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .pocket-card div {
    transition: none;
  }
}
`;
