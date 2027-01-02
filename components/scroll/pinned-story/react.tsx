'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function PinnedStory({
  steps,
  children,
  onProgress,
  length = 0.9,
  follow = 16,
  rest = 0.3,
}: PinnedStoryProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ follow, rest });
  const progress = useRef(onProgress);
  const [at, setAt] = useState(0);

  useEffect(() => {
    live.current = { follow, rest };
    progress.current = onProgress;
  });

  useEffect(() => {
    const made = createPin(root.current!, steps.length, () => live.current, setAt, (value) => progress.current?.(value));
    return () => made.stop();
  }, [steps.length]);

  return (
    <div ref={root} className="pinned" style={{ '--steps': steps.length, '--length': length } as CSSProperties}>
      <style href="pinned-story" precedence="component">{css}</style>
      <div className="pinned-stage">
        <div className="pinned-scene">{children}</div>
        <ol className="pinned-steps">
          {steps.map((step, index) => (
            <li key={step.title} data-place={index < at ? 'before' : index > at ? 'after' : undefined}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="pinned-marks" aria-hidden="true">
          {steps.map((step) => (
            <i key={step.title} />
          ))}
        </div>
      </div>
    </div>
  );
}

export type PinnedStoryProps = {
  steps: { title: string; text: string }[];
  children: ReactNode;
  onProgress?: (progress: number) => void;
  length?: number;
  follow?: number;
  rest?: number;
};

type Settings = { follow: number; rest: number };

function createPin(
  root: HTMLElement,
  steps: number,
  read: () => Settings,
  reached: (step: number) => void,
  moved: (progress: number) => void,
) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  const marks = root.querySelectorAll<HTMLElement>('.pinned-marks i');
  let shown = -1;
  let step = 0;
  let frame = 0;
  let last = 0;

  function wanted() {
    const view = scroller instanceof Window ? { top: 0, height: window.innerHeight } : scroller.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const room = box.height - view.height;
    return room > 0 ? Math.min(1, Math.max(0, (view.top - box.top) / room)) : 0;
  }

  function paced(progress: number) {
    const { rest } = read();
    const along = progress * (steps - 1);
    const index = Math.min(steps - 2, Math.floor(along));
    const part = Math.min(1, Math.max(0, (along - index - rest / 2) / (1 - rest)));
    return (index + part * part * (3 - 2 * part)) / (steps - 1);
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const goal = wanted();
    const first = shown < 0;
    shown += first || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.0003) shown = goal;
    const even = paced(shown);
    root.style.setProperty('--progress', even.toFixed(4));
    marks.forEach((mark, index) => mark.style.setProperty('--full', Math.min(1, Math.max(0, shown * steps - index)).toFixed(3)));
    moved(even);
    const next = Math.round(even * (steps - 1));
    if (next !== step) reached((step = next));
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(wake);
  resized.observe(root);

  return {
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const css = `
.pinned {
  position: relative;
  height: calc(100cqh + var(--steps) * var(--length) * 100cqh);
}
.pinned-stage {
  position: sticky;
  top: 0;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: center;
  height: 100cqh;
  overflow: hidden;
}
.pinned-scene {
  grid-column: 2;
  grid-row: 1;
}
.pinned-steps {
  position: relative;
  grid-column: 1;
  grid-row: 1;
  height: 13em;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pinned-steps li {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  transition: opacity 200ms 110ms, translate 360ms 70ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.pinned-steps li[data-place] {
  opacity: 0;
  pointer-events: none;
  transition: opacity 90ms, translate 360ms;
}
.pinned-steps li[data-place='before'] {
  translate: 0 -28px;
}
.pinned-steps li[data-place='after'] {
  translate: 0 28px;
}
.pinned-marks {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  gap: 4px;
}
.pinned-marks i {
  flex: 1;
  height: 3px;
  background: linear-gradient(to right, currentColor calc(var(--full, 0) * 100%), var(--border, #b4bbc3) 0);
}
@container (max-width: 620px) {
  .pinned-stage {
    grid-template-columns: 1fr;
    grid-template-rows: 3fr 2fr;
  }
  .pinned-scene,
  .pinned-steps {
    grid-column: 1;
  }
  .pinned-steps {
    grid-row: 2;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pinned-steps li {
    transition: none;
  }
}
`;
