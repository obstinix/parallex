import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lint } from '@google/design.md/linter';
import { cssFile, DEFAULT_LOOK, defaults, derive, designFile, facts, page, PALETTES, parts, prompt, TOOLS, withValues } from '../src/core.ts';
import { library } from './library.ts';
import { STAGES } from '../src/stages.ts';
import { MOVED } from '../src/moved.ts';

const luminance = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as [number, number, number]; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

test('every palette keeps text readable in light and dark', () => {
  for (const [name, p] of Object.entries(PALETTES)) for (const [mode, [bg, surface, text, muted, , accent, onAccent]] of Object.entries(p))
    for (const [a, b] of [[text, bg], [text, surface], [muted, bg], [muted, surface], [onAccent, accent]] as const) assert.ok(contrast(a, b) >= 4.5, `${name} ${mode}: ${a} on ${b} is ${contrast(a, b).toFixed(2)}`);
});

test('the library has at least 300 components with unique names, purposes and code', () => {
  assert.ok(library.length >= 300);
  for (const key of ['id', 'name', 'purpose', 'how'] as const) assert.equal(new Set(library.map((c) => c[key])).size, library.length, key);
  for (const c of library) {
    assert.match(c.purpose, /^[A-Z].*[^.]$/, c.id); assert.ok(c.tags.length > 1, c.id); assert.ok(c.html.includes(`px-${c.id}`), c.id);
    for (const rule of c.css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').matchAll(/(?:^|\})\s*([^@{}\s][^{}]*)\{/g)) for (const part of rule[1]!.split(/,(?![^(]*\))/)) assert.match(part.trim(), new RegExp(`^\\.px-|:root`), `${c.id} styles things outside itself: ${part.trim()}`);
  }
});

// Set-up and theme code is the same in many components, so only words that few of them use are compared.
test('no two components share the code that makes them what they are', () => {
  const all = library.map((c) => new Set((c.css + c.js).replaceAll(`px-${c.id}`, '').match(/[\w-]{4,}/g))), used = new Map<string, number>(); for (const set of all) for (const w of set) used.set(w, (used.get(w) ?? 0) + 1);
  const words = all.map((set) => new Set([...set].filter((w) => used.get(w)! <= library.length * .08)));
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) { const shared = [...words[i]!].filter((w) => words[j]!.has(w)).length, sum = words[i]!.size + words[j]!.size - shared; if (sum > 9) assert.ok(shared / sum < 0.6, `${library[i]!.id} and ${library[j]!.id} are ${Math.round(shared / sum * 100)}% alike`); }
});

test('option values are written into the code', () => {
  for (const c of library) for (const o of c.options) {
    const value = `${o.max}${o.unit}`, out = withValues(c, { [o.key]: value });
    assert.equal(defaults(out)[o.key], value, `${c.id} ${o.key}`);
    const start = parseFloat(defaults(c)[o.key]!); assert.ok(start >= o.min! && start <= o.max!, `${c.id} ${o.key} starts outside its range`);
  }
});

test('copied parts define every variable they use', () => {
  for (const c of library) { const p = parts(c, DEFAULT_LOOK), all = p.css + p.html + p.js; for (const [, name] of all.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(new RegExp(`${name}['"]?\\s*[:,]`).test(all), `${c.id} uses ${name} without defining it`); }
});

test('no component builds a variable name while it runs, because the copied code could not know it', () => { for (const c of library) assert.doesNotMatch(c.css + c.html + c.js, /var\(--\$\{|`--\$\{/, c.id); });

test('a whole page contains no request to another place', () => { for (const c of library) assert.doesNotMatch(page(c, DEFAULT_LOOK).replaceAll('http://www.w3.org/', ''), /(?:src|href)="https?:|url\(['"]?https?:|import\(/, c.id); });

test('prompts differ by tool and stay true to the component', () => {
  for (const c of library) {
    const all = TOOLS.map((t) => prompt(t, c, defaults(c)));
    assert.equal(new Set(all).size, TOOLS.length);
    for (const p of all) { assert.ok(p.includes(c.how) && facts(c).every((f) => p.includes(f)), c.id); assert.doesNotMatch(p, /undefined|\[object/); }
  }
  const [claude, codex, gemini, antigravity, cursor] = TOOLS.map((t) => prompt(t, library[0]!)) as [string, string, string, string, string];
  assert.match(claude, /@parallex\//); assert.match(codex, /^Goal:[\s\S]+Context:[\s\S]+Constraints:[\s\S]+Done when:/); assert.match(gemini, /^@parallex\//); assert.match(antigravity, /\n\/browser /); assert.match(cursor, /globs: /);
});

test('every component has a poster of its own, and full bands leave no hole in the wall', () => {
  assert.deepEqual(Object.keys(STAGES).sort(), library.map((c) => c.id).sort());
  let width = 0, rows = 0; for (const [id, s] of Object.entries(STAGES)) { if (width) assert.equal(s.rows, rows, `${id} is not as high as its neighbour`); rows = s.rows; width += s.cols; assert.ok(width <= 12, `${id} does not fit its band`); if (width === 12) width = 0; }
  assert.equal(width, 0);
});

test('there are 24 signature pieces, and replaced components lead somewhere', () => {
  assert.equal(library.filter((c) => c.signature).length, 24);
  for (const [old, now] of Object.entries(MOVED)) { assert.ok(library.some((c) => c.id === now), now); assert.ok(!library.some((c) => c.id === old), old); }
});

test('no component uses a native dropdown', () => { for (const c of library) assert.doesNotMatch(c.html + c.js, /<select|createElement\('select'\)/, c.id); });

test('any colour makes a readable palette', () => {
  for (const hex of ['#ffffff', '#000000', '#ffd400', '#0000ff', '#ff0000', '#777777', '#00ffff', '#808000', '#e4572e']) for (const [mode, [bg, surface, text, muted, , accent, onAccent]] of Object.entries(derive(hex))) {
    assert.equal(accent, hex);
    for (const [a, b] of [[text, bg], [text, surface], [muted, bg], [muted, surface], [onAccent, accent]] as const) assert.ok(contrast(a, b) >= 4.5, `${hex} ${mode}: ${a} on ${b} is ${contrast(a, b).toFixed(2)}`);
  }
});

test("the DESIGN.md export passes Google's own linter in every palette", () => {
  for (const palette of Object.keys(PALETTES)) for (const dark of [false, true]) for (const corners of ['Square', 'Round']) {
    const found = lint(designFile({ ...DEFAULT_LOOK, palette, dark, corners }, 'https://example.com')).findings.filter((f) => f.severity !== 'info');
    assert.deepEqual(found, [], palette);
  }
});

test('the CSS export holds every variable once for each half', () => {
  const css = cssFile(DEFAULT_LOOK); for (const name of ['--bg', '--surface', '--text', '--muted', '--line', '--accent', '--on-accent']) assert.equal(css.split(`  ${name}:`).length - 1, 2, name);
  for (const name of ['--radius', '--display', '--body', '--t']) assert.equal(css.split(`  ${name}:`).length - 1, 1, name);
});

test('whatever moves across the screen asks about reduced motion', () => {
  const clocks = ['hold-to-confirm', 'person-card', 'activity-feed', 'open-now', 'launch-countdown', 'honest-progress', 'sorting', 'undo-toast', 'log-stream', 'type-press']; // here the change is the content
  for (const c of library) if (!clocks.includes(c.id) && /requestAnimationFrame|setInterval|\.animate\(|@keyframes|startViewTransition/.test(c.css + c.js)) assert.match(c.css + c.js, /prefers-reduced-motion/, c.id);
});
