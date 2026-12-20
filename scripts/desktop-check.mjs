import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = path.resolve('dist');
const OUT = path.resolve('screenshots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  const safeRel = path.normalize(urlPath).replace(/^([/\\])+/, '');
  let file = path.join(ROOT, safeRel === '' ? 'index.html' : safeRel);
  if (!file.startsWith(ROOT)) { response.writeHead(403); response.end(); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) file = path.join(ROOT, 'index.html');
    fs.readFile(file, (readErr, data) => {
      if (readErr) { response.writeHead(404); response.end(); return; }
      response.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      response.end(data);
    });
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const target = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--hide-scrollbars', '--disable-gpu', '--no-sandbox'],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
async function shot(name) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
  console.log('  screenshot', name);
}
async function pass() {
  await page.locator('.splash-screen').waitFor();
  for (const d of '20241225') await page.getByTestId(`pin-key-${d}`).click();
  await page.getByTestId('pin-submit').click();
  await page.locator('.intro-screen').waitFor({ timeout: 6000 });
  await page.getByTestId('intro-skip').click();
  await page.getByTestId('intro-open-gift').click();
  await page.locator('.town-screen').waitFor();
  await wait(500);
}
async function noOverflow(label) {
  const info = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(info.doc <= info.inner + 1, `${label}: horizontal overflow ${info.doc} > ${info.inner}`);
  console.log('  layout OK', label);
}
async function enterBuilding(id) {
  await page.getByTestId(`building-label-${id}`).click();
  await page.locator('[data-testid="welcome-overlay"]').waitFor();
  await page.getByTestId('welcome-enter').waitFor({ state: 'visible', timeout: 6000 });
  await page.getByTestId('welcome-enter').click();
  await page.locator('.subpage').waitFor();
  await wait(500);
}
async function back() {
  await page.getByTestId('back-to-town').click();
  await page.locator('.town-screen').waitFor();
  await wait(500);
}

const FULL_STATE = {
  collected: [
    'gift-wrapped', 'cocoa', 'chicken', 'goodnight',
    'stamp-dec25', 'stamp-year1', 'stamp-year2',
    'quote-lullaby', 'quote-comfort', 'quote-gift', 'quote-firstmeet',
    'headline-3000',
  ],
  visited: ['chicken-forest', 'bear-house', 'bear-times', 'bear-bakery', 'gift-shop', 'star-post-office'],
  finalLetterOpened: false,
  musicOn: true,
};

try {
  await page.goto(target, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(600);
  await shot('desktop-01-splash');
  await pass();
  await noOverflow('desktop town');
  await shot('desktop-02-town');
  await page.locator('.town-screen').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await wait(400);
  await shot('desktop-03-town-tail');
  await page.locator('.town-screen').evaluate((el) => { el.scrollTop = 0; });
  await wait(300);

  await page.getByTestId('building-label-gift-shop').click();
  await page.locator('[data-testid="welcome-overlay"]').waitFor();
  await wait(750);
  await shot('desktop-04-welcome-door');
  await page.getByTestId('welcome-enter').waitFor({ state: 'visible', timeout: 6000 });
  await wait(200);
  await shot('desktop-05-welcome-dialog');
  await page.getByTestId('welcome-enter').click();
  await page.locator('.subpage--gift').waitFor();
  await wait(550);
  await noOverflow('desktop gift');
  await shot('desktop-06-gift');
  await back();

  // 注入“已完成”的纪念状态，仅用于桌面端最终页与纪念册的视觉检查
  await page.evaluate((state) => localStorage.setItem('bear-bear-christmas:v1', JSON.stringify(state)), FULL_STATE);
  await page.reload({ waitUntil: 'load' });
  await pass();
  await page.getByTestId('collection-pill').click();
  await page.locator('.collection-modal').waitFor();
  await wait(400);
  await shot('desktop-07-collection');
  await page.locator('.collection-modal .icon-close').click();
  await page.locator('.collection-modal').waitFor({ state: 'hidden' });

  await enterBuilding('bear-times');
  await page.locator('.subpage--news').waitFor();
  await wait(350);
  await shot('desktop-08-news');
  await page.locator('.subpage').evaluate((el) => { el.scrollTop = 620; });
  await wait(350);
  await shot('desktop-09-news-archive');
  await back();

  await page.locator('.town-screen').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await wait(350);
  await shot('desktop-10-town-tail-open');
  await page.getByTestId('open-final-gift').click();
  await page.locator('.final-screen').waitFor();
  await wait(900);
  await noOverflow('desktop final');
  await shot('desktop-11-final-gift');
  await page.getByTestId('final-gift').click();
  await page.getByTestId('final-envelope').waitFor({ timeout: 4000 });
  await wait(350);
  await shot('desktop-12-final-envelope');
  await page.getByTestId('final-envelope').click();
  await page.locator('.letter-modal').waitFor({ timeout: 4000 });
  await wait(400);
  await shot('desktop-13a-letter-typing');
  const revealButton = page.getByTestId('letter-reveal-all');
  if ((await revealButton.count()) > 0) {
    await revealButton.click();
    await wait(200);
  }
  await shot('desktop-13-final-letter');
  await page.locator('.letter-scroll').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await wait(350);
  await shot('desktop-14-final-letter-end');

  assert.deepEqual(errors, [], `desktop errors: ${errors.join('\n')}`);
  console.log('DESKTOP FLOW PASSED');
} finally {
  await browser.close();
  server.close();
}
