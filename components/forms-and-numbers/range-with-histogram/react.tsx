'use client';

import { type CSSProperties, useEffect, useRef } from 'react';

export function RangeWithHistogram({
  label,
  counts,
  from,
  to,
  value,
  onChange,
  say = (number) => String(number),
  step = 5,
  height = 130,
  stiffness = 260,
  damping = 18,
}: RangeWithHistogramProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ height, stiffness, damping });
  const calls = useRef({ onChange, say });
  const spread = useRef<ReturnType<typeof createSpread>>(null);
  const [low, high] = value;

  useEffect(() => {
    live.current = { height, stiffness, damping };
    calls.current = { onChange, say };
    spread.current?.wake();
  });

  useEffect(() => {
    const made = createSpread(root.current!, () => live.current, { from, to, step }, (next) => calls.current.onChange(next));
    spread.current = made;
    return () => made.stop();
  }, [from, to, step]);

  useEffect(() => spread.current?.set([low, high]), [low, high]);

  return (
    <div ref={root} className="spread" role="group" aria-label={label}>
      <style href="range-with-histogram" precedence="component">{css}</style>
      <div className="spread-bars" aria-hidden="true" style={{ height }}>
        {counts.map((count, index) => (
          <i key={index} style={{ '--count': count / Math.max(...counts) } as CSSProperties} />
        ))}
      </div>
      <div className="spread-track">
        <div className="spread-fill" />
        {(['low', 'high'] as const).map((which, index) => (
          <div
            key={which}
            className="spread-thumb"
            data-which={which}
            role="slider"
            tabIndex={0}
            aria-label={index ? 'To' : 'From'}
            aria-valuemin={index ? low : from}
            aria-valuemax={index ? to : high}
            aria-valuenow={value[index]}
            aria-valuetext={say(value[index]!)}
          />
        ))}
      </div>
    </div>
  );
}

export type Span = [low: number, high: number];

