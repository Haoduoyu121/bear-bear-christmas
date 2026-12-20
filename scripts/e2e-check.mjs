import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = path.resolve('dist');
const OUT = path.resolve('screenshots');
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  const safeRel = path.normalize(urlPath).replace(/^([/\\])+/, '');
  let file = path.join(ROOT, safeRel === '' ? 'index.html' : safeRel);
  if (!file.startsWith(ROOT)) {
    response.writeHead(403);
    response.end('forbidden');
    return;
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) file = path.join(ROOT, 'index.html');
    fs.readFile(file, (readErr, data) => {
      if (readErr) {
        response.writeHead(404);
        response.end('not found');
        return;
      }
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
  args: ['--hide-scrollbars', '--disable-gpu', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  locale: 'zh-CN',
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});
const page = await context.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (error) => pageErrors.push(String(error)));
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});

const wait = (ms) => page.waitForTimeout(ms);
async function shot(name, fullPage = false) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log('  screenshot', name);
}
async function dismissToasts() {
  for (let i = 0; i < 8; i += 1) {
    const toast = page.locator('.collect-toast').first();
    if ((await toast.count()) === 0) break;
    await toast.click({ force: true }).catch(() => undefined);
    await wait(80);
  }
}
async function checkLayout(label) {
  const info = await page.evaluate(() => {
    const scrollables = Array.from(document.querySelectorAll('.town-screen, .subpage, .splash-screen, .intro-screen, .final-screen'));
    return {
      docWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      scrollables: scrollables.map((el) => ({
        cls: el.className,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      })),
    };
  });
  assert.ok(info.docWidth <= info.innerWidth + 1, `${label}: document has horizontal overflow (${info.docWidth} > ${info.innerWidth})`);
  console.log('  layout OK', label);
}
async function auditHorizontal(label) {
  const info = await page.evaluate(() => {
    const inner = window.innerWidth;
    const doc = document.documentElement;
    const body = document.body;
    const startX = window.scrollX;
    window.scrollTo(999, window.scrollY);
    const movedX = window.scrollX;
    window.scrollTo(startX, window.scrollY);
    const screens = Array.from(document.querySelectorAll('.screen')).map((el) => ({
      cls: String(el.className).slice(0, 70),
      sw: el.scrollWidth,
      cw: el.clientWidth,
      sl: el.scrollLeft,
    }));
    const overflowing = screens.filter((screen) => screen.sw > screen.cw + 1);
    return {
      inner,
      docSW: doc.scrollWidth,
      bodySW: body.scrollWidth,
      movedX,
      visualWidth: window.visualViewport ? Math.round(window.visualViewport.width) : null,
      overflowing,
    };
  });
  console.log('  audit', label, JSON.stringify(info));
  assert.ok(info.docSW <= info.inner + 1, `${label}: document can scroll horizontally (${info.docSW} > ${info.inner})`);
  assert.ok(info.bodySW <= info.inner + 1, `${label}: body can scroll horizontally (${info.bodySW} > ${info.inner})`);
  assert.equal(info.movedX, 0, `${label}: window should not move horizontally`);
  assert.deepEqual(
    info.overflowing,
    [],
    `${label}: a screen has hidden horizontal overflow (${info.overflowing
      .map((screen) => `${screen.cls}: ${screen.sw} > ${screen.cw}`)
      .join('; ')})`,
  );
}

