'use client';

import { useEffect, useRef, useState } from 'react';

export function FoldingPaper({
  label,
  onThrow,
  pace = 1.9,
  crease = 0.34,
  lamp = 0.5,
  power = 1.25,
}: FoldingPaperProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, crease, lamp, power });
  const told = useRef(onThrow);
  const sheet = useRef<ReturnType<typeof createSheet>>(null);
  const [state, setState] = useState<State>('flat');

  useEffect(() => {
    live.current = { pace, crease, lamp, power };
    told.current = onThrow;
    sheet.current?.wake();
  });

  useEffect(() => {
    const made = createSheet(root.current!, () => live.current, (next) => {
      setState(next);
      if (next === 'thrown') told.current?.();
    });
    sheet.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="paper">
      <style href="folding-paper" precedence="component">{css}</style>
      <div className="paper-stage" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={7} aria-valuenow={0} aria-valuetext="A flat sheet">
        <canvas aria-hidden="true" />
      </div>
      <button type="button" onClick={() => sheet.current?.act()}>{state === 'folded' ? 'Throw it' : 'Fold it'}</button>
    </div>
  );
}

export type State = 'flat' | 'folding' | 'folded' | 'thrown';

export type FoldingPaperProps = {
  label: string;
  onThrow?: () => void;
  pace?: number;
  crease?: number;
  lamp?: number;
  power?: number;
};

type Settings = { pace: number; crease: number; lamp: number; power: number };
type Flat = [x: number, y: number];
type Spot = [x: number, y: number, z: number];
type Shape = { sheet: Flat[]; flat: Flat[]; made: number[] };
type Facet = Shape & { folds: number[]; layer: number; side: number; wing: boolean };

const wide = 1;
const tall = 1.36;
const keel = 0.2;
const stages = ['A flat sheet', 'One corner folded', 'Both corners folded', 'One side folded in', 'Both sides folded in', 'Folded in half', 'Wings folded down', 'A paper plane'];

function foldLines() {
  const tip: Flat = [0, tall];
  const at = (angle: number): Flat => [Math.cos(angle), Math.sin(angle)];
  const [half, quarter] = [Math.PI / 4, Math.PI / 8];
  return [
    { spot: tip, way: at(-Math.PI / 2 - half), side: -1 },
    { spot: tip, way: at(-Math.PI / 2 + half), side: 1 },
    { spot: tip, way: at(-Math.PI / 2 - quarter), side: -1 },
    { spot: tip, way: at(-Math.PI / 2 + quarter), side: 1 },
  ];
}

const sideOf = (spot: Flat, way: Flat, [x, y]: Flat) => way[0] * (y - spot[1]) - way[1] * (x - spot[0]);

function cut(facet: Facet, spot: Flat, way: Flat, mark: number) {
  const parts = [1, -1].map((side) => {
    const part: Shape = { sheet: [], flat: [], made: [] };
    const add = (sheet: Flat, flat: Flat, made: number) => {
      part.sheet.push(sheet);
      part.flat.push(flat);
      part.made.push(made);
    };
    facet.flat.forEach((point, index) => {
      const next = (index + 1) % facet.flat.length;
      const [a, b] = [sideOf(spot, way, point) * side, sideOf(spot, way, facet.flat[next]!) * side];
      const made = facet.made[index]!;
      if (a >= -1e-9) add(facet.sheet[index]!, point, a < 1e-9 && b < -1e-9 ? mark : made);
      if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) {
        const t = a / (a - b);
        const mix = (p: Flat, q: Flat): Flat => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        add(mix(facet.sheet[index]!, facet.sheet[next]!), mix(point, facet.flat[next]!), a > 0 ? mark : made);
      }
    });
    return part.flat.length > 2 ? part : null;
  });
  return parts as [Shape | null, Shape | null];
}

