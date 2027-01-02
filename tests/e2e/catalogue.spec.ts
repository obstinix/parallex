import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { ids, listen, overflow, patience, pieces, turnTo } from './helpers.ts';

const plates = (page: Page) => page.locator('[data-plate]');
const running = (page: Page) => page.locator('[data-plate] iframe').count();

test('the index is quiet, shows every piece, fits every width and passes axe by day and night', async ({ page }) => {
  const faults = listen(page);
  await page.goto('/components/');
  await expect(plates(page)).toHaveCount(ids.length);
  await expect(page.getByText(`${ids.length} pieces.`)).toBeVisible();
  for (const width of [320, 390, 820, 1080, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const ground of ['day', 'night']) {
    await turnTo(page, ground);
    const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze();
    expect(violations.map((each) => `${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
  }
  expect(faults).toEqual([]);
});

for (const [name, size] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]] as const) {
  test(`on a ${name} the next two previews wait ready, the last three stay, and the rest are gone`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/components/');
    await expect.poll(() => running(page)).toBeGreaterThan(0);
    const tall = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 600; y < tall; y += 1500) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(260);
      const seen = await plates(page).evaluateAll((all) => all.filter((each) => each.getBoundingClientRect().bottom > 0 && each.getBoundingClientRect().top < innerHeight).length);
      expect(await running(page)).toBeLessThanOrEqual(seen + (size.width < 1080 ? 5 : 8));
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator(`#${ids[60]} iframe`)).toHaveCount(0);
    await expect(page.locator(`#${ids[2]} iframe`)).toHaveCount(1);
  });
}

test('at a reading pace every preview can be used the moment it is fully in view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/components/');
  await expect.poll(() => page.locator('[data-plate] iframe[data-ready]').count(), { timeout: 15_000 * patience }).toBeGreaterThan(3);
  const late: string[] = [];
  for (let y = 0; y < 6000; y += 60) {
    await page.mouse.wheel(0, 60);
    await page.waitForTimeout(130);
    late.push(
      ...(await plates(page).evaluateAll((all) =>
        all
          .filter((each) => {
            const { top, bottom } = each.firstElementChild!.getBoundingClientRect();
            return top >= 0 && bottom <= innerHeight && !each.querySelector('iframe[data-ready]');
          })
          .map(({ id }) => id),
      )),
    );
  }
  expect([...new Set(late)]).toEqual([]);
});

test('on a machine four times slower the index scrolls to its end without a fault', async ({ page, context }) => {
  test.slow();
  const faults = listen(page);
  const inspector = await context.newCDPSession(page);
  await inspector.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/components/');
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y < tall; y += 400) {
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(90);
  }
  await expect(plates(page)).toHaveCount(ids.length);
  await expect.poll(() => page.locator('[data-plate] iframe[data-ready]').count(), { timeout: 20_000 * patience }).toBeGreaterThan(2);
  expect(faults).toEqual([]);
});

test('a preview that answers to hovering performs as well', async ({ page }) => {
  await page.goto('/components/?group=text');
  await page.locator('#scramble').scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => document.querySelector<HTMLIFrameElement>('#scramble iframe')?.contentDocument?.querySelector('.scramble-said')?.textContent === 'silent',
    null,
    { polling: 'raf' },
  );
});

test('a preview one types into performs as well', async ({ page }) => {
  await page.goto('/components/?group=forms-and-numbers');
  await page.locator('#password-strength').scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => document.querySelector<HTMLIFrameElement>('#password-strength iframe')?.contentDocument?.querySelector('.wall-says')?.textContent === 'Longer than there has been Wednesday.',
    null,
    { polling: 'raf' },
  );
});

