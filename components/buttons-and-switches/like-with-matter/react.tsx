'use client';

import { useEffect, useRef, useState } from 'react';

export function LikeWithMatter({
  label,
  count,
  liked: first = false,
  onLike,
  grains = 420,
  pull = 62,
  drag = 5.4,
}: LikeWithMatterProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ grains, pull, drag });
  const told = useRef(onLike);
  const heart = useRef<ReturnType<typeof createHeart>>(null);
  const [liked, setLiked] = useState(first);

  useEffect(() => {
    live.current = { grains, pull, drag };
    told.current = onLike;
    heart.current?.wake();
  });

  useEffect(() => {
    const made = createHeart(root.current!, () => live.current);
    heart.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => heart.current?.set(liked), [liked]);

  return (
    <button
      ref={root}
      type="button"
      className="like"
      aria-pressed={liked}
      onClick={() => {
        setLiked(!liked);
        told.current?.(!liked);
      }}
    >
      <style href="like-with-matter" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <span className="like-name">{label}</span>
      <svg viewBox="0 0 100 92" aria-hidden="true">
        <path d="M50 86C16 60 7 44 7 29 7 15 17 7 28 7c10 0 17 5 22 15C55 12 62 7 72 7c11 0 21 8 21 22 0 15-9 31-43 57Z" />
      </svg>
      <span className="like-count">{count + (liked ? 1 : 0) - (first ? 1 : 0)}</span>
    </button>
  );
}

export type LikeWithMatterProps = {
  label: string;
  count: number;
  liked?: boolean;
  onLike?: (liked: boolean) => void;
  grains?: number;
  pull?: number;
  drag?: number;
};

type Settings = { grains: number; pull: number; drag: number };
type Grain = { x: number; y: number; vx: number; vy: number; angle: number; homeX: number; homeY: number; homeAngle: number; long: number; wait: number; here: boolean };

