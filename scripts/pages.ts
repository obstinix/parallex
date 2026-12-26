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
const PAGES = { library: ['Library', `${library.length} live interface components to search, restyle and copy.`], studio: ['Studio', 'Choose colour, type, corners and pace, watch a real page change, and take it as CSS variables or a DESIGN.md file.'], docs: ['Docs', 'How to copy, change and rebuild a Parallex component, in plain HTML, in React or with a coding tool.'] };
for (const [name, [title, text]] of Object.entries(PAGES)) { mkdirSync(`dist/${name}`, { recursive: true }); writeFileSync(`dist/${name}/index.html`, shell.replace(/<title>.*?<\/title>/, `<title>${title} - Parallex</title>`).replace(/(name="description" content=")[^"]*/, (_, a) => a + text)); }
for (const old of Object.keys(MOVED)) { mkdirSync(`dist/c/${old}`, { recursive: true }); writeFileSync(`dist/c/${old}/index.html`, shell); }
writeFileSync('dist/404.html', shell);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'library/', 'studio/', 'docs/', ...library.map((c) => `c/${c.id}/`)].map((p) => `<url><loc>${site}/${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`${library.length} component pages`);
