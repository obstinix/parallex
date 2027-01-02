'use client';

import { Children, type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function StackingSheets({
  children,
  head = 0.1,
  edge = 26,
  sink = 0.025,
  shade = 0.12,
}: StackingSheetsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ sink, shade });
  const pile = useRef<ReturnType<typeof createPile>>(null);

  useEffect(() => {
    live.current = { sink, shade };
    pile.current?.wake();
  }, [sink, shade, head, edge]);

  useEffect(() => {
    const made = createPile(root.current!, () => live.current);
    pile.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="pile" style={{ '--head': head, '--edge': `${edge}px` } as CSSProperties}>
      <style href="stacking-sheets" precedence="component">{css}</style>
      {Children.map(children, (child, index) => (
        <div className="pile-sheet" style={{ '--at': index } as CSSProperties}>
          <div className="pile-face">{child}</div>
        </div>
      ))}
    </div>
  );
}

export type StackingSheetsProps = {
  children: ReactNode;
  head?: number;
  edge?: number;
  sink?: number;
  shade?: number;
};

type Settings = { sink: number; shade: number };

function createPile(root: HTMLElement, read: () => Settings) {
  const sheets = [...root.querySelectorAll<HTMLElement>(':scope > .pile-sheet')];
  const faces = sheets.map((sheet) => sheet.querySelector<HTMLElement>('.pile-face')!);
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  let frame = 0;

  const topOf = (sheet: HTMLElement) => parseFloat(getComputedStyle(sheet).top) || 0;

  function show() {
    frame = 0;
    const { sink, shade } = read();
    const view = viewOf(scroller);
    let over = 0;
    for (let i = sheets.length - 1; i >= 0; i--) {
      faces[i]!.style.scale = (1 - sink * Math.min(over, 6)).toFixed(4);
      faces[i]!.style.setProperty('--under', `${i ? (Math.min(over, 4) * shade * 100).toFixed(1) : 0}%`);
      const stop = topOf(sheets[i]!);
      const room = view.height - stop;
      over += Math.min(1, Math.max(0, 1 - (sheets[i]!.getBoundingClientRect().top - view.top - stop) / room));
    }
    root.style.setProperty('--on', (over - 1).toFixed(3));
  }

  function wake() {
    frame ||= requestAnimationFrame(show);
  }

  function uncover(event: FocusEvent) {
    const index = sheets.findIndex((sheet) => sheet.contains(event.target as Node));
    const next = sheets[index + 1];
    if (!next) return;
    const view = viewOf(scroller);
    const target = (event.target as HTMLElement).getBoundingClientRect();
    if (next.getBoundingClientRect().top >= target.bottom) return;
    const before = sheets.slice(0, index).reduce((sum, sheet) => sum + sheet.offsetHeight, 0);
    scroller.scrollBy({ top: root.getBoundingClientRect().top - view.top + before - topOf(sheets[index]!) });
  }

  root.addEventListener('focusin', uncover, { signal: quit.signal });
  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(wake);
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

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const viewOf = (scroller: HTMLElement | Window) => {
  if (scroller instanceof Window) return { top: 0, height: window.innerHeight };
  const { top, height } = scroller.getBoundingClientRect();
  return { top, height };
};

const css = `
.pile {
  position: relative;
}
.pile-sheet {
  --stop: calc(var(--head) * 100cqh + (var(--at) - 1) * var(--edge));
  position: sticky;
  top: var(--stop);
  height: calc(100cqh - var(--stop));
}
.pile-sheet:first-of-type {
  --stop: 0px;
}
.pile-face {
  position: relative;
  height: 100%;
  overflow: hidden;
  transform-origin: 50% 0;
}
.pile-face::after {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, #14171c var(--under, 0%), transparent);
  content: '';
  pointer-events: none;
}
`;
