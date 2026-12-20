import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const OUT = process.env.SHOT_DIR || path.resolve('screenshots');
const ROOT = path.resolve('dist');
const TARGET = process.env.TARGET_URL || '';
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

let server;
let target = TARGET;
if (!target) {
  server = http.createServer((request, response) => {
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
  const address = server.address();
  target = `http://127.0.0.1:${address.port}/`;
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--hide-scrollbars', '--disable-gpu', '--no-sandbox'],
});

async function shot(name, viewport, fn) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  await page.goto(target, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  if (fn) await fn(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });
  await page.close();
  console.log('shot', name);
}

await shot('splash-mobile', { width: 390, height: 844 });
await shot('splash-desktop', { width: 1440, height: 900 });
await browser.close();
if (server) server.close();
