import { expect, test, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { library } from '../scripts/library';

const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
async function check(page: Page) {
  await page.evaluate(axe);
  const bad = await page.evaluate(async () => (await (window as never as { axe: { run: (c: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run({ exclude: ['iframe'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`));
  expect(bad).toEqual([]);
  for (const width of [375, 820, 1280]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0); }
}
const preview = (page: Page) => page.frameLocator('iframe[title^="Live preview"]');

// Tests run side by side, and the computer has one clipboard. So every page keeps what it copied to itself.
test.beforeEach(async ({ context }) => { await context.addInitScript(() => { navigator.clipboard.writeText = (t) => { (window as never as { copied: string }).copied = t; return Promise.resolve(); }; }); });

test('search, categories and the empty state', async ({ page }) => {
  await page.goto('/library/');
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.keyboard.press('/');
  await page.keyboard.type('keyboard list');
  await expect(page.getByRole('status')).not.toHaveText(/^1\d\d /);
  await expect(page.getByRole('link', { name: 'Reorder list' }).first()).toBeVisible();
  await page.getByRole('searchbox').fill('zebra crossing');
  await expect(page.getByRole('heading', { name: 'Nothing matches' })).toBeVisible();
  await page.getByRole('button', { name: 'clear the search' }).click();
  await page.getByRole('button', { name: /^Filter/ }).click();
  await page.getByRole('button', { name: /^3D \d/ }).click();
  await expect(page).toHaveURL(/in=three-d/);
  await expect(page.getByRole('status')).toHaveText(`${library.filter((c) => c.category === 'three-d').length} components`);
  await page.reload();
  await expect(page.getByRole('status')).toHaveText(`${library.filter((c) => c.category === 'three-d').length} components`);
  await check(page);
});

test('the wall grows on request, down to the last piece', async ({ page }) => {
  await page.goto('/library/'); const tiles = page.locator('.wall .tile'); await expect(tiles).toHaveCount(60);
  await page.getByRole('button', { name: 'Show 60 more' }).click(); await expect(tiles).toHaveCount(120); await expect(tiles.nth(60).locator('a')).toBeFocused();
  for (let n = 120; n < library.length; n += 60) await page.getByRole('button', { name: /^Show \d+ more/ }).click();
  await expect(tiles).toHaveCount(library.length); await expect(page.getByRole('button', { name: /^Show \d+ more/ })).toBeHidden();
});

test('only previews near the screen are loaded', async ({ page }) => {
  await page.goto('/library/');
  await expect(page.locator('iframe').first()).toBeAttached();
  expect(await page.locator('iframe').count()).toBeLessThan(20);
});

test('the look reaches previews, code and the next visit', async ({ page }) => {
  await page.goto('/c/async-button/');
  await page.getByRole('button', { name: /^Look/ }).click();
  await page.getByLabel('Dark').check();
  await page.getByTitle('Fern').click();
  const button = preview(page).getByRole('button');
  await expect(button).toHaveCSS('background-color', 'rgb(95, 211, 155)');
  await expect(page.getByRole('tabpanel', { name: 'One file' })).toContainText('--accent: #5fd39b');
  await page.reload();
  await expect(button).toHaveCSS('background-color', 'rgb(95, 211, 155)');
  await check(page);
});

test('an option changes the preview, the copied code and the prompt', async ({ page, context }) => {
  await page.goto('/c/async-button/');
  await page.getByRole('slider', { name: 'Minimum width' }).fill('250');
  await expect(preview(page).getByRole('button')).toHaveCSS('min-width', '250px');
  await page.getByRole('button', { name: 'Copy file' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  const code = await page.evaluate(() => (window as never as { copied: string }).copied);
  expect(code).toContain('--min:250px');
  const alone = await context.newPage();
  await alone.setContent(code);
  await alone.getByRole('button').click();
  await expect(alone.getByText('Saving')).toBeVisible();
  await expect(alone.locator('[data-state=done]')).toHaveClass('on');
  await page.getByRole('tab', { name: 'Cursor' }).click();
  await expect(page.getByRole('tabpanel', { name: 'Prompt for Cursor' })).toContainText('Minimum width: 250px');
  await page.getByRole('tab', { name: 'Cursor' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Claude Code' })).toBeFocused();
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download' }).click();
  expect((await file).suggestedFilename()).toBe('async-button.html');
});

test('pages work directly, by link, with back, and when they do not exist', async ({ page }) => {
  await page.goto('/c/globe/');
  await expect(page).toHaveTitle('Dotted globe - Parallex');
  await page.getByRole('link', { name: /^Next:/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Dotted globe');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dotted globe');
  await page.getByRole('link', { name: 'All in 3D' }).click();
  await page.getByRole('button', { name: /^Filter/ }).click();
  await expect(page.getByRole('button', { name: /^3D \d/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/c/not-here/');
  await expect(page.getByRole('heading', { name: 'There is no such page' })).toBeVisible();
});

test('links from the earlier site still arrive', async ({ page }) => {
  await page.goto('/?in=three-d&q=globe');
  await expect(page).toHaveURL(/\/library\/\?q=globe&in=three-d/);
  await expect(page.getByRole('status')).toHaveText('1 components');
});

test('a replaced component leads to its successor', async ({ page }) => {
  await page.goto('/c/constellation/');
  await expect(page).toHaveURL(/\/c\/needle-field\//);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Needle field');
});

test('the finder opens anywhere, is quick from the keyboard and closes', async ({ page }) => {
  await page.goto('/c/globe/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('receipt');
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/itemised-receipt/);
  await page.keyboard.press('Control+k'); await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('saved components are kept in this browser', async ({ page }) => {
  await page.goto('/library/');
  await page.getByRole('button', { name: 'Save Record crate' }).click();
  await page.reload();
  await page.getByRole('button', { name: /^Saved/ }).click();
  await expect(page.getByRole('status')).toHaveText('1 components');
  await page.getByRole('button', { name: 'Save Record crate' }).click();
  await expect(page.getByRole('heading', { name: 'Nothing saved yet' })).toBeVisible();
});

test('the changed line of code is marked and in view', async ({ page }) => {
  await page.goto('/c/async-button/');
  await page.getByRole('slider', { name: 'Minimum width' }).fill('250');
  await expect(page.getByRole('tabpanel', { name: 'One file' }).locator('mark')).toHaveText('250px');
  await expect(page.getByRole('tabpanel', { name: 'One file' }).locator('mark')).toBeInViewport();
});

const travel = (page: Page, at: number) => page.evaluate((v) => { const t = document.querySelector<HTMLElement>('.track')!; scrollTo(0, (t.offsetHeight - innerHeight) * v); }, at);
/** The scene is pinned and answers to scrolling, and Playwright scrolls when it has to try a click again. So these buttons are pressed directly. */
const press = async (what: Locator) => { await expect(what).toBeVisible(); await what.evaluate((e) => (e as HTMLElement).click()); };
for (const [name, width, height] of [['desktop', 1280, 800], ['phone', 390, 844]] as const) test(`the opening goes through every layer and gives the page away, ${name}`, async ({ page, context }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await expect(page.locator('.stack .px-weight-wave')).toBeAttached();
  await expect(page.locator('.stack')).toBeVisible(); await page.waitForTimeout(1800);
  for (const title of ['Motion', 'Buttons', 'Type', 'Cards', 'Background']) {
    await press(page.getByRole('button', { name: title, exact: true }));
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await page.waitForTimeout(900);
    if (title === 'Buttons') { await press(page.locator('.stack').getByRole('button', { name: 'One more' })); await expect(page.locator('.stack').getByRole('spinbutton')).toHaveValue('3'); } // what is on an opened plate works
    if (title === 'Cards') { await page.locator('.track').getByRole('slider', { name: 'Notch' }).fill('22'); await expect(page.locator('.stack .px-event-ticket')).toHaveCSS('--notch', '22px'); }
    if (title === 'Motion') await press(page.getByRole('button', { name: 'Put it back' })); else await page.keyboard.press('Escape');
    await expect(page.locator('.stage')).not.toHaveClass(/opened/);
  }
  await travel(page, 1);
  await press(page.getByRole('button', { name: 'Copy this page' }));
  const code = await page.evaluate(() => (window as never as { copied: string }).copied), alone = await context.newPage();
  alone.on('pageerror', (e) => errors.push(e.message)); alone.on('request', (r) => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  await alone.setViewportSize({ width, height });
  await alone.setContent(code);
  for (const id of ['paper-relief', 'tilt-card', 'event-ticket', 'weight-wave', 'magnetic-button', 'number-stepper', 'endless-band']) await expect(alone.locator(`.px-${id}`)).toBeVisible();
  await expect(alone.locator('.px-event-ticket')).toHaveCSS('--notch', '22px');
  await alone.getByRole('button', { name: 'One more' }).click();
  await expect(alone.getByRole('spinbutton')).toHaveValue('3');
  expect(await alone.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('the row can be turned, fanned, pressed open and pushed together', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 700 }); await page.goto('/'); await expect(page.locator('.stack')).toBeVisible(); await page.waitForTimeout(2600);
  const turn = () => page.locator('.stack').evaluate((e) => +(e as HTMLElement).style.transform.match(/rotateY\((-?[\d.]+)/)![1]!), deep = (n: number) => page.locator(`.layer[data-n="${n}"]`).evaluate((e) => +(e as HTMLElement).style.transform.match(/,\s*(-?[\d.]+)px\)$/)![1]!);
  const before = await turn(), cards = await deep(1), box = (await page.locator('.layer[data-n="1"] .tag').boundingBox())!, x = box.x + 20, y = box.y + 70;
  await page.mouse.move(x, y, { steps: 4 }); await expect(page.locator('.layer[data-n="1"]')).toHaveClass(/hot/); await expect.poll(() => deep(0)).toBeLessThan(-1450); expect(Math.abs(await deep(1) - cards)).toBeLessThan(200);
  await page.mouse.down(); await page.mouse.move(x - 260, y + 10, { steps: 10 }); await page.mouse.up(); await expect.poll(turn).toBeLessThan(before - 12); await expect(page.locator('.stage')).not.toHaveClass(/opened/); // a drag is not a press
  await page.getByRole('button', { name: 'Straighten the row' }).click(); await expect.poll(turn).toBeGreaterThan(before - 8);
  const again = (await page.locator('.layer[data-n="1"] .tag').boundingBox())!; await page.mouse.click(again.x + 20, again.y + 70); await expect(page.getByRole('heading', { name: 'Cards', exact: true })).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.locator('.stage')).not.toHaveClass(/opened/);
  await page.getByRole('slider', { name: 'Pull the layers apart' }).fill('0'); await expect.poll(async () => Math.abs(await turn())).toBeLessThan(10);
});

test('the bench changes the piece, the code and what is copied', async ({ page }) => {
  await page.goto('/'); const bench = page.getByRole('region', { name: 'Change a piece' }); await bench.scrollIntoViewIfNeeded();
  await bench.getByRole('tab', { name: 'Ticket' }).click(); await bench.getByRole('slider', { name: 'Notch' }).fill('20'); await expect(bench.locator('mark')).toHaveText('20px');
  await expect(page.frameLocator('iframe[title="Event ticket, as you changed it"]').locator('.px-event-ticket')).toHaveCSS('--notch', '20px');
  await bench.getByRole('button', { name: 'Copy this file' }).click(); expect(await page.evaluate(() => (window as never as { copied: string }).copied)).toContain('--notch:20px');
});

test('the opening works with less motion, from the keyboard, and is accessible', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', baseURL: baseURL! }), page = await context.newPage();
  await page.goto('/');
  const layer = page.getByRole('button', { name: 'Motion', exact: true });
  await layer.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Motion', exact: true })).toBeVisible(); await expect(page.getByRole('button', { name: 'Put it back' })).toBeFocused();
  await check(page);
  await page.keyboard.press('Escape'); await expect(layer).toBeFocused();
  await check(page);
  await context.close();
});

test('without WebGL the paper relief keeps its colours', async ({ page }) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind === 'webgl' ? null : (get as (...a: unknown[]) => unknown).call(this, kind, ...rest); } as typeof get; });
  await page.goto('/');
  await expect(page.locator('.stack .px-paper-relief')).toHaveCSS('background-image', /radial-gradient/);
  await expect(page.locator('.stack .px-paper-relief canvas')).toHaveCount(0);
});

test('the studio changes the page, the exports and every other preview', async ({ page }) => {
  await page.goto('/studio/');
  const inside = page.frameLocator('iframe[title="A page made of library components"]'), call = inside.locator('.px-closing-call');
  await expect(call).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await page.getByRole('tab', { name: 'Colour' }).click();
  await page.getByRole('radio', { name: 'Fern' }).check({ force: true });
  await expect(call).toHaveCSS('background-color', 'rgb(15, 122, 77)');
  await page.getByRole('checkbox', { name: 'Dark first' }).check();
  await expect(call).toHaveCSS('background-color', 'rgb(95, 211, 155)');
  await page.getByRole('tab', { name: 'Shape' }).click();
  await page.getByRole('radio', { name: /Round/ }).check({ force: true });
  await page.getByRole('tab', { name: 'Take it' }).click();
  await page.getByRole('button', { name: 'Copy CSS variables' }).click();
  const css = await page.evaluate(() => (window as never as { copied: string }).copied);
  expect(css).toContain('--accent: #5fd39b'); expect(css).toContain('--radius: 14px'); expect(css).toContain("[data-theme='light']");
  await page.getByRole('tab', { name: 'DESIGN.md' }).click();
  const file = page.waitForEvent('download'); await page.getByRole('button', { name: 'Download' }).click(); expect((await file).suggestedFilename()).toBe('DESIGN.md');
  const button = page.getByRole('button', { name: /^Hold to compare/ }); await button.focus(); await page.keyboard.down('Space');
  await expect(call).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await page.keyboard.up('Space');
  await expect(call).toHaveCSS('background-color', 'rgb(95, 211, 155)');
  await check(page);
  await page.goto('/c/async-button/');
  await expect(preview(page).getByRole('button')).toHaveCSS('background-color', 'rgb(95, 211, 155)');
});

test('a colour of your own becomes a whole look, and is still there tomorrow', async ({ page }) => {
  await page.goto('/studio/'); await page.getByRole('tab', { name: 'Colour' }).click();
  const code = page.getByRole('textbox', { name: 'Your colour as a hex code' }); await code.fill('#ffd400'); await code.press('Tab');
  const call = page.frameLocator('iframe[title="A page made of library components"]').locator('.px-closing-call');
  await expect(call).toHaveCSS('background-color', 'rgb(255, 212, 0)'); await expect(call).toHaveCSS('color', 'rgb(0, 0, 0)');
  await page.reload();
  await expect(call).toHaveCSS('background-color', 'rgb(255, 212, 0)');
});

test('the studio shuffles, takes it back, shares a look by link and shows other pages', async ({ page }) => {
  await page.goto('/studio/'); const name = page.getByRole('heading', { level: 1 }), inside = page.frameLocator('iframe[title="A page made of library components"]');
  await expect(name).toHaveText('House');
  await page.getByRole('radio', { name: 'Regatta' }).check({ force: true }); await expect(name).toHaveText('Regatta');
  await page.getByRole('button', { name: 'Copy link' }).click(); const link = await page.evaluate(() => (window as never as { copied: string }).copied);
  await page.getByRole('button', { name: 'Shuffle' }).click(); await expect(name).not.toHaveText('Regatta');
  await page.getByRole('button', { name: 'Undo' }).click(); await expect(name).toHaveText('Regatta');
  for (const [scene, piece] of [['Dashboard', 'data-table'], ['Shop', 'plan-columns'], ['Forms', 'sign-in']] as const) { await page.getByRole('tab', { name: scene }).click(); await expect(inside.locator(`.px-${piece}`)).toBeAttached(); }
  await check(page);
  await page.evaluate(() => localStorage.clear()); await page.goto(link); await expect(name).toHaveText('Regatta');
  await page.getByRole('tab', { name: 'Take it' }).click(); await page.getByRole('tab', { name: 'Tokens' }).click(); await page.getByRole('button', { name: 'Copy Tokens' }).click();
  expect(JSON.parse(await page.evaluate(() => (window as never as { copied: string }).copied)).color.light.primary.$value.hex).toBe('#2340d9');
});

test('no header is ever cut off, and the opening keeps clear of the title', async ({ page }) => {
  for (const [width, height] of [[1366, 641], [1536, 730], [1920, 940], [1280, 600]] as const) {
    await page.setViewportSize({ width, height });
    for (const path of ['/library/', '/studio/', '/docs/']) { await page.goto(path); const box = await page.locator('header nav a').first().boundingBox(); expect(box!.y, `${path} at ${width}`).toBeGreaterThan(8); }
    await page.goto('/'); await expect(page.locator('.stack')).toBeVisible(); await page.waitForTimeout(2900);
    const lap = await page.evaluate(() => { const tags = document.querySelector('.info')!.getBoundingClientRect().top, low = Math.max(...[...document.querySelectorAll('.stack .plate')].map((e) => e.getBoundingClientRect().bottom)); return tags - low; }); expect(lap, `space between the plates and the words at ${width} by ${height}`).toBeGreaterThan(-2);
    const gap = () => page.evaluate(() => { const low = Math.max(...[...document.querySelectorAll('.stack .plate, .stack .side')].map((e) => e.getBoundingClientRect().bottom)); return document.querySelector('.word svg')!.getBoundingClientRect().top - low; });
    await expect.poll(gap, { message: `space between the stack and the title at ${width} by ${height}` }).toBeGreaterThan(0);
  }
});

test('no page is wider than a small phone', async ({ page }) => {
  for (const width of [375, 320]) for (const path of ['/', '/library/', '/studio/', '/docs/', '/c/globe/']) { await page.setViewportSize({ width, height: 740 }); await page.goto(path); await page.waitForTimeout(500); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0); }
});

test('every link in the docs leads somewhere, and the page is accessible', async ({ page }) => {
  await page.goto('/docs/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const links = await page.locator('main a').evaluateAll((all) => all.map((a) => a.getAttribute('href')!).filter((h) => h.startsWith('/') || h.startsWith('#')));
  for (const id of links.filter((l) => l.startsWith('#'))) await expect(page.locator(id)).toBeAttached();
  await check(page);
  for (const path of new Set(links.filter((l) => l.startsWith('/')))) { await page.goto(path); await expect(page.locator('main:not(.lost)').first(), path).toBeVisible(); await expect(page.getByText('There is no such page')).toBeHidden(); }
});

test('a wrong address suggests what comes close', async ({ page }) => {
  await page.goto('/c/ticket/');
  await expect(page.getByRole('link', { name: 'Event ticket' })).toBeVisible();
  await check(page);
});

test('sound is off until it is asked for, and is remembered', async ({ page }) => {
  await page.goto('/docs/');
  const sound = page.getByRole('button', { name: 'Sound off' }); await expect(sound).toBeVisible(); await sound.click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sound on' })).toBeVisible();
});

test('the docs menu follows the reader on a phone, down to the last part', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/docs/');
  const now = page.locator('main.docs > nav [aria-current]');
  await expect(now).toHaveText('Start');
  await page.evaluate(() => scrollTo(0, document.querySelector('main')!.getBoundingClientRect().bottom + scrollY - innerHeight));
  await expect(now).toHaveText('Licences'); await expect(now).toBeInViewport({ ratio: 1 });
});

test('on a phone the longest names leave room for both arrows', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/c/halftone/');
  await expect(page.getByRole('link', { name: /^Next:/ })).toBeInViewport({ ratio: 1 });
  // Every name is set into the same heading, which is much quicker than opening every page.
  const wide = await page.getByRole('heading', { level: 1 }).evaluate((h, names) => names.filter((name) => { h.textContent = name; h.style.setProperty('--n', String(Math.max(...name.split(' ').map((w) => w.length)))); return h.scrollWidth - h.clientWidth > 1 || document.querySelector('.name nav')!.getBoundingClientRect().right > innerWidth; }), library.map((c) => c.name));
  expect(wide).toEqual([]);
});

test('an upright tablet gets the upright page', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 }); await page.goto('/');
  await expect(page.locator('.stack.tall')).toBeAttached();
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator('.stack:not(.tall)')).toBeAttached();
});
