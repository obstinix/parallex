'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

export function Typewriter({
  text,
  again = 'Type it again',
  pace = 92,
  reach = 11,
  breath = 360,
  worn = 0.8,
}: TypewriterProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, reach, breath, worn });
  const machine = useRef<ReturnType<typeof createMachine>>(null);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    live.current = { pace, reach, breath, worn };
  });

  useEffect(() => {
    const made = createMachine(root.current!, () => live.current, setTyping);
    machine.current = made;
    return () => made.stop();
  }, [text]);

  return (
    <div ref={root} className="typed" data-typing={typing || undefined} style={{ '--worn': worn } as CSSProperties}>
      <style href="typewriter" precedence="component">{css}</style>
      <p className="typed-said">{text}</p>
      <div className="typed-window" aria-hidden="true">
        <div className="typed-paper">
          {text.split('\n').map((line, row) => (
            <div key={row} className="typed-row">
              {[...line].map((letter, column) => (
                <span key={column}>{letter}</span>
              ))}
            </div>
          ))}
        </div>
        <i className="typed-bar" />
        <i className="typed-guide" />
      </div>
      <button type="button" onClick={() => (typing ? machine.current?.finish() : machine.current?.type())}>{typing ? 'Finish it' : again}</button>
    </div>
  );
}

export type TypewriterProps = {
  text: string;
  again?: string;
  pace?: number;
  reach?: number;
  breath?: number;
  worn?: number;
};

type Settings = { pace: number; reach: number; breath: number; worn: number };

const board = ['1234567890-', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];

