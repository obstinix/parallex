import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { acts } from './acts.ts';
import { forms, framesAsked, ids, listen, overflow, root, settled } from './helpers.ts';

const drawnByBlending = ['.volume-value'];
const alwaysMoving = new Set(['draggable-ticker']);

test('every piece has an act that uses it', () => {
  expect(ids.filter((id) => !acts[id])).toEqual([]);
});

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
        await page.waitForTimeout(300);
        const { violations } = await drawnByBlending.reduce((axe, each) => axe.exclude(each), new AxeBuilder({ page })).disableRules(['page-has-heading-one', 'landmark-one-main', 'region']).analyze();
        expect(violations.map((each) => `${ground}: ${each.id}`)).toEqual([]);
      }
    });

    test(`${id}, ${form}: works with the keyboard alone`, async ({ page }) => {
      const faults = listen(page);
      await page.goto(address);
      await settled(page);
      await acts[id]!.keys(page);
      expect(faults).toEqual([]);
    });

    test(`${id}, ${form}: after use it comes to rest and stops asking for frames`, async ({ page }) => {
      test.skip(alwaysMoving.has(id), 'It moves by itself');
      const faults = listen(page);
      await page.goto(address);
      await settled(page);
      await acts[id]!.use(page);
      await page.mouse.move(1, 1);
      await expect.poll(() => framesAsked(page), { timeout: 12_000, intervals: [400] }).toBe(0);
      expect(faults).toEqual([]);
    });

    test(`${id}, ${form}: with reduced motion nothing goes on moving`, async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1000, height: 700 } });
      const page = await context.newPage();
      const faults = listen(page);
      await page.goto(address);
      await settled(page);
      await acts[id]!.use(page);
      await page.waitForTimeout(300);
      const before = await page.screenshot();
      await page.waitForTimeout(250);
      expect((await page.screenshot()).equals(before)).toBe(true);
      expect(faults).toEqual([]);
      await context.close();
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
