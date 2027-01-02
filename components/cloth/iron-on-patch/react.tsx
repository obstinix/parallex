'use client';

import { useEffect, useRef, useState } from 'react';

export function IronOnPatch({
  label,
  draw,
  onStick,
  width = 250,
  height = 156,
  hold = 900,
  folds = 17,
  curl = 19,
  give = 46,
  damping = 5,
}: IronOnPatchProps) {
  const [stuck, setStuck] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ hold, folds, curl, give, damping });
  const patch = useRef<ReturnType<typeof createPatch>>(null);
  const calls = useRef({ draw, onStick });

  useEffect(() => {
    live.current = { hold, folds, curl, give, damping };
    calls.current = { draw, onStick };
    patch.current?.wake();
  }, [hold, folds, curl, give, damping, draw, onStick]);

  useEffect(() => {
    const made = createPatch(root.current!, [width, height], () => live.current, (brush, w, h) => calls.current.draw(brush, w, h), (next) => {
      setStuck(next);
      calls.current.onStick?.(next);
    });
    patch.current = made;
    return () => made.stop();
  }, [width, height]);

  return (
    <div ref={root} className="patch">
      <style href="iron-on-patch" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <button type="button" aria-label={label} aria-pressed={stuck} />
    </div>
  );
}

export type IronOnPatchProps = {
  label: string;
  draw: (brush: CanvasRenderingContext2D, width: number, height: number) => void;
  onStick?: (stuck: boolean) => void;
  width?: number;
  height?: number;
  hold?: number;
  folds?: number;
  curl?: number;
  give?: number;
  damping?: number;
};

type Settings = { hold: number; folds: number; curl: number; give: number; damping: number };

