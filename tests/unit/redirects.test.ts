import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { groupOrder } from '../../src/catalogue/arrange.ts';
import { redirects } from '../../src/redirects.ts';

const components = join(import.meta.dirname, '../../components');
const groups = groupOrder.map((group) => group.toLowerCase().replaceAll(' ', '-'));

test('every old address leads to a piece or a group that exists', async () => {
  const pieces = (await Promise.all(groups.map((group) => readdir(join(components, group))))).flat();
  for (const { source, destination } of redirects) {
    const piece = destination.match(/^\/components\/([a-z-]+)\/$/)?.[1];
    const group = destination.match(/\?group=([a-z0-9-]+)$/)?.[1];
    if (piece) assert.ok(pieces.includes(piece), `${source} to ${destination}`);
    else if (group) assert.ok(groups.includes(group), `${source} to ${destination}`);
    else assert.equal(destination, '/components/');
  }
});

test('no old address is listed twice, and the host can hold them all', () => {
  const sources = redirects.map(({ source }) => source);
  assert.deepEqual(sources.filter((source, index) => sources.indexOf(source) !== index), []);
  assert.ok(sources.length < 1024);
});
