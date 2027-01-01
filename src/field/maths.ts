export type Pole = { x: number; y: number; strength: number };

export type Ground = {
  x: number;
  y: number;
  halfWidth: number;
  halfHeight: number;
  radius: number;
  pile: number;
  topClosed: boolean;
  bottomClosed: boolean;
};

export type Vector = [number, number];

export const POLE_CORE = 64;
export const STRANDS_PER_POLE = 64;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function fieldAt(x: number, y: number, poles: readonly Pole[]): Vector {
  let fx = 0;
  let fy = 0;
  for (const pole of poles) {
    const dx = x - pole.x;
    const dy = y - pole.y;
    const pull = pole.strength / (dx * dx + dy * dy + POLE_CORE);
    fx += dx * pull;
    fy += dy * pull;
  }
  return [fx, fy];
}

export function streamAt(x: number, y: number, poles: readonly Pole[]) {
  let stream = 0;
  for (const pole of poles) stream += pole.strength * Math.atan2(y - pole.y, x - pole.x);
  return stream;
}

export function roundStrength(strength: number, unit: number) {
  const step = unit / STRANDS_PER_POLE;
  return Math.round(strength / step) * step;
}

export function distanceToGround(x: number, y: number, ground: Ground) {
  const radius = Math.min(ground.radius, ground.halfWidth, ground.halfHeight);
  const qx = Math.abs(x - ground.x) - ground.halfWidth + radius;
  const qy = Math.abs(y - ground.y) - ground.halfHeight + radius;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

export function wayOut(x: number, y: number, ground: Ground): Vector {
  const dx = x - ground.x;
  const dy = y - ground.y;
  const radius = Math.min(ground.radius, ground.halfWidth, ground.halfHeight);
  const qx = Math.abs(dx) - ground.halfWidth + radius;
  const qy = Math.abs(dy) - ground.halfHeight + radius;
  const sx = dx < 0 ? -1 : 1;
  const sy = dy < 0 ? -1 : 1;
  if (qx > 0 && qy > 0) {
    const length = Math.hypot(qx, qy);
    return [(qx / length) * sx, (qy / length) * sy];
  }
  if (Math.abs(dx) > ground.halfWidth) return [sx, 0];
  if (Math.abs(dy) > ground.halfHeight) return [0, sy];
  const left = dx + ground.halfWidth;
  const right = ground.halfWidth - dx;
  const top = ground.topClosed ? Infinity : dy + ground.halfHeight;
  const bottom = ground.bottomClosed ? Infinity : ground.halfHeight - dy;
  const nearest = Math.min(left, right, top, bottom);
  if (nearest === top) return [0, -1];
  if (nearest === bottom) return [0, 1];
  return nearest === left ? [-1, 0] : [1, 0];
}

export function closeSharedSides(grounds: Ground[], slack = 2) {
  const covers = (wide: Ground, narrow: Ground) =>
    wide.x - wide.halfWidth <= narrow.x - narrow.halfWidth + slack &&
    wide.x + wide.halfWidth >= narrow.x + narrow.halfWidth - slack;
  for (const ground of grounds) {
    ground.topClosed = false;
    ground.bottomClosed = false;
    for (const other of grounds) {
      if (other === ground || !covers(other, ground)) continue;
      const top = ground.y - ground.halfHeight;
      const bottom = ground.y + ground.halfHeight;
      const otherTop = other.y - other.halfHeight;
      const otherBottom = other.y + other.halfHeight;
      if (otherTop < top && otherBottom >= top) ground.topClosed = true;
      if (otherBottom > bottom && otherTop <= bottom) ground.bottomClosed = true;
    }
  }
  return grounds;
}

export function scatter(index: number): Vector {
  return [(0.5 + index * 0.7548776662466927) % 1, (0.5 + index * 0.5698402909980532) % 1];
}

export function chance(index: number, salt: number) {
  let hash = Math.imul(index + 1, 374761393) ^ Math.imul(salt + 1, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}
