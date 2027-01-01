import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignNearest } from '../../src/field/assign.ts';
import {
  chance,
  closeSharedSides,
  distanceToGround,
  fieldAt,
  type Ground,
  roundStrength,
  scatter,
  streamAt,
  wayOut,
} from '../../src/field/maths.ts';

const near = (actual: number, expected: number, slack = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= slack, `${actual} is not ${expected}`);

const ground = (x: number, y: number, halfWidth: number, halfHeight: number, radius = 0): Ground => ({
  x,
  y,
  halfWidth,
  halfHeight,
  radius,
  pile: 0,
  topClosed: false,
  bottomClosed: false,
});

test('lines of force leave a north pole and enter a south pole', () => {
  const north = { x: 0, y: 0, strength: 100 };
  const south = { x: 200, y: 0, strength: -100 };
  assert.ok(fieldAt(40, 0, [north])[0] > 0);
  assert.ok(fieldAt(-40, 0, [north])[0] < 0);
  assert.ok(fieldAt(160, 0, [south])[0] > 0);
  const [x, y] = fieldAt(100, 0, [north, south]);
  assert.ok(x > 0);
  near(y, 0);
});

test('swapping the poles reverses the field everywhere', () => {
  const poles = [
    { x: 10, y: 20, strength: 90 },
    { x: 130, y: 20, strength: -90 },
  ];
  const swapped = poles.map((pole) => ({ ...pole, strength: -pole.strength }));
  for (const [x, y] of [[0, 0], [70, 80], [300, -40]] as const) {
    const before = fieldAt(x, y, poles);
    const after = fieldAt(x, y, swapped);
    near(after[0], -before[0]);
    near(after[1], -before[1]);
  }
});

test('two opposite poles in one place cancel out', () => {
  const [x, y] = fieldAt(50, 50, [
    { x: 0, y: 0, strength: 80 },
    { x: 0, y: 0, strength: -80 },
  ]);
  near(x, 0);
  near(y, 0);
});

test('the stream function does not change along a line of force', () => {
  const poles = [
    { x: 0, y: 0, strength: 120 },
    { x: 260, y: 0, strength: -120 },
  ];
  let x = 30;
  let y = 24;
  const start = streamAt(x, y, poles);
  for (let step = 0; step < 300; step++) {
    const [fx, fy] = fieldAt(x, y, poles);
    const length = Math.hypot(fx, fy);
    x += (fx / length) * 0.5;
    y += (fy / length) * 0.5;
  }
  near(streamAt(x, y, poles), start, 2.5);
});

test('pole strengths land on whole strands', () => {
  near(roundStrength(190, 190), 190);
  near((roundStrength(77.3, 190) / 190) * 64, 26);
});

test('distance to a rounded rectangle is right on sides, corners and inside', () => {
  const box = ground(0, 0, 100, 40, 10);
  near(distanceToGround(150, 0, box), 50);
  near(distanceToGround(0, -60, box), 20);
  near(distanceToGround(0, 0, box), -40);
  near(distanceToGround(100, 40, box), Math.hypot(10, 10) - 10);
  near(distanceToGround(100, 0, box), 0);
});

test('a radius larger than the box makes a pill', () => {
  const pill = ground(0, 0, 100, 40, 999);
  near(distanceToGround(100, 0, pill), 0);
  near(distanceToGround(60 + 40 * Math.SQRT1_2, 40 * Math.SQRT1_2, pill), 0);
});

test('the way out is the nearest open side', () => {
  const box = ground(0, 0, 100, 40, 10);
  assert.deepEqual(wayOut(0, -30, box), [0, -1]);
  assert.deepEqual(wayOut(0, 30, box), [0, 1]);
  assert.deepEqual(wayOut(-95, 0, box), [-1, 0]);
  assert.deepEqual(wayOut(0, -30, { ...box, topClosed: true }), [0, 1]);
  assert.deepEqual(wayOut(-90, -30, { ...box, topClosed: true, bottomClosed: true }), [-1, 0]);
});

test('a sliver caught in stacked lines of text always gets out', () => {
  const lines = closeSharedSides([ground(150, 30, 150, 32), ground(110, 85, 110, 32), ground(160, 140, 160, 32)]);
  for (let index = 0; index < 400; index++) {
    let [x, y] = scatter(index);
    x *= 320;
    y *= 172;
    let steps = 0;
    for (; steps < 400; steps++) {
      const inside = lines
        .filter((line) => distanceToGround(x, y, line) < 0)
        .sort((a, b) => distanceToGround(x, y, a) - distanceToGround(x, y, b))[0];
      if (!inside) break;
      const [dx, dy] = wayOut(x, y, inside);
      x += dx * 2;
      y += dy * 2;
    }
    assert.ok(steps < 400, `stuck at ${x}, ${y}`);
  }
});

test('any run of slivers covers the sheet evenly', () => {
  for (const count of [1000, 7000]) {
    const cells = new Array(25).fill(0);
    for (let index = 0; index < count; index++) {
      const [x, y] = scatter(index);
      cells[Math.floor(x * 5) + Math.floor(y * 5) * 5]++;
    }
    for (const cell of cells) assert.ok(Math.abs(cell - count / 25) < count * 0.004);
  }
});

test('chance is repeatable and spread out', () => {
  assert.equal(chance(12, 3), chance(12, 3));
  let sum = 0;
  for (let index = 0; index < 4000; index++) sum += chance(index, 1);
  near(sum / 4000, 0.5, 0.02);
});

const random = (count: number, salt: number, size: number) =>
  Float32Array.from({ length: count * 2 }, (_, index) => chance(index, salt) * size);

test('every target gets its own free sliver', () => {
  const targets = random(300, 1, 400);
  const slivers = random(3000, 2, 400);
  const result = assignNearest(targets, 2, slivers, 2, (sliver) => sliver % 2 === 0);
  assert.equal(new Set(result).size, 300);
  for (const sliver of result) assert.ok(sliver >= 0 && sliver % 2 === 0);
});

test('paths to targets stay short', () => {
  const targets = random(200, 3, 400);
  const slivers = random(4000, 4, 400);
  const result = assignNearest(targets, 2, slivers, 2, () => true);
  let total = 0;
  result.forEach((sliver, target) => {
    total += Math.hypot(
      slivers[sliver * 2]! - targets[target * 2]!,
      slivers[sliver * 2 + 1]! - targets[target * 2 + 1]!,
    );
  });
  assert.ok(total / 200 < 6, `mean path is ${total / 200}`);
});

test('paths to a row of targets do not cross', () => {
  const targets = Float32Array.from([0, 100, 20, 100, 40, 100, 60, 100, 80, 100]);
  const slivers = Float32Array.from([80, 0, 0, 0, 60, 0, 20, 0, 40, 0]);
  const result = assignNearest(targets, 2, slivers, 2, () => true);
  assert.deepEqual([...result], [1, 3, 4, 2, 0]);
});

test('fewer slivers than targets leaves the rest empty', () => {
  const result = assignNearest(random(10, 5, 100), 2, random(4, 6, 100), 2, () => true);
  assert.equal([...result].filter((sliver) => sliver >= 0).length, 4);
});
