'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function OpeningMask({
  before,
  children,
  rim,
  length = 1.5,
  start = 0.2,
  depth = 0.35,
  follow = 14,
}: OpeningMaskProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ start, depth, follow });
  const mask = useRef<ReturnType<typeof createMask>>(null);

  useEffect(() => {
    live.current = { start, depth, follow };
    mask.current?.wake();
  }, [start, depth, follow]);

  useEffect(() => {
    const made = createMask(root.current!, () => live.current);
    mask.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="opening-mask" style={{ '--length': length } as CSSProperties}>
      <style href="opening-mask" precedence="component">{css}</style>
      <div className="opening-mask-stage">
        <div className="opening-mask-before">{before}</div>
        <div className="opening-mask-hole">
          <div className="opening-mask-scene">{children}</div>
        </div>
        <div className="opening-mask-rim" aria-hidden="true">{rim}</div>
      </div>
    </div>
  );
}

export type OpeningMaskProps = {
  before: ReactNode;
  children: ReactNode;
  rim?: ReactNode;
  length?: number;
  start?: number;
  depth?: number;
  follow?: number;
};

type Settings = { start: number; depth: number; follow: number };

function createMask(root: HTMLElement, read: () => Settings) {
  const stage = root.querySelector<HTMLElement>('.opening-mask-stage')!;
  const hole = root.querySelector<HTMLElement>('.opening-mask-hole')!;
  const scene = root.querySelector<HTMLElement>('.opening-mask-scene')!;
  const rim = root.querySelector<HTMLElement>('.opening-mask-rim')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  let shown = -1;
  let frame = 0;
  let last = 0;

  function wanted() {
    const view = scroller instanceof Window ? { top: 0, height: window.innerHeight } : scroller.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const room = box.height - view.height;
    return room > 0 ? Math.min(1, Math.max(0, (view.top - box.top) / room)) : 0;
  }

  function show() {
    const { start, depth } = read();
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const small = Math.min(width, height) * start;
    const full = Math.hypot(width, height) / 2;
    const open = shown * shown * (3 - 2 * shown);
    const radius = small * (full / small) ** open;
    hole.style.clipPath = `circle(${radius.toFixed(1)}px at 50% 50%)`;
    scene.style.transform = `scale(${(1 + depth * (1 - open)).toFixed(4)})`;
    rim.style.width = rim.style.height = `${(radius * 2).toFixed(1)}px`;
    root.style.setProperty('--open', open.toFixed(4));
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const goal = wanted();
    shown += shown < 0 || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.0004) shown = goal;
    show();
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(wake);
  resized.observe(stage);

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

const css = `
.opening-mask {
  position: relative;
  height: calc(100cqh + var(--length) * 100cqh);
}
.opening-mask-stage {
  position: sticky;
  top: 0;
  height: 100cqh;
  overflow: hidden;
}
.opening-mask-before,
.opening-mask-hole,
.opening-mask-scene {
  position: absolute;
  inset: 0;
}
.opening-mask-rim {
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  pointer-events: none;
}
`;
