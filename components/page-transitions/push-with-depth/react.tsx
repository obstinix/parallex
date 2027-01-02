'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

export function PushWithDepth({
  pages,
  at,
  onMove,
  wall = 44,
  deep = 0.9,
  stiffness = 62,
  damping = 14,
}: PushWithDepthProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ wall, deep, stiffness, damping });
  const told = useRef(onMove);
  const walk = useRef<ReturnType<typeof createWalk>>(null);

  useEffect(() => {
    live.current = { wall, deep, stiffness, damping };
    told.current = onMove;
    walk.current?.wake();
  });

  useEffect(() => {
    const made = createWalk(root.current!, () => live.current, (next) => told.current(next));
    walk.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => walk.current?.go(at), [at]);

  return (
    <div ref={root} className="walk">
      <style href="push-with-depth" precedence="component">{css}</style>
      {pages.map((page, index) => (
        <div key={index} className="walk-page" inert={index !== at}>{page}</div>
      ))}
    </div>
  );
}

export type PushWithDepthProps = {
  pages: ReactNode[];
  at: number;
  onMove: (at: number) => void;
  wall?: number;
  deep?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { wall: number; deep: number; stiffness: number; damping: number };

function createWalk(root: HTMLElement, read: () => Settings, told: (next: number) => void) {
  const rooms = [...root.querySelectorAll<HTMLElement>('.walk-page')].map((page) => ({
    page,
    layers: [...page.querySelectorAll<HTMLElement>('[data-depth]')].map((layer) => ({ layer, depth: Number(layer.dataset.depth) })),
  }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let goal = Math.max(0, rooms.findIndex(({ page }) => !page.inert));
  let place = goal;
  let speed = 0;
  let held: { pointer: number; x: number; y: number; from: number; at: number; moving: boolean } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const { wall, deep } = read();
    const width = root.clientWidth;
    rooms.forEach(({ page, layers }, index) => {
      const away = index - place;
      const near = Math.abs(away) < 1.02 || index === goal;
      page.style.visibility = near ? 'visible' : 'hidden';
      if (!near) return;
      page.style.transform = away ? `translateX(${(away * (width + wall)).toFixed(1)}px)` : '';
      for (const { layer, depth } of layers) layer.style.transform = away ? `translateX(${(away * width * depth * deep).toFixed(1)}px)` : '';
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    if (!held?.moving) {
      speed += ((goal - place) * stiffness - speed * damping) * seconds;
      place += speed * seconds;
      if (calm.matches || (Math.abs(goal - place) < 0.0005 && Math.abs(speed) < 0.004)) {
        place = goal;
        speed = 0;
      }
    }
    show();
    frame = held?.moving || place !== goal ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    held = { pointer: event.pointerId, x: event.clientX, y: event.clientY, from: place, at: event.timeStamp, moving: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const far = event.clientX - held.x;
    if (!held.moving) {
      if (Math.abs(far) < 7 || Math.abs(far) < Math.abs(event.clientY - held.y)) return;
      root.setPointerCapture(event.pointerId);
      root.toggleAttribute('data-held', true);
      getSelection()?.removeAllRanges();
      Object.assign(held, { moving: true, x: event.clientX, from: place });
      wake();
      return;
    }
    const raw = held.from - far / (root.clientWidth + read().wall);
    const end = rooms.length - 1;
    const next = raw < 0 ? raw * 0.28 : raw > end ? end + (raw - end) * 0.28 : raw;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    speed += ((next - place) / seconds - speed) * 0.4;
    place = next;
    held.at = event.timeStamp;
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moving, at } = held;
    held = null;
    root.toggleAttribute('data-held', false);
    if (!moving) return;
    if (event.timeStamp - at > 120) speed = 0;
    speed = Math.max(-5, Math.min(5, speed));
    const next = Math.min(rooms.length - 1, Math.max(0, Math.min(goal + 1, Math.max(goal - 1, Math.round(place + Math.sign(place - goal) * 0.18 + speed * 0.22)))));
    if (next !== goal) told((goal = next));
    wake();
  }

  function press(event: KeyboardEvent) {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!side || (event.target as HTMLElement).closest('input, textarea, select')) return;
    const next = Math.min(rooms.length - 1, Math.max(0, goal + side));
    event.preventDefault();
    if (next !== goal) told(next);
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);
  show();

  return {
    wake,
    go(next: number) {
      goal = next;
      const page = rooms[next]!.page;
      page.style.visibility = 'visible';
      if (root.contains(document.activeElement) && !page.contains(document.activeElement)) page.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.walk {
  position: relative;
  height: 100%;
  overflow: clip;
  background: #14171c;
  touch-action: pan-y;
}
.walk[data-held] {
  cursor: grabbing;
  user-select: none;
}
.walk-page {
  position: absolute;
  inset: 0;
  overflow: clip;
}
.walk-page:not(:first-of-type) {
  visibility: hidden;
}
`;
