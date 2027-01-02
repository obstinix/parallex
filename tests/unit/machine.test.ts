import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phone, tablet, tall, wide } from '../../src/machine/layout.ts';
import { createWorld } from '../../src/machine/world.ts';

for (const [name, layout] of Object.entries({ wide, phone, tablet, 'large tablet': tall(240) })) {
  test(`${name}: 200 marbles get through, none is stuck, and every part is hit at least ten times`, () => {
    const world = createWorld(layout);
    const hits = new Map<string, number>();
    let stuck = 0;
    for (let step = 0; step < 40_000 && world.state.finished < 200; step++) {
      world.step();
      stuck += world.marbles.filter(({ ghost }) => ghost === 90).length;
      for (const event of world.hear()) {
        const part = event.kind === 'hit' ? event.part : event.kind === 'land' ? 'pocket' : event.kind === 'home' ? 'receipt-printer' : event.kind === 'latch' ? 'jack-in-the-box' : null;
        if (part) hits.set(part, (hits.get(part) ?? 0) + 1);
      }
    }
    const { thrown, count, finished } = world.state;
    assert.equal(finished, 200);
    assert.equal(stuck, 0);
    for (const { id } of layout.parts) assert.ok((hits.get(id) ?? 0) >= 10, `${id} is hit ${hits.get(id) ?? 0} times`);
    assert.ok(thrown > 40 && count / thrown >= 0.97, `${count} of ${thrown} reached the pocket`);
  });

  test(`${name}: no part covers another`, () => {
    for (const a of layout.parts) {
      for (const b of layout.parts) {
        if (a === b) continue;
        assert.ok(Math.abs(a.x - b.x) >= (a.wide + b.wide) / 2 - 6 || Math.abs(a.y - b.y) >= (a.tall + b.tall) / 2 - 6, `${a.id} and ${b.id}`);
      }
    }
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
  [pocket.x, pocket.y] = world.rest(pocket, 800, 440);
  for (let step = 0; step < 9000; step++) world.step();
  assert.ok(world.state.thrown > 15);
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
  const cord = world.by['pull-cord']!;
  const box = world.by['music-box']!;
  const [x, y] = world.rest(cord, box.x, box.y);
  assert.ok(Number.isInteger((x - cord.homeX) / wide.peg));
  assert.ok(Number.isInteger((y - cord.homeY) / wide.peg));
  assert.ok(Math.abs(x - box.x) >= (cord.wide + box.wide) / 2 - 6 || Math.abs(y - box.y) >= (cord.tall + box.tall) / 2 - 6);
  assert.deepEqual(world.rest(cord, cord.homeX + 9, cord.homeY - 12), [cord.homeX, cord.homeY]);
});

test('a part put away or folded up no longer stops a marble, and still none is stuck', () => {
  const world = createWorld(wide);
  world.stand({ open: false, tape: 0 });
  for (let step = 0; step < 30_000 && world.state.finished < 60; step++) {
    world.step();
    world.hear();
  }
  assert.equal(world.state.finished, 60);
});
