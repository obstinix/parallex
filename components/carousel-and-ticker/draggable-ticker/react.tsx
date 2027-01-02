'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function DraggableTicker({
  label,
  children,
  pace = 90,
  hovering = 0.25,
  friction = 2.2,
  lean = 7,
}: DraggableTickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, hovering, friction, lean });
  const belt = useRef<ReturnType<typeof createBelt>>(null);
  const [copies, setCopies] = useState(2);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    live.current = { pace, hovering, friction, lean };
    belt.current?.wake();
  }, [pace, hovering, friction, lean]);

  useEffect(() => {
    const made = createBelt(root.current!, () => live.current, setCopies);
    belt.current = made;
    return () => made.stop();
  }, []);

  const hold = () => {
    belt.current?.hold(!held);
    setHeld(!held);
  };

  return (
    <div className="ticker">
      <style href="draggable-ticker" precedence="component">{css}</style>
      <div ref={root} className="ticker-window" role="group" aria-label={label} tabIndex={0}>
        <div className="ticker-belt">
          {Array.from({ length: copies }, (_, index) => (
            <div key={index} className="ticker-run" aria-hidden={index > 0}>{children}</div>
          ))}
        </div>
      </div>
      <button type="button" className="ticker-hold" aria-pressed={held} onClick={hold}>{held ? 'Run' : 'Hold'}</button>
    </div>
  );
}

export type DraggableTickerProps = {
  label: string;
  children: ReactNode;
  pace?: number;
  hovering?: number;
  friction?: number;
  lean?: number;
};

type Settings = { pace: number; hovering: number; friction: number; lean: number };

function createBelt(root: HTMLElement, read: () => Settings, need: (copies: number) => void) {
  const belt = root.querySelector<HTMLElement>('.ticker-belt')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let length = 1;
  let place = 0;
  let speed = 0;
  let over = false;
  let stopped = false;
  let seen = true;
  let grip: { x: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  const wanted = () => {
    const { pace, hovering } = read();
    if (stopped || calm.matches) return 0;
    return -pace * (over ? hovering : 1);
  };

  function show() {
    place = ((place % length) - length) % length;
    const bend = Math.max(-1, Math.min(1, speed / 2200)) * read().lean;
    belt.style.transform = `translate3d(${place.toFixed(2)}px, 0, 0) skewX(${bend.toFixed(2)}deg)`;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    if (!grip) {
      speed += (wanted() - speed) * (1 - Math.exp(-read().friction * seconds));
      place += speed * seconds;
    }
    show();
    const resting = !grip && wanted() === 0 && Math.abs(speed) < 1;
    if (resting) speed = 0;
    frame = resting || !seen ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function measure() {
    const run = belt.firstElementChild as HTMLElement;
    length = Math.max(1, run.offsetWidth);
    need(Math.ceil(root.clientWidth / length) + 2);
    show();
    wake();
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerenter', (event) => {
    over = event.pointerType === 'mouse';
    wake();
  });
  on('pointerleave', () => {
    over = false;
    wake();
  });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    grip = { x: event.clientX, at: performance.now() };
    speed = 0;
    wake();
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const now = performance.now();
    const dx = event.clientX - grip.x;
    place += dx;
    speed += (dx / (Math.max(now - grip.at, 8) / 1000) - speed) * 0.35;
    grip = { x: event.clientX, at: now };
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      if (grip && (calm.matches || performance.now() - grip.at > 90)) speed = 0;
      grip = null;
      wake();
    });
  }
  on('keydown', (event) => {
    const push = { ArrowLeft: 900, ArrowRight: -900 }[event.key];
    if (!push) return;
    event.preventDefault();
    if (calm.matches) place += push * 0.2;
    else speed += push;
    show();
    wake();
  });
  const resized = new ResizeObserver(measure);
  resized.observe(root);
  resized.observe(belt.firstElementChild!);
  const visible = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    wake();
  });
  visible.observe(root);

  return {
    wake,
    hold(next: boolean) {
      stopped = next;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      visible.disconnect();
      quit.abort();
    },
  };
}

const css = `
.ticker {
  display: grid;
  justify-items: start;
  gap: 20px;
  width: 100%;
}
.ticker-window {
  width: 100%;
  overflow: hidden;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.ticker-window:active {
  cursor: grabbing;
}
.ticker-window:focus-visible,
.ticker-hold:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.ticker-belt {
  display: flex;
  width: max-content;
  will-change: transform;
}
.ticker-run {
  display: flex;
  flex: none;
}
.ticker-hold {
  min-width: 72px;
  height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 99px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  font: inherit;
  font-size: 15px;
  cursor: pointer;
}
`;
