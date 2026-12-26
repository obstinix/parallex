import { expect, test } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { build, type Rollup } from 'vite';
import { library } from '../scripts/library';

const files = readdirSync('library/react').filter((f) => f.endsWith('.tsx'));
/** Bundles the React version exactly as it is copied, with nothing but React beside it. */
async function bundle(id: string, use: string) {
  const entry = 'virtual:entry', path = resolve('library/react', id).replaceAll('\\', '/');
  const out = await build({ configFile: false, logLevel: 'error', define: { 'process.env.NODE_ENV': '"development"' }, plugins: [{ name: 'entry', resolveId: (x) => x === entry ? `\0${entry}.js` : undefined, load: (x) => x === `\0${entry}.js` ? `import { createElement as h, StrictMode } from 'react'; import { createRoot } from 'react-dom/client'; import C from '${path}'; const root = createRoot(document.getElementById('root')); root.render(h(StrictMode, null, ${use})); window.leave = () => root.unmount();` : undefined }], build: { write: false, minify: false, rollupOptions: { input: entry, output: { format: 'iife' } } } }) as Rollup.RollupOutput;
  return `<!doctype html><title>x</title><style>:root{--accent:#00b140;--surface:#fff}body{margin:0;height:100vh}#root{height:100%}</style><div id="root"></div><script>${out.output[0].code.replaceAll('</script', '<\\/script')}</script>`;
}

test('every signature component has a React version', () => { for (const c of library.filter((x) => x.signature)) expect(existsSync(`library/react/${c.id}.tsx`), c.id).toBe(true); });

const USE: Record<string, string> = {
  'slat-type': "h(C, { lines: ['Night', 'ferry'] })",
  'paper-relief': 'h(C, {})',
  'record-crate': "h(C, { sleeves: ['One', 'Two', 'Three', 'Four'].map((title) => ({ title, by: 'Someone', art: h('div', { style: { height: '100%', background: '#000' } }) })) })",
};
for (const f of files) test(`${f} renders, reacts and cleans up`, async ({ page }) => {
  const id = f.replace('.tsx', ''), errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setContent(await bundle(f, USE[id]!));
  if (id === 'slat-type') {
    await expect(page.getByRole('heading', { name: 'Night ferry' })).toBeVisible();
    const strip = page.locator('h2 > span > span').first(); await page.mouse.move(100, 100); await page.mouse.move(1100, 120);
    await expect.poll(() => strip.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e)).toBeGreaterThan(20);
  }
  if (id === 'paper-relief') await expect(page.locator('canvas')).toHaveCount(1);
  if (id === 'record-crate') {
    const crate = page.getByRole('slider'); await crate.press('ArrowRight'); await expect(crate).toHaveAttribute('aria-valuetext', 'Four by Someone');
    await crate.press('Home'); await expect(crate).toHaveAttribute('aria-valuenow', '1');
  }
  await page.evaluate(() => (window as never as { leave(): void }).leave());
  await expect(page.locator('#root')).toBeEmpty();
  expect(errors).toEqual([]);
});
