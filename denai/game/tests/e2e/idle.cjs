// P1 Spec §1.3 step 7: leave the game idle in the Grove for N minutes (default 10) and count console errors.
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const MIN = +(process.argv[2] || 10);
(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForSelector('[data-act=play]', { timeout: 20000 }); await enterGame(page);
  await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 20000 });
  const t0 = Date.now(); while (Date.now() - t0 < MIN * 60000) await page.waitForTimeout(15000);
  const alive = await page.evaluate(() => ({ t: Math.round(window.__arena.time.now / 1000), fps: Math.round(window.__game.loop.actualFps) }));
  console.log(`${MIN} min idle: ${errors.length} console errors; scene clock ${alive.t} s; fps ${alive.fps}`); errors.forEach(e => console.log('  ' + e));
  await b.close(); srv.close(); process.exit(errors.length ? 1 : 0);
})();
