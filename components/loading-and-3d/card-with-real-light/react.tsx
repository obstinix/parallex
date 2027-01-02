'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function CardWithRealLight({
  label,
  draw,
  children,
  ratio = 1.6,
  relief = 2.6,
  height = 0.32,
  tilt = 9,
  gloss = 34,
}: CardWithRealLightProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ relief, height, tilt, gloss });
  const card = useRef<ReturnType<typeof createCard>>(null);

  useEffect(() => {
    live.current = { relief, height, tilt, gloss };
    card.current?.wake();
  }, [relief, height, tilt, gloss]);

  useEffect(() => {
    const made = createCard(root.current!, () => live.current, draw);
    card.current = made;
    return () => made.stop();
  }, [draw]);

  return (
    <div ref={root} className="lit" style={{ '--ratio': ratio } as CSSProperties}>
      <style href="card-with-real-light" precedence="component">{css}</style>
      <div className="lit-card">
        <div className="lit-words">{children}</div>
        <canvas aria-hidden="true" />
      </div>
      <button type="button" className="lit-lamp" aria-label={label} />
    </div>
  );
}

export type Layer = 'relief' | 'foil';

export type CardWithRealLightProps = {
  label: string;
  draw: (brush: CanvasRenderingContext2D, layer: Layer, width: number, height: number) => void;
  children: ReactNode;
  ratio?: number;
  relief?: number;
  height?: number;
  tilt?: number;
  gloss?: number;
};

type Settings = { relief: number; height: number; tilt: number; gloss: number };

