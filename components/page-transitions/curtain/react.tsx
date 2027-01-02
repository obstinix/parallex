'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Curtain({
  pages,
  at,
  onRest,
  time = 0.8,
  pleats = 9,
  gather = 0.05,
  hem = 70,
}: CurtainProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ time, pleats, gather, hem });
  const rest = useRef(onRest);
  const stage = useRef<ReturnType<typeof createCurtain>>(null);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { time, pleats, gather, hem };
    rest.current = onRest;
    stage.current?.wake();
  });

  useEffect(() => {
    const made = createCurtain(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    stage.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => stage.current?.go(at), [at]);

  return (
    <div ref={root} className="curtain">
      <style href="curtain" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="curtain-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <svg className="curtain-cloth" aria-hidden="true">
        {[0, 1].map((side) => (
          <g key={side}>
            <path />
            <path />
            <path />
            <path />
          </g>
        ))}
      </svg>
    </div>
  );
}

export type CurtainProps = {
  pages: ReactNode[];
  at: number;
  onRest?: () => void;
  time?: number;
  pleats?: number;
  gather?: number;
  hem?: number;
};

type Settings = { time: number; pleats: number; gather: number; hem: number };
type Fold = { top: number; speed: number; low: number; swing: number };

function createCurtain(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const halves = [...root.querySelectorAll('.curtain-cloth g')].map((half) => [...half.children] as SVGPathElement[]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const pageOf = (index: number) => root.querySelector<HTMLElement>(`[data-page="${index}"]`);
  const pagesNow = () => [...root.querySelectorAll<HTMLElement>('[data-page]')];
  const first = pagesNow().find((page) => !page.hidden)!;
  let folds: Fold[] = [];
  let lit = Number(first.dataset.page);
  let target = lit;
  let held = 0;
  let owed = false;
  let carry = false;
  let frame = 0;
  let last = 0;

  const open = () => root.clientWidth * read().gather;
  const shut = () => root.clientWidth / 2 + 8;

  function enter(index: number) {
    const lost = document.activeElement === document.body || root.contains(document.activeElement);
    if (carry && lost) pageOf(index)?.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
    carry = false;
  }

  function light() {
    for (const page of pagesNow()) page.style.visibility = Number(page.dataset.page) === lit ? 'visible' : 'hidden';
  }

  function show() {
    const [width, height] = [root.clientWidth, root.clientHeight];
    halves.forEach((paths, side) => {
      const x = (place: number) => (side ? width - place : place).toFixed(1);
      const end = folds.at(-1)!;
      const shapes = [`M${x(-9)} 0L${x(end.top)} 0L${x(end.low)} ${height}L${x(-9)} ${height}Z`, '', '', `M${x(-9)} ${height - 34}L${x(end.low - (end.low - end.top) * (34 / height))} ${height - 34}`];
      for (let i = 1; i < folds.length; i++) {
        const [near, far] = [folds[i - 1]!, folds[i]!];
        for (const [which, high, low] of [[1, 0.56, 0.42], [2, 0.84, 0.74]] as const) {
          const top = near.top + (far.top - near.top) * high;
          const foot = near.low + (far.low - near.low) * low;
          const bend = height * 0.5;
          shapes[which] += `M${x(top)} 0C${x(top)} ${bend} ${x(foot)} ${bend} ${x(foot)} ${height}L${x(far.low)} ${height}L${x(far.top)} 0Z`;
        }
      }
      paths.forEach((path, index) => path.setAttribute('d', shapes[index]!));
    });
  }

  function step(seconds: number) {
    const { time, hem } = read();
    const pull = 5.4 / time;
    const lead = folds.at(-1)!;
    const goal = lit === target ? open() : shut();
    lead.speed += ((goal - lead.top) * pull * pull - lead.speed * 2 * pull) * seconds;
    lead.top += lead.speed * seconds;
    for (let i = folds.length - 2; i > 0; i--) {
      const fold = folds[i]!;
      fold.speed += ((folds[i - 1]!.top + folds[i + 1]!.top - 2 * fold.top) * pull * pull * 5 - fold.speed * 4 * pull) * seconds;
      fold.top += fold.speed * seconds;
    }
    for (const fold of folds.slice(1)) {
      fold.swing += ((fold.top - fold.low) * hem - fold.swing * 6.5) * seconds;
      fold.low += fold.swing * seconds;
    }
    const tight = (open() / folds.length) * 0.5;
    for (let i = folds.length - 2; i > 0; i--) {
      const [fold, outer] = [folds[i]!, folds[i + 1]!];
      if (fold.top > outer.top - tight) Object.assign(fold, { top: outer.top - tight, speed: Math.min(fold.speed, outer.speed) });
      if (fold.low > outer.low - tight) Object.assign(fold, { low: outer.low - tight, swing: Math.min(fold.swing, outer.swing) });
    }
  }

  function tick(now: number) {
    const passed = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    for (let i = 0; i < 4; i++) step(passed / 4);
    const lead = folds.at(-1)!;
    if (lit !== target) {
      held = Math.min(lead.top, lead.low) > root.clientWidth / 2 ? held + passed : 0;
      if (held > 0.1) {
        lit = target;
        held = 0;
        light();
        enter(lit);
        owed = true;
      }
    }
    show();
    const still = lit === target && folds.every((fold, i) => Math.abs(fold.top - (open() * i) / (folds.length - 1)) < 0.6 && Math.abs(fold.low - fold.top) < 0.6 && Math.abs(fold.swing) < 6);
    if (still) settle();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function settle() {
    lay();
    if (!owed) return;
    owed = false;
    rested(lit);
  }

  function lay() {
    const count = Math.round(read().pleats);
    folds = Array.from({ length: count + 1 }, (_, i) => {
      const top = (open() * i) / count;
      return { top, speed: 0, low: top, swing: 0 };
    });
    show();
  }

  function wake() {
    if (frame) return;
    if (folds.length !== Math.round(read().pleats) + 1) lay();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(() => frame || lay());
  resized.observe(root);
  lay();
  light();

  return {
    wake,
    go(next: number) {
      target = next;
      carry ||= root.contains(document.activeElement);
      if (calm.matches) {
        if (lit !== target) owed = true;
        lit = target;
        light();
        enter(lit);
        return settle();
      }
      light();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.curtain {
  position: relative;
  height: 100%;
  overflow: hidden;
}
.curtain-page {
  position: absolute;
  inset: 0;
}
.curtain-page[hidden] {
  display: none;
}
.curtain-cloth {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.curtain-cloth path {
  fill: #7b3473;
}
.curtain-cloth path:nth-child(2) {
  fill: #5c2456;
}
.curtain-cloth path:nth-child(3) {
  fill: #421840;
}
.curtain-cloth path:nth-child(4) {
  fill: none;
  stroke: var(--straw, #c9973a);
  stroke-width: 9;
  stroke-dasharray: 5 3;
}
`;
