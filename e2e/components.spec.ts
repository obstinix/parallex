import { expect, test, type Page } from '@playwright/test';
import { DEFAULT_LOOK, page as compose } from '../src/core';
import { library } from '../scripts/library';

const open = async (page: Page, id: string) => page.setContent(compose(library.find((c) => c.id === id)!, DEFAULT_LOOK));

test('command palette filters by letters in order and runs the choice', async ({ page }) => {
  await open(page, 'command-palette');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('nwin');
  await expect(page.getByRole('option')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button')).toContainText('Ran: New invoice');
});
test('hold to confirm needs the full time', async ({ page }) => {
  await open(page, 'hold-to-confirm');
  await page.getByRole('button').click();
  await expect(page.getByRole('status')).toHaveText('Let go too soon. Nothing was deleted');
  await page.getByRole('button').focus();
  await page.keyboard.down('Enter');
  await expect(page.getByRole('status')).toHaveText('Project deleted');
});
test('file tree opens, closes and moves with arrow keys', async ({ page }) => {
  await open(page, 'file-tree');
  await page.getByRole('treeitem', { name: 'garden' }).first().press('ArrowLeft');
  await expect(page.getByText('plans')).toBeHidden();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await expect(page.locator(':focus > span')).toHaveText('plans');
});
test('combobox ignores accents and restores the last choice', async ({ page }) => {
  await open(page, 'filter-combobox');
  const box = page.getByRole('combobox');
  await box.fill('sao'); await box.press('Enter');
  await expect(box).toHaveValue('São Paulo');
  await box.fill('xx'); await box.blur();
  await expect(box).toHaveValue('São Paulo');
});
test('stay dates counts the nights', async ({ page }) => {
  await open(page, 'stay-dates');
  await page.getByRole('button', { name: 'Next month' }).click();
  await page.getByRole('button', { name: / 10\b|\b10 / }).first().click();
  await page.getByRole('button', { name: / 13\b|\b13 / }).first().click();
  await expect(page.getByRole('status')).toContainText('3 nights');
});
for (const method of ['quick', 'insertion', 'selection', 'bubble']) test(`${method} sort really sorts`, async ({ page }) => {
  await page.clock.install();
  await open(page, 'sorting');
  await page.getByRole('radio', { name: method }).check({ force: true });
  await page.getByRole('button').click();
  await page.clock.runFor(20_000);
  await expect(page.getByRole('button')).toHaveText('Sort again');
  const heights = await page.locator('.bars i').evaluateAll((b) => b.map((x) => parseFloat((x as HTMLElement).style.height)));
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
});
test('delete dialog waits for the name', async ({ page }) => {
  await open(page, 'delete-dialog');
  await page.getByRole('button', { name: 'Delete the archive' }).click();
  await expect(page.getByRole('button', { name: 'Keep it' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Delete 412 photos' })).toBeDisabled();
  await page.getByLabel('Type Coast 1998').fill('Coast 1998');
  await page.getByRole('button', { name: 'Delete 412 photos' }).click();
  await expect(page.getByRole('button', { name: 'Archive deleted' })).toBeVisible();
});
test('undo puts the item back in its place', async ({ page }) => {
  await open(page, 'undo-toast');
  await page.getByRole('button', { name: 'Archive Boiler service' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('listitem').nth(1)).toContainText('Boiler service');
});
test('reorder list moves with the keyboard and by dragging', async ({ page }) => {
  await open(page, 'reorder-list');
  await page.getByRole('button', { name: 'Move Cello' }).press('ArrowUp');
  await expect(page.getByRole('status')).toHaveText('Cello, position 2 of 4');
  const from = (await page.getByRole('button', { name: 'Move Tuning fork' }).boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20); await page.mouse.down(); await page.mouse.move(from.x + 20, from.y + 150, { steps: 12 }); await page.mouse.up();
  await expect(page.getByRole('status')).toHaveText('Tuning fork, position 3 of 4');
});
test('table sorts numbers as numbers and keeps the selection', async ({ page }) => {
  await open(page, 'data-table');
  await page.getByRole('button', { name: 'Length, m' }).click();
  await expect(page.getByRole('row').nth(1)).toContainText('Alcedo');
  await page.getByLabel('Select Alcedo').check();
  await page.getByRole('searchbox').fill('oban');
  await expect(page.getByRole('status')).toHaveText('1 selected');
});
test('file drop explains a refusal', async ({ page }) => {
  await open(page, 'file-drop');
  await page.locator('input').setInputFiles([{ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }, { name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') }]);
  await expect(page.getByRole('status')).toHaveText('notes.txt is not a picture or a PDF.');
  await expect(page.getByRole('listitem')).toHaveCount(1);
});
test('step form keeps answers and sums them up', async ({ page }) => {
  await open(page, 'step-form');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('status')).toHaveText('Step 1 of 4');
  await page.getByLabel('Item').fill('Radio'); await page.getByLabel('What happens').fill('Hums'); await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'Saturday' }).check({ force: true }); await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByLabel('Item')).toHaveValue('Radio');
  await page.getByRole('button', { name: 'Next' }).click(); await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Name').fill('Mo'); await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('dl')).toContainText('RadioProblemHumsSessionSaturday morningNameMo');
});
test('password coach tells weak from strong', async ({ page }) => {
  await open(page, 'password-coach');
  const say = async (p: string, t: string) => { await page.getByLabel('Choose a password').fill(p); await expect(page.locator('b')).toHaveText(t); };
  await say('Password2024', 'Easy to guess'); await say('abcdefghijkl', 'Easy to guess'); await say('kettle orbit mango violin river', 'Very strong');
});
test('build steps can be tried again after a failure', async ({ page }) => {
  await open(page, 'build-steps');
  await page.getByRole('button', { name: 'Publish site' }).click();
  await page.getByRole('button', { name: 'Try this step again' }).click();
  await expect(page.getByRole('status')).toHaveText('The site is live.');
});
test('solids obey Euler', async ({ page }) => {
  await open(page, 'solid-viewer');
  for (const [name, text] of [['Tetrahedron', '4 faces, 6 edges, 4 corners'], ['Cube', '6 faces, 12 edges, 8 corners'], ['Octahedron', '8 faces, 12 edges, 6 corners'], ['Dodecahedron', '12 faces, 30 edges, 20 corners'], ['Icosahedron', '20 faces, 30 edges, 12 corners']] as const) { await page.getByRole('button', { name }).click(); await expect(page.getByRole('status')).toHaveText(text); }
});
