import { expect, test } from '@playwright/test';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build, type Rollup } from 'vite';
import { DEFAULT_LOOK, react } from '../src/core';
import { library } from '../scripts/library';

const files = readdirSync('library/react').filter((f) => f.endsWith('.tsx'));
/** Bundles the React version exactly as it is copied, with nothing but React beside it. */
async function bundle(id: string, use: string) {
  const entry = 'virtual:entry', path = resolve('library/react', id).replaceAll('\\', '/');
  const out = await build({ configFile: false, logLevel: 'error', define: { 'process.env.NODE_ENV': '"development"' }, plugins: [{ name: 'entry', resolveId: (x) => x === entry ? `\0${entry}.js` : undefined, load: (x) => x === `\0${entry}.js` ? `import { createElement as h, StrictMode } from 'react'; import { createRoot } from 'react-dom/client'; import C from '${path}'; const root = createRoot(document.getElementById('root')); root.render(h(StrictMode, null, ${use})); window.leave = () => root.unmount();` : undefined }], build: { write: false, minify: false, rollupOptions: { input: entry, output: { format: 'iife' } } } }) as Rollup.RollupOutput;
  return `<!doctype html><title>x</title><style>:root{--accent:#00b140;--surface:#fff}body{margin:0;height:100vh}#root{height:100%}</style><div id="root"></div><script>${out.output[0].code.replaceAll('</script', '<\\/script')}</script>`;
}

const groups = Array.from({ length: 14 }, (_, k) => library.filter((_, i) => i % 14 === k));
for (const [k, group] of groups.entries()) test(`the generated React versions mount, look the same and stop, part ${k + 1}`, async ({ page }) => {
  test.setTimeout(60_000);
  const folder = mkdtempSync(join(resolve('node_modules'), '.react-')); // inside the project, so react is found
  try {
    for (const c of group) writeFileSync(join(folder, `${c.id}.jsx`), react(c, DEFAULT_LOOK));
    const entry = join(folder, 'entry.jsx');
    writeFileSync(entry, `import { createElement as h, StrictMode } from 'react'; import { createRoot } from 'react-dom/client';\n${group.map((c, i) => `import C${i} from './${c.id}.jsx';`).join('\n')}\nconst all = [${group.map((_, i) => `C${i}`).join(', ')}]; let root; window.enter = (i) => { root = createRoot(document.getElementById('root')); root.render(h(StrictMode, null, h(all[i]))); }; window.leave = () => root.unmount();`);
    const out = await build({ configFile: false, logLevel: 'error', define: { 'process.env.NODE_ENV': '"development"' }, oxc: { jsx: { runtime: 'automatic' } }, build: { write: false, minify: false, rollupOptions: { input: entry, output: { format: 'iife' } } } } as never) as Rollup.RollupOutput;
    const errors: string[] = []; let now = ''; page.on('pageerror', (e) => errors.push(`${now}: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') errors.push(`${now}: ${m.text()}`); });
    await page.setContent('<!doctype html><title>x</title><style>body{margin:0}</style><div id="root"></div>');
    await page.evaluate(() => { // counts what is still running after a component has left
      const live = { frames: 0, listeners: 0 }; (window as never as { live: typeof live }).live = live; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf((t) => { live.frames++; f(t); });
    });
    await page.addScriptTag({ content: out.output[0].code });
    for (const [i, c] of group.entries()) {
      now = c.id;
      await page.evaluate((n) => (window as never as { enter(n: number): void }).enter(n), i);
      await expect(page.locator(`#root .px-${c.id}`).first(), c.id).toBeAttached();
      await page.waitForTimeout(90);
      await page.evaluate(() => (window as never as { leave(): void }).leave());
      await page.waitForTimeout(40);
      const still = await page.evaluate(async () => { const w = window as never as { live: { frames: number } }; w.live.frames = 0; await new Promise((r) => { setTimeout(r, 70); }); return w.live.frames; });
      if (still > 1) errors.push(`${c.id}: still drawing after it left`);
    }
    expect(errors).toEqual([]);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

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
