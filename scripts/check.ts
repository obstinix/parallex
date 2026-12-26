/**
 * Runs the copied code of every component by itself, in an empty folder with nothing but that one file, and with the network off.
 * It fails on script errors, requests, sideways scrolling, an empty picture, accessibility violations, or two copies that clash.
 *   npm run check             all components
 *   npm run check -- globe    components whose id contains "globe"
 *   SHARD=2/4 npm run check   the second of four parts, for several machines at once
 */
import { chromium } from '@playwright/test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DEFAULT_LOOK, defaults, page as compose, withValues, type Component } from '../src/core.ts';
import { library } from './library.ts';

const only = process.argv[2], shots = process.env.SHOTS;
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const folder = mkdtempSync(join(tmpdir(), 'parallex-'));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const failures: string[] = [];
const [part, parts] = (process.env.SHARD ?? '1/1').split('/').map(Number) as [number, number];
const queue = library.filter((c, i) => (!only || c.id.includes(only)) && i % parts === part - 1), total = queue.length;

async function check(c: Component) {
  const bad = (m: string) => failures.push(`${c.category}/${c.id}: ${m}`);
  const looks = [{ look: DEFAULT_LOOK, values: defaults(c), motion: 'no-preference' as const }, {
    look: { ...DEFAULT_LOOK, palette: 'Marigold', dark: true }, motion: 'reduce' as const,
    values: Object.fromEntries(c.options.map((o) => [o.key, o.choices ? o.choices.at(-1)! : `${o.max}${o.unit}`])),
  }];
  for (const [i, { look, values, motion }] of looks.entries()) {
    const file = join(folder, `${c.id}-${i}.html`);
    writeFileSync(file, compose(withValues(c, values), look));
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: motion });
    await context.route(/^(?!file:|data:|blob:)/, (r) => { bad(`asks the network for ${r.request().url()}`); return r.abort(); });
    const page = await context.newPage();
    page.on('pageerror', (e) => bad(`script error: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && bad(`console error: ${m.text()}`));
    await page.goto(pathToFileURL(file).href);
    await page.waitForTimeout(350);
    if (shots && i === 0) await page.screenshot({ path: `${shots}/${c.id}.png` });
    const root = page.locator(`.px-${c.id}`).first();
    if (!(await root.count())) bad(`has no element with class px-${c.id}`);
    else {
      // Hide the component: if the picture stays the same, it was never visible.
      const seen = await page.screenshot({ animations: 'disabled' });
      await root.evaluate((e) => { (e as HTMLElement).style.opacity = '0'; });
      if (seen.equals(await page.screenshot({ animations: 'disabled' }))) bad('draws nothing');
      await root.evaluate((e) => { (e as HTMLElement).style.opacity = ''; });
    }
    await page.evaluate(axe);
    const found = await page.evaluate(async () => (await (window as never as { axe: { run: (d: Document, o: object) => Promise<{ violations: { id: string; nodes: { target: string[]; failureSummary: string }[] }[] }> } }).axe
      .run(document, { rules: { region: { enabled: false }, 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false }, 'heading-order': { enabled: false } } })).violations.map((v) => `${v.id} at ${v.nodes[0]!.target} ${v.id === 'color-contrast' ? v.nodes[0]!.failureSummary.match(/contrast of [\d.]+/) : ''}`));
    found.forEach((v) => bad(`${look.dark ? 'dark' : 'light'} accessibility: ${v}`));
    for (const width of [820, 375, 320]) {
      await page.setViewportSize({ width, height: 700 });
      await page.waitForTimeout(60);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) bad(`is ${over} px too wide at ${width}`);
    }
    if (i === 0 && c.js) {
      const twice = await context.newPage();
      twice.on('pageerror', (e) => bad(`two copies: ${e.message}`));
      await twice.setContent(compose({ ...c, html: c.html + c.html }, look));
      await twice.waitForTimeout(150);
    }
    await context.close();
  }
}

await Promise.all(Array.from({ length: 8 }, async () => { for (let c; (c = queue.shift());) await check(c).catch((e) => failures.push(`${c!.id}: ${e.message}`)); }));
await browser.close();
rmSync(folder, { recursive: true, force: true });
console.log(failures.length ? [...new Set(failures)].join('\n') : `${total} components run by themselves without a problem.`);
process.exitCode = failures.length ? 1 : 0;
