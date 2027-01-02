'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function ZoomIntoDetail({
  label,
  width,
  height,
  spots,
  children,
  nearest = 26,
  speed = 1.15,
  arc = 1.35,
}: ZoomIntoDetailProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ nearest, speed, arc });
  const lens = useRef<ReturnType<typeof createLens>>(null);
  const [at, setAt] = useState(-1);

  useEffect(() => {
    live.current = { nearest, speed, arc };
  });

  useEffect(() => {
    const made = createLens(root.current!, width, height, () => live.current, () => setAt(-1));
    lens.current = made;
    return () => made.stop();
  }, [width, height]);

  const go = (index: number) => {
    setAt(index);
    lens.current?.fly(index < 0 ? null : spots[index]!);
  };

  return (
    <figure className="zoom" style={{ '--shape': `${width} / ${height}` } as CSSProperties}>
      <style href="zoom-into-detail" precedence="component">{css}</style>
      <div ref={root} className="zoom-view" role="group" aria-label={label} tabIndex={0}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">{children}</svg>
      </div>
      <figcaption className="zoom-spots">
        <button type="button" aria-pressed={at < 0} onClick={() => go(-1)}>All of it</button>
        {spots.map((spot, index) => (
          <button key={spot.name} type="button" aria-pressed={at === index} onClick={() => go(index)}>{spot.name}</button>
        ))}
      </figcaption>
    </figure>
  );
}

export type Spot = { name: string; x: number; y: number; width: number };

export type ZoomIntoDetailProps = {
  label: string;
  width: number;
  height: number;
  spots: Spot[];
  children: ReactNode;
  nearest?: number;
  speed?: number;
  arc?: number;
};

type Settings = { nearest: number; speed: number; arc: number };
type Look = { x: number; y: number; w: number };

