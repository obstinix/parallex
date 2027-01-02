'use client';

import { type CSSProperties, type Ref, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';

export function Umbrella({
  ref,
  label,
  items,
  onPick,
  onOpen,
  start = false,
  sound = false,
  width = 410,
  snap = 150,
  bend = 17,
  swell = 15,
  drops = 34,
}: UmbrellaProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ sound, snap, bend, swell, drops });
  const canopy = useRef<ReturnType<typeof createCanopy>>(null);
  const told = useRef({ onPick, onOpen });
  const [open, setOpen] = useState(start);
  const name = useId();

  useEffect(() => {
    live.current = { sound, snap, bend, swell, drops };
    told.current = { onPick, onOpen };
    canopy.current?.wake();
  }, [sound, snap, bend, swell, drops, onPick, onOpen]);

  const words = items.join('\n');
  useEffect(() => {
    const made = createCanopy(root.current!, words.split('\n'), () => live.current, start, {
      open(on) {
        setOpen(on);
        told.current.onOpen?.(on);
      },
      pick: (index) => told.current.onPick?.(words.split('\n')[index]!, index),
    });
    canopy.current = made;
    return () => made.stop();
  }, [words]);

  useImperativeHandle(ref, () => ({
    open: (on) => canopy.current?.open(on),
    hit: (x, power) => canopy.current?.hit(x, power),
    shake: (power) => canopy.current?.shake(power),
    point: (event) => canopy.current?.point(event),
    shine: (lamp, lift) => canopy.current?.shine(lamp, lift),
  }));

  return (
    <div ref={root} className="brolly" data-open={open || undefined} style={{ '--width': `${width}px` } as CSSProperties}>
      <style href="umbrella" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <button type="button" className="brolly-handle" aria-haspopup="menu" aria-expanded={open} aria-controls={name} aria-label={label} />
      <div id={name} className="brolly-menu" role="menu" aria-label={label} hidden={!open}>
        {items.map((item) => (
          <button key={item} type="button" role="menuitem" className="brolly-item" tabIndex={-1}>{item}</button>
        ))}
      </div>
    </div>
  );
}

export type UmbrellaHandle = {
  open: (on?: boolean) => void;
  hit: (x: number, power: number) => void;
  shake: (power: number) => void;
  point: (event: { clientX: number; clientY: number } | null) => void;
  shine: (lamp: readonly [x: number, y: number, z: number], lift?: number) => void;
};

export type UmbrellaProps = {
  ref?: Ref<UmbrellaHandle>;
  label: string;
  items: readonly string[];
  onPick?: (item: string, index: number) => void;
  onOpen?: (open: boolean) => void;
  start?: boolean;
  sound?: boolean;
  width?: number;
  snap?: number;
  bend?: number;
  swell?: number;
  drops?: number;
};

type Settings = { sound: boolean; snap: number; bend: number; swell: number; drops: number };
type Calls = { open: (on: boolean) => void; pick: (index: number) => void };

