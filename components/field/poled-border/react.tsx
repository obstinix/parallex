'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function PoledBorder({
  children,
  count = 1700,
  needle = 6,
  band = 15,
  gather = 130,
  stiffness = 60,
  damping = 13,
}: PoledBorderProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ count, needle, band, gather, stiffness, damping });
  const edge = useRef<ReturnType<typeof createPoles>>(null);

  useEffect(() => {
    live.current = { count, needle, band, gather, stiffness, damping };
    edge.current?.lay();
  }, [count, needle, band, gather, stiffness, damping]);

  useEffect(() => {
    const made = createPoles(root.current!, () => live.current);
    edge.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="poled">
      <style href="poled-border" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <div className="poled-inside">{children}</div>
    </div>
  );
}

export type PoledBorderProps = {
  children: ReactNode;
  count?: number;
  needle?: number;
  band?: number;
  gather?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { count: number; needle: number; band: number; gather: number; stiffness: number; damping: number };
type Sliver = { home: number; at: number; speed: number; out: number; own: number; angle: number; heat: number };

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

function createPoles(root: HTMLElement, read: () => Settings) {
  const needles = createNeedles(root.querySelector('canvas')!);
  const inside = root.querySelector<HTMLElement>('.poled-inside')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let room = 56;
  let slivers: Sliver[] = [];
  let data = new Float32Array();
  let width = 0;
  let height = 0;
  let round = 0;
  let whole = 1;
  let pole = 0.1;
  let goal = 0.1;
  let speed = 0;
  let frame = 0;
  let last = 0;

  function spot(share: number) {
    let along = (((share % 1) + 1) % 1) * whole;
    const bend = (Math.PI / 2) * round;
    const sides = [width - 2 * round, height - 2 * round, width - 2 * round, height - 2 * round];
    const corners = [[width - round, round], [width - round, height - round], [round, height - round], [round, round]] as const;
    let side = 0;
    while (side < 3 && along > sides[side]! + bend) along -= sides[side++]! + bend;
    const turn = (side - 1) * (Math.PI / 2) + (round ? Math.max(0, along - sides[side]!) / round : 0);
    const back = Math.max(0, sides[side]! - along);
    const [cx, cy] = corners[side]!;
    const way = side * (Math.PI / 2);
    return { x: cx + Math.cos(turn) * round - Math.cos(way) * back, y: cy + Math.sin(turn) * round - Math.sin(way) * back, turn };
  }

  function lay() {
    const canvas = root.querySelector('canvas')!;
    width = inside.offsetWidth;
    height = inside.offsetHeight;
    if (!width) return;
    const box = inside.getBoundingClientRect();
    room = Math.floor(Math.max(0, Math.min(56, box.left, document.documentElement.clientWidth - box.right)));
    round = Math.min(Number.parseFloat(getComputedStyle(inside).borderTopLeftRadius) || 0, width / 2, height / 2);
    whole = 2 * (width + height - 4 * round) + 2 * Math.PI * round;
    Object.assign(canvas.style, { top: `${-room}px`, left: `${-room}px`, width: `${width + room * 2}px`, height: `${height + room * 2}px` });
    const { count } = read();
    if (slivers.length !== count) {
      slivers = Array.from({ length: count }, (_, i) => {
        const home = (i + Math.random()) / count;
        return { home, at: home, speed: 0, out: Math.random() ** 1.8, own: Math.random(), angle: 0, heat: 0 };
      });
      data = new Float32Array(count * 6);
    }
    needles?.fit(width + room * 2, height + room * 2);
    needles?.ink(readTemper(root));
    move(0);
    needles?.draw(data);
    wake();
  }

  const apart = (a: number, b: number) => ((((a - b) % 1) + 1.5) % 1) - 0.5;

  function move(seconds: number) {
    const { needle, band, gather } = read();
    const poles = [spot(pole), spot(pole + 0.5)];
    let busy = false;
    slivers.forEach((sliver, index) => {
      let wanted = sliver.home;
      let near = 0;
      for (const [each, strong] of [[pole, 1], [pole + 0.5, 0.5]] as const) {
        const far = apart(each, sliver.home) * whole;
        const pull = Math.exp(-((far / gather) ** 2)) * strong;
        wanted += (far * pull * 0.62) / whole;
        near = Math.max(near, pull);
      }
      const off = apart(wanted, sliver.at);
      if (calm.matches || !seconds) Object.assign(sliver, { at: wanted, speed: 0 });
      else {
        sliver.speed += (off * (40 + sliver.own * 70) - sliver.speed * 11) * seconds;
        sliver.at += sliver.speed * seconds;
      }
      const on = spot(sliver.at);
      const out = 1.5 + sliver.out * band * (0.45 + near * 1.9);
      const x = on.x + Math.cos(on.turn) * out;
      const y = on.y + Math.sin(on.turn) * out;
      let [fx, fy] = [Math.cos(on.turn) * 0.0016, Math.sin(on.turn) * 0.0016];
      poles.forEach((each, which) => {
        const [dx, dy] = [x - each.x, y - each.y];
        const force = (which ? -1 : 1) / (dx * dx + dy * dy + 260);
        fx += dx * force * 0.5;
        fy += dy * force * 0.5;
      });
      const turn = Math.atan(Math.tan(Math.atan2(fy, fx) - sliver.angle));
      sliver.angle += turn * (calm.matches || !seconds ? 1 : Math.min(1, seconds * (7 + sliver.own * 9)));
      const quick = Math.abs(sliver.speed) * whole;
      sliver.heat = Math.max(sliver.heat * 0.14 ** seconds, calm.matches ? 0 : Math.min(1, quick / 420));
      busy ||= quick > 1.5 || Math.abs(off) * whole > 0.8 || sliver.heat > 0.02;
      data.set([x + room, y + room, sliver.angle, needle * (0.5 + sliver.own * 0.35 + near * 0.8), sliver.heat, 0.9], index * 6);
    });
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const { stiffness, damping } = read();
    const off = apart(goal, pole);
    speed += (off * stiffness - speed * damping) * Math.max(0, seconds);
    pole += speed * Math.max(0, seconds);
    const settled = calm.matches || (Math.abs(off) < 0.0004 && Math.abs(speed) < 0.001);
    if (settled) {
      pole = goal;
      speed = 0;
    }
    const busy = move(seconds);
    needles?.draw(data);
    root.style.setProperty('--pole-x', `${spot(pole).x.toFixed(1)}px`);
    root.style.setProperty('--pole-y', `${spot(pole).y.toFixed(1)}px`);
    frame = calm.matches || (settled && !busy) ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function aim(x: number, y: number) {
    let best = 0;
    let least = Infinity;
    for (let i = 0; i < 240; i++) {
      const on = spot(i / 240);
      const far = (on.x - x) ** 2 + (on.y - y) ** 2;
      if (far < least) [best, least] = [i / 240, far];
    }
    goal = best;
    wake();
  }

  root.addEventListener(
    'pointermove',
    (event) => {
      const box = inside.getBoundingClientRect();
      aim(event.clientX - box.left, event.clientY - box.top);
    },
    { signal: quit.signal },
  );
  root.addEventListener(
    'focusin',
    (event) => {
      const box = inside.getBoundingClientRect();
      const own = (event.target as Element).getBoundingClientRect();
      aim(own.left - box.left, own.top + own.height / 2 - box.top);
    },
    { signal: quit.signal },
  );
  inside.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== inside) return;
      needles?.ink(readTemper(root));
      needles?.draw(data);
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(lay);
  resized.observe(inside);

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
.poled {
  position: relative;
  width: fit-content;
  max-width: 100%;
  color: var(--foreground, #14171c);
}
.poled canvas {
  position: absolute;
  pointer-events: none;
}
.poled-inside {
  position: relative;
  border-radius: 20px;
  background: var(--card, #eef0f2);
  transition: color 10ms;
}
`;
