import { expect, type Locator, type Page } from '@playwright/test';

export type Act = {
  use: (page: Page) => Promise<void>;
  keys: (page: Page) => Promise<void>;
};

export const pause = (page: Page, time: number) => page.evaluate((wait) => new Promise((resolve) => window.stage.clock.real.setTimeout(resolve, wait)), time);

export async function middle(target: Locator) {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

export async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, steps = 14, release = true) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
    await pause(page, 12);
  }
  if (release) await page.mouse.up();
}

const roll = async (page: Page, far: number, steps = 50) => {
  const { x, y } = await middle(page.getByRole('region').first());
  await page.mouse.move(x, y);
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, far / steps);
    await pause(page, 20);
  }
};
const press = (page: Page, key: 'Home' | 'End') =>
  expect(async () => {
    await page.keyboard.press(key);
    await expect
      .poll(() => page.getByRole('region').first().evaluate((element, end) => Math.abs(element.scrollTop - (end ? element.scrollHeight - element.clientHeight : 0)), key === 'End'), { timeout: 1500 })
      .toBeLessThan(2);
  }).toPass();
const scrolled = (page: Page) => page.getByRole('region').first().evaluate((element) => element.scrollTop);

const glide = async (page: Page, points: [number, number][], steps = 16) => {
  for (const [x, y] of points) await page.mouse.move(x, y, { steps });
};

const order = (page: Page) => page.getByRole('listitem').allInnerTexts();

