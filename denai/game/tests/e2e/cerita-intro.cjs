// DENAI lore, scene 1 "Jatuh dari langit": the intro plays once after the first Main (it ends in play in Dunia 1 Tahap 1 by the
// kampung house), Langkau (button, Enter) skips it, "Tonton cerita" on the title replays it and returns to the title, reduced
// motion still plays it, and denai.dunia.v1 is never written by it. Automated browsers skip it unless ?cerita=intro, so the
// "plays once" check runs with navigator.webdriver hidden.
// Usage: node tests/e2e/cerita-intro.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const page = async (human, vp = { width: 1280, height: 720 }) => {
    const ctx = await b.newContext({ viewport: vp });
    if (human) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(url); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('denai.shop.v1', JSON.stringify({ v: 1, picked: true })); }); return p;
  };
  const ev = (p, f, a) => p.evaluate(f, a);
  const playing = p => p.waitForFunction(() => window.__cerita && window.__cerita.scene === 'intro' && !window.__cerita.done && window.__arena && window.__arena.cut, null, { timeout: 40000 });
  const ended = p => p.waitForFunction(() => window.__cerita && window.__cerita.done, null, { timeout: 60000 });
  const inPlay = p => ev(p, () => !!window.__arena && !window.__arena.cut && window.__arena.scene.isActive() && window.__game.scene.isActive('HUD') && window.__arena.player.spr.visible && window.__arena.world === 0 && window.__arena.level.n === 1);
  const stored = p => ev(p, () => JSON.parse(localStorage.getItem('denai.cerita.v1') || 'null'));

  // 1. a player (not a test robot): the first Main plays the intro, the whole way, then the level is in play by the house
  {
    const p = await page(true); await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
    await p.click('[data-act=play]'); await playing(p);
    ok(true, 'first Main: the intro plays');
    ok(await ev(p, () => !window.__game.scene.isActive('HUD') && !window.__arena.player.spr.visible), 'during the intro: no HUD, the player is part of the scene');
    ok(!!(await p.$('#cerita-skip[data-act=langkau]')) && (await ev(p, () => (document.getElementById('cerita-skip').textContent || '').trim())) === '', 'a Langkau button, icon only (no words)');
    ok(await ev(p, () => !window.__arena.requestPause()), 'Escape / pause does nothing during the intro');
    const e0 = await ev(p, () => JSON.parse(localStorage.getItem('denai.energy.v1') || 'null'));
    if (shotDir) { await p.waitForTimeout(2500); await p.screenshot({ path: `${shotDir}/intro-a.png` }); }
    await ended(p);
    ok(await ev(p, () => window.__cerita.skipped) === false, 'it ran to its end');
    ok(await inPlay(p), 'it ends in play: Dunia 1 Tahap 1, HUD on, the player visible');
    ok(Math.abs((await ev(p, () => window.__arena.player.b.center.x)) - 214) < 60, 'the player stands by the kampung house (by the crash)', await ev(p, () => Math.round(window.__arena.player.b.center.x)));
    ok(!(await p.$('#cerita-skip')), 'the Langkau button is gone');
    ok((await stored(p)).seen.intro === true, 'denai.cerita.v1 remembers it');
    ok(await ev(p, () => localStorage.getItem('denai.dunia.v1')) === null, 'the intro writes nothing to denai.dunia.v1');
    ok(JSON.stringify(e0) === JSON.stringify(await ev(p, () => JSON.parse(localStorage.getItem('denai.energy.v1') || 'null'))) || e0 === null, 'no energy used during the intro');
    ok(await ev(p, () => !!window.__arena.farTowerObj && window.__arena.farTowerObj.list.length > 10), 'Menara Trigo stands on the horizon of Dunia 1 Tahap 1');
    if (shotDir) await p.screenshot({ path: `${shotDir}/intro-end.png` });
    // played once: back to the title, Main now opens the Dunia meadow
    await ev(p, () => { window.__arena.leaveToTitle(); }); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
    await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive(), null, { timeout: 30000 });
    ok(await ev(p, () => !(window.__arena && window.__arena.cut)) && (await ev(p, () => window.__cerita.done)), 'second Main: no intro, straight to the Dunia meadow');
    await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 }); await p.click('[data-act=play]');
    await p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive(), null, { timeout: 30000 });
    ok(await ev(p, () => !window.__cerita), 'after a reload too: no intro');
    await p.context().close();
  }

  // 2. a test robot: Main goes to the meadow as before (existing tests unchanged)
  {
    const p = await page(false); await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 }); await p.click('[data-act=play]');
    await p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive(), null, { timeout: 30000 });
    ok(await ev(p, () => !window.__cerita), 'automated browser: Main opens the meadow, no intro');
    await p.context().close();
  }

  // 3. Langkau: Enter skips, and so does the button; both end in play
  {
    const p = await page(false); await p.goto(url + '?cerita=intro'); await playing(p); await p.waitForTimeout(800);
    await p.keyboard.press('Enter'); await ended(p);
    ok(await ev(p, () => window.__cerita.skipped) === true && await inPlay(p), 'Enter skips the intro into play');
    ok((await stored(p)).seen.intro === true, 'a skipped intro counts as seen');
    await ev(p, () => window.DENAI_CERITA.play('intro')); await playing(p); await p.waitForTimeout(500);
    await p.click('#cerita-skip'); await ended(p);
    ok(await ev(p, () => window.__cerita.skipped) === true && await inPlay(p), 'the Langkau button skips the intro into play (DENAI_CERITA.play)');
    await p.context().close();
  }

  // 4. Tonton cerita (title): replays the intro and goes back to the title
  {
    const p = await page(false); await p.evaluate(() => localStorage.setItem('denai.cerita.v1', JSON.stringify({ v: 1, seen: { intro: true }, cantum: [], pos: 0 })));
    await p.reload(); await p.waitForSelector('[data-act=cerita]', { timeout: 30000 });
    ok(/Tonton cerita/.test(await p.textContent('[data-act=cerita]')), 'the title has "Tonton cerita"');
    await p.click('[data-act=cerita]'); await playing(p); ok(true, 'Tonton cerita plays the intro again');
    await p.waitForTimeout(600); await p.keyboard.press('Space');
    await p.waitForSelector('.screen--splash [data-act=play]', { timeout: 30000 });
    ok(true, 'skipping the replay goes back to the title');
    await p.context().close();
  }

  // 5. reduced motion (?rm=1) and a phone: the intro still plays to its end, then play
  {
    const p = await page(false, { width: 844, height: 390 }); await p.goto(url + '?cerita=intro&rm=1'); await playing(p);
    await ended(p); ok(await ev(p, () => window.__cerita.skipped) === false && await inPlay(p), 'reduced motion, phone landscape: plays to its end, then play');
    if (shotDir) await p.screenshot({ path: `${shotDir}/intro-rm-phone.png` });
    await p.context().close();
  }

  ok(errors.length === 0, 'no page errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
