import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { forms, ids, listen, overflow, root, settled } from './helpers.ts';

for (const id of ids) {
  for (const form of forms) {
    const address = `/stage/${id}/${form}.html`;

    test(`${id}, ${form}: runs with a quiet console and fits every width`, async ({ page }) => {
      const faults = listen(page);
      await page.goto(address);
      await settled(page);
      for (const width of [320, 390, 820, 1440]) {
        await page.setViewportSize({ width, height: 700 });
        await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
      }
      expect(faults).toEqual([]);
    });

    test(`${id}, ${form}: passes axe by day and by night`, async ({ page }) => {
      await page.goto(address);
      await settled(page);
      for (const ground of ['day', 'night']) {
        await page.evaluate((to) => window.stage.ground(to), ground);
        const { violations } = await new AxeBuilder({ page }).disableRules(['page-has-heading-one', 'landmark-one-main', 'region']).analyze();
        expect(violations.map((each) => `${ground}: ${each.id}`)).toEqual([]);
      }
    });

    test(`${id}, ${form}: resets cleanly ten times`, async ({ page }) => {
      const faults = listen(page);
      await page.goto(address);
      await settled(page);
      for (let i = 0; i < 10; i++) await page.evaluate(() => window.stage.reset());
      await page.waitForTimeout(150);
      expect(faults).toEqual([]);
    });
  }

  test(`${id}: the HTML copy runs alone, from an empty folder, offline`, async ({ browser }) => {
    const folder = await mkdtemp(join(tmpdir(), 'parallex-'));
    const file = join(folder, 'index.html');
    await copyFile(join(root, 'public/components', `${id}.html`), file);
    const context = await browser.newContext({ offline: true });
    const page = await context.newPage();
    const faults = listen(page);
    const asked: string[] = [];
    page.on('request', (request) => asked.push(request.url()));
    await page.goto(pathToFileURL(file).href);
    await page.waitForTimeout(300);
    expect(faults).toEqual([]);
    expect(asked.filter((url) => !url.startsWith('file:') && !url.startsWith('data:'))).toEqual([]);
    await context.close();
    await rm(folder, { recursive: true });
  });
}
