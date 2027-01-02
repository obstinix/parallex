'use client';

import { useEffect, useRef, useState } from 'react';

export function Turntable({
  label,
  model,
  start = -28,
  tilt = 17,
  friction = 2.1,
  grip = 0.42,
  size = 2.1,
  ticks = 72,
}: TurntableProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ tilt, friction, grip, size });
  const table = useRef<ReturnType<typeof createTable>>(null);
  const [angle, setAngle] = useState(start);

  useEffect(() => {
    live.current = { tilt, friction, grip, size };
    table.current?.wake();
  }, [tilt, friction, grip, size]);

  useEffect(() => {
    const made = createTable(root.current!, model, () => live.current, start, ticks, setAngle);
    table.current = made;
    return () => made.stop();
  }, [model, start, ticks]);

  return (
    <div
      ref={root}
      className="turntable"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={angle}
      aria-valuetext={`Turned ${angle} degrees`}
    >
      <style href="turntable" precedence="component">{css}</style>
      <canvas />
    </div>
  );
}

export type TurntableProps = {
  label: string;
  model: (make: Maker) => void;
  start?: number;
  tilt?: number;
  friction?: number;
  grip?: number;
  size?: number;
  ticks?: number;
};

type Settings = { tilt: number; friction: number; grip: number; size: number };

export type Spot = [number, number, number];
export type Look = { colour: string; shine?: number; alpha?: number; kind?: 'ink' | 'lamp'; smooth?: boolean; knurl?: number };
export type Ring = [radius: number, height: number, colour?: string, alpha?: number];
export type Maker = ReturnType<typeof createMaker>;

const rgb = (hex: string) => [1, 3, 5].map((at) => (Number.parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);

function createMaker() {
  const solid: number[] = [];
  const clear: number[] = [];
  const bounds: [number, number][] = [];

  function face(spots: Spot[], look: Look, normals?: Spot[], colours?: number[][], alphas?: number[]) {
    const [a, b, c] = spots as [Spot, Spot, Spot];
    const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]] as [Spot, Spot];
    const flat: Spot = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const long = Math.hypot(...flat) || 1;
    const own = rgb(look.colour);
    const into = look.alpha === undefined && !look.kind ? solid : clear;
    const kind = look.kind === 'ink' ? 1 : look.kind === 'lamp' ? 2 : 0;
    const part = bounds.length - 1;
    for (let i = 1; i < spots.length - 1; i++) {
      for (const at of [0, i, i + 1]) {
        const normal = normals?.[at] ?? flat.map((value) => value / long);
        into.push(...spots[at]!, ...normal, ...(colours?.[at] ?? own), look.shine ?? 0.2, alphas?.[at] ?? look.alpha ?? 1, kind, part);
        bounds[part]![0] = Math.min(bounds[part]![0], spots[at]![1]);
        bounds[part]![1] = Math.max(bounds[part]![1], spots[at]![1]);
      }
    }
  }

  return {
    solid,
    clear,
    bounds,
    face,
    part: () => bounds.push([Infinity, -Infinity]),
    turned(rings: Ring[], sides: number, look: Look) {
      const step = (2 * Math.PI) / sides;
      for (let i = 0; i < rings.length - 1; i++) {
        const [low, high] = [rings[i]!, rings[i + 1]!];
        const [rise, run] = [high[1] - low[1], high[0] - low[0]];
        const long = Math.hypot(rise, run) || 1;
        for (let side = 0; side < sides; side++) {
          const turn = [side - 0.5, side + 0.5].map((each) => each * step);
          const spot = (ring: Ring, which: number): Spot => {
            const radius = ring[0] - ((side + which) % 2 ? look.knurl ?? 0 : 0);
            return [Math.cos(turn[which]!) * radius, ring[1], -Math.sin(turn[which]!) * radius];
          };
          const lean = (which: number): Spot => [(Math.cos(turn[which]!) * rise) / long, -run / long, (-Math.sin(turn[which]!) * rise) / long];
          const colours = [low, low, high, high].map((ring) => rgb(ring[2] ?? look.colour));
          const alphas = [low, low, high, high].map((ring) => ring[3] ?? look.alpha ?? 1);
          const normals = look.smooth ? [lean(0), lean(1), lean(1), lean(0)] : undefined;
          face([spot(low, 0), spot(low, 1), spot(high, 1), spot(high, 0)], look, normals, colours, alphas);
        }
      }
    },
    tube(path: Spot[], across: [number, number], sides: number, look: Look, level: Spot = [0, 0, 1]) {
      const rings = path.map((spot, i) => {
        const [from, to] = [path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!];
        const along = unit([to[0] - from[0], to[1] - from[1], to[2] - from[2]]);
        const side = unit(cross(along, level));
        const over = cross(side, along);
        return Array.from({ length: sides }, (_, each) => {
          const turn = ((each + 0.5) / sides) * 2 * Math.PI;
          const [x, y] = [(Math.cos(turn) * across[0]) / Math.cos(Math.PI / sides), (Math.sin(turn) * across[1]) / Math.cos(Math.PI / sides)];
          return spot.map((value, axis) => value + side[axis]! * x + over[axis]! * y) as Spot;
        });
      });
      for (let i = 0; i < rings.length - 1; i++) {
        for (let each = 0; each < sides; each++) {
          const next = (each + 1) % sides;
          face([rings[i]![each]!, rings[i]![next]!, rings[i + 1]![next]!, rings[i + 1]![each]!], look);
        }
      }
      face(rings[0]!.toReversed(), look);
      face(rings.at(-1)!, look);
    },
  };
}