function createHeart(root: HTMLElement, read: () => Settings) {
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const outline = root.querySelector<SVGPathElement>('svg path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const shape = new Path2D(outline.getAttribute('d')!);
  let grains: Grain[] = [];
  let liked = false;
  let ink = '';
  let width = 0;
  let height = 0;
  let size = 1;
  let frame = 0;
  let last = 0;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 91.345) * 47453.5453;
    return wild - Math.floor(wild);
  };

  function lay() {
    const sharp = Math.min(2, devicePixelRatio || 1);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    brush.setTransform(sharp, 0, 0, sharp, 0, 0);
    const box = outline.ownerSVGElement!.getBoundingClientRect();
    const mine = canvas.getBoundingClientRect();
    size = box.width / 100;
    const [left, top] = [box.left - mine.left, box.top - mine.top];
    const count = Math.round(read().grains);
    const before = grains;
    grains = [];
    for (let seed = 0; grains.length < count && seed < count * 6; seed++) {
      const [x, y] = [chance(seed) * 100, chance(seed + 0.5) * 92];
      if (!brush.isPointInPath(shape, x * sharp, y * sharp)) continue;
      const index = grains.length;
      const away = Math.atan2(y - 46, x - 50);
      const edge = { homeX: left + x * size, homeY: top + y * size, homeAngle: away + Math.PI / 2 + (chance(seed + 7) - 0.5) * 0.9 };
      const old = before[index];
      grains.push(old ? { ...old, ...edge } : { ...edge, x: edge.homeX, y: edge.homeY, vx: 0, vy: 0, angle: edge.homeAngle, long: 3.2 + chance(seed + 3) * 3.4, wait: 0, here: liked });
      if (liked && !frame) Object.assign(grains[index]!, { x: edge.homeX, y: edge.homeY, angle: edge.homeAngle });
    }
    ink = getComputedStyle(root).getPropertyValue('--heart').trim() || '#b5302a';
    show();
  }

  function show() {
    brush.clearRect(0, 0, width, height);
    brush.strokeStyle = ink;
    brush.lineCap = 'round';
    brush.lineWidth = Math.max(1.4, size * 2.1);
    brush.beginPath();
    for (const { x, y, angle, long, here } of grains) {
      if (!here) continue;
      const half = long * size * 0.5 * Math.min(1, Math.max(0, (height - y) / 46));
      const [dx, dy] = [Math.cos(angle) * half, Math.sin(angle) * half];
      brush.moveTo(x - dx, y - dy);
      brush.lineTo(x + dx, y + dy);
    }
    brush.stroke();
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { pull, drag } = read();
    let busy = false;
    for (const grain of grains) {
      if (grain.wait > 0) {
        grain.wait -= seconds;
        busy = true;
        continue;
      }
      if (liked) {
        const [dx, dy] = [grain.homeX - grain.x, grain.homeY - grain.y];
        const far = Math.hypot(dx, dy);
        const force = pull * (1 + 60 / (far + 14));
        grain.vx += (dx * force * 0.5 - grain.vx * drag * 2.4) * seconds;
        grain.vy += (dy * force * 0.5 - grain.vy * drag * 2.4) * seconds;
        grain.angle += ((far > 6 ? Math.atan2(grain.vy, grain.vx) : grain.homeAngle) - grain.angle) * Math.min(1, seconds * 16);
        if (far < 0.4 && Math.hypot(grain.vx, grain.vy) < 4) Object.assign(grain, { x: grain.homeX, y: grain.homeY, vx: 0, vy: 0, angle: grain.homeAngle });
        else busy = true;
      } else if (grain.here) {
        grain.vy += 1500 * seconds;
        grain.angle += grain.vx * seconds * 0.05;
        busy = true;
        if (grain.y > height + 20) grain.here = false;
      }
      grain.x += grain.vx * seconds;
      grain.y += grain.vy * seconds;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (Math.round(read().grains) !== grains.length) lay();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(lay);
  resized.observe(canvas);
  const themed = () => {
    ink = getComputedStyle(root).getPropertyValue('--heart').trim() || ink;
    show();
  };
  root.addEventListener('transitionrun', themed);

  return {
    wake,
    set(next: boolean) {
      if (next === liked) return;
      liked = next;
      grains.forEach((grain, index) => {
        if (calm.matches) return Object.assign(grain, { x: grain.homeX, y: grain.homeY, vx: 0, vy: 0, angle: grain.homeAngle, here: liked, wait: 0 });
        if (liked && !grain.here) {
          const side = chance(index + 0.2) * 2 * Math.PI;
          const far = 0.3 + chance(index + 0.7) * 0.18;
          Object.assign(grain, { x: width * (0.5 + Math.cos(side) * far), y: height * (0.5 + Math.sin(side) * far), vx: -Math.sin(side) * 260, vy: Math.cos(side) * 260, here: true, wait: chance(index) * 0.28 });
        }
        if (!liked) Object.assign(grain, { vx: (chance(index + 0.4) - 0.5) * 130, vy: -chance(index + 0.9) * 170, wait: ((grain.homeY / height) * -0.35 + 0.3) * chance(index + 2) });
      });
      if (calm.matches) return show();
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
.like {
  --heart: #b5302a;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 18px;
  padding: 14px 24px 14px 18px;
  border: 0;
  border-radius: 99px;
  background: none;
  color: var(--foreground, #14171c);
  font: inherit;
  cursor: pointer;
  transition: color 1ms;
}
.like canvas {
  position: absolute;
  inset: -90px -52px;
  width: calc(100% + 104px);
  height: calc(100% + 180px);
  pointer-events: none;
}
.like svg {
  position: relative;
  display: block;
  width: 84px;
  overflow: visible;
}
.like svg path {
  fill: none;
  stroke: currentColor;
  stroke-width: 4;
  stroke-linejoin: round;
}
.like-name {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.like-count {
  position: relative;
  font-size: 46px;
  font-weight: 640;
  font-stretch: 84%;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
}
.like:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.like:active svg {
  scale: 0.94;
}
.like svg {
  transition: scale 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .like:hover svg {
    scale: 1.07;
  }
}
.like:active svg {
  scale: 0.9;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .like svg {
    transition: none;
  }
}
`;
