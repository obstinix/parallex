'use client';

import { useEffect, useRef, useState } from 'react';

export function Scramble({
  words,
  stiffness = 130,
  damping = 15,
  hop = 10,
  apart = 0.018,
}: ScrambleProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ stiffness, damping, hop, apart });
  const mixer = useRef<ReturnType<typeof createMixer>>(null);
  const [at, setAt] = useState(0);
  const list = words.join(' ');

  useEffect(() => {
    live.current = { stiffness, damping, hop, apart };
  });

  useEffect(() => {
    const made = createMixer(root.current!, () => live.current);
    mixer.current = made;
    return () => made.stop();
  }, [list]);

  useEffect(() => mixer.current?.spell(at), [at, list]);

  return (
    <button
      ref={root}
      type="button"
      className="scramble"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setAt(1)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setAt(0)}
      onClick={(event) => (event.nativeEvent as PointerEvent).pointerType !== 'mouse' && setAt((at + 1) % words.length)}
    >
      <style href="scramble" precedence="component">{css}</style>
      <span className="scramble-said" aria-live="polite">{words[at]}</span>
      {words.map((word) => (
        <span key={word} className="scramble-ghost" aria-hidden="true">
          {[...word].map((letter, index) => (
            <span key={index}>{letter}</span>
          ))}
        </span>
      ))}
      <span className="scramble-letters" aria-hidden="true">
        {[...words[0]!].map((letter, index) => (
          <span key={index}>{letter}</span>
        ))}
      </span>
    </button>
  );
}

export type ScrambleProps = {
  words: string[];
  stiffness?: number;
  damping?: number;
  hop?: number;
  apart?: number;
};

type Settings = { stiffness: number; damping: number; hop: number; apart: number };
type Letter = { element: HTMLElement; sign: string; goal: number; x: number; vx: number; y: number; vy: number; wait: number; kick: number };

function createMixer(root: HTMLElement, read: () => Settings) {
  const ghosts = [...root.querySelectorAll<HTMLElement>('.scramble-ghost')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const letters: Letter[] = [...root.querySelectorAll<HTMLElement>('.scramble-letters span')].map((element, index) => {
    const x = (ghosts[0]!.children[index] as HTMLElement).offsetLeft;
    return { element, sign: element.textContent!, goal: x, x, vx: 0, y: 0, vy: 0, wait: 0, kick: 0 };
  });
  let at = 0;
  let frame = 0;
  let last = 0;

  function aim(jump = false) {
    const { hop, apart } = read();
    const places = [...ghosts[at]!.children].map((each) => ({ sign: each.textContent, x: (each as HTMLElement).offsetLeft }));
    const size = Number.parseFloat(getComputedStyle(root).fontSize);
    const free = [...letters].sort((a, b) => a.x - b.x);
    for (const place of places) {
      const same = free.filter((letter) => letter.sign === place.sign);
      const letter = same.reduce((best, each) => (Math.abs(each.x - place.x) < Math.abs(best.x - place.x) ? each : best), same[0]!);
      free.splice(free.indexOf(letter), 1);
      const far = place.x - letter.x;
      letter.goal = place.x;
      letter.wait = (Math.abs(far) / size) * apart;
      letter.kick = Math.abs(far) < 2 ? 0 : -Math.sign(far) * hop * size * Math.sqrt(Math.min(4, Math.abs(far) / size)) * 0.62;
      if (jump || calm.matches) Object.assign(letter, { x: place.x, vx: 0, y: 0, vy: 0, wait: 0, kick: 0 });
    }
    show();
  }

  function show() {
    for (const { element, x, y } of letters) element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const letter of letters) {
      if (letter.wait > 0) {
        letter.wait -= seconds;
        busy = true;
        continue;
      }
      letter.vy += letter.kick;
      letter.kick = 0;
      letter.vx += ((letter.goal - letter.x) * stiffness - letter.vx * damping) * seconds;
      letter.vy += (-letter.y * stiffness * 1.35 - letter.vy * damping * 1.1) * seconds;
      letter.x += letter.vx * seconds;
      letter.y += letter.vy * seconds;
      if (Math.abs(letter.goal - letter.x) + Math.abs(letter.y) < 0.1 && Math.abs(letter.vx) + Math.abs(letter.vy) < 3) Object.assign(letter, { x: letter.goal, y: 0, vx: 0, vy: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  const resized = new ResizeObserver(() => aim(!frame));
  resized.observe(root);
  document.fonts.ready.then(() => root.isConnected && aim(!frame));

  return {
    spell(next: number) {
      const jump = next === at;
      at = next;
      aim(jump && !frame);
      if (frame || jump) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.scramble {
  position: relative;
  display: inline-grid;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-kerning: none;
  letter-spacing: inherit;
  text-align: left;
  cursor: pointer;
}
.scramble:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.scramble-ghost {
  position: relative;
  grid-area: 1 / 1;
  justify-self: start;
  visibility: hidden;
  white-space: pre;
}
.scramble-ghost span {
  display: inline-block;
}
.scramble-letters {
  position: absolute;
  inset: 0;
  contain: layout;
}
.scramble-letters span {
  position: absolute;
  top: 0;
  left: 0;
  white-space: pre;
}
.scramble-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;
