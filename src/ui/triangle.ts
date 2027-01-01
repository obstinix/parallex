export type Point = { x: number; y: number };

const side = (p: Point, a: Point, b: Point) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

export function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const first = side(p, a, b);
  const second = side(p, b, c);
  const third = side(p, c, a);
  const below = first < 0 || second < 0 || third < 0;
  const above = first > 0 || second > 0 || third > 0;
  return !(below && above);
}
