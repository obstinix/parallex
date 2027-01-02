'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function Magnifier({
  label,
  children,
  radius = 92,
  zoom = 3.4,
  stiffness = 420,
  damping = 34,
}: MagnifierProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ radius, zoom, stiffness, damping });
  const loupe = useRef<ReturnType<typeof createLoupe>>(null);

  useEffect(() => {
    live.current = { radius, zoom, stiffness, damping };
    loupe.current?.wake();
  }, [radius, zoom, stiffness, damping]);

  useEffect(() => {
    const made = createLoupe(root.current!, () => live.current);
    loupe.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="magnified" style={{ '--radius': `${radius}px` } as CSSProperties}>
      <style href="magnifier" precedence="component">{css}</style>
      {children}
      <div className="magnified-glass">
        <div className="magnified-view" aria-hidden="true" inert>
          <div className="magnified-copy">{children}</div>
        </div>
        <button type="button" aria-label={`${label}. Arrow keys move it, plus and minus change it`} />
      </div>
    </div>
  );
}

export type MagnifierProps = {
  label: string;
  children: ReactNode;
  radius?: number;
  zoom?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { radius: number; zoom: number; stiffness: number; damping: number };

function createLoupe(root: HTMLElement, read: () => Settings) {
  const glass = root.querySelector<HTMLElement>('.magnified-glass')!;
  const copy = root.querySelector<HTMLElement>('.magnified-copy')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const at = { x: 0, y: 0, vx: 0, vy: 0, more: 0, grow: 0 };
  const goal = { x: 0, y: 0 };
  let extra = 0;
  let held: { pointer: number; x: number; y: number } | null = null;
  let width = 0;
  let frame = 0;
  let last = 0;

  function lay() {
    const before = width;
    width = root.clientWidth;
    copy.style.width = `${width}px`;
    copy.style.height = `${root.clientHeight}px`;
    if (!before && width) Object.assign(goal, { x: width * 0.64, y: root.clientHeight * 0.72 });
    else if (before) Object.assign(goal, { x: (goal.x / before) * width, y: Math.min(root.clientHeight, goal.y) });
    if (before !== width) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
    show();
    wake();
  }

  function show() {
    const { radius, zoom } = read();
    const scale = Math.max(1.1, zoom + at.more);
    glass.style.transform = `translate(${(at.x - radius).toFixed(2)}px, ${(at.y - radius).toFixed(2)}px)`;
    copy.style.transform = `translate(${(radius - at.x * scale).toFixed(2)}px, ${(radius - at.y * scale).toFixed(2)}px) scale(${scale.toFixed(3)})`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    at.vx += ((goal.x - at.x) * stiffness - at.vx * damping) * seconds;
    at.vy += ((goal.y - at.y) * stiffness - at.vy * damping) * seconds;
    at.grow += ((extra - at.more) * 300 - at.grow * 26) * seconds;
    at.x += at.vx * seconds;
    at.y += at.vy * seconds;
    at.more += at.grow * seconds;
    const rest = calm.matches || (Math.hypot(goal.x - at.x, goal.y - at.y) < 0.1 && Math.hypot(at.vx, at.vy) < 2 && Math.abs(extra - at.more) < 0.002);
    if (rest) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0, more: extra, grow: 0 });
    show();
    frame = rest ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function send(x: number, y: number) {
    goal.x = Math.min(width, Math.max(0, x));
    goal.y = Math.min(root.clientHeight, Math.max(0, y));
    wake();
  }

  function point(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function grab(event: PointerEvent) {
    if (held || event.pointerType === 'mouse') return;
    const { x, y } = point(event);
    glass.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: x - at.x, y: y - at.y };
  }

  function move(event: PointerEvent) {
    const { x, y } = point(event);
    if (held?.pointer === event.pointerId) send(x - held.x, y - held.y);
    else if (event.pointerType === 'mouse') send(x, y);
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer === event.pointerId) held = null;
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] };
    const closer = { '+': 0.6, '=': 0.6, '-': -0.6 }[event.key];
    if (closer) {
      extra = Math.min(6, Math.max(1.4 - read().zoom, extra + closer));
      wake();
    } else if (steps[event.key]) send(goal.x + steps[event.key]![0], goal.y + steps[event.key]![1]);
    else return;
    event.preventDefault();
  }

  root.addEventListener('pointermove', move, { signal: quit.signal });
  glass.addEventListener('pointerdown', grab, { signal: quit.signal });
  glass.addEventListener('pointerup', letGo, { signal: quit.signal });
  glass.addEventListener('pointercancel', letGo, { signal: quit.signal });
  glass.querySelector('button')!.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  lay();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.magnified {
  position: relative;
}
.magnified-glass {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--radius) * 2);
  height: calc(var(--radius) * 2);
  border-radius: 50%;
  cursor: none;
  touch-action: none;
}
.magnified-glass button {
  position: absolute;
  inset: 0;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: none;
  touch-action: none;
}
.magnified-glass::after {
  position: absolute;
  inset: -7px;
  border: 8px solid var(--foreground, #14171c);
  border-radius: 50%;
  content: '';
  pointer-events: none;
}
.magnified-glass button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 10px;
}
.magnified-view {
  position: absolute;
  inset: 0;
  overflow: clip;
  border-radius: 50%;
  background: var(--background, #dde1e5);
}
.magnified-copy {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}
`;
