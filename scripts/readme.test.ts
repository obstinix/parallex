import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { page, PALETTES, react, DEFAULT_LOOK, TOOL_NOTES, TYPES } from '../src/core.ts';
import { addresses, HOME, leaf } from './forward.ts';
import { gallery, groups, summary } from './gallery.ts';
import { library } from './library.ts';
import { measured } from './measure.ts';

const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), text = read('README.md'), says = (s: string) => assert.ok(text.includes(s), `README no longer true, expected: ${s}`);

test('the numbers in the README are the real ones', () => {
  const options = library.reduce((n, c) => n + c.options.length, 0), kb = library.map((c) => Buffer.byteLength(c.css + c.html + c.js) / 1000).sort((a, b) => a - b);
  says(`<b>${library.length} interface components`);
  says(`| Components | ${library.length}, in ${groups.length} groups |`);
  says(`| Signature pieces | ${library.filter((c) => c.signature).length},`);
  says(`| Need no script at all | ${library.filter((c) => !c.js).length} |`);
  says(`| Adjustable | ${options} controls on ${library.filter((c) => c.options.length).length} components |`);
  says(`| Size of one component | ${kb[0]!.toFixed(1)} to ${kb.at(-1)!.toFixed(1)} KB, half of them under ${(Math.ceil(kb[kb.length / 2]! * 10) / 10).toFixed(1)} KB`);
});

test('the gallery and the measurements are up to date', () => {
  assert.ok(text.includes(summary()) && read('docs/gallery.md') === gallery(), 'run: node scripts/gallery.ts');
  assert.ok(text.includes(measured()), 'run: node scripts/measure.ts write');
});

test('every link and picture in the documents exists, and no picture moves', () => {
  const files = ['README.md', 'CONTRIBUTING.md', 'docs/gallery.md'];
  const anchors = (body: string) => new Set([...[...body.matchAll(/^#{1,6} (.+)$/gm)].map((m) => m[1]!.toLowerCase().replace(/[^\w\s-]/g, '').replaceAll(' ', '-')), ...[...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!)]);
  for (const file of files) for (const m of read(file).matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {
    const target = m[1] ?? m[2]!; if (target.startsWith('http')) continue;
    const [path, anchor] = target.split('#') as [string, string?], to = path ? join(dirname(file), path) : file;
    assert.ok(existsSync(to), `${file}: ${target}`); if (anchor) assert.ok(anchors(read(to)).has(anchor), `${file}: ${target}`);
  }
  for (const f of readdirSync('assets/readme')) { assert.ok(files.some((file) => read(file).includes(`assets/readme/${f}`)), `${f} is not used`); assert.ok(!readFileSync(`assets/readme/${f}`).includes('ANMF'), `${f} is a recording`); }
});

test('the tech stack names the versions in use', () => {
  const { dependencies, devDependencies } = JSON.parse(read('package.json')), all = { ...dependencies, ...devDependencies };
  for (const [name, id] of [['TypeScript', 'typescript'], ['Preact', 'preact'], ['Vite', 'vite'], ['Fontsource', '@fontsource-variable/anybody'], ['Playwright', '@playwright/test'], ['axe-core', 'axe-core'], ['React', 'react']] as const) assert.match(text, new RegExp(`\\| \\[${name}\\]\\([^)]+\\) \\| ${all[id].match(/\d+/)![0]} \\|`), name);
  assert.equal(JSON.parse(read('package.json')).version, read('CITATION.cff').match(/^version: (.+)$/m)![1]);
});

test('the look, the files and the tools in the README are the real ones', () => {
  const names = ['--bg', '--surface', '--text', '--muted', '--line', '--accent', '--on-accent'];
  for (const [i, n] of names.entries()) assert.match(text, new RegExp(`\\| \`${n}\` \\|[^|]+\\| \`${PALETTES.Key!.light[i]}\` \\| \`${PALETTES.Key!.dark[i]}\` \\|`));
  for (const n of Object.keys(PALETTES)) says(n); assert.equal(Object.keys(PALETTES).length, 8); assert.equal(Object.keys(TYPES).length, 6);
  for (const t of Object.values(TOOL_NOTES)) says(t.source);
  for (const f of readdirSync('src').filter((x) => x !== 'env.d.ts')) says(`── ${f} `);
  const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts; for (const s of Object.keys(scripts)) says(s === 'test' ? '`npm test`' : `\`npm run ${s}\``);
  assert.match(react(library.find((c) => c.id === 'event-ticket')!, DEFAULT_LOOK), /function EventTicket\(\{ notch = /);
});

test('canvas and shader pieces stop off screen, and shaders have a fallback', () => {
  for (const c of library) { if (!/getContext\(/.test(c.js) || !/requestAnimationFrame/.test(c.js)) continue; const loops = /= \(now\) => \{ draw\(now\); frame = requestAnimationFrame|requestAnimationFrame\((loop|step)\)/.test(c.js); if (loops) assert.match(c.js, /IntersectionObserver|frame = [^;]*\? requestAnimationFrame|if \(t < 1\) frame = requestAnimationFrame/, c.id); if (/webgl/.test(c.js)) assert.match(c.js, /if \(!gl/, c.id); }
  assert.ok(page(library[0]!, DEFAULT_LOOK));
});

test('every old address leads to the same place on the new site', () => {
  assert.ok(library.every((c) => addresses.includes(`/c/${c.id}/`)) && addresses.includes('/c/decoder/')); assert.ok(leaf('/c/globe/').includes(`location.replace('${HOME}/c/globe/' + location.search + location.hash)`));
  const go = leaf('/', true).match(/replace\((\/\^.*?\/), ''\)/)![1]!; assert.equal('/parallex/library/'.replace(new RegExp(go.slice(1, -1)), ''), '/library/');
});
