import { expect, type Page } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Meta } from '../../components/meta.ts';

export const root = join(import.meta.dirname, '../..');

type Registry = { items: { name: string }[] };

export const ids = (JSON.parse(readFileSync(join(root, 'public/r/registry.json'), 'utf8')) as Registry).items.map((item) => item.name);

const metas = await Promise.all(
  globSync('components/*/*/meta.ts', { cwd: root }).map(async (file) => ((await import(pathToFileURL(join(root, file)).href)) as { meta: Meta }).meta),
);

export const pieces = ids.map((id) => metas.find((meta) => meta.id === id)!);

export const forms = ['react', 'html'] as const;

export function listen(page: Page) {
  const faults: string[] = [];
  page.on('pageerror', (error) => faults.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') faults.push(`${message.text()} ${message.location().url}`);
  });
  return faults;
}

export const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

export const settled = (page: Page) => page.waitForFunction(() => document.documentElement.dataset.ready !== undefined);

export const framesAsked = (page: Page) =>
  page.evaluate(async () => {
    let asked = 0;
    const ask = window.requestAnimationFrame;
    window.requestAnimationFrame = (run) => {
      asked++;
      return ask(run);
    };
    await new Promise((resolve) => window.stage.clock.real.setTimeout(resolve, 300));
    window.requestAnimationFrame = ask;
    return asked;
  });

export const patience = process.env.CI ? 6 : 1;

export const rests = (page: Page) =>
  expect.poll(() => framesAsked(page), { timeout: 12_000 * patience, intervals: [400] }).toBe(0);

export async function turnTo(page: Page, ground: string) {
  await page.evaluate((to) => {
    if (window.stage) window.stage.ground(to as 'day' | 'night');
    else document.documentElement.dataset.ground = to;
  }, ground);
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await page.waitForFunction(() => document.getAnimations().every((each) => each.playState !== 'running' || each.effect?.getComputedTiming().iterations === Infinity));
}
