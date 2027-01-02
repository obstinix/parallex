'use client';

import { Children, type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function Sphere({
  label,
  children,
  size = 480,
  tile = 62,
  friction = 1.6,
  stiffness = 60,
  grow = 1.9,
  onChoose,
}: SphereProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ tile, friction, stiffness, grow });
  const globe = useRef<ReturnType<typeof createGlobe>>(null);
  const choose = useRef(onChoose);

  useEffect(() => {
    live.current = { tile, friction, stiffness, grow };
    choose.current = onChoose;
    globe.current?.wake();
  });

  useEffect(() => {
    const made = createGlobe(root.current!, () => live.current, (index) => choose.current?.(index));
    globe.current = made;
    return () => made.stop();
  }, []);

  return (
    <div
      ref={root}
      className="sphere"
      role="group"
      aria-label={label}
      style={{ '--size': typeof size === 'number' ? `${size}px` : size, '--tile': `${tile}px` } as CSSProperties}
    >
      <style href="sphere" precedence="component">{css}</style>
      {Children.map(children, (child, index) => (
        <button type="button" className="sphere-tile" tabIndex={index ? -1 : 0}>{child}</button>
      ))}
    </div>
  );
}

export type SphereProps = {
  label: string;
  children: ReactNode;
  size?: number | string;
  tile?: number;
  friction?: number;
  stiffness?: number;
  grow?: number;
  onChoose?: (index: number) => void;
};

type Settings = { tile: number; friction: number; stiffness: number; grow: number };
type Vector = [number, number, number];
type Turn = [number, number, number, number, number, number, number, number, number];

