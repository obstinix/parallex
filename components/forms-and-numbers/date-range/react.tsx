'use client';

import { useEffect, useRef, useState } from 'react';

export function DateRange({
  label,
  month: first,
  value,
  onChange,
  stiffness = 230,
  damping = 22,
  inset = 4,
}: DateRangeProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, inset });
  const calls = useRef({ onChange });
  const ribbon = useRef<ReturnType<typeof createRibbon>>(null);
  const [month, setMonth] = useState(first);
  const weeks = weeksOf(month);

  useEffect(() => {
    live.current = { stiffness, damping, inset };
    calls.current = { onChange };
  });

  useEffect(() => {
    const made = createRibbon(root.current!, () => live.current, {
      change: (next) => calls.current.onChange(next),
      turn: setMonth,
    });
    ribbon.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => ribbon.current?.set(value, month), [value, month]);

  return (
    <div ref={root} className="lend">
      <style href="date-range" precedence="component">{css}</style>
      <div className="lend-head">
        <button type="button" aria-label="Month before" data-turn="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg></button>
        <strong aria-live="polite">{monthName(month)}</strong>
        <button type="button" aria-label="Month after" data-turn="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg></button>
      </div>
      <div className="lend-days" aria-hidden="true">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="lend-month">
        <svg className="lend-ribbon" aria-hidden="true">
          {weeks.map((_, row) => (
            <path key={row} />
          ))}
        </svg>
        <div role="grid" aria-label={label} aria-multiselectable="true">
          {weeks.map((week, row) => (
            <div key={row} role="row">
              {week.map((day, column) => (
                <div key={column} role="gridcell" aria-selected={day ? inSpan(day, value) : undefined}>
                  {day && (
                    <button type="button" data-day={day} tabIndex={day === (value[0]?.startsWith(month) ? value[0] : `${month}-01`) ? 0 : -1} aria-label={longName(day)} data-end={value.includes(day) || undefined} data-in={inSpan(day, value) || undefined}>
                      {Number(day.slice(8))}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export type Days = [from: string | null, to: string | null];

export type DateRangeProps = {
  label: string;
  month: string;
  value: Days;
  onChange: (value: Days) => void;
  stiffness?: number;
  damping?: number;
  inset?: number;
};

type Settings = { stiffness: number; damping: number; inset: number };
type Calls = { change: (value: Days) => void; turn: (month: string) => void };

const noon = (day: string) => new Date(`${day}T12:00:00Z`);
const dayOf = (date: Date) => date.toISOString().slice(0, 10);
const moved = (day: string, by: number) => dayOf(new Date(noon(day).getTime() + by * 86400000));
const monthName = (month: string) => new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(noon(`${month}-01`));
const longName = (day: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(noon(day));
const inSpan = (day: string, [from, to]: Days) => Boolean(from && (day === from || (to && day >= from && day <= to)));

function otherMonth(month: string, by: number) {
  const date = noon(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return dayOf(date).slice(0, 7);
}

function weeksOf(month: string) {
  const first = noon(`${month}-01`);
  const before = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => {
      const day = row * 7 + column - before + 1;
      return day > 0 && day <= count ? `${month}-${String(day).padStart(2, '0')}` : null;
    }),
  );
}

function createRibbon(root: HTMLElement, read: () => Settings, calls: Calls) {
  const grid = root.querySelector<HTMLElement>('[role="grid"]')!;
  const paths = [...root.querySelectorAll<SVGPathElement>('.lend-ribbon path')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const ends = [
    { at: 0, speed: 0, goal: 0 },
    { at: 0, speed: 0, goal: 0 },
  ];
  let value: Days = [null, null];
  let month = '';
  let hover: string | null = null;
  let wanted: string | null = null;
  let seen = false;
  let frame = 0;
  let last = 0;

  const before = () => (noon(`${month}-01`).getUTCDay() + 6) % 7;
  const cellOf = (day: string) => Math.round((noon(day).getTime() - noon(`${month}-01`).getTime()) / 86400000) + before();
  const buttonOf = (day: string) => grid.querySelector<HTMLElement>(`[data-day="${day}"]`);

  function show() {
    const { inset } = read();
    const cells = grid.querySelectorAll<HTMLElement>('[role="gridcell"]');
    const [wide, tall] = [cells[0]!.offsetWidth, cells[0]!.offsetHeight];
    const count = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
    const from = Math.max(before(), ends[0]!.at);
    const to = Math.min(before() + count, ends[1]!.at);
    paths.forEach((path, row) => {
      const left = Math.max(from, row * 7) - row * 7;
      const right = Math.min(to, row * 7 + 7) - row * 7;
      if (!seen || right - left < 0.05) return path.setAttribute('d', '');
      const [x1, x2, y1, y2] = [left * wide + inset, right * wide - inset, row * tall + inset, (row + 1) * tall - inset];
      const round = Math.min((y2 - y1) / 2, Math.max(0, (x2 - x1) / 2));
      const a = left * 1 + row * 7 <= from + 0.001 ? round : 7;
      const b = right * 1 + row * 7 >= to - 0.001 ? round : 7;
      path.setAttribute('d', `M${x1 + a} ${y1}H${x2 - b}Q${x2} ${y1} ${x2} ${y1 + b}V${y2 - b}Q${x2} ${y2} ${x2 - b} ${y2}H${x1 + a}Q${x1} ${y2} ${x1} ${y2 - a}V${y1 + a}Q${x1} ${y1} ${x1 + a} ${y1}Z`);
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const end of ends) {
      end.speed += ((end.goal - end.at) * stiffness - end.speed * damping) * seconds;
      end.at += end.speed * seconds;
      if (calm.matches || (Math.abs(end.goal - end.at) < 0.004 && Math.abs(end.speed) < 0.05)) Object.assign(end, { at: end.goal, speed: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function aim() {
    const [from, to] = value;
    if (!from) {
      seen = false;
      return show();
    }
    const other = to ?? hover ?? from;
    const [low, high] = other < from ? [other, from] : [from, other];
    const [a, b] = [cellOf(low), cellOf(high) + 1];
    if (!seen) ends.forEach((end, index) => Object.assign(end, { at: (a + b) / 2 + (index ? 0.1 : -0.1), speed: 0 }));
    seen = true;
    ends[0]!.goal = a;
    ends[1]!.goal = b;
    root.toggleAttribute('data-open', !to);
    wake();
  }

  function pick(day: string) {
    const [from, to] = value;
    hover = null;
    if (!from || to) calls.change([day, null]);
    else calls.change(day < from ? [day, from] : [from, day]);
  }

  function go(day: string) {
    for (const button of grid.querySelectorAll<HTMLElement>('[data-day]')) button.tabIndex = button.dataset.day === day ? 0 : -1;
    if (day.startsWith(month)) {
      buttonOf(day)!.focus();
      hover = day;
      return aim();
    }
    wanted = day;
    calls.turn(day.slice(0, 7));
  }

  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (button?.dataset.turn) calls.turn(otherMonth(month, Number(button.dataset.turn)));
    else if (button?.dataset.day) pick(button.dataset.day);
  }, { signal: quit.signal });
  grid.addEventListener('pointerover', (event) => {
    const day = (event.target as HTMLElement).closest<HTMLElement>('[data-day]')?.dataset.day;
    if (!day || event.pointerType !== 'mouse' || !value[0] || value[1]) return;
    hover = day;
    aim();
  }, { signal: quit.signal });
  grid.addEventListener('keydown', (event) => {
    const day = (event.target as HTMLElement).dataset.day;
    if (!day) return;
    const week = (noon(day).getUTCDay() + 6) % 7;
    const next = {
      ArrowLeft: () => moved(day, -1),
      ArrowRight: () => moved(day, 1),
      ArrowUp: () => moved(day, -7),
      ArrowDown: () => moved(day, 7),
      Home: () => moved(day, -week),
      End: () => moved(day, 6 - week),
      PageUp: () => `${otherMonth(month, -1)}-${day.slice(8) > '28' ? '28' : day.slice(8)}`,
      PageDown: () => `${otherMonth(month, 1)}-${day.slice(8) > '28' ? '28' : day.slice(8)}`,
    }[event.key];
    if (!next) return;
    event.preventDefault();
    go(next());
  }, { signal: quit.signal });
  const resized = new ResizeObserver(() => month && show());
  resized.observe(grid);

  return {
    set(next: Days, nextMonth: string) {
      const turned = month && month !== nextMonth;
      const shift = turned ? cellOf(`${nextMonth}-01`) : 0;
      value = next;
      month = nextMonth;
      if (turned) for (const end of ends) Object.assign(end, { at: end.at - shift + before(), speed: 0 });
      aim();
      if (turned) for (const end of ends) Object.assign(end, { at: end.goal, speed: 0 });
      show();
      if (!wanted) return;
      const day = wanted;
      wanted = null;
      go(day);
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.lend {
  width: 100%;
}
.lend-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.lend-head strong {
  font-size: 22px;
  font-weight: 640;
}
.lend-head button {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}
.lend-head svg {
  width: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.lend-days,
.lend [role='row'] {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
.lend-days {
  padding: 8px 0 6px;
  color: var(--slate, #4c545e);
  font-size: 15px;
  text-align: center;
}
.lend-month {
  position: relative;
}
.lend-ribbon {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lend-ribbon path {
  fill: var(--straw, #c9973a);
}
.lend [role='gridcell'] {
  height: 52px;
}
.lend [data-day] {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 26px;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}
.lend [data-in] {
  color: #14171c;
}
.lend [data-end] {
  font-weight: 800;
}
.lend button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -5px;
}
@media (hover: hover) {
  .lend-head button:hover,
  .lend [data-day]:not([data-in]):hover {
    background: var(--card, #eef0f2);
  }
  .lend[data-open] [data-day]:not([data-in]):hover {
    background: none;
  }
}
.lend [data-day] {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.lend [data-day]:active {
  scale: 0.86;
  transition-duration: 0s;
}
.lend-head button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.lend-head button:active {
  scale: 0.88;
  transition-duration: 0s;
}
@media (hover: hover) {
  .lend-head button:hover {
    background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 12%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lend [data-day],
  .lend-head button {
    transition: none;
  }
}
`;
