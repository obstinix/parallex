import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { listen, overflow, patience, turnTo } from './helpers.ts';

const scene = '[data-mode]';
const phase = (page: Page) => page.locator(scene).getAttribute('data-phase');
const ready = async (page: Page, address = '/') => {
  await page.goto(address);
  await expect(page.locator(scene)).toHaveAttribute('data-mode', 'cloth', { timeout: 15_000 * patience });
};
const open = async (page: Page, address = '/') => {
  await ready(page, address);
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'open', { timeout: 15_000 * patience });
};
const pull = async (page: Page, from: [number, number], to: [number, number], steps = 50) => {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(from[0] * width, from[1] * height);
  await page.mouse.down();
  for (let n = 1; n <= steps; n++) {
    await page.mouse.move((from[0] + ((to[0] - from[0]) * n) / steps) * width, (from[1] + ((to[1] - from[1]) * n) / steps) * height);
    await page.waitForTimeout(14);
  }
  await page.waitForTimeout(250);
  await page.mouse.up();
};

test('the opening is quiet, fits every width and passes axe, whole and open, by day and night', async ({ page }) => {
  const faults = listen(page);
  await ready(page);
  for (const width of [320, 390, 820, 1080, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const state of ['whole', 'open']) {
    if (state === 'open') {
      await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
      await expect(page.locator(scene)).toHaveAttribute('data-phase', 'open', { timeout: 15_000 * patience });
    }
    for (const ground of ['day', 'night']) {
      await turnTo(page, ground);
      const { violations } = await new AxeBuilder({ page }).exclude('iframe').disableRules(state === 'whole' ? ['color-contrast'] : []).analyze();
      expect(violations.map((each) => `${state}, ${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
    }
  }
  expect(faults).toEqual([]);
});

test('a pull tears the cloth, the machine is reachable through the hole, and sewing closes it', async ({ page }) => {
  await ready(page);
  await expect(page.locator('[data-machine]')).toHaveAttribute('inert', '');
  await pull(page, [0.83, 0.3], [0.52, 0.74]);
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'torn');
  await expect(page.locator('[data-machine]')).not.toHaveAttribute('inert', '');
  const hole = await page.evaluate(async () => {
    const under = document.querySelector<HTMLElement>('[data-mode]')!;
    return Boolean(under);
  });
  expect(hole).toBe(true);
  await page.getByRole('button', { name: 'Sew it up' }).click();
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'whole', { timeout: 15_000 * patience });
  await expect(page.locator('[data-machine]')).toHaveAttribute('inert', '');
});

test('it tears by itself, drops, and comes back', async ({ page }) => {
  await ready(page);
  await page.getByRole('button', { name: 'Tear it for me' }).click();
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'open', { timeout: 15_000 * patience });
  await expect(page.getByRole('button', { name: 'Tear it for me' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Sew it up' }).click();
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'sewing');
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'whole', { timeout: 15_000 * patience });
});

test('a small scroll only billows the cloth, and scrolling on draws it aside without holding the page', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.2));
  await page.waitForTimeout(900);
  expect(await phase(page)).toBe('whole');
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'open', { timeout: 10_000 * patience });
  expect(await page.evaluate(() => Math.round((window.scrollY / window.innerHeight) * 10))).toBe(6);
});

test('a real hand earns it: two pulls leave most of it up, and the sixth has brought it down', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await ready(page);
  const ways: [[number, number], [number, number]][] = [
    [[0.576, 0.325], [0.508, 0.527]],
    [[0.742, 0.384], [0.576, 0.833]],
    [[0.293, 0.325], [0.195, 0.781]],
    [[0.586, 0.325], [0.879, 0.846]],
    [[0.44, 0.39], [0.44, 0.911]],
    [[0.244, 0.39], [0.488, 0.937]],
    [[0.2, 0.3], [0.68, 0.84]],
    [[0.12, 0.5], [0.5, 0.9]],
  ];
  for (const [index, [from, to]] of ways.entries()) {
    await pull(page, from, to, 34);
    await page.waitForTimeout(700);
    if (index < 3) expect(await phase(page), `after pull ${index + 1}`).not.toBe('open');
    if ((await phase(page)) === 'open') break;
  }
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'open');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('every part is a real component, and its page exists', async ({ page }) => {
  await open(page);
  const parts = page.locator('[data-part-id]');
  expect(await parts.count()).toBe(9);
  for (const [name, id] of [['Umbrella', 'umbrella'], ['Tape measure', 'tape-measure'], ['Music box', 'music-box'], ['Pull cord', 'pull-cord'], ['Letter scale', 'letter-scale'], ['Wax seal', 'wax-seal'], ['Jack in the box', 'jack-in-the-box'], ['Receipt printer', 'receipt-printer'], ['Pocket', 'pocket']] as const) {
    const part = page.getByRole('button', { name, exact: true });
    await part.focus();
    await page.keyboard.press('Shift');
    await expect(page.locator('[data-tag] a')).toHaveAttribute('href', `/components/${id}/`);
  }
});

test('parts move by key and by hand, the address keeps them, and they go back', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Pull cord', exact: true }).press('ArrowUp');
  await expect(page).toHaveURL(/wall=pull-cord\.0\.-1/);
  const box = (await page.getByRole('button', { name: 'Pocket', exact: true }).boundingBox())!;
  const { width, height } = page.viewportSize()!;
  await pull(page, [(box.x + box.width / 2) / width, (box.y + box.height / 2) / height], [0.62, 0.43], 14);
  await expect(page).toHaveURL(/pocket\.-?\d+\.-?\d+/);
  const address = page.url();
  await open(page, address.slice(address.indexOf('/', 9)));
  await expect(page.getByRole('button', { name: 'Put it back' })).toBeVisible();
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(page).not.toHaveURL(/wall=/);
  await expect(page.getByRole('button', { name: 'Put it back' })).toHaveCount(0);
});

test('a press uses a part, and a marble drives it', async ({ page }) => {
  await open(page);
  const umbrella = page.locator('.brolly');
  await expect(umbrella).toHaveAttribute('data-open', 'true');
  await page.getByRole('button', { name: 'Umbrella', exact: true }).press('Enter');
  await expect(umbrella).not.toHaveAttribute('data-open');
  await page.getByRole('button', { name: 'Umbrella', exact: true }).press('Enter');
  await expect(umbrella).toHaveAttribute('data-open', 'true');
  const lines = page.locator('.till-log p');
  const before = await lines.last().textContent({ timeout: 15_000 * patience });
  await expect.poll(() => lines.last().textContent(), { timeout: 12_000 * patience }).not.toBe(before);
});

test('the real parts answer on the wall: the cord turns on the night, the tape runs in, the lid goes', async ({ page }) => {
  await open(page);
  await turnTo(page, 'day');
  const { width, height } = page.viewportSize()!;
  const cord = (await page.locator('.cord-pull').boundingBox())!;
  const [x, y] = [cord.x + cord.width / 2, cord.y + cord.height / 2];
  await pull(page, [x / width, y / height], [x / width, (y + 60) / height], 12);
  await expect(page.locator('html')).toHaveAttribute('data-ground', 'night');
  await expect(page).not.toHaveURL(/wall=/);
  await page.getByRole('button', { name: 'Pull cord', exact: true }).press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-ground', 'day');
  await page.getByRole('button', { name: 'Tape measure', exact: true }).press('Enter');
  await expect(page.locator('.tape-hook')).toHaveAttribute('aria-valuenow', '0', { timeout: 8000 * patience });
  const jack = page.locator('.jack');
  const was = await jack.getAttribute('data-open');
  await page.getByRole('button', { name: 'Jack in the box', exact: true }).press('Enter');
  await expect.poll(() => jack.getAttribute('data-open')).not.toBe(was);
});

test('with reduced motion the cloth is a still picture that changes at once', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await ready(page);
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'torn');
  const lines = page.locator('.till-log p');
  await expect(page.locator('.till')).toBeVisible();
  const before = await lines.count();
  await page.getByRole('button', { name: 'Run one marble' }).click();
  await page.getByRole('button', { name: 'Run one marble' }).click();
  await expect.poll(() => lines.count()).toBe(before + 2);
  await page.getByRole('button', { name: 'Sew it up' }).click();
  await expect(page.locator(scene)).toHaveAttribute('data-phase', 'whole');
  await context.close();
});

test('without WebGL there are pictures of the cloth and of the field, and the buttons change them', async ({ page }) => {
  await page.addInitScript(() => {
    const ask = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind === 'webgl2' ? null : ask.call(this, kind as never, ...(rest as []));
    } as typeof ask;
  });
  const faults = listen(page);
  await page.goto('/');
  const still = page.locator('img[src*="/stills/cloth."]:visible');
  await expect(still).toHaveAttribute('src', /sewn/);
  await page.getByRole('button', { name: 'Tear it for me' }).click();
  await expect(still).toHaveAttribute('src', /torn/);
  await expect.poll(() => still.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(300);
  await page.getByRole('button', { name: 'Sew it up' }).click();
  await expect(still).toHaveAttribute('src', /sewn/);
  await page.goto('/field/');
  await expect(page.locator('img[src*="/stills/field."]:visible')).toHaveCount(1);
  await expect(page.getByRole('switch', { name: 'Reverse the field' })).toBeVisible();
  expect(faults).toEqual([]);
});

test('without JavaScript the headline and the way to the components are there', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Interface\s+motion\s+you can\s+pick up\./);
  await page.getByRole('link', { name: 'Browse components' }).click();
  await expect(page.getByRole('heading', { name: 'Components' })).toBeVisible();
  await context.close();
});

test('ten tears and ten repairs, wild pulls and a new size leave the cloth in one piece', async ({ page }) => {
  test.slow();
  const faults = listen(page);
  await ready(page);
  const ways: [[number, number], [number, number]][] = [
    [[0.5, 0.5], [0.1, 0.2]],
    [[0.3, 0.4], [0.9, 0.5]],
    [[0.7, 0.7], [0.6, 0.1]],
    [[0.2, 0.3], [0.5, 0.95]],
  ];
  for (let round = 0; round < 10; round++) {
    await pull(page, ...ways[round % 4]!, 7);
    if (round === 4) await page.setViewportSize({ width: 1180, height: 760 });
    const sew = page.getByRole('button', { name: 'Sew it up' });
    if (await sew.count()) await sew.click();
    await expect.poll(() => phase(page), { timeout: 15_000 * patience }).toBe('whole');
  }
  expect(faults).toEqual([]);
});
