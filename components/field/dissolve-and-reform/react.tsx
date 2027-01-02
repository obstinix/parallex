'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function DissolveAndReform({
  gone,
  children,
  count = 5200,
  sweep = 0.7,
  wind = 520,
  gravity = 1500,
  stiffness = 130,
  onRest,
}: DissolveAndReformProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ count, sweep, wind, gravity, stiffness });
  const dust = useRef<ReturnType<typeof createDust>>(null);
  const rest = useRef(onRest);

  useEffect(() => {
    live.current = { count, sweep, wind, gravity, stiffness };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createDust(root.current!, () => live.current, () => rest.current?.());
    dust.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => dust.current?.turn(gone), [gone]);

  return (
    <div ref={root} className="dissolve">
      <style href="dissolve-and-reform" precedence="component">{css}</style>
      <div className="dissolve-body" inert={gone}>{children}</div>
      <canvas aria-hidden="true" />
    </div>
  );
}

export type DissolveAndReformProps = {
  gone: boolean;
  children: ReactNode;
  count?: number;
  sweep?: number;
  wind?: number;
  gravity?: number;
  stiffness?: number;
  onRest?: () => void;
};

type Settings = { count: number; sweep: number; wind: number; gravity: number; stiffness: number };
type Grain = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  heat: number;
  own: number;
  home: { x: number; y: number; angle: number; at: number };
  heap: { x: number; y: number; angle: number };
  loose: boolean;
  lying: boolean;
};

const room = { side: 90, above: 60, below: 110 };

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

