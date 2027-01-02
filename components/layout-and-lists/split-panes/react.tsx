'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function SplitPanes({
  label,
  left,
  right,
  start = 0.5,
  least = 0.2,
  give = 46,
  stiffness = 300,
  damping = 9,
}: SplitPanesProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ least, give, stiffness, damping });
  const string = useRef<ReturnType<typeof createDivider>>(null);

  useEffect(() => {
    live.current = { least, give, stiffness, damping };
    string.current?.wake();
  }, [least, give, stiffness, damping]);

  useEffect(() => {
    const made = createDivider(root.current!, () => live.current, start);
    string.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div ref={root} className="split" style={{ '--at': start } as object}>
      <style href="split-panes" precedence="component">{css}</style>
      <div className="split-pane">{left}</div>
      <div className="split-pane">{right}</div>
      <svg className="split-string" aria-hidden="true">
        <path />
        <path />
      </svg>
      <div className="split-handle" role="separator" aria-orientation="vertical" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(start * 100)} tabIndex={0} />
    </div>
  );
}

export type SplitPanesProps = {
  label: string;
  left: ReactNode;
  right: ReactNode;
  start?: number;
  least?: number;
  give?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { least: number; give: number; stiffness: number; damping: number };

function createDivider(root: HTMLElement, read: () => Settings, start: number) {
  const handle = root.querySelector<HTMLElement>('.split-handle')!;
  const [far, string] = [...root.querySelectorAll<SVGPathElement>('.split-string path')] as [SVGPathElement, SVGPathElement];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const bow = { at: 0, speed: 0, y: 0 };
  let share = start;
  let goal = start;
  let held: { pointer: number; off: number } | null = null;
  let frame = 0;
  let last = 0;

  const edge = (next: number) => {
    const least = Math.min(0.48, Math.max(read().least, 132 / (root.clientWidth || 1)));
    return Math.min(1 - least, Math.max(least, next));
  };

  function show() {
    const [width, height] = [root.clientWidth, root.clientHeight];
    const x = share * width;
    root.style.setProperty('--at', share.toFixed(5));
    handle.ariaValueNow = String(Math.round(share * 100));
    handle.style.transform = `translateX(${x.toFixed(1)}px)`;
    const y = Math.min(height - 20, Math.max(20, bow.y || height / 2));
    const tip = x + bow.at * 1.9;
    const pulled = Math.abs(bow.at) > 0.05;
    string.setAttribute('d', pulled ? `M${x.toFixed(1)} 0C${x.toFixed(1)} ${(y * 0.5).toFixed(1)} ${tip.toFixed(1)} ${(y * 0.7).toFixed(1)} ${tip.toFixed(1)} ${y.toFixed(1)}S${x.toFixed(1)} ${(y + (height - y) * 0.5).toFixed(1)} ${x.toFixed(1)} ${height}` : `M${x.toFixed(1)} 0V${height}`);
    far.setAttribute('d', pulled ? `${string.getAttribute('d')}Z` : '');
    far.dataset.way = bow.at > 0 ? 'right' : 'left';
  }

  function tick(now: number) {
    const passed = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    if (!held) {
      share += (goal - share) * (1 - Math.exp(-16 * passed));
      if (calm.matches || Math.abs(goal - share) < 0.0004) share = goal;
      for (let i = 0; i < 4; i++) {
        bow.speed += (-bow.at * stiffness * 5 - bow.speed * damping) * (passed / 4);
        bow.at += bow.speed * (passed / 4);
      }
      if (calm.matches || (Math.abs(bow.at) < 0.1 && Math.abs(bow.speed) < 3)) Object.assign(bow, { at: 0, speed: 0 });
    }
    show();
    frame = !held && (share !== goal || bow.at) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, off: event.clientX - root.getBoundingClientRect().left - share * root.clientWidth };
    root.toggleAttribute('data-held', true);
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const box = root.getBoundingClientRect();
    const wanted = (event.clientX - box.left - held.off) / box.width;
    share = goal = edge(wanted);
    const over = (wanted - share) * box.width;
    const { give } = read();
    bow.at = calm.matches ? 0 : Math.sign(over) * give * (1 - Math.exp(-Math.abs(over) / (give * 2)));
    bow.y = event.clientY - box.top;
    bow.speed = 0;
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    held = null;
    root.toggleAttribute('data-held', false);
    wake();
  }

  function press(event: KeyboardEvent) {
    const step = event.shiftKey ? 0.1 : 0.02;
    const next = { ArrowLeft: goal - step, ArrowRight: goal + step, Home: 0, End: 1, Enter: start }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goal = edge(next);
    if (goal !== next && !calm.matches) Object.assign(bow, { y: root.clientHeight / 2, speed: Math.sign(next - goal) * 420 });
    wake();
  }

  handle.addEventListener('pointerdown', grab, { signal: quit.signal });
  handle.addEventListener('pointermove', drag, { signal: quit.signal });
  handle.addEventListener('pointerup', letGo, { signal: quit.signal });
  handle.addEventListener('pointercancel', letGo, { signal: quit.signal });
  handle.addEventListener('dblclick', () => {
    goal = start;
    wake();
  }, { signal: quit.signal });
  handle.addEventListener('keydown', press, { signal: quit.signal });
  const resized = new ResizeObserver(show);
  resized.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.split {
  position: relative;
  display: grid;
  grid-template-columns: calc(var(--at) * 100%) 1fr;
  height: 100%;
  overflow: hidden;
}
.split[data-held] {
  cursor: col-resize;
  user-select: none;
}
.split-pane {
  min-width: 0;
  overflow: auto;
}
.split-string {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.split-string path {
  fill: none;
  stroke: var(--string, #b5302a);
  stroke-width: 5;
}
.split-string path:first-child {
  stroke: none;
}
.split-handle {
  position: absolute;
  top: 0;
  left: -14px;
  width: 28px;
  height: 100%;
  cursor: col-resize;
  touch-action: none;
}
.split-handle::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 11px;
  height: 46px;
  border-radius: 99px;
  background: var(--string, #b5302a);
  translate: -50% -50%;
  content: '';
}
.split[data-held] .split-handle::after {
  opacity: 0;
}
.split-handle:focus-visible {
  outline: none;
}
.split-handle:focus-visible::after {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
`;
