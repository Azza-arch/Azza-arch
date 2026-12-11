// P2 screenshots for the owner's visual review: worked example, prerequisite label, Guardian fight, results card, later sections.
// Objects are reached by placing the player (teleport); this is for looking, not a gameplay test. Usage: node tests/e2e/shots-p2.cjs OUTDIR
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const OUT = process.argv[2] || '.';
const VIEWS = [['phone-landscape-812x375', { width: 812, height: 375 }, true], ['desktop-1280x800', { width: 1280, height: 800 }, false], ['phone-portrait-360x740', { width: 360, height: 740 }, true]];

(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  for (const [name, viewport, touch] of VIEWS) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: 2, isMobile: touch, hasTouch: touch }); const page = await ctx.newPage();
    const ev = (fn, a) => page.evaluate(fn, a), shot = async n => page.screenshot({ path: `${OUT}/${name}-${n}.png` });
    const put = (x, y) => ev(([x, y]) => { const P = window.__arena.player; P.hp = 8; P.b.reset(x, y); P.b.setVelocity(0, 0); }, [x, y]);
    await page.goto(url); await ev(() => localStorage.clear()); await page.reload();
    await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 60000 }); await page.waitForTimeout(1000);
    // worked example: miss the gate question twice on one skill (re-arm the switch; test-only)
    const missOnce = async () => {
      await ev(() => { const s = window.__arena.switch1; s.lit = false; s.hit(1, 1, 'blast'); });
      await page.waitForSelector('[data-worked], .dialog--q', { timeout: 10000 });
      if (await page.$('[data-worked]')) return true;
      for (let k = 0; k < 4 && !(await page.$('.dialog--q [data-act=next]')); k++) { const el = await page.$('.dialog--q .answer:not([aria-disabled="true"]):not([data-state])'); if (el) await el.click(); }
      await page.click('.dialog--q [data-act=next]'); await page.waitForFunction(() => !document.querySelector('.dialog--q')); return false;
    };
    for (let i = 0; i < 4; i++) if (await missOnce()) break;
    if (await page.$('[data-worked]')) { await page.waitForTimeout(300); await shot('6-worked-example'); await page.click('[data-act=worked-ok]'); await page.waitForSelector('.dialog--q'); }
    for (let k = 0; k < 4 && !(await page.$('.dialog--q [data-act=next]')); k++) { const el = await page.$('.dialog--q .answer:not([aria-disabled="true"]):not([data-state])'); if (el) await el.click(); }
    if (await page.$('.dialog--q [data-act=next]')) { await page.click('.dialog--q [data-act=next]'); await page.waitForFunction(() => !document.querySelector('.dialog--q')); }
    // prerequisite label (3rd miss on the same skill, when it has one)
    await ev(() => { const s = window.__arena.switch1; s.lit = false; s.hit(1, 1, 'blast'); }); await page.waitForSelector('.dialog--q'); await page.waitForTimeout(300); await shot('7-next-question');
    for (let k = 0; k < 4 && !(await page.$('.dialog--q [data-act=next]')); k++) { const el = await page.$('.dialog--q .answer:not([aria-disabled="true"]):not([data-state])'); if (el) await el.click(); }
    await page.click('.dialog--q [data-act=next]'); await page.waitForFunction(() => !document.querySelector('.dialog--q'));
    // later sections
    for (const [x, y, n] of [[3600, 340, '8-s2-timed-spikes'], [6000, -200, '9-s3-canopy'], [8900, 340, '10-s4-shrine']]) { await put(x, y); await page.waitForTimeout(1800); await shot(n); }
    // Guardian: keys, gate, question (answered by clicking options until done), fight view
    await ev(() => { const a = window.__arena; a.registry.set('runeA', true); a.registry.set('runeB', true); a.runeItems.A.take(); a.runeItems.B.take(); a.gate3.open(true); });
    await put(10232, 360); await page.waitForFunction(() => window.__arena.bossGate.isOpen, null, { timeout: 8000 });
    await put(10500, 360); await page.waitForSelector('.dialog--q', { timeout: 10000 });
    for (let k = 0; k < 4 && !(await page.$('.dialog--q [data-act=next]')); k++) { const el = await page.$('.dialog--q .answer:not([aria-disabled="true"]):not([data-state])'); if (el) await el.click(); }
    await page.click('.dialog--q [data-act=next]'); await page.waitForFunction(() => window.__arena.boss.engaged, null, { timeout: 8000 });
    await ev(() => { const P = window.__arena.player; P.invulnUntil = window.__arena.time.now + 1e6; });
    await page.waitForFunction(() => window.__arena.boss.state === 'TELEGRAPH', null, { timeout: 20000 }).catch(() => null); await shot('11-guardian-telegraph');
    await page.waitForFunction(() => window.__arena.boss.exposed, null, { timeout: 20000 }).catch(() => null); await shot('12-guardian-exposed');
    const t0 = Date.now(); while (Date.now() - t0 < 200000) { const d = await ev(() => { const g = window.__arena.boss; window.__arena.player.hp = 8; if (g.exposed) g.hit(3, 1, 'melee'); return g.defeated; }); if (d) break; await page.waitForTimeout(250); }
    await page.waitForFunction(() => !window.__arena.exit.locked, null, { timeout: 10000 }).catch(() => null); await page.waitForTimeout(600); await shot('13-grove-restored');
    await put(10620, 360); await page.waitForSelector('[data-results]', { timeout: 10000 }).catch(() => null); await page.waitForTimeout(900); await shot('14-results');
    await ctx.close();
  }
  await b.close(); srv.close(); console.log('P2 shots written to', OUT);
})();
