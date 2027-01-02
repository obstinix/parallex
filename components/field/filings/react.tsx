'use client';

import { type CSSProperties, useEffect, useId, useRef } from 'react';

export function Filings({
  label,
  poles,
  height = 420,
  spacing = 8,
  needle = 8,
  lag = 0.5,
  pull = 90,
}: FilingsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ spacing, needle, lag, pull });
  const sheet = useRef<ReturnType<typeof createSheet>>(null);
  const help = useId();

  useEffect(() => {
    live.current = { spacing, needle, lag, pull };
    sheet.current?.lay();
  }, [spacing, needle, lag, pull]);

  useEffect(() => {
    const made = createSheet(root.current!, () => live.current);
    sheet.current = made;
    return () => made.stop();
  }, []);

  return (
    <div
      ref={root}
      className="filings"
      role="group"
      aria-label={label}
      aria-describedby={help}
      style={{ '--height': typeof height === 'number' ? `${height}px` : height } as CSSProperties}
    >
      <style href="filings" precedence="component">{css}</style>
      <canvas className="filings-sheet" aria-hidden="true" />
      {poles.map((pole, index) => (
        <button
          key={index}
          type="button"
          className="filings-pole"
          data-x={pole.x}
          data-y={pole.y}
          data-north={pole.north}
        />
      ))}
      <span id={help} hidden>Drag a pole, or move it with the arrow keys. Space turns it over.</span>
    </div>
  );
}

export type FilingsProps = {
  label: string;
  poles: { x: number; y: number; north: boolean }[];
  height?: number | string;
  spacing?: number;
  needle?: number;
  lag?: number;
  pull?: number;
};

type Settings = { spacing: number; needle: number; lag: number; pull: number };
type Pole = { button: HTMLButtonElement; x: number; y: number; north: boolean; sign: number; tapped: boolean };

const mostPoles = 6;
const memories = 32;
const memoryTime = 1 / 42;

