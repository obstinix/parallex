'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function SheetWithStops({
  label,
  head,
  children,
  stops = [0.26, 0.56, 0.94],
  names = ['Low', 'Half open', 'Open'],
  start = 0,
  onStop,
  radius = 26,
  stiffness = 340,
  damping = 34,
  throws = 0.16,
}: SheetWithStopsProps) {
  const root = useRef<HTMLElement>(null);
  const live = useRef({ stops, stiffness, damping, throws });
  const told = useRef(onStop);
  const [at, setAt] = useState(start);

  useEffect(() => {
    live.current = { stops, stiffness, damping, throws };
    told.current = onStop;
  });

  useEffect(() => {
    const made = createSheet(root.current!, () => live.current, start, (stop) => {
      setAt(stop);
      told.current?.(stop);
    });
    return () => made.stop();
  }, []);

  return (
    <section
      ref={root}
      className="stops"
      aria-label={label}
      data-full={at === stops.length - 1 || undefined}
      style={{ '--start': stops[start], '--radius': `${radius}px` } as CSSProperties}
    >
      <style href="sheet-with-stops" precedence="component">{css}</style>
      <div
        className="stops-handle"
        role="slider"
        tabIndex={0}
        aria-label={`Height of ${label}`}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={stops.length - 1}
        aria-valuenow={at}
        aria-valuetext={names[at]}
      />
      <div className="stops-head">{head}</div>
      <div className="stops-body">{children}</div>
    </section>
  );
}

export type SheetWithStopsProps = {
  label: string;
  head: ReactNode;
  children: ReactNode;
  stops?: number[];
  names?: string[];
  start?: number;
  onStop?: (stop: number) => void;
  radius?: number;
  stiffness?: number;
  damping?: number;
  throws?: number;
};

type Settings = { stops: number[]; stiffness: number; damping: number; throws: number };

function createSheet(sheet: HTMLElement, read: () => Settings, start: number, told: (stop: number) => void) {
  const room = sheet.parentElement!;
  const handle = sheet.querySelector<HTMLElement>('.stops-handle')!;
  const body = sheet.querySelector<HTMLElement>('.stops-body')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let at = start;
  let up = read().stops[at]!;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let held: { pointer: number; y: number; from: number; lastY: number; time: number; moved: boolean } | null = null;
  let dragged = false;

  function show() {
    const height = room.clientHeight;
    body.style.height = `${height * read().stops.at(-1)! - body.offsetTop}px`;
    sheet.style.transform = `translateY(${(height * (1 - up)).toFixed(2)}px)`;
    room.style.setProperty('--cover', `${(height * up).toFixed(2)}px`);
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    if (held?.moved) return void (frame = 0);
    const { stops, stiffness, damping } = read();
    const goal = stops[at]!;
    speed += ((goal - up) * stiffness - speed * damping) * seconds;
    up += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - up) < 0.0004 && Math.abs(speed) < 0.004);
    if (resting) {
      up = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function go(stop: number) {
    const next = Math.min(read().stops.length - 1, Math.max(0, stop));
    if (next !== at) told(next);
    at = next;
    if (at < read().stops.length - 1) body.scrollTop = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    dragged = false;
    held = { pointer: event.pointerId, y: event.clientY, from: up, lastY: event.clientY, time: event.timeStamp, moved: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const far = event.clientY - held.y;
    if (!held.moved) {
      if (Math.abs(far) < 6) return;
      const reading = body.contains(event.target as Node) && at === read().stops.length - 1;
      if (reading && (body.scrollTop > 0 || far < 0)) return void (held = null);
      held.moved = dragged = true;
      held.from = up;
      held.y = event.clientY;
      sheet.setPointerCapture(event.pointerId);
      return;
    }
    const { stops } = read();
    const height = room.clientHeight;
    const wanted = held.from - far / height;
    const inside = Math.min(stops.at(-1)!, Math.max(stops[0]!, wanted));
    const seconds = Math.max(0.001, (event.timeStamp - held.time) / 1000);
    up = inside + (wanted - inside) * 0.18;
    speed += ((held.lastY - event.clientY) / height / seconds - speed) * 0.4;
    held.lastY = event.clientY;
    held.time = event.timeStamp;
    show();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moved, time } = held;
    held = null;
    if (!moved) return;
    if (event.timeStamp - time > 60) speed = 0;
    const { stops, throws } = read();
    const landing = up + speed * throws;
    go(stops.reduce((best, stop, index) => (Math.abs(stop - landing) < Math.abs(stops[best]! - landing) ? index : best), 0));
  }

  function press(event: KeyboardEvent) {
    const top = read().stops.length - 1;
    const onward = at === top ? 0 : at + 1;
    const moves: Record<string, number> = { ArrowUp: at + 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowLeft: at - 1, Home: 0, End: top, Enter: onward, ' ': onward };
    const stop = moves[event.key];
    if (stop === undefined) return;
    event.preventDefault();
    go(stop);
  }

  const settle = () => {
    body.style.touchAction = at === read().stops.length - 1 ? (body.scrollTop > 0 ? 'pan-y' : 'pan-down') : 'none';
  };

  sheet.addEventListener('pointerdown', grab, { signal: quit.signal });
  sheet.addEventListener('pointermove', drag, { signal: quit.signal });
  sheet.addEventListener('pointerup', letGo, { signal: quit.signal });
  sheet.addEventListener('pointercancel', letGo, { signal: quit.signal });
  sheet.addEventListener('pointerover', settle, { signal: quit.signal });
  sheet.addEventListener(
    'click',
    (event) => {
      if (!dragged) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true, signal: quit.signal },
  );
  handle.addEventListener('click', () => go(at === read().stops.length - 1 ? 0 : at + 1), { signal: quit.signal });
  handle.addEventListener('keydown', press, { signal: quit.signal });
  body.addEventListener('scroll', settle, { passive: true, signal: quit.signal });
  body.addEventListener('focusin', () => at === 0 && go(1), { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(room);
  show();

  return {
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.stops {
  position: absolute;
  inset: 0 0 -160px;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  transform: translateY(calc((1 - var(--start)) * (100% - 160px)));
}
.stops-handle {
  flex: none;
  display: grid;
  place-items: center;
  height: 36px;
  border-radius: var(--radius) var(--radius) 0 0;
  cursor: grab;
  touch-action: none;
}
.stops-handle::before {
  width: 46px;
  height: 5px;
  border-radius: 3px;
  background: var(--slate, #4c545e);
  content: '';
}
.stops-handle:active {
  cursor: grabbing;
}
.stops-handle:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -5px;
}
.stops-head {
  flex: none;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.stops-body {
  flex: none;
  overflow: hidden;
  overscroll-behavior: contain;
}
.stops[data-full] .stops-body {
  overflow-y: auto;
}
.stops-handle::before {
  transition: width 160ms cubic-bezier(0.2, 0.8, 0.2, 1), height 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .stops-handle:hover::before {
    width: 64px;
  }
}
.stops-handle:active::before {
  width: 84px;
  height: 7px;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .stops-handle::before {
    transition: none;
  }
}
`;
