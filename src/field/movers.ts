import { clamp, distanceToGround, type Ground, wayOut, wrapAngle } from './maths.ts';
import { coverVertex, MAX_GROUNDS, MAX_POLES, MAX_RINGS, moveFragment } from './shaders.ts';

export const TEXTURE_WIDTH = 256;
const MARGIN = 28;
const SPACING = 11;
const RISE = 0.62;

export type Scene = {
  width: number;
  height: number;
  drift: number;
  scroll: number;
  scrollStep: number;
  sheet: boolean;
  since: number;
  strand: number;
  poleCount: number;
  poles: Float32Array;
  grounds: Ground[];
  pointer: Float32Array;
  presence: number;
  rings: Float32Array;
};

export type Seeds = { rows: number; home: Float32Array; aim: Float32Array };

export type Mover = {
  readonly body: WebGLTexture;
  readonly spin: WebGLTexture;
  readonly home: WebGLTexture;
  step(scene: Scene, step: number, count: number): void;
  aimChanged(firstRow: number, lastRow: number): void;
  dispose(): void;
};

export type Gl = WebGL2RenderingContext;

export function texture(gl: Gl, rows: number, data: Float32Array | null) {
  const made = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TEXTURE_WIDTH, rows, 0, gl.RGBA, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return made;
}

export async function program(gl: Gl, vertex: string, fragment: string) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const made = gl.createProgram();
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
    return shader;
  });
  gl.linkProgram(made);
  if (parallel) {
    while (!gl.isContextLost() && !gl.getProgramParameter(made, parallel.COMPLETION_STATUS_KHR)) {
      await new Promise((resolve) => setTimeout(resolve, 12));
    }
  }
  if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error([gl.getProgramInfoLog(made), ...shaders.map((shader) => gl.getShaderInfoLog(shader))].join('\n'));
  }
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  return {
    made,
    at(name: string) {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(made, name));
      return uniforms.get(name)!;
    },
  };
}

export function startingState(seeds: Seeds, width: number, height: number) {
  const body = new Float32Array(seeds.home.length);
  const spin = new Float32Array(seeds.home.length);
  for (let i = 0; i < body.length; i += 4) {
    body[i] = seeds.home[i]! * (width + 2 * MARGIN) - MARGIN;
    body[i + 1] = seeds.home[i + 1]! * (height + 2 * MARGIN) - MARGIN;
    spin[i] = seeds.home[i + 3]! * Math.PI * 2;
  }
  return { body, spin };
}

export async function gpuMover(gl: Gl, seeds: Seeds, width: number, height: number): Promise<Mover> {
  const move = await program(gl, coverVertex, moveFragment);
  const start = startingState(seeds, width, height);
  const home = texture(gl, seeds.rows, seeds.home);
  const aim = texture(gl, seeds.rows, seeds.aim);
  const sides = [0, 1].map(() => {
    const body = texture(gl, seeds.rows, start.body);
    const spin = texture(gl, seeds.rows, start.spin);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, body, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, spin, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    return { body, spin, target };
  });
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('float targets missing');
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const boxes = new Float32Array(MAX_GROUNDS * 4);
  const edges = new Float32Array(MAX_GROUNDS * 4);
  let side = 0;

  return {
    get body() {
      return sides[side]!.body;
    },
    get spin() {
      return sides[side]!.spin;
    },
    home,
    step(scene, step, count) {
      const from = sides[side]!;
      const to = sides[1 - side]!;
      gl.useProgram(move.made);
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.target);
      gl.viewport(0, 0, TEXTURE_WIDTH, Math.ceil(count / TEXTURE_WIDTH));
      gl.disable(gl.BLEND);
      [from.body, from.spin, home, aim].forEach((source, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, source);
      });
      ['uBody', 'uSpin', 'uHome', 'uAim'].forEach((name, unit) => gl.uniform1i(move.at(name), unit));
      const groundCount = Math.min(scene.grounds.length, MAX_GROUNDS);
      for (let i = 0; i < groundCount; i++) {
        const ground = scene.grounds[i]!;
        boxes.set([ground.x, ground.y, ground.halfWidth, ground.halfHeight], i * 4);
        edges.set([ground.radius, ground.pile, +ground.topClosed, +ground.bottomClosed], i * 4);
      }
      gl.uniform2f(move.at('uSize'), scene.width, scene.height);
      gl.uniform1f(move.at('uStep'), step);
      gl.uniform1f(move.at('uDrift'), scene.drift);
      gl.uniform1f(move.at('uScroll'), scene.scroll);
      gl.uniform1f(move.at('uScrollStep'), scene.scrollStep);
      gl.uniform1f(move.at('uSheet'), scene.sheet ? 1 : 0);
      gl.uniform1f(move.at('uSince'), scene.since);
      gl.uniform1f(move.at('uStrand'), scene.strand);
      gl.uniform1i(move.at('uPoleCount'), scene.poleCount);
      gl.uniform4fv(move.at('uPoles'), scene.poles);
      gl.uniform1i(move.at('uGroundCount'), groundCount);
      gl.uniform4fv(move.at('uGrounds'), boxes);
      gl.uniform4fv(move.at('uGroundEdges'), edges);
      gl.uniform4fv(move.at('uPointer'), scene.pointer);
      gl.uniform1f(move.at('uPresence'), scene.presence);
      gl.uniform4fv(move.at('uRings'), scene.rings);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      side = 1 - side;
    },
    aimChanged(firstRow, lastRow) {
      gl.bindTexture(gl.TEXTURE_2D, aim);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        firstRow,
        TEXTURE_WIDTH,
        lastRow - firstRow + 1,
        gl.RGBA,
        gl.FLOAT,
        seeds.aim,
        firstRow * TEXTURE_WIDTH * 4,
      );
    },
    dispose() {
      gl.deleteProgram(move.made);
      for (const made of [home, aim]) gl.deleteTexture(made);
      for (const { body, spin, target } of sides) {
        gl.deleteTexture(body);
        gl.deleteTexture(spin);
        gl.deleteFramebuffer(target);
      }
    },
  };
}