const vertex = `#version 300 es
precision highp float;
in vec4 seat;
uniform vec2 size;
uniform float ratio;
uniform float needle;
uniform float lag;
uniform float strand;
uniform int count;
uniform vec3 poles[${mostPoles * memories}];
uniform vec3 temper[5];
out vec2 at;
flat out vec2 reach;
flat out vec4 colour;

vec3 fieldAt(vec2 p, int memory) {
  vec3 sum = vec3(0.0001, 0.0, 0.0);
  for (int i = 0; i < count; i++) {
    vec3 pole = poles[memory * ${mostPoles} + i];
    vec2 d = p - pole.xy;
    sum.xy += d * pole.z / (dot(d, d) + 30.0);
    sum.z += pole.z * atan(d.y, d.x);
  }
  return sum;
}

float between(vec2 a, vec2 b) {
  return acos(clamp(dot(normalize(a), normalize(b)), -1.0, 1.0));
}

void main() {
  vec2 p = seat.xy;
  float late = seat.z * lag * ${memories - 14}.0;
  int first = int(late);
  vec3 near = fieldAt(p, first);
  vec3 next = fieldAt(p, first + 1);
  vec3 field = mix(near, next, fract(late));
  float force = length(field.xy);
  float pull = 1.0 - exp(-force * 1.9);
  float turned = between(near.xy, fieldAt(p, first + 3).xy);
  turned = max(turned, between(near.xy, fieldAt(p, first + 7).xy) * 0.62);
  turned = max(turned, between(near.xy, fieldAt(p, first + 13).xy) * 0.34);
  float heat = clamp(turned * 1.5 * (0.25 + pull), 0.0, 1.0);

  float octave = max(0.0, floor(log2(strand / (force * 12.0))));
  float gap = strand / exp2(octave);
  float phase = field.z / gap;
  float aside = (floor(phase + 0.5) - phase) * gap / force;
  float grip = smoothstep(0.2, 0.55, seat.w) * (1.0 - smoothstep(0.05, 0.5, heat));
  p += vec2(-field.y, field.x) / force * aside * 0.84 * grip;

  reach = vec2(mix(0.18, 1.0, pull) * needle * (0.7 + 0.6 * seat.w), mix(0.4, 0.95, pull));
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  at = corner * (reach + 1.0 / ratio);
  vec2 along = field.xy / force;
  p += along * at.x + vec2(-along.y, along.x) * at.y;
  gl_Position = vec4(p / size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);

  float step4 = heat * 3.999;
  int shade = int(step4);
  colour = vec4(mix(temper[shade], temper[shade + 1], fract(step4)), mix(0.2, 0.97, pull));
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

function createSheet(root: HTMLElement, read: () => Settings) {
  const canvas = root.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true })!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const program = gl && link(gl);
  const memory = new Float32Array(mostPoles * memories * 3);
  let needles = 0;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let still = 0;

  const poles: Pole[] = [...root.querySelectorAll<HTMLButtonElement>('.filings-pole')].slice(0, mostPoles).map((button) => {
    const north = button.dataset.north === 'true';
    return { button, x: Number(button.dataset.x), y: Number(button.dataset.y), north, sign: north ? 1 : -1, tapped: false };
  });

  const where = (pole: Pole) => [pole.x * root.clientWidth, pole.y * root.clientHeight, pole.sign * read().pull] as const;

  function remember(everywhere = false) {
    memory.copyWithin(mostPoles * 3, 0, mostPoles * 3 * (memories - 1));
    poles.forEach((pole, index) => memory.set(where(pole), index * 3));
    if (everywhere) for (let i = 1; i < memories; i++) memory.copyWithin(i * mostPoles * 3, 0, mostPoles * 3);
  }

  function lay() {
    if (!gl || !root.clientWidth) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = root.clientWidth * ratio;
    canvas.height = root.clientHeight * ratio;
    const { spacing } = read();
    const columns = Math.ceil(root.clientWidth / spacing);
    const rows = Math.ceil(root.clientHeight / spacing);
    needles = columns * rows;
    const seats = new Float32Array(needles * 4);
    for (let i = 0; i < needles; i++) {
      seats[i * 4] = ((i % columns) + Math.random() * 1.2 - 0.1) * spacing;
      seats[i * 4 + 1] = (Math.floor(i / columns) + Math.random() * 1.2 - 0.1) * spacing;
      seats[i * 4 + 2] = Math.random();
      seats[i * 4 + 3] = Math.random();
    }
    gl.bufferData(gl.ARRAY_BUFFER, seats, gl.STATIC_DRAW);
    remember(true);
    poles.forEach(show);
    draw();
  }

  function show(pole: Pole) {
    const [x, y] = where(pole);
    pole.button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    pole.button.toggleAttribute('data-south', !pole.north);
    pole.button.ariaLabel = `${pole.north ? 'North' : 'South'} pole, ${Math.round(pole.x * 100)}% across, ${Math.round(pole.y * 100)}% down`;
  }

  function draw() {
    if (!gl || !program) return;
    const { needle, lag, pull } = read();
    const set = (name: string) => gl.getUniformLocation(program, name);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(set('size'), root.clientWidth, root.clientHeight);
    gl.uniform1f(set('ratio'), canvas.width / root.clientWidth);
    gl.uniform1f(set('needle'), needle);
    gl.uniform1f(set('lag'), calm.matches ? 0 : lag);
    gl.uniform1f(set('strand'), (pull * Math.PI) / 24);
    gl.uniform1i(set('count'), poles.length);
    gl.uniform3fv(set('poles'), memory);
    gl.uniform3fv(set('temper'), readTemper(root));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, needles);
  }

  function tick(now: number) {
    owed = Math.min(owed + (now - last) / 1000, 0.1);
    last = now;
    while (owed > memoryTime) {
      owed -= memoryTime;
      still++;
      for (const pole of poles) {
        const goal = pole.north ? 1 : -1;
        if (Math.abs(goal - pole.sign) > 0.01) still = 0;
        pole.sign += (goal - pole.sign) * 0.16;
      }
      remember();
    }
    draw();
    frame = still < memories + 2 ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    still = 0;
    if (calm.matches) {
      for (const pole of poles) pole.sign = pole.north ? 1 : -1;
      remember(true);
      draw();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const keepIn = (value: number) => Math.min(0.96, Math.max(0.04, value));

  function place(pole: Pole, x: number, y: number) {
    pole.x = keepIn(x);
    pole.y = keepIn(y);
    show(pole);
    wake();
  }

  function turnOver(pole: Pole) {
    pole.north = !pole.north;
    show(pole);
    wake();
  }

  for (const pole of poles) {
    const listen = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
      pole.button.addEventListener(type, run, { signal: quit.signal });
    let grip: { x: number; y: number } | null = null;
    listen('pointerdown', (event) => {
      if (event.button !== 0) return;
      pole.button.setPointerCapture(event.pointerId);
      const [x, y] = where(pole);
      grip = { x: event.clientX - x, y: event.clientY - y };
      pole.tapped = true;
    });
    listen('pointermove', (event) => {
      if (!grip) return;
      const x = (event.clientX - grip.x) / root.clientWidth;
      const y = (event.clientY - grip.y) / root.clientHeight;
      if (Math.hypot(x - pole.x, y - pole.y) > 0.004) pole.tapped = false;
      if (!pole.tapped) place(pole, x, y);
    });
    for (const type of ['pointerup', 'pointercancel'] as const) listen(type, () => (grip = null));
    listen('click', (event) => {
      if (event.detail === 0 || pole.tapped) turnOver(pole);
    });
    listen('keydown', (event) => {
      const far = event.shiftKey ? 0.1 : 0.025;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-far, 0],
        ArrowRight: [far, 0],
        ArrowUp: [0, -far],
        ArrowDown: [0, far],
      };
      const move = moves[event.key];
      if (!move) return;
      event.preventDefault();
      place(pole, pole.x + move[0], pole.y + move[1]);
    });
  }

  const resized = new ResizeObserver(lay);
  resized.observe(root);
  root.addEventListener('transitionrun', (event) => event.target === root && draw(), { signal: quit.signal });
  canvas.addEventListener('webglcontextlost', () => cancelAnimationFrame(frame), { signal: quit.signal });

  return {
    lay,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function link(gl: WebGL2RenderingContext) {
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
  const seat = gl.getAttribLocation(program, 'seat');
  gl.enableVertexAttribArray(seat);
  gl.vertexAttribPointer(seat, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(seat, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return program;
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
.filings {
  position: relative;
  width: 100%;
  height: var(--height);
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 1ms;
}
.filings-sheet {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.filings-pole {
  position: absolute;
  top: 0;
  left: 0;
  width: 56px;
  height: 56px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--foreground, #14171c);
  cursor: grab;
  touch-action: none;
}
.filings-pole:active {
  cursor: grabbing;
}
.filings-pole:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.filings-pole::before,
.filings-pole::after {
  content: '';
  position: absolute;
  inset: calc(50% - 1.5px) 32%;
  border-radius: 9px;
  background: var(--card, #eef0f2);
  transition: scale 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.filings-pole::after {
  rotate: 90deg;
}
.filings-pole[data-south]::after {
  scale: 0 1;
}
.filings-pole {
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .filings-pole:hover {
    box-shadow: 0 0 0 7px color-mix(in srgb, var(--foreground, #14171c) 20%, transparent);
  }
}
.filings-pole:active {
  box-shadow: 0 0 0 14px color-mix(in srgb, var(--foreground, #14171c) 26%, transparent);
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .filings-pole::after {
    transition: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .filings-pole::before,
  .filings-pole::after {
    transition: none;
  }
}
`;
