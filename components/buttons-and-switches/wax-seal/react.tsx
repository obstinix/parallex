'use client';

import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef } from 'react';

export function WaxSeal({
  ref,
  label,
  onSeal,
  submits = false,
  sound = false,
  width = 400,
  hold = 520,
  flow = 46,
  sets = 2400,
  lean = 24,
}: WaxSealProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ sound, hold, flow, sets, lean });
  const desk = useRef<ReturnType<typeof createDesk>>(null);
  const told = useRef({ onSeal, submits });

  useEffect(() => {
    live.current = { sound, hold, flow, sets, lean };
    told.current = { onSeal, submits };
    desk.current?.wake();
  }, [sound, hold, flow, sets, lean, onSeal, submits]);

  useEffect(() => {
    const made = createDesk(root.current!, () => live.current, (whole) => {
      told.current.onSeal?.(whole);
      if (whole && told.current.submits) root.current?.form?.requestSubmit();
    });
    desk.current = made;
    return () => made.stop();
  }, []);

  useImperativeHandle(ref, () => ({
    press: () => desk.current?.press(),
    shine: (lamp, lift) => desk.current?.shine(lamp, lift),
  }));

  return (
    <button ref={root} type="button" className="wax" style={{ '--width': `${width}px` } as CSSProperties}>
      <style href="wax-seal" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <span className="wax-word">{label}</span>
    </button>
  );
}

export type WaxSealHandle = {
  press: () => void;
  shine: (lamp: readonly [x: number, y: number, z: number], lift?: number) => void;
};

export type WaxSealProps = {
  ref?: Ref<WaxSealHandle>;
  label: string;
  onSeal?: (whole: boolean) => void;
  submits?: boolean;
  sound?: boolean;
  width?: number;
  hold?: number;
  flow?: number;
  sets?: number;
  lean?: number;
};

type Settings = { sound: boolean; hold: number; flow: number; sets: number; lean: number };

function createDesk(root: HTMLButtonElement, read: () => Settings, sealed: (whole: boolean) => void) {
  const canvas = root.querySelector('canvas')!;
  const [W, H] = [252, 164];
  const DIE = 33;
  const SECTORS = 48;
  const [THICK, THIN] = [15, 3.6];
  const [X, Y] = [-22, -12];
  const desk = after(turn('x', -0.86), turn('z', 0.05), move(0, 0, 62));
  const voice = createVoice(() => read().sound);

  let held = false;
  let alone = false;
  let down = 0;
  let speed = 0;
  let near = 0;
  let warm = 0;
  let touching = false;
  let sunk = 0;
  let wet = 1;
  let made = false;
  let changed = true;
  let way = 0.6;
  let since = 0;
  let start = new Float32Array(SECTORS).fill(27);
  const edge = Float32Array.from(start);
  const give = new Float32Array(SECTORS);

  const fold = (side: number): Item => ({
    shape: grid(18, 10, (u, v) => {
      const x = (u - 0.5) * W;
      const reach = (1 - Math.abs(u - 0.5) * 2) ** 0.94;
      const y = (H / 2 - (H / 2 + 9) * v * reach) * side;
      return side > 0 ? [x, y, 3.2 + Math.sin(v * Math.PI) * 4.4 + (1 - v) * 0.6] : [-x, y, 2 + Math.sin(v * Math.PI) * 3.2];
    }),
    stuff: 'paper', tint: side > 0 ? '#e9dbbd' : '#dccba8', at: desk,
  });
  const flap = (side: number): Item => ({
    shape: grid(10, 14, (u, v) => {
      const reach = 1 - Math.abs(v - 0.5) * 2;
      return [(-W / 2 + (W / 2 - 14) * u * reach) * side, (0.5 - v) * H * side, 1 + u * 1.4];
    }),
    stuff: 'paper', tint: '#d3c19c', at: desk,
  });
  const envelope: Item[] = [
    { shape: slab(plate(W, H, 2, 2), 1.4, 0.3, 1), stuff: 'paper', tint: '#e9dcc0', at: desk },
    flap(1), flap(-1), fold(-1), fold(1),
  ];
  const stand = (shape: Shape) => put(shape, turn('x', Math.PI / 2));
  const die = stand(lathe([[0, 0], [30.5, 0], [33, 1.6], [33, 8.6], [31, 11], [24, 13], [16, 17], [12.4, 24], [12, 31], [14.6, 33], [14.6, 38], [11, 40]], 64, 0.55));
  const grasp = stand(lathe([[11, 39.5], [13.4, 41], [13.4, 45], [10.4, 48], [10, 54], [15, 66], [20, 82], [21.6, 95], [19.4, 108], [12.6, 117], [5, 120.4], [0, 121]], 56, 0));
  const wax = blank();
  const marks: Spot[] = [[-14, 11], [0, 11], [14, 11], [0, -2.5], [0, -16]];

  const gap = () => 1 / Math.sqrt(1 / THICK ** 2 + sunk * (1 / THIN ** 2 - 1 / THICK ** 2));
  const tilt = () => (read().lean / 57) * (1 - sunk) ** 1.2;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const tone = (a: string, b: string, t: number) => `#${[1, 3, 5].map((n) => Math.round(mix(Number.parseInt(a.slice(n, n + 2), 16), Number.parseInt(b.slice(n, n + 2), 16), t)).toString(16).padStart(2, '0')).join('')}`;

  function pour() {
    const old = made || sunk > 0;
    start = old ? Float32Array.from(edge) : new Float32Array(SECTORS).fill(27);
    way = Math.random() * TAU;
    const waves = [2, 3, 4, 5, 8].map((many, n) => [many, (0.11 - n * 0.016) * (0.5 + Math.random()), Math.random() * TAU] as const);
    const runs = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => [Math.random() * TAU, 0.1 + Math.random() * 0.2] as const);
    for (let n = 0; n < SECTORS; n++) {
      const a = (n / SECTORS) * TAU;
      give[n] = 1 + waves.reduce((sum, [many, tall, late]) => sum + Math.sin(a * many + late) * tall, 0) + runs.reduce((sum, [at, far]) => sum + far * Math.exp(-((Math.atan2(Math.sin(a - at), Math.cos(a - at)) / 0.2) ** 2)), 0);
    }
    sunk = 0;
    made = false;
  }

  function sink(seconds: number) {
    const { hold, flow } = read();
    const before = sunk;
    sunk = Math.min(1, sunk + (seconds * 1000) / hold);
    for (let n = 0; n < SECTORS; n++) {
      const a = (n / SECTORS) * TAU;
      const first = Math.max(0, Math.cos(a - way - Math.PI)) * (1 - sunk) * 0.5;
      const far = flow * give[n]! * (1 + first * 0.4);
      const share = (1 - gap() / THICK) / (1 - THIN / THICK);
      edge[n] = mix(start[n]!, far, share);
    }
    wet = 1;
    changed = true;
    if (before < 1 && sunk >= 1) voice.say(74, 0.3, 0.12, [[1, 1], [1.6, 0.3]]);
  }

  function shape() {
    const height = gap();
    const slope = tilt();
    const flat = ease(sunk);
    const [cx, cy] = [Math.cos(way), Math.sin(way)];
    renew(wax, grid(160, 60, (u, v) => {
      const a = -u * TAU;
      const at = (1 - u) * SECTORS;
      const [low, part] = [Math.floor(at), at - Math.floor(at)];
      const far = mix(edge[low % SECTORS]!, edge[(low + 1) % SECTORS]!, ease(part));
      const r = v * far;
      const [x, y] = [Math.cos(a) * r, Math.sin(a) * r];
      const dome = 16 * Math.sqrt(Math.max(0, 1 - v ** 2.3));
      const out = far > DIE + 2 ? Math.max(0, r - DIE) / (far - DIE) : v;
      const ring = 11 * Math.sqrt(Math.max(0, 1 - out ** 2.3)) * (1 + Math.sin(a * 4 + way) * 0.12);
      const free = mix(dome, ring, flat);
      if (r >= DIE || sunk === 0) return [x, y, free] as const;
      let cut = height + slope * (x * cx + y * cy);
      for (const [mx, my] of marks) cut += 3.6 * (1 - Math.min(1, Math.max(0, (Math.hypot(x - mx, y - my) - 3.9) / 2.2)) ** 2);
      cut += 1.5 * Math.max(0, 1 - Math.abs(r - DIE + 5) / 1.3);
      cut += 7.4 * Math.max(0, (r - DIE + 2.2) / 2.2) ** 2;
      return [x, y, Math.min(free, Math.max(1.8, cut))] as const;
    }, true));
    changed = false;
  }

  function items(): Item[] {
    if (changed) shape();
    const e = Math.min(1.02, Math.max(-0.06, down));
    const slope = touching ? tilt() : mix(0, tilt(), Math.max(0, e));
    const rise = Math.sin(Math.min(1, Math.max(0, e)) * Math.PI) * 44 + warm * 7 * (1 - e);
    const at = after(
      grow(1.12),
      turn('y', Math.cos(way) * -slope + warm * 0.07 * (1 - e) + speed * 0.012),
      turn('x', Math.sin(way) * slope),
      move(mix(82, X, e), mix(-2, Y, e), mix(4.6, 6.4 + gap() * 1.12, e) + rise),
      desk,
    );
    return [
      ...envelope,
      { shape: wax, stuff: 'wax', tint: tone('#8a1916', '#a51c17', wet), rough: 0.36 - wet * 0.27, at: after(grow(1.12), move(X, Y, 6.4), desk) },
      { shape: die, stuff: 'brass', tint: '#d6a548', rough: 0.17, worn: 0.7, at },
      { shape: grasp, stuff: 'walnut', tint: '#6d3517', rough: 0.24 - warm * 0.07, worn: 0.8, seam: 5, at },
    ];
  }

  function step(seconds: number) {
    const calm = easel.calm.matches;
    const goal = held || alone ? 1 : 0;
    speed += ((goal - down) * 1500 - speed * (goal ? 76 : 52)) * seconds;
    down += speed * seconds;
    if (goal && !touching && down > 0.975) {
      touching = true;
      down = 1;
      speed = 0;
      if (made || wet < 0.06 || sunk === 0) pour();
      voice.say(110, 0.22, 0.08, [[1, 1], [2.2, 0.3]]);
      voice.rustle(0.12, 0.3, 320);
    }
    if (touching && goal) {
      down = 1;
      speed = 0;
      if (calm && held) return false;
      sink(seconds);
      if (alone && sunk >= 1) {
        since += seconds;
        if (since > 0.12) lift();
      }
    }
    if (!touching && !goal && wet > 0 && (made || sunk > 0)) wet = Math.max(0, wet - (seconds * 1000) / read().sets);
    const wanted = goal ? 1 : near;
    warm += (wanted - warm) * Math.min(1, 24 * seconds);
    if (goal || Math.abs(down) + Math.abs(speed) * 0.02 > 0.002 || Math.abs(wanted - warm) > 0.01) return true;
    down = speed = 0;
    return wet > 0 && (made || sunk > 0);
  }

  function begin() {
    if (held || alone) return;
    held = true;
    since = performance.now();
    root.toggleAttribute('data-held', true);
    easel.wake();
  }

  function lift() {
    const was = touching;
    if (held && easel.calm.matches && touching) for (let left = (performance.now() - since) / 1000; left > 0 && sunk < 1; left -= 1 / 120) sink(1 / 120);
    held = alone = touching = false;
    root.toggleAttribute('data-held', false);
    if (was) {
      made = sunk > 0.92;
      if (made) sunk = 1;
      changed = true;
      speed = -3;
      voice.rustle(0.1, 0.12, 1900);
      sealed(made);
    }
    easel.wake();
  }

  function press() {
    if (held || alone) return;
    alone = true;
    since = 0;
    easel.wake();
  }

  const easel = createEasel(canvas, { wide: 400, tall: 300, originX: 190, originY: 200 }, { items, step });
  const listen = { signal: easel.signal };

  root.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    begin();
  }, listen);
  for (const type of ['pointerup', 'pointercancel', 'blur'] as const) root.addEventListener(type, () => held && lift(), listen);
  for (const [type, on] of [['pointerenter', 1], ['pointerleave', 0]] as const) {
    root.addEventListener(type, () => {
      near = on;
      easel.wake();
    }, listen);
  }
  root.addEventListener('contextmenu', (event) => held && event.preventDefault(), listen);
  root.addEventListener('keydown', (event) => {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) begin();
  }, listen);
  root.addEventListener('keyup', (event) => {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (held) lift();
  }, listen);
  root.addEventListener('click', (event) => event.detail === 0 && press(), listen);

  return {
    press,
    wake: easel.wake,
    shine: easel.shine,
    stop() {
      easel.stop();
      voice.stop();
    },
  };
}

