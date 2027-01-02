'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function CrossingTickers({
  label,
  over,
  under,
  rise = 11,
  fall = 7,
  friction = 1.5,
  link = 0.8,
  slant = 0.011,
}: CrossingTickersProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ rise, fall, friction, link, slant });
  const tapes = useRef<ReturnType<typeof createTapes>>(null);

  useEffect(() => {
    live.current = { rise, fall, friction, link, slant };
    tapes.current?.wake();
  }, [rise, fall, friction, link, slant]);

  useEffect(() => {
    const made = createTapes(root.current!, () => live.current);
    tapes.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="tapes" role="group" aria-label={label} tabIndex={0}>
      <style href="crossing-tickers" precedence="component">{css}</style>
      {[under, over].map((text, which) => (
        <div key={which} className="tapes-tape" data-over={which === 1 || undefined} aria-hidden="true">
          <div className="tapes-run">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index}>{text}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export type CrossingTickersProps = {
  label: string;
  over: ReactNode;
  under: ReactNode;
  rise?: number;
  fall?: number;
  friction?: number;
  link?: number;
  slant?: number;
};

type Settings = { rise: number; fall: number; friction: number; link: number; slant: number };

function createTapes(root: HTMLElement, read: () => Settings) {
  const tapes = [...root.querySelectorAll<HTMLElement>('.tapes-tape')];
  const runs = tapes.map((tape) => tape.querySelector<HTMLElement>('.tapes-run')!);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let pulled = 0;
  let speed = 0;
  let owed = 0;
  let bend = 0;
  let held: { pointer: number; tape: number; x: number; y: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  const angleOf = (tape: number) => ((tape ? -read().rise : read().fall) * Math.PI) / 180;

  function show() {
    const { rise, fall, link } = read();
    runs.forEach((run, tape) => {
      const wide = (run.firstElementChild as HTMLElement).offsetWidth || 1;
      const way = tape ? pulled : -pulled * link;
      run.style.transform = `translateX(${(((way % wide) + wide) % wide) - wide * 2}px) skewX(${((tape ? -1 : 1) * bend).toFixed(2)}deg)`;
      tapes[tape]!.style.rotate = `${tape ? -rise : fall}deg`;
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { friction, slant } = read();
    if (!held) {
      speed += owed;
      owed = 0;
      speed *= Math.exp(-friction * seconds);
      speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - 24 * seconds);
      pulled += speed * seconds;
    }
    const lean = calm.matches ? 0 : Math.max(-24, Math.min(24, speed * slant));
    bend += (lean - bend) * (1 - Math.exp(-12 * seconds));
    if (!speed && Math.abs(bend) < 0.03) bend = 0;
    show();
    frame = held || speed || bend ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    const tape = tapes.findIndex((each) => each.contains(event.target as Node));
    if (held || tape < 0 || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, tape, x: event.clientX, y: event.clientY, at: event.timeStamp };
    speed = 0;
    root.toggleAttribute('data-held', true);
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const turn = angleOf(held.tape);
    const moved = (event.clientX - held.x) * Math.cos(turn) + (event.clientY - held.y) * Math.sin(turn);
    const much = held.tape ? moved : -moved / read().link;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    pulled += much;
    speed += (much / seconds - speed) * 0.4;
    Object.assign(held, { x: event.clientX, y: event.clientY, at: event.timeStamp });
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    if (event.timeStamp - held.at > 70 || calm.matches) speed = 0;
    speed = Math.max(-3800, Math.min(3800, speed));
    held = null;
    root.toggleAttribute('data-held', false);
    wake();
  }

  function press(event: KeyboardEvent) {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!side) return;
    event.preventDefault();
    if (calm.matches) pulled += side * 120;
    else owed += side * 620;
    wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(show);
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

const css = `
.tapes {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  user-select: none;
}
.tapes:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.tapes-tape {
  grid-area: 1 / 1;
  justify-self: start;
  width: 130%;
  margin-left: -15%;
  padding-block: 0.22em 0.3em;
  overflow: hidden;
  background: var(--straw, #c9973a);
  color: #14171c;
  line-height: 1;
  white-space: nowrap;
  cursor: grab;
  touch-action: pan-y;
}
.tapes-tape[data-over] {
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  box-shadow: 0 0 0 7px var(--background, #dde1e5);
}
.tapes[data-held] .tapes-tape {
  cursor: grabbing;
}
.tapes-run {
  display: flex;
  width: max-content;
}
.tapes-run span {
  padding-right: 0.9em;
}
`;
