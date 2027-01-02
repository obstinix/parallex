'use client';

import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react';

export function JackInTheBox({
  ref,
  title,
  detail,
  onOpen,
  onClose,
  start = false,
  sound = false,
  width = 380,
  turns = 2.5,
  heavy = 12,
  spring = 190,
  wobble = 32,
}: JackInTheBoxProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ sound, turns, heavy, spring, wobble });
  const box = useRef<ReturnType<typeof createJack>>(null);
  const told = useRef({ onOpen, onClose });
  const [open, setOpen] = useState(start);

  useEffect(() => {
    live.current = { sound, turns, heavy, spring, wobble };
    told.current = { onOpen, onClose };
    box.current?.wake();
  }, [sound, turns, heavy, spring, wobble, onOpen, onClose]);

  useEffect(() => {
    const made = createJack(root.current!, () => live.current, start, (on) => {
      setOpen(on);
      (on ? told.current.onOpen : told.current.onClose)?.();
    });
    box.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => box.current?.write(title, detail), [title, detail]);

  useImperativeHandle(ref, () => ({
    open: () => box.current?.open(),
    close: () => box.current?.close(),
    knock: (power) => box.current?.knock(power),
    shine: (lamp, lift) => box.current?.shine(lamp, lift),
  }));

  return (
    <div ref={root} className="jack" data-open={open || undefined} style={{ '--width': `${width}px` } as CSSProperties}>
      <style href="jack-in-the-box" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <button type="button" className="jack-crank" aria-label="Wind it" disabled={open} />
      <button type="button" className="jack-hand" aria-label="Put it away" disabled={!open} />
      <p className="jack-said" role="status">{open ? `${title} ${detail ?? ''}` : ''}</p>
    </div>
  );
}

export type JackInTheBoxHandle = {
  open: () => void;
  close: () => void;
  knock: (power: number) => void;
  shine: (lamp: readonly [x: number, y: number, z: number], lift?: number) => void;
};

export type JackInTheBoxProps = {
  ref?: Ref<JackInTheBoxHandle>;
  title: string;
  detail?: string;
  onOpen?: () => void;
  onClose?: () => void;
  start?: boolean;
  sound?: boolean;
  width?: number;
  turns?: number;
  heavy?: number;
  spring?: number;
  wobble?: number;
};

type Settings = { sound: boolean; turns: number; heavy: number; spring: number; wobble: number };

