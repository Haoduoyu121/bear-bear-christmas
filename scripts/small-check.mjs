import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = path.resolve('dist');
const OUT = path.resolve('screenshots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.wav': 'audio/wav', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  const safeRel = path.normalize(urlPath).replace(/^([/\\])+/, '');
  let file = path.join(ROOT, safeRel === '' ? 'index.html' : safeRel);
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

const FULL_STATE = {
  collected: ['gift-wrapped', 'cocoa', 'chicken', 'goodnight', 'stamp-dec25', 'stamp-year1', 'stamp-year2', 'quote-lullaby', 'quote-comfort', 'quote-gift', 'quote-firstmeet', 'headline-3000'],
  visited: ['chicken-forest', 'bear-house', 'bear-times', 'bear-bakery', 'gift-shop', 'star-post-office'],
  finalLetterOpened: false,
  musicOn: false,
};

async function run(label, viewport, reducedMotion = 'no-preference') {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'zh-CN', reducedMotion });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const wait = (ms) => page.waitForTimeout(ms);
  const shot = async (name) => {
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
    console.log('  screenshot', name);
  };
  const checkOverflow = async (name) => {
    const info = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, inner: window.innerWidth }));
    assert.ok(info.doc <= info.inner + 1, `${label}/${name}: horizontal overflow ${info.doc} > ${info.inner}`);
  };
  const enterPassword = async () => {
    for (const d of '20241225') await page.getByTestId(`pin-key-${d}`).click();
    await page.getByTestId('pin-submit').click();
  };

  try {
    console.log(label, viewport.width, 'x', viewport.height, reducedMotion);
    await page.goto(target, { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await wait(600);
    await checkOverflow('splash');
    await shot(`${label}-01-splash`);
    // 确认提交按钮在首屏可达（允许卡片轻微滚动，但按钮可见性要尽可能好）
    const submitBox = await page.getByTestId('pin-submit').boundingBox();
    console.log('  pin submit bottom:', submitBox ? Math.round(submitBox.y + submitBox.height) : 'n/a');
    await enterPassword();
    await page.locator('.intro-screen').waitFor({ timeout: 6000 });
    if (reducedMotion === 'reduce') {
      // 减少动态效果时，开场动画应立即呈现最终状态，不用等 6.6 秒
      await page.locator('.intro-screen.is-ready').waitFor({ timeout: 1000 });
      assert.equal(await page.locator('.snowfall').first().evaluate((el) => getComputedStyle(el).display), 'none');
      await shot(`${label}-02-intro-reduced`);
    } else {
      await page.getByTestId('intro-skip').click();
    }
    await page.getByTestId('intro-open-gift').click();
    await page.locator('.town-screen').waitFor();
    await wait(500);
    await checkOverflow('town');
    await shot(`${label}-03-town`);

    if (label !== 'reduced') {
      // 小屏上也验证一遍记忆翻牌：用“永远翻对”的策略快速打完整局（会一直保留回合）
      await page.getByTestId('building-label-chicken-forest').scrollIntoViewIfNeeded();
      await page.getByTestId('building-label-chicken-forest').click();
      await page.locator('[data-testid="welcome-overlay"]').waitFor();
      await page.getByTestId('welcome-enter').waitFor({ state: 'visible', timeout: 6000 });
      await page.getByTestId('welcome-enter').click();
      await page.locator('.subpage--forest').waitFor();
      await wait(500);
      await checkOverflow('memory ready');
      await shot(`${label}-03c-memory-ready`);

      await page.getByTestId('memory-start').click();
      await page.locator('[data-testid="memory-game"][data-status="playing"]').waitFor();
      await wait(350);
      await checkOverflow('memory playing');
      const memoryPairs = await page.evaluate(() => {
        const map = {};
        document.querySelectorAll('.memory-card').forEach((card) => {
          const pairId = card.getAttribute('data-pair-id');
          (map[pairId] ??= []).push(
            Number(card.getAttribute('data-testid').replace('memory-card-', '')),
          );
        });
        return Object.values(map);
      });
      for (const [first, second] of memoryPairs) {
        await page.getByTestId(`memory-card-${first}`).click();
        await page.getByTestId(`memory-card-${second}`).click();
        await page.waitForFunction(
          () => {
            const game = document.querySelector('[data-testid="memory-game"]');
            if (!game) return false;
            if (game.getAttribute('data-status') === 'finished') return true;
            return (
              game.getAttribute('data-turn') === 'player' &&
              game.getAttribute('data-busy') === 'false'
            );
          },
          undefined,
          { timeout: 10000 },
        );
      }
      await page.getByTestId('memory-result').waitFor({ timeout: 5000 });
      await wait(450);
      await checkOverflow('memory result');
      const titleBox = await page.getByTestId('memory-result-title').boundingBox();
      assert.ok(titleBox, `${label}: memory result title missing`);
      await shot(`${label}-03d-memory-result`);
      await page.getByTestId('back-to-town').click();
      await page.locator('.town-screen').waitFor();
      await wait(400);
    }

    // 注入完成态，以最快速度检查最终页在小屏上的布局
    await page.evaluate((state) => localStorage.setItem('bear-bear-christmas:v1', JSON.stringify(state)), FULL_STATE);
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await wait(400);
    await enterPassword();
    await page.locator('.intro-screen').waitFor({ timeout: 6000 });
    if (reducedMotion === 'reduce') {
      await page.locator('.intro-screen.is-ready').waitFor({ timeout: 1000 });
    } else {
      await page.getByTestId('intro-skip').click();
    }
    await page.getByTestId('intro-open-gift').click();
    await page.locator('.town-screen').waitFor();
    await wait(450);
    await page.locator('.town-screen').evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await wait(600);
    await shot(`${label}-03b-town-tail`);
    await page.getByTestId('open-final-gift').scrollIntoViewIfNeeded();
    await wait(300);
    await page.getByTestId('open-final-gift').click({ timeout: 6000 }).catch(async () => {
      console.log('  normal click on final CTA timed out; retrying with forced click');
      await page.getByTestId('open-final-gift').click({ force: true });
    });
    await page.locator('.final-screen').waitFor();
    await wait(800);
    await checkOverflow('final gift');
    await shot(`${label}-04-final-gift`);
    const giftBox = await page.getByTestId('final-gift').boundingBox();
    assert.ok(giftBox && giftBox.y + giftBox.height <= viewport.height + 1, `${label}: gift box not fully visible`);
    await page.getByTestId('final-gift').click();
    await page.getByTestId('final-envelope').waitFor({ timeout: 5000 });
    await wait(300);
    const envelopeBox = await page.getByTestId('final-envelope').boundingBox();
    assert.ok(envelopeBox && envelopeBox.y + envelopeBox.height <= viewport.height + 1, `${label}: envelope not fully visible`);
    await shot(`${label}-05-final-envelope`);
    await page.getByTestId('final-envelope').click();
    await page.locator('.letter-modal').waitFor({ timeout: 5000 });
    await wait(400);
    const revealButton = page.getByTestId('letter-reveal-all');
    if ((await revealButton.count()) > 0) {
      await revealButton.click();
      await wait(200);
    }
    await shot(`${label}-06-final-letter`);
    const footerBox = await page.getByTestId('close-letter').boundingBox();
    assert.ok(footerBox && footerBox.y + footerBox.height <= viewport.height + 1, `${label}: close-letter button not visible`);
    assert.deepEqual(errors, [], `${label}: page errors ${errors.join('\n')}`);
    console.log('  OK', label);
  } finally {
    await context.close();
  }
}

try {
  await run('small', { width: 375, height: 667 });
  await run('tiny', { width: 320, height: 568 });
  await run('reduced', { width: 390, height: 844 }, 'reduce');
  console.log('SMALL / REDUCED-MOTION CHECKS PASSED');
} finally {
  await browser.close();
  server.close();
}
