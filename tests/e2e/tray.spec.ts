import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { listen, overflow } from './helpers.ts';

const shared = '/tray/?take=filings+pinned-story+words-in-filings';

test('a shared tray shows what is in it, and is kept only when asked', async ({ page }) => {
  const faults = listen(page);
  await page.goto(shared);
  const pieces = page.getByRole('list', { name: 'In the tray' }).getByRole('listitem');
  await expect(pieces).toHaveCount(3);
  expect(await page.evaluate(() => localStorage.getItem('parallex-tray'))).toBeNull();
  await page.getByRole('button', { name: 'Keep it as my tray' }).click();
  await expect(page).toHaveURL(/\/tray\/$/);
  await page.reload();
  await expect(pieces).toHaveCount(3);
  await page.getByRole('button', { name: 'Take Filings out' }).click();
  await page.getByRole('button', { name: 'Take Pinned story out' }).click();
  await page.getByRole('button', { name: 'Take Words in filings out' }).click();
  await expect(page.getByText('It is empty.')).toBeVisible();
  expect(faults).toEqual([]);
});

test('it becomes one command, one prompt and one address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.goto(shared);
  await page.getByRole('button', { name: 'Copy the install command' }).click();
  await expect.poll(clipboard).toMatch(/^npx shadcn@latest add \S+\/r\/filings\.json \S+\/r\/pinned-story\.json \S+\/r\/words-in-filings\.json$/);
  const prompt = page.getByLabel('The prompt', { exact: true });
  await expect(prompt).toContainText('Filings and Words in filings each open a WebGL context');
  await expect(prompt).toContainText('Pinned story: the parent sets container-type: size');
  await expect(prompt).toContainText('@components/pinned-story.tsx');
  await page.getByRole('radio', { name: 'Any chat' }).check();
  await expect(prompt).toContainText('export function PinnedStory');
  await page.getByRole('button', { name: 'Copy the address of this tray' }).click();
  await expect.poll(clipboard).toContain(shared);
});

test('it fits every width and passes axe by day and night', async ({ page }) => {
  await page.goto(shared);
  await expect(page.getByLabel('The prompt', { exact: true })).toContainText('How they fit together');
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const ground of ['day', 'night']) {
    await page.evaluate((to) => {
      document.documentElement.dataset.ground = to;
    }, ground);
    await page.waitForTimeout(350);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((each) => `${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
  }
});
