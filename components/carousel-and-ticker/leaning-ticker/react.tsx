'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function LeaningTicker({
  label,
  items,
  ratio = 0.9,
  lean = 0.03,
  stiffness = 95,
  damping = 6,
  gap = 34,
}: LeaningTickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ ratio, lean, stiffness, damping, gap });
  const belt = useRef<ReturnType<typeof createBelt>>(null);

  useEffect(() => {
    live.current = { ratio, lean, stiffness, damping, gap };
    belt.current?.wake();
  }, [ratio, lean, stiffness, damping, gap]);

  useEffect(() => {
    const made = createBelt(root.current!, () => live.current);
    belt.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="belt" role="img" aria-label={label}>
      <style href="leaning-ticker" precedence="component">{css}</style>
      {items.map((item, index) => (
        <div key={index} className="belt-item" style={{ width: item.width } as CSSProperties}>{item.picture}</div>
      ))}
      <div className="belt-line" />
    </div>
  );
}

export type LeaningTickerProps = {
  label: string;
  items: { width: number; picture: ReactNode }[];
  ratio?: number;
  lean?: number;
  stiffness?: number;
  damping?: number;
  gap?: number;
};

type Settings = { ratio: number; lean: number; stiffness: number; damping: number; gap: number };

function createBelt(root: HTMLElement, read: () => Settings) {
  const items = [...root.querySelectorAll<HTMLElement>('.belt-item')].map((element) => ({ element, turn: 0, speed: 0, tall: 1 }));
  const line = root.querySelector<HTMLElement>('.belt-line')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  const offset = () => (scroller instanceof Window ? scroller.scrollY : scroller.scrollTop);
  let place = 0;
  let pace = 0;
  let start = offset();
  let frame = 0;
  let last = 0;

  function show() {
    const { gap } = read();
    const whole = items.reduce((sum, { element }) => sum + element.offsetWidth + gap, 0);
    const widest = Math.max(...items.map(({ element }) => element.offsetWidth));
    const room = Math.max(whole, root.clientWidth + widest + gap);
    const spare = (room - whole) / items.length;
    let along = 0;
    for (const { element, turn } of items) {
      const x = ((((along - place) % room) + room) % room) - widest;
      along += element.offsetWidth + gap + spare;
      element.style.transform = `translateX(${x.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`;
      element.style.transformOrigin = turn > 0 ? '92% 100%' : '8% 100%';
    }
    line.style.backgroundPositionX = `${(-place).toFixed(1)}px`;
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { ratio, lean, stiffness, damping } = read();
    const goal = (offset() - start) * ratio;
    const before = pace;
    const next = calm.matches ? goal : place + (goal - place) * (1 - Math.exp(-9 * seconds));
    pace = (next - place) / seconds;
    place = next;
    const push = calm.matches ? 0 : (pace - before) / seconds;
    let busy = Math.abs(goal - place) > 0.1;
    for (const item of items) {
      item.speed += (-item.turn * (stiffness / item.tall) - item.speed * damping - push * lean * item.tall * 7) * seconds;
      item.turn += item.speed * seconds;
      const most = 21 * Math.min(1.25, item.tall);
      if (Math.abs(item.turn) > most) {
        item.turn = Math.sign(item.turn) * most;
        item.speed *= -0.3;
      }
      if (calm.matches) Object.assign(item, { turn: 0, speed: 0 });
      if (Math.abs(item.turn) < 0.03 && Math.abs(item.speed) < 0.6) Object.assign(item, { turn: 0, speed: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    for (const item of items) item.tall = Math.min(1.7, Math.max(0.55, item.element.offsetHeight / item.element.offsetWidth));
    show();
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  start = offset();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const css = `
.belt {
  position: relative;
  width: 100%;
  height: 230px;
  overflow: clip;
  overflow-clip-margin: 60px;
}
.belt-item {
  position: absolute;
  bottom: 26px;
  left: 0;
}
.belt-item > * {
  display: block;
  width: 100%;
  height: auto;
}
.belt-line {
  position: absolute;
  inset: auto 0 0;
  height: 26px;
  background: repeating-linear-gradient(90deg, transparent 0 46px, var(--background, #dde1e5) 46px 49px), var(--foreground, #14171c);
}
`;
