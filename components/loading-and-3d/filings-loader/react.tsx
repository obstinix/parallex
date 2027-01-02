'use client';

import { useEffect, useRef } from 'react';

export function FilingsLoader({
  busy,
  label,
  needles = 560,
  speed = 2.6,
  reach = 0.5,
  drag = 7,
}: FilingsLoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ needles, speed, reach, drag });
  const dish = useRef<ReturnType<typeof createDish>>(null);

  useEffect(() => {
    live.current = { needles, speed, reach, drag };
    dish.current?.wake();
  }, [needles, speed, reach, drag]);

  useEffect(() => {
    const made = createDish(root.current!, () => live.current);
    dish.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => dish.current?.set(busy), [busy]);

  return (
    <div ref={root} className="dish" role="progressbar" aria-label={label} aria-busy={busy === true} aria-valuemin={0} aria-valuemax={100} aria-valuenow={busy === false ? 100 : undefined}>
      <style href="filings-loader" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
    </div>
  );
}

export type FilingsLoaderProps = {
  busy: boolean | null;
  label: string;
  needles?: number;
  speed?: number;
  reach?: number;
  drag?: number;
};

type Settings = { needles: number; speed: number; reach: number; drag: number };
type Needle = { x: number; y: number; rest: number; angle: number; turn: number; on: number; away: number; along: number };

function createDish(root: HTMLElement, read: () => Settings) {
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tick1 = [[-0.44, 0.04], [-0.12, 0.36], [0.5, -0.34]] as const;
  let needles: Needle[] = [];
  let busy: boolean | null = null;
  let angle = -2.2;
  let strength = 0;
  let formed = 0;
  let size = 0;
  let ink = '#14171c';
  let bright = '#c9973a';
  let frame = 0;
  let last = 0;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 78.233) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function toTick(x: number, y: number) {
    let best = { away: 9, along: 0 };
    for (let i = 0; i < 2; i++) {
      const [a, b] = [tick1[i]!, tick1[i + 1]!];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
      const away = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
      if (away < best.away) best = { away, along: Math.atan2(dy, dx) };
    }
    return best;
  }

  function strew() {
    const count = Math.round(read().needles);
    needles = Array.from({ length: count }, (_, index) => {
      const far = Math.sqrt((index + 0.5) / count) * 0.96;
      const turn = index * 2.39996 + (chance(index) - 0.5) * 0.5;
      const [x, y] = [Math.cos(turn) * far, Math.sin(turn) * far];
      const rest = chance(index + 0.3) * Math.PI;
      return { x, y, rest, angle: needles[index]?.angle ?? rest, turn: 0, on: 0, ...toTick(x, y) };
    });
  }

  function show() {
    brush.clearRect(0, 0, size, size);
    const half = size / 2;
    const long = (half * 1.9) / Math.sqrt(needles.length);
    brush.lineCap = 'round';
    for (const lit of [false, true]) {
      brush.beginPath();
      brush.strokeStyle = lit ? bright : ink;
      brush.lineWidth = Math.max(1, long * (lit ? 0.34 : 0.2));
      for (const { x, y, angle, on, away } of needles) {
        const mine = formed > 0.02 && away < 0.13;
        if (mine !== lit) continue;
        const grow = mine ? 1 + formed * 0.5 : (0.42 + on * 0.75) * (1 - formed * 0.5);
        const [dx, dy] = [Math.cos(angle) * long * grow * 0.5, Math.sin(angle) * long * grow * 0.5];
        brush.moveTo(half + x * half - dx, half + y * half - dy);
        brush.lineTo(half + x * half + dx, half + y * half + dy);
      }
      brush.stroke();
    }
  }

  function step(seconds: number) {
    const { speed, reach, drag } = read();
    const pace = busy ? 1 : 0;
    strength += (pace - strength) * (1 - Math.exp(-3.4 * seconds));
    formed += ((busy === false ? 1 : 0) - formed) * (1 - Math.exp(-(busy === false ? 4.4 : 9) * seconds));
    if (strength > 0.01) angle += speed * strength * seconds;
    const poles = [
      { x: Math.cos(angle) * 0.72, y: Math.sin(angle) * 0.72, sign: 1 },
      { x: Math.cos(angle + 2.3) * 0.72, y: Math.sin(angle + 2.3) * 0.72, sign: -1 },
    ];
    let moving = 0;
    for (const needle of needles) {
      let [fx, fy] = [0, 0];
      for (const { x, y, sign } of poles) {
        const [dx, dy] = [needle.x - x, needle.y - y];
        const far = (dx * dx + dy * dy + 0.012) ** 1.5;
        fx += (sign * dx) / far;
        fy += (sign * dy) / far;
      }
      const force = Math.min(1, (Math.hypot(fx, fy) * reach * reach) / 1.1) * strength;
      const line = formed > 0.03 ? needle.along : Math.atan2(fy, fx);
      const pull = formed > 0.03 ? (needle.away < 0.13 ? formed : 0) : force;
      let off = line - needle.angle;
      off -= Math.round(off / Math.PI) * Math.PI;
      needle.turn += (off * pull * 260 - needle.turn * drag * 2) * seconds;
      needle.angle += needle.turn * seconds;
      needle.on += (force - needle.on) * (1 - Math.exp(-8 * seconds));
      moving = Math.max(moving, Math.abs(needle.turn));
    }
    return moving;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const moving = step(seconds);
    show();
    const goal = busy === false ? 1 : 0;
    const still = !busy && moving < 0.02 && strength < 0.004 && Math.abs(goal - formed) < 0.004;
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (Math.round(read().needles) !== needles.length) strew();
    if (calm.matches) {
      strength = busy ? 1 : 0;
      formed = busy === false ? 1 : 0;
      const keep = angle;
      for (let i = 0; i < 240; i++) {
        step(0.016);
        angle = keep;
      }
      return show();
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function paint() {
    const style = getComputedStyle(root);
    ink = style.color;
    bright = style.getPropertyValue('--bright').trim() || bright;
  }

  function lay() {
    const sharp = Math.min(2, devicePixelRatio || 1);
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * sharp);
    brush.setTransform(sharp, 0, 0, sharp, 0, 0);
    paint();
    if (!needles.length) strew();
    show();
  }

  const themed = () => {
    paint();
    show();
  };
  root.addEventListener('transitionrun', themed);
  const resized = new ResizeObserver(lay);
  resized.observe(canvas);

  return {
    wake,
    set(next: boolean | null) {
      if (next === busy) return;
      busy = next;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      root.removeEventListener('transitionrun', themed);
    },
  };
}

const css = `
.dish {
  --bright: var(--straw, #c9973a);
  width: 100%;
  aspect-ratio: 1;
  color: var(--foreground, #14171c);
  transition: color 1ms;
}
.dish canvas {
  display: block;
  width: 100%;
  height: 100%;
}
`;
