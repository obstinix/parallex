'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function EndlessGrid({
  label,
  cell,
  height = 420,
  tile = 190,
  gap = 14,
  friction = 2.6,
  bulge = 0.3,
}: EndlessGridProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ tile, gap, friction, bulge });
  const sheet = useRef<ReturnType<typeof createSheet>>(null);
  const [view, setView] = useState<View>({ column: 0, row: 0, columns: 0, rows: 0 });

  useEffect(() => {
    live.current = { tile, gap, friction, bulge };
    sheet.current?.wake();
  }, [tile, gap, friction, bulge]);

  useEffect(() => {
    const made = createSheet(root.current!, () => live.current, setView);
    sheet.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => sheet.current?.place(), [view]);

  const cells = [];
  for (let row = view.row; row < view.row + view.rows; row++) {
    for (let column = view.column; column < view.column + view.columns; column++) {
      cells.push(
        <div key={`${column},${row}`} className="endless-cell" data-column={column} data-row={row}>
          {cell(column, row)}
        </div>,
      );
    }
  }

  return (
    <div
      ref={root}
      className="endless"
      role="group"
      aria-roledescription="endless grid"
      aria-label={label}
      tabIndex={0}
      style={{ '--height': typeof height === 'number' ? `${height}px` : height, '--tile': `${tile}px` } as CSSProperties}
    >
      <style href="endless-grid" precedence="component">{css}</style>
      {cells}
    </div>
  );
}

export type EndlessGridProps = {
  label: string;
  cell: (column: number, row: number) => ReactNode;
  height?: number | string;
  tile?: number;
  gap?: number;
  friction?: number;
  bulge?: number;
};

type Settings = { tile: number; gap: number; friction: number; bulge: number };
type View = { column: number; row: number; columns: number; rows: number };

function createSheet(root: HTMLElement, read: () => Settings, show: (view: View) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const at = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  let goal: { x: number; y: number } | null = null;
  let grip: { x: number; y: number; at: number } | null = null;
  let view: View = { column: 0, row: 0, columns: 0, rows: 0 };
  let frame = 0;
  let last = 0;

  function place() {
    const { tile, gap, bulge } = read();
    const stride = tile + gap;
    const width = root.clientWidth;
    const height = root.clientHeight;
    const reach = Math.hypot(width, height) / 2;
    for (const cell of root.querySelectorAll<HTMLElement>('.endless-cell')) {
      const x = Number(cell.dataset.column) * stride - at.x;
      const y = Number(cell.dataset.row) * stride - at.y;
      const far = Math.min(1, Math.hypot(x, y) / reach);
      const scale = 1 - bulge * far * far;
      const pull = 1 - bulge * 0.42 * far * far;
      cell.style.transform = `translate(${(width / 2 + x * pull - tile / 2).toFixed(2)}px, ${(height / 2 + y * pull - tile / 2).toFixed(2)}px) scale(${scale.toFixed(4)})`;
    }
  }

  function look() {
    const { tile, gap, bulge } = read();
    const stride = tile + gap;
    const room = 1 - bulge * 0.42;
    const columns = Math.ceil(root.clientWidth / stride / room) + 2;
    const rows = Math.ceil(root.clientHeight / stride / room) + 2;
    const next = {
      column: Math.round(at.x / stride) - Math.floor(columns / 2),
      row: Math.round(at.y / stride) - Math.floor(rows / 2),
      columns,
      rows,
    };
    if ((Object.keys(next) as (keyof View)[]).some((side) => next[side] !== view[side])) show((view = next));
    place();
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    for (const axis of ['x', 'y'] as const) {
      if (grip) continue;
      if (goal) speed[axis] += ((goal[axis] - at[axis]) * 190 - speed[axis] * 25) * seconds;
      else speed[axis] *= Math.exp(-read().friction * seconds);
      at[axis] += speed[axis] * seconds;
      if (goal && calm.matches) at[axis] = goal[axis];
    }
    look();
    const close = !goal || Math.hypot(goal.x - at.x, goal.y - at.y) < 0.2;
    if (!grip && close && Math.hypot(speed.x, speed.y) < 3) {
      speed.x = speed.y = 0;
      goal = null;
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    grip = { x: event.clientX, y: event.clientY, at: performance.now() };
    goal = null;
    speed.x = speed.y = 0;
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const now = performance.now();
    const passed = Math.max(now - grip.at, 8) / 1000;
    const dx = grip.x - event.clientX;
    const dy = grip.y - event.clientY;
    at.x += dx;
    at.y += dy;
    speed.x += (dx / passed - speed.x) * 0.35;
    speed.y += (dy / passed - speed.y) * 0.35;
    grip = { x: event.clientX, y: event.clientY, at: now };
    wake();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      if (grip && (calm.matches || performance.now() - grip.at > 90)) speed.x = speed.y = 0;
      grip = null;
      wake();
    });
  }
  on('keydown', (event) => {
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
    if (!way) return;
    event.preventDefault();
    const stride = read().tile + read().gap;
    const from = goal ?? at;
    goal = { x: (Math.round(from.x / stride) + way[0]!) * stride, y: (Math.round(from.y / stride) + way[1]!) * stride };
    wake();
  });
  const resized = new ResizeObserver(wake);
  resized.observe(root);

  return {
    wake,
    place,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.endless {
  position: relative;
  width: 100%;
  height: var(--height);
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.endless:active {
  cursor: grabbing;
}
.endless:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.endless-cell {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--tile);
  height: var(--tile);
}
.endless-cell > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .endless-cell:hover > * {
    scale: 1.04;
  }
}
.endless:active .endless-cell > * {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .endless-cell > * {
    transition: none;
  }
}
`;
