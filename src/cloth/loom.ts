import {
  BITS,
  blurFragment,
  castFragment,
  clothFragment,
  clothVertex,
  fringeVertex,
  shadowFragment,
  shadowVertex,
  sheetVertex,
  STRANDS,
  tackFragment,
  tackVertex,
  threadFragment,
  threadVertex,
} from './shaders.ts';
import type { Weave } from './weave.ts';

export type Dye = { indigo: string; weft: string; topstitch: string };
export type Loom = ReturnType<typeof createLoom>;

type Rgb = [number, number, number];
const SHADOW = 4;
const STRIDE = 9;
const RIM = 13;

const rgb = (colour: string) => [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16) / 255) as Rgb;
const wild = (at: number) => {
  const value = Math.sin(at * 91.345) * 47453.5453;
  return value - Math.floor(value);
};

export function createLoom(canvas: HTMLCanvasElement) {
  const made = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!made) return null;
  const gl = made;

  function build(vertex: string, fragment: string) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) ?? 'The cloth did not link');
    const places = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name)!;
    };
    return { program, at };
  }

  const cloth = build(clothVertex, clothFragment);
  const shadow = build(shadowVertex, shadowFragment);
  const blur = build(sheetVertex, blurFragment);
  const cast = build(sheetVertex, castFragment);
  const thread = build(threadVertex, threadFragment);
  const tack = build(tackVertex, tackFragment);
  const yarn = build(fringeVertex, threadFragment);

  const buffer = () => gl.createBuffer();
  const [points, normals, spots, frays, order, strands, heads, edgings] = [buffer(), buffer(), buffer(), buffer(), buffer(), buffer(), buffer(), buffer()];
  const sheet = gl.createVertexArray();
  gl.bindVertexArray(sheet);
  for (const [which, place, width] of [[points, 0, 3], [normals, 1, 3], [spots, 2, 2], [frays, 3, 2]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, which);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, 0, 0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  const strand = gl.createVertexArray();
  gl.bindVertexArray(strand);
  gl.bindBuffer(gl.ARRAY_BUFFER, strands);
  for (const [place, width, offset] of [[0, 3, 0], [1, 4, 12], [2, 2, 28]] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, STRIDE * 4, offset);
  }
  const head = gl.createVertexArray();
  gl.bindVertexArray(head);
  gl.bindBuffer(gl.ARRAY_BUFFER, heads);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const none = gl.createVertexArray();
  const edging = gl.createVertexArray();
  gl.bindVertexArray(edging);
  gl.bindBuffer(gl.ARRAY_BUFFER, edgings);
  for (const [place, width, offset] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, RIM * 4, offset);
    gl.vertexAttribDivisor(place, 1);
  }

  const print = gl.createTexture();
  const flats = [0, 1].map(() => ({ texture: gl.createTexture(), frame: gl.createFramebuffer() }));
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic');

  let [width, height, ratio] = [0, 0, 1];
  let dye: Record<keyof Dye, Rgb> = { indigo: [0, 0, 0], weft: [1, 1, 1], topstitch: [1, 1, 0] };
  let dusk = 0;
  let strip = new Float32Array(STRIDE * 6 * 2600);
  let used = 0;
  let rim = new Float32Array(RIM * 600);
  let rims = 0;

  function fit(wide: number, tall: number, sharp: number) {
    [width, height, ratio] = [wide, tall, sharp];
    canvas.width = Math.round(wide * sharp);
    canvas.height = Math.round(tall * sharp);
    for (const { texture, frame } of flats) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Math.ceil(wide / SHADOW), Math.ceil(tall / SHADOW), 0, gl.RED, gl.UNSIGNED_BYTE, null);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function wear(next: Dye, night: boolean) {
    dye = { indigo: rgb(next.indigo), weft: rgb(next.weft), topstitch: rgb(next.topstitch) };
    dusk = night ? 1 : 0;
  }

  function printed(art: TexImageSource) {
    gl.bindTexture(gl.TEXTURE_2D, print);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  function put(ax: number, ay: number, az: number, bx: number, by: number, bz: number, from: number, to: number, colour: Rgb, alpha: number, start: number, end: number) {
    if ((used + 6) * STRIDE > strip.length) {
      const larger = new Float32Array(strip.length * 2);
      larger.set(strip);
      strip = larger;
    }
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const [ox, oy] = [-(by - ay) / long / 2, (bx - ax) / long / 2];
    const [r, g, b] = colour;
    const corner = (x: number, y: number, z: number, wide: number, side: number, along: number) => {
      strip.set([x + ox * wide * side, y + oy * wide * side, z, r, g, b, alpha, side, along], used * STRIDE);
      used++;
    };
    corner(ax, ay, az, from, 1, start);
    corner(ax, ay, az, from, -1, start);
    corner(bx, by, bz, to, 1, end);
    corner(bx, by, bz, to, 1, end);
    corner(ax, ay, az, from, -1, start);
    corner(bx, by, bz, to, -1, end);
  }

  function fringe(weave: Weave) {
    const { P, Q, side, beside, corner, twins } = weave;
    rims = 0;
    for (const edge of twins) {
      if (edge >= (weave.nx - 1) * weave.ny + weave.nx * (weave.ny - 1)) continue;
      const [a0, b0, a1, b1] = [side[edge * 4]! * 3, side[edge * 4 + 1]! * 3, side[edge * 4 + 2]! * 3, side[edge * 4 + 3]! * 3];
      if (!weave.cut[edge]) continue;
      const gap = Math.hypot((P[a0]! + P[b0]! - P[a1]! - P[b1]!) / 2, (P[a0 + 1]! + P[b0 + 1]! - P[a1 + 1]! - P[b1 + 1]!) / 2);
      if (gap < 1.5) continue;
      for (let n = 0; n < 2; n++) {
        const snap = 14 + wild(edge * 3.1 + n) ** 2 * 62;
        if (wild(edge * 7.7 + n * 3) < 0.74 || gap > snap) continue;
        const s = (n + wild(edge + n)) / 2;
        const mix = (at: number, to: number, k: number) => P[at + k]! + (P[to + k]! - P[at + k]!) * s;
        const [x, y, z] = [mix(a0, b0, 0), mix(a0, b0, 1), mix(a0, b0, 2)];
        const [u, v, w] = [mix(a1, b1, 0), mix(a1, b1, 1), mix(a1, b1, 2)];
        const sag = (1 - gap / snap) * 5;
        const middle = [(x + u) / 2, (y + v) / 2 + sag, (z + w) / 2] as const;
        put(x, y, z, ...middle, 1.5, 1.2, dye.weft, 0.95, 0, gap / 2);
        put(...middle, u, v, w, 1.2, 1.5, dye.weft, 0.95, gap / 2, gap);
      }
      for (let slot = 0; slot < 2; slot++) {
        const t = beside[edge * 2 + slot]! * 3;
        const [a, c] = slot ? [a1, b1] : [a0, b0];
        let o = 0;
        for (let k = 0; k < 3; k++) {
          const each = corner[t + k]! * 3;
          if (each !== a && each !== c) o = each;
        }
        if ((rims + 1) * RIM > rim.length) {
          const larger = new Float32Array(rim.length * 2);
          larger.set(rim);
          rim = larger;
        }
        const at = rims * RIM;
        for (let k = 0; k < 3; k++) {
          rim[at + k] = P[a + k]!;
          rim[at + 3 + k] = P[c + k]!;
          rim[at + 6 + k] = P[o + k]!;
        }
        rim[at + 9] = edge * 2 + slot;
        rim[at + 10] = gap;
        rim[at + 11] = P[a]! - Q[a]!;
        rim[at + 12] = P[a + 1]! - Q[a + 1]!;
        rims++;
      }
    }
  }

  function seams(weave: Weave, time: number) {
    const { sewn } = weave;
    const dark = dye.indigo.map((each) => each * 0.3) as Rgb;
    const gold = dye.topstitch;
    const last = weave.seams.length - 1;
    weave.seams.forEach((seam, index) => {
      const fresh = weave.sewing && index > last - weave.rips.length ? sewn : 1;
      let front: { x: number; y: number; z: number; nx: number; ny: number } | null = null;
      seam.stitches.forEach((stitch, n) => {
        if (stitch.at > fresh) return;
        const grown = weave.sewing ? Math.min(1, (fresh - stitch.at) * 26) : 1;
        const [x, y, z] = weave.spot(stitch.x, stitch.y);
        const [a, b, c] = weave.spot(stitch.x + stitch.nx * 9.5, stitch.y + stitch.ny * 9.5);
        const [d, e, f] = weave.spot(stitch.x - stitch.nx * 9.5, stitch.y - stitch.ny * 9.5);
        if (Math.hypot(a - d, b - e) > 30 || Math.hypot(x - (a + d) / 2, y - (b + e) / 2) > 7) return;
        const [tx, ty] = [-stitch.ny, stitch.nx];
        put(x - tx * 6.5, y - ty * 6.5, z + 0.8, x + tx * 6.5, y + ty * 6.5, z + 0.8, 2.1, 2.1, dark, 0.72, -2, -2);
        for (const [hx, hy, hz] of [[a, b, c], [d, e, f]] as const) put(hx - 1.6, hy, hz + 1, hx + 1.6, hy, hz + 1, 3.4, 3.4, dark, 0.8, -2, -2);
        const jitter = (wild(n + index * 50) - 0.5) * 1.6;
        const [ex, ey, ez] = [a + (d - a) * grown, b + (e - b) * grown, c + (f - c) * grown];
        const [hx, hy, hz] = [(a + ex) / 2 + tx * jitter, (b + ey) / 2 + ty * jitter, (c + ez) / 2 + 3.5];
        put(a, b, c + 1.5, hx + 1.2, hy + 2, hz - 1, 4.4, 4.4, dark, 0.3, -2, -2);
        put(hx + 1.2, hy + 2, hz - 1, ex, ey, ez + 1.5, 4.4, 4.4, dark, 0.3, -2, -2);
        put(a, b, c + 2, hx, hy, hz, 3, 3.5, gold, 1, 0, 9);
        put(hx, hy, hz, ex, ey, ez + 2, 3.5, 3, gold, 1, 9, 18);
        front = { x: ex, y: ey, z: ez, nx: stitch.nx * (grown < 0.5 ? 1 : -1), ny: stitch.ny * (grown < 0.5 ? 1 : -1) };
      });
      if (!front || fresh >= seam.stitches.at(-1)!.at || !weave.sewing) return;
      const { x, y, z, nx, ny } = front as { x: number; y: number; z: number; nx: number; ny: number };
      const swing = Math.sin(time * 0.02) * 0.25;
      const way = Math.atan2(ny, nx) + 0.55 + swing;
      const [ax, ay] = [x + Math.cos(way) * 46, y + Math.sin(way) * 46];
      const [bx, by] = [x + Math.cos(way) * 84, y + Math.sin(way) * 84];
      const lift = z + 40;
      const loop = [(x + ax) / 2 - ny * 15, (y + ay) / 2 + nx * 15 + 9] as const;
      put(x, y, z + 3, ...loop, lift, 2.6, 2.6, gold, 1, 0, 20);
      put(...loop, lift, ax, ay, lift, 2.6, 2.4, gold, 1, 20, 40);
      put(ax + 5, ay + 9, lift - 4, bx + 5, by + 9, lift - 4, 5, 2, dark, 0.35, -2, -2);
      put(ax, ay, lift, bx, by, lift, 3.6, 0.9, [0.93, 0.95, 0.97], 1, -1, -1);
    });
  }

  function dangle(weave: Weave, time: number) {
    const rip = weave.rips[0];
    if (!rip || weave.sewing || weave.drop !== 'none') return;
    const v = rip.path[Math.round(rip.path.length * 0.3)]! * 3;
    let [x, y, z] = [weave.P[v]!, weave.P[v + 1]! + 2, weave.P[v + 2]! + 5];
    const wind = Math.sin(time * 0.0013) * 0.16 + Math.sin(time * 0.0031 + 1) * 0.07;
    for (let n = 0; n < 15; n++) {
      const turn = Math.PI / 2 + Math.sin(n * 0.62 + 0.6) * (0.75 - n * 0.02) + wind * (0.3 + n * 0.12);
      const [u, w] = [x + Math.cos(turn) * 6.4, y + Math.sin(turn) * 6.4];
      put(x + 3, y + 5, z - 3, u + 3, w + 5, z - 3, 2.4, 2.4, [0, 0, 0], 0.16, -2, -2);
      put(x, y, z, u, w, z, 2.1 - n * 0.03, 2.1 - n * 0.03, dye.weft, 1, n * 6.4, (n + 1) * 6.4);
      [x, y] = [u, w];
    }
  }

  function scraps(weave: Weave) {
    for (const each of weave.loose) {
      if (each.kind === 'tack') continue;
      const bend = wild(Math.round(each.size * 97)) * 2.4 - 1.2;
      let [x, y, turn] = [each.x, each.y, each.turn];
      for (let n = 0; n < 5; n++) {
        const [u, v] = [x + (Math.cos(turn) * each.size) / 5, y + (Math.sin(turn) * each.size) / 5];
        put(x, y, each.z, u, v, each.z, 1.5, 1.4, dye.weft, 0.95, -1, -1);
        [x, y] = [u, v];
        turn += bend * 0.42;
      }
    }
  }

  function draw(weave: Weave, time: number, relief: number, lean: readonly [number, number]) {
    if (gl.isContextLost()) return;
    weave.shade();
    const { count } = weave;
    const open = weave.torn > 0 || weave.drop !== 'none';
    const size = (shape: ReturnType<typeof build>) => {
      gl.useProgram(shape.program);
      gl.uniform2f(shape.at('size'), width, height);
      gl.uniform1f(shape.at('eye'), weave.eye);
    };
    gl.bindVertexArray(sheet);
    for (const [which, data, wide] of [[points, weave.P, 3], [normals, weave.N, 3], [spots, weave.T, 2], [frays, weave.fray, 2]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, which);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * wide), gl.DYNAMIC_DRAW);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, weave.corner, gl.DYNAMIC_DRAW);

    const clear = weave.drop === 'gone';
    if (open && !clear) {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0, 0, Math.ceil(width / SHADOW), Math.ceil(height / SHADOW));
      gl.bindFramebuffer(gl.FRAMEBUFFER, flats[0]!.frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      size(shadow);
      gl.uniform2f(shadow.at('lean'), lean[0], lean[1]);
      gl.drawElements(gl.TRIANGLES, weave.triangles * 3, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(none);
      gl.useProgram(blur.program);
      for (const [to, x, y] of [[1, SHADOW / width, 0], [0, 0, SHADOW / height], [1, (SHADOW * 1.8) / width, 0], [0, 0, (SHADOW * 1.8) / height]] as const) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, flats[to]!.frame);
        gl.bindTexture(gl.TEXTURE_2D, flats[1 - to]!.texture);
        gl.uniform2f(blur.at('step_'), x, y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (open && !clear) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(cast.program);
      gl.bindVertexArray(none);
      gl.bindTexture(gl.TEXTURE_2D, flats[0]!.texture);
      gl.uniform1f(cast.at('depth'), dusk ? 0.62 : 0.46);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    if (!clear) {
      size(cloth);
      gl.bindVertexArray(sheet);
      gl.bindTexture(gl.TEXTURE_2D, print);
      gl.uniform3fv(cloth.at('indigo'), dye.indigo);
      gl.uniform3fv(cloth.at('weft'), dye.weft);
      gl.uniform1f(cloth.at('relief'), relief);
      gl.uniform1f(cloth.at('dusk'), dusk);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.drawElements(gl.TRIANGLES, weave.triangles * 3, gl.UNSIGNED_INT, 0);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

      const metal: number[] = [];
      for (const v of weave.tacked()) metal.push(weave.P[v * 3]!, weave.P[v * 3 + 1]!, weave.P[v * 3 + 2]! + 2, 0);
      const fixed = metal.length / 4;
      for (const each of weave.loose) if (each.kind === 'tack') metal.push(each.x, each.y, each.z, Math.abs(Math.sin(each.y * 0.05)) * 1.6);
      if (fixed || metal.length) {
        size(tack);
        gl.uniform1f(tack.at('ratio'), ratio);
        gl.uniform3fv(tack.at('metal'), dye.topstitch.map((each) => each * 0.92 + 0.04));
        gl.bindVertexArray(head);
        gl.bindBuffer(gl.ARRAY_BUFFER, heads);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(metal), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, metal.length / 4);
      }
    }

    used = 0;
    if (!clear) {
      fringe(weave);
      seams(weave, time);
      dangle(weave, time);
    }
    if (rims && !clear) {
      size(yarn);
      gl.uniform3fv(yarn.at('weft'), dye.weft);
      gl.uniform3fv(yarn.at('indigo'), dye.indigo);
      gl.uniform1f(yarn.at('time'), time % 1e6);
      gl.bindVertexArray(edging);
      gl.bindBuffer(gl.ARRAY_BUFFER, edgings);
      gl.bufferData(gl.ARRAY_BUFFER, rim.subarray(0, rims * RIM), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, STRANDS * BITS * 6, rims);
    }
    scraps(weave);
    if (used) {
      size(thread);
      gl.bindVertexArray(strand);
      gl.bindBuffer(gl.ARRAY_BUFFER, strands);
      gl.bufferData(gl.ARRAY_BUFFER, strip.subarray(0, used * STRIDE), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, used);
    }
  }

  return {
    gl,
    fit,
    wear,
    printed,
    draw,
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
