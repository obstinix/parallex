'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function FollowingPopover({
  label,
  anchor,
  children,
  onMove,
  away = 26,
  tail = 15,
  stiffness = 210,
  damping = 20,
}: FollowingPopoverProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ away, tail, stiffness, damping });
  const told = useRef(onMove);
  const bubble = useRef<ReturnType<typeof createBubble>>(null);

  useEffect(() => {
    live.current = { away, tail, stiffness, damping };
    told.current = onMove;
  });

  useEffect(() => {
    const made = createBubble(root.current!, () => live.current, (place) => told.current?.(place));
    bubble.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="bubble-room">
      <style href="following-popover" precedence="component">{css}</style>
      <svg className="bubble-tail" aria-hidden="true">
        <path />
      </svg>
      <div className="bubble" role="status">
        <div className="bubble-words">{children}</div>
      </div>
      <button type="button" className="bubble-anchor" aria-label={label}>{anchor}</button>
    </div>
  );
}

export type Place = { x: number; y: number; speed: number };

export type FollowingPopoverProps = {
  label: string;
  anchor: ReactNode;
  children: ReactNode;
  onMove?: (place: Place) => void;
  away?: number;
  tail?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { away: number; tail: number; stiffness: number; damping: number };

function createBubble(root: HTMLElement, read: () => Settings, moved: (place: Place) => void) {
  const anchor = root.querySelector<HTMLElement>('.bubble-anchor')!;
  const bubble = root.querySelector<HTMLElement>('.bubble')!;
  const words = root.querySelector<HTMLElement>('.bubble-words')!;
  const pointer = root.querySelector<SVGPathElement>('.bubble-tail path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const spring = () => ({ at: 0, speed: 0, goal: 0 });
  const thing = { x: 0, y: 0, goalX: 0, goalY: 0, speed: 0 };
  const box = { x: spring(), y: spring(), wide: spring(), tall: spring() };
  let side = 0;
  let share = { x: 0.5, y: 0.62 };
  let held: { pointer: number; dx: number; dy: number } | null = null;
  let frame = 0;
  let last = 0;

  const size = () => ({ w: anchor.offsetWidth / 2, h: anchor.offsetHeight / 2 });

  function aim() {
    const { away } = read();
    const [width, height] = [root.clientWidth, root.clientHeight];
    const { w, h } = size();
    const [wide, tall] = [words.offsetWidth, words.offsetHeight];
    const edge = 10;
    const spots = [
      { x: thing.x, y: thing.y - h - away - tall / 2 },
      { x: thing.x, y: thing.y + h + away + tall / 2 },
      { x: thing.x + w + away + wide / 2, y: thing.y - h * 0.4 },
      { x: thing.x - w - away - wide / 2, y: thing.y - h * 0.4 },
    ].map(({ x, y }, index) => {
      const inX = Math.min(width - wide / 2 - edge, Math.max(wide / 2 + edge, x));
      const inY = Math.min(height - tall / 2 - edge, Math.max(tall / 2 + edge, y));
      const moved = index < 2 ? Math.abs(inY - y) : Math.abs(inX - x);
      return { x: inX, y: inY, cost: moved * 4 + index * 14 - (index === side ? 34 : 0) };
    });
    side = spots.reduce((best, spot, index) => (spot.cost < spots[best]!.cost ? index : best), side);
    box.x.goal = spots[side]!.x;
    box.y.goal = spots[side]!.y;
    box.wide.goal = wide;
    box.tall.goal = tall;
  }

  function show() {
    const { x, y, wide, tall } = box;
    anchor.style.transform = `translate(${(thing.x - anchor.offsetWidth / 2).toFixed(1)}px, ${(thing.y - anchor.offsetHeight / 2).toFixed(1)}px)`;
    bubble.style.width = `${Math.max(20, wide.at).toFixed(1)}px`;
    bubble.style.height = `${Math.max(20, tall.at).toFixed(1)}px`;
    bubble.style.transform = `translate(${(x.at - wide.at / 2).toFixed(1)}px, ${(y.at - tall.at / 2).toFixed(1)}px)`;
    const { w, h } = size();
    const [dx, dy] = [thing.x - x.at, thing.y - y.at];
    const far = Math.hypot(dx, dy) || 1;
    const [ux, uy] = [dx / far, dy / far];
    const reach = Math.max(0, far - Math.hypot(ux * w, uy * h) - 4);
    const [tipX, tipY] = [x.at + ux * reach, y.at + uy * reach];
    const half = read().tail;
    const rootX = Math.min(wide.at / 2 - half - 12, Math.max(-wide.at / 2 + half + 12, dx * 0.55));
    const rootY = Math.min(tall.at / 2 - 8, Math.max(-tall.at / 2 + 8, dy * 0.3));
    const [fromX, fromY] = [x.at + rootX, y.at + rootY];
    const [sx, sy] = [-uy * half, ux * half];
    const bend = { x: (fromX + tipX) / 2 - x.speed * 0.02, y: (fromY + tipY) / 2 - y.speed * 0.02 };
    pointer.setAttribute(
      'd',
      `M${(fromX + sx).toFixed(1)} ${(fromY + sy).toFixed(1)}Q${(bend.x + sx * 0.45).toFixed(1)} ${(bend.y + sy * 0.45).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}Q${(bend.x - sx * 0.45).toFixed(1)} ${(bend.y - sy * 0.45).toFixed(1)} ${(fromX - sx).toFixed(1)} ${(fromY - sy).toFixed(1)}Z`,
    );
  }

  function dodge(seconds: number) {
    const { w, h } = size();
    const [dx, dy] = [box.x.at - thing.x, box.y.at - thing.y];
    const overX = box.wide.at / 2 + w + 6 - Math.abs(dx);
    const overY = box.tall.at / 2 + h + 6 - Math.abs(dy);
    if (overX <= 0 || overY <= 0) return;
    const push = read().stiffness * 4 * seconds;
    if (side < 2) box.x.speed += (dx < 0 ? -1 : 1) * Math.min(overX, 90) * push;
    else box.y.speed += (dy < 0 ? -1 : 1) * Math.min(overY, 90) * push;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    const near = 1 - Math.exp(-(held ? 30 : 9) * seconds);
    const before = { x: thing.x, y: thing.y };
    thing.x += (thing.goalX - thing.x) * (calm.matches ? 1 : near);
    thing.y += (thing.goalY - thing.y) * (calm.matches ? 1 : near);
    let busy = Math.hypot(thing.goalX - thing.x, thing.goalY - thing.y) > 0.2;
    if (!busy) [thing.x, thing.y] = [thing.goalX, thing.goalY];
    if (seconds) thing.speed += (Math.hypot(thing.x - before.x, thing.y - before.y) / seconds - thing.speed) * 0.25;
    if (thing.speed < 1) thing.speed = 0;
    else busy = true;
    moved({ x: thing.x / root.clientWidth, y: thing.y / root.clientHeight, speed: thing.speed });
    aim();
    dodge(seconds);
    for (const each of Object.values(box)) {
      each.speed += ((each.goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (calm.matches || (Math.abs(each.goal - each.at) < 0.15 && Math.abs(each.speed) < 3)) Object.assign(each, { at: each.goal, speed: 0 });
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

  function put(x: number, y: number) {
    const { w, h } = size();
    thing.goalX = Math.min(root.clientWidth - w, Math.max(w, x));
    thing.goalY = Math.min(root.clientHeight - h, Math.max(h, y));
    share = { x: thing.goalX / root.clientWidth, y: thing.goalY / root.clientHeight };
    wake();
  }

  function lay() {
    const first = !thing.goalX;
    put(share.x * root.clientWidth, share.y * root.clientHeight);
    [thing.x, thing.y] = [thing.goalX, thing.goalY];
    aim();
    if (first) for (const each of Object.values(box)) each.at = each.goal;
    show();
  }

  anchor.addEventListener('pointerdown', (event) => {
    if (held || event.button !== 0) return;
    anchor.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, dx: event.clientX - thing.x, dy: event.clientY - thing.y };
  }, { signal: quit.signal });
  anchor.addEventListener('pointermove', (event) => held?.pointer === event.pointerId && put(event.clientX - held.dx, event.clientY - held.dy), { signal: quit.signal });
  for (const end of ['pointerup', 'pointercancel'] as const) anchor.addEventListener(end, (event) => held?.pointer === event.pointerId && (held = null), { signal: quit.signal });
  anchor.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 90 : 30;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!by) return;
    event.preventDefault();
    put(thing.goalX + by[0]!, thing.goalY + by[1]!);
  }, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  const reworded = new ResizeObserver(wake);
  reworded.observe(words);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      reworded.disconnect();
      quit.abort();
    },
  };
}

const css = `
.bubble-room {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: clip;
}
.bubble-tail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.bubble-tail path {
  fill: var(--foreground, #14171c);
}
.bubble {
  position: absolute;
  top: 0;
  left: 0;
  overflow: clip;
  border-radius: 24px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
}
.bubble-words {
  position: absolute;
  top: 50%;
  left: 50%;
  box-sizing: border-box;
  width: max-content;
  max-width: min(290px, calc(100vw - 40px));
  text-wrap: balance;
  padding: 16px 23px 18px;
  translate: -50% -50%;
}
.bubble-anchor {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0;
  border: 0;
  border-radius: 40px;
  background: none;
  color: inherit;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.bubble-anchor:active {
  cursor: grabbing;
}
.bubble-anchor:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.bubble-anchor > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .bubble-anchor:hover > * {
    scale: 1.03;
  }
}
.bubble-anchor:active > * {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .bubble-anchor > * {
    transition: none;
  }
}
`;
