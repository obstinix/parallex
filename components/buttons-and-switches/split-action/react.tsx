'use client';

import { useEffect, useId, useRef, useState } from 'react';

export function SplitAction({
  children,
  actions,
  onAct,
  apart = 12,
  crack = 9,
  stiffness = 320,
  damping = 17,
}: SplitActionProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ apart, crack, stiffness, damping });
  const bar = useRef<ReturnType<typeof createBar>>(null);
  const name = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    live.current = { apart, crack, stiffness, damping };
    bar.current?.wake();
  }, [apart, crack, stiffness, damping]);

  useEffect(() => {
    const made = createBar(root.current!, () => live.current, setOpen);
    bar.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => bar.current?.set(open), [open]);

  return (
    <div ref={root} className="bar" data-open={open || undefined}>
      <style href="split-action" precedence="component">{css}</style>
      <button type="button" className="bar-whole" aria-expanded={open} aria-controls={name} onClick={() => setOpen(!open)}>{children}</button>
      <div id={name} className="bar-pieces" role="group" inert={!open}>
        {actions.map((action) => (
          <button
            key={action}
            type="button"
            className="bar-piece"
            onClick={() => {
              onAct(action);
              setOpen(false);
            }}
          >
            <span>{action}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export type SplitActionProps = {
  children: string;
  actions: string[];
  onAct: (action: string) => void;
  apart?: number;
  crack?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { apart: number; crack: number; stiffness: number; damping: number };

function createBar(root: HTMLElement, read: () => Settings, told: (open: boolean) => void) {
  const whole = root.querySelector<HTMLElement>('.bar-whole')!;
  const pieces = [...root.querySelectorAll<HTMLElement>('.bar-piece')].map((piece, index, all) => ({
    piece,
    side: index - (all.length - 1) / 2,
    lean: (index % 2 ? 1 : -1) * (0.6 + 0.4 * Math.abs(Math.sin(index * 2.3))),
    at: 0,
    speed: 0,
    turn: 0,
    spin: 0,
  }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let open = false;
  let frame = 0;
  let last = 0;

  function show() {
    const { apart } = read();
    let most = 0;
    for (const { piece, side, at, turn } of pieces) {
      most = Math.max(most, at);
      const away = Math.abs(at) > 0.002 || Math.abs(turn) > 0.02;
      piece.style.transform = away ? `translateX(${(side * at * apart).toFixed(2)}px) rotate(${turn.toFixed(2)}deg)` : '';
      piece.style.setProperty('--loose', Math.min(1, Math.max(0, at * 1.6)).toFixed(3));
    }
    whole.style.setProperty('--loose', Math.min(1, Math.max(0, most * 2)).toFixed(3));
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    const goal = open ? 1 : 0;
    let busy = false;
    for (const each of pieces) {
      each.speed += ((goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      each.spin += (-each.turn * stiffness - each.spin * damping * 0.7) * seconds;
      each.turn += each.spin * seconds;
      if (!open && each.at < 0) Object.assign(each, { at: 0, speed: -each.speed * 0.2 });
      const still = Math.abs(goal - each.at) < 0.002 && Math.abs(each.speed) < 0.03 && Math.abs(each.turn) < 0.03 && Math.abs(each.spin) < 0.6;
      if (calm.matches || still) Object.assign(each, { at: goal, speed: 0, turn: 0, spin: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  document.addEventListener('pointerdown', (event) => open && !root.contains(event.target as Node) && told(false), { signal: quit.signal });
  root.addEventListener('keydown', (event) => {
    if (!open) return;
    const buttons = pieces.map(({ piece }) => piece);
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (event.key === 'Escape') told(false);
    else if (next === undefined) return;
    else buttons[(next + buttons.length) % buttons.length]!.focus();
    event.preventDefault();
  }, { signal: quit.signal });

  return {
    wake,
    set(next: boolean) {
      if (next === open) return;
      const inside = root.contains(document.activeElement) || document.activeElement === document.body;
      open = next;
      if (open) {
        for (const each of pieces) each.spin = calm.matches ? 0 : each.lean * read().crack * 22;
        if (inside) pieces[0]!.piece.focus({ preventScroll: true });
      } else if (inside) whole.focus({ preventScroll: true });
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.bar {
  position: relative;
  width: 100%;
}
.bar-whole {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  border: 0;
  background: none;
  color: #fff;
  font: inherit;
  font-size: clamp(22px, 5vw, 32px);
  font-weight: 640;
  cursor: pointer;
  opacity: calc(1 - var(--loose, 0));
}
.bar[data-open] .bar-whole {
  z-index: -1;
}
.bar-whole:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 5px;
  border-radius: 6px;
}
.bar-pieces {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
}
.bar-piece {
  position: relative;
  aspect-ratio: 1 / 1.12;
  min-width: 0;
  padding: 0;
  border: 0;
  background: #5b3423;
  color: #fff;
  font: inherit;
  font-size: clamp(14px, 3vw, 19px);
  font-weight: 600;
  line-height: 1.15;
  cursor: pointer;
}
.bar-piece::before {
  position: absolute;
  inset: 11%;
  border: solid;
  border-width: 7px;
  border-color: #7c4a33 #3d2115 #3d2115 #7c4a33;
  background: #65392a;
  content: '';
}
.bar-piece:first-child {
  border-radius: 9px 0 0 9px;
}
.bar-piece:last-child {
  border-radius: 0 9px 9px 0;
}
.bar-piece span {
  position: relative;
  opacity: var(--loose, 0);
}
.bar-piece:focus-visible {
  z-index: 1;
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
@media (hover: hover) {
  .bar-piece:hover::before {
    background: #7c4a33;
  }
}
.bar-pieces {
  transition: translate 180ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .bar-whole:hover ~ .bar-pieces {
    filter: brightness(1.14);
  }
}
.bar-whole:active ~ .bar-pieces {
  translate: 0 5px;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .bar-pieces {
    transition: none;
  }
}
`;
