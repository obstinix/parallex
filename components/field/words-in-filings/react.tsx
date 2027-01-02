'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

export function WordsInFilings({
  words,
  height = 320,
  count = 7000,
  needle = 5,
  stiffness = 70,
  damping = 11,
  reach = 90,
}: WordsInFilingsProps) {
  const [at, setAt] = useState(0);
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ count, needle, stiffness, damping, reach });
  const press = useRef<ReturnType<typeof createPress>>(null);
  const word = words[at % words.length]!;

  useEffect(() => {
    live.current = { count, needle, stiffness, damping, reach };
    press.current?.lay();
  }, [count, needle, stiffness, damping, reach]);

  useEffect(() => {
    const made = createPress(root.current!, () => live.current);
    press.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => press.current?.write(word), [word]);

  return (
    <button
      ref={root}
      type="button"
      className="words"
      style={{ '--height': typeof height === 'number' ? `${height}px` : height } as CSSProperties}
      onClick={() => setAt((now) => (now + 1) % words.length)}
    >
      <style href="words-in-filings" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <span className="words-said" aria-live="polite">{word}</span>
    </button>
  );
}

export type WordsInFilingsProps = {
  words: string[];
  height?: number | string;
  count?: number;
  needle?: number;
  stiffness?: number;
  damping?: number;
  reach?: number;
};

type Settings = { count: number; needle: number; stiffness: number; damping: number; reach: number };
type Goal = { x: number; y: number; angle: number };
type Sliver = Goal & { goal: Goal; vx: number; vy: number; heat: number; wait: number; own: number };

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

function createPress(root: HTMLElement, read: () => Settings) {
  const canvas = root.querySelector('canvas')!;
  const needles = createNeedles(canvas);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const pointer = { x: -999, y: -999 };
  let slivers: Sliver[] = [];
  let data = new Float32Array();
  let word = '';
  let frame = 0;
  let last = 0;

  function goalsFor(text: string, count: number): Goal[] {
    const scale = 3;
    const width = Math.ceil(root.clientWidth / scale);
    const height = Math.ceil(root.clientHeight / scale);
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
    const family = getComputedStyle(root).fontFamily;
    pen.font = `700 100px ${family}`;
    const size = Math.min((width * 92) / pen.measureText(text).width, height * 0.86);
    pen.font = `700 ${size}px ${family}`;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(text);
    pen.fillText(text, width / 2, (height + up - down) / 2);
    const { data: pixels } = pen.getImageData(0, 0, width, height);
    const inked = (x: number, y: number) => pixels[(y * width + x) * 4 + 3] ?? 0;
    const places: number[] = [];
    for (let i = 0; i < width * height; i++) if (pixels[i * 4 + 3]! > 120) places.push(i);
    return Array.from({ length: count }, (_, index) => {
      const place = places[Math.floor(((index + Math.random()) / count) * places.length)] ?? 0;
      const x = place % width;
      const y = Math.floor(place / width);
      let across = 0;
      let along = 0;
      for (const step of [2, 4, 6]) {
        const gx = inked(x + step, y) - inked(x - step, y);
        const gy = inked(x, y + step) - inked(x, y - step);
        across += gx * gx - gy * gy;
        along += 2 * gx * gy;
      }
      const grain = across || along ? Math.atan2(along, across) / 2 + Math.PI / 2 : Math.PI / 2;
      return { x: (x + Math.random()) * scale, y: (y + Math.random()) * scale, angle: grain + (Math.random() - 0.5) * 0.5 };
    });
  }

  function write(next: string, arriving = false) {
    word = next;
    if (!needles || !root.clientWidth || !word) return;
    const { count } = read();
    while (slivers.length < count) {
      const x = Math.random() * root.clientWidth;
      const y = Math.random() * root.clientHeight;
      const goal = { x, y, angle: 0 };
      slivers.push({ x, y, angle: Math.random() * 6.28, goal, vx: 0, vy: 0, heat: 0, wait: 0, own: Math.random() });
    }
    slivers.length = count;
    data = new Float32Array(count * 6);
    const byX = (a: Goal, b: Goal) => a.x - b.x;
    const goals = goalsFor(word, count).sort(byX);
    slivers.sort(byX).forEach((sliver, index) => {
      sliver.goal = goals[index]!;
      sliver.wait = arriving ? 0 : (index / count) * 0.22 + sliver.own * 0.12;
      if (calm.matches) Object.assign(sliver, sliver.goal, { vx: 0, vy: 0, heat: 0 });
    });
    wake();
  }

  function move(seconds: number) {
    const { needle, stiffness, damping, reach } = read();
    const turn = Math.min(1, seconds * 12);
    let busy = false;
    slivers.forEach((sliver, index) => {
      const { goal } = sliver;
      sliver.wait -= seconds;
      if (sliver.wait <= 0 && !calm.matches) {
        const spring = stiffness * (0.55 + sliver.own * 0.9);
        let ax = (goal.x - sliver.x) * spring - sliver.vx * damping;
        let ay = (goal.y - sliver.y) * spring - sliver.vy * damping;
        const dx = sliver.x - pointer.x;
        const dy = sliver.y - pointer.y;
        const away = Math.hypot(dx, dy);
        if (away < reach) {
          const push = ((1 - away / reach) * 9000) / (away + 6);
          ax += dx * push;
          ay += dy * push;
        }
        const bend = (sliver.own - 0.5) * 14;
        ax -= sliver.vy * bend;
        ay += sliver.vx * bend;
        sliver.vx += ax * seconds;
        sliver.vy += ay * seconds;
        sliver.x += sliver.vx * seconds;
        sliver.y += sliver.vy * seconds;
      }
      const speed = Math.hypot(sliver.vx, sliver.vy);
      const wanted = speed > 60 ? Math.atan2(sliver.vy, sliver.vx) : goal.angle;
      const off = Math.atan(Math.tan(wanted - sliver.angle));
      sliver.angle += off * (calm.matches ? 1 : turn);
      sliver.heat = Math.max(sliver.heat * 0.16 ** seconds, Math.min(1, speed / 1100));
      busy ||= speed > 2 || sliver.heat > 0.02 || sliver.wait > 0;
      data.set([sliver.x, sliver.y, sliver.angle, needle * (0.7 + sliver.own * 0.6), sliver.heat, 0.92], index * 6);
    });
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const busy = move(seconds);
    needles?.draw(data);
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !needles) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    if (!root.clientWidth) return;
    needles?.fit(root.clientWidth, root.clientHeight);
    needles?.ink(readTemper(root));
    write(word, true);
  }

  root.addEventListener(
    'pointermove',
    (event) => {
      const box = root.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      wake();
    },
    { signal: quit.signal },
  );
  root.addEventListener(
    'pointerleave',
    () => {
      pointer.x = -999;
      wake();
    },
    { signal: quit.signal },
  );
  root.addEventListener(
    'transitionrun',
    () => {
      needles?.ink(readTemper(root));
      needles?.draw(data);
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  document.fonts.ready.then(() => !quit.signal.aborted && lay());

  return {
    lay,
    write,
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
.words {
  position: relative;
  display: block;
  width: 100%;
  height: var(--height);
  padding: 0;
  border: 0;
  background: none;
  color: var(--foreground, #14171c);
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
  transition: color 10ms;
}
.words:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -6px;
  border-radius: 20px;
}
.words canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.words-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;
