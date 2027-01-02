'use client';

import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef } from 'react';

export function TearingCloth({
  ref,
  label,
  draw,
  children,
  onOpen,
  onState,
  begun = true,
  strength = 105,
  weave = 2.1,
  weight = 14,
  wind = 3,
  fray = 40,
}: TearingClothProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ begun, strength, weave, weight, wind, fray });
  const calls = useRef({ draw, onOpen, onState });
  const cloth = useRef<ReturnType<typeof createCloth>>(null);

  useEffect(() => {
    live.current = { begun, strength, weave, weight, wind, fray };
    calls.current = { draw, onOpen, onState };
    cloth.current?.wake();
  });

  useEffect(() => {
    const made = createCloth(root.current!, () => live.current, {
      draw: (brush, width, height) => calls.current.draw?.(brush, width, height),
      open: (share) => calls.current.onOpen?.(share),
      state: (state) => calls.current.onState?.(state),
    });
    cloth.current = made;
    return () => made.stop();
  }, []);

  useImperativeHandle(ref, () => ({ tear: () => cloth.current?.tear(), sew: () => cloth.current?.sew() }), []);

  return (
    <div ref={root} className="cloth">
      <style href="tearing-cloth" precedence="component">{css}</style>
      <div className="cloth-behind" inert>{children}</div>
      <canvas role="img" aria-label={label} />
    </div>
  );
}

export type ClothState = 'whole' | 'torn' | 'open' | 'sewing';

export type ClothHandle = { tear: () => void; sew: () => void };

export type TearingClothProps = {
  ref?: Ref<ClothHandle>;
  label: string;
  draw?: (brush: CanvasRenderingContext2D, width: number, height: number) => void;
  children?: ReactNode;
  onOpen?: (share: number) => void;
  onState?: (state: ClothState) => void;
  begun?: boolean;
  strength?: number;
  weave?: number;
  weight?: number;
  wind?: number;
  fray?: number;
};

type Settings = Omit<Traits, 'slack'> & { begun: boolean };
type Calls = {
  draw: (brush: CanvasRenderingContext2D, width: number, height: number) => void;
  open: (share: number) => void;
  state: (state: ClothState) => void;
};

