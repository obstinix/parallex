'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function Ring({
  label,
  pictures,
  push = 760,
  friction = 0.34,
  blend = 7,
  tilt = 13,
}: RingProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ push, friction, blend, tilt });
  const drum = useRef<ReturnType<typeof createDrum>>(null);
  const [alive, setAlive] = useState(false);

  useEffect(() => {
    live.current = { push, friction, blend, tilt };
    drum.current?.wake();
  }, [push, friction, blend, tilt]);

  useEffect(() => {
    const made = createDrum(root.current!, () => live.current, setAlive);
    drum.current = made;
    return () => made.stop();
  }, []);

  return (
    <div className="drum" style={{ '--count': pictures.length } as CSSProperties}>
      <style href="ring" precedence="component">{css}</style>
      <div ref={root} className="drum-view" role="img" aria-label={label}>
        <div className="drum-ring">
          {pictures.map((picture, index) => (
            <div key={index} className="drum-picture" style={{ '--at': index } as CSSProperties}>{picture}</div>
          ))}
        </div>
        <div className="drum-wall">
          {pictures.map((_, index) => (
            <i key={index} style={{ '--at': index } as CSSProperties} />
          ))}
        </div>
      </div>
      <button type="button" onClick={() => drum.current?.spin()}>{alive ? 'Keep it going' : 'Spin it'}</button>
    </div>
  );
}

export type RingProps = {
  label: string;
  pictures: ReactNode[];
  push?: number;
  friction?: number;
  blend?: number;
  tilt?: number;
};

type Settings = { push: number; friction: number; blend: number; tilt: number };

function createDrum(root: HTMLElement, read: () => Settings, told: (alive: boolean) => void) {
  const ring = root.querySelector<HTMLElement>('.drum-ring')!;
  const wall = root.querySelector<HTMLElement>('.drum-wall')!;
  const count = ring.children.length;
  const step = 360 / count;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let angle = 0;
  let speed = 0;
  let owed = 0;
  let alive = false;
  let held: { pointer: number; x: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const { blend, tilt } = read();
    const pace = Math.abs(speed) / step;
    const still = Math.min(1, Math.max(0, (pace - blend * 0.6) / (blend * 0.4)));
    const snapped = Math.round(angle / step) * step;
    const seen = angle + (snapped - angle) * still;
    root.style.setProperty('--tilt', `${-tilt}deg`);
    ring.style.transform = `rotateY(${seen.toFixed(2)}deg)`;
    wall.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
    wall.style.setProperty('--thin', `${Math.round(still * 55)}%`);
    if (still > 0.9 !== alive) told((alive = still > 0.9));
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    if (!held) {
      speed += owed;
      owed = 0;
      speed *= Math.exp(-read().friction * seconds);
      speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - 22 * seconds);
      angle += speed * seconds;
    }
    show();
    frame = speed || held ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX, at: event.timeStamp };
    speed = 0;
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const turn = ((event.clientX - held.x) / root.clientWidth) * -150;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    angle -= turn;
    speed += (-turn / seconds - speed) * 0.35;
    Object.assign(held, { x: event.clientX, at: event.timeStamp });
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    if (event.timeStamp - held.at > 70 || calm.matches) speed = 0;
    speed = Math.max(-1600, Math.min(1600, speed * 1.6));
    held = null;
    wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);
  show();

  return {
    wake,
    spin() {
      if (calm.matches) {
        angle += step;
        return show();
      }
      owed = Math.min(1600, Math.abs(speed) + read().push) - Math.abs(speed);
      if (speed < 0) owed *= -1;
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
.drum {
  --width: min(640px, 92vw);
  --round: calc(var(--width) * 0.4);
  --panel: calc(var(--round) * 2 * tan(180deg / var(--count)) + 1px);
  display: grid;
  justify-items: center;
  width: var(--width);
}
.drum-view {
  display: grid;
  place-items: center;
  width: 100%;
  height: calc(var(--width) * 0.62);
  perspective: calc(var(--width) * 1.7);
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.drum-view:active {
  cursor: grabbing;
}
.drum-ring,
.drum-wall {
  grid-area: 1 / 1;
  width: 0;
  height: 0;
  translate: 0 calc(var(--width) * -0.1);
  rotate: x var(--tilt);
  transform-style: preserve-3d;
}
.drum-picture,
.drum-wall i {
  position: absolute;
  width: var(--panel);
  height: var(--high);
  margin: calc(var(--high) / -2) 0 0 calc(var(--panel) / -2);
  backface-visibility: hidden;
}
.drum-picture {
  --high: calc(var(--panel) * 1.16);
  background: var(--card, #eef0f2);
  transform: rotateY(calc(var(--at) * 360deg / var(--count))) translateZ(calc(var(--round) * -1));
}
.drum-picture > * {
  display: block;
  width: 100%;
  height: 100%;
}
.drum-wall i {
  --high: calc(var(--panel) * 0.5);
  --paint: color-mix(in srgb, transparent var(--thin, 0%), var(--foreground, #14171c));
  background: linear-gradient(90deg, var(--paint) 45%, transparent 0 55%, var(--paint) 0) 0 0 / 100% 45% no-repeat, linear-gradient(var(--paint), var(--paint)) 0 100% / 100% 55% no-repeat;
  transform: translateY(calc(var(--panel) * 0.42)) rotateY(calc(var(--at) * 360deg / var(--count) + 180deg)) translateZ(calc(var(--round) * 1.02));
}
.drum button {
  min-height: 46px;
  margin-top: 10px;
  padding: 0 24px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.drum button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.drum-ring {
  transition: scale 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.drum-view:active .drum-ring {
  scale: 0.97;
  transition-duration: 0s;
}
.drum button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.drum button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .drum button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .drum-ring,
  .drum button {
    transition: none;
  }
}
`;
