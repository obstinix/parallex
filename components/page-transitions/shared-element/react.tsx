'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function SharedElement({
  label,
  items,
  stiffness = 340,
  damping = 33,
  slide = 26,
}: SharedElementProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, slide });
  const carrier = useRef<ReturnType<typeof createCarrier>>(null);
  const [open, setOpen] = useState(-1);
  const [shown, setShown] = useState(-1);
  const item = items[shown];

  useEffect(() => {
    live.current = { stiffness, damping, slide };
  });

  useEffect(() => {
    const made = createCarrier(root.current!, () => live.current, () => setShown(-1));
    carrier.current = made;
    return () => made.stop();
  }, []);

  const go = (index: number) => {
    if (index >= 0) setShown(index);
    setOpen(index);
  };

  useLayoutEffect(() => {
    if (shown >= 0) carrier.current?.carry(shown, open >= 0);
  }, [shown, open]);

  return (
    <div
      ref={root}
      className="shared"
      role="region"
      aria-label={label}
      data-open={open >= 0 || undefined}
      onKeyDown={(event) => event.key === 'Escape' && open >= 0 && go(-1)}
    >
      <style href="shared-element" precedence="component">{css}</style>
      <ul className="shared-list" inert={open >= 0}>
        {items.map((each, index) => (
          <li key={each.name}>
            <button type="button" onClick={() => go(index)}>
              <span className="shared-picture">{each.picture}</span>
              <span className="shared-name">{each.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {item ? (
        <article className="shared-page" inert={open < 0} aria-label={item.name}>
          <span className="shared-picture">{item.picture}</span>
          <div className="shared-text">
            <h2 tabIndex={-1}>{item.name}</h2>
            {item.page}
            <button type="button" className="shared-back" onClick={() => go(-1)}>Back to all</button>
          </div>
        </article>
      ) : null}
      <div className="shared-carrier" aria-hidden="true">{item?.picture}</div>
    </div>
  );
}

export type SharedElementProps = {
  label: string;
  items: { name: string; picture: ReactNode; page: ReactNode }[];
  stiffness?: number;
  damping?: number;
  slide?: number;
};

type Settings = { stiffness: number; damping: number; slide: number };

function createCarrier(root: HTMLElement, read: () => Settings, closed: () => void) {
  const carrier = root.querySelector<HTMLElement>('.shared-carrier')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let index = -1;
  let opening = false;
  let share = 0;
  let speed = 0;
  let frame = 0;
  let last = 0;

  const list = root.querySelector<HTMLElement>('.shared-list')!;
  const inList = () => list.querySelectorAll<HTMLElement>('.shared-picture')[index]!;
  const inPage = () => root.querySelector<HTMLElement>('.shared-page .shared-picture');

  function placeOf(element: HTMLElement) {
    const box = element.getBoundingClientRect();
    const frameBox = root.getBoundingClientRect();
    return {
      x: box.left - frameBox.left,
      y: box.top - frameBox.top,
      width: box.width,
      height: box.height,
      radius: Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0,
    };
  }

  function show() {
    const target = inPage();
    if (!target) return;
    const from = placeOf(inList());
    const to = placeOf(target);
    const mix = (a: number, b: number) => a + (b - a) * share;
    Object.assign(carrier.style, {
      width: `${mix(from.width, to.width)}px`,
      height: `${mix(from.height, to.height)}px`,
      borderRadius: `${Math.max(0, mix(from.radius, to.radius))}px`,
      transform: `translate(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px)`,
    });
    const part = Math.min(1, Math.max(0, share));
    root.style.setProperty('--share', part.toFixed(4));
    root.style.setProperty('--slide', `${read().slide}px`);
  }

  function rest() {
    const resting = opening ? inPage() : inList();
    carrier.toggleAttribute('data-flying', false);
    inList().style.visibility = '';
    if (inPage()) inPage()!.style.visibility = '';
    if (opening) root.querySelector<HTMLElement>('.shared-page h2')?.focus({ preventScroll: true });
    else {
      resting!.closest('button')?.focus({ preventScroll: true });
      index = -1;
      closed();
    }
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const goal = opening ? 1 : 0;
    speed += ((goal - share) * stiffness - speed * damping) * seconds;
    share += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - share) < 0.0008 && Math.abs(speed) < 0.01);
    if (resting) {
      share = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
    if (resting) rest();
  }

  const resized = new ResizeObserver(() => index >= 0 && show());
  resized.observe(root);

  return {
    carry(next: number, open: boolean) {
      if (index >= 0 && index !== next) inList().style.visibility = '';
      index = next;
      opening = open;
      carrier.toggleAttribute('data-flying', true);
      inList().style.visibility = 'hidden';
      inPage()!.style.visibility = 'hidden';
      show();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.shared {
  --share: 0;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
}
.shared-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 1fr;
  gap: 16px;
  box-sizing: border-box;
  height: 100%;
  margin: 0;
  padding: 16px;
  list-style: none;
  opacity: calc(1 - var(--share) * 1.6);
}
.shared-list li {
  min-height: 0;
}
.shared-list button {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.shared button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.shared-picture,
.shared-carrier {
  display: block;
  overflow: hidden;
  border-radius: 12px;
  background: var(--card, #eef0f2);
}
.shared-picture > *,
.shared-carrier > * {
  display: block;
  width: 100%;
  height: 100%;
}
.shared-carrier {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
}
.shared-carrier[data-flying] {
  visibility: visible;
}
.shared-page {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 11fr) minmax(0, 9fr);
}
.shared-page[hidden] {
  display: none;
}
.shared-page .shared-picture {
  border-radius: 0;
}
.shared-text {
  padding: 20px 24px;
  opacity: calc(var(--share) * 2.4 - 1.4);
  transform: translateY(calc((1 - var(--share)) * var(--slide, 26px)));
}
.shared-text h2 {
  margin: 0;
  outline: none;
}
.shared-back {
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--background, #eef0f2);
  font: inherit;
  cursor: pointer;
}
.shared-list .shared-picture {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .shared-list button:hover .shared-picture {
    scale: 1.025;
  }
}
.shared-list button:active .shared-picture {
  scale: 0.96;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .shared-list .shared-picture {
    transition: none;
  }
}
`;
