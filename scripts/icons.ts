/** Renders the PNG icons from assets/logo. Run it after changing the logo: node scripts/icons.ts */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL }), page = await browser.newPage(), mark = readFileSync('assets/logo/parallex-light.svg', 'utf8');
for (const size of [32, 180, 512]) {
  const pad = size > 32 ? '19%' : '3px';
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{box-sizing:border-box;margin:0}body{padding:${pad};background:#00b140}svg{display:block;width:100%}</style>${mark}`);
  await page.screenshot({ path: `public/icon-${size}.png` });
}
await browser.close();
