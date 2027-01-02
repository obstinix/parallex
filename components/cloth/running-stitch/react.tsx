'use client';

import { type CSSProperties, useEffect, useRef } from 'react';

export function RunningStitch({
  value,
  label,
  height = 170,
  stitches = 13,
  gap = 74,
  slack = 15,
  stiffness = 62,
  damping = 12,
}: RunningStitchProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stitches, gap, slack, stiffness, damping });
  const seam = useRef<ReturnType<typeof createSeam>>(null);

  useEffect(() => {
    live.current = { stitches, gap, slack, stiffness, damping };
    seam.current?.wake();
  }, [stitches, gap, slack, stiffness, damping]);

  useEffect(() => {
    const made = createSeam(root.current!, () => live.current, value);
    seam.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => seam.current?.set(value), [value]);

  return (
    <div
      ref={root}
      className="seam"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      style={{ '--height': `${height}px` } as CSSProperties}
    >
      <style href="running-stitch" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
    </div>
  );
}

export type RunningStitchProps = {
  value: number;
  label: string;
  height?: number;
  stitches?: number;
  gap?: number;
  slack?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { stitches: number; gap: number; slack: number; stiffness: number; damping: number };
type Point = [x: number, y: number];

function createSeam(root: HTMLElement, read: () => Settings, start: number) {
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let [width, height] = [0, 0];
  let goal = start;
  let front = start;
  let speed = 0;
  let shiver = 0;
  let time = 0;
  let frame = 0;
  let last = 0;
  let cloth = '';
  let thread = '';
  let felt: CanvasPattern | null = null;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 91.7 + 13.1) * 43758.5453;
    return wild - Math.floor(wild);
  };
  const smooth = (t: number) => {
    const s = Math.min(1, Math.max(0, t));
    return s * s * (3 - 2 * s);
  };

  function card(colour: string) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 180;
    const pen = tile.getContext('2d')!;
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 180, 180);
    for (let n = 0; n < 2600; n++) {
      const [x, y, turn] = [chance(n) * 180, chance(n + 0.3) * 180, chance(n + 0.6) * 7];
      const long = 4 + chance(n + 0.8) * 11;
      pen.strokeStyle = chance(n + 0.1) < 0.5 ? 'rgb(255 244 224 / 0.13)' : 'rgb(52 24 6 / 0.11)';
      pen.lineWidth = 0.9;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.quadraticCurveTo(x + Math.cos(turn) * long, y + Math.sin(turn) * long, x + Math.cos(turn + 1.3) * long * 1.4, y + Math.sin(turn + 1.3) * long * 1.4);
      pen.stroke();
    }
    return brush.createPattern(tile, 'repeat');
  }

  function open(x: number) {
    const { gap } = read();
    const s = x / width;
    const lens = Math.sin(Math.PI * Math.min(1, Math.max(0, s))) ** 0.62;
    const ahead = front >= 1 ? 0 : smooth((s - front * 1.02 + 0.03) / 0.24);
    const room = Math.min(gap, height * 0.46);
    const tremble = Math.sin(s * 19 - time * 21) * shiver * ahead * 5;
    return Math.max(0, room * lens * ahead + tremble) / 2;
  }

  const sway = (x: number) => Math.sin((x / width) * 5.2 + 0.6) * height * 0.028;
  const edge = (x: number, side: number): Point => [x, height / 2 + sway(x) + side * open(x)];

  function flap(side: number) {
    brush.beginPath();
    brush.moveTo(-20, side < 0 ? -20 : height + 20);
    for (let x = -20; x <= width + 20; x += 6) brush.lineTo(...edge(x, side));
    brush.lineTo(width + 20, side < 0 ? -20 : height + 20);
    brush.closePath();
  }

  function fuzz(side: number) {
    brush.strokeStyle = cloth;
    brush.lineWidth = 1.1;
    brush.beginPath();
    for (let n = 0; n < width * 0.9; n++) {
      const [x, y] = edge(chance(n + side) * width, side);
      const long = 2 + chance(n * 1.7) ** 3 * 9;
      const lean = (chance(n * 2.3) - 0.5) * 9;
      brush.moveTo(x, y + side);
      brush.quadraticCurveTo(x + lean * 0.3, y - side * long * 0.7, x + lean, y - side * long);
    }
    brush.stroke();
  }

  function hole(index: number, side: number): Point {
    const pace = (width - 56) / read().stitches;
    const x = 22 + (index + (side < 0 ? 0 : 0.5)) * pace;
    const [, y] = edge(x, side);
    return [x, y + side * 11];
  }

  function cord(a: Point, b: Point, loose: number, dark: boolean) {
    const [mx, my] = [(a[0] + b[0]) / 2 + loose, (a[1] + b[1]) / 2 + loose * 0.5];
    for (const [shift, thick, colour] of [[2.2, 5, 'rgb(30 10 0 / 0.3)'], [0, 4.4, thread], [-0.9, 1.3, 'rgb(255 255 255 / 0.34)']] as const) {
      if (dark && shift) continue;
      brush.strokeStyle = colour;
      brush.lineWidth = thick;
      brush.beginPath();
      brush.moveTo(a[0], a[1] + shift);
      brush.quadraticCurveTo(mx, my + shift, b[0], b[1] + shift);
      brush.stroke();
    }
  }

  function along(u: number): Point {
    const index = Math.floor(u);
    const part = u - index;
    const [a, b] = part < 0.5 ? [hole(index, -1), hole(index, 1)] : [hole(index, 1), hole(index + 1, -1)];
    const s = smooth((part % 0.5) * 2);
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  }

  function needle(u: number) {
    const moving = Math.min(1, Math.abs(speed) * 5);
    const at = along(u);
    const next = along(u + 0.06);
    const way = Math.atan2(next[1] - at[1], next[0] - at[0]);
    const turn = way * moving + (-0.62 + Math.sin(time * 1.4) * 0.03) * (1 - moving);
    const [x, y] = [at[0] + 26 * (1 - moving) + 12, at[1] - 12 * (1 - moving)];
    brush.strokeStyle = thread;
    brush.lineWidth = 4;
    brush.beginPath();
    brush.moveTo(...at);
    brush.quadraticCurveTo(at[0] + 6, at[1] + 26 * (1 - moving), x, y);
    brush.stroke();
    brush.save();
    brush.translate(x, y);
    brush.rotate(turn);
    brush.shadowColor = 'rgb(30 10 0 / 0.36)';
    brush.shadowBlur = 5;
    brush.shadowOffsetY = 4;
    brush.fillStyle = '#dfe4e8';
    brush.beginPath();
    brush.moveTo(-5, -2.8);
    brush.quadraticCurveTo(30, -3.6, 74, 0);
    brush.quadraticCurveTo(30, 3.6, -5, 2.8);
    brush.quadraticCurveTo(-9, 0, -5, -2.8);
    brush.fill();
    brush.shadowColor = 'transparent';
    brush.fillStyle = '#4c545e';
    brush.beginPath();
    brush.ellipse(3, 0, 5.5, 1.1, 0, 0, 7);
    brush.fill();
    brush.restore();
  }

  function knot() {
    const [x, y] = hole(read().stitches - 1, 1);
    const grow = smooth((front - 0.97) / 0.03);
    if (!grow) return;
    brush.strokeStyle = thread;
    brush.lineWidth = 4.4;
    for (const [dx, dy] of [[19, -15], [22, 11]] as const) {
      brush.beginPath();
      brush.moveTo(x, y);
      brush.bezierCurveTo(x + dx * 0.9 * grow, y + dy * 1.8 * grow, x + dx * 1.7 * grow, y + dy * 0.2 * grow, x + dx * 1.2 * grow, y + dy * grow);
      brush.stroke();
    }
    brush.fillStyle = thread;
    brush.beginPath();
    brush.arc(x, y, 5.5 * grow, 0, 7);
    brush.fill();
  }

  function draw() {
    if (!width) return;
    const { stitches, slack } = read();
    const done = Math.min(stitches - 0.5, front * (stitches - 0.5));
    brush.clearRect(0, 0, width, height);
    brush.lineCap = 'round';
    brush.lineJoin = 'round';
    const loose = (index: number) => Math.max(0, 1 - (done - index) / 2.6) * slack * (front < 1 ? 1 : 0);

    for (let index = 0; index < done - 0.5; index++) cord(hole(index, 1), hole(index + 1, -1), loose(index), true);
    for (const side of [-1, 1]) {
      brush.save();
      brush.shadowColor = 'rgb(40 16 4 / 0.42)';
      brush.shadowBlur = 11;
      brush.shadowOffsetY = 4;
      brush.fillStyle = felt ?? cloth;
      flap(side);
      brush.fill();
      brush.restore();
      fuzz(side);
    }
    brush.lineWidth = 1.5;
    for (let index = 0; index < stitches; index++) {
      for (const side of [-1, 1]) {
        const [x, y] = hole(index, side);
        const tight = smooth(done - index) * (1 - loose(index) / (slack || 1));
        brush.strokeStyle = `rgb(60 28 8 / ${(0.26 * tight).toFixed(3)})`;
        brush.beginPath();
        brush.moveTo(x - 3, y + side * 3);
        brush.quadraticCurveTo(x - 1, y + side * 12, x - 7, y + side * 22);
        brush.moveTo(x + 4, y + side * 3);
        brush.quadraticCurveTo(x + 3, y + side * 11, x + 8, y + side * 19);
        brush.stroke();
        brush.fillStyle = 'rgb(48 20 4 / 0.55)';
        brush.beginPath();
        brush.arc(x, y, 2.4, 0, 7);
        brush.fill();
      }
    }
    for (let index = 0; index < done; index++) {
      const end = done - index >= 0.5 ? hole(index, 1) : along(done);
      cord(hole(index, -1), end, loose(index), false);
    }
    if (front < 0.985) needle(done);
    else knot();
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    time += seconds;
    const { stiffness, damping } = read();
    speed += ((goal - front) * stiffness - speed * damping * 1.3) * seconds;
    front += speed * seconds;
    shiver += (Math.min(1, Math.abs(speed) * 2.6) - shiver) * Math.min(1, seconds * 6);
    const still = calm.matches || (Math.abs(goal - front) < 0.0006 && Math.abs(speed) < 0.002 && shiver < 0.01);
    if (still) [front, speed, shiver] = [goal, 0, 0];
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function dye() {
    const style = getComputedStyle(root);
    cloth = style.getPropertyValue('--cloth').trim();
    thread = style.getPropertyValue('--thread').trim();
    felt = card(cloth);
  }

  const resized = new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    dye();
    draw();
  });
  resized.observe(root);
  calm.addEventListener('change', wake, { signal: quit.signal });

  return {
    wake,
    set(next: number) {
      goal = Math.min(1, Math.max(0, next));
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
.seam {
  --cloth: #c48d58;
  --thread: #b3262e;
  position: relative;
  width: 100%;
  height: var(--height);
}
.seam canvas {
  display: block;
  width: 100%;
  height: 100%;
}
`;