test('filters live in the address and survive a reload', async ({ page }) => {
  await page.goto('/components/');
  await expect.poll(() => running(page)).toBeGreaterThan(0);
  await page.getByRole('radio', { name: 'Scroll' }).click();
  await expect(page).toHaveURL(/\?input=scroll$/);
  const scrolled = pieces.filter((piece) => piece.inputs.includes('scroll')).map((piece) => piece.name);
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(scrolled);
  await expect(page.getByRole('status').filter({ hasText: `${scrolled.length} of ${ids.length}` })).toBeVisible();
  await page.getByLabel('Group').selectOption('Text');
  await expect(page.getByText('Nothing here is both.')).toBeVisible();
  await page.getByRole('button', { name: 'Show every way to move it' }).click();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(pieces.filter((piece) => piece.group === 'Text').map((piece) => piece.name));
  const shown = await plates(page).count();
  await page.reload();
  await expect(plates(page)).toHaveCount(shown);
  await expect(page.getByLabel('Group')).toHaveValue('text');
});

test('the ruler names the tick under the pointer, jumps there and marks the place', async ({ page }) => {
  await page.goto('/components/');
  await expect.poll(() => running(page)).toBeGreaterThan(0);
  const tick = page.getByRole('navigation', { name: 'All components' }).getByRole('link', { name: 'Turntable' });
  await expect(async () => {
    const box = (await tick.boundingBox())!;
    await page.mouse.move(box.x + 24, box.y + box.height / 2);
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await expect(tick).toHaveAttribute('data-near', 'true', { timeout: 300 });
  }).toPass();
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator('#turntable')).toBeInViewport({ ratio: 0.6 });
  await expect(tick).toHaveAttribute('data-at', 'true');
  await tick.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator(`#${ids[ids.indexOf('turntable') - 1]}`)).toBeInViewport({ ratio: 0.4 });
});

test('a preview copies its code, goes into the tray and grows into its page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components/?group=forms-and-numbers');
  await page.locator('#dial').hover();
  await page.getByRole('button', { name: 'Copy the code of Dial', exact: true }).click();
  await expect(page.locator('#dial').getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('export function Dial');
  await page.getByRole('button', { name: /Add to tray\s+Dial$/ }).click();
  await page.locator('#volume').hover();
  await page.getByRole('button', { name: /Add to tray\s+Volume/ }).click();
  await expect(page.getByRole('link', { name: 'Tray, 2 pieces' })).toBeVisible();
  await page.locator('#rolling-number').getByRole('link', { name: 'Rolling number' }).click();
  await expect(page).toHaveURL(/\/components\/rolling-number\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Rolling number' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tray, 2 pieces' })).toBeVisible();
});

test('previous and next work with the arrow keys', async ({ page }) => {
  await page.goto('/components/dial/');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
  await page.keyboard.press('ArrowRight');
  const after = pieces[ids.indexOf('dial') + 1]!;
  await expect(page).toHaveURL(new RegExp(`/${after.id}/$`));
  await expect(page.getByRole('heading', { level: 1, name: after.name })).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/\/dial\/$/);
});

test('without JavaScript every piece has its name, its link and its picture', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/components/');
  await expect(plates(page)).toHaveCount(ids.length);
  await expect(page.locator('#filings').getByRole('link', { name: 'Filings' })).toBeVisible();
  await expect(page.locator('#filings img:visible')).toHaveCount(1);
  await context.close();
});

test('old addresses lead to the same piece, or to its group', async ({ request }) => {
  const given = {
    '/c/reorder-list/': '/components/sortable-list/',
    '/c/liquid-shader/': '/components/?group=text',
    '/c/anything-else/': '/components/',
    '/library/': '/components/',
    '/studio/': '/components/',
  };
  for (const [from, to] of Object.entries(given)) {
    const answer = await request.get(from, { maxRedirects: 0 });
    expect(answer.status()).toBe(308);
    expect(answer.headers().location).toBe(to);
  }
});

test('a still has the size of the piece it stands for', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route('**/stage/**', (route) => route.abort());
  await page.goto('/components/');
  const still = page.locator('img[src*="/stills/sphere.wide"]:visible');
  await still.scrollIntoViewIfNeeded();
  await expect.poll(() => still.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  const [natural, shown] = await still.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.width]);
  expect(Math.abs(natural! - shown!)).toBeLessThan(24);
});
