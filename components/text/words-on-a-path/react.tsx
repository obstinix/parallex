'use client';

import { useEffect, useRef } from 'react';

export function WordsOnAPath({
  text,
  slack = 1.09,
  gravity = 1900,
  friction = 0.9,
  rise = 0.3,
}: WordsOnAPathProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ slack, gravity, friction, rise });
  const rope = useRef<ReturnType<typeof createRope>>(null);

  useEffect(() => {
    live.current = { slack, gravity, friction, rise };
    rope.current?.wake();
  }, [slack, gravity, friction, rise]);

  useEffect(() => {
    const made = createRope(root.current!, () => live.current);
    rope.current = made;
    return () => made.stop();
  }, [text]);

  return (
    <div ref={root} className="rope">
      <style href="words-on-a-path" precedence="component">{css}</style>
      <svg aria-hidden="true">
        <path />
      </svg>
      <button type="button" aria-label={text}>
        {[...text].map((letter, index) => (
          <span key={index} aria-hidden="true">{letter}</span>
        ))}
      </button>
    </div>
  );
}

export type WordsOnAPathProps = {
  text: string;
  slack?: number;
  gravity?: number;
  friction?: number;
  rise?: number;
};

type Settings = { slack: number; gravity: number; friction: number; rise: number };
type Knot = { x: number; y: number; px: number; py: number };