function planOf() {
  const corners: Flat[] = [[-wide, -tall], [wide, -tall], [wide, tall], [-wide, tall]];
  let facets: Facet[] = [{ sheet: corners, flat: corners, made: [-1, -1, -1, -1], folds: [], layer: 0, side: 0, wing: false }];
  foldLines().forEach(({ spot, way, side }, index) => {
    const next: Facet[] = [];
    const moved: Facet[] = [];
    for (const facet of facets) {
      const [over, under] = cut(facet, spot, way, index);
      const [moving, staying] = side > 0 ? [over, under] : [under, over];
      if (staying) next.push({ ...facet, ...staying });
      if (moving) {
        const along = (point: Flat) => (point[0] - spot[0]) * way[0] + (point[1] - spot[1]) * way[1];
        const flipped = moving.flat.map((point): Flat => [2 * (spot[0] + way[0] * along(point)) - point[0], 2 * (spot[1] + way[1] * along(point)) - point[1]]);
        moved.push({ ...facet, sheet: moving.sheet, made: moving.made, flat: flipped, folds: [...facet.folds, index] });
      }
    }
    const top = Math.max(0, ...next.map(({ layer }) => layer));
    const most = Math.max(0, ...moved.map(({ layer }) => layer));
    for (const facet of moved) facet.layer = top + 1 + most - facet.layer;
    facets = [...next, ...moved];
  });
  for (const line of [0, -keel, keel]) {
    facets = facets.flatMap((facet) => {
      const [over, under] = cut(facet, [line, 0], [0, 1], line ? 5 : 4);
      return [over, under].flatMap((part) => (part ? [{ ...facet, ...part }] : []));
    });
  }
  for (const facet of facets) {
    const middle = facet.flat.reduce((sum, [x]) => sum + x, 0) / facet.flat.length;
    facet.side = Math.sign(middle);
    facet.wing = Math.abs(middle) > keel;
  }
  return facets;
}

const printed = Array.from({ length: 15 }, (_, index) => ({ y: 1.02 - index * 0.142, from: -0.74, to: index % 5 === 4 ? 0.06 + (index % 3) * 0.2 : 0.74 - ((index * 7) % 4) * 0.07 })).filter((_, index) => index !== 1);

