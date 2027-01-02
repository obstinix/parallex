'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Fold({
  pages,
  at,
  onRest,
  panels = 6,
  time = 1.15,
  stagger = 0.55,
  depth = 1500,
}: FoldProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ panels, time, stagger, depth });
  const rest = useRef(onRest);
  const sheet = useRef<ReturnType<typeof createFold>>(null);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { panels, time, stagger, depth };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createFold(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    sheet.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => sheet.current?.go(at), [at]);

  return (
    <div ref={root} className="fold">
      <style href="fold" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="fold-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <div className="fold-sheet" aria-hidden="true" inert />
    </div>
  );
}

export type FoldProps = {
  pages: ReactNode[];
  at: number;
  onRest?: () => void;
  panels?: number;
  time?: number;
  stagger?: number;
  depth?: number;
};

type Settings = { panels: number; time: number; stagger: number; depth: number };

function createFold(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const sheet = root.querySelector<HTMLElement>('.fold-sheet')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pageOf = (index: number) => root.querySelector<HTMLElement>(`[data-page="${index}"]`);
  let here = Number([...root.querySelectorAll<HTMLElement>('[data-page]')].find((page) => !page.hidden)!.dataset.page);
  let move: { map: number; behind: number; folded: number; goal: number } | null = null;
  let carry = false;
  let parts: { panel: HTMLElement; shade: HTMLElement }[] = [];
  let frame = 0;
  let last = 0;

  function cut() {
    const { panels, depth } = read();
    const count = Math.round(panels);
    const width = root.clientWidth;
    const source = pageOf(move!.map)!;
    const long = width / count;
    sheet.style.perspective = `${depth}px`;
    sheet.replaceChildren();
    let into: HTMLElement = sheet;
    parts = Array.from({ length: count }, (_, i) => {
      const panel = document.createElement('div');
      const face = document.createElement('div');
      const shade = document.createElement('i');
      const copy = source.cloneNode(true) as HTMLElement;
      copy.removeAttribute('data-page');
      copy.hidden = false;
      for (const named of copy.querySelectorAll('[id]')) named.removeAttribute('id');
      panel.className = 'fold-panel';
      panel.style.cssText = `left: ${i ? long : 0}px; width: ${long}px`;
      face.className = 'fold-face';
      copy.style.cssText = `right: auto; left: ${-i * long}px; width: ${width}px; visibility: visible`;
      face.append(copy, shade);
      panel.append(face);
      into.append(panel);
      into = panel;
      return { panel, shade };
    });
    source.style.visibility = 'hidden';
  }

  function show() {
    const { stagger } = read();
    let before = 0;
    parts.forEach(({ panel, shade }, i) => {
      const late = (stagger * (parts.length - 1 - i)) / (parts.length - 1);
      const part = Math.min(1, Math.max(0, move!.folded * (1 + stagger) - late));
      const bend = part * part * (3 - 2 * part) * 90;
      const turn = i % 2 ? -bend : bend;
      panel.style.transform = `rotateY(${(turn - before).toFixed(2)}deg)`;
      shade.style.opacity = ((bend / 90) * (i % 2 ? 0.16 : 0.62)).toFixed(3);
      before = turn;
    });
  }

  function enter(index: number) {
    const lost = document.activeElement === document.body || root.contains(document.activeElement);
    if (carry && lost) pageOf(index)?.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
    carry = false;
  }

  function settle() {
    here = move!.goal ? move!.behind : move!.map;
    for (const index of [move!.map, move!.behind]) {
      const page = pageOf(index);
      if (page) page.style.visibility = index === here ? '' : 'hidden';
    }
    enter(here);
    sheet.replaceChildren();
    parts = [];
    move = null;
    rested(here);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const way = move!.goal - move!.folded;
    move!.folded += Math.sign(way) * Math.min(Math.abs(way), seconds / read().time);
    show();
    frame = 0;
    if (move!.folded === move!.goal) settle();
    else frame = requestAnimationFrame(tick);
  }

  return {
    go(next: number) {
      carry ||= root.contains(document.activeElement);
      if (move && next !== move.map && next !== move.behind) {
        cancelAnimationFrame(frame);
        frame = 0;
        settle();
      }
      const begins = !move;
      if (!move) {
        if (next === here) return;
        const [map, behind] = [Math.min(here, next), Math.max(here, next)];
        move = { map, behind, folded: here === map ? 0 : 1, goal: 0 };
      }
      move.goal = next === move.map ? 0 : 1;
      if (calm.matches) return settle();
      pageOf(move.behind)!.style.visibility = '';
      if (begins) cut();
      if (next === move.behind) enter(next);
      show();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      sheet.replaceChildren();
    },
  };
}

const css = `
.fold {
  position: relative;
  height: 100%;
  overflow: hidden;
}
.fold-page {
  position: absolute;
  inset: 0;
}
.fold-page[hidden] {
  display: none;
}
.fold-sheet {
  position: absolute;
  inset: 0;
  perspective-origin: 30% 46%;
  pointer-events: none;
}
.fold-panel {
  position: absolute;
  top: 0;
  height: 100%;
  transform-origin: 0 50%;
  transform-style: preserve-3d;
}
.fold-face {
  position: absolute;
  inset: 0 -0.5px 0 0;
  overflow: hidden;
}
.fold-face > i {
  position: absolute;
  inset: 0;
  background: #14171c;
}
`;
