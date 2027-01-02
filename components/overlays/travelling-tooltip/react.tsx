'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function TravellingTooltip({
  children,
  wait = 380,
  linger = 240,
  stiffness = 360,
  damping = 27,
  lean = 0.006,
}: TravellingTooltipProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ wait, linger, stiffness, damping, lean });

  useEffect(() => {
    live.current = { wait, linger, stiffness, damping, lean };
  }, [wait, linger, stiffness, damping, lean]);

  useEffect(() => {
    const made = createTip(root.current!, () => live.current);
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="tips">
      <style href="travelling-tooltip" precedence="component">{css}</style>
      {children}
      <div className="tips-tip" aria-hidden="true">
        <div className="tips-words" />
        <i />
      </div>
    </div>
  );
}

export type TravellingTooltipProps = {
  children: ReactNode;
  wait?: number;
  linger?: number;
  stiffness?: number;
  damping?: number;
  lean?: number;
};

type Settings = { wait: number; linger: number; stiffness: number; damping: number; lean: number };

function createTip(root: HTMLElement, read: () => Settings) {
  const tip = root.querySelector<HTMLElement>('.tips-tip')!;
  const words = tip.querySelector<HTMLElement>('.tips-words')!;
  const point = tip.querySelector<HTMLElement>('i')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const springs = { x: { at: 0, speed: 0, goal: 0 }, y: { at: 0, speed: 0, goal: 0 }, wide: { at: 0, speed: 0, goal: 0 }, tall: { at: 0, speed: 0, goal: 0 }, point: { at: 0, speed: 0, goal: 0 }, seen: { at: 0, speed: 0, goal: 0 } };
  let target: HTMLElement | null = null;
  let above = true;
  let waiting: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  function show() {
    const { x, y, wide, tall, point: nib, seen } = springs;
    const turn = calm.matches ? 0 : Math.max(-8, Math.min(8, x.speed * read().lean));
    tip.style.transform = `translate(${x.at.toFixed(1)}px, ${y.at.toFixed(1)}px) rotate(${turn.toFixed(2)}deg) scale(${(0.72 + 0.28 * Math.max(0, seen.at)).toFixed(3)})`;
    tip.style.transformOrigin = `${nib.at.toFixed(1)}px ${above ? '100%' : '0%'}`;
    tip.style.width = `${Math.max(0, wide.at).toFixed(1)}px`;
    tip.style.height = `${Math.max(0, tall.at).toFixed(1)}px`;
    tip.style.opacity = Math.min(1, Math.max(0, seen.at * 1.6)).toFixed(3);
    tip.style.visibility = seen.at > 0.01 ? 'visible' : 'hidden';
    tip.toggleAttribute('data-under', !above);
    point.style.left = `${nib.at.toFixed(1)}px`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const spring of Object.values(springs)) {
      spring.speed += ((spring.goal - spring.at) * stiffness - spring.speed * damping) * seconds;
      spring.at += spring.speed * seconds;
      const close = spring === springs.seen ? 0.004 : 0.15;
      if (calm.matches || (Math.abs(spring.goal - spring.at) < close && Math.abs(spring.speed) < close * 20)) Object.assign(spring, { at: spring.goal, speed: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function place() {
    if (!target) return;
    const mine = root.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const text = words.lastElementChild as HTMLElement;
    const [wide, tall] = [text.offsetWidth, text.offsetHeight];
    const middle = box.left + box.width / 2;
    const left = Math.min(innerWidth - wide - 8, Math.max(8, middle - wide / 2));
    above = box.top - tall - 20 > 0;
    Object.assign(springs.x, { goal: left - mine.left });
    Object.assign(springs.y, { goal: (above ? box.top - tall - 13 : box.bottom + 13) - mine.top });
    springs.wide.goal = wide;
    springs.tall.goal = tall;
    springs.point.goal = Math.min(wide - 16, Math.max(16, middle - left));
  }

  function aim(next: HTMLElement) {
    clearTimeout(waiting);
    if (next === target && springs.seen.goal) return;
    const go = () => {
      const fresh = springs.seen.at < 0.05;
      const side = target ? Math.sign(next.getBoundingClientRect().left - target.getBoundingClientRect().left) || 1 : 1;
      target = next;
      const text = Object.assign(document.createElement('span'), { textContent: next.dataset.tip! });
      text.style.setProperty('--side', String(fresh ? 0 : side));
      for (const old of words.children) {
        (old as HTMLElement).style.setProperty('--side', String(-side));
        old.toggleAttribute('data-gone', true);
      }
      words.append(text);
      while (words.children.length > 2 || (fresh && words.children.length > 1)) words.firstElementChild!.remove();
      place();
      if (fresh) for (const key of ['x', 'y', 'wide', 'tall', 'point'] as const) Object.assign(springs[key], { at: springs[key].goal, speed: 0 });
      springs.seen.goal = 1;
      wake();
    };
    if (springs.seen.goal || springs.seen.at > 0.05) go();
    else waiting = setTimeout(go, read().wait);
  }

  function leave(now = false) {
    clearTimeout(waiting);
    const go = () => {
      springs.seen.goal = 0;
      wake();
    };
    if (now) go();
    else waiting = setTimeout(go, read().linger);
  }

  const from = (event: Event) => (event.target as HTMLElement).closest<HTMLElement>('[data-tip]');
  root.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const next = from(event);
    if (next) aim(next);
    else leave();
  }, { signal: quit.signal });
  root.addEventListener('pointerleave', () => leave(), { signal: quit.signal });
  root.addEventListener('focusin', (event) => {
    const next = from(event);
    if (next?.matches(':focus-visible')) aim(next);
  }, { signal: quit.signal });
  root.addEventListener('focusout', () => leave(), { signal: quit.signal });
  root.addEventListener('pointerdown', () => leave(true), { signal: quit.signal });
  document.addEventListener('keydown', (event) => event.key === 'Escape' && leave(true), { signal: quit.signal });
  window.addEventListener('scroll', () => {
    if (!springs.seen.goal) return;
    place();
    wake();
  }, { capture: true, passive: true, signal: quit.signal });

  return {
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(waiting);
      quit.abort();
      words.replaceChildren();
    },
  };
}

const css = `
.tips {
  position: relative;
}
.tips-tip {
  position: absolute;
  z-index: 5;
  top: 0;
  left: 0;
  border-radius: 13px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font-size: 17px;
  line-height: 1.3;
  pointer-events: none;
  visibility: hidden;
}
.tips-words {
  position: absolute;
  inset: 0;
  overflow: clip;
  border-radius: inherit;
}
.tips-words span {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: max-content;
  max-width: min(250px, calc(100vw - 16px));
  padding: 9px 15px 11px;
  animation: tips-in 220ms both;
}
.tips-words span[data-gone] {
  animation: tips-out 90ms both;
}
.tips-tip i {
  position: absolute;
  bottom: -6px;
  width: 15px;
  height: 15px;
  margin-left: -7.5px;
  border-radius: 3px;
  background: inherit;
  rotate: 45deg;
}
.tips-tip[data-under] i {
  top: -6px;
  bottom: auto;
}
@keyframes tips-in {
  from {
    opacity: 0;
    transform: translateX(calc(var(--side, 0) * 26px));
  }
}
@keyframes tips-out {
  to {
    opacity: 0;
    transform: translateX(calc(var(--side, 0) * 26px));
  }
}
@media (prefers-reduced-motion: reduce) {
  .tips-words span {
    animation: none;
  }
  .tips-words span[data-gone] {
    visibility: hidden;
  }
}
`;
