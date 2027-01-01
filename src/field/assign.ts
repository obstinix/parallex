type Points = ArrayLike<number>;

export function assignNearest(
  targets: Points,
  targetStride: number,
  slivers: Points,
  sliverStride: number,
  free: (sliver: number) => boolean,
  passes = 3,
) {
  const targetCount = Math.floor(targets.length / targetStride);
  const sliverCount = Math.floor(slivers.length / sliverStride);
  const result = new Int32Array(targetCount).fill(-1);
  if (!targetCount || !sliverCount) return result;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (let i = 0; i < sliverCount; i++) {
    const x = slivers[i * sliverStride]!;
    const y = slivers[i * sliverStride + 1]!;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  const cell = Math.max(1, Math.sqrt((Math.max(1, right - left) * Math.max(1, bottom - top) * 4) / sliverCount));
  const columns = Math.floor((right - left) / cell) + 1;
  const rows = Math.floor((bottom - top) / cell) + 1;
  const heads = new Int32Array(columns * rows).fill(-1);
  const next = new Int32Array(sliverCount).fill(-1);
  for (let i = 0; i < sliverCount; i++) {
    if (!free(i)) continue;
    const column = Math.floor((slivers[i * sliverStride]! - left) / cell);
    const row = Math.floor((slivers[i * sliverStride + 1]! - top) / cell);
    const at = row * columns + column;
    next[i] = heads[at]!;
    heads[at] = i;
  }

  const reach = Math.max(columns, rows);
  for (let t = 0; t < targetCount; t++) {
    const x = targets[t * targetStride]!;
    const y = targets[t * targetStride + 1]!;
    const column = Math.min(columns - 1, Math.max(0, Math.floor((x - left) / cell)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor((y - top) / cell)));
    let best = -1;
    let bestPrevious = -1;
    let bestCell = -1;
    let bestDistance = Infinity;
    for (let ring = 0; ring <= reach; ring++) {
      if (best >= 0 && bestDistance <= ((ring - 1) * cell) ** 2) break;
      for (let r = Math.max(0, row - ring); r <= Math.min(rows - 1, row + ring); r++) {
        const edge = Math.abs(r - row) === ring;
        for (let c = column - ring; c <= column + ring; c += edge || ring === 0 ? 1 : ring * 2) {
          if (c < 0 || c >= columns) continue;
          const at = r * columns + c;
          let previous = -1;
          for (let i = heads[at]!; i >= 0; i = next[i]!) {
            const distance = (slivers[i * sliverStride]! - x) ** 2 + (slivers[i * sliverStride + 1]! - y) ** 2;
            if (distance < bestDistance) {
              bestDistance = distance;
              best = i;
              bestPrevious = previous;
              bestCell = at;
            }
            previous = i;
          }
        }
      }
    }
    if (best < 0) break;
    if (bestPrevious < 0) heads[bestCell] = next[best]!;
    else next[bestPrevious] = next[best]!;
    result[t] = best;
  }

  uncross(result, targets, targetStride, slivers, sliverStride, passes);
  return result;
}

function uncross(
  result: Int32Array,
  targets: Points,
  targetStride: number,
  slivers: Points,
  sliverStride: number,
  passes: number,
) {
  const cost = (sliver: number, target: number) =>
    (slivers[sliver * sliverStride]! - targets[target * targetStride]!) ** 2 +
    (slivers[sliver * sliverStride + 1]! - targets[target * targetStride + 1]!) ** 2;
  const order = Array.from(result.keys()).filter((t) => result[t]! >= 0);
  const axes = [
    (t: number) => targets[t * targetStride]!,
    (t: number) => targets[t * targetStride + 1]!,
    (t: number) => targets[t * targetStride]! + targets[t * targetStride + 1]!,
  ];
  for (let pass = 0; pass < passes; pass++) {
    const along = axes[pass % axes.length]!;
    order.sort((a, b) => along(a) - along(b));
    for (let i = 0; i < order.length; i++) {
      for (let j = i + 1; j < Math.min(order.length, i + 13); j++) {
        const a = order[i]!;
        const b = order[j]!;
        const first = result[a]!;
        const second = result[b]!;
        if (cost(first, b) + cost(second, a) < cost(first, a) + cost(second, b)) {
          result[a] = second;
          result[b] = first;
        }
      }
    }
  }
}
