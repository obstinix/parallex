'use client';

import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';

export function Rating({
  label,
  value: given,
  defaultValue = 0,
  onValueChange,
  stars = 5,
  says = (value) => `${value} of ${stars}`,
  name,
  climb = 0,
  size = 62,
  gap = 8,
  lag = 46,
  stiffness = 190,
  damping = 11,
}: RatingProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = given ?? inner;
  const id = useId();
  const root = useRef<HTMLFieldSetElement>(null);
  const live = useRef({ lag, stiffness, damping });
  const row = useRef<ReturnType<typeof createStars>>(null);
  const choose = useRef((_: number) => {});

  useEffect(() => {
    live.current = { lag, stiffness, damping };
    row.current?.wake();
  }, [lag, stiffness, damping]);

  useEffect(() => {
    choose.current = (next) => {
      setInner(next);
      if (next !== value) onValueChange?.(next);
    };
  }, [onValueChange, value]);

  useEffect(() => {
    const made = createStars(root.current!, () => live.current, value, (next) => choose.current(next));
    row.current = made;
    return () => made.stop();
  }, [stars]);

  useEffect(() => row.current?.set(value), [value]);

  return (
    <fieldset ref={root} className="stars" style={{ '--size': `${size}px`, '--gap': `${gap}px` } as CSSProperties}>
      <style href="rating" precedence="component">{css}</style>
      <legend>{label}</legend>
      {Array.from({ length: stars }, (_, index) => (
        <label key={index} style={{ '--down': `${index * climb}px` } as CSSProperties}>
          <input
            type="radio"
            name={name ?? id}
            value={index + 1}
            aria-label={says(index + 1)}
            checked={value === index + 1}
            onChange={() => choose.current(index + 1)}
          />
          <svg viewBox="-50 -50 100 100" aria-hidden="true">
            <path className="stars-rays" d="M0-34V-46M32.3-10.5 43.7-14.2M20 27.5 27 37.2M-20 27.5-27 37.2M-32.3-10.5-43.7-14.2" />
            <g>
              <path d={star} />
              <path className="stars-lit" d={star} />
            </g>
          </svg>
        </label>
      ))}
    </fieldset>
  );
}

export type RatingProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  stars?: number;
  says?: (value: number) => string;
  name?: string;
  climb?: number;
  size?: number;
  gap?: number;
  lag?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { lag: number; stiffness: number; damping: number };
type Star = { group: SVGGElement; lit: SVGPathElement; rays: SVGPathElement; on: boolean; due: number; light: number; turn: number; spin: number; grow: number; growing: number; flash: number };

const star = `M${Array.from({ length: 10 }, (_, index) => {
  const turn = (index * Math.PI) / 5 - Math.PI / 2;
  const far = index % 2 ? 19 : 34;
  return `${(Math.cos(turn) * far).toFixed(2)} ${(Math.sin(turn) * far).toFixed(2)}`;
}).join('L')}Z`;

