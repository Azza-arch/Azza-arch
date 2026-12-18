// Draws the trailer's text cards (cards.html) as transparent PNG frames at 60 fps: the animation is paused and
// stepped to each frame's time, so every frame is exact. Usage: node trailer/render-cards.cjs <out dir> [card ids…]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('../tests/e2e/server.cjs');
const OUT = process.argv[2], IDS = process.argv.slice(3);
const ALL = ['pemain', 'seorang', 'kacau', 'end', 'split', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'];

(async () => {
  const srv = await start(8766);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +(process.env.RW || 1920), height: +(process.env.RH || 1080) } });   // RW=1080 RH=1920 for the reels' logo
  // the DENAI mark lives outside the game folder the test server serves
  await page.route('**/img/logo/mark.svg', r => r.fulfill({ path: path.join(__dirname, '..', '..', 'img', 'logo', 'mark.svg'), contentType: 'image/svg+xml' }));
  for (const id of IDS.length ? IDS : ALL) {
    await page.goto(`http://127.0.0.1:8766/trailer/cards.html?card=${id}`);
    await page.evaluate(() => document.fonts.ready);
    const ms = await page.evaluate(() => window.CARD_MS), n = Math.ceil(ms / 1000 * 60);
    const dir = path.join(OUT, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    // frames after the last pop-in are all the same: draw until 1.6 s, then copy
    let last = null;
    for (let i = 0; i < n; i++) {
      const file = path.join(dir, `${String(i).padStart(5, '0')}.png`);
      if (i > 96 && last && !id.startsWith('r')) { fs.copyFileSync(last, file); continue; }
      await page.evaluate((t) => window.seek(t), i * 1000 / 60);
      await page.screenshot({ path: file, omitBackground: true });   // transparent except the split backdrop
      last = file;
    }
    console.log(id, n, 'frames');
  }
  await browser.close(); srv.close && srv.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
