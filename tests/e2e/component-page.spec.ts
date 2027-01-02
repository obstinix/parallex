import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { listen, overflow, root, turnTo } from './helpers.ts';

const folder = join(root, 'components/buttons-and-switches/polarity-switch');
const source = {
  React: readFileSync(join(folder, 'react.tsx'), 'utf8'),
  HTML: readFileSync(join(folder, 'vanilla.html'), 'utf8'),
};
const address = '/components/polarity-switch/';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const stage = (page: Page) => page.frameLocator('iframe[title="Polarity switch, running"]');
const ready = async (page: Page) => {
  await page.goto(address);
  await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
};
const copied = async (page: Page) => {
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  return (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');
};

test('the page is quiet, fits every width and passes axe by day and night', async ({ page }) => {
  const faults = listen(page);
  await ready(page);
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => overflow(page), { message: `${width} wide` }).toBeLessThanOrEqual(0);
  }
  for (const ground of ['day', 'night']) {
    await turnTo(page, ground);
    const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze();
    expect(violations.map((each) => `${ground}: ${each.id} ${each.nodes[0]?.target}`)).toEqual([]);
  }
  expect(faults).toEqual([]);
});

for (const form of ['React', 'HTML'] as const) {
  test(`${form}: what is copied is the source file, and a changed option is written into it`, async ({ page }) => {
    await ready(page);
    await page.getByRole('tab', { name: form }).click();
    await expect(page.getByRole('tabpanel', { name: form })).toBeVisible();
    expect(await copied(page)).toBe(source[form]);
    await page.getByRole('slider', { name: 'Reach' }).fill('60');
    const given = form === 'React' ? ['reach = 150', 'reach = 60'] : ['const reach = 150', 'const reach = 60'];
    expect(await copied(page)).toBe(source[form].replace(given[0]!, given[1]!));
    await expect.poll(() => stage(page).locator('.polarity-filings').evaluate((canvas) => canvas.clientWidth - canvas.parentElement!.clientWidth)).toBe(120);
    await page.getByRole('button', { name: 'Reset values' }).click();
    expect(await copied(page)).toBe(source[form]);
  });
}

for (const [from, to, file] of [['React', 'HTML', 'html'], ['HTML', 'React', 'react']] as const) {
  test(`on a slow line, going from ${from} to ${to} keeps the values, the night and the speed`, async ({ page }) => {
    await ready(page);
    await page.getByRole('switch', { name: 'Night' }).click();
    await page.getByRole('tab', { name: from }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
    await expect(stage(page).getByRole('switch')).toBeVisible();
    await page.route(`**/stage/polarity-switch/${file}.html`, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      await route.continue();
    });
    await page.getByRole('radio', { name: '0.25' }).check();
    await page.getByRole('slider', { name: 'Reach' }).fill('60');
    await page.getByRole('tab', { name: to }).click();
    const arrived = page.waitForResponse((answer) => answer.url().endsWith(`/${file}.html`));
    await arrived;
    const told = () =>
      stage(page)
        .locator('.polarity-filings')
        .evaluate((canvas) => {
          const view = canvas.ownerDocument.defaultView!;
          return [canvas.clientWidth - canvas.parentElement!.clientWidth, canvas.ownerDocument.documentElement.dataset.ground, view.stage.clock.rate];
        });
    await expect.poll(told).toEqual([120, 'night', 0.25]);
  });
}

test('a value in the code is dragged, and moves with the arrow keys', async ({ page }) => {
  await ready(page);
  const value = page.locator('[data-value]').filter({ hasText: /^150$/ });
  const box = (await value.boundingBox())!;
  await value.scrollIntoViewIfNeeded();
  const now = (await value.boundingBox()) ?? box;
  await page.mouse.move(now.x + 5, now.y + 8);
  await page.mouse.down();
  await page.mouse.move(now.x + 65, now.y + 8, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('slider', { name: 'Reach' })).toHaveValue('170');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(page.getByRole('slider', { name: 'Reach' })).toHaveValue('161');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('slider', { name: 'Spacing' })).toHaveValue('7.5');
});

