'use client';

import { useEffect, useRef, useState } from 'react';

export function ExplodedView({
  label,
  model,
  parts,
  start = 0,
  gap = 0.2,
  order = 0.55,
  spin = 75,
  stiffness = 90,
  damping = 19,
}: ExplodedViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ gap, order, spin, stiffness, damping });
  const view = useRef<ReturnType<typeof createView>>(null);
  const [apart, setApart] = useState(start);

  useEffect(() => {
    live.current = { gap, order, spin, stiffness, damping };
    view.current?.wake();
  }, [gap, order, spin, stiffness, damping]);

  useEffect(() => {
    const made = createView(root.current!, model, () => live.current, start, setApart);
    view.current = made;
    return () => made.stop();
  }, [model, start]);

  return (
    <div ref={root} className="exploded">
      <style href="exploded-view" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <ol className="exploded-names">
        {parts.map(([name, text], index) => (
          <li key={index}>
            <b>{name}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <input
        type="range"
        className="exploded-pull"
        min={0}
        max={100}
        value={apart}
        aria-label={label}
        aria-valuetext={`${apart} percent apart`}
        onChange={(event) => {
          setApart(event.target.valueAsNumber);
          view.current?.pull(event.target.valueAsNumber);
        }}
      />
    </div>
  );
}

export type ExplodedViewProps = {
  label: string;
  model: (make: Maker) => void;
  parts: [name: string, text: string][];
  start?: number;
  gap?: number;
  order?: number;
  spin?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { gap: number; order: number; spin: number; stiffness: number; damping: number };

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

function createView(
  root: HTMLElement,
  model: (make: Maker) => void,
  read: () => Settings,
  start: number,
  told: (apart: number) => void,
) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const maker = createMaker();
  const canvas = root.querySelector('canvas')!;
  const names = [...root.querySelectorAll<HTMLElement>('.exploded-names li')];
  let goal = start / 100;
  let apart = goal;
  let speed = 0;
  let held: { pointer: number; at: number; from: number } | null = null;
  let frame = 0;
  let last = 0;

  model(maker);
  const scene = createScene(canvas, maker);
  const { bounds } = maker;
  const whole = [Math.min(...bounds.map(([low]) => low)), Math.max(...bounds.slice(0, 1).map(([low]) => low + 0.46), ...bounds.slice(1).map(([, high]) => high))] as const;
  const tops = bounds.map(([, high], index) => (index ? high : whole[1]));

  const ease = (share: number) => {
    const part = Math.min(1, Math.max(0, share));
    return part * part * (3 - 2 * part);
  };

  function draw() {
    const { gap, order, spin } = read();
    const width = root.clientWidth;
    const height = root.clientHeight;
    const upright = height > width * 0.9;
    const middle = (bounds.length - 1) / 2;
    const lengths = bounds.map(([low], index) => tops[index]! - low);
    const long = lengths.reduce((sum, each) => sum + each + gap, -gap);
    let from = (whole[0] + whole[1]) / 2 + long / 2;
    const shift = bounds.map(([low], index) => {
      const to = from - lengths[index]! - low;
      from -= lengths[index]! + gap;
      const wait = order * (1 - Math.abs(index - middle) / middle);
      return to * ease(apart * (1 + order) - wait);
    });
    const open = ease(apart * 1.4);
    const [roll, yaw, tilt] = upright ? [0, 0.28, 0.24] : [-Math.PI / 2, 0.24, 0.16];
    const shown = (whole[1] - whole[0]) * 1.5 * (1 - open) + long * 1.1 * open;
    const far = shown * 2.4;
    const along = upright ? height * 0.84 : width;
    const lens = (far * along * 2) / shown / height;
    const turn = (0.9 + (apart * spin * Math.PI) / 180) * 1;
    const [x, y] = [upright ? -0.13 * (width / height) * shown * open : -0.3 * (1 - open), (whole[0] + whole[1]) / 2 + (upright ? 0.3 * (1 - open) : 0)];
    scene?.draw({ turn, roll, yaw, tilt, x, y, far, lens, lamp: ease(1 - apart * 30), shift });

    names.forEach((name, index) => {
      const at = (bounds[index]![0] + tops[index]!) / 2 + shift[index]! - y;
      const flat = upright ? [0, at, 0] : [at, 0, 0];
      const spun = [flat[0]! * Math.cos(yaw), flat[1]!, flat[0]! * Math.sin(yaw)];
      const tall = spun[1]! * Math.cos(tilt) - spun[2]! * Math.sin(tilt);
      const deep = spun[1]! * Math.sin(tilt) + spun[2]! * Math.cos(tilt);
      const scale = (lens * height) / 2 / (far - deep);
      name.style.transform = `translate(${(width / 2 + (spun[0]! + x) * scale).toFixed(1)}px, ${(height / 2 - tall * scale).toFixed(1)}px)`;
      name.style.setProperty('--thick', `${(0.5 * scale).toFixed(1)}px`);
      name.style.opacity = ease((apart - 0.55) * 2.4).toFixed(3);
    });
    root.toggleAttribute('data-upright', upright);
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    speed += ((goal - apart) * stiffness - speed * damping) * seconds;
    apart += speed * seconds;
    const resting = calm.matches || (Math.abs(goal - apart) < 0.0004 && Math.abs(speed) < 0.002);
    if (resting) {
      apart = goal;
      speed = 0;
    }
    draw();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function pull(percent: number) {
    goal = Math.min(1, Math.max(0, percent / 100));
    wake();
  }

  const placeOf = (event: PointerEvent) => (root.hasAttribute('data-upright') ? -event.clientY : event.clientX);

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    const box = canvas.getBoundingClientRect();
    const middle = root.hasAttribute('data-upright') ? -(box.top + box.height / 2) : box.left + box.width / 2;
    held = { pointer: event.pointerId, at: placeOf(event), from: placeOf(event) < middle ? -1 : 1 };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const long = root.hasAttribute('data-upright') ? root.clientHeight : root.clientWidth;
    pull((goal + ((placeOf(event) - held.at) * held.from) / (long * 0.36)) * 100);
    held.at = placeOf(event);
    told(Math.round(goal * 100));
  }

  const letGo = () => (held = null);

  function repaint() {
    scene?.ink(inkOf(root));
    draw();
  }

  canvas.addEventListener('pointerdown', grab, { signal: quit.signal });
  canvas.addEventListener('pointermove', drag, { signal: quit.signal });
  canvas.addEventListener('pointerup', letGo, { signal: quit.signal });
  canvas.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('transitionrun', repaint, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    scene?.fit(root.clientWidth, root.clientHeight);
    repaint();
  });
  resized.observe(root);

  return {
    pull,
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.exploded {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 1ms;
}
.exploded canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: ew-resize;
  touch-action: pan-y;
}
.exploded[data-upright] canvas {
  cursor: ns-resize;
  touch-action: none;
}
.exploded-names {
  position: absolute;
  top: 0;
  left: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 15px;
  line-height: 1.3;
  pointer-events: none;
}
.exploded-names li {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
}
.exploded-names li::before {
  position: absolute;
  bottom: calc(var(--thick) * 1.15);
  left: 0;
  width: 1.5px;
  height: 26px;
  background: var(--slate, #4c545e);
  content: '';
}
.exploded-names li:nth-child(even)::before {
  top: calc(var(--thick) * 1.15);
  bottom: auto;
}
.exploded-names b,
.exploded-names span {
  position: absolute;
  left: 0;
  width: 13ch;
  text-align: center;
  translate: -50% 0;
}
.exploded-names b {
  bottom: calc(var(--thick) * 1.15 + 32px);
  font-weight: 600;
}
.exploded-names li:nth-child(even) b {
  top: calc(var(--thick) * 1.15 + 32px);
  bottom: auto;
}
.exploded-names span {
  display: none;
}
.exploded[data-upright] li::before {
  top: 0;
  bottom: auto;
  left: calc(var(--thick) * 1.1);
  width: 26px;
  height: 1.5px;
}
.exploded[data-upright] li :is(b, span) {
  top: -0.7em;
  bottom: auto;
  left: calc(var(--thick) * 1.1 + 34px);
  text-align: left;
  translate: none;
}
.exploded-pull {
  position: absolute;
  bottom: 22px;
  left: 50%;
  width: min(360px, 76%);
  height: 44px;
  margin: 0;
  background: none;
  cursor: pointer;
  appearance: none;
  translate: -50% 0;
}
.exploded-pull::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: var(--slate, #4c545e);
}
.exploded-pull::-moz-range-track {
  height: 3px;
  border-radius: 2px;
  background: var(--slate, #4c545e);
}
.exploded-pull::-webkit-slider-thumb {
  width: 26px;
  height: 26px;
  margin-top: -11.5px;
  border-radius: 50%;
  background: var(--foreground, #14171c);
  appearance: none;
}
.exploded-pull::-moz-range-thumb {
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: var(--foreground, #14171c);
}
.exploded-pull:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.exploded canvas {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.exploded canvas:active {
  scale: 0.985;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .exploded canvas {
    transition: none;
  }
}
`;
