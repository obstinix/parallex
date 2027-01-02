'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function Orbit({
  label,
  centre,
  bodies,
  tilt = 64,
  pull = 1.6,
  friction = 0.75,
  depth = 0.34,
}: OrbitProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ tilt, pull, friction, depth });
  const sky = useRef<ReturnType<typeof createSky>>(null);

  useEffect(() => {
    live.current = { tilt, pull, friction, depth };
    sky.current?.wake();
  }, [tilt, pull, friction, depth]);

  useEffect(() => {
    const made = createSky(root.current!, () => live.current);
    sky.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="orbit" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={360} aria-valuenow={0} aria-valuetext="0 degrees">
      <style href="orbit" precedence="component">{css}</style>
      <svg className="orbit-paths" aria-hidden="true">
        {bodies.map((_, index) => (
          <ellipse key={index} />
        ))}
      </svg>
      <div className="orbit-centre">{centre}</div>
      {bodies.map(({ far, start, body }, index) => (
        <div key={index} className="orbit-body" data-far={far} data-start={start}>{body}</div>
      ))}
    </div>
  );
}

export type OrbitProps = {
  label: string;
  centre: ReactNode;
  bodies: { far: number; start: number; body: ReactNode }[];
  tilt?: number;
  pull?: number;
  friction?: number;
  depth?: number;
};

type Settings = { tilt: number; pull: number; friction: number; depth: number };

function createSky(root: HTMLElement, read: () => Settings) {
  const centre = root.querySelector<HTMLElement>('.orbit-centre')!;
  const paths = [...root.querySelectorAll<SVGEllipseElement>('.orbit-paths ellipse')];
  const bodies = [...root.querySelectorAll<HTMLElement>('.orbit-body')].map((element) => ({ element, far: Number(element.dataset.far), start: (Number(element.dataset.start) * Math.PI) / 180 }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let turn = 0;
  let speed = 0;
  let goal: number | null = null;
  let lean = 0;
  let leaning = 0;
  let held: { pointer: number; x: number; y: number; at: number } | null = null;
  let frame = 0;
  let last = 0;

  function show() {
    const { tilt, pull, depth } = read();
    const [wide, tall] = [root.clientWidth, root.clientHeight];
    const [across, down] = [wide / 2 - 44, tall / 2 - 70];
    const still = Math.max(Math.cos((tilt * Math.PI) / 180), Math.min(0.85, (down / across) * 0.8));
    const angle = (Math.min(88, Math.max(15, (Math.acos(still) * 180) / Math.PI + lean)) * Math.PI) / 180;
    const flat = Math.cos(angle);
    const size = Math.min(across, down / still) / Math.max(...bodies.map(({ far }) => far));
    const [cx, cy] = [wide / 2, tall / 2];
    bodies.forEach(({ element, far, start }, index) => {
      const at = start + turn / far ** pull;
      const [x, z] = [Math.cos(at) * far * size, Math.sin(at) * far];
      const near = 1 + z * depth * Math.sin(angle);
      const y = z * size * flat;
      element.style.transform = `translate(-50%, -50%) translate(${(cx + x * (1 + (near - 1) * 0.25)).toFixed(1)}px, ${(cy + y).toFixed(1)}px) scale(${near.toFixed(4)})`;
      element.style.zIndex = String(Math.round(1000 + z * 900));
      paths[index]!.setAttribute('cx', cx.toFixed(1));
      paths[index]!.setAttribute('cy', cy.toFixed(1));
      paths[index]!.setAttribute('rx', (far * size).toFixed(1));
      paths[index]!.setAttribute('ry', (far * size * flat).toFixed(1));
    });
    centre.style.transform = `translate(-50%, -50%) translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
    const degrees = Math.round((((turn * 180) / Math.PI) % 360) + 360) % 360;
    root.ariaValueNow = String(degrees);
    root.ariaValueText = `${degrees} degrees`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    if (!held) {
      if (goal !== null) speed += ((goal - turn) * 60 - speed * 13) * seconds;
      else {
        speed *= Math.exp(-read().friction * seconds);
        speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - 0.05 * seconds);
      }
      turn += speed * seconds;
      leaning += (-lean * 46 - leaning * 9) * seconds;
      lean += leaning * seconds;
      if (calm.matches) [speed, lean, leaning, turn] = [0, 0, 0, goal ?? turn];
      if (goal !== null && Math.abs(goal - turn) < 0.002 && Math.abs(speed) < 0.01) [turn, speed, goal] = [goal, 0, null];
      if (Math.abs(lean) < 0.05 && Math.abs(leaning) < 0.5) [lean, leaning] = [0, 0];
    }
    show();
    frame = held || speed || lean || (goal !== null && goal !== turn) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp };
    [speed, goal] = [0, null];
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const box = root.getBoundingClientRect();
    const front = event.clientY > box.top + box.height / 2 ? -1 : 1;
    const by = ((event.clientX - held.x) / (box.width * 0.34)) * front;
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    turn += by;
    speed += (by / seconds - speed) * 0.35;
    lean = Math.max(-34, Math.min(20, lean - (event.clientY - held.y) * 0.16));
    Object.assign(held, { x: event.clientX, y: event.clientY, at: event.timeStamp });
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    if (event.timeStamp - held.at > 80) speed = 0;
    speed = Math.max(-9, Math.min(9, speed));
    held = null;
    wake();
  }

  function press(event: KeyboardEvent) {
    const by = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1, PageUp: -4, PageDown: 4 }[event.key];
    if (!by) return;
    event.preventDefault();
    goal = (goal ?? turn) + by * 0.35;
    wake();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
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
.orbit {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: clip;
  isolation: isolate;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.orbit:active {
  cursor: grabbing;
}
.orbit:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.orbit-paths {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.orbit-paths ellipse {
  fill: none;
  stroke: var(--slate, #4c545e);
  stroke-width: 1.5;
  opacity: 0.5;
}
.orbit-centre,
.orbit-body {
  position: absolute;
  top: 0;
  left: 0;
}
.orbit-centre {
  z-index: 1000;
}
.orbit-body > *, .orbit-centre > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .orbit-body:hover > * {
    scale: 1.1;
  }
}
.orbit:active .orbit-centre > * {
  scale: 0.93;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .orbit-body > *, .orbit-centre > * {
    transition: none;
  }
}
`;
