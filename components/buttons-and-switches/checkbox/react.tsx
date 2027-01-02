'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function Checkbox({
  children,
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  mixed = false,
  name,
  disabled,
  size = 38,
  pace = 300,
  wobble = 34,
  trace = 16,
}: CheckboxProps) {
  const [inner, setInner] = useState(defaultChecked);
  const checked = given ?? inner;
  const root = useRef<HTMLLabelElement>(null);
  const live = useRef({ pace, wobble, trace });
  const pen = useRef<ReturnType<typeof createPen>>(null);

  useEffect(() => {
    live.current = { pace, wobble, trace };
    pen.current?.wake();
  }, [pace, wobble, trace]);

  useEffect(() => {
    const made = createPen(root.current!, () => live.current, mixed ? 'line' : checked ? 'tick' : '');
    pen.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => {
    root.current!.querySelector('input')!.indeterminate = mixed;
    pen.current?.set(mixed ? 'line' : checked ? 'tick' : '');
  }, [checked, mixed]);

  return (
    <label ref={root} className="check" style={{ '--size': `${size}px` } as CSSProperties}>
      <style href="checkbox" precedence="component">{css}</style>
      <input
        type="checkbox"
        name={name}
        disabled={disabled}
        checked={checked}
        onChange={(event) => {
          setInner(event.target.checked);
          onCheckedChange?.(event.target.checked);
        }}
      />
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="9" />
        <path className="check-trace" />
        <path className="check-trace" />
        <path className="check-trace" />
        <path className="check-ink" />
        <path className="check-crumbs" />
      </svg>
      <span>{children}</span>
    </label>
  );
}

export type CheckboxProps = {
  children: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  mixed?: boolean;
  name?: string;
  disabled?: boolean;
  size?: number;
  pace?: number;
  wobble?: number;
  trace?: number;
};

type Settings = { pace: number; wobble: number; trace: number };
type Mark = '' | 'tick' | 'line';
type Dot = { x: number; y: number; wide: number; nx: number; ny: number };
type Crumb = { x: number; y: number; vx: number; vy: number; size: number; age: number };

function createPen(root: HTMLElement, read: () => Settings, start: Mark) {
  const ink = root.querySelector('.check-ink')!;
  const dust = root.querySelector<SVGPathElement>('.check-crumbs')!;
  const traces = [...root.querySelectorAll<SVGPathElement>('.check-trace')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const many = 40;
  let mark: Mark = '';
  let stroke: Dot[] = [];
  let drawn = 0;
  let rubbed = 0;
  let next: Mark = start;
  let turn = 0;
  let crumbs: Crumb[] = [];
  let frame = 0;
  let last = 0;

  const off = (much: number) => ((Math.random() - 0.5) * much * read().wobble) / 25;

  function write(kind: Mark): Dot[] {
    const [a, b, c] = kind === 'tick'
      ? [[9 + off(3), 19.5 + off(4)], [16.4 + off(3), 29 + off(2.4)], [34.5 + off(6), 5 + off(7)]] as const
      : [[9 + off(3), 20.5 + off(3)], [20 + off(4), 19.5 + off(3)], [31.5 + off(3), 19.5 + off(4)]] as const;
    const [bow, sweep] = [off(3) + 0.8, 2.6 + off(3)];
    const corner = kind === 'tick' ? 0.3 : 0.5;
    const spots = Array.from({ length: many + 1 }, (_, n) => {
      const t = n / many;
      const first = t < corner;
      const s = first ? t / corner : (t - corner) / (1 - corner);
      const [p, q] = first ? [a, b] : [b, c];
      const bend = Math.sin(Math.PI * s) * (kind === 'tick' ? (first ? bow : sweep) : bow);
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const press = kind === 'tick' ? (first ? 1.5 + s * 1.9 : 3.4 - 2.7 * s ** 1.3) : 2.9 - Math.abs(t - 0.4) * 2;
      return { x: p[0] + (q[0] - p[0]) * s - ((q[1] - p[1]) / long) * -bend, y: p[1] + (q[1] - p[1]) * s + ((q[0] - p[0]) / long) * bend, wide: press / 2 + 0.45 };
    });
    return spots.map((spot, n) => {
      const [p, q] = [spots[Math.max(0, n - 1)]!, spots[Math.min(many, n + 1)]!];
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      return { ...spot, nx: -(q.y - p.y) / long, ny: (q.x - p.x) / long };
    });
  }

  function outline(from: number, to: number) {
    const part = stroke.slice(Math.round(from * many), Math.round(to * many) + 1);
    if (part.length < 2) return '';
    const side = (dots: Dot[], way: number) => dots.map(({ x, y, wide, nx, ny }) => `${(x + nx * wide * way).toFixed(2)} ${(y + ny * wide * way).toFixed(2)}`);
    const [head, tail] = [part[part.length - 1]!, part[0]!];
    const round = (dot: Dot) => `A${dot.wide.toFixed(2)} ${dot.wide.toFixed(2)} 0 0 0 `;
    const back = side([...part].reverse(), -1);
    return `M${side(part, 1).join('L')}${round(head)}${back.join('L')}${round(tail)}${side([tail], 1)[0]}Z`;
  }

  function draw() {
    ink.setAttribute('d', mark ? outline(Math.max(0, Math.min(1, rubbed + (rubbed ? Math.sin(rubbed * 30) * 0.07 : 0))), drawn) : '');
    dust.setAttribute('d', crumbs.map(({ x, y, size }) => `M${x.toFixed(1)} ${y.toFixed(1)}h${size}v${(size * 0.6).toFixed(1)}h-${size}Z`).join(''));
    dust.style.opacity = crumbs.length ? String(Math.max(0, 1 - Math.max(...crumbs.map(({ age }) => age)) / 0.6)) : '0';
  }

  function leave() {
    const old = traces[turn % traces.length]!;
    old.setAttribute('d', outline(0, 1));
    turn++;
    traces.forEach((path, n) => {
      const ago = (turn - 1 - n + traces.length * 9) % traces.length;
      path.style.opacity = String((read().trace / 100) * (1 - ago * 0.3));
    });
    mark = '';
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.034));
    last = now;
    const step = (seconds * 1000) / read().pace;
    if (mark !== next && mark) {
      rubbed = Math.min(1, rubbed + step * 0.95);
      const dot = stroke[Math.min(many, Math.round(rubbed * many))]!;
      if (crumbs.length < 9) crumbs.push({ x: dot.x, y: dot.y, vx: 8 + Math.random() * 26, vy: -14 - Math.random() * 18, size: 0.8 + Math.random() * 1.1, age: 0 });
      if (rubbed === 1) leave();
    } else if (mark !== next) {
      mark = next;
      stroke = write(mark);
      [drawn, rubbed] = [0, 0];
    } else if (mark && drawn < 1) drawn = Math.min(1, drawn + step * (mark === 'tick' && drawn > 0.26 && drawn < 0.34 ? 0.4 : 0.8 + drawn));
    for (const crumb of crumbs) {
      crumb.vy += 190 * seconds;
      crumb.x += crumb.vx * seconds;
      crumb.y += crumb.vy * seconds;
      crumb.age += seconds;
    }
    if (crumbs.every(({ age }) => age > 0.6)) crumbs = [];
    draw();
    frame = mark !== next || (mark && drawn < 1) || crumbs.length ? requestAnimationFrame(tick) : 0;
  }

  function set(wanted: Mark) {
    next = wanted;
    if (mark === next && !rubbed) return;
    if (calm.matches) {
      if (mark) leave();
      mark = next;
      if (mark) stroke = write(mark);
      [drawn, rubbed] = [1, 0];
      return draw();
    }
    if (mark === next) {
      rubbed = 0;
      draw();
      return;
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  if (start) {
    mark = start;
    stroke = write(start);
    drawn = 1;
    draw();
  }

  return {
    set,
    wake() {
      if (mark && !frame) {
        stroke = write(mark);
        draw();
      }
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

const css = `
.check {
  --box: #fff;
  --ink: #2340b8;
  --edge: #14171c;
  display: inline-flex;
  align-items: center;
  gap: 0.7em;
  min-height: 44px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.check input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
}
.check svg {
  flex: none;
  width: var(--size);
  height: var(--size);
  overflow: visible;
  transition: scale 120ms;
}
.check:active svg {
  scale: 0.93;
}
.check rect {
  fill: var(--box);
  stroke: var(--edge);
  stroke-width: 2.4;
}
.check-ink,
.check-trace,
.check-crumbs {
  fill: var(--ink);
}
.check-trace {
  opacity: 0;
}
.check input:focus-visible ~ svg {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
  border-radius: 9px;
}
.check:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}
.check rect {
  transition: stroke-width 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .check:hover rect {
    stroke-width: 4.2;
  }
}
@media (prefers-reduced-motion: reduce) {
  .check rect {
    transition: none;
  }
}
`;
