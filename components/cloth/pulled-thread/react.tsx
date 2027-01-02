'use client';

import { useEffect, useRef } from 'react';

export function PulledThread({
  word,
  label,
  onUnravel,
  stitch = 13,
  give = 0.55,
  pace = 620,
  crimp = 5,
  weight = 24,
}: PulledThreadProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stitch, give, pace, crimp, weight });
  const wool = useRef<ReturnType<typeof createWool>>(null);
  const told = useRef(onUnravel);

  useEffect(() => {
    live.current = { stitch, give, pace, crimp, weight };
    told.current = onUnravel;
    wool.current?.wake();
  }, [stitch, give, pace, crimp, weight, onUnravel]);

  useEffect(() => {
    const made = createWool(root.current!, word, () => live.current, (share) => told.current?.(share));
    wool.current = made;
    return () => made.stop();
  }, [word]);

  return (
    <div ref={root} className="wool">
      <style href="pulled-thread" precedence="component">{css}</style>
      <canvas role="img" aria-label={word} />
      <div className="wool-end" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-valuetext="Whole" />
    </div>
  );
}

export type PulledThreadProps = {
  word: string;
  label: string;
  onUnravel?: (share: number) => void;
  stitch?: number;
  give?: number;
  pace?: number;
  crimp?: number;
  weight?: number;
};

type Settings = { stitch: number; give: number; pace: number; crimp: number; weight: number };
type Stitch = { x: number; y: number; shade: number };