export const acts: Record<string, Act> = {
  'tape-measure': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x, y }, { x: x - 60, y: y + 20 }, 14);
      await pause(page, 200);
      await page.getByRole('button', { name: 'Lock' }).click();
      await pause(page, 900);
    },
    async keys(page) {
      const hook = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(hook).toHaveAttribute('aria-valuenow', '41');
      await page.keyboard.press('PageDown');
      await expect(hook).toHaveAttribute('aria-valuenow', '31');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByText('No fish.')).toBeVisible();
      await expect(hook).toHaveAttribute('aria-valuenow', '0');
    },
  },
  'letter-scale': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('spinbutton'));
      await drag(page, { x, y }, { x, y: y + 40 }, 10);
      await pause(page, 300);
      await page.getByRole('button', { name: '20 grams' }).click();
      await pause(page, 900);
    },
    async keys(page) {
      const pan = page.getByRole('spinbutton');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(pan).toHaveAttribute('aria-valuenow', '21');
      await expect(page.getByText('That is a soul. Put it back.')).toBeVisible();
      await page.keyboard.press('PageUp');
      await expect(pan).toHaveAttribute('aria-valuenow', '31');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(pan).toHaveAttribute('aria-valuenow', '36');
    },
  },
  'pull-cord': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('switch'));
      await drag(page, { x, y }, { x: x + 12, y: y + 70 }, 12);
      await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
      await pause(page, 500);
    },
    async keys(page) {
      const cord = page.getByRole('switch', { name: 'Light' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(cord).toHaveAttribute('aria-checked', 'false');
      await expect(page.getByText('Are you sure?')).toBeVisible();
      await page.keyboard.press('Space');
      await expect(cord).toHaveAttribute('aria-checked', 'true');
    },
  },
  umbrella: {
    async use(page) {
      const handle = page.getByRole('button', { name: 'Where to?' });
      await handle.click();
      await pause(page, 700);
      const { x, y } = await middle(page.getByRole('menuitem', { name: 'Work' }));
      await drag(page, { x, y }, { x: x - 40, y: y + 90 }, 8);
      await pause(page, 500);
      await page.keyboard.press('Escape');
      await expect(handle).toHaveAttribute('aria-expanded', 'false');
      await pause(page, 400);
    },
    async keys(page) {
      const handle = page.getByRole('button', { name: 'Where to?' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menuitem', { name: 'Out' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('menuitem', { name: 'Work' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByText('That is not your umbrella.')).toBeVisible();
      await expect(handle).toBeFocused();
      await expect(handle).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Enter');
      await page.keyboard.press('End');
      await expect(page.getByRole('menuitem', { name: 'Nowhere' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(handle).toBeFocused();
    },
  },
  'music-box': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x, y: y - 20 }, { x, y: y + 40 }, 12);
      await pause(page, 300);
      await page.mouse.click(x, y);
      await page.getByRole('button', { name: 'Play' }).click();
      await pause(page, 700);
      await page.getByRole('button', { name: 'Play' }).click();
      await pause(page, 300);
    },
    async keys(page) {
      const roll_ = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      await expect(roll_).toHaveAttribute('aria-valuetext', 'Beat 2 of 40, tooth 5, no pin');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Enter');
      await expect(roll_).toHaveAttribute('aria-valuetext', 'Beat 2 of 40, tooth 6, with a pin');
      await page.keyboard.press('Enter');
      await expect(roll_).toHaveAttribute('aria-valuetext', 'Beat 2 of 40, tooth 6, no pin');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'false');
    },
  },
  'wax-seal': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('button'));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await pause(page, 260);
      await page.mouse.up();
      await expect(page.getByText('Half a seal. The postman will read it.')).toBeVisible();
      await pause(page, 300);
      await page.mouse.down();
      await pause(page, 1100);
      await page.mouse.up();
      await expect(page.getByText('Sealed. She will know it is from you.')).toBeVisible();
      await pause(page, 300);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByText('Sealed. She will know it is from you.')).toBeVisible();
      await pause(page, 400);
      await page.keyboard.down('Space');
      await pause(page, 1000);
      await page.keyboard.up('Space');
      await expect(page.getByText('Another one. Nobody seals a gas bill.')).toBeVisible();
    },
  },
  'jack-in-the-box': {
    async use(page) {
      const crank = page.locator('.jack-crank');
      for (let n = 0; n < 9 && (await crank.isEnabled()); n++) {
        await crank.click({ timeout: 800 }).catch(() => {});
        await pause(page, 260);
      }
      const hand = page.locator('.jack-hand');
      await expect(hand).toBeEnabled();
      await pause(page, 1200);
      const { x, y } = await middle(hand);
      await drag(page, { x, y }, { x, y: y + 260 }, 16);
      await expect(crank).toBeEnabled();
      await pause(page, 400);
    },
    async keys(page) {
      const crank = page.getByRole('button', { name: 'Wind it' });
      await page.keyboard.press('Tab');
      await expect(async () => {
        await page.keyboard.press('Enter');
        await expect(page.getByRole('status')).toHaveText('Hello. You wound it.', { timeout: 250 });
      }).toPass();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Put it away' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(crank).toBeFocused();
      await expect(page.getByRole('status')).toHaveText('');
    },
  },
  'receipt-printer': {
    async use(page) {
      await page.getByRole('button', { name: 'Buy milk' }).click();
      await expect(page.getByRole('log').getByText('Please recycle this')).toBeAttached();
      await pause(page, 400);
      const { x, y } = await middle(page.getByRole('group', { name: 'Receipt' }));
      await drag(page, { x: x - 8, y: y - 50 }, { x: x + 110, y: y + 10 }, 14);
      await expect(page.getByText('Would you like a receipt for that?')).toBeVisible();
      await pause(page, 500);
    },
    async keys(page) {
      const log = page.getByRole('log');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(log.getByText('1 milk 1.20')).toBeAttached();
      await expect(log.getByText('Please recycle this')).toBeAttached();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('button', { name: 'Tear it off' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(log.locator('p')).toHaveCount(0);
      await expect(page.getByText('Would you like a receipt for that?')).toBeVisible();
    },
  },
  'marble-machine': {
    async use(page) {
      await pause(page, 2600);
      const clock = await middle(page.getByRole('button', { name: /Clock/ }));
      await drag(page, clock, { x: clock.x + 30, y: clock.y - 70 }, 24);
      await pause(page, 1500);
      await page.getByRole('button', { name: 'Send the marbles home' }).click();
      await pause(page, 400);
    },
    async keys(page) {
      const lunch = page.getByRole('switch', { name: 'Lunch' });
      await page.getByRole('button', { name: 'Send the marbles home' }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Back to work' })).toBeFocused();
      await lunch.focus();
      const before = (await lunch.boundingBox())!;
      await page.keyboard.press('Alt+ArrowDown');
      await expect.poll(async () => Math.round((await lunch.boundingBox())!.y - before.y)).toBe(12);
    },
  },
  bell: {
    async use(page) {
      const bell = page.getByRole('button', { name: 'Ring for service' });
      const { x, y, box } = await middle(bell);
      await page.mouse.move(x - 30, y + 20);
      await page.mouse.down();
      await page.mouse.up();
      await pause(page, 1100);
      const low = { x, y: box.y + box.height * 0.72 };
      await drag(page, low, { x: x + 96, y: low.y - 20 }, 18);
      await pause(page, 1900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Ring for service' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Somebody is coming.');
      await page.keyboard.press('Space');
      await expect(page.getByRole('status')).toHaveText('They heard you.');
    },
  },
  checkbox: {
    async use(page) {
      for (const name of ['Tick something', 'Rub it out again', 'Tick something', 'Everything', 'Everything']) {
        await page.getByText(name, { exact: true }).click();
        await pause(page, 620);
      }
      await pause(page, 700);
    },
    async keys(page) {
      const box = page.getByRole('checkbox', { name: 'Everything' });
      await page.keyboard.press('Tab');
      await expect(box).toBeFocused();
      await expect(box).toHaveJSProperty('indeterminate', true);
      await page.keyboard.press('Space');
      await expect(page.getByRole('checkbox', { name: 'Lie down' })).toBeChecked();
      await expect(page.getByRole('status')).toHaveText('Done. Now what?');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('checkbox', { name: 'Make a list' })).not.toBeChecked();
    },
  },
  rating: {
    async use(page) {
      const box = (await page.locator('.stars').boundingBox())!;
      const at = (n: number) => ({ x: box.x + (box.width * (n - 0.5)) / 5, y: box.y + box.height / 2 });
      await page.mouse.move(at(1).x, at(1).y);
      await page.mouse.move(at(5).x, at(5).y, { steps: 26 });
      await pause(page, 300);
      await page.mouse.down();
      await page.mouse.up();
      await pause(page, 500);
      await page.mouse.move(at(2).x, at(2).y, { steps: 14 });
      await page.mouse.down();
      await page.mouse.up();
      await page.mouse.move(box.x - 20, box.y + 190, { steps: 4 });
      await pause(page, 1100);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('radio', { name: '1 of 5' })).toBeChecked();
      for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('radio', { name: '4 of 5' })).toBeChecked();
      await expect(page.getByRole('status')).toHaveText('I asked for more.');
      await page.keyboard.press('Backspace');
      await expect(page.getByRole('status')).toHaveText('Nobody has said anything yet.');
    },
  },
  'iron-on-patch': {
    async use(page) {
      const patch = page.getByRole('button', { name: 'Patch: do not iron' });
      await pause(page, 400);
      const { x, y } = await middle(patch);
      await page.mouse.move(x - 30, y + 10);
      await page.mouse.down();
      await expect(patch).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 });
      await page.mouse.up();
      await page.mouse.move(x - 150, y - 120, { steps: 10 });
      await page.mouse.move(x + 130, y + 120, { steps: 26 });
      await pause(page, 300);
      const box = (await patch.boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.93, box.y + box.height * 0.84);
      await page.mouse.down();
      await page.mouse.move(x - 10, y - 20, { steps: 40 });
      await pause(page, 260);
      await page.mouse.move(x - 120, y - 110, { steps: 30 });
      await pause(page, 200);
      await page.mouse.up();
      await pause(page, 1500);
    },
    async keys(page) {
      const patch = page.getByRole('button', { name: 'Patch: do not iron' });
      await page.keyboard.press('Tab');
      const before = (await patch.boundingBox())!;
      await page.keyboard.press('ArrowRight');
      await expect.poll(async () => (await patch.boundingBox())!.x).toBeGreaterThan(before.x + 8);
      await page.keyboard.press('Enter');
      await expect(patch).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 });
      await page.keyboard.press('Enter');
      await expect(patch).toHaveAttribute('aria-pressed', 'false');
    },
  },
  pocket: {
    async use(page) {
      const box = (await page.locator('.pocket').boundingBox())!;
      const at = (u: number, v: number) => ({ x: box.x + box.width * u, y: box.y + box.height * v });
      const [a, b] = [at(0.3, 0.3), at(0.72, 0.3)];
      await page.mouse.move(a.x, a.y);
      await page.mouse.move(b.x, b.y, { steps: 40 });
      const ticket = (await page.getByRole('button', { name: 'Bus ticket' }).boundingBox())!;
      const grab = { x: ticket.x + ticket.width * 0.4, y: ticket.y + 16 };
      const away = at(0.2, 0.06);
      await drag(page, grab, away, 30);
      await pause(page, 500);
      await page.getByRole('button', { name: 'Photo of the cat' }).click({ position: { x: 60, y: 12 } });
      await pause(page, 1100);
      const out = (await page.getByRole('button', { name: 'Bus ticket' }).boundingBox())!;
      await drag(page, { x: out.x + 40, y: out.y + 40 }, at(0.46, 0.6), 24);
      await pause(page, 1300);
    },
    async keys(page) {
      const ticket = page.getByRole('button', { name: 'Bus ticket' });
      await page.keyboard.press('Tab');
      await expect(ticket).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(ticket).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Enter');
      await expect(ticket).toHaveAttribute('aria-pressed', 'false');
    },
  },
  'buttoned-flap': {
    async use(page) {
      await page.getByRole('button', { name: 'Washing instructions' }).click();
      await pause(page, 2400);
      await page.getByRole('button', { name: 'Washing instructions' }).click();
      await pause(page, 1900);
    },
    async keys(page) {
      const button = page.getByRole('button', { name: 'Washing instructions' });
      await expect(page.locator('.flap-behind')).toHaveJSProperty('inert', true);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('heading', { name: 'You found the small print' })).toBeVisible();
      await page.keyboard.press('Space');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
    },
  },
  'embroidered-word': {
    async use(page) {
      await pause(page, 2600);
      const { x, y } = await middle(page.locator('.sewing'));
      await page.mouse.move(x - 160, y - 60);
      await page.mouse.move(x + 150, y + 40, { steps: 24 });
      await page.getByRole('textbox').fill('Home, sort of');
      await pause(page, 2400);
    },
    async keys(page) {
      const field = page.getByRole('textbox', { name: 'Sew something else' });
      await page.keyboard.press('Tab');
      await expect(field).toBeFocused();
      await page.keyboard.press('End');
      await page.keyboard.type('!');
      await expect(page.getByRole('img', { name: 'Home, mostly!' })).toBeVisible();
    },
  },
  'pulled-thread': {
    async use(page) {
      const end = page.getByRole('slider');
      const { x, y } = await middle(end);
      const box = (await page.locator('.wool').boundingBox())!;
      await page.mouse.move(x, y);
      await page.mouse.down();
      for (const [u, v] of [[0.62, 0.94], [0.14, 0.9], [0.1, 0.6], [0.5, 0.96]] as const) {
        const from = await middle(end);
        const to = { x: box.x + box.width * u, y: box.y + box.height * v };
        for (let n = 1; n <= 16; n++) {
          await page.mouse.move(from.x + ((to.x - from.x) * n) / 16, from.y + ((to.y - from.y) * n) / 16);
          await pause(page, 16);
        }
      }
      await pause(page, 200);
      await page.mouse.up();
      await pause(page, 2600);
    },
    async keys(page) {
      const end = page.getByRole('slider', { name: 'Loose thread' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await expect(end).toHaveAttribute('aria-valuenow', '5', { timeout: 10000 });
      await page.keyboard.press('End');
      await expect(page.getByRole('status')).toHaveText('Now it is wool again.', { timeout: 15000 });
      await page.keyboard.press('Home');
      await expect(end).toHaveAttribute('aria-valuetext', 'Whole', { timeout: 15000 });
    },
  },
  'running-stitch': {
    async use(page) {
      await page.getByRole('button', { name: 'Mend him' }).click();
      await expect(page.getByText('Good as new.')).toBeVisible({ timeout: 15000 });
      await pause(page, 1300);
      await page.getByRole('button', { name: 'Open him again' }).click();
      await pause(page, 1700);
    },
    async keys(page) {
      const bar = page.getByRole('progressbar', { name: 'Mending Bruno' });
      await expect(bar).toHaveAttribute('aria-valuenow', '16');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(bar).toHaveAttribute('aria-valuenow', '100', { timeout: 15000 });
      await page.keyboard.press('Enter');
      await expect(bar).toHaveAttribute('aria-valuenow', '16', { timeout: 15000 });
    },
  },
  zip: {
    async use(page) {
      const { x, y, box } = await middle(page.getByRole('slider'));
      const top = { x, y: y - box.height * 0.15 };
      await drag(page, top, { x: x + 6, y: top.y + 190 }, 24);
      await pause(page, 500);
      const next = await middle(page.getByRole('slider'));
      await drag(page, next, { x, y: next.y + 260 }, 16);
      await pause(page, 1300);
    },
    async keys(page) {
      const slider = page.getByRole('slider', { name: 'Door of the tent' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await expect(slider).toHaveAttribute('aria-valuenow', '5');
      await page.keyboard.press('End');
      await expect(slider).toHaveAttribute('aria-valuetext', '100 % open');
      await expect(page.getByRole('status')).toHaveText('It is only Berta.');
      await page.keyboard.press('Home');
      await expect(slider).toHaveAttribute('aria-valuenow', '0');
    },
  },
  'tearing-cloth': {
    async use(page) {
      const { box } = await middle(page.locator('.cloth'));
      const at = (x: number, y: number) => ({ x: box.x + box.width * x, y: box.y + box.height * y });
      await drag(page, at(0.82, 0.38), at(0.42, 0.84), 70);
      await pause(page, 700);
      await page.getByRole('button', { name: 'Sew it up' }).click();
      await expect(page.getByRole('button', { name: 'Tear it for me' })).toBeVisible({ timeout: 15000 });
      await pause(page, 300);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      const back = page.getByRole('button', { name: 'Sew it up' });
      await expect(back).toBeFocused();
      await expect(page.getByRole('img', { name: /A black cat/ })).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Tear it for me' })).toBeFocused({ timeout: 15000 });
    },
  },
  'honest-progress': {
    async use(page) {
      await page.getByRole('button', { name: 'Load the van' }).click();
      await pause(page, 2600);
      await page.getByRole('button', { name: 'Piet rests' }).click();
      await pause(page, 1700);
      await page.getByRole('button', { name: 'Piet rests' }).click();
      await expect(page.getByText(/^Done\./)).toBeVisible({ timeout: 15000 });
      await pause(page, 900);
    },
    async keys(page) {
      const bar = page.getByRole('progressbar');
      await expect(page.getByRole('status')).toHaveText('Nothing has started yet.');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow')), { intervals: [60] }).toBeGreaterThan(2);
      await page.getByRole('button', { name: 'Piet rests' }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText(/^Nothing has moved for/);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText(/^Done\. It took/, { timeout: 15000 });
    },
  },
  'skeleton-to-content': {
    async use(page) {
      await expect(page.getByRole('heading', { name: 'Biscuit' })).toBeVisible();
      await page.getByRole('button').click();
      await pause(page, 2300);
      await page.getByRole('button').click();
      await pause(page, 2600);
    },
    async keys(page) {
      await expect(page.getByRole('heading', { name: 'Somebody' })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Biscuit' })).toBeVisible();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { name: 'Biscuit' })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Admiral' })).toBeVisible();
    },
  },
  orbit: {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await drag(page, { x: width * 0.3, y: height * 0.68 }, { x: width * 0.72, y: height * 0.74 }, 14);
      await pause(page, 1500);
      await page.mouse.move(width * 0.5, height * 0.66);
      await page.mouse.down();
      await pause(page, 120);
      await page.mouse.up();
      await pause(page, 400);
    },
    async keys(page) {
      const sky = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowLeft');
      await expect(sky).toHaveAttribute('aria-valuetext', '20 degrees');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(sky).toHaveAttribute('aria-valuetext', '340 degrees');
    },
  },
  'filings-loader': {
    async use(page) {
      await page.getByRole('button').click();
      await pause(page, 3900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-busy', 'true');
      await expect(page.getByRole('status')).toHaveText('He was behind the van.');
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    },
  },
  'folding-paper': {
    async use(page) {
      await page.getByRole('button', { name: 'Fold it' }).click();
      await expect(page.getByRole('button', { name: 'Throw it' })).toBeVisible();
      await pause(page, 500);
      await page.getByRole('button', { name: 'Throw it' }).click();
      await pause(page, 2200);
    },
    async keys(page) {
      const sheet = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(sheet).toHaveAttribute('aria-valuetext', 'One corner folded');
      await page.keyboard.press('End');
      await expect(sheet).toHaveAttribute('aria-valuetext', 'A paper plane');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Page two');
      await expect(sheet).toHaveAttribute('aria-valuetext', 'A flat sheet');
    },
  },
  'card-with-real-light': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await page.mouse.move(width * 0.2, height * 0.2);
      await glide(page, [[width * 0.36, height * 0.44], [width * 0.7, height * 0.36], [width * 0.74, height * 0.7]], 22);
      await pause(page, 500);
    },
    async keys(page) {
      const lamp = page.getByRole('button');
      const before = await lamp.getAttribute('style');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+ArrowRight');
      await page.keyboard.press('ArrowDown');
      await expect(lamp).not.toHaveAttribute('style', before!);
      await expect(page.getByText('Second prize')).toBeAttached();
    },
  },
  'range-with-histogram': {
    async use(page) {
      const high = await middle(page.getByRole('slider', { name: 'To' }));
      await drag(page, { x: high.x, y: high.y }, { x: high.x + 170, y: high.y }, 30);
      await pause(page, 400);
      const low = await middle(page.getByRole('slider', { name: 'From' }));
      await drag(page, { x: low.x, y: low.y }, { x: low.x + 150, y: low.y }, 30);
      await pause(page, 700);
    },
    async keys(page) {
      const [low, high] = [page.getByRole('slider', { name: 'From' }), page.getByRole('slider', { name: 'To' })];
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(low).toHaveAttribute('aria-valuetext', '165 centimetres');
      await page.keyboard.press('End');
      await expect(low).toHaveAttribute('aria-valuenow', '225');
      await page.keyboard.press('Tab');
      await page.keyboard.press('PageUp');
      await expect(high).toHaveAttribute('aria-valuenow', '250');
      await expect(low).toHaveAttribute('aria-valuemax', '250');
    },
  },
  'one-time-code': {
    async use(page) {
      await page.getByRole('textbox').focus();
      for (const digit of '4711') {
        await page.keyboard.press(digit);
        await pause(page, 170);
      }
      await pause(page, 1700);
      for (const digit of '1234') {
        await page.keyboard.press(digit);
        await pause(page, 170);
      }
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.type('99x99');
      await expect(page.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.getByRole('status')).toHaveText('No. 1234.');
      await expect(page.getByRole('textbox')).toHaveValue('');
      await page.keyboard.type('1234');
      await expect(page.getByRole('status')).toHaveText('Open. He uses the same one for everything.');
    },
  },
  'number-scrubber': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('spinbutton'));
      await drag(page, { x: x + 90, y }, { x: x - 110, y }, 14);
      await pause(page, 1400);
      await drag(page, { x: x - 100, y }, { x: x + 120, y }, 9);
      await pause(page, 1500);
    },
    async keys(page) {
      const number = page.getByRole('spinbutton');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(number).toHaveAttribute('aria-valuetext', '6:35');
      await page.keyboard.press('PageDown');
      await expect(number).toHaveAttribute('aria-valuetext', '6:05');
      await page.keyboard.press('Enter');
      await page.keyboard.type('240');
      await page.keyboard.press('Enter');
      await expect(number).toHaveAttribute('aria-valuetext', '4:00');
      await expect(number).toBeFocused();
    },
  },
  'date-range': {
    async use(page) {
      await page.getByRole('button', { name: 'Thursday 6 May' }).click();
      await pause(page, 400);
      const end = await middle(page.getByRole('button', { name: 'Wednesday 26 May' }));
      const mid = await middle(page.getByRole('button', { name: 'Saturday 15 May' }));
      await glide(page, [[mid.x, mid.y], [end.x, end.y]], 16);
      await pause(page, 500);
      await page.mouse.click(end.x, end.y);
      await pause(page, 500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Tuesday 11 May' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('And when does it come back?');
      await page.keyboard.press('PageDown');
      await expect(page.getByRole('button', { name: 'Friday 18 June' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('32 days. Are you living on it?');
    },
  },
  'file-drop': {
    async use(page) {
      const { x, y } = await middle(page.locator('.drop-label'));
      await page.mouse.move(x, y - 60, { steps: 6 });
      await pause(page, 500);
      await page.locator('input[type=file]').setInputFiles([
        { name: 'ladder-receipt.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(48200) },
        { name: 'milo-in-tree.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(2310000) },
      ]);
      await pause(page, 1100);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.locator('input[type=file]')).toBeFocused();
      await page.locator('input[type=file]').setInputFiles([{ name: 'sofa.txt', mimeType: 'text/plain', buffer: Buffer.alloc(300) }]);
      await expect(page.getByRole('listitem')).toHaveText('sofa.txt300 B');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listitem')).toHaveCount(0);
    },
  },
  'password-strength': {
    async use(page) {
      await page.getByRole('textbox').focus();
      for (const letter of 'Ladder, 7 rungs!') {
        await page.keyboard.press(letter === ' ' ? 'Space' : letter);
        await pause(page, 90);
      }
      await pause(page, 1000);
    },
    async keys(page) {
      const said = page.getByRole('status');
      await page.keyboard.press('Tab');
      await page.keyboard.type('P4ssw0rd');
      await expect(said).toHaveText('A computer steps over it.');
      await page.keyboard.type(' behind the blue shed');
      await expect(said).toHaveText('Longer than there has been Wednesday.');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('textbox')).toHaveValue('P4ssw0rd behind the blue shed');
    },
  },
  'toast-stack': {
    async use(page) {
      const lever = page.getByRole('button', { name: 'Push it down' });
      for (let i = 0; i < 3; i++) {
        await lever.click();
        await pause(page, 1000);
      }
      const { x, y } = await middle(page.getByRole('listitem').last());
      await page.mouse.move(x, y, { steps: 6 });
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByText('Your toast is ready.')).toBeVisible();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('button', { name: 'Dismiss: Your toast is ready.' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listitem')).toHaveCount(0);
    },
  },
  'safe-triangle-menu': {
    async use(page) {
      await page.getByRole('button', { name: 'Order weather' }).click();
      await pause(page, 500);
      const rain = await middle(page.getByRole('menuitem', { name: 'Rain' }));
      await page.mouse.move(rain.x, rain.y, { steps: 8 });
      await pause(page, 500);
      if (!(await page.getByRole('menuitem', { name: 'Only on Piet' }).isVisible())) await page.mouse.click(rain.x, rain.y);
      await pause(page, 300);
      const target = await middle(page.getByRole('menuitem', { name: 'Only on Piet' }));
      await glide(page, [[target.x, target.y]], 34);
      await pause(page, 500);
      await page.mouse.click(target.x, target.y);
      await pause(page, 400);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menuitem', { name: 'Sun' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('menuitem', { name: 'Light' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menuitem', { name: 'Rain' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Rain: only on Piet. Allow two days.');
      await expect(page.getByRole('button', { name: 'Order weather' })).toBeFocused();
    },
  },
  'travelling-tooltip': {
    async use(page) {
      for (const name of ['Light', 'Brighter light', 'Unknown switch', 'Kettle']) {
        const { x, y } = await middle(page.getByRole('button', { name, exact: true }));
        await page.mouse.move(x, y, { steps: 10 });
        await pause(page, 750);
      }
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.locator('.tips-tip')).toHaveCSS('visibility', 'visible');
      await expect(page.locator('.tips-words')).toHaveText('The light');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(page.locator('.tips-words span').last()).toHaveText('The foghorn. Wake Piet first');
      await page.keyboard.press('Escape');
      await expect(page.locator('.tips-tip')).toHaveCSS('visibility', 'hidden');
    },
  },
  lightbox: {
    async use(page) {
      await page.getByRole('button', { name: 'The sea, mostly' }).click();
      await pause(page, 900);
      await page.getByRole('button', { name: 'Next' }).click();
      await pause(page, 800);
      const { width, height } = page.viewportSize()!;
      await drag(page, { x: width / 2, y: height * 0.45 }, { x: width * 0.55, y: height * 0.8 }, 18);
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByText('2 of 6')).toBeVisible();
      await page.keyboard.press('End');
      await expect(page.getByText('6 of 6')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Whose is the other one?' })).toBeFocused();
    },
  },
  'command-palette': {
    async use(page) {
      await page.getByRole('button', { name: 'Do something' }).click();
      await pause(page, 600);
      for (const letter of 'otw') {
        await page.keyboard.press(letter);
        await pause(page, 420);
      }
      await page.keyboard.press('ArrowDown');
      await pause(page, 500);
      for (const key of ['Backspace', 'Backspace', 'Backspace', 'd', 'o', 'g']) {
        await page.keyboard.press(key);
        await pause(page, 130);
      }
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('combobox')).toBeFocused();
      await page.keyboard.type('otw');
      await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName('Open the window');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName('Open the other window');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Open the other window. Done.');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    },
  },
  'following-popover': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('button'));
      const { width, height } = page.viewportSize()!;
      await drag(page, { x, y }, { x: width * 0.86, y: height * 0.42 }, 16, false);
      await pause(page, 600);
      await glide(page, [[width * 0.5, height * 0.14]], 12);
      await pause(page, 500);
      await glide(page, [[width * 0.16, height * 0.6]], 14);
      await pause(page, 200);
      await page.mouse.up();
      await pause(page, 800);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      for (let i = 0; i < 9; i++) await page.keyboard.press('Shift+ArrowLeft');
      await expect(page.getByRole('status')).toHaveText('I was here on Monday.');
    },
  },
  'hold-to-confirm': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('button'));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await pause(page, 700);
      await page.mouse.up();
      await pause(page, 420);
      await page.mouse.down();
      await pause(page, 1800);
      await page.mouse.up();
      await pause(page, 500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.down('Enter');
      await expect(page.getByText('It was the photocopy.')).toBeVisible();
      await page.keyboard.up('Enter');
      await expect(page.getByRole('button')).toHaveText('Hold for another');
      await page.keyboard.press('Enter');
      await expect(page.getByText('It was the photocopy.')).toBeVisible();
    },
  },
  'status-button': {
    async use(page) {
      await page.getByRole('button').click();
      await pause(page, 3000);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Floor 4');
      await expect(page.getByRole('status')).toHaveText('It is full');
      await expect(page.getByRole('button')).toBeFocused();
      await expect(page.getByRole('status')).toHaveText('');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Stuck. Take the stairs');
    },
  },
  'segmented-control': {
    async use(page) {
      const { box, y } = await middle(page.getByRole('radiogroup'));
      const one = box.width / 4;
      await drag(page, { x: box.x + one * 1.5, y }, { x: box.x + one * 3.7, y }, 30);
      await pause(page, 600);
      await page.getByRole('radio', { name: 'No milk' }).check();
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('radio', { name: 'A drop' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('radio', { name: 'Milk', exact: true })).toBeChecked();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByText('This is not tea.')).toBeVisible();
    },
  },
  'split-action': {
    async use(page) {
      await page.getByRole('button', { name: 'Share it' }).click();
      await pause(page, 1000);
      await page.getByRole('button', { name: 'Also mine' }).click();
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Yours' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('button', { name: 'Mine', exact: true })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Share it' })).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('It is later. Eaten.');
    },
  },
  'like-with-matter': {
    async use(page) {
      await page.getByRole('button').click();
      await pause(page, 1500);
      await page.getByRole('button').click();
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.like-count')).toHaveText('42');
      await page.keyboard.press('Space');
      await expect(page.locator('.like-count')).toHaveText('41');
    },
  },
  'copy-with-proof': {
    async use(page) {
      await page.getByRole('button').click();
      await pause(page, 1300);
      await page.getByRole('button').click();
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Copied: ask-piet-not-me-42');
      await expect(page.getByRole('button')).toBeFocused();
    },
  },
  'filtered-grid': {
    async use(page) {
      await page.getByText('Edible once').click();
      await pause(page, 1100);
      await page.getByText('All of them').click();
      await pause(page, 1100);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('listitem')).toHaveCount(5);
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('listitem')).toHaveCount(4);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('listitem')).toHaveCount(12);
    },
  },
  'travelling-tabs': {
    async use(page) {
      await page.getByRole('tab', { name: 'After ten' }).click();
      await pause(page, 800);
      await page.getByRole('tab', { name: 'Lunch' }).click();
      await pause(page, 800);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('tab', { selected: true })).toHaveText('Lunch');
      await expect(page.getByRole('tab', { selected: true })).toBeFocused();
      await page.keyboard.press('End');
      await expect(page.getByRole('tabpanel')).toContainText('All sides');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('tabpanel')).toContainText('With an opinion');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('tabpanel')).toBeFocused();
    },
  },
  accordion: {
    async use(page) {
      await page.getByRole('button', { name: 'Can it be played quietly?' }).click();
      await pause(page, 900);
      await page.getByRole('button', { name: 'Why are you selling it?' }).click();
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { expanded: true })).toHaveText('Can it be played quietly?');
      await expect(page.getByText('Leave it in the case')).toBeInViewport();
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
    },
  },
  'swipe-to-act': {
    async use(page) {
      const third = await middle(page.getByText('found the ladder'));
      await drag(page, { x: third.x - 60, y: third.y }, { x: third.x + 170, y: third.y }, 26);
      await pause(page, 900);
      const first = await middle(page.getByText('You are not awake'));
      await drag(page, { x: first.x + 90, y: first.y }, { x: first.x - 150, y: first.y }, 22);
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listitem')).toHaveCount(5);
      await expect(page.getByText('Are you awake?')).toHaveCount(0);
      await expect(page.getByRole('listitem').first().getByRole('button', { name: 'Heart' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('button', { name: 'Undo heart' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByText('Are you awake?')).toBeVisible();
    },
  },
  'tree-that-unfolds': {
    async use(page) {
      await page.getByText('The car did not start').click();
      await pause(page, 500);
      await page.getByText('It was locked').click();
      await pause(page, 500);
      await page.getByText('Milo had the key').click();
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('treeitem', { name: 'It was locked' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('treeitem', { name: 'The car did not start' })).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('End');
      await expect(page.getByRole('treeitem', { name: 'We were hoping it would be over' })).toBeFocused();
    },
  },
  'split-panes': {
    async use(page) {
      const { box, y } = await middle(page.getByRole('separator'));
      const { width } = page.viewportSize()!;
      const x = box.x + box.width / 2;
      await drag(page, { x, y }, { x: width * 0.06, y: y + 30 }, 26);
      await pause(page, 900);
    },
    async keys(page) {
      const divider = page.getByRole('separator');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(divider).toHaveAttribute('aria-valuenow', '52');
      await page.keyboard.press('Home');
      await expect(divider).toHaveAttribute('aria-valuenow', '20');
      await page.keyboard.press('Enter');
      await expect(divider).toHaveAttribute('aria-valuenow', '50');
    },
  },
  curtain: {
    async use(page) {
      await page.getByRole('button', { name: 'Curtain' }).click();
      await pause(page, 2600);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Act two' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Act one' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Play it again' })).toBeFocused();
    },
  },
  blinds: {
    async use(page) {
      await page.getByRole('button', { name: 'Look through' }).click();
      await pause(page, 1200);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'A cheese shop' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'The blind is down' })).toHaveCount(0);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'A cheese shop' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Look through' })).toBeFocused();
    },
  },
  iris: {
    async use(page) {
      await page.getByRole('button', { name: 'One more' }).click();
      await pause(page, 1300);
      await page.getByRole('button', { name: 'One more' }).click();
      await pause(page, 1100);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Photo 15' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Photo 14' })).toHaveCount(0);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Photo 16' })).toBeVisible();
    },
  },
  'pixel-rows': {
    async use(page) {
      await page.getByRole('button', { name: 'Knit the other one' }).click();
      await pause(page, 1900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Right sleeve' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Left sleeve' })).toHaveCount(0);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Right sleeve' })).toHaveCount(0);
    },
  },
  fold: {
    async use(page) {
      await page.getByRole('button', { name: 'Fold the map' }).click();
      await pause(page, 1600);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'A field with a cow' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'A road map' })).toHaveCount(0);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'A field with a cow' })).toHaveCount(0);
      await expect(page.getByRole('region', { name: 'A road map' })).toBeVisible();
    },
  },
  'push-with-depth': {
    async use(page) {
      await page.getByRole('button', { name: 'On to room 2' }).click();
      await pause(page, 1100);
      const { width, height } = page.viewportSize()!;
      await drag(page, { x: width * 0.72, y: height * 0.66 }, { x: width * 0.3, y: height * 0.66 }, 16);
      await pause(page, 1000);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Room 2' })).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('region', { name: 'Room 3' })).toBeVisible();
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('region', { name: 'Room 2' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Room 3' })).toHaveCount(0);
    },
  },
  'horizontal-passage': {
    use: (page) => roll(page, 1500, 60),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByText('You wash up')).toBeInViewport();
    },
  },
  'stacking-sheets': {
    use: (page) => roll(page, 2100, 70),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByRole('img', { name: 'A dog, asleep on top' })).toBeInViewport({ ratio: 0.9 });
      await press(page, 'Home');
      await expect(page.getByRole('img', { name: 'A dog, asleep on top' })).not.toBeInViewport();
    },
  },
  'image-sequence': {
    use: (page) => roll(page, 1100, 60),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByText('That was the orange')).toBeVisible();
      await press(page, 'Home');
      await expect(page.getByText('Mostly peel')).toBeVisible();
    },
  },
  'progress-along-a-path': {
    use: (page) => roll(page, 1700, 60),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByText('Many happy returns')).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-passed]')).toHaveCount(7);
      await press(page, 'Home');
      await expect(page.locator('[data-passed]')).toHaveCount(0);
    },
  },
  'speed-dependent-skew': {
    use: (page) => roll(page, 1500, 26),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByText('There were two of these')).toBeInViewport();
    },
  },
  'handed-on-title': {
    use: (page) => roll(page, 1300, 70),
    async keys(page) {
      await page.keyboard.press('Tab');
      await press(page, 'End');
      await expect(page.getByText('Ines has made more soup')).toBeInViewport();
      await expect(page.locator('.relay-slot').filter({ hasText: /^Go$/ })).toBeVisible();
    },
  },
  'peeking-carousel': {
    async use(page) {
      const { box, y } = await middle(page.getByRole('region'));
      await glide(page, [[box.x + box.width * 0.55, y], [box.x + box.width * 0.96, y]], 24);
      await pause(page, 700);
      await page.mouse.click(box.x + box.width * 0.96, y);
      await pause(page, 900);
    },
    async keys(page) {
      const shown = page.locator('.peek-slide[aria-hidden="false"]');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(shown).toHaveAttribute('aria-label', 'Ormsay, 3 of 5');
      await page.keyboard.press('End');
      await expect(shown).toHaveAttribute('aria-label', 'Corran, 5 of 5');
      await page.keyboard.press('ArrowRight');
      await expect(shown).toHaveAttribute('aria-label', 'Corran, 5 of 5');
    },
  },
  'vertical-wheel': {
    async use(page) {
      const hour = await middle(page.getByRole('spinbutton', { name: 'Hour' }));
      const minute = await middle(page.getByRole('spinbutton', { name: 'Minute' }));
      await drag(page, { x: hour.x, y: hour.y + 60 }, { x: hour.x, y: hour.y - 80 }, 7);
      await pause(page, 500);
      await drag(page, { x: minute.x, y: minute.y - 50 }, { x: minute.x, y: minute.y + 60 }, 9);
      await pause(page, 900);
    },
    async keys(page) {
      const hour = page.getByRole('spinbutton', { name: 'Hour' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(hour).toHaveAttribute('aria-valuetext', '07');
      await page.keyboard.press('PageDown');
      await expect(hour).toHaveAttribute('aria-valuetext', '02');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('spinbutton', { name: 'Minute' })).toHaveAttribute('aria-valuetext', '35');
    },
  },
  'thumbnail-scrubber': {
    async use(page) {
      const { box, y } = await middle(page.getByRole('slider'));
      await drag(page, { x: box.x + box.width * 0.3, y }, { x: box.x + box.width * 0.86, y }, 60);
      await pause(page, 300);
    },
    async keys(page) {
      const strip = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await expect(strip).toHaveAttribute('aria-valuetext', '23:59');
      await page.keyboard.press('Home');
      await page.keyboard.press('PageUp');
      await expect(strip).toHaveAttribute('aria-valuetext', '01:30');
    },
  },
  'leaning-ticker': {
    use: (page) => roll(page, 1500, 26),
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await expect.poll(() => scrolled(page)).toBeGreaterThan(600);
    },
  },
  'crossing-tickers': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await drag(page, { x: width * 0.5, y: height * 0.5 }, { x: width * 0.76, y: height * 0.46 }, 9);
      await pause(page, 900);
    },
    async keys(page) {
      const run = page.locator('.tapes-run').first();
      const before = await run.getAttribute('style');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(run).not.toHaveAttribute('style', before!);
    },
  },
  coverflow: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('listbox'));
      await drag(page, { x: x + 120, y }, { x: x - 130, y }, 14);
      await pause(page, 900);
      await page.mouse.click(x, y);
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName(/^Two Left Shoes Orchestra of the Lower Town$/);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName(/^Two Left Shoes.*Waltz for One/);
      await page.keyboard.press('Home');
      await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName(/^Low Water The Harlow Band$/);
    },
  },
  ring: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('img'));
      await drag(page, { x: x + 110, y }, { x: x - 110, y }, 22);
      await pause(page, 700);
      await page.getByRole('button').click();
      await pause(page, 1500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Keep it going' })).toBeFocused();
    },
  },
  helix: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x: x + 130, y }, { x: x - 130, y: y + 6 }, 20);
      await pause(page, 900);
    },
    async keys(page) {
      const mast = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(mast).toHaveAttribute('aria-valuetext', 'Lima. Stop your vessel at once.');
      await page.keyboard.press('End');
      await expect(mast).toHaveAttribute('aria-valuenow', '26');
      await page.keyboard.press('Home');
      await expect(mast).toHaveAttribute('aria-valuetext', /^Alfa/);
    },
  },
  stack: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('group'));
      await drag(page, { x: x + 60, y: y + 90 }, { x: x + 260, y: y + 10 }, 9);
      await pause(page, 800);
      await drag(page, { x: x - 40, y: y - 60 }, { x: x - 250, y: y - 20 }, 9);
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('status')).toHaveText('2 of 7');
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('status')).toHaveText('1 of 7');
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('status')).toHaveText('7 of 7');
    },
  },
  'depth-of-field': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await glide(page, [[width * 0.3, height * 0.4], [width * 0.6, height * 0.3]], 14);
      for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) {
        await page.getByRole('slider').press(key);
        await pause(page, 800);
      }
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'The lamp, on since noon');
      await page.keyboard.press('Home');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'The rain on the glass');
    },
  },
  'label-cursor': {
    async use(page) {
      const buttons = page.getByRole('button');
      const at = async (index: number) => {
        const { x, y } = await middle(buttons.nth(index));
        return [x, y] as [number, number];
      };
      await glide(page, [await at(0), await at(1), await at(2), await at(4)], 18);
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.locator('.tagged-tag b')).toHaveText('Tenon saw');
      await page.keyboard.press('Tab');
      await expect(page.locator('.tagged-tag b')).toHaveText('Claw hammer');
      await expect(page.locator('.tagged-tag')).toHaveCSS('visibility', 'visible');
    },
  },
  'trail-with-mass': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await glide(page, [[width * 0.7, height * 0.35], [width * 0.35, height * 0.2], [width * 0.3, height * 0.5], [width * 0.75, height * 0.4]], 20);
      await pause(page, 900);
    },
    async keys(page) {
      const head = page.locator('.trail-head > *');
      const from = await middle(head);
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await expect.poll(async () => from.x - (await middle(head)).x).toBeGreaterThan(110);
    },
  },
  magnifier: {
    async use(page) {
      const { box } = await middle(page.locator('.fare ol').first());
      const y = box.y + box.height * 0.5;
      await glide(page, [[box.x + 20, box.y - 90], [box.x + 50, y], [box.x + box.width - 50, y]], 30);
      await pause(page, 400);
    },
    async keys(page) {
      const glass = page.getByRole('button');
      const from = await middle(glass);
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('+');
      await expect.poll(async () => from.x - (await middle(glass)).x).toBeGreaterThan(48);
      await expect(page.locator('.magnified-copy')).toHaveAttribute('style', /scale\(4(\.0+)?\)/);
    },
  },
  'inverting-cursor': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await glide(page, [[width * 0.1, height * 0.25], [width * 0.6, height * 0.5]], 30);
      await page.mouse.click(width * 0.6, height * 0.5);
      await pause(page, 1100);
      await glide(page, [[width * 0.3, height * 0.7]], 20);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.invert-front')).toHaveAttribute('aria-hidden', 'true');
      await page.keyboard.press('Enter');
      await expect(page.locator('.invert-front')).toHaveAttribute('aria-hidden', 'false');
    },
  },
  'drag-hint': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await glide(page, [[width * 0.5, height * 0.5], [width * 0.8, height * 0.5]], 10);
      await pause(page, 300);
      await drag(page, { x: width * 0.8, y: height * 0.5 }, { x: width * 0.25, y: height * 0.52 }, 24);
      await pause(page, 1100);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('region')).toBeFocused();
      await page.keyboard.press('End');
      await expect.poll(() => page.getByRole('region').evaluate((room) => room.scrollWidth - room.clientWidth - room.scrollLeft)).toBeLessThan(2);
      await page.keyboard.press('Home');
      await expect.poll(() => page.getByRole('region').evaluate((room) => room.scrollLeft)).toBe(0);
    },
  },
  'carrying-cursor': {
    async use(page) {
      const spot = async (selector: string) => middle(page.locator(selector));
      for (const item of ['fork', 'knife']) {
        await drag(page, await spot(`[data-item="${item}"]`), await spot(`[data-place="${item}"]`), 26);
        await pause(page, 350);
      }
    },
    async keys(page) {
      const fork = page.getByRole('button', { name: 'The fork' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(fork).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('status')).toHaveText('Over its place, where the fork goes');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('The fork is on its place, where the fork goes');
      await expect(fork).toBeFocused();
    },
  },
  'shared-pointers': {
    async use(page) {
      await page.getByRole('button', { name: 'Ask them' }).click();
      await pause(page, 3600);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      const ines = page.locator('[data-peer="ines"]');
      const from = await middle(ines);
      await expect.poll(async () => (await middle(ines)).y - from.y).toBeGreaterThan(20);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: 'Show it as it arrives' })).toHaveAttribute('aria-pressed', 'true');
    },
  },
  'split-and-settle': {
    async use(page) {
      await page.getByRole('button').click();
      await pause(page, 1900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.locator('.settle-said')).toHaveText('Mind your toes');
      await expect(page.getByRole('button')).toBeFocused();
    },
  },
  typewriter: {
    async use(page) {
      await page.getByRole('button', { name: 'Type it again' }).click();
      await pause(page, 4200);
      const finish = page.getByRole('button', { name: 'Finish it' });
      if (await finish.count()) await finish.click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Finish it' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Type it again' })).toBeFocused();
      await expect(page.locator('.typed-row span:not([data-struck])')).toHaveCount(0);
    },
  },
  scramble: {
    async use(page) {
      for (const name of ['listen', 'night', 'earth', 'the eyes', 'north']) {
        const { x, y } = await middle(page.getByRole('button', { name }));
        await page.mouse.move(x, y, { steps: 6 });
        await pause(page, 330);
      }
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'silent' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'listen' })).toBeFocused();
    },
  },
  'words-on-a-path': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await drag(page, { x: width * 0.36, y: height * 0.44 }, { x: width * 0.44, y: height * 0.8 }, 22);
      await pause(page, 1500);
    },
    async keys(page) {
      const letter = page.locator('.rope button span').nth(3);
      const from = await middle(letter);
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'No boats beyond this rope' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect.poll(async () => (await middle(letter)).x - from.x).toBeGreaterThan(8);
      await page.keyboard.press('Space');
    },
  },
  'highlight-by-reading': {
    async use(page) {
      await page.getByRole('button', { name: 'Read with me' }).click();
      await pause(page, 3600);
      await page.getByRole('button', { name: 'Wait' }).click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.reading p span[data-read]')).toHaveCount(2);
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('.reading p span[data-read]').last()).toHaveText('more.');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: 'Wait' })).toBeFocused();
      await page.keyboard.press('Space');
    },
  },
  'morphing-word': {
    async use(page) {
      const { box, y } = await middle(page.getByRole('slider'));
      await glide(page, [[box.x + 20, y], [box.x + box.width * 0.5, y]], 34);
      await pause(page, 600);
      await glide(page, [[box.x + box.width - 20, y]], 34);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Ebb');
      await page.keyboard.press('End');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Flow');
    },
  },
  lens: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('button', { name: /Lens/ }));
      const { width, height } = page.viewportSize()!;
      await drag(page, { x, y }, { x: width * 0.26, y: height * 0.3 }, 14);
      await pause(page, 250);
      await drag(page, { x: width * 0.26, y: height * 0.3 }, { x: width * 0.74, y: height * 0.34 }, 34);
      await pause(page, 500);
    },
    async keys(page) {
      const rim = page.getByRole('button', { name: /Lens/ });
      const from = await middle(rim);
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowDown');
      await expect.poll(async () => (await middle(rim)).x - from.x).toBeGreaterThan(38);
      await expect.poll(async () => (await middle(rim)).y - from.y).toBeGreaterThan(38);
    },
  },
  'picture-in-filings': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await glide(page, [[width * 0.2, height * 0.3], [width * 0.5, height * 0.1], [width * 0.85, height * 0.4]], 26);
      await pause(page, 400);
      await page.getByRole('button', { name: 'The moon' }).click();
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '-128');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('slider', { name: 'Light on The moon' })).toBeVisible();
    },
  },
  'poled-border': {
    async use(page) {
      const { box, x, y } = await middle(page.locator('.poled-inside'));
      await glide(page, [[box.x + 8, box.y + 30], [x, box.y + 6], [box.x + box.width - 6, y]], 24);
      await pause(page, 500);
      await page.getByRole('button', { name: 'Hold the boat' }).focus();
      await pause(page, 900);
    },
    async keys(page) {
      const pole = () => page.locator('.poled').evaluate((root) => Number.parseFloat(root.style.getPropertyValue('--pole-y')));
      await page.keyboard.press('Tab');
      await expect(page.getByLabel('Who should it wait for?')).toBeFocused();
      await pause(page, 300);
      const before = await pole();
      await page.keyboard.press('Tab');
      await expect.poll(async () => (await pole()) - before).toBeGreaterThan(20);
    },
  },
  'press-ring': {
    async use(page) {
      for (const key of ['3', '1', '8']) {
        await page.getByRole('button', { name: key, exact: true }).click();
        await pause(page, 480);
      }
    },
    async keys(page) {
      for (const [tabs, shown] of [[4, '4'], [1, '45']] as const) {
        for (let i = 0; i < tabs; i++) await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('status')).toHaveText(shown);
      }
    },
  },
  wake: {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      await page.mouse.move(width * 0.5, height * 0.52);
      await glide(page, [[width * 0.82, height * 0.3], [width * 0.5, height * 0.78], [width * 0.2, height * 0.36]], 22);
      await pause(page, 900);
    },
    async keys(page) {
      const boat = page.getByRole('button');
      const from = await middle(boat);
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect.poll(async () => (await middle(boat)).x - from.x).toBeGreaterThan(150);
    },
  },
  'exploded-view': {
    async use(page) {
      const { width, height } = page.viewportSize()!;
      const upright = height > width * 0.9;
      const from = upright ? { x: width / 2, y: height * 0.34 } : { x: width * 0.64, y: height * 0.48 };
      const to = upright ? { x: width / 2, y: height * 0.01 } : { x: width * 0.99, y: height * 0.5 };
      await drag(page, from, to, 40);
      await pause(page, 600);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await expect(page.getByRole('slider')).toHaveValue('100');
      await expect(page.getByText('Reflector', { exact: true })).toHaveCSS('visibility', 'visible');
      await expect(page.getByRole('listitem').first()).toHaveCSS('opacity', '1');
      await page.keyboard.press('Home');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', '0 percent apart');
    },
  },
  turntable: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x: x - 130, y }, { x: x + 150, y: y + 30 }, 18);
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '2');
      await page.keyboard.press('Home');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '332');
    },
  },
  'dialog-from-trigger': {
    async use(page) {
      await page.getByRole('button', { name: 'Delete' }).click();
      await pause(page, 850);
      await page.getByRole('button', { name: 'Keep it' }).click();
      await pause(page, 700);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog', { name: 'Rename this sheet' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Harbour at low water');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { name: 'Harbour at low water' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Rename' })).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Rename' })).toBeFocused();
    },
  },
  'sheet-with-stops': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x, y }, { x, y: y - 110 }, 16);
      await pause(page, 500);
      await page.getByRole('button', { name: '10:35' }).click();
      await pause(page, 250);
      const now = await middle(page.getByRole('slider'));
      await drag(page, now, { x, y: now.y - 150 }, 14);
    },
    async keys(page) {
      const handle = page.getByRole('slider');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(handle).toHaveAttribute('aria-valuetext', 'Half open');
      await page.keyboard.press('End');
      await expect(handle).toHaveAttribute('aria-valuetext', 'Open');
      await page.keyboard.press('Enter');
      await expect(handle).toHaveAttribute('aria-valuetext', 'Low');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(handle).toHaveAttribute('aria-valuetext', 'Half open');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: '10:35' })).toHaveAttribute('aria-pressed', 'true');
    },
  },
  'heat-edge': {
    async use(page) {
      const { box, x, y } = await middle(page.getByRole('button', { name: 'Light the forge' }));
      await glide(page, [[box.x - 30, y - 50]], 4);
      for (let i = 0; i <= 40; i++) {
        await page.mouse.move(box.x + 30 + i * 6, box.y + 4);
        await pause(page, 16);
      }
      await page.mouse.click(x + 90, y);
      await pause(page, 700);
      await page.mouse.move(5, 5);
    },
    async keys(page) {
      await page.evaluate(() => addEventListener('click', (event) => document.body.setAttribute('data-pressed', (event.target as HTMLElement).innerText)));
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.locator('body')).toHaveAttribute('data-pressed', 'Add coke');
    },
  },
  'rolling-number': {
    async use(page) {
      await page.getByRole('button', { name: 'Fill a glass' }).click();
      await pause(page, 900);
      await page.getByRole('button', { name: 'Run a bath' }).click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('40,000.1 litres');
    },
  },
  'sortable-list': {
    async use(page) {
      const from = await middle(page.getByRole('listitem').filter({ hasText: 'Temper to straw' }));
      await drag(page, { x: from.box.x + 27, y: from.y }, { x: from.box.x + 34, y: from.y + 62 }, 22);
      const grind = await middle(page.getByRole('listitem').filter({ hasText: 'Grind the bevel' }));
      await pause(page, 400);
      await drag(page, { x: grind.box.x + 27, y: grind.y }, { x: grind.box.x + 34, y: grind.y - 186 }, 30);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await expect.poll(() => order(page)).toEqual(['Heat to cherry red', 'Quench in oil', 'Temper to straw', 'Grind the bevel', 'Hone the edge']);
      await expect(page.getByRole('listitem').nth(2)).toBeFocused();
      await expect(page.getByRole('status')).toHaveText('Temper to straw, now 3 of 5');
      await page.keyboard.press('End');
      await expect(page.getByRole('listitem').nth(4)).toBeFocused();
      await expect(page.getByRole('listitem').nth(4)).toHaveText('Temper to straw');
    },
  },
  'expanding-card': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('button', { name: 'Open Kiln 2' }));
      await page.mouse.click(x, y);
      await pause(page, 1000);
      await drag(page, { x, y: y - 60 }, { x, y: y + 150 }, 24);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Close Kiln 2' })).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByText('573°, taken slowly')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Open Kiln 2' })).toBeFocused();
    },
  },
  'shared-element': {
    async use(page) {
      await page.getByRole('button', { name: 'Vatra crossing' }).click();
      await pause(page, 900);
      await page.getByRole('button', { name: 'Back to all' }).click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { name: 'Ormsay arch' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Ormsay arch' })).toBeFocused();
      await expect(page.getByRole('article')).toHaveCount(0);
    },
  },
  'filings-wipe': {
    async use(page) {
      await page.getByRole('button', { name: 'See winter' }).click();
      await pause(page, 1500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: 'Winter sailings' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Summer sailings' })).toHaveCount(0);
    },
  },
  'pinned-story': {
    use: (page) => roll(page, 2300, 90),
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await expect.poll(() => scrolled(page)).toBeGreaterThan(500);
      await expect(page.getByRole('listitem').filter({ hasText: 'It turns' })).not.toHaveAttribute('data-place', /./);
    },
  },
  'opening-mask': {
    use: (page) => roll(page, 1100, 60),
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await expect.poll(() => scrolled(page)).toBeGreaterThan(300);
      await expect(page.getByText('nobody awake to count them')).toHaveCSS('opacity', '1');
    },
  },
  dial: {
    async use(page) {
      const { x, y, box } = await middle(page.getByRole('slider'));
      const reach = box.width * 0.36;
      await page.mouse.move(x - reach, y);
      await page.mouse.down();
      for (let i = 0; i <= 30; i++) {
        const angle = Math.PI + (i / 30) * 2.6;
        await page.mouse.move(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
        await pause(page, 14);
      }
      await page.mouse.up();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(page.getByRole('slider', { name: 'Tempering oven' })).toHaveAttribute('aria-valuetext', '237 °C');
      await page.keyboard.press('End');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '330');
    },
  },
  volume: {
    async use(page) {
      const { x, y } = await middle(page.getByRole('slider'));
      await drag(page, { x, y }, { x, y: y - 260 }, 22);
      await pause(page, 300);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('PageDown');
      await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '52');
      await page.keyboard.press('End');
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '100');
    },
  },
  'snap-carousel': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('group', { name: 'Tools by temper' }));
      await drag(page, { x: x + 120, y }, { x: x - 130, y }, 7);
      await pause(page, 500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('group', { name: '4 of 5' })).toBeVisible();
      await page.keyboard.press('Home');
      await expect(page.getByRole('group', { name: '1 of 5' })).toBeVisible();
    },
  },
  'coupled-carousel': {
    async use(page) {
      const { x, y, box } = await middle(page.getByRole('group'));
      await drag(page, { x: x - box.width / 4, y: y + 130 }, { x: x - box.width / 4, y: y - 160 }, 9);
      await pause(page, 700);
      await drag(page, { x: x + box.width / 4, y: y - 120 }, { x: x + box.width / 4, y: y + 120 }, 9);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('status')).toHaveText('K, Kilo, 3 of 7');
      await page.keyboard.press('End');
      await expect(page.getByRole('status')).toHaveText('X, X-ray, 7 of 7');
    },
  },
  'draggable-ticker': {
    async use(page) {
      const { x, y } = await middle(page.getByRole('group'));
      await drag(page, { x: x - 200, y }, { x: x + 260, y }, 8);
      await pause(page, 900);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('group', { name: 'High water this morning' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: 'Run' })).toHaveAttribute('aria-pressed', 'true');
    },
  },
  'endless-grid': {
    async use(page) {
      const tray = await middle(page.getByRole('group'));
      await drag(page, { x: tray.x + 220, y: tray.y + 90 }, { x: tray.x - 260, y: tray.y - 60 }, 10);
      await pause(page, 500);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('group', { name: 'A tray of wooden type' })).toBeFocused();
      const middleCell = () => page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)!.closest<HTMLElement>('.endless-cell')!.dataset.column);
      expect(await middleCell()).toBe('0');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect.poll(middleCell).toBe('2');
    },
  },
  'zoom-into-detail': {
    async use(page) {
      await page.getByRole('button', { name: 'Balance' }).click();
      await pause(page, 1500);
      await page.getByRole('button', { name: 'What the repairer scratched' }).click();
      await pause(page, 1900);
    },
    async keys(page) {
      const wide = () => page.locator('.zoom-view svg').evaluate((svg) => Number(svg.getAttribute('viewBox')!.split(' ')[2]));
      await page.keyboard.press('Tab');
      await page.keyboard.press('+');
      await expect.poll(wide).toBeLessThan(600);
      await page.keyboard.press('Escape');
      await expect.poll(wide).toBeGreaterThan(899);
    },
  },
  sphere: {
    async use(page) {
      const ball = await middle(page.getByRole('group'));
      await drag(page, { x: ball.x - 90, y: ball.y + 40 }, { x: ball.x + 120, y: ball.y - 50 }, 9);
      await pause(page, 700);
      const front = await page.evaluate(() => {
        const tiles = [...document.querySelectorAll<HTMLElement>('.sphere-tile')].sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex));
        const box = tiles[2]!.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      await page.mouse.click(front.x, front.y);
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.sphere-tile[data-chosen]')).toBeFocused();
      await expect(page.getByRole('status')).toHaveText(/, \d+p$/);
      await page.keyboard.press('Escape');
      await expect(page.locator('.sphere-tile[data-chosen]')).toHaveCount(0);
    },
  },
  'weight-by-distance': {
    async use(page) {
      const { box } = await middle(page.locator('.weight'));
      await page.mouse.move(box.x - 60, box.y + box.height * 0.2);
      for (let i = 0; i <= 40; i++) {
        await page.mouse.move(box.x + (box.width * i) / 40, box.y + box.height * (0.2 + 0.6 * (i / 40)));
        await pause(page, 16);
      }
    },
    async keys(page) {
      await expect(page.getByRole('heading', { name: 'Heavier the nearer you come' })).toBeVisible();
    },
  },
  'parting-text': {
    async use(page) {
      const { box } = await middle(page.locator('.parting'));
      for (let i = 0; i <= 44; i++) {
        await page.mouse.move(box.x + box.width * (0.1 + (0.75 * i) / 44), box.y + box.height * (0.25 + 0.45 * Math.sin(i / 14)));
        await pause(page, 16);
      }
    },
    async keys(page) {
      await expect(page.getByRole('paragraph')).toContainText('I light the lamp an hour early and keep the kettle on.');
    },
  },
  'snap-to-target': {
    async use(page) {
      const spots: [number, number][] = [];
      for (const name of ['Workshop', 'Talk', 'Ring', 'Open the gate']) {
        const spot = await middle(page.getByRole('button', { name, exact: true }));
        spots.push([spot.x + 8, spot.y + 6]);
      }
      const { box } = await middle(page.getByRole('group'));
      await page.mouse.move(box.x + 6, box.y + 6);
      for (const spot of spots) {
        await glide(page, [spot], 14);
        await pause(page, 240);
      }
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: 'Workshop' })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.snapping-cursor')).toHaveAttribute('data-held', '');
    },
  },
  'dissolve-and-reform': {
    async use(page) {
      await page.getByRole('button', { name: 'Throw it away' }).click();
      await pause(page, 1500);
      await page.getByRole('button', { name: 'Bring it back' }).click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Bring it back' })).toBeFocused();
      await expect(page.locator('[inert] article')).toHaveCount(1);
      await page.keyboard.press('Enter');
      await expect(page.locator('[inert] article')).toHaveCount(0);
    },
  },
  'words-in-filings': {
    use: (page) => page.getByRole('button').click({ position: { x: 20, y: 20 } }),
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Let go' })).toBeFocused();
    },
  },
  filings: {
    async use(page) {
      const pole = await middle(page.getByRole('button').first());
      await drag(page, pole, { x: pole.x + 260, y: pole.y + 130 }, 26);
      await pause(page, 300);
      await page.getByRole('button').nth(1).click();
    },
    async keys(page) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'North pole, 28% across, 40% down' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: /^South pole, 3\d% across, 40% down/ })).toBeFocused();
    },
  },
  'polarity-switch': {
    use: (page) => page.getByRole('switch').click(),
    async keys(page) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(page.getByRole('switch')).toBeChecked();
    },
  },
};
