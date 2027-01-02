'use client';

import { useEffect, useRef, useState } from 'react';

export function SafeTriangleMenu({
  children,
  items,
  onPick,
  patience = 320,
  reveal = 0.16,
  stiffness = 420,
  damping = 30,
}: SafeTriangleMenuProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ patience, reveal, stiffness, damping });
  const told = useRef(onPick);
  const guide = useRef<ReturnType<typeof createGuide>>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<string | null>(null);

  useEffect(() => {
    live.current = { patience, reveal, stiffness, damping };
    told.current = onPick;
  });

  useEffect(() => {
    const made = createGuide(root.current!, () => live.current, {
      open: setOpen,
      branch: setAt,
      pick: (path) => told.current(path),
    });
    guide.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => guide.current?.sync(open, at), [open, at]);

  return (
    <div ref={root} className="weather" data-open={open || undefined}>
      <style href="safe-triangle-menu" precedence="component">{css}</style>
      <button type="button" className="weather-button" aria-haspopup="menu" aria-expanded={open}>{children}</button>
      <div className="weather-menu" role="menu" hidden={!open}>
        {items.map(({ name, items: more }) => (
          <div key={name} className="weather-row" role="none">
            <button type="button" role="menuitem" tabIndex={-1} data-name={name} aria-haspopup={more ? 'menu' : undefined} aria-expanded={more ? at === name : undefined}>{name}</button>
            {more && (
              <div className="weather-menu" role="menu" aria-label={name} hidden={at !== name}>
                {more.map((each) => (
                  <button key={each} type="button" role="menuitem" tabIndex={-1} data-name={each}>{each}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <svg className="weather-safe" aria-hidden="true">
        <path />
      </svg>
    </div>
  );
}

export type SafeTriangleMenuProps = {
  children: string;
  items: { name: string; items?: string[] }[];
  onPick: (path: string[]) => void;
  patience?: number;
  reveal?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { patience: number; reveal: number; stiffness: number; damping: number };
type Calls = { open: (open: boolean) => void; branch: (name: string | null) => void; pick: (path: string[]) => void };

function createGuide(root: HTMLElement, read: () => Settings, calls: Calls) {
  const button = root.querySelector<HTMLElement>('.weather-button')!;
  const menu = root.querySelector<HTMLElement>('.weather-menu')!;
  const wedge = root.querySelector<SVGPathElement>('.weather-safe path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const grown = new Map<HTMLElement, { at: number; speed: number }>();
  let open = false;
  let branch: string | null = null;
  let tip = { x: 0, y: 0 };
  let strayed: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  const rowOf = (name: string | null) => [...menu.querySelectorAll<HTMLElement>(':scope > .weather-row')].find((row) => row.firstElementChild!.getAttribute('data-name') === name);
  const subOf = (name: string | null) => rowOf(name)?.querySelector<HTMLElement>('.weather-menu') ?? null;
  const itemsOf = (within: HTMLElement) => [...within.querySelectorAll<HTMLElement>(within === menu ? ':scope > .weather-row > button' : ':scope > button')];

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const [element, each] of grown) {
      each.speed += ((1 - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (calm.matches || (Math.abs(1 - each.at) < 0.002 && Math.abs(each.speed) < 0.04)) {
        grown.delete(element);
        element.style.transform = '';
      } else {
        busy = true;
        element.style.transform = `scale(${(0.6 + each.at * 0.4).toFixed(4)})`;
      }
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function grow(element: HTMLElement | null) {
    if (!element) return;
    grown.set(element, { at: 0, speed: 0 });
    element.style.transform = 'scale(0.6)';
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function fit(sub: HTMLElement | null) {
    if (!sub) return;
    sub.toggleAttribute('data-below', false);
    sub.toggleAttribute('data-left', false);
    sub.style.top = '';
    const box = sub.getBoundingClientRect();
    const wide = sub.offsetWidth;
    const row = sub.parentElement!.getBoundingClientRect();
    if (row.right + wide + 8 > innerWidth) {
      if (row.left - wide - 8 > 0) sub.toggleAttribute('data-left', true);
      else sub.toggleAttribute('data-below', true);
    }
    const over = row.top + sub.offsetHeight + 8 - innerHeight;
    if (over > 0 && !sub.hasAttribute('data-below')) sub.style.top = `${-Math.min(over, row.top + box.height)}px`;
  }

  function corners() {
    const sub = subOf(branch);
    if (!sub || sub.hidden || sub.hasAttribute('data-below')) return null;
    const box = sub.getBoundingClientRect();
    const x = sub.hasAttribute('data-left') ? box.right : box.left;
    return [{ x, y: box.top - 10 }, { x, y: box.bottom + 10 }] as const;
  }

  function safe(x: number, y: number) {
    const ends = corners();
    if (!ends) return false;
    const [a, b] = ends;
    const side = (p: { x: number; y: number }, q: { x: number; y: number }) => (x - q.x) * (p.y - q.y) - (p.x - q.x) * (y - q.y);
    const signs = [side(tip, a), side(a, b), side(b, tip)];
    return signs.every((sign) => sign >= 0) || signs.every((sign) => sign <= 0);
  }

  function draw() {
    const ends = corners();
    const { reveal } = read();
    wedge.style.opacity = String(reveal);
    if (!ends || reveal < 0.02) return wedge.setAttribute('d', '');
    const mine = root.getBoundingClientRect();
    const at = ({ x, y }: { x: number; y: number }) => `${(x - mine.left).toFixed(1)} ${(y - mine.top).toFixed(1)}`;
    wedge.setAttribute('d', `M${at(tip)}L${at(ends[0])}L${at(ends[1])}Z`);
  }

  function cramped() {
    const box = menu.getBoundingClientRect();
    return box.right + 200 > innerWidth && box.left < 200;
  }

  function enter(name: string) {
    clearTimeout(strayed);
    if (cramped()) return;
    calls.branch(subOf(name) ? name : null);
  }

  function move(event: PointerEvent) {
    if (!open || event.pointerType !== 'mouse') return;
    const over = (event.target as HTMLElement).closest<HTMLElement>('button');
    const main = over?.parentElement?.classList.contains('weather-row') ? over : null;
    const inside = (event.target as HTMLElement).closest('.weather-menu .weather-menu');
    clearTimeout(strayed);
    if (inside) {
      wedge.setAttribute('d', '');
      over?.focus({ preventScroll: true });
      return;
    }
    if (!main) return;
    const name = main.dataset.name!;
    if (name === branch || !branch) {
      tip = { x: event.clientX, y: event.clientY };
      main.focus({ preventScroll: true });
      if (name !== branch) enter(name);
      return draw();
    }
    if (safe(event.clientX, event.clientY)) {
      strayed = setTimeout(() => {
        main.focus({ preventScroll: true });
        enter(name);
      }, read().patience);
      return;
    }
    tip = { x: event.clientX, y: event.clientY };
    main.focus({ preventScroll: true });
    enter(name);
  }

  function pick(item: HTMLElement) {
    const sub = item.closest<HTMLElement>('.weather-menu .weather-menu');
    const name = item.dataset.name!;
    if (!sub && subOf(name)) return calls.branch(branch === name && cramped() ? null : name);
    calls.pick(sub ? [branch!, name] : [name]);
    shut();
  }

  function shut() {
    calls.open(false);
    calls.branch(null);
    button.focus({ preventScroll: true });
  }

  function press(event: KeyboardEvent) {
    const item = event.target as HTMLElement;
    if (item === button) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      calls.open(true);
      wanted = event.key === 'ArrowUp' ? -1 : 0;
      return;
    }
    const sub = item.closest<HTMLElement>('.weather-menu .weather-menu');
    const all = itemsOf(sub ?? menu);
    const at = all.indexOf(item);
    const go = (index: number) => all[(index + all.length) % all.length]!.focus({ preventScroll: true });
    const moves: Record<string, () => void> = {
      ArrowDown: () => go(at + 1),
      ArrowUp: () => go(at - 1),
      Home: () => go(0),
      End: () => go(-1),
      ArrowRight: () => {
        if (sub || !subOf(item.dataset.name!)) return;
        into = true;
        if (branch === item.dataset.name) into = (subOf(branch)!.querySelector('button')!.focus(), false);
        else calls.branch(item.dataset.name!);
      },
      ArrowLeft: () => {
        if (!sub) return;
        rowOf(branch)!.querySelector('button')!.focus();
        calls.branch(null);
      },
      Escape: () => {
        if (!sub) return shut();
        rowOf(branch)!.querySelector('button')!.focus();
        calls.branch(null);
      },
      Tab: () => shut(),
      Enter: () => {
        if (!sub && subOf(item.dataset.name!)) moves.ArrowRight!();
        else pick(item);
      },
    };
    moves[' '] = moves.Enter!;
    if (moves[event.key]) {
      if (event.key !== 'Tab') event.preventDefault();
      moves[event.key]!();
    } else if (event.key.length === 1) all.slice(at + 1).concat(all).find((each) => each.dataset.name!.toLowerCase().startsWith(event.key.toLowerCase()))?.focus({ preventScroll: true });
  }

  let wanted: number | null = null;
  let into = false;

  button.addEventListener('click', () => {
    if (!open) wanted = 0;
    calls.open(!open);
    calls.branch(null);
  }, { signal: quit.signal });
  root.addEventListener('pointermove', move, { signal: quit.signal });
  root.addEventListener('pointerleave', () => clearTimeout(strayed), { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  menu.addEventListener('click', (event) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (item) pick(item);
  }, { signal: quit.signal });
  document.addEventListener('pointerdown', (event) => {
    if (!open || root.contains(event.target as Node)) return;
    calls.open(false);
    calls.branch(null);
  }, { signal: quit.signal });

  return {
    sync(nowOpen: boolean, nowBranch: string | null) {
      if (nowOpen !== open) {
        open = nowOpen;
        if (open) grow(menu);
        if (open && wanted !== null) itemsOf(menu).at(wanted)!.focus({ preventScroll: true });
        wanted = null;
      }
      if (nowBranch !== branch) {
        branch = nowBranch;
        const sub = subOf(branch);
        fit(sub);
        grow(sub);
        if (into && sub) sub.querySelector('button')!.focus({ preventScroll: true });
        into = false;
      }
      draw();
    },
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(strayed);
      quit.abort();
    },
  };
}

const css = `
.weather {
  position: relative;
  width: max-content;
}
.weather-button {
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
.weather-button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.weather-menu {
  position: absolute;
  z-index: 1;
  top: calc(100% + 8px);
  left: 0;
  box-sizing: border-box;
  width: max-content;
  min-width: 190px;
  padding: 7px;
  border: 2px solid var(--foreground, #14171c);
  border-radius: 20px;
  background: var(--card, #eef0f2);
  transform-origin: 20px 0;
}
.weather-menu[hidden] {
  display: none;
}
.weather-row {
  position: relative;
}
.weather-row > .weather-menu {
  z-index: 3;
  top: -9px;
  left: calc(100% + 3px);
  transform-origin: 0 30px;
}
.weather-row > .weather-menu[data-left] {
  right: calc(100% + 3px);
  left: auto;
  transform-origin: 100% 30px;
}
.weather-row > .weather-menu[data-below] {
  position: static;
  width: auto;
  min-width: 0;
  margin: 3px 0 5px 16px;
  padding: 0 0 0 4px;
  border-width: 0 0 0 2px;
  border-radius: 0;
  transform-origin: 20px 0;
}
.weather-menu button[role] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 26px;
  width: 100%;
  min-height: 46px;
  padding: 0 16px;
  border: 0;
  border-radius: 13px;
  background: none;
  color: var(--foreground, #14171c);
  font: inherit;
  font-size: 18px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.weather-menu button[aria-haspopup]::after {
  width: 8px;
  height: 8px;
  border: solid;
  border-width: 2.4px 2.4px 0 0;
  content: '';
  rotate: 45deg;
}
.weather-menu button[role]:focus,
.weather-menu button[aria-expanded='true'] {
  outline: none;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
}
.weather-safe {
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  overflow: visible;
  pointer-events: none;
}
.weather-safe path {
  fill: var(--peacock, #1d4e9e);
}
.weather-button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.weather-button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .weather-button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .weather-button {
    transition: none;
  }
}
`;
