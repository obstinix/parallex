'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function SwipeToAct({
  label,
  rows,
  right,
  left,
  onAct,
  reach = 0.34,
  grip = 0.5,
  stiffness = 340,
  damping = 27,
}: SwipeToActProps) {
  const root = useRef<HTMLUListElement>(null);
  const live = useRef({ reach, grip, stiffness, damping });
  const told = useRef(onAct);
  const hand = useRef<ReturnType<typeof createSwipe>>(null);

  useEffect(() => {
    live.current = { reach, grip, stiffness, damping };
    told.current = onAct;
  });

  useEffect(() => {
    const made = createSwipe(root.current!, () => live.current, (id, side) => told.current(id, side));
    hand.current = made;
    return () => made.stop();
  }, []);

  return (
    <ul ref={root} className="swipe" aria-label={label}>
      <style href="swipe-to-act" precedence="component">{css}</style>
      {rows.map(({ id, body }) => (
        <li key={id} className="swipe-row" data-id={id}>
          <div className="swipe-fold">
            <button type="button" className="swipe-act" data-side="right">{right}</button>
            <button type="button" className="swipe-act" data-side="left">{left}</button>
            <div className="swipe-face">{body}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export type Side = 'left' | 'right';

export type SwipeToActProps = {
  label: string;
  rows: { id: string; body: ReactNode }[];
  right: ReactNode;
  left: ReactNode;
  onAct: (id: string, side: Side) => void;
  reach?: number;
  grip?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { reach: number; grip: number; stiffness: number; damping: number };
type Row = { row: HTMLElement; face: HTMLElement; at: number; speed: number; goal: number; ready: boolean; jump: number; gone: Side | null; tall: number };

function createSwipe(root: HTMLElement, read: () => Settings, told: (id: string, side: Side) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const rows = new Map<HTMLElement, Row>();
  let held: { pointer: number; x: number; y: number; row: Row; from: number; at: number; moving: boolean } | null = null;
  let frame = 0;
  let last = 0;

  function of(element: HTMLElement) {
    const row = element.closest<HTMLElement>('.swipe-row')!;
    if (!rows.has(row)) rows.set(row, { row, face: row.querySelector<HTMLElement>('.swipe-face')!, at: 0, speed: 0, goal: 0, ready: false, jump: 0, gone: null, tall: 1 });
    return rows.get(row)!;
  }

  function show({ row, face, at, ready, jump, tall }: Row) {
    const width = row.offsetWidth || 1;
    const far = at + jump;
    face.style.transform = far ? `translateX(${far.toFixed(1)}px)` : '';
    row.toggleAttribute('data-ready', ready);
    row.dataset.side = far > 0 ? 'right' : far < 0 ? 'left' : '';
    row.style.setProperty('--pull', Math.min(1, Math.abs(far) / (width * read().reach)).toFixed(3));
    row.style.gridTemplateRows = tall < 1 ? `${tall.toFixed(4)}fr` : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const each of rows.values()) {
      const hand = held?.moving && held.row === each;
      if (!hand) {
        each.speed += ((each.goal - each.at) * stiffness - each.speed * damping) * seconds;
        each.at += each.speed * seconds;
      }
      each.jump *= Math.exp(-22 * seconds);
      if (Math.abs(each.jump) < 0.2) each.jump = 0;
      if (each.gone && Math.abs(each.at) > each.row.offsetWidth * 0.82) each.tall = Math.max(0, each.tall - seconds * 4.4);
      const still = !hand && !each.jump && (each.gone ? each.tall === 0 : Math.abs(each.goal - each.at) < 0.3 && Math.abs(each.speed) < 6);
      if (still && !each.gone) Object.assign(each, { at: each.goal, speed: 0, ready: false });
      show(each);
      if (still) {
        rows.delete(each.row);
        if (each.gone) told(each.row.dataset.id!, each.gone);
      } else busy = true;
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function act(row: Row, side: Side) {
    if (row.gone) return;
    row.gone = side;
    row.ready = true;
    const focused = row.row.contains(document.activeElement);
    const next = row.row.nextElementSibling ?? row.row.previousElementSibling;
    if (focused && next?.matches('.swipe-row')) next.querySelector<HTMLElement>(`[data-side="${side}"]`)!.focus({ preventScroll: true });
    row.row.inert = true;
    if (calm.matches) {
      rows.delete(row.row);
      return told(row.row.dataset.id!, side);
    }
    row.goal = (side === 'right' ? 1 : -1) * row.row.offsetWidth * 1.08;
    wake();
  }

  function grab(event: PointerEvent) {
    const face = (event.target as HTMLElement).closest<HTMLElement>('.swipe-face');
    if (held || !face || event.button !== 0 || (event.target as HTMLElement).closest('a, button, input')) return;
    const row = of(face);
    if (row.gone) return;
    held = { pointer: event.pointerId, x: event.clientX, y: event.clientY, row, from: row.at, at: event.timeStamp, moving: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { row, from } = held;
    if (!held.moving) {
      const far = event.clientX - held.x;
      if (Math.abs(far) < 6 || Math.abs(far) < Math.abs(event.clientY - held.y)) return;
      root.setPointerCapture(event.pointerId);
      getSelection()?.removeAllRanges();
      root.toggleAttribute('data-held', true);
      Object.assign(held, { moving: true, x: event.clientX });
      return wake();
    }
    const { reach, grip } = read();
    const edge = row.row.offsetWidth * reach;
    const far = from + event.clientX - held.x;
    const ready = Math.abs(far) > edge;
    const next = ready ? far : Math.sign(far) * edge * Math.pow(Math.abs(far) / edge, 1 + grip);
    if (ready !== row.ready) row.jump = row.at + row.jump - next;
    row.ready = ready;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    row.speed += ((next - row.at) / seconds - row.speed) * 0.4;
    row.at = next;
    held.at = event.timeStamp;
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { row, moving } = held;
    held = null;
    root.toggleAttribute('data-held', false);
    if (!moving) return;
    row.speed = Math.max(-3200, Math.min(3200, row.speed));
    if (row.ready && event.type === 'pointerup' && row.speed * row.at > -400 * Math.abs(row.at)) act(row, row.at > 0 ? 'right' : 'left');
    row.goal ||= 0;
    wake();
  }

  function click(event: MouseEvent) {
    const button = (event.target as HTMLElement).closest<HTMLElement>('.swipe-act');
    if (button) act(of(button), button.dataset.side as Side);
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('click', click, { signal: quit.signal });

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.swipe {
  width: 100%;
  margin: 0;
  padding: 0;
  overflow: clip;
  list-style: none;
  touch-action: pan-y;
}
.swipe-row {
  position: relative;
  display: grid;
  grid-template-rows: 1fr;
}
.swipe-fold {
  position: relative;
  min-height: 0;
  overflow: clip;
}
.swipe-face {
  position: relative;
  background: var(--card, #eef0f2);
  cursor: grab;
}
.swipe[data-held] {
  cursor: grabbing;
  user-select: none;
}
.swipe-act {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 26px;
  border: 0;
  background: color-mix(in srgb, var(--tint, #1d4e9e) 20%, var(--background, #dde1e5));
  color: var(--foreground, #14171c);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.swipe-act[data-side='left'] {
  justify-content: end;
}
.swipe-row:not([data-side='left']) .swipe-act[data-side='left'],
.swipe-row[data-side='left'] .swipe-act[data-side='right'] {
  opacity: 0;
}
.swipe-row[data-ready] .swipe-act {
  background: var(--tint, #1d4e9e);
  color: var(--on-tint, #eef0f2);
}
.swipe-act > * {
  scale: calc(0.7 + 0.3 * var(--pull, 0));
}
.swipe-row[data-ready] .swipe-act > * {
  scale: 1.18;
}
.swipe-act:focus-visible {
  z-index: 1;
  inset: 50% 14px auto auto;
  width: auto;
  height: 44px;
  padding: 0 18px;
  border-radius: 99px;
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
  background: var(--tint, #1d4e9e);
  color: var(--on-tint, #eef0f2);
  opacity: 1 !important;
  translate: 0 -50%;
}
.swipe-act:focus-visible > * {
  scale: 1;
}
.swipe-face {
  transition: background-color 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .swipe-face:hover {
    background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 5%);
  }
}
.swipe-face:active {
  background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 11%);
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .swipe-face {
    transition: none;
  }
}
`;
