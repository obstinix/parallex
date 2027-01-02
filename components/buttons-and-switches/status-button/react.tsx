'use client';

import { useEffect, useRef, useState } from 'react';

export function StatusButton({
  children,
  run,
  stay = 2.6,
  roll = 260,
  stiffness = 240,
  damping = 22,
}: StatusButtonProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ stay, roll, stiffness, damping });
  const calls = useRef({ run, children });
  const [said, setSaid] = useState('');

  useEffect(() => {
    live.current = { stay, roll, stiffness, damping };
    calls.current = { run, children };
  });

  useEffect(() => {
    const made = createStatus(root.current!, () => live.current, () => calls.current.children, (say) => calls.current.run(say), setSaid);
    return () => made.stop();
  }, []);

  return (
    <>
      <style href="status-button" precedence="component">{css}</style>
      <button ref={root} type="button" className="status">
        <span className="status-window">
          <span className="status-word">{children}</span>
        </span>
      </button>
      <span className="status-said" role="status">{said}</span>
    </>
  );
}

export type StatusButtonProps = {
  children: string;
  run: (say: (words: string) => void) => Promise<string>;
  stay?: number;
  roll?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { stay: number; roll: number; stiffness: number; damping: number };

function createStatus(root: HTMLButtonElement, read: () => Settings, rest: () => string, run: (say: (words: string) => void) => Promise<string>, tell: (words: string) => void) {
  const view = root.querySelector<HTMLElement>('.status-window')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const first = view.firstElementChild as HTMLElement;
  const width = { at: first.offsetWidth, speed: 0, goal: first.offsetWidth };
  const shake = { at: 0, speed: 0 };
  let words = [{ element: first, at: 0, speed: 0, goal: 0 }];
  let waiting: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  function show() {
    for (const { element, at } of words) element.style.transform = at ? `translate(-50%, ${(at * 100).toFixed(1)}%)` : '';
    view.style.width = `${Math.max(0, width.at).toFixed(1)}px`;
    root.style.transform = shake.at ? `translateX(${shake.at.toFixed(1)}px)` : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { roll, stiffness, damping } = read();
    let busy = false;
    for (const word of words) {
      word.speed += ((word.goal - word.at) * roll - word.speed * Math.sqrt(roll) * 1.7) * seconds;
      word.at += word.speed * seconds;
      if (Math.abs(word.goal - word.at) < 0.002 && Math.abs(word.speed) < 0.02) Object.assign(word, { at: word.goal, speed: 0 });
      else busy = true;
    }
    width.speed += ((width.goal - width.at) * stiffness - width.speed * damping) * seconds;
    width.at += width.speed * seconds;
    if (Math.abs(width.goal - width.at) < 0.2 && Math.abs(width.speed) < 3) Object.assign(width, { at: width.goal, speed: 0 });
    else busy = true;
    shake.speed += (-shake.at * 900 - shake.speed * 9) * seconds;
    shake.at += shake.speed * seconds;
    if (Math.abs(shake.at) < 0.2 && Math.abs(shake.speed) < 8) Object.assign(shake, { at: 0, speed: 0 });
    else busy = true;
    for (const gone of words.filter((word) => word.goal === -1.2 && word.at === -1.2)) gone.element.remove();
    words = words.filter(({ element }) => element.isConnected);
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function say(text: string) {
    if (quit.signal.aborted || words.at(-1)!.element.textContent === text) return;
    const element = Object.assign(document.createElement('span'), { className: 'status-word', textContent: text });
    view.append(element);
    width.goal = element.offsetWidth;
    for (const word of words) {
      word.goal = -1.2;
      word.element.ariaHidden = 'true';
    }
    words.push({ element, at: 1.2, speed: 0, goal: 0 });
    if (calm.matches) {
      for (const word of words.splice(0, words.length - 1)) word.element.remove();
      words[0]!.at = 0;
      width.at = width.goal;
      return show();
    }
    show();
    wake();
  }

  async function press() {
    if (root.dataset.state) return;
    root.dataset.state = 'busy';
    root.ariaDisabled = 'true';
    try {
      const done = await run((words) => {
        say(words);
        tell(words);
      });
      if (quit.signal.aborted) return;
      root.dataset.state = 'done';
      say(done);
      tell(done);
    } catch (error) {
      if (quit.signal.aborted) return;
      root.dataset.state = 'failed';
      say((error as Error).message);
      tell((error as Error).message);
      if (!calm.matches) shake.speed = 420;
      wake();
    }
    waiting = setTimeout(() => {
      delete root.dataset.state;
      root.ariaDisabled = null;
      say(rest());
      tell('');
    }, read().stay * 1000);
  }

  root.addEventListener('click', press, { signal: quit.signal });

  return {
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(waiting);
      quit.abort();
      for (const { element } of words.slice(1)) element.remove();
    },
  };
}

const css = `
.status {
  min-height: 64px;
  padding: 0 34px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 21px;
  font-weight: 600;
  cursor: pointer;
}
.status[data-state='busy'] {
  background: var(--slate, #4c545e);
  cursor: progress;
}
.status[data-state='done'] {
  background: #17603f;
  color: #fff;
}
.status[data-state='failed'] {
  background: #a32b25;
  color: #fff;
}
.status:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.status-window {
  position: relative;
  display: block;
  height: 64px;
  overflow: clip;
  overflow-clip-margin: 2px;
}
.status-word {
  position: absolute;
  top: 0;
  left: 50%;
  width: max-content;
  line-height: 62px;
  white-space: nowrap;
  transform: translate(-50%, 0);
}
.status-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.status {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .status:hover {
    scale: 1.03;
  }
}
.status:active {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .status {
    transition: none;
  }
}
`;
