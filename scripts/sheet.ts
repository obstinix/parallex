/**
 * Draws a contact sheet: components framed exactly as on the library wall, twelve to a picture.
 *   node scripts/sheet.ts out.png id id id ...      or out.webp
 */
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { page as compose } from '../src/core.ts';
import { library } from './library.ts';
import { frameOf } from '../src/stages.ts';

const [out, ...ids] = process.argv.slice(2);
const font = (file: string, name: string, extra = '') => `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${readFileSync(`public/fonts/${file}.woff2`, 'base64')});font-weight:100 900;${extra}}`;
const faces = `<style>${font('anybody', 'Anybody Variable', 'font-stretch:50% 150%')}${font('schibsted-grotesk', 'Schibsted Grotesk Variable')}</style>`;
const attr = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const W = 460, H = 330;
const tiles = ids.map((id) => { const c = library.find((x) => x.id === id); if (!c) throw new Error(`no ${id}`); const s = frameOf(c, library.indexOf(c)); return `<figure><div><iframe srcdoc="${attr(compose(c, s.look, faces))}" style="width:${W / s.zoom}px;height:${H / s.zoom}px;transform:scale(${s.zoom})"></iframe></div><figcaption>${c.name}</figcaption></figure>`; });
const rows = Math.ceil(ids.length / 4), browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ['--enable-gpu', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: 4 * (W + 12) + 12, height: rows * (H + 34) + 12 } });
await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:12px;display:grid;grid-template-columns:repeat(4,${W}px);gap:12px;background:#fff;font:600 13px system-ui}figure{margin:0}div{height:${H - 6}px;overflow:hidden;outline:1px solid #000}iframe{border:0;transform-origin:0 0;display:block}figcaption{height:16px;margin-top:3px}</style>${tiles.join('')}`);
await page.waitForTimeout(700);
for (const f of page.frames().slice(1)) await f.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * .32)).catch(() => undefined);
for (let i = 0; i < 10; i++) { for (const f of page.frames().slice(1)) await f.evaluate((k) => { const x = innerWidth * (.46 + k * .02), y = innerHeight * .48; (document.elementFromPoint(x, y) ?? document.body).dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse' })); }, i).catch(() => undefined); await page.waitForTimeout(60); }
for (const [i, f] of (await page.locator('iframe').all()).entries()) { const s = frameOf(library.find((x) => x.id === ids[i])!, 0); await (async () => {})(); if (!s.press || s.press === 'a' || !['open', 'press', 'focus', 'hold'].includes(s.act ?? '')) continue; const inner = await (await f.elementHandle())!.contentFrame(); await inner?.evaluate(([sel, act]) => { HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); this.style.cssText += ';position:fixed;inset:0;margin:auto;z-index:99;box-shadow:0 0 0 100vmax #0009'; }; const el = document.querySelector<HTMLElement>(sel!); if (act === 'focus' || act === 'hold') for (const t of ['pointerenter', 'mouseenter', 'focus', 'focusin', ...(act === 'hold' ? ['pointerdown'] : [])]) el?.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'mouse' })); else el?.click(); }, [s.press, s.act]).catch(() => undefined); }
await page.waitForTimeout(900);
const png = await page.screenshot({ ...(out!.endsWith('.webp') ? {} : { path: out! }) });
if (out!.endsWith('.webp')) { // smaller, for the README
  const url = await page.evaluate(async (b) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d')!.drawImage(i, 0, 0); return c.toDataURL('image/webp', .82); }, png.toString('base64'));
  writeFileSync(out!, Buffer.from(url.split(',')[1]!, 'base64'));
}
await browser.close();
