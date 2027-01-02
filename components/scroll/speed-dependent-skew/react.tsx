'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function SpeedDependentSkew({
  children,
  wind = 0.018,
  most = 24,
  stiffness = 68,
  damping = 5,
}: SpeedDependentSkewProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ wind, most, stiffness, damping });
  const yard = useRef<ReturnType<typeof createYard>>(null);

  useEffect(() => {
    live.current = { wind, most, stiffness, damping };
    yard.current?.wake();
  }, [wind, most, stiffness, damping]);

  useEffect(() => {
    const made = createYard(root.current!, () => live.current);
    yard.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="windy">
      <style href="speed-dependent-skew" precedence="component">{css}</style>
      {children}
    </div>
  );
}

export type SpeedDependentSkewProps = {
  children: ReactNode;
  wind?: number;
  most?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { wind: number; most: number; stiffness: number; damping: number };

function createYard(root: HTMLElement, read: () => Settings) {
  const things = [...root.querySelectorAll<HTMLElement>('[data-weight]')].map((element) => ({
    element,
    weight: Number(element.dataset.weight) || 1,
    near: false,
    lean: 0,
    speed: 0,
  }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  const offset = () => (scroller instanceof Window ? scroller.scrollY : scroller.scrollTop);
  let place = offset();
  let pace = 0;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { wind, most, stiffness, damping } = read();
    const next = offset();
    pace += ((next - place) / seconds - pace) * (1 - Math.exp(-14 * seconds));
    place = next;
    let busy = Math.abs(pace) > 2;
    for (const thing of things) {
      const push = calm.matches ? 0 : most * Math.tanh((pace * wind) / (most * thing.weight));
      thing.speed += (((push - thing.lean) * stiffness) / thing.weight - thing.speed * damping) * seconds;
      thing.lean += thing.speed * seconds;
      const still = Math.abs(push - thing.lean) < 0.04 && Math.abs(thing.speed) < 0.3;
      if (still || calm.matches) Object.assign(thing, { lean: busy ? thing.lean : 0, speed: 0 });
      else busy = true;
      if (!thing.near) continue;
      const bow = Math.abs(thing.lean) / 90;
      thing.element.style.transform = thing.lean ? `skewX(${(-thing.lean).toFixed(2)}deg) scaleY(${(1 - bow * 0.5).toFixed(4)})` : '';
      thing.element.style.setProperty('--lean', (thing.lean / most).toFixed(3));
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) things.find(({ element }) => element === target)!.near = isIntersecting;
    },
    { root: scroller instanceof Window ? null : scroller, rootMargin: '20%' },
  );
  for (const { element } of things) seen.observe(element);
  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      seen.disconnect();
      quit.abort();
    },
  };
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const css = `
.windy [data-weight] {
  transform-origin: 50% 0;
}
`;
