'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

export function MorphingWord({
  words,
  height = 260,
  melt = 5,
  sway = 9,
  stiffness = 120,
  damping = 20,
}: MorphingWordProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ melt, sway, stiffness, damping });
  const mould = useRef<ReturnType<typeof createMould>>(null);
  const [at, setAt] = useState(0);
  const list = words.join('|');

  useEffect(() => {
    live.current = { melt, sway, stiffness, damping };
    mould.current?.wake();
  }, [melt, sway, stiffness, damping]);

  useEffect(() => {
    const made = createMould(root.current!, list.split('|'), () => live.current, setAt);
    mould.current = made;
    return () => made.stop();
  }, [list]);

  return (
    <div
      ref={root}
      className="morph"
      role="slider"
      tabIndex={0}
      aria-label={`From ${words[0]} to ${words.at(-1)}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={at}
      aria-valuetext={at < 50 ? words[0] : words.at(-1)}
      style={{ '--height': `${height}px` } as CSSProperties}
    >
      <style href="morphing-word" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
    </div>
  );
}

export type MorphingWordProps = {
  words: [string, ...string[]];
  height?: number;
  melt?: number;
  sway?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { melt: number; sway: number; stiffness: number; damping: number };

const vertex = `#version 300 es
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  at = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
uniform sampler2D from;
uniform sampler2D to;
uniform float share;
uniform float melt;
uniform float sway;
uniform float time;
uniform vec2 size;
uniform vec3 cold;
uniform vec3 warm;
out vec4 ink;

void main() {
  float loose = 4.0 * share * (1.0 - share);
  vec2 p = at * size;
  vec2 drift = vec2(sin(p.y * 0.021 + time * 1.3) + sin(p.y * 0.047 - time), sin(p.x * 0.017 - time * 1.1)) * sway * loose;
  vec2 a = texture(from, at + (drift * share) / size).rg;
  vec2 b = texture(to, at - (drift * (1.0 - share)) / size).rg;
  vec2 both = mix(a, b, smoothstep(0.0, 1.0, share));
  float d = mix(both.r, (both.g - 0.44) * 60.0, smoothstep(0.0, 0.6, loose)) + melt * loose;
  float cover = clamp(d / fwidth(d) + 0.5, 0.0, 1.0);
  float rim = loose * smoothstep(6.0, 0.0, d);
  ink = vec4(mix(cold, warm, rim), 1.0) * cover;
}`;

function createMould(root: HTMLElement, words: string[], read: () => Settings, told: (percent: number) => void) {
  const canvas = root.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const last = words.length - 1;
  let forms: WebGLTexture[] = [];
  let program: WebGLProgram | null = null;
  let goal = 0;
  let place = 0;
  let speed = 0;
  let clock = 0;
  let before = 0;
  let frame = 0;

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
    gl.getExtension('OES_texture_float_linear');
  }
  const set = (name: string) => gl!.getUniformLocation(program!, name);

  function sweep(grid: Float32Array, width: number, height: number) {
    const long = Math.max(width, height);
    const [line, hull, edge] = [new Float32Array(long), new Int32Array(long), new Float32Array(long + 1)];
    const pass = (start: number, step: number, count: number) => {
      for (let i = 0; i < count; i++) line[i] = grid[start + i * step]!;
      let k = 0;
      hull[0] = 0;
      edge[0] = -Infinity;
      edge[1] = Infinity;
      for (let q = 1; q < count; q++) {
        let cross = 0;
        do {
          const r = hull[k]!;
          cross = (line[q]! + q * q - line[r]! - r * r) / (2 * q - 2 * r);
        } while (cross <= edge[k]! && --k > -1);
        hull[++k] = q;
        edge[k] = cross;
        edge[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < count; q++) {
        while (edge[k + 1]! < q) k++;
        const r = hull[k]!;
        grid[start + q * step] = (q - r) ** 2 + line[r]!;
      }
    };
    for (let x = 0; x < width; x++) pass(x, width, height);
    for (let y = 0; y < height; y++) pass(y * width, 1, width);
  }

  function measure(word: string, width: number, height: number, unit: number) {
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
    const family = getComputedStyle(root).fontFamily;
    pen.font = `700 100px ${family}`;
    const size = Math.min((width * 90) / Math.max(...words.map((each) => pen.measureText(each).width)), height * 0.82);
    pen.font = `700 ${size}px ${family}`;
    pen.textAlign = 'center';
    pen.fillText(word, width / 2, height / 2 + size * 0.31);
    const { data } = pen.getImageData(0, 0, width, height);
    const [outside, inside] = [new Float32Array(width * height), new Float32Array(width * height)];
    for (let i = 0; i < outside.length; i++) {
      const a = data[i * 4 + 3]! / 255;
      outside[i] = a === 1 ? 0 : a === 0 ? 1e12 : Math.max(0, 0.5 - a) ** 2;
      inside[i] = a === 1 ? 1e12 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    sweep(outside, width, height);
    sweep(inside, width, height);
    let soft = Float32Array.from(outside, (_, i) => data[i * 4 + 3]! / 255);
    for (const [step, count] of [[1, width], [width, height], [1, width], [width, height], [1, width], [width, height]] as const) soft = smooth(soft, step, count, Math.round(9 / unit));
    return Float32Array.from({ length: width * height * 2 }, (_, i) => (i % 2 ? soft[i >> 1]! : (Math.sqrt(inside[i >> 1]!) - Math.sqrt(outside[i >> 1]!)) * unit));
  }

  function smooth(grid: Float32Array, step: number, count: number, reach: number) {
    const out = new Float32Array(grid.length);
    for (let line = 0; line < grid.length / count; line++) {
      const start = step === 1 ? line * count : line;
      let sum = 0;
      for (let i = -reach; i < count; i++) {
        sum += grid[start + (i + reach) * step] && i + reach < count ? grid[start + (i + reach) * step]! : 0;
        if (i - reach - 1 >= 0) sum -= grid[start + (i - reach - 1) * step]!;
        if (i >= 0) out[start + i * step] = sum / (reach * 2 + 1);
      }
    }
    return out;
  }

  function lay() {
    if (!gl || !root.clientWidth) return;
    const ratio = Math.min(2, devicePixelRatio);
    const [width, height] = [root.clientWidth, root.clientHeight];
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const unit = Math.max(1, width / 620);
    const [across, down] = [Math.round(width / unit), Math.round(height / unit)];
    for (const form of forms) gl.deleteTexture(form);
    forms = words.map((word) => {
      const form = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, form);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, across, down, 0, gl.RG, gl.FLOAT, measure(word, across, down, unit));
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
      return form;
    });
    gl.uniform2f(set('size'), width, height);
    gl.uniform1i(set('to'), 1);
    tint();
  }

  function colourOf(value: string) {
    const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
    pen.fillStyle = value;
    pen.fillRect(0, 0, 1, 1);
    return [...pen.getImageData(0, 0, 1, 1).data.subarray(0, 3)].map((each) => each / 255);
  }

  function tint() {
    if (!gl) return;
    const style = getComputedStyle(root);
    gl.uniform3fv(set('cold'), colourOf(style.color));
    gl.uniform3fv(set('warm'), colourOf(style.getPropertyValue('--bronze').trim() || '#9a4f2b'));
    draw();
  }

  function draw() {
    if (!gl || !forms.length) return;
    const { melt, sway } = read();
    const spot = Math.min(last, Math.max(0, place));
    const first = Math.min(last - 1, Math.floor(spot));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, forms[first]!);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, forms[first + 1]!);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(set('share'), spot - first);
    gl.uniform1f(set('melt'), melt);
    gl.uniform1f(set('sway'), sway);
    gl.uniform1f(set('time'), clock);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - before) / 1000, 0.032));
    before = now;
    const { stiffness, damping } = read();
    speed += ((goal - place) * stiffness - speed * damping) * seconds;
    place += speed * seconds;
    clock += Math.min(1, Math.abs(speed)) * seconds * 2.4;
    const there = calm.matches || (Math.abs(goal - place) < 0.001 && Math.abs(speed) < 0.004);
    if (there) {
      place = goal;
      speed = 0;
    }
    draw();
    frame = there ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function aim(share: number) {
    goal = Math.min(1, Math.max(0, share)) * last;
    if (calm.matches) goal = Math.round(goal);
    told(Math.round((goal / last) * 100));
    wake();
  }

  function point(event: PointerEvent) {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse' && !event.buttons) return;
    const box = root.getBoundingClientRect();
    aim(((event.clientX - box.left) / box.width - 0.15) / 0.7);
  }

  function press(event: KeyboardEvent) {
    const now = goal / last;
    const moves: Record<string, number> = { ArrowLeft: now - 0.1, ArrowDown: now - 0.1, ArrowRight: now + 0.1, ArrowUp: now + 0.1, Home: 0, End: 1 };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    aim(next);
  }

  root.addEventListener('pointermove', point, { signal: quit.signal });
  root.addEventListener('pointerdown', point, { signal: quit.signal });
  root.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener('transitionrun', tint, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(root);
  document.fonts.ready.then(() => !quit.signal.aborted && lay());

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.morph {
  width: 100%;
  height: var(--height);
  color: var(--foreground, #14171c);
  cursor: ew-resize;
  touch-action: pan-y;
  transition: color 1ms;
}
.morph:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.morph canvas {
  display: block;
  width: 100%;
  height: 100%;
}
`;
