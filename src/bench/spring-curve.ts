export function springResponse(stiffness: number, damping: number) {
  const step = 1 / 240;
  const points: [number, number][] = [[0, 0]];
  let place = 0;
  let speed = 0;
  let highest = 0;
  let settled = 0;
  for (let i = 1; i <= 240 * 4; i++) {
    speed += ((1 - place) * stiffness - speed * damping) * step;
    place += speed * step;
    highest = Math.max(highest, place);
    if (Math.abs(1 - place) > 0.005) settled = i * step;
    if (i % 2 === 0) points.push([i * step, place]);
    if (i * step > settled + 0.12 && Math.abs(speed) < 0.02) break;
  }
  return { points, settled, overshoot: Math.max(0, highest - 1) };
}
