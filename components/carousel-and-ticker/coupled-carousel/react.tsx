'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function CoupledCarousel({
  label,
  pairs,
  height = 420,
  rubber = 0.32,
  throwing = 0.2,
  stiffness = 150,
  damping = 21,
}: CoupledCarouselProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ rubber, throwing, stiffness, damping });
  const reels = useRef<ReturnType<typeof createReels>>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    live.current = { rubber, throwing, stiffness, damping };
  });

  useEffect(() => {
    const made = createReels(root.current!, () => live.current, setAt);
    reels.current = made;
    return () => made.stop();
  }, [pairs.length]);

  return (
    <div
      ref={root}
      className="coupled"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      style={{ '--height': typeof height === 'number' ? `${height}px` : height, '--count': pairs.length } as CSSProperties}
    >
      <style href="coupled-carousel" precedence="component">{css}</style>
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className="coupled-window" data-side={side}>
          <div className="coupled-reel" data-side={side}>
            {pairs.map((pair, index) => (
              <div key={index} className="coupled-cell" style={{ '--at': index } as CSSProperties} aria-hidden={index !== at}>
                {pair[side]}
              </div>
            ))}
          </div>
        </div>
      ))}
      <span className="coupled-said" role="status">{`${pairs[at]!.name}, ${at + 1} of ${pairs.length}`}</span>
    </div>
  );
}

export type CoupledCarouselProps = {
  label: string;
  pairs: { name: string; left: ReactNode; right: ReactNode }[];
  height?: number | string;
  rubber?: number;
  throwing?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { rubber: number; throwing: number; stiffness: number; damping: number };

function createReels(root: HTMLElement, read: () => Settings, arrived: (index: number) => void) {
  const [left, right] = root.querySelectorAll<HTMLElement>('.coupled-reel') as unknown as [HTMLElement, HTMLElement];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const final = left.children.length - 1;
  let place = 0;
  let speed = 0;
  let goal = 0;
  let grip: { from: number; start: number; way: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    left.style.transform = `translateY(${-place * 100}%)`;
    right.style.transform = `translateY(${place * 100}%)`;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    speed += ((goal - place) * stiffness - speed * damping) * seconds;
    place += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - place) < 0.0005 && Math.abs(speed) < 0.005);
    if (resting) {
      place = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function goTo(next: number) {
    goal = Math.min(final, Math.max(0, next));
    arrived(goal);
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
    const side = (event.target as Element).closest<HTMLElement>('.coupled-window')?.dataset.side;
    grip = { from: event.clientY, start: place, way: side === 'right' ? 1 : -1, at: performance.now() };
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const { rubber } = read();
    const raw = grip.start + (grip.way * (event.clientY - grip.from)) / root.clientHeight;
    const next = raw < 0 ? raw * rubber : raw > final ? final + (raw - final) * rubber : raw;
    const now = performance.now();
    speed += ((next - place) / (Math.max(now - grip.at, 8) / 1000) - speed) * 0.4;
    place = next;
    grip.at = now;
    show();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      if (!grip) return;
      if (performance.now() - grip.at > 90) speed = 0;
      const from = Math.round(grip.start);
      grip = null;
      const landed = Math.round(place + speed * read().throwing);
      goTo(Math.min(from + 2, Math.max(from - 2, landed)));
    });
  }
  on('keydown', (event) => {
    const keys: Record<string, number> = { ArrowDown: goal + 1, ArrowRight: goal + 1, ArrowUp: goal - 1, ArrowLeft: goal - 1, Home: 0, End: final };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  });
  show();

  return {
    goTo,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.coupled {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  height: var(--height);
  cursor: ns-resize;
  touch-action: pan-x;
  user-select: none;
}
.coupled:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.coupled-window {
  position: relative;
  overflow: hidden;
}
.coupled-reel {
  position: absolute;
  inset: 0;
  will-change: transform;
}
.coupled-cell {
  position: absolute;
  inset: 0;
  transform: translateY(calc(var(--at) * 100%));
}
.coupled-reel[data-side='right'] .coupled-cell {
  transform: translateY(calc(var(--at) * -100%));
}
.coupled-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.coupled-window {
  transition: translate 420ms cubic-bezier(0.2, 0.8, 0.2, 1), scale 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .coupled:hover .coupled-window[data-side='left'] {
    translate: 0 -7px;
  }
}
@media (hover: hover) {
  .coupled:hover .coupled-window[data-side='right'] {
    translate: 0 7px;
  }
}
.coupled:active .coupled-window {
  scale: 0.985;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .coupled-window {
    transition: none;
  }
}
`;
