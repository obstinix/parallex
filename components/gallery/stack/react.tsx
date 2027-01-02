'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function Stack({
  label,
  sheets,
  mess = 9,
  away = 130,
  stiffness = 280,
  damping = 26,
  weight = 0.14,
}: StackProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ mess, away, stiffness, damping, weight });
  const pile = useRef<ReturnType<typeof createPile>>(null);
  const [top, setTop] = useState(0);

  useEffect(() => {
    live.current = { mess, away, stiffness, damping, weight };
    pile.current?.wake();
  }, [mess, away, stiffness, damping, weight]);

  useEffect(() => {
    const made = createPile(root.current!, () => live.current, setTop);
    pile.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="pile" role="group" aria-roledescription="pile" aria-label={label} tabIndex={0}>
      <style href="stack" precedence="component">{css}</style>
      {sheets.map((sheet, index) => (
        <div key={index} className="pile-sheet" aria-hidden={index !== top}>{sheet}</div>
      ))}
      <span className="pile-said" role="status">{`${top + 1} of ${sheets.length}`}</span>
    </div>
  );
}

export type StackProps = {
  label: string;
  sheets: ReactNode[];
  mess?: number;
  away?: number;
  stiffness?: number;
  damping?: number;
  weight?: number;
};

type Settings = { mess: number; away: number; stiffness: number; damping: number; weight: number };
type Sheet = { element: HTMLElement; x: number; y: number; vx: number; vy: number; turn: number; vt: number; restX: number; restY: number; restTurn: number; going: boolean };