function createLens(root: HTMLElement, width: number, height: number, read: () => Settings, freed: () => void) {
  const picture = root.querySelector('svg')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const whole: Look = { x: width / 2, y: height / 2, w: width };
  const touches = new Map<number, { x: number; y: number }>();
  let now: Look = { ...whole };
  let goal: Look = { ...whole };
  let flight: { path: (share: number) => Look; time: number; passed: number } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const h = (now.w * height) / width;
    picture.setAttribute('viewBox', `${now.x - now.w / 2} ${now.y - h / 2} ${now.w} ${h}`);
    root.toggleAttribute('data-near', now.w < width * 0.995);
  }

  function within(look: Look): Look {
    const w = Math.min(width, Math.max(width / read().nearest, look.w));
    const h = (w * height) / width;
    return {
      x: Math.min(width - w / 2, Math.max(w / 2, look.x)),
      y: Math.min(height - h / 2, Math.max(h / 2, look.y)),
      w,
    };
  }

  function arcBetween(from: Look, to: Look, arc: number) {
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    if (far < 1e-3 * from.w) {
      const length = Math.abs(Math.log(to.w / from.w)) / arc;
      return { length, path: (share: number): Look => ({ x: to.x, y: to.y, w: from.w * (to.w / from.w) ** share }) };
    }
    const lift = arc ** 2;
    const start = (to.w ** 2 - from.w ** 2 + lift ** 2 * far ** 2) / (2 * from.w * lift * far);
    const end = (to.w ** 2 - from.w ** 2 - lift ** 2 * far ** 2) / (2 * to.w * lift * far);
    const a = Math.log(Math.sqrt(start ** 2 + 1) - start);
    const b = Math.log(Math.sqrt(end ** 2 + 1) - end);
    const length = (b - a) / arc;
    return {
      length: Math.abs(length),
      path(share: number): Look {
        const s = share * length;
        const along = (from.w / (lift * far)) * (Math.cosh(a) * Math.tanh(arc * s + a) - Math.sinh(a));
        return {
          x: from.x + (to.x - from.x) * along,
          y: from.y + (to.y - from.y) * along,
          w: (from.w * Math.cosh(a)) / Math.cosh(arc * s + a),
        };
      },
    };
  }

  function fly(spot: { x: number; y: number; width: number } | null) {
    goal = within(spot ? { x: spot.x, y: spot.y, w: spot.width } : whole);
    if (calm.matches) {
      now = { ...goal };
      show();
      return;
    }
    const { length, path } = arcBetween(now, goal, read().arc);
    flight = { path, time: Math.max(0.35, length / read().speed), passed: 0 };
    wake();
  }

  function tick(time: number) {
    const seconds = Math.min((time - last) / 1000, 0.032);
    last = time;
    let busy = true;
    if (flight) {
      flight.passed += seconds;
      const share = Math.min(1, flight.passed / flight.time);
      now = flight.path(share * share * (3 - 2 * share));
      if (share === 1) flight = null;
    } else {
      const ease = calm.matches ? 1 : 1 - Math.exp(-14 * seconds);
      now = { x: now.x + (goal.x - now.x) * ease, y: now.y + (goal.y - now.y) * ease, w: now.w * (goal.w / now.w) ** ease };
      busy = Math.hypot(goal.x - now.x, goal.y - now.y) > now.w * 0.0004 || Math.abs(goal.w / now.w - 1) > 0.0008;
      if (!busy) now = { ...goal };
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function steer(change: Partial<Look>) {
    if (flight) goal = { ...now };
    flight = null;
    goal = within({ ...goal, ...change });
    freed();
    wake();
  }

  function zoom(by: number, clientX?: number, clientY?: number) {
    const box = root.getBoundingClientRect();
    const u = clientX === undefined ? 0 : (clientX - box.left) / box.width - 0.5;
    const v = clientY === undefined ? 0 : (clientY - box.top) / box.height - 0.5;
    const from = flight ? now : goal;
    const w = within({ ...from, w: from.w / by }).w;
    const h = height / width;
    steer({ w, x: from.x + u * (from.w - w), y: from.y + v * (from.w - w) * h });
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  root.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.0045), event.clientX, event.clientY);
    },
    { passive: false, signal: quit.signal },
  );
  on('dblclick', (event) => zoom(event.shiftKey ? 1 / 2.4 : 2.4, event.clientX, event.clientY));
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  on('pointermove', (event) => {
    const was = touches.get(event.pointerId);
    if (!was) return;
    const next = { x: event.clientX, y: event.clientY };
    const other = [...touches].find(([id]) => id !== event.pointerId)?.[1];
    touches.set(event.pointerId, next);
    if (other) {
      const before = Math.hypot(was.x - other.x, was.y - other.y);
      zoom(Math.hypot(next.x - other.x, next.y - other.y) / before, (next.x + other.x) / 2, (next.y + other.y) / 2);
    } else if (root.hasAttribute('data-near') && Math.hypot(next.x - was.x, next.y - was.y) > 0) {
      const unit = now.w / root.clientWidth;
      steer({ x: goal.x - (next.x - was.x) * unit, y: goal.y - (next.y - was.y) * unit });
    }
  });
  for (const type of ['pointerup', 'pointercancel'] as const) on(type, (event) => touches.delete(event.pointerId));
  on('keydown', (event) => {
    const step = goal.w * 0.2;
    const keys: Record<string, () => void> = {
      '+': () => zoom(1.6),
      '=': () => zoom(1.6),
      '-': () => zoom(1 / 1.6),
      Escape: () => fly(null),
      ArrowLeft: () => steer({ x: goal.x - step }),
      ArrowRight: () => steer({ x: goal.x + step }),
      ArrowUp: () => steer({ y: goal.y - step }),
      ArrowDown: () => steer({ y: goal.y + step }),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]!();
    if (event.key === 'Escape') freed();
  });
  show();

  return {
    fly,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.zoom {
  display: grid;
  gap: 16px;
  justify-items: center;
  width: 100%;
  margin: 0;
}
.zoom-view {
  width: 100%;
  overflow: hidden;
  border-radius: 16px;
  touch-action: pan-y;
}
.zoom-view[data-near] {
  cursor: grab;
  touch-action: none;
}
.zoom-view[data-near]:active {
  cursor: grabbing;
}
.zoom-view:focus-visible,
.zoom-spots button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.zoom-view svg {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: var(--shape);
}
.zoom-spots {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}
.zoom-spots button {
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 16px;
  cursor: pointer;
}
.zoom-spots button[aria-pressed='true'] {
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
}
.zoom-spots button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .zoom-spots button:not([aria-pressed='true']):hover {
    background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 12%);
  }
}
.zoom-spots button:active {
  scale: 0.93;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .zoom-spots button {
    transition: none;
  }
}
`;
