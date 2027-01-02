'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function HorizontalPassage({
  children,
  pace = 1.3,
  wait = 0.2,
  follow = 11,
}: HorizontalPassageProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, wait, follow });
  const walk = useRef<ReturnType<typeof createPassage>>(null);

  useEffect(() => {
    live.current = { pace, wait, follow };
    walk.current?.lay();
  }, [pace, wait, follow]);

  useEffect(() => {
    const made = createPassage(root.current!, () => live.current);
    walk.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="passage">
      <style href="horizontal-passage" precedence="component">{css}</style>
      <div className="passage-stage">
        <div className="passage-track">{children}</div>
      </div>
    </div>
  );
}

export type HorizontalPassageProps = {
  children: ReactNode;
  pace?: number;
  wait?: number;
  follow?: number;
};

type Settings = { pace: number; wait: number; follow: number };

function createPassage(root: HTMLElement, read: () => Settings) {
  const stage = root.querySelector<HTMLElement>('.passage-stage')!;
  const track = root.querySelector<HTMLElement>('.passage-track')!;
  const tall = [...track.querySelectorAll<HTMLElement>('[data-across]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  let places: number[] = [];
  let far = 0;
  let shown = -1;
  let frame = 0;
  let last = 0;

  function wanted() {
    const view = viewOf(scroller);
    return Math.min(far, Math.max(0, (view.top - root.getBoundingClientRect().top - read().wait * view.height) * read().pace));
  }

  function show() {
    const width = stage.clientWidth;
    track.style.transform = `translate3d(${(-shown).toFixed(2)}px, 0, 0)`;
    tall.forEach((element, index) => {
      const across = ((places[index]! - shown) / width) * 2 - 1;
      if (Math.abs(across) < 1.6) element.style.setProperty('--across', across.toFixed(4));
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const goal = wanted();
    shown += shown < 0 || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.2) shown = goal;
    show();
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    const { pace, wait } = read();
    const view = viewOf(scroller);
    const left = track.getBoundingClientRect().left;
    far = Math.max(0, track.scrollWidth - stage.clientWidth);
    places = tall.map((element) => element.getBoundingClientRect().left + element.offsetWidth / 2 - left);
    root.style.height = `${Math.round(view.height * (1 + wait * 2) + far / pace)}px`;
    shown = wanted();
    show();
  }

  function bring(event: FocusEvent) {
    const target = (event.target as HTMLElement).getBoundingClientRect();
    const view = stage.getBoundingClientRect();
    if (target.left >= view.left && target.right <= view.right) return;
    const middle = target.left + target.width / 2 - track.getBoundingClientRect().left;
    const goal = Math.min(far, Math.max(0, middle - view.width / 2));
    scroller.scrollBy({ top: (goal - wanted()) / read().pace });
  }

  track.addEventListener('focusin', bring, { signal: quit.signal });
  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(stage);
  resized.observe(track);
  lay();

  return {
    lay,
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
.passage {
  position: relative;
}
.passage-stage {
  position: sticky;
  top: 0;
  height: 100cqh;
  overflow: clip;
}
.passage-track {
  display: flex;
  width: max-content;
  height: 100%;
}
`;