function createMachine(root: HTMLElement, read: () => Settings, told: (typing: boolean) => void) {
  const paper = root.querySelector<HTMLElement>('.typed-paper')!;
  const bar = root.querySelector<HTMLElement>('.typed-bar')!;
  const rows = [...root.querySelectorAll<HTMLElement>('.typed-row')].map((row) => [...row.children] as HTMLElement[]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const carriage = { x: 0, vx: 0, y: 0, vy: 0 };
  let row = rows.length - 1;
  let column = rows.at(-1)!.length;
  let before = '';
  let due = 0;
  let hit = 0;
  let typing = false;
  let frame = 0;
  let last = 0;

  rows.flat().forEach((letter) => {
    const code = letter.textContent!.charCodeAt(0);
    letter.style.setProperty('--off', `${(((code * 37) % 7) - 3) * 0.3}px`);
    letter.style.setProperty('--ink', `${0.78 + ((code * 13) % 9) / 40}`);
  });

  function keyOf(letter: string) {
    const line = board.findIndex((keys) => keys.includes(letter.toLowerCase()));
    return line < 0 ? null : { x: board[line]!.indexOf(letter.toLowerCase()) + line * 0.4, y: line };
  }

  function waitFor(letter: string) {
    const { pace, reach, breath } = read();
    let wait = pace * (0.85 + Math.random() * 0.3);
    const [from, to] = [keyOf(before), keyOf(letter)];
    if (from && to) {
      const sameHand = from.x < 5 === to.x < 5;
      wait += Math.hypot(from.x - to.x, from.y - to.y) * reach * (sameHand ? 1 : 0.35);
      if (before === letter) wait += reach * 2;
    }
    if (letter !== letter.toLowerCase()) wait += pace * 0.9;
    if (before === ',') wait += breath * 0.5;
    if ('.?!'.includes(before) && before) wait += breath;
    return wait / 1000;
  }

  function strike() {
    const letter = rows[row]?.[column];
    if (!letter) {
      if (row >= rows.length - 1) return end();
      row++;
      column = 0;
      before = '';
      due += 0.62;
      return;
    }
    letter.dataset.struck = '';
    hit = letter.textContent === ' ' ? 0 : 1;
    column++;
    before = letter.textContent!;
    due += waitFor(rows[row]![column]?.textContent ?? '');
  }

  function place(seconds: number) {
    const letter = rows[row]?.[Math.min(column, rows[row]!.length - 1)];
    const width = letter?.offsetWidth ?? 10;
    const goal = { x: typing ? -column * width : -paper.offsetWidth / 2, y: -row * (paper.firstElementChild as HTMLElement).offsetHeight };
    const back = goal.x - carriage.x > width * 3;
    const pull = back || !typing ? 90 : 2600;
    for (const [axis, fast] of [['x', 'vx'], ['y', 'vy']] as const) {
      if (!seconds) {
        carriage[axis] = goal[axis];
        carriage[fast] = 0;
        continue;
      }
      for (let i = 0; i < 4; i++) {
        carriage[fast] += ((goal[axis] - carriage[axis]) * pull - carriage[fast] * 2 * Math.sqrt(pull) * 0.82) * (seconds / 4);
        carriage[axis] += carriage[fast] * (seconds / 4);
      }
    }
    paper.style.transform = `translate(${carriage.x.toFixed(2)}px, ${carriage.y.toFixed(2)}px)`;
    hit *= Math.exp(-26 * seconds);
    bar.style.transform = `scaleY(${hit.toFixed(3)})`;
    return Math.abs(goal.x - carriage.x) + Math.abs(goal.y - carriage.y) > 0.1 || hit > 0.01;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    if (typing) due -= seconds;
    while (typing && due <= 0) strike();
    const moving = place(seconds);
    frame = typing || moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function end() {
    typing = false;
    told(false);
  }

  function finish() {
    for (const letter of rows.flat()) letter.dataset.struck = '';
    row = rows.length - 1;
    column = rows[row]!.length;
    end();
    wake();
  }

  for (const letter of rows.flat()) letter.dataset.struck = '';
  const resized = new ResizeObserver(() => typing || place(0));
  resized.observe(root);

  return {
    finish,
    type() {
      if (calm.matches) return finish();
      for (const letter of rows.flat()) delete letter.dataset.struck;
      row = 0;
      column = 0;
      before = '';
      due = 0.95;
      typing = true;
      told(true);
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.typed {
  position: relative;
  width: 100%;
  font: 700 clamp(15px, 3.7vw, 29px) / 1.7 'Courier New', ui-monospace, monospace;
  color: var(--foreground, #14171c);
}
.typed-window {
  position: relative;
  height: 9.4em;
  overflow: hidden;
}
.typed-paper {
  position: absolute;
  top: 5.6em;
  left: 50%;
  width: max-content;
}
.typed-paper::before {
  position: absolute;
  inset: -2.4em -3em -14em;
  background: var(--card, #eef0f2);
  content: '';
}
.typed-row {
  position: relative;
  height: 1.7em;
  white-space: pre;
}
.typed-row span {
  display: inline-block;
  opacity: 0;
  transform: translateY(calc(var(--off) * var(--worn)));
}
.typed-row span[data-struck] {
  opacity: calc(1 - (1 - var(--ink)) * var(--worn));
}
.typed-guide {
  position: absolute;
  top: 7.35em;
  left: calc(50% - 1.3em);
  width: 2.6em;
  height: 0.55em;
  border: solid var(--foreground, #14171c);
  border-width: 0 3px 3px;
}
.typed-bar {
  position: absolute;
  top: 7.1em;
  left: calc(50% - 0.33em);
  width: 4px;
  height: 2.4em;
  background: var(--slate, #4c545e);
  transform: scaleY(0);
  transform-origin: 50% 100%;
}
.typed button {
  display: block;
  min-height: 46px;
  margin: 22px auto 0;
  padding: 0 22px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: 600 16px / 1 'Mona Sans', system-ui, sans-serif;
  cursor: pointer;
}
.typed button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.typed-said {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
.typed button {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.typed button:active {
  translate: 0 5px;
  transition-duration: 0s;
}
@media (hover: hover) {
  .typed button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .typed button {
    transition: none;
  }
}
`;
