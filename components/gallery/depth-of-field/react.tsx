'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function DepthOfField({
  label,
  layers,
  start = 1,
  aperture = 15,
  parallax = 26,
  stiffness = 62,
  damping = 14,
}: DepthOfFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ aperture, parallax, stiffness, damping });
  const lens = useRef<ReturnType<typeof createLens>>(null);
  const [at, setAt] = useState(start);

  useEffect(() => {
    live.current = { aperture, parallax, stiffness, damping };
    lens.current?.wake();
  }, [aperture, parallax, stiffness, damping]);

  useEffect(() => {
    const made = createLens(root.current!, () => live.current, start, setAt);
    lens.current = made;
    return () => made.stop();
  }, [start]);

  return (
    <div
      ref={root}
      className="focus"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={layers.length}
      aria-valuenow={at + 1}
      aria-valuetext={layers[at]!.name}
    >
      <style href="depth-of-field" precedence="component">{css}</style>
      {layers.map((layer, index) => (
        <div key={layer.name} className="focus-layer" data-layer={index} data-depth={layer.depth} style={{ zIndex: layers.length - index } as CSSProperties} aria-hidden="true">{layer.picture}</div>
      ))}
      <p className="focus-name" aria-hidden="true">{layers[at]!.name}</p>
    </div>
  );
}

export type DepthOfFieldProps = {
  label: string;
  layers: { name: string; depth: number; picture: ReactNode }[];
  start?: number;
  aperture?: number;
  parallax?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { aperture: number; parallax: number; stiffness: number; damping: number };

function createLens(root: HTMLElement, read: () => Settings, start: number, told: (at: number) => void) {
  const layers = [...root.querySelectorAll<HTMLElement>('.focus-layer')].map((element) => ({ element, near: 1 / Number(element.dataset.depth) }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const head = { x: 0, y: 0 };
  const eye = { x: 0, y: 0 };
  let goal = start;
  let focus = layers[start]!.near;
  let speed = 0;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { aperture, parallax, stiffness, damping } = read();
    const wanted = layers[goal]!.near;
    speed += ((wanted - focus) * stiffness - speed * damping) * seconds;
    focus += speed * seconds;
    const ease = calm.matches ? 1 : 1 - Math.exp(-6 * seconds);
    eye.x += (head.x - eye.x) * ease;
    eye.y += (head.y - eye.y) * ease;
    const rest = calm.matches || (Math.abs(wanted - focus) < 0.0005 && Math.abs(speed) < 0.002 && Math.hypot(head.x - eye.x, head.y - eye.y) < 0.002);
    if (rest) {
      focus = wanted;
      speed = 0;
    }
    for (const { element, near } of layers) {
      const blur = Math.abs(near - focus) * aperture;
      const shift = calm.matches ? 0 : near * parallax;
      element.style.filter = blur < 0.15 ? '' : `blur(${blur.toFixed(2)}px)`;
      element.style.transform = `translate(${(-eye.x * shift).toFixed(2)}px, ${(-eye.y * shift * 0.5).toFixed(2)}px) scale(${(1.05 + (near - focus) * 0.03).toFixed(4)})`;
    }
    frame = rest ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(next: number) {
    goal = Math.max(0, Math.min(layers.length - 1, next));
    told(goal);
    wake();
  }

  function look(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const box = root.getBoundingClientRect();
    head.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    head.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    wake();
  }

  function press(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: goal - 1, ArrowDown: goal - 1, ArrowRight: goal + 1, ArrowUp: goal + 1, Home: 0, End: layers.length - 1 };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }

  root.addEventListener('pointermove', look, { signal: quit.signal });
  root.addEventListener(
    'click',
    (event) => {
      const layer = (event.target as Element).closest<HTMLElement>('.focus-layer');
      if (layer) go(Number(layer.dataset.layer));
    },
    { signal: quit.signal },
  );
  root.addEventListener('keydown', press, { signal: quit.signal });
  wake();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
    },
  };
}

const css = `
.focus {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: pointer;
  user-select: none;
}
.focus:focus-visible {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: -6px;
}
.focus-layer {
  position: absolute;
  inset: -3%;
  pointer-events: none;
}
.focus-layer > * {
  display: block;
  width: 100%;
  height: 100%;
}
.focus-layer path,
.focus-layer circle,
.focus-layer rect {
  pointer-events: visiblePainted;
}
.focus-name {
  position: absolute;
  bottom: 18px;
  left: 18px;
  z-index: 20;
  margin: 0;
  padding: 7px 14px 8px;
  border-radius: 10px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font-weight: 600;
  pointer-events: none;
}
`;
