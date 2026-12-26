import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
async function check(page: Page) {
  await page.evaluate(axe);
  const bad = await page.evaluate(async () => (await (window as never as { axe: { run: (c: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run({ exclude: ['iframe'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`));
  expect(bad).toEqual([]);
  for (const width of [375, 820, 1280]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0); }
}
const preview = (page: Page) => page.frameLocator('iframe[title^="Live preview"]');

test('search, categories and the empty state', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('/');
  await page.keyboard.type('keyboard list');
  await expect(page.getByRole('status')).not.toHaveText(/^1\d\d /);
  await expect(page.getByRole('link', { name: 'Reorder list' })).toBeVisible();
  await page.getByRole('searchbox').fill('zebra crossing');
  await expect(page.getByRole('heading', { name: 'Nothing matches' })).toBeVisible();
  await page.getByRole('button', { name: 'clear the search' }).click();
  await page.getByRole('button', { name: /^3D/ }).click();
  await expect(page).toHaveURL(/in=three-d/);
  await expect(page.getByRole('status')).toHaveText('6 components');
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('6 components');
  await check(page);
});

test('only previews near the screen are loaded', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('iframe').first()).toBeAttached();
  expect(await page.locator('iframe').count()).toBeLessThan(20);
});

test('the look reaches previews, code and the next visit', async ({ page }) => {
  await page.goto('/c/async-button/');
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
  const code = await page.evaluate(() => navigator.clipboard.readText());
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
  await page.getByRole('link', { name: '3D' }).click();
  await expect(page.getByRole('button', { name: /^3D/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/c/not-here/');
  await expect(page.getByRole('heading', { name: 'There is no such page' })).toBeVisible();
});