export type RangeWithHistogramProps = {
  label: string;
  counts: number[];
  from: number;
  to: number;
  value: Span;
  onChange: (value: Span) => void;
  say?: (number: number) => string;
  step?: number;
  height?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { height: number; stiffness: number; damping: number };
type Scale = { from: number; to: number; step: number };

function createSpread(root: HTMLElement, read: () => Settings, { from, to, step }: Scale, told: (next: Span) => void) {
  const track = root.querySelector<HTMLElement>('.spread-track')!;
  const fill = root.querySelector<HTMLElement>('.spread-fill')!;
  const thumbs = [...root.querySelectorAll<HTMLElement>('.spread-thumb')];
  const bars = [...root.querySelectorAll<HTMLElement>('.spread-bars i')].map((bar) => ({ bar, count: Number(bar.style.getPropertyValue('--count')), at: 0, speed: 0 }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const ends = thumbs.map((thumb) => ({ at: Number(thumb.ariaValueNow), speed: 0, goal: Number(thumb.ariaValueNow) }));
  let held: { pointer: number; which: number; off: number } | null = null;
  let frame = 0;
  let last = 0;

  const share = (number: number) => (number - from) / (to - from);

  function show() {
    const wide = track.clientWidth;
    const [low, high] = ends.map(({ at }) => share(at) * wide) as [number, number];
    thumbs[0]!.style.transform = `translateX(${low.toFixed(1)}px)`;
    thumbs[1]!.style.transform = `translateX(${high.toFixed(1)}px)`;
    fill.style.transform = `translateX(${low.toFixed(1)}px)`;
    fill.style.width = `${Math.max(0, high - low).toFixed(1)}px`;
    for (const { bar, count, at } of bars) {
      bar.style.transform = `scaleY(${Math.max(0.012, count * (0.42 + 0.58 * at)).toFixed(4)})`;
      bar.style.setProperty('--in', Math.min(1, Math.max(0, at)).toFixed(3));
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    const fine = (to - from) / 4000;
    let busy = false;
    ends.forEach((end, which) => {
      if (held?.which === which || calm.matches) return Object.assign(end, { at: end.goal, speed: 0 });
      end.speed += ((end.goal - end.at) * stiffness - end.speed * damping * 1.5) * seconds;
      end.at += end.speed * seconds;
      if (Math.abs(end.goal - end.at) < fine && Math.abs(end.speed) < fine * 30) Object.assign(end, { at: end.goal, speed: 0 });
      else busy = true;
    });
    const [low, high] = [share(ends[0]!.at), share(ends[1]!.at)];
    bars.forEach((each, index) => {
      const middle = (index + 0.5) / bars.length;
      const goal = middle >= low && middle <= high ? 1 : 0;
      each.speed += ((goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (calm.matches || (Math.abs(goal - each.at) < 0.003 && Math.abs(each.speed) < 0.05)) Object.assign(each, { at: goal, speed: 0 });
      else busy = true;
    });
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function put(which: number, number: number) {
    const near = Math.round((number - from) / step) * step + from;
    const other = ends[1 - which]!.goal;
    const next = which ? Math.min(to, Math.max(other, near)) : Math.max(from, Math.min(other, near));
    if (next === ends[which]!.goal) return;
    ends[which]!.goal = next;
    told([ends[0]!.goal, ends[1]!.goal]);
    wake();
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    const box = track.getBoundingClientRect();
    const at = from + ((event.clientX - box.left) / box.width) * (to - from);
    const on = thumbs.indexOf((event.target as HTMLElement).closest<HTMLElement>('.spread-thumb')!);
    const same = ends[0]!.goal === ends[1]!.goal;
    const which = same ? (at > ends[0]!.goal || ends[0]!.goal === from ? 1 : 0) : on >= 0 ? on : Math.abs(at - ends[0]!.goal) < Math.abs(at - ends[1]!.goal) ? 0 : 1;
    track.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, which, off: on >= 0 ? at - ends[which]!.goal : 0 };
    thumbs[which]!.toggleAttribute('data-held', true);
    thumbs.forEach((thumb, index) => (thumb.style.zIndex = index === which ? '2' : '1'));
    if (on < 0) put(which, at);
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const box = track.getBoundingClientRect();
    put(held.which, from + ((event.clientX - box.left) / box.width) * (to - from) - held.off);
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    thumbs[held.which]!.toggleAttribute('data-held', false);
    held = null;
    wake();
  }

  function press(event: KeyboardEvent) {
    const which = thumbs.indexOf(event.target as HTMLElement);
    if (which < 0) return;
    const now = ends[which]!.goal;
    const next = { ArrowLeft: now - step, ArrowDown: now - step, ArrowRight: now + step, ArrowUp: now + step, PageDown: now - step * 5, PageUp: now + step * 5, Home: from, End: to }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    put(which, next);
  }

  track.addEventListener('pointerdown', grab, { signal: quit.signal });
  track.addEventListener('pointermove', drag, { signal: quit.signal });
  track.addEventListener('pointerup', letGo, { signal: quit.signal });
  track.addEventListener('pointercancel', letGo, { signal: quit.signal });
  track.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(track);
  wake();

  return {
    wake,
    set([low, high]: Span) {
      ends[0]!.goal = low;
      ends[1]!.goal = high;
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
.spread {
  position: relative;
  width: 100%;
}
.spread-bars {
  display: flex;
  align-items: end;
  gap: 2px;
}
.spread-bars i {
  flex: 1;
  height: 100%;
  background: color-mix(in srgb, var(--accent, #6a2c63) calc(var(--in, 0) * 100%), var(--slate, #4c545e));
  transform-origin: 50% 100%;
}
.spread-track {
  position: relative;
  height: 48px;
  cursor: pointer;
  touch-action: pan-y;
  user-select: none;
}
.spread-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 12px;
  background: var(--accent, #6a2c63);
}
.spread-thumb {
  position: absolute;
  top: -10px;
  left: -16px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent, #6a2c63);
  cursor: grab;
}
.spread-thumb[data-held] {
  cursor: grabbing;
}
.spread-thumb:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.spread-thumb {
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .spread-thumb:hover {
    box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent, #6a2c63) 30%, transparent);
  }
}
.spread-thumb:active {
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--accent, #6a2c63) 30%, transparent);
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .spread-thumb {
    transition: none;
  }
}
`;