function createPile(root: HTMLElement, read: () => Settings, told: (top: number) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const wild = (seed: number) => ((Math.sin(seed * 127.1 + 31.7) * 43758.5) % 1 + 1) % 1 - 0.5;
  const sheets: Sheet[] = [...root.querySelectorAll<HTMLElement>('.pile-sheet')].map((element, index) => ({
    element,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    turn: 0,
    vt: 0,
    restX: wild(index + 1) * 2.4,
    restY: wild(index + 9) * 2,
    restTurn: wild(index + 21) * 2,
    going: false,
  }));
  let order = sheets.map((_, index) => index);
  let held: { sheet: Sheet; pointer: number; x: number; y: number; dx: number; dy: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  const layer = () => order.forEach((index, depth) => (sheets[index]!.element.style.zIndex = String(sheets.length - depth)));

  function settle(sheet: Sheet, seconds: number) {
    const { mess, stiffness, damping } = read();
    const goal = { x: sheet.restX * mess, y: sheet.restY * mess, turn: sheet.restTurn * mess * 0.62 };
    sheet.vx += ((goal.x - sheet.x) * stiffness - sheet.vx * damping) * seconds;
    sheet.vy += ((goal.y - sheet.y) * stiffness - sheet.vy * damping) * seconds;
    sheet.vt += ((goal.turn - sheet.turn) * stiffness * 0.8 - sheet.vt * damping * 0.9) * seconds;
    const still = Math.hypot(goal.x - sheet.x, goal.y - sheet.y) < 0.1 && Math.hypot(sheet.vx, sheet.vy) < 2 && Math.abs(goal.turn - sheet.turn) < 0.03 && Math.abs(sheet.vt) < 0.4;
    if (still || calm.matches) Object.assign(sheet, { x: goal.x, y: goal.y, turn: goal.turn, vx: 0, vy: 0, vt: 0 });
    return still || calm.matches;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    let busy = false;
    for (const sheet of sheets) {
      if (held?.sheet === sheet) {
        busy = true;
        sheet.vt += (-sheet.turn * 20 - sheet.vt * 5) * seconds;
      } else if (sheet.going) {
        busy = true;
        sheet.vx *= Math.exp(-1.6 * seconds);
        sheet.vy *= Math.exp(-1.6 * seconds);
        const clear = sheet.element.offsetWidth * 0.86 + 20;
        const tall = sheet.element.offsetHeight * 0.92 + 20;
        if (Math.abs(sheet.x) > clear || Math.abs(sheet.y) > tall || Math.hypot(sheet.vx, sheet.vy) < 260) {
          sheet.going = false;
          layer();
        }
      } else busy = !settle(sheet, seconds) || busy;
      sheet.x += sheet.vx * (held?.sheet === sheet ? 0 : seconds);
      sheet.y += sheet.vy * (held?.sheet === sheet ? 0 : seconds);
      sheet.turn += sheet.vt * seconds;
      sheet.element.style.transform = `translate(${sheet.x.toFixed(1)}px, ${sheet.y.toFixed(1)}px) rotate(${sheet.turn.toFixed(2)}deg)`;
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function under(sheet: Sheet, vx: number, vy: number) {
    const index = sheets.indexOf(sheet);
    order = [...order.filter((each) => each !== index), index];
    told(order[0]!);
    if (calm.matches) layer();
    else {
      const fast = Math.hypot(vx, vy) || 1;
      const speed = Math.max(1500, Math.min(3400, fast));
      Object.assign(sheet, { going: true, vx: (vx / fast) * speed, vy: (vy / fast) * speed });
    }
    wake();
  }

  function back() {
    const sheet = sheets[order.at(-1)!]!;
    order = [order.at(-1)!, ...order.slice(0, -1)];
    if (!calm.matches) Object.assign(sheet, { x: -root.clientWidth * 0.6, y: 30, turn: -22 });
    layer();
    told(order[0]!);
    wake();
  }

  function grab(event: PointerEvent) {
    const sheet = sheets[order[0]!]!;
    if (held || event.button !== 0 || !sheet.element.contains(event.target as Node)) return;
    root.setPointerCapture(event.pointerId);
    const box = sheet.element.getBoundingClientRect();
    held = { sheet, pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: event.clientX - box.left - box.width / 2, dy: event.clientY - box.top - box.height / 2, at: event.timeStamp };
    sheet.vx = sheet.vy = 0;
    root.toggleAttribute('data-held', true);
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { weight } = read();
    const { sheet } = held;
    const [mx, my] = [event.clientX - held.x, event.clientY - held.y];
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    sheet.x += mx;
    sheet.y += my;
    sheet.vx += (mx / seconds - sheet.vx) * 0.4;
    sheet.vy += (my / seconds - sheet.vy) * 0.4;
    sheet.vt += (held.dx * my - held.dy * mx) * weight * 0.06;
    Object.assign(held, { x: event.clientX, y: event.clientY, at: event.timeStamp });
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { sheet, at } = held;
    held = null;
    root.toggleAttribute('data-held', false);
    if (event.timeStamp - at > 70) sheet.vx = sheet.vy = 0;
    const reach = { x: sheet.x + sheet.vx * 0.12, y: sheet.y + sheet.vy * 0.12 };
    if (event.type === 'pointerup' && Math.hypot(reach.x, reach.y) > read().away) under(sheet, sheet.vx || sheet.x * 8, sheet.vy || sheet.y * 8);
    else wake();
  }

  function press(event: KeyboardEvent) {
    const top = sheets[order[0]!]!;
    if (['ArrowRight', 'ArrowDown', ' ', 'Enter'].includes(event.key)) {
      top.vt = 90;
      under(top, 1900, -300);
    } else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) back();
    else return;
    event.preventDefault();
  }

  layer();
  for (const sheet of sheets) settle(sheet, 0);
  for (const sheet of sheets) Object.assign(sheet, { x: sheet.restX * read().mess, y: sheet.restY * read().mess, turn: sheet.restTurn * read().mess * 0.62, vx: 0, vy: 0, vt: 0 });
  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  wake();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.pile {
  position: relative;
  display: grid;
  place-items: center;
  cursor: grab;
  user-select: none;
}
.pile[data-held] {
  cursor: grabbing;
}
.pile:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 18px;
  border-radius: 6px;
}
.pile-sheet {
  grid-area: 1 / 1;
  position: relative;
  touch-action: none;
}
.pile-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.pile-sheet > * {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .pile:hover .pile-sheet[aria-hidden='false'] > * {
    translate: 0 -6px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pile-sheet > * {
    transition: none;
  }
}
`;
