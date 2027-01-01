import { chance } from './maths.ts';

const FAR = 1e10;

function distanceAlong(source: Float64Array, size: number, result: Float64Array, sites: Int32Array, bounds: Float64Array) {
  let last = 0;
  sites[0] = 0;
  bounds[0] = -FAR;
  bounds[1] = FAR;
  for (let q = 1; q < size; q++) {
    let meet = 0;
    do {
      const site = sites[last]!;
      meet = (source[q]! + q * q - source[site]! - site * site) / (2 * q - 2 * site);
    } while (meet <= bounds[last]! && --last > -1);
    last++;
    sites[last] = q;
    bounds[last] = meet;
    bounds[last + 1] = FAR;
  }
  last = 0;
  for (let q = 0; q < size; q++) {
    while (bounds[last + 1]! < q) last++;
    const site = sites[last]!;
    result[q] = (q - site) ** 2 + source[site]!;
  }
}

export function distanceInside(mask: Uint8Array, width: number, height: number) {
  const grid = Float64Array.from(mask, (value) => (value ? FAR : 0));
  const longest = Math.max(width, height);
  const line = new Float64Array(longest);
  const result = new Float64Array(longest);
  const sites = new Int32Array(longest);
  const bounds = new Float64Array(longest + 1);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) line[y] = grid[y * width + x]!;
    distanceAlong(line, height, result, sites, bounds);
    for (let y = 0; y < height; y++) grid[y * width + x] = result[y]!;
  }
  for (let y = 0; y < height; y++) {
    distanceAlong(grid.subarray(y * width, (y + 1) * width) as Float64Array, width, result, sites, bounds);
    for (let x = 0; x < width; x++) grid[y * width + x] = result[x]!;
  }
  return Float32Array.from(grid, Math.sqrt);
}

export function grainOf(mask: Uint8Array, width: number, height: number, blur = 3) {
  const depth = distanceInside(mask, width, height);
  const double = new Float32Array(width * height * 2);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const at = y * width + x;
      if (!mask[at]) continue;
      const gx = depth[at + 1]! - depth[at - 1]!;
      const gy = depth[at + width]! - depth[at - width]!;
      const size = gx * gx + gy * gy;
      if (size < 0.01) continue;
      double[at * 2] = (gx * gx - gy * gy) / size;
      double[at * 2 + 1] = (2 * gx * gy) / size;
    }
  }
  return (x: number, y: number) => {
    let cos = 0;
    let sin = 0;
    for (let v = Math.max(0, y - blur); v <= Math.min(height - 1, y + blur); v++) {
      for (let u = Math.max(0, x - blur); u <= Math.min(width - 1, x + blur); u++) {
        cos += double[(v * width + u) * 2]!;
        sin += double[(v * width + u) * 2 + 1]!;
      }
    }
    return Math.atan2(sin, cos) / 2 + Math.PI / 2;
  };
}

type Placing = { left: number; top: number; cell: number; spacing: number; hold: number; rough?: number };

export function pointsIn(mask: Uint8Array, width: number, height: number, placing: Placing) {
  const { left, top, cell, spacing, hold, rough = 0.34 } = placing;
  const grain = grainOf(mask, width, height);
  const points: number[] = [];
  const rows = Math.floor((height * cell) / (spacing * 0.866));
  const columns = Math.floor((width * cell) / spacing);
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const index = row * (columns + 1) + column;
      const x = (column + (row % 2) * 0.5 + (chance(index, 31) - 0.5) * 0.9) * spacing;
      const y = (row * 0.866 + (chance(index, 32) - 0.5) * 0.9) * spacing;
      const u = Math.floor(x / cell);
      const v = Math.floor(y / cell);
      if (u < 0 || v < 0 || u >= width || v >= height || !mask[v * width + u]) continue;
      points.push(left + x, top + y, grain(u, v) + (chance(index, 33) - 0.5) * rough, hold);
    }
  }
  return Float32Array.from(points);
}
