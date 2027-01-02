'use client';

import { useEffect, useRef, useState } from 'react';

export function PictureInFilings({
  pictures,
  spacing = 6.5,
  needle = 5.2,
  contrast = 1.15,
  stiffness = 46,
  damping = 9,
  start = -140,
}: PictureInFilingsProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ spacing, needle, contrast, stiffness, damping });
  const plate = useRef<ReturnType<typeof createPlate>>(null);
  const [at, setAt] = useState(0);
  const [angle, setAngle] = useState(start);
  const picture = pictures[at % pictures.length]!;

  useEffect(() => {
    live.current = { spacing, needle, contrast, stiffness, damping };
    plate.current?.lay();
  }, [spacing, needle, contrast, stiffness, damping]);

  useEffect(() => {
    const made = createPlate(root.current!, () => live.current, start, setAngle);
    plate.current = made;
    return () => made.stop();
  }, [start]);

  useEffect(() => plate.current?.hang(picture.tone), [picture]);

  return (
    <div className="picture">
      <style href="picture-in-filings" precedence="component">{css}</style>
      <div
        ref={root}
        className="picture-plate"
        role="slider"
        tabIndex={0}
        aria-label={`Light on ${picture.name}`}
        aria-valuemin={-180}
        aria-valuemax={180}
        aria-valuenow={angle}
        aria-valuetext={`From ${angle} degrees`}
      >
        <canvas aria-hidden="true" />
      </div>
      {pictures.length > 1 ? (
        <button type="button" className="picture-next" onClick={() => setAt((at + 1) % pictures.length)}>
          {pictures[(at + 1) % pictures.length]!.name}
        </button>
      ) : null}
    </div>
  );
}

export type Light = { x: number; y: number; z: number };
export type Tone = (x: number, y: number, light: Light) => number;
export type PictureInFilingsProps = {
  pictures: { name: string; tone: Tone }[];
  spacing?: number;
  needle?: number;
  contrast?: number;
  stiffness?: number;
  damping?: number;
  start?: number;
};

type Settings = { spacing: number; needle: number; contrast: number; stiffness: number; damping: number };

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

