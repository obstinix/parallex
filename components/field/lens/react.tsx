'use client';

import { useEffect, useRef } from 'react';

export function Lens({
  label,
  hidden,
  onLook,
  radius = 108,
  zoom = 1.5,
  spacing = 7,
  needle = 4.4,
  stiffness = 210,
  damping = 24,
}: LensProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ radius, zoom, spacing, needle, stiffness, damping });
  const look = useRef(onLook);
  const glass = useRef<ReturnType<typeof createGlass>>(null);

  useEffect(() => {
    look.current = onLook;
  });

  useEffect(() => {
    live.current = { radius, zoom, spacing, needle, stiffness, damping };
    glass.current?.lay();
  }, [radius, zoom, spacing, needle, stiffness, damping]);

  useEffect(() => {
    const made = createGlass(root.current!, hidden, () => live.current, (x, y) => look.current?.(x, y));
    glass.current = made;
    return () => made.stop();
  }, [hidden]);

  return (
    <div ref={root} className="lens">
      <style href="lens" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <button type="button" className="lens-rim" aria-label={`${label}. Arrow keys move it`} />
    </div>
  );
}

export type LensProps = {
  label: string;
  hidden: (pen: CanvasRenderingContext2D, width: number, height: number) => void;
  onLook?: (x: number, y: number) => void;
  radius?: number;
  zoom?: number;
  spacing?: number;
  needle?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { radius: number; zoom: number; spacing: number; needle: number; stiffness: number; damping: number };

const vertex = `#version 300 es
precision highp float;
in vec4 place;
in vec2 look;
uniform vec2 size;
uniform float ratio;
uniform vec3 temper[5];
out vec2 at;
flat out vec2 reach;
flat out vec4 colour;

void main() {
  reach = vec2(place.w, 0.45 + place.w * 0.075);
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  at = corner * (reach + 1.0 / ratio);
  vec2 along = vec2(cos(place.z), sin(place.z));
  vec2 p = place.xy + along * at.x + vec2(-along.y, along.x) * at.y;
  gl_Position = vec4(p / size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  float shade = clamp(look.x, 0.0, 0.999) * 4.0;
  colour = vec4(mix(temper[int(shade)], temper[int(shade) + 1], fract(shade)), look.y);
}`;

const fragment = `#version 300 es
precision highp float;
uniform float ratio;
in vec2 at;
flat in vec2 reach;
flat in vec4 colour;
out vec4 ink;

void main() {
  float along = abs(at.x) / reach.x;
  float cover = clamp((reach.y * (1.0 - along * along * 0.82) - abs(at.y)) * ratio + 0.5, 0.0, 1.0);
  cover *= clamp((reach.x - abs(at.x)) * ratio + 0.5, 0.0, 1.0);
  ink = vec4(colour.rgb, 1.0) * colour.a * cover;
}`;

function createNeedles(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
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
  for (const [name, length, offset] of [['place', 4, 0], ['look', 2, 16]] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, length, gl.FLOAT, false, 24, offset);
    gl.vertexAttribDivisor(at, 1);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const set = (name: string) => gl.getUniformLocation(program, name);

  return {
    fit(width: number, height: number) {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(set('size'), width, height);
      gl.uniform1f(set('ratio'), ratio);
    },
    ink(temper: Float32Array) {
      gl.uniform3fv(set('temper'), temper);
    },
    draw(needles: Float32Array) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, needles, gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, needles.length / 6);
    },
  };
}