function createGlobe(root: HTMLElement, read: () => Settings, chosen: (index: number) => void) {
  const tiles = [...root.querySelectorAll<HTMLButtonElement>('.sphere-tile')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const seats = tiles.map((_, index): Vector => {
    const y = 1 - ((index + 0.5) / tiles.length) * 2;
    const ring = Math.sqrt(1 - y * y);
    const angle = index * 2.399963;
    return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
  });
  const sizes = tiles.map(() => 1);
  let turn: Turn = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let spin = { x: 0, y: 0 };
  let aimed = -1;
  let grip: { x: number; y: number; at: number; moved: number } | null = null;
  let frame = 0;
  let last = 0;

  const seen = ([x, y, z]: Vector): Vector => [
    turn[0] * x + turn[1] * y + turn[2] * z,
    turn[3] * x + turn[4] * y + turn[5] * z,
    turn[6] * x + turn[7] * y + turn[8] * z,
  ];

  function rotate(x: number, y: number) {
    const angle = Math.hypot(x, y);
    if (angle < 1e-6) return;
    const [u, v] = [-y / angle, x / angle];
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;
    const by: Turn = [c + u * u * t, u * v * t, v * s, u * v * t, c + v * v * t, -u * s, -v * s, u * s, c];
    const was = turn;
    turn = was.map((_, i) => {
      const row = Math.floor(i / 3) * 3;
      const column = i % 3;
      return by[row]! * was[column]! + by[row + 1]! * was[column + 3]! + by[row + 2]! * was[column + 6]!;
    }) as Turn;
  }

  function place() {
    const { tile, grow } = read();
    const radius = (root.clientWidth - tile) / 2;
    tiles.forEach((element, index) => {
      const [x, y, z] = seen(seats[index]!);
      const depth = (z + 1) / 2;
      const scale = (0.42 + 0.58 * depth) * sizes[index]!;
      const lean = `rotateY(${(Math.asin(Math.max(-1, Math.min(1, x))) * 46).toFixed(2)}deg) rotateX(${(-Math.asin(Math.max(-1, Math.min(1, y))) * 46).toFixed(2)}deg)`;
      element.style.transform = `translate(-50%, -50%) translate(${(x * radius).toFixed(2)}px, ${(y * radius).toFixed(2)}px) ${index === aimed ? '' : lean} scale(${scale.toFixed(4)})`;
      element.style.zIndex = String(Math.round(depth * 100) + (sizes[index]! > 1.02 ? 100 : 0));
      element.style.opacity = (0.12 + 0.88 * depth ** 1.6).toFixed(3);
      element.style.pointerEvents = depth > 0.45 ? '' : 'none';
    });
    return grow;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { friction, stiffness, grow } = read();
    if (aimed >= 0 && !grip) {
      const [x, y, z] = seen(seats[aimed]!);
      const far = Math.atan2(Math.hypot(x, y), z);
      const way = Math.hypot(x, y) || 1;
      const brake = Math.sqrt(stiffness) * 1.7;
      spin.x += ((-x / way) * far * stiffness - spin.x * brake) * seconds;
      spin.y += ((-y / way) * far * stiffness - spin.y * brake) * seconds;
      if (calm.matches) spin = { x: 0, y: 0 };
      if (calm.matches) rotate((-x / way) * far, (-y / way) * far);
    } else if (!grip) {
      const slow = Math.exp(-friction * seconds);
      spin.x *= slow;
      spin.y *= slow;
    }
    if (!grip) rotate(spin.x * seconds, spin.y * seconds);
    let busy = grip !== null || Math.hypot(spin.x, spin.y) > 0.004;
    sizes.forEach((size, index) => {
      const goal = index === aimed ? grow : 1;
      sizes[index] = calm.matches ? goal : size + (goal - size) * (1 - Math.exp(-11 * seconds));
      busy ||= Math.abs(goal - sizes[index]!) > 0.003;
    });
    place();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function aim(index: number, focus = false) {
    aimed = index;
    tiles.forEach((element, at) => {
      element.toggleAttribute('data-chosen', at === index);
      if (index >= 0) element.tabIndex = at === index ? 0 : -1;
    });
    if (focus) tiles[index]?.focus({ preventScroll: true });
    if (index >= 0) chosen(index);
    wake();
  }

  function neighbour(from: number, dx: number, dy: number) {
    const [x, y] = seen(seats[from]!);
    let best = from;
    let least = Infinity;
    seats.forEach((seat, index) => {
      if (index === from) return;
      const [nx, ny, nz] = seen(seat);
      const ahead = (nx - x) * dx + (ny - y) * dy;
      const aside = Math.abs((nx - x) * dy - (ny - y) * dx);
      const cost = ahead + aside * 2.2 + (1 - nz) * 0.4;
      if (ahead > 0.06 && cost < least) {
        least = cost;
        best = index;
      }
    });
    return best;
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, run, { signal: quit.signal });
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    grip = { x: event.clientX, y: event.clientY, at: performance.now(), moved: 0 };
    spin = { x: 0, y: 0 };
  });
  on('pointermove', (event) => {
    if (!grip) return;
    const now = performance.now();
    const dx = event.clientX - grip.x;
    const dy = event.clientY - grip.y;
    grip.moved += Math.hypot(dx, dy);
    if (grip.moved < 5) return;
    if (!root.hasAttribute('data-held')) {
      root.setPointerCapture(event.pointerId);
      root.setAttribute('data-held', '');
      aim(-1);
    }
    const radius = root.clientWidth / 2;
    const passed = Math.max(now - grip.at, 8) / 1000;
    rotate(dx / radius, dy / radius);
    spin.x += (dx / radius / passed - spin.x) * 0.35;
    spin.y += (dy / radius / passed - spin.y) * 0.35;
    Object.assign(grip, { x: event.clientX, y: event.clientY, at: now });
    wake();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      if (grip && performance.now() - grip.at > 90) spin = { x: 0, y: 0 };
      if (calm.matches) spin = { x: 0, y: 0 };
      grip = null;
      wake();
    });
  }
  on('click', (event) => {
    const held = root.hasAttribute('data-held');
    root.removeAttribute('data-held');
    const index = tiles.indexOf((event.target as Element).closest('button') as HTMLButtonElement);
    if (!held || event.detail === 0) aim(index === aimed ? -1 : index);
  });
  on('keydown', (event) => {
    const index = tiles.indexOf(document.activeElement as HTMLButtonElement);
    const way: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    const step = way[event.key];
    if (event.key === 'Escape') aim(-1);
    if (!step || index < 0) return;
    event.preventDefault();
    aim(neighbour(index, ...step), true);
  });
  const resized = new ResizeObserver(wake);
  resized.observe(root);
  rotate(0.5, 0.35);
  place();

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
.sphere {
  position: relative;
  width: var(--size);
  aspect-ratio: 1;
  perspective: 900px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.sphere[data-held] {
  cursor: grabbing;
}
.sphere-tile {
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--tile);
  padding: 0;
  border: 0;
  background: none;
  color: var(--foreground, #14171c);
  cursor: inherit;
}
.sphere-tile:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.sphere-tile > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .sphere-tile:hover > * {
    scale: 1.16;
  }
}
.sphere:active .sphere-tile > * {
  scale: 0.92;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .sphere-tile > * {
    transition: none;
  }
}
`;
