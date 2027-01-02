import type { Layout, PartId } from './layout.ts';
import type { Piece } from './world.ts';

const KEY = 'wall';

export function written(parts: readonly (Piece & { goalX?: number; goalY?: number })[], { peg }: Layout) {
  const moved = parts.flatMap((part) => {
    const x = Math.round(((part.goalX ?? part.x) - part.homeX) / peg);
    const y = Math.round(((part.goalY ?? part.y) - part.homeY) / peg);
    return x || y ? [`${part.id}.${x}.${y}`] : [];
  });
  return moved.join('_');
}

export function keep(text: string) {
  const address = new URL(window.location.href);
  if (text) address.searchParams.set(KEY, text);
  else address.searchParams.delete(KEY);
  window.history.replaceState(window.history.state, '', address);
}

export function found(search: string) {
  const places = new Map<PartId, [number, number]>();
  for (const each of (new URLSearchParams(search).get(KEY) ?? '').split('_')) {
    const [, id, x, y] = /^([a-z-]+)\.(-?\d{1,2})\.(-?\d{1,2})$/.exec(each) ?? [];
    if (id) places.set(id as PartId, [Number(x), Number(y)]);
  }
  return places;
}
