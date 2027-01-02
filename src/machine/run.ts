import { found, keep, written } from './address.ts';
import { CM, type Layout, type PartId } from './layout.ts';
import type { Live } from './live.ts';
import { type Shade, capsules, cast, shadeOf } from './shadow.ts';
import type { Sound } from './sound.ts';
import { createWorld, type Marble, type Piece } from './world.ts';

type Moving = Piece & { goalX: number; goalY: number; speedX: number; speedY: number; near: Shade; far: Shade; wrapper: HTMLElement; path: number; place: string; above: boolean; lamp: readonly [x: number, y: number, z: number]; held: number };
type Colours = { ink: string; print: string; wall: string; hole: string; slate: string; marbles: string[]; topstitch: string };
export type Spot = { id: PartId; x: number; y: number; wide: number; tall: number };
type Hooks = {
  live: Live;
  sound: Sound;
  point: (spot: Spot | null) => void;
  moved: (any: boolean) => void;
  say: (id: PartId, words: 'moved' | 'used' | 'blocked', where?: string) => void;
};
export type Run = ReturnType<typeof createRun>;

const LAMP = { x: 900, y: 120 };
const TRUST = 5;
const LAMP_HIGH = 880;
const OVERHEAD = 180;
const NAMES = ['red', 'blue', 'white', 'black', 'plum'];

