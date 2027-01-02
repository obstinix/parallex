'use client';

import { type CSSProperties, useEffect, useLayoutEffect, useRef } from 'react';

export function RollingNumber({
  value,
  label,
  digits = 5,
  decimals = 1,
  stiffness = 130,
  damping = 23,
  depth = 3.2,
}: RollingNumberProps) {
  const root = useRef<HTMLSpanElement>(null);
  const live = useRef({ stiffness, damping, depth, decimals });
  const roller = useRef<ReturnType<typeof createRoller>>(null);
  const first = useRef(value);

  useLayoutEffect(() => {
    live.current = { stiffness, damping, depth, decimals };
  });

  useEffect(() => {
    const made = createRoller(root.current!, () => live.current, first.current);
    roller.current = made;
    return () => made.stop();
  }, [digits, decimals]);

  useEffect(() => {
    first.current = value;
    roller.current?.roll(value);
  }, [value, depth]);

  return (
    <span ref={root} className="rolling">
      <style href="rolling-number" precedence="component">{css}</style>
      <span className="rolling-said" role="status">
        {value.toLocaleString('en', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} {label}
      </span>
      {Array.from({ length: digits + decimals }, (_, index) => (
        <span key={index} className="rolling-wheel" data-part={index >= digits || undefined} aria-hidden="true">
          <span className="rolling-drum">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
              <b key={digit} style={{ '--digit': digit } as CSSProperties}>{digit}</b>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export type RollingNumberProps = {
  value: number;
  label: string;
  digits?: number;
  decimals?: number;
  stiffness?: number;
  damping?: number;
  depth?: number;
};

type Settings = { stiffness: number; damping: number; depth: number; decimals: number };

function createRoller(root: HTMLElement, read: () => Settings, from: number) {
  const drums = [...root.querySelectorAll<HTMLElement>('.rolling-drum')].reverse();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let goal = 0;
  let shown = from * 10 ** read().decimals;
  let speed = 0;
  let frame = 0;
  let last = 0;

  function show() {
    root.style.setProperty('--depth', `${read().depth}em`);
    let lower = shown;
    drums.forEach((drum, place) => {
      const counted = place ? Math.floor(shown / 10 ** place) + Math.max(0, lower - 9) : shown;
      lower = ((counted % 10) + 10) % 10;
      const rush = Math.abs(speed) / 10 ** place;
      drum.style.setProperty('--turn', lower.toFixed(4));
      drum.style.setProperty('--clear', `${100 - Math.min(70, Math.max(0, rush - 9))}%`);
    });
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    speed += ((goal - shown) * stiffness - speed * damping) * seconds;
    shown += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - shown) < 0.002 && Math.abs(speed) < 0.02);
    if (resting) {
      shown = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function roll(value: number) {
    goal = Math.round(value * 10 ** read().decimals);
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  roll(from);
  show();

  return {
    roll,
    stop: () => cancelAnimationFrame(frame),
  };
}

const css = `
.rolling {
  --tall: 1.3em;
  display: inline-flex;
  gap: 0.055em;
  font-variant-numeric: tabular-nums;
  line-height: var(--tall);
}
.rolling-wheel {
  position: relative;
  width: 0.78em;
  height: var(--tall);
  overflow: hidden;
  border-radius: 0.07em;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  perspective: var(--depth, 3.2em);
}
.rolling-wheel[data-part] {
  background: var(--bronze, #9a4f2b);
}
.rolling-wheel::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0) 34% 66%, rgb(0 0 0 / 0.5));
  content: '';
}
.rolling-drum {
  --round: calc(var(--tall) * 1.539);
  position: absolute;
  inset: 0;
  transform: translateZ(calc(var(--round) * -1)) rotateX(calc(var(--turn, 0) * 36deg));
  transform-style: preserve-3d;
  color: color-mix(in srgb, currentcolor var(--clear, 100%), transparent);
}
.rolling-drum b {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  font-weight: inherit;
  text-align: center;
  transform: rotateX(calc(var(--digit) * -36deg)) translateZ(var(--round));
}
.rolling-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;
