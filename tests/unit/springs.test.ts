import assert from 'node:assert/strict';
import { test } from 'node:test';
import { springResponse } from '../../src/bench/spring-curve.ts';
import { bezier } from '../../src/motion/springs.ts';

test('a critically damped spring does not overshoot and a loose one does', () => {
  assert.ok(springResponse(100, 20).overshoot < 0.001);
  assert.ok(springResponse(320, 12).overshoot > 0.2);
});

test('a stiffer spring settles sooner', () => {
  assert.ok(springResponse(520, 38).settled < springResponse(90, 20).settled);
});

test('a bezier starts at nothing, ends at everything and matches a known point', () => {
  const ease = bezier([0.25, 0.1, 0.25, 1]);
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  assert.ok(Math.abs(ease(0.5) - 0.8024) < 0.001);
});
