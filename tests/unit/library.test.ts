import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import type { Meta } from '../../components/meta.ts';
import { readSource } from '../../src/code/read.ts';
import { type Language, valueAfter, writeValues } from '../../src/code/values.ts';
import { instrument, restore, styleText } from '../../src/stage/instrument.ts';

const root = join(import.meta.dirname, '../..');

async function pieces() {
  const found: { meta: Meta; react: string; html: string }[] = [];
  for (const entry of await readdir(join(root, 'components'), { recursive: true })) {
    if (!/[\\/]meta\.ts$/.test(entry)) continue;
    const file = join(root, 'components', entry);
    const { meta } = (await import(pathToFileURL(file).href)) as { meta: Meta };
    found.push({
      meta,
      react: await readFile(join(file, '../react.tsx'), 'utf8'),
      html: await readFile(join(file, '../vanilla.html'), 'utf8'),
    });
  }
  return found;
}

const all = await pieces();

for (const { meta, react, html } of all) {
  const forms: [keyof Pick<Meta['parts'][number], 'react' | 'html'>, Language, string][] = [
    ['react', 'tsx', react],
    ['html', 'html', html],
  ];
  for (const [form, language, source] of forms) {
    const name = `${meta.id}, ${form}`;
    const { lines, values } = await readSource(source, language);

    test(`${name}: the code tab shows the file exactly`, () => {
      assert.equal(lines.map((line) => line.map((token) => token.text).join('')).join('\n'), source);
    });

    test(`${name}: the stage runs the same source`, () => {
      assert.equal(restore(instrument(source, values), values), source);
      const style = styleText(source, values, language).map((part) => (typeof part === 'number' ? values[part]!.text : part));
      assert.ok(source.includes(style.join('')));
    });

    test(`${name}: every part has its lines in the code`, () => {
      assert.ok(meta.parts.length > 0);
      for (const part of meta.parts) {
        assert.ok(part[form].length > 0, `${part.name} lists no lines`);
        for (const line of part[form]) assert.ok(source.includes(line), `${part.name} names a missing line: ${line}`);
      }
    });

    test(`${name}: every option is a value in the code, and a changed one is copied`, () => {
      for (const option of meta.options) {
        const value = valueAfter(source, values, option[form]);
        assert.ok(value, `${option.prop} has no value after "${option[form]}"`);
        assert.ok(Number(value.text) >= option.min && Number(value.text) <= option.max);
        const copied = writeValues(source, values, { [value.index]: '123.5' });
        assert.ok(copied.includes(`${option[form]}123.5`));
        assert.equal(copied.length, source.length - value.text.length + 5);
      }
    });
  }

  test(`${meta.id}: both forms start from the same options`, async () => {
    const readings = [await readSource(react, 'tsx'), await readSource(html, 'html')] as const;
    for (const option of meta.options) {
      assert.equal(
        valueAfter(react, readings[0].values, option.react)?.text,
        valueAfter(html, readings[1].values, option.html)?.text,
        option.prop,
      );
    }
  });

  test(`${meta.id}: the source carries no comments and no outside addresses`, () => {
    for (const source of [react, html]) {
      assert.doesNotMatch(source, /\/\*|<!--|^\s*\/\//m);
      assert.doesNotMatch(source, /https?:/);
    }
  });

  test(`${meta.id}: names three other pieces that exist`, () => {
    assert.equal(meta.related.length, 3);
    for (const id of meta.related) assert.ok(id !== meta.id && all.some((each) => each.meta.id === id), id);
  });

  test(`${meta.id}: documented defaults match the code`, () => {
    for (const prop of meta.props.filter((each) => each.standard)) {
      assert.match(react, new RegExp(`\\b${prop.name}(: \\w+)? = ${prop.standard!.replace(/[[\](){}.*+?^$|\\]/g, '\\$&')}[,;]`), prop.name);
    }
  });
}
