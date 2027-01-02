import { densityOf } from '../ui/density.ts';
import { assignNearest } from './assign.ts';
import { forgetLines, readGround, setOpening } from './ground.ts';
import { chance, clamp, type Ground, roundStrength, scatter } from './maths.ts';
import {
  cpuMover,
  type Gl,
  gpuMover,
  type Mover,
  program,
  type Scene,
  sceneArrays,
  type Seeds,
  startingState,
  TEXTURE_WIDTH,
} from './movers.ts';
import { drawFragment, drawVertex, MAX_POLES, MAX_RINGS } from './shaders.ts';

export const POLE_UNIT = 180;
const STRAND = (2 * Math.PI * POLE_UNIT) / 64;
const MARGIN = 28;
const FRAME = 1000 / 60;
const TEMPER = ['--ink', '--straw', '--bronze', '--plum', '--peacock', '--pale', '--sheen'];
const MEASURED_FRAMES = 40;
const SETTLING_FRAMES = 12;
const FRESH = 900;
const RESERVE = 96;

export type Pole = { element: Element; x?: number; y?: number; strength: number };
export type Magnet = { level: number; release(): void };
type MagnetState = {
  read: () => Pole[];
  level: number;
  shown: number;
  released: boolean;
  last: { x: number; y: number; strength: number }[];
};
type Form = { slivers: Int32Array; points: Float32Array; reserved: boolean };

export type Field = ReturnType<typeof createField>;

