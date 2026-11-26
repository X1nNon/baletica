// Проверка сайта: ошибки JS, прокрутка вбок, битые картинки, один h1, длинные тире, axe.
// Если на странице есть кнопка меню (.menu-btn), вкладки (role="tab") или плашка записи (.mbar), проверяет и их.
// Свои проверки проекта пиши в tools/qa-extra.mjs: export default async (page, row, { width, scheme }) => { ... }
// Запуск: node server.mjs, затем node tools/qa.mjs. Playwright и axe: из проекта, иначе из D:/Clode/Lendingi/kroshka.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const local = path.join(here, '..', 'node_modules', '@playwright', 'test');
const require = createRequire(existsSync(local) ? path.join(here, '..', 'package.json') : 'D:/Clode/Lendingi/kroshka/package.json');
const { chromium } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const extraFile = path.join(here, 'qa-extra.mjs');
const extra = existsSync(extraFile) ? (await import(pathToFileURL(extraFile).href)).default : null;

const URL = process.env.QA_URL || 'http://127.0.0.1:4196/';
const browser = await chromium.launch({ channel: 'msedge' });
const report = [];
for (const scheme of ['light', 'dark']) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const mobile = width < 768;
    const ctx = await browser.newContext({ viewport: { width, height: 860 }, colorScheme: scheme, reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', (r) => errors.push('failed ' + r.url()));
    await page.goto(URL, { waitUntil: 'networkidle' });
    // докрутить до конца, чтобы загрузились ленивые картинки
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState('networkidle');
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src')),
      h1: document.querySelectorAll('h1').length,
      dashes: (document.body.innerText.match(/[\u2014\u2013]/g) || []).length,
    }));
    const axe = await new AxeBuilder({ page }).analyze();
    const row = { scheme, width, errors, ...info, axe: axe.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`) };

    const full = scheme === 'light' && (width === 390 || width === 1440);
    // меню на узком экране
    const menuBtn = page.locator('.menu-btn');
    if (full && (await menuBtn.count()) && (await menuBtn.isVisible())) {
      await menuBtn.click();
      const menuId = await menuBtn.getAttribute('aria-controls');
      row.menuOpen = await page.evaluate((id) => !document.getElementById(id)?.hidden, menuId);
      await page.keyboard.press('Escape');
      row.menuEsc = await page.evaluate((id) => document.getElementById(id)?.hidden && document.activeElement.classList.contains('menu-btn'), menuId);
    }
    // вкладки: клик и стрелка вправо
    const tabs = page.locator('[role="tab"]');
    if (full && (await tabs.count()) > 1) {
      const second = tabs.nth(1);
      await second.scrollIntoViewIfNeeded();
      await second.click();
      const panel = await second.getAttribute('aria-controls');
      row.tabClick = await page.evaluate((id) => !document.getElementById(id)?.hidden, panel);
      await page.keyboard.press('ArrowRight');
      row.tabKeys = await page.evaluate(() => document.activeElement.getAttribute('role') === 'tab' && document.activeElement.getAttribute('aria-selected') === 'true');
    }
    // плашка записи на телефоне: скрыта наверху, видна в середине, скрыта внизу
    if (full && width < 900 && (await page.locator('.mbar').count())) {
      const on = () => page.evaluate(() => document.querySelector('.mbar').classList.contains('on'));
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
      const top = await on();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.35)); await page.waitForTimeout(300);
      const mid = await on();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(300);
      const end = await on();
      row.bar = { top, mid, end, ok: !top && mid && !end };
    }
    if (extra) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await extra(page, row, { width, scheme });
    }
    report.push(row);
    await ctx.close();
  }
}
await browser.close();
for (const r of report) console.log(JSON.stringify(r));
const bad = report.filter((r) => r.errors.length || r.axe.length || r.broken.length || r.overflow > 0 || r.dashes || r.h1 !== 1);
console.log(bad.length ? `\nЕсть замечания: ${bad.length} из ${report.length}` : `\nЧисто: ${report.length} из ${report.length}`);
if (bad.length) process.exitCode = 1;
