import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { describe as sentence } from '../../src/site.ts';

const root = join(import.meta.dirname, '../..');
const readme = (await readFile(join(root, 'README.md'), 'utf8')).replaceAll('\r\n', '\n');
const facts = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as { description: string; engines: { node: string } };
const pieces: string[] = [];
for (const entry of await readdir(join(root, 'components'), { withFileTypes: true })) {
  if (entry.isDirectory()) pieces.push(...(await readdir(join(root, 'components', entry.name))));
}

test('the README and the package say the real number of pieces', () => {
  assert.ok(readme.includes(`\n${pieces.length} animated components`));
  assert.equal(facts.description, sentence(pieces.length));
  const counts = [...readme.matchAll(/^\| [^|]+ \| (\d+) \|/gm)].map(([, many]) => Number(many));
  assert.equal(counts.reduce((sum, many) => sum + many, 0), pieces.length);
});

test('every component the README names exists, and it asks for the right Node', () => {
  const named = [...readme.matchAll(/\/components\/([a-z0-9-]+)\//g)].map(([, id]) => id!);
  assert.ok(named.length > 30);
  assert.deepEqual(named.filter((id) => !pieces.includes(id)), []);
  assert.ok(facts.engines.node.includes(/You need Node ([\d.]+)/.exec(readme)![1]!));
});
