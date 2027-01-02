'use client';

import { type CSSProperties, useEffect, useRef } from 'react';

export function OneTimeCode({
  label,
  length = 4,
  onFull,
  stiffness = 190,
  damping = 20,
  shake = 9,
}: OneTimeCodeProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, shake });
  const told = useRef(onFull);

  useEffect(() => {
    live.current = { stiffness, damping, shake };
    told.current = onFull;
  });

  useEffect(() => {
    const made = createCode(root.current!, () => live.current, length, (code) => told.current(code));
    return () => made.stop();
  }, [length]);

  return (
    <div ref={root} className="code" style={{ '--length': length } as CSSProperties}>
      <style href="one-time-code" precedence="component">{css}</style>
      <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={length} aria-label={label} />
      <div className="code-drums" aria-hidden="true">
        {Array.from({ length }, (_, index) => (
          <div key={index} className="code-drum">
            <div>
              {['', ...'0123456789'].map((digit, at) => (
                <span key={at} style={{ '--at': at } as CSSProperties}>{digit}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export type OneTimeCodeProps = {
  label: string;
  length?: number;
  onFull: (code: string) => boolean | Promise<boolean>;
  stiffness?: number;
  damping?: number;
  shake?: number;
};

type Settings = { stiffness: number; damping: number; shake: number };

function createCode(root: HTMLElement, read: () => Settings, length: number, full: (code: string) => boolean | Promise<boolean>) {
  const input = root.querySelector('input')!;
  const drums = [...root.querySelectorAll<HTMLElement>('.code-drum')].map((drum) => ({ drum, wheel: drum.firstElementChild as HTMLElement, at: 0, speed: 0, goal: 0 }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const jolt = { at: 0, speed: 0 };
  let tries = 0;
  let clearing: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  function show() {
    for (const { wheel, at } of drums) wheel.style.transform = `rotateX(${(at * -32.727).toFixed(2)}deg)`;
    root.style.transform = jolt.at ? `translateX(${jolt.at.toFixed(1)}px)` : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const each of drums) {
      each.speed += ((each.goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (calm.matches || (Math.abs(each.goal - each.at) < 0.003 && Math.abs(each.speed) < 0.05)) Object.assign(each, { at: each.goal, speed: 0 });
      else busy = true;
    }
    jolt.speed += (-jolt.at * 1400 - jolt.speed * 11) * seconds;
    jolt.at += jolt.speed * seconds;
    if (Math.abs(jolt.at) < 0.2 && Math.abs(jolt.speed) < 10) Object.assign(jolt, { at: 0, speed: 0 });
    else busy = true;
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function place() {
    const end = input.value.length;
    input.setSelectionRange(end, end);
    drums.forEach(({ drum }, index) => drum.toggleAttribute('data-next', index === Math.min(end, length - 1)));
  }

  async function typed() {
    clearTimeout(clearing);
    input.value = input.value.replace(/\D/g, '').slice(0, length);
    drums.forEach((each, index) => (each.goal = input.value[index] === undefined ? 0 : Number(input.value[index]) + 1));
    delete root.dataset.state;
    input.ariaInvalid = null;
    place();
    wake();
    if (input.value.length < length) return;
    const mine = ++tries;
    root.dataset.state = 'busy';
    const right = await full(input.value);
    if (quit.signal.aborted || mine !== tries || input.value.length < length) return;
    root.dataset.state = right ? 'right' : 'wrong';
    if (right) return input.blur();
    input.ariaInvalid = 'true';
    if (!calm.matches) jolt.speed = read().shake * 75;
    wake();
    clearing = setTimeout(() => {
      input.value = '';
      for (const each of drums) each.goal = 0;
      delete root.dataset.state;
      place();
      wake();
    }, 900);
  }

  input.addEventListener('input', typed, { signal: quit.signal });
  for (const name of ['focus', 'click', 'keyup'] as const) input.addEventListener(name, place, { signal: quit.signal });
  place();
  show();

  return {
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(clearing);
      quit.abort();
    },
  };
}

const css = `
.code {
  --cell: clamp(44px, 13vw, 68px);
  position: relative;
  width: max-content;
}
.code input {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: transparent;
  font-size: 16px;
  caret-color: transparent;
  cursor: text;
  outline: none;
  opacity: 0;
}
.code-drums {
  display: grid;
  grid-template-columns: repeat(var(--length), var(--cell));
  gap: 7px;
}
.code-drum {
  position: relative;
  display: grid;
  place-items: center;
  height: calc(var(--cell) * 1.42);
  overflow: hidden;
  border-radius: 8px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  font-size: calc(var(--cell) * 0.84);
  font-weight: 640;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  perspective: calc(var(--cell) * 5);
}
.code-drum > div {
  width: 0;
  height: 0;
  translate: 0 0 calc(var(--cell) * -1.74);
  transform-style: preserve-3d;
}
.code-drum span {
  position: absolute;
  display: grid;
  place-items: center;
  width: var(--cell);
  height: calc(var(--cell) * 1.02);
  margin: calc(var(--cell) * -0.51) 0 0 calc(var(--cell) / -2);
  backface-visibility: hidden;
  transform: rotateX(calc(var(--at) * 32.727deg)) translateZ(calc(var(--cell) * 1.74));
}
.code:focus-within .code-drum[data-next] {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: -3px;
}
.code[data-state='wrong'] .code-drum {
  background: #a32b25;
  color: #fff;
}
`;
