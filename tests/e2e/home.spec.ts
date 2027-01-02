import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { ids, listen, overflow, patience, turnTo } from './helpers.ts';

const sections = ['more', 'swatch', 'behaviours', 'slow', 'agent', 'sight', 'name'];

const part = (page: Page, name: string) => page.locator(`[aria-labelledby="${name}"]`);

async function goTo(page: Page, name: string, off = 0) {
  await part(page, name).evaluate((element, far) => scrollTo(0, element.getBoundingClientRect().top + scrollY + far * innerHeight), off);
}

test('the sections stand in their order, and the number of components is counted', async ({ page }) => {
  const faults = listen(page);
  await page.goto('/');
  const found = await page.locator('main section[aria-labelledby]').evaluateAll((all) => all.map((each) => each.getAttribute('aria-labelledby')));
  expect(found).toEqual(sections);
  await expect(part(page, 'more').getByRole('link', { name: `All ${ids.length} components` })).toHaveAttribute('href', '/components/');
  await expect(part(page, 'more').locator('figure')).toHaveCount(6);
  await expect(part(page, 'behaviours').locator('figure')).toHaveCount(6);
  expect(faults).toEqual([]);
});

test('every piece that is shown has a page', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('main figure figcaption a').evaluateAll((all) => all.map((each) => each.getAttribute('href')!.split('/')[2]!));
  expect(links.filter((id) => !ids.includes(id))).toEqual([]);
  expect(new Set(links).size).toBe(12);
});

test('the page stays where the reader put it while the machine runs on', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1200);
  await goTo(page, 'name');
  const before = await page.evaluate(() => scrollY);
  await page.waitForTimeout(2600);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(4);
});

test('a number in the code changes the swatch, and can be put back', async ({ page }) => {
  await page.goto('/');
  await goTo(page, 'swatch');
  const swatch = part(page, 'swatch');
  await expect(swatch.locator('.cloth canvas')).toBeVisible();
  const strength = swatch.locator('[data-value]').filter({ hasText: '105' });
  await strength.focus();
  await page.keyboard.press('Shift+ArrowDown');
  await expect(swatch.locator('[data-value][data-changed]')).toHaveCount(1);
  await swatch.getByRole('button', { name: 'Reset values' }).click();
  await expect(swatch.locator('[data-value][data-changed]')).toHaveCount(0);
  await swatch.getByRole('button', { name: 'Tear this one' }).click();
  await expect(swatch.getByRole('button', { name: 'Sew this one' })).toBeVisible({ timeout: 15_000 * patience });
});

test('the zip opens as the page moves, and the tear can be gone through frame by frame', async ({ page }) => {
  await page.goto('/');
  await goTo(page, 'slow', -0.5);
  const zip = page.getByRole('slider', { name: 'Zip across the page' });
  await expect(zip).toHaveAttribute('aria-valuenow', '0');
  await goTo(page, 'slow', 0.7);
  await expect(zip).toHaveAttribute('aria-valuenow', '100');
  const frame = page.getByRole('slider', { name: 'Frame' });
  await expect(frame).toBeEnabled({ timeout: 20_000 * patience });
  await frame.fill('20');
  await expect(frame).toHaveAttribute('aria-valuetext', /^Frame 20 of \d+$/);
  const torn = part(page, 'slow').locator('dd').nth(2);
  const then = Number(await torn.textContent());
  await page.getByRole('button', { name: 'Step one frame' }).click();
  await expect(frame).toHaveAttribute('aria-valuetext', /^Frame 21 of \d+$/);
  await frame.fill('50');
  expect(Number(await torn.textContent())).toBeGreaterThan(then);
  await frame.fill('0');
  await expect(torn).toHaveText('0');
});

test('choosing a tool turns the label over to the prompt for it', async ({ page }) => {
  await page.goto('/');
  await goTo(page, 'agent');
  const agent = part(page, 'agent');
  const prompt = agent.locator('pre');
  const first = await prompt.textContent();
  await agent.getByRole('radio', { name: 'Gemini CLI' }).check();
  await expect(agent.getByRole('heading', { name: 'Gemini CLI' })).toBeVisible();
  expect(await prompt.textContent()).not.toBe(first);
  await agent.getByRole('button', { name: 'Unroll the label' }).click();
  await expect(agent.getByRole('button', { name: 'Roll it up' })).toHaveAttribute('aria-expanded', 'true');
  await expect(agent.locator('dd')).toHaveText([/^\d+\.\d+\.\d+/, 'MIT', 'None', /^\d+\.\d KB$/]);
});

test('the poles move with the arrow keys', async ({ page }) => {
  await page.goto('/');
  await goTo(page, 'sight');
  const pole = page.getByRole('button', { name: /^North pole/ });
  const before = (await pole.boundingBox())!;
  await pole.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await pole.boundingBox())!.x).toBeLessThan(before.x - 10);
});

test('a name becomes filings, and the picture can be saved', async ({ page }) => {
  await page.goto('/');
  await goTo(page, 'name');
  await page.getByRole('textbox', { name: 'Type it' }).fill('Ada');
  await expect(page.getByRole('img', { name: 'Ada, in iron filings' })).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the picture' }).click()]);
  expect(file.suggestedFilename()).toBe('ada.png');
});

test('the heap counts what was shaken loose, and can be swept level', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(600);
  for (let n = 0; n < 12; n++) await page.mouse.move(200 + (n % 2) * 800, 300 + n * 8, { steps: 8 });
  await part(page, 'footer').evaluate((element) => element.scrollIntoView({ block: 'end' }));
  await expect(part(page, 'footer')).toContainText(/You shook [\d,]+ slivers loose on this visit/);
  await page.getByRole('button', { name: 'Sweep it level' }).click();
  await expect(page.getByRole('button', { name: 'Heap it up again' })).toBeVisible();
});

test('no section is wider than the window', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 390, 820, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(200);
    expect(await overflow(page), `${width} wide`).toBeLessThanOrEqual(0);
  }
});

for (const ground of ['day', 'night']) {
  test(`the sections pass axe by ${ground}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await turnTo(page, ground);
    const faults: string[] = [];
    for (const name of [...sections, 'footer']) {
      await goTo(page, name, name === 'slow' ? 0.7 : 0);
      await page.waitForTimeout(700);
      const { violations } = await new AxeBuilder({ page }).include(`[aria-labelledby="${name}"]`).exclude('iframe').analyze();
      faults.push(...violations.map(({ id, nodes }) => `${name}: ${id} ${nodes[0]!.target}`));
    }
    expect(faults).toEqual([]);
  });
}
