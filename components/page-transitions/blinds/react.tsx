'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Blinds({
  pages,
  at,
  onRest,
  slats = 9,
  time = 0.85,
  stagger = 0.6,
  shade = 0.62,
}: BlindsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ slats, time, stagger, shade });
  const rest = useRef(onRest);
  const blind = useRef<ReturnType<typeof createBlind>>(null);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { slats, time, stagger, shade };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createBlind(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    blind.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => blind.current?.go(at), [at]);

  return (
    <div ref={root} className="blind">
      <style href="blinds" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="blind-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <div className="blind-slats" aria-hidden="true" />
    </div>
  );
}

export type BlindsProps = {
  pages: ReactNode[];
  at: number;
  onRest?: () => void;
  slats?: number;
  time?: number;
  stagger?: number;
  shade?: number;
};

type Settings = { slats: number; time: number; stagger: number; shade: number };

function createBlind(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const shades = root.querySelector<HTMLElement>('.blind-slats')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pageOf = (index: number) => root.querySelector<HTMLElement>(`[data-page="${index}"]`);
  const first = [...root.querySelectorAll<HTMLElement>('[data-page]')].find((page) => !page.hidden)!;
  let here = Number(first.dataset.page);
  let move: { front: number; behind: number; open: number; goal: number } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const { slats, stagger, shade } = read();
    const front = pageOf(move!.front);
    const behind = pageOf(move!.behind);
    if (!front || !behind) return;
    const count = Math.round(slats);
    const [width, height] = [root.clientWidth, root.clientHeight];
    const tall = height / count;
    while (shades.children.length < count) shades.append(document.createElement('i'));
    while (shades.children.length > count) shades.lastElementChild!.remove();
    let holes = '';
    for (let i = 0; i < count; i++) {
      const part = Math.min(1, Math.max(0, move!.open * (1 + stagger) - (stagger * i) / (count - 1)));
      const angle = part * part * (3 - 2 * part) * (Math.PI / 2);
      const half = (Math.cos(angle) * tall) / 2 + (part ? 0 : 0.6);
      const middle = (i + 0.5) * tall;
      if (half > 0.3) holes += `M0 ${(middle - half).toFixed(1)}H${width}V${(middle + half).toFixed(1)}H0Z`;
      const slat = shades.children[i] as HTMLElement;
      slat.style.cssText = `top: ${(middle - tall / 2).toFixed(1)}px; height: ${tall.toFixed(1)}px; transform: scaleY(${((half * 2) / tall).toFixed(4)}); opacity: ${(Math.sin(angle) * shade).toFixed(3)}`;
    }
    front.style.zIndex = '1';
    front.style.clipPath = `path('${holes || 'M0 0Z'}')`;
    behind.style.zIndex = '0';
  }

  function settle() {
    here = move!.goal ? move!.behind : move!.front;
    for (const index of [move!.front, move!.behind]) {
      const page = pageOf(index);
      if (page) Object.assign(page.style, { zIndex: '', clipPath: '', visibility: index === here ? '' : 'hidden' });
    }
    shades.replaceChildren();
    move = null;
    rested(here);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const way = move!.goal - move!.open;
    move!.open += Math.sign(way) * Math.min(Math.abs(way), seconds / read().time);
    show();
    frame = 0;
    if (move!.open === move!.goal) settle();
    else frame = requestAnimationFrame(tick);
  }

  return {
    go(next: number) {
      if (move && next !== move.front && next !== move.behind) {
        cancelAnimationFrame(frame);
        frame = 0;
        settle();
      }
      if (!move) {
        if (next === here) return;
        const [front, behind] = [Math.min(here, next), Math.max(here, next)];
        move = { front, behind, open: here === front ? 0 : 1, goal: 0 };
      }
      move.goal = next === move.front ? 0 : 1;
      pageOf(next)!.style.visibility = '';
      if (root.contains(document.activeElement)) pageOf(next)?.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
      if (calm.matches) return settle();
      show();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      shades.replaceChildren();
    },
  };
}

const css = `
.blind {
  position: relative;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
}
.blind-page {
  position: absolute;
  inset: 0;
}
.blind-page[hidden] {
  display: none;
}
.blind-slats {
  position: absolute;
  z-index: 2;
  inset: 0;
  pointer-events: none;
}
.blind-slats i {
  position: absolute;
  left: 0;
  width: 100%;
  background: #14171c;
}
`;