const vertex = `#version 300 es
in vec2 spot;
void main() { gl_Position = vec4(spot, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D heights, art;
uniform vec2 size, cells, place, half_, pressed, way, corner;
uniform vec3 cloth;
uniform float ratio, turn, front, lift, hot, fold, curl;
out vec4 colour;

float tall(vec2 c) { return texelFetch(heights, ivec2(c), 0).r; }

vec3 across(vec2 c) { return vec3(tall(c - vec2(1., 0.)), tall(c), tall(c + vec2(1., 0.))); }

vec3 surface(vec2 p) {
  vec2 u = clamp(p / size, 0., 1.) * (cells - 3.) + 1.;
  vec2 c = floor(u + .5), f = u - c;
  vec2 a = .5 * (.5 - f) * (.5 - f), b = .75 - f * f, d = .5 * (.5 + f) * (.5 + f);
  vec2 da = f - .5, db = -2. * f, dd = f + .5;
  vec3 wx = vec3(a.x, b.x, d.x), wy = vec3(a.y, b.y, d.y), gx = vec3(da.x, db.x, dd.x), gy = vec3(da.y, db.y, dd.y);
  vec3 r0 = across(c + vec2(0., -1.)), r1 = across(c), r2 = across(c + vec2(0., 1.));
  vec3 high = vec3(dot(r0, wx), dot(r1, wx), dot(r2, wx)), lean = vec3(dot(r0, gx), dot(r1, gx), dot(r2, gx));
  vec3 sum = vec3(dot(high, wy), dot(lean, wy), dot(high, gy));
  vec2 cell = size / (cells - 3.);
  return vec3(sum.x, sum.yz / cell);
}

float light(vec2 slope) {
  vec3 n = normalize(vec3(-slope * 2.1, 1.));
  return dot(n, normalize(vec3(-.52, -.66, .78)));
}

vec4 sampled(vec2 q, float blur) {
  vec2 uv = q / (half_ * 2.) + .5;
  vec2 past = step(uv, vec2(-.1)) + step(vec2(1.1), uv);
  return past.x + past.y > 0. ? vec4(0.) : textureLod(art, uv * (1. - .16) + .08, blur);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec3 s = surface(p);
  vec2 slope = s.yz;
  vec2 k = p - slope * 16.;
  float column = abs(fract(k.x / 3.4) - .5) * 2.;
  float stitch = fract(k.y / 2.9 + column * .8);
  float knit = smoothstep(0., .45, stitch) * smoothstep(1., .6, stitch) * (.55 + .45 * column);
  vec3 base = cloth * (.47 + .7 * light(slope)) * (.91 + .13 * knit);

  mat2 back = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  vec2 flat_ = back * (p - place);
  float bond = 1. - smoothstep(front - 34., front, distance(flat_, pressed));
  vec2 q = back * (p - slope * 21. * bond - place);

  vec2 drop = back * (p - place - vec2(5., 8.) * (lift * 1.6 + .16));
  float shade = sampled(drop, 2.4 + lift * 2.).a * (.3 + .16 * (1. - lift));
  float t = dot(q - corner, way);
  float x = fold - t;
  float open_ = fold > .5 ? 1. : 0.;
  if (open_ > 0. && x > 0.) shade *= smoothstep(curl * 3.4, 0., x - curl) ;
  base *= 1. - shade;

  vec4 top = vec4(0.);
  float shine = mix(.96, .5 + .66 * light(slope), bond);
  if (open_ < .5 || x <= 0.) {
    top = sampled(q, 0.);
    top.rgb *= shine;
    if (open_ > 0.) top.rgb *= 1. - .34 * smoothstep(curl * 1.5, 0., -x);
  } else if (x < curl) {
    float angle = asin(x / curl);
    top = sampled(q + way * (fold - curl * angle - t), 0.);
    top.rgb *= shine * (1. - .5 * x / curl);
  }
  float heat = exp(-pow((distance(flat_, pressed) - front) / 26., 2.)) * hot + hot * .1;
  top.rgb = mix(top.rgb, vec3(1., .5, .14) * top.a, min(.72, heat * .8));
  base = base * (1. - top.a) + top.rgb;

  if (open_ > 0. && x < curl) {
    float angle = x > 0. ? 3.14159 - asin(x / curl) : 3.14159;
    float arc = fold - curl * angle + min(x, 0.);
    vec4 under = sampled(q + way * (arc - t), 0.);
    float roll = x > 0. ? x / curl : 0.;
    vec3 glue = vec3(.9, .88, .83) * (.84 + .26 * pow(sin(roll * 3.14159), 2.) - .34 * pow(roll, 6.));
    vec4 dusk = sampled(q + way * (arc - t) + vec2(-4., -7.), 3.);
    base *= 1. - dusk.a * .2 * (1. - under.a);
    base = mix(base, glue, under.a);
  }
  colour = vec4(base, 1.);
}`;

