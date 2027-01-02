'use client';

import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function ExpandingCard({
  label,
  children,
  more,
  width = 264,
  height = 176,
  radius = 24,
  margin = 20,
  stiffness = 300,
  damping = 31,
}: ExpandingCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ width, height, radius, margin, stiffness, damping });
  const expander = useRef<ReturnType<typeof createExpander>>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    live.current = { width, height, radius, margin, stiffness, damping };
    expander.current?.show();
  }, [width, height, radius, margin, stiffness, damping]);

  useEffect(() => {
    const made = createExpander(root.current!, () => live.current, setOpen);
    expander.current = made;
    return () => made.stop();
  }, []);

  return (
    <div
      ref={root}
      className="expanding"
      data-open={open || undefined}
      style={{ '--width': `${width}px`, '--height': `${height}px`, '--radius': `${radius}px` } as CSSProperties}
    >
      <style href="expanding-card" precedence="component">{css}</style>
      <section className="expanding-card" aria-label={label}>
        <button type="button" className="expanding-toggle" aria-expanded={open} aria-label={open ? `Close ${label}` : `Open ${label}`} />
        <div className="expanding-stays">{children}</div>
        <div className="expanding-more" inert={!open}>{more}</div>
        <span className="expanding-cross" aria-hidden="true" />
      </section>
    </div>
  );
}

export type ExpandingCardProps = {
  label: string;
  children: ReactNode;
  more: ReactNode;
  width?: number;
  height?: number;
  radius?: number;
  margin?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { width: number; height: number; radius: number; margin: number; stiffness: number; damping: number };

function createExpander(root: HTMLElement, read: () => Settings, told: (open: boolean) => void) {
  const card = root.querySelector<HTMLElement>('.expanding-card')!;
  const toggle = root.querySelector<HTMLElement>('.expanding-toggle')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let open = false;
  let share = 0;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let pulled: { pointer: number; y: number; from: number; at: number; lastY: number; moved: boolean } | null = null;
  let skip = false;

  function show() {
    const { width, height, radius, margin } = read();
    const mix = (a: number, b: number) => a + (b - a) * share;
    const wide = Math.max(0, root.clientWidth - margin * 2);
    const high = Math.max(0, root.clientHeight - margin * 2);
    card.style.width = `${mix(Math.min(width, wide), wide).toFixed(2)}px`;
    card.style.height = `${mix(Math.min(height, high), high).toFixed(2)}px`;
    card.style.borderRadius = `${Math.max(0, radius)}px`;
    card.style.setProperty('--share', Math.min(1, Math.max(0, share)).toFixed(4));
    card.style.setProperty('--wide', `${wide}px`);
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const goal = open ? 1 : 0;
    speed += ((goal - share) * stiffness - speed * damping) * seconds;
    share += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - share) < 0.0006 && Math.abs(speed) < 0.008);
    if (resting) {
      share = goal;
      speed = 0;
    }
    show();
    frame = resting || pulled?.moved ? 0 : requestAnimationFrame(tick);
  }

  function go(next: boolean) {
    if (open !== next) told(next);
    open = next;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (!open || event.button !== 0 || (event.target as HTMLElement).closest('a, input, select, button:not(.expanding-toggle)')) return;
    pulled = { pointer: event.pointerId, y: event.clientY, from: share, at: event.timeStamp, lastY: event.clientY, moved: false };
  }

  function pull(event: PointerEvent) {
    if (pulled?.pointer !== event.pointerId) return;
    const far = event.clientY - pulled.y;
    if (!pulled.moved && Math.abs(far) < 6) return;
    if (!pulled.moved) card.setPointerCapture(event.pointerId);
    pulled.moved = true;
    const room = Math.max(120, root.clientHeight * 0.7);
    const next = pulled.from - far / room;
    const was = share;
    share = next > 1 ? 1 + (next - 1) * 0.12 : Math.max(0, next);
    const seconds = Math.max(0.001, (event.timeStamp - pulled.at) / 1000);
    speed += ((share - was) / seconds - speed) * 0.4;
    pulled.at = event.timeStamp;
    show();
  }

  function letGo(event: PointerEvent) {
    if (pulled?.pointer !== event.pointerId) return;
    const { moved, at } = pulled;
    pulled = null;
    if (!moved) return;
    skip = true;
    setTimeout(() => (skip = false));
    if (event.timeStamp - at > 60) speed = 0;
    speed = Math.min(6, Math.max(-6, speed));
    go(share + speed * 0.16 > 0.72);
  }

  toggle.addEventListener('click', () => !skip && go(!open), { signal: quit.signal });
  card.addEventListener('pointerdown', grab, { signal: quit.signal });
  card.addEventListener('pointermove', pull, { signal: quit.signal });
  card.addEventListener('pointerup', letGo, { signal: quit.signal });
  card.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || !open) return;
      toggle.focus();
      go(false);
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(show);
  resized.observe(root);

  return {
    show,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.expanding {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
}
.expanding-card {
  --share: 0;
  position: relative;
  width: var(--width);
  height: var(--height);
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
}
.expanding[data-open] .expanding-card {
  touch-action: none;
}
.expanding-toggle {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  border: 0;
  border-radius: inherit;
  background: none;
  cursor: pointer;
}
.expanding-toggle:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -5px;
}
.expanding-more {
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--wide, 100%);
  opacity: calc(var(--share) * 2.6 - 1.6);
}
.expanding-more a,
.expanding-more button {
  position: relative;
  z-index: 2;
}
.expanding-cross {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 20px;
  height: 20px;
  background: linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat, linear-gradient(currentColor, currentColor) center / 2px 100% no-repeat;
  rotate: calc(var(--share) * 135deg);
}
.expanding-toggle {
  transition: background-color 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .expanding-toggle:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c) 5%, transparent);
  }
}
.expanding-toggle:active {
  background-color: color-mix(in srgb, var(--foreground, #14171c) 12%, transparent);
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .expanding-toggle {
    transition: none;
  }
}
`;
