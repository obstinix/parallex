'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function PeekingCarousel({
  label,
  slides,
  start = 1,
  wide = 0.66,
  apart = 18,
  curious = 0.13,
  stiffness = 150,
  damping = 21,
}: PeekingCarouselProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ wide, apart, curious, stiffness, damping });
  const row = useRef<ReturnType<typeof createRow>>(null);
  const [at, setAt] = useState(start);

  useEffect(() => {
    live.current = { wide, apart, curious, stiffness, damping };
    row.current?.wake();
  }, [wide, apart, curious, stiffness, damping]);

  useEffect(() => {
    const made = createRow(root.current!, () => live.current, start, setAt);
    row.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div ref={root} className="peek" role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0} style={{ '--wide': wide } as CSSProperties}>
      <style href="peeking-carousel" precedence="component">{css}</style>
      {slides.map((slide, index) => (
        <div key={slide.name} className="peek-slide" role="group" aria-roledescription="slide" aria-label={`${slide.name}, ${index + 1} of ${slides.length}`} aria-hidden={index !== at}>{slide.picture}</div>
      ))}
    </div>
  );
}

export type PeekingCarouselProps = {
  label: string;
  slides: { name: string; picture: ReactNode }[];
  start?: number;
  wide?: number;
  apart?: number;
  curious?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { wide: number; apart: number; curious: number; stiffness: number; damping: number };

function createRow(root: HTMLElement, read: () => Settings, start: number, told: (at: number) => void) {
  const slides = [...root.querySelectorAll<HTMLElement>('.peek-slide')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const last = slides.length - 1;
  const lean = { to: 0, at: 0, speed: 0 };
  let place = start;
  let speed = 0;
  let goal = start;
  let held: { pointer: number; x: number; from: number; at: number; lastX: number; moved: boolean } | null = null;
  let frame = 0;
  let before = 0;

  const stride = () => root.clientWidth * read().wide + read().apart;

  function show() {
    const { curious } = read();
    const width = root.clientWidth;
    slides.forEach((slide, index) => {
      const off = index - place;
      const near = Math.max(0, 1 - Math.abs(Math.abs(off) - 1));
      const pull = Math.sign(off) === Math.sign(lean.at) ? Math.abs(lean.at) * near : 0;
      const shove = Math.abs(off) < 1 ? -lean.at * curious * 0.34 * (1 - Math.abs(off)) : 0;
      const x = off * stride() - Math.sign(off) * pull * curious * width + shove * width;
      const small = 1 - Math.min(1, Math.abs(off)) * 0.08 + pull * 0.05;
      slide.style.transform = `translateX(${x.toFixed(1)}px) rotate(${(Math.sign(off) * -pull * 2.4).toFixed(2)}deg) scale(${small.toFixed(4)})`;
      slide.style.zIndex = pull > 0.05 ? '2' : '1';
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
    lean.speed += ((lean.to - lean.at) * 130 - lean.speed * 15) * seconds;
    lean.at += lean.speed * seconds;
    const rest = Math.abs(goal - place) < 0.0005 && Math.abs(speed) < 0.004 && Math.abs(lean.to - lean.at) < 0.002 && Math.abs(lean.speed) < 0.01;
    if (calm.matches && !held?.moved) Object.assign(lean, { at: 0, speed: 0 });
    if ((rest || calm.matches) && !held?.moved) {
      place = goal;
      speed = 0;
    }
    show();
    frame = rest || calm.matches ? 0 : requestAnimationFrame(tick);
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
    held = { pointer: event.pointerId, x: event.clientX, from: place, at: event.timeStamp, lastX: event.clientX, moved: false };
  }

  function move(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    const share = ((event.clientX - box.left) / box.width - 0.5) * 2;
    const edge = 1 - (1 - read().wide) * 1.5;
    const side = Math.sign(share);
    if (event.pointerType === 'mouse' && !held) {
      const there = goal + side >= 0 && goal + side <= last;
      lean.to = there ? side * Math.max(0, Math.min(1, (Math.abs(share) - edge) / (1 - edge))) : 0;
      wake();
    }
    if (held?.pointer !== event.pointerId) return;
    if (!held.moved) {
      if (Math.abs(event.clientX - held.x) < 6) return;
      Object.assign(held, { moved: true, x: event.clientX, lastX: event.clientX });
      root.setPointerCapture(event.pointerId);
      lean.to = 0;
      return;
    }
    const wanted = held.from - (event.clientX - held.x) / stride();
    const inside = Math.max(0, Math.min(last, wanted));
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    speed += ((held.lastX - event.clientX) / stride() / seconds - speed) * 0.4;
    place = inside + (wanted - inside) * 0.22;
    Object.assign(held, { at: event.timeStamp, lastX: event.clientX });
    if (calm.matches) show();
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { moved, at } = held;
    held = null;
    if (!moved) {
      const index = slides.findIndex((slide) => slide.contains(event.target as Node));
      if (event.type === 'pointerup' && index >= 0 && index !== goal) {
        lean.to = 0;
        go(index);
      }
      return;
    }
    if (event.timeStamp - at > 70) speed = 0;
    speed = Math.max(-9, Math.min(9, speed));
    const next = Math.round(place + speed * 0.2);
    go(Math.max(goal - 1, Math.min(goal + 1, next)));
  }

  function press(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: goal - 1, ArrowRight: goal + 1, Home: 0, End: last };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', move, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener(
    'pointerleave',
    () => {
      lean.to = 0;
      wake();
    },
    { signal: quit.signal },
  );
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
.peek {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.peek:active {
  cursor: grabbing;
}
.peek:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.peek-slide {
  grid-area: 1 / 1;
  width: calc(var(--wide) * 100%);
  height: 86%;
  overflow: hidden;
  border-radius: 20px;
}
.peek-slide > * {
  display: block;
  width: 100%;
  height: 100%;
}
`;