test('code and preview point at each other', async ({ page }) => {
  await ready(page);
  await page.getByRole('button', { name: 'Knob' }).click();
  await expect(page.getByRole('button', { name: /^Show the first/ })).toBeVisible();
  const lines = page.locator('[data-line][data-part="Knob"]');
  await expect(lines.first()).toHaveAttribute('data-lit', '');
  expect(await lines.count()).toBeGreaterThan(5);
  await page.mouse.move(5, 5);
  await expect(page.locator('[data-lit]')).toHaveCount(0);
  await page.locator('[data-line][data-part="Filings"]').first().hover();
  await expect(page.getByRole('button', { name: 'Filings' })).toHaveAttribute('data-lit', 'true');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await stage(page).getByRole('switch').hover({ position: { x: 150, y: 48 } });
  await expect(page.locator('[data-line][data-part="Track"]').first()).toHaveAttribute('data-lit', '');
});

test('playback pauses, steps, slows down and repeats the last interaction', async ({ page }) => {
  await ready(page);
  const control = stage(page).getByRole('switch');
  const travel = () => stage(page).locator('.polarity').evaluate((element) => Number((element as HTMLElement).style.getPropertyValue('--travel')));
  await expect(page.getByRole('button', { name: 'Replay the last interaction' })).toBeDisabled();
  const step = page.getByRole('button', { name: 'Step one frame' });
  await page.getByRole('button', { name: 'Pause' }).click();
  await control.click();
  for (let i = 0; i < 5; i++) await step.click();
  const held = await travel();
  expect(held).toBeGreaterThan(0);
  expect(held).toBeLessThan(1);
  await page.waitForTimeout(200);
  expect(await travel()).toBe(held);
  await step.click();
  expect(await travel()).toBeGreaterThan(held);
  await page.getByRole('radio', { name: '1', exact: true }).check();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(travel).toBeCloseTo(1, 9);
  await control.click();
  await expect.poll(travel).toBeCloseTo(0, 9);
  await page.getByRole('radio', { name: '0.25' }).check();
  await page.getByRole('button', { name: 'Replay the last interaction' }).click();
  await expect.poll(travel, { intervals: [40] }).toBeGreaterThan(0.3);
  await expect.poll(travel).toBeCloseTo(0, 9);
  await expect(control).not.toBeChecked();
});

test('trace draws a mark for each frame, and the cost is measured here', async ({ page }) => {
  await ready(page);
  await page.getByRole('button', { name: 'Trace the moving part' }).click();
  await stage(page).getByRole('switch').click();
  await expect(page.getByText(/frames in \d+ ms/)).toBeVisible();
  await expect(page.getByText(/ms on average, .* ms in the slowest frames/)).toBeVisible();
});

test('the prompt is rewritten for the tool, and carries the changed values', async ({ page }) => {
  await ready(page);
  await page.getByRole('slider', { name: 'Reach' }).fill('60');
  await page.getByRole('tab', { name: 'Prompt' }).click();
  const prompt = page.getByLabel('The prompt');
  await expect(prompt).toContainText('@components/polarity-switch.tsx');
  await expect(prompt).toContainText('reach 60');
  await page.getByRole('radio', { name: 'Codex' }).check();
  await expect(prompt).toContainText('## Done when');
  expect(await prompt.locator('[data-new]').count()).toBeGreaterThan(3);
  await page.getByRole('radio', { name: 'Antigravity' }).check();
  await expect(page.getByText('.agents/skills/polarity-switch/SKILL.md', { exact: false }).first()).toBeVisible();
  await page.getByRole('radio', { name: 'Any chat' }).check();
  await expect(prompt).toContainText('reach = 60');
  await page.getByRole('button', { name: 'Copy the prompt' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('You cannot see my files');
});

test('the code, the facts and the links are there without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(address);
  await expect(page.getByRole('heading', { name: 'Polarity switch' })).toBeVisible();
  await expect(page.locator('pre').first()).toContainText('export function PolaritySwitch');
  await expect(page.getByRole('cell', { name: 'How hard the spring pulls the knob to its end.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Components', exact: true })).toBeVisible();
  await context.close();
});
