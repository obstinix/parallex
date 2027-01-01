import { expect, type Page, test } from '@playwright/test';
import { forms, settled } from './helpers.ts';

const travel = (page: Page) =>
  page.evaluate(() => Number(document.querySelector<HTMLElement>('.polarity')!.style.getPropertyValue('--travel')));

for (const form of forms) {
  test.describe(form, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/stage/polarity-switch/${form}.html`);
      await settled(page);
    });

    test('works with the keyboard alone', async ({ page }) => {
      const control = page.getByRole('switch', { name: 'Reverse the field' });
      await page.keyboard.press('Tab');
      await expect(control).toBeFocused();
      await page.keyboard.press('Space');
      await expect(control).toBeChecked();
      await page.keyboard.press('Enter');
      await expect(control).not.toBeChecked();
      await page.keyboard.press('ArrowRight');
      await expect(control).toBeChecked();
      await page.keyboard.press('ArrowRight');
      await expect(control).toBeChecked();
      await page.keyboard.press('ArrowLeft');
      await expect(control).not.toBeChecked();
    });

    test('follows a drag one to one and can be thrown', async ({ page }) => {
      const control = page.getByRole('switch');
      const box = (await control.boundingBox())!;
      const y = box.y + box.height / 2;
      const start = box.x + box.height / 2;
      const room = box.width - box.height;
      await page.mouse.move(start, y);
      await page.mouse.down();
      await page.mouse.move(start + room * 0.5, y, { steps: 6 });
      await page.waitForTimeout(60);
      expect(await travel(page)).toBeGreaterThan(0.44);
      expect(await travel(page)).toBeLessThan(0.56);
      await page.mouse.move(start + room * 0.3, y, { steps: 6 });
      await page.waitForTimeout(160);
      await page.mouse.up();
      await expect(control).not.toBeChecked();
      await page.mouse.move(start, y);
      await page.mouse.down();
      await page.mouse.move(start + room * 0.9, y, { steps: 5 });
      await page.mouse.up();
      await expect(control).toBeChecked();
    });

    test('survives ten fast clicks and ends where they leave it', async ({ page }) => {
      const control = page.getByRole('switch');
      for (let i = 0; i < 10; i++) await control.click({ delay: 0 });
      await expect(control).not.toBeChecked();
      await expect.poll(() => travel(page)).toBe(0);
    });

    test('turns round halfway without a jump', async ({ page }) => {
      const control = page.getByRole('switch');
      await control.click();
      await page.waitForFunction(() => Number(document.querySelector<HTMLElement>('.polarity')!.style.getPropertyValue('--travel')) > 0.3);
      const seen = await page.evaluate(async () => {
        const root = document.querySelector<HTMLElement>('.polarity')!;
        const places: number[] = [];
        root.querySelector('button')!.click();
        for (let i = 0; i < 30; i++) {
          await new Promise(requestAnimationFrame);
          places.push(Number(root.style.getPropertyValue('--travel')));
        }
        return places;
      });
      for (let i = 1; i < seen.length; i++) expect(Math.abs(seen[i]! - seen[i - 1]!)).toBeLessThan(0.3);
      await expect.poll(() => travel(page)).toBe(0);
    });

    test('keeps its filings on screen while an option is dragged', async ({ page }) => {
      await page.waitForTimeout(300);
      const inked = await page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('.polarity-filings')!;
        const index = window.stage.values.indexOf(7);
        return [8, 9, 10].map((spacing) => {
          window.stage.change({ [index]: String(spacing) });
          const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
          return data.some((value, at) => at % 4 === 3 && value > 120);
        });
      });
      expect(inked).toEqual([true, true, true]);
    });

    test('stops asking for frames once it is at rest', async ({ page }) => {
      await page.getByRole('switch').click();
      await page.waitForTimeout(6500);
      const frames = await page.evaluate(async () => {
        const before = window.stage.clock.now();
        let asked = 0;
        const ask = window.requestAnimationFrame;
        window.requestAnimationFrame = (run) => {
          asked++;
          return ask(run);
        };
        await new Promise((resolve) => window.stage.clock.real.setTimeout(resolve, 400));
        return { asked, passed: window.stage.clock.now() - before };
      });
      expect(frames.passed).toBeGreaterThan(300);
      expect(frames.asked).toBe(0);
    });
  });

  test(`${form}: with reduced motion it changes at once`, async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`/stage/polarity-switch/${form}.html`);
    await settled(page);
    await page.getByRole('switch').click();
    const places = await page.evaluate(async () => {
      const seen: number[] = [];
      for (let i = 0; i < 4; i++) {
        await new Promise(requestAnimationFrame);
        seen.push(Number(document.querySelector<HTMLElement>('.polarity')!.style.getPropertyValue('--travel')));
      }
      return seen;
    });
    expect(places.every((place) => place === 0 || place === 1)).toBe(true);
    expect(places.at(-1)).toBe(1);
    await context.close();
  });
}
