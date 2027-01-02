'use client';

import { useEffect, useRef, useState } from 'react';

export function HighlightByReading({
  text,
  pace = 205,
  breath = 420,
  hand = 0.7,
}: HighlightByReadingProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, breath, hand });
  const reader = useRef<ReturnType<typeof createReader>>(null);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    live.current = { pace, breath, hand };
    reader.current?.draw();
  }, [pace, breath, hand]);

  useEffect(() => {
    const made = createReader(root.current!, () => live.current, setReading);
    reader.current = made;
    return () => made.stop();
  }, [text]);

  return (
    <div ref={root} className="reading">
      <style href="highlight-by-reading" precedence="component">{css}</style>
      <div className="reading-page">
        <div className="reading-marks" aria-hidden="true" />
        <p>
          {text.split(' ').map((word, index) => (
            <span key={index}>{word} </span>
          ))}
        </p>
      </div>
      <button type="button" onClick={() => reader.current?.toggle()}>{reading ? 'Wait' : 'Read with me'}</button>
    </div>
  );
}

export type HighlightByReadingProps = {
  text: string;
  pace?: number;
  breath?: number;
  hand?: number;
};

type Settings = { pace: number; breath: number; hand: number };

function createReader(root: HTMLElement, read: () => Settings, told: (reading: boolean) => void) {
  const page = root.querySelector<HTMLElement>('.reading-page')!;
  const marks = root.querySelector<HTMLElement>('.reading-marks')!;
  const button = root.querySelector('button')!;
  const words = [...root.querySelectorAll<HTMLElement>('p span')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let lines: { mark: HTMLElement; words: { element: HTMLElement; left: number; right: number; index: number }[] }[] = [];
  let at = 0;
  let shown = 0;
  let reading = false;
  let frame = 0;
  let last = 0;

  function lay() {
    lines = [];
    marks.replaceChildren();
    const box = page.getBoundingClientRect();
    words.forEach((element, index) => {
      const own = element.getClientRects()[0]!;
      const top = own.top - box.top;
      const before = lines.at(-1);
      const place = { element, left: own.left - box.left, right: own.right - box.left, index };
      if (before && Number(before.mark.dataset.top) > top - own.height / 2) return before.words.push(place);
      const mark = document.createElement('i');
      const wild = (seed: number) => ((Math.sin((lines.length + 1) * seed) + 1) / 2) * read().hand;
      mark.dataset.top = String(top);
      Object.assign(mark.style, { top: `${top + own.height * 0.06}px`, left: `${place.left - 6}px`, height: `${own.height * 0.9}px`, rotate: `${(wild(12.9) - read().hand / 2) * 0.9}deg` });
      mark.style.borderRadius = `${3 + wild(4.1) * 9}px ${3 + wild(7.7) * 14}px ${3 + wild(2.3) * 12}px ${3 + wild(9.1) * 8}px`;
      marks.append(mark);
      lines.push({ mark, words: [place] });
    });
    draw();
  }

  const beats = (word: string) => Math.max(1, word.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g)?.length ?? 1);

  function timeOf(index: number) {
    const { pace, breath } = read();
    const word = words[index]!.textContent!.trim();
    const pause = /[.!?]$/.test(word) ? breath : /[,;:]$/.test(word) ? breath * 0.45 : 0;
    return ((60 / pace) * (0.38 + beats(word) * 0.41) * 1000 + pause) / 1000;
  }

  function draw() {
    for (const { mark, words: own } of lines) {
      const [first, end] = [own[0]!, own.at(-1)!];
      const on = own.find((word) => shown < word.index + 1);
      const reach = shown <= first.index ? 0 : on ? on.left + (on.right - on.left) * Math.max(0, shown - on.index) : end.right;
      mark.style.width = `${Math.max(0, reach - first.left + (reach ? 6 : 0))}px`;
      mark.style.opacity = reach ? '1' : '0';
    }
    words.forEach((word, index) => {
      word.toggleAttribute('data-read', shown >= index + 0.98);
      const part = shown > index && shown < index + 0.98;
      word.toggleAttribute('data-part', part);
      if (part) word.style.setProperty('--part', `${((shown - index) * 100).toFixed(1)}%`);
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    if (reading) {
      at += seconds / timeOf(Math.min(words.length - 1, Math.floor(at)));
      if (at >= words.length) {
        at = words.length;
        halt();
      }
    }
    const goal = reading ? Math.floor(at) + Math.min(1, (at % 1) * 1.25) : at;
    const far = goal - shown;
    shown = calm.matches ? Math.ceil(goal) : shown + far * (1 - Math.exp(-(Math.abs(far) > 1.5 ? 9 : 22) * seconds));
    if (!reading && Math.abs(goal - shown) < 0.004) shown = goal;
    draw();
    frame = reading || shown !== goal ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function halt() {
    reading = false;
    told(false);
  }

  function go(index: number) {
    at = Math.min(words.length, Math.max(0, index));
    wake();
  }

  function press(event: KeyboardEvent) {
    const now = Math.floor(at + 0.001);
    const starts = [0, ...words.flatMap((word, index) => (/[.!?]\s*$/.test(word.textContent!) ? [index + 1] : []))];
    const moves: Record<string, number> = {
      ArrowRight: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: starts.find((each) => each > now) ?? words.length,
      ArrowUp: starts.findLast((each) => each < now) ?? 0,
      Home: 0,
      End: words.length,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }

  page.addEventListener(
    'click',
    (event) => {
      const index = words.indexOf(event.target as HTMLElement);
      if (index >= 0) go(index + 1);
    },
    { signal: quit.signal },
  );
  button.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(page);
  document.fonts.ready.then(() => !quit.signal.aborted && lay());

  return {
    draw: lay,
    toggle() {
      if (reading) return halt();
      if (at >= words.length) at = shown = 0;
      reading = true;
      told(true);
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.reading-page {
  position: relative;
}
.reading p {
  position: relative;
  margin: 0;
}
.reading p span {
  cursor: pointer;
}
.reading p span[data-read] {
  color: #14171c;
}
.reading p span[data-part] {
  background: linear-gradient(90deg, #14171c var(--part), var(--foreground, #14171c) 0) text;
  color: transparent;
}
.reading-marks i {
  position: absolute;
  width: 0;
  background: var(--straw, #c9973a);
  transform-origin: 0 50%;
}
.reading button {
  min-height: 48px;
  margin-top: 28px;
  padding: 0 22px;
  border: 0;
  border-radius: 12px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1;
  cursor: pointer;
}
.reading button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.reading button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.reading button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .reading button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .reading button {
    transition: none;
  }
}
`;
