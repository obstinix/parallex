import { chromium, type Page } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import sharp from 'sharp';
import { arrangementOf, sizeOf } from '../src/catalogue/arrange.ts';
import type { Recorded } from '../src/stage/runtime.ts';
import { acts } from '../tests/e2e/acts.ts';

const root = join(import.meta.dirname, '..');
const kinds: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const asked = process.argv.slice(2);
const registry = JSON.parse(await readFile(join(root, 'public/r/registry.json'), 'utf8')) as { items: { name: string }[] };
const ids = registry.items.map((item) => item.name).filter((id) => !asked.length || asked.includes(id));

const server = createServer(async (request, response) => {
  const path = new URL(request.url!, 'http://local').pathname;
  try {
    const file = await readFile(join(root, 'public', path));
    response.writeHead(200, { 'content-type': kinds[extname(path)] ?? 'application/octet-stream' }).end(file);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const address = `http://localhost:${(server.address() as { port: number }).port}`;

const local = !process.env.CI;
const browser = await chromium.launch({
  ...(local && { channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] }),
});
await mkdir(join(root, 'public/stills'), { recursive: true });

async function open(id: string, view: 'wide' | 'phone') {
  const { boxed } = arrangementOf(id);
  const page = await browser.newPage({ viewport: sizeOf(id, view), deviceScaleFactor: 1.5 });
  await page.goto(`${address}/stage/${id}/react.html${boxed ? '' : '?bare'}`);
  await page.waitForFunction(() => document.documentElement.dataset.ready !== undefined);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return page;
}

const lengthOf = (take: Recorded[]) => (take.at(-1)?.at ?? 0) + 900;

async function film(id: string, view: 'wide' | 'phone') {
  const page = await open(id, view);
  await page.evaluate(() => void window.stage.film(true));
  page.setDefaultTimeout(6000);
  await acts[id]!.use(page);
  const take = await page.evaluate(() => window.stage.film(false));
  await page.close();
  return take;
}

async function pose(page: Page, id: string, take: Recorded[]) {
  const { moment } = arrangementOf(id);
  if (!take.length) {
    await page.evaluate((share) => window.stage.scrub(share), moment);
    await page.waitForTimeout(700);
    return;
  }
  await page.evaluate(([events, until]) => window.stage.perform(events, until), [take, moment * lengthOf(take)] as const);
  await page.evaluate(() => window.stage.endAct());
}

async function make(id: string, view: 'wide' | 'phone') {
  const take = arrangementOf(id).scrolls ? [] : await film(id, view);
  if (take.length) {
    const rests = (index: number) => take[index + 1]?.type !== 'pointermove' || take[index + 1]!.at - take[index]!.at > 60;
    const slim = take.filter((event, index) => event.type !== 'pointermove' || rests(index) || index % 2 === 0);
    await writeFile(join(root, `public/stills/${id}.${view}.json`), JSON.stringify(slim));
  }
  for (const ground of ['day', 'night'] as const) {
    const page = await open(id, view);
    await page.evaluate((to) => window.stage.ground(to), ground);
    await page.waitForTimeout(900);
    await pose(page, id, take);
    const picture = await page.screenshot({ omitBackground: true });
    await sharp(picture).webp({ quality: 76, alphaQuality: 90 }).toFile(join(root, `public/stills/${id}.${view}.${ground}.webp`));
    await page.close();
  }
}

const jobs = ids.flatMap((id) => (['wide', 'phone'] as const).map((view) => ({ id, view })));
await Promise.all(
  Array.from({ length: Number(process.env.WORKERS ?? 6) }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      try {
        await make(job.id, job.view);
      } catch (error) {
        process.exitCode = 1;
        process.stderr.write(`${job.id}, ${job.view}: ${(error as Error).message.split('\n')[0]}\n`);
      }
    }
  }),
);
await browser.close();
server.close();
process.stdout.write(`${ids.length} pieces pictured\n`);