const cross = (a: Spot, b: Spot): Spot => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Spot): Spot => {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
};

const vertex = `#version 300 es
precision highp float;
in vec3 spot;
in vec3 normal;
in vec4 look;
in vec3 more;
uniform vec4 turns;
uniform vec3 camera;
uniform vec2 zoom;
uniform float shift[16];
out vec3 at;
out vec3 facing;
out vec4 paint;
flat out float kind;
out float clear;

mat2 spin(float angle) {
  return mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
}

vec3 pose(vec3 p) {
  p.xz = spin(turns.x) * p.xz;
  p.xy = spin(turns.y) * p.xy;
  p.xz = spin(turns.z) * p.xz;
  p.yz = spin(turns.w) * p.yz;
  return p;
}

void main() {
  vec3 p = spot;
  p.y += shift[int(more.z)] - camera.y;
  at = pose(p);
  facing = pose(normal);
  paint = look;
  clear = more.x;
  kind = more.y;
  float far = camera.z - at.z;
  gl_Position = vec4((at.x + camera.x) * zoom.x, at.y * zoom.y, far * 1.02 - 1.0, far);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 at;
in vec3 facing;
in vec4 paint;
flat in float kind;
in float clear;
uniform vec3 camera;
uniform vec3 ink;
uniform float lamp;
out vec4 colour;

float room(vec3 d) {
  float light = mix(0.27, 0.46, smoothstep(-0.95, 0.9, d.y));
  float way = atan(d.x, d.z);
  light += 0.13 * sin(way * 2.0 + 0.9) + 0.05 * sin(way * 5.0);
  light += 1.15 * smoothstep(0.34, 0.24, abs(way + 0.95)) * smoothstep(-0.8, -0.5, d.y);
  light += 0.75 * smoothstep(0.16, 0.1, abs(way - 1.25)) * smoothstep(-0.7, -0.45, d.y);
  light += 0.9 * smoothstep(0.8, 0.96, d.y);
  light -= 0.24 * smoothstep(0.16, 0.0, abs(d.y + 0.12));
  return max(0.015, light);
}

void main() {
  if (kind > 0.5) {
    float alpha = clear * (kind > 1.5 ? lamp : 1.0);
    colour = vec4((kind > 1.5 ? pow(paint.rgb, vec3(1.0 / 2.2)) : ink) * alpha, alpha);
    return;
  }
  vec3 view = normalize(vec3(-camera.x, 0.0, camera.z) - at);
  vec3 n = normalize(facing);
  n = dot(n, view) < 0.0 ? -n : n;
  float edge = pow(1.0 - max(0.0, dot(n, view)), 4.0);
  float soft = 0.3 + 0.75 * max(0.0, dot(n, normalize(vec3(-0.55, 0.75, 0.6)))) + 0.12 * n.y;
  float mirror = room(reflect(-view, n));
  vec3 lit = paint.rgb * mix(soft, mirror * 1.25, paint.a) + mirror * (0.04 + 0.35 * edge) * mix(0.5, 1.0, paint.a);
  float alpha = clear < 1.0 ? min(1.0, clear + edge * 0.5 + mirror * 0.14) : 1.0;
  colour = vec4(pow(lit, vec3(1.0 / 2.2)) * alpha, alpha);
}`;

type View = { turn: number; roll: number; yaw: number; tilt: number; x: number; y: number; far: number; lens: number; lamp: number; shift: number[] };

function createScene(canvas: HTMLCanvasElement, maker: Maker) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...maker.solid, ...maker.clear]), gl.STATIC_DRAW);
  for (const [name, size, offset] of [['spot', 3, 0], ['normal', 3, 12], ['look', 4, 24], ['more', 3, 40]] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 52, offset);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const set = (name: string) => gl.getUniformLocation(program, name);
  const [solid, clear] = [maker.solid.length / 13, maker.clear.length / 13];

  return {
    fit(width: number, height: number) {
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = Math.max(1, width * ratio);
      canvas.height = Math.max(1, height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    ink: (colour: Float32Array) => gl.uniform3fv(set('ink'), colour),
    draw({ turn, roll, yaw, tilt, x, y, far, lens, lamp, shift }: View) {
      gl.uniform4f(set('turns'), turn, roll, yaw, tilt);
      gl.uniform3f(set('camera'), x, y, far);
      gl.uniform2f(set('zoom'), (lens * canvas.height) / canvas.width, lens);
      gl.uniform1f(set('lamp'), lamp);
      gl.uniform1fv(set('shift[0]'), Float32Array.from({ length: 16 }, (_, i) => shift[i] ?? 0));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.drawArrays(gl.TRIANGLES, 0, solid);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, solid, clear);
      gl.depthMask(true);
    },
  };
}

