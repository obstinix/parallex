'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';

export function DialogFromTrigger({
  trigger,
  title,
  children,
  onClose,
  className = '',
  width = 400,
  radius = 24,
  stiffness = 270,
  damping = 29,
}: DialogFromTriggerProps) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const live = useRef({ width, radius, stiffness, damping });
  const closed = useRef(onClose);
  const grower = useRef<ReturnType<typeof createGrower>>(null);
  const name = useId();

  useEffect(() => {
    live.current = { width, radius, stiffness, damping };
    closed.current = onClose;
  });

  useEffect(() => {
    const made = createGrower(button.current!, dialog.current!, () => live.current, (answer, data) => closed.current?.(answer, data));
    grower.current = made;
    return () => made.stop();
  }, []);

  return (
    <>
      <style href="dialog-from-trigger" precedence="component">{css}</style>
      <button ref={button} type="button" className={`grown-trigger ${className}`} aria-haspopup="dialog">{trigger}</button>
      <dialog ref={dialog} className="grown" aria-labelledby={name}>
        <div className="grown-shade" />
        <div className="grown-surface">
          <span className="grown-label" aria-hidden="true">{trigger}</span>
          <form method="dialog" className="grown-body">
            <h2 id={name}>{title}</h2>
            {children}
          </form>
        </div>
      </dialog>
    </>
  );
}

export type DialogFromTriggerProps = {
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  onClose?: (answer: string, data: FormData) => void;
  className?: string;
  width?: number;
  radius?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { width: number; radius: number; stiffness: number; damping: number };

function createGrower(
  trigger: HTMLElement,
  dialog: HTMLDialogElement,
  read: () => Settings,
  closed: (answer: string, data: FormData) => void,
) {
  const surface = dialog.querySelector<HTMLElement>('.grown-surface')!;
  const body = dialog.querySelector<HTMLFormElement>('.grown-body')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let open = false;
  let share = 0;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let answer: [string, FormData] = ['', new FormData()];

  function show() {
    const { width, radius } = read();
    const from = trigger.getBoundingClientRect();
    const style = getComputedStyle(trigger);
    const wide = Math.min(width, innerWidth - 32);
    body.style.width = `${wide}px`;
    const high = Math.min(body.offsetHeight, innerHeight - 32);
    const part = Math.min(1, Math.max(0, share));
    const mix = (a: number, b: number, by = share) => a + (b - a) * by;
    const bend = share + Math.sin(part * Math.PI) * 0.12;
    const grownWidth = mix(from.width, wide);
    const grownHeight = mix(from.height, high);
    const round = Math.min(from.height / 2, Number.parseFloat(style.borderTopLeftRadius) || 0);
    Object.assign(surface.style, {
      width: `${grownWidth}px`,
      height: `${grownHeight}px`,
      borderRadius: `${Math.max(0, mix(round, radius))}px`,
      transform: `translate(${mix(from.left + from.width / 2, innerWidth / 2, bend) - grownWidth / 2}px, ${mix(from.top + from.height / 2, innerHeight / 2) - grownHeight / 2}px)`,
      backgroundColor: `color-mix(in oklab, var(--card, #eef0f2) ${part * 100}%, ${style.backgroundColor})`,
    });
    surface.style.setProperty('--ink', style.color);
    dialog.style.setProperty('--share', part.toFixed(4));
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const goal = open ? 1 : 0;
    speed += ((goal - share) * stiffness - speed * damping) * seconds;
    share += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - share) < 0.0008 && Math.abs(speed) < 0.01) || (!open && share < 0);
    if (resting) {
      share = goal;
      speed = 0;
    }
    show();
    frame = resting ? 0 : requestAnimationFrame(tick);
    if (!resting || open) return;
    trigger.style.visibility = '';
    dialog.close();
    closed(...answer);
  }

  function go(next: boolean) {
    open = next;
    body.inert = !open;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grow() {
    if (dialog.open) return;
    answer = ['', new FormData()];
    body.inert = false;
    dialog.showModal();
    trigger.style.visibility = 'hidden';
    show();
    go(true);
  }

  trigger.addEventListener('click', grow, { signal: quit.signal });
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      go(false);
    },
    { signal: quit.signal },
  );
  dialog.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      go(false);
    },
    { signal: quit.signal },
  );
  dialog.addEventListener(
    'pointerdown',
    (event) => {
      if (surface.contains(event.target as Node)) return open || go(true);
      go(false);
    },
    { signal: quit.signal },
  );
  body.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      answer = [(event.submitter as HTMLButtonElement | null)?.value ?? '', new FormData(body)];
      go(false);
    },
    { signal: quit.signal },
  );
  addEventListener('resize', () => dialog.open && show(), { signal: quit.signal });

  return {
    stop() {
      cancelAnimationFrame(frame);
      trigger.style.visibility = '';
      if (dialog.open) dialog.close();
      quit.abort();
    },
  };
}

const css = `
.grown-trigger {
  min-height: 48px;
  padding: 0 22px;
  border: 0;
  border-radius: 14px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.grown-trigger:focus-visible,
.grown-body :focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.grown {
  --share: 0;
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  padding: 0;
  border: 0;
  background: none;
  overflow: clip;
  color: var(--foreground, #14171c);
}
.grown::backdrop {
  background: none;
}
.grown-shade {
  position: absolute;
  inset: 0;
  background: #05070a;
  opacity: calc(var(--share) * 0.5);
}
.grown-surface {
  position: absolute;
  top: 0;
  left: 0;
  overflow: clip;
}
.grown-label {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--ink);
  font-weight: 600;
  white-space: nowrap;
  opacity: calc(1 - var(--share) * 4);
  pointer-events: none;
}
.grown-body {
  position: absolute;
  top: 50%;
  left: 50%;
  box-sizing: border-box;
  max-height: calc(100vh - 32px);
  padding: 26px;
  overflow: auto;
  opacity: calc(var(--share) * 3.4 - 2.4);
  translate: -50% -50%;
}
.grown-body h2 {
  margin: 0;
}
.grown-trigger {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .grown-trigger:hover {
    filter: brightness(1.14);
  }
}
.grown-trigger:active {
  scale: 0.94;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .grown-trigger {
    transition: none;
  }
}
`;
