'use client';

import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export function SortableList({
  label,
  items,
  onOrderChange,
  width = 400,
  row = 52,
  gap = 8,
  stiffness = 520,
  damping = 36,
}: SortableListProps) {
  const root = useRef<HTMLOListElement>(null);
  const live = useRef({ row, gap, stiffness, damping });
  const told = useRef(onOrderChange);
  const sorter = useRef<ReturnType<typeof createSorter>>(null);
  const hint = useId();
  const [order, setOrder] = useState(items);
  const [said, setSaid] = useState('');

  useLayoutEffect(() => {
    live.current = { row, gap, stiffness, damping };
    told.current = onOrderChange;
  });

  useEffect(() => {
    const made = createSorter(root.current!, () => live.current, (next, words) => {
      setOrder(next);
      setSaid(words);
      told.current?.(next);
    });
    sorter.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => sorter.current?.settle(), [order, row, gap]);

  const size = {
    '--width': typeof width === 'number' ? `${width}px` : width,
    '--count': items.length,
    '--row': `${row}px`,
    '--gap': `${gap}px`,
  } as CSSProperties;

  return (
    <div className="sortable-box" style={size}>
      <style href="sortable-list" precedence="component">{css}</style>
      <ol ref={root} className="sortable" aria-label={label}>
        {order.map((item, index) => (
          <li
            key={item}
            className="sortable-row"
            data-item={item}
            tabIndex={0}
            aria-posinset={index + 1}
            aria-setsize={order.length}
            aria-describedby={hint}
            style={{ '--place': index } as CSSProperties}
          >
            <span className="sortable-grip" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ol>
      <span id={hint} className="sortable-said">Arrow up and down move it</span>
      <span className="sortable-said" role="status">{said}</span>
    </div>
  );
}

export type SortableListProps = {
  label: string;
  items: string[];
  onOrderChange?: (items: string[]) => void;
  width?: number | string;
  row?: number;
  gap?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { row: number; gap: number; stiffness: number; damping: number };
type Body = { y: number; speed: number };

function createSorter(list: HTMLElement, read: () => Settings, told: (order: string[], words: string) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const bodies = new Map<HTMLElement, Body>();
  let held: { row: HTMLElement; offset: number; pointer: number; y: number; at: number; speed: number } | null = null;
  let frame = 0;
  let last = 0;

  const rows = () => [...list.querySelectorAll<HTMLElement>('.sortable-row')];
  const stride = () => read().row + read().gap;
  const smooth = (share: number) => {
    const part = Math.min(1, Math.max(0, share));
    return part * part * (3 - 2 * part);
  };

  function slotOf(row: HTMLElement, all: HTMLElement[]) {
    if (!held || row === held.row) return all.indexOf(row);
    const others = all.filter((each) => each !== held!.row);
    const slot = others.indexOf(row);
    return slot + smooth(slot + 1 - bodies.get(held.row)!.y / stride());
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const all = rows();
    let moving = false;
    for (const row of all) {
      const body = bodies.get(row)!;
      if (held?.row !== row) {
        const goal = slotOf(row, all) * stride();
        body.speed += ((goal - body.y) * stiffness - body.speed * damping) * seconds;
        body.y += body.speed * seconds;
        if (calm.matches || (Math.abs(goal - body.y) < 0.1 && Math.abs(body.speed) < 2)) {
          body.y = goal;
          body.speed = 0;
        } else moving = true;
      }
      row.style.transform = `translateY(${body.y.toFixed(2)}px)`;
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function settle() {
    rows().forEach((row, index) => {
      if (!bodies.has(row)) bodies.set(row, { y: index * stride(), speed: 0 });
    });
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function place(row: HTMLElement, to: number) {
    const order = rows().map((each) => each.dataset.item!);
    const from = order.indexOf(row.dataset.item!);
    const landed = Math.min(order.length - 1, Math.max(0, to));
    if (landed !== from) {
      order.splice(landed, 0, ...order.splice(from, 1));
      told(order, `${row.dataset.item}, now ${landed + 1} of ${order.length}`);
    }
    settle();
  }

  function grab(event: PointerEvent) {
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('.sortable-row');
    if (!row || held || event.button !== 0) return;
    if (event.pointerType === 'touch' && !target.closest('.sortable-grip')) return;
    row.setPointerCapture(event.pointerId);
    held = { row, offset: event.clientY - bodies.get(row)!.y, pointer: event.pointerId, y: event.clientY, at: event.timeStamp, speed: 0 };
    row.toggleAttribute('data-held', true);
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    held.speed += ((event.clientY - held.y) / seconds - held.speed) * 0.4;
    held.y = event.clientY;
    held.at = event.timeStamp;
    const end = (rows().length - 1) * stride();
    const wanted = event.clientY - held.offset;
    const inside = Math.min(end, Math.max(0, wanted));
    bodies.get(held.row)!.y = inside + (wanted - inside) * 0.2;
    settle();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { row, speed, at } = held;
    const body = bodies.get(row)!;
    body.speed = event.timeStamp - at < 60 ? Math.min(1600, Math.max(-1600, speed)) : 0;
    held = null;
    row.toggleAttribute('data-held', false);
    place(row, Math.round(body.y / stride()));
  }

  function press(event: KeyboardEvent) {
    const all = rows();
    const at = all.indexOf(event.target as HTMLElement);
    const moves: Record<string, number> = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: all.length - 1 };
    const to = moves[event.key];
    if (at < 0 || held || to === undefined) return;
    event.preventDefault();
    place(all[at]!, to);
    requestAnimationFrame(() => all[at]!.focus());
  }

  list.addEventListener('pointerdown', grab, { signal: quit.signal });
  list.addEventListener('pointermove', drag, { signal: quit.signal });
  list.addEventListener('pointerup', letGo, { signal: quit.signal });
  list.addEventListener('pointercancel', letGo, { signal: quit.signal });
  list.addEventListener('keydown', press, { signal: quit.signal });
  settle();

  return {
    settle,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.sortable-box {
  position: relative;
  width: var(--width);
  max-width: 100%;
}
.sortable {
  position: relative;
  height: calc(var(--count) * (var(--row) + var(--gap)) - var(--gap));
  margin: 0;
  padding: 0;
  list-style: none;
}
.sortable-row {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  height: var(--row);
  border-radius: 12px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  transform: translateY(calc(var(--place) * (var(--row) + var(--gap))));
  cursor: grab;
  user-select: none;
  transition: background-color 140ms, color 140ms;
}
.sortable-row[data-held] {
  z-index: 1;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  cursor: grabbing;
}
.sortable-row:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.sortable-grip {
  display: grid;
  flex: none;
  place-items: center;
  width: 54px;
  height: 100%;
  touch-action: none;
}
.sortable-grip::before {
  width: 14px;
  height: 5px;
  border-block: 1.5px solid currentColor;
  content: '';
}
.sortable-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
@media (hover: hover) {
  .sortable-row:not([data-held]):hover {
    background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 12%);
  }
}
`;
