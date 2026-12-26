/**
 * The site used to live on GitHub Pages. This writes a small page for every address it had, each leading to the same place on the new site.
 *   node scripts/forward.ts folder
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MOVED } from '../src/moved.ts';
import { library } from './library.ts';

export const HOME = 'https://parallex-v3.vercel.app', OLD = '/parallex';
export const addresses = ['/', '/library/', '/studio/', '/docs/', ...library.map((c) => `/c/${c.id}/`), ...Object.keys(MOVED).map((id) => `/c/${id}/`)];
/** Links with a search or a heading keep both. Without a script the page still leads to the right place. */
export const leaf = (to: string, any = false) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Parallex has moved</title>
<link rel="canonical" href="${HOME}${to}"><script>location.replace(${any ? `'${HOME}' + location.pathname.replace(/^\\${OLD}(?=\\/|$)/, '')` : `'${HOME}${to}'`} + location.search + location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=${HOME}${to}"></noscript>
</head><body style="font:18px/1.5 system-ui;padding:2rem"><p>Parallex has moved to <a href="${HOME}${to}">${HOME.replace('https://', '')}</a>.</p></body></html>
`;

const out = process.argv[2];
if (out && process.argv[1]?.endsWith('forward.ts')) {
  for (const a of addresses) { mkdirSync(join(out, a), { recursive: true }); writeFileSync(join(out, a, 'index.html'), leaf(a)); }
  writeFileSync(join(out, '404.html'), leaf('/', true)); console.log(`${addresses.length} addresses lead to ${HOME}`);
}
