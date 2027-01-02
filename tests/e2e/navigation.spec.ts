import { expect, type Page, test } from '@playwright/test';
import { pieces } from './helpers.ts';

const live = async (page: Page, address: string) => {
  await page.goto(address);
  await expect(page.locator('canvas').first()).toHaveAttribute('data-mover', /gpu|cpu/);
};

test('search opens with a key, finds by behaviour and opens the result', async ({ page }) => {
  await live(page, '/');
  await page.keyboard.press('/');
  const box = page.getByRole('combobox', { name: 'Search by name, behaviour or part' });
  await expect(box).toBeFocused();
  await box.fill('follows the pointer');
  const first = page.getByRole('option').first();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(first).toContainText('follows the pointer');
  const name = await first.locator('span').first().innerText();
  await box.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('search copies code and leads to prompts', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await live(page, '/');
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox');
  await box.fill('polarity');
  await box.evaluate((element: HTMLInputElement) => element.setSelectionRange(4, 4));
  await box.press('Control+c');
  await expect(page.getByText('Copied the code of Polarity switch')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('export function PolaritySwitch');
  await page.getByRole('link', { name: 'Prompts' }).click();
  await expect(page.getByRole('tab', { name: 'Prompt' })).toHaveAttribute('aria-selected', 'true');
});

test('the component sheet opens on hover, stays on the way down and closes with Escape', async ({ page }) => {
  await live(page, '/');
  const opener = page.getByRole('link', { name: 'Components', exact: true });
  await opener.hover();
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  const box = (await opener.boundingBox())!;
  await page.mouse.move(box.x - 200, box.y + box.height + 60, { steps: 12 });
  await page.waitForTimeout(350);
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
});

test('the component sheet opens with the Down key and gives the focus back', async ({ page }) => {
  await live(page, '/');
  const opener = page.getByRole('link', { name: 'Components', exact: true });
  await opener.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: pieces[0]!.name, exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('the bar leaves on the way down and comes back on the way up', async ({ page }) => {
  await live(page, '/components/polarity-switch/');
  const bar = page.getByRole('banner');
  await page.mouse.move(700, 880);
  await page.mouse.wheel(0, 900);
  await expect(bar).toHaveAttribute('data-away', 'true');
  await page.mouse.wheel(0, -200);
  await expect(bar).not.toHaveAttribute('data-away', 'true');
});

test('night is remembered', async ({ page }) => {
  await live(page, '/');
  await page.getByRole('switch', { name: 'Night' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-ground', 'night');
  await live(page, '/components/polarity-switch/');
  await expect(page.locator('html')).toHaveAttribute('data-ground', 'night');
  await expect(page.frameLocator('iframe').locator('html')).toHaveAttribute('data-ground', 'night');
});

test('on a phone the menu opens, and a drag shuts it', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await live(page, '/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await page.waitForTimeout(400);
  await page.mouse.move(200, 500);
  await page.mouse.down();
  await page.mouse.move(200, 800, { steps: 8 });
  await page.mouse.up();
  await expect(menu).not.toBeVisible();
  await context.close();
});
