'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function ProgressAlongAPath({
  route,
  head,
  children,
  onMove,
  lead = 0.58,
  follow = 8,
}: ProgressAlongAPathProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ lead, follow });
  const calls = useRef({ route, onMove });
  const trail = useRef<ReturnType<typeof createTrail>>(null);

  useEffect(() => {
    calls.current = { route, onMove };
  });

  useEffect(() => {
    live.current = { lead, follow };
    trail.current?.wake();
  }, [lead, follow]);

  useEffect(() => {
    const made = createTrail(root.current!, (width, height) => calls.current.route(width, height), () => live.current, (share) => calls.current.onMove?.(share));
    trail.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="trail">
      <style href="progress-along-a-path" precedence="component">{css}</style>
      <svg className="trail-lines" aria-hidden="true">
        <path className="trail-behind" />
        <path className="trail-ahead" />
        <g className="trail-head">{head}</g>
      </svg>
      {children}
    </div>
  );
}

export type ProgressAlongAPathProps = {
  route: (width: number, height: number) => string;
  head?: ReactNode;
  children: ReactNode;
  onMove?: (share: number) => void;
  lead?: number;
  follow?: number;
};

type Settings = { lead: number; follow: number };

function createTrail(root: HTMLElement, route: (width: number, height: number) => string, read: () => Settings, told: (share: number) => void) {
  const ahead = root.querySelector<SVGPathElement>('.trail-ahead')!;
  const behind = root.querySelector<SVGPathElement>('.trail-behind')!;
  const head = root.querySelector<SVGGElement>('.trail-head')!;
  const stops = [...root.querySelectorAll<HTMLElement>('[data-stop]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  const fine = 420;
  let lowest: number[] = [];
  let whole = 1;
  let shown = -1;
  let frame = 0;
  let last = 0;

  function wanted() {
    const { lead } = read();
    const view = viewOf(scroller);
    const box = root.getBoundingClientRect();
    const above = view.top - box.top;
    const below = box.bottom - (view.top + view.height);
    const ease = view.height * 0.5;
    const line = lead * Math.min(1, Math.max(0, above / ease)) + (1 - lead) * (1 - Math.min(1, Math.max(0, below / ease)));
    const depth = above + line * view.height;
    let [from, to] = [0, fine];
    while (from < to) {
      const middle = (from + to) >> 1;
      if (lowest[middle]! < depth) from = middle + 1;
      else to = middle;
    }
    const before = lowest[from - 1] ?? 0;
    const part = from ? (depth - before) / (lowest[from]! - before || 1) : 0;
    return Math.min(whole, Math.max(0, ((from - 1 + Math.min(1, part)) / fine) * whole));
  }

  function show() {
    const here = ahead.getPointAtLength(shown);
    const next = ahead.getPointAtLength(Math.min(whole, shown + 2));
    const back = ahead.getPointAtLength(Math.max(0, shown - 2));
    const turn = (Math.atan2(next.y - back.y, next.x - back.x) * 180) / Math.PI;
    ahead.style.strokeDasharray = `0 ${shown.toFixed(1)} ${whole.toFixed(1)}`;
    behind.style.strokeDasharray = dashes(shown);
    head.setAttribute('transform', `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
    root.style.setProperty('--along', (shown / whole).toFixed(4));
    const top = root.getBoundingClientRect().top;
    for (const stop of stops) {
      const box = stop.getBoundingClientRect();
      stop.toggleAttribute('data-passed', here.y > box.top + box.height / 2 - top);
    }
    told(shown / whole);
  }

  function dashes(length: number) {
    const pieces = Math.floor(length / 15);
    return pieces > 0 ? `${'5 10 '.repeat(pieces)}0 ${whole.toFixed(0)}` : `0 ${whole.toFixed(0)}`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const goal = wanted();
    shown += shown < 0 || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.3) shown = goal;
    show();
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    const line = route(root.clientWidth, root.clientHeight);
    ahead.setAttribute('d', line);
    behind.setAttribute('d', line);
    whole = ahead.getTotalLength();
    lowest = [];
    for (let i = 0; i <= fine; i++) lowest.push(Math.max(lowest[i - 1] ?? 0, ahead.getPointAtLength((i / fine) * whole).y));
    shown = -1;
    wake();
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const viewOf = (scroller: HTMLElement | Window) => {
  if (scroller instanceof Window) return { top: 0, height: window.innerHeight };
  const { top, height } = scroller.getBoundingClientRect();
  return { top, height };
};

const css = `
.trail {
  position: relative;
}
.trail-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.trail-ahead,
.trail-behind {
  fill: none;
  stroke: var(--bronze, #9a4f2b);
  stroke-width: 9;
  stroke-linejoin: round;
}
.trail-behind {
  stroke: var(--slate, #4c545e);
  stroke-width: 3;
  opacity: 0.55;
}
`;
