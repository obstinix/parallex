'use client';

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';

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

type Body = { y: number; speed: number; goal: number };

const css = `
.sortable {
  position: relative;
  width: var(--width);
  height: var(--height);
  margin: 0;
  padding: 0;
  list-style: none;
}
.sortable-row {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
  height: var(--row);
  padding-inline: 20px;
  border-radius: 12px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  cursor: grab;
  touch-action: none;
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
  flex: none;
  width: 14px;
  height: 8px;
  border-block: 1.5px solid currentColor;
}
.sortable-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;

export function SortableList({
  label,
  items,
  onOrderChange,
  width = 400,
  row = 52,
  gap = 8,
  stiffness = 420,
  damping = 34,
}: SortableListProps) {
  const [order, setOrder] = useState(items);
  const [held, setHeld] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const list = useRef<HTMLOListElement>(null);
  const bodies = useRef(new Map<string, Body>());
  const grip = useRef<{ item: string; offset: number } | null>(null);
  const loop = useRef({ frame: 0, last: 0 });

  const stride = row + gap;
  const rowOf = (item: string) => list.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(item)}"]`);

  const show = (item: string, body: Body) => {
    const element = rowOf(item);
    if (element) element.style.transform = `translate3d(0, ${body.y}px, 0)`;
  };

  const tick = (now: number) => {
    const seconds = Math.min((now - loop.current.last) / 1000, 0.032);
    loop.current.last = now;
    let moving = false;
    for (const [item, body] of bodies.current) {
      if (grip.current?.item === item) continue;
      body.speed += ((body.goal - body.y) * stiffness - body.speed * damping) * seconds;
      body.y += body.speed * seconds;
      if (Math.abs(body.goal - body.y) < 0.1 && Math.abs(body.speed) < 1) {
        body.y = body.goal;
        body.speed = 0;
      } else moving = true;
      show(item, body);
    }
    loop.current.frame = moving ? requestAnimationFrame(tick) : 0;
  };

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    order.forEach((item, index) => {
      const goal = index * stride;
      const body = bodies.current.get(item) ?? { y: goal, speed: 0, goal };
      body.goal = goal;
      if (calm && grip.current?.item !== item) body.y = goal;
      bodies.current.set(item, body);
      show(item, body);
    });
    if (!loop.current.frame) {
      loop.current.last = performance.now();
      loop.current.frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(loop.current.frame);
      loop.current.frame = 0;
    };
  }, [order, held, stride, stiffness, damping]);

  const moveTo = (item: string, to: number) => {
    const from = order.indexOf(item);
    const landed = Math.min(order.length - 1, Math.max(0, to));
    if (from === landed) return;
    const next = order.toSpliced(from, 1).toSpliced(landed, 0, item);
    setOrder(next);
    setSaid(`${item}, now ${landed + 1} of ${order.length}`);
    onOrderChange?.(next);
  };

  const grab = (event: PointerEvent<HTMLLIElement>, item: string) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { item, offset: event.clientY - bodies.current.get(item)!.y };
    setHeld(item);
  };

  const drag = (event: PointerEvent<HTMLLIElement>, item: string) => {
    if (grip.current?.item !== item) return;
    const body = bodies.current.get(item)!;
    body.y = event.clientY - grip.current.offset;
    body.speed = 0;
    show(item, body);
    moveTo(item, Math.round(body.y / stride));
  };

  const letGo = () => {
    grip.current = null;
    setHeld(null);
  };

  const press = (event: KeyboardEvent, item: string) => {
    const at = order.indexOf(item);
    const moves: Record<string, number> = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: order.length - 1 };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    moveTo(item, next);
  };

  return (
    <>
    <ol
      ref={list}
      className="sortable"
      aria-label={label}
      style={
        {
          '--width': typeof width === 'number' ? `${width}px` : width,
          '--row': `${row}px`,
          '--height': `${items.length * stride - gap}px`,
        } as CSSProperties
      }
    >
      <style href="sortable-list" precedence="component">{css}</style>
      {items.map((item, start) => (
        <li
          key={item}
          className="sortable-row"
          data-item={item}
          data-held={held === item || undefined}
          tabIndex={0}
          aria-posinset={order.indexOf(item) + 1}
          aria-setsize={order.length}
          style={{ transform: `translate3d(0, ${start * stride}px, 0)` }}
          onPointerDown={(event) => grab(event, item)}
          onPointerMove={(event) => drag(event, item)}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onKeyDown={(event) => press(event, item)}
        >
          <span className="sortable-grip" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ol>
      <span className="sortable-said" role="status">{said}</span>
    </>
  );
}