const vertex = `#version 300 es
in vec2 corner;
out vec2 at;
void main() {
  at = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
uniform sampler2D map;
uniform vec3 lamp;
uniform vec2 lean;
uniform vec3 stock;
uniform float ratio;
uniform float relief;
uniform float gloss;
out vec4 colour;

float grain(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 wild = fract(sin(vec4(dot(cell, vec2(127.1, 311.7)), dot(cell + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(cell + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(cell + 1.0, vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(wild.x, wild.y, f.x), mix(wild.z, wild.w, f.x), f.y);
}

float rise(vec2 p) {
  return texture(map, p).r;
}

void main() {
  vec2 dot1 = vec2(1.0) / vec2(textureSize(map, 0));
  float here = rise(at);
  float foil = texture(map, at).g;
  vec2 slope = vec2(rise(at - vec2(dot1.x, 0.0)) - rise(at + vec2(dot1.x, 0.0)), rise(at - vec2(0.0, dot1.y)) - rise(at + vec2(0.0, dot1.y)));
  vec2 rough = vec2(grain(at * vec2(ratio, 1.0) * 420.0) - grain(at * vec2(ratio, 1.0) * 420.0 + 7.3), grain(at * vec2(ratio, 1.0) * 390.0 + 31.0) - grain(at * vec2(ratio, 1.0) * 390.0 + 53.0));
  vec3 normal = normalize(vec3(slope * relief * mix(4.4, 2.2, foil) + rough * mix(0.11, 0.03, foil) + lean * 0.35, 1.0));
  vec3 spot = vec3((at.x - 0.5) * ratio, at.y - 0.5, here * relief * 0.006);
  vec3 to = lamp - spot;
  float far = length(to);
  to /= far;
  float shadow = 0.0;
  vec2 way = to.xy / vec2(ratio, 1.0);
  for (int i = 1; i <= 18; i++) {
    float along = float(i) * 0.0022;
    float ray = here + along * to.z / (relief * 0.006 + 0.0001);
    shadow = max(shadow, smoothstep(0.0, 0.5, rise(at + way * along) - ray) * (1.0 - float(i) / 19.0));
  }
  float bright = max(dot(normal, to), 0.0) * (1.0 - shadow * 0.8) / (0.55 + far * far * 1.5);
  vec3 eye = normalize(vec3(lean * -0.6, 1.0));
  vec3 halfway = normalize(to + eye);
  float shine = pow(max(dot(normal, halfway), 0.0), gloss) * (1.0 - shadow);
  float wide = pow(max(dot(normal, halfway), 0.0), gloss * 0.16) * (1.0 - shadow * 0.6);
  vec3 warm = vec3(1.0, 0.94, 0.84);
  vec3 paper = stock * (0.24 + bright * 1.35 * warm) + vec3(0.03) * shine;
  vec3 gold = vec3(0.93, 0.68, 0.27);
  vec3 metal = gold * (0.13 + wide * 0.95 / (0.6 + far * 0.9)) + vec3(1.0, 0.9, 0.66) * shine * 1.25 / (0.5 + far);
  vec3 light = mix(paper, metal, foil);
  colour = vec4(pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

function createCard(root: HTMLElement, read: () => Settings, draw: CardWithRealLightProps['draw']) {
  const card = root.querySelector<HTMLElement>('.lit-card')!;
  const canvas = root.querySelector('canvas')!;
  const knob = root.querySelector<HTMLElement>('.lit-lamp')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const gl = canvas.getContext('webgl2', { antialias: false });
  const lamp = { x: 0.24, y: 0.2, vx: 0, vy: 0, goalX: 0.24, goalY: 0.2 };
  let program: WebGLProgram | null = null;
  let held: number | null = null;
  let frame = 0;
  let last = 0;

  if (gl) {
    program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    root.toggleAttribute('data-lit', true);
  }

  function emboss() {
    if (!gl) return;
    const [width, height] = [canvas.width, canvas.height];
    if (!width) return;
    const layers = (['relief', 'foil'] as const).map((layer) => {
      const board = Object.assign(document.createElement('canvas'), { width, height });
      const brush = board.getContext('2d', { willReadFrequently: true })!;
      brush.fillStyle = '#000';
      brush.fillRect(0, 0, width, height);
      brush.fillStyle = brush.strokeStyle = '#fff';
      brush.font = `600 20px ${getComputedStyle(root).fontFamily}`;
      if (layer === 'relief') brush.filter = `blur(${(height / 620).toFixed(2)}px)`;
      draw(brush, layer, width, height);
      return brush.getImageData(0, 0, width, height).data;
    });
    const map = new Uint8Array(width * height * 4);
    for (let i = 0; i < map.length; i += 4) {
      map[i] = layers[0]![i]!;
      map[i + 1] = layers[1]![i]!;
      map[i + 3] = 255;
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, map);
    show();
  }

  function show() {
    const { relief, height, tilt, gloss } = read();
    const [wide, tall] = [root.clientWidth, root.clientHeight];
    const box = { left: card.offsetLeft, top: card.offsetTop, width: card.offsetWidth, height: card.offsetHeight };
    const [x, y] = [(lamp.x * wide - box.left) / box.width - 0.5, (lamp.y * tall - box.top) / box.height - 0.5];
    const [leanX, leanY] = [Math.max(-1, Math.min(1, x * 1.4)), Math.max(-1, Math.min(1, y * 1.4))];
    card.style.transform = `rotateX(${(-leanY * tilt).toFixed(2)}deg) rotateY(${(leanX * tilt).toFixed(2)}deg)`;
    knob.style.transform = `translate(${(lamp.x * wide).toFixed(1)}px, ${(lamp.y * tall).toFixed(1)}px)`;
    if (!gl || !program || !canvas.width) return;
    const ratio = box.width / box.height;
    const set = (name: string) => gl.getUniformLocation(program!, name);
    const stock = (getComputedStyle(root).getPropertyValue('--stock').trim() || '#1b4488').match(/[\da-f]{2}/gi)!.map((part) => (Number.parseInt(part, 16) / 255) ** 2.2);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform3f(set('lamp'), x * ratio, -y, height);
    gl.uniform2f(set('lean'), leanX * 0.16, -leanY * 0.16);
    gl.uniform3f(set('stock'), stock[0]!, stock[1]!, stock[2]!);
    gl.uniform1f(set('ratio'), ratio);
    gl.uniform1f(set('relief'), relief);
    gl.uniform1f(set('gloss'), gloss);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    lamp.vx += ((lamp.goalX - lamp.x) * 190 - lamp.vx * 22) * seconds;
    lamp.vy += ((lamp.goalY - lamp.y) * 190 - lamp.vy * 22) * seconds;
    lamp.x += lamp.vx * seconds;
    lamp.y += lamp.vy * seconds;
    const still = calm.matches || (Math.hypot(lamp.goalX - lamp.x, lamp.goalY - lamp.y) < 0.0006 && Math.hypot(lamp.vx, lamp.vy) < 0.004);
    if (still) Object.assign(lamp, { x: lamp.goalX, y: lamp.goalY, vx: 0, vy: 0 });
    show();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function put(x: number, y: number) {
    lamp.goalX = Math.min(0.97, Math.max(0.03, x));
    lamp.goalY = Math.min(0.97, Math.max(0.03, y));
    wake();
  }

  function point(event: PointerEvent) {
    if (event.pointerType !== 'mouse' && held !== event.pointerId) return;
    const box = root.getBoundingClientRect();
    put((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }

  root.addEventListener('pointerdown', (event) => {
    held = event.pointerId;
    if (event.pointerType !== 'mouse') root.setPointerCapture(event.pointerId);
    point(event);
  }, { signal: quit.signal });
  root.addEventListener('pointermove', point, { signal: quit.signal });
  for (const end of ['pointerup', 'pointercancel'] as const) root.addEventListener(end, () => (held = null), { signal: quit.signal });
  knob.addEventListener('keydown', (event) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!by) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.18 : 0.06;
    put(lamp.goalX + by[0]! * step, lamp.goalY + by[1]! * step);
  }, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    const sharp = Math.min(2, devicePixelRatio || 1);
    const [width, height] = [Math.round(canvas.clientWidth * sharp), Math.round(canvas.clientHeight * sharp)];
    if (width === canvas.width && height === canvas.height) return show();
    canvas.width = width;
    canvas.height = height;
    emboss();
  });
  resized.observe(root);
  document.fonts.ready.then(() => quit.signal.aborted || emboss());

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
      root.toggleAttribute('data-lit', false);
    },
  };
}

const css = `
.lit {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  perspective: 1300px;
  touch-action: pan-y;
  user-select: none;
}
.lit-card {
  position: relative;
  width: min(78%, calc(74vh * var(--ratio)));
  aspect-ratio: var(--ratio);
  overflow: hidden;
  border-radius: 14px;
  background: var(--stock, #1b4488);
}
.lit-card canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lit:not([data-lit]) canvas {
  display: none;
}
.lit[data-lit] .lit-words {
  opacity: 0;
}
.lit-lamp {
  position: absolute;
  top: -22px;
  left: -22px;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: radial-gradient(#fffaf0 0 9px, #c9973a 10px 12px, transparent 13px);
  cursor: grab;
}
.lit-lamp:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
`;