function createCanopy(root: HTMLElement, words: readonly string[], read: () => Settings, start: boolean, calls: Calls) {
  const canvas = root.querySelector('canvas')!;
  const handle = root.querySelector<HTMLButtonElement>('.brolly-handle')!;
  const menu = root.querySelector<HTMLElement>('.brolly-menu')!;
  const choices = [...root.querySelectorAll<HTMLButtonElement>('.brolly-item')];
  const PANELS = 8;
  const R = 142;
  const EIGHTH = Math.PI / 4;
  const red = '#b5402b';
  const cream = '#f1e8d3';
  const voice = createVoice(() => read().sound);

  let open = start;
  let wide = open ? 1 : 0;
  let speed = 0;
  let spin = 0;
  let twirl = 0;
  let over = -1;
  let near = 0;
  let warm = 0;
  let wet = 1;
  let clock = 0;
  let shiver = 0;
  let grip: { pointer: number; from: number; spin: number; x: number; y: number; moved: boolean; time: number } | null = null;
  const ribs = Array.from({ length: PANELS }, () => ({ at: 0, speed: 0 }));
  const sails = Array.from({ length: PANELS }, () => ({ at: 0, speed: 0 }));
  let beads: { x: number; y: number; vx: number; vy: number; r: number }[] = [];

  let round = 0;
  const turned = (index: number) => Math.cos((index + round) * EIGHTH) < -0.3;
  const print = (index: number, lit: boolean, onto?: HTMLCanvasElement) => art(150, 170, 3.4, (pen) => {
    const dark = index % 2 === 0;
    pen.fillStyle = dark ? (lit ? '#c84a33' : '#ab3825') : lit ? '#fff6e2' : '#e9dcc0';
    pen.fillRect(0, 0, 150, 170);
    pen.fillStyle = dark ? '#8f2e1e' : '#dccfb2';
    pen.fillRect(0, 158, 150, 1.6);
    pen.setLineDash([4, 3]);
    pen.strokeStyle = dark ? '#e9a58f' : '#a8977a';
    pen.lineWidth = 1;
    for (const x of [4, 146]) {
      pen.beginPath();
      pen.moveTo(x, 10);
      pen.lineTo(x, 170);
      pen.stroke();
    }
    const word = words[index];
    if (!word) return;
    pen.translate(75, 118);
    pen.fillStyle = dark ? '#f7efdf' : '#2b2420';
    letters(pen, 31, 680);
    const fit = Math.min(1, 96 / pen.measureText(word).width);
    pen.scale(fit, fit * 0.94);
    if (turned(index)) pen.rotate(Math.PI);
    pen.fillText(word, 0, 0);
  }, onto);
  let fresh = 0;
  const cloths = Array.from({ length: PANELS }, (_, n) => [print(n, false), print(n, true)] as const);
  const reprint = () => {
    cloths.forEach((pair, n) => pair.forEach((cloth, lit) => print(n, lit === 1, cloth)));
    fresh++;
  };
  void document.fonts.ready.then(() => {
    reprint();
    easel.wake();
  });
  const panels = Array.from({ length: PANELS }, blank);
  const bones = Array.from({ length: PANELS }, blank);
  const tip = ball(3.7, 16);
  const cap = lathe([[13, -2], [13, 2.6], [8, 5], [5.5, 9], [4.4, 25], [2.6, 31], [0, 32]], 28, 0.5);
  const shaft = tube([[0, 30, 0], [0, -60, 0], [0, -188, 0]], 3.6, 12);
  const runner = lathe([[5, -9], [8, -8], [8, 6], [6, 8], [5, 9]], 24, 0.3);
  const band = lathe([[7.4, -192], [8.8, -191], [8.8, -182], [7.4, -181], [4, -180]], 24, 0.3);
  const crook = tube(Array.from({ length: 30 }, (_, n): Vec => {
    const s = n / 29;
    if (s < 0.45) return [0, -186 - s * 120, 0];
    const a = ((s - 0.45) / 0.55) * Math.PI * 1.12;
    return [21 - Math.cos(a) * 21, -240 - Math.sin(a) * 21, 0];
  }), (s) => 6.8 + Math.sin(s * 3.1) * 1.7, 16);

  const TOP = 52;
  function bone(index: number, s: number): readonly [far: number, high: number] {
    const o = Math.max(0.02, wide);
    const give = ribs[(index + PANELS) % PANELS]!.at;
    const spread = Math.min(1.06, o);
    const steep = 1.28 * spread + (1 - spread) * 0.1;
    const dome = TOP - (1 - Math.cos(s * steep)) * 92 * spread - s * R * 0.94 * (1 - Math.min(1, spread)) ** 0.8;
    const far = s * R * (0.055 + 0.945 * Math.min(1.03, spread) ** 1.15);
    return [far * (1 - Math.abs(give) * 0.06 * s), dome + give * 30 * s * s];
  }

  function shape() {
    const shut = Math.max(0, 1 - wide);
    panels.forEach((panel, n) => {
      renew(panel, grid(12, 14, (u, v) => {
        const s = 0.03 + v * 0.97;
        const [a, b] = [bone(n, s), bone(n + 1, s)];
        const side = (u - 0.5) * 2;
        const flat = Math.cos(EIGHTH / 2) / Math.cos(side * (EIGHTH / 2));
        const scallop = 1 - 0.085 * (1 - side * side) * v ** 6 * wide;
        const sail = sails[n]!.at;
        const puff = Math.sin(u * Math.PI) * v;
        const fold = shut ** 1.5 * puff * 15 * (1 + 0.3 * Math.sin(v * 5));
        const wrap = shut * (v * 1.7 + puff * 1.15);
        const r = (a[0] + (b[0] - a[0]) * u) * (flat * 0.85 + 0.15) * scallop + fold;
        const angle = (n + (u - 0.5)) * EIGHTH + wrap;
        const wave = shiver * Math.sin(clock * 21 + u * 9 + n * 2 - v * 6) * v * 3.4;
        const high = a[1] + (b[1] - a[1]) * u - puff * (12 - sail * 1.9) * Math.min(1, wide) + wave + Math.sin(u * 9 + n * 2) * v * 0.5;
        return [Math.sin(angle) * r, high, Math.cos(angle) * r] as const;
      }));
    });
    bones.forEach((line, n) => {
      const angle = (n - 0.5) * EIGHTH;
      renew(line, tube(Array.from({ length: 9 }, (_, k): Vec => {
        const s = k / 8;
        const [far, high] = bone(n, s);
        const wrap = shut * s * 1.7;
        return [Math.sin(angle + wrap) * far, high - 2.4, Math.cos(angle + wrap) * far];
      }), 1.5, 6));
    });
  }

  const lean = () => {
    const o = Math.min(1, Math.max(0, wide));
    return after(turn('y', spin), turn('x', 0.64 * o + 0.08), turn('z', -0.16 * o + 0.1 * (1 - o) + Math.sin(clock * 17) * shiver * 0.016), move(0, -6 * (1 - o), 62 + 88 * o));
  };
  const through = (at: Matrix, [x, y, z]: Vec): Vec => [at[0]! * x + at[4]! * y + at[8]! * z + at[12]!, at[1]! * x + at[5]! * y + at[9]! * z + at[13]!, at[2]! * x + at[6]! * y + at[10]! * z + at[14]!];

  function draw(): Item[] {
    shape();
    const at = lean();
    return [
      ...panels.map((panel, n): Item => ({ shape: panel, stuff: 'cotton', tint: n % 2 ? cream : red, art: cloths[n]![over === n ? 1 : 0], fresh, scale: 0.9, at })),
      ...bones.map((line): Item => ({ shape: line, stuff: 'steel', tint: '#8a8d94', at })),
      ...bones.map((_, n): Item => {
        const [far, high] = bone(n, 1);
        const angle = (n - 0.5) * EIGHTH + Math.max(0, 1 - wide) * 1.7;
        return { shape: tip, stuff: 'brass', tint: '#dcae55', worn: 0.7, at: after(move(Math.sin(angle) * (far + 1.5), high - 1.5, Math.cos(angle) * (far + 1.5)), at) };
      }),
      { shape: cap, stuff: 'brass', tint: '#dcae55', worn: 0.7, at: after(move(0, TOP, 0), at) },
      { shape: shaft, stuff: 'steel', tint: '#9a9da4', at },
      { shape: runner, stuff: 'brass', tint: '#cf9f45', worn: 0.6, at: after(move(0, -52 + 44 * Math.min(1, wide), 0), at) },
      { shape: crook, stuff: 'walnut', tint: warm > 0.02 ? '#8f5a2c' : '#7b4a22', worn: 0.8, rough: 0.3 - warm * 0.08, seam: 2, at: after(turn('y', 0.35 - spin), at) },
      { shape: band, stuff: 'brass', tint: '#dcae55', worn: 0.6, at },
    ];
  }

  function rain(pen: CanvasRenderingContext2D) {
    if (!beads.length) return;
    const k = canvas.width / 420;
    pen.lineCap = 'round';
    for (const { x, y, vx, vy, r } of beads) {
      const [u, v] = [(x + 220) * k, (150 - y) * k];
      pen.strokeStyle = 'rgb(70 110 170 / 0.75)';
      pen.lineWidth = r * 2 * k;
      pen.beginPath();
      pen.moveTo(u, v);
      pen.lineTo(u - vx * 0.014 * k, v + vy * 0.014 * k);
      pen.stroke();
      pen.fillStyle = 'rgb(255 255 255 / 0.8)';
      pen.beginPath();
      pen.arc(u - r * 0.3 * k, v - r * 0.4 * k, r * 0.36 * k, 0, 7);
      pen.fill();
    }
  }

  function throwOff(many: number, power: number) {
    if (wet < 0.05 || easel.calm.matches) return;
    const at = lean();
    for (let n = 0; n < many && beads.length < 90; n++) {
      const rib = Math.floor(Math.random() * PANELS);
      const [far, high] = bone(rib, 1);
      const angle = (rib - 0.5) * EIGHTH + (Math.random() - 0.5) * 0.3;
      const [x, y] = through(at, [Math.sin(angle) * far, high, Math.cos(angle) * far]);
      const [px, py] = through(at, [Math.sin(angle + 0.1) * far, high, Math.cos(angle + 0.1) * far]);
      const way = Math.sign(twirl) || (Math.random() < 0.5 ? 1 : -1);
      const long = Math.hypot(px - x, py - y) || 1;
      const fast = power * (0.5 + Math.random() * 0.7);
      beads.push({ x, y, vx: ((px - x) / long) * fast * way + x * 1.3, vy: ((py - y) / long) * fast * way + 60 + y * 0.6, r: 1.3 + Math.random() * 1.9 });
      wet = Math.max(0, wet - 0.007);
    }
  }

  function step(seconds: number) {
    const { snap, bend, swell, drops } = read();
    clock += seconds;
    wet = Math.min(1, wet + seconds * 0.03);
    speed += (((open ? 1 : 0) - wide) * snap - speed * (open ? 13 : 20)) * seconds;
    const before = wide;
    wide = Math.max(0, wide + speed * seconds);
    if (before < 0.93 && wide >= 0.93 && open) {
      for (const rib of ribs) rib.speed += 4;
      shiver = Math.max(shiver, 0.8);
      voice.say(210, 0.3, 0.12, [[1, 1], [2.1, 0.4]], 'triangle');
      voice.rustle(0.25, 0.22, 900);
      throwOff(Math.round(drops * 0.4), 190);
    }
    if (!grip) {
      const rest = Math.round(spin / (EIGHTH * 2)) * EIGHTH * 2;
      const calm = Math.abs(twirl) < 1.6;
      if (calm) twirl += ((rest - spin) * 46 - twirl * 9) * seconds;
      else twirl *= Math.exp(-0.9 * seconds);
      spin += twirl * seconds;
      const next = Math.round(rest / EIGHTH);
      if (calm && next !== round) {
        round = next;
        reprint();
      }
    }
    if (Math.abs(twirl) > 7 && wide > 0.8) {
      if (Math.random() < seconds * Math.abs(twirl) * drops * 0.14) throwOff(1, Math.abs(twirl) * 26);
      shiver = Math.max(shiver, 0.25);
    }
    let busy = Math.abs((open ? 1 : 0) - wide) + Math.abs(speed) + Math.abs(twirl) + shiver;
    ribs.forEach((rib) => {
      const pull = Math.min(0.5, Math.abs(twirl) * 0.012);
      rib.speed += ((pull - rib.at) * bend * 26 - rib.speed * 7) * seconds;
      rib.at += rib.speed * seconds;
      busy += Math.abs(rib.at - pull) + Math.abs(rib.speed) * 0.1;
    });
    sails.forEach((sail, n) => {
      const goal = open && over === n ? swell : 0;
      sail.speed += ((goal - sail.at) * 320 - sail.speed * 19) * seconds;
      sail.at += sail.speed * seconds;
      busy += Math.abs(goal - sail.at) + Math.abs(sail.speed) * 0.05;
    });
    shiver *= Math.exp(-3.2 * seconds);
    for (const bead of beads) {
      bead.vy -= 1500 * seconds;
      bead.x += bead.vx * seconds;
      bead.y += bead.vy * seconds;
    }
    beads = beads.filter(({ y }) => y > -300);
    const wanted = near;
    warm += (wanted - warm) * Math.min(1, 24 * seconds);
    if (grip || beads.length || Math.abs(wanted - warm) > 0.01 || busy > 0.06) return true;
    wide = open ? 1 : 0;
    speed = twirl = shiver = 0;
    return false;
  }

  function spotOf(index: number): Vec {
    const [far, high] = bone(index, 0.68);
    const angle = index * EIGHTH;
    return through(lean(), [Math.sin(angle) * far, high, Math.cos(angle) * far]);
  }

  function place() {
    const at = lean();
    const [x, y] = easel.spot(...through(at, wide > 0.5 ? [Math.sin(0.35 - spin) * 14, -218, 0] : [0, -70, 0]));
    handle.style.translate = `${x}px ${y}px`;
    choices.forEach((choice, n) => {
      if (n >= PANELS) return;
      const [a, b] = easel.spot(...spotOf(n));
      choice.style.translate = `${a}px ${b}px`;
    });
  }

  function set(on = !open) {
    if (on === open) return;
    open = on;
    menu.hidden = !on;
    if (!on) over = -1;
    voice.rustle(0.2, 0.16, 600);
    calls.open(on);
    easel.wake();
  }

  function point(next: number) {
    if (next === over) return;
    over = next;
    if (next >= 0) voice.rustle(0.05, 0.06, 1400);
    easel.wake();
  }

  function pick(index: number) {
    if (!words[index] || !open) return;
    sails[index]!.speed += 160;
    for (const side of [index, (index + 1) % PANELS]) ribs[side]!.speed += 3;
    calls.pick(index);
    set(false);
    handle.focus({ preventScroll: true });
  }

  const easel = createEasel(canvas, { wide: 420, tall: 440, originX: 220, originY: 150 }, { items: draw, step, after: (pen) => {
    rain(pen);
    place();
  } });
  const listen = { signal: easel.signal };

  function under(event: { clientX: number; clientY: number }) {
    if (wide < 0.7) return -1;
    const box = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const middle = easel.spot(...through(lean(), [0, TOP - 20, 0]));
    let best = -1;
    let least = Infinity;
    for (let n = 0; n < PANELS; n++) {
      const [a, b] = easel.spot(...spotOf(n));
      const [dx, dy, ex, ey] = [x - middle[0], y - middle[1], a - middle[0], b - middle[1]];
      const long = Math.hypot(ex, ey);
      const share = (dx * ex + dy * ey) / (long * long);
      const aside = Math.abs(Math.atan2(dx * ey - dy * ex, dx * ex + dy * ey));
      if (share < 0.16 || share > 1.62 || aside > least) continue;
      least = aside;
      best = n;
    }
    return least < 0.62 ? best : -1;
  }

  for (const [type, on] of [['pointerenter', 1], ['pointerleave', 0]] as const) {
    handle.addEventListener(type, () => {
      near = on;
      easel.wake();
    }, listen);
  }
  handle.addEventListener('pointerdown', () => {
    near = warm = 1;
    shiver = Math.max(shiver, 0.4);
    speed += open ? -0.7 : 0.9;
    easel.wake();
  }, listen);
  handle.addEventListener('click', () => {
    set();
    if (open) choices[0]?.focus({ preventScroll: true });
  }, listen);
  canvas.addEventListener('mousedown', (event) => event.preventDefault(), listen);
  root.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target === handle) return;
    const on = under(event);
    if (on < 0) return;
    root.setPointerCapture(event.pointerId);
    grip = { pointer: event.pointerId, from: aim(event), spin, x: event.clientX, y: event.clientY, moved: false, time: event.timeStamp };
    sails[on]!.speed -= 190;
    easel.wake();
  }, listen);
  function aim(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const [x, y] = easel.spot(...through(lean(), [0, TOP - 20, 0]));
    return Math.atan2(event.clientX - box.left - x, (event.clientY - box.top - y) * 1.3);
  }
  root.addEventListener('pointermove', (event) => {
    if (!grip) {
      if (event.pointerType === 'mouse') point(event.target === handle ? -1 : under(event));
      return;
    }
    if (event.pointerId !== grip.pointer) return;
    if (!grip.moved && Math.hypot(event.clientX - grip.x, event.clientY - grip.y) < 7) return;
    grip.moved = true;
    point(-1);
    const now = aim(event);
    const by = Math.atan2(Math.sin(now - grip.from), Math.cos(now - grip.from));
    const seconds = Math.max(0.004, (event.timeStamp - grip.time) / 1000);
    grip.from = now;
    grip.time = event.timeStamp;
    spin += by;
    twirl += (by / seconds - twirl) * 0.4;
    if (easel.calm.matches) easel.paint();
  }, listen);
  for (const type of ['pointerup', 'pointercancel'] as const) {
    root.addEventListener(type, (event) => {
      if (event.pointerId !== grip?.pointer) return;
      const { moved } = grip;
      grip = null;
      if (!moved && type === 'pointerup') pick(under(event));
      twirl = Math.max(-30, Math.min(30, twirl));
      easel.wake();
    }, listen);
  }
  root.addEventListener('pointerleave', () => point(-1), listen);
  choices.forEach((choice, index) => {
    choice.addEventListener('focus', () => point(index), listen);
    choice.addEventListener('blur', () => over === index && point(-1), listen);
    choice.addEventListener('click', (event) => event.detail === 0 && pick(index), listen);
  });
  menu.addEventListener('keydown', (event) => {
    const at = choices.indexOf(document.activeElement as HTMLButtonElement);
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (by) choices[(at + by + choices.length) % choices.length]!.focus({ preventScroll: true });
    else if (event.key === 'Home') choices[0]!.focus({ preventScroll: true });
    else if (event.key === 'End') choices.at(-1)!.focus({ preventScroll: true });
    else if (event.key === 'Escape') {
      set(false);
      handle.focus({ preventScroll: true });
    } else return;
    event.preventDefault();
  }, listen);
  document.addEventListener('pointerdown', (event) => {
    if (open && !start && !root.contains(event.target as Node)) set(false);
  }, listen);

  return {
    open: set,
    wake: easel.wake,
    shine: easel.shine,
    hit(x: number, power: number) {
      const side = ((Math.round(Math.atan2(x, 60) / EIGHTH) % PANELS) + PANELS) % PANELS;
      sails[side]!.speed -= power * 26;
      for (const rib of [side, (side + 1) % PANELS]) ribs[rib]!.speed -= power * 0.7;
      shiver = Math.min(1, shiver + power * 0.1);
      voice.say(130, Math.min(0.3, power * 0.04), 0.1, [[1, 1], [1.7, 0.4]]);
      if (power > 2) throwOff(2, 120);
      easel.wake();
    },
    point: (event: { clientX: number; clientY: number } | null) => point(event ? under(event) : -1),
    shake(power: number) {
      shiver = Math.min(1, shiver + power * 0.06);
      if (power > 6) throwOff(Math.min(5, Math.round(power * 0.3)), 120 + power * 16);
      easel.wake();
    },
    stop() {
      easel.stop();
      voice.stop();
    },
  };
}