async function checkImages(label) {
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.getAttribute('src') && (!img.complete || img.naturalWidth === 0))
      .map((img) => img.getAttribute('src')),
  );
  assert.deepEqual(broken, [], `${label}: broken images: ${broken.join(', ')}`);
}
async function typePin(digits) {
  for (const digit of digits) {
    await page.getByTestId(`pin-key-${digit}`).click();
  }
  await page.getByTestId('pin-submit').click();
}
async function passSplashWithPassword() {
  await page.locator('.splash-screen').waitFor();
  await typePin('20241225');
  await page.locator('.intro-screen').waitFor({ timeout: 15000 });
}
async function enterTownFromIntro(skip = true) {
  if (skip) {
    await page.getByTestId('intro-skip').click();
  }
  await page.getByTestId('intro-open-gift').click();
  await page.locator('.town-screen').waitFor();
  await wait(450);
}
async function openBuilding(id) {
  const label = page.getByTestId(`building-label-${id}`);
  await label.scrollIntoViewIfNeeded();
  await label.click();
  await page.locator('[data-testid="welcome-overlay"]').waitFor();
  await page.getByTestId('welcome-enter').waitFor({ state: 'visible', timeout: 6000 });
}
async function enterBuilding() {
  await page.getByTestId('welcome-enter').click();
  await page.locator('.subpage').waitFor();
  await wait(500);
}
async function backToTown() {
  await page.getByTestId('back-to-town').click();
  await page.locator('.town-screen').waitFor();
  await wait(450);
}
async function resetTownScroll() {
  await page.locator('.town-screen').evaluate((el) => {
    el.scrollTop = 0;
  });
}
async function scrollTownToBottom() {
  await page.locator('.town-screen').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await wait(400);
}