function createSheet(root: HTMLElement, read: () => Settings, told: (state: State) => void) {
  const stage = root.querySelector<HTMLElement>('.paper-stage')!;
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const facets = planOf();
  const lines = foldLines();
  let at = 0;
  let goal: number | null = null;
  let flight = 0;
  let arriving = 1;
  let state: State = 'flat';
  let held: { pointer: number; x: number } | null = null;
  let [width, height] = [0, 0];
  let frame = 0;
  let last = 0;

  const ease = (from: number) => {
    const t = Math.min(1, Math.max(0, at - from));
    return t * t * (3 - 2 * t);
  };

  function pose() {
    const open = ease(6);
    return {
      corners: [0, 1, 2, 3].map((index) => ease(index) * Math.PI),
      half: ((ease(4) * 88 - open * 14) * Math.PI) / 180,
      wings: ((ease(5) * 168 - open * 94) * Math.PI) / 180,
      pitch: -0.3 - ease(4) * 0.35 - ease(6) * 0.42,
      roll: 0.12 - ease(4) * 0.5 - ease(6) * 0.2,
      yaw: -0.22 + ease(4) * 0.62 - ease(6) * 0.3,
    };
  }

  function place(facet: Facet, point: Flat, now: ReturnType<typeof pose>): Spot {
    let [x, y, z]: Spot = [point[0], point[1], 0];
    for (const index of facet.folds) {
      const { spot, way, side } = lines[index]!;
      const turn = now.corners[index]! * -side;
      const along = (x - spot[0]) * way[0] + (y - spot[1]) * way[1];
      const [fx, fy] = [spot[0] + way[0] * along, spot[1] + way[1] * along];
      const normal = [-way[1], way[0]] as const;
      const off = (x - fx) * normal[0] + (y - fy) * normal[1];
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const [across, up] = [off * c - z * s, off * s + z * c];
      [x, y, z] = [fx + normal[0] * across, fy + normal[1] * across, up];
    }
    z += facet.layer * 0.004 * Math.min(1, at);
    if (facet.wing) {
      const hinge = keel * facet.side;
      const turn = -now.wings * facet.side;
      const [dx, dz] = [x - hinge, z];
      [x, z] = [hinge + dx * Math.cos(turn) - dz * Math.sin(turn), dx * Math.sin(turn) + dz * Math.cos(turn)];
    }
    const turn = now.half * facet.side;
    return [x * Math.cos(turn) + z * Math.sin(turn), y, z * Math.cos(turn) - x * Math.sin(turn)];
  }

  function look([x, y, z]: Spot, now: ReturnType<typeof pose>): Spot {
    const [cr, sr, cp, sp, cy, sy] = [Math.cos(now.roll), Math.sin(now.roll), Math.cos(now.pitch), Math.sin(now.pitch), Math.cos(now.yaw), Math.sin(now.yaw)];
    [x, y] = [x * cr - y * sr, x * sr + y * cr];
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    return [x, y, z];
  }

  function within(line: (typeof printed)[number], shape: Flat[]) {
    let [low, high] = [line.from, line.to];
    const area = shape.reduce((sum, [x, y], i) => sum + x * shape[(i + 1) % shape.length]![1] - shape[(i + 1) % shape.length]![0] * y, 0);
    for (let i = 0; i < shape.length; i++) {
      const [a, b] = [shape[i]!, shape[(i + 1) % shape.length]!];
      const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
      const sign = Math.sign(area);
      const k = -ey * sign;
      const c = (ex * (line.y - a[1]) + ey * a[0]) * sign;
      if (Math.abs(k) < 1e-9) {
        if (c < 0) return null;
      } else if (k > 0) low = Math.max(low, -c / k);
      else high = Math.min(high, -c / k);
    }
    return high - low > 0.01 ? ([[low, line.y], [high, line.y]] as Flat[]) : null;
  }

  function show() {
    const { crease, lamp, power } = read();
    const now = pose();
    brush.clearRect(0, 0, width, height);
    const unit = Math.min(width / 2.9, height / 3.25);
    const away = flight ** 1.7;
    const [ox, oy] = [width / 2 + away * width * 0.95, height / 2 - away * height * 0.86 + Math.sin(flight * 5) * 26 + (1 - arriving) ** 2 * height * 1.3];
    const shrink = 1 - away * 0.55;
    const eye = 7;
    const shown = (spot: Spot): Flat => {
      const near = (eye / (eye - spot[2])) * unit * shrink;
      return [ox + spot[0] * near, oy - spot[1] * near];
    };
    const light = [-0.35 + lamp * 0.3, 0.55, 0.76] as const;
    const drawn = facets.map((facet) => {
      const spots = facet.sheet.map((point) => look(place(facet, point, now), now));
      const [a, b, c] = spots as [Spot, Spot, Spot];
      const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]] as [Spot, Spot];
      let normal: Spot = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const long = Math.hypot(...normal) || 1;
      normal = [normal[0] / long, normal[1] / long, normal[2] / long];
      const front = normal[2] >= 0;
      const facing = front ? normal : ([-normal[0], -normal[1], -normal[2]] as Spot);
      const shade = 0.64 + 0.36 * power * 0.9 * Math.max(0, facing[0] * light[0] + facing[1] * light[1] + facing[2] * light[2]);
      const folding = facet.folds.some((index) => now.corners[index]! > 0 && now.corners[index]! < Math.PI);
      const plate = at > 4 ? (facet.wing ? 2 : 1) * (facet.side || 1) : folding ? 9 : 0;
      return { facet, spots, front, shade, plate };
    });
    const depths = new Map<number, { sum: number; count: number; up: number }>();
    for (const { plate, spots, facet } of drawn) {
      const each = depths.get(plate) ?? { sum: 0, count: 0, up: 1 };
      for (const spot of spots) {
        each.sum += spot[2];
        each.count++;
      }
      if (facet.layer === 0) {
        const top = facet.sheet.map((point) => place(facet, point, now));
        const [a, b, c] = top.map((spot) => look(spot, now)) as [Spot, Spot, Spot];
        each.up = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) || 1;
      }
      depths.set(plate, each);
    }
    const depthOf = (plate: number) => (plate === 9 ? 99 : depths.get(plate)!.sum / depths.get(plate)!.count);
    drawn.sort((a, b) => depthOf(a.plate) - depthOf(b.plate) || (a.facet.layer - b.facet.layer) * depths.get(a.plate)!.up);
    brush.lineJoin = 'round';
    for (const { facet, spots, front, shade } of drawn) {
      const tone = front ? [251, 250, 244] : [236, 199, 118];
      const fill = `rgb(${tone.map((value) => Math.round(Math.min(255, value * shade))).join(' ')})`;
      brush.beginPath();
      spots.map(shown).forEach(([x, y], index) => (index ? brush.lineTo(x, y) : brush.moveTo(x, y)));
      brush.closePath();
      brush.fillStyle = brush.strokeStyle = fill;
      brush.lineWidth = 0.8;
      brush.fill();
      brush.stroke();
      brush.strokeStyle = `rgb(60 52 34 / ${crease})`;
      brush.lineWidth = 1;
      brush.beginPath();
      facet.sheet.forEach((_, index) => {
        if (facet.made[index]! > -1 && at <= facet.made[index]! + 0.02) return;
        const [a, b] = [shown(spots[index]!), shown(spots[(index + 1) % spots.length]!)];
        brush.moveTo(...a);
        brush.lineTo(...b);
      });
      brush.stroke();
      if (!front) continue;
      brush.strokeStyle = `rgb(76 84 94 / ${(0.62 * shade).toFixed(2)})`;
      brush.lineWidth = Math.max(1.4, unit * 0.026 * shrink);
      brush.lineCap = 'butt';
      brush.beginPath();
      printed.forEach((line) => {
        const ends = within(line, facet.sheet);
        if (!ends) return;
        const [a, b] = ends.map((point) => shown(look(place(facet, point, now), now))) as [Flat, Flat];
        brush.moveTo(...a);
        brush.lineTo(...b);
      });
      brush.stroke();
    }
  }

  function say() {
    const step = Math.floor(at + 0.001);
    const text = flight ? 'Thrown' : stages[step]!;
    stage.ariaValueNow = String(step);
    if (stage.ariaValueText !== text) stage.ariaValueText = text;
    const next: State = flight ? 'thrown' : at >= 6.999 ? 'folded' : at > 0 ? 'folding' : 'flat';
    if (next !== state) told((state = next));
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { pace } = read();
    if (goal !== null) {
      const way = goal - at;
      const step = seconds * pace * (Math.abs(way) < 0.5 ? 0.9 : 1.15);
      at += Math.sign(way) * Math.min(Math.abs(way), step);
      if (calm.matches) at = goal;
      if (at === goal) goal = null;
    }
    if (flight) {
      flight = calm.matches ? 1.25 : flight + seconds * 0.95;
      if (flight > 1.2) [flight, at, arriving] = [0, 0, calm.matches ? 1 : 0];
    } else if (arriving < 1) arriving = Math.min(1, arriving + seconds * 1.9);
    say();
    show();
    frame = goal !== null || flight || arriving < 1 ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(next: number) {
    if (flight) return;
    goal = Math.min(7, Math.max(0, next));
    wake();
  }

  stage.addEventListener('pointerdown', (event) => {
    if (held || event.button !== 0 || flight) return;
    stage.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX };
    goal = null;
  }, { signal: quit.signal });
  stage.addEventListener('pointermove', (event) => {
    if (held?.pointer !== event.pointerId) return;
    at = Math.min(7, Math.max(0, at + ((event.clientX - held.x) / Math.max(260, width * 0.8)) * 7));
    held.x = event.clientX;
    wake();
  }, { signal: quit.signal });
  for (const end of ['pointerup', 'pointercancel'] as const) {
    stage.addEventListener(end, (event) => {
      if (held?.pointer !== event.pointerId) return;
      held = null;
      go(Math.round(at));
    }, { signal: quit.signal });
  }
  stage.addEventListener('keydown', (event) => {
    const now = goal ?? Math.round(at);
    const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: 7 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    const sharp = Math.min(2, devicePixelRatio || 1);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    brush.setTransform(sharp, 0, 0, sharp, 0, 0);
    show();
  });
  resized.observe(canvas);

  return {
    wake,
    act() {
      if (flight) return;
      if (at < 6.999) return go(7);
      flight = 0.0001;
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
.paper {
  display: grid;
  grid-template-rows: 1fr auto;
  justify-items: center;
  width: 100%;
  height: 100%;
}
.paper-stage {
  position: relative;
  width: 100%;
  min-height: 0;
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
}
.paper-stage:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -6px;
}
.paper canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.paper button {
  min-height: 52px;
  margin: 10px 0 24px;
  padding: 0 28px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
}
.paper button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.paper button {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.paper button:active {
  translate: 0 3px;
  transition-duration: 0s;
}
@media (hover: hover) {
  .paper button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .paper button {
    transition: none;
  }
}
`;
