'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function TrailWithMass({
  label,
  head,
  link,
  links = 9,
  apart = 34,
  gravity = 900,
  wind = -520,
  drag = 1.5,
  pull = 46,
}: TrailWithMassProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ apart, gravity, wind, drag, pull });
  const chain = useRef<ReturnType<typeof createChain>>(null);

  useEffect(() => {
    live.current = { apart, gravity, wind, drag, pull };
    chain.current?.wake();
  }, [apart, gravity, wind, drag, pull]);

  useEffect(() => {
    const made = createChain(root.current!, () => live.current);
    chain.current = made;
    return () => made.stop();
  }, [links]);

  return (
    <div ref={root} className="trail">
      <style href="trail-with-mass" precedence="component">{css}</style>
      <svg aria-hidden="true">
        <path />
      </svg>
      {Array.from({ length: links }, (_, index) => (
        <span key={index} className="trail-link" aria-hidden="true">{link}</span>
      ))}
      <button type="button" className="trail-head" aria-label={`${label}. Arrow keys fly it`}>{head}</button>
    </div>
  );
}

export type TrailWithMassProps = {
  label: string;
  head: ReactNode;
  link: ReactNode;
  links?: number;
  apart?: number;
  gravity?: number;
  wind?: number;
  drag?: number;
  pull?: number;
};

type Settings = { apart: number; gravity: number; wind: number; drag: number; pull: number };

function createChain(root: HTMLElement, read: () => Settings) {
  const head = root.querySelector<HTMLElement>('.trail-head')!;
  const links = [...root.querySelectorAll<HTMLElement>('.trail-link')];
  const path = root.querySelector('path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const fine = 3;
  const beat = 1 / 180;
  const lead = { x: 0, y: 0, vx: 0, vy: 0, turn: 0 };
  const goal = { x: 0, y: 0 };
  let knots: { x: number; y: number; px: number; py: number }[] = [];
  let width = 0;
  let owed = 0;
  let quiet = 0;
  let frame = 0;
  let last = 0;

  function lay() {
    const before = width;
    width = root.clientWidth;
    const height = root.clientHeight;
    if (!width) return;
    if (!before) {
      Object.assign(goal, { x: width * 0.66, y: height * 0.3 });
      Object.assign(lead, goal);
      const { apart } = read();
      knots = Array.from({ length: links.length * fine + 1 }, (_, i) => {
        const [x, y] = [lead.x - (i * apart * 0.4) / fine, lead.y + (i * apart * 0.9) / fine];
        return { x, y, px: x, py: y };
      });
      for (let i = 0; i < 900; i++) step();
    }
    goal.x = Math.min(width, goal.x);
    goal.y = Math.min(height, goal.y);
    wake();
  }

  function step() {
    const { apart, gravity, wind, drag, pull } = read();
    lead.vx += ((goal.x - lead.x) * pull - lead.vx * 1.7 * Math.sqrt(pull)) * beat;
    lead.vy += ((goal.y - lead.y) * pull - lead.vy * 1.7 * Math.sqrt(pull)) * beat;
    lead.x += lead.vx * beat;
    lead.y += lead.vy * beat;
    const keep = Math.exp(-drag * beat);
    for (const knot of knots) {
      const [vx, vy] = [(knot.x - knot.px) * keep, (knot.y - knot.py) * keep];
      Object.assign(knot, { px: knot.x, py: knot.y, x: knot.x + vx + wind * beat * beat, y: knot.y + vy + gravity * beat * beat });
    }
    const long = apart / fine;
    for (let round = 0; round < 10; round++) {
      Object.assign(knots[0]!, { x: lead.x, y: lead.y });
      for (let i = 0; i < knots.length - 1; i++) {
        const [a, b] = [knots[i]!, knots[i + 1]!];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const far = Math.hypot(dx, dy) || 1;
        const much = (far - long) / far;
        const share = i ? 0.5 : 0;
        a.x += dx * much * share;
        a.y += dy * much * share;
        b.x -= dx * much * (1 - share);
        b.y -= dy * much * (1 - share);
      }
    }
  }

  function show() {
    const wanted = Math.max(-0.9, Math.min(0.9, 0.16 + lead.vx * 0.0012));
    lead.turn += (wanted - lead.turn) * 0.12;
    const after = knots[1]!;
    head.style.transform = `translate(${lead.x.toFixed(1)}px, ${lead.y.toFixed(1)}px) rotate(${lead.turn.toFixed(3)}rad)`;
    links.forEach((link, index) => {
      const at = (index + 1) * fine;
      const [a, b] = [knots[at - 1]!, knots[Math.min(knots.length - 1, at + 1)]!];
      link.style.transform = `translate(${knots[at]!.x.toFixed(1)}px, ${knots[at]!.y.toFixed(1)}px) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2).toFixed(3)}rad)`;
    });
    let line = `M${lead.x.toFixed(1)} ${lead.y.toFixed(1)}L${after.x.toFixed(1)} ${after.y.toFixed(1)}`;
    for (let i = 1; i < knots.length - 1; i++) {
      const [a, b] = [knots[i]!, knots[i + 1]!];
      line += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    path.setAttribute('d', line);
  }

  function tick(now: number) {
    owed += Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    for (; owed >= beat; owed -= beat) step();
    if (calm.matches) {
      Object.assign(lead, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
      for (let i = 0; i < 500; i++) step();
      for (const knot of knots) Object.assign(knot, { px: knot.x, py: knot.y });
    }
    show();
    const moving = knots.reduce((most, knot) => Math.max(most, Math.hypot(knot.x - knot.px, knot.y - knot.py)), Math.hypot(goal.x - lead.x, goal.y - lead.y) * 0.1);
    quiet = moving < 0.02 ? quiet + 1 : 0;
    frame = calm.matches || quiet > 12 ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    quiet = 0;
    if (frame || !knots.length) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function send(x: number, y: number) {
    goal.x = Math.min(width, Math.max(0, x));
    goal.y = Math.min(root.clientHeight, Math.max(0, y));
    wake();
  }

  function follow(event: PointerEvent) {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse') return;
    const box = root.getBoundingClientRect();
    send(event.clientX - box.left, event.clientY - box.top);
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, -70], ArrowDown: [0, 70] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    send(goal.x + step[0], goal.y + step[1]);
  }

  root.addEventListener('pointermove', follow, { signal: quit.signal });
  root.addEventListener('pointerdown', follow, { signal: quit.signal });
  head.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);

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
.trail {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
}
.trail svg {
  display: block;
}
.trail > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.trail path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}
.trail-head,
.trail-link {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}
.trail-head {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
}
.trail-head > *,
.trail-link > * {
  position: absolute;
  translate: -50% -50%;
}
.trail-head:focus-visible {
  outline: none;
}
.trail-head:focus-visible > * {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
`;
