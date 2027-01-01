'use client';

import {
  Children,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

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
`;

export function SnapCarousel({
  label,
  children,
  defaultIndex = 0,
  onIndexChange,
  width = 560,
  height = 300,
  item = 240,
  gap = 12,
  stiffness = 210,
  damping = 26,
  throwing = 0.18,
}: SnapCarouselProps) {
  const items = Children.toArray(children);
  const [index, setIndex] = useState(defaultIndex);
  const row = useRef<HTMLDivElement>(null);
  const move = useRef({ x: 0, speed: 0, goal: 0, frame: 0, last: 0 });
  const grip = useRef<{ pointer: number; start: number; at: number } | null>(null);

  const stride = () => (row.current!.firstElementChild as HTMLElement).offsetWidth + gap;

  const show = () => {
    row.current!.style.transform = `translate3d(${move.current.x}px, 0, 0)`;
  };

  const spring = (now: number) => {
    const state = move.current;
    const seconds = Math.min((now - state.last) / 1000, 0.032);
    state.last = now;
    state.speed += ((state.goal - state.x) * stiffness - state.speed * damping) * seconds;
    state.x += state.speed * seconds;
    const resting = Math.abs(state.goal - state.x) < 0.1 && Math.abs(state.speed) < 2;
    if (resting) state.x = state.goal;
    show();
    state.frame = resting ? 0 : requestAnimationFrame(spring);
  };

  const goTo = (next: number) => {
    const state = move.current;
    const landed = Math.min(items.length - 1, Math.max(0, next));
    state.goal = -landed * stride();
    if (landed !== index) {
      setIndex(landed);
      onIndexChange?.(landed);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.x = state.goal;
      show();
    } else if (!state.frame) {
      state.last = performance.now();
      state.frame = requestAnimationFrame(spring);
    }
  };

  useEffect(() => {
    const state = move.current;
    const settle = () => {
      state.x = state.goal = -index * stride();
      show();
    };
    const resized = new ResizeObserver(settle);
    resized.observe(row.current!);
    return () => {
      resized.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, [index, gap]);

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(move.current.frame);
    Object.assign(move.current, { frame: 0, speed: 0 });
    grip.current = { pointer: event.clientX, start: move.current.x, at: performance.now() };
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!grip.current) return;
    const state = move.current;
    const far = -(items.length - 1) * stride();
    const raw = grip.current.start + event.clientX - grip.current.pointer;
    const next = raw > 0 ? raw * 0.35 : raw < far ? far + (raw - far) * 0.35 : raw;
    const now = performance.now();
    const passed = Math.max(now - grip.current.at, 8) / 1000;
    state.speed += ((next - state.x) / passed - state.speed) * 0.4;
    state.x = next;
    grip.current.at = now;
    show();
  };

  const letGo = () => {
    if (!grip.current) return;
    grip.current = null;
    const state = move.current;
    goTo(Math.round(-(state.x + state.speed * throwing) / stride()));
  };

  const press = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  };

  const length = (given: number | string) => (typeof given === 'number' ? `${given}px` : given);

  return (
    <div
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
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onKeyDown={press}
    >
      <style href="snap-carousel" precedence="component">{css}</style>
      <div className="snap-row" ref={row}>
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
