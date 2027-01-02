'use client';

import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react';

export function Coverflow({
  label,
  covers,
  start = 2,
  angle = 62,
  apart = 0.3,
  beside = 0.72,
  stiffness = 120,
  damping = 19,
}: CoverflowProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ angle, apart, beside, stiffness, damping });
  const rack = useRef<ReturnType<typeof createRack>>(null);
  const name = useId();
  const [at, setAt] = useState(start);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    live.current = { angle, apart, beside, stiffness, damping };
    rack.current?.wake();
  }, [angle, apart, beside, stiffness, damping]);

  useEffect(() => {
    const made = createRack(root.current!, () => live.current, start, (place, back) => {
      setAt(place);
      setTurned(back);
    });
    rack.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div ref={root} className="rack" role="listbox" tabIndex={0} aria-label={label} aria-activedescendant={`${name}-${at}`}>
      <style href="coverflow" precedence="component">{css}</style>
      {covers.map((cover, index) => (
        <div
          key={cover.name}
          id={`${name}-${index}`}
          className="rack-cover"
          role="option"
          aria-selected={index === at}
          style={{ '--from': index - start } as CSSProperties}
        >
          <div className="rack-front" aria-hidden={index === at && turned}>{cover.front}</div>
          <div className="rack-back" aria-hidden={index !== at || !turned}>{cover.back}</div>
        </div>
      ))}
    </div>
  );
}

export type CoverflowProps = {
  label: string;
  covers: { name: string; front: ReactNode; back: ReactNode }[];
  start?: number;
  angle?: number;
  apart?: number;
  beside?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { angle: number; apart: number; beside: number; stiffness: number; damping: number };

function createRack(root: HTMLElement, read: () => Settings, start: number, told: (at: number, turned: boolean) => void) {
  const covers = [...root.querySelectorAll<HTMLElement>('.rack-cover')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const last = covers.length - 1;
  let place = start;
  let speed = 0;
  let goal = start;
  let flip = 0;
  let flipSpeed = 0;
  let turned = false;
  let held: { pointer: number; x: number; from: number; at: number; lastX: number; moved: boolean } | null = null;
  let frame = 0;
  let before = 0;

  const size = () => covers[0]!.offsetWidth;

  function show() {
    const { angle, apart, beside } = read();
    const wide = size();
    covers.forEach((cover, index) => {
      const off = index - place;
      const near = Math.max(-1, Math.min(1, off));
      const ease = Math.sign(near) * Math.sin((Math.abs(near) * Math.PI) / 2);
      const x = (ease * beside + (off - near) * apart) * wide;
      const back = index === goal ? flip : 0;
      const up = Math.sin(back * Math.PI) * 60;
      cover.style.transform = `translateX(${x.toFixed(1)}px) translateZ(${(-Math.abs(ease) * wide * 0.55 + up).toFixed(1)}px) rotateY(${(-ease * angle + back * 180).toFixed(2)}deg)`;
      cover.style.zIndex = String(100 - Math.round(Math.abs(off) * 10));
      cover.style.setProperty('--dim', Math.min(0.5, Math.abs(ease) * 0.28 + Math.max(0, Math.abs(off) - 1) * 0.07).toFixed(3));
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - before) / 1000, 0.032));
    before = now;
    const { stiffness, damping } = read();
    if (!held?.moved) {
      speed += ((goal - place) * stiffness - speed * damping) * seconds;
      place += speed * seconds;
    }
    flipSpeed += (((turned ? 1 : 0) - flip) * 110 - flipSpeed * 16) * seconds;
    flip += flipSpeed * seconds;
    const rest = calm.matches || (Math.abs(goal - place) < 0.0006 && Math.abs(speed) < 0.004 && Math.abs((turned ? 1 : 0) - flip) < 0.0006 && Math.abs(flipSpeed) < 0.004);
    if (rest && !held?.moved) {
      place = goal;
      flip = turned ? 1 : 0;
      speed = flipSpeed = 0;
    }
    show();
    frame = (rest && !held) || calm.matches ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(next: number, back = false) {
    goal = Math.max(0, Math.min(last, next));
    turned = back;
    told(goal, turned);
    wake();
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    held = { pointer: event.pointerId, x: event.clientX, from: place, at: event.timeStamp, lastX: event.clientX, moved: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const far = event.clientX - held.x;
    if (!held.moved) {
      if (Math.abs(far) < 6) return;
      held.moved = true;
      held.x = held.lastX = event.clientX;
      root.setPointerCapture(event.pointerId);
      if (turned) go(goal);
      return;
    }
    const step = size() * 0.5;
    const wanted = held.from - (event.clientX - held.x) / step;
    const inside = Math.max(0, Math.min(last, wanted));
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    speed += ((held.lastX - event.clientX) / step / seconds - speed) * 0.4;
    place = inside + (wanted - inside) * 0.25;
    held.at = event.timeStamp;
    held.lastX = event.clientX;
    wake();
    if (calm.matches) show();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moved, at } = held;
    held = null;
    if (moved) {
      if (event.timeStamp - at > 70) speed = 0;
      speed = Math.max(-26, Math.min(26, speed));
      return go(Math.round(place + speed * 0.14));
    }
    if (event.type === 'pointercancel') return;
    const index = covers.findIndex((cover) => cover.contains(event.target as Node));
    if (index >= 0) go(index, index === goal && !turned);
  }

  function press(event: KeyboardEvent) {
    const moves: Record<string, () => void> = {
      ArrowLeft: () => go(goal - 1),
      ArrowRight: () => go(goal + 1),
      Home: () => go(0),
      End: () => go(last),
      Enter: () => go(goal, !turned),
      ' ': () => go(goal, !turned),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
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
.rack {
  --size: min(380px, 56vw, 60vh);
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: calc(var(--size) * 1.5);
  overflow: hidden;
  perspective: 1100px;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.rack:active {
  cursor: grabbing;
}
.rack:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.rack-cover {
  grid-area: 1 / 1;
  position: relative;
  width: var(--size);
  height: var(--size);
  transform: translateX(calc(var(--from) * var(--size) * 0.5));
  transform-style: preserve-3d;
}
.rack-front,
.rack-back {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 3px;
  backface-visibility: hidden;
}
.rack-front::after {
  position: absolute;
  inset: 0;
  background: var(--background, #dde1e5);
  opacity: var(--dim, 0);
  content: '';
}
.rack-back {
  transform: rotateY(180deg);
}
.rack-front > *,
.rack-back > * {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
}
.rack-front, .rack-back {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .rack-cover:hover .rack-front {
    scale: 1.02;
  }
}
.rack:active .rack-front, .rack:active .rack-back {
  scale: 0.975;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .rack-front, .rack-back {
    transition: none;
  }
}
`;
