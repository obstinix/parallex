import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { overflow, turnTo } from './helpers.ts';

test('the footer leads to the license, which fits every width and passes axe by day and night', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Components are free to use. The design is not.' });
  await expect(link).toHaveAttribute('href', '/license/');
  await page.goto('/license/');
  await expect(page.getByRole('heading', { level: 1, name: 'License' })).toBeVisible();
  await expect(page.getByRole('row', { name: /^Copy and change/ })).toContainText('Only with my written permission');
  await expect(page.getByRole('heading', { name: '1. THE COMPONENTS' })).toBeVisible();
  await expect(page.getByText('Permission is hereby granted, free of charge')).toBeVisible();
  for (const width of [320, 390, 820, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const ground of ['day', 'night']) {
    await turnTo(page, ground);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((each) => `${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
  }
});

test('a page tells other sites its sentence and its picture, and the picture is there', async ({ page, request }) => {
  for (const [path, file] of [['/', '/brand/share.jpg'], ['/components/zip/', '/share/zip.jpg']] as const) {
    await page.goto(path);
    const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(new URL(picture!).pathname).toBe(file);
    const answer = await request.get(file);
    expect(answer.headers()['content-type']).toBe('image/jpeg');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
  }
  const font = await request.get('/stage/mona-sans-license.txt');
  expect(await font.text()).toContain('SIL OPEN FONT LICENSE');
});
