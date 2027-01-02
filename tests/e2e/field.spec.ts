import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { listen, overflow, turnTo } from './helpers.ts';

const canvas = 'canvas[aria-hidden="true"]';

test('the opening is quiet, fits every width and passes axe by day and night', async ({ page }) => {
  const faults = listen(page);
  await page.goto('/field/');
  await expect(page.locator(canvas).first()).toHaveAttribute('data-mover', /gpu|cpu/);
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const ground of ['day', 'night']) {
    await turnTo(page, ground);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((each) => `${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
  }
  expect(faults).toEqual([]);
});

test('each piece in the field is a working control', async ({ page }) => {
  await page.goto('/field/');
  const show = async (name: string) => {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('[data-moving]')).toHaveCount(0, { timeout: 6000 });
  };
  await page.getByRole('switch', { name: 'Reverse the field' }).click();
  await expect(page.getByRole('switch', { name: 'Reverse the field' })).toBeChecked();
  await show('Dial');
  await page.getByRole('slider', { name: 'Tempering oven' }).press('End');
  await expect(page.getByRole('slider', { name: 'Tempering oven' })).toHaveAttribute('aria-valuetext', '330 °C');
  await show('Carousel');
  await page.getByRole('group', { name: 'Tools by temper' }).press('ArrowRight');
  await expect(page.getByRole('group', { name: '4 of 5' })).toBeVisible();
  await show('List');
  const first = page.getByRole('listitem').filter({ hasText: 'Quench in oil' });
  await first.press('ArrowDown');
  await expect(first).toHaveAttribute('aria-posinset', '2');
  await show('Volume');
  await page.getByRole('slider', { name: 'Volume' }).press('Home');
  await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '0');
});

test('a choice made during a change wins', async ({ page }) => {
  await page.goto('/field/');
  await page.getByRole('button', { name: 'Dial', exact: true }).click();
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: 'Volume', exact: true }).click();
  await expect(page.locator('[data-moving]')).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole('slider', { name: 'Volume' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Tempering oven' })).toHaveCount(0);
});

test('the field sleeps when nothing happens and wakes for the pointer', async ({ page }) => {
  await page.goto('/field/');
  await page.getByRole('button', { name: 'Stop changing by itself' }).click();
  await page.mouse.move(2, 2);
  await expect(page.locator(canvas).first()).toHaveAttribute('data-state', 'asleep', { timeout: 15000 });
  await page.mouse.move(600, 300);
  await expect(page.locator(canvas).first()).toHaveAttribute('data-state', 'awake');
});

test('the field survives a change of page and a lost context', async ({ page }) => {
  const faults = listen(page);
  await page.goto('/field/');
  const field = page.locator(canvas).first();
  await expect(field).toHaveAttribute('data-mover', /gpu|cpu/);
  await field.evaluate((element) => element.setAttribute('data-same', ''));
  await page.getByRole('link', { name: 'Browse components' }).click();
  await expect(page.getByRole('heading', { name: 'Components' })).toBeVisible();
  await expect(field).toHaveAttribute('data-same', '');
  await field.evaluate(async (element) => {
    const lose = (element as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
    lose.loseContext();
    await new Promise((resolve) => setTimeout(resolve, 200));
    lose.restoreContext();
  });
  await page.waitForTimeout(800);
  await page.getByRole('link', { name: 'Field', exact: true }).click();
  await expect(field).toHaveAttribute('data-state', 'awake');
  expect(faults).toEqual([]);
});

test('without float targets the field runs on the processor with fewer slivers', async ({ page }) => {
  await page.addInitScript(() => {
    const ask = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (this: WebGL2RenderingContext, name: never) {
      return name === 'EXT_color_buffer_float' ? null : ask.call(this, name);
    } as typeof ask;
  });
  const faults = listen(page);
  await page.goto('/field/');
  const field = page.locator(canvas).first();
  await expect(field).toHaveAttribute('data-mover', 'cpu');
  expect(Number(await field.getAttribute('data-slivers'))).toBeLessThanOrEqual(6000);
  await page.getByRole('switch', { name: 'Reverse the field' }).click();
  await page.waitForTimeout(400);
  expect(faults).toEqual([]);
});

test('with reduced motion the field is a still drawing that changes at once', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('/field/');
  const field = page.locator(canvas).first();
  await expect(field).toHaveAttribute('data-state', 'still');
  await page.getByRole('button', { name: 'Dial', exact: true }).click();
  await expect(page.getByRole('slider', { name: 'Tempering oven' })).toBeVisible();
  await expect(page.locator('[data-moving]')).toHaveCount(0);
  await expect(field).toHaveAttribute('data-state', 'still');
  await context.close();
});

test('the source beside the piece changes it, and a line outlines its part', async ({ page }) => {
  await page.goto('/field/');
  const size = page.getByLabel('React source', { exact: false }).getByRole('spinbutton').first();
  await size.scrollIntoViewIfNeeded();
  await size.focus();
  const before = Number(await size.textContent());
  await size.press('Shift+ArrowDown');
  await expect(size).toHaveText(String(before - 10));
  await expect.poll(() => page.locator('.polarity-track').evaluate((element) => (element as HTMLElement).offsetHeight)).toBe(before - 10);
  await page.locator('[data-part="Knob"]').first().hover();
  await expect(page.locator('[class*="outline"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Reset values' }).click();
  await expect(size).toHaveText(String(before));
});

test('without JavaScript the headline, the control and the links are there', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/field/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Interface motion\s*you can pick up\./);
  await expect(page.getByRole('link', { name: 'Browse components' })).toBeVisible();
  await context.close();
});
