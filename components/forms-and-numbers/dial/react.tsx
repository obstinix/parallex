'use client';

import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';

export type DialProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  format?: (value: number) => string;
  children?: (value: number) => ReactNode;
  size?: number | string;
  sweep?: number;
  stiffness?: number;
  damping?: number;
};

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
`;

export function Dial({
  label,
  min = 0,
  max = 100,
  step = 1,
  defaultValue = min,
  onValueChange,
  format = String,
  children,
  size = 160,
  sweep = 290,
  stiffness = 260,
  damping = 24,
}: DialProps) {
  const [value, setValue] = useState(defaultValue);
  const turn = useRef<HTMLSpanElement>(null);
  const hand = useRef({ angle: 0, speed: 0, goal: 0, frame: 0, last: 0 });
  const grip = useRef<{ pointer: number; raw: number } | null>(null);

  const toAngle = (next: number) => ((next - min) / (max - min) - 0.5) * sweep;

  const show = () => turn.current?.style.setProperty('--angle', `${hand.current.angle}deg`);

  const spring = (now: number) => {
    const state = hand.current;
    const seconds = Math.min((now - state.last) / 1000, 0.032);
    state.last = now;
    state.speed += ((state.goal - state.angle) * stiffness - state.speed * damping) * seconds;
    state.angle += state.speed * seconds;
    const resting = Math.abs(state.goal - state.angle) < 0.02 && Math.abs(state.speed) < 0.05;
    if (resting) state.angle = state.goal;
    show();
    state.frame = resting ? 0 : requestAnimationFrame(spring);
  };

  const swingTo = (angle: number) => {
    const state = hand.current;
    state.goal = angle;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.angle = angle;
      show();
    } else if (!state.frame) {
      state.last = performance.now();
      state.frame = requestAnimationFrame(spring);
    }
  };

  const choose = (next: number) => {
    const snapped = Math.min(max, Math.max(min, Math.round((next - min) / step) * step + min));
    if (snapped !== value) {
      setValue(snapped);
      onValueChange?.(snapped);
    }
    return snapped;
  };

  useEffect(() => {
    const state = hand.current;
    state.angle = state.goal = toAngle(defaultValue);
    show();
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, []);

  const bearing = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { pointer: bearing(event), raw: hand.current.angle };
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!grip.current) return;
    const now = bearing(event);
    const moved = ((now - grip.current.pointer + 540) % 360) - 180;
    grip.current.pointer = now;
    grip.current.raw = Math.min(sweep / 2, Math.max(-sweep / 2, grip.current.raw + moved));
    cancelAnimationFrame(hand.current.frame);
    Object.assign(hand.current, { frame: 0, speed: 0, angle: grip.current.raw, goal: grip.current.raw });
    show();
    choose(((grip.current.raw + sweep / 2) / sweep) * (max - min) + min);
  };

  const letGo = () => {
    if (!grip.current) return;
    grip.current = null;
    swingTo(toAngle(value));
  };

  const press = (event: KeyboardEvent) => {
    const leap = (max - min) / 10;
    const moves: Record<string, number> = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + leap,
      PageDown: value - leap,
      Home: min,
      End: max,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    swingTo(toAngle(choose(next)));
  };

  return (
    <div
      className="dial"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      style={{ '--size': typeof size === 'number' ? `${size}px` : size } as CSSProperties}
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onKeyDown={press}
    >
      <style href="dial" precedence="component">{css}</style>
      <span className="dial-turn" ref={turn}>
        <span className="dial-notch" />
      </span>
      <span className="dial-face">{children ? children(value) : format(value)}</span>
    </div>
  );
}
