'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

export function TravellingTabs({
  label,
  tabs,
  start = 0,
  height = 54,
  lead = 320,
  trail = 130,
  damping = 21,
}: TravellingTabsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ height, lead, trail, damping });
  const line = useRef<ReturnType<typeof createLine>>(null);
  const name = useId();
  const [at, setAt] = useState(start);

  useEffect(() => {
    live.current = { height, lead, trail, damping };
    line.current?.wake();
  }, [height, lead, trail, damping]);

  useEffect(() => {
    const made = createLine(root.current!, () => live.current, setAt);
    line.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="tabs">
      <style href="travelling-tabs" precedence="component">{css}</style>
      <div className="tabs-list" role="tablist" aria-label={label} style={{ height }}>
        {tabs.map((tab, index) => (
          <button
            key={tab.name}
            type="button"
            role="tab"
            id={`${name}-tab-${index}`}
            aria-controls={`${name}-panel-${index}`}
            aria-selected={index === at}
            tabIndex={index === at ? 0 : -1}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div className="tabs-sheet">
        <svg className="tabs-line" aria-hidden="true">
          <path />
        </svg>
        {tabs.map((tab, index) => (
          <div key={tab.name} className="tabs-panel" role="tabpanel" id={`${name}-panel-${index}`} aria-labelledby={`${name}-tab-${index}`} tabIndex={0} hidden={index !== at}>{tab.body}</div>
        ))}
      </div>
    </div>
  );
}

export type TravellingTabsProps = {
  label: string;
  tabs: { name: string; body: ReactNode }[];
  start?: number;
  height?: number;
  lead?: number;
  trail?: number;
  damping?: number;
};

type Settings = { height: number; lead: number; trail: number; damping: number };

function createLine(root: HTMLElement, read: () => Settings, told: (at: number) => void) {
  const list = root.querySelector<HTMLElement>('.tabs-list')!;
  const sheet = root.querySelector<HTMLElement>('.tabs-sheet')!;
  const path = root.querySelector<SVGPathElement>('.tabs-line path')!;
  const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const left = { at: 0, speed: 0 };
  const right = { at: 0, speed: 0 };
  let at = Math.max(0, tabs.findIndex((tab) => tab.ariaSelected === 'true'));
  let way = 1;
  let frame = 0;
  let last = 0;

  const goals = () => {
    const tab = tabs[at]!;
    return [tab.offsetLeft - list.scrollLeft, tab.offsetLeft + tab.offsetWidth - list.scrollLeft] as const;
  };

  function show() {
    const { height } = read();
    const width = sheet.clientWidth;
    const pace = Math.min(1, (Math.abs(left.speed) + Math.abs(right.speed)) / 5200);
    const top = -height * (1 - pace * 0.55) + 2;
    const from = Math.max(1, left.at);
    const to = Math.min(width - 1, right.at);
    const slope = Math.min(26, (to - from) / 3) * (1 + pace * 1.5);
    const corner = 18;
    const foot = (x: number, side: number) => Math.min(width - 1, Math.max(1, x + side * slope * 0.55));
    const a = foot(from, -1);
    const b = foot(to, 1);
    const inA = Math.min(from + slope * 0.45, to);
    const inB = Math.max(to - slope * 0.45, from);
    path.setAttribute(
      'd',
      `M1 ${corner}V${a > corner + 1 ? `${corner}Q1 1 ${corner} 1` : '1'}H${a.toFixed(1)}C${((a + inA) / 2).toFixed(1)} 1 ${((a + inA) / 2).toFixed(1)} ${top.toFixed(1)} ${(inA + 8).toFixed(1)} ${top.toFixed(1)}H${Math.max(inA + 8, inB - 8).toFixed(1)}C${((b + inB) / 2).toFixed(1)} ${top.toFixed(1)} ${((b + inB) / 2).toFixed(1)} 1 ${b.toFixed(1)} 1${b < width - corner - 1 ? `H${width - corner}Q${width - 1} 1 ${width - 1} ${corner}` : `H${width - 1}`}V${sheet.clientHeight - corner}Q${width - 1} ${sheet.clientHeight - 1} ${width - corner} ${sheet.clientHeight - 1}H${corner}Q1 ${sheet.clientHeight - 1} 1 ${sheet.clientHeight - corner}Z`,
    );
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { lead, trail, damping } = read();
    const [from, to] = goals();
    let still = true;
    for (const [end, goal, first] of [[left, from, way < 0], [right, to, way > 0]] as const) {
      const pull = first ? lead : trail;
      end.speed += ((goal - end.at) * pull - end.speed * damping * (first ? 1.25 : 0.95)) * seconds;
      end.at += end.speed * seconds;
      if (calm.matches || (Math.abs(goal - end.at) < 0.15 && Math.abs(end.speed) < 4)) Object.assign(end, { at: goal, speed: 0 });
      else still = false;
    }
    if (left.at > right.at - 20) left.at = right.at - 20;
    show();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function choose(next: number, focus = false) {
    if (next !== at) way = Math.sign(next - at);
    at = next;
    told(at);
    if (focus) tabs[at]!.focus();
    const { offsetLeft, offsetWidth } = tabs[at]!;
    list.scrollLeft = Math.min(offsetLeft, Math.max(list.scrollLeft, offsetLeft + offsetWidth - list.clientWidth));
    wake();
  }

  function press(event: KeyboardEvent) {
    const next = { ArrowRight: (at + 1) % tabs.length, ArrowLeft: (at + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next, true);
  }

  list.addEventListener('click', (event) => {
    const next = tabs.indexOf((event.target as HTMLElement).closest('[role="tab"]')!);
    if (next >= 0) choose(next);
  }, { signal: quit.signal });
  list.addEventListener('keydown', press, { signal: quit.signal });
  list.addEventListener('scroll', () => {
    const [from, to] = goals();
    Object.assign(left, { at: from, speed: 0 });
    Object.assign(right, { at: to, speed: 0 });
    show();
  }, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    if (frame) return;
    [left.at, right.at] = goals();
    show();
  });
  resized.observe(sheet);
  for (const tab of tabs) resized.observe(tab);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.tabs {
  width: 100%;
}
.tabs-list {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: stretch;
  padding: 0 30px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs-list button {
  flex: none;
  padding: 0 24px;
  border: 0;
  background: none;
  color: var(--slate, #4c545e);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
}
.tabs-list button[aria-selected='true'] {
  color: var(--foreground, #14171c);
}
.tabs-list button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -9px;
  border-radius: 18px;
}
.tabs-sheet {
  position: relative;
}
.tabs-line {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.tabs-line path {
  fill: var(--card, #eef0f2);
  stroke: var(--foreground, #14171c);
  stroke-width: 2;
}
.tabs-panel {
  position: relative;
}
.tabs-panel:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -8px;
  border-radius: 18px;
}
.tabs-list button {
  transition: translate 160ms cubic-bezier(0.2, 0.8, 0.2, 1), color 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .tabs-list button:hover {
    color: var(--foreground, #14171c);
    translate: 0 -2px;
  }
}
.tabs-list button:active {
  translate: 0 3px;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .tabs-list button {
    transition: none;
  }
}
`;
