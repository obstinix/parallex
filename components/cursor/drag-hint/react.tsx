'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function DragHint({
  label,
  children,
  size = 78,
  arms = 58,
  friction = 2.4,
  follow = 480,
}: DragHintProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ size, arms, friction, follow });
  const hint = useRef<ReturnType<typeof createHint>>(null);

  useEffect(() => {
    live.current = { size, arms, friction, follow };
    hint.current?.wake();
  }, [size, arms, friction, follow]);

  useEffect(() => {
    const made = createHint(root.current!, () => live.current);
    hint.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="hinted">
      <style href="drag-hint" precedence="component">{css}</style>
      <div className="hinted-room" role="region" aria-label={label} tabIndex={0}>{children}</div>
      <svg className="hinted-hint" aria-hidden="true">
        <path className="hinted-line" />
        <circle />
        <path className="hinted-grip" d="M-5-9V9M5-9V9" />
      </svg>
    </div>
  );
}

export type DragHintProps = {
  label: string;
  children: ReactNode;
  size?: number;
  arms?: number;
  friction?: number;
  follow?: number;
};

type Settings = { size: number; arms: number; friction: number; follow: number };

function createHint(root: HTMLElement, read: () => Settings) {
  const room = root.querySelector<HTMLElement>('.hinted-room')!;
  const hint = root.querySelector<SVGElement>('.hinted-hint')!;
  const line = hint.querySelector('.hinted-line')!;
  const circle = hint.querySelector('circle')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const at = { x: 0, y: 0, vx: 0, vy: 0 };
  const goal = { x: 0, y: 0 };
  const shown = { open: 0, left: 0, right: 0, press: 0 };
  let over = false;
  let held: { pointer: number; x: number; from: number; moved: boolean } | null = null;
  let place = 0;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let stamp = 0;

  const most = () => room.scrollWidth - room.clientWidth;

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { size, arms, friction, follow } = read();
    if (!held && speed) {
      speed *= Math.exp(-friction * seconds);
      place = Math.min(most(), Math.max(0, place + speed * seconds));
      if (place <= 0 || place >= most() || Math.abs(speed) < 8 || calm.matches) speed = 0;
      room.scrollLeft = place;
    }
    at.vx += ((goal.x - at.x) * follow - at.vx * 2 * Math.sqrt(follow) * 0.85) * seconds;
    at.vy += ((goal.y - at.y) * follow - at.vy * 2 * Math.sqrt(follow) * 0.85) * seconds;
    at.x += at.vx * seconds;
    at.y += at.vy * seconds;
    if (calm.matches) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
    const range = Math.max(1, most());
    const wanted = { open: over ? 1 : 0, left: room.scrollLeft / range, right: 1 - room.scrollLeft / range, press: held ? 1 : 0 };
    const ease = calm.matches ? 1 : 1 - Math.exp(-15 * seconds);
    let off = 0;
    for (const key of ['open', 'left', 'right', 'press'] as const) {
      shown[key] += (wanted[key] - shown[key]) * ease;
      off = Math.max(off, Math.abs(wanted[key] - shown[key]));
    }
    const half = (size / 2) * shown.open * (1 - shown.press * 0.34);
    const lean = Math.max(-1, Math.min(1, at.vx / 900)) * 8;
    const reach = (share: number) => half + 10 + Math.sqrt(share) * arms * shown.open;
    const arm = (side: number, share: number) => {
      const tip = side * reach(share) + lean;
      const wing = Math.min(9, share * 300) * shown.open;
      return share < 0.004 ? '' : `M${side * (half + 7)} 0H${tip.toFixed(1)}M${(tip - side * wing).toFixed(1)} ${-wing}L${tip.toFixed(1)} 0L${(tip - side * wing).toFixed(1)} ${wing}`;
    };
    hint.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    hint.style.setProperty('--open', shown.open.toFixed(3));
    circle.setAttribute('r', Math.max(0, half).toFixed(1));
    line.setAttribute('d', arm(-1, shown.left) + arm(1, shown.right));
    const rest = off < 0.002 && !speed && Math.hypot(goal.x - at.x, goal.y - at.y) < 0.2 && Math.hypot(at.vx, at.vy) < 2;
    frame = rest || (calm.matches && !held) ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function point(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    Object.assign(goal, { x: event.clientX - box.left, y: event.clientY - box.top });
    if (shown.open < 0.02) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
  }

  function grab(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    held = { pointer: event.pointerId, x: event.clientX, from: room.scrollLeft, moved: false };
    place = room.scrollLeft;
    speed = 0;
    stamp = event.timeStamp;
    room.toggleAttribute('data-held', true);
    wake();
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    over = true;
    point(event);
    if (held?.pointer === event.pointerId) {
      if (!held.moved && Math.abs(event.clientX - held.x) > 4) {
        held.moved = true;
        room.setPointerCapture(event.pointerId);
      }
      const before = place;
      place = Math.min(most(), Math.max(0, held.from - (event.clientX - held.x)));
      const seconds = Math.max(0.001, (event.timeStamp - stamp) / 1000);
      speed += ((place - before) / seconds - speed) * 0.35;
      stamp = event.timeStamp;
      room.scrollLeft = place;
    }
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    if (event.timeStamp - stamp > 70) speed = 0;
    speed = Math.max(-4200, Math.min(4200, speed));
    held = null;
    room.toggleAttribute('data-held', false);
    wake();
  }

  function leave() {
    over = false;
    wake();
  }

  function press(event: KeyboardEvent) {
    if (event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    speed = 0;
    room.scrollTo({ left: event.key === 'End' ? most() : 0, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  room.addEventListener('keydown', press, { signal: quit.signal });
  room.addEventListener('pointerdown', grab, { signal: quit.signal });
  room.addEventListener('pointermove', move, { signal: quit.signal });
  room.addEventListener('pointerup', letGo, { signal: quit.signal });
  room.addEventListener('pointercancel', letGo, { signal: quit.signal });
  room.addEventListener('pointerleave', leave, { signal: quit.signal });
  room.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  room.addEventListener('wheel', () => (speed = 0), { passive: true, signal: quit.signal });
  room.addEventListener('dragstart', (event) => event.preventDefault(), { signal: quit.signal });

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.hinted {
  position: relative;
  contain: inline-size;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.hinted-room {
  height: 100%;
  overflow: auto hidden;
  scrollbar-width: none;
  user-select: none;
}
@media (pointer: fine) {
  .hinted-room {
    cursor: none;
  }
}
.hinted-room:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.hinted-hint {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  overflow: visible;
  opacity: var(--open, 0);
  pointer-events: none;
}
.hinted-hint circle {
  fill: var(--foreground, #14171c);
}
.hinted-line,
.hinted-grip {
  fill: none;
  stroke: var(--foreground, #14171c);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.hinted-grip {
  stroke: var(--card, #eef0f2);
}
`;