function createRope(root: HTMLElement, read: () => Settings) {
  const path = root.querySelector('path')!;
  const button = root.querySelector('button')!;
  const letters = [...button.querySelectorAll('span')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const many = 30;
  const beat = 1 / 180;
  let knots: Knot[] = [];
  let widths: number[] = [];
  let width = 0;
  let height = 0;
  let along = 0;
  let sent = 0;
  let held: { pointer: number; at: number; x: number; y: number } | null = null;
  let over: { x: number; y: number } | null = null;
  let owed = 0;
  let quiet = 0;
  let frame = 0;
  let last = 0;

  function lay() {
    width = root.clientWidth;
    height = root.clientHeight;
    if (!width) return;
    widths = letters.map((letter) => letter.offsetWidth);
    knots = Array.from({ length: many }, (_, i) => {
      const share = i / (many - 1);
      const [x, y] = [share * width, height * read().rise + Math.sin(share * Math.PI) * width * 0.16];
      return { x, y, px: x, py: y };
    });
    for (let i = 0; i < 500; i++) step(0.94);
    for (const knot of knots) Object.assign(knot, { px: knot.x, py: knot.y });
    show();
  }

  function step(keep: number) {
    const { slack, gravity, rise } = read();
    const long = (width * slack) / (many - 1);
    for (const knot of knots) {
      const [vx, vy] = [(knot.x - knot.px) * keep, (knot.y - knot.py) * keep];
      Object.assign(knot, { px: knot.x, py: knot.y, x: knot.x + vx, y: knot.y + vy + gravity * beat * beat });
    }
    for (let round = 0; round < 14; round++) {
      for (let i = 0; i < many - 1; i++) {
        const [a, b] = [knots[i]!, knots[i + 1]!];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const far = Math.hypot(dx, dy) || 1;
        const much = ((far - long) / far) * 0.5;
        a.x += dx * much;
        a.y += dy * much;
        b.x -= dx * much;
        b.y -= dy * much;
      }
      Object.assign(knots[0]!, { x: 0, y: height * rise });
      Object.assign(knots[many - 1]!, { x: width, y: height * rise });
      if (held) Object.assign(knots[held.at]!, { x: held.x, y: held.y });
    }
  }

  function show() {
    const sums = [0];
    for (let i = 1; i < many; i++) sums.push(sums[i - 1]! + Math.hypot(knots[i]!.x - knots[i - 1]!.x, knots[i]!.y - knots[i - 1]!.y));
    const whole = widths.reduce((sum, each) => sum + each, 0);
    let place = sums[many - 1]! / 2 - whole / 2 + along;
    const size = Number.parseFloat(getComputedStyle(button).fontSize);
    letters.forEach((letter, index) => {
      const middle = place + widths[index]! / 2;
      place += widths[index]!;
      let at = 1;
      while (at < many - 1 && sums[at]! < middle) at++;
      const [a, b] = [knots[at - 1]!, knots[at]!];
      const share = (middle - sums[at - 1]!) / (sums[at]! - sums[at - 1]! || 1);
      const before = knots[Math.max(0, at - 2)]!;
      const after = knots[Math.min(many - 1, at + 1)]!;
      const turnA = Math.atan2(b.y - before.y, b.x - before.x);
      const turnB = Math.atan2(after.y - a.y, after.x - a.x);
      const turn = turnA + (turnB - turnA) * Math.min(1, Math.max(0, share));
      const [x, y] = [a.x + (b.x - a.x) * share, a.y + (b.y - a.y) * share];
      letter.style.transform = `translate(${(x + Math.sin(turn) * size * 0.66 - widths[index]! / 2).toFixed(1)}px, ${(y - Math.cos(turn) * size * 0.66 - size / 2).toFixed(1)}px) rotate(${turn.toFixed(3)}rad)`;
      letter.style.visibility = middle < 4 || middle > sums[many - 1]! - 4 ? 'hidden' : '';
    });
    let line = `M${knots[0]!.x} ${knots[0]!.y}`;
    for (let i = 1; i < many - 1; i++) {
      const [a, b] = [knots[i]!, knots[i + 1]!];
      line += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    path.setAttribute('d', `${line}L${width} ${knots[many - 1]!.y.toFixed(1)}`);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    owed += seconds;
    const keep = Math.exp(-read().friction * beat);
    for (; owed >= beat; owed -= beat) step(keep);
    if (calm.matches) for (let i = 0; i < 90; i++) step(0.93);
    along += (sent - along) * Math.min(1, seconds * 9);
    show();
    const moving = knots.reduce((most, knot) => Math.max(most, Math.hypot(knot.x - knot.px, knot.y - knot.py)), 0);
    quiet = moving < (calm.matches ? 0.2 : 0.012) && Math.abs(sent - along) < 0.3 ? quiet + 1 : 0;
    frame = held || quiet < (calm.matches ? 2 : 20) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    quiet = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const nearest = (x: number, y: number) =>
    knots.reduce((best, knot, index) => (Math.hypot(knot.x - x, knot.y - y) < Math.hypot(knots[best]!.x - x, knots[best]!.y - y) ? index : best), 1);

  function spot(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    const at = spot(event);
    const knot = Math.min(many - 2, Math.max(1, nearest(at.x, at.y)));
    button.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, at: knot, ...at };
    button.toggleAttribute('data-held', true);
    wake();
  }

  function move(event: PointerEvent) {
    const at = spot(event);
    if (held?.pointer === event.pointerId) return void Object.assign(held, at);
    if (event.pointerType !== 'mouse' || calm.matches) return;
    if (over) {
      const knot = knots[nearest(at.x, at.y)]!;
      if (Math.hypot(knot.x - at.x, knot.y - at.y) < 34) {
        for (const each of knots) {
          const much = Math.exp(-(((each.x - at.x) / 46) ** 2));
          each.py -= Math.max(-9, Math.min(9, at.y - over.y)) * much * 0.3;
          each.px -= Math.max(-9, Math.min(9, at.x - over.x)) * much * 0.12;
        }
        wake();
      }
    }
    over = at;
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    held = null;
    button.toggleAttribute('data-held', false);
    wake();
  }

  function pluck() {
    if (!calm.matches) for (const [index, knot] of knots.entries()) knot.py -= Math.sin((index / (many - 1)) * Math.PI) * 9;
    wake();
  }

  function press(event: KeyboardEvent) {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (side) {
      const room = Math.max(0, (width - widths.reduce((sum, each) => sum + each, 0)) / 2);
      sent = Math.min(room, Math.max(-room, sent + side * 40));
      wake();
    } else if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowDown') pluck();
    else return;
    event.preventDefault();
  }

  button.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', move, { signal: quit.signal });
  root.addEventListener('pointerleave', () => (over = null), { signal: quit.signal });
  button.addEventListener('pointerup', letGo, { signal: quit.signal });
  button.addEventListener('pointercancel', letGo, { signal: quit.signal });
  button.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  document.fonts.ready.then(() => !quit.signal.aborted && lay());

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
.rope {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
}
.rope svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.rope path {
  fill: none;
  stroke: currentColor;
  stroke-width: 5;
  stroke-linecap: round;
}
.rope button {
  position: absolute;
  inset: 0;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: 0;
  font-kerning: none;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.rope button[data-held] {
  cursor: grabbing;
}
.rope button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.rope button span {
  position: absolute;
  top: 0;
  left: 0;
  line-height: 1;
  white-space: pre;
}
.rope path {
  transition: stroke-width 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .rope:hover path {
    stroke-width: 7;
  }
}
.rope:active path {
  stroke-width: 10;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .rope path {
    transition: none;
  }
}
`;
