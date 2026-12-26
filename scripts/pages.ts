/** Gives every component its own HTML page, with its own title and description, so links and refreshes work on any static host. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { library } from './library.ts';
import { MOVED } from '../src/moved.ts';

const shell = readFileSync('dist/index.html', 'utf8'), site = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://obstinix.github.io/parallex');
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
for (const c of library) {
  mkdirSync(`dist/c/${c.id}`, { recursive: true });
  writeFileSync(`dist/c/${c.id}/index.html`, shell.replace(/<title>.*?<\/title>/, `<title>${safe(c.name)} - Parallex</title>`).replace(/(name="description" content=")[^"]*/, (_, a) => a + safe(`${c.purpose}. Plain HTML, CSS and JavaScript with a live preview.`)));
}
mkdirSync('dist/library', { recursive: true });
writeFileSync('dist/library/index.html', shell.replace(/<title>.*?<\/title>/, '<title>Library - Parallex</title>').replace(/(name="description" content=")[^"]*/, (_, a) => `${a}${library.length} live interface components to search, restyle and copy.`));
for (const old of Object.keys(MOVED)) { mkdirSync(`dist/c/${old}`, { recursive: true }); writeFileSync(`dist/c/${old}/index.html`, shell); }
writeFileSync('dist/404.html', shell);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'library/', ...library.map((c) => `c/${c.id}/`)].map((p) => `<url><loc>${site}/${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`${library.length} component pages`);
