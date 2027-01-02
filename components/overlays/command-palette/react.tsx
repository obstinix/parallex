'use client';

import { useEffect, useId, useRef } from 'react';

export function CommandPalette({
  children,
  label,
  commands,
  onRun,
  row = 52,
  most = 6,
  stiffness = 340,
  damping = 30,
}: CommandPaletteProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ row, most, stiffness, damping });
  const told = useRef(onRun);
  const name = useId();

  useEffect(() => {
    live.current = { row, most, stiffness, damping };
    told.current = onRun;
  });

  useEffect(() => {
    const made = createPalette(root.current!, () => live.current, (command) => told.current(command));
    return () => made.stop();
  }, [commands]);

  return (
    <div ref={root} className="palette">
      <style href="command-palette" precedence="component">{css}</style>
      <button type="button" className="palette-open" aria-haspopup="dialog">{children}</button>
      <dialog className="palette-box" aria-label={label}>
        <input type="text" role="combobox" aria-expanded="true" aria-controls={`${name}-list`} aria-autocomplete="list" aria-label={label} placeholder={label} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <div className="palette-room">
          <ul id={`${name}-list`} role="listbox" aria-label={label}>
            {commands.map((command, index) => (
              <li key={command} id={`${name}-${index}`} role="option" aria-selected="false" aria-label={command}>
                {[...command].map((letter, at) => (
                  <span key={at} aria-hidden="true">{letter}</span>
                ))}
              </li>
            ))}
          </ul>
          <p className="palette-none" role="status" />
        </div>
      </dialog>
    </div>
  );
}

export type CommandPaletteProps = {
  children: string;
  label: string;
  commands: string[];
  onRun: (command: string) => void;
  row?: number;
  most?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { row: number; most: number; stiffness: number; damping: number };
type Row = { element: HTMLElement; name: string; letters: HTMLElement[]; y: number; speed: number; goal: number; seen: number; here: boolean };

function match(words: string, name: string) {
  const low = name.toLowerCase();
  const hits: number[] = [];
  let score = 0;
  let from = 0;
  for (const letter of words.toLowerCase().replace(/\s+/g, ' ').trim()) {
    const starts = low.indexOf(` ${letter}`, Math.max(0, from - 1)) + 1;
    const next = low.indexOf(letter, from);
    if (next < 0) return null;
    const at = next !== from && starts > from && !low.startsWith(words.toLowerCase().trim().slice(hits.length), next) ? starts : next;
    score += at === from && hits.length ? 6 : at === 0 || low[at - 1] === ' ' ? 4 : 1;
    score -= Math.min(3, (at - from) * 0.15);
    hits.push(at);
    from = at + 1;
  }
  return { hits, score };
}

function createPalette(root: HTMLElement, read: () => Settings, run: (command: string) => void) {
  const opener = root.querySelector<HTMLElement>('.palette-open')!;
  const dialog = root.querySelector('dialog')!;
  const input = root.querySelector('input')!;
  const room = root.querySelector<HTMLElement>('.palette-room')!;
  const list = root.querySelector<HTMLElement>('ul')!;
  const none = root.querySelector<HTMLElement>('.palette-none')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const rows: Row[] = [...list.querySelectorAll<HTMLElement>('li')].map((element) => ({ element, name: element.ariaLabel!, letters: [...element.children] as HTMLElement[], y: 0, speed: 0, goal: 0, seen: 1, here: true }));
  const tall = { at: 0, speed: 0, goal: 0 };
  const rise = { at: 1, speed: 0 };
  const mark = { at: 0, speed: 0, goal: 0 };
  let found = [...rows];
  let at = 0;
  let frame = 0;
  let last = 0;

  function show() {
    const { row } = read();
    for (const { element, y, seen } of rows) {
      element.style.transform = `translateY(${y.toFixed(1)}px)`;
      element.style.opacity = seen.toFixed(3);
      element.style.visibility = seen > 0.01 ? '' : 'hidden';
      element.style.height = `${row}px`;
    }
    room.style.height = `${Math.max(0, tall.at).toFixed(1)}px`;
    list.style.setProperty('--mark', `${mark.at.toFixed(1)}px`);
    list.style.setProperty('--row', `${row}px`);
    list.style.height = `${found.length * row}px`;
    dialog.style.transform = rise.at > 0.999 && !rise.speed ? '' : `scale(${(0.9 + rise.at * 0.1).toFixed(4)}) translateY(${((1 - rise.at) * -18).toFixed(1)}px)`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    const pull = (spring: { at: number; speed: number }, goal: number, close: number, haste = 1) => {
      spring.speed += ((goal - spring.at) * stiffness * haste * haste - spring.speed * damping * haste) * seconds;
      spring.at += spring.speed * seconds;
      if (calm.matches || (Math.abs(goal - spring.at) < close && Math.abs(spring.speed) < close * 20)) Object.assign(spring, { at: goal, speed: 0 });
      else busy = true;
    };
    for (const each of rows) {
      const spring = { at: each.y, speed: each.speed };
      pull(spring, each.goal, 0.2);
      [each.y, each.speed] = [spring.at, spring.speed];
      const light = each.here ? 1 : 0;
      each.seen += (light - each.seen) * (1 - Math.exp(-22 * seconds));
      if (calm.matches || Math.abs(light - each.seen) < 0.01) each.seen = light;
      else busy = true;
    }
    pull(tall, tall.goal, 0.3);
    pull(mark, mark.goal, 0.2, 2.2);
    pull(rise, 1, 0.001);
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function choose(next: number) {
    const { row } = read();
    at = found.length ? (next + found.length) % found.length : 0;
    for (const each of rows) each.element.ariaSelected = String(each === found[at]);
    input.setAttribute('aria-activedescendant', found[at]?.element.id ?? '');
    mark.goal = at * row;
    list.toggleAttribute('data-none', !found.length);
    if (at * row < room.scrollTop) room.scrollTop = at * row;
    else if ((at + 1) * row > room.scrollTop + tall.goal) room.scrollTop = (at + 1) * row - tall.goal;
    wake();
  }

  function search() {
    const { row, most } = read();
    const words = input.value.trim();
    const scored = rows.map((each, index) => ({ each, index, hit: match(words, each.name) }));
    found = scored
      .filter(({ hit }) => hit)
      .sort((a, b) => (words ? b.hit!.score - a.hit!.score : 0) || a.index - b.index)
      .map(({ each }) => each);
    for (const { each, hit } of scored) {
      each.here = Boolean(hit);
      if (hit) {
        const place = found.indexOf(each) * row;
        if (each.seen < 0.05) Object.assign(each, { y: place + 14, speed: 0 });
        each.goal = place;
      }
      each.letters.forEach((letter, index) => letter.toggleAttribute('data-hit', Boolean(words) && Boolean(hit?.hits.includes(index))));
      each.element.ariaHidden = hit ? null : 'true';
    }
    none.textContent = found.length ? '' : `Nobody has ever wanted to ${words.toLowerCase()} here.`;
    tall.goal = Math.max(found.length ? 0 : row * 1.6, Math.min(found.length, most) * row);
    choose(0);
  }

  function open() {
    if (dialog.open) return;
    input.value = '';
    dialog.showModal();
    input.focus();
    search();
    for (const each of rows) Object.assign(each, { y: each.goal, speed: 0, seen: 1 });
    Object.assign(mark, { at: 0, speed: 0 });
    Object.assign(tall, { at: tall.goal, speed: 0 });
    Object.assign(rise, { at: calm.matches ? 1 : 0, speed: 0 });
    room.scrollTop = 0;
    show();
    wake();
  }

  function go(row?: Row) {
    if (!row) return;
    dialog.close();
    run(row.name);
  }

  input.addEventListener('input', search, { signal: quit.signal });
  dialog.addEventListener('keydown', (event) => {
    const moves: Record<string, () => void> = { ArrowDown: () => choose(at + 1), ArrowUp: () => choose(at - 1), Enter: () => go(found[at]) };
    if (!moves[event.key] || event.isComposing) return;
    event.preventDefault();
    moves[event.key]!();
  }, { signal: quit.signal });
  list.addEventListener('pointermove', (event) => {
    const over = found.findIndex(({ element }) => element.contains(event.target as Node));
    if (over >= 0 && over !== at) choose(over);
  }, { signal: quit.signal });
  list.addEventListener('click', (event) => go(found.find(({ element }) => element.contains(event.target as Node))), { signal: quit.signal });
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close(), { signal: quit.signal });
  opener.addEventListener('click', open, { signal: quit.signal });
  document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  }, { signal: quit.signal });

  return {
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
      if (dialog.open) dialog.close();
    },
  };
}