function createPatch(
  root: HTMLElement,
  [wide, tall]: [number, number],
  read: () => Settings,
  paint: (brush: CanvasRenderingContext2D, width: number, height: number) => void,
  tell: (stuck: boolean) => void,
) {
  const canvas = root.querySelector('canvas')!;
  const button = root.querySelector('button')!;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const columns = 52;
  const creases = [
    [-0.02, 0.2, 0.46, 0.62, 0.05, 1],
    [-0.02, 0.38, 0.3, 0.9, 0.06, 0.9],
    [1.02, 0.17, 0.6, 0.5, 0.045, 0.85],
    [1.02, 0.4, 0.62, 0.97, 0.06, 1],
    [0.2, 0.82, 0.74, 0.94, 0.05, 0.6],
    [0.2, 0.02, 0.36, 0.34, 0.05, 0.5],
    [0.82, 0.03, 0.66, 0.3, 0.05, 0.45],
  ] as const;
  let rows = 52;
  let high = new Float32Array(0);
  let speed = new Float32Array(0);
  let rest = new Float32Array(0);
  let [width, height, size] = [0, 0, 1];
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let art: HTMLCanvasElement | null = null;
  let tint: [number, number, number] = [1, 1, 1];
  let [x, y] = [0, 0];
  let [toX, toY] = [0, 0];
  let angle = -0.12;
  let lift = 1;
  let heat = 0;
  let glow = 0;
  let stuck = false;
  let ironing = false;
  let press: [number, number] = [0, 0];
  let fold = 0;
  let folding = 0;
  let pulled: number | null = null;
  let corner: [number, number] = [1, 1];
  let way: [number, number] = [-1, 0];
  let grip: { pointer: number; x: number; y: number; dx: number; dy: number; moved: boolean; peel: boolean } | null = null;
  let hand: [number, number] | null = null;
  let frame = 0;
  let last = 0;

  const halves = () => [(wide * size) / 2, (tall * size) / 2] as const;

  function print() {
    const scale = 2;
    const canvas = document.createElement('canvas');
    const margin = [(wide * 0.08) / 0.84, (tall * 0.08) / 0.84] as const;
    canvas.width = Math.round((wide / 0.84) * scale);
    canvas.height = Math.round((tall / 0.84) * scale);
    const brush = canvas.getContext('2d')!;
    brush.scale(scale, scale);
    brush.translate(...margin);
    brush.save();
    brush.beginPath();
    brush.roundRect(3, 3, wide - 6, tall - 6, 15);
    brush.clip();
    paint(brush, wide, tall);
    brush.globalAlpha = 0.1;
    brush.lineWidth = 1;
    for (const colour of ['#fff', '#000']) {
      brush.strokeStyle = colour;
      brush.beginPath();
      for (let n = -tall; n < wide; n += 3) {
        const from = n + (colour === '#fff' ? 0 : 1.5);
        brush.moveTo(from, 0);
        brush.lineTo(from + tall, tall);
      }
      brush.stroke();
    }
    brush.restore();
    const edge = getComputedStyle(root).getPropertyValue('--edge').trim();
    for (const [thick, colour, gap] of [[9, `color-mix(in srgb, ${edge}, black 26%)`, 0], [8, edge, 1.9]] as const) {
      brush.lineWidth = thick;
      brush.strokeStyle = colour;
      brush.setLineDash(gap ? [gap, 0.8] : []);
      brush.beginPath();
      brush.roundRect(5, 5, wide - 10, tall - 10, 14);
      brush.stroke();
    }
    return canvas;
  }

  function build() {
    if (!gl) return;
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'spot');
    gl.linkProgram(program);
    gl.useProgram(program);
    uniforms = Object.fromEntries(
      ['heights', 'art', 'size', 'cells', 'place', 'half_', 'pressed', 'way', 'corner', 'cloth', 'ratio', 'turn', 'front', 'lift', 'hot', 'fold', 'curl'].map((name) => [name, gl.getUniformLocation(program, name)]),
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniforms.heights!, 0);
    gl.uniform1i(uniforms.art!, 1);
  }

  function dress() {
    art = print();
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    probe.fillStyle = getComputedStyle(root).getPropertyValue('--cloth').trim();
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data as unknown as [number, number, number];
    tint = [r / 255, g / 255, b / 255];
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  function crease() {
    const deep = read().folds * Math.min(1, (width / 430) ** 1.5);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const [u, v] = [(column - 1) / (columns - 3), (row - 1) / (rows - 3)];
        let tall = Math.sin(u * 7 + Math.sin(v * 5) * 1.3) * 0.16;
        for (const [ax, ay, bx, by, wide, high] of creases) {
          const [dx, dy] = [bx - ax, by - ay];
          const s = Math.min(1, Math.max(0, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
          const far = Math.hypot(u - ax - dx * s, v - ay - dy * s) / (wide * (0.7 + s * 0.7));
          tall += high * Math.exp(-far * far) * Math.sin(Math.PI * (0.1 + s * 0.8));
        }
        rest[row * columns + column] = deep * tall;
      }
    }
  }

  function push(px: number, py: number, mx: number, my: number) {
    const { folds } = read();
    const cell = width / (columns - 3);
    const reach = 74 * size;
    const fast = Math.min(40, Math.hypot(mx, my));
    if (fast < 0.5) return;
    const [dx, dy] = [mx / Math.hypot(mx, my), my / Math.hypot(mx, my)];
    for (let row = 1; row < rows - 1; row++) {
      for (let column = 1; column < columns - 1; column++) {
        const [cx, cy] = [(column - 1) * cell - px, (row - 1) * cell - py];
        const far = (cx * cx + cy * cy) / (reach * reach);
        if (far > 4) continue;
        const ahead = (cx * dx + cy * dy) / reach;
        speed[row * columns + column] = speed[row * columns + column]! + ahead * Math.exp(-far * 1.6) * fast * folds * 0.72;
      }
    }
  }

  function wave(seconds: number) {
    const { give, damping } = read();
    const loss = Math.exp(-damping * seconds);
    const pull = give * 11 * seconds;
    let fastest = 0;
    for (let row = 1; row < rows - 1; row++) {
      for (let column = 1; column < columns - 1; column++) {
        const n = row * columns + column;
        const round = high[n - 1]! + high[n + 1]! + high[n - columns]! + high[n + columns]!;
        speed[n] = (speed[n]! + (round - high[n]! - high[n]! - high[n]! - high[n]! - (rest[n - 1]! + rest[n + 1]! + rest[n - columns]! + rest[n + columns]! - rest[n]! - rest[n]! - rest[n]! - rest[n]!)) * pull + (rest[n]! - high[n]!) * give * seconds) * loss;
      }
    }
    for (let n = 0; n < high.length; n++) {
      high[n] = high[n]! + speed[n]! * seconds;
      fastest = Math.max(fastest, Math.abs(speed[n]!) / 7, Math.abs(high[n]! - rest[n]!) * 2);
    }
    return fastest;
  }

  const reach = () => Math.hypot(wide, tall) * size;
  const front = () => {
    const [hw, hh] = halves();
    return stuck ? reach() * 2 : heat * (Math.hypot(hw + Math.abs(press[0]), hh + Math.abs(press[1])) + 34);
  };

  function draw() {
    if (!width) return;
    const { curl } = read();
    const [hw, hh] = halves();
    button.style.transform = `translate(${(x - hw).toFixed(1)}px, ${(y - hh).toFixed(1)}px) rotate(${angle.toFixed(4)}rad)`;
    if (!gl) {
      const brush = canvas.getContext('2d');
      if (!brush || !art) return;
      brush.fillStyle = `rgb(${tint.map((part) => part * 255).join(' ')})`;
      brush.fillRect(0, 0, canvas.width, canvas.height);
      const ratio = canvas.width / width;
      brush.setTransform(ratio, 0, 0, ratio, x * ratio, y * ratio);
      brush.rotate(angle);
      brush.drawImage(art, -hw / 0.84, -hh / 0.84, (hw * 2) / 0.84, (hh * 2) / 0.84);
      brush.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, columns, rows, 0, gl.RED, gl.FLOAT, high);
    const pair = (name: string, a: number, b: number) => gl.uniform2f(uniforms[name]!, a, b);
    const one = (name: string, a: number) => gl.uniform1f(uniforms[name]!, a);
    pair('size', width, height);
    pair('cells', columns, rows);
    pair('place', x, y);
    pair('half_', hw, hh);
    pair('pressed', ...press);
    pair('way', ...way);
    pair('corner', corner[0] * hw, corner[1] * hh);
    gl.uniform3f(uniforms.cloth!, ...tint);
    one('ratio', canvas.width / width);
    one('turn', angle);
    one('front', front());
    one('lift', lift);
    one('hot', glow);
    one('fold', Math.max(0, fold));
    one('curl', Math.max(2, curl * size));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function stick(next: boolean) {
    if (stuck === next) return;
    stuck = next;
    ironing = false;
    heat = next ? 1 : 0;
    corner = [1, 1];
    const [hw, hh] = halves();
    const long = Math.hypot(hw, hh);
    way = [-hw / long, -hh / long];
    tell(next);
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { hold, curl } = read();
    const still = calm.matches;
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * seconds));
    if (still) {
      high.set(rest);
      speed.fill(0);
    }
    const fastest = still ? 0 : Math.max(wave(seconds / 2), wave(seconds / 2));
    if (!stuck) {
      heat = Math.max(0, Math.min(1, heat + (ironing ? (seconds * 1000) / hold : -seconds * 4)));
      if (heat === 1) {
        stick(true);
        for (let n = 0; n < speed.length; n++) speed[n] = speed[n]! * 0.3;
      }
    }
    const warm = ironing ? 1 : 0;
    glow += (warm - glow) * ease(ironing ? 9 : 2.6);
    const up = stuck || ironing ? 0 : grip?.moved ? 1 : 0.34;
    lift += (up - lift) * ease(13);
    x += (toX - x) * ease(26);
    y += (toY - y) * ease(26);
    if (!stuck) angle += ((grip?.moved ? Math.max(-0.3, Math.min(0.3, (toX - x) * 0.006)) : -0.1) - angle) * ease(9);
    const wanted = stuck ? (pulled ?? curl * 0.62 * size) : 0;
    if (still) [fold, folding] = [wanted, 0];
    else {
      folding += ((wanted - fold) * (pulled === null ? 260 : 900) - folding * (pulled === null ? 15 : 50)) * seconds;
      fold += folding * seconds;
    }
    draw();
    const busy = ironing || grip !== null || fastest > 0.5 || glow > 0.01 || (!stuck && heat > 0) || Math.abs(up - lift) > 0.01 || Math.hypot(toX - x, toY - y) > 0.1 || Math.abs(wanted - fold) > 0.1 || Math.abs(folding) > 1 || (!stuck && Math.abs(angle + 0.1) > 0.002);
    if (!busy) glow = 0;
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !width) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function carry(nextX: number, nextY: number) {
    const [hw, hh] = halves();
    const edge = hh * 0.12 + 2;
    toX = Math.max(hw + edge, Math.min(width - hw - edge, nextX));
    toY = Math.max(hh + edge, Math.min(height - hh - edge, nextY));
    wake();
  }

  const local = (px: number, py: number): [number, number] => {
    const [dx, dy] = [px - x, py - y];
    return [dx * Math.cos(angle) + dy * Math.sin(angle), dy * Math.cos(angle) - dx * Math.sin(angle)];
  };
  const spot = (event: PointerEvent): [number, number] => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };

  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const [px, py] = spot(event);
    const [lx, ly] = local(px, py);
    const [hw, hh] = halves();
    button.setPointerCapture(event.pointerId);
    grip = { pointer: event.pointerId, x: px, y: py, dx: x - px, dy: y - py, moved: false, peel: stuck };
    if (stuck) {
      corner = [lx < 0 ? -1 : 1, ly < 0 ? -1 : 1];
      way = [-corner[0] * (hw / Math.hypot(hw, hh)), -corner[1] * (hh / Math.hypot(hw, hh))];
      if (Math.hypot(lx - corner[0] * hw, ly - corner[1] * hh) > 62 * size) grip.peel = false;
    } else {
      press = [lx, ly];
      ironing = true;
    }
    wake();
  }, listen);

  root.addEventListener('pointermove', (event) => {
    const [px, py] = spot(event);
    if (hand && !grip?.moved && !grip?.peel && !ironing) push(px, py, px - hand[0], py - hand[1]);
    hand = [px, py];
    if (grip && event.pointerId === grip.pointer) {
      const far = Math.hypot(px - grip.x, py - grip.y);
      if (grip.peel && stuck) {
        const { curl } = read();
        const [hw, hh] = halves();
        const [ax, ay] = local(grip.x, grip.y);
        const [lx, ly] = local(px, py);
        const [mx, my] = [(lx - ax) * -corner[0], (ly - ay) * -corner[1]];
        const bent = [Math.max(0.12, hw / Math.hypot(hw, hh) + mx / reach()), Math.max(0.12, hh / Math.hypot(hw, hh) + my / reach())] as const;
        const long = Math.hypot(...bent);
        way = [(-corner[0] * bent[0]) / long, (-corner[1] * bent[1]) / long];
        const along = Math.max(0, (lx - ax) * way[0] + (ly - ay) * way[1]);
        const round = Math.PI * curl * size;
        pulled = along < round ? along : (along + round) / 2;
        if (pulled > reach() * 0.56) {
          pulled = null;
          stick(false);
          Object.assign(grip, { moved: true, peel: false, dx: 0, dy: 0 });
          lift = 0.3;
          push(px, py, 30, 24);
        }
      } else if (!stuck && (grip.moved || far > 7)) {
        grip.moved = true;
        ironing = false;
        carry(px + grip.dx, py + grip.dy);
      }
    }
    wake();
  }, listen);
  root.addEventListener('pointerleave', () => {
    hand = null;
  }, listen);
  for (const type of ['pointerup', 'pointercancel'] as const) {
    button.addEventListener(type, () => {
      grip = null;
      pulled = null;
      ironing = false;
      wake();
    }, listen);
  }

  function turn() {
    if (stuck) stick(false);
    else {
      press = [0, 0];
      ironing = true;
    }
    wake();
  }
  button.addEventListener('click', (event) => {
    if (!event.detail) turn();
  }, listen);
  button.addEventListener('keydown', (event) => {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] };
    const step = steps[event.key];
    if (!step || stuck || ironing) return;
    event.preventDefault();
    carry(toX + step[0], toY + step[1]);
  }, listen);
  button.addEventListener('contextmenu', (event) => event.preventDefault(), listen);
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), listen);
  canvas.addEventListener('webglcontextrestored', () => {
    build();
    dress();
    draw();
  }, listen);

  function fit() {
    const before = [width, height] as const;
    [width, height] = [root.clientWidth, root.clientHeight];
    if (!width || !height) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    size = Math.min(1, (width * 0.62) / wide);
    button.style.width = `${wide * size}px`;
    button.style.height = `${tall * size}px`;
    rows = Math.round(((columns - 3) * height) / width) + 3;
    [high, speed, rest] = [new Float32Array(columns * rows), new Float32Array(columns * rows), new Float32Array(columns * rows)];
    crease();
    high.set(rest);
    const [u, v] = before[0] ? [toX / before[0], toY / before[1]] : [0.5, 0.46];
    [x, y] = [toX, toY] = [u * width, v * height];
    dress();
    draw();
    wake();
  }

  build();
  const resized = new ResizeObserver(fit);
  void document.fonts.ready.then(() => quit.signal.aborted || resized.observe(root));

  return {
    wake() {
      if (!width) return;
      crease();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.patch {
  --cloth: #f0b429;
  --edge: #e8482f;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  touch-action: pan-y;
  user-select: none;
  -webkit-touch-callout: none;
}
.patch canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.patch button {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: none;
  cursor: grab;
  touch-action: none;
}
.patch button:active {
  cursor: grabbing;
}
.patch button:focus-visible {
  outline: 3px solid #14171c;
  outline-offset: 4px;
}
.patch button {
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .patch button:hover {
    box-shadow: 0 0 0 4px rgb(255 255 255 / 0.4);
  }
}
@media (prefers-reduced-motion: reduce) {
  .patch button {
    transition: none;
  }
}
`;
