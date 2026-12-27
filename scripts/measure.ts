/**
 * Measures the library for the research section of the README. Every number there comes from here, and a test compares them.
 *   node scripts/measure.ts            prints the table
 *   node scripts/measure.ts write      also writes it into README.md
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { contrast, derive, PALETTES } from '../src/core.ts';
import { library } from './library.ts';

export const START = '<!-- measured:start, written by scripts/measure.ts -->', END = '<!-- measured:end -->';
const at = (list: number[], part: number) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * part)]!;
const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`, percent = (n: number) => `${Math.round(n * 100)}%`;

/** The lowest contrast among the five pairs of text and background a palette uses. */
type Palette = ReturnType<typeof derive>;
const lowest = (p: Palette) => Math.min(...Object.values(p).flatMap(([bg, surface, text, muted, , accent, onAccent]) => [contrast(text!, bg!), contrast(text!, surface!), contrast(muted!, bg!), contrast(muted!, surface!), contrast(onAccent!, accent!)]));

/** An even grid through all colours: 18 steps of red, green and blue, which is 5,832 accents. */
function everyAccent() {
  const steps = Array.from({ length: 18 }, (_, i) => (i * 15).toString(16).padStart(2, '0'));
  return steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => lowest(derive(`#${r}${g}${b}`)))));
}

/** The largest share of uncommon words any two components have in common: the same comparison as in core.test.ts. */
function closestPair() {
  const all = library.map((c) => new Set((c.css + c.js).replaceAll(`px-${c.id}`, '').match(/[\w-]{4,}/g))), used = new Map<string, number>();
  for (const set of all) for (const w of set) used.set(w, (used.get(w) ?? 0) + 1);
  const words = all.map((set) => new Set([...set].filter((w) => used.get(w)! <= library.length * .08)));
  let most = 0, pairs = 0;
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
    const shared = [...words[i]!].filter((w) => words[j]!.has(w)).length, sum = words[i]!.size + words[j]!.size - shared;
    pairs++; if (sum > 9) most = Math.max(most, shared / sum);
  }
  return { most, pairs };
}

export function measured() {
  const code = library.map((c) => c.css + c.html + c.js), raw = code.map((s) => Buffer.byteLength(s)), small = code.map((s) => gzipSync(s).length);
  const pair = closestPair(), accents = everyAccent(), none = library.filter((c) => !c.js).length;
  return `${START}
| Question | Measured | Result |
|---|---|---|
| How large is a component? | Style, markup and script of all ${library.length} | Median ${kb(at(raw, .5))}, 90% under ${kb(at(raw, .9))}, largest ${kb(at(raw, 1))} |
| And compressed? | The same text with gzip | Median ${kb(at(small, .5))}, largest ${kb(at(small, 1))} |
| How many need a script? | Components with and without one | ${library.length - none} do, ${none} are HTML and CSS only |
| Are any two nearly the same? | Shared uncommon words, all ${pair.pairs.toLocaleString('en')} pairs | The closest pair shares ${percent(pair.most)}; the limit is 60% |
| Is text readable in the built-in palettes? | Lowest contrast in ${Object.keys(PALETTES).length} palettes, light and dark | ${Math.min(...Object.values(PALETTES).map((p) => lowest(p as Palette))).toFixed(2)} to 1 |
| And in a palette made from any colour? | Lowest contrast over ${accents.length.toLocaleString('en')} accents, evenly spaced | ${(Math.floor(Math.min(...accents) * 100) / 100).toFixed(2)} to 1 |
${END}`;
}

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const table = measured(); console.log(table);
  if (process.argv[2] === 'write') { const text = readFileSync('README.md', 'utf8').replaceAll('\r\n', '\n'), a = text.indexOf(START), b = text.indexOf(END); if (a >= 0 && b > a) writeFileSync('README.md', text.slice(0, a) + table + text.slice(b + END.length)); }
}