function inkOf(element: HTMLElement) {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
  pen.fillStyle = getComputedStyle(element).color;
  pen.fillRect(0, 0, 1, 1);
  return Float32Array.from(pen.getImageData(0, 0, 1, 1).data.subarray(0, 3), (value) => value / 255);
}

function createTable(
  root: HTMLElement,
  model: (make: Maker) => void,
  read: () => Settings,
  start: number,
  ticks: number,
  told: (angle: number) => void,
) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const maker = createMaker();
  const radians = Math.PI / 180;
  let angle = start;
  let speed = 0;
  let lean = 0;
  let leaning = 0;
  let goal: number | null = null;
  let held: { pointer: number; x: number; y: number; time: number; far: number; lean: number } | null = null;
  let frame = 0;
  let last = 0;

  maker.part();
  model(maker);
  const [low, high] = maker.bounds[0]!;
  maker.turned([[0, low - 0.02, '#05070a', 0.5], [0.95, low - 0.02, '#05070a', 0.3], [1.5, low - 0.02, '#05070a', 0]], 48, { colour: '#05070a', kind: 'lamp' });
  for (let i = 0; i < ticks; i++) {
    const turn = (i / ticks) * 2 * Math.PI;
    const [inner, outer, half] = [i % 6 ? 1.84 : 1.74, 1.94, 0.009];
    const spot = (radius: number, side: number): Spot => [Math.cos(turn) * radius - Math.sin(turn) * side, low - 0.02, Math.sin(turn) * radius + Math.cos(turn) * side];
    maker.face([spot(inner, -half), spot(inner, half), spot(outer, half), spot(outer, -half)], { colour: '#000000', kind: 'ink', alpha: i % 6 ? 0.45 : 0.9 });
  }
  const scene = createScene(root.querySelector('canvas')!, maker);

  function draw() {
    const { tilt, size } = read();
    const wide = root.clientWidth / Math.max(1, root.clientHeight);
    const far = 11;
    const lens = (far / size) * Math.min(1, wide * 0.92);
    scene?.draw({ turn: -angle * radians, roll: 0, yaw: 0, tilt: (tilt + lean) * radians, x: 0, y: (low + high) / 2 - 0.1, far, lens, lamp: 1, shift: [] });
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    if (!held) {
      if (goal !== null) {
        speed += ((goal - angle) * 130 - speed * 21) * seconds;
        if (calm.matches || (Math.abs(goal - angle) < 0.05 && Math.abs(speed) < 0.5)) {
          angle = goal;
          speed = 0;
          goal = null;
        }
      } else speed *= Math.exp(-read().friction * seconds);
      if (calm.matches || (goal === null && Math.abs(speed) < 0.6)) speed = 0;
      angle += speed * seconds;
      leaning += (-lean * 120 - leaning * 16) * seconds;
      lean += leaning * seconds;
      if (calm.matches || (Math.abs(lean) < 0.02 && Math.abs(leaning) < 0.1)) lean = leaning = 0;
    }
    draw();
    told(((Math.round(angle) % 360) + 360) % 360);
    frame = speed || lean || goal !== null || held ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    root.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, far: 0, lean };
    goal = null;
    speed = 0;
    wake();
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const moved = event.clientX - held.x;
    const seconds = Math.max(0.001, (event.timeStamp - held.time) / 1000);
    angle += moved * read().grip;
    speed += ((moved * read().grip) / seconds - speed) * 0.35;
    lean = Math.min(50, Math.max(-14, lean + (event.clientY - held.y) * 0.22));
    held = { ...held, x: event.clientX, y: event.clientY, time: event.timeStamp, far: held.far + Math.abs(moved) + Math.abs(event.clientY - held.y) };
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { far, time } = held;
    held = null;
    if (event.timeStamp - time > 70) speed = 0;
    speed = Math.min(1400, Math.max(-1400, speed));
    const box = root.getBoundingClientRect();
    if (far < 5) goal = angle + (event.clientX > box.left + box.width / 2 ? -45 : 45);
    wake();
  }

  function press(event: KeyboardEvent) {
    const from = goal ?? angle;
    const moves: Record<string, number> = { ArrowRight: from + 15, ArrowUp: from + 15, ArrowLeft: from - 15, ArrowDown: from - 15, Home: start };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goal = next;
    wake();
  }

  function repaint() {
    scene?.ink(inkOf(root));
    draw();
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener('transitionrun', repaint, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    scene?.fit(root.clientWidth, root.clientHeight);
    repaint();
  });
  resized.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.turntable {
  width: 100%;
  height: 100%;
  color: var(--foreground, #14171c);
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  transition: color 1ms;
}
.turntable:active {
  cursor: grabbing;
}
.turntable:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.turntable canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.turntable canvas {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.turntable:active canvas {
  scale: 0.985;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .turntable canvas {
    transition: none;
  }
}
`;