type Vec = readonly [number, number, number];

type Spot = readonly [number, number];

type Shape = { points: number[]; normals: number[]; places: number[]; faces: number[]; age?: number };

type Matrix = Float32Array;

type Stuff = 'brass' | 'steel' | 'iron' | 'enamel' | 'tin' | 'walnut' | 'cotton' | 'felt' | 'wax' | 'paper' | 'glass' | 'rubber';

type Item = { shape: Shape; stuff: Stuff; tint: string; at?: Matrix; art?: HTMLCanvasElement; fresh?: number; rough?: number; worn?: number; scale?: number; seam?: number; glow?: number; hidden?: boolean };

type Box = { wide: number; tall: number; originX: number; originY: number };

type Scene = Box & { lamp: Vec; ground: Vec; items: readonly Item[]; ratio: number; busy: boolean; lift?: number; pool?: readonly [x: number, y: number, far: number, strength: number] };

const TAU = Math.PI * 2;

const move = (x = 0, y = 0, z = 0): Matrix => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);

const grow = (x: number, y = x, z = x): Matrix => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);

const turn = (axis: 'x' | 'y' | 'z', angle: number): Matrix => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  if (axis === 'x') return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  if (axis === 'y') return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
};

const after = (...all: Matrix[]): Matrix =>
  all.reduce((a, b) => {
    const out = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) out[i * 4 + j] = out[i * 4 + j]! + a[i * 4 + k]! * b[k * 4 + j]!;
    return out;
  });

const blank = (): Shape => ({ points: [], normals: [], places: [], faces: [] });

function join(...shapes: Shape[]): Shape {
  const out = blank();
  for (const each of shapes) {
    const from = out.points.length / 3;
    for (const n of each.points) out.points.push(n);
    for (const n of each.normals) out.normals.push(n);
    for (const n of each.places) out.places.push(n);
    for (const n of each.faces) out.faces.push(n + from);
  }
  return out;
}

