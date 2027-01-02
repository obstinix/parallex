import { found, keep, written } from './address.ts';
import type { Layout, PartId } from './layout.ts';
import { type Live, STEPS } from './live.ts';
import { type Shade, capsules, cast, shadeOf } from './shadow.ts';
import type { Sound } from './sound.ts';
import { createWorld, type Marble, type Piece } from './world.ts';

type Moving = Piece & { goalX: number; goalY: number; speedX: number; speedY: number; near: Shade; far: Shade; wrapper: HTMLElement; path: number; place: string; felt: string; above: boolean };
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

export function createRun(root: HTMLElement, layout: Layout, hooks: Hooks) {
  const { live, sound } = hooks;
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
  let swung = '';
  let asleep = false;

  for (const part of parts) {
    const { solid, wide: w, tall: t, id } = part;
    const shape = (pen: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
      if (id === 'bell') {
        pen.fill(new Path2D('M-10-34h20l26 74h-72Z'));
        pen.fillRect(-2, -58, 4, 26);
        pen.beginPath();
        pen.arc(0, 50, 9, 0, 7);
        pen.fill();
      } else if (id === 'count') {
        const g = t * 0.92;
        for (const n of [-1, 0, 1]) pen.fillRect(n * w * 0.285 - w * 0.13, -g / 2, w * 0.26, g);
      } else if (id === 'pocket') {
        pen.scale(w / 176, w / 176);
        pen.fill(new Path2D('M-80-58Q0-46 80-58L72 26Q70 38 60 44L8 64q-8 3-16 0l-52-20q-10-6-12-18Z'));
      } else if (id === 'toast') {
        pen.beginPath();
        pen.roundRect(-w / 2, t * 0.03, w, t * 0.47, [26, 26, 10, 10]);
        pen.fill();
      } else if (id === 'check') {
        capsules(solid)(pen);
        pen.beginPath();
        pen.roundRect(-w / 2 + 8, -8, 40, 40, 10);
        pen.fill();
      } else if (id === 'progress') {
        capsules(solid)(pen);
        pen.rotate((part.tilt * Math.PI) / 180);
        pen.beginPath();
        pen.roundRect(-w / 2, -t / 2, w, t, 15);
        pen.fill();
      } else if (id === 'tabs') {
        pen.rotate((part.tilt * Math.PI) / 180);
        pen.beginPath();
        pen.roundRect(-w / 2, -t / 2 + 36, w, t - 36, 14);
        pen.fill();
      } else capsules(solid)(pen);
    };
    const blur = R * 0.62;
    const slope = Math.abs(Math.sin((part.tilt * Math.PI) / 180)) * w;
    Object.assign(part, {
      goalX: part.x,
      goalY: part.y,
      speedX: 0,
      speedY: 0,
      path: 0,
      near: shadeOf(w * 1.2, t * 1.2 + slope, blur, shape as never),
      far: shadeOf(w * 1.2, t * 1.2 + slope, blur * 2.3, shape as never),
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

  function touchTab(index: number) {
    root.querySelectorAll<HTMLElement>('[data-part-id="tabs"] [role="tab"]')[index]?.click();
  }

  function warm(x: number, y: number) {
    const button = root.querySelector<HTMLElement>('[data-part-id="send"] button');
    if (!button) return;
    const box = root.getBoundingClientRect();
    const [px, py] = toPage(x, y);
    button.dispatchEvent(new PointerEvent('pointerdown', { clientX: box.left + px, clientY: box.top + py, bubbles: false, button: 0 }));
  }

  function use(id: PartId, x?: number, y?: number) {
    const part = parts.find((each) => each.id === id)!;
    const { state } = world;
    const share = x === undefined ? null : (x - part.x) / part.wide + 0.5;
    part.hit = 1;
    if (id === 'switch') {
      state.on = !state.on;
      sound.tick();
    } else if (id === 'volume') state.volume = share === null ? (state.volume >= 95 ? 0 : state.volume + 10) : Math.max(0, Math.min(100, (share - 0.05) * 111));
    else if (id === 'bell') {
      state.bellSpeed += 0.11;
      sound.bell();
    } else if (id === 'tabs') {
      state.tab = share === null ? (state.tab + 1) % 4 : Math.max(0, Math.min(3, Math.floor((share - 0.06) * 4.9)));
      sound.tab(state.tab);
    } else if (id === 'dial') {
      state.dialSpeed += 6;
      sound.dial(4);
    } else if (id === 'progress') state.progress = 0;
    else if (id === 'check') {
      state.checked = !state.checked;
      sound.tick();
    } else if (id === 'rating') {
      state.rating = share === null ? (state.rating % 5) + 1 : Math.max(1, Math.min(5, Math.ceil(share * 5)));
      sound.star(state.rating - 1);
    } else if (id === 'toast') {
      const number = state.count;
      live.set('toasts', [...live.get('toasts'), { id: `u${performance.now()}`, text: number ? `${number} so far` : 'None yet' }].slice(-3));
    } else if (id === 'send') {
      warm(x ?? part.x, y ?? part.y);
      sound.send();
      world.press();
    }
    share_();
    hooks.say(id, 'used');
  }

  function share_() {
    const { state } = world;
    live.set('on', state.on);
    live.set('volume', Math.round(state.volume * 4) / 4);
    live.set('progress', Math.min(STEPS, Math.round(state.progress * STEPS * 1.02)));
    live.set('dial', Math.round(state.dial * 2) / 2);
    live.set('count', state.count);
    live.set('checked', state.checked);
    live.set('rating', state.rating);
    if (live.get('tab') !== state.tab) {
      live.set('tab', state.tab);
      touchTab(state.tab);
    }
    sound.loudness(state.volume / 100);
  }

  function hear() {
    for (const event of world.hear()) {
      if (event.kind === 'knock') sound.glass(event.power);
      else if (event.kind === 'throw') {
        warm(event.x, event.y + R);
        sound.send();
      } else if (event.kind === 'land') {
        sound.land();
        const { count } = world.state;
        if (count % 3 === 1) live.set('toasts', [...live.get('toasts'), { id: `m${count}`, text: `Marble ${count} has landed` }].slice(-3));
      } else if (event.kind === 'hit') {
        if (event.part === 'bell') sound.bell();
        else if (event.part === 'tabs' && event.index >= 10) sound.tab(event.index - 10);
        else if (event.part === 'rating' && event.index >= 20) sound.star(event.index - 20);
        else if (event.part === 'dial') sound.dial(event.power);
        else if (event.part === 'check' && event.power === 3) sound.tick();
        else if (event.power > 1.4) sound.knock(event.power);
      }
    }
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

  function step(quiet = false) {
    if (asleep) return;
    carry();
    if (!calm.matches) world.step();
    hear();
    if (!quiet) share_();
    lamp.x += (lamp.toX - lamp.x) * 0.035;
    lamp.y += (lamp.toY - lamp.y) * 0.035;
  }

  const lean = (x: number, y: number, height: number) =>
    [(x - lamp.x) * 0.034 * height * (layout.width / 1440 + 0.2), (y - lamp.y) * 0.02 * height + R * 0.62 * height] as const;

  function marbleAt(pen: CanvasRenderingContext2D, marble: Marble, size: number, rise: number) {
    const { swirl, gloss } = sprites[marble.colour]!;
    const half = (R + 1) * size;
    pen.save();
    pen.translate(marble.x, marble.y - rise);
    pen.save();
    pen.rotate(marble.turn);
    pen.drawImage(swirl, -half, -half, half * 2, half * 2);
    pen.restore();
    pen.drawImage(gloss, -half, -half, half * 2, half * 2);
    pen.restore();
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
      const [dx, dy] = lean(part.x, part.y, height);
      cast(low, part.near, part.x + dx, part.y + dy, 0.4 * (1 - part.lifted));
      if (part.lifted > 0.02) cast(low, part.far, part.x + dx, part.y + dy, 0.34 * part.lifted, 1 + part.lifted * 0.05);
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
      const place = `translate3d(${(shiftX + (part.x - part.wide / 2) * scale).toFixed(2)}px, ${(shiftY + (part.y - part.tall / 2 + part.hit * 2.4) * scale).toFixed(2)}px, 0) rotate(${part.tilt}deg) scale(${(1 + part.lifted * 0.045).toFixed(4)})`;
      const hit = part.hit < 0.02 ? '0' : part.hit.toFixed(2);
      if (place !== part.place) part.wrapper.style.transform = part.place = place;
      if (hit !== part.felt) part.wrapper.style.setProperty('--hit', (part.felt = hit));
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
        cast(up > 0.05 ? high : low, soft, marble.x + dx, marble.y + dy, 0.42 - up * 0.2, 1 + up * 0.8);
        marbleAt(high, marble, 1 + up * 0.55, 0);
      }
    }
    const bell = parts.find(({ id }) => id === 'bell');
    if (bell) {
      const swing = `${(-world.state.bell).toFixed(3)},${(world.state.bellSpeed * -90).toFixed(1)}`;
      if (swing !== swung) {
        swung = swing;
        bell.wrapper.style.setProperty('--swing', swing.split(',')[0]!);
        bell.wrapper.style.setProperty('--clap', swing.split(',')[1]!);
      }
      if (bell.hit > 0.08) {
        high.strokeStyle = colours.ink;
        high.globalAlpha = Math.min(1, bell.hit * 1.3);
        high.lineWidth = 3;
        high.lineCap = 'round';
        for (const side of [0, Math.PI]) {
          for (const far of [46, 58]) {
            high.beginPath();
            high.arc(bell.x, bell.y + 10, far + (1 - bell.hit) * 10, side - 0.42, side + 0.42);
            high.stroke();
          }
        }
        high.globalAlpha = 1;
      }
    }
    const send = parts.find(({ id }) => id === 'send');
    if (send && send.hit > 0.06) {
      high.strokeStyle = colours.marbles[0]!;
      high.globalAlpha = send.hit * 0.6;
      high.lineWidth = 3;
      const grow = (1 - send.hit) * 34 + 6;
      high.beginPath();
      high.roundRect(send.x - send.wide / 2 - grow, send.y - send.tall / 2 - grow, send.wide + grow * 2, send.tall + grow * 2, send.tall / 2 + grow);
      high.stroke();
      high.globalAlpha = 1;
    }
    const [lx, ly] = toPage(lamp.x, lamp.y);
    root.toggleAttribute('data-hung', true);
    glow.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
    void time;
  }

  const partOf = (target: EventTarget | null) => {
    const id = (target as Element | null)?.closest<HTMLElement>('[data-part-id]')?.dataset.partId;
    return parts.find((part) => part.id === id) ?? null;
  };

  root.addEventListener('pointerdown', (event) => {
    const part = partOf(event.target);
    if (!part || event.button !== 0) return;
    const [x, y] = toWorld(event.clientX, event.clientY);
    grip = { part, dx: part.x - x, dy: part.y - y, fromX: event.clientX, fromY: event.clientY, moved: false, pointer: event.pointerId };
    part.wrapper.setPointerCapture(event.pointerId);
  }, listen);
  root.addEventListener('pointermove', (event) => {
    const [x, y] = toWorld(event.clientX, event.clientY);
    lamp.toX = x;
    lamp.toY = y;
    if (!grip) return point(event.pointerType === 'mouse' ? (partOf(event.target)?.id ?? (tagged(event.target) ? hovered : null)) : hovered);
    if (!grip.moved && Math.hypot(event.clientX - grip.fromX, event.clientY - grip.fromY) > TRUST) {
      grip.moved = true;
      grip.part.wrapper.toggleAttribute('data-held', true);
      hooks.point(null);
      hovered = null;
    }
    if (!grip.moved) return;
    [grip.part.x, grip.part.y] = world.clampTo(grip.part, x + grip.dx, y + grip.dy);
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
      use(part.id, ...toWorld(event.clientX, event.clientY));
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
      world.settle(layout.gap);
      share_();
      draw(0);
    },
    warmUp(steps: number) {
      world.settle(steps);
      share_();
    },
    stop() {
      quit.abort();
    },
  };
}
