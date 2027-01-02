'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function InvertingCursor({
  label,
  front,
  back,
  radius = 104,
  follow = 340,
  stiffness = 130,
  damping = 17,
}: InvertingCursorProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ radius, follow, stiffness, damping });
  const disc = useRef<ReturnType<typeof createDisc>>(null);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    live.current = { radius, follow, stiffness, damping };
    disc.current?.wake();
  }, [radius, follow, stiffness, damping]);

  useEffect(() => {
    const made = createDisc(root.current!, () => live.current, setTurned);
    disc.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="invert">
      <style href="inverting-cursor" precedence="component">{css}</style>
      <div className="invert-front" aria-hidden={turned}>{front}</div>
      <div className="invert-back" aria-hidden={!turned}>{back}</div>
      <button type="button" aria-pressed={turned} aria-label={label} />
    </div>
  );
}

export type InvertingCursorProps = {
  label: string;
  front: ReactNode;
  back: ReactNode;
  radius?: number;
  follow?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { radius: number; follow: number; stiffness: number; damping: number };

function createDisc(root: HTMLElement, read: () => Settings, told: (turned: boolean) => void) {
  const [front, back] = [root.querySelector<HTMLElement>('.invert-front')!, root.querySelector<HTMLElement>('.invert-back')!];
  const button = root.querySelector('button')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const at = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 };
  const goal = { x: 0, y: 0 };
  let inside = false;
  let held = false;
  let turned = false;
  let under = front;
  let frame = 0;
  let last = 0;

  const whole = () => Math.hypot(root.clientWidth, root.clientHeight) * 1.02;

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { radius, follow, stiffness, damping } = read();
    const over = under === front ? back : front;
    const landing = turned === (under === front);
    const size = landing ? whole() : inside ? radius * (held ? 0.72 : 1) : 0;
    at.vx += ((goal.x - at.x) * follow - at.vx * 2 * Math.sqrt(follow) * 0.8) * seconds;
    at.vy += ((goal.y - at.y) * follow - at.vy * 2 * Math.sqrt(follow) * 0.8) * seconds;
    at.vr += ((size - at.r) * stiffness - at.vr * (landing ? 2 * Math.sqrt(stiffness) : damping)) * seconds;
    at.x += at.vx * seconds;
    at.y += at.vy * seconds;
    at.r += at.vr * seconds;
    if (calm.matches) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0, r: size, vr: 0 });
    if (landing && at.r > whole() * 0.98) {
      under = over;
      Object.assign(at, { r: 0, vr: 0 });
      wake();
    }
    const top = under === front ? back : front;
    const stretch = calm.matches ? 0 : Math.min(0.22, Math.hypot(at.vx, at.vy) / 5200);
    const turn = Math.atan2(at.vy, at.vx);
    const r = Math.max(0, at.r);
    const [rx, ry] = [r * (1 + stretch * Math.abs(Math.cos(turn))), r * (1 + stretch * Math.abs(Math.sin(turn)))];
    under.style.clipPath = 'none';
    under.style.zIndex = '0';
    top.style.zIndex = '1';
    top.style.clipPath = `ellipse(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${at.x.toFixed(1)}px ${at.y.toFixed(1)}px)`;
    const resting = Math.hypot(goal.x - at.x, goal.y - at.y) < 0.2 && Math.abs(at.vx) + Math.abs(at.vy) < 3 && Math.abs(size - at.r) < 0.2 && Math.abs(at.vr) < 2;
    frame = (resting && !landing) || (calm.matches && !landing) ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function point(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    Object.assign(goal, { x: event.clientX - box.left, y: event.clientY - box.top });
    if (at.r < 2) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
    inside = event.pointerType === 'mouse' || event.buttons > 0;
    wake();
  }

  function leave() {
    inside = held = false;
    wake();
  }

  button.addEventListener('pointermove', point, { signal: quit.signal });
  button.addEventListener('pointerdown', (event) => {
    held = true;
    at.vr -= 700;
    point(event);
  }, { signal: quit.signal });
  button.addEventListener('pointerup', () => {
    held = false;
    wake();
  }, { signal: quit.signal });
  button.addEventListener('pointerleave', leave, { signal: quit.signal });
  button.addEventListener(
    'focus',
    () => {
      if (!button.matches(':focus-visible')) return;
      Object.assign(goal, { x: root.clientWidth / 2, y: root.clientHeight / 2 });
      if (at.r < 2) Object.assign(at, goal);
      inside = true;
      wake();
    },
    { signal: quit.signal },
  );
  button.addEventListener('blur', leave, { signal: quit.signal });
  button.addEventListener(
    'click',
    () => {
      turned = !turned;
      told(turned);
      wake();
    },
    { signal: quit.signal },
  );
  wake();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.invert {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.invert-front,
.invert-back {
  position: absolute;
  inset: 0;
}
.invert-back {
  clip-path: circle(0);
}
.invert button {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: none;
}
.invert button:focus-visible {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: -8px;
}
.invert button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.invert button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .invert button {
    transition: none;
  }
}
`;