function createCloth(root: HTMLElement, read: () => Settings, calls: Calls) {
  const canvas = root.querySelector('canvas')!;
  const behind = root.querySelector<HTMLElement>('.cloth-behind')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const print = document.createElement('canvas');
  const tick = 1000 / 60;
  const loom = createLoom(canvas);
  let [width, height] = [0, 0];
  let fabric: Weave | null = null;
  let hand: Hand | null = null;
  let pull: ReturnType<typeof createHauls> | null = null;
  let pointer = -1;
  let pressed = false;
  let state: ClothState = 'whole';
  let frame = 0;
  let last = 0;
  let owed = 0;
  let time = 0;
  let awake = 0;
  let relief = 0;
  let share = 0;
  let begun = 0;
  let worn = '';
  let soon: ReturnType<typeof setTimeout> | undefined;

  const breeze = () => Math.min(1, Math.max(0, (awake - time) / 1600));
  const traits = (): Traits => {
    const { strength, weave, weight, wind, fray } = read();
    return { strength: strength / 105, weave, weight: weight / 14, wind: calm.matches ? 0 : (wind / 3) * breeze(), fray: fray / 40, slack: 0.012 };
  };
  function turn(next: ClothState) {
    if (next === state) return;
    state = next;
    behind.inert = next === 'whole' || next === 'sewing';
    calls.state(next);
  }

  function tell() {
    const now = Math.round((fabric?.share() ?? (state === 'whole' ? 0 : 1)) * 100) / 100;
    if (now !== share) calls.open((share = now));
  }

  function dress() {
    const style = getComputedStyle(root);
    const of = (name: string) => style.getPropertyValue(name).trim();
    const ratio = Math.min(2, devicePixelRatio || 1);
    print.width = Math.round(width * ratio);
    print.height = Math.round(height * ratio);
    const brush = print.getContext('2d')!;
    brush.scale(ratio, ratio);
    if (!loom) {
      brush.fillStyle = of('--cloth');
      brush.fillRect(0, 0, width, height);
    }
    hem(brush, width, height, of('--cloth-thread'));
    calls.draw(brush, width, height);
    if (loom) {
      loom.wear({ indigo: of('--cloth'), weft: of('--cloth-back'), topstitch: of('--cloth-thread') }, false);
      loom.printed(print);
      return;
    }
    canvas.width = print.width;
    canvas.height = print.height;
    canvas.getContext('2d')!.drawImage(print, 0, 0);
  }

  function spin(memory: Memory | null) {
    const cell = Math.max(8, Math.min(16, Math.sqrt((width * height) / 5200)));
    fabric = createWeave(width, height, cell, traits);
    if (memory) fabric.recall(memory);
    if (read().begun && !fabric.torn && state === 'whole') {
      const long = Math.min(150, width * 0.13);
      fabric.slit(width * 0.78, height * 0.25, long, long * 0.5);
    }
    begun = fabric.torn;
  }

  function fit() {
    if (Math.abs(root.clientWidth - width) < 1 && Math.abs(root.clientHeight - height) < 1) return;
    const memory = fabric?.remember() ?? null;
    [width, height] = [root.clientWidth, root.clientHeight];
    if (!width || !height) return;
    drop();
    if (loom) {
      loom.fit(width, height, Math.min(2, devicePixelRatio || 1));
      spin(memory);
    }
    dress();
    settle(calm.matches ? 40 : 1);
    paint();
    wake();
  }

  function drop() {
    if (hand) fabric?.letGo(hand);
    pull?.stop();
    hand = null;
    pull = null;
  }

  function paint() {
    const { weave, fray } = traits();
    if (!fabric || !loom || loom.draw(fabric, time, calm.matches ? 1 : relief, [0.14, 0.42], weave, fray)) return;
    clearTimeout(soon);
    soon = setTimeout(paint, 16);
  }

  function settle(steps: number) {
    for (let n = 0; n < steps; n++) fabric?.step((time += tick));
  }

  function fall() {
    drop();
    fabric?.release();
    turn('open');
  }

  function tear() {
    if (state === 'open' || state === 'sewing') return;
    if (!fabric) {
      canvas.style.opacity = '0';
      turn('open');
      return tell();
    }
    drop();
    pull = createHauls(fabric);
    if (!calm.matches) return wake();
    for (let n = 0; n < pull.long * 0.62; n++) {
      pull.step();
      settle(1);
    }
    drop();
    settle(50);
    turn('torn');
    paint();
    tell();
  }

  function sew() {
    if (!fabric) {
      canvas.style.opacity = '';
      turn('whole');
      return tell();
    }
    drop();
    canvas.style.visibility = '';
    if (!fabric.sew()) return;
    turn('sewing');
    if (!calm.matches) return wake();
    for (let n = 0; n < 600 && fabric.sewing; n++) settle(1);
    settle(30);
    begun = 0;
    turn('whole');
    paint();
    tell();
  }

  function step() {
    time += tick;
    relief = Math.min(1, relief + 0.016);
    if (pull?.step()) fall();
    fabric!.step(time);
    if (fabric!.drop !== 'none') turn('open');
    if (state === 'sewing' && !fabric!.sewing) {
      begun = 0;
      turn('whole');
    }
    if (state === 'whole' && fabric!.torn > begun + 4) turn('torn');
    if (Math.round(time / tick) % 10 === 0) tell();
  }

  function run(now: number) {
    frame = 0;
    owed = Math.min(owed + (last ? now - last : tick), tick * 2);
    last = now;
    let moved = false;
    while (owed >= tick * 0.98) {
      owed -= tick;
      step();
      moved = true;
    }
    if (moved) paint();
    const gone = fabric!.drop === 'gone' && !fabric!.loose.length;
    if (gone) canvas.style.visibility = 'hidden';
    const busy = hand || pull || state === 'sewing' || (fabric!.drop !== 'none' && !gone) || (time < awake && !gone);
    if (busy) frame = requestAnimationFrame(run);
    else tell();
  }

  function wake(long = 4200) {
    if (!fabric) return;
    awake = time + long;
    const look = JSON.stringify(read());
    if (calm.matches) {
      if (look !== worn) paint();
      worn = look;
      return;
    }
    worn = look;
    if (frame) return;
    last = 0;
    owed = 0;
    frame = requestAnimationFrame(run);
  }

  const spot = (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    return [((event.clientX - box.left) * width) / box.width, ((event.clientY - box.top) * height) / box.height] as const;
  };
  const covers = (event: PointerEvent) => Boolean(fabric && state !== 'open' && state !== 'sewing' && fabric.over(...spot(event)));

  root.addEventListener('pointerdown', (event) => {
    pressed = false;
    if (event.button !== 0 || !fabric || state === 'open' || state === 'sewing') return;
    const on = covers(event);
    if (!on && (event.target as Element).closest('a, button, input, select, textarea, [tabindex]')) return;
    const edge = fabric.grab(...spot(event));
    if (edge) fabric.letGo(edge);
    if (!on && !edge) return;
    event.stopPropagation();
    if (event.pointerType === 'mouse') event.preventDefault();
    pressed = true;
    drop();
    hand = fabric!.grab(...spot(event));
    if (!hand) return;
    pointer = event.pointerId;
    root.setPointerCapture(pointer);
    root.toggleAttribute('data-held', true);
    wake();
  }, { ...listen, capture: true });
  root.addEventListener('pointermove', (event) => {
    if (hand && event.pointerId === pointer) {
      [hand.x, hand.y] = spot(event);
      event.stopPropagation();
      if (calm.matches) {
        settle(2);
        if (state === 'whole' && fabric!.torn > begun + 4) turn('torn');
        paint();
      }
      return;
    }
    if (event.pointerType !== 'mouse') return;
    const on = covers(event);
    root.toggleAttribute('data-covered', on);
    if (on) wake(2400);
  }, { ...listen, capture: true });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    root.addEventListener(type, (event) => {
      if (event.pointerId !== pointer) return;
      pointer = -1;
      root.toggleAttribute('data-held', false);
      drop();
      if (!calm.matches) return wake();
      settle(60);
      paint();
      tell();
    }, listen);
  }
  root.addEventListener('click', (event) => {
    if (!pressed) return;
    pressed = false;
    event.stopPropagation();
    event.preventDefault();
  }, { ...listen, capture: true });
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), listen);
  const resized = new ResizeObserver(fit);
  resized.observe(root);
  void document.fonts.ready.then(() => {
    if (quit.signal.aborted || !width) return;
    dress();
    paint();
  });
  fit();

  return {
    tear,
    sew,
    wake,
    stop() {
      clearTimeout(soon);
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function hem(brush: CanvasRenderingContext2D, width: number, height: number, thread: string) {
  const [dash, gap] = [10, 4.6];
  brush.lineCap = 'round';
  for (const inset of [17, 23.5]) {
    const corners = [[inset, inset], [width - inset, inset], [width - inset, height - inset], [inset, height - inset], [inset, inset]] as const;
    for (let side = 0; side < 4; side++) {
      const [[ax, ay], [bx, by]] = [corners[side]!, corners[side + 1]!];
      const long = Math.hypot(bx - ax, by - ay);
      const pace = long / Math.max(1, Math.round(long / (dash + gap)));
      const [dx, dy] = [(bx - ax) / long, (by - ay) / long];
      for (const [shift, thick, colour, alpha] of [[1.5, 3, '#14171c', 0.4], [0, 2.7, thread, 1], [-0.7, 0.9, '#eef0f2', 0.3]] as const) {
        brush.globalAlpha = alpha;
        brush.strokeStyle = colour;
        brush.lineWidth = thick;
        brush.beginPath();
        for (let from = gap / 2; from < long - 1; from += pace) {
          const to = from + pace - gap;
          brush.moveTo(ax + dx * from, ay + dy * from + shift);
          brush.lineTo(ax + dx * to, ay + dy * to + shift);
        }
        brush.stroke();
      }
    }
  }
  brush.globalAlpha = 1;
}

type Head = { at: number; dx: number; dy: number };
type Rip = { path: number[]; heads: [Head | null, Head | null] };
type Grip = { point: number; x: number; y: number; weight: number };
type Hand = { x: number; y: number; grip: Grip[]; rage: number; atX: number; atY: number; fromX: number; fromY: number; far: number; spent: number; force: number };
type Bump = { x: number; y: number; radius: number; height: number };
type Traits = { strength: number; weave: number; weight: number; wind: number; fray: number; slack: number };
type Stitch = { x: number; y: number; nx: number; ny: number; at: number };
type Seam = { line: [x: number, y: number][]; stitches: Stitch[] };
type Memory = { seams: Seam[]; rips: [x: number, y: number][][]; gone: boolean };
type Loose = { x: number; y: number; z: number; vx: number; vy: number; turn: number; spin: number; size: number; kind: 'tack' | 'thread' };
type Weave = ReturnType<typeof createWeave>;
type Drop = 'none' | 'popping' | 'falling' | 'aside' | 'gone';

function createWeave(width: number, height: number, cell: number, read: () => Traits) {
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
  const ASIDE = 74;
  const LINGER = 38;
  const HOLD = 0.4;
  const LOAD = 0.8;
  const HEM = 2;
  const WHOLE = 1.05;
  const TIP = 0.34;
  const WEAR = 0.3;
  const RIM = 0.6;
  const TACK = 0.62;
  const GIVE = 2.1;
  const PACE = 2;
  const unit = Math.min(1.7, Math.sqrt(width * height) / 887);
  const LONGEST = (width < height ? 0.58 : 0.75) * Math.min(width, height);
  const SPRING = Math.max(108 * unit, 90);
  const REAL = Math.min(300, 0.42 * Math.min(width, height));
  const EARNED = 4;
  const OPEN = 0.45;
  const near = REACH * 3.4 * unit;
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
  const tired = new Float32Array(most * 2);
  const inverse = new Float32Array(most).fill(1);
  const pinned = new Uint8Array(most);
  const held = new Uint8Array(most);
  const org = new Int32Array(most).fill(-1);
  const home = new Float32Array(places * 2);
  const touched = new Uint8Array(places);
  const limp = new Uint8Array(places);
  const loaded = new Uint8Array(places);
  const railed = new Uint8Array(places);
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
  let drop: Drop = 'none';
  let dropClock = 0;
  let toPop: number[] = [];
  let shed = 0;
  let effort = 9;
  let hauls = 0;
  let ready = false;
  let puff = 0;
  let weary = 0;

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

  const spread = (cells: number) => {
    const number = Math.max(2, Math.round((cells - 3) / TACK_GAP));
    return new Set(Array.from({ length: number + 1 }, (_, index) => 1 + Math.round((index * (cells - 3)) / number)));
  };
  const [along, aside] = [spread(nx), spread(ny)];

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
      if (j === 1 && i > 0 && i < nx - 1) {
        railed[v] = pinned[v] = 1;
        inverse[v] = 0;
      }
      const rowed = (j === 1 || j === ny - 2) && along.has(i);
      const stood = (i === 1 || i === nx - 2) && aside.has(j);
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
    tired[copy * 2] = tired[from * 2]!;
    tired[copy * 2 + 1] = tired[from * 2 + 1]!;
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
    loaded.fill(0);
    for (let i = 0; i < nx; i++) {
      let under = false;
      for (let j = 1; j < ny; j++) {
        if ((i && cut[edgeH(i - 1, j)]) || (i < nx - 1 && cut[edgeH(i, j)])) under = true;
        if (under) loaded[j * nx + i] = 1;
      }
    }
  }

  const spanX = stepX * TETHER * slack;
  const spanY = stepY * TETHER * slack;
  const bendX = stepX * 2 * slack;
  const bendY = stepY * 2 * slack;
  const grain = across + down;

  function pullEdges(from: number, until: number, by: number, slot: number, pull: number, push: number) {
    for (let edge = from; by > 0 ? edge < until : edge > until; edge += by) {
      const a = side[(edge << 2) + slot]!;
      const b = side[(edge << 2) + slot + 1]!;
      const wa = inverse[a]!;
      const wb = inverse[b]!;
      if (wa + wb === 0) continue;
      const i = a + (a << 1);
      const j = b + (b << 1);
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
      const i = a + (a << 1);
      const j = b + (b << 1);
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

  const swellOf = (x: number, y: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, x / width))) * Math.sin(Math.PI * Math.min(1, Math.max(0, y / height)) * 1.5 + 0.5) * 2.6;

  function ringAt(x: number): [number, number] {
    const s = Math.min(1, dropClock / ASIDE);
    const lead = width * (1.02 - 1.3 * s * s * (3 - 2 * s));
    const packed = lead - (width - x) * 0.13;
    if (packed >= x) return [x, 0];
    return [packed, Math.sin(x * 0.085) * 30 * Math.min(1, (x - packed) / 120)];
  }

  function integrate(time: number) {
    const { weight, wind } = read();
    const falling = drop === 'falling';
    const gust = (0.55 + 0.45 * Math.sin(time * 0.00063)) * wind * 0.075;
    const floor = falling ? height * 0.9 + Math.max(0, dropClock - 46) ** 2 * 0.24 : 1e9;
    breathe(time);
    puff *= 0.93;
    const swell = puff > 0.004 ? puff : 0;
    for (let v = 0; v < count; v++) {
      const o = org[v]!;
      if (o < 0) continue;
      const at = v + (v << 1);
      const x = P[at]!;
      const y = P[at + 1]!;
      const z = P[at + 2]!;
      const hx = home[o * 2]!;
      const hy = home[o * 2 + 1]!;
      if (pinned[v] && drop === 'aside') {
        const [rx, rz] = ringAt(hx);
        P[at] = Q[at] = x + (rx - x) * 0.55;
        P[at + 1] = Q[at + 1] = y + (hy - y) * 0.3;
        P[at + 2] = Q[at + 2] = z + (rz - z) * 0.55;
        continue;
      }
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
      const pull = falling ? 0.62 : drop !== 'none' ? 0.44 * unit : limp[o] ? 0.46 * unit : loaded[o] ? LOAD * unit : 0.035 + 0.2 * Math.min(1, Math.max(0, (away - 9) / 42));
      const i = (o % nx) * 3;
      const j = ((o / nx) | 0) * 3;
      const breath = waveX[i]! * waveY[j]! + waveX[i + 1]! * waveY[j + 1]! - waveX[i + 2]! * waveY[j + 2]!;
      P[at] = x + vx;
      P[at + 1] = y + vy + pull * weight;
      P[at + 2] = z + vz + breath * gust - z * 0.0012 + (swell && swell * swellOf(hx, hy));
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

  const allowed = (hand: Hand) => {
    const { strength } = read();
    const due = (Math.max(0, hand.far - SPRING * strength) * GIVE * (0.86 + 0.24 * hand.rage) * hand.force) / strength;
    return (LONGEST * (1 + WEAR * Math.max(0, hauls - 2)) * (1 - Math.exp(-due / LONGEST))) / ((stepX + stepY) / 2);
  };

  function pulling(v: number) {
    let best: Hand | null = null;
    let least = 1e9;
    for (const hand of hands) {
      const away = Math.hypot(P[v * 3]! - hand.atX, P[v * 3 + 1]! - hand.atY);
      if (away < least) [least, best] = [away, hand];
    }
    return best;
  }

  const threadsAt = (v: number, flat: boolean) => {
    const [i, j] = [v % nx, Math.floor(v / nx)];
    let most = 1;
    for (const way of [-1, 1]) {
      const [x, y] = flat ? [i, j + way] : [i + way, j];
      if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
      most = Math.max(most, stretchOf(flat ? edgeTo(i, j, 0, way) : edgeTo(i, j, way, 0)));
    }
    return most;
  };

  const hemmed = (v: number) => {
    const [i, j] = [v % nx, Math.floor(v / nx)];
    return i < HEM || j < HEM || i >= nx - HEM || j >= ny - HEM;
  };

  function grow() {
    const { strength } = read();
    if (!hands.length) return;
    const limit = 1 + TIP * strength;
    const found: { rip: Rip; end: 0 | 1; edge: number; to: number; dx: number; dy: number; strain: number; hand: Hand }[] = [];
    for (const rip of rips) {
      for (const end of [0, 1] as const) {
        const head = rip.heads[end];
        if (!head) continue;
        const hand = pulling(head.at);
        if (!hand) return;
        const [i, j] = [head.at % nx, Math.floor(head.at / nx)];
        let best = limit;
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
          const strain = threadsAt(head.at, dx !== 0) * 0.6 + threadsAt(to, dx !== 0) * 0.4;
          const bias = (straight ? 1.1 - hand.rage * 0.08 : 0.86 + hand.rage * 0.08) * (1 + (chance() - 0.5) * (0.04 + hand.rage * 0.2)) * (seamed[edge] || hemmed(head.at) ? 0.5 : 1) * (held[to] ? 0.3 : 1);
          const felt = 1 + (strain - 1) * bias;
          if (felt > best) {
            best = felt;
            chosen = { edge, to, dx, dy };
          }
        }
        if (chosen) found.push({ rip, end, ...chosen, strain: best, hand });
      }
    }
    found.sort((a, b) => b.strain - a.strain);
    for (const { rip, end, edge, to, dx, dy, hand } of found.slice(0, PACE)) {
      if (cut[edge] || hand.spent >= allowed(hand)) continue;
      const meets = touched[to] === 1;
      const from = rip.heads[end]!.at;
      sever(edge);
      hand.spent++;
      if (end) rip.path.push(to);
      else rip.path.unshift(to);
      const [x, y] = [to % nx, Math.floor(to / nx)];
      const atBorder = x === 0 || y === 0 || x === nx - 1 || y === ny - 1;
      rip.heads[end] = meets || atBorder ? null : { at: to, dx, dy };
      if (chance() < 0.16 + hand.rage * 0.3) shake(from, 1, hand.rage);
    }
  }

  function begin() {
    const { strength } = read();
    if (!hands.length || clock - lastStart < 16) return;
    let best = strength;
    let chosen = -1;
    for (let edge = 0; edge < grain; edge++) {
      if (cut[edge]) continue;
      const v = ends[edge * 2]!;
      const torn = touched[v] || touched[ends[edge * 2 + 1]!];
      const now = ((torn ? stretchOf(edge) : longOf(edge, 0) / rest[edge]!) - 1) / (torn ? RIM : WHOLE) / (seamed[edge] ? 2 : 1);
      if (now <= best) continue;
      const [i, j] = [v % nx, Math.floor(v / nx)];
      if (i < HEM || j < HEM || i >= nx - HEM || j >= ny - HEM) continue;
      const close = rips.some(({ heads }) => heads.some((head) => head && Math.abs((head.at % nx) - i) + Math.abs(Math.floor(head.at / nx) - j) < START_GAP));
      if (close) continue;
      best = now;
      chosen = edge;
    }
    if (chosen < 0) return;
    const [a, b] = [ends[chosen * 2]!, ends[chosen * 2 + 1]!];
    const v = touched[a] !== touched[b] ? (touched[a] ? a : b) : held[a] && !held[b] ? b : a;
    const hand = pulling(v);
    if (!hand || allowed(hand) - hand.spent < 2) return;
    const [dx, dy] = chosen < across ? [0, 1] : [1, 0];
    if (touched[v]) split(v, dx, dy);
    else open(v, dx, dy);
    hand.spent += 2;
  }

  function split(v: number, dx: number, dy: number) {
    const [i, j] = [v % nx, Math.floor(v / nx)];
    let best = 0;
    let way = 0;
    for (const sign of [-1, 1]) {
      const [x, y] = [i + dx * sign, j + dy * sign];
      if (x < HEM || y < HEM || x >= nx - HEM || y >= ny - HEM) continue;
      const to = y * nx + x;
      if (touched[to] || cut[edgeTo(i, j, dx * sign, dy * sign)]) continue;
      const strain = threadsAt(to, dx !== 0);
      if (strain > best) [best, way] = [strain, sign];
    }
    if (!way) return;
    const to = v + (dx + dy * nx) * way;
    sever(edgeTo(i, j, dx * way, dy * way));
    rips.push({ path: [v, to], heads: [null, { at: to, dx: dx * way, dy: dy * way }] });
    lastStart = clock;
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

  const copyIn = (t: number, v: number) => corner[t * 3 + (origin[t * 3] === v ? 0 : origin[t * 3 + 1] === v ? 1 : 2)]!;

  function slacken(v: number) {
    if (!railed[v]) return;
    for (const way of [-1, 1]) {
      for (let w = v + way; railed[w] && !tacks.includes(w); w += way) {
        for (const t of fans[w]!) {
          const copy = copyIn(t, w);
          pinned[copy] = 0;
          inverse[copy] = 1;
        }
      }
    }
  }

  function fasten(on: boolean) {
    for (let v = 0; v < places; v++) {
      if ((!railed[v] && !tacks.includes(v)) || isPinned(v)) continue;
      const copy = copyIn(fans[v]![0]!, v);
      pinned[copy] = on ? 1 : 0;
      inverse[copy] = on ? 0 : 1;
    }
  }

  function popTack(v: number, hard = false) {
    slacken(v);
    for (const t of fans[v]!) {
      const copy = copyIn(t, v);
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
      if (hard) jolt(P[copy * 3]!, P[copy * 3 + 1]!);
      return;
    }
  }

  function jolt(x: number, y: number) {
    for (let v = 0; v < count; v++) {
      if (org[v]! < 0 || pinned[v]) continue;
      const away = Math.hypot(P[v * 3]! - x, P[v * 3 + 1]! - y) / (150 * unit);
      if (away >= 1) continue;
      Q[v * 3 + 1] = Q[v * 3 + 1]! - (1 - away) * 5;
      Q[v * 3 + 2] = Q[v * 3 + 2]! - (1 - away) * 9;
    }
  }

  const isPinned = (v: number) => fans[v]!.some((t) => pinned[copyIn(t, v)]);

  function strainTacks() {
    const { strength } = read();
    if (!hands.length || clock - lastPop < 30) return;
    let best = TACK * strength;
    let chosen = -1;
    for (const v of tacks) {
      if (!isPinned(v)) continue;
      if (!hands.some((hand) => hand.far > SPRING * 1.6 * strength && Math.hypot(home[v * 2]! - hand.atX, home[v * 2 + 1]! - hand.atY) < near)) continue;
      const strain = Math.max(threadsAt(v, true), threadsAt(v, false)) - 1;
      if (strain <= best) continue;
      best = strain;
      chosen = v;
    }
    if (chosen < 0) return;
    popTack(chosen, true);
    lastPop = clock;
  }

  function judge() {
    for (const hand of hands) {
      const far = Math.hypot(hand.x - hand.fromX, hand.y - hand.fromY);
      if (hand.far < REAL && far >= REAL) hauls++;
      hand.far = Math.max(hand.far, far);
    }
    if (ready || clock % 6) return;
    const hung = tacks.some((v) => Math.floor(v / nx) === 1 && isPinned(v));
    ready = !hung || (hauls >= EARNED && share() > OPEN);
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
        P[at] = P[at]! + (hand.atX + x * 0.8 - P[at]!) * 0.55 * weight;
        P[at + 1] = P[at + 1]! + (hand.atY + y * 0.8 - P[at + 1]!) * 0.55 * weight;
        P[at + 2] = P[at + 2]! + (LIFT * weight - P[at + 2]!) * 0.16;
      }
    }
  }

  function weigh(on: boolean) {
    for (const { grip } of hands) {
      for (const { point, weight } of grip) if (!pinned[point]) inverse[point] = on ? 1 - weight * HOLD : 1;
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
    fasten(!raised);
    drop = 'none';
    hauls = 0;
    ready = false;
    sewing = { clock: 0, from: FLATTEN + (raised ? HOIST : 0), frames: Math.min(300, 96 + whole * 0.85), edges: list, done: 0, raised };
    return true;
  }

  function release() {
    if (drop !== 'none' || sewing) return;
    hands = [];
    drop = 'popping';
    dropClock = 0;
    const late = (v: number) => (Math.floor(v / nx) === 1 ? 1000 + (nx - (v % nx)) : 500 - Math.floor(v / nx) + (v % nx) * 0.1);
    toPop = tacks.filter(isPinned).sort((a, b) => late(a) - late(b));
  }

  function drawAside() {
    if (drop !== 'none' || sewing) return;
    hands = [];
    drop = 'aside';
    dropClock = 0;
    for (const v of tacks) if (!railed[v] && isPinned(v)) popTack(v);
    loose = loose.filter((each) => each.kind === 'thread');
  }

  function fall() {
    if (drop === 'none' || drop === 'gone') return;
    dropClock++;
    if (drop === 'aside') {
      if (dropClock > ASIDE + 16) drop = 'gone';
      return;
    }
    if (drop === 'popping') {
      if (toPop.length > 1) {
        const pace = Math.max(1, Math.ceil(toPop.length / Math.max(1, 46 - dropClock)));
        for (let n = 0; n < pace && toPop.length > 1; n++) popTack(toPop.shift()!);
        if (toPop.length === 1) dropClock = 100;
        return;
      }
      if (toPop.length && dropClock < 100 + LINGER) return;
      for (const v of toPop) popTack(v, true);
      toPop = [];
      drop = 'falling';
      dropClock = 0;
      return;
    }
    if (dropClock < 30) return;
    let low = true;
    for (let v = 0; v < count && low; v += 5) if (org[v]! >= 0 && P[v * 3 + 1]! < height + 30) low = false;
    if (low || dropClock > 260) drop = 'gone';
  }

  function wear() {
    if (hands.length) weary = clock + 240;
    if (clock > weary) return;
    const last = count * 2;
    const fade = hands.length ? 0.984 : 0.972;
    for (let at = 0; at < last; at++) tired[at] = tired[at]! * fade;
    for (let edge = 0; edge < grain; edge++) {
      if (cut[edge]) continue;
      const a = side[edge * 4]! * 2;
      const b = side[edge * 4 + 1]! * 2;
      for (let k = 0; k < 2; k++) {
        const share = (tired[b + k]! - tired[a + k]!) * 0.05;
        tired[a + k] = tired[a + k]! + share;
        tired[b + k] = tired[b + k]! - share;
      }
    }
    if (!hands.length) return;
    for (let edge = 0; edge < grain; edge++) {
      if (cut[edge]) continue;
      const tight = (longOf(edge, 0) / rest[edge]! - 1.1) / 0.95;
      if (tight <= 0) continue;
      const k = edge < across ? 1 : 0;
      const most = Math.min(1, tight);
      for (const slot of twin[edge] ? [0, 1, 2, 3] : [0, 1]) {
        const at = side[edge * 4 + slot]! * 2 + k;
        if (tired[at]! < most) tired[at] = tired[at]! + (most - tired[at]!) * 0.35;
      }
    }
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
    if (sewing?.raised && sewing.clock === HOIST + 30) fasten(true);
    fall();
    if (!sewing && drop === 'none') {
      judge();
      grow();
      begin();
      strainTacks();
      if (ready && !hands.length) release();
    }
    wear();
    if (rips.length && (hands.length || clock % 2 === 0)) part();
  }

  function shade() {
    N.fill(0, 0, count * 3);
    const end = triangles * 3;
    for (let t = 0; t < end; t += 3) {
      const p = corner[t]!;
      const q = corner[t + 1]!;
      const r = corner[t + 2]!;
      const a = p + (p << 1);
      const b = q + (q << 1);
      const c = r + (r << 1);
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
    const shared = 0.75;
    for (let edge = 0; edge < grain; edge++) {
      const p = side[edge << 2]!;
      const q = side[(edge << 2) + 1]!;
      const a = p + (p << 1);
      const b = q + (q << 1);
      for (let k = 0; k < 3; k++) {
        N[a + k] = N[a + k]! + M[b + k]! * shared;
        N[b + k] = N[b + k]! + M[a + k]! * shared;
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

  const WIDE = 40;
  const TALL = 26;
  const coarse = new Uint8Array(WIDE * TALL);
  function share() {
    if (drop === 'gone') return 1;
    coarse.fill(0);
    for (let t = 0; t < triangles * 3; t += 3) {
      const [a, b, c] = [corner[t]! * 3, corner[t + 1]! * 3, corner[t + 2]! * 3];
      const ax = (P[a]! / width) * WIDE - 0.5;
      const ay = (P[a + 1]! / height) * TALL - 0.5;
      const bx = (P[b]! / width) * WIDE - 0.5;
      const by = (P[b + 1]! / height) * TALL - 0.5;
      const cx = (P[c]! / width) * WIDE - 0.5;
      const cy = (P[c + 1]! / height) * TALL - 0.5;
      const right = Math.min(WIDE - 1, Math.floor(Math.max(ax, bx, cx)));
      const low = Math.min(TALL - 1, Math.floor(Math.max(ay, by, cy)));
      for (let j = Math.max(0, Math.ceil(Math.min(ay, by, cy))); j <= low; j++) {
        for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); i <= right; i++) {
          const s = (ax - i) * (by - j) - (ay - j) * (bx - i);
          const u = (bx - i) * (cy - j) - (by - j) * (cx - i);
          const w = (cx - i) * (ay - j) - (cy - j) * (ax - i);
          if ((s >= 0 && u >= 0 && w >= 0) || (s <= 0 && u <= 0 && w <= 0)) coarse[j * WIDE + i] = 1;
        }
      }
    }
    return 1 - coarse.reduce((sum, each) => sum + each, 0) / coarse.length;
  }

  function grab(x: number, y: number, reach = 60, force = 1) {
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
    const hand: Hand = { x, y, grip, rage: 0, atX: px, atY: py, fromX: x, fromY: y, far: 0, spent: 0, force };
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
    tired,
    corner,
    triangles,
    cut,
    side,
    beside,
    origin,
    org,
    rest,
    step,
    shade,
    over,
    share,
    grab,
    letGo,
    slit,
    release,
    drawAside,
    sew,
    billow(push: number) {
      puff = Math.min(1, puff + push);
    },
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

function createHauls(weave: Weave) {
  const { width, height } = weave;
  const tall = width < height;
  const hauls = tall
    ? [[0.72, 0.24, 0.46, 0.62, 64], [0.4, 0.3, 0.2, 0.74, 60], [0.5, 0.2, 0.6, 0.9, 58]]
    : [[0.79, 0.3, 0.6, 0.78, 64], [0.5, 0.3, 0.3, 0.86, 60], [0.28, 0.26, 0.66, 0.94, 58]];
  const REST = 13;
  const long = hauls.reduce((sum, [, , , , frames]) => sum + frames! + REST, 0);
  let [at, clock] = [0, 0];
  let hand: Hand | null = null;
  const ease = (s: number) => (s < 0.42 ? (s / 0.42) ** 0.7 * 0.34 : 0.34 + 0.66 * ((s - 0.42) / 0.58) ** 1.7);

  function stop() {
    if (hand) weave.letGo(hand);
    hand = null;
  }

  return {
    long,
    stop,
    step() {
      const haul = hauls[at];
      if (!haul) return true;
      const [x, y, toX, toY, frames] = haul as [number, number, number, number, number];
      if (!clock) hand = weave.grab(x * width, y * height, Math.max(width, height) * 0.5, 1.7);
      clock++;
      if (hand && clock <= frames) {
        const s = ease(clock / frames);
        hand.x = (x + (toX - x) * s) * width;
        hand.y = (y + (toY - y) * s) * height;
      }
      if (clock === frames) stop();
      if (clock >= frames + (at === hauls.length - 1 ? 0 : REST)) [at, clock] = [at + 1, 0];
      return at >= hauls.length;
    },
  };
}

const place = `
uniform vec2 size;
uniform float eye;
vec4 placed(vec3 p, float ahead) {
  vec2 middle = size * 0.5;
  vec2 q = middle + (p.xy - middle) * (1.0 + p.z / eye);
  return vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, -(p.z + ahead) / 2400.0, 1.0);
}`;

const noise = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cloud(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

const frayed = `
uniform float thread;
uniform float ragged;
float keepOf(vec2 x, vec2 fray) {
  float warp = hash(vec2(floor(x.x / thread), floor(x.y / 31.0)));
  float weft = hash(vec2(floor(x.x / 31.0) + 7.0, floor(x.y / thread)));
  float down = 1.0 - fray.x - (0.06 + 0.52 * ragged * warp * warp);
  float along = 1.0 - fray.y - (0.06 + 0.52 * ragged * weft * weft);
  return min(down, along);
}`;

const clothVertex = `#version 300 es
layout(location = 0) in vec3 point;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 spot;
layout(location = 3) in vec2 fray;
layout(location = 4) in vec2 tired;
out vec3 facing;
out vec2 at;
out vec2 torn;
out vec2 tight;
${place}
void main() {
  gl_Position = placed(point, 0.0);
  tight = tired;
  facing = normal;
  at = spot;
  torn = fray;
}`;

const clothFragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D print;
uniform vec3 indigo;
uniform vec3 weft;
uniform float relief;
uniform float dusk;
in vec3 facing;
in vec2 at;
in vec2 torn;
in vec2 tight;
out vec4 ink;
${noise}
${frayed}
void main() {
  vec2 x = at * size;
  float keep = keepOf(x, torn);
  float edge = clamp(keep / max(fwidth(keep), 0.0001) + 0.5, 0.0, 1.0);
  vec2 thin = smoothstep(0.62, 1.0, tight);
  vec2 lane = abs(fract(x / (thread * 1.9)) - 0.5);
  vec2 body = 0.5 - thin * (0.16 + 0.2 * vec2(hash(vec2(floor(x.x / (thread * 1.9)), 2.0)), hash(vec2(5.0, floor(x.y / (thread * 1.9))))));
  vec2 strand = clamp((body - lane) / max(fwidth(x / (thread * 1.9)), 0.0001) + 0.5, 0.0, 1.0);
  strand = mix(vec2(1.0), strand, smoothstep(0.0, 0.16, thin));
  edge *= min(strand.x, strand.y);
  if (edge < 0.06) discard;

  float ridge = fract((x.x + x.y) / (thread * 2.1));
  float line = smoothstep(0.0, 0.34, ridge) * smoothstep(1.0, 0.66, ridge);
  float slub = mix(hash(vec2(floor(x.x / (thread * 0.76)), floor(x.y / 47.0))), hash(vec2(floor(x.x / (thread * 0.76)), floor(x.y / 47.0) + 1.0)), fract(x.y / 47.0)) - 0.5;
  float fade = cloud(x / 190.0) * 0.62 + cloud(x / 61.0 + 9.0) * 0.38 - 0.5;
  vec3 colour = indigo * (0.82 + 0.3 * line + slub * 0.13 + fade * 0.16);
  float fleck = hash(floor(x / thread) + 3.0);
  colour = mix(colour, weft, (1.0 - line) * (0.05 + 0.13 * fleck * fleck));

  vec2 hem = min(x, size - x);
  float border = min(hem.x, hem.y);
  float roped = 0.5 + 0.5 * sin((hem.x < hem.y ? x.y : x.x) * 0.31 + border * 0.42);
  colour = mix(colour, weft, smoothstep(34.0, 20.0, border) * roped * 0.07);

  vec4 letter = texture(print, at);
  colour = mix(colour, letter.rgb * (0.93 + 0.09 * line + slub * 0.05), letter.a * (0.985 - 0.06 * (1.0 - line) * fleck));

  bool back = !gl_FrontFacing;
  if (back) colour = mix(weft * (0.84 + slub * 0.1), indigo * 1.1, 0.24 + 0.3 * line);

  float worn = max(torn.x, torn.y);
  float pale = max(tight.x, tight.y);
  colour = mix(colour, weft * 1.05, smoothstep(0.02, 0.85, pale) * (0.3 + 0.5 * pale + 0.2 * (1.0 - line)));
  colour = mix(colour, weft * 1.04, smoothstep(0.34, 0.92, worn) * 0.84);

  vec3 n = normalize(facing);
  if (n.z < 0.0) n = -n;
  n = normalize(vec3(n.xy * relief * 1.25, max(n.z, 0.06)));
  float key = max(dot(n, normalize(vec3(-0.5, -0.66, 0.74))), 0.0);
  float fill = max(dot(n, normalize(vec3(0.7, 0.3, 0.6))), 0.0);
  float flat_ = dot(vec3(0.0, 0.0, 1.0), normalize(vec3(-0.5, -0.66, 0.74)));
  float flatFill = dot(vec3(0.0, 0.0, 1.0), normalize(vec3(0.7, 0.3, 0.6)));
  float light = 1.0 + (key - flat_) * mix(1.34, 1.1, dusk) + (fill - flatFill) * 0.34;
  colour *= clamp(light, 0.16, 1.72);
  ink = vec4(colour, 1.0) * edge;
}`;

const shadowVertex = `#version 300 es
layout(location = 0) in vec3 point;
${place}
uniform vec2 lean;
void main() {
  gl_Position = placed(vec3(point.xy + lean * (16.0 + max(point.z, 0.0) * 0.9), 0.0), 0.0);
}`;

const shadowFragment = `#version 300 es
precision mediump float;
out vec4 ink;
void main() {
  ink = vec4(1.0);
}`;

const sheetVertex = `#version 300 es
out vec2 at;
void main() {
  at = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;

const blurFragment = `#version 300 es
precision highp float;
uniform sampler2D from;
uniform vec2 step_;
in vec2 at;
out vec4 ink;
void main() {
  float sum = texture(from, at).r * 0.1964;
  sum += (texture(from, at + step_ * 1.41).r + texture(from, at - step_ * 1.41).r) * 0.2969;
  sum += (texture(from, at + step_ * 3.29).r + texture(from, at - step_ * 3.29).r) * 0.0945;
  sum += (texture(from, at + step_ * 5.18).r + texture(from, at - step_ * 5.18).r) * 0.0104;
  ink = vec4(sum);
}`;

const castFragment = `#version 300 es
precision mediump float;
uniform sampler2D from;
uniform float depth;
in vec2 at;
out vec4 ink;
void main() {
  ink = vec4(0.0, 0.0, 0.0, texture(from, at).r * depth);
}`;

const threadVertex = `#version 300 es
layout(location = 0) in vec3 point;
layout(location = 1) in vec4 colour;
layout(location = 2) in vec2 round;
out vec4 tint;
out vec2 across;
${place}
void main() {
  gl_Position = placed(point, 2.0);
  tint = colour;
  across = round;
}`;

const threadFragment = `#version 300 es
precision highp float;
in vec4 tint;
in vec2 across;
out vec4 ink;
void main() {
  float s = across.x;
  float twist = across.y < 0.0 ? 1.0 : 0.88 + 0.2 * smoothstep(-0.4, 0.5, sin(across.y * 1.5 + s * 2.4));
  float body = across.y < -1.5 ? 1.0 : 0.58 + 0.56 * sqrt(max(0.0, 1.0 - (s + 0.25) * (s + 0.25) * 0.7));
  float soft = clamp((1.0 - abs(s)) / max(fwidth(s), 0.0001) + 0.25, 0.0, 1.0);
  ink = vec4(tint.rgb * body * twist, 1.0) * tint.a * soft;
}`;

const tackVertex = `#version 300 es
layout(location = 0) in vec4 point;
uniform float ratio;
out float turn;
${place}
void main() {
  gl_Position = placed(point.xyz, 5.0);
  gl_PointSize = 13.0 * ratio;
  turn = point.w;
}`;

const tackFragment = `#version 300 es
precision highp float;
uniform vec3 metal;
in float turn;
out vec4 ink;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p.x *= 1.0 + turn;
  float far = length(p);
  float body = smoothstep(0.78, 0.68, far);
  float shade = smoothstep(1.0, 0.5, length(p - vec2(0.12, 0.2)));
  float lit = smoothstep(0.55, 0.0, length(p + vec2(0.24, 0.28)));
  float groove = smoothstep(0.06, 0.0, abs(far - 0.44));
  vec3 colour = metal * (0.72 + 0.36 * (1.0 - far) - groove * 0.22) + lit * 0.5;
  ink = vec4(colour * body, max(body, shade * 0.34));
}`;

const fringeVertex = `#version 300 es
layout(location = 0) in vec3 from;
layout(location = 1) in vec3 to;
layout(location = 2) in vec3 inner;
layout(location = 3) in vec4 about;
uniform vec3 weft;
uniform vec3 indigo;
uniform float time;
uniform float ragged;
out vec4 tint;
out vec2 across;
${place}
${noise}
void main() {
  int strand = gl_VertexID / 24;
  int rest = gl_VertexID % 24;
  int bit = rest / 6;
  int which = rest % 6;
  float end = which == 2 || which == 3 || which == 5 ? 1.0 : 0.0;
  float side = which == 0 || which == 2 || which == 3 ? 1.0 : -1.0;
  float key = about.x * 0.137 + float(strand) * 7.31;
  vec2 seed = vec2(key, key * 1.7 + 3.0);
  float s = (float(strand) + hash(seed)) / 9.0;
  vec3 base = mix(from, to, s);
  vec3 away = base - inner;
  away /= max(length(away), 0.001);
  float spare = hash(seed + 5.0);
  float span = (3.0 + pow(spare, 5.0) * 40.0) * ragged * clamp(0.25 + about.y / 24.0, 0.0, 1.0);
  float curl = (hash(seed + 9.0) - 0.5) * 2.2;
  float curl2 = (hash(seed + 13.0) - 0.5) * 2.6;
  vec2 lag = clamp(about.zw * -0.7, vec2(-9.0), vec2(9.0)) * span / 30.0;
  float t = (float(bit) + end) / 4.0;
  float slope = curl * 0.6 + curl2 * t;
  vec2 along = vec2(away.x - away.y * slope * 0.5, away.y + away.x * slope * 0.5);
  vec2 bend = vec2(-away.y, away.x) * (curl * 0.34 * t * t + curl2 * 0.2 * t * t * t) * span;
  vec3 p = base - away * 4.0 * (1.0 - t);
  p.xy += away.xy * span * t * (1.0 - 0.12 * t) + bend + lag * t * t * 3.0;
  p.y += span * 0.24 * t * t;
  p.x += sin(time * 0.0017 + key * 3.0) * span * 0.07 * t * t;
  p.z += away.z * span * t + 1.0;
  float wide = mix(1.45, 0.55, t) * (0.8 + 0.4 * hash(seed + 21.0));
  vec2 heading = normalize(along + vec2(0.0, 0.48 * t * 0.5) + vec2(0.0001));
  p.xy += vec2(-heading.y, heading.x) * side * wide * 0.5;
  gl_Position = placed(p, 2.0);
  bool blue = hash(seed + 31.0) < 0.16;
  tint = vec4(blue ? min(indigo * 1.6 + 0.05, vec3(1.0)) : weft * (0.9 + 0.16 * hash(seed + 41.0)), 0.95 - 0.25 * t);
  across = vec2(side, -1.0);
}`;

type Dye = { indigo: string; weft: string; topstitch: string };

type Rgb = [number, number, number];

const rgb = (colour: string) => [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16) / 255) as Rgb;
const wild = (at: number) => {
  const value = Math.sin(at * 91.345) * 47453.5453;
  return value - Math.floor(value);
};

function createLoom(canvas: HTMLCanvasElement) {
  const SHADOW = 4;
  const STRIDE = 9;
  const RIM = 13;
  const STRANDS = 9;
  const BITS = 4;
  const made = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!made) return null;
  const gl = made;

  function build(vertex: string, fragment: string) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name)!;
    };
    return { program, at };
  }

  const cloth = build(clothVertex, clothFragment);
  const shadow = build(shadowVertex, shadowFragment);
  const blur = build(sheetVertex, blurFragment);
  const cast = build(sheetVertex, castFragment);
  const thread = build(threadVertex, threadFragment);
  const tack = build(tackVertex, tackFragment);
  const yarn = build(fringeVertex, threadFragment);
  const programs = [cloth, shadow, blur, cast, thread, tack, yarn].map(({ program }) => program);
  const later = gl.getExtension('KHR_parallel_shader_compile');
  let linked = false;

  function ready() {
    if (linked) return true;
    if (later && !programs.every((program) => gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR) || gl.isContextLost())) return false;
    for (const program of programs) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) ?? 'The cloth did not link');
    }
    linked = true;
    return true;
  }

  const buffer = () => gl.createBuffer();
  const [points, normals, spots, frays, strains, order, strands, heads, edgings] = [buffer(), buffer(), buffer(), buffer(), buffer(), buffer(), buffer(), buffer(), buffer()];
  const sheet = gl.createVertexArray();
  gl.bindVertexArray(sheet);
  for (const [which, place, width] of [[points, 0, 3], [normals, 1, 3], [spots, 2, 2], [frays, 3, 2], [strains, 4, 2]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, which);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, 0, 0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  const strand = gl.createVertexArray();
  gl.bindVertexArray(strand);
  gl.bindBuffer(gl.ARRAY_BUFFER, strands);
  for (const [place, width, offset] of [[0, 3, 0], [1, 4, 12], [2, 2, 28]] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, STRIDE * 4, offset);
  }
  const head = gl.createVertexArray();
  gl.bindVertexArray(head);
  gl.bindBuffer(gl.ARRAY_BUFFER, heads);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const none = gl.createVertexArray();
  const edging = gl.createVertexArray();
  gl.bindVertexArray(edging);
  gl.bindBuffer(gl.ARRAY_BUFFER, edgings);
  for (const [place, width, offset] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, RIM * 4, offset);
    gl.vertexAttribDivisor(place, 1);
  }

  const print = gl.createTexture();
  const flats = [0, 1].map(() => ({ texture: gl.createTexture(), frame: gl.createFramebuffer() }));
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic');

  let [width, height, ratio] = [0, 0, 1];
  let dye: Record<keyof Dye, Rgb> = { indigo: [0, 0, 0], weft: [1, 1, 1], topstitch: [1, 1, 0] };
  let dusk = 0;
  let strip = new Float32Array(STRIDE * 6 * 2600);
  let used = 0;
  let rim = new Float32Array(RIM * 600);
  let rims = 0;

  function fit(wide: number, tall: number, sharp: number) {
    [width, height, ratio] = [wide, tall, sharp];
    canvas.width = Math.round(wide * sharp);
    canvas.height = Math.round(tall * sharp);
    for (const { texture, frame } of flats) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Math.ceil(wide / SHADOW), Math.ceil(tall / SHADOW), 0, gl.RED, gl.UNSIGNED_BYTE, null);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function wear(next: Dye, night: boolean) {
    dye = { indigo: rgb(next.indigo), weft: rgb(next.weft), topstitch: rgb(next.topstitch) };
    dusk = night ? 1 : 0;
  }

  function printed(art: TexImageSource) {
    gl.bindTexture(gl.TEXTURE_2D, print);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  function put(ax: number, ay: number, az: number, bx: number, by: number, bz: number, from: number, to: number, colour: Rgb, alpha: number, start: number, end: number) {
    if ((used + 6) * STRIDE > strip.length) {
      const larger = new Float32Array(strip.length * 2);
      larger.set(strip);
      strip = larger;
    }
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const [ox, oy] = [-(by - ay) / long / 2, (bx - ax) / long / 2];
    const [r, g, b] = colour;
    const corner = (x: number, y: number, z: number, wide: number, side: number, along: number) => {
      strip.set([x + ox * wide * side, y + oy * wide * side, z, r, g, b, alpha, side, along], used * STRIDE);
      used++;
    };
    corner(ax, ay, az, from, 1, start);
    corner(ax, ay, az, from, -1, start);
    corner(bx, by, bz, to, 1, end);
    corner(bx, by, bz, to, 1, end);
    corner(ax, ay, az, from, -1, start);
    corner(bx, by, bz, to, -1, end);
  }

  function fringe(weave: Weave) {
    const { P, Q, side, beside, corner, twins } = weave;
    rims = 0;
    for (const edge of twins) {
      if (edge >= (weave.nx - 1) * weave.ny + weave.nx * (weave.ny - 1)) continue;
      const [a0, b0, a1, b1] = [side[edge * 4]! * 3, side[edge * 4 + 1]! * 3, side[edge * 4 + 2]! * 3, side[edge * 4 + 3]! * 3];
      if (!weave.cut[edge]) continue;
      const gap = Math.hypot((P[a0]! + P[b0]! - P[a1]! - P[b1]!) / 2, (P[a0 + 1]! + P[b0 + 1]! - P[a1 + 1]! - P[b1 + 1]!) / 2);
      if (gap < 1.5) continue;
      for (let n = 0; n < 2; n++) {
        const snap = 14 + wild(edge * 3.1 + n) ** 2 * 62;
        if (wild(edge * 7.7 + n * 3) < 0.74 || gap > snap) continue;
        const s = (n + wild(edge + n)) / 2;
        const mix = (at: number, to: number, k: number) => P[at + k]! + (P[to + k]! - P[at + k]!) * s;
        const [x, y, z] = [mix(a0, b0, 0), mix(a0, b0, 1), mix(a0, b0, 2)];
        const [u, v, w] = [mix(a1, b1, 0), mix(a1, b1, 1), mix(a1, b1, 2)];
        const sag = (1 - gap / snap) * 5;
        const middle = [(x + u) / 2, (y + v) / 2 + sag, (z + w) / 2] as const;
        put(x, y, z, ...middle, 1.5, 1.2, dye.weft, 0.95, 0, gap / 2);
        put(...middle, u, v, w, 1.2, 1.5, dye.weft, 0.95, gap / 2, gap);
      }
      for (let slot = 0; slot < 2; slot++) {
        const t = beside[edge * 2 + slot]! * 3;
        const [a, c] = slot ? [a1, b1] : [a0, b0];
        let o = 0;
        for (let k = 0; k < 3; k++) {
          const each = corner[t + k]! * 3;
          if (each !== a && each !== c) o = each;
        }
        if ((rims + 1) * RIM > rim.length) {
          const larger = new Float32Array(rim.length * 2);
          larger.set(rim);
          rim = larger;
        }
        const at = rims * RIM;
        for (let k = 0; k < 3; k++) {
          rim[at + k] = P[a + k]!;
          rim[at + 3 + k] = P[c + k]!;
          rim[at + 6 + k] = P[o + k]!;
        }
        rim[at + 9] = edge * 2 + slot;
        rim[at + 10] = gap;
        rim[at + 11] = P[a]! - Q[a]!;
        rim[at + 12] = P[a + 1]! - Q[a + 1]!;
        rims++;
      }
    }
  }

  function seams(weave: Weave, time: number) {
    const { sewn } = weave;
    const dark = dye.indigo.map((each) => each * 0.3) as Rgb;
    const gold = dye.topstitch;
    const last = weave.seams.length - 1;
    weave.seams.forEach((seam, index) => {
      const fresh = weave.sewing && index > last - weave.rips.length ? sewn : 1;
      let front: { x: number; y: number; z: number; nx: number; ny: number } | null = null;
      seam.stitches.forEach((stitch, n) => {
        if (stitch.at > fresh) return;
        const grown = weave.sewing ? Math.min(1, (fresh - stitch.at) * 26) : 1;
        const [x, y, z] = weave.spot(stitch.x, stitch.y);
        const [a, b, c] = weave.spot(stitch.x + stitch.nx * 9.5, stitch.y + stitch.ny * 9.5);
        const [d, e, f] = weave.spot(stitch.x - stitch.nx * 9.5, stitch.y - stitch.ny * 9.5);
        if (Math.hypot(a - d, b - e) > 30 || Math.hypot(x - (a + d) / 2, y - (b + e) / 2) > 7) return;
        const [tx, ty] = [-stitch.ny, stitch.nx];
        put(x - tx * 6.5, y - ty * 6.5, z + 0.8, x + tx * 6.5, y + ty * 6.5, z + 0.8, 2.1, 2.1, dark, 0.72, -2, -2);
        for (const [hx, hy, hz] of [[a, b, c], [d, e, f]] as const) put(hx - 1.6, hy, hz + 1, hx + 1.6, hy, hz + 1, 3.4, 3.4, dark, 0.8, -2, -2);
        const jitter = (wild(n + index * 50) - 0.5) * 1.6;
        const [ex, ey, ez] = [a + (d - a) * grown, b + (e - b) * grown, c + (f - c) * grown];
        const [hx, hy, hz] = [(a + ex) / 2 + tx * jitter, (b + ey) / 2 + ty * jitter, (c + ez) / 2 + 3.5];
        put(a, b, c + 1.5, hx + 1.2, hy + 2, hz - 1, 4.4, 4.4, dark, 0.3, -2, -2);
        put(hx + 1.2, hy + 2, hz - 1, ex, ey, ez + 1.5, 4.4, 4.4, dark, 0.3, -2, -2);
        put(a, b, c + 2, hx, hy, hz, 3, 3.5, gold, 1, 0, 9);
        put(hx, hy, hz, ex, ey, ez + 2, 3.5, 3, gold, 1, 9, 18);
        front = { x: ex, y: ey, z: ez, nx: stitch.nx * (grown < 0.5 ? 1 : -1), ny: stitch.ny * (grown < 0.5 ? 1 : -1) };
      });
      if (!front || fresh >= seam.stitches.at(-1)!.at || !weave.sewing) return;
      const { x, y, z, nx, ny } = front as { x: number; y: number; z: number; nx: number; ny: number };
      const swing = Math.sin(time * 0.02) * 0.25;
      const way = Math.atan2(ny, nx) + 0.55 + swing;
      const [ax, ay] = [x + Math.cos(way) * 46, y + Math.sin(way) * 46];
      const [bx, by] = [x + Math.cos(way) * 84, y + Math.sin(way) * 84];
      const lift = z + 40;
      const loop = [(x + ax) / 2 - ny * 15, (y + ay) / 2 + nx * 15 + 9] as const;
      put(x, y, z + 3, ...loop, lift, 2.6, 2.6, gold, 1, 0, 20);
      put(...loop, lift, ax, ay, lift, 2.6, 2.4, gold, 1, 20, 40);
      put(ax + 5, ay + 9, lift - 4, bx + 5, by + 9, lift - 4, 5, 2, dark, 0.35, -2, -2);
      put(ax, ay, lift, bx, by, lift, 3.6, 0.9, [0.93, 0.95, 0.97], 1, -1, -1);
    });
  }

  function dangle(weave: Weave, time: number) {
    const rip = weave.rips[0];
    if (!rip || weave.sewing || weave.drop !== 'none') return;
    const v = rip.path[Math.round(rip.path.length * 0.3)]! * 3;
    let [x, y, z] = [weave.P[v]!, weave.P[v + 1]! + 2, weave.P[v + 2]! + 5];
    const wind = Math.sin(time * 0.0013) * 0.16 + Math.sin(time * 0.0031 + 1) * 0.07;
    for (let n = 0; n < 15; n++) {
      const turn = Math.PI / 2 + Math.sin(n * 0.62 + 0.6) * (0.75 - n * 0.02) + wind * (0.3 + n * 0.12);
      const [u, w] = [x + Math.cos(turn) * 6.4, y + Math.sin(turn) * 6.4];
      put(x + 3, y + 5, z - 3, u + 3, w + 5, z - 3, 2.4, 2.4, [0, 0, 0], 0.16, -2, -2);
      put(x, y, z, u, w, z, 2.1 - n * 0.03, 2.1 - n * 0.03, dye.weft, 1, n * 6.4, (n + 1) * 6.4);
      [x, y] = [u, w];
    }
  }

  function scraps(weave: Weave) {
    for (const each of weave.loose) {
      if (each.kind === 'tack') continue;
      const bend = wild(Math.round(each.size * 97)) * 2.4 - 1.2;
      let [x, y, turn] = [each.x, each.y, each.turn];
      for (let n = 0; n < 5; n++) {
        const [u, v] = [x + (Math.cos(turn) * each.size) / 5, y + (Math.sin(turn) * each.size) / 5];
        put(x, y, each.z, u, v, each.z, 1.5, 1.4, dye.weft, 0.95, -1, -1);
        [x, y] = [u, v];
        turn += bend * 0.42;
      }
    }
  }

  function draw(weave: Weave, time: number, relief: number, lean: readonly [number, number], twill = 2.1, fray = 1) {
    if (gl.isContextLost()) return true;
    if (!ready()) return false;
    weave.shade();
    const { count } = weave;
    const open = weave.torn > 0 || weave.drop !== 'none';
    const size = (shape: ReturnType<typeof build>) => {
      gl.useProgram(shape.program);
      gl.uniform2f(shape.at('size'), width, height);
      gl.uniform1f(shape.at('eye'), weave.eye);
    };
    gl.bindVertexArray(sheet);
    for (const [which, data, wide] of [[points, weave.P, 3], [normals, weave.N, 3], [spots, weave.T, 2], [frays, weave.fray, 2], [strains, weave.tired, 2]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, which);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * wide), gl.DYNAMIC_DRAW);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, weave.corner, gl.DYNAMIC_DRAW);

    const clear = weave.drop === 'gone';
    if (open && !clear) {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0, 0, Math.ceil(width / SHADOW), Math.ceil(height / SHADOW));
      gl.bindFramebuffer(gl.FRAMEBUFFER, flats[0]!.frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      size(shadow);
      gl.uniform2f(shadow.at('lean'), lean[0], lean[1]);
      gl.drawElements(gl.TRIANGLES, weave.triangles * 3, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(none);
      gl.useProgram(blur.program);
      for (const [to, x, y] of [[1, SHADOW / width, 0], [0, 0, SHADOW / height], [1, (SHADOW * 1.8) / width, 0], [0, 0, (SHADOW * 1.8) / height]] as const) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, flats[to]!.frame);
        gl.bindTexture(gl.TEXTURE_2D, flats[1 - to]!.texture);
        gl.uniform2f(blur.at('step_'), x, y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (open && !clear) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(cast.program);
      gl.bindVertexArray(none);
      gl.bindTexture(gl.TEXTURE_2D, flats[0]!.texture);
      gl.uniform1f(cast.at('depth'), dusk ? 0.62 : 0.46);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    if (!clear) {
      size(cloth);
      gl.bindVertexArray(sheet);
      gl.bindTexture(gl.TEXTURE_2D, print);
      gl.uniform3fv(cloth.at('indigo'), dye.indigo);
      gl.uniform3fv(cloth.at('weft'), dye.weft);
      gl.uniform1f(cloth.at('relief'), relief);
      gl.uniform1f(cloth.at('dusk'), dusk);
      gl.uniform1f(cloth.at('thread'), twill);
      gl.uniform1f(cloth.at('ragged'), fray);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.drawElements(gl.TRIANGLES, weave.triangles * 3, gl.UNSIGNED_INT, 0);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

      const metal: number[] = [];
      for (const v of weave.tacked()) metal.push(weave.P[v * 3]!, weave.P[v * 3 + 1]!, weave.P[v * 3 + 2]! + 2, 0);
      const fixed = metal.length / 4;
      for (const each of weave.loose) if (each.kind === 'tack') metal.push(each.x, each.y, each.z, Math.abs(Math.sin(each.y * 0.05)) * 1.6);
      if (fixed || metal.length) {
        size(tack);
        gl.uniform1f(tack.at('ratio'), ratio);
        gl.uniform3fv(tack.at('metal'), dye.topstitch.map((each) => each * 0.92 + 0.04));
        gl.bindVertexArray(head);
        gl.bindBuffer(gl.ARRAY_BUFFER, heads);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(metal), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, metal.length / 4);
      }
    }

    used = 0;
    if (!clear) {
      fringe(weave);
      seams(weave, time);
      dangle(weave, time);
    }
    if (rims && !clear) {
      size(yarn);
      gl.uniform3fv(yarn.at('weft'), dye.weft);
      gl.uniform3fv(yarn.at('indigo'), dye.indigo);
      gl.uniform1f(yarn.at('time'), time % 1e6);
      gl.uniform1f(yarn.at('ragged'), fray);
      gl.bindVertexArray(edging);
      gl.bindBuffer(gl.ARRAY_BUFFER, edgings);
      gl.bufferData(gl.ARRAY_BUFFER, rim.subarray(0, rims * RIM), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, STRANDS * BITS * 6, rims);
    }
    scraps(weave);
    if (used) {
      size(thread);
      gl.bindVertexArray(strand);
      gl.bindBuffer(gl.ARRAY_BUFFER, strands);
      gl.bufferData(gl.ARRAY_BUFFER, strip.subarray(0, used * STRIDE), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, used);
    }
    return true;
  }

  return {
    gl,
    fit,
    wear,
    printed,
    draw,
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

export { createHauls, createLoom, createWeave, hem };
export type { Hand, Memory, Traits, Weave };

const css = `
.cloth {
  --cloth: #193b74;
  --cloth-back: #ccd9e6;
  --cloth-thread: #d9a441;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  touch-action: pan-y;
  user-select: none;
}
.cloth-behind {
  position: absolute;
  inset: 0;
}
.cloth canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.cloth[data-covered] {
  cursor: grab;
}
.cloth[data-held] {
  cursor: grabbing;
}
.cloth[data-covered] .cloth-behind {
  pointer-events: none;
}
`;