type Vec = readonly [number, number, number];

type Shape = { points: number[]; normals: number[]; places: number[]; faces: number[]; age?: number };

type Matrix = Float32Array;

type Stuff = 'brass' | 'steel' | 'iron' | 'enamel' | 'tin' | 'walnut' | 'cotton' | 'felt' | 'wax' | 'paper' | 'glass' | 'rubber';

type Item = { shape: Shape; stuff: Stuff; tint: string; at?: Matrix; art?: HTMLCanvasElement; fresh?: number; rough?: number; worn?: number; scale?: number; seam?: number; glow?: number; hidden?: boolean };

type Box = { wide: number; tall: number; originX: number; originY: number };

type Scene = Box & { lamp: Vec; ground: Vec; items: readonly Item[]; ratio: number; busy: boolean; lift?: number; pool?: readonly [x: number, y: number, far: number, strength: number] };

const TAU = Math.PI * 2;

const move = (x = 0, y = 0, z = 0): Matrix => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);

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

const ball = (r: number, around = 32) => lathe(Array.from({ length: 17 }, (_, n) => [Math.sin((n / 16) * Math.PI) * r, -Math.cos((n / 16) * Math.PI) * r] as const), around, -1);

function tube(path: readonly Vec[], radius: number | ((share: number) => number), around = 10, caps = true): Shape {
  const out = blank();
  const count = path.length;
  let side: Vec = [0, 0, 1];
  const ring: number[] = [];
  let along = 0;
  path.forEach((point, at) => {
    const [a, b] = [path[Math.max(0, at - 1)]!, path[Math.min(count - 1, at + 1)]!];
    const way = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const long = Math.hypot(...way) || 1;
    const [tx, ty, tz] = [way[0]! / long, way[1]! / long, way[2]! / long];
    const dot = side[0] * tx + side[1] * ty + side[2] * tz;
    let flat = [side[0] - tx * dot, side[1] - ty * dot, side[2] - tz * dot];
    if (Math.hypot(...flat) < 0.001) flat = [ty, -tx, 0.01];
    const size = Math.hypot(...flat) || 1;
    side = [flat[0]! / size, flat[1]! / size, flat[2]! / size];
    const other = [ty * side[2] - tz * side[1], tz * side[0] - tx * side[2], tx * side[1] - ty * side[0]];
    const r = typeof radius === 'number' ? radius : radius(at / (count - 1));
    if (at) along += Math.hypot(point[0] - path[at - 1]![0], point[1] - path[at - 1]![1], point[2] - path[at - 1]![2]);
    ring.push(out.points.length / 3);
    for (let i = 0; i <= around; i++) {
      const angle = (i / around) * TAU;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      const n = [side[0] * c + other[0]! * s, side[1] * c + other[1]! * s, side[2] * c + other[2]! * s];
      out.points.push(point[0] + n[0]! * r, point[1] + n[1]! * r, point[2] + n[2]! * r);
      out.normals.push(n[0]!, n[1]!, n[2]!);
      out.places.push(i / around, along);
      if (!at || i === around) continue;
      const [p, q] = [ring[at - 1]! + i, ring[at]! + i];
      out.faces.push(p, p + 1, q, p + 1, q + 1, q);
    }
    if (caps && (at === 0 || at === count - 1)) {
      const sign = at ? 1 : -1;
      const middle = out.points.length / 3;
      out.points.push(point[0] + tx * r * 0.3 * sign, point[1] + ty * r * 0.3 * sign, point[2] + tz * r * 0.3 * sign);
      out.normals.push(tx * sign, ty * sign, tz * sign);
      out.places.push(0.5, along);
      for (let i = 0; i < around; i++) {
        const p = ring.at(-1)! + i;
        if (at) out.faces.push(p, p + 1, middle);
        else out.faces.push(p, middle, p + 1);
      }
    }
  });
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
  steel: `
  metal = 1.0;
  vec3 wide = fwidth(o);
  float fine = clamp(1.3 - max(wide.y, wide.z) * 2.6, 0.0, 1.0);
  float brush = (noise(vec2(o.x * 0.12 + o.z * 0.2, o.y * 2.6)) * 0.6 + noise(vec2(o.x * 0.3, o.y * 5.0)) * 0.4 - 0.5) * fine + 0.5;
  float stain = cloud(o.xy * 0.045 + o.zz * 0.03 + 3.0);
  float nick = smoothstep(0.86, 0.96, noise(o.xy * vec2(0.5, 0.1) + o.z * 0.3)) * 0.6 * fine;
  r = clamp(r + (stain - 0.5) * 0.24 + brush * 0.05 - worn * 0.06, 0.1, 0.9);
  colour *= (0.84 + 0.2 * stain) * (1.0 - hollow * 0.35);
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
  cotton: `
  vec2 t = spot;
  if (printed > 0.5) {
  colour = mix(colour, drawn.rgb, drawn.a * 0.96);
  t = own.xy * 0.5;
  }
  vec2 g = t * scale;
  float warp = sin(g.x * 6.2832) * 0.5 + 0.5;
  float weft = sin(g.y * 6.2832) * 0.5 + 0.5;
  float over = step(0.5, fract((floor(g.x) + floor(g.y)) * 0.5));
  float cloth = mix(warp, weft, over);
  float calm = clamp(1.4 - max(fwidth(g.x), fwidth(g.y)) * 2.2, 0.0, 1.0);
  colour *= 1.0 - calm * 0.26 * (1.0 - cloth);
  n = bumped(n, cloth * 0.22 * calm, 1.0);
  colour *= 0.9 + 0.2 * cloud(o.xy * 0.06);
  fuzz = 0.28;
  wrap = 0.22;
  r = 1.0;
  coat = 0.0;
`,
};

const KNOWN = Object.keys(GRAIN) as Stuff[];

const ROUGH: Partial<Record<Stuff, number>> = { brass: 0.2, steel: 0.3, walnut: 0.42, cotton: 1 };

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

function letters(pen: CanvasRenderingContext2D, size: number, weight = 640, stretch: CanvasFontStretch = 'condensed') {
  pen.font = `${weight} ${size}px 'Mona Sans Variable', 'Mona Sans', 'Arial Narrow', sans-serif`;
  pen.fontStretch = stretch;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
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
.brolly {
  position: relative;
  width: min(var(--width), 100%);
  aspect-ratio: 420 / 440;
  color: var(--foreground, #14171c);
  touch-action: pan-y;
  user-select: none;
}
.brolly[data-open] {
  cursor: pointer;
}
.brolly canvas {
  display: block;
  width: 100%;
  height: 100%;
  color: var(--bounce, var(--background, #dde1e5));
  transition: color 1ms;
}
.brolly-handle,
.brolly-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 56px;
  height: 64px;
  margin: -32px -28px;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: none;
  color: transparent;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.brolly:not([data-open]) .brolly-handle {
  width: 72px;
  height: 230px;
  margin: -115px -36px;
}
.brolly-item {
  overflow: hidden;
  pointer-events: none;
}
.brolly-handle:focus-visible,
.brolly-item:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
`;
