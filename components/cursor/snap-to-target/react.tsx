'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function SnapToTarget({
  children,
  size = 22,
  catching = 10,
  lean = 0.12,
  stiffness = 420,
  damping = 31,
}: SnapToTargetProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ size, catching, lean, stiffness, damping });
  const cursor = useRef<ReturnType<typeof createCursor>>(null);

  useEffect(() => {
    live.current = { size, catching, lean, stiffness, damping };
    cursor.current?.wake();
  }, [size, catching, lean, stiffness, damping]);

  useEffect(() => {
    const made = createCursor(root.current!, () => live.current);
    cursor.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="snapping">
      <style href="snap-to-target" precedence="component">{css}</style>
      {children}
      <span className="snapping-cursor" aria-hidden="true" />
    </div>
  );
}

export type SnapToTargetProps = {
  children: ReactNode;
  size?: number;
  catching?: number;
  lean?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { size: number; catching: number; lean: number; stiffness: number; damping: number };
type Shape = { x: number; y: number; width: number; height: number; radius: number; shown: number };

const sides = ['x', 'y', 'width', 'height', 'radius', 'shown'] as const;

function createCursor(root: HTMLElement, read: () => Settings) {
  const cursor = root.querySelector<HTMLElement>('.snapping-cursor')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const now: Shape = { x: 0, y: 0, width: 0, height: 0, radius: 0, shown: 0 };
  const speed: Shape = { ...now };
  const pointer = { x: 0, y: 0, over: false, down: false };
  let target: HTMLElement | null = null;
  let leaning: HTMLElement | null = null;
  let frame = 0;
  let last = 0;

  const targets = () => [...root.querySelectorAll<HTMLElement>('button, a[href], [data-snap]')];

  function nearest() {
    const { catching } = read();
    let best: HTMLElement | null = null;
    let least = catching;
    for (const element of targets()) {
      const box = placeOf(element);
      const dx = Math.max(box.left - pointer.x, 0, pointer.x - box.left - box.width);
      const dy = Math.max(box.top - pointer.y, 0, pointer.y - box.top - box.height);
      const away = Math.hypot(dx, dy);
      if (away <= least) {
        least = away;
        best = element;
      }
    }
    return best;
  }

  function placeOf(element: HTMLElement) {
    const box = element.getBoundingClientRect();
    const frameBox = root.getBoundingClientRect();
    const [dx = 0, dy = 0] = (element.style.translate || '0 0').split(' ').map(Number.parseFloat);
    return { left: box.left - frameBox.left - dx, top: box.top - frameBox.top - dy, width: box.width, height: box.height };
  }

  function goal(): Shape {
    const { size, lean } = read();
    if (!target) {
      const dot = pointer.down ? size * 0.7 : size;
      return { x: pointer.x, y: pointer.y, width: dot, height: dot, radius: dot / 2, shown: pointer.over ? 1 : 0 };
    }
    const box = placeOf(target);
    const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const pull = pointer.over ? lean : 0;
    const x = (pointer.x - middle.x) * pull;
    const y = (pointer.y - middle.y) * pull;
    if (!calm.matches) target.style.translate = `${(x * 0.6).toFixed(2)}px ${(y * 0.6).toFixed(2)}px`;
    leaning = target;
    const corner = getComputedStyle(target).borderTopLeftRadius;
    const radius = ((Number.parseFloat(corner) || 0) * (corner.endsWith('%') ? box.width : 100)) / 100;
    const grow = pointer.down ? 2 : 12;
    return {
      x: middle.x + x,
      y: middle.y + y,
      width: box.width + grow,
      height: box.height + grow,
      radius: Math.min(radius + grow / 2, (box.height + grow) / 2),
      shown: 1,
    };
  }

  function tick(time: number) {
    const seconds = Math.min((time - last) / 1000, 0.032);
    last = time;
    const { stiffness, damping } = read();
    const wanted = goal();
    let busy = false;
    for (const side of sides) {
      if (calm.matches) {
        now[side] = wanted[side];
        continue;
      }
      const free = !target && (side === 'x' || side === 'y');
      const pull = free ? stiffness * 3 : stiffness;
      speed[side] += ((wanted[side] - now[side]) * pull - speed[side] * (free ? damping * 1.9 : damping)) * seconds;
      now[side] += speed[side] * seconds;
      busy ||= Math.abs(wanted[side] - now[side]) > 0.02 || Math.abs(speed[side]) > 0.4;
    }
    Object.assign(cursor.style, {
      width: `${Math.max(0, now.width)}px`,
      height: `${Math.max(0, now.height)}px`,
      borderRadius: `${Math.max(0, now.radius)}px`,
      transform: `translate(${now.x - now.width / 2}px, ${now.y - now.height / 2}px) scale(${Math.max(0, now.shown)})`,
    });
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function hold(next: HTMLElement | null) {
    if (next !== target && leaning) leaning.style.translate = '';
    target = next;
    cursor.toggleAttribute('data-held', next !== null);
    wake();
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = root.getBoundingClientRect();
    const entering = !pointer.over;
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.over = true;
    if (entering && !now.shown) Object.assign(now, { x: pointer.x, y: pointer.y });
    hold(nearest());
  });
  on('pointerleave', () => {
    pointer.over = false;
    hold(null);
  });
  on('pointerdown', () => {
    pointer.down = true;
    wake();
  });
  window.addEventListener('pointerup', () => ((pointer.down = false), wake()), { signal: quit.signal });
  on('focusin', (event) => {
    const element = event.target as HTMLElement;
    if (!pointer.over && element.matches(':focus-visible') && targets().includes(element)) hold(element);
  });
  on('focusout', () => {
    if (!pointer.over) hold(null);
  });

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.snapping {
  position: relative;
}
.snapping-cursor {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  border: 2px solid var(--foreground, #14171c);
  pointer-events: none;
  transform: scale(0);
}
.snapping :focus-visible {
  outline: none;
}
@media (hover: hover) and (pointer: fine) {
  .snapping,
  .snapping * {
    cursor: none;
  }
}
`;
