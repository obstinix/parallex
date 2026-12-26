import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { defaults, parse } from './src/core.ts';

const FONTS: [pkg: string, file: string, family: string][] = [
  ['anybody', 'anybody-latin-standard-normal.woff2', 'Anybody Variable'], ['schibsted-grotesk', 'schibsted-grotesk-latin-wght-normal.woff2', 'Schibsted Grotesk Variable'], ['martian-mono', 'martian-mono-latin-wght-normal.woff2', 'Martian Mono Variable'],
  ['archivo', 'archivo-latin-standard-normal.woff2', 'Archivo Variable'], ['fraunces', 'fraunces-latin-wght-normal.woff2', 'Fraunces Variable'],
  ['figtree', 'figtree-latin-wght-normal.woff2', 'Figtree Variable'], ['bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', 'Bricolage Grotesque Variable'],
  ['recursive', 'recursive-latin-wght-normal.woff2', 'Recursive Variable'],
];
mkdirSync('public/fonts', { recursive: true });
for (const [pkg, file] of FONTS) copyFileSync(`node_modules/@fontsource-variable/${pkg}/files/${file}`, `public/fonts/${pkg}.woff2`);

const base = process.env.BASE_PATH ?? '/';

/** The catalogue's index: everything except the code, which each page loads when it needs it. */
const index: Plugin = {
  name: 'library-index',
  resolveId: (id) => id === 'virtual:index' ? '\0index' : undefined,
  load(id) {
    if (id !== '\0index') return;
    const files = readdirSync('library', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
    const items = files.map((f) => { this.addWatchFile(resolve('library', f)); const c = parse(f, readFileSync(`library/${f}`, 'utf8').replaceAll('\r\n', '\n')); defaults(c); const { css, js, html, ...meta } = c; return { ...meta, script: js !== '', bytes: Buffer.byteLength(css + js + html) }; });
    const faces = FONTS.map(([pkg, , family]) => `@font-face{font-family:'${family}';src:url(${base}fonts/${pkg}.woff2) format('woff2');font-weight:100 900;${pkg === 'anybody' ? 'font-stretch:50% 150%;' : ''}font-display:swap}`).join('');
    return `export default ${JSON.stringify(items)};export const faces = ${JSON.stringify(faces)};`;
  },
};

export default defineConfig({ base, plugins: [index], build: { target: 'es2023', assetsInlineLimit: 0 } });
