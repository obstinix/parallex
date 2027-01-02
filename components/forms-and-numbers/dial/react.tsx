'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function Dial({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  onValueChange,
  format = String,
  children,
  size = 220,
  sweep = 290,
  stiffness = 260,
  damping = 24,
  endless = false,
}: DialProps) {
  const [inner, setInner] = useState(defaultValue);
  const shown = value ?? inner;
  const whole = value === undefined ? inner : Math.round(value / step) * step;
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ min, max, step, sweep, stiffness, damping, endless });
  const hand = useRef<ReturnType<typeof createHand>>(null);
  const change = useRef(onValueChange);

  useEffect(() => {
    live.current = { min, max, step, sweep, stiffness, damping, endless };
    change.current = onValueChange;
    if (value !== undefined) hand.current?.set(value);
    hand.current?.point();
  });

  useEffect(() => {
    const made = createHand(root.current!, shown, () => live.current, (next) => {
      setInner(next);
      change.current?.(next);
    });
    hand.current = made;
    return () => made.stop();
  }, []);

  return (
    <div
      ref={root}
      className="dial"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={whole}
      aria-valuetext={format(whole)}
      style={{ '--size': typeof size === 'number' ? `${size}px` : size } as CSSProperties}
    >
      <style href="dial" precedence="component">{css}</style>
      <span className="dial-turn">
        <span className="dial-notch" />
      </span>
      <span className="dial-face">{children ? children(whole) : format(whole)}</span>
    </div>
  );
}

export type DialProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  format?: (value: number) => string;
  children?: (value: number) => ReactNode;
  size?: number | string;
  sweep?: number;
  stiffness?: number;
  damping?: number;
  endless?: boolean;
};

type Settings = { min: number; max: number; step: number; sweep: number; stiffness: number; damping: number; endless: boolean };

function createHand(root: HTMLElement, start: number, read: () => Settings, tell: (value: number) => void) {
  const turn = root.querySelector<HTMLElement>('.dial-turn')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let value = start;
  let grip: { pointer: number; raw: number } | null = null;
  let frame = 0;
  let last = 0;
  let speed = 0;

  const angleOf = (next: number) => {
    const { min, max, sweep, endless } = read();
    if (endless) return ((next - min) / (max - min)) * 360;
    return ((next - min) / (max - min) - 0.5) * sweep;
  };
  let angle = angleOf(value);

  const show = () => turn.style.setProperty('--angle', `${angle.toFixed(2)}deg`);

  function choose(next: number) {
    const { min, max, step, endless } = read();
    const whole = Math.round((next - min) / step) * step;
    const room = max - min;
    const snapped = endless ? (((whole % room) + room) % room) + min : Math.min(max, Math.max(min, whole + min));
    if (snapped === value) return;
    value = snapped;
    tell(value);
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const set = angleOf(value);
    const goal = read().endless ? set + Math.round((angle - set) / 360) * 360 : set;
    speed += ((goal - angle) * stiffness - speed * damping) * seconds;
    angle += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - angle) < 0.02 && Math.abs(speed) < 0.05);
    if (resting) {
      angle = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function point() {
    if (frame || grip) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const bearing = (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
    grip = { pointer: bearing(event), raw: angle };
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const { min, max, sweep: turn, endless } = read();
    const sweep = endless ? 360 : turn;
    const now = bearing(event);
    const moved = ((now - grip.pointer + 540) % 360) - 180;
    const limit = endless ? Infinity : sweep / 2;
    grip = { pointer: now, raw: Math.min(limit, Math.max(-limit, grip.raw + moved)) };
    angle = grip.raw;
    show();
    choose(((endless ? angle : angle + sweep / 2) / sweep) * (max - min) + min);
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      grip = null;
      point();
    });
  }
  on('keydown', (event) => {
    const { min, max, step } = read();
    const leap = (max - min) / 10;
    const keys: Record<string, number> = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + leap,
      PageDown: value - leap,
      Home: min,
      End: max,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    point();
  });
  show();

  return {
    point,
    set(next: number) {
      if (!grip) value = next;
    },
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.dial {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--size);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.dial:active {
  cursor: grabbing;
}
.dial:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.dial-turn {
  position: absolute;
  inset: 0;
  rotate: var(--angle, 0deg);
}
.dial-notch {
  position: absolute;
  top: 5%;
  left: 50%;
  width: 3.4%;
  height: 15%;
  border-radius: 99px;
  background: currentColor;
  translate: -50%;
}
.dial-face {
  position: relative;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.dial {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.dial-notch {
  transition: height 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .dial:hover .dial-notch {
    height: 19%;
  }
}
.dial:active {
  scale: 0.97;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .dial,
  .dial-notch {
    transition: none;
  }
}
`;
