// Screenshots for the owner's visual acceptance at 360x740, 812x375 and 1280x800 (P1 Spec §1.4). Usage: node tests/e2e/shots.cjs OUTDIR
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const OUT = process.argv[2] || '.';
const VIEWS = [['phone-landscape-844x390', { width: 844, height: 390 }, true], ['phone-landscape-812x375', { width: 812, height: 375 }, true], ['desktop-1280x800', { width: 1280, height: 800 }, false]];
(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  for (const [name, viewport, touch] of VIEWS) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: 2, isMobile: touch, hasTouch: touch }); const page = await ctx.newPage();
    await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.reload();
    await page.waitForSelector('[data-act=play]', { timeout: 30000 }); await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/${name}-1-title.png` });
    await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 30000 }); await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/${name}-2-grove.png` });
    await page.evaluate(() => { const a = window.__arena; a.switch1.hit(1, -1, 'blast'); });   // open the gate question directly (screenshot only)
    await page.waitForSelector('.dialog--q', { timeout: 10000 }); await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${name}-3-question.png` });
    await page.click('.dialog--q .answer[data-opt="2"]'); await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${name}-4-feedback.png` });
    await ctx.close();
  }
  await b.close(); srv.close(); console.log('shots written to', OUT);
})();
