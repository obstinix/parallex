'use client';

import { Children, type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function SnapCarousel({
  label,
  children,
  defaultIndex = 0,
  onIndexChange,
  width = 560,
  height = 320,
  item = 250,
  gap = 12,
  stiffness = 210,
  damping = 26,
  throwing = 0.18,
}: SnapCarouselProps) {
  const items = Children.toArray(children);
  const [index, setIndex] = useState(defaultIndex);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, throwing });
  const row = useRef<ReturnType<typeof createRow>>(null);
  const change = useRef(onIndexChange);

  useEffect(() => {
    live.current = { stiffness, damping, throwing };
    change.current = onIndexChange;
  });

  useEffect(() => {
    const made = createRow(root.current!, defaultIndex, () => live.current, (next) => {
      setIndex(next);
      change.current?.(next);
    });
    row.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => row.current?.settle(), [gap, item]);

  const length = (given: number | string) => (typeof given === 'number' ? `${given}px` : given);

  return (
    <div
      ref={root}
      className="snap"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      style={
        {
          '--width': length(width),
          '--height': length(height),
          '--item': length(item),
          '--gap': `${gap}px`,
        } as CSSProperties
      }
    >
      <style href="snap-carousel" precedence="component">{css}</style>
      <div className="snap-row">
        {items.map((child, at) => (
          <div
            key={at}
            className="snap-item"
            role="group"
            aria-roledescription="slide"
            aria-label={`${at + 1} of ${items.length}`}
            aria-hidden={at !== index}
            data-current={at === index || undefined}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}

export type SnapCarouselProps = {
  label: string;
  children: ReactNode;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  width?: number | string;
  height?: number | string;
  item?: number | string;
  gap?: number;
  stiffness?: number;
  damping?: number;
  throwing?: number;
};

type Settings = { stiffness: number; damping: number; throwing: number };

function createRow(root: HTMLElement, start: number, read: () => Settings, arrived: (index: number) => void) {
  const row = root.querySelector<HTMLElement>('.snap-row')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let index = start;
  let x = 0;
  let speed = 0;
  let grip: { from: number; start: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  const final = () => row.children.length - 1;
  const stride = () => {
    const [first, second] = row.children as unknown as HTMLElement[];
    return second ? second.offsetLeft - first!.offsetLeft : first!.offsetWidth;
  };
  const show = () => {
    row.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  };

  function settle() {
    if (grip) return;
    x = -index * stride();
    show();
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const goal = -index * stride();
    speed += ((goal - x) * stiffness - speed * damping) * seconds;
    x += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - x) < 0.1 && Math.abs(speed) < 2);
    if (resting) {
      x = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function goTo(next: number) {
    const landed = Math.min(final(), Math.max(0, next));
    if (landed !== index) {
      index = landed;
      arrived(index);
    }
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
    grip = { from: event.clientX, start: x, at: performance.now() };
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const far = -final() * stride();
    const raw = grip.start + event.clientX - grip.from;
    const next = raw > 0 ? raw * 0.35 : raw < far ? far + (raw - far) * 0.35 : raw;
    const now = performance.now();
    speed += ((next - x) / (Math.max(now - grip.at, 8) / 1000) - speed) * 0.4;
    x = next;
    grip.at = now;
    show();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      if (!grip) return;
      if (performance.now() - grip.at > 90) speed = 0;
      grip = null;
      goTo(Math.round(-(x + speed * read().throwing) / stride()));
    });
  }
  on('keydown', (event) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: final() };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  });
  const resized = new ResizeObserver(settle);
  resized.observe(row);

  return {
    settle,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.snap {
  position: relative;
  width: var(--width);
  height: var(--height);
  overflow: hidden;
  border-radius: 20px;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.snap:active {
  cursor: grabbing;
}
.snap:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.snap-row {
  position: absolute;
  inset: 0;
  left: calc(50% - var(--item) / 2);
  display: flex;
  gap: var(--gap);
  will-change: transform;
}
.snap-item {
  flex: none;
  width: var(--item);
  height: 100%;
}
.snap-item > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.snap:active .snap-item > * {
  scale: 0.975;
  transition-duration: 0s;
}
@media (hover: hover) {
  .snap-item:not([data-current]):hover > * {
    scale: 1.03;
  }
}
@media (prefers-reduced-motion: reduce) {
  .snap-item > * {
    transition: none;
  }
}
`;
