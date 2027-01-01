'use client';

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';

export type VolumeProps = {
  label: string;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  width?: number | string;
  height?: number | string;
  give?: number;
};

const css = `
.volume {
  position: relative;
  width: var(--width);
  height: var(--height);
  border-radius: 36px;
  background: var(--card, #eef0f2);
  box-shadow: inset 0 0 0 1px var(--border, #b4bbc3);
  overflow: hidden;
  cursor: ns-resize;
  touch-action: none;
  user-select: none;
  transform-origin: 50% var(--hinge, 100%);
  scale: calc(1 - var(--pull, 0) * 0.5) calc(1 + var(--pull, 0));
  transition: scale 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.volume[data-held] {
  transition: none;
}
.volume:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.volume-level {
  position: absolute;
  inset: auto 0 0;
  height: calc(var(--level) * 1%);
  background: var(--foreground, #14171c);
  transition: height 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.volume[data-held] .volume-level {
  transition: none;
}
.volume-value {
  position: absolute;
  inset: auto 0 24px;
  text-align: center;
  font-size: calc(var(--width) * 0.3);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.035em;
  color: #fff;
  mix-blend-mode: difference;
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: reduce) {
  .volume,
  .volume-level {
    transition: none;
  }
}
`;

export function Volume({
  label,
  defaultValue = 50,
  onValueChange,
  width = 120,
  height = 320,
  give = 0.12,
}: VolumeProps) {
  const [value, setValue] = useState(defaultValue);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const grip = useRef({ y: 0, value: 0 });

  const choose = (next: number) => {
    const whole = Math.round(Math.min(100, Math.max(0, next)));
    if (whole === value) return;
    setValue(whole);
    onValueChange?.(whole);
  };

  const stretch = (over: number) => {
    const pull = give * (1 - Math.exp(-Math.abs(over) / 60));
    root.current?.style.setProperty('--pull', String(pull));
    root.current?.style.setProperty('--hinge', over > 0 ? '100%' : '0%');
  };

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { y: event.clientY, value };
    setHeld(true);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!held) return;
    const raw = grip.current.value + ((grip.current.y - event.clientY) / event.currentTarget.offsetHeight) * 100;
    choose(raw);
    stretch(raw > 100 ? raw - 100 : Math.min(0, raw));
  };

  const letGo = () => {
    setHeld(false);
    stretch(0);
  };

  const press = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowUp: value + 2,
      ArrowRight: value + 2,
      ArrowDown: value - 2,
      ArrowLeft: value - 2,
      PageUp: value + 10,
      PageDown: value - 10,
      Home: 0,
      End: 100,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  };

  const length = (given: number | string) => (typeof given === 'number' ? `${given}px` : given);

  return (
    <div
      ref={root}
      className="volume"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      data-held={held || undefined}
      style={{ '--width': length(width), '--height': length(height), '--level': value } as CSSProperties}
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onKeyDown={press}
    >
      <style href="volume" precedence="component">{css}</style>
      <span className="volume-level" />
      <span className="volume-value">{value}</span>
    </div>
  );
}
