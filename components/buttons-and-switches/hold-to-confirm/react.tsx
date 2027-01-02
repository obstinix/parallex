'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function HoldToConfirm({
  children,
  again = 'Press again to confirm',
  onConfirm,
  onHold,
  time = 1.6,
  back = 2.4,
  tremble = 2.5,
}: HoldToConfirmProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ time, back, tremble });
  const calls = useRef({ onConfirm, onHold });
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    live.current = { time, back, tremble };
    calls.current = { onConfirm, onHold };
  });

  useEffect(() => {
    const made = createHold(root.current!, () => live.current, {
      confirm: () => calls.current.onConfirm(),
      hold: (share) => calls.current.onHold?.(share),
      ask: setAsked,
    });
    return () => made.stop();
  }, []);

  return (
    <button ref={root} type="button" className="hold">
      <style href="hold-to-confirm" precedence="component">{css}</style>
      <span className="hold-fill" aria-hidden="true" />
      <span className="hold-words">{asked ? again : children}</span>
    </button>
  );
}

export type HoldToConfirmProps = {
  children: ReactNode;
  again?: ReactNode;
  onConfirm: () => void;
  onHold?: (share: number) => void;
  time?: number;
  back?: number;
  tremble?: number;
};

type Settings = { time: number; back: number; tremble: number };
type Calls = { confirm: () => void; hold: (share: number) => void; ask: (asked: boolean) => void };

function createHold(root: HTMLElement, read: () => Settings, calls: Calls) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let share = 0;
  let down = false;
  let spent = false;
  let asked = false;
  let forget: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  function show() {
    const { tremble } = read();
    root.style.setProperty('--held', share.toFixed(4));
    root.toggleAttribute('data-down', down);
    const shake = down && !calm.matches ? Math.sin(share * 190) * tremble * share * share : 0;
    root.style.transform = shake ? `translateX(${shake.toFixed(2)}px)` : '';
    calls.hold(share);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { time, back } = read();
    share = Math.min(1, Math.max(0, share + (down && !spent ? seconds / time : (-seconds / time) * back)));
    if (share === 1 && !spent) {
      spent = true;
      down = false;
      calls.confirm();
    }
    if (share === 0) spent = false;
    show();
    frame = share > 0 || down ? requestAnimationFrame(tick) : 0;
  }

  function press() {
    if (spent) return;
    down = true;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function release() {
    down = false;
  }

  function ask(next: boolean) {
    asked = next;
    calls.ask(next);
    clearTimeout(forget);
    if (next) forget = setTimeout(() => ask(false), 4000);
  }

  root.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    press();
  }, { signal: quit.signal });
  root.addEventListener('pointerup', release, { signal: quit.signal });
  root.addEventListener('pointercancel', release, { signal: quit.signal });
  root.addEventListener('contextmenu', (event) => event.preventDefault(), { signal: quit.signal });
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    press();
  }, { signal: quit.signal });
  root.addEventListener('keyup', release, { signal: quit.signal });
  root.addEventListener('blur', release, { signal: quit.signal });
  root.addEventListener('click', (event) => {
    if (event.detail || share > 0) return;
    if (!asked) return ask(true);
    ask(false);
    calls.confirm();
  }, { signal: quit.signal });

  return {
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(forget);
      quit.abort();
    },
  };
}

const css = `
.hold {
  position: relative;
  min-height: 58px;
  padding: 0 34px;
  overflow: hidden;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.hold:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.hold-fill {
  position: absolute;
  inset: 0;
  background: #a32b25;
  transform: scaleX(var(--held, 0));
  transform-origin: 0 50%;
}
.hold-words {
  position: relative;
}
.hold[data-down] .hold-words {
  color: #fff;
}
.hold {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .hold:hover {
    scale: 1.03;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hold {
    transition: none;
  }
}
`;
