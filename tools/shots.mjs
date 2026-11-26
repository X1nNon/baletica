// Скриншоты для проверки глазами: node tools/shots.mjs [папка=artifacts] [часть имени, например mobile]
// Сервер должен быть запущен. Playwright: из проекта, иначе из D:/Clode/Lendingi/kroshka, браузер Edge.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const local = path.join(here, '..', 'node_modules', '@playwright', 'test');
const require = createRequire(existsSync(local) ? path.join(here, '..', 'package.json') : 'D:/Clode/Lendingi/kroshka/package.json');
const { chromium } = require('@playwright/test');

const URL = process.env.QA_URL || 'http://127.0.0.1:4196/';
const out = process.argv[2] || 'artifacts';
const only = process.argv[3];
const shots = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'tablet-900', width: 900, height: 1100 },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
  { name: 'dark-1440', width: 1440, height: 900, scheme: 'dark' },
  { name: 'dark-390', width: 390, height: 844, mobile: true, scheme: 'dark' },
].filter((s) => !only || s.name.includes(only));

const browser = await chromium.launch({ channel: 'msedge' });
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, colorScheme: s.scheme || 'light', reducedMotion: 'reduce', deviceScaleFactor: 1, isMobile: !!s.mobile, hasTouch: !!s.mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, `${s.name}-top.png`) });
  await page.screenshot({ path: path.join(out, `${s.name}-full.png`), fullPage: true });
  console.log(s.name, errors.length ? 'ОШИБКИ: ' + errors.join(' | ') : 'ok', 'высота', await page.evaluate(() => document.body.scrollHeight));
  await ctx.close();
}
await browser.close();