export function createField(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const quit = new AbortController();
  const listen = { signal: quit.signal, passive: true } as const;

  let gl: Gl | null = null;
  let mover: Mover | null = null;
  let draw: Awaited<ReturnType<typeof program>> | null = null;
  let onCpu = false;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let count = 0;
  let most = 0;
  let seeds: Seeds = { rows: 0, home: new Float32Array(), aim: new Float32Array() };
  let places = new Float32Array();
  let holder = new Uint8Array();

  let request = 0;
  let last = 0;
  let awakeUntil = 0;
  let sheetSince = -FRESH;
  let clearDirty = true;
  let cleared: HTMLElement[] = [];
  let trace = '';
  let started = 0;
  const intervals: number[] = [];
  let strain = 0;

  const magnets = new Set<MagnetState>();
  const forms = new Map<string, Form>();
  const pointer = { x: -999, y: -999, vx: 0, vy: 0, inside: false };
  const rings: { x: number; y: number; age: number; power: number }[] = [];
  const colours = new Float32Array(TEMPER.length * 3);
  const shown = new Float32Array(TEMPER.length * 3);

  const scene: Scene = {
    width: 0,
    height: 0,
    drift: 0,
    scroll: 0,
    scrollStep: 0,
    sheet: false,
    since: 9,
    strand: STRAND,
    poleCount: 0,
    grounds: [],
    presence: 0,
    ...sceneArrays(),
  };

  function readColours() {
    const style = getComputedStyle(root);
    TEMPER.forEach((name, index) => {
      const value = Number.parseInt(style.getPropertyValue(name).trim().slice(1), 16);
      colours[index * 3] = ((value >> 16) & 255) / 255;
      colours[index * 3 + 1] = ((value >> 8) & 255) / 255;
      colours[index * 3 + 2] = (value & 255) / 255;
    });
  }

  function chooseCounts() {
    const area = width * height;
    const phone = coarse.matches && Math.min(width, height) < 760;
    const strong = (navigator.hardwareConcurrency ?? 4) > 4;
    most = phone ? 7000 : Math.round(Math.min(strong ? 60000 : 24000, area / 25));
    count = phone ? 7000 : Math.round(Math.min(24000, area / 54));
    if (onCpu) {
      most = Math.round(count / 4);
      count = most;
    }
  }

  function seed() {
    const rows = Math.ceil(most / TEXTURE_WIDTH);
    const home = new Float32Array(rows * TEXTURE_WIDTH * 4);
    for (let i = 0; i < home.length / 4; i++) {
      const [x, y] = scatter(i);
      home[i * 4] = (x + (chance(i, 1) - 0.5) * 0.006 + 1) % 1;
      home[i * 4 + 1] = (y + (chance(i, 2) - 0.5) * 0.009 + 1) % 1;
      home[i * 4 + 2] = chance(i, 3);
      home[i * 4 + 3] = chance(i, 4);
    }
    seeds = { rows, home, aim: new Float32Array(home.length) };
    holder = new Uint8Array(home.length / 4);
  }

  function place() {
    places = new Float32Array((seeds.home.length / 4) * 2);
    const spread = scene.sheet || fresh();
    for (let i = 0; i < places.length / 2; i++) {
      places[i * 2] = seeds.home[i * 4]! * (width + 2 * MARGIN) - MARGIN;
      places[i * 2 + 1] = spread
        ? seeds.home[i * 4 + 1]! * (height + 2 * MARGIN) - MARGIN
        : height + 36 + seeds.home[i * 4 + 3]! * 180;
    }
  }

  const fresh = () => mover !== null && performance.now() - sheetSince < FRESH;

  function fit() {
    width = root.clientWidth;
    height = window.innerHeight;
    ratio = densityOf(width, height);
    scene.width = width;
    scene.height = height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    place();
  }

  async function begin() {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    root.toggleAttribute('data-no-field', !gl);
    if (!gl) return;
    width = root.clientWidth;
    height = window.innerHeight;
    onCpu = !gl.getExtension('EXT_color_buffer_float') || root.dataset.field === 'cpu';
    chooseCounts();
    seed();
    fit();
    draw = await program(gl, drawVertex, drawFragment);
    if (quit.signal.aborted || gl.isContextLost()) return;
    try {
      mover = onCpu ? cpuMover(gl, seeds, width, height) : await gpuMover(gl, seeds, width, height);
    } catch {
      onCpu = true;
      chooseCounts();
      seed();
      fit();
      mover = cpuMover(gl, seeds, width, height);
    }
    if (quit.signal.aborted || gl.isContextLost()) return;
    sheetSince = -FRESH;
    readColours();
    shown.set(colours);
    for (const [key, form] of [...forms]) {
      forms.delete(key);
      shape(key, form.points, form.reserved);
    }
    started = performance.now();
    intervals.length = 0;
    canvas.dataset.mover = onCpu ? 'cpu' : 'gpu';
    canvas.dataset.slivers = String(count);
    wake();
  }

  function readPoles(step: number) {
    let index = 0;
    for (const magnet of magnets) {
      const goal = magnet.released ? 0 : magnet.level;
      magnet.shown = calm.matches ? goal : magnet.shown + (goal - magnet.shown) * (1 - 0.86 ** step);
      if (magnet.released && magnet.shown < 0.01) {
        magnets.delete(magnet);
        continue;
      }
      if (!magnet.released && goal > 0) {
        const boxes = new Map<Element, DOMRect>();
        magnet.last = magnet.read().map((pole) => {
          let box = boxes.get(pole.element);
          if (!box) boxes.set(pole.element, (box = pole.element.getBoundingClientRect()));
          return {
            x: box.left + box.width * (pole.x ?? 0.5),
            y: box.top + box.height * (pole.y ?? 0.5),
            strength: pole.strength,
          };
        });
      }
      for (const pole of magnet.last) {
        if (index >= MAX_POLES) break;
        scene.poles.set([pole.x, pole.y, roundStrength(pole.strength * magnet.shown, POLE_UNIT), 0], index * 4);
        index++;
      }
    }
    scene.poleCount = index;
  }

  function readPage(step: number) {
    if (clearDirty) {
      cleared = [...document.querySelectorAll<HTMLElement>('[data-clear], [data-clear-text]')];
      clearDirty = false;
    }
    const scroll = window.scrollY;
    scene.scrollStep = scroll - scene.scroll;
    scene.scroll = scroll;
    readPoles(step);
    scene.grounds = scene.sheet ? readGround(cleared, width, height) : [];
    const now = signature(scene.grounds);
    const changed = now !== trace;
    trace = now;
    return changed;
  }

  function signature(grounds: Ground[]) {
    let text = '';
    for (let i = 0; i < scene.poleCount * 4; i++) text += `${Math.round(scene.poles[i]! * 2)},`;
    for (const ground of grounds) {
      text += `${Math.round(ground.x * 2)},${Math.round(ground.y * 2)},${Math.round(ground.halfWidth * 2)};`;
    }
    return `${text}${scene.scroll}`;
  }

  function moveInputs(step: number, now: number) {
    const still = clamp((awakeUntil - now) / 1800, 0, 1);
    scene.drift += (step / 60) * still;
    scene.since = (now - sheetSince) / 1000;
    const wanted = pointer.inside && scene.sheet && !calm.matches ? 1 : 0;
    scene.presence += (wanted - scene.presence) * (1 - 0.85 ** step);
    scene.pointer.set([pointer.x, pointer.y, pointer.vx, pointer.vy]);
    pointer.vx *= 0.82 ** step;
    pointer.vy *= 0.82 ** step;
    for (let i = 0; i < MAX_RINGS; i++) {
      const ring = rings[i];
      scene.rings.set(ring ? [ring.x, ring.y, ring.age * 15, ring.power * Math.exp(-ring.age * 0.032)] : [0, 0, 0, 0], i * 4);
      if (ring) ring.age += step;
    }
    while (rings[0] && rings[0].age > 130) rings.shift();
  }

  function paint(step: number) {
    if (!gl || !draw || !mover) return;
    for (let i = 0; i < colours.length; i++) {
      shown[i] = calm.matches ? colours[i]! : shown[i]! + (colours[i]! - shown[i]!) * (1 - 0.78 ** step);
    }
    gl.useProgram(draw.made);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    [mover.body, mover.spin, mover.home].forEach((source, unit) => {
      gl!.activeTexture(gl!.TEXTURE0 + unit);
      gl!.bindTexture(gl!.TEXTURE_2D, source);
    });
    ['uBody', 'uSpin', 'uHome'].forEach((name, unit) => gl!.uniform1i(draw!.at(name), unit));
    gl.uniform2f(draw.at('uSize'), width, height);
    gl.uniform1f(draw.at('uRatio'), ratio);
    gl.uniform1f(draw.at('uSizing'), width < 760 ? 0.84 : 1);
    gl.uniform1f(draw.at('uCover'), root.dataset.ground === 'night' ? 0.84 : 1);
    gl.uniform3fv(draw.at('uTemper'), shown.subarray(0, 18));
    gl.uniform3fv(draw.at('uSheen'), shown.subarray(18, 21));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  function settle() {
    request = 0;
    if (!mover || !gl) return;
    readPage(1);
    const now = performance.now();
    moveInputs(1, now);
    scene.since = 9;
    for (let i = 0; i < 220; i++) {
      mover.step(scene, i < 170 ? 2 : 1, count);
      scene.scrollStep = 0;
    }
    paint(1);
    canvas.dataset.state = 'still';
  }

  function tune(interval: number) {
    if (onCpu || performance.now() - started < SETTLING_FRAMES * FRAME) return;
    if (intervals.length < MEASURED_FRAMES) {
      intervals.push(interval);
      if (intervals.length < MEASURED_FRAMES) return;
      const sorted = [...intervals].sort((a, b) => a - b);
      const slow = sorted[Math.floor(sorted.length * 0.85)]!;
      if (slow < 19) count = most;
      else if (slow > 24) count = Math.round(count * 0.55);
    } else {
      strain = interval > 21 && interval < 120 ? strain + 1 : Math.max(0, strain - 0.34);
      if (strain < 26) return;
      strain = 0;
      count = Math.max(3000, Math.round(count * 0.72));
      most = count;
    }
    canvas.dataset.slivers = String(count);
  }

  function frame(now: number) {
    request = 0;
    if (!mover || !gl || document.hidden) return;
    const interval = last ? now - last : FRAME;
    last = now;
    tune(interval);
    const step = clamp(interval / FRAME, 0.2, 3);
    if (readPage(step)) awakeUntil = Math.max(awakeUntil, now + 2600);
    moveInputs(step, now);
    const parts = step > 1.4 ? 2 : 1;
    for (let part = 0; part < parts; part++) {
      mover.step(scene, step / parts, count);
      scene.scrollStep = 0;
    }
    paint(step);
    if (now < awakeUntil) request = requestAnimationFrame(frame);
    else {
      last = 0;
      canvas.dataset.state = 'asleep';
    }
  }

  function wake(time = 4200) {
    awakeUntil = Math.max(awakeUntil, performance.now() + time);
    if (request || !mover) return;
    canvas.dataset.state = 'awake';
    request = requestAnimationFrame(calm.matches ? settle : frame);
  }

  function shape(key: string, points: Float32Array, reserved = false) {
    const size = points.length / 4;
    let form = forms.get(key);
    if (!form || form.slivers.length !== size) {
      dissolve(key);
      const slivers = !mover
        ? new Int32Array(size).fill(-1)
        : reserved
          ? Int32Array.from({ length: size }, (_, index) => index)
          : assignNearest(points, 4, places.subarray(0, count * 2), 2, (sliver) => sliver >= RESERVE && !holder[sliver]);
      form = { slivers, points, reserved };
      forms.set(key, form);
    }
    form.points = points;
    let first = Infinity;
    let final = -1;
    form.slivers.forEach((sliver, index) => {
      if (sliver < 0) return;
      holder[sliver] = 1;
      seeds.aim.set(points.subarray(index * 4, index * 4 + 4), sliver * 4);
      const row = Math.floor(sliver / TEXTURE_WIDTH);
      first = Math.min(first, row);
      final = Math.max(final, row);
    });
    if (final >= 0) mover?.aimChanged(first, final);
    wake();
  }

  function dissolve(key: string) {
    const form = forms.get(key);
    if (!form) return;
    forms.delete(key);
    let first = Infinity;
    let final = -1;
    for (const sliver of form.slivers) {
      if (sliver < 0) continue;
      holder[sliver] = 0;
      seeds.aim[sliver * 4 + 3] = 0;
      const row = Math.floor(sliver / TEXTURE_WIDTH);
      first = Math.min(first, row);
      final = Math.max(final, row);
    }
    if (final >= 0) mover?.aimChanged(first, final);
    wake();
  }

  function setSheet(on: boolean) {
    if (scene.sheet === on) return;
    scene.sheet = on;
    root.toggleAttribute('data-sheet', on);
    sheetSince = performance.now();
    place();
    if (!on) setTimeout(place, FRESH + 20);
    wake();
  }

  function magnet(read: () => Pole[], level = 1): Magnet {
    const state: MagnetState = { read, level, shown: 0, released: false, last: [] };
    magnets.add(state);
    wake();
    return {
      get level() {
        return state.level;
      },
      set level(value) {
        state.level = value;
        wake();
      },
      release() {
        state.released = true;
        wake();
      },
    };
  }

  function ring(x: number, y: number, power = 1) {
    if (calm.matches) return;
    rings.push({ x, y, age: 0, power });
    if (rings.length > MAX_RINGS) rings.shift();
    wake();
  }

  function resize() {
    if (root.clientWidth === width && window.innerHeight === height) return;
    if (root.clientWidth === width && Math.abs(window.innerHeight - height) < 90 && coarse.matches) return;
    fit();
    forgetLines(cleared);
    wake();
  }

  const changes = new MutationObserver(() => {
    clearDirty = true;
    wake(900);
  });
  changes.observe(document.body, { childList: true, subtree: true });
  const ground = new MutationObserver(() => {
    readColours();
    wake(900);
  });
  ground.observe(root, { attributes: true, attributeFilter: ['data-ground'] });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch' && !event.isPrimary) return;
      if (pointer.inside) {
        pointer.vx = clamp(event.clientX - pointer.x, -42, 42);
        pointer.vy = clamp(event.clientY - pointer.y, -42, 42);
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
      if (scene.sheet) wake(2600);
    },
    listen,
  );
  const leave = () => {
    pointer.inside = false;
    if (scene.sheet) wake(1200);
  };
  document.documentElement.addEventListener('pointerleave', leave, listen);
  window.addEventListener('pointerup', (event) => event.pointerType === 'touch' && leave(), listen);
  window.addEventListener('pointercancel', leave, listen);
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'scroll', 'focusin', 'click'] as const) {
    window.addEventListener(type, () => wake(1200), listen);
  }
  window.addEventListener('resize', resize, listen);
  document.addEventListener('visibilitychange', () => {
    last = 0;
    if (!document.hidden) wake(600);
  }, listen);
  calm.addEventListener('change', () => wake(), listen);
  document.fonts.ready.then(() => {
    forgetLines(cleared);
    wake(900);
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(request);
    request = 0;
    mover = null;
    root.toggleAttribute('data-no-field', true);
  }, { signal: quit.signal });
  canvas.addEventListener('webglcontextrestored', () => void begin(), listen);

  return {
    begin,
    wake,
    shape,
    dissolve,
    magnet,
    ring,
    setSheet,
    raise: (on: boolean) => canvas.toggleAttribute('data-raised', on),
    open: (element: Element, value: number) => {
      setOpening(element, value);
      wake(900);
    },
    get calm() {
      return calm.matches;
    },
    get fresh() {
      return fresh();
    },
    get working() {
      return mover !== null;
    },
    dispose() {
      quit.abort();
      cancelAnimationFrame(request);
      changes.disconnect();
      ground.disconnect();
      mover?.dispose();
      if (draw) gl?.deleteProgram(draw.made);
      mover = null;
    },
  };
}
