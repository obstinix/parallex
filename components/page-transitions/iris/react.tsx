'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Iris({
  pages,
  at,
  onRest,
  blades = 9,
  time = 0.3,
  hold = 0.09,
  twist = 74,
}: IrisProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ blades, time, hold, twist });
  const rest = useRef(onRest);
  const shutter = useRef<ReturnType<typeof createShutter>>(null);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { blades, time, hold, twist };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createShutter(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    shutter.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => shutter.current?.go(at), [at]);

  return (
    <div ref={root} className="iris">
      <style href="iris" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="iris-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <svg className="iris-blades" aria-hidden="true" />
    </div>
  );
}

export type IrisProps = {
  pages: ReactNode[];
  at: number;
  onRest?: () => void;
  blades?: number;
  time?: number;
  hold?: number;
  twist?: number;
};

type Settings = { blades: number; time: number; hold: number; twist: number };

function createShutter(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const drawing = root.querySelector<SVGSVGElement>('.iris-blades')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pageOf = (index: number) => root.querySelector<HTMLElement>(`[data-page="${index}"]`);
  const pagesNow = () => [...root.querySelectorAll<HTMLElement>('[data-page]')];
  let lit = Number(pagesNow().find((page) => !page.hidden)!.dataset.page);
  let target = lit;
  let shut = 0;
  let waited = 0;
  let carry = false;
  let frame = 0;
  let last = 0;

  function enter(index: number) {
    const lost = document.activeElement === document.body || root.contains(document.activeElement);
    if (carry && lost) pageOf(index)?.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true });
    carry = false;
  }

  function light() {
    for (const page of pagesNow()) page.style.visibility = Number(page.dataset.page) === lit ? 'visible' : 'hidden';
  }

  function show() {
    const { blades, twist } = read();
    const count = Math.round(blades);
    while (drawing.children.length < count) drawing.insertAdjacentHTML('beforeend', '<path/>');
    while (drawing.children.length > count) drawing.lastElementChild!.remove();
    const [width, height] = [root.clientWidth, root.clientHeight];
    const reach = Math.hypot(width, height);
    const part = shut * shut * (3 - 2 * shut);
    const radius = (reach / 2 / Math.cos(Math.PI / count)) * 1.02 * (1 - part);
    const turn = (part * twist * Math.PI) / 180;
    const corner = (i: number) => {
      const angle = (i / count) * 2 * Math.PI + turn;
      return [width / 2 + Math.cos(angle) * radius, height / 2 + Math.sin(angle) * radius] as const;
    };
    const away = (i: number) => ((i + 0.5) / count) * 2 * Math.PI + turn + Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const [ax, ay] = corner(i + 1);
      const [bx, by] = corner(i + 2);
      const [from, to] = [away(i), away(i + 1)];
      const points = [
        [ax, ay],
        [ax + Math.cos(from) * reach * 1.6, ay + Math.sin(from) * reach * 1.6],
        [bx + Math.cos(to) * reach * 1.6, by + Math.sin(to) * reach * 1.6],
        [bx, by],
      ];
      const blade = drawing.children[i] as SVGPathElement;
      blade.setAttribute('d', `M${points.map(([x, y]) => `${x!.toFixed(1)} ${y!.toFixed(1)}`).join('L')}Z`);
      blade.style.setProperty('--light', `${Math.round(50 + 50 * Math.cos(from - 2.3))}%`);
    }
    drawing.style.visibility = shut > 0 ? 'visible' : 'hidden';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { time, hold } = read();
    if (lit !== target) {
      shut = Math.min(1, shut + seconds / time);
      waited = shut === 1 ? waited + seconds : 0;
      if (waited > hold) {
        lit = target;
        waited = 0;
        light();
        enter(lit);
      }
    } else shut = Math.max(0, shut - seconds / (time * 1.5));
    show();
    const still = lit === target && shut === 0;
    frame = still ? 0 : requestAnimationFrame(tick);
    if (still) rested(lit);
  }

  light();

  return {
    go(next: number) {
      if (next === target) return;
      target = next;
      carry ||= root.contains(document.activeElement);
      if (calm.matches) {
        lit = target;
        light();
        enter(lit);
        return rested(lit);
      }
      light();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      drawing.replaceChildren();
    },
  };
}

const css = `
.iris {
  position: relative;
  height: 100%;
  overflow: hidden;
}
.iris-page {
  position: absolute;
  inset: 0;
}
.iris-page[hidden] {
  display: none;
}
.iris-blades {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.iris-blades path {
  fill: color-mix(in srgb, #4c545e var(--light, 50%), #1b1f26);
  stroke: #0d1014;
  stroke-width: 2;
  stroke-linejoin: round;
}
`;