function createWool(root: HTMLElement, word: string, read: () => Settings, tell: (share: number) => void) {
  const canvas = root.querySelector('canvas')!;
  const end = root.querySelector<HTMLElement>('.wool-end')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const links = 26;
  const spare = 96;
  const X = new Float32Array(links + 1);
  const Y = new Float32Array(links + 1);
  const beforeX = new Float32Array(links + 1);
  const beforeY = new Float32Array(links + 1);
  let [width, height, size] = [0, 0, 0];
  let stitches: Stitch[] = [];
  let loops: HTMLCanvasElement[] = [];
  let colour = '';
  let gone = 0;
  let goal: number | null = null;
  let hand: { x: number; y: number; pointer: number; dx: number; dy: number } | null = null;
  let time = 0;
  let frame = 0;
  let last = 0;
  let said = -1;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 57.31 + 2.9) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function spin(light: number) {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const loop = document.createElement('canvas');
    loop.width = Math.ceil(size * 1.5 * ratio);
    loop.height = Math.ceil(size * 1.9 * ratio);
    const pen = loop.getContext('2d')!;
    pen.scale(ratio, ratio);
    pen.translate(size * 0.75, size * 0.95);
    pen.fillStyle = `color-mix(in srgb, ${colour}, black 42%)`;
    pen.beginPath();
    pen.moveTo(0, size * 0.6);
    pen.lineTo(-size * 0.5, -size * 0.38);
    pen.quadraticCurveTo(0, -size * 0.2, size * 0.5, -size * 0.38);
    pen.fill();
    for (const side of [-1, 1]) {
      const leg = new Path2D();
      leg.moveTo(0, size * 0.66);
      leg.bezierCurveTo(-side * size * 0.04, size * 0.06, side * size * 0.1, -size * 0.4, side * size * 0.44, -size * 0.64);
      leg.bezierCurveTo(side * size * 0.72, -size * 0.3, side * size * 0.5, size * 0.38, 0, size * 0.66);
      pen.save();
      pen.shadowColor = 'rgb(20 0 6 / 0.5)';
      pen.shadowBlur = size * 0.16 * ratio;
      pen.shadowOffsetY = size * 0.07 * ratio;
      pen.fillStyle = `color-mix(in srgb, ${colour}, ${light < 0 ? 'black' : 'white'} ${Math.abs(light)}%)`;
      pen.fill(leg);
      pen.restore();
      pen.save();
      pen.clip(leg);
      pen.lineWidth = size * 0.075;
      for (let n = -4; n < 7; n++) {
        pen.strokeStyle = n % 2 ? 'rgb(255 255 255 / 0.2)' : 'rgb(40 0 10 / 0.2)';
        pen.beginPath();
        pen.moveTo(side * size * 0.72, n * size * 0.16 - size * 0.62);
        pen.lineTo(-side * size * 0.06, n * size * 0.16 - size * 0.14);
        pen.stroke();
      }
      pen.restore();
    }
    return loop;
  }

  function knit() {
    const { stitch } = read();
    size = Math.max(5, Math.min(stitch, width / 58));
    const rise = size * 0.86;
    const sketch = document.createElement('canvas');
    const columns = Math.floor((width - 8) / size);
    const font = (px: number) => `780 ${px}px 'Mona Sans', system-ui, sans-serif`;
    const pen = sketch.getContext('2d', { willReadFrequently: true })!;
    pen.font = font(100);
    pen.fontStretch = 'condensed';
    const ink = pen.measureText(word);
    const [up, down] = [ink.actualBoundingBoxAscent / 100, ink.actualBoundingBoxDescent / 100];
    const px = Math.min((columns * size * 100) / ink.width, (height - spare) / (up + down));
    const rows = Math.ceil(((up + down) * px) / rise) + 1;
    sketch.width = columns;
    sketch.height = rows;
    pen.scale(1 / size, 1 / rise);
    pen.font = font(px);
    pen.fontStretch = 'condensed';
    const wide = pen.measureText(word).width;
    pen.fillText(word, (columns * size - wide) / 2, up * px);
    const { data } = pen.getImageData(0, 0, columns, rows);
    const found: Stitch[] = [];
    let top = Infinity;
    for (let row = rows - 1, turn = 0; row >= 0; row--) {
      const line: Stitch[] = [];
      for (let column = 0; column < columns; column++) {
        if (data[(row * columns + column) * 4 + 3]! < 118) continue;
        line.push({ x: 4 + (column + 0.5) * size, y: row * rise, shade: Math.floor(chance(row * 91 + column) * 4) });
      }
      if (!line.length) continue;
      top = Math.min(top, row * rise);
      found.push(...(turn % 2 ? line : line.reverse()));
      turn++;
    }
    const lift = Math.max(size, (height - spare - ((found[0]?.y ?? 0) - top)) / 2) - top;
    stitches = found.map((each) => ({ ...each, y: each.y + lift }));
    loops = [-7, 0, 5, 10].map(spin);
    gone = Math.min(gone, stitches.length);
  }

  const anchor = () => stitches[Math.min(stitches.length - 1, Math.floor(gone))] ?? { x: width / 2, y: size };
  const length = () => 62 + gone * read().give;

  function hang() {
    const { x, y } = anchor();
    for (let n = 0; n <= links; n++) {
      X[n] = beforeX[n] = x + Math.sin(n * 0.5) * 2;
      Y[n] = beforeY[n] = y + (length() * n) / links;
    }
  }

  function swing(seconds: number) {
    const { weight } = read();
    const pull = weight * 62 * seconds * seconds;
    const { x, y } = anchor();
    const each = length() / links;
    for (let n = 0; n <= links; n++) {
      const [vx, vy] = [(X[n]! - beforeX[n]!) * 0.982, (Y[n]! - beforeY[n]!) * 0.982];
      beforeX[n] = X[n]!;
      beforeY[n] = Y[n]!;
      X[n] = X[n]! + vx;
      Y[n] = Y[n]! + vy + pull;
      const floor = height - 9 - chance(n) * 7;
      if (Y[n]! > floor) {
        Y[n] = floor;
        beforeX[n] = X[n]! - vx * 0.4;
      }
    }
    for (let round = 0; round < 22; round++) {
      X[0] = x;
      Y[0] = y + size * 0.5;
      if (hand) {
        X[links] = hand.x;
        Y[links] = hand.y;
      }
      for (let n = 0; n < links; n++) {
        const [dx, dy] = [X[n + 1]! - X[n]!, Y[n + 1]! - Y[n]!];
        const now = Math.hypot(dx, dy) || 1;
        if (now <= each) continue;
        const move = (now - each) / now / 2;
        X[n] = X[n]! + dx * move;
        Y[n] = Y[n]! + dy * move;
        X[n + 1] = X[n + 1]! - dx * move;
        Y[n + 1] = Y[n + 1]! - dy * move;
      }
    }
  }

  function yarn() {
    const { crimp } = read();
    const taut = hand ? Math.min(1, Math.hypot(hand.x - X[0]!, hand.y - Y[0]!) / length()) : 0;
    const wave = crimp * (1 - taut * 0.82) * Math.min(1, 0.3 + gone / 160);
    const path = new Path2D();
    for (let n = 0; n < links; n++) {
      const [dx, dy] = [X[n + 1]! - X[n]!, Y[n + 1]! - Y[n]!];
      const long = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < 4; k++) {
        const s = k / 4;
        const bend = Math.sin((n + s) * 3.3) * wave * Math.min(1, (links - n - s) / 2);
        const [x, y] = [X[n]! + dx * s - (dy / long) * bend, Y[n]! + dy * s + (dx / long) * bend];
        if (n + k) path.lineTo(x, y);
        else path.moveTo(x, y);
      }
    }
    path.lineTo(X[links]!, Y[links]!);
    const thick = size * 0.4;
    brush.lineCap = brush.lineJoin = 'round';
    brush.save();
    brush.shadowColor = 'rgb(20 0 6 / 0.34)';
    brush.shadowBlur = 8;
    brush.shadowOffsetY = 5;
    brush.strokeStyle = colour;
    brush.lineWidth = thick;
    brush.stroke(path);
    brush.restore();
    brush.strokeStyle = 'rgb(255 255 255 / 0.26)';
    brush.lineWidth = thick * 0.26;
    brush.setLineDash([thick * 0.5, thick * 0.6]);
    brush.stroke(path);
    brush.setLineDash([]);
  }

  function draw() {
    if (!stitches.length) return;
    brush.clearRect(0, 0, width, height);
    const from = Math.floor(gone);
    const [w, h] = [size * 1.5, size * 1.9];
    for (let n = stitches.length - 1; n >= from; n--) {
      const { x, y, shade } = stitches[n]!;
      const near = gone > 0 ? Math.max(0, 1 - (n - gone) / 9) : 0;
      if (near) {
        brush.save();
        brush.translate(x, y + near * size * 0.3);
        brush.rotate(Math.sin(n + time * 9) * near * 0.3);
        brush.scale(1 + near * 0.12, 1 - near * 0.24);
        brush.drawImage(loops[shade]!, -w / 2, -h / 2, w, h);
        brush.restore();
      } else brush.drawImage(loops[shade]!, x - w / 2, y - h / 2, w, h);
    }
    yarn();
    end.style.transform = `translate(${X[links]!.toFixed(1)}px, ${Y[links]!.toFixed(1)}px)`;
  }

  function report() {
    const share = Math.round((gone / stitches.length) * 100);
    if (share === said) return;
    said = share;
    end.ariaValueNow = String(share);
    end.ariaValueText = share ? `${share} % unravelled` : 'Whole';
    tell(share / 100);
  }

  function move(seconds: number) {
    const { give, pace } = read();
    if (hand) {
      const { x, y } = anchor();
      const over = Math.hypot(hand.x - x, hand.y - y) - length();
      if (over > 0) gone = Math.min(stitches.length, gone + Math.min(over / give, pace * 4 * seconds));
      goal = null;
      return;
    }
    const wanted = goal ?? 0;
    const far = wanted - gone;
    const most = pace * seconds * (0.35 + Math.min(1, Math.abs(far) / 160));
    gone = Math.abs(far) <= most ? wanted : gone + Math.sign(far) * most;
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    time += seconds;
    move(seconds);
    swing(seconds);
    draw();
    report();
    let fastest = 0;
    for (let n = 0; n <= links; n++) fastest = Math.max(fastest, Math.abs(X[n]! - beforeX[n]!), Math.abs(Y[n]! - beforeY[n]!));
    const busy = hand || Math.abs((goal ?? 0) - gone) > 0.01 || fastest > 0.06;
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (calm.matches) return still();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function still() {
    if (!stitches.length) return;
    if (hand) {
      const { x, y } = anchor();
      gone = Math.min(stitches.length, gone + Math.max(0, Math.hypot(hand.x - x, hand.y - y) - length()) / read().give);
    } else gone = goal ?? 0;
    hang();
    for (let n = 0; n < 90; n++) swing(0.016);
    draw();
    report();
  }

  function fit() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    [width, height] = [root.clientWidth, root.clientHeight];
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    colour = getComputedStyle(root).getPropertyValue('--wool').trim();
    knit();
    hang();
    draw();
    report();
  }

  const spot = (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };
  end.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const [x, y] = spot(event);
    end.setPointerCapture(event.pointerId);
    end.toggleAttribute('data-held', true);
    hand = { x: X[links]!, y: Y[links]!, pointer: event.pointerId, dx: X[links]! - x, dy: Y[links]! - y };
    wake();
  }, listen);
  end.addEventListener('pointermove', (event) => {
    if (event.pointerId !== hand?.pointer) return;
    const [x, y] = spot(event);
    hand.x = Math.min(width - 12, Math.max(12, x + hand.dx));
    hand.y = Math.min(height - 12, Math.max(12, y + hand.dy));
    wake();
  }, listen);
  for (const type of ['pointerup', 'pointercancel'] as const) {
    end.addEventListener(type, () => {
      hand = null;
      end.toggleAttribute('data-held', false);
      wake();
    }, listen);
  }
  end.addEventListener('keydown', (event) => {
    const now = goal ?? gone;
    const step = stitches.length / 20;
    const keys: Record<string, number> = {
      ArrowDown: now + step,
      ArrowRight: now + step,
      ArrowUp: now - step,
      ArrowLeft: now - step,
      Home: 0,
      End: stitches.length,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goal = Math.min(stitches.length, Math.max(0, next));
    wake();
  }, listen);
  end.addEventListener('blur', () => {
    if (!goal) return;
    goal = null;
    wake();
  }, listen);
  const resized = new ResizeObserver(fit);
  resized.observe(root);
  void document.fonts.ready.then(() => quit.signal.aborted || fit());

  return {
    wake() {
      if (stitches.length && read().stitch !== size) fit();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.wool {
  --wool: #cf2f5b;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: clip;
  touch-action: pan-y;
}
.wool canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.wool-end {
  position: absolute;
  top: 0;
  left: 0;
  width: 56px;
  height: 56px;
  margin: -28px;
  border-radius: 50%;
  cursor: grab;
  touch-action: none;
}
.wool-end::before {
  position: absolute;
  inset: 19px;
  border-radius: 50%;
  background: var(--wool);
  box-shadow: inset 0 0 0 3px rgb(255 255 255 / 0.3);
  content: '';
}
.wool-end[data-held] {
  cursor: grabbing;
}
.wool-end:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -8px;
}
.wool-end::before {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .wool-end:hover::before {
    scale: 1.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .wool-end::before {
    transition: none;
  }
}
`;
