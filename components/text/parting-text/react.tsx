'use client';

import { Fragment, useEffect, useRef } from 'react';

export function PartingText({
  text,
  radius = 92,
  squeeze = 0.8,
  stiffness = 480,
  damping = 36,
}: PartingTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const live = useRef({ radius, squeeze, stiffness, damping });
  const lines = useRef<ReturnType<typeof createLines>>(null);

  useEffect(() => {
    live.current = { radius, squeeze, stiffness, damping };
    lines.current?.wake();
  }, [radius, squeeze, stiffness, damping]);

  useEffect(() => {
    const made = createLines(root.current!, () => live.current);
    lines.current = made;
    return () => made.stop();
  }, [text]);

  return (
    <span ref={root} className="parting">
      <style href="parting-text" precedence="component">{css}</style>
      {text.split(' ').map((word, index) => (
        <Fragment key={index}>
          <span className="parting-word">{word}</span>{' '}
        </Fragment>
      ))}
      <span className="parting-stone" aria-hidden="true" />
    </span>
  );
}

export type PartingTextProps = {
  text: string;
  radius?: number;
  squeeze?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { radius: number; squeeze: number; stiffness: number; damping: number };
type Word = { element: HTMLElement; left: number; right: number; goal: number; shift: number; speed: number };
type Line = { middle: number; words: Word[] };

function createLines(root: HTMLElement, read: () => Settings) {
  const stone = root.querySelector<HTMLElement>('.parting-stone')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const hole = { x: 0, y: 0, open: 0, speed: 0, wanted: 0 };
  const mass = { x: 0, y: 0, vx: 0, vy: 0 };
  let lines: Line[] = [];
  let space = 6;
  let frame = 0;
  let last = 0;

  function measure() {
    lines = [];
    for (const element of root.querySelectorAll<HTMLElement>('.parting-word')) {
      const middle = element.offsetTop + element.offsetHeight / 2;
      let line = lines.at(-1);
      if (!line || Math.abs(line.middle - middle) > 4) lines.push((line = { middle, words: [] }));
      const before = line.words.at(-1);
      if (before) space = element.offsetLeft - before.right;
      line.words.push({ element, left: element.offsetLeft, right: element.offsetLeft + element.offsetWidth, goal: 0, shift: 0, speed: 0 });
    }
    wake();
  }

  const round = () => Math.min(read().radius, root.clientWidth * 0.17);

  function part() {
    const { squeeze } = read();
    const gap = space * squeeze;
    for (const { middle, words } of lines) {
      for (const word of words) word.goal = 0;
      const size = round() * hole.open;
      const reach = size * size - (middle - hole.y) ** 2;
      if (reach <= 0) continue;
      const half = Math.sqrt(reach);
      const split = words.findIndex((word) => (word.left + word.right) / 2 > hole.x);
      const first = split < 0 ? words.length : split;
      let edge = hole.x - half;
      for (let i = first - 1; i >= 0 && words[i]!.right > edge; i--) {
        words[i]!.goal = edge - words[i]!.right;
        edge = words[i]!.left + words[i]!.goal - gap;
      }
      edge = hole.x + half;
      for (let i = first; i < words.length && words[i]!.left < edge; i++) {
        words[i]!.goal = edge - words[i]!.left;
        edge = words[i]!.right + words[i]!.goal + gap;
      }
    }
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    hole.speed += ((hole.wanted - hole.open) * 200 - hole.speed * 24) * seconds;
    hole.open = calm.matches ? hole.wanted : Math.max(0, hole.open + hole.speed * seconds);
    mass.vx += ((hole.x - mass.x) * stiffness - mass.vx * damping) * seconds;
    mass.vy += ((hole.y - mass.y) * stiffness - mass.vy * damping) * seconds;
    mass.x += mass.vx * seconds;
    mass.y += mass.vy * seconds;
    if (calm.matches) Object.assign(mass, { x: hole.x, y: hole.y, vx: 0, vy: 0 });
    part();
    const size = Math.max(0, round() - 15) * 2;
    Object.assign(stone.style, { width: `${size}px`, height: `${size}px` });
    stone.style.transform = `translate(${mass.x - size / 2}px, ${mass.y - size / 2}px) scale(${hole.open})`;
    let busy = !calm.matches && (Math.abs(hole.wanted - hole.open) > 0.002 || Math.hypot(hole.x - mass.x, hole.y - mass.y) > 0.1);
    for (const word of lines.flatMap((line) => line.words)) {
      if (calm.matches) {
        word.shift = word.goal;
      } else {
        word.speed += ((word.goal - word.shift) * stiffness - word.speed * damping) * seconds;
        word.shift += word.speed * seconds;
        busy ||= Math.abs(word.goal - word.shift) > 0.05 || Math.abs(word.speed) > 1;
      }
      word.element.style.transform = Math.abs(word.shift) > 0.02 ? `translateX(${word.shift.toFixed(2)}px)` : '';
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointermove', (event) => {
    const box = root.getBoundingClientRect();
    hole.x = event.clientX - box.left;
    hole.y = event.clientY - box.top;
    if (!hole.open) Object.assign(mass, { x: hole.x, y: hole.y, vx: 0, vy: 0 });
    hole.wanted = 1;
    wake();
  });
  for (const type of ['pointerleave', 'pointercancel'] as const) {
    on(type, () => {
      hole.wanted = 0;
      wake();
    });
  }
  const resized = new ResizeObserver(measure);
  resized.observe(root);
  document.fonts.ready.then(() => !quit.signal.aborted && measure());

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.parting {
  position: relative;
  display: block;
  cursor: none;
  touch-action: pan-y;
}
.parting-word {
  display: inline-block;
}
.parting-stone {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 50%;
  background: currentColor;
  pointer-events: none;
  transform: scale(0);
}
@media (hover: none) {
  .parting {
    cursor: auto;
  }
}
`;
