'use client';

import { useEffect, useRef } from 'react';

export function NumberScrubber({
  label,
  value,
  onChange,
  onMove,
  min,
  max,
  step = 1,
  say = (number) => String(number),
  spacing = 9,
  friction = 4.2,
  grip = 0.55,
}: NumberScrubberProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ min, max, step, spacing, friction, grip });
  const calls = useRef({ onChange, onMove });
  const tape = useRef<ReturnType<typeof createTape>>(null);

  useEffect(() => {
    live.current = { min, max, step, spacing, friction, grip };
    calls.current = { onChange, onMove };
    tape.current?.wake();
  });

  useEffect(() => {
    const made = createTape(root.current!, () => live.current, {
      change: (next) => calls.current.onChange(next),
      move: (place) => calls.current.onMove?.(place),
    });
    tape.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => tape.current?.set(value), [value]);

  return (
    <div ref={root} className="scrubber">
      <style href="number-scrubber" precedence="component">{css}</style>
      <div className="scrubber-number" role="spinbutton" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={say(value)}>{say(value)}</div>
      <svg className="scrubber-tape" aria-hidden="true">
        <path />
        <path />
        <path />
      </svg>
      <input type="text" inputMode="numeric" aria-label={label} hidden />
    </div>
  );
}

export type NumberScrubberProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  onMove?: (place: number) => void;
  min: number;
  max: number;
  step?: number;
  say?: (number: number) => string;
  spacing?: number;
  friction?: number;
  grip?: number;
};

type Settings = { min: number; max: number; step: number; spacing: number; friction: number; grip: number };
type Calls = { change: (value: number) => void; move: (place: number) => void };

