export type Shape = { ratio: number; marks: ArrayLike<number> };
export type Pole = { x: number; y: number; strength: number };
export type Settings = { length: number; strength: number; memory: number; heat: number; loose: number; fill: number; poles: Pole[] };
export type Colours = { ink: string; temper: string[]; ground?: string };
export type Needles = ReturnType<typeof createNeedles>;

const vertex = `#version 300 es
precision highp float;
in vec4 place;
in vec2 look;
uniform vec2 size;
uniform float ratio;
uniform float wide;
uniform vec3 temper[6];
out vec2 at;
flat out vec2 reach;
flat out vec4 colour;

void main() {
  reach = vec2(place.w, max(0.5, place.w * wide));
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  at = corner * (reach + 1.0 / ratio);
  vec2 along = vec2(cos(place.z), sin(place.z));
  vec2 spot = place.xy + along * at.x + vec2(-along.y, along.x) * at.y;
  gl_Position = vec4(spot / size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  float shade = clamp(look.x, 0.0, 0.999) * 5.0;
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

const SIZE = 10;

export function createNeedles(canvas: HTMLCanvasElement, read: () => Settings, colours: () => Colours) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false };
  let program: WebGLProgram | null = null;
  let shape: Shape = { ratio: 1, marks: [] };
  let bound = 0;
  let needles = new Float32Array();
  let look = new Float32Array();
  let [width, height, ratio] = [0, 0, 1];
  let passing: Pole | null = null;
  let frame = 0;
  let last = 0;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function start() {
    if (!gl) return;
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
    for (const [name, length, offset] of [['place', 4, 0], ['look', 2, 16]] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, length, gl.FLOAT, false, 24, offset);
      gl.vertexAttribDivisor(at, 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    paint();
  }

  const rgb = (colour: string) => [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16) / 255);

  function paint() {
    if (!gl || !program) return;
    const { ink, temper, ground } = colours();
    gl.uniform3fv(gl.getUniformLocation(program, 'temper'), [ink, ...temper].slice(0, 6).flatMap(rgb));
    const [r, g, b] = ground ? rgb(ground) : [0, 0, 0];
    gl.clearColor(r!, g!, b!, ground ? 1 : 0);
  }

  function unit() {
    const { fill } = read();
    return Math.min((width * fill) / shape.ratio, height * Math.min(0.8, fill));
  }

  function lay(keep: boolean) {
    const before = needles;
    const size = unit();
    const count = shape.marks.length / 3;
    const loose = Math.round(read().loose * (width * height) / 900);
    bound = count;
    needles = new Float32Array((count + loose) * SIZE);
    look = new Float32Array((count + loose) * 6);
    for (let i = 0; i < count + loose; i++) {
      const at = i * SIZE;
      const inside = i < count;
      const n = i - count;
      const x = inside ? width / 2 + shape.marks[i * 3]! * size : ((n * 0.7548776662) % 1) * width;
      const y = inside ? height / 2 + shape.marks[i * 3 + 1]! * size : ((n * 0.5698402910) % 1) * height;
      const angle = inside ? shape.marks[i * 3 + 2]! : chance(n) * Math.PI;
      needles.set([x, y, 0, 0, angle, 0, 0, x, y, angle], at);
      if (!keep) continue;
      if (i * SIZE < before.length) needles.set(before.subarray(at, at + 7), at);
      else needles.set([width * chance(i + 0.3), height + 20 + chance(i) * 90], at);
    }
  }

  function step(seconds: number) {
    const { strength, memory, heat, poles } = read();
    const all = passing ? [...poles, passing] : poles;
    const pull = 20 + 190 * memory;
    const drag = 2 * Math.sqrt(pull) * 0.72 + (1 - memory) * 3;
    let moving = 0;
    for (let at = 0, i = 0; at < needles.length; at += SIZE, i++) {
      const [x, y] = [needles[at]!, needles[at + 1]!];
      let [bx, by] = [0, 0];
      for (const pole of all) {
        const [dx, dy] = [pole.x * width - x, pole.y * height - y];
        const far = dx * dx + dy * dy + 500;
        const force = (pole.strength * strength * 42000) / (far * Math.sqrt(far));
        bx += dx * force;
        by += dy * force;
      }
      const field = Math.hypot(bx, by);
      const held = i < bound ? 1 : 0;
      const give = Math.min(held ? 24 : 9, field * (held ? 0.5 : 0.16)) / (field || 1);
      let ax = (needles[at + 7]! + bx * give - x) * pull;
      let ay = (needles[at + 8]! + by * give - y) * pull;
      if (pointer.on) {
        const [dx, dy] = [x - pointer.x, y - pointer.y];
        const far = dx * dx + dy * dy;
        if (far < 12100) {
          const near = (1 - Math.sqrt(far) / 110) ** 2;
          const out = (near * 9000) / (Math.sqrt(far) + 12);
          ax += dx * out + pointer.vx * near * 42;
          ay += dy * out + pointer.vy * near * 42;
        }
      }
      const vx = (needles[at + 2]! + ax * seconds) * Math.exp(-drag * seconds);
      const vy = (needles[at + 3]! + ay * seconds) * Math.exp(-drag * seconds);
      needles[at] = x + vx * seconds;
      needles[at + 1] = y + vy * seconds;
      needles[at + 2] = vx;
      needles[at + 3] = vy;
      const share = Math.min(1, field * (held ? 0.011 : 0.09));
      const home = needles[at + 9]!;
      const wanted = Math.atan2(Math.sin(home * 2) * (1 - share) + Math.sin(Math.atan2(by, bx) * 2) * share, Math.cos(home * 2) * (1 - share) + Math.cos(Math.atan2(by, bx) * 2) * share) / 2;
      let off = wanted - needles[at + 4]!;
      off -= Math.round(off / Math.PI) * Math.PI;
      const spin = (needles[at + 5]! + (off * 150 + (vx * by - vy * bx) * 0.0002) * seconds) * Math.exp(-13 * seconds);
      needles[at + 4] = needles[at + 4]! + spin * seconds;
      needles[at + 5] = spin;
      const speed = Math.hypot(vx, vy);
      const warm = Math.min(1, needles[at + 6]! + speed * heat * 0.0085 * seconds * 3) * Math.exp(-0.85 * seconds);
      needles[at + 6] = warm;
      if (speed > moving) moving = speed;
      if (Math.abs(spin) * 6 > moving) moving = Math.abs(spin) * 6;
      if (warm > 0.02 && moving < 3) moving = 3;
    }
    return moving;
  }

  function draw() {
    if (!gl || !program || !width) return;
    const { length, heat, poles, strength } = read();
    for (let at = 0, i = 0; at < needles.length; at += SIZE, i++) {
      const held = i < bound;
      let near = 0;
      if (!held) for (const pole of poles) near = Math.max(near, (Math.abs(pole.strength) * strength * 15000) / ((pole.x * width - needles[at]!) ** 2 + (pole.y * height - needles[at + 1]!) ** 2 + 15000));
      const size = length * (held ? 0.72 + chance(i) * 0.56 : 0.42 + near * 0.7) * 0.5;
      look.set([needles[at]!, needles[at + 1]!, needles[at + 4]!, size, heat ? needles[at + 6]! : 0, held ? 1 : 0.2 + Math.min(0.5, near)], i * 6);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
    gl.uniform1f(gl.getUniformLocation(program, 'ratio'), ratio);
    gl.uniform1f(gl.getUniformLocation(program, 'wide'), 0.14);
    gl.bufferData(gl.ARRAY_BUFFER, look, gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, look.length / 6);
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const moving = step(seconds);
    pointer.vx *= 0.82;
    pointer.vy *= 0.82;
    draw();
    frame = moving > 1.2 || passing || (pointer.on && Math.hypot(pointer.vx, pointer.vy) > 1) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !needles.length) return;
    if (calm.matches) {
      for (let i = 0; i < 160; i++) step(0.016);
      for (let at = 6; at < needles.length; at += SIZE) needles[at] = 0;
      return draw();
    }
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function fit(wide: number, tall: number, sharp: number) {
    [width, height, ratio] = [wide, tall, sharp];
    canvas.width = Math.round(wide * sharp);
    canvas.height = Math.round(tall * sharp);
  }

  const point = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && event.type === 'pointerup') return rest();
    const box = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    if (pointer.on) Object.assign(pointer, { vx: pointer.vx * 0.5 + (x - pointer.x) * 30, vy: pointer.vy * 0.5 + (y - pointer.y) * 30 });
    Object.assign(pointer, { x, y, on: true });
    wake();
  };
  const rest = () => {
    pointer.on = false;
    wake();
  };
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerdown', point);
  canvas.addEventListener('pointerup', point);
  canvas.addEventListener('pointerleave', rest);
  const resized = new ResizeObserver(() => {
    const first = !width;
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    fit(canvas.clientWidth, canvas.clientHeight, Math.min(2, devicePixelRatio || 1));
    lay(!first);
    draw();
    wake();
  });
  resized.observe(canvas);
  start();

  return {
    wake,
    repaint() {
      paint();
      draw();
    },
    set(next: Shape) {
      shape = next;
      if (!width) return;
      lay(true);
      wake();
    },
    relay() {
      if (!width) return;
      lay(true);
      wake();
    },
    pass(pole: Pole | null) {
      passing = pole;
      wake();
    },
    still(sharp: number, use: (canvas: HTMLCanvasElement) => void) {
      const before = ratio;
      fit(width, height, sharp);
      draw();
      use(canvas);
      fit(width, height, before);
      draw();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerdown', point);
      canvas.removeEventListener('pointerup', point);
      canvas.removeEventListener('pointerleave', rest);
    },
  };
}
