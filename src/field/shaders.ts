export const MAX_POLES = 16;
export const MAX_GROUNDS = 40;
export const MAX_RINGS = 4;

export const coverVertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

export const moveFragment = `#version 300 es
precision highp float;
precision highp int;

layout(location = 0) out vec4 outBody;
layout(location = 1) out vec4 outSpin;

uniform highp sampler2D uBody;
uniform highp sampler2D uSpin;
uniform highp sampler2D uHome;
uniform highp sampler2D uAim;
uniform vec2 uSize;
uniform float uStep;
uniform float uDrift;
uniform float uScroll;
uniform float uScrollStep;
uniform float uSheet;
uniform float uSince;
uniform float uStrand;
uniform int uPoleCount;
uniform vec4 uPoles[${MAX_POLES}];
uniform int uGroundCount;
uniform vec4 uGrounds[${MAX_GROUNDS}];
uniform vec4 uGroundEdges[${MAX_GROUNDS}];
uniform vec4 uPointer;
uniform float uPresence;
uniform vec4 uRings[${MAX_RINGS}];

const float MARGIN = 28.0;
const float SPACING = 11.0;
const float RISE = 0.62;

vec2 turned(vec2 v) {
  return vec2(-v.y, v.x);
}

vec2 wayOut(vec2 d, vec2 halfSize, float radius, vec2 closed) {
  vec2 q = abs(d) - halfSize + radius;
  vec2 side = vec2(d.x < 0.0 ? -1.0 : 1.0, d.y < 0.0 ? -1.0 : 1.0);
  if (q.x > 0.0 && q.y > 0.0) return normalize(q) * side;
  if (abs(d.x) > halfSize.x) return vec2(side.x, 0.0);
  if (abs(d.y) > halfSize.y) return vec2(0.0, side.y);
  float left = d.x + halfSize.x;
  float right = halfSize.x - d.x;
  float top = closed.x > 0.5 ? 1e6 : d.y + halfSize.y;
  float bottom = closed.y > 0.5 ? 1e6 : halfSize.y - d.y;
  float nearest = min(min(left, right), min(top, bottom));
  if (nearest == top) return vec2(0.0, -1.0);
  if (nearest == bottom) return vec2(0.0, 1.0);
  return nearest == left ? vec2(-1.0, 0.0) : vec2(1.0, 0.0);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 body = texelFetch(uBody, at, 0);
  vec4 spin = texelFetch(uSpin, at, 0);
  vec4 home = texelFetch(uHome, at, 0);
  vec4 aim = texelFetch(uAim, at, 0);

  vec2 p = body.xy;
  vec2 v = body.zw;
  float angle = spin.x;
  float turn = spin.y;
  float heat = spin.z;
  float strength = spin.w;
  float seed = home.z;
  float other = home.w;
  bool held = aim.w > 0.5;
  bool paged = held ? aim.w > 1.5 : uSheet > 0.5;
  if (paged) p.y -= uScrollStep;

  vec2 pull = vec2(0.0);
  vec2 field = vec2(0.0);
  vec2 slope = vec2(0.0);
  float stream = 0.0;

  for (int i = 0; i < uPoleCount; i++) {
    vec2 d = p - uPoles[i].xy;
    float q = uPoles[i].z;
    float r2 = dot(d, d) + 64.0;
    vec2 one = d * q / r2;
    field += one;
    slope += turned(one);
    stream += q * atan(d.y, d.x);
    pull -= d * min(q * q / (r2 * sqrt(r2)) * 0.62, 0.006);
  }

  float a = p.y * 0.0049 + p.x * 0.0016 + uDrift * 0.23;
  float b = p.x * 0.0041 - p.y * 0.0023 - uDrift * 0.19;
  stream += 0.085 * p.y - 0.03 * p.x + 15.0 * sin(a) + 13.0 * sin(b);
  vec2 ambient = vec2(-0.03 + 15.0 * 0.0016 * cos(a) + 13.0 * 0.0041 * cos(b),
                      0.085 + 15.0 * 0.0049 * cos(a) - 13.0 * 0.0023 * cos(b));
  slope += ambient;
  field += vec2(ambient.y, -ambient.x);

  float magnitude = length(slope);
  float near = 0.0;
  if (uPresence > 0.01) {
    vec2 d = p - uPointer.xy;
    float r2 = dot(d, d);
    near = exp(-r2 / 13000.0) * uPresence;
    vec2 away = d / sqrt(r2 + 60.0);
    field += (away + turned(away) * 0.55) * near * 0.55;
    if (!held) pull += d * near * 0.0042 + uPointer.zw * near * 0.055;
  }

  float quake = 0.0;
  for (int i = 0; i < ${MAX_RINGS}; i++) {
    if (uRings[i].w < 0.01) continue;
    vec2 d = p - uRings[i].xy;
    float r = length(d) + 1.0;
    float band = (r - uRings[i].z) / 54.0;
    float ring = exp(-band * band) * uRings[i].w;
    quake += ring;
    if (!held) pull += d / r * ring * 2.1;
  }

  if (held) {
    vec2 goal = vec2(aim.x, aim.y - (aim.w > 1.5 ? uScroll : 0.0));
    vec2 way = (goal - p) * mix(0.026, 0.05, seed);
    float size = length(way);
    pull = way * min(1.0, 5.0 / max(size, 0.001));
  } else if (uSheet < 0.5) {
    float wait = (1.0 - p.y / uSize.y) * 0.1 + seed * 0.16;
    pull = uSince > wait ? vec2(pull.x * 0.2, mix(2.2, 5.2, other)) : pull;
  } else {
    vec2 rest = home.xy * (uSize + 2.0 * MARGIN) - MARGIN;
    vec2 way = (rest - p) * 0.016;
    float size = length(way);
    pull += way * min(1.0, mix(3.2, 8.4, other * other) / max(size, 0.001));

    float level = clamp(floor(log2(uStrand / (max(magnitude, 0.0001) * SPACING))), 0.0, 8.0);
    float gap = uStrand * exp2(-level);
    float phase = stream / gap;
    float offset = (floor(phase + 0.5) - phase) * gap / max(magnitude, 0.0001);
    float grip = smoothstep(0.24, 0.5, other) * (1.0 - near);
    pull += slope / max(magnitude, 0.0001) * offset * 0.05 * grip;
  }

  float pressed = 0.0;
  if (!held && (uSheet < 0.5 || uSince > RISE)) {
    float deepest = 0.0;
    vec2 push = vec2(0.0);
    for (int i = 0; i < uGroundCount; i++) {
      vec4 ground = uGrounds[i];
      vec4 edge = uGroundEdges[i];
      vec2 d = p - ground.xy;
      if (abs(d.x) > ground.z + 70.0 || abs(d.y) > ground.w + 70.0) continue;
      float radius = min(edge.x, min(ground.z, ground.w));
      vec2 q = abs(d) - ground.zw + radius;
      float distance = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
      float stand = 2.0 + seed * seed * edge.y;
      pressed = max(pressed, 1.0 - smoothstep(0.0, edge.y + 8.0, distance));
      if (distance >= stand) continue;
      vec2 away = wayOut(d, ground.zw, radius, edge.zw) * min((stand - distance) * 0.3, 7.0);
      if (distance > 0.0) pull += away;
      else if (distance < deepest) {
        deepest = distance;
        push = away;
      }
    }
    pull += push;
  }

  float damping = held ? 0.79 : 0.8;
  if (!held && uSheet < 0.5) damping = 0.96;
  v = (v + pull * uStep) * pow(damping, uStep);
  p += v * uStep;

  float floorLine = uSize.y + 36.0 + other * 180.0;
  if (!held && uSheet < 0.5 && p.y > floorLine) {
    p.y = floorLine;
    v = vec2(0.0);
  }

  float force = length(field);
  float firm = 1.0 - exp(-force * 1.75);
  float goalAngle = held ? aim.z : atan(field.y, field.x);
  float off = goalAngle - angle;
  off = atan(sin(off), cos(off));
  float torque = mix(0.011, 0.078, held ? 0.7 : firm) * (0.6 + 0.8 * seed);
  turn += off * torque * uStep + quake * (other - 0.5) * 0.42 * uStep;
  turn *= pow(0.8, uStep);
  angle += turn * uStep;

  float goalStrength = held ? 0.5 + 0.34 * other : min(1.0, firm + pressed * 0.07);
  strength += (goalStrength - strength) * min(1.0, 0.16 * uStep);

  float stir = length(v) * 0.05 + abs(turn) * 2.1;
  stir = max(0.0, stir - 0.055) * (0.22 + 0.95 * max(strength, near));
  heat = max(heat * pow(0.9743, uStep), min(1.0, stir));

  outBody = vec4(p, v);
  outSpin = vec4(mod(angle + 3.14159265, 6.2831853) - 3.14159265, turn, heat, strength);
}`;

