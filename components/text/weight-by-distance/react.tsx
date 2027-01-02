'use client';

import { useEffect, useRef } from 'react';

export function WeightByDistance({
  text,
  lightest = 220,
  heaviest = 900,
  reach = 300,
  stiffness = 190,
  damping = 20,
}: WeightByDistanceProps) {
  const root = useRef<HTMLSpanElement>(null);
  const live = useRef({ lightest, heaviest, reach, stiffness, damping });
  const scale = useRef<ReturnType<typeof createScale>>(null);

  useEffect(() => {
    live.current = { lightest, heaviest, reach, stiffness, damping };
    scale.current?.wake();
  }, [lightest, heaviest, reach, stiffness, damping]);

  useEffect(() => {
    const made = createScale(root.current!, () => live.current);
    scale.current = made;
    return () => made.stop();
  }, [text]);

  return (
    <span ref={root} className="weight">
      <style href="weight-by-distance" precedence="component">{css}</style>
      <span className="weight-said">{text.replaceAll('\n', ' ')}</span>
      {text.split('\n').map((line, index) => (
        <span key={index} className="weight-line" aria-hidden="true">
          {[...line].map((letter, place) => (
            <span key={place} className="weight-letter">{letter === ' ' ? '\u00a0' : letter}</span>
          ))}
        </span>
      ))}
    </span>
  );
}

export type WeightByDistanceProps = {
  text: string;
  lightest?: number;
  heaviest?: number;
  reach?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { lightest: number; heaviest: number; reach: number; stiffness: number; damping: number };
type Letter = { element: HTMLElement; load: number; speed: number };

function createScale(root: HTMLElement, read: () => Settings) {
  const letters: Letter[] = [...root.querySelectorAll<HTMLElement>('.weight-letter')].map((element) => ({ element, load: 0, speed: 0 }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const pointer = { x: 0, y: 0, over: false };
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { lightest, heaviest, reach, stiffness, damping } = read();
    const centres = letters.map(({ element }) => {
      const box = element.getBoundingClientRect();
      return [box.left + box.width / 2, box.top + box.height / 2] as const;
    });
    let busy = false;
    letters.forEach((letter, index) => {
      const [x, y] = centres[index]!;
      const near = pointer.over ? Math.max(0, 1 - Math.hypot(x - pointer.x, (y - pointer.y) * 1.15) / reach) : 0;
      const goal = near * near * (3 - 2 * near);
      if (calm.matches) {
        letter.load = goal;
        letter.speed = 0;
      } else {
        letter.speed += ((goal - letter.load) * stiffness - letter.speed * damping) * seconds;
        letter.load += letter.speed * seconds;
        busy ||= Math.abs(goal - letter.load) > 0.002 || Math.abs(letter.speed) > 0.01;
      }
      const load = Math.min(1, Math.max(0, letter.load));
      letter.element.style.fontWeight = String(Math.round(lightest + (heaviest - lightest) * load));
      letter.element.style.fontStretch = `${(82 + 30 * load).toFixed(1)}%`;
    });
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const follow = (event: PointerEvent) => {
    const { reach } = read();
    const box = root.getBoundingClientRect();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const was = pointer.over;
    pointer.over =
      event.clientX > box.left - reach &&
      event.clientX < box.right + reach &&
      event.clientY > box.top - reach &&
      event.clientY < box.bottom + reach;
    if (was || pointer.over) wake();
  };
  const leave = () => {
    pointer.over = false;
    wake();
  };
  window.addEventListener('pointermove', follow, { signal: quit.signal });
  document.documentElement.addEventListener('pointerleave', leave, { signal: quit.signal });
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
.weight {
  position: relative;
  display: inline-block;
  letter-spacing: -0.045em;
  line-height: 0.9;
}
.weight-line {
  display: block;
  white-space: nowrap;
}
.weight-letter {
  display: inline-block;
}
.weight-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;
