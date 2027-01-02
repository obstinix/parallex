const place = `
uniform vec2 size;
uniform float eye;
vec4 placed(vec3 p, float ahead) {
  vec2 middle = size * 0.5;
  vec2 q = middle + (p.xy - middle) * (1.0 + p.z / eye);
  return vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, -(p.z + ahead) / 2400.0, 1.0);
}`;

const noise = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cloud(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

const frayed = `
float keepOf(vec2 x, vec2 fray) {
  float warp = hash(vec2(floor(x.x / 2.1), floor(x.y / 31.0)));
  float weft = hash(vec2(floor(x.x / 31.0) + 7.0, floor(x.y / 2.1)));
  float down = 1.0 - fray.x - (0.06 + 0.52 * warp * warp);
  float along = 1.0 - fray.y - (0.06 + 0.52 * weft * weft);
  return min(down, along);
}`;

export const clothVertex = `#version 300 es
layout(location = 0) in vec3 point;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 spot;
layout(location = 3) in vec2 fray;
out vec3 facing;
out vec2 at;
out vec2 torn;
${place}
void main() {
  gl_Position = placed(point, 0.0);
  facing = normal;
  at = spot;
  torn = fray;
}`;

export const clothFragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D print;
uniform vec3 indigo;
uniform vec3 weft;
uniform float relief;
uniform float dusk;
in vec3 facing;
in vec2 at;
in vec2 torn;
out vec4 ink;
${noise}
${frayed}
void main() {
  vec2 x = at * size;
  float keep = keepOf(x, torn);
  float edge = clamp(keep / max(fwidth(keep), 0.0001) + 0.5, 0.0, 1.0);
  if (edge < 0.06) discard;

  float ridge = fract((x.x + x.y) / 4.4);
  float line = smoothstep(0.0, 0.34, ridge) * smoothstep(1.0, 0.66, ridge);
  float slub = mix(hash(vec2(floor(x.x / 1.6), floor(x.y / 47.0))), hash(vec2(floor(x.x / 1.6), floor(x.y / 47.0) + 1.0)), fract(x.y / 47.0)) - 0.5;
  float fade = cloud(x / 190.0) * 0.62 + cloud(x / 61.0 + 9.0) * 0.38 - 0.5;
  vec3 colour = indigo * (0.82 + 0.3 * line + slub * 0.13 + fade * 0.16);
  float fleck = hash(floor(x / vec2(2.1, 2.1)) + 3.0);
  colour = mix(colour, weft, (1.0 - line) * (0.05 + 0.13 * fleck * fleck));

  vec2 hem = min(x, size - x);
  float border = min(hem.x, hem.y);
  float roped = 0.5 + 0.5 * sin((hem.x < hem.y ? x.y : x.x) * 0.31 + border * 0.42);
  colour = mix(colour, weft, smoothstep(34.0, 20.0, border) * roped * 0.07);

  vec4 letter = texture(print, at);
  colour = mix(colour, letter.rgb * (0.93 + 0.09 * line + slub * 0.05), letter.a * (0.985 - 0.06 * (1.0 - line) * fleck));

  bool back = !gl_FrontFacing;
  if (back) colour = mix(weft * (0.84 + slub * 0.1), indigo * 1.1, 0.24 + 0.3 * line);

  float worn = max(torn.x, torn.y);
  colour = mix(colour, weft * 1.04, smoothstep(0.34, 0.92, worn) * 0.84);

  vec3 n = normalize(facing);
  if (n.z < 0.0) n = -n;
  n = normalize(vec3(n.xy * relief * 1.25, max(n.z, 0.06)));
  float key = max(dot(n, normalize(vec3(-0.5, -0.66, 0.74))), 0.0);
  float fill = max(dot(n, normalize(vec3(0.7, 0.3, 0.6))), 0.0);
  float flat_ = dot(vec3(0.0, 0.0, 1.0), normalize(vec3(-0.5, -0.66, 0.74)));
  float flatFill = dot(vec3(0.0, 0.0, 1.0), normalize(vec3(0.7, 0.3, 0.6)));
  float light = 1.0 + (key - flat_) * mix(1.34, 1.1, dusk) + (fill - flatFill) * 0.34;
  colour *= clamp(light, 0.16, 1.72);
  ink = vec4(colour, 1.0) * edge;
}`;

export const shadowVertex = `#version 300 es
layout(location = 0) in vec3 point;
${place}
uniform vec2 lean;
void main() {
  gl_Position = placed(vec3(point.xy + lean * (16.0 + max(point.z, 0.0) * 0.9), 0.0), 0.0);
}`;

export const shadowFragment = `#version 300 es
precision mediump float;
out vec4 ink;
void main() {
  ink = vec4(1.0);
}`;

export const sheetVertex = `#version 300 es
out vec2 at;
void main() {
  at = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;

export const blurFragment = `#version 300 es
precision highp float;
uniform sampler2D from;
uniform vec2 step_;
in vec2 at;
out vec4 ink;
void main() {
  float sum = texture(from, at).r * 0.1964;
  sum += (texture(from, at + step_ * 1.41).r + texture(from, at - step_ * 1.41).r) * 0.2969;
  sum += (texture(from, at + step_ * 3.29).r + texture(from, at - step_ * 3.29).r) * 0.0945;
  sum += (texture(from, at + step_ * 5.18).r + texture(from, at - step_ * 5.18).r) * 0.0104;
  ink = vec4(sum);
}`;

export const castFragment = `#version 300 es
precision mediump float;
uniform sampler2D from;
uniform float depth;
in vec2 at;
out vec4 ink;
void main() {
  ink = vec4(0.0, 0.0, 0.0, texture(from, at).r * depth);
}`;

export const threadVertex = `#version 300 es
layout(location = 0) in vec3 point;
layout(location = 1) in vec4 colour;
layout(location = 2) in vec2 round;
out vec4 tint;
out vec2 across;
${place}
void main() {
  gl_Position = placed(point, 2.0);
  tint = colour;
  across = round;
}`;

export const threadFragment = `#version 300 es
precision highp float;
in vec4 tint;
in vec2 across;
out vec4 ink;
void main() {
  float s = across.x;
  float twist = across.y < 0.0 ? 1.0 : 0.88 + 0.2 * smoothstep(-0.4, 0.5, sin(across.y * 1.5 + s * 2.4));
  float body = across.y < -1.5 ? 1.0 : 0.58 + 0.56 * sqrt(max(0.0, 1.0 - (s + 0.25) * (s + 0.25) * 0.7));
  float soft = clamp((1.0 - abs(s)) / max(fwidth(s), 0.0001) + 0.25, 0.0, 1.0);
  ink = vec4(tint.rgb * body * twist, 1.0) * tint.a * soft;
}`;

export const tackVertex = `#version 300 es
layout(location = 0) in vec4 point;
uniform float ratio;
out float turn;
${place}
void main() {
  gl_Position = placed(point.xyz, 5.0);
  gl_PointSize = 13.0 * ratio;
  turn = point.w;
}`;

export const tackFragment = `#version 300 es
precision highp float;
uniform vec3 metal;
in float turn;
out vec4 ink;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p.x *= 1.0 + turn;
  float far = length(p);
  float body = smoothstep(0.78, 0.68, far);
  float shade = smoothstep(1.0, 0.5, length(p - vec2(0.12, 0.2)));
  float lit = smoothstep(0.55, 0.0, length(p + vec2(0.24, 0.28)));
  float groove = smoothstep(0.06, 0.0, abs(far - 0.44));
  vec3 colour = metal * (0.72 + 0.36 * (1.0 - far) - groove * 0.22) + lit * 0.5;
  ink = vec4(colour * body, max(body, shade * 0.34));
}`;

export const STRANDS = 9;
export const BITS = 4;

export const fringeVertex = `#version 300 es
layout(location = 0) in vec3 from;
layout(location = 1) in vec3 to;
layout(location = 2) in vec3 inner;
layout(location = 3) in vec4 about;
uniform vec3 weft;
uniform vec3 indigo;
uniform float time;
out vec4 tint;
out vec2 across;
${place}
${noise}
void main() {
  int strand = gl_VertexID / ${BITS * 6};
  int rest = gl_VertexID % ${BITS * 6};
  int bit = rest / 6;
  int which = rest % 6;
  float end = which == 2 || which == 3 || which == 5 ? 1.0 : 0.0;
  float side = which == 0 || which == 2 || which == 3 ? 1.0 : -1.0;
  float key = about.x * 0.137 + float(strand) * 7.31;
  vec2 seed = vec2(key, key * 1.7 + 3.0);
  float s = (float(strand) + hash(seed)) / ${STRANDS}.0;
  vec3 base = mix(from, to, s);
  vec3 away = base - inner;
  away /= max(length(away), 0.001);
  float spare = hash(seed + 5.0);
  float span = (3.0 + pow(spare, 5.0) * 40.0) * clamp(0.25 + about.y / 24.0, 0.0, 1.0);
  float curl = (hash(seed + 9.0) - 0.5) * 2.2;
  float curl2 = (hash(seed + 13.0) - 0.5) * 2.6;
  vec2 lag = clamp(about.zw * -0.7, vec2(-9.0), vec2(9.0)) * span / 30.0;
  float t = (float(bit) + end) / ${BITS}.0;
  float slope = curl * 0.6 + curl2 * t;
  vec2 along = vec2(away.x - away.y * slope * 0.5, away.y + away.x * slope * 0.5);
  vec2 bend = vec2(-away.y, away.x) * (curl * 0.34 * t * t + curl2 * 0.2 * t * t * t) * span;
  vec3 p = base - away * 4.0 * (1.0 - t);
  p.xy += away.xy * span * t * (1.0 - 0.12 * t) + bend + lag * t * t * 3.0;
  p.y += span * 0.24 * t * t;
  p.x += sin(time * 0.0017 + key * 3.0) * span * 0.07 * t * t;
  p.z += away.z * span * t + 1.0;
  float wide = mix(1.45, 0.55, t) * (0.8 + 0.4 * hash(seed + 21.0));
  vec2 heading = normalize(along + vec2(0.0, 0.48 * t * 0.5) + vec2(0.0001));
  p.xy += vec2(-heading.y, heading.x) * side * wide * 0.5;
  gl_Position = placed(p, 2.0);
  bool blue = hash(seed + 31.0) < 0.16;
  tint = vec4(blue ? min(indigo * 1.6 + 0.05, vec3(1.0)) : weft * (0.9 + 0.16 * hash(seed + 41.0)), 0.95 - 0.25 * t);
  across = vec2(side, -1.0);
}`;