const css = `
.palette-open {
  min-height: 54px;
  padding: 0 28px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}
.palette-open:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.palette-box {
  top: 9vh;
  box-sizing: border-box;
  width: min(540px, calc(100vw - 28px));
  margin: 0 auto;
  padding: 0;
  overflow: hidden;
  border: 2px solid var(--foreground, #14171c);
  border-radius: 24px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  transform-origin: 50% 0;
}
.palette-box::backdrop {
  background: color-mix(in srgb, var(--background, #dde1e5) 72%, transparent);
}
.palette-box input {
  box-sizing: border-box;
  width: 100%;
  height: 72px;
  padding: 0 26px;
  border: 0;
  border-bottom: 2px solid var(--foreground, #14171c);
  background: none;
  color: inherit;
  font: inherit;
  font-size: 23px;
  font-weight: 500;
  outline: none;
}
.palette-box input::placeholder {
  color: var(--slate, #4c545e);
  opacity: 1;
}
.palette-room {
  position: relative;
  overflow: hidden auto;
  scrollbar-width: none;
}
.palette-box ul {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}
.palette-box ul::before {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: var(--row, 52px);
  background: var(--foreground, #14171c);
  transform: translateY(var(--mark, 0));
  content: '';
}
.palette-box ul[data-none]::before {
  content: none;
}
.palette-box li {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  padding: 0 26px;
  font-size: 20px;
  white-space: pre;
  cursor: pointer;
}
.palette-box li[aria-selected='true'] {
  color: var(--card, #eef0f2);
}
.palette-box li span {
  font-weight: 400;
  transition: font-weight 180ms;
}
.palette-box li span[data-hit] {
  font-weight: 850;
}
.palette-none {
  position: absolute;
  top: 24px;
  left: 26px;
  margin: 0;
  font-size: 18px;
}
.palette-open {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.palette-open:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .palette-open:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .palette-box li span {
    transition: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .palette-open {
    transition: none;
  }
}
`;
