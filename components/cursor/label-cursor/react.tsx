'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function LabelCursor({
  children,
  string = 34,
  gravity = 2600,
  friction = 5.5,
  grip = 620,
}: LabelCursorProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ string, gravity, friction, grip });
  const tag = useRef<ReturnType<typeof createTag>>(null);

  useEffect(() => {
    live.current = { string, gravity, friction, grip };
    tag.current?.wake();
  }, [string, gravity, friction, grip]);

  useEffect(() => {
    const made = createTag(root.current!, () => live.current);
    tag.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="tagged">
      <style href="label-cursor" precedence="component">{css}</style>
      {children}
      <div className="tagged-tag" aria-hidden="true">
        <i />
        <span>
          <b />
          <em />
        </span>
      </div>
    </div>
  );
}

export type LabelCursorProps = {
  children: ReactNode;
  string?: number;
  gravity?: number;
  friction?: number;
  grip?: number;
};

type Settings = { string: number; gravity: number; friction: number; grip: number };

function createTag(root: HTMLElement, read: () => Settings) {
  const tag = root.querySelector<HTMLElement>('.tagged-tag')!;
  const [name, note] = [tag.querySelector('b')!, tag.querySelector('em')!];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const hand = { x: 0, y: 0, vx: 0, vy: 0 };
  const goal = { x: 0, y: 0 };
  let over: HTMLElement | null = null;
  let gone: ReturnType<typeof setTimeout> | undefined;
  let out = 0;
  let outSpeed = 0;
  let turn = 0;
  let swing = 0;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const whole = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { string, gravity, friction, grip } = read();
    const open = over ? 1 : 0;
    const beats = 4;
    for (let i = 0; i < beats; i++) {
      const seconds = whole / beats;
      const ax = (goal.x - hand.x) * grip - hand.vx * 2 * Math.sqrt(grip);
      const ay = (goal.y - hand.y) * grip - hand.vy * 2 * Math.sqrt(grip);
      hand.vx += ax * seconds;
      hand.vy += ay * seconds;
      hand.x += hand.vx * seconds;
      hand.y += hand.vy * seconds;
      const long = string + 46;
      swing += ((-(gravity + Math.max(-gravity * 0.8, -ay)) * Math.sin(turn) - ax * 0.42 * Math.cos(turn)) / long - swing * friction) * seconds;
      swing = Math.max(-16, Math.min(16, swing));
      turn = Math.max(-1.25, Math.min(1.25, turn + swing * seconds));
      outSpeed += ((open - out) * 420 - outSpeed * 27) * seconds;
      out += outSpeed * seconds;
    }
    if (calm.matches) {
      Object.assign(hand, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
      turn = swing = outSpeed = 0;
      out = open;
    }
    tag.style.transform = `translate(${hand.x.toFixed(1)}px, ${hand.y.toFixed(1)}px) rotate(${(-turn).toFixed(4)}rad)`;
    tag.style.setProperty('--out', Math.max(0, out).toFixed(3));
    tag.style.setProperty('--string', `${string}px`);
    tag.style.visibility = out > 0.01 ? 'visible' : 'hidden';
    const rest = Math.hypot(goal.x - hand.x, goal.y - hand.y) < 0.2 && Math.abs(turn) < 0.002 && Math.abs(swing) < 0.01 && Math.abs(open - out) < 0.002;
    frame = rest || calm.matches || (!open && out < 0.01) ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function show(element: HTMLElement | null, x: number, y: number) {
    Object.assign(goal, { x, y });
    if (out < 0.02) {
      Object.assign(hand, { x, y, vx: 0, vy: 0 });
      turn = swing = 0;
    }
    if (element && element !== over) {
      name.textContent = element.dataset.label ?? '';
      note.textContent = element.dataset.note ?? '';
    }
    clearTimeout(gone);
    if (element || calm.matches) over = element;
    else {
      gone = setTimeout(() => {
        over = null;
        wake();
      }, 160);
    }
    wake();
  }

  function follow(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    show((event.target as Element).closest<HTMLElement>('[data-label]'), event.clientX - box.left, event.clientY - box.top);
  }

  root.addEventListener('pointermove', follow, { signal: quit.signal });
  root.addEventListener('pointerdown', follow, { signal: quit.signal });
  root.addEventListener('pointerleave', () => show(null, goal.x, goal.y), { signal: quit.signal });
  root.addEventListener(
    'focusin',
    (event) => {
      const element = (event.target as Element).closest<HTMLElement>('[data-label]');
      if (!element?.matches(':focus-visible')) return;
      const box = root.getBoundingClientRect();
      const own = element.getBoundingClientRect();
      show(element, own.left + own.width / 2 - box.left, own.top + own.height * 0.6 - box.top);
    },
    { signal: quit.signal },
  );
  root.addEventListener('focusout', () => show(null, goal.x, goal.y), { signal: quit.signal });

  return {
    wake,
    stop() {
      clearTimeout(gone);
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.tagged {
  position: relative;
}
.tagged-tag {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  width: 0;
  visibility: hidden;
  pointer-events: none;
}
.tagged-tag i {
  position: absolute;
  left: -1px;
  width: 2px;
  height: calc(var(--string) * var(--out));
  background: var(--foreground, #14171c);
}
.tagged-tag span {
  position: absolute;
  top: calc(var(--string) * var(--out) - 9px);
  left: 0;
  display: grid;
  width: max-content;
  max-width: 210px;
  padding: 20px 18px 13px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  clip-path: polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%, 0 18px);
  text-align: center;
  transform: translateX(-50%) scale(calc(0.4 + var(--out) * 0.6));
  transform-origin: 50% 9px;
  opacity: var(--out);
}
.tagged-tag span::before {
  position: absolute;
  top: 6px;
  left: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--card, #eef0f2);
  content: '';
  translate: -50% 0;
}
.tagged-tag b {
  font-weight: 650;
  line-height: 1.2;
}
.tagged-tag em {
  font-size: 0.88em;
  font-style: normal;
  line-height: 1.3;
}
`;
