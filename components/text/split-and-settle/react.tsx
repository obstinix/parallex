'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function SplitAndSettle({
  lines,
  gravity = 5200,
  bounce = 0.36,
  knock = 0.3,
  apart = 0.05,
  drop = 1.6,
}: SplitAndSettleProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ gravity, bounce, knock, apart, drop });
  const stick = useRef<ReturnType<typeof createStick>>(null);
  const [at, setAt] = useState(0);
  const line = lines[at % lines.length]!;

  useEffect(() => {
    live.current = { gravity, bounce, knock, apart, drop };
  });

  useEffect(() => {
    const made = createStick(root.current!, () => live.current);
    stick.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => {
    if (at) stick.current?.set();
  }, [at]);

  return (
    <button ref={root} type="button" className="settle" onClick={() => stick.current?.tip(() => setAt((now) => now + 1))}>
      <style href="split-and-settle" precedence="component">{css}</style>
      <span className="settle-said" aria-live="polite">{line}</span>
      <span className="settle-line" aria-hidden="true">
        {[...line].map((letter, index) => (
          <span key={`${at}-${index}`} className="settle-letter">{letter === ' ' ? '\u00a0' : letter}</span>
        ))}
      </span>
    </button>
  );
}

export type SplitAndSettleProps = {
  lines: string[];
  gravity?: number;
  bounce?: number;
  knock?: number;
  apart?: number;
  drop?: number;
};

type Settings = { gravity: number; bounce: number; knock: number; apart: number; drop: number };
type Sort = { element: HTMLElement; x: number; mass: number; y: number; vy: number; turn: number; vt: number; wait: number; down: boolean };

function createStick(root: HTMLElement, read: () => Settings) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let sorts: Sort[] = [];
  let size = 100;
  let tipping: (() => void) | null = null;
  let frame = 0;
  let last = 0;

  function gather(y: number) {
    size = Number.parseFloat(getComputedStyle(root).fontSize);
    sorts = [...root.querySelectorAll<HTMLElement>('.settle-letter')].map((element, index) => ({
      element,
      x: element.offsetLeft + element.offsetWidth / 2,
      mass: 0.35 + element.offsetWidth / size,
      y: y * size,
      vy: 0,
      turn: 0,
      vt: 0,
      wait: index * read().apart * (0.6 + Math.random() * 0.8),
      down: y === 0,
    }));
  }

  function land(hit: Sort, speed: number) {
    const { knock } = read();
    for (const other of sorts) {
      if (other === hit || !other.down) continue;
      const far = (other.x - hit.x) / size;
      const much = speed * knock * Math.exp(-Math.abs(far) * 1.3) * Math.min(2, hit.mass / other.mass);
      other.vy -= much * 0.62;
      other.vt += Math.sign(far) * much * 0.16;
    }
  }

  function tick(now: number) {
    const whole = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { gravity, bounce } = read();
    const beats = 4;
    for (let beat = 0; beat < beats; beat++) {
      const seconds = whole / beats;
      for (const sort of sorts) {
        if (sort.wait > 0) {
          sort.wait -= seconds;
          continue;
        }
        sort.vy += gravity * seconds;
        sort.y += sort.vy * seconds;
        if (tipping) {
          sort.turn += sort.vt * seconds;
          continue;
        }
        if (sort.y > 0 && sort.vy > 0) {
          const speed = sort.vy;
          sort.y = 0;
          sort.vy = speed > 90 ? -speed * (bounce / sort.mass ** 0.4) : 0;
          if (!sort.down || speed > 500) land(sort, speed);
          sort.down = true;
        }
        sort.vt += (-sort.turn * 620 - sort.vt * 20) * seconds;
        sort.turn += sort.vt * seconds;
      }
    }
    for (const { element, y, turn } of sorts) element.style.transform = `translateY(${y.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`;
    if (tipping && sorts.every((sort) => sort.y > size * 1.5)) {
      const then = tipping;
      tipping = null;
      frame = 0;
      return then();
    }
    const busy = tipping || sorts.some((sort) => sort.wait > 0 || sort.y < -0.3 || Math.abs(sort.vy) > 30 || Math.abs(sort.turn) > 0.05 || Math.abs(sort.vt) > 1);
    if (!busy) for (const { element } of sorts) element.style.transform = '';
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  return {
    tip(then: () => void) {
      if (tipping) return;
      if (calm.matches) return then();
      cancelAnimationFrame(frame);
      frame = 0;
      if (!sorts.length || !sorts[0]!.element.isConnected) gather(0);
      for (const sort of sorts) {
        sort.wait = Math.random() * 0.05;
        sort.vy = -size * (1.5 + Math.random() * 2);
        sort.vt = (Math.random() - 0.5) * 620;
      }
      tipping = then;
      wake();
    },
    set() {
      if (calm.matches) return;
      gather(-read().drop);
      for (const { element, y } of sorts) element.style.transform = `translateY(${y}px)`;
      wake();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

const css = `
.settle {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  overflow: clip;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  cursor: pointer;
}
.settle:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 6px;
}
.settle-line {
  display: block;
  white-space: nowrap;
}
.settle-letter {
  display: inline-block;
  transform-origin: 50% 82%;
}
.settle-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.settle-letter {
  transition: translate 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .settle:hover .settle-letter:nth-child(3n + 1) {
    translate: 0 -5px;
  }
}
@media (hover: hover) {
  .settle:hover .settle-letter:nth-child(3n) {
    translate: 0 4px;
  }
}
.settle:active .settle-line {
  translate: 0 5px;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .settle-letter {
    transition: none;
  }
}
`;
