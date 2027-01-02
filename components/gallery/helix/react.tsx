'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function Helix({
  label,
  items,
  start = 10,
  turn = 38,
  rise = 30,
  grip = 0.011,
  stiffness = 90,
  damping = 17,
}: HelixProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ turn, rise, grip, stiffness, damping });
  const mast = useRef<ReturnType<typeof createMast>>(null);
  const [at, setAt] = useState(start);

  useEffect(() => {
    live.current = { turn, rise, grip, stiffness, damping };
    mast.current?.wake();
  }, [turn, rise, grip, stiffness, damping]);

  useEffect(() => {
    const made = createMast(root.current!, () => live.current, start, setAt);
    mast.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div
      ref={root}
      className="mast"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={items.length}
      aria-valuenow={at + 1}
      aria-valuetext={`${items[at]!.name}. ${items[at]!.text}`}
    >
      <style href="helix" precedence="component">{css}</style>
      <div className="mast-view" aria-hidden="true">
        <i className="mast-pole" />
        {items.map((item) => (
          <div key={item.name} className="mast-item">{item.picture}</div>
        ))}
      </div>
      <p className="mast-text" aria-hidden="true">
        <b>{items[at]!.name}</b>
        {items[at]!.text}
      </p>
    </div>
  );
}

export type HelixProps = {
  label: string;
  items: { name: string; text: string; picture: ReactNode }[];
  start?: number;
  turn?: number;
  rise?: number;
  grip?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { turn: number; rise: number; grip: number; stiffness: number; damping: number };

function createMast(root: HTMLElement, read: () => Settings, start: number, told: (at: number) => void) {
  const items = [...root.querySelectorAll<HTMLElement>('.mast-item')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const last = items.length - 1;
  let place = start;
  let speed = 0;
  let goal = start;
  let flap = 0;
  let held: { pointer: number; x: number; from: number; at: number; lastX: number; far: number } | null = null;
  let frame = 0;
  let before = 0;

  function show() {
    const { turn, rise } = read();
    const wide = items[0]!.offsetWidth;
    const gust = Math.max(-26, Math.min(26, speed * 2.2));
    items.forEach((item, index) => {
      const off = index - place;
      const angle = off * turn;
      const front = Math.cos((angle * Math.PI) / 180);
      const wave = Math.sin(flap + index * 1.3) * Math.min(6, Math.abs(speed) * 0.7);
      item.style.transform = `translateY(${(off * rise).toFixed(1)}px) rotateY(${(angle + gust * 0.4 + wave).toFixed(2)}deg) translateX(${(wide / 2 + 5).toFixed(1)}px) skewY(${(gust * -0.16 + wave * 0.4).toFixed(2)}deg)`;
      item.style.opacity = Math.max(0, Math.min(1, 1.5 - Math.abs(off) * 0.115)).toFixed(3);
      item.style.setProperty('--dim', (Math.abs(off) < 0.5 ? 0 : 0.24 - 0.14 * front).toFixed(3));
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - before) / 1000, 0.032));
    before = now;
    const { stiffness, damping } = read();
    if (!held) {
      speed += ((goal - place) * stiffness - speed * damping) * seconds;
      place += speed * seconds;
    }
    flap += seconds * 13;
    const rest = calm.matches || (!held && Math.abs(goal - place) < 0.001 && Math.abs(speed) < 0.006);
    if (rest && !held) {
      place = goal;
      speed = 0;
    }
    show();
    frame = rest ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(next: number) {
    goal = Math.max(0, Math.min(last, next));
    told(goal);
    wake();
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX, from: place, at: event.timeStamp, lastX: event.clientX, far: 0 };
    speed = 0;
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { grip } = read();
    const wanted = held.from - (event.clientX - held.x) * grip;
    const inside = Math.max(0, Math.min(last, wanted));
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    speed += (((held.lastX - event.clientX) * grip) / seconds - speed) * 0.4;
    place = inside + (wanted - inside) * 0.25;
    held.far += Math.abs(event.clientX - held.lastX);
    held.at = event.timeStamp;
    held.lastX = event.clientX;
    const near = Math.round(inside);
    if (near !== goal) told((goal = near));
    if (calm.matches) show();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { far, at } = held;
    held = null;
    if (event.timeStamp - at > 70) speed = 0;
    speed = Math.max(-22, Math.min(22, speed));
    const box = root.getBoundingClientRect();
    if (far < 5) go(goal + (event.clientX < box.left + box.width / 2 ? -1 : 1));
    else go(Math.round(place + speed * 0.22));
  }

  function press(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: goal - 1, ArrowDown: goal - 1, ArrowRight: goal + 1, ArrowUp: goal + 1, PageUp: goal + 5, PageDown: goal - 5, Home: 0, End: last };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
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
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.mast {
  --flag: min(150px, 36vw);
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.mast:active {
  cursor: grabbing;
}
.mast:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.mast-view {
  position: absolute;
  inset: 0 0 auto;
  display: grid;
  place-items: center;
  height: 100%;
  perspective: 1100px;
}
.mast-pole {
  grid-area: 1 / 1;
  width: 9px;
  height: 130%;
  background: var(--foreground, #14171c);
}
.mast-item {
  grid-area: 1 / 1;
  width: var(--flag);
  height: calc(var(--flag) * 0.8);
}
.mast-item > * {
  display: block;
  width: 100%;
  height: 100%;
  filter: brightness(calc(1 - var(--dim, 0)));
}
.mast-text {
  position: absolute;
  bottom: 20px;
  left: 50%;
  width: min(330px, 84%);
  margin: 0;
  padding: 10px 16px 12px;
  border-radius: 12px;
  background: var(--card, #eef0f2);
  text-align: center;
  line-height: 1.35;
  translate: -50% 0;
}
.mast-text b {
  display: block;
  font-weight: 650;
}
.mast-item > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .mast-item:hover > * {
    scale: 1.08;
  }
}
.mast:active .mast-item > * {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .mast-item > * {
    transition: none;
  }
}
`;
