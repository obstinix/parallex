'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function CopyWithProof({
  text,
  children,
  label = 'Copy',
  stay = 4,
  slip = 92,
  stiffness = 260,
  damping = 22,
}: CopyWithProofProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stay, slip, stiffness, damping });
  const paper = useRef<ReturnType<typeof createCarbon>>(null);
  const [state, setState] = useState<State>({ kind: 'rest' });

  useEffect(() => {
    live.current = { stay, slip, stiffness, damping };
  });

  useEffect(() => {
    const made = createCarbon(root.current!, () => live.current, setState);
    paper.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="carbon" data-state={state.kind}>
      <style href="copy-with-proof" precedence="component">{css}</style>
      <div className="carbon-sheet">
        <div className="carbon-text">{children ?? text}</div>
        <button type="button" onClick={() => paper.current?.copy(text)}>{label}</button>
      </div>
      <div className="carbon-slip" aria-hidden="true">
        <span>{state.kind === 'done' ? state.proof : text}</span>
        <small>In your clipboard</small>
      </div>
      <span className="carbon-said" role="status">{state.kind === 'done' ? `Copied: ${state.proof}` : state.kind === 'failed' ? 'Not copied. The text is selected, press Control and C' : ''}</span>
    </div>
  );
}

type State = { kind: 'rest' } | { kind: 'done'; proof: string } | { kind: 'failed' };

export type CopyWithProofProps = {
  text: string;
  children?: ReactNode;
  label?: string;
  stay?: number;
  slip?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { stay: number; slip: number; stiffness: number; damping: number };

function createCarbon(root: HTMLElement, read: () => Settings, told: (state: State) => void) {
  const sheet = root.querySelector<HTMLElement>('.carbon-sheet')!;
  const words = root.querySelector<HTMLElement>('.carbon-text')!;
  const paper = root.querySelector<HTMLElement>('.carbon-slip')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let out = 0;
  let speed = 0;
  let goal = 0;
  let press = 0;
  let waiting: ReturnType<typeof setTimeout>;
  let gone = false;
  let frame = 0;
  let last = 0;

  function show() {
    const { slip } = read();
    paper.style.transform = `translateY(${(out * slip).toFixed(1)}px) rotate(${(out * 1.6 + speed * 0.3).toFixed(2)}deg)`;
    paper.style.visibility = out > 0.01 ? 'visible' : 'hidden';
    sheet.style.transform = press ? `translateY(${(press * 5).toFixed(2)}px)` : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    press *= Math.exp(-9 * seconds);
    if (press < 0.01) press = 0;
    speed += ((goal - out) * stiffness - speed * damping) * seconds;
    out += speed * seconds;
    if (out < 0) [out, speed] = [0, 0];
    const still = calm.matches || (Math.abs(goal - out) < 0.002 && Math.abs(speed) < 0.02 && !press);
    if (still) [out, speed, press] = [goal, 0, 0];
    show();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function select() {
    const range = document.createRange();
    range.selectNodeContents(words);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  }

  async function write(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const before = document.activeElement as HTMLElement | null;
      const box = Object.assign(document.createElement('textarea'), { value: text });
      box.style.cssText = 'position: fixed; opacity: 0';
      document.body.append(box);
      box.select();
      const done = document.execCommand('copy');
      box.remove();
      before?.focus({ preventScroll: true });
      return done;
    }
  }

  return {
    async copy(text: string) {
      clearTimeout(waiting);
      const done = await write(text);
      if (gone) return;
      if (!done) {
        select();
        goal = 0;
        told({ kind: 'failed' });
        return wake();
      }
      told({ kind: 'done', proof: text });
      press = 1;
      if (out > 0.5) out *= 0.82;
      goal = 1;
      wake();
      waiting = setTimeout(() => {
        goal = 0;
        told({ kind: 'rest' });
        wake();
      }, read().stay * 1000);
    },
    stop() {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(waiting);
    },
  };
}

const css = `
.carbon {
  position: relative;
  width: 100%;
}
.carbon-sheet {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 20px 20px 28px;
  background: var(--card, #eef0f2);
}
.carbon-text {
  min-width: 0;
  overflow-wrap: anywhere;
}
.carbon button {
  flex: none;
  min-height: 48px;
  padding: 0 22px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
  cursor: pointer;
}
.carbon button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.carbon-slip {
  position: absolute;
  right: 7%;
  bottom: 0;
  left: 3%;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  align-content: end;
  justify-content: space-between;
  gap: 2px 16px;
  box-sizing: border-box;
  min-height: 92px;
  padding: 14px 25px 15px;
  background: #cfdcf2;
  color: #1b459a;
  visibility: hidden;
  overflow-wrap: anywhere;
}
.carbon-slip small {
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0;
}
.carbon-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.carbon button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.carbon button:active {
  scale: 0.93;
  transition-duration: 0s;
}
@media (hover: hover) {
  .carbon button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .carbon button {
    transition: none;
  }
}
`;