function createGlass(
  root: HTMLElement,
  hidden: LensProps['hidden'],
  read: () => Settings,
  looked: (x: number, y: number) => void,
) {
  const needles = createNeedles(root.querySelector('canvas')!);
  const rim = root.querySelector<HTMLElement>('.lens-rim')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const at = { x: 0, y: 0, vx: 0, vy: 0 };
  const goal = { x: 0, y: 0 };
  let held: { pointer: number; x: number; y: number } | null = null;
  let places = new Float32Array();
  let turns = new Float32Array();
  let heat = new Float32Array();
  let sizes = new Float32Array();
  let loose = 0;
  let data = new Float32Array();
  let ink = new Uint8ClampedArray();
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  function lay() {
    const fresh = !width;
    const before = { width, height };
    width = root.clientWidth;
    height = root.clientHeight;
    if (!width) return;
    const { spacing, radius } = read();
    const across = Math.ceil(width / spacing) + 1;
    const down = Math.ceil(height / spacing) + 1;
    loose = across * down;
    const under = Math.round((radius / 2.5) ** 2);
    places = Float32Array.from({ length: (loose + under) * 3 }, (_, i) => {
      const place = Math.floor(i / 3);
      if (i % 3 === 2) return Math.random();
      if (place >= loose) {
        const far = Math.sqrt((place - loose + 0.5) / under) * 0.97;
        const way = (place - loose) * 2.39996;
        return i % 3 ? Math.sin(way) * far : Math.cos(way) * far;
      }
      const line = i % 3 ? Math.floor(place / across) : place % across;
      return (line + (Math.random() - 0.5) * 0.9) * spacing;
    });
    turns = Float32Array.from({ length: loose + under }, (_, i) => rest(places[i * 3]!, places[i * 3 + 1]!, places[i * 3 + 2]!));
    sizes = new Float32Array(loose + under);
    heat = new Float32Array(loose + under);
    data = new Float32Array((loose + under) * 6);
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
    hidden(pen, width, height);
    ink = pen.getImageData(0, 0, width, height).data;
    if (fresh) Object.assign(at, { x: width * 0.3, y: height * 0.45 });
    else Object.assign(at, { x: (at.x / before.width) * width, y: (at.y / before.height) * height });
    Object.assign(goal, { x: at.x, y: at.y });
    needles?.fit(width, height);
    needles?.ink(readTemper(root));
    show(0);
  }

  const rest = (x: number, y: number, own: number) => Math.sin(x * 0.004 + 1) * 0.6 + Math.cos(y * 0.006) * 0.5 + (own - 0.5) * 0.5;
  const inked = (x: number, y: number) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : ink[(Math.floor(y) * width + Math.floor(x)) * 4 + 3]!);

  function show(seconds: number) {
    const { radius, zoom, needle } = read();
    const turn = seconds ? Math.min(1, seconds * 18) : 1;
    const cooling = 0.05 ** seconds;
    let busy = false;
    for (let i = 0; i < turns.length; i++) {
      const own = places[i * 3 + 2]!;
      let [x, y] = [places[i * 3]!, places[i * 3 + 1]!];
      let wanted = turns[i]!;
      let size = 0.55 + own * 0.2;
      let strong = 0.32;
      if (i < loose) strong *= Math.min(1, Math.max(0, (Math.hypot(x - at.x, y - at.y) - radius) / 4));
      else {
        const share = Math.hypot(x, y);
        const less = radius / (zoom + (1 - zoom) * share ** 4);
        const [sx, sy] = [at.x + x * less, at.y + y * less];
        const [dx, dy] = [x, y];
        [x, y] = [at.x + x * radius, at.y + y * radius];
        if (inked(sx, sy) > 90) {
          let [cos, sin] = [0, 0];
          for (const step of [2, 4]) {
            const gx = inked(sx + step, sy) - inked(sx - step, sy);
            const gy = inked(sx, sy + step) - inked(sx, sy - step);
            cos += gx * gx - gy * gy;
            sin += 2 * gx * gy;
          }
          wanted = (cos || sin ? Math.atan2(sin, cos) / 2 + Math.PI / 2 : 0) + (own - 0.5) * 0.35;
          size = 1 + own * 0.3;
          strong = 0.95;
        } else {
          wanted = share > 0.86 ? Math.atan2(dy, dx) + Math.PI / 2 : rest(sx, sy, own);
          size = share > 0.86 ? 0.9 : 0.36;
          strong = share > 0.86 ? 0.5 : 0.2;
        }
        const off = Math.atan(Math.tan(wanted - turns[i]!));
        turns[i]! += off * turn;
        sizes[i]! += (size - sizes[i]!) * turn;
        const bent = Math.abs(size - sizes[i]!) * turn * 1.6;
        heat[i] = calm.matches || !seconds ? 0 : Math.min(1, heat[i]! * cooling + bent);
        size = sizes[i]!;
        busy ||= Math.abs(off) > 0.02 || heat[i]! > 0.02;
      }
      data.set([x, y, turns[i]!, needle * size, Math.min(0.98, heat[i]!), Math.max(strong, heat[i]! * 0.9)], i * 6);
    }
    needles?.draw(data);
    rim.style.width = rim.style.height = `${radius * 2}px`;
    rim.style.transform = `translate(${(at.x - radius).toFixed(1)}px, ${(at.y - radius).toFixed(1)}px)`;
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    for (const axis of ['x', 'y'] as const) {
      const fast = axis === 'x' ? 'vx' : 'vy';
      at[fast] += ((goal[axis] - at[axis]) * stiffness - at[fast] * damping) * seconds;
      at[axis] += at[fast] * seconds;
    }
    const arrived = calm.matches || (Math.hypot(goal.x - at.x, goal.y - at.y) < 0.2 && Math.hypot(at.vx, at.vy) < 2);
    if (arrived) Object.assign(at, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
    const busy = show(calm.matches ? 0 : seconds);
    looked(at.x / width, at.y / height);
    frame = !calm.matches && (busy || !arrived) ? requestAnimationFrame(tick) : 0;
  }

  function send(x: number, y: number) {
    goal.x = Math.min(width, Math.max(0, x));
    goal.y = Math.min(height, Math.max(0, y));
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0) return;
    const box = root.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const on = Math.hypot(x - at.x, y - at.y) < read().radius;
    if (!on) return send(x, y);
    rim.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, x: x - at.x, y: y - at.y };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const box = root.getBoundingClientRect();
    send(event.clientX - box.left - held.x, event.clientY - box.top - held.y);
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer === event.pointerId) held = null;
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    send(goal.x + step[0], goal.y + step[1]);
  }

  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  rim.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      needles?.ink(readTemper(root));
      needles?.draw(data);
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(lay);
  resized.observe(root);

  return {
    lay,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function readTemper(root: HTMLElement) {
  const style = getComputedStyle(root);
  const pen = Object.assign(document.createElement('canvas'), { width: 5, height: 1 }).getContext('2d')!;
  const colours = [style.color, '--straw, #c9973a', '--bronze, #9a4f2b', '--plum, #6a2c63', '--peacock, #1d4e9e'];
  colours.forEach((colour, index) => {
    const [name, fallback] = colour.startsWith('--') ? colour.split(', ') : [];
    pen.fillStyle = name ? style.getPropertyValue(name).trim() || fallback! : colour;
    pen.fillRect(index, 0, 1, 1);
  });
  const { data } = pen.getImageData(0, 0, 5, 1);
  return Float32Array.from({ length: 15 }, (_, i) => data[Math.floor(i / 3) * 4 + (i % 3)]! / 255);
}

const css = `
.lens {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 1ms;
}
.lens canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.lens-rim {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  box-shadow: inset 0 0 0 5px currentColor;
  color: inherit;
  cursor: grab;
  touch-action: none;
}
.lens-rim:active {
  cursor: grabbing;
}
.lens-rim:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.lens-rim {
  transition: box-shadow 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .lens-rim:hover {
    box-shadow: inset 0 0 0 7px currentColor;
  }
}
.lens-rim:active {
  box-shadow: inset 0 0 0 11px currentColor;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .lens-rim {
    transition: none;
  }
}
`;