function createDust(root: HTMLElement, read: () => Settings, rested: () => void) {
  const body = root.querySelector<HTMLElement>('.dissolve-body')!;
  const canvas = root.querySelector('canvas')!;
  const needles = createNeedles(canvas);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let grains: Grain[] = [];
  let data = new Float32Array();
  let side = 0;
  let gone = false;
  let front = 0;
  let clock = 0;
  let frame = 0;
  let last = 0;

  function fit() {
    const box = root.getBoundingClientRect();
    const spare = Math.min(box.left, document.documentElement.clientWidth - box.right);
    side = Math.max(0, Math.min(room.side, Math.floor(spare)));
    Object.assign(canvas.style, { left: `${-side}px`, top: `${-room.above}px` });
    const width = root.clientWidth + side * 2;
    const height = root.clientHeight + room.above + room.below;
    Object.assign(canvas.style, { width: `${width}px`, height: `${height}px` });
    needles?.fit(width, height);
    needles?.ink(readTemper(root));
  }

  function grind() {
    const { count } = read();
    const places = trace(body);
    const width = root.clientWidth;
    const bottom = root.clientHeight + room.above + room.below - 6;
    grains = Array.from({ length: places.length ? count : 0 }, (_, index) => {
      const place = places[Math.floor(((index + Math.random()) / count) * places.length)]!;
      const x = place.x + side + Math.random();
      const y = place.y + room.above + Math.random();
      const spread = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      const depth = (1 - spread * spread) * 30;
      const home = { x, y, angle: place.angle, at: (place.x / width) * 0.86 + Math.random() * 0.14 };
      const heap = {
        x: width / 2 + side + spread * width * 0.42,
        y: bottom - Math.random() * depth,
        angle: (Math.random() - 0.5) * 0.9,
      };
      return { x, y, vx: 0, vy: 0, angle: place.angle, heat: 0, own: Math.random(), home, heap, loose: false, lying: false };
    });
    data = new Float32Array(grains.length * 6);
  }

  function uncover() {
    const edge = gone ? front : Math.min(1, front + 0.3);
    body.style.clipPath = edge <= 0 ? '' : `inset(-4px ${edge >= 1 ? '100%' : '-4px'} -4px ${edge * 100}%)`;
    return edge;
  }

  function fall(grain: Grain, seconds: number) {
    const { wind, gravity } = read();
    const gust = Math.sin(grain.y * 0.021 + clock * 3.1) + Math.cos(grain.x * 0.017 - clock * 2.3);
    grain.vx += ((wind * (0.35 + grain.own) + gust * 260 - grain.vx) * 1.7 + (grain.heap.x - grain.x) * 9) * seconds;
    grain.vy += (gravity * (0.55 + grain.own * 0.7) + gust * 420 - grain.vy * 1.1) * seconds;
    grain.x += grain.vx * seconds;
    grain.y += grain.vy * seconds;
    grain.angle = Math.atan2(grain.vy, grain.vx);
    grain.heat = Math.max(grain.heat, Math.min(1, Math.hypot(grain.vx, grain.vy) / 900));
    if (grain.y < grain.heap.y) return;
    Object.assign(grain, grain.heap, { vx: 0, vy: 0, lying: true });
  }

  function rise(grain: Grain, seconds: number) {
    const spring = read().stiffness * (0.6 + grain.own * 0.8);
    const brake = Math.sqrt(spring) * 1.7;
    const dx = grain.home.x - grain.x;
    const dy = grain.home.y - grain.y;
    grain.vx += (dx * spring - grain.vx * brake - grain.vy * (grain.own - 0.5) * 9) * seconds;
    grain.vy += (dy * spring - grain.vy * brake + grain.vx * (grain.own - 0.5) * 9) * seconds;
    grain.x += grain.vx * seconds;
    grain.y += grain.vy * seconds;
    const speed = Math.hypot(grain.vx, grain.vy);
    const wanted = speed > 50 ? Math.atan2(grain.vy, grain.vx) : grain.home.angle;
    grain.angle += Math.atan(Math.tan(wanted - grain.angle)) * Math.min(1, seconds * 16);
    grain.heat = Math.max(grain.heat, Math.min(1, speed / 1100));
    if (Math.abs(dx) + Math.abs(dy) < 1.2 && speed < 30) grain.loose = false;
  }

  function move(seconds: number) {
    clock += seconds;
    const pace = seconds / Math.max(0.05, read().sweep);
    front = gone ? Math.min(1, front + pace) : Math.max(-0.3, front - pace);
    const edge = uncover();
    let busy = gone ? front < 1 : front > -0.3;
    grains.forEach((grain, index) => {
      const cut = grain.home.at < front;
      if (gone && cut) grain.loose = true;
      if (gone && grain.loose && !grain.lying) fall(grain, seconds);
      if (!gone && !cut && grain.loose) {
        grain.lying = false;
        rise(grain, seconds);
      }
      grain.heat *= 0.2 ** seconds;
      busy ||= (grain.loose && !(gone && grain.lying)) || grain.heat > 0.02;
      const covered = !grain.loose && (gone || grain.home.at > edge);
      data.set([grain.x, grain.y, grain.angle, 4 + grain.own * 2.5, grain.heat, covered ? 0 : 0.9], index * 6);
    });
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const busy = move(seconds);
    needles?.draw(data);
    frame = busy ? requestAnimationFrame(tick) : 0;
    if (!busy) rested();
  }

  function jump() {
    front = gone ? 1 : -0.3;
    for (const grain of grains) Object.assign(grain, gone ? grain.heap : grain.home, { vx: 0, vy: 0, heat: 0, loose: gone, lying: gone });
    move(0);
    needles?.draw(data);
  }

  function turn(next: boolean) {
    if (next === gone) return;
    gone = next;
    if (gone && front <= 0) {
      fit();
      front = 0;
      grind();
    }
    if (calm.matches || !needles) {
      jump();
      rested();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const resized = new ResizeObserver(() => {
    if (!gone && front <= 0) return;
    fit();
    grind();
    jump();
  });
  resized.observe(root);
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      needles?.ink(readTemper(root));
      if (data.length) needles?.draw(data);
    },
    { signal: quit.signal },
  );

  return {
    turn,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function trace(body: HTMLElement) {
  const origin = body.getBoundingClientRect();
  const width = Math.ceil(origin.width);
  const height = Math.ceil(origin.height);
  const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
  const range = document.createRange();
  for (const element of body.querySelectorAll<HTMLElement>('*')) {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const shape = [box.left - origin.left, box.top - origin.top, box.width, box.height] as const;
    const radius = Math.min(Number.parseFloat(style.borderTopLeftRadius) || 0, box.height / 2);
    pen.beginPath();
    pen.roundRect(...shape, radius);
    if (element.parentElement === body) {
      pen.lineWidth = 5;
      pen.stroke();
    } else if (!/transparent|, 0\)$/.test(style.backgroundColor)) pen.fill();
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ascent = pen.measureText('x').fontBoundingBoxAscent;
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const text = node.textContent ?? '';
      for (let i = 0; i < text.length; i++) {
        if (!text[i]!.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const letter = range.getBoundingClientRect();
        pen.fillText(text[i]!, letter.left - origin.left, letter.top - origin.top + ascent);
      }
    }
  }
  const { data } = pen.getImageData(0, 0, width, height);
  const inked = (x: number, y: number) => data[(y * width + x) * 4 + 3] ?? 0;
  const places: { x: number; y: number; angle: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (inked(x, y) < 120) continue;
      const gx = inked(x + 2, y) - inked(x - 2, y);
      const gy = inked(x, y + 2) - inked(x, y - 2);
      places.push({ x, y, angle: gx || gy ? Math.atan2(gy, gx) + Math.PI / 2 : 0.3 });
    }
  }
  return places;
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
.dissolve {
  position: relative;
  color: var(--foreground, #14171c);
  transition: color 10ms;
}
.dissolve canvas {
  position: absolute;
  pointer-events: none;
}
`;