export function createRun(root: HTMLElement, layout: Layout, hooks: Hooks) {
  const { live, sound } = hooks;
  const { hands } = live;
  const world = createWorld(layout);
  const under = root.querySelector<HTMLCanvasElement>('[data-under]')!;
  const over = root.querySelector<HTMLCanvasElement>('[data-over]')!;
  const low = under.getContext('2d')!;
  const high = over.getContext('2d')!;
  const glow = root.querySelector<HTMLElement>('[data-lamp]')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const R = layout.marble;
  const parts = world.parts as Moving[];
  const lamp = { x: LAMP.x * (layout.width / 1440), y: LAMP.y, toX: LAMP.x * (layout.width / 1440), toY: LAMP.y };

  let scale = 1;
  let [shiftX, shiftY] = [0, 0];
  let [wide, tall, ratio] = [0, 0, 1];
  let colours: Colours;
  let sprites: { swirl: HTMLCanvasElement; gloss: HTMLCanvasElement; shade: Shade }[] = [];
  let soft: Shade;
  let grip: { part: Moving; dx: number; dy: number; fromX: number; fromY: number; moved: boolean; pointer: number } | null = null;
  let hovered: PartId | null = null;
  let asleep = false;
  let covered = false;
  let turn = 0;
  let onPan = 0;
  let onTape = false;

  for (const part of parts) {
    const { wide: w, tall: t, id } = part;
    const shape = (pen: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
      if (id !== 'pocket') return;
      pen.scale(w / 176, w / 176);
      pen.fill(new Path2D('M-80-58Q0-46 80-58L72 26Q70 38 60 44L8 64q-8 3-16 0l-52-20q-10-6-12-18Z'));
    };
    const blur = R * 0.62;
    Object.assign(part, {
      goalX: part.x,
      goalY: part.y,
      speedX: 0,
      speedY: 0,
      path: 0,
      held: 0,
      lamp: [0, 0, 0],
      near: shadeOf(w * 1.2, t * 1.2, blur, shape as never),
      far: shadeOf(w * 1.2, t * 1.2, blur * 2.3, shape as never),
      wrapper: root.querySelector<HTMLElement>(`[data-part-id="${id}"]`)!,
    });
  }

  const ground = {
    lift: shadeOf(R * 2 + 20, layout.height, R * 0.7, capsules([[0, -layout.height * 0.5 + layout.top, 0, layout.height, R + 6]]) as never),
    rails: new Map(
      layout.rails.slice(1).map((rail) => {
        const [x1, y1, x2, y2, r] = rail;
        const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2];
        return [rail, shadeOf(Math.abs(x2 - x1) + 20, Math.abs(y2 - y1) + 20, R * 0.5, capsules([[x1 - x, y1 - y, x2 - x, y2 - y, r + 1]]) as never)] as const;
      }),
    ),
  };

  for (const [id, [x, y]] of found(window.location.search)) {
    const part = parts.find((each) => each.id === id);
    if (!part) continue;
    [part.x, part.y] = world.rest(part, part.homeX + x * layout.peg, part.homeY + y * layout.peg);
    [part.goalX, part.goalY] = [part.x, part.y];
  }

  const isMoved = () => parts.some((part) => Math.hypot(part.goalX - part.homeX, part.goalY - part.homeY) > 1);
  hooks.moved(isMoved());

  function readColours() {
    const style = getComputedStyle(root);
    const of = (name: string) => style.getPropertyValue(name).trim();
    colours = {
      ink: of('--machine'),
      print: of('--lettering'),
      wall: of('--wall'),
      hole: of('--wall-hole'),
      slate: of('--slate'),
      topstitch: of('--topstitch'),
      marbles: [of('--signal'), of('--marble-blue'), of('--lettering'), of('--marble-dark'), of('--marble-plum')],
    };
  }

  function blow(colour: string) {
    const size = Math.ceil((R * 2 + 2) * scale * ratio);
    const make = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const pen = canvas.getContext('2d')!;
      pen.scale(scale * ratio, scale * ratio);
      pen.translate(R + 1, R + 1);
      return [canvas, pen] as const;
    };
    const pale = colour === colours.print;
    const [swirl, a] = make();
    a.beginPath();
    a.arc(0, 0, R, 0, 7);
    a.clip();
    const body = a.createRadialGradient(R * 0.25, R * 0.35, R * 0.1, 0, 0, R);
    body.addColorStop(0, `color-mix(in srgb, ${colour}, white ${pale ? 30 : 34}%)`);
    body.addColorStop(0.72, colour);
    body.addColorStop(1, `color-mix(in srgb, ${colour}, black 34%)`);
    a.fillStyle = body;
    a.fillRect(-R, -R, R * 2, R * 2);
    a.lineCap = 'round';
    for (const [turn, tint, width] of [[0, pale ? colours.marbles[0]! : colours.print, 0.3], [0.5, pale ? colours.marbles[1]! : `color-mix(in srgb, ${colour}, white 55%)`, 0.16]] as const) {
      a.save();
      a.rotate(turn * Math.PI + 0.4);
      a.strokeStyle = tint;
      a.globalAlpha = 0.9;
      a.lineWidth = R * width;
      a.beginPath();
      a.moveTo(-R * 0.86, -R * 0.12);
      a.bezierCurveTo(-R * 0.3, -R * 0.75, R * 0.3, R * 0.75, R * 0.86, R * 0.12);
      a.stroke();
      a.restore();
    }
    const [gloss, b] = make();
    b.beginPath();
    b.arc(0, 0, R, 0, 7);
    b.clip();
    const dark = b.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.3, 0, 0, R * 1.04);
    dark.addColorStop(0, 'rgb(0 0 0 / 0)');
    dark.addColorStop(0.72, 'rgb(0 0 0 / 0.06)');
    dark.addColorStop(1, 'rgb(0 0 0 / 0.5)');
    b.fillStyle = dark;
    b.fillRect(-R, -R, R * 2, R * 2);
    const through = b.createRadialGradient(R * 0.42, R * 0.5, 0, R * 0.42, R * 0.5, R * 0.62);
    through.addColorStop(0, 'rgb(255 255 255 / 0.42)');
    through.addColorStop(1, 'rgb(255 255 255 / 0)');
    b.fillStyle = through;
    b.fillRect(-R, -R, R * 2, R * 2);
    b.fillStyle = 'rgb(255 255 255 / 0.95)';
    b.beginPath();
    b.ellipse(-R * 0.36, -R * 0.44, R * 0.26, R * 0.16, -0.7, 0, 7);
    b.fill();
    return { swirl, gloss, shade: soft };
  }

  function fit(width: number, height: number, sharp: number) {
    [wide, tall, ratio] = [width, height, sharp];
    scale = Math.min(width / layout.width, height / layout.height);
    shiftX = (width - layout.width * scale) / 2;
    shiftY = height - layout.height * scale;
    for (const canvas of [under, over]) {
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(height * sharp);
    }
    root.style.setProperty('--k', scale.toFixed(4));
    root.style.setProperty('--floor', `${shiftY + layout.rails[0]![1] * scale}px`);
    root.style.setProperty('--shift-x', `${shiftX}px`);
    root.style.setProperty('--shift-y', `${shiftY}px`);
    dress();
  }

  function dress() {
    readColours();
    soft = shadeOf(R * 2, R * 2, R * 0.5, capsules([[0, 0, 0.01, 0, R]]) as never);
    sprites = colours.marbles.map(blow);
    draw(0);
  }

  const toWorld = (x: number, y: number) => {
    const box = root.getBoundingClientRect();
    return [(x - box.left - shiftX) / scale, (y - box.top - shiftY) / scale] as const;
  };
  const toPage = (x: number, y: number) => [shiftX + x * scale, shiftY + y * scale] as const;

  const spotOf = (part: Moving): Spot => {
    const [x, y] = toPage(part.goalX, part.goalY);
    return { id: part.id, x, y, wide: part.wide * scale, tall: part.tall * scale };
  };

  function point(id: PartId | null) {
    if (id === hovered) return;
    hovered = id;
    const part = parts.find((each) => each.id === id);
    hooks.point(part && !grip?.moved ? spotOf(part) : null);
  }

  function settled(part: Moving) {
    keep(written(parts, layout));
    hooks.moved(isMoved());
    if (hovered === part.id) hooks.point(spotOf(part));
  }

  function use(id: PartId) {
    const part = parts.find((each) => each.id === id)!;
    part.hit = 1;
    if (id === 'umbrella') hands.umbrella?.open();
    else if (id === 'tape-measure') {
      const out = live.get('tape') > 3;
      hands[id]?.lock(!out);
      if (!out) hands[id]?.go(layout.tape);
    } else if (id === 'music-box') hands[id]?.play();
    else if (id === 'pull-cord') hands[id]?.pull();
    else if (id === 'letter-scale') hands[id]?.load(onPan * 20, 420);
    else if (id === 'wax-seal') hands[id]?.press();
    else if (id === 'jack-in-the-box') {
      if (live.get('jack')) hands[id]?.close();
      else hands[id]?.open();
    } else if (id === 'receipt-printer') hands[id]?.tear();
    else sound.land();
    hooks.say(id, 'used');
  }

  function share() {
    const { state } = world;
    const [open, tape, jack] = [live.get('open'), live.get('tape'), live.get('jack')];
    if (open !== state.open || tape !== state.tape || (jack !== state.jack && !latched)) world.stand({ open, tape, jack });
    if (latched && jack) latched = false;
    live.set('count', state.count);
    live.set('sound', sound.on);
  }
  let latched = false;

  const stamp = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' });

  function hear() {
    if (covered) return void world.hear();
    for (const event of world.hear()) {
      if (event.kind === 'knock') sound.glass(event.power);
      else if (event.kind === 'land') sound.land();
      else if (event.kind === 'home') hands['receipt-printer']?.print([String(event.number).padStart(3, '0'), stamp.format(new Date()), NAMES[event.colour]!]);
      else if (event.kind === 'latch') {
        latched = true;
        hands['jack-in-the-box']?.open();
      } else if (event.kind === 'tip') sound.tick();
      else if (event.kind === 'hit') {
        const part = world.by[event.part]!;
        const { power } = event;
        if (event.part === 'umbrella') hands.umbrella?.hit((event.x - part.x - part.atX) / part.size, power);
        else if (event.part === 'music-box') hands[event.part]?.nudge(0.9 + power * 0.25);
        else if (event.part === 'pull-cord') hands[event.part]?.push(event.way * Math.min(4, power * 0.6));
        else if (event.part === 'wax-seal') hands[event.part]?.press();
        else if (event.part === 'jack-in-the-box') hands[event.part]?.knock(power * 1.4);
        else if (event.part === 'receipt-printer') hands[event.part]?.knock(power);
        if (power > 1.4 && event.part !== 'umbrella') sound.knock(power);
      }
    }
    const tape = hands['tape-measure'];
    if (tape) {
      const loads = world.marbles.filter(({ on }) => on === 'tape-measure').map(({ share: at }) => ({ at: at * live.get('tape') * CM, weight: 13 }));
      if (loads.length || onTape) tape.load(loads);
      onTape = loads.length > 0;
    }
    if (world.marbles.some(({ on }) => on === 'music-box')) hands['music-box']?.nudge(0.05);
    const pan = world.marbles.filter(({ hold }) => hold).length;
    if (pan !== onPan) hands['letter-scale']?.load(pan * 20, pan > onPan ? 260 : -160);
    onPan = pan;
  }

  function carry() {
    for (const part of parts) {
      const up = grip?.part === part && grip.moved ? 1 : 0;
      part.lifted += (up - part.lifted) * 0.22;
      if (up) continue;
      const far = Math.hypot(part.goalX - part.x, part.goalY - part.y);
      if (calm.matches || (far < 0.05 && Math.abs(part.speedX) + Math.abs(part.speedY) < 0.05)) {
        [part.x, part.y, part.speedX, part.speedY] = [part.goalX, part.goalY, 0, 0];
        part.path = 0;
        continue;
      }
      if (part.path) {
        const pace = Math.min(far, 5 + far * 0.055);
        part.x += ((part.goalX - part.x) / (far || 1)) * pace;
        part.y += ((part.goalY - part.y) / (far || 1)) * pace;
        part.lifted = Math.max(part.lifted, Math.min(1, far / 60));
        continue;
      }
      part.speedX = (part.speedX + (part.goalX - part.x) * 0.16) * 0.68;
      part.speedY = (part.speedY + (part.goalY - part.y) * 0.16) * 0.68;
      part.x += part.speedX;
      part.y += part.speedY;
    }
  }

  function step(hidden = false) {
    if (asleep) return;
    covered = hidden;
    carry();
    if (!calm.matches) world.step();
    hear();
    if (!hidden) share();
    lamp.x += (lamp.toX - lamp.x) * 0.035;
    lamp.y += (lamp.toY - lamp.y) * 0.035;
  }

  const lean = (x: number, y: number, height: number) =>
    [(x - lamp.x) * 0.034 * height * (layout.width / 1440 + 0.2), (y - lamp.y) * 0.02 * height + R * 0.62 * height] as const;

  function seat(marble: Marble) {
    const part = marble.on && world.by[marble.on];
    let by = 0;
    if (part && marble.on === 'tape-measure') {
      const [, edge] = hands['tape-measure']?.edge(marble.share) ?? [0, 0];
      by = part.y + part.atY - edge * part.size - R - marble.y;
    } else if (part && marble.on === 'letter-scale') by = (hands['letter-scale']?.dip() ?? 0) * part.size;
    const before = seats.get(marble) ?? 0;
    const now = before + (by - before) * 0.34;
    seats.set(marble, now);
    return Math.abs(now) < 0.05 ? 0 : now;
  }
  const seats = new Map<Marble, number>();

  function marbleAt(pen: CanvasRenderingContext2D, marble: Marble, size: number, down: number) {
    const { swirl, gloss } = sprites[marble.colour]!;
    const half = (R + 1) * size;
    pen.save();
    pen.translate(marble.x, marble.y + down);
    pen.save();
    pen.rotate(marble.turn);
    pen.drawImage(swirl, -half, -half, half * 2, half * 2);
    pen.restore();
    pen.drawImage(gloss, -half, -half, half * 2, half * 2);
    pen.restore();
  }

  const slant = (far: number) => Math.tanh(far / LAMP_HIGH / 0.8) * 0.8 * LAMP_HIGH;

  function shine() {
    if (covered) return;
    let left = 2;
    for (let n = 0; n < parts.length && left; n++) {
      const part = parts[(turn + n) % parts.length]!;
      if (part.id === 'pocket') continue;
      const next = [slant(lamp.x - part.x - part.atX) / part.size, slant(part.y + part.atY - lamp.y + OVERHEAD) / part.size, LAMP_HIGH / part.size] as const;
      const moved = Math.abs(next[0] - part.lamp[0]) + Math.abs(next[1] - part.lamp[1]);
      if (moved < 3 && Math.abs(part.lifted - part.held) < 0.02) continue;
      part.lamp = next;
      part.held = part.lifted;
      hands[part.id]?.shine(next, part.lifted * 46);
      turn = (turn + n + 1) % parts.length;
      left--;
      n = -1;
    }
  }

  const heightOf = (marble: Marble) => (marble.air ? Math.sin((1 - marble.air / marble.long) * Math.PI) : 0);

  function rails(pen: CanvasRenderingContext2D) {
    const [floor, shelf, ...more] = layout.rails;
    const top = layout.top - R - 12;
    const foot = floor![3] + 8;
    const tube = (radius: number, colour: string) => {
      pen.strokeStyle = colour;
      pen.lineWidth = radius * 2;
      pen.lineCap = 'round';
      pen.beginPath();
      pen.moveTo(layout.liftX, top + R);
      pen.lineTo(layout.liftX, foot + 30);
      pen.stroke();
    };
    const [dx] = lean(layout.liftX, layout.height * 0.4, 0.8);
    cast(pen, ground.lift, layout.liftX + dx, layout.height * 0.5, 0.36);
    tube(R + 6, colours.ink);
    tube(R + 1.6, `color-mix(in srgb, ${colours.ink}, white 14%)`);
    pen.fillStyle = `color-mix(in srgb, ${colours.ink}, white 34%)`;
    const pitch = R * 2.6;
    const shift = (world.state.time * layout.rise * 0.5) % pitch;
    for (let y = foot - shift; y > top + R * 0.6; y -= pitch) pen.fillRect(layout.liftX - 3, y, 6, 2);

    pen.fillStyle = colours.ink;
    pen.beginPath();
    const left = -shiftX / scale - 10;
    const right = (wide - shiftX) / scale + 10;
    const level = (x: number) => floor![1] - 4 + ((x - floor![0]) / (floor![2] - floor![0])) * (floor![3] - floor![1]);
    pen.moveTo(left, level(left));
    pen.lineTo(layout.liftIn + 6, level(layout.liftIn + 6));
    pen.lineTo(layout.liftIn + 6, foot + 22);
    pen.lineTo(right, foot + 22);
    pen.lineTo(right, layout.height + 300);
    pen.lineTo(left, layout.height + 300);
    pen.fill();

    for (const rail of [shelf!, ...more]) {
      const [x1, y1, x2, y2, r] = rail;
      const [sx, sy] = lean((x1 + x2) / 2, (y1 + y2) / 2, 0.8);
      pen.lineCap = 'round';
      cast(pen, ground.rails.get(rail)!, (x1 + x2) / 2 + sx, (y1 + y2) / 2 + sy, 0.4);
      pen.strokeStyle = colours.ink;
      pen.lineWidth = r * 2;
      pen.beginPath();
      pen.moveTo(x1, y1);
      pen.lineTo(x2, y2);
      pen.stroke();
    }
  }

  function dotted(pen: CanvasRenderingContext2D, part: Moving, x: number, y: number) {
    pen.setLineDash([1, 8]);
    pen.lineCap = 'round';
    pen.lineWidth = 3;
    pen.strokeStyle = colours.ink;
    pen.beginPath();
    pen.roundRect(x - part.wide / 2 - 8, y - part.tall / 2 - 8, part.wide + 16, part.tall + 16, 16);
    pen.stroke();
    pen.setLineDash([]);
  }

  function draw(time: number) {
    if (!wide || !sprites.length) return;
    for (const pen of [low, high]) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, shiftX * ratio, shiftY * ratio);
    }
    rails(low);
    for (const part of parts) {
      const height = 1 + part.lifted * 2.6;
      if (part.id === 'pocket') {
        const [dx, dy] = lean(part.x, part.y, height);
        cast(low, part.near, part.x + dx, part.y + dy, 0.4 * (1 - part.lifted));
        if (part.lifted > 0.02) cast(low, part.far, part.x + dx, part.y + dy, 0.34 * part.lifted, 1 + part.lifted * 0.05);
      }
      if (part.path) {
        low.setLineDash([2, 10]);
        low.lineCap = 'round';
        low.lineWidth = 3.5;
        low.strokeStyle = colours.ink;
        low.beginPath();
        low.moveTo(part.x, part.y);
        low.lineTo(part.goalX, part.goalY);
        low.stroke();
        low.setLineDash([]);
      }
      const place = `translate3d(${(shiftX + (part.x - part.wide / 2) * scale).toFixed(2)}px, ${(shiftY + (part.y - part.tall / 2 + (part.id === 'pocket' ? part.hit * 2.4 : 0)) * scale).toFixed(2)}px, 0) scale(${(1 + part.lifted * 0.045).toFixed(4)})`;
      if (place !== part.place) part.wrapper.style.transform = part.place = place;
      const above = part.lifted > 0.1;
      if (above !== part.above) part.wrapper.style.zIndex = (part.above = above) ? '2' : '';
    }
    if (grip?.moved) dotted(low, grip.part, ...world.rest(grip.part, grip.part.x, grip.part.y));
    for (const marble of world.marbles) {
      if (marble.at === 'lift' || marble.ghost) {
        marbleAt(low, marble, 1, 0);
        continue;
      }
      const up = heightOf(marble);
      if (marble.behind) marbleAt(low, marble, 1, 0);
      else {
        const [dx, dy] = lean(marble.x, marble.y, 0.9 + up * 4);
        const down = seat(marble);
        cast(high, soft, marble.x + dx, marble.y + dy + down, 0.42 - up * 0.2, 1 + up * 0.8);
        marbleAt(high, marble, 1 + up * 0.3, down);
      }
    }
    shine();
    const [lx, ly] = toPage(lamp.x, lamp.y);
    root.toggleAttribute('data-hung', true);
    glow.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) scale(12)`;
    void time;
  }

  const partOf = (target: EventTarget | null) => {
    const id = (target as Element | null)?.closest<HTMLElement>('[data-part-id]')?.dataset.partId;
    return parts.find((part) => part.id === id) ?? null;
  };

  root.addEventListener('mousedown', (event) => {
    if ((event.target as Element).closest('[data-real]')) event.preventDefault();
  }, listen);
  root.addEventListener('pointerdown', (event) => {
    const part = partOf(event.target);
    if (!part || event.button !== 0 || (event.target as Element).closest('[data-real]')) return;
    const [x, y] = toWorld(event.clientX, event.clientY);
    grip = { part, dx: part.x - x, dy: part.y - y, fromX: event.clientX, fromY: event.clientY, moved: false, pointer: event.pointerId };
    part.wrapper.setPointerCapture(event.pointerId);
  }, listen);
  root.addEventListener('pointermove', (event) => {
    const [x, y] = toWorld(event.clientX, event.clientY);
    lamp.toX = x;
    lamp.toY = y;
    if (!grip) {
      const part = partOf(event.target);
      hands.umbrella?.point(part?.id === 'umbrella' && event.pointerType === 'mouse' ? event : null);
      return point(event.pointerType === 'mouse' ? (partOf(event.target)?.id ?? (tagged(event.target) ? hovered : null)) : hovered);
    }
    if (!grip.moved && Math.hypot(event.clientX - grip.fromX, event.clientY - grip.fromY) > TRUST) {
      grip.moved = true;
      grip.part.wrapper.toggleAttribute('data-held', true);
      hooks.point(null);
      hovered = null;
    }
    if (!grip.moved) return;
    const { part } = grip;
    const [beforeX, beforeY] = [part.x, part.y];
    [part.x, part.y] = world.clampTo(part, x + grip.dx, y + grip.dy);
    const [fast, pace] = [part.x - beforeX, Math.hypot(part.x - beforeX, part.y - beforeY)];
    if (part.id === 'umbrella') hands.umbrella?.shake(Math.min(20, pace * 0.5));
    else if (part.id === 'pull-cord') hands[part.id]?.push(-fast * 0.5);
    else if (part.id === 'jack-in-the-box') hands[part.id]?.knock(Math.min(8, pace * 0.2));
    else if (part.id === 'receipt-printer') hands[part.id]?.knock(Math.min(6, pace * 0.16));
  }, listen);
  const tagged = (target: EventTarget | null) => (target as Element | null)?.closest?.('[data-tag]') !== null;
  const drop = (event: PointerEvent) => {
    if (!grip) return;
    const { part, moved } = grip;
    part.wrapper.toggleAttribute('data-held', false);
    if (moved) {
      [part.goalX, part.goalY] = world.rest(part, part.x, part.y);
      part.path = 0;
      sound.knock(3);
      grip = null;
      settled(part);
      hooks.say(part.id, 'moved');
      return;
    }
    grip = null;
    if (event.type === 'pointerup') {
      use(part.id);
      if (event.pointerType !== 'mouse') {
        hovered = null;
        point(part.id);
      }
    }
  };
  root.addEventListener('pointerup', drop, listen);
  root.addEventListener('pointercancel', drop, listen);
  root.addEventListener('pointerleave', () => point(null), listen);
  root.addEventListener('focusin', (event) => {
    const part = partOf(event.target);
    if (part && (event.target as Element).matches(':focus-visible')) point(part.id);
  }, listen);
  root.addEventListener('focusout', (event) => {
    if (!partOf(event.relatedTarget) && !tagged(event.relatedTarget)) point(null);
  }, listen);
  root.addEventListener('keydown', (event) => {
    const part = partOf(event.target);
    if (!part || event.metaKey || event.ctrlKey || event.altKey) return;
    const ways: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const way = ways[event.key];
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) use(part.id);
    } else if (way) {
      event.preventDefault();
      for (let n = 1; n < 24; n++) {
        const spot = [part.goalX + way[0] * layout.peg * n, part.goalY + way[1] * layout.peg * n] as const;
        const [x, y] = world.clampTo(part, ...spot);
        const fits = Math.abs(x - spot[0]) < 1 && Math.abs(y - spot[1]) < 1;
        const free = world.free(part, ...spot);
        if (!fits && !(Math.abs(spot[0] - part.homeX) < 1 && Math.abs(spot[1] - part.homeY) < 1)) break;
        if (!free) continue;
        [part.goalX, part.goalY] = spot;
        sound.knock(2);
        settled(part);
        hooks.say(part.id, 'moved', event.key.slice(5).toLowerCase());
        return;
      }
      hooks.say(part.id, 'blocked');
    }
  }, listen);

  return {
    world,
    fit,
    dress,
    step,
    draw,
    use,
    bumps() {
      return world.marbles
        .filter((marble) => marble.at === 'run' && !marble.behind)
        .map((marble) => {
          const [x, y] = toPage(marble.x, marble.y);
          const up = heightOf(marble);
          return { x, y, radius: R * scale * (2.6 + up * 0.5), height: R * scale * (1.9 + up * 1.2) };
        });
    },
    lampOn(x: number, y: number) {
      [lamp.toX, lamp.toY] = toWorld(x, y);
    },
    lightAt: () => toPage(lamp.x, lamp.y),
    sleep(on: boolean) {
      asleep = on;
    },
    fold() {
      for (const canvas of [under, over]) canvas.width = canvas.height = 1;
    },
    unfold() {
      if (wide) fit(wide, tall, ratio);
    },
    putBack() {
      for (const part of parts) {
        if (Math.hypot(part.x - part.homeX, part.y - part.homeY) < 1) continue;
        [part.goalX, part.goalY] = [part.homeX, part.homeY];
        part.path = 1;
      }
      keep('');
      hooks.moved(false);
    },
    oneMarble() {
      const { finished } = world.state;
      for (let n = 0; n < 3000 && world.state.finished === finished; n++) {
        world.step();
        hear();
        share();
      }
      draw(0);
    },
    warmUp(steps: number) {
      world.settle(steps);
      share();
    },
    stop() {
      quit.abort();
    },
  };
}
