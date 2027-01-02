'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function Wake({
  label,
  boat,
  spacing = 9,
  needle = 4.5,
  waves = 150,
  fading = 0.5,
  pace = 430,
}: WakeProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ spacing, needle, waves, fading, pace });
  const water = useRef<ReturnType<typeof createWater>>(null);

  useEffect(() => {
    live.current = { spacing, needle, waves, fading, pace };
    water.current?.lay();
  }, [spacing, needle, waves, fading, pace]);

  useEffect(() => {
    const made = createWater(root.current!, () => live.current);
    water.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="wake">
      <style href="wake" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <button type="button" className="wake-boat" aria-label={`${label}. Arrow keys steer`}>{boat}</button>
    </div>
  );
}

export type WakeProps = {
  label: string;
  boat: ReactNode;
  spacing?: number;
  needle?: number;
  waves?: number;
  fading?: number;
  pace?: number;
};

type Settings = { spacing: number; needle: number; waves: number; fading: number; pace: number };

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

function createWater(root: HTMLElement, read: () => Settings) {
  const needles = createNeedles(root.querySelector('canvas')!);
  const boat = root.querySelector<HTMLElement>('.wake-boat')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const cell = 8;
  const beat = 1 / 120;
  const ship = { x: 0, y: 0, vx: 0, vy: 0, turn: -0.35 };
  const goal = { x: 0, y: 0 };
  let columns = 0;
  let rows = 0;
  let now = new Float32Array();
  let before = new Float32Array();
  let places = new Float32Array();
  let data = new Float32Array();
  let owed = 0;
  let frame = 0;
  let last = 0;

  function lay() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width) return;
    const { spacing } = read();
    const fresh = !columns;
    columns = Math.ceil(width / cell) + 3;
    rows = Math.ceil(height / cell) + 3;
    now = new Float32Array(columns * rows);
    before = new Float32Array(columns * rows);
    const across = Math.ceil(width / spacing) + 1;
    const down = Math.ceil(height / spacing) + 1;
    places = Float32Array.from({ length: across * down * 3 }, (_, i) => {
      const at = Math.floor(i / 3);
      if (i % 3 === 2) return Math.random();
      const line = i % 3 ? Math.floor(at / across) : at % across;
      return (line + (Math.random() - 0.5) * 0.9) * spacing;
    });
    data = new Float32Array(across * down * 6);
    if (fresh) Object.assign(ship, { x: width * 0.5, y: height * 0.5 });
    ship.x = Math.min(width, ship.x);
    ship.y = Math.min(height, ship.y);
    Object.assign(goal, { x: ship.x, y: ship.y });
    needles?.fit(width, height);
    needles?.ink(readTemper(root));
    show();
    wake();
  }

  function push(x: number, y: number, much: number) {
    const column = Math.round(x / cell) + 1;
    const row = Math.round(y / cell) + 1;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const at = (row + dy) * columns + column + dx;
        if (row + dy > 0 && row + dy < rows - 1 && column + dx > 0 && column + dx < columns - 1) now[at]! += much * Math.exp(-(dx * dx + dy * dy) / 2.4);
      }
    }
  }

  function swell(sailing: boolean) {
    const { waves, fading } = read();
    const carry = Math.min(0.48, (waves * beat / cell) ** 2);
    const keep = Math.exp(-(sailing ? 2 : 4.5) * fading * beat);
    for (let y = 1; y < rows - 1; y++) {
      for (let i = y * columns + 1; i < (y + 1) * columns - 1; i++) {
        const around = now[i - 1]! + now[i + 1]! + now[i - columns]! + now[i + columns]! - 4 * now[i]!;
        before[i] = now[i]! + (now[i]! - before[i]!) * keep + around * carry;
      }
    }
    [now, before] = [before, now];
  }

  function sail(seconds: number) {
    const { pace } = read();
    const [dx, dy] = [goal.x - ship.x, goal.y - ship.y];
    const far = Math.hypot(dx, dy);
    const wanted = far < 3 ? 0 : Math.min(pace, far * 2.6) / far;
    const grip = 1 - Math.exp(-3.4 * seconds);
    ship.vx += (dx * wanted - ship.vx) * grip;
    ship.vy += (dy * wanted - ship.vy) * grip;
    ship.x += ship.vx * seconds;
    ship.y += ship.vy * seconds;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 12) {
      const off = Math.atan2(ship.vy, ship.vx) - ship.turn;
      ship.turn += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, seconds * 6);
      const much = Math.min(1, speed / 300) * 26 * seconds;
      const [cx, cy] = [Math.cos(ship.turn) * 16, Math.sin(ship.turn) * 16];
      push(ship.x + cx, ship.y + cy, much);
      push(ship.x - cx, ship.y - cy, -much);
    }
    return speed;
  }

  function still() {
    for (let i = 0; i < now.length; i++) {
      const far = Math.hypot((i % columns) * cell - cell - ship.x, Math.floor(i / columns) * cell - cell - ship.y);
      now[i] = Math.cos(far / 11) * Math.exp(-far / 80) * 1.4;
    }
  }

  function show() {
    const { needle } = read();
    let highest = 0;
    for (let i = 0; i < places.length; i += 3) {
      const [x, y, own] = [places[i]!, places[i + 1]!, places[i + 2]!];
      const [u, v] = [x / cell + 1, y / cell + 1];
      const at = Math.min(rows - 2, Math.max(1, Math.round(v))) * columns + Math.min(columns - 2, Math.max(1, Math.round(u)));
      const [gx, gy] = [now[at + 1]! - now[at - 1]!, now[at + columns]! - now[at - columns]!];
      const steep = Math.hypot(gx, gy);
      highest = Math.max(highest, steep);
      const weight = Math.min(6, steep * 16);
      const flat = -0.5 + (own - 0.5) * 0.7;
      const crest = Math.atan2(gy, gx) + Math.PI / 2;
      const angle = Math.atan2(Math.sin(2 * flat) + Math.sin(2 * crest) * weight, Math.cos(2 * flat) + Math.cos(2 * crest) * weight) / 2;
      const lift = Math.min(1, steep * 1.7);
      data.set([x + Math.max(-5, Math.min(5, gx * 12)), y + Math.max(-5, Math.min(5, gy * 12)), angle, needle * (0.62 + own * 0.3 + lift * 0.75), Math.min(0.98, steep * 0.75), 0.34 + lift * 0.62], i * 2);
    }
    needles?.draw(data);
    boat.style.transform = `translate(${ship.x.toFixed(1)}px, ${ship.y.toFixed(1)}px) rotate(${ship.turn.toFixed(3)}rad)`;
    return highest;
  }

  function tick(time: number) {
    const seconds = Math.min((time - last) / 1000, 0.032);
    last = time;
    let speed = 0;
    if (calm.matches) {
      Object.assign(ship, { x: goal.x, y: goal.y, vx: 0, vy: 0 });
      still();
    } else {
      speed = sail(seconds);
      owed += seconds;
      for (; owed >= beat; owed -= beat) swell(speed > 20);
    }
    const highest = show();
    frame = !calm.matches && (speed > 3 || highest > 0.02 || Math.hypot(goal.x - ship.x, goal.y - ship.y) > 4) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function send(x: number, y: number) {
    goal.x = Math.min(root.clientWidth - 14, Math.max(14, x));
    goal.y = Math.min(root.clientHeight - 14, Math.max(14, y));
    wake();
  }

  function steer(event: PointerEvent) {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse') return;
    const box = root.getBoundingClientRect();
    send(event.clientX - box.left, event.clientY - box.top);
  }

  function press(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-90, 0], ArrowRight: [90, 0], ArrowUp: [0, -90], ArrowDown: [0, 90] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    send(goal.x + step[0], goal.y + step[1]);
  }

  root.addEventListener('pointermove', steer, { signal: quit.signal });
  root.addEventListener('pointerdown', steer, { signal: quit.signal });
  boat.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      needles?.ink(readTemper(root));
      show();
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
.wake {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 10ms;
}
.wake canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.wake-boat {
  position: absolute;
  top: -22px;
  left: -34px;
  display: grid;
  place-items: center;
  width: 68px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 22px;
  background: none;
  color: inherit;
  pointer-events: none;
}
.wake-boat:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
}
`;
