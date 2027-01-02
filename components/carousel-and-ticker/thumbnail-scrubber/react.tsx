'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function ThumbnailScrubber({
  label,
  children,
  thumbs,
  onScrub,
  say = (share) => `${Math.round(share * 100)} percent`,
  start = 0.3,
  bulge = 2.6,
  reach = 0.1,
  stiffness = 240,
  damping = 28,
}: ThumbnailScrubberProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ bulge, reach, stiffness, damping });
  const told = useRef(onScrub);
  const strip = useRef<ReturnType<typeof createStrip>>(null);
  const [at, setAt] = useState(start);

  useEffect(() => {
    told.current = onScrub;
  });

  useEffect(() => {
    live.current = { bulge, reach, stiffness, damping };
    strip.current?.wake();
  }, [bulge, reach, stiffness, damping]);

  useEffect(() => {
    const made = createStrip(root.current!, () => live.current, start, setAt, (share) => told.current(share));
    strip.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div className="scrub">
      <style href="thumbnail-scrubber" precedence="component">{css}</style>
      <div className="scrub-picture">{children}</div>
      <div
        ref={root}
        className="scrub-strip"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(at * 100)}
        aria-valuetext={say(at)}
      >
        {thumbs.map((thumb, index) => (
          <div key={index} className="scrub-thumb" aria-hidden="true">{thumb}</div>
        ))}
        <i className="scrub-mark" />
      </div>
    </div>
  );
}

export type ThumbnailScrubberProps = {
  label: string;
  children: ReactNode;
  thumbs: ReactNode[];
  onScrub: (share: number) => void;
  say?: (share: number) => string;
  start?: number;
  bulge?: number;
  reach?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { bulge: number; reach: number; stiffness: number; damping: number };

function createStrip(root: HTMLElement, read: () => Settings, start: number, told: (at: number) => void, scrub: (share: number) => void) {
  const thumbs = [...root.querySelectorAll<HTMLElement>('.scrub-thumb')];
  const mark = root.querySelector<HTMLElement>('.scrub-mark')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const open = { to: 0, at: 0, speed: 0 };
  let place = start;
  let speed = 0;
  let goal = start;
  let held: number | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const { bulge, reach } = read();
    const width = root.clientWidth;
    const count = thumbs.length;
    const weight = (share: number) => 1 + bulge * open.at * Math.exp(-(((share - place) / reach) ** 2));
    const fine = 6;
    const sums = [0];
    for (let i = 0; i < count * fine; i++) sums.push(sums[i]! + weight((i + 0.5) / (count * fine)));
    const sumAt = (share: number) => {
      const along = Math.min(0.99999, Math.max(0, share)) * count * fine;
      return sums[Math.floor(along)]! + (sums[Math.floor(along) + 1]! - sums[Math.floor(along)]!) * (along % 1);
    };
    const here = sumAt(place);
    const whole = sums.at(-1)!;
    const spot = (share: number) => {
      const sum = sumAt(share);
      return share <= place ? (here ? (sum / here) * place * width : 0) : place * width + ((sum - here) / (whole - here || 1)) * (1 - place) * width;
    };
    thumbs.forEach((thumb, index) => {
      const [from, to] = [spot(index / count), index === count - 1 ? width : spot((index + 1) / count)];
      thumb.style.transform = `translateX(${from.toFixed(2)}px)`;
      thumb.style.width = `${Math.max(1, to - from).toFixed(2)}px`;
    });
    mark.style.transform = `translateX(${(place * width).toFixed(2)}px)`;
    scrub(Math.min(1, Math.max(0, place)));
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    speed += ((goal - place) * stiffness - speed * damping) * seconds;
    place += speed * seconds;
    open.speed += ((open.to - open.at) * 210 - open.speed * 24) * seconds;
    open.at += open.speed * seconds;
    const rest = calm.matches || (Math.abs(goal - place) < 0.0002 && Math.abs(speed) < 0.001 && Math.abs(open.to - open.at) < 0.002 && Math.abs(open.speed) < 0.01);
    if (rest) {
      place = goal;
      speed = 0;
      Object.assign(open, { at: open.to, speed: 0 });
    }
    show();
    frame = rest ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(share: number) {
    goal = Math.min(1, Math.max(0, share));
    told(goal);
    wake();
  }

  function point(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    go((event.clientX - box.left) / box.width);
  }

  function grab(event: PointerEvent) {
    if (held !== null || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = event.pointerId;
    open.to = 1;
    point(event);
  }

  function letGo(event: PointerEvent) {
    if (held !== event.pointerId) return;
    held = null;
    open.to = event.pointerType === 'mouse' ? 0.35 : 0;
    wake();
  }

  function hover(event: PointerEvent) {
    if (held !== null || event.pointerType !== 'mouse') return;
    open.to = event.type === 'pointerleave' ? 0 : 0.35;
    wake();
  }

  function press(event: KeyboardEvent) {
    const step = 1 / thumbs.length;
    const moves: Record<string, number> = { ArrowLeft: goal - step / 4, ArrowDown: goal - step / 4, ArrowRight: goal + step / 4, ArrowUp: goal + step / 4, PageDown: goal - step, PageUp: goal + step, Home: 0, End: 1 };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', (event) => held === event.pointerId && point(event), { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('pointerenter', hover, { signal: quit.signal });
  root.addEventListener('pointerleave', hover, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);
  show();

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
.scrub {
  display: grid;
  gap: 12px;
  width: 100%;
}
.scrub-picture {
  overflow: hidden;
  border-radius: 18px;
}
.scrub-strip {
  position: relative;
  height: 62px;
  overflow: hidden;
  border-radius: 10px;
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
}
.scrub-strip:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.scrub-thumb {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  box-shadow: inset -1px 0 var(--background, #dde1e5);
}
.scrub-thumb > * {
  position: absolute;
  top: 0;
  left: 50%;
  min-width: 100%;
  height: 100%;
  object-fit: cover;
  translate: -50% 0;
}
.scrub-mark {
  position: absolute;
  inset: 0 auto 0 -2px;
  width: 4px;
  background: var(--card, #eef0f2);
  box-shadow: 0 0 0 2px var(--foreground, #14171c);
}
`;
