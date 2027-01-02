type Head = { at: number; dx: number; dy: number };
type Rip = { path: number[]; heads: [Head | null, Head | null] };
type Grip = { point: number; x: number; y: number; weight: number };
export type Hand = { x: number; y: number; grip: Grip[]; rage: number; atX: number; atY: number };
export type Bump = { x: number; y: number; radius: number; height: number };
export type Traits = { strength: number; weight: number; wind: number; slack: number };
export type Stitch = { x: number; y: number; nx: number; ny: number; at: number };
export type Seam = { line: [x: number, y: number][]; stitches: Stitch[] };
export type Memory = { seams: Seam[]; rips: [x: number, y: number][][]; gone: boolean };
export type Loose = { x: number; y: number; z: number; vx: number; vy: number; turn: number; spin: number; size: number; kind: 'tack' | 'thread' };
export type Weave = ReturnType<typeof createWeave>;
type Drop = 'none' | 'popping' | 'falling' | 'gone';

const BLEED = 5;
const EYE = 1600;
const TETHER = 5;
const TACK_GAP = 8;
const REACH = 44;
const LIFT = 78;
const START_GAP = 9;
const LAYER = 11;
const BIN = 18;
const FLATTEN = 62;
const HOIST = 46;
const STITCH = 11;
const WAYS = [1, 0, -1, 0, 0, 1, 0, -1] as const;

