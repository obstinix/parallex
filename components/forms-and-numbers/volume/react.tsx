'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

export function Volume({
  label,
  defaultValue = 62,
  onValueChange,
  width = 132,
  height = 340,
  give = 0.12,
  step = 5,
}: VolumeProps) {
  const [value, setValue] = useState(defaultValue);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ give, step });
  const change = useRef(onValueChange);

  useEffect(() => {
    live.current = { give, step };
    change.current = onValueChange;
  });

  useEffect(() => {
    const made = createFader(root.current!, defaultValue, () => live.current, (next) => {
      setValue(next);
      change.current?.(next);
    });
    return () => made.stop();
  }, []);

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
      style={{ '--width': length(width), '--height': length(height), '--level': value } as CSSProperties}
    >
      <style href="volume" precedence="component">{css}</style>
      <span className="volume-level" />
      <span className="volume-value">{value}</span>
    </div>
  );
}

export type VolumeProps = {
  label: string;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  width?: number | string;
  height?: number | string;
  give?: number;
  step?: number;
};

type Settings = { give: number; step: number };

function createFader(root: HTMLElement, start: number, read: () => Settings, tell: (value: number) => void) {
  const quit = new AbortController();
  let value = start;
  let grip: { y: number; value: number } | null = null;

  function choose(next: number) {
    const whole = Math.round(Math.min(100, Math.max(0, next)));
    if (whole === value) return;
    value = whole;
    tell(value);
  }

  function stretch(past: number) {
    const pull = read().give * (1 - Math.exp(-Math.abs(past) / 60));
    root.style.setProperty('--pull', pull.toFixed(4));
    root.style.setProperty('--hinge', past > 0 ? '100%' : '0%');
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    grip = { y: event.clientY, value };
    root.toggleAttribute('data-held', true);
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const raw = grip.value + ((grip.y - event.clientY) / root.offsetHeight) * 100;
    choose(raw);
    stretch(raw > 100 ? raw - 100 : Math.min(0, raw));
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      grip = null;
      root.toggleAttribute('data-held', false);
      stretch(0);
    });
  }
  on('keydown', (event) => {
    const { step } = read();
    const keys: Record<string, number> = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + 10,
      PageDown: value - 10,
      Home: 0,
      End: 100,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  });

  return { stop: () => quit.abort() };
}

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