export const drawVertex = `#version 300 es
precision highp float;
precision highp int;

uniform highp sampler2D uBody;
uniform highp sampler2D uSpin;
uniform highp sampler2D uHome;
uniform vec2 uSize;
uniform float uRatio;
uniform float uSizing;
uniform float uCover;
uniform vec3 uTemper[6];
uniform vec3 uSheen;

out vec2 vAt;
flat out vec2 vHalf;
flat out vec4 vColour;

vec3 temper(float heat) {
  float place = clamp(heat, 0.0, 0.999) * 5.0;
  int index = int(place);
  return mix(uTemper[index], uTemper[index + 1], smoothstep(0.0, 1.0, fract(place)));
}

void main() {
  ivec2 size = textureSize(uBody, 0);
  ivec2 at = ivec2(gl_InstanceID % size.x, gl_InstanceID / size.x);
  vec4 body = texelFetch(uBody, at, 0);
  vec4 spin = texelFetch(uSpin, at, 0);
  vec4 home = texelFetch(uHome, at, 0);
  float strength = clamp(spin.w + spin.z * 0.2, 0.0, 1.0);
  float shape = strength * strength * (3.0 - 2.0 * strength);

  vHalf = vec2(mix(1.5, 7.2, shape) * (0.7 + 0.6 * home.z), mix(0.36, 0.9, shape) * (0.8 + 0.4 * home.w)) * uSizing;
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vAt = corner * (vHalf + 1.0 / uRatio);
  vec2 along = vec2(cos(spin.x), sin(spin.x));
  vec2 place = body.xy + along * vAt.x + vec2(-along.y, along.x) * vAt.y;
  gl_Position = vec4(place / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);

  float glint = pow(abs(along.x * 0.52 + along.y * 0.85), 14.0) * (0.25 + 0.75 * home.w);
  vec3 colour = mix(temper(spin.z), uSheen, glint * 0.5 * (1.0 - spin.z));
  vColour = vec4(colour, mix(0.24, 0.97, shape) * uCover);
}`;

export const drawFragment = `#version 300 es
precision highp float;

uniform float uRatio;

in vec2 vAt;
flat in vec2 vHalf;
flat in vec4 vColour;
out vec4 outColour;

void main() {
  float along = abs(vAt.x) / vHalf.x;
  float reach = vHalf.y * (1.0 - along * along * 0.82);
  float cover = clamp((reach - abs(vAt.y)) * uRatio + 0.5, 0.0, 1.0);
  cover *= clamp((vHalf.x - abs(vAt.x)) * uRatio + 0.5, 0.0, 1.0);
  float facet = 1.0 + 0.12 * clamp(vAt.y / vHalf.y, -1.0, 1.0);
  float alpha = vColour.a * cover;
  outColour = vec4(min(vColour.rgb * facet, 1.0) * alpha, alpha);
}`;
