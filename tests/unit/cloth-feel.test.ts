import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hang, PULLS } from './cloth.ts';

test('cloth: a short pull springs back and leaves no tear', () => {
  for (const [x, y] of [[300, 300], [600, 240], [480, 460]] as const) {
    const { weave, pull, wait } = hang(1024, 768, 1, false);
    pull(x, y, x - 20, y + 110);
    wait(60);
    assert.equal(weave.shed, 0);
    assert.ok(weave.share() < 0.01);
  }
});

test('cloth: one pull across a third of the window rips about a quarter of it', () => {
  const { weave, pull, wait, cell } = hang(1024, 768, 1, false);
  pull(307, 380, 307 + 326, 380 + 100);
  wait(30);
  const long = (weave.torn * cell) / 1024;
  assert.ok(long > 0.15 && long < 0.32, `${long} of the window`);
});

test('cloth: more strength is harder to rip', () => {
  const torn = [0.5, 1, 1.5, 2.4].map((strength) => {
    const { weave, pull } = hang(1024, 768, strength);
    for (const [x, y, toX, toY] of PULLS.slice(1, 4)) pull(x, y, toX, toY);
    return weave.shed;
  });
  assert.ok(torn[0]! > torn[1]! && torn[1]! > torn[2]! && torn[2]! > torn[3]!, torn.join(' '));
});

test('cloth: scrolling billows it, tears nothing, and draws it aside', () => {
  const { weave, wait } = hang(1440, 900);
  const before = weave.shed;
  for (let n = 0; n < 60; n++) {
    weave.billow(0.5);
    wait(1);
  }
  assert.equal(weave.shed, before);
  assert.equal(weave.drop, 'none');
  weave.drawAside();
  wait(100);
  assert.equal(weave.drop, 'gone');
  assert.equal(weave.shed, before);
});