export function cpuMover(gl: Gl, seeds: Seeds, width: number, height: number): Mover {
  const { body, spin } = startingState(seeds, width, height);
  const bodyTexture = texture(gl, seeds.rows, body);
  const spinTexture = texture(gl, seeds.rows, spin);
  const home = texture(gl, seeds.rows, seeds.home);
  const upload = (target: WebGLTexture, data: Float32Array, rows: number) => {
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEXTURE_WIDTH, rows, gl.RGBA, gl.FLOAT, data);
  };

  return {
    body: bodyTexture,
    spin: spinTexture,
    home,
    step(scene, step, count) {
      for (let i = 0; i < count * 4; i += 4) moveOne(body, spin, seeds, scene, step, i);
      const rows = Math.ceil(count / TEXTURE_WIDTH);
      upload(bodyTexture, body, rows);
      upload(spinTexture, spin, rows);
    },
    aimChanged() {},
    dispose() {
      for (const made of [bodyTexture, spinTexture, home]) gl.deleteTexture(made);
    },
  };
}

function moveOne(body: Float32Array, spin: Float32Array, seeds: Seeds, scene: Scene, step: number, i: number) {
  const { home, aim } = seeds;
  const seed = home[i + 2]!;
  const other = home[i + 3]!;
  const held = aim[i + 3]! > 0.5;
  const aimPaged = aim[i + 3]! > 1.5;
  let x = body[i]!;
  let y = body[i + 1]!;
  let vx = body[i + 2]!;
  let vy = body[i + 3]!;
  if (held ? aimPaged : scene.sheet) y -= scene.scrollStep;

  let ax = 0;
  let ay = 0;
  let fx = 0;
  let fy = 0;
  let stream = 0;
  for (let k = 0; k < scene.poleCount; k++) {
    const dx = x - scene.poles[k * 4]!;
    const dy = y - scene.poles[k * 4 + 1]!;
    const q = scene.poles[k * 4 + 2]!;
    const r2 = dx * dx + dy * dy + 64;
    fx += (dx * q) / r2;
    fy += (dy * q) / r2;
    stream += q * Math.atan2(dy, dx);
    const gather = Math.min(((q * q) / (r2 * Math.sqrt(r2))) * 0.62, 0.006);
    ax -= dx * gather;
    ay -= dy * gather;
  }

  const a = y * 0.0049 + x * 0.0016 + scene.drift * 0.23;
  const b = x * 0.0041 - y * 0.0023 - scene.drift * 0.19;
  stream += 0.085 * y - 0.03 * x + 15 * Math.sin(a) + 13 * Math.sin(b);
  fx += 0.085 + 15 * 0.0049 * Math.cos(a) - 13 * 0.0023 * Math.cos(b);
  fy += 0.03 - 15 * 0.0016 * Math.cos(a) - 13 * 0.0041 * Math.cos(b);
  const magnitude = Math.max(Math.hypot(fx, fy), 0.0001);
  const slopeX = -fy / magnitude;
  const slopeY = fx / magnitude;

  let near = 0;
  if (scene.presence > 0.01) {
    const dx = x - scene.pointer[0]!;
    const dy = y - scene.pointer[1]!;
    const r2 = dx * dx + dy * dy;
    near = Math.exp(-r2 / 13000) * scene.presence;
    const r = Math.sqrt(r2 + 60);
    fx += ((dx - dy * 0.55) / r) * near * 0.55;
    fy += ((dy + dx * 0.55) / r) * near * 0.55;
    if (!held) {
      ax += dx * near * 0.0042 + scene.pointer[2]! * near * 0.055;
      ay += dy * near * 0.0042 + scene.pointer[3]! * near * 0.055;
    }
  }

  let quake = 0;
  for (let k = 0; k < MAX_RINGS; k++) {
    const power = scene.rings[k * 4 + 3]!;
    if (power < 0.01) continue;
    const dx = x - scene.rings[k * 4]!;
    const dy = y - scene.rings[k * 4 + 1]!;
    const r = Math.hypot(dx, dy) + 1;
    const ring = Math.exp(-(((r - scene.rings[k * 4 + 2]!) / 54) ** 2)) * power;
    quake += ring;
    if (!held) {
      ax += (dx / r) * ring * 2.1;
      ay += (dy / r) * ring * 2.1;
    }
  }

  const reach = (gx: number, gy: number, stiffness: number, limit: number) => {
    const wx = (gx - x) * stiffness;
    const wy = (gy - y) * stiffness;
    const scale = Math.min(1, limit / Math.max(Math.hypot(wx, wy), 0.001));
    ax += wx * scale;
    ay += wy * scale;
  };
  if (held) {
    ax = 0;
    ay = 0;
    reach(aim[i]!, aim[i + 1]! - (aimPaged ? scene.scroll : 0), 0.026 + 0.024 * seed, 5);
  } else if (!scene.sheet) {
    if (scene.since > (1 - y / scene.height) * 0.1 + seed * 0.16) {
      ax *= 0.2;
      ay = 2.2 + 3 * other;
    }
  } else {
    reach(
      home[i]! * (scene.width + 2 * MARGIN) - MARGIN,
      home[i + 1]! * (scene.height + 2 * MARGIN) - MARGIN,
      0.016,
      3.2 + 5.2 * other * other,
    );
    const level = clamp(Math.floor(Math.log2(scene.strand / (magnitude * SPACING))), 0, 8);
    const gap = scene.strand * 2 ** -level;
    const offset = ((Math.round(stream / gap) - stream / gap) * gap) / magnitude;
    const grip = clamp((other - 0.24) / 0.26, 0, 1) * (1 - near) * 0.05;
    ax += slopeX * offset * grip;
    ay += slopeY * offset * grip;
  }

  let pressed = 0;
  if (!held && (!scene.sheet || scene.since > RISE)) {
    let deepest = 0;
    let pushX = 0;
    let pushY = 0;
    for (const ground of scene.grounds) {
      if (Math.abs(x - ground.x) > ground.halfWidth + 70 || Math.abs(y - ground.y) > ground.halfHeight + 70) continue;
      const distance = distanceToGround(x, y, ground);
      pressed = Math.max(pressed, 1 - clamp(distance / (ground.pile + 8), 0, 1));
      const stand = 2 + seed * seed * ground.pile;
      if (distance >= stand) continue;
      const [dx, dy] = wayOut(x, y, ground);
      const power = Math.min((stand - distance) * 0.3, 7);
      if (distance > 0) {
        ax += dx * power;
        ay += dy * power;
      } else if (distance < deepest) {
        deepest = distance;
        pushX = dx * power;
        pushY = dy * power;
      }
    }
    ax += pushX;
    ay += pushY;
  }

  const falling = !held && !scene.sheet;
  const damping = (falling ? 0.96 : held ? 0.79 : 0.8) ** step;
  vx = (vx + ax * step) * damping;
  vy = (vy + ay * step) * damping;
  x += vx * step;
  y += vy * step;
  const floorLine = scene.height + 36 + other * 180;
  if (falling && y > floorLine) {
    y = floorLine;
    vx = 0;
    vy = 0;
  }

  const firm = 1 - Math.exp(-Math.hypot(fx, fy) * 1.75);
  const off = wrapAngle((held ? aim[i + 2]! : Math.atan2(fy, fx)) - spin[i]!);
  const torque = (0.011 + 0.067 * (held ? 0.7 : firm)) * (0.6 + 0.8 * seed);
  const turn = (spin[i + 1]! + off * torque * step + quake * (other - 0.5) * 0.42 * step) * 0.8 ** step;
  const goal = held ? 0.5 + 0.34 * other : Math.min(1, firm + pressed * 0.07);
  const strength = spin[i + 3]! + (goal - spin[i + 3]!) * Math.min(1, 0.16 * step);
  const stir = Math.max(0, Math.hypot(vx, vy) * 0.05 + Math.abs(turn) * 2.1 - 0.055);
  const warmth = Math.min(1, stir * (0.22 + 0.95 * Math.max(strength, near)));

  body[i] = x;
  body[i + 1] = y;
  body[i + 2] = vx;
  body[i + 3] = vy;
  spin[i] = wrapAngle(spin[i]! + turn * step);
  spin[i + 1] = turn;
  spin[i + 2] = Math.max(spin[i + 2]! * 0.9743 ** step, warmth);
  spin[i + 3] = strength;
}

export const sceneArrays = () => ({
  poles: new Float32Array(MAX_POLES * 4),
  pointer: new Float32Array(4),
  rings: new Float32Array(MAX_RINGS * 4),
});
