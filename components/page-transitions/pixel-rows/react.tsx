'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function PixelRows({
  pages,
  at,
  onRest,
  size = 16,
  time = 1.5,
  lanes = 14,
  ragged = 9,
}: PixelRowsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ size, time, lanes, ragged });
  const rest = useRef(onRest);
  const needle = useRef<ReturnType<typeof createKnitter>>(null);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { size, time, lanes, ragged };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createKnitter(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    needle.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => needle.current?.go(at), [at]);

  return (
    <div ref={root} className="rows">
      <style href="pixel-rows" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="rows-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <svg className="rows-front" aria-hidden="true">
        <path />
      </svg>
    </div>
  );
}

export type PixelRowsProps = {
  pages: ReactNode[];
  at: number;
  onRest?: () => void;
  size?: number;
  time?: number;
  lanes?: number;
  ragged?: number;
};

type Settings = { size: number; time: number; lanes: number; ragged: number };

function createKnitter(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const edge = root.querySelector<SVGPathElement>('.rows-front path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pageOf = (index: number) => root.querySelector<HTMLElement>(`[data-page="${index}"]`);
  let here = Number([...root.querySelectorAll<HTMLElement>('[data-page]')].find((page) => !page.hidden)!.dataset.page);
  let move: { over: number; under: number; done: number; goal: number } | null = null;
  let frame = 0;
  let last = 0;

  const chance = (row: number, column: number) => {
    const wild = Math.sin(row * 12.9898 + column * 78.233) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function show() {
    const { size, lanes, ragged } = read();
    const over = pageOf(move!.over);
    const under = pageOf(move!.under);
    if (!over || !under) return;
    const [width, height] = [root.clientWidth, root.clientHeight];
    const columns = Math.ceil(width / size);
    const rows = Math.ceil(height / size);
    const ahead = move!.done * (rows + lanes);
    let [made, fresh] = ['', ''];
    for (let row = 0; row < rows; row++) {
      const part = (ahead - row) / lanes;
      if (part <= 0) break;
      const top = height - (row + 1) * size;
      const back = row % 2;
      const front = Math.min(1, part) * (columns + ragged * 2) - ragged;
      const whole = part >= 1 ? columns : Math.max(0, Math.min(columns, Math.floor(front - ragged)));
      const cell = (from: number, long: number) => `M${back ? width - (from + long) * size : from * size} ${top.toFixed(1)}h${long * size}v${size + 0.5}h${-long * size}Z`;
      if (whole) made += cell(0, whole);
      for (let column = whole; column < Math.min(columns, front + ragged); column++) {
        const share = (front + ragged - column) / (ragged * 2) - chance(row, column);
        if (share > 0) made += cell(column, 1);
        if (share > 0 && share < 0.16) fresh += cell(column, 1);
      }
    }
    over.style.zIndex = '1';
    over.style.clipPath = `path('${made || 'M0 0Z'}')`;
    under.style.zIndex = '0';
    edge.setAttribute('d', fresh);
  }

  function settle() {
    here = move!.goal ? move!.over : move!.under;
    for (const index of [move!.over, move!.under]) {
      const page = pageOf(index);
      if (page) Object.assign(page.style, { zIndex: '', clipPath: '', visibility: index === here ? '' : 'hidden' });
    }
    edge.setAttribute('d', '');
    move = null;
    rested(here);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const way = move!.goal - move!.done;
    move!.done += Math.sign(way) * Math.min(Math.abs(way), seconds / read().time);
    show();
    frame = 0;
    if (move!.done === move!.goal) settle();
    else frame = requestAnimationFrame(tick);
  }

  return {
    go(next: number) {
      if (move && next !== move.over && next !== move.under) {
        cancelAnimationFrame(frame);
        frame = 0;
        settle();
      }
      if (!move) {
        if (next === here) return;
        const [under, over] = [Math.min(here, next), Math.max(here, next)];
        move = { over, under, done: here === over ? 1 : 0, goal: 0 };
      }
      move.goal = next === move.over ? 1 : 0;
      pageOf(next)!.style.visibility = '';
      if (root.contains(document.activeElement)) pageOf(next)?.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
      if (calm.matches) return settle();
      show();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      edge.setAttribute('d', '');
    },
  };
}

const css = `
.rows {
  position: relative;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
}
.rows-page {
  position: absolute;
  inset: 0;
}
.rows-page[hidden] {
  display: none;
}
.rows-front {
  position: absolute;
  z-index: 2;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: var(--straw, #c9973a);
  pointer-events: none;
}
`;