try {
  await page.goto(target, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(600);

  console.log('1. Splash');
  await checkLayout('splash');
  await auditHorizontal('splash');
  await shot('01-splash-mobile');
  const music = page.getByTestId('music-toggle');
  assert.equal(await music.getAttribute('aria-pressed'), 'true');
  await music.click();
  assert.equal(await music.getAttribute('aria-pressed'), 'false');
  await music.click();
  assert.equal(await music.getAttribute('aria-pressed'), 'true');

  await typePin('12345678');
  await page.locator('.splash-message.is-error').waitFor();
  assert.match(await page.locator('.splash-message.is-error').innerText(), /TRY AGAIN, LITTLE BEAR!/);
  await shot('02-splash-wrong');
  await wait(950);
  assert.equal(await page.locator('.pin-slot.is-filled').count(), 0);

  await typePin('20241225');
  await page.locator('.splash-success').waitFor();
  await shot('03-splash-success');

  console.log('2. Intro');
  await page.locator('.intro-screen').waitFor({ timeout: 15000 });
  await wait(2100);
  await shot('04-intro-lights');
  await page.locator('.intro-screen.is-titled').waitFor({ timeout: 7000 });
  await wait(300);
  await shot('05-intro-title');
  await page.locator('.intro-screen.is-ready').waitFor({ timeout: 6000 });
  await wait(250);
  await shot('06-intro-ready');
  await checkLayout('intro');
  await enterTownFromIntro(false);

  console.log('3. Town');
  await page.locator('.town-stage').waitFor();
  assert.equal(await page.locator('.town-building__hit').count(), 6);
  assert.deepEqual(
    await page.locator('.town-building__label').allInnerTexts(),
    ['鼻孔鸡森林入口', '熊熊小屋', '熊熊新闻社', '熊熊甜品屋', '礼物商店', '星星邮局'],
  );
  const labelStyle = await page.locator('.town-building__label').first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { background: style.backgroundColor, textShadow: style.textShadow, color: style.color };
  });
  console.log('  label style:', JSON.stringify(labelStyle));
  assert.equal(labelStyle.background, 'rgba(0, 0, 0, 0)', 'building labels should not have a black background');
  assert.ok(labelStyle.textShadow && labelStyle.textShadow !== 'none', 'building labels should use text outline');
  assert.match(labelStyle.textShadow, /rgb\(/, 'building labels should have a colored outline');
  await checkLayout('town');
  await auditHorizontal('town');
  await checkImages('town');
  await shot('07-town-mobile');
  await scrollTownToBottom();
  await shot('08-town-tail-locked');
  await resetTownScroll();
  await wait(250);

  console.log('4. Welcome overlay: gift shop');
  await page.getByTestId('building-label-gift-shop').click();
  await page.locator('[data-testid="welcome-overlay"]').waitFor();
  await wait(650);
  await shot('09-welcome-door');
  await page.getByTestId('welcome-enter').waitFor({ state: 'visible', timeout: 6000 });
  await wait(200);
  await auditHorizontal('welcome-dialog');
  await shot('10-welcome-dialog');
  await enterBuilding();

  console.log('5. Gift shop');
  await page.locator('.subpage--gift').waitFor();
  await checkLayout('gift shop');
  await auditHorizontal('gift-initial');
  await shot('11-gift-initial');
  await page.getByTestId('gift-paper-forest').click();
  await page.getByTestId('gift-next').click();
  await page.getByTestId('gift-ribbon-red').click();
  await page.getByTestId('gift-next').click();
  await page.getByTestId('gift-sticker-wreath').click();
  await page.getByTestId('gift-finish').click();
  await page.locator('.gift-result').waitFor();
  await page.locator('[data-testid="toast-gift-wrapped"]').waitFor({ timeout: 2500 });
  await auditHorizontal('gift-result');
  await shot('12-gift-result');
  await dismissToasts();
  await backToTown();

  console.log('6. Bear bakery');
  await openBuilding('bear-bakery');
  await enterBuilding();
  await page.locator('.subpage--bakery').waitFor();
  await page.getByTestId('cocoa-milk-whole').click();
  await page.getByTestId('cocoa-cocoa-classic').click();
  await page.getByTestId('cocoa-marshmallow-three').click();
  await page.getByTestId('cocoa-cream-yes').click();
  await page.getByTestId('cocoa-decor-star').click();
  const creamColor = await page.getByTestId('cocoa-cream-yes').evaluate((el) => getComputedStyle(el).color);
  console.log('  selected chip color:', creamColor);
  await checkImages('bakery');
  await page.locator('.subpage').evaluate((el) => {
    el.scrollTop = 0;
  });
  await wait(300);
  await shot('13-cocoa-top');
  await auditHorizontal('bakery-selected');
  await page.locator('.subpage').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await wait(300);
  await shot('13b-cocoa-recipe');
  await page.getByTestId('cocoa-finish').click();
  await page.locator('.cocoa-result').waitFor();
  await page.locator('[data-testid="toast-cocoa"]').waitFor({ timeout: 2500 });
  await shot('14-cocoa-result');
  await dismissToasts();
  await backToTown();

  console.log('7. Chicken forest');
  await openBuilding('chicken-forest');
  await enterBuilding();
  await page.locator('.subpage--forest').waitFor();
  await checkLayout('forest');
  await auditHorizontal('forest-ready');
  await shot('15-forest-ready');
  await page.getByTestId('forest-start').click();
  await page.locator('.forest-scene--playing').waitFor();
  await wait(350);
  const beforeTimer = Number(await page.getByTestId('forest-timer').innerText());
  await page.locator('.forest-spot:not([data-prop="chicken"])').first().click();
  await wait(250);
  const afterTimer = Number(await page.getByTestId('forest-timer').innerText());
  assert.ok(afterTimer <= beforeTimer - 1, `forest penalty should reduce the timer (${beforeTimer} -> ${afterTimer})`);
  await page.locator('.forest-spot[data-prop="chicken"]').click();
  await page.locator('.forest-overlay__card--won').waitFor();
  await page.locator('[data-testid="toast-chicken"]').waitFor({ timeout: 2500 });
  await wait(350);
  await auditHorizontal('forest-won');
  await shot('16-forest-won');
  await dismissToasts();

  // 失败文案：再开一局，用 10 次错误点击快速耗尽 20 秒
  await page.getByTestId('forest-retry').click();
  await page.locator('.forest-scene--playing').waitFor();
  let lost = false;
  for (let i = 0; i < 12; i += 1) {
    if (await page.locator('.forest-overlay__card--lost').count()) {
      lost = true;
      break;
    }
    const wrong = page.locator('.forest-spot:not([data-prop="chicken"])').first();
    if (await wrong.isEnabled().catch(() => false)) {
      await wrong.click().catch(() => undefined);
    }
    await wait(520);
  }
  await page.locator('.forest-overlay__card--lost').waitFor({ timeout: 5000 });
  assert.equal(await page.getByTestId('forest-fail-text').innerText(), '你甚至追不上鸡。');
  await shot('17-forest-fail');
  await backToTown();

  console.log('8. Bear house');
  await openBuilding('bear-house');
  await enterBuilding();
  await page.locator('.subpage--house').waitFor();
  await page.getByTestId('house-pajamas-candy').click();
  await page.getByTestId('house-quilt-red').click();
  await page.getByTestId('house-pillow-star').click();
  const pajamaColor = await page.getByTestId('house-pajamas-candy').evaluate((el) => getComputedStyle(el).color);
  console.log('  selected pajama chip color:', pajamaColor);
  await checkImages('bear house');
  await page.locator('.subpage').evaluate((el) => {
    el.scrollTop = 0;
  });
  await wait(300);
  await shot('18-house-top');
  await auditHorizontal('house-selected');
  await page.locator('.subpage').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await wait(300);
  await shot('18b-house-ready');
  await page.getByTestId('house-goodnight').click();
  await page.locator('.goodnight-result').waitFor();
  await page.locator('[data-testid="toast-goodnight"]').waitFor({ timeout: 2500 });
  await shot('19-house-goodnight');
  await dismissToasts();
  await backToTown();

  console.log('9. Star post office');
  await openBuilding('star-post-office');
  await enterBuilding();
  await page.locator('.subpage--post').waitFor();
  await shot('20-post-empty');
  await page.getByTestId('post-letter-2024').click();
  await page.locator('[data-testid="post-letter-sheet"]').waitFor();
  await page.getByTestId('post-letter-2025').click();
  await page.getByTestId('post-letter-2026').click();
  await wait(300);
  assert.equal(await page.locator('[data-testid="post-stamp-stamp-dec25"]').getAttribute('class'), 'post-stamp is-unlocked');
  assert.equal(await page.locator('.post-stamp.is-unlocked').count(), 3);
  const postText = await page.locator('.subpage').innerText();
  for (const forbidden of [
    '这句话来自你提供的',
    '这三句话来自',
    '你提供的「21 岁生日礼物」',
    '「初识贴子」截图',
  ]) {
    assert.ok(!postText.includes(forbidden), `post office should not show credit text: ${forbidden}`);
  }
  await checkImages('post office');
  await auditHorizontal('post-letters');
  await shot('21-post-letters');
  await dismissToasts();
  await backToTown();

  console.log('10. Bear Times');
  await openBuilding('bear-times');
  await enterBuilding();
  await page.locator('.subpage--news').waitFor();
  await checkLayout('news');
  await auditHorizontal('news');
  await checkImages('news');
  await shot('22-news-newspaper');
  await page.getByTestId('clip-headline').click();
  await page.locator('[data-testid="toast-headline-3000"]').waitFor({ timeout: 2500 });
  assert.ok(await page.getByTestId('clip-headline').isDisabled());
  await dismissToasts();

  // 晚安对话：先确认发送方 / 接收方已左右对调，再点几下、看原图、读到最后
  await page.getByTestId('archive-tab-goodnight').click();
  await page.getByTestId('chat-player-goodnight').waitFor();
  assert.equal(await page.locator('.chat-phone__people strong').innerText(), '人 × 好朋熊');
  await page.getByTestId('chat-stage-goodnight').click();
  await page.getByTestId('chat-next-goodnight').click();
  await page.getByTestId('chat-next-goodnight').click();
  await wait(350);
  const firstChatRow = page.locator('[data-testid="chat-player-goodnight"] .chat-row').first();
  assert.match(await firstChatRow.getAttribute('class'), /chat-row--right/);
  assert.equal(await firstChatRow.getAttribute('data-original-side'), 'left');
  assert.match(await firstChatRow.innerText(), /熊就这样爬进熊的被窝/);
  assert.ok(
    (await page.locator('[data-testid="chat-player-goodnight"] .chat-row--left[data-original-side="right"]').count()) > 0,
    'original right-side messages should now be displayed on the left',
  );
  await auditHorizontal('chat-goodnight');
  await shot('23-chat-goodnight');
  await page.getByTestId('chat-original-goodnight').click();
  await page.locator('.lightbox-modal').waitFor();
  await page.locator('.lightbox-figure img').first().waitFor({ state: 'visible' });
  await wait(350);
  await auditHorizontal('chat-original');
  assert.equal(await page.locator('.lightbox-sub').count(), 0);
  assert.equal(await page.locator('.lightbox-footnote').count(), 0);
  await shot('24-chat-original');
  await page.locator('.lightbox-head .icon-close').click();
  await page.locator('.lightbox-modal').waitFor({ state: 'hidden' });
  for (let i = 0; i < 20; i += 1) {
    const next = page.getByTestId('chat-next-goodnight');
    if ((await next.count()) === 0) break;
    await next.click();
    await wait(110);
  }
  await page.locator('[data-testid="chat-player-goodnight"] .chat-reward').waitFor();
  await page.locator('[data-testid="toast-quote-lullaby"]').waitFor({ timeout: 2500 });
  await wait(250);
  await shot('25-chat-complete');
  await dismissToasts();

  async function finishStory(storyId, rewardId) {
    await page.getByTestId(`archive-tab-${storyId}`).click();
    await page.getByTestId(`chat-player-${storyId}`).waitFor();
    for (let i = 0; i < 20; i += 1) {
      const next = page.getByTestId(`chat-next-${storyId}`);
      if ((await next.count()) === 0) break;
      await next.click();
      await wait(110);
    }
    await page.locator(`[data-testid="chat-player-${storyId}"] .chat-reward`).waitFor();
    await page.locator(`[data-testid="toast-${rewardId}"]`).waitFor({ timeout: 2500 });
    await dismissToasts();
  }
  await finishStory('comfort', 'quote-comfort');
  await finishStory('anniversary', 'quote-gift');
  await finishStory('firstmeet', 'quote-firstmeet');

  await page.getByTestId('archive-tab-birthday').click();
  await page.locator('.birthday-record').waitFor();
  await page.locator('.birthday-record__figure img').evaluate((img) => img.decode().catch(() => undefined));
  await wait(350);
  const birthdayText = await page.locator('.subpage').innerText();
  for (const forbidden of [
    '这段文字来自照片里的原帖',
    '真实记录 · 原帖照片',
    '由原始聊天截图逐句整理',
    '未重绘',
  ]) {
    assert.ok(!birthdayText.includes(forbidden), `news page should not show credit text: ${forbidden}`);
  }
  assert.equal(await page.locator('.birthday-record__figure figcaption').count(), 0);
  await auditHorizontal('birthday-record');
  await checkImages('birthday record');
  await shot('26-birthday-record');
  await backToTown();

  console.log('11. Final gift');
  await scrollTownToBottom();
  assert.ok(await page.locator('.final-cta.is-open').count(), 'final gift CTA should be unlocked');
  assert.match(await page.getByTestId('open-final-gift').innerText(), /打开最后一份礼物/);
  await shot('27-town-tail-open');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bear-bear-christmas:v1')));
  assert.equal(saved.visited.length, 6);
  assert.equal(saved.collected.length, 12);
  await page.getByTestId('open-final-gift').click();
  await page.locator('.final-screen').waitFor();
  await wait(900);
  await checkLayout('final gift');
  await auditHorizontal('final-gift');
  await shot('28-final-gift');
  await page.getByTestId('final-gift').click();
  await page.getByTestId('final-envelope').waitFor({ timeout: 4000 });
  await wait(350);
  await shot('29-final-envelope');
  await page.getByTestId('final-envelope').click();
  await page.locator('.letter-modal').waitFor({ timeout: 4000 });
  await wait(300);
  const typingStart = await page.locator('.letter-sheet').evaluate((sheet) => ({
    revealAll: sheet.classList.contains('is-reveal-all'),
    total: sheet.querySelectorAll('.typed-char').length,
    hidden: Array.from(sheet.querySelectorAll('.typed-char')).filter((el) => getComputedStyle(el).opacity !== '1').length,
  }));
  console.log('  letter typing start:', JSON.stringify(typingStart));
  assert.equal(typingStart.revealAll, false);
  assert.ok(typingStart.total > 100, 'the letter should be split into many typed characters');
  assert.ok(
    typingStart.hidden >= typingStart.total - 3,
    `typewriter should start hidden (only ${typingStart.total - typingStart.hidden} of ${typingStart.total} shown)`,
  );
  await wait(800);
  const typingProgress = await page.locator('.letter-sheet').evaluate((sheet) => {
    const chars = Array.from(sheet.querySelectorAll('.typed-char'));
    return {
      total: chars.length,
      hidden: chars.filter((el) => getComputedStyle(el).opacity !== '1').length,
    };
  });
  console.log('  letter typing progress:', JSON.stringify(typingProgress));
  assert.ok(typingProgress.hidden < typingStart.hidden, 'some characters should have appeared by now');
  assert.ok(typingProgress.hidden > 0, 'not all characters should appear at once');
  assert.ok(await page.getByTestId('letter-reveal-all').isVisible());
  await auditHorizontal('final-letter-typing');
  await shot('30a-final-letter-typing');

  const letterText = await page.locator('[data-testid="final-letter"]').innerText();
  assert.match(letterText, /To好朋熊/);
  assert.match(letterText, /爱你的人/);
  assert.match(letterText, /两只熊的故事开始了/);
  assert.match(letterText, /故事还在继续/);
  assert.match(letterText, /熊，谢谢你一直在这里/);

  await page.getByTestId('letter-reveal-all').click();
  await wait(180);
  const typingEnd = await page.locator('.letter-sheet').evaluate((sheet) => ({
    revealAll: sheet.classList.contains('is-reveal-all'),
    hidden: Array.from(sheet.querySelectorAll('.typed-char')).filter((el) => getComputedStyle(el).opacity !== '1').length,
  }));
  assert.equal(typingEnd.revealAll, true);
  assert.equal(typingEnd.hidden, 0);
  assert.equal(await page.getByTestId('letter-reveal-all').count(), 0);
  await shot('30-final-letter-top');
  await page.locator('.letter-scroll').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await wait(350);
  await shot('31-final-letter-bottom');
  await dismissToasts();
  await page.getByTestId('close-letter').click();
  await page.locator('.letter-modal').waitFor({ state: 'hidden' });
  await wait(350);
  const savedAfterLetter = await page.evaluate(() => JSON.parse(localStorage.getItem('bear-bear-christmas:v1')));
  assert.equal(savedAfterLetter.collected.length, 13);
  await page.getByTestId('final-back').click();
  await page.locator('.town-screen').waitFor();
  await wait(450);

  console.log('12. Persistence');
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(400);
  await passSplashWithPassword();
  await enterTownFromIntro(true);
  const pillText = await page.getByTestId('collection-pill').innerText();
  assert.match(pillText, /13/);
  await page.getByTestId('collection-pill').click();
  await page.locator('.collection-modal').waitFor();
  await wait(350);
  assert.equal(await page.locator('.collection-card.is-unlocked').count(), 13);
  await auditHorizontal('collection-drawer');
  await shot('32-collection-drawer');
  await page.locator('.collection-modal .icon-close').click();
  await page.locator('.collection-modal').waitFor({ state: 'hidden' });

  console.log('13. Console / page errors');
  assert.deepEqual(pageErrors, [], `page errors: ${pageErrors.join('\n')}`);
  assert.deepEqual(consoleErrors, [], `console errors: ${consoleErrors.join('\n')}`);

  console.log('MOBILE FLOW PASSED');
  await page.close();
} finally {
  await browser.close();
  server.close();
}
