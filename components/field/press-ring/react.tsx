'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function PressRing({
  children,
  spacing = 9,
  needle = 4.2,
  pace = 540,
  width = 13,
  push = 12,
  apart = 0.11,
}: PressRingProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ spacing, needle, pace, width, push, apart });
  const sheet = useRef<ReturnType<typeof createSheet>>(null);

  useEffect(() => {
    live.current = { spacing, needle, pace, width, push, apart };
    sheet.current?.lay();
  }, [spacing, needle, pace, width, push, apart]);

  useEffect(() => {
    const made = createSheet(root.current!, () => live.current);
    sheet.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="press-ring">
      <style href="press-ring" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <div className="press-ring-front">{children}</div>
    </div>
  );
}

export type PressRingProps = {
  children: ReactNode;
  spacing?: number;
  needle?: number;
  pace?: number;
  width?: number;
  push?: number;
  apart?: number;
};

type Settings = { spacing: number; needle: number; pace: number; width: number; push: number; apart: number };
type Ring = { x: number; y: number; age: number; from: number };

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

function createSheet(root: HTMLElement, read: () => Settings) {
  const needles = createNeedles(root.querySelector('canvas')!);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let places = new Float32Array();
  let heat = new Float32Array();
  let data = new Float32Array();
  let rings: Ring[] = [];
  let frame = 0;
  let last = 0;

  function lay() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width) return;
    const { spacing } = read();
    const across = Math.ceil(width / spacing) + 1;
    const down = Math.ceil(height / spacing) + 1;
    places = Float32Array.from({ length: across * down * 3 }, (_, i) => {
      const at = Math.floor(i / 3);
      if (i % 3 === 2) return Math.random();
      const line = i % 3 ? Math.floor(at / across) : at % across;
      return (line + (Math.random() - 0.5) * 0.9) * spacing;
    });
    heat = new Float32Array(across * down);
    data = new Float32Array(across * down * 6);
    needles?.fit(width, height);
    needles?.ink(readTemper(root));
    show(0);
  }

  function show(seconds: number) {
    const { needle, pace, width, push } = read();
    const cooling = 0.004 ** seconds;
    let hottest = 0;
    for (let i = 0; i < heat.length; i++) {
      const [x, y, own] = [places[i * 3]!, places[i * 3 + 1]!, places[i * 3 + 2]!];
      const flat = Math.sin(x * 0.006 + y * 0.004) * 0.5 + 0.35 + (own - 0.5) * 0.5;
      let [cos, sin] = [Math.cos(2 * flat), Math.sin(2 * flat)];
      let [dx, dy, most] = [0, 0, 0];
      for (const ring of rings) {
        if (ring.age < 0) continue;
        const [rx, ry] = [x - ring.x, y - ring.y];
        const far = Math.hypot(rx, ry) || 1;
        const off = (far - ring.from - ring.age * pace) / width;
        if (off > 2.6 || off < -2.6) continue;
        const band = Math.exp(-off * off) * Math.exp(-ring.age * 1.2);
        const way = Math.atan2(ry, rx);
        cos += Math.cos(2 * way) * band * 7;
        sin += Math.sin(2 * way) * band * 7;
        dx += (rx / far) * band * push;
        dy += (ry / far) * band * push;
        most = Math.max(most, band);
      }
      heat[i] = Math.max(heat[i]! * cooling, most);
      hottest = Math.max(hottest, heat[i]!);
      data.set([x + dx, y + dy, Math.atan2(sin, cos) / 2, needle * (0.65 + own * 0.3 + most * 0.9), Math.min(0.98, heat[i]! * 1.15), 0.36 + Math.min(0.6, heat[i]!)], i * 6);
    }
    needles?.draw(data);
    return hottest;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { pace } = read();
    const reach = Math.hypot(root.clientWidth, root.clientHeight);
    for (const ring of rings) ring.age += seconds;
    rings = rings.filter((ring) => ring.age * pace < reach && ring.age < 3);
    const hottest = show(seconds);
    frame = rings.length || hottest > 0.02 ? requestAnimationFrame(tick) : 0;
  }

  function press(x: number, y: number, count: number, from = 0) {
    const { apart } = read();
    if (calm.matches) {
      heat.forEach((_, i) => (heat[i] = Math.exp(-(((Math.hypot(places[i * 3]! - x, places[i * 3 + 1]! - y) - from - 30) / 18) ** 2))));
      show(0);
      heat.fill(0);
      return;
    }
    for (let i = 0; i < count; i++) rings.push({ x, y, age: -i * apart, from });
    rings = rings.slice(-24);
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  root.addEventListener(
    'click',
    (event) => {
      const box = root.getBoundingClientRect();
      const button = (event.target as Element).closest<HTMLElement>('button, a, [data-rings]');
      if (!button) return press(event.clientX - box.left, event.clientY - box.top, 1);
      const own = button.getBoundingClientRect();
      press(own.left + own.width / 2 - box.left, own.top + own.height / 2 - box.top, Number(button.dataset.rings ?? 1), Math.min(own.width, own.height) / 2);
    },
    { signal: quit.signal },
  );
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      needles?.ink(readTemper(root));
      show(0);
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
.press-ring {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 10ms;
}
.press-ring canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.press-ring-front {
  position: relative;
  display: grid;
  place-items: center;
  height: 100%;
}
`;
