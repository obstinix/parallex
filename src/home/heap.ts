import type { Shape } from '@/forge/needles.ts';

type Grain = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; homeX: number; homeY: number; homeTurn: number; long: number; thread: boolean; called: boolean; warm: number; bend: number };
export type Dyes = { ink: string; temper: string[]; threads: string[] };
export type Heap = ReturnType<typeof createHeap>;

const REACH = 46;

export function createHeap(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false };
  let [width, height, ratio] = [0, 0, 1];
  let shape: Shape = { ratio: 1, marks: [] };
  let grains: Grain[] = [];
  let [share, threads] = [1, 0];
  let dyes: Dyes = { ink: '#000', temper: [], threads: [] };
  let level = false;
  let broom: number | null = null;
  let tilt: [number, number] = [0, 0];
  let frame = 0;
  let last = 0;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 83.7 + 9.2) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function places() {
    const count = shape.marks.length / 3;
    const size = Math.min((width * 0.98) / shape.ratio, height * 0.9) * share;
    return Array.from({ length: count }, (_, n) => ({ x: width / 2 + shape.marks[n * 3]! * size, y: height - size * 0.5 - 6 + shape.marks[n * 3 + 1]! * size, turn: shape.marks[n * 3 + 2]! }));
  }

  function home(grain: Grain, n: number, spots: ReturnType<typeof places>) {
    if (level || n >= spots.length) {
      grain.homeX = ((n * 0.754877) % 1) * width;
      grain.homeY = height - 5 - chance(n) ** 1.6 * Math.min(34, 6 + grains.length * 0.012);
      grain.homeTurn = (chance(n + 0.4) - 0.5) * 0.9;
    } else {
      const spot = spots[n]!;
      [grain.homeX, grain.homeY, grain.homeTurn] = [spot.x, spot.y, spot.turn + (grain.thread ? chance(n) : 0)];
    }
  }

  function fill() {
    const spots = places();
    const many = spots.length;
    while (grains.length < many) {
      const n = grains.length;
      const thread = n % Math.max(2, Math.round(many / Math.max(1, threads))) === 0 && grains.filter((grain) => grain.thread).length < threads;
      grains.push({ x: 0, y: 0, vx: 0, vy: 0, turn: 0, spin: 0, homeX: 0, homeY: 0, homeTurn: 0, long: thread ? 22 + chance(n) * 30 : 8 + chance(n) * 7, thread, called: false, warm: 0, bend: (chance(n + 0.7) - 0.5) * 26 });
      const grain = grains[n]!;
      home(grain, n, spots);
      [grain.x, grain.y, grain.turn] = [grain.homeX, grain.homeY, grain.homeTurn];
    }
  }

  function step(s: number) {
    let busy = broom !== null;
    if (broom !== null) {
      broom += s * width * 0.9;
      if (broom > width + 120) broom = null;
    }
    for (const grain of grains) {
      if (broom !== null && !grain.called && grain.homeX < broom) grain.called = true;
      if (pointer.on) {
        const [dx, dy] = [grain.x - pointer.x, grain.y - pointer.y];
        const far = Math.hypot(dx, dy);
        const speed = Math.hypot(pointer.vx, pointer.vy);
        if (far < REACH && speed > 20) {
          const near = 1 - far / REACH;
          grain.vx += (pointer.vx * 0.5 + (dx / (far || 1)) * speed * 0.5) * near * s * 16;
          grain.vy += (pointer.vy * 0.5 + (dy / (far || 1)) * speed * 0.5) * near * s * 16;
          grain.spin += (chance(grain.long + grain.x) - 0.5) * speed * near * s * 3;
          grain.called = false;
        }
      }
      if (grain.called) {
        grain.vx += ((grain.homeX - grain.x) * 46 - grain.vx * 11) * s;
        grain.vy += ((grain.homeY - grain.y) * 46 - grain.vy * 11) * s;
        let off = grain.homeTurn - grain.turn;
        off -= Math.round(off / Math.PI) * Math.PI;
        grain.spin += (off * 50 - grain.spin * 9) * s;
        if (Math.hypot(grain.homeX - grain.x, grain.homeY - grain.y) < 0.4 && Math.hypot(grain.vx, grain.vy) < 3) grain.called = false;
      } else {
        grain.vx += tilt[0] * 900 * s;
        grain.vy += tilt[1] * 900 * s;
        const rub = Math.exp(-6.5 * s);
        grain.vx *= rub;
        grain.vy *= rub;
        grain.spin *= rub;
      }
      const fast = Math.hypot(grain.vx, grain.vy);
      grain.warm = Math.min(1, grain.warm + fast * s * 0.006) * Math.exp(-0.9 * s);
      if (fast < 1.5 && !grain.called) [grain.vx, grain.vy] = [0, 0];
      else busy = true;
      if (grain.warm > 0.02) busy = true;
      grain.x = Math.max(3, Math.min(width - 3, grain.x + grain.vx * s));
      grain.y = Math.max(3, Math.min(height - 4, grain.y + grain.vy * s));
      grain.turn += grain.spin * s;
    }
    return busy;
  }

  function draw() {
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.lineCap = 'round';
    const steps = [dyes.ink, ...dyes.temper];
    const lines = steps.map(() => new Path2D());
    const yarns = dyes.threads.map(() => new Path2D());
    grains.forEach(({ x, y, turn, long, thread, warm, bend }, n) => {
      const [dx, dy] = [(Math.cos(turn) * long) / 2, (Math.sin(turn) * long) / 2];
      const path = thread ? yarns[n % yarns.length]! : lines[Math.min(steps.length - 1, Math.floor(warm * steps.length))]!;
      path.moveTo(x - dx, y - dy);
      if (thread) path.bezierCurveTo(x - dx / 3 - dy * 0.1 * bend * 0.3, y - dy / 3 + bend, x + dx / 3, y + dy / 3 - bend, x + dx, y + dy);
      else path.lineTo(x + dx, y + dy);
    });
    lines.forEach((path, n) => {
      pen.strokeStyle = steps[n]!;
      pen.lineWidth = 2.1;
      pen.stroke(path);
    });
    yarns.forEach((path, n) => {
      pen.strokeStyle = dyes.threads[n]!;
      pen.lineWidth = 2;
      pen.stroke(path);
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const busy = step(seconds);
    pointer.vx *= 0.7;
    pointer.vy *= 0.7;
    draw();
    frame = busy || tilt[0] || tilt[1] || (pointer.on && Math.hypot(pointer.vx, pointer.vy) > 20) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !width) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const point = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    if (pointer.on) Object.assign(pointer, { vx: pointer.vx * 0.4 + (x - pointer.x) * 40, vy: pointer.vy * 0.4 + (y - pointer.y) * 40 });
    Object.assign(pointer, { x, y, on: true });
    wake();
  };
  canvas.addEventListener('pointermove', point, listen);
  canvas.addEventListener('pointerdown', point, listen);
  for (const type of ['pointerleave', 'pointerup', 'pointercancel'] as const) {
    canvas.addEventListener(type, (event) => {
      if (type === 'pointerup' && event.pointerType === 'mouse') return;
      pointer.on = false;
    }, listen);
  }

  function call() {
    const spots = places();
    grains.forEach((grain, n) => {
      home(grain, n, spots);
      grain.called = false;
      if (calm.matches) Object.assign(grain, { x: grain.homeX, y: grain.homeY, turn: grain.homeTurn, vx: 0, vy: 0, warm: 0 });
    });
    if (calm.matches) return draw();
    broom = -60;
    wake();
  }

  const resized = new ResizeObserver(() => {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    [width, height, ratio] = [canvas.clientWidth, canvas.clientHeight, Math.min(2, devicePixelRatio || 1)];
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    grains = [];
    fill();
    draw();
  });
  resized.observe(canvas);

  return {
    pour(next: Shape, size: number, yarn: number) {
      [shape, share, threads] = [next, size, yarn];
      grains = [];
      if (!width) return;
      fill();
      draw();
    },
    wear(next: Dyes) {
      dyes = next;
      if (width) draw();
    },
    sweep(flat: boolean) {
      level = flat;
      call();
    },
    lean(x: number, y: number) {
      tilt = [x, y];
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}
