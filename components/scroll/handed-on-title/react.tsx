'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function HandedOnTitle({
  sections,
  from = 0.78,
  until = 0.42,
  follow = 12,
}: HandedOnTitleProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ from, until, follow });
  const relay = useRef<ReturnType<typeof createRelay>>(null);

  useEffect(() => {
    live.current = { from, until, follow };
    relay.current?.wake();
  }, [from, until, follow]);

  useEffect(() => {
    const made = createRelay(root.current!, () => live.current);
    relay.current = made;
    return () => made.stop();
  }, [sections]);

  return (
    <div ref={root} className="relay">
      <style href="handed-on-title" precedence="component">{css}</style>
      <div className="relay-title" aria-hidden="true" />
      <div className="relay-sections">
        {sections.map(({ title, body }) => (
          <section key={title} className="relay-section">
            <h2>{title}</h2>
            {body}
          </section>
        ))}
      </div>
    </div>
  );
}

export type HandedOnTitleProps = {
  sections: { title: string; body: ReactNode }[];
  from?: number;
  until?: number;
  follow?: number;
};

type Settings = { from: number; until: number; follow: number };
type Spot = { x: number; y: number; order: number };
type Thread = { first: number; spots: Spot[]; slot: HTMLElement; word: HTMLElement };

function createRelay(root: HTMLElement, read: () => Settings) {
  const board = root.querySelector<HTMLElement>('.relay-title')!;
  const sections = [...root.querySelectorAll<HTMLElement>('.relay-section')];
  const titles = sections.map((section) => section.querySelector('h2')!.textContent.split(/\s+/));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  let threads: Thread[] = [];
  let shown = -1;
  let frame = 0;
  let last = 0;

  function spin() {
    const rows = titles.map((words) => {
      const row = document.createElement('div');
      row.append(...words.flatMap((word) => [Object.assign(document.createElement('span'), { textContent: word }), ' ']));
      board.append(row);
      const spots = [...row.children].map((span, index) => ({ x: (span as HTMLElement).offsetLeft, y: (span as HTMLElement).offsetTop, order: index / words.length }));
      const high = row.offsetHeight;
      row.remove();
      return { spots, high };
    });
    board.style.height = `${Math.max(...rows.map(({ high }) => high))}px`;
    for (const { slot } of threads) slot.remove();
    threads = [];
    let open: Thread[] = [];
    titles.forEach((words, at) => {
      const pairs = at ? shared(titles[at - 1]!, words) : new Map<number, number>();
      open = words.map((text, index) => {
        const before = pairs.get(index);
        const thread = before === undefined ? begin(text, at) : open[before]!;
        thread.spots.push(rows[at]!.spots[index]!);
        return thread;
      });
    });
    board.append(...threads.map(({ slot }) => slot));
  }

  function begin(text: string, first: number) {
    const slot = document.createElement('span');
    const word = Object.assign(document.createElement('i'), { textContent: text });
    slot.className = 'relay-slot';
    slot.append(word);
    const thread = { first, spots: [], slot, word };
    threads.push(thread);
    return thread;
  }

  function wanted() {
    const { from, until } = read();
    const view = viewOf(scroller);
    let at = 0;
    for (const section of sections.slice(1)) {
      const top = (section.getBoundingClientRect().top - view.top) / view.height;
      at += Math.min(1, Math.max(0, (from - top) / Math.max(0.02, from - until)));
    }
    return at;
  }

  function show() {
    const at = Math.min(sections.length - 1, Math.floor(shown));
    const part = shown - at;
    const between = (from: number, to: number) => {
      const t = Math.min(1, Math.max(0, (part - from) / (to - from)));
      return t * t * (3 - 2 * t);
    };
    const [gone, come] = [between(0, 0.55), between(0.5, 1)];
    for (const { first, spots, slot, word } of threads) {
      const here = spots[at - first];
      const next = spots[at + 1 - first];
      const spot = here ?? next;
      const seen = Boolean(here || (next && part > 0));
      slot.style.visibility = seen ? 'visible' : 'hidden';
      if (!seen || !spot) continue;
      const later = here && next && (next.y - here.y || next.x - here.x) > 0;
      const turn = 0.12 + 0.36 * (later ? 1 - spot.order : spot.order);
      const moved = between(turn, turn + 0.42);
      const x = here && next ? here.x + (next.x - here.x) * moved : spot.x;
      const y = here && next ? here.y + (next.y - here.y) * moved : spot.y;
      const roll = here && next ? 0 : here ? -gone : 1 - come;
      slot.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      word.style.transform = roll ? `translateY(${(roll * 134).toFixed(2)}%)` : '';
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const goal = wanted();
    shown += shown < 0 || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.002) shown = goal;
    if (calm.matches) shown = Math.round(shown);
    show();
    frame = calm.matches || shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    spin();
    shown = -1;
    wake();
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  document.fonts.ready.then(() => quit.signal.aborted || lay());
  root.toggleAttribute('data-live', true);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
      for (const { slot } of threads) slot.remove();
      root.toggleAttribute('data-live', false);
    },
  };
}

function shared(before: string[], after: string[]) {
  const long = Array.from({ length: before.length + 1 }, () => new Array<number>(after.length + 1).fill(0));
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      long[i]![j] = before[i] === after[j] ? long[i + 1]![j + 1]! + 1 : Math.max(long[i + 1]![j]!, long[i]![j + 1]!);
    }
  }
  const pairs = new Map<number, number>();
  for (let i = 0, j = 0; i < before.length && j < after.length; ) {
    if (before[i] === after[j]) pairs.set(j++, i++);
    else if (long[i + 1]![j]! >= long[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const viewOf = (scroller: HTMLElement | Window) => {
  if (scroller instanceof Window) return { top: 0, height: window.innerHeight };
  const { top, height } = scroller.getBoundingClientRect();
  return { top, height };
};

const css = `
.relay {
  position: relative;
}
.relay-title {
  position: sticky;
  top: 0;
}
.relay-slot {
  position: absolute;
  top: 0;
  left: 0;
  margin-left: -0.05em;
  padding-inline: 0.05em 0.1em;
  overflow: clip;
  white-space: nowrap;
}
.relay-slot i {
  display: block;
  font-style: normal;
}
.relay[data-live] h2 {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;