function createTape(root: HTMLElement, read: () => Settings, calls: Calls) {
  const number = root.querySelector<HTMLElement>('.scrubber-number')!;
  const input = root.querySelector('input')!;
  const [small, large, needle] = [...root.querySelectorAll<SVGPathElement>('.scrubber-tape path')] as [SVGPathElement, SVGPathElement, SVGPathElement];
  const svg = needle.ownerSVGElement!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let said = Number(number.ariaValueNow);
  let place = said / read().step;
  let speed = 0;
  let goal: number | null = null;
  let held: { pointer: number; x: number; at: number; moved: boolean } | null = null;
  let frame = 0;
  let last = 0;

  const ends = () => {
    const { min, max, step } = read();
    return [min / step, max / step] as const;
  };

  function show() {
    const { spacing } = read();
    const [low, high] = ends();
    const [wide, tall] = [svg.clientWidth, svg.clientHeight];
    const middle = wide / 2;
    let [thin, thick] = ['', ''];
    const reach = Math.ceil(middle / spacing) + 1;
    for (let tick = Math.max(Math.ceil(low), Math.floor(place) - reach); tick <= Math.min(high, Math.ceil(place) + reach); tick++) {
      const x = middle + (tick - place) * spacing;
      const near = Math.max(0, 1 - Math.abs(x - middle) / middle);
      const long = tall * (tick % 6 ? 0.34 : 0.62) * (0.45 + 0.55 * near);
      if (tick % 6) thin += `M${x.toFixed(1)} ${tall}v${(-long).toFixed(1)}`;
      else thick += `M${x.toFixed(1)} ${tall}v${(-long).toFixed(1)}`;
    }
    small.setAttribute('d', thin);
    large.setAttribute('d', thick);
    needle.setAttribute('d', `M${middle} ${tall}V0`);
    calls.move(place * read().step);
  }

  function tell() {
    const { min, max, step } = read();
    const next = Math.min(max, Math.max(min, Number((Math.round(place) * step).toFixed(6))));
    if (next === said) return;
    said = next;
    calls.change(next);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { friction } = read();
    const [low, high] = ends();
    if (!held) {
      if (goal === null && Math.abs(speed) < 7) goal = Math.min(high, Math.max(low, Math.round(place + speed / 14)));
      if (goal === null) {
        speed *= Math.exp(-friction * seconds);
        if (place < low || place > high) speed += ((place < low ? low : high) - place) * 190 * seconds - speed * 15 * seconds;
      } else speed += ((goal - place) * 260 - speed * 30) * seconds;
      place += speed * seconds;
      if (goal !== null && (calm.matches || (Math.abs(goal - place) < 0.004 && Math.abs(speed) < 0.05))) [place, speed] = [goal, 0];
      if (goal === null || speed) tell();
    }
    show();
    frame = held || speed || (goal !== null && place !== goal) || goal === null ? requestAnimationFrame(tick) : 0;
    if (!frame) tell();
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0 || event.target === input) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX, at: event.timeStamp, moved: false };
    [speed, goal] = [0, null];
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { spacing, grip } = read();
    const [low, high] = ends();
    const far = event.clientX - held.x;
    if (!held.moved && Math.abs(far) < 3) return;
    if (!held.moved) root.toggleAttribute('data-held', true);
    held.moved = true;
    const loose = place < low || place > high ? 0.3 : 1;
    const moved = (-far / spacing) * grip * loose * 2;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    place += moved;
    speed += (moved / seconds - speed) * 0.35;
    Object.assign(held, { x: event.clientX, at: event.timeStamp });
    tell();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moved, at } = held;
    held = null;
    root.toggleAttribute('data-held', false);
    if (!moved) {
      goal = Math.round(place);
      if (event.type === 'pointerup') edit();
    }
    if (event.timeStamp - at > 90 || calm.matches) speed = 0;
    speed = Math.max(-260, Math.min(260, speed));
    wake();
  }

  function edit() {
    input.value = String(said);
    input.hidden = false;
    number.style.visibility = 'hidden';
    input.focus();
    input.select();
  }

  function leave(keep: boolean) {
    if (input.hidden) return;
    const { min, max, step } = read();
    const typed = Number.parseFloat(input.value.replace(',', '.'));
    const inside = document.activeElement === input;
    input.hidden = true;
    number.style.visibility = '';
    if (inside) number.focus({ preventScroll: true });
    if (!keep || Number.isNaN(typed)) return;
    goal = Math.round(Math.min(max, Math.max(min, typed)) / step);
    wake();
  }

  function press(event: KeyboardEvent) {
    const [low, high] = ends();
    const now = goal ?? Math.round(place);
    const next = { ArrowUp: now + 1, ArrowRight: now + 1, ArrowDown: now - 1, ArrowLeft: now - 1, PageUp: now + 6, PageDown: now - 6, Home: low, End: high }[event.key];
    if (event.key === 'Enter' || /^\d$/.test(event.key)) {
      event.preventDefault();
      edit();
      if (event.key !== 'Enter') input.value = event.key;
      return;
    }
    if (next === undefined) return;
    event.preventDefault();
    goal = Math.min(high, Math.max(low, next));
    wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  number.addEventListener('keydown', press, { signal: quit.signal });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') leave(true);
    else if (event.key === 'Escape') leave(false);
  }, { signal: quit.signal });
  input.addEventListener('blur', () => leave(true), { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);
  goal = Math.round(place);
  show();

  return {
    wake,
    set(next: number) {
      if (held || next === said) return;
      said = next;
      goal = next / read().step;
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
.scrubber {
  position: relative;
  width: 100%;
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
}
.scrubber-number {
  text-align: center;
  font-variant-numeric: tabular-nums;
  outline: none;
}
.scrubber-number:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
  border-radius: 12px;
}
.scrubber-tape {
  display: block;
  width: 100%;
  height: 46px;
}
.scrubber-tape path {
  fill: none;
  stroke: var(--slate, #4c545e);
  stroke-width: 2;
}
.scrubber-tape path:nth-child(2) {
  stroke: var(--foreground, #14171c);
  stroke-width: 3;
}
.scrubber-tape path:nth-child(3) {
  stroke: #c23a31;
  stroke-width: 4;
}
.scrubber input {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: calc(100% - 46px);
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: var(--card, #eef0f2);
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: center;
  outline: 2px solid var(--ring, #1d4e9e);
}
.scrubber input[hidden] {
  display: none;
}
.scrubber-number, .scrubber-tape {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.scrubber-tape {
  transform-origin: 50% 0;
}
@media (hover: hover) {
  .scrubber:hover .scrubber-tape {
    scale: 1 1.18;
  }
}
.scrubber:active .scrubber-tape {
  scale: 1 1.4;
  transition-duration: 0s;
}
.scrubber:active .scrubber-number {
  scale: 0.97;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .scrubber-number, .scrubber-tape {
    transition: none;
  }
}
`;
