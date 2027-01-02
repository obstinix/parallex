'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

export function VerticalWheel({
  label,
  options,
  start = 0,
  onPick,
  row = 52,
  curve = 19,
  friction = 2.6,
  stiffness = 190,
  damping = 22,
}: VerticalWheelProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ row, curve, friction, stiffness, damping });
  const told = useRef(onPick);
  const wheel = useRef<ReturnType<typeof createWheel>>(null);
  const [at, setAt] = useState(start);

  useEffect(() => {
    told.current = onPick;
  });

  useEffect(() => {
    live.current = { row, curve, friction, stiffness, damping };
    wheel.current?.wake();
  }, [row, curve, friction, stiffness, damping]);

  useEffect(() => {
    const made = createWheel(root.current!, () => live.current, start, (next) => {
      setAt(next);
      told.current?.(next);
    });
    wheel.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div
      ref={root}
      className="wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={options.length - 1}
      aria-valuenow={at}
      aria-valuetext={options[at]}
      style={{ '--row': `${row}px` } as CSSProperties}
    >
      <style href="vertical-wheel" precedence="component">{css}</style>
      {options.map((option) => (
        <span key={option} aria-hidden="true">{option}</span>
      ))}
    </div>
  );
}

export type VerticalWheelProps = {
  label: string;
  options: string[];
  start?: number;
  onPick?: (index: number) => void;
  row?: number;
  curve?: number;
  friction?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { row: number; curve: number; friction: number; stiffness: number; damping: number };

function createWheel(root: HTMLElement, read: () => Settings, start: number, told: (at: number) => void) {
  const rows = [...root.querySelectorAll<HTMLElement>('span')];
  const count = rows.length;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let place = start;
  let speed = 0;
  let goal: number | null = start;
  let picked = start;
  let held: { pointer: number; y: number; at: number; far: number } | null = null;
  let frame = 0;
  let last = 0;

  const wrap = (value: number) => ((value % count) + count) % count;
  const apart = (index: number) => wrap(index - place + count / 2) - count / 2;

  function show() {
    const { row, curve } = read();
    const round = row / (2 * Math.tan((curve * Math.PI) / 360));
    rows.forEach((each, index) => {
      const off = apart(index);
      const angle = -off * curve;
      const seen = Math.abs(angle) < 88;
      each.style.visibility = seen ? 'visible' : 'hidden';
      if (!seen) return;
      each.style.transform = `translateZ(${-round.toFixed(1)}px) rotateX(${angle.toFixed(2)}deg) translateZ(${round.toFixed(1)}px)`;
      each.style.opacity = (0.16 + 0.84 * Math.max(0, 1 - Math.abs(off) * 0.9) + 0.3 * Math.max(0, 1 - Math.abs(off) / 3.4) ** 2).toFixed(3);
    });
    const now = wrap(Math.round(place));
    if (now !== picked) told((picked = now));
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { friction, stiffness, damping } = read();
    if (!held) {
      if (goal === null) {
        speed *= Math.exp(-friction * seconds);
        place += speed * seconds;
        if (Math.abs(speed) < 2.4) goal = Math.round(place + speed * 0.1);
      } else {
        speed += ((goal - place) * stiffness - speed * damping) * seconds;
        place += speed * seconds;
      }
    }
    const rest = !held && goal !== null && (calm.matches || (Math.abs(goal - place) < 0.001 && Math.abs(speed) < 0.01));
    if (rest) {
      place = goal = wrap(goal!);
      speed = 0;
    }
    show();
    frame = rest ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(by: number) {
    goal = Math.round(goal ?? place) + by;
    wake();
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, y: event.clientY, at: event.timeStamp, far: 0 };
    goal = null;
    speed = 0;
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const moved = (held.y - event.clientY) / read().row;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    place += moved;
    speed += (moved / seconds - speed) * 0.4;
    Object.assign(held, { y: event.clientY, at: event.timeStamp, far: held.far + Math.abs(moved) });
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { far, at } = held;
    held = null;
    if (event.timeStamp - at > 70 || calm.matches) speed = 0;
    speed = Math.max(-46, Math.min(46, speed));
    if (far < 0.12) {
      const box = root.getBoundingClientRect();
      goal = Math.round(place) + Math.round((event.clientY - box.top - box.height / 2) / (read().row * 0.86));
      speed = 0;
    } else if (Math.abs(speed) < 2.4) goal = Math.round(place);
    wake();
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (event.key === 'Home' || event.key === 'End') goal = event.key === 'Home' ? 0 : count - 1;
    else if (!steps[event.key]) return;
    event.preventDefault();
    if (steps[event.key]) go(steps[event.key]!);
    else wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  show();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.wheel {
  position: relative;
  display: grid;
  place-items: center;
  width: max-content;
  min-width: 1.5em;
  height: calc(var(--row) * 4.6);
  overflow: hidden;
  perspective: 620px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.wheel:active {
  cursor: grabbing;
}
.wheel:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
  border-radius: 12px;
}
.wheel span {
  grid-area: 1 / 1;
  height: var(--row);
  line-height: var(--row);
  font-variant-numeric: tabular-nums;
  backface-visibility: hidden;
}
.wheel {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .wheel:hover {
    scale: 1.03;
  }
}
.wheel:active {
  scale: 0.97;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .wheel {
    transition: none;
  }
}
`;
