import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phone, tablet, wide } from '../../src/machine/layout.ts';
import { createWorld } from '../../src/machine/world.ts';

for (const [name, layout] of Object.entries({ wide, phone, tablet })) {
  test(`${name}: 97 of 100 thrown marbles are counted, and every part is used`, () => {
    const world = createWorld(layout);
    const used = new Set<string>();
    const tabs = new Map<number, number>();
    const stars = new Map<number, number>();
    for (let step = 0; step < 12_000; step++) {
      world.step();
      for (const event of world.hear()) {
        if (event.kind === 'land') used.add('pocket');
        if (event.kind !== 'hit') continue;
        used.add(event.part);
        if (event.part === 'tabs' && event.index >= 10) tabs.set(event.index, (tabs.get(event.index) ?? 0) + 1);
        if (event.part === 'rating' && event.index >= 20) stars.set(event.index, (stars.get(event.index) ?? 0) + 1);
      }
    }
    const { thrown, count } = world.state;
    assert.ok(thrown > 90, `only ${thrown} thrown`);
    assert.ok(count / thrown >= 0.97, `${count} of ${thrown}`);
    for (const { id, solid } of layout.parts) if (solid.length && id !== 'toast') assert.ok(used.has(id), `${id} is never hit`);
    if (layout === wide) assert.ok(tabs.size === 4 && Math.min(...tabs.values()) > 40, JSON.stringify([...tabs]));
    assert.ok(stars.size === 5 && Math.min(...stars.values()) > thrown * 0.6, JSON.stringify([...stars]));
  });

  test(`${name}: marbles are never made or lost`, () => {
    const world = createWorld(layout);
    world.settle(3000);
    assert.equal(world.marbles.length, layout.marbles);
    for (const marble of world.marbles) assert.ok(Number.isFinite(marble.x + marble.y + marble.vx + marble.vy));
  });

  test(`${name}: every marble comes back to the lift from 200 random arrangements`, () => {
    for (let seed = 1; seed <= 200; seed++) {
      const world = createWorld(layout, seed * 97 + 3);
      let random = seed * 7919;
      const chance = () => {
        random = (random * 16807) % 2147483647;
        return random / 2147483647;
      };
      for (const part of world.parts) {
        [part.x, part.y] = world.rest(part, chance() * layout.width, 80 + chance() * (layout.height - 200));
      }
      const back = new Set<number>();
      let step = 0;
      for (; step < 9000 && back.size < layout.marbles; step++) {
        const before = world.marbles.map((marble) => marble.at);
        world.step();
        world.marbles.forEach((marble, index) => before[index] === 'run' && marble.at === 'lift' && back.add(index));
        world.hear();
      }
      assert.equal(back.size, layout.marbles, `arrangement ${seed} keeps ${layout.marbles - back.size}`);
    }
  });
}

test('the throw follows the pocket', () => {
  const world = createWorld(wide);
  const pocket = world.by.pocket!;
  [pocket.x, pocket.y] = world.rest(pocket, 980, 330);
  for (let step = 0; step < 9000; step++) world.step();
  assert.ok(world.state.thrown > 50);
  assert.ok(world.state.count / world.state.thrown >= 0.95, `${world.state.count} of ${world.state.thrown}`);
});

test('switched off, no more marbles are released', () => {
  const world = createWorld(wide);
  world.settle(2000);
  world.state.on = false;
  world.settle(4000);
  assert.ok(world.marbles.every((marble) => marble.at === 'lift'));
});

test('parts land on peg holes and never on each other', () => {
  const world = createWorld(wide);
  const dial = world.by.dial!;
  const tabs = world.by.tabs!;
  const [x, y] = world.rest(dial, tabs.x, tabs.y);
  assert.ok(Number.isInteger((x - dial.homeX) / wide.peg));
  assert.ok(Number.isInteger((y - dial.homeY) / wide.peg));
  assert.ok(Math.abs(x - tabs.x) >= (dial.wide + tabs.wide) / 2 - 6 || Math.abs(y - tabs.y) >= (dial.tall + tabs.tall) / 2 - 6);
  assert.deepEqual(world.rest(dial, dial.homeX + 9, dial.homeY - 12), [dial.homeX, dial.homeY]);
});
