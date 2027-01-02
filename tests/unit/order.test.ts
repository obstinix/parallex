import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { arrangementOf, sizeOf, tallness } from '../../src/catalogue/arrange.ts';
import { bestFirst } from '../../src/catalogue/order.ts';
import { packMedium, packWide, type Place, ROW } from '../../src/catalogue/pack.ts';

const components = join(import.meta.dirname, '../../components');
const groupOf = new Map<string, string>();
for (const entry of await readdir(components, { withFileTypes: true })) {
  if (entry.isDirectory()) for (const id of await readdir(join(components, entry.name))) groupOf.set(id, entry.name);
}

test('best first names every piece once', () => {
  assert.deepEqual([...bestFirst].sort(), [...groupOf.keys()].sort());
});

test('neighbours come from different groups, and filings are never closer than six', () => {
  bestFirst.forEach((id, at) => {
    if (at) assert.notEqual(groupOf.get(id), groupOf.get(bestFirst[at - 1]!), `${bestFirst[at - 1]} and ${id}`);
    const near = bestFirst.slice(Math.max(0, at - 5), at).filter((each) => groupOf.get(each) === 'field');
    if (groupOf.get(id) === 'field') assert.deepEqual(near, [], id);
  });
});

function filled(places: Map<string, Place>) {
  const cells = new Set<string>();
  let last = 0;
  for (const { column, span, row, rows } of places.values()) {
    last = Math.max(last, row + rows - 1);
    for (let y = row; y < row + rows; y++) {
      for (let x = column; x < column + span; x++) {
        assert.ok(!cells.has(`${x} ${y}`), 'two pieces share a place');
        cells.add(`${x} ${y}`);
      }
    }
  }
  assert.equal(cells.size, last * 12, 'there is a hole');
  return last * ROW;
}

test('the index has no holes at any length, and is less than half as tall as it was', () => {
  for (const many of [1, 2, 3, 4, 5, 6, 7, 8, 11, 24, 40, bestFirst.length]) {
    const ids = bestFirst.slice(0, many);
    for (const places of [packWide(ids), packWide(ids, false), packMedium(ids)]) {
      assert.equal(places.size, many);
      filled(places);
    }
  }
  assert.ok(filled(packWide(bestFirst)) < 53_000 / 2);
});

test('every piece has the height it needs', () => {
  for (const id of bestFirst) assert.ok(sizeOf(id, 'wide').height >= tallness[arrangementOf(id).phone] - 2, `${id}: ${sizeOf(id, 'wide').height}`);
});
