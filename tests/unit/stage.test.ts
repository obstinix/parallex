import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

const built = join(import.meta.dirname, '../../public');
const ids = (await readdir(join(built, 'stage'), { withFileTypes: true })).filter((entry) => entry.isDirectory() && entry.name !== 'pieces').map((entry) => entry.name);

for (const id of ids) {
  test(`${id}: both previews load the runtime, are told their values, and start`, async () => {
    for (const form of ['react', 'html']) {
      const page = await readFile(join(built, 'stage', id, `${form}.html`), 'utf8');
      assert.match(page, /<script src="\/stage\/runtime\.js"><\/script>\n<[^]*stage\.prepare\(/, form);
      assert.match(page, form === 'react' ? /src="\/stage\/pieces\// : /stage\.run\(\{/, form);
      assert.doesNotMatch(page, /\r/, form);
    }
  });

  test(`${id}: what is installed has plain line endings`, async () => {
    assert.doesNotMatch(await readFile(join(built, 'r', `${id}.json`), 'utf8'), /\\r/);
    assert.doesNotMatch(await readFile(join(built, 'components', `${id}.html`), 'utf8'), /\r/);
  });
}