function createJack(root: HTMLElement, read: () => Settings, start: boolean, told: (open: boolean) => void) {
  const canvas = root.querySelector('canvas')!;
  const crank = root.querySelector<HTMLButtonElement>('.jack-crank')!;
  const hand = root.querySelector<HTMLButtonElement>('.jack-hand')!;
  const S = 124;
  const h = S / 2;
  const UP = 156;
  const SHUT = Math.PI / 2;
  const AJAR = -0.42;
  const [cream, blue, red, ochre, green, gold] = ['#ead9b4', '#1d4e9e', '#a63a27', '#c98f2d', '#1b3a2e', '#d9a441'];
  const felt = '#e8d9b8';
  const TUNE = [262, 262, 294, 294, 330, 392, 330, 262, 262, 262, 294, 294, 330, 262, 262, 262, 294, 294, 330, 392, 330, 262];
  const turnBy = after(turn('y', -0.5), move(0, 0, 92));
  const voice = createVoice(() => read().sound);

  let open = start;
  let wound = 0;
  let notch = 0;
  let way = 1;
  let back = 0;
  let high = open ? UP : -30;
  let rising = 0;
  let sway = 0;
  let swaying = 0;
  let nod = 0;
  let nodding = 0;
  let lid = open ? AJAR : SHUT;
  let lidding = 0;
  let jolt = 0;
  let jolting = 0;
  let warm = 0;
  let near = 0;
  let owed = 0;
  let fresh = 0;
  let grip: { pointer: number; x: number; y: number; kind: 'crank' | 'hand'; far: number; from: number; side: number; time: number } | null = null;

  const side = (words: boolean) => art(S, S, 5, (pen) => {
    pen.fillStyle = cream;
    pen.fillRect(0, 0, S, S);
    for (let j = -1; j < 8; j++) {
      for (let i = -1; i < 8; i++) {
        if ((i + j) % 2) continue;
        const [x, y] = [i * 20 + 2, j * 22 - 4];
        pen.fillStyle = [blue, red, cream, ochre][(i * 2 + j * 3 + 20) % 4]!;
        pen.beginPath();
        pen.moveTo(x, y - 20);
        pen.lineTo(x + 18, y);
        pen.lineTo(x, y + 20);
        pen.lineTo(x - 18, y);
        pen.fill();
      }
    }
    pen.lineWidth = 7;
    pen.strokeStyle = green;
    pen.strokeRect(3.5, 3.5, S - 7, S - 7);
    pen.lineWidth = 1.2;
    pen.strokeStyle = gold;
    pen.strokeRect(8.5, 8.5, S - 17, S - 17);
    if (!words) return;
    pen.translate(S / 2, S / 2 + 2);
    pen.fillStyle = green;
    pen.beginPath();
    pen.ellipse(0, 0, 43, 24, 0, 0, 7);
    pen.fill();
    pen.beginPath();
    pen.ellipse(0, 0, 39.5, 20.5, 0, 0, 7);
    pen.stroke();
    pen.fillStyle = '#f2e4c2';
    letters(pen, 15.5, 700);
    pen.fillText('DO NOT', 0, -6.5);
    pen.fillText('WIND', 0, 8.5);
  });
  const wall = slab(plate(S, S, 2, 3), 3, 1, 2);
  const [worded, plain] = [side(true), side(false)];
  const panel = (spin: number, words: boolean): Item => ({ shape: wall, stuff: 'tin', tint: cream, art: words ? worded : plain, worn: 0.42, rough: 0.26, at: after(move(0, 0, h - 3), turn('y', spin), turnBy) });
  const posts = join(...[[-h, h], [h, h], [h, -h], [-h, -h]].map(([x, z]) => tube([[x!, -h, z!], [x!, h, z!]], 2.5, 10)));
  const ring = (y: number) => tube([[-h, y, h], [h, y, h], [h, y, -h], [-h, y, -h], [-h, y, h]], 2.6, 8, false);
  const rims = join(ring(h), ring(-h));
  const still: Item[] = [
    panel(0, true), panel(Math.PI / 2, false), panel(-Math.PI / 2, false), panel(Math.PI, false),
    { shape: slab(plate(S - 4, S - 4, 2, 2), 2, 0.5, 1), stuff: 'iron', tint: '#15110f', at: after(turn('x', -Math.PI / 2), move(0, -h + 40, 0), turnBy) },
    { shape: posts, stuff: 'brass', tint: '#cf9f45', worn: 0.5, at: turnBy },
    { shape: rims, stuff: 'brass', tint: '#cf9f45', worn: 0.6, at: turnBy },
    { shape: slab(plate(16, 22, 4, 4), 3.4, 1.2, 3), stuff: 'brass', tint: '#dcae55', worn: 0.9, at: after(move(0, h - 12, h), turnBy) },
    { shape: lathe([[12, 0], [12, 3], [8, 5], [5, 6], [5, 15], [0, 15]], 32, 0.4), stuff: 'brass', tint: '#cf9f45', worn: 0.5, at: after(turn('z', -Math.PI / 2), move(h, -6, 6), turnBy) },
  ];
  const frame = tube([[-h, 0, 0], [h, 0, 0], [h, S, 0], [-h, S, 0], [-h, 0, 0]], 2.4, 8, false);
  const stud = ball(5, 20);
  const arm = tube([[h + 12, 0, 0], [h + 15, 0, 0], [h + 17, 26, 0], [h + 18, 39, 0]], 3.5, 12);
  const knob = put(lathe([[3, 0], [7, 2], [5.5, 6], [8, 14], [8.4, 21], [6.4, 27], [0, 29]], 28, 0.2), turn('z', -Math.PI / 2));
  const coil = blank();
  const cuff = lathe([[0, 0], [25, 0], [29, 5], [25.5, 11], [29, 17], [24, 23], [0, 23]], 44, -1);
  const palm = slab(smooth([[-28, -40], [28, -40], [37, -10], [36, 22], [26, 36], [-26, 36], [-37, 22], [-37, -10]], 3), 25, 11.5, 10);
  const tip = (s: number, from: number) => Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (s - from) / (1 - from)) ** 2.2));
  const finger = (x: number, y: number, toX: number, toY: number, r: number, bend: number) => {
    const long = Math.hypot(toX - x, toY - y);
    const [sx, sy] = [-(toY - y) / long, (toX - x) / long];
    return tube(Array.from({ length: 26 }, (_, n): Vec => {
      const s = n / 25;
      const out = Math.sin(s * Math.PI) * bend;
      return [x + (toX - x) * s + sx * out, y + (toY - y) * s + sy * out, 12 + Math.sin(s * 1.5) * 3];
    }), (s) => r * (0.94 + 0.1 * Math.sin(s * 2.6)) * tip(s, 0.82), 20, false);
  };
  const fingers = join(finger(-25, 10, -37, 84, 12.4, -3), finger(-1, 14, -4, 101, 13, -1), finger(23, 10, 33, 82, 12.2, 3));
  const thumb = tube(Array.from({ length: 30 }, (_, n): Vec => {
    const s = n / 29;
    return [-27 - Math.sin(s * Math.PI) * 9 + s * 24, -34 + s * 64, 6 + Math.sin(Math.min(1, s * 1.5) * 1.57) * 24];
  }), (s) => (17 - s * 4.4) * tip(s, 0.84), 22, false);
  const sheet = slab(plate(132, 74, 3, 3), 1.5, 0.5, 1);
  const card = document.createElement('canvas');
  let words: [string, string] = ['', ''];

  function write(title = words[0], detail = words[1] ?? '') {
    words = [title, detail];
    art(132, 74, 6, (pen) => {
      pen.fillStyle = '#f4ecd9';
      pen.fillRect(0, 0, 132, 74);
      pen.fillStyle = '#2b2420';
      letters(pen, 25, 680);
      pen.textAlign = 'left';
      const fit = Math.min(1, 96 / pen.measureText(title).width);
      pen.save();
      pen.translate(30, 26);
      pen.scale(fit, fit);
      pen.fillText(title, 0, 0);
      pen.restore();
      letters(pen, 10.4, 560, 'normal');
      pen.textAlign = 'left';
      pen.fillText(detail, 30, 51, 96);
    }, card);
    fresh++;
    easel?.wake();
  }

  const clamp = (value: number, low: number, top: number) => Math.min(top, Math.max(low, value));

  function items(): Item[] {
    const shaken = after(turn('z', jolt * 0.05), move(jolt * 2, Math.abs(jolt) * 3, 0));
    const lidAt = after(turn('x', lid), move(0, h, -h), turnBy);
    const seen = high > -8;
    const big = clamp((high + 46) / 120, 0.34, 1);
    const squash = clamp(1 + rising * 0.00022, 0.86, 1.2);
    const x = 18 * clamp(high / UP, 0, 1) + Math.sin(sway) * 90;
    const at = after(grow(big / Math.sqrt(squash), big * squash, big), turn('x', nod), turn('z', -0.12 - sway), move(x, high, 96));
    const moved: Item[] = [
      ...still,
      { shape: wall, stuff: 'tin', tint: cream, art: plain, worn: 0.4, rough: 0.26, at: after(move(0, h, 0), lidAt) },
      { shape: frame, stuff: 'brass', tint: '#cf9f45', worn: 0.5, at: after(move(0, 0, 2), lidAt) },
      { shape: stud, stuff: 'brass', tint: '#dcae55', worn: 0.9, at: after(move(0, h - 15 - (open ? 4 : 0), h + 5), turnBy) },
      { shape: arm, stuff: 'steel', tint: '#a0a3aa', worn: 0.7, at: after(turn('x', angle()), move(0, -6, 6), turnBy) },
      { shape: knob, stuff: 'walnut', tint: '#4b2a15', rough: 0.28 - warm * 0.1, worn: 0.9, seam: 7, at: after(grow(1 + warm * 0.08), move(h + 18, 39, 0), turn('x', angle()), move(0, -6, 6), turnBy) },
    ];
    if (seen) {
      const top = high - 44 * big;
      renew(coil, tube(Array.from({ length: 120 }, (_, n): Vec => {
        const s = n / 119;
        const a = s * 7 * TAU;
        const r = (27 - s * 7) * clamp(big + 0.2, 0.5, 1);
        return [Math.sin(a) * r + s * s * (x - 1), -40 + s * (top + 40), Math.cos(a) * r];
      }), 2.5, 7));
      moved.push(
        { shape: coil, stuff: 'steel', tint: '#b2b5bc', rough: 0.22, at: turnBy },
        { shape: cuff, stuff: 'felt', tint: red, at: after(move(0, -56, 2), at) },
        { shape: palm, stuff: 'felt', tint: felt, at },
        { shape: fingers, stuff: 'felt', tint: felt, at },
        { shape: sheet, stuff: 'paper', tint: '#f4ecd9', art: card, fresh, at: after(move(50, 4, 25.5), at) },
        { shape: thumb, stuff: 'felt', tint: felt, at },
      );
    }
    return moved.map((item) => (Math.abs(jolt) > 0.002 ? { ...item, at: after(item.at!, shaken) } : item));
  }

  function spring_() {
    if (open) return;
    const { wobble } = read();
    open = true;
    back = wound;
    owed = 0;
    high = -30;
    rising = 1150;
    lidding = -26;
    swaying = (Math.random() < 0.5 ? -1 : 1) * wobble * 0.13;
    nodding = -wobble * 0.1;
    jolting = 9;
    voice.say(440, 0.3, 0.5, [[1, 1], [1.5, 0.5], [2, 0.3]], 'triangle');
    voice.say(90, 0.3, 0.3, [[1, 1], [2.7, 0.4]]);
    told(true);
    easel.wake();
  }

  function shut() {
    if (!open) return;
    open = false;
    grip = null;
    hand.toggleAttribute('data-held', false);
    wound = notch = back = 0;
    told(false);
    easel.wake();
  }

  function wind(by: number) {
    if (open) return;
    const { turns, heavy } = read();
    const hard = 1 + (wound / turns) ** 2 * heavy * 0.1;
    wound = Math.max(0, wound + (by > 0 ? by / hard : by));
    const now = Math.floor((wound / turns) * TUNE.length);
    if (now > notch && now < TUNE.length) voice.say(TUNE[now]! * 2, 0.16, 0.5, [[1, 1], [3, 0.16], [5.4, 0.06]]);
    notch = now;
    jolting += Math.abs(by) * 2.4 * (wound / turns);
    if (wound >= turns) spring_();
  }

  function step(seconds: number) {
    const { spring, wobble, turns } = read();
    if (owed > 0) {
      const by = Math.min(owed, 2.6 * seconds);
      owed -= by;
      wind(by * (1 + (wound / turns) ** 2 * read().heavy * 0.1));
    } else if (!open && !grip && wound > 0 && !easel.calm.matches) {
      wound = Math.max(0, wound - (0.25 + wound * 2.2) * seconds * (rest > 0 ? 0 : 1));
      rest -= seconds;
      notch = Math.min(notch, Math.floor((wound / turns) * TUNE.length));
    }
    if (open && back > 0) {
      wound = Math.max(0, wound - wound * 9 * seconds - 0.2 * seconds);
      back = wound;
    }
    const pushed = grip?.kind === 'hand' ? grip : null;
    const loose = 120 / (wobble + 8);
    if (open) {
      const wanted = pushed ? clamp(pushed.from, -40, UP + 40) : UP;
      const hard = pushed ? 1500 : spring;
      rising += ((wanted - high) * hard - rising * (pushed ? 62 : loose * 1.7)) * seconds;
      high += rising * seconds;
      const wantSway = pushed ? clamp(pushed.side * 0.006, -0.7, 0.7) : 0;
      swaying += ((wantSway - sway) * (pushed ? 400 : 110) - swaying * (pushed ? 30 : loose)) * seconds;
      sway += swaying * seconds;
      nodding += (-nod * 150 - nodding * loose) * seconds;
      nod += nodding * seconds;
      if (pushed && high < 6) shut();
    } else {
      high += (-40 - high) * Math.min(1, 26 * seconds);
      sway *= Math.exp(-20 * seconds);
      nod *= Math.exp(-20 * seconds);
      rising = swaying = nodding = 0;
    }
    const over = clamp((high + 20) / 60, 0, 1);
    const wantLid = open ? (pushed ? AJAR + (1 - over) * 0.7 : AJAR) : SHUT;
    lidding += ((wantLid - lid) * (open ? 130 : 260) - lidding * (open ? 7 : 10)) * seconds;
    lid += lidding * seconds;
    if (!open && lid > SHUT) {
      if (lidding > 1) {
        voice.say(150, 0.25, 0.1, [[1, 1], [2.4, 0.5], [5, 0.2]], 'triangle');
        jolting += 5;
      }
      lid = SHUT;
      lidding *= -0.28;
    }
    lid = Math.max(-1.1, lid);
    jolting += (-jolt * 900 - jolting * 16) * seconds;
    jolt += jolting * seconds;
    const wanted = grip ? 1 : near;
    warm += (wanted - warm) * Math.min(1, 24 * seconds);
    const busy = Math.abs(wantLid - lid) + Math.abs(lidding) * 0.1 + Math.abs(jolt) + Math.abs(jolting) * 0.03 + Math.abs(wanted - warm)
      + (open ? Math.abs(UP - high) * 0.05 + Math.abs(rising) * 0.005 + Math.abs(sway) + Math.abs(swaying) * 0.1 + Math.abs(nod) + Math.abs(nodding) * 0.1 : Math.max(0, high + 39) + (easel.calm.matches ? 0 : wound));
    if (grip || owed > 0 || busy > 0.012) return true;
    jolt = jolting = sway = swaying = nod = nodding = rising = lidding = 0;
    lid = wantLid;
    if (open) high = UP;
    return false;
  }
  let rest = 0;

  const angle = () => way * wound * TAU + 0.34;
  const beside = (far: number) => {
    const [x, y, z] = [h + 32, -6 + Math.cos(angle()) * far, 6 + Math.sin(angle()) * far];
    return easel.spot(Math.cos(0.5) * x - Math.sin(0.5) * z, y, 92 + Math.sin(0.5) * x + Math.cos(0.5) * z);
  };

  function aim(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const [x, y] = beside(0);
    return Math.atan2((x - event.clientX + box.left) / 0.7, y - event.clientY + box.top);
  }

  function place() {
    const [x, y] = beside(39);
    crank.style.translate = `${x}px ${y}px`;
    const [a, b] = easel.spot(24 + Math.sin(sway) * 90, high + 12, 110);
    hand.style.translate = `${a}px ${b}px`;
    hand.style.width = `${150 * easel.size}px`;
    hand.style.height = `${170 * easel.size}px`;
  }

  const easel = createEasel(canvas, { wide: 400, tall: 520, originX: 165, originY: 395 }, { items, step, after: place });
  const listen = { signal: easel.signal };
  write();
  void document.fonts.ready.then(() => write());

  for (const [target, kind] of [[crank, 'crank'], [hand, 'hand']] satisfies [HTMLButtonElement, 'crank' | 'hand'][]) {
    target.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || (kind === 'hand') !== open) return;
      target.setPointerCapture(event.pointerId);
      grip = { pointer: event.pointerId, x: event.clientX, y: event.clientY, kind, far: 0, from: high, side: 0, time: event.timeStamp };
      target.toggleAttribute('data-held', true);
      owed = 0;
      warm = 1;
      jolting += 5;
      if (kind === 'hand') {
        rising -= 260;
        grip.from = high - 6;
      } else grip.from = aim(event);
      easel.wake();
    }, listen);
    target.addEventListener('pointermove', (event) => {
      if (event.pointerId !== grip?.pointer) return;
      const [dx, dy] = [(event.clientX - grip.x) / easel.size, (event.clientY - grip.y) / easel.size];
      [grip.x, grip.y] = [event.clientX, event.clientY];
      grip.far += Math.abs(dx) + Math.abs(dy);
      if (grip.kind === 'hand') {
        grip.from -= dy;
        grip.side += dx;
      } else {
        const next = aim(event);
        const by = Math.atan2(Math.sin(next - grip.from), Math.cos(next - grip.from));
        grip.from = next;
        if (grip.far > 5 && wound < 0.04 && by) way = Math.sign(by);
        wind(Math.max(0, by * way) / TAU);
      }
      if (easel.calm.matches) easel.wake();
    }, listen);
    for (const type of ['pointerup', 'pointercancel'] as const) {
      target.addEventListener(type, (event) => {
        if (event.pointerId !== grip?.pointer) return;
        dragged = grip.far > 6;
        grip = null;
        rest = 0.25;
        target.toggleAttribute('data-held', false);
        easel.wake();
      }, listen);
    }
    for (const [type, on] of [['pointerenter', 1], ['pointerleave', 0]] as const) {
      target.addEventListener(type, () => {
        near = kind === 'crank' ? on : 0;
        if (kind === 'hand' && on && !grip) nodding += 0.6;
        easel.wake();
      }, listen);
    }
  }
  let dragged = false;
  crank.addEventListener('click', (event) => {
    if (dragged && event.detail) {
      dragged = false;
      return;
    }
    rest = 1.4;
    if (!wound) way = 1;
    owed += 0.55;
    easel.wake();
  }, listen);
  hand.addEventListener('click', (event) => {
    if (dragged && event.detail) {
      dragged = false;
      return;
    }
    if (event.detail) return;
    shut();
    crank.disabled = false;
    crank.focus({ preventScroll: true });
  }, listen);

  return {
    write,
    open: spring_,
    close: shut,
    wake: easel.wake,
    shine: easel.shine,
    knock(power: number) {
      jolting += power;
      swaying += power * 0.12;
      easel.wake();
    },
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

function smooth(rough: readonly Spot[], rounds = 2): Spot[] {
  let line = [...rough];
  for (let n = 0; n < rounds; n++) {
    line = line.flatMap(([x, y], at) => {
      const [a, b] = line[(at + 1) % line.length]!;
      return [[x * 0.75 + a * 0.25, y * 0.75 + b * 0.25], [x * 0.25 + a * 0.75, y * 0.25 + b * 0.75]] as Spot[];
    });
  }
  return line;
}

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
  iron: `
  float grain = cloud(o.xy * 0.5 + o.z * 0.4);
  n = bumped(n, grain * 0.5, 1.0);
  r += (grain - 0.5) * 0.2;
  float rub = smoothstep(0.5, 0.95, worn + cloud(o.xy * 0.09) * 0.5 - 0.1) * worn;
  colour = mix(colour, vec3(0.34, 0.31, 0.29), rub);
  metal = rub * 0.8;
`,
  tin: `
  colour = mix(colour, drawn.rgb, drawn.a);
  float peel = cloud(o.xy * 0.11 + o.z * 0.1);
  n = bumped(n, peel * 0.2, 1.0);
  vec3 side = abs(normalize(cut));
  float corner_ = smoothstep(0.04, 0.34, 1.0 - max(side.x, max(side.y, side.z)));
  float flake = cloud(o.xy * 0.2 + o.z * 0.17 + 21.0);
  float chip = step(0.01, worn) * smoothstep(0.0, 0.05, flake - 0.86 + worn * (0.05 + 0.36 * corner_));
  vec3 under = vec3(0.56, 0.55, 0.53);
  colour = mix(colour, under, chip);
  metal = chip * 0.9;
  r = mix(r + (peel - 0.5) * 0.1, 0.5, chip);
  coat = 0.055;
  float scratch = smoothstep(0.90, 0.95, noise(vec2(o.x * 0.05 + o.y * 0.8, o.y * 0.02 - o.x * 0.7))) * worn;
  colour = mix(colour, colour * 1.3 + 0.04, scratch * 0.5);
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
  felt: `
  float hair = mix(0.5, noise(own.xy * 1.1 + own.z) * 0.5 + noise(own.xy * vec2(2.1, 1.6) + 9.0) * 0.5, clamp(1.5 - fwidth(own.x + own.y) * 0.9, 0.2, 1.0));
  float pill = cloud(own.xy * 0.22 + 4.0);
  colour *= 0.86 + 0.2 * hair + 0.16 * (pill - 0.5);
  n = bumped(n, hair * 0.42 + pill * 1.0, 1.0);
  fuzz = 0.85;
  wrap = 0.35;
  coat = 0.0;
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

const ROUGH: Partial<Record<Stuff, number>> = { brass: 0.2, steel: 0.3, iron: 0.52, tin: 0.3, walnut: 0.42, felt: 1, paper: 0.95 };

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
.jack {
  position: relative;
  width: min(var(--width), 100%);
  aspect-ratio: 400 / 520;
  color: var(--foreground, #14171c);
  user-select: none;
}
.jack canvas {
  display: block;
  width: 100%;
  height: 100%;
  color: var(--bounce, var(--background, #dde1e5));
  transition: color 1ms;
}
.jack-crank,
.jack-hand {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: none;
  cursor: grab;
  touch-action: none;
}
.jack-crank {
  width: 62px;
  height: 52px;
  margin: -26px -31px;
}
.jack-hand {
  transform: translate(-50%, -50%);
}
.jack-hand:disabled,
.jack-crank:disabled {
  visibility: hidden;
}
.jack-crank[data-held],
.jack-hand[data-held] {
  cursor: grabbing;
}
.jack-crank:focus-visible,
.jack-hand:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.jack-said {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
