'use client';

import { useEffect, useId, useRef } from 'react';

export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  onMove,
  stiffness = 300,
  damping = 26,
  squash = 0.5,
}: SegmentedControlProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, squash });
  const calls = useRef({ onChange, onMove });
  const thumb = useRef<ReturnType<typeof createThumb>>(null);
  const name = useId();
  const at = options.indexOf(value);

  useEffect(() => {
    live.current = { stiffness, damping, squash };
    calls.current = { onChange, onMove };
  });

  useEffect(() => {
    const made = createThumb(root.current!, () => live.current, (place) => calls.current.onMove?.(place));
    thumb.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => thumb.current?.go(at), [at]);

  return (
    <div ref={root} className="segments" role="radiogroup" aria-label={label}>
      <style href="segmented-control" precedence="component">{css}</style>
      {options.map((option) => (
        <label key={option}>
          <input type="radio" name={name} value={option} checked={option === value} onChange={() => onChange(option)} />
          <span>{option}</span>
        </label>
      ))}
      <div className="segments-thumb" aria-hidden="true">
        {options.map((option) => (
          <span key={option}>{option}</span>
        ))}
      </div>
    </div>
  );
}

export type SegmentedControlProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  onMove?: (place: number) => void;
  stiffness?: number;
  damping?: number;
  squash?: number;
};

type Settings = { stiffness: number; damping: number; squash: number };

function createThumb(root: HTMLElement, read: () => Settings, moved: (place: number) => void) {
  const thumb = root.querySelector<HTMLElement>('.segments-thumb')!;
  const inputs = [...root.querySelectorAll('input')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let goal = Math.max(0, inputs.findIndex((input) => input.checked));
  let place = goal;
  let speed = 0;
  let held: { pointer: number; x: number; from: number; moving: boolean } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const inner = thumb.clientWidth;
    const one = inner / inputs.length;
    const end = inputs.length - 1;
    const over = place < 0 ? place : place > end ? place - end : 0;
    const inside = Math.min(end, Math.max(0, place));
    const press = Math.abs(over) * one * read().squash;
    const stretch = Math.min(one * 0.22, Math.abs(speed) * one * 0.018);
    const left = Math.max(0, inside * one - (speed < 0 ? 0 : stretch) + (over > 0 ? press : 0));
    const right = Math.max(0, inner - (inside + 1) * one - (speed > 0 ? 0 : stretch) + (over < 0 ? press : 0));
    thumb.style.clipPath = `inset(${(press * 0.12).toFixed(1)}px ${right.toFixed(2)}px ${(press * 0.12).toFixed(1)}px ${left.toFixed(2)}px round 99px)`;
    moved(inside);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    if (!held?.moving) {
      speed += ((goal - place) * stiffness - speed * damping) * seconds;
      place += speed * seconds;
      if (calm.matches || (Math.abs(goal - place) < 0.001 && Math.abs(speed) < 0.02)) {
        place = goal;
        speed = 0;
      }
    }
    show();
    frame = !held?.moving && place !== goal ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    const box = root.getBoundingClientRect();
    const over = Math.floor(((event.clientX - box.left) / box.width) * inputs.length);
    if (over !== goal) return;
    held = { pointer: event.pointerId, x: event.clientX, from: place, moving: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const far = event.clientX - held.x;
    if (!held.moving) {
      if (Math.abs(far) < 4) return;
      root.setPointerCapture(event.pointerId);
      held.moving = true;
    }
    const end = inputs.length - 1;
    const raw = held.from + far / (thumb.clientWidth / inputs.length);
    place = raw < 0 ? -0.5 * (1 - Math.exp(raw * 1.4)) : raw > end ? end + 0.5 * (1 - Math.exp((end - raw) * 1.4)) : raw;
    speed = 0;
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moving } = held;
    held = null;
    if (!moving) return;
    const next = Math.min(inputs.length - 1, Math.max(0, Math.round(place)));
    root.addEventListener('click', (click) => click.preventDefault(), { capture: true, once: true });
    setTimeout(() => {
      inputs[next]!.click();
      inputs[next]!.focus({ preventScroll: true });
    });
    wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);

  return {
    wake,
    go(next: number) {
      goal = next;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.segments {
  position: relative;
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  box-sizing: border-box;
  width: 100%;
  padding: 5px;
  border-radius: 99px;
  background: var(--card, #eef0f2);
  touch-action: pan-y;
  user-select: none;
}
.segments label {
  position: relative;
  cursor: pointer;
}
.segments input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.segments span {
  display: grid;
  place-items: center;
  min-height: 46px;
  padding: 0 8px;
  font-weight: 600;
  text-align: center;
}
.segments:has(:focus-visible) {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.segments-thumb {
  position: absolute;
  inset: 5px;
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  pointer-events: none;
}
.segments-thumb {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.segments label span {
  pointer-events: none;
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .segments label:hover span {
    translate: 0 -2px;
  }
}
.segments:active .segments-thumb {
  scale: 0.985 0.92;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .segments-thumb,
  .segments label span {
    transition: none;
  }
}
`;
