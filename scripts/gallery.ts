/**
 * The gallery in the README. Text and pictures both come from the library.
 *   node scripts/gallery.ts            writes the text between the markers in README.md
 *   node scripts/gallery.ts pictures   also draws every contact sheet again
 */
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { STAGES } from '../src/stages.ts';
import { library } from './library.ts';

export const START = '<!-- gallery:start, written by scripts/gallery.ts -->', END = '<!-- gallery:end -->';
const order = Object.keys(STAGES), wall = [...library].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const label = (g: string) => g === 'three-d' ? '3D' : (g[0]!.toUpperCase() + g.slice(1)).replaceAll('-', ' ');
export const groups = [...new Set(library.map((c) => c.category))].sort((a, b) => label(a).localeCompare(label(b)));
export const signature = wall.filter((c) => c.signature);
const link = (c: (typeof library)[number]) => `[${c.name}](library/${c.category}/${c.id}.html)`;

export const gallery = () => `${START}
### The signature collection

![The ${signature.length} signature pieces on one contact sheet](assets/readme/signature.webp)

| Piece | What it does |
|---|---|
${signature.map((c) => `| ${link(c)} | ${c.purpose} |`).join('\n')}

### Every group

${groups.map((g) => { const all = wall.filter((c) => c.category === g); return `<details>
<summary><b>${label(g)}</b>, ${all.length}</summary>

![${label(g)}](assets/readme/${g}.webp)

${all.map(link).join(' | ')}

</details>`; }).join('\n')}
${END}`;

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  if (process.argv[2] === 'pictures') {
    const jobs: [string, string[]][] = [['signature', signature.map((c) => c.id)], ...groups.map((g): [string, string[]] => [g, wall.filter((c) => c.category === g).map((c) => c.id)])];
    await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = jobs.shift());) await promisify(execFile)(process.execPath, ['scripts/sheet.ts', `assets/readme/${j[0]}.webp`, ...j[1]]); }));
  }
  const text = readFileSync('README.md', 'utf8').replaceAll('\r\n', '\n'), a = text.indexOf(START), b = text.indexOf(END);
  if (a >= 0 && b > a) writeFileSync('README.md', text.slice(0, a) + gallery() + text.slice(b + END.length));
}