function createStars(root: HTMLElement, read: () => Settings, start: number, tell: (value: number) => void) {
  const labels = [...root.querySelectorAll<HTMLElement>('label')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const fifth = 72;
  const row: Star[] = labels.map((label, index) => ({
    group: label.querySelector('g')!,
    lit: label.querySelector('.stars-lit')!,
    rays: label.querySelector('.stars-rays')!,
    on: index < start,
    due: -1,
    light: index < start ? 1 : 0,
    turn: 0,
    spin: 0,
    grow: 1,
    growing: 0,
    flash: 1,
  }));
  let value = start;
  let over = 0;
  let near: number | null = null;
  let held: number | null = null;
  let before = start;
  let frame = 0;
  let last = 0;

  function draw() {
    for (const { group, lit, rays, turn, grow, light, flash } of row) {
      group.style.transform = `rotate(${turn.toFixed(2)}deg) scale(${Math.max(0, grow).toFixed(4)})`;
      lit.style.transform = `scale(${light.toFixed(3)})`;
      rays.style.transform = `scale(${(0.72 + flash * 0.5).toFixed(3)})`;
      rays.style.opacity = (flash < 1 ? 1 - flash : 0).toFixed(3);
    }
  }

  function aim(now: number) {
    const shown = over || value;
    const from = row.filter(({ on, due }) => (due < 0 ? on : !on)).length;
    row.forEach((each, index) => {
      const wanted = index < shown;
      const heading = each.due < 0 ? each.on : !each.on;
      if (wanted === heading) return;
      const order = wanted ? index - Math.min(from, index) : Math.max(0, from - 1 - index);
      each.due = each.on === wanted ? -1 : now + order * read().lag;
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    row.forEach((each, index) => {
      if (each.due >= 0 && now >= each.due) {
        each.due = -1;
        each.on = !each.on;
        each.turn -= each.on ? fifth : -fifth;
        each.growing += each.on ? 7 : -3;
        each.flash = each.on ? 0 : 1;
      }
      const close = near === null ? 0 : Math.exp(-(((near - index) / 0.9) ** 2));
      const size = (each.on ? 1.1 : 0.94) + close * 0.12 - (held !== null && near !== null && Math.round(near) === index ? 0.16 : 0);
      each.spin += (-each.turn * stiffness - each.spin * damping * 1.1) * seconds;
      each.turn += each.spin * seconds;
      each.growing += ((size - each.grow) * stiffness * 1.5 - each.growing * damping * 1.3) * seconds;
      each.grow += each.growing * seconds;
      each.light += ((each.on ? 1 : 0) - each.light) * Math.min(1, seconds * 17);
      each.flash = Math.min(1, each.flash + seconds * 2.3);
      const rest = Math.abs(each.turn) + Math.abs(each.spin) / 30 + Math.abs(size - each.grow) * 60 + Math.abs(each.growing) * 8;
      if (calm.matches || (each.due < 0 && rest < 0.25 && Math.abs((each.on ? 1 : 0) - each.light) < 0.01 && each.flash === 1)) {
        if (calm.matches && each.due >= 0) each.on = index < (over || value);
        Object.assign(each, { due: -1, turn: 0, spin: 0, grow: calm.matches ? (each.on ? 1.1 : 0.94) : size, growing: 0, light: each.on ? 1 : 0, flash: 1 });
      } else busy = true;
    });
    draw();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function show() {
    aim(performance.now());
    wake();
  }

  const spot = (event: PointerEvent) => {
    const [first, final] = [labels[0]!.getBoundingClientRect(), labels[labels.length - 1]!.getBoundingClientRect()];
    const pace = labels.length > 1 ? (final.left - first.left) / (labels.length - 1) : first.width;
    return (event.clientX - first.left - first.width / 2) / (pace || 1);
  };
  const pick = (at: number) => Math.min(row.length, Math.max(1, Math.round(at) + 1));

  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' && held === null) return;
    near = spot(event);
    over = pick(near);
    show();
  }, listen);
  root.addEventListener('pointerleave', () => {
    if (held !== null) return;
    near = null;
    over = 0;
    show();
  }, listen);
  root.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    root.toggleAttribute('data-hand', true);
    held = event.pointerId;
    before = value;
    near = spot(event);
    over = pick(near);
    show();
  }, listen);
  for (const type of ['pointerup', 'pointercancel'] as const) {
    root.addEventListener(type, (event) => {
      if (event.pointerId !== held) return;
      held = null;
      const chosen = over;
      if (event.pointerType !== 'mouse') near = null;
      over = 0;
      if (type === 'pointerup') {
        value = chosen === before ? 0 : chosen;
        tell(value);
        const input = labels[chosen - 1]!.querySelector('input')!;
        input.focus({ preventScroll: true });
      }
      show();
    }, listen);
  }
  root.addEventListener('click', (event) => {
    if (event.detail) event.preventDefault();
  }, listen);
  root.addEventListener('keydown', (event) => {
    root.toggleAttribute('data-hand', false);
    if (event.key !== 'Backspace' && event.key !== 'Delete' && event.key !== '0') return;
    event.preventDefault();
    value = 0;
    tell(0);
    show();
  }, listen);
  for (const each of row) each.grow = each.on ? 1.1 : 0.94;
  draw();

  return {
    wake,
    set(next: number) {
      if (next === value) return;
      value = next;
      show();
    },
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.stars {
  --star: #b9bfc6;
  --star-lit: #e8a613;
  display: flex;
  gap: var(--gap);
  width: max-content;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  touch-action: pan-y;
  user-select: none;
}
.stars legend {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.stars label {
  position: relative;
  flex: 0 1 var(--size);
  min-width: 0;
  translate: 0 var(--down, 0);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.stars input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}
.stars svg {
  display: block;
  width: 100%;
  overflow: visible;
  border-radius: 14px;
}
.stars path {
  fill: var(--star);
  stroke: var(--star);
  stroke-linejoin: round;
  stroke-width: 13;
}
.stars .stars-lit {
  fill: var(--star-lit);
  stroke: var(--star-lit);
}
.stars .stars-rays {
  opacity: 0;
  stroke: var(--star-lit);
  stroke-linecap: round;
  stroke-width: 5;
}
.stars:not([data-hand]) input:focus-visible + svg {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: 1px;
}
`;
