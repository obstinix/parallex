'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

export function FilteredGrid({
  label,
  items,
  only,
  cell = 150,
  gap = 14,
  stiffness = 190,
  damping = 21,
  sprout = 0.05,
}: FilteredGridProps) {
  const root = useRef<HTMLUListElement>(null);
  const live = useRef({ stiffness, damping, sprout });
  const bed = useRef<ReturnType<typeof createBed>>(null);

  useEffect(() => {
    live.current = { stiffness, damping, sprout };
  });

  useEffect(() => {
    const made = createBed(root.current!, () => live.current);
    bed.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => bed.current?.sort(only), [only]);

  return (
    <ul ref={root} className="sift" aria-label={label} style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${cell}px, 46%), 1fr))`, gap }}>
      <style href="filtered-grid" precedence="component">{css}</style>
      {items.map(({ id, kind, body }) => (
        <li key={id} className="sift-item" data-kind={kind}>
          <div className="sift-body">{body}</div>
        </li>
      ))}
    </ul>
  );
}

export type FilteredGridProps = {
  label: string;
  items: { id: string; kind: string; body: ReactNode }[];
  only: string | null;
  cell?: number;
  gap?: number;
  stiffness?: number;
  damping?: number;
  sprout?: number;
};

type Settings = { stiffness: number; damping: number; sprout: number };
type Plant = { item: HTMLElement; body: HTMLElement; here: boolean; x: number; y: number; vx: number; vy: number; grown: number; speed: number; wait: number; left: number; top: number };

function createBed(root: HTMLElement, read: () => Settings) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const plants: Plant[] = [...root.querySelectorAll<HTMLElement>('.sift-item')].map((item) => ({
    item,
    body: item.querySelector<HTMLElement>('.sift-body')!,
    here: true,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    grown: 1,
    speed: 0,
    wait: 0,
    left: 0,
    top: 0,
  }));
  let tall = { at: 0, speed: 0, goal: 0 };
  let frame = 0;
  let last = 0;

  function place() {
    for (const plant of plants) [plant.left, plant.top] = [plant.item.offsetLeft, plant.item.offsetTop];
  }

  function show(moving: boolean) {
    for (const { item, body, here, x, y, grown } of plants) {
      item.style.transform = x || y ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` : '';
      const up = Math.max(0, grown);
      body.style.transform = up === 1 ? '' : `scale(${(0.35 + up * 0.65).toFixed(4)}, ${up.toFixed(4)})`;
      body.style.visibility = up < 0.02 ? 'hidden' : '';
      if (!here && !moving) item.hidden = true;
    }
    root.style.height = moving ? `${tall.at.toFixed(1)}px` : '';
    root.toggleAttribute('data-moving', moving);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    const pull = (away: number, speed: number) => (away * stiffness - speed * damping) * seconds;
    for (const plant of plants) {
      plant.vx += pull(-plant.x, plant.vx);
      plant.vy += pull(-plant.y, plant.vy);
      plant.x += plant.vx * seconds;
      plant.y += plant.vy * seconds;
      plant.wait = Math.max(0, plant.wait - seconds);
      const goal = plant.here ? 1 : 0;
      if (!plant.wait) plant.speed += ((goal - plant.grown) * stiffness * (goal ? 1.2 : 2) - plant.speed * damping * (goal ? 0.72 : 1.5)) * seconds;
      plant.grown += plant.speed * seconds;
      const still = Math.hypot(plant.x, plant.y) < 0.15 && Math.hypot(plant.vx, plant.vy) < 3 && Math.abs(goal - plant.grown) < 0.004 && Math.abs(plant.speed) < 0.05;
      if (still) Object.assign(plant, { x: 0, y: 0, vx: 0, vy: 0, grown: goal, speed: 0 });
      else busy = true;
    }
    tall.speed += pull(tall.goal - tall.at, tall.speed);
    tall.at += tall.speed * seconds;
    if (Math.abs(tall.goal - tall.at) > 0.3) busy = true;
    show(busy);
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  return {
    sort(only: string | null) {
      const before = root.offsetHeight;
      const seen = new Map(plants.map((plant) => [plant, { left: plant.item.offsetLeft + plant.x, top: plant.item.offsetTop + plant.y, shown: !plant.item.hidden }]));
      root.style.height = '';
      let waiting = 0;
      for (const plant of plants) {
        const wanted = !only || plant.item.dataset.kind === only;
        const { left, top, shown } = seen.get(plant)!;
        if (!wanted && shown) Object.assign(plant.item.style, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${plant.item.offsetWidth}px` });
        if (wanted) Object.assign(plant.item.style, { position: '', left: '', top: '', width: '' });
        if (wanted) plant.item.hidden = false;
        plant.item.inert = !wanted;
        plant.item.ariaHidden = wanted ? null : 'true';
      }
      place();
      for (const plant of plants) {
        const wanted = !only || plant.item.dataset.kind === only;
        const { left, top, shown } = seen.get(plant)!;
        if (wanted && shown && plant.grown > 0.05) Object.assign(plant, { x: left - plant.left, y: top - plant.top });
        else Object.assign(plant, { x: 0, y: 0, vx: 0, vy: 0 });
        if (wanted && !plant.here) plant.wait = waiting += read().sprout;
        plant.here = wanted;
      }
      tall = { at: before, speed: tall.speed, goal: root.offsetHeight };
      if (calm.matches) {
        for (const plant of plants) Object.assign(plant, { x: 0, y: 0, grown: plant.here ? 1 : 0, speed: 0 });
        return show(false);
      }
      show(true);
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
    },
  };
}

const css = `
.sift {
  position: relative;
  display: grid;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sift-item[hidden] {
  display: none;
}
.sift-body {
  height: 100%;
  transform-origin: 50% 100%;
}
`;