export function createWeave(width: number, height: number, cell: number, read: () => Traits) {
  const nx = Math.round((width + BLEED * 2) / cell) + 1;
  const ny = Math.round((height + BLEED * 2) / cell) + 1;
  const stepX = (width + BLEED * 2) / (nx - 1);
  const stepY = (height + BLEED * 2) / (ny - 1);
  const slack = 1 + read().slack;
  const places = nx * ny;
  const most = Math.ceil(places * 1.7);

  const P = new Float32Array(most * 3);
  const Q = new Float32Array(most * 3);
  const N = new Float32Array(most * 3);
  const M = new Float32Array(most * 3);
  const T = new Float32Array(most * 2);
  const fray = new Float32Array(most * 2);
  const lean = new Float32Array(most * 2);
  const inverse = new Float32Array(most).fill(1);
  const pinned = new Uint8Array(most);
  const held = new Uint8Array(most);
  const org = new Int32Array(most).fill(-1);
  const home = new Float32Array(places * 2);
  const touched = new Uint8Array(places);
  const limp = new Uint8Array(places);
  const tacks: number[] = [];
  let count = places;
  let spare: number[] = [];

  const across = (nx - 1) * ny;
  const down = nx * (ny - 1);
  const quads = (nx - 1) * (ny - 1);
  const edges = across + down + quads;
  const rest = new Float32Array(edges);
  const square = new Float32Array(edges);
  const ends = new Int32Array(edges * 2);
  const side = new Int32Array(edges * 4).fill(-1);
  const beside = new Int32Array(edges * 2).fill(-1);
  const cut = new Uint8Array(edges);
  const seamed = new Uint8Array(edges);
  const twin = new Uint8Array(edges);
  let twins = new Int32Array(0);

  const triangles = quads * 2;
  const corner = new Uint32Array(triangles * 3);
  const origin = new Int32Array(triangles * 3);
  const rim = new Int32Array(triangles * 3);
  const fans: number[][] = Array.from({ length: places }, () => []);

  const bends: number[] = [];
  const spans: number[] = [];
  let liveBends = new Int32Array(0);
  let liveSpans = new Int32Array(0);

  const bins = new Int32Array((Math.ceil(width / BIN) + 2) * (Math.ceil(height / BIN) + 2));
  const binWide = Math.ceil(width / BIN) + 2;
  const binTall = Math.ceil(height / BIN) + 2;
  const nextIn = new Int32Array(most);
  const strayed = new Uint8Array(most);

  let rips: Rip[] = [];
  let seams: Seam[] = [];
  let sewing: { clock: number; from: number; frames: number; edges: number[]; done: number; raised: boolean } | null = null;
  let hands: Hand[] = [];
  let loose: Loose[] = [];
  let changed = true;
  let clock = 0;
  let lastStart = -99;
  let lastPop = -99;
  let lastHeld = -99;
  let drop: Drop = 'none';
  let dropClock = 0;
  let toPop: number[] = [];
  let shed = 0;
  let effort = 9;

  let seed = 20261;
  const chance = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const edgeH = (i: number, j: number) => j * (nx - 1) + i;
  const edgeV = (i: number, j: number) => across + j * nx + i;
  const edgeTo = (i: number, j: number, dx: number, dy: number) =>
    dx ? edgeH(dx > 0 ? i : i - 1, j) : edgeV(i, dy > 0 ? j : j - 1);

  function setEdge(edge: number, a: number, b: number, length: number) {
    ends[edge * 2] = a;
    ends[edge * 2 + 1] = b;
    rest[edge] = length;
    square[edge] = length * length;
  }

  function setTriangle(t: number, points: readonly number[], around: readonly number[]) {
    points.forEach((v, k) => {
      corner[t * 3 + k] = v;
      origin[t * 3 + k] = v;
      fans[v]!.push(t);
    });
    around.forEach((edge, k) => {
      rim[t * 3 + k] = edge;
      const slot = beside[edge * 2] === -1 ? 0 : 1;
      beside[edge * 2 + slot] = t;
      side[edge * 4 + slot * 2] = ends[edge * 2]!;
      side[edge * 4 + slot * 2 + 1] = ends[edge * 2 + 1]!;
    });
  }

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v = j * nx + i;
      org[v] = v;
      home[v * 2] = -BLEED + i * stepX;
      home[v * 2 + 1] = -BLEED + j * stepY;
      P[v * 3] = Q[v * 3] = home[v * 2]!;
      P[v * 3 + 1] = Q[v * 3 + 1] = home[v * 2 + 1]!;
      T[v * 2] = home[v * 2]! / width;
      T[v * 2 + 1] = home[v * 2 + 1]! / height;
      const inside = i > 0 && j > 0 && i < nx - 1 && j < ny - 1;
      const rowed = (j === 1 || j === ny - 2) && ((i - 1) % TACK_GAP === 0 || i === nx - 2);
      const stood = (i === 1 || i === nx - 2) && ((j - 1) % TACK_GAP === 0 || j === ny - 2);
      if (inside && (rowed || stood)) {
        pinned[v] = 1;
        inverse[v] = 0;
        tacks.push(v);
      }
      if (i < nx - 1) setEdge(edgeH(i, j), v, v + 1, stepX * slack);
      if (j < ny - 1) setEdge(edgeV(i, j), v, v + nx, stepY * slack);
      if (i > 0 && i < nx - 1) bends.push(v - 1, v + 1, v);
      if (j > 0 && j < ny - 1) bends.push(v - nx, v + nx, v);
      if (i % 2 === 0 && j % 2 === 0) {
        if (i + TETHER < nx) spans.push(v, 1);
        if (j + TETHER < ny) spans.push(v, nx);
      }
    }
  }
  const corners = Math.hypot(stepX, stepY) * slack;
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const quad = j * (nx - 1) + i;
      const a = j * nx + i;
      const [b, c, d] = [a + 1, a + nx, a + nx + 1];
      const slope = across + down + quad;
      const even = (i + j) % 2 === 0;
      setEdge(slope, even ? a : b, even ? d : c, corners);
      const [top, bottom, left, right] = [edgeH(i, j), edgeH(i, j + 1), edgeV(i, j), edgeV(i + 1, j)];
      if (even) {
        setTriangle(quad * 2, [a, c, d], [left, bottom, slope]);
        setTriangle(quad * 2 + 1, [a, d, b], [slope, right, top]);
      } else {
        setTriangle(quad * 2, [a, c, b], [left, slope, top]);
        setTriangle(quad * 2 + 1, [b, c, d], [slope, bottom, right]);
      }
    }
  }

  function setCorner(t: number, k: number, copy: number) {
    const v = origin[t * 3 + k]!;
    corner[t * 3 + k] = copy;
    for (const edge of [rim[t * 3 + k]!, rim[t * 3 + ((k + 2) % 3)]!]) {
      const slot = beside[edge * 2] === t ? 0 : 1;
      const end = ends[edge * 2] === v ? 0 : 1;
      side[edge * 4 + slot * 2 + end] = copy;
      const apart = beside[edge * 2 + 1] !== -1 && (side[edge * 4] !== side[edge * 4 + 2] || side[edge * 4 + 1] !== side[edge * 4 + 3]);
      twin[edge] = apart ? 1 : 0;
    }
  }

  function spawn(from: number) {
    const copy = spare.pop() ?? (count < most ? count++ : -1);
    if (copy < 0) return from;
    for (let k = 0; k < 3; k++) {
      P[copy * 3 + k] = P[from * 3 + k]!;
      Q[copy * 3 + k] = Q[from * 3 + k]!;
      N[copy * 3 + k] = N[from * 3 + k]!;
    }
    T[copy * 2] = T[from * 2]!;
    T[copy * 2 + 1] = T[from * 2 + 1]!;
    org[copy] = org[from]!;
    inverse[copy] = 1;
    pinned[copy] = held[copy] = 0;
    return copy;
  }

  function refresh(v: number) {
    const fan = fans[v]!;
    const group = fan.map((_, index) => index);
    const find = (index: number): number => (group[index] === index ? index : find(group[index]!));
    let [flat, steep] = [0, 0];
    fan.forEach((t, index) => {
      const k = origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2;
      for (const edge of [rim[t * 3 + k]!, rim[t * 3 + ((k + 2) % 3)]!]) {
        if (cut[edge]) {
          if (edge < across) flat = 1;
          else if (edge < across + down) steep = 1;
          continue;
        }
        const other = beside[edge * 2] === t ? beside[edge * 2 + 1]! : beside[edge * 2]!;
        if (other >= 0) group[find(index)] = find(fan.indexOf(other));
      }
    });
    const sets = new Map<number, number[]>();
    fan.forEach((t, index) => {
      const key = find(index);
      sets.set(key, [...(sets.get(key) ?? []), t]);
    });
    const copyAt = (t: number) => corner[t * 3 + (origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2)]!;
    const before = new Set(fan.map(copyAt));
    const wasPinned = [...before].some((copy) => pinned[copy]);
    const taken = new Set<number>();
    const parts = [...sets.values()].sort((a, b) => b.length - a.length);
    parts.forEach((part, index) => {
      const had = [...new Set(part.map(copyAt))];
      let copy = had.find((each) => !taken.has(each)) ?? spawn(had[0]!);
      if (had.length > 1) {
        for (let k = 0; k < 3; k++) {
          P[copy * 3 + k] = had.reduce((sum, each) => sum + P[each * 3 + k]!, 0) / had.length;
          Q[copy * 3 + k] = P[copy * 3 + k]!;
        }
      }
      taken.add(copy);
      for (const t of part) setCorner(t, origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2, copy);
      pinned[copy] = wasPinned && index === 0 ? 1 : 0;
      inverse[copy] = pinned[copy] ? 0 : 1;
      const open = parts.length > 1 ? 1 : 0.3;
      fray[copy * 2] = flat * open;
      fray[copy * 2 + 1] = steep * open;
    });
    for (const copy of before) {
      if (taken.has(copy)) continue;
      org[copy] = -1;
      spare.push(copy);
    }
    touched[v] = flat || steep ? 1 : 0;
    changed = true;
  }

  function sever(edge: number) {
    if (cut[edge]) return;
    cut[edge] = 1;
    refresh(ends[edge * 2]!);
    refresh(ends[edge * 2 + 1]!);
    shed++;
  }

  function mend(edge: number) {
    if (!cut[edge]) return;
    cut[edge] = 0;
    seamed[edge] = 1;
    refresh(ends[edge * 2]!);
    refresh(ends[edge * 2 + 1]!);
  }

  function collect() {
    const found: number[] = [];
    for (let edge = 0; edge < edges; edge++) if (twin[edge]) found.push(edge);
    twins = Int32Array.from(found);
    const bent: number[] = [];
    for (let at = 0; at < bends.length; at += 3) {
      const [a, b, middle] = [bends[at]!, bends[at + 1]!, bends[at + 2]!];
      if (!touched[a] && !touched[b] && !touched[middle]) bent.push(a, b);
    }
    liveBends = Int32Array.from(bent);
    const long: number[] = [];
    for (let at = 0; at < spans.length; at += 2) {
      const [v, stride] = [spans[at]!, spans[at + 1]!];
      let whole = true;
      for (let n = 0; n <= TETHER; n++) if (touched[v + n * stride]) whole = false;
      if (whole) long.push(v, v + TETHER * stride);
    }
    liveSpans = Int32Array.from(long);
  }

  const spanX = stepX * TETHER * slack;
  const spanY = stepY * TETHER * slack;
  const bendX = stepX * 2 * slack;
  const bendY = stepY * 2 * slack;
  const grain = across + down;

  function pullEdges(from: number, until: number, by: number, slot: number, pull: number, push: number) {
    for (let edge = from; by > 0 ? edge < until : edge > until; edge += by) {
      const a = side[edge * 4 + slot]!;
      const b = side[edge * 4 + slot + 1]!;
      const wa = inverse[a]!;
      const wb = inverse[b]!;
      if (wa + wb === 0) continue;
      const i = a * 3;
      const j = b * 3;
      const dx = P[j]! - P[i]!;
      const dy = P[j + 1]! - P[i + 1]!;
      const dz = P[j + 2]! - P[i + 2]!;
      const long = square[edge]!;
      const now = dx * dx + dy * dy + dz * dz;
      const over = now - long;
      const move = (over * (over > 0 ? pull : push)) / ((now + long) * (wa + wb));
      const ma = move * wa;
      const mb = move * wb;
      P[i] = P[i]! + dx * ma;
      P[i + 1] = P[i + 1]! + dy * ma;
      P[i + 2] = P[i + 2]! + dz * ma;
      P[j] = P[j]! - dx * mb;
      P[j + 1] = P[j + 1]! - dy * mb;
      P[j + 2] = P[j + 2]! - dz * mb;
    }
  }

  function pullPairs(pairs: Int32Array, flat: number, longX: number, longY: number, pull: number, push: number) {
    for (let at = 0; at < pairs.length; at += 2) {
      const a = pairs[at]!;
      const b = pairs[at + 1]!;
      const wa = inverse[a]!;
      const wb = inverse[b]!;
      if (wa + wb === 0) continue;
      const i = a * 3;
      const j = b * 3;
      const dx = P[j]! - P[i]!;
      const dy = P[j + 1]! - P[i + 1]!;
      const dz = P[j + 2]! - P[i + 2]!;
      const long = b - a === flat ? longX * longX : longY * longY;
      const square = dx * dx + dy * dy + dz * dz;
      if (push === 0 ? square <= long : square >= long) continue;
      const move = ((square - long) * (push === 0 ? pull : push)) / ((square + long) * (wa + wb));
      const ma = move * wa;
      const mb = move * wb;
      P[i] = P[i]! + dx * ma;
      P[i + 1] = P[i + 1]! + dy * ma;
      P[i + 2] = P[i + 2]! + dz * ma;
      P[j] = P[j]! - dx * mb;
      P[j + 1] = P[j + 1]! - dy * mb;
      P[j + 2] = P[j + 2]! - dz * mb;
    }
  }

  function relax() {
    for (let round = 0; round < effort; round++) {
      if (round % 3 === 0) pullPairs(liveSpans, TETHER, spanX, spanY, 0.9, 0);
      if (round % 3 === 1) pullPairs(liveBends, 2, bendX, bendY, 0, 0.34);
      if (round % 2 === 0) {
        pullEdges(0, across, 2, 0, 1.12, 0.55);
        pullEdges(1, across, 2, 0, 1.12, 0.55);
        pullEdges(across, grain, 1, 0, 1.12, 0.55);
        pullEdges(grain, edges, 2, 0, 0.5, 0.2);
        pullEdges(grain + 1, edges, 2, 0, 0.5, 0.2);
      } else {
        pullEdges(grain - 1, across - 1, -1, 0, 1.12, 0.55);
        pullEdges(across - 1, -1, -2, 0, 1.12, 0.55);
        pullEdges(across - 2, -1, -2, 0, 1.12, 0.55);
      }
      for (let at = 0; at < twins.length; at++) {
        const edge = twins[at]!;
        const sloped = edge >= grain;
        pullEdges(edge, edge + 1, 1, 2, sloped ? 0.5 : 1.12, sloped ? 0.2 : 0.55);
      }
    }
  }

  const waveX = new Float32Array(nx * 3);
  const waveY = new Float32Array(ny * 3);
  function breathe(time: number) {
    for (let i = 0; i < nx; i++) {
      const x = i * stepX;
      waveX[i * 3] = Math.sin(x * 0.0061 + time * 0.00121);
      waveX[i * 3 + 1] = Math.sin(x * 0.0147 + time * 0.0021) * 0.5;
      waveX[i * 3 + 2] = Math.cos(x * 0.0147 + time * 0.0021) * 0.5;
    }
    for (let j = 0; j < ny; j++) {
      const y = j * stepY;
      waveY[j * 3] = Math.cos(y * 0.0083 - time * 0.00093);
      waveY[j * 3 + 1] = Math.cos(y * 0.0052);
      waveY[j * 3 + 2] = Math.sin(y * 0.0052);
    }
  }

  function integrate(time: number) {
    const { weight, wind } = read();
    const falling = drop === 'falling';
    const gust = (0.55 + 0.45 * Math.sin(time * 0.00063)) * wind * 0.075;
    const floor = falling ? height * 0.9 + Math.max(0, dropClock - 46) ** 2 * 0.24 : 1e9;
    breathe(time);
    for (let v = 0; v < count; v++) {
      const o = org[v]!;
      if (o < 0) continue;
      const at = v * 3;
      const x = P[at]!;
      const y = P[at + 1]!;
      const z = P[at + 2]!;
      const hx = home[o * 2]!;
      const hy = home[o * 2 + 1]!;
      if (pinned[v]) {
        P[at] = Q[at] = x + (hx - x) * 0.3;
        P[at + 1] = Q[at + 1] = y + (hy - y) * 0.3;
        P[at + 2] = Q[at + 2] = z * 0.7;
        continue;
      }
      if (y > height + 600) continue;
      const vx = (x - Q[at]!) * 0.982;
      const vy = (y - Q[at + 1]!) * 0.982;
      const vz = (z - Q[at + 2]!) * 0.95;
      Q[at] = x;
      Q[at + 1] = y;
      Q[at + 2] = z;
      const away = Math.abs(x - hx) + Math.abs(y - hy);
      const pull = falling ? 0.62 : limp[o] ? 0.46 : 0.035 + 0.2 * Math.min(1, Math.max(0, (away - 9) / 42));
      const i = (o % nx) * 3;
      const j = ((o / nx) | 0) * 3;
      const breath = waveX[i]! * waveY[j]! + waveX[i + 1]! * waveY[j + 1]! - waveX[i + 2]! * waveY[j + 2]!;
      P[at] = x + vx;
      P[at + 1] = y + vy + pull * weight;
      P[at + 2] = z + vz + breath * gust - z * 0.0012;
      const ground = floor - (1 - hy / height) * 58;
      if (P[at + 1]! > ground) {
        P[at + 1] = Q[at + 1] = ground;
        Q[at] = P[at]! - vx * 0.3;
        P[at + 2] = P[at + 2]! + (Math.sin(hy * 0.085 + hx * 0.004) * 46 + 40 - P[at + 2]!) * 0.1;
      }
      if (P[at + 2]! < -7) P[at + 2] = -7;
    }
  }

  function bulge(bumps: readonly Bump[]) {
    for (const bump of bumps) {
      const reach = bump.radius;
      const fromI = Math.max(1, Math.floor((bump.x - reach + BLEED) / stepX));
      const toI = Math.min(nx - 2, Math.ceil((bump.x + reach + BLEED) / stepX));
      const fromJ = Math.max(1, Math.floor((bump.y - reach + BLEED) / stepY));
      const toJ = Math.min(ny - 2, Math.ceil((bump.y + reach + BLEED) / stepY));
      for (let j = fromJ; j <= toJ; j++) {
        for (let i = fromI; i <= toI; i++) {
          const v = j * nx + i;
          if (touched[v] || pinned[v]) continue;
          const at = v * 3;
          const away = Math.hypot(P[at]! - bump.x, P[at + 1]! - bump.y) / reach;
          if (away >= 1 || Math.abs(P[at]! - home[v * 2]!) > 30 || Math.abs(P[at + 1]! - home[v * 2 + 1]!) > 30) continue;
          const tall = bump.height * (1 - away * away) ** 1.35;
          if (P[at + 2]! < tall) P[at + 2] = P[at + 2]! + (tall - P[at + 2]!) * 0.42;
        }
      }
    }
  }

  function part() {
    bins.fill(-1);
    const binOf = (at: number) => {
      const i = Math.floor(P[at]! / BIN) + 1;
      const j = Math.floor(P[at + 1]! / BIN) + 1;
      return i < 0 || j < 0 || i >= binWide || j >= binTall ? -1 : j * binWide + i;
    };
    const far: number[] = [];
    for (let v = 0; v < count; v++) {
      if (org[v]! < 0) continue;
      const bin = binOf(v * 3);
      if (bin < 0) continue;
      nextIn[v] = bins[bin]!;
      bins[bin] = v;
      const o = org[v]! * 2;
      if (Math.abs(P[v * 3]! - home[o]!) + Math.abs(P[v * 3 + 1]! - home[o + 1]!) > 34) {
        far.push(v);
        strayed[v] = 1;
      } else strayed[v] = 0;
    }
    const apart = (cell * 3.4) ** 2;
    for (const v of far) {
      const at = v * 3;
      const bin = binOf(at);
      const o = org[v]! * 2;
      for (const shift of [0, 1, -1, binWide, -binWide]) {
        const near = bin + shift;
        if (near < 0 || near >= bins.length) continue;
        for (let w = bins[near]!; w >= 0; w = nextIn[w]!) {
          const q = org[w]! * 2;
          if (w === v || (home[o]! - home[q]!) ** 2 + (home[o + 1]! - home[q + 1]!) ** 2 < apart) continue;
          const to = w * 3;
          const flat = (P[at]! - P[to]!) ** 2 + (P[at + 1]! - P[to + 1]!) ** 2;
          if (flat > 260) continue;
          const gap = P[at + 2]! - P[to + 2]!;
          const above = strayed[w] ? gap >= 0 : gap > -LAYER * 2.5;
          const over = above ? gap : -gap;
          if (over >= LAYER || over < -LAYER * 2.5) continue;
          const push = (LAYER - over) * 0.45 * (above ? 1 : -1);
          const [wa, wb] = [inverse[v]!, inverse[w]!];
          if (!wa && !wb) continue;
          P[at + 2] = P[at + 2]! + (push * wa) / (wa + wb);
          Q[at + 2] = Q[at + 2]! + (push * wa) / (wa + wb);
          P[to + 2] = P[to + 2]! - (push * wb) / (wa + wb);
          Q[to + 2] = Q[to + 2]! - (push * wb) / (wa + wb);
        }
      }
    }
  }

  function longOf(edge: number, slot: number) {
    const a = side[edge * 4 + slot]! * 3;
    const b = side[edge * 4 + slot + 1]! * 3;
    const dx = P[b]! - P[a]!;
    const dy = P[b + 1]! - P[a + 1]!;
    const dz = P[b + 2]! - P[a + 2]!;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function stretchOf(edge: number) {
    let largest = 0;
    for (let slot = 0; slot < 2; slot++) {
      if (beside[edge * 2 + slot] === -1) continue;
      largest = Math.max(largest, longOf(edge, slot * 2) / rest[edge]!);
    }
    return largest;
  }

  function strainAcross(v: number, flat: boolean) {
    const [i, j] = [v % nx, Math.floor(v / nx)];
    let sum = 0;
    let found = 0;
    for (const way of [-1, 1]) {
      const [x, y] = flat ? [i, j + way] : [i + way, j];
      if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
      const edge = flat ? edgeTo(i, j, 0, way) : edgeTo(i, j, way, 0);
      sum += stretchOf(edge);
      found++;
    }
    return found ? sum / found : 1;
  }

  function shake(v: number, number: number, rage: number) {
    for (let n = 0; n < number; n++) {
      if (loose.length > 90) return;
      const at = v * 3;
      loose.push({
        x: P[at]! + (chance() - 0.5) * cell,
        y: P[at + 1]! + (chance() - 0.5) * cell,
        z: P[at + 2]! + 10,
        vx: (P[at]! - Q[at]!) * 0.5 + (chance() - 0.5) * (1.4 + rage * 5),
        vy: (P[at + 1]! - Q[at + 1]!) * 0.5 - chance() * (0.6 + rage * 3),
        turn: chance() * Math.PI,
        spin: (chance() - 0.5) * 0.12,
        size: 9 + chance() * 20,
        kind: 'thread',
      });
    }
  }

  function grow() {
    const { strength } = read();
    if (hands.length) lastHeld = clock;
    if (clock - lastHeld > 10) return 0;
    const rage = hands.reduce((most, hand) => Math.max(most, hand.rage), 0);
    const limit = (0.1 + 0.05 * rage) * strength;
    let left = 4;
    for (const rip of rips) {
      for (const end of [0, 1] as const) {
        const head = rip.heads[end];
        if (!head || !left) continue;
        const [i, j] = [head.at % nx, Math.floor(head.at / nx)];
        let best = 0;
        let chosen: { edge: number; to: number; dx: number; dy: number } | null = null;
        for (const [dx, dy, straight] of [
          [head.dx, head.dy, true],
          [-head.dy, head.dx, false],
          [head.dy, -head.dx, false],
        ] as const) {
          const [x, y] = [i + dx, j + dy];
          if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
          const edge = edgeTo(i, j, dx, dy);
          const to = y * nx + x;
          if (cut[edge]) continue;
          const strain = strainAcross(head.at, dx !== 0) * 0.55 + strainAcross(to, dx !== 0) * 0.45 - 1;
          const bias = (straight ? 1.12 - rage * 0.1 : 0.84 + rage * 0.1) * (1 + (chance() - 0.5) * (0.04 + rage * 0.5)) * (seamed[edge] ? 0.5 : 1) * (held[to] ? 0.3 : 1);
          if (strain * bias > best) {
            best = strain * bias;
            chosen = { edge, to, dx, dy };
          }
        }
        if (!chosen || best < limit) continue;
        const { edge, to, dx, dy } = chosen;
        const meets = touched[to] === 1;
        sever(edge);
        left--;
        if (end) rip.path.push(to);
        else rip.path.unshift(to);
        const [x, y] = [to % nx, Math.floor(to / nx)];
        const atBorder = x === 0 || y === 0 || x === nx - 1 || y === ny - 1;
        rip.heads[end] = meets || atBorder ? null : { at: to, dx, dy };
        if (chance() < 0.16 + rage * 0.3) shake(head.at, 1, rage);
      }
    }
    return left;
  }

  function begin() {
    const { strength } = read();
    if (!hands.length || clock - lastStart < 16) return;
    const limit = 1 + 0.36 * strength;
    let best = limit;
    let chosen = -1;
    for (let edge = 0; edge < grain; edge++) {
      const at = side[edge * 4]! * 3;
      let near = 1e9;
      for (const hand of hands) near = Math.min(near, Math.abs(P[at]! - hand.atX) + Math.abs(P[at + 1]! - hand.atY));
      const now = longOf(edge, 0) / rest[edge]! - Math.min(0.5, Math.max(0, near - 90) / 700);
      if (now <= best || cut[edge] || now <= best * (seamed[edge] ? 1.4 : 1)) continue;
      const v = ends[edge * 2]!;
      const [i, j] = [v % nx, Math.floor(v / nx)];
      const close = rips.some(({ heads }) => heads.some((head) => head && Math.abs((head.at % nx) - i) + Math.abs(Math.floor(head.at / nx) - j) < START_GAP));
      if (close || i < 2 || j < 2 || i > nx - 3 || j > ny - 3) continue;
      best = now;
      chosen = edge;
    }
    if (chosen < 0) return;
    const [a, b] = [ends[chosen * 2]!, ends[chosen * 2 + 1]!];
    const v = held[a] && !held[b] ? b : a;
    if (touched[v]) return;
    const [dx, dy] = chosen < across ? [0, 1] : [1, 0];
    open(v, dx, dy);
  }

  function open(v: number, dx: number, dy: number) {
    const [i, j] = [v % nx, Math.floor(v / nx)];
    const stride = dx + dy * nx;
    const [back, ahead] = [v - stride, v + stride];
    const bump = (to: number, sign: number): Head | null => (touched[to] ? null : { at: to, dx: dx * sign, dy: dy * sign });
    const heads: Rip['heads'] = [bump(back, -1), bump(ahead, 1)];
    sever(edgeTo(i, j, -dx, -dy));
    sever(edgeTo(i, j, dx, dy));
    rips.push({ path: [back, v, ahead], heads });
    lastStart = clock;
  }

  function popTack(v: number) {
    const fan = fans[v]!;
    for (const t of fan) {
      const k = origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2;
      const copy = corner[t * 3 + k]!;
      if (!pinned[copy]) continue;
      pinned[copy] = 0;
      inverse[copy] = 1;
      loose.push({
        x: P[copy * 3]!,
        y: P[copy * 3 + 1]!,
        z: 20,
        vx: (chance() - 0.5) * 7,
        vy: -2 - chance() * 4,
        turn: 0,
        spin: (chance() - 0.5) * 0.4,
        size: 5,
        kind: 'tack',
      });
      return;
    }
  }

  const isPinned = (v: number) => fans[v]!.some((t) => pinned[corner[t * 3 + (origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2)]!]);

  function strainTacks() {
    const { strength } = read();
    if (clock - lastPop < 11) return;
    for (const v of tacks) {
      if (!isPinned(v)) continue;
      const strain = Math.max(strainAcross(v, true), strainAcross(v, false)) - 1;
      if (strain < 0.3 * strength) continue;
      popTack(v);
      lastPop = clock;
      return;
    }
  }

  function steer() {
    held.fill(0);
    for (const hand of hands) {
      const far = Math.hypot(hand.x - hand.atX, hand.y - hand.atY);
      hand.rage += (Math.min(1, Math.max(0, (far - 16) / 62)) - hand.rage) * 0.25;
      hand.atX += (hand.x - hand.atX) * 0.45;
      hand.atY += (hand.y - hand.atY) * 0.45;
      for (const { point, x, y, weight } of hand.grip) {
        if (org[point]! < 0) continue;
        const at = point * 3;
        if (weight > 0.1) held[org[point]!] = 1;
        P[at] = P[at]! + (hand.atX + x * 0.9 - P[at]!) * 0.62 * weight;
        P[at + 1] = P[at + 1]! + (hand.atY + y * 0.9 - P[at + 1]!) * 0.62 * weight;
        P[at + 2] = P[at + 2]! + (LIFT * weight - P[at + 2]!) * 0.16;
      }
    }
  }

  function weigh(on: boolean) {
    for (const { grip } of hands) {
      for (const { point, weight } of grip) if (!pinned[point]) inverse[point] = on ? 1 - weight * 0.9 : 1;
    }
  }

  function mendStep() {
    if (!sewing) return;
    sewing.clock++;
    const { clock: now, from, frames } = sewing;
    const hoist = sewing.raised ? HOIST : 0;
    for (let v = 0; v < count; v++) {
      const o = org[v]!;
      if (o < 0) continue;
      const row = Math.floor(o / nx) / ny;
      const ready = hoist ? Math.max(0, now - row * 26 - 4) / 30 : now / 34;
      const pull = Math.min(1, ready) ** 2 * (touched[o] ? 0.16 : 0.16 - 0.13 * Math.min(1, Math.max(0, now - from + 14) / 20));
      const at = v * 3;
      P[at] = P[at]! + (home[o * 2]! + lean[v * 2]! - P[at]!) * pull;
      P[at + 1] = P[at + 1]! + (home[o * 2 + 1]! + lean[v * 2 + 1]! - P[at + 1]!) * pull;
      P[at + 2] = P[at + 2]! - P[at + 2]! * pull * 0.3;
      for (let k = 0; k < 3; k++) Q[at + k] = Q[at + k]! + (P[at + k]! - Q[at + k]!) * pull * 2;
    }
    const goal = Math.min(1, Math.max(0, (now - from) / frames)) * sewing.edges.length;
    while (sewing.done < goal) mend(sewing.edges[sewing.done++]!);
    if (now < from + frames + 20) return;
    for (let edge = 0; edge < edges; edge++) mend(edge);
    rips = [];
    sewing = null;
  }

  function seamOf(path: number[], start: number, whole: number): Seam {
    const raw = path.map((v): [number, number] => [home[v * 2]!, home[v * 2 + 1]!]);
    const line = raw.map((_, at): [number, number] => {
      let [x, y, sum] = [0, 0, 0];
      const reach = Math.min(4, at, raw.length - 1 - at);
      for (let k = -reach; k <= reach; k++) {
        const weight = reach + 1 - Math.abs(k);
        x += raw[at + k]![0] * weight;
        y += raw[at + k]![1] * weight;
        sum += weight;
      }
      return [x / sum, y / sum];
    });
    const stitches: Stitch[] = [];
    let spent = STITCH * 0.5;
    for (let at = 0; at < line.length - 1; at++) {
      const [a, b] = [line[at]!, line[at + 1]!];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const long = Math.hypot(dx, dy) || 1;
      while (spent <= long) {
        const share = spent / long;
        stitches.push({ x: a[0] + dx * share, y: a[1] + dy * share, nx: -dy / long, ny: dx / long, at: (start + at + share) / whole });
        spent += STITCH;
      }
      spent -= long;
    }
    return { line, stitches };
  }

  function sew() {
    if (sewing || !rips.length) return false;
    hands = [];
    const raised = drop === 'falling' || drop === 'gone';
    const whole = rips.reduce((sum, { path }) => sum + path.length - 1, 0);
    let start = 0;
    const list: number[] = [];
    for (const { path } of rips) {
      const forward = home[path[0]! * 2]! < home[path.at(-1)! * 2]! ? [...path].reverse() : path;
      seams.push(seamOf(forward, start, whole));
      for (let at = 0; at < forward.length - 1; at++) {
        const step = forward[at + 1]! - forward[at]!;
        const [i, j] = [forward[at]! % nx, Math.floor(forward[at]! / nx)];
        list.push(edgeTo(i, j, Math.abs(step) === 1 ? step : 0, Math.abs(step) === 1 ? 0 : Math.sign(step)));
      }
      start += path.length - 1;
    }
    lean.fill(0);
    limp.fill(0);
    for (let v = 0; v < count; v++) {
      const o = org[v]!;
      if (o < 0 || !touched[o]) continue;
      let [x, y, sum] = [0, 0, 0];
      for (const t of fans[o]!) {
        const k = origin[t * 3] === o ? 0 : origin[t * 3 + 1] === o ? 1 : 2;
        if (corner[t * 3 + k] !== v) continue;
        for (let n = 0; n < 3; n++) {
          x += home[origin[t * 3 + n]! * 2]! - home[o * 2]!;
          y += home[origin[t * 3 + n]! * 2 + 1]! - home[o * 2 + 1]!;
        }
        sum++;
      }
      const long = Math.hypot(x, y);
      if (!sum || long < 0.01) continue;
      lean[v * 2] = (x / long) * 5.5;
      lean[v * 2 + 1] = (y / long) * 5.5;
    }
    if (raised) {
      for (let v = 0; v < count; v++) {
        const o = org[v]!;
        if (o < 0) continue;
        P[v * 3] = Q[v * 3] = home[o * 2]! + Math.sin(home[o * 2 + 1]! * 0.02) * 26;
        P[v * 3 + 1] = Q[v * 3 + 1] = height + 40 + home[o * 2 + 1]! * 0.5;
        P[v * 3 + 2] = Q[v * 3 + 2] = Math.sin(home[o * 2 + 1]! * 0.09) * 22 + 20;
      }
    }
    for (const v of tacks) {
      if (isPinned(v)) continue;
      const t = fans[v]![0]!;
      const copy = corner[t * 3 + (origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2)]!;
      pinned[copy] = raised ? 0 : 1;
      inverse[copy] = raised ? 1 : 0;
    }
    drop = 'none';
    sewing = { clock: 0, from: FLATTEN + (raised ? HOIST : 0), frames: Math.min(300, 96 + whole * 0.85), edges: list, done: 0, raised };
    return true;
  }

  function retack() {
    for (const v of tacks) {
      if (isPinned(v)) continue;
      const t = fans[v]![0]!;
      const copy = corner[t * 3 + (origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2)]!;
      pinned[copy] = 1;
      inverse[copy] = 0;
    }
  }

  function release() {
    if (drop !== 'none' || sewing) return;
    hands = [];
    drop = 'popping';
    dropClock = 0;
    const late = (v: number) => (Math.floor(v / nx) === 1 ? 1000 + (nx - (v % nx)) : 500 - Math.floor(v / nx) + (v % nx) * 0.1);
    toPop = tacks.filter(isPinned).sort((a, b) => late(a) - late(b));
  }

  function fall() {
    if (drop === 'none' || drop === 'gone') return;
    dropClock++;
    if (drop === 'popping') {
      const pace = Math.max(1, Math.ceil(toPop.length / Math.max(1, 52 - dropClock)));
      for (let n = 0; n < pace; n++) {
        const v = toPop.shift();
        if (v !== undefined) popTack(v);
      }
      if (!toPop.length) {
        drop = 'falling';
        dropClock = 0;
      }
      return;
    }
    if (dropClock < 30) return;
    let low = true;
    for (let v = 0; v < count && low; v += 5) if (org[v]! >= 0 && P[v * 3 + 1]! < height + 30) low = false;
    if (low || dropClock > 260) drop = 'gone';
  }

  function drift() {
    for (const each of loose) {
      const light = each.kind === 'thread';
      each.vy += light ? 0.07 : 0.5;
      each.vx *= light ? 0.96 : 0.995;
      each.vy *= light ? 0.965 : 1;
      each.x += each.vx + (light ? Math.sin(clock * 0.05 + each.size) * 0.5 : 0);
      each.y += each.vy;
      each.turn += each.spin;
    }
    loose = loose.filter((each) => each.y < height + 80);
  }

  function step(time: number, bumps: readonly Bump[] = []) {
    clock++;
    drift();
    if (drop === 'gone') return;
    if (changed) {
      collect();
      changed = false;
    }
    integrate(time);
    if (drop === 'none' && !sewing) bulge(bumps);
    weigh(true);
    steer();
    relax();
    weigh(false);
    mendStep();
    if (sewing?.raised && sewing.clock === HOIST + 30) retack();
    fall();
    if (!sewing && drop === 'none') {
      const left = grow();
      if (left) begin();
      strainTacks();
    }
    if (rips.length && (hands.length || clock % 2 === 0)) part();
  }

  function shade() {
    N.fill(0, 0, count * 3);
    for (let t = 0; t < triangles * 3; t += 3) {
      const [a, b, c] = [corner[t]! * 3, corner[t + 1]! * 3, corner[t + 2]! * 3];
      const ux = P[b]! - P[a]!;
      const uy = P[b + 1]! - P[a + 1]!;
      const uz = P[b + 2]! - P[a + 2]!;
      const wx = P[c]! - P[a]!;
      const wy = P[c + 1]! - P[a + 1]!;
      const wz = P[c + 2]! - P[a + 2]!;
      const x = uz * wy - uy * wz;
      const y = ux * wz - uz * wx;
      const z = uy * wx - ux * wy;
      N[a] = N[a]! + x;
      N[a + 1] = N[a + 1]! + y;
      N[a + 2] = N[a + 2]! + z;
      N[b] = N[b]! + x;
      N[b + 1] = N[b + 1]! + y;
      N[b + 2] = N[b + 2]! + z;
      N[c] = N[c]! + x;
      N[c + 1] = N[c + 1]! + y;
      N[c + 2] = N[c + 2]! + z;
    }
    M.set(N.subarray(0, count * 3));
    for (let edge = 0; edge < grain; edge++) {
      const a = side[edge * 4]! * 3;
      const b = side[edge * 4 + 1]! * 3;
      for (let k = 0; k < 3; k++) {
        N[a + k] = N[a + k]! + M[b + k]! * 0.75;
        N[b + k] = N[b + k]! + M[a + k]! * 0.75;
      }
    }
    for (const edge of twins) {
      for (const end of [0, 1]) {
        const [a, b] = [side[edge * 4 + end]! * 3, side[edge * 4 + 2 + end]! * 3];
        if (a === b) continue;
        const gap = Math.hypot(P[a]! - P[b]!, P[a + 1]! - P[b + 1]!, P[a + 2]! - P[b + 2]!);
        const shared = Math.max(0, 1 - gap / 12) * 0.5;
        for (let k = 0; k < 3; k++) {
          const [m, n] = [N[a + k]!, N[b + k]!];
          N[a + k] = m + (n - m) * shared;
          N[b + k] = n + (m - n) * shared;
        }
      }
    }
  }

  const lens = (value: number, middle: number, z: number) => middle + (value - middle) * (1 + z / EYE);

  function over(x: number, y: number) {
    if (drop === 'gone') return false;
    const [mx, my] = [width / 2, height / 2];
    for (let t = 0; t < triangles * 3; t += 3) {
      const [a, b, c] = [corner[t]! * 3, corner[t + 1]! * 3, corner[t + 2]! * 3];
      if (P[a + 1]! > y + 120 || P[a + 1]! < y - 120) continue;
      const ax = lens(P[a]!, mx, P[a + 2]!) - x;
      const ay = lens(P[a + 1]!, my, P[a + 2]!) - y;
      const bx = lens(P[b]!, mx, P[b + 2]!) - x;
      const by = lens(P[b + 1]!, my, P[b + 2]!) - y;
      const cx = lens(P[c]!, mx, P[c + 2]!) - x;
      const cy = lens(P[c + 1]!, my, P[c + 2]!) - y;
      const s = ax * by - ay * bx;
      const u = bx * cy - by * cx;
      const w = cx * ay - cy * ax;
      if ((s >= 0 && u >= 0 && w >= 0) || (s <= 0 && u <= 0 && w <= 0)) return true;
    }
    return false;
  }

  const coarse = new Uint8Array(32 * 20);
  function share() {
    if (drop === 'gone') return 1;
    coarse.fill(0);
    for (let t = 0; t < triangles * 3; t += 3) {
      const at = corner[t]! * 3;
      const i = Math.floor((P[at]! / width) * 32);
      const j = Math.floor((P[at + 1]! / height) * 20);
      if (i >= 0 && j >= 0 && i < 32 && j < 20) coarse[j * 32 + i] = 1;
    }
    return 1 - coarse.reduce((sum, each) => sum + each, 0) / coarse.length;
  }

  function grab(x: number, y: number, reach = 60) {
    if (drop !== 'none' || sewing) return null;
    const [mx, my] = [width / 2, height / 2];
    let near = -1;
    let least = reach * reach;
    for (let v = 0; v < count; v++) {
      if (org[v]! < 0) continue;
      const away = (lens(P[v * 3]!, mx, P[v * 3 + 2]!) - x) ** 2 + (lens(P[v * 3 + 1]!, my, P[v * 3 + 2]!) - y) ** 2;
      if (away < least) {
        least = away;
        near = v;
      }
    }
    if (near < 0) return null;
    const [ox, oy] = [home[org[near]! * 2]!, home[org[near]! * 2 + 1]!];
    const [px, py] = [P[near * 3]!, P[near * 3 + 1]!];
    const grip: Grip[] = [];
    for (let v = 0; v < count; v++) {
      if (org[v]! < 0 || pinned[v]) continue;
      const away = Math.hypot(P[v * 3]! - px, P[v * 3 + 1]! - py);
      const flat = Math.hypot(home[org[v]! * 2]! - ox, home[org[v]! * 2 + 1]! - oy);
      if (away > REACH || flat > REACH * 1.2) continue;
      grip.push({ point: v, x: P[v * 3]! - px, y: P[v * 3 + 1]! - py, weight: Math.min(1, (1 - away / REACH) * 1.7) });
    }
    const hand: Hand = { x, y, grip, rage: 0, atX: px, atY: py };
    hands.push(hand);
    return hand;
  }

  const letGo = (hand: Hand) => {
    hands = hands.filter((each) => each !== hand);
  };

  function slit(x: number, y: number, length: number, drop = 0) {
    const i = Math.round((x + BLEED) / stepX);
    const j = Math.round((y + BLEED) / stepY);
    const steps = Math.max(2, Math.round(length / stepX));
    const path = Array.from({ length: steps + 1 }, (_, n) => j * nx + i + n);
    for (let n = 1; n <= Math.round(drop / stepY); n++) path.push((j + n) * nx + i + steps);
    lay(path);
    for (const v of flapOf(path)) limp[v] = 1;
  }

  function lay(path: number[]) {
    for (let at = 0; at < path.length - 1; at++) {
      const step = path[at + 1]! - path[at]!;
      const [i, j] = [path[at]! % nx, Math.floor(path[at]! / nx)];
      sever(edgeTo(i, j, Math.abs(step) === 1 ? step : 0, Math.abs(step) === 1 ? 0 : Math.sign(step)));
    }
    const headAt = (at: number, before: number): Head | null => {
      const [i, j] = [at % nx, Math.floor(at / nx)];
      if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) return null;
      return { at, dx: Math.sign(i - (before % nx)), dy: Math.sign(j - Math.floor(before / nx)) };
    };
    rips.push({ path: [...path], heads: [headAt(path[0]!, path[1]!), headAt(path.at(-1)!, path.at(-2)!)] });
  }

  function flapOf(path: number[]) {
    const across_ = path.map((v) => v % nx);
    const low = Math.max(...path.map((v) => Math.floor(v / nx)));
    const [left, right, top] = [Math.min(...across_), Math.max(...across_), Math.min(...path.map((v) => Math.floor(v / nx)))];
    const found: number[] = [];
    if (low === top) return found;
    for (let j = top; j <= low; j++) for (let i = left; i <= right; i++) if ((j - top) / (low - top) <= (i - left) / (right - left)) found.push(j * nx + i);
    return found;
  }

  function trace(points: [number, number][]) {
    const path: number[] = [];
    const spotOf = ([x, y]: [number, number]) =>
      [Math.min(nx - 1, Math.max(0, Math.round((x * width + BLEED) / stepX))), Math.min(ny - 1, Math.max(0, Math.round((y * height + BLEED) / stepY)))] as const;
    let [i, j] = spotOf(points[0]!);
    path.push(j * nx + i);
    for (const point of points.slice(1)) {
      const [x, y] = spotOf(point);
      while (i !== x || j !== y) {
        if (i !== x) i += Math.sign(x - i);
        else j += Math.sign(y - j);
        const v = j * nx + i;
        const seen = path.indexOf(v);
        if (seen >= 0) path.length = seen;
        path.push(v);
      }
    }
    return path;
  }

  const scaled = (seam: Seam, x: number, y: number): Seam => ({
    line: seam.line.map(([a, b]) => [a * x, b * y]),
    stitches: seam.stitches.map((each) => ({ ...each, x: each.x * x, y: each.y * y })),
  });

  return {
    strive(rounds: number) {
      effort = rounds;
    },
    nx,
    ny,
    width,
    height,
    eye: EYE,
    P,
    Q,
    N,
    T,
    fray,
    corner,
    triangles,
    cut,
    side,
    beside,
    origin,
    org,
    rest,
    ways: WAYS,
    step,
    shade,
    over,
    share,
    grab,
    letGo,
    slit,
    release,
    sew,
    get count() {
      return count;
    },
    get twins() {
      return twins;
    },
    get rips() {
      return rips;
    },
    get seams() {
      return seams;
    },
    get loose() {
      return loose;
    },
    get drop() {
      return drop;
    },
    get shed() {
      return shed;
    },
    get sewn() {
      if (!sewing) return 1;
      return Math.min(1, Math.max(0, (sewing.clock - sewing.from) / sewing.frames));
    },
    get sewing() {
      return sewing !== null;
    },
    get torn() {
      return rips.reduce((sum, { path }) => sum + path.length - 1, 0);
    },
    get held() {
      return hands.length > 0;
    },
    tacked: () => tacks.filter(isPinned),
    spot(x: number, y: number) {
      const u = Math.min(nx - 1.001, Math.max(0, (x + BLEED) / stepX));
      const w = Math.min(ny - 1.001, Math.max(0, (y + BLEED) / stepY));
      const [i, j] = [Math.floor(u), Math.floor(w)];
      const [s, t] = [u - i, w - j];
      const quad = (j * (nx - 1) + i) * 2;
      const of = (v: number) => {
        for (const each of [quad, quad + 1]) for (let k = 0; k < 3; k++) if (origin[each * 3 + k] === v) return corner[each * 3 + k]! * 3;
        return v * 3;
      };
      const a = j * nx + i;
      const points = [of(a), of(a + 1), of(a + nx), of(a + nx + 1)] as const;
      const weights = [(1 - s) * (1 - t), s * (1 - t), (1 - s) * t, s * t] as const;
      const at = [0, 0, 0] as [number, number, number];
      points.forEach((point, n) => {
        for (let k = 0; k < 3; k++) at[k] = at[k]! + P[point + k]! * weights[n]!;
      });
      return at;
    },
    remember(): Memory {
      return {
        seams: seams.map((seam) => scaled(seam, 1 / width, 1 / height)),
        rips: rips.map(({ path }) => path.map((v) => [home[v * 2]! / width, home[v * 2 + 1]! / height])),
        gone: drop !== 'none',
      };
    },
    recall(memory: Memory) {
      seams = memory.seams.map((seam) => scaled(seam, width, height));
      for (const points of memory.rips) if (points.length > 1) lay(trace(points));
      if (memory.gone) {
        drop = 'gone';
        for (const v of tacks) popTack(v);
        loose = [];
      }
    },
  };
}
