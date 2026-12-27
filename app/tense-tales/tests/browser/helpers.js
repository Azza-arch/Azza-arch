// Shared set-up for the browser checks. They need Playwright, so they are
// not part of `node --test tests/*.test.js`; run each with plain `node`.
// PHASER=/path/to/phaser.min.js serves Phaser locally when the CDN is blocked.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

async function withGame(run) {
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (file.endsWith('/')) file += 'index.html';
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  await new Promise((resolve) => server.listen(0, resolve));
  const browser = await chromium.launch();
  const url = `http://localhost:${server.address().port}/`;
  async function open(options) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    page.problems = [];
    page.on('pageerror', (error) => page.problems.push(error.message));
    page.on('response', (r) => { if (r.status() >= 400) page.problems.push(`${r.status()} ${r.url()}`); });
    if (process.env.PHASER) {
      await page.route('**/cdn.jsdelivr.net/**', (route) => route.fulfill({ path: process.env.PHASER, contentType: 'text/javascript' }));
    }
    await page.goto(url);
    return page;
  }
  try { await run(open); } finally { await browser.close(); server.close(); }
}

module.exports = { withGame };