function put(shape: Shape, at: Matrix): Shape {
  const out = blank();
  out.faces = shape.faces;
  out.places = shape.places;
  for (let n = 0; n < shape.points.length; n += 3) {
    const [x, y, z] = [shape.points[n]!, shape.points[n + 1]!, shape.points[n + 2]!];
    const [a, b, c] = [shape.normals[n]!, shape.normals[n + 1]!, shape.normals[n + 2]!];
    for (let k = 0; k < 3; k++) out.points.push(at[k]! * x + at[4 + k]! * y + at[8 + k]! * z + at[12 + k]!);
    for (let k = 0; k < 3; k++) out.normals.push(at[k]! * a + at[4 + k]! * b + at[8 + k]! * c);
  }
  return out;
}

function grid(across: number, down: number, where: (u: number, v: number) => Vec, closed = false): Shape {
  const out = blank();
  const wide = across + 1;
  for (let j = 0; j <= down; j++) {
    for (let i = 0; i <= across; i++) {
      const [x, y, z] = where(closed ? (i % across) / across : i / across, j / down);
      out.points.push(x, y, z);
      out.places.push(i / across, 1 - j / down);
      if (i === across || j === down) continue;
      const a = j * wide + i;
      out.faces.push(a, a + wide, a + 1, a + 1, a + wide, a + wide + 1);
    }
  }
  const at = (i: number, j: number, k: number) => out.points[(j * wide + i) * 3 + k]!;
  for (let j = 0; j <= down; j++) {
    for (let i = 0; i <= across; i++) {
      const [l, r] = closed ? [i ? i - 1 : across - 1, i < across ? i + 1 : 1] : [Math.max(0, i - 1), Math.min(across, i + 1)];
      const [u, d] = [Math.max(0, j - 1), Math.min(down, j + 1)];
      const [ax, ay, az] = [at(r, j, 0) - at(l, j, 0), at(r, j, 1) - at(l, j, 1), at(r, j, 2) - at(l, j, 2)];
      const [bx, by, bz] = [at(i, u, 0) - at(i, d, 0), at(i, u, 1) - at(i, d, 1), at(i, u, 2) - at(i, d, 2)];
      const [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
      const long = Math.hypot(nx, ny, nz) || 1;
      out.normals.push(nx / long, ny / long, nz / long);
    }
  }
  return out;
}

function lathe(profile: readonly (readonly [radius: number, height: number])[], around = 48, crisp = 0.5): Shape {
  const out = blank();
  let along = 0;
  const total = profile.reduce((sum, [r, y], n) => (n ? sum + Math.hypot(r - profile[n - 1]![0], y - profile[n - 1]![1]) : 0), 0);
  const slopes = profile.slice(1).map(([r, y], n) => {
    const [dr, dy] = [r - profile[n]![0], y - profile[n]![1]];
    const long = Math.hypot(dr, dy) || 1;
    return [dy / long, -dr / long] as const;
  });
  for (let n = 0; n < profile.length - 1; n++) {
    const from = out.points.length / 3;
    const own = slopes[n]!;
    const ends = [n - 1, n + 1].map((at) => {
      const other = slopes[at];
      if (!other || other[0] * own[0] + other[1] * own[1] < crisp) return own;
      const sum = [other[0] + own[0], other[1] + own[1]] as const;
      const long = Math.hypot(...sum) || 1;
      return [sum[0] / long, sum[1] / long] as const;
    });
    const step = Math.hypot(profile[n + 1]![0] - profile[n]![0], profile[n + 1]![1] - profile[n]![1]);
    for (let end = 0; end < 2; end++) {
      const [r, y] = profile[n + end]!;
      const [nr, ny] = ends[end]!;
      for (let i = 0; i <= around; i++) {
        const angle = (i / around) * TAU;
        out.points.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
        out.normals.push(Math.sin(angle) * nr, ny, Math.cos(angle) * nr);
        out.places.push(i / around, (along + step * end) / total);
      }
    }
    along += step;
    for (let i = 0; i < around; i++) {
      const [a, c] = [from + i, from + i + around + 1];
      out.faces.push(a, a + 1, c, a + 1, c + 1, c);
    }
  }
  return out;
}

const plate = (wide: number, tall: number, r: number, steps = 7): Spot[] => {
  const out: Spot[] = [];
  const [x, y] = [wide / 2 - r, tall / 2 - r];
  for (const [cx, cy, from] of [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]] as const) {
    for (let n = 0; n <= steps; n++) {
      const angle = ((from + n / steps) * Math.PI) / 2;
      out.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
  }
  return out;
};

function ears(line: readonly Spot[]): number[] {
  const left = line.map((_, at) => at);
  const faces: number[] = [];
  const cross = (a: Spot, b: Spot, c: Spot) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let tries = 0;
  while (left.length > 3 && tries < left.length * 2) {
    const at = tries % left.length;
    const [a, b, c] = [left[(at + left.length - 1) % left.length]!, left[at]!, left[(at + 1) % left.length]!];
    const [p, q, r] = [line[a]!, line[b]!, line[c]!];
    const clear = cross(p, q, r) > 0 && left.every((each) => {
      if (each === a || each === b || each === c) return true;
      const s = line[each]!;
      return !(cross(p, q, s) >= 0 && cross(q, r, s) >= 0 && cross(r, p, s) >= 0);
    });
    if (!clear) {
      tries++;
      continue;
    }
    faces.push(a, b, c);
    left.splice(at, 1);
    tries = Math.max(0, at - 1);
  }
  if (left.length === 3) faces.push(...left);
  return faces;
}

function slab(outline: readonly Spot[], deep: number, bevel = 2, steps = 4): Shape {
  const out = blank();
  const area = outline.reduce((sum, [x, y], at) => sum + x * outline[(at + 1) % outline.length]![1] - outline[(at + 1) % outline.length]![0] * y, 0);
  const line = area < 0 ? [...outline].reverse() : outline;
  const count = line.length;
  const ways = line.map((_, at) => {
    const [a, b] = [line[(at + count - 1) % count]!, line[(at + 1) % count]!];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const long = Math.hypot(dx, dy) || 1;
    return [dy / long, -dx / long] as const;
  });
  const xs = line.map(([x]) => x);
  const ys = line.map(([, y]) => y);
  const [left, low] = [Math.min(...xs), Math.min(...ys)];
  const [wide, tall] = [Math.max(...xs) - left || 1, Math.max(...ys) - low || 1];
  const rings: { inset: number; z: number; lean: number }[] = [{ inset: 0, z: 0, lean: 0 }];
  for (let n = 0; n <= steps; n++) {
    const angle = ((n / steps) * Math.PI) / 2;
    rings.push({ inset: bevel * (1 - Math.cos(angle)), z: deep - bevel + bevel * Math.sin(angle), lean: angle });
  }
  rings.forEach(({ inset, z, lean }, ring) => {
    line.forEach(([x, y], at) => {
      const [wx, wy] = ways[at]!;
      out.points.push(x - wx * inset, y - wy * inset, z);
      out.normals.push(wx * Math.cos(lean), wy * Math.cos(lean), Math.sin(lean));
      out.places.push((x - wx * inset - left) / wide, (y - wy * inset - low) / tall);
      if (!ring) return;
      const next = (at + 1) % count;
      const [a, b, c, d] = [(ring - 1) * count + at, (ring - 1) * count + next, ring * count + at, ring * count + next];
      out.faces.push(a, b, c, b, d, c);
    });
  });
  const from = out.points.length / 3;
  const top = line.map(([x, y], at): Spot => [x - ways[at]![0] * bevel, y - ways[at]![1] * bevel]);
  for (const [x, y] of top) {
    out.points.push(x, y, deep);
    out.normals.push(0, 0, 1);
    out.places.push((x - left) / wide, (y - low) / tall);
  }
  for (const at of ears(top)) out.faces.push(from + at);
  return out;
}

const GRAIN: Partial<Record<Stuff, string>> = {
  brass: `
  metal = 1.0;
  vec3 wide = fwidth(o);
  float fine = clamp(1.3 - max(wide.y, wide.z) * 2.6, 0.0, 1.0);
  float brush = (noise(vec2(o.x * 0.12 + o.z * 0.2, o.y * 2.6)) * 0.6 + noise(vec2(o.x * 0.3, o.y * 5.0)) * 0.4 - 0.5) * fine + 0.5;
  float stain = cloud(o.xy * 0.045 + o.zz * 0.03 + 3.0);
  float nick = smoothstep(0.86, 0.96, noise(o.xy * vec2(0.5, 0.1) + o.z * 0.3)) * 0.6 * fine;
  r = clamp(r + (stain - 0.5) * 0.24 + brush * 0.05 - worn * 0.06, 0.1, 0.9);
  colour = mix(colour, colour * vec3(0.60, 0.46, 0.34), smoothstep(0.46, 0.82, stain) * (0.72 - worn * 0.5) + hollow * 0.6);
  n = bumped(n, brush * 0.16 + nick * 0.16, 1.0);
`,
  walnut: `
  vec3 w = o * vec3(0.02, 0.12, 0.11);
  float bend = cloud(vec2(o.x * 0.009, o.y * 0.03 + seam)) * 5.0;
  float ring = fract(length(vec2(w.y + bend, w.z + 3.0)) * 1.5 + noise(vec2(o.x * 0.03, seam)) * 0.6);
  float band = smoothstep(0.0, 0.72, ring) * smoothstep(1.0, 0.86, ring);
  float pore = noise(vec2(o.x * 0.07, o.y * 2.3 + o.z * 2.3));
  float fine = noise(vec2(o.x * 0.02, o.y * 1.1 + o.z * 0.9 + seam * 9.0));
  colour = mix(colour * 1.2, colour * 0.44, band * 0.5 + fine * 0.34);
  colour *= 1.0 - 0.42 * smoothstep(0.66, 0.9, pore);
  colour = mix(colour, colour * 1.35 + vec3(0.02, 0.012, 0.0), worn * 0.45);
  n = bumped(n, -smoothstep(0.66, 0.9, pore) * 0.14, 1.0);
  r += (1.0 - band) * 0.1 - worn * 0.12;
  coat = 0.05;
`,
  wax: `
  float swirl = cloud(own.xy * 0.035 + 2.0);
  colour *= 0.88 + 0.24 * swirl;
  n = bumped(n, cloud(own.xy * 0.075) * 0.7, 1.0);
  r = mix(r, 0.62, worn);
  wrap = 0.32;
  glow = 0.3;
  coat = 0.05;
`,
  paper: `
  colour = mix(colour, drawn.rgb, drawn.a);
  float fibre = noise(own.xy * vec2(0.5, 2.0)) * 0.5 + noise(own.xy * 3.0) * 0.5;
  colour *= 0.95 + 0.07 * fibre;
  n = bumped(n, fibre * 0.07, 1.0);
  wrap = 0.16;
  glow = 0.05;
  coat = 0.0;
`,
};

const KNOWN = Object.keys(GRAIN) as Stuff[];

const ROUGH: Partial<Record<Stuff, number>> = { brass: 0.2, walnut: 0.42, wax: 0.3, paper: 0.95 };

const TOP = 260;

const TILT = 0.24;

const solidVertex = `#version 300 es
layout(location = 0) in vec3 point;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 place;
uniform mat4 at;
uniform vec2 size;
uniform vec2 origin;
out vec3 here;
out vec3 own;
out vec3 facing;
out vec3 cut;
out vec2 spot;
void main() {
  cut = normal;
  vec4 p = at * vec4(point, 1.0);
  here = p.xyz;
  own = point;
  facing = mat3(at) * normal;
  spot = place;
  vec2 q = vec2(p.x + origin.x, origin.y - (p.y - p.z * ${TILT.toFixed(2)}));
  gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, -p.z / ${TOP.toFixed(1)}, 1.0);
}`;

const depthVertex = `#version 300 es
layout(location = 0) in vec3 point;
uniform mat4 at;
uniform vec4 frame;
uniform vec2 slant;
void main() {
  vec4 p = at * vec4(point, 1.0);
  vec2 q = p.xy - p.z * slant;
  gl_Position = vec4((q - frame.xy) / frame.zw * 2.0 - 1.0, -p.z / ${TOP.toFixed(1)}, 1.0);
}`;

const depthFragment = `#version 300 es
precision mediump float;
void main() {}`;

const shade = `
uniform sampler2D thrown;
uniform sampler2D tall;
uniform sampler2D low;
uniform sampler2D grit;
uniform vec4 frame;
uniform vec2 slant;
uniform int taps;
float heightIn(sampler2D map, vec2 q) {
  vec2 at = (q - frame.xy) / frame.zw;
  return (0.5 - textureLod(map, at, 0.0).r) * 2.0 * ${TOP.toFixed(1)};
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  return textureLod(grit, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
float cloud(vec2 p) {
  return noise(p) * 0.5 + noise(p * 2.03 + 7.0) * 0.27 + noise(p * 4.1 + 3.0) * 0.15 + noise(p * 8.3) * 0.08;
}
vec2 disc(int n, int all, float spin) {
  float r = sqrt((float(n) + 0.5) / float(all));
  float a = float(n) * 2.39996 + spin;
  return r * vec2(cos(a), sin(a));
}
float caster = 0.0;
float shadowAt(vec3 p, float bias, float spin) {
  vec2 q = p.xy - p.z * slant;
  float sum = 0.0;
  float hits = 0.0;
  int few = taps / 3;
  for (int n = 0; n < few; n++) {
    float h = heightIn(thrown, q + disc(n, few, spin) * 15.0);
    if (h > p.z + bias && h > 0.4) {
      sum += h - p.z;
      hits += 1.0;
    }
  }
  if (hits < 0.5) return 0.0;
  caster = sum / hits;
  float soft = clamp(sum / hits * 0.17, 0.8, 15.0);
  float dark = 0.0;
  for (int n = 0; n < taps; n++) {
    float h = heightIn(thrown, q + disc(n, taps, spin * 1.7) * soft);
    dark += step(0.4, h) * smoothstep(bias * 0.5, bias * 1.5 + 0.5, h - p.z);
  }
  return dark / float(taps);
}
float closeness(vec3 p, float reach, float spin) {
  float sum = 0.0;
  int few = taps / 2;
  for (int n = 0; n < few; n++) {
    vec2 off = disc(n, few, spin) * reach;
    float high = heightIn(tall, p.xy + off);
    float up = (high - p.z) * step(0.4, high);
    float gap = max(0.0, heightIn(low, p.xy + off) - p.z);
    sum += clamp((up - 1.0) / (length(off) + 4.0), 0.0, 1.0) * exp(-gap * 0.085);
  }
  return sum / float(few);
}`;

const solidFragment = `#version 300 es
precision highp float;
uniform int kind;
uniform vec3 tint;
uniform float rough;
uniform float worn;
uniform float scale;
uniform float seam;
uniform vec3 lamp;
uniform sampler2D art;
uniform float printed;
uniform float oneSided;
uniform float glowing;
uniform vec3 ground;
in vec3 here;
in vec3 own;
in vec3 facing;
in vec3 cut;
in vec2 spot;
out vec4 ink;
${shade}
vec3 room(vec3 d, float blur) {
  float up = d.y * 0.5 + 0.5;
  vec3 dark = vec3(0.045, 0.04, 0.045);
  vec3 air = vec3(0.36, 0.34, 0.33);
  vec3 c = mix(dark, air, smoothstep(0.28 - blur * 0.3, 0.9 + blur * 0.2, up));
  c = mix(c, ground * 0.62 + 0.02, smoothstep(0.25 + blur * 0.3, -0.35 - blur * 0.3, d.z));
  float e = 0.02 + blur * 0.34;
  vec2 w = vec2(d.x + 0.36, d.y - 0.52);
  float pane = smoothstep(0.30 + e, 0.30 - e, abs(w.x)) * smoothstep(0.25 + e, 0.25 - e, abs(w.y));
  float bar = 1.0 - (1.0 - blur) * smoothstep(0.028 + e * 0.3, 0.008, min(abs(w.x), abs(w.y)));
  c += vec3(1.9, 1.78, 1.55) * pane * bar * step(0.0, d.z + 0.3) / (1.0 + blur * 2.4);
  c += vec3(0.62, 0.58, 0.52) * smoothstep(0.3, 1.0, d.y);
  float strip = smoothstep(0.07 + e, 0.07 - e, abs(d.x - 0.72)) * smoothstep(0.62, 0.3, abs(d.y - 0.05));
  c += vec3(0.75, 0.78, 0.85) * strip / (1.0 + blur * 2.0);
  return c;
}
float gloss(vec3 n, vec3 v, vec3 l, float r) {
  vec3 h = normalize(l + v);
  float nh = max(dot(n, h), 0.0);
  float a = r * r;
  float d = a * a / (3.14159 * pow(nh * nh * (a * a - 1.0) + 1.0, 2.0));
  float k = (r + 1.0) * (r + 1.0) / 8.0;
  float nl = max(dot(n, l), 0.0);
  float nv = max(dot(n, v), 0.05);
  return d * nl / (4.0 * (nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}
vec3 bumped(vec3 n, float h, float by) {
  vec3 dx = dFdx(here);
  vec3 dy = dFdy(here);
  vec3 r1 = cross(dy, n);
  vec3 r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - by * g);
}
void main() {
  vec3 n = normalize(facing);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(vec3(0.0, ${TILT.toFixed(2)}, 1.0));
  vec3 l = normalize(lamp - here);
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
  vec3 colour = tint;
  float r = rough;
  float metal = 0.0;
  float coat = 0.04;
  float wrap = 0.0;
  float fuzz = 0.0;
  float glow = 0.0;
  vec4 drawn = vec4(0.0);
  if (printed > 0.5) {
    drawn = texture(art, vec2(spot.x, 1.0 - spot.y));
    if (drawn.a > 0.0) drawn.rgb /= drawn.a;
    if (oneSided > 0.5 && !gl_FrontFacing) drawn.a = 0.0;
    drawn.rgb = pow(drawn.rgb, vec3(2.2));
  }
  float shut = closeness(here + n * 1.2, 16.0, spin);
  float near = closeness(here + n * 0.8, 5.0, spin * 1.3);
  float hollow = clamp(shut * 1.1 + near * 0.7, 0.0, 1.0);
  vec3 o = own * scale;
  ${KNOWN.map((name, kind) => `if (kind == ${kind}) {${GRAIN[name]}}`).join(' else ')}
  float shadow = shadowAt(here + n * 1.4, 1.6, spin);
  float raw = dot(n, l);
  float lit = clamp((raw + wrap) / (1.0 + wrap), 0.0, 1.0) * (1.0 - shadow * 0.94);
  vec3 warm = vec3(1.0, 0.955, 0.87);
  float open = 1.0 - hollow * 0.82;
  vec3 bounce = mix(ground * 0.5 + 0.08, vec3(0.46, 0.45, 0.45), smoothstep(-0.5, 0.7, n.y + n.z * 0.6)) * open;
  vec3 f0 = mix(vec3(coat), colour, metal);
  float nv = max(dot(n, v), 0.0);
  vec3 f = f0 + (max(vec3(1.0 - r), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 mirror = reflect(-v, n);
  vec3 seen = room(mirror, clamp(r * 1.15, 0.0, 1.0));
  vec3 body = colour * (1.0 - metal) * (lit * 1.56 * warm + bounce * 0.98);
  if (glow > 0.0) body += colour * colour * glow * (1.0 - shadow * 0.7) * (0.35 + 0.65 * pow(1.0 - nv, 2.0)) * warm;
  if (fuzz > 0.0) body += colour * warm * fuzz * pow(1.0 - nv, 2.2) * (0.35 + 0.65 * (1.0 - shadow));
  vec3 shine = seen * f * open * (metal > 0.5 ? 1.5 : 1.0) * mix(1.0, 0.55, shadow);
  if (coat > 0.0 || metal > 0.0) shine += gloss(n, v, l, max(r, 0.09)) * f0 * warm * 2.6 * (1.0 - shadow);
  vec3 light = body + shine;
  light += tint * glowing * 3.4;
  light *= 1.02;
  light = light * (1.0 + light * 0.09) / (1.0 + light * 0.42);
  ink = vec4(pow(light, vec3(0.4545)), 1.0);
}`;

const wallVertex = `#version 300 es
uniform vec2 size;
uniform vec2 origin;
out vec2 here;
void main() {
  vec2 at = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  here = vec2(at.x * size.x - origin.x, origin.y - (1.0 - at.y) * size.y);
  gl_Position = vec4(at * 2.0 - 1.0, 0.999, 1.0);
}`;

const wallFragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform vec2 origin;
in vec2 here;
uniform vec4 pool;
uniform float lift;
uniform vec3 ground;
out vec4 ink;
${shade}
void main() {
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
  vec3 wall = vec3(here.x, here.y - lift * ${TILT.toFixed(2)}, -lift);
  float dark = shadowAt(wall, 1.0, spin);
  dark *= 0.5 - 0.22 * smoothstep(40.0, 220.0, caster);
  float touch = closeness(wall, 11.0, spin) * 0.66;
  float a = 1.0 - (1.0 - dark) * (1.0 - touch);
  vec2 edge = min(vec2(here.x + origin.x, origin.y - here.y), size - vec2(here.x + origin.x, origin.y - here.y));
  a *= smoothstep(0.0, 14.0, min(edge.x, edge.y));
  float bright = dot(ground, vec3(0.3, 0.6, 0.1));
  float lit = pool.w * (1.0 - 0.62 * min(1.0, bright)) * exp(-dot((here - pool.xy) / pool.z, (here - pool.xy) / pool.z) * 2.4) * smoothstep(0.0, 40.0, min(edge.x, edge.y));
  a *= 1.0 - lit * 0.45;
  ink = vec4(vec3(0.075, 0.026, 0.0) * a + vec3(1.0, 0.80, 0.42) * lit * 0.5, a);
}`;

const rgbOf = (colour: string) => [1, 3, 5].map((at) => (Number.parseInt(colour.slice(at, at + 2), 16) / 255) ** 2.2) as [number, number, number];

function renew(shape: Shape, next: Shape) {
  shape.points = next.points;
  shape.normals = next.normals;
  shape.places = next.places;
  shape.faces = next.faces;
  shape.age = (shape.age ?? 0) + 1;
}

const unmoved = move();

function createLathe() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.min(1280, Math.round(560 * Math.max(1, innerWidth / 1440) * Math.min(2, devicePixelRatio || 1)));
  const made = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!made) return null;
  const gl = made;
  const MAP = 1024;
  const later = gl.getExtension('KHR_parallel_shader_compile');
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic');
  const make = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const found = new Map<string, WebGLUniformLocation | null>();
    const learn = () => {
      for (let n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) - 1; n >= 0; n--) {
        const { name } = gl.getActiveUniform(program, n)!;
        found.set(name, gl.getUniformLocation(program, name));
      }
    };
    return { program, learn, at: (name: string) => found.get(name) ?? null };
  };
  const solid = make(solidVertex, solidFragment);
  const depth = make(depthVertex, depthFragment);
  const wall = make(wallVertex, wallFragment);
  const parts = [solid, depth, wall];
  let linked = false;

  function ready() {
    if (linked) return true;
    if (later && !parts.every(({ program }) => gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR))) return false;
    for (const { program, learn } of parts) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) || 'The part did not link');
      learn();
    }
    linked = true;
    return true;
  }

  const maps = [0, 1, 2].map(() => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, MAP, MAP, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);
    return { texture, target };
  });
  const grit = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, grit);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 256, 256, 0, gl.RED, gl.FLOAT, Float32Array.from({ length: 65536 }, (_, at) => wild(at)));
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
  const none = gl.createVertexArray();
  type Kept = { array: WebGLVertexArrayObject; buffers: WebGLBuffer[]; order: WebGLBuffer; count: number; points: number; age: number };
  const shapes = new WeakMap<Shape, Kept>();
  const papers = new WeakMap<HTMLCanvasElement, { texture: WebGLTexture; fresh: number }>();

  function load(shape: Shape) {
    const age = shape.age ?? 0;
    let kept = shapes.get(shape);
    if (kept?.age === age) return kept;
    if (!kept) {
      const array = gl.createVertexArray();
      gl.bindVertexArray(array);
      const buffers = [3, 3, 2].map((width, place) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(place);
        gl.vertexAttribPointer(place, width, gl.FLOAT, false, 0, 0);
        return buffer;
      });
      kept = { array, buffers, order: gl.createBuffer(), count: 0, points: 0, age };
      shapes.set(shape, kept);
    }
    gl.bindVertexArray(kept.array);
    [shape.points, shape.normals, shape.places].forEach((data, at) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, kept.buffers[at]!);
      const room = new Float32Array(data.length);
      room.set(data);
      gl.bufferData(gl.ARRAY_BUFFER, room, gl.DYNAMIC_DRAW);
    });
    if (kept.count !== shape.faces.length || kept.points !== shape.points.length) {
      const room = new Uint32Array(shape.faces.length);
      room.set(shape.faces);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kept.order);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, room, gl.DYNAMIC_DRAW);
    }
    kept.count = shape.faces.length;
    kept.points = shape.points.length;
    kept.age = age;
    return kept;
  }

  function paper(art: HTMLCanvasElement, fresh: number) {
    let kept = papers.get(art);
    if (kept?.fresh === fresh) return kept.texture;
    kept ??= { texture: gl.createTexture(), fresh };
    kept.fresh = fresh;
    papers.set(art, kept);
    gl.bindTexture(gl.TEXTURE_2D, kept.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return kept.texture;
  }

  function draw({ wide, tall, originX, originY, lamp, ground, items, ratio, busy, lift = 0, pool }: Scene, onto: CanvasRenderingContext2D) {
    if (gl.isContextLost() || !ready()) return false;
    const [w, h] = [Math.round(wide * ratio), Math.round(tall * ratio)];
    if (canvas.width < w || canvas.height < h) [canvas.width, canvas.height] = [Math.max(canvas.width, w), Math.max(canvas.height, h)];
    const shown = items.filter(({ hidden }) => !hidden);
    const slant = [lamp[0] / lamp[2], lamp[1] / lamp[2]] as const;
    const frame = [-originX - 40, originY - tall - 40, wide + 80, tall + 80] as const;
    gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.viewport(0, 0, MAP, MAP);
    gl.useProgram(depth.program);
    maps.forEach(({ target }, which) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.clearDepth(which === 2 ? 0 : 0.5);
      gl.depthFunc(which === 2 ? gl.GEQUAL : gl.LEQUAL);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(depth.at('frame'), ...frame);
      gl.uniform2f(depth.at('slant'), which ? 0 : slant[0], which ? 0 : slant[1]);
      for (const { shape, at = unmoved, stuff } of shown) {
        if (stuff === 'glass') continue;
        const { array, count } = load(shape);
        gl.bindVertexArray(array);
        gl.uniformMatrix4fv(depth.at('at'), false, at);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
      }
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, w, h);
    gl.depthFunc(gl.LEQUAL);
    gl.clearDepth(1);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    maps.forEach(({ texture }, which) => {
      gl.activeTexture(gl.TEXTURE1 + which);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, grit);
    gl.activeTexture(gl.TEXTURE0);
    const common = (shape: ReturnType<typeof make>) => {
      gl.useProgram(shape.program);
      gl.uniform2f(shape.at('size'), wide, tall);
      gl.uniform2f(shape.at('origin'), originX, originY);
      gl.uniform4f(shape.at('frame'), ...frame);
      gl.uniform2f(shape.at('slant'), ...slant);
      gl.uniform1i(shape.at('taps'), busy ? 18 : 30);
      gl.uniform1i(shape.at('thrown'), 1);
      gl.uniform1i(shape.at('tall'), 2);
      gl.uniform1i(shape.at('low'), 3);
      gl.uniform1i(shape.at('grit'), 4);
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    common(wall);
    gl.uniform4f(wall.at('pool'), ...(pool ?? ([0, 0, 1, 0] as const)));
    gl.uniform3f(wall.at('ground'), ...ground);
    gl.uniform1f(wall.at('lift'), lift);
    gl.bindVertexArray(none);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);
    common(solid);
    gl.uniform1i(solid.at('art'), 0);
    gl.uniform3f(solid.at('lamp'), ...lamp);
    gl.uniform3f(solid.at('ground'), ...ground);
    for (const item of [...shown].sort((a, b) => Number(a.stuff === 'glass') - Number(b.stuff === 'glass'))) {
      const { shape, stuff, tint, at = unmoved, art, fresh = 0, rough = ROUGH[stuff] ?? 0.5, worn = 0, scale = 1, seam = 0, glow = 0 } = item;
      const { array, count } = load(shape);
      if (art) gl.bindTexture(gl.TEXTURE_2D, paper(art, fresh));
      gl.bindVertexArray(array);
      gl.uniformMatrix4fv(solid.at('at'), false, at);
      gl.uniform1i(solid.at('kind'), KNOWN.indexOf(stuff));
      gl.uniform3f(solid.at('tint'), ...rgbOf(tint));
      gl.uniform1f(solid.at('rough'), rough);
      gl.uniform1f(solid.at('worn'), worn);
      gl.uniform1f(solid.at('scale'), scale);
      gl.uniform1f(solid.at('seam'), seam);
      gl.uniform1f(solid.at('glowing'), glow);
      gl.uniform1f(solid.at('printed'), art ? 1 : 0);
      gl.uniform1f(solid.at('oneSided'), stuff === 'paper' ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    }
    onto.clearRect(0, 0, w, h);
    onto.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
    return true;
  }

  return {
    draw,
    ready,
    knows: (stuffs: readonly Stuff[]) => !gl.isContextLost() && stuffs.every((stuff) => KNOWN.includes(stuff)),
    drop(items: readonly Item[]) {
      for (const { shape, art } of items) {
        const kept = shapes.get(shape);
        if (kept) {
          gl.deleteVertexArray(kept.array);
          for (const buffer of [...kept.buffers, kept.order]) gl.deleteBuffer(buffer);
          shapes.delete(shape);
        }
        const paper_ = art && papers.get(art);
        if (!paper_) continue;
        gl.deleteTexture(paper_.texture);
        papers.delete(art);
      }
    },
  };
}

type Lathe = NonNullable<ReturnType<typeof createLathe>>;

type Shop = { lathes?: Lathe[]; voice?: AudioContext; voices?: number };

const shopOf = () => ((globalThis as unknown as Record<symbol, Shop>)[Symbol.for('lathe')] ??= {});

function latheFor(stuffs: readonly Stuff[]) {
  const shop = shopOf();
  const shared = (shop.lathes ??= []).find((each) => each.knows(stuffs));
  if (shared) return shared;
  const made = createLathe();
  if (made) shop.lathes.push(made);
  return made;
}

const pixels = new WeakMap<HTMLCanvasElement, { fresh: number; data: ImageData }>();

const board: { canvas?: HTMLCanvasElement; deep?: Float32Array } = {};

function sketch({ wide, tall, originX, originY, lamp, items, ratio }: Scene, pen: CanvasRenderingContext2D) {
  const k = Math.min(1.5, ratio * 1.25);
  const [w, h] = [Math.ceil(wide * k), Math.ceil(tall * k)];
  const sheet = (board.canvas ??= document.createElement('canvas'));
  if (sheet.width !== w || sheet.height !== h) [sheet.width, sheet.height] = [w, h];
  if ((board.deep?.length ?? 0) < w * h) board.deep = new Float32Array(w * h);
  const deep = board.deep!.fill(-1e4);
  const onto = sheet.getContext('2d')!;
  const image = onto.createImageData(w, h);
  const ink = new Uint32Array(image.data.buffer);
  const far = Math.hypot(...lamp);
  const [lx, ly, lz] = [lamp[0] / far, lamp[1] / far, lamp[2] / far];
  const half = Math.hypot(lx, ly, lz + 1);
  for (const { shape, tint, at = unmoved, art, fresh = 0, stuff, rough = ROUGH[stuff] ?? 0.5, hidden, glow = 0 } of items) {
    if (hidden || stuff === 'glass') continue;
    const [r, g, b] = [1, 3, 5].map((n) => Number.parseInt(tint.slice(n, n + 2), 16)) as [number, number, number];
    let print = art && pixels.get(art);
    if (art && print?.fresh !== fresh) pixels.set(art, (print = { fresh, data: art.getContext('2d')!.getImageData(0, 0, art.width, art.height) }));
    const words = print && new Uint32Array(print.data.data.buffer);
    const many = shape.points.length / 3;
    const put = new Float32Array(many * 5);
    const size = Math.hypot(at[0]!, at[1]!, at[2]!) || 1;
    const shiny = 4 + 40 * (1 - rough) ** 2;
    for (let n = 0; n < many; n++) {
      const [x, y, z] = [shape.points[n * 3]!, shape.points[n * 3 + 1]!, shape.points[n * 3 + 2]!];
      const [u, v, q] = [shape.normals[n * 3]!, shape.normals[n * 3 + 1]!, shape.normals[n * 3 + 2]!];
      const near = at[2]! * x + at[6]! * y + at[10]! * z + at[14]!;
      put[n * 5] = (at[0]! * x + at[4]! * y + at[8]! * z + at[12]! + originX) * k;
      put[n * 5 + 1] = (originY - at[1]! * x - at[5]! * y - at[9]! * z - at[13]! + near * TILT) * k;
      put[n * 5 + 2] = near;
      const [a, c, d] = [(at[0]! * u + at[4]! * v + at[8]! * q) / size, (at[1]! * u + at[5]! * v + at[9]! * q) / size, (at[2]! * u + at[6]! * v + at[10]! * q) / size];
      const way = d + c * TILT < 0 ? -1 : 1;
      put[n * 5 + 3] = 0.44 + Math.max(0, (a * lx + c * ly + d * lz) * way) * 0.66 + glow * 0.6;
      put[n * 5 + 4] = Math.max(0, ((a * lx + c * ly + d * (lz + 1)) * way) / half) ** shiny * (1 - rough) * 170;
    }
    for (let n = 0; n < shape.faces.length; n += 3) {
      const [i, j, l] = [shape.faces[n]!, shape.faces[n + 1]!, shape.faces[n + 2]!];
      const [x1, y1, x2, y2, x3, y3] = [put[i * 5]!, put[i * 5 + 1]!, put[j * 5]!, put[j * 5 + 1]!, put[l * 5]!, put[l * 5 + 1]!];
      const whole = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
      if (Math.abs(whole) < 0.01) continue;
      const [left, right] = [Math.max(0, Math.ceil(Math.min(x1, x2, x3) - 0.5)), Math.min(w - 1, Math.floor(Math.max(x1, x2, x3) + 0.5))];
      const [top, bottom] = [Math.max(0, Math.ceil(Math.min(y1, y2, y3) - 0.5)), Math.min(h - 1, Math.floor(Math.max(y1, y2, y3) + 0.5))];
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const t = ((x - x1) * (y3 - y1) - (x3 - x1) * (y - y1)) / whole;
          const e = ((x2 - x1) * (y - y1) - (x - x1) * (y2 - y1)) / whole;
          const o = 1 - t - e;
          if (t < -0.001 || e < -0.001 || o < -0.001) continue;
          const near = o * put[i * 5 + 2]! + t * put[j * 5 + 2]! + e * put[l * 5 + 2]!;
          const spot = y * w + x;
          if (near <= deep[spot]!) continue;
          deep[spot] = near;
          const light = o * put[i * 5 + 3]! + t * put[j * 5 + 3]! + e * put[l * 5 + 3]!;
          const gleam = o * put[i * 5 + 4]! + t * put[j * 5 + 4]! + e * put[l * 5 + 4]!;
          let [red, blue, green] = [r, b, g];
          if (words) {
            const u = o * shape.places[i * 2]! + t * shape.places[j * 2]! + e * shape.places[l * 2]!;
            const v = o * shape.places[i * 2 + 1]! + t * shape.places[j * 2 + 1]! + e * shape.places[l * 2 + 1]!;
            const word = words[Math.min(art!.height - 1, Math.max(0, Math.floor((1 - v) * art!.height))) * art!.width + Math.min(art!.width - 1, Math.max(0, Math.floor(u * art!.width)))]!;
            if (word >>> 24 > 127) [red, green, blue] = [word & 255, (word >> 8) & 255, (word >> 16) & 255];
          }
          ink[spot] = (255 << 24) | (Math.min(255, blue * light + gleam * 0.8) << 16) | (Math.min(255, green * light + gleam * 0.92) << 8) | Math.min(255, red * light + gleam);
        }
      }
    }
  }
  onto.putImageData(image, 0, 0);
  pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
  pen.save();
  pen.shadowColor = 'rgb(30 14 0 / 0.42)';
  pen.shadowBlur = 16 * ratio;
  pen.shadowOffsetX = (-lamp[0] / lamp[2]) * 34 * ratio;
  pen.shadowOffsetY = (lamp[1] / lamp[2]) * 34 * ratio;
  pen.drawImage(sheet, 0, 0, wide * ratio, tall * ratio);
  pen.restore();
}

type Frame = { items: () => readonly Item[]; pool?: () => Scene['pool']; step: (seconds: number) => boolean; after?: (pen: CanvasRenderingContext2D) => void };

function createEasel(canvas: HTMLCanvasElement, box: Box, { items, pool, step, after: last }: Frame) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pen = canvas.getContext('2d')!;
  const quit = new AbortController();
  let lathe: Lathe | null | undefined;
  let lamp: Vec = [170, 520, 880];
  let ground: Vec = [0.7, 0.7, 0.7];
  let size = 1;
  let frame = 0;
  let soon: ReturnType<typeof setTimeout> | undefined;
  let before = 0;
  let owed = 0;
  let used: readonly Item[] = [];
  let shown = false;
  let lift = 0;
  let sketched = 0;
  let drawn = 0;
  let fine: ReturnType<typeof setTimeout> | undefined;
  const born = performance.now();

  function paint(busy = false) {
    clearTimeout(soon);
    if (quit.signal.aborted || !canvas.width) return;
    used = items();
    lathe = lathe === null || lathe?.knows([]) ? lathe : latheFor([...new Set(used.map(({ stuff }) => stuff))]);
    const scene: Scene = { ...box, lamp, ground, items: used, ratio: canvas.width / box.wide, busy, lift, pool: pool?.() };
    if (!lathe) {
      if (busy && performance.now() - sketched < 60) return;
      sketch(scene, pen);
      sketched = performance.now();
    } else if (!lathe.draw(scene, pen)) {
      if (!shown && performance.now() - born > 90) {
        shown = true;
        sketch(scene, pen);
      }
      last?.(pen);
      soon = setTimeout(() => paint(busy), 16);
      return;
    }
    shown = true;
    last?.(pen);
  }

  function dress() {
    const found = getComputedStyle(canvas).color.match(/[\d.]+/g)?.map(Number) ?? [];
    ground = [0, 1, 2].map((n) => ((found[n] ?? 200) / 255) ** 2.2) as [number, number, number];
  }

  function fit() {
    const wide = canvas.clientWidth;
    if (!wide) return;
    size = wide / box.wide;
    const ratio = Math.min(2, Math.max(1, devicePixelRatio || 1));
    const [w, h] = [Math.round(wide * ratio), Math.round(box.tall * size * ratio)];
    if (canvas.width === w && canvas.height === h) return;
    [canvas.width, canvas.height] = [w, h];
    paint();
  }

  function tick(now: number) {
    owed = Math.min(0.05, owed + Math.max(0.001, (now - before) / 1000));
    before = now;
    let moving = true;
    while (owed > 0 && moving) {
      moving = step(1 / 120);
      owed -= 1 / 120;
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
    if (moving && now - drawn < 7) return;
    drawn = now;
    paint(moving);
  }

  function wake() {
    if (frame || quit.signal.aborted) return;
    if (calm.matches) {
      for (let n = 0; n < 1400 && step(1 / 120); n++);
      paint();
      return;
    }
    before = performance.now();
    owed = 0;
    frame = requestAnimationFrame(tick);
  }

  canvas.addEventListener('transitionend', () => {
    dress();
    paint(Boolean(frame));
  }, { signal: quit.signal });
  dress();
  const sized = new ResizeObserver(fit);
  sized.observe(canvas);
  void document.fonts.ready.then(() => paint(Boolean(frame)));
  queueMicrotask(fit);

  return {
    calm,
    signal: quit.signal,
    wake,
    paint,
    spot: (x: number, y: number, z = 0): [x: number, y: number] => [(x + box.originX) * size, (box.originY - y + z * TILT) * size],
    find(event: PointerEvent, z = 0): [x: number, y: number] {
      const place = canvas.getBoundingClientRect();
      const scale = box.wide / place.width;
      return [(event.clientX - place.left) * scale - box.originX, box.originY - (event.clientY - place.top) * scale + z * TILT];
    },
    shine(next: Vec, up = 0) {
      lamp = next;
      lift = up;
      if (frame) return;
      paint(true);
      clearTimeout(fine);
      fine = setTimeout(() => paint(Boolean(frame)), 180);
    },
    get size() {
      return size;
    },
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(soon);
      clearTimeout(fine);
      sized.disconnect();
      quit.abort();
      lathe?.drop(used);
    },
  };
}

type Art = (pen: CanvasRenderingContext2D) => void;

function art(wide: number, tall: number, sharp: number, paint: Art, canvas = document.createElement('canvas')) {
  canvas.width = Math.round(wide * sharp);
  canvas.height = Math.round(tall * sharp);
  const pen = canvas.getContext('2d')!;
  pen.scale(sharp, sharp);
  paint(pen);
  return canvas;
}

const wild = (at: number) => {
  const value = Math.sin(at * 91.345 + 1.7) * 47453.5453;
  return value - Math.floor(value);
};

function createVoice(loud: () => boolean) {
  const shop = shopOf();
  let joined = false;

  function open() {
    if (!loud() || !navigator.userActivation?.hasBeenActive) return null;
    if (!joined) shop.voices = (shop.voices ?? 0) + 1;
    joined = true;
    shop.voice ??= new AudioContext();
    void shop.voice.resume();
    return shop.voice;
  }

  return {
    say(pitch: number, power: number, long: number, notes: readonly (readonly [times: number, share: number])[] = [[1, 1]], kind: OscillatorType = 'sine') {
      const context = open();
      if (!context) return;
      const now = context.currentTime;
      for (const [times, share] of notes) {
        const voice = context.createOscillator();
        const level = context.createGain();
        voice.type = kind;
        voice.frequency.value = pitch * times;
        level.gain.setValueAtTime(0.0001, now);
        level.gain.exponentialRampToValueAtTime(Math.max(0.0002, share * power), now + 0.004);
        level.gain.exponentialRampToValueAtTime(0.0001, now + long / Math.sqrt(times));
        voice.connect(level).connect(context.destination);
        voice.start(now);
        voice.stop(now + long + 0.05);
      }
    },
    rustle(power: number, long: number, pitch: number) {
      const context = open();
      if (!context) return;
      const noise = context.createBuffer(1, Math.ceil(context.sampleRate * long), context.sampleRate);
      const data = noise.getChannelData(0);
      for (let n = 0; n < data.length; n++) data[n] = (Math.random() * 2 - 1) * (1 - n / data.length) ** 2;
      const source = context.createBufferSource();
      source.buffer = noise;
      const sieve = context.createBiquadFilter();
      sieve.type = 'bandpass';
      sieve.frequency.value = pitch;
      const level = context.createGain();
      level.gain.value = power;
      source.connect(sieve).connect(level).connect(context.destination);
      source.start();
    },
    stop() {
      if (!joined || --shop.voices!) return;
      void shop.voice?.close();
      delete shop.voice;
    },
  };
}

const css = `
.wax {
  display: block;
  width: min(var(--width), 100%);
  padding: 0;
  border: 0;
  border-radius: 18px;
  background: none;
  color: var(--foreground, #14171c);
  font: inherit;
  text-align: center;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-touch-callout: none;
}
.wax canvas {
  display: block;
  width: 100%;
  aspect-ratio: 400 / 300;
  color: var(--bounce, var(--background, #dde1e5));
  transition: color 1ms;
}
.wax-word {
  display: block;
  padding-bottom: 10px;
  font-size: 19px;
  font-weight: 640;
}
.wax:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
`;
