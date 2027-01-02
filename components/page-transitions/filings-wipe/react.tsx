'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function FilingsWipe({
  pages,
  at,
  time = 0.95,
  count = 4600,
  spread = 62,
  storm = 1,
  onRest,
}: FilingsWipeProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ time, count, spread, storm });
  const wiper = useRef<ReturnType<typeof createWiper>>(null);
  const rest = useRef(onRest);
  const [shown, setShown] = useState([at]);

  useEffect(() => {
    live.current = { time, count, spread, storm };
    rest.current = onRest;
  });

  useEffect(() => {
    const made = createWiper(root.current!, () => live.current, (page) => {
      setShown([page]);
      rest.current?.();
    });
    wiper.current = made;
    return () => made.stop();
  }, []);

  if (!shown.includes(at)) setShown([...shown, at].slice(-2));

  useLayoutEffect(() => wiper.current?.wipe(at), [at]);

  return (
    <div ref={root} className="wipe">
      <style href="filings-wipe" precedence="component">{css}</style>
      {shown.map((page) => (
        <div key={page} className="wipe-page" data-page={page} inert={page !== at}>{pages[page]}</div>
      ))}
      <canvas className="wipe-filings" aria-hidden="true" />
    </div>
  );
}

export type FilingsWipeProps = {
  pages: ReactNode[];
  at: number;
  time?: number;
  count?: number;
  spread?: number;
  storm?: number;
  onRest?: () => void;
};

type Settings = { time: number; count: number; spread: number; storm: number };
type Sliver = { x: number; y: number; vx: number; vy: number; angle: number; heat: number; level: number; aside: number; own: number };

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

function createWiper(root: HTMLElement, read: () => Settings, rested: (page: number) => void) {
  const canvas = root.querySelector<HTMLCanvasElement>('.wipe-filings')!;
  const needles = createNeedles(canvas);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let slivers: Sliver[] = [];
  let data = new Float32Array();
  let width = 0;
  let height = 0;
  let front = 0;
  let goal = 0;
  let seam = 0;
  let covered = true;
  let current = Number(root.querySelector<HTMLElement>('.wipe-page')!.dataset.page);
  let behind = current;
  let clock = 0;
  let frame = 0;
  let last = 0;

  const ease = (share: number) => share * share * (3 - 2 * share);
  const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  function lay() {
    width = root.clientWidth;
    height = root.clientHeight;
    if (!width) return;
    needles?.fit(width, height);
    needles?.ink(readTemper(root));
    const { count } = read();
    slivers = Array.from({ length: count }, () => {
      const level = Math.random();
      return { x: edgeOf(goal), y: level * height, vx: 0, vy: 0, angle: Math.PI / 2, heat: 0, level, aside: bell(), own: Math.random() };
    });
    data = new Float32Array(count * 6);
    front = goal;
    covered = true;
    move(0);
    needles?.draw(data);
  }

  const edgeOf = (side: number) => (side ? width - 5 : 5);

  function mask() {
    for (const page of root.querySelectorAll<HTMLElement>('.wipe-page')) {
      const isNew = Number(page.dataset.page) === current;
      const onLeft = isNew === (goal === 1);
      page.style.zIndex = isNew ? '1' : '0';
      page.style.clipPath = covered ? '' : onLeft ? `inset(0 ${width - seam}px 0 0)` : `inset(0 0 0 ${seam}px)`;
    }
  }

  function move(seconds: number) {
    const { time, spread, storm } = read();
    clock += seconds;
    const way = Math.sign(goal - front);
    front = way > 0 ? Math.min(goal, front + seconds / time) : Math.max(goal, front - seconds / time);
    if (time < 0.02 || calm.matches) front = goal;
    const travelling = front !== goal;
    const eased = ease(front);
    let busy = travelling;
    let sum = 0;
    slivers.forEach((sliver, index) => {
      const home = sliver.level * height;
      const wave = Math.sin(home * 0.011 + clock * 5) * 16 + Math.sin(home * 0.031 - clock * 7.3) * 9;
      const wide = travelling ? spread * (0.35 + Math.sin(front * Math.PI) * 0.9) : 4.5;
      const middle = travelling ? eased * width + wave * storm : edgeOf(goal);
      const swirl = travelling ? Math.sin(sliver.x * 0.02 + sliver.y * 0.017 + clock * 6) * 900 * storm : 0;
      const pull = 90 + sliver.own * 190;
      const brake = Math.sqrt(pull) * 1.25;
      sliver.vx += ((middle + sliver.aside * wide - sliver.x) * pull - sliver.vx * brake) * seconds;
      sliver.vy += ((home - sliver.y) * pull * 0.5 - sliver.vy * brake * 0.7 + swirl) * seconds;
      if (calm.matches) Object.assign(sliver, { x: middle + sliver.aside * wide, y: home, vx: 0, vy: 0 });
      sliver.x += sliver.vx * seconds;
      sliver.y += sliver.vy * seconds;
      sum += sliver.x;
      const speed = Math.hypot(sliver.vx, sliver.vy);
      const wanted = speed > 90 ? Math.atan2(sliver.vy, sliver.vx) : Math.PI / 2 + sliver.aside * 0.25;
      sliver.angle += Math.atan(Math.tan(wanted - sliver.angle)) * Math.min(1, seconds * 14 + (calm.matches ? 1 : 0));
      sliver.heat = Math.max(sliver.heat * 0.18 ** seconds, Math.min(1, speed / 1700));
      busy ||= speed > 4 || sliver.heat > 0.02;
      data.set([sliver.x, sliver.y, sliver.angle, 5 + sliver.own * 5, sliver.heat, 0.95], index * 6);
    });
    seam = sum / slivers.length;
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    const busy = move(seconds);
    const landed = front === goal && Math.abs(seam - edgeOf(goal)) < 14;
    const arriving = landed && !covered;
    covered ||= landed;
    mask();
    needles?.draw(data);
    if (arriving) {
      behind = current;
      rested(current);
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wipe(page: number) {
    if (page === current) return;
    if (page === behind && !covered) goal = 1 - goal;
    else {
      behind = current;
      goal = goal ? 0 : 1;
      front = 1 - goal;
    }
    current = page;
    covered = false;
    mask();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(lay);
  resized.observe(root);
  root.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== root) return;
      needles?.ink(readTemper(root));
      needles?.draw(data);
    },
    { signal: quit.signal },
  );

  return {
    wipe,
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
.wipe {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--foreground, #14171c);
  transition: color 10ms;
}
.wipe-page {
  position: absolute;
  inset: 0;
}
.wipe-filings {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
`;