function createPlate(root: HTMLElement, read: () => Settings, start: number, told: (angle: number) => void) {
  const needles = createNeedles(root.querySelector('canvas')!);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const lamp = { x: 0, y: 0 };
  const goal = { x: 0, y: 0 };
  let tone: Tone = () => 0;
  let places = new Float32Array();
  let sizes = new Float32Array();
  let speeds = new Float32Array();
  let turns = new Float32Array();
  let data = new Float32Array();
  let wipe = 9;
  let side = 1;
  let columns = 0;
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  Object.assign(goal, { x: Math.cos((start * Math.PI) / 180) * 1.2, y: Math.sin((start * Math.PI) / 180) * 1.2 });
  Object.assign(lamp, goal);

  function tint() {
    const temper = readTemper(root);
    side = temper[0]! + temper[1]! + temper[2]! > 1.5 ? -1 : 1;
    needles?.ink(temper);
  }

  function lay() {
    width = root.clientWidth;
    height = root.clientHeight;
    if (!width) return;
    const { spacing } = read();
    columns = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    places = Float32Array.from({ length: columns * rows * 3 }, (_, i) => {
      const at = Math.floor(i / 3);
      if (i % 3 === 2) return Math.random();
      const line = i % 3 ? Math.floor(at / columns) : at % columns;
      return (line + (Math.random() - 0.5) * 0.55) * spacing;
    });
    sizes = new Float32Array(columns * rows);
    speeds = new Float32Array(columns * rows);
    turns = Float32Array.from({ length: columns * rows }, (_, i) => places[i * 3 + 2]! * 3.1);
    data = new Float32Array(columns * rows * 6);
    needles?.fit(width, height);
    tint();
    wake();
  }

  function expose(seconds: number) {
    const { needle, contrast, stiffness, damping } = read();
    const long = Math.hypot(lamp.x, lamp.y, 0.75);
    const light = { x: (lamp.x / long) * side, y: (lamp.y / long) * side, z: 0.75 / long };
    const scale = 2 / Math.min(height, width);
    const count = sizes.length;
    const dark = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      dark[i] = Math.min(1, Math.max(0, tone((places[i * 3]! - width / 2) * scale, (places[i * 3 + 1]! - height / 2) * scale, light) * contrast));
    }
    let busy = false;
    for (let i = 0; i < count; i++) {
      const own = places[i * 3 + 2]!;
      const wanted = wipe < (places[i * 3]! / width) * 0.55 + own * 0.2 ? 0 : dark[i]!;
      if (calm.matches) sizes[i] = dark[i]!;
      else {
        speeds[i]! += ((wanted - sizes[i]!) * stiffness * (0.7 + own * 0.6) - speeds[i]! * damping) * seconds;
        sizes[i]! += speeds[i]! * seconds;
      }
      const gx = (dark[i + 1] ?? 0) - (dark[i - 1] ?? 0);
      const gy = (dark[i + columns] ?? 0) - (dark[i - columns] ?? 0);
      const steep = Math.hypot(gx, gy);
      const grain = steep > 0.015 ? Math.atan2(gy, gx) + Math.PI / 2 : -0.7;
      const off = Math.atan(Math.tan(grain - turns[i]!));
      turns[i]! += off * (calm.matches ? 1 : Math.min(1, seconds * (4 + steep * 60)));
      const quick = Math.abs(speeds[i]!);
      const size = Math.max(0, sizes[i]!);
      busy ||= quick > 0.01 || Math.abs(wanted - sizes[i]!) > 0.01;
      data.set([places[i * 3]!, places[i * 3 + 1]!, turns[i]!, 0.6 + needle * size ** 0.75, calm.matches ? 0 : Math.min(0.95, quick * 0.16), 0.12 + Math.min(0.85, size * 1.5)], i * 6);
    }
    needles?.draw(data);
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    wipe += seconds;
    const ease = calm.matches ? 1 : 1 - Math.exp(-9 * seconds);
    lamp.x += (goal.x - lamp.x) * ease;
    lamp.y += (goal.y - lamp.y) * ease;
    const busy = expose(seconds);
    frame = !calm.matches && (busy || wipe < 1 || Math.hypot(goal.x - lamp.x, goal.y - lamp.y) > 0.004) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function shine(x: number, y: number) {
    Object.assign(goal, { x, y });
    told(Math.round((Math.atan2(y, x) * 180) / Math.PI));
    wake();
  }

  function point(event: PointerEvent) {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse' && !event.buttons) return;
    const box = root.getBoundingClientRect();
    const half = Math.min(box.width, box.height) / 2;
    shine((event.clientX - box.left - box.width / 2) / half, (event.clientY - box.top - box.height / 2) / half);
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowLeft: -12, ArrowDown: -12, ArrowRight: 12, ArrowUp: 12 };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const turn = Math.atan2(goal.y, goal.x) + (step * Math.PI) / 180;
    shine(Math.cos(turn) * 1.2, Math.sin(turn) * 1.2);
  }

  root.addEventListener('pointermove', point, { signal: quit.signal });
  root.addEventListener('pointerdown', point, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      tint();
      wake();
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(lay);
  resized.observe(root);

  return {
    lay,
    hang(next: Tone) {
      tone = next;
      wipe = 0;
      wake();
    },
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
.picture {
  position: relative;
  width: 100%;
  height: 100%;
}
.picture-plate {
  width: 100%;
  height: 100%;
  color: var(--foreground, #14171c);
  touch-action: pan-y;
  cursor: crosshair;
  transition: color 1ms;
}
.picture-plate:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
  border-radius: 20px;
}
.picture-plate canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.picture-next {
  position: absolute;
  right: 18px;
  bottom: 18px;
  min-height: 46px;
  padding: 0 20px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.picture-next:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.picture-next {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.picture-next:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .picture-next:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .picture-next {
    transition: none;
  }
}
`;
