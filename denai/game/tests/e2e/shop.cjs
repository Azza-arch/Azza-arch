// Kedai: characters and trails cost permata (no money, no parent gate; too few permata buys nothing), DENAI Penuh goes
// through the parent gate (hold 3 s), "Bayaran belum dibuka" outside test mode (nothing granted), test mode grants the
// pass, the character and trail reach the player, DENAI Penuh stops the energy drain, and finishing a level adds permata.
// Usage: node tests/e2e/shop.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const KEY = 'denai.shop.v1';

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const hold = async ms => { const q = await (await p.$('[data-act=gate-hold]')).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
  const buy = async (id, ms = 3300) => { await p.click(`[data-act=buy][data-item=${id}]`); await p.waitForSelector('[data-gate]'); await hold(ms); };
  const stored = () => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), KEY);

  // live behaviour: payment closed, nothing granted
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('[data-act=shop]'); await p.waitForSelector('[data-screen=shop]');
  ok(!(await p.$('[data-act=shop-test]')), 'no test banner without ?kedai=uji');
  ok(/Beli RM14\.90/.test(await p.textContent('[data-item=penuh]')), 'DENAI Penuh costs RM14.90 once');
  await buy('penuh'); await p.waitForSelector('[data-shop-notice]');
  ok(/Bayaran belum dibuka/.test(await p.textContent('[data-shop-notice]')) && (await stored()) === null, 'outside test mode: "Bayaran belum dibuka" and nothing is granted');
  await p.click('[data-act=shop-ok]');

  // permata: cosmetics only, no parent gate
  const setGems = async n => { await p.evaluate(([k, n]) => { const s = JSON.parse(localStorage.getItem(k) || '{}'); s.gems = n; localStorage.setItem(k, JSON.stringify(s)); }, [KEY, n]);
    await p.click('[data-act=back]'); await p.click('[data-act=shop]'); await p.waitForSelector('[data-screen=shop]'); };
  ok((await p.$$('[data-act=buy-gems][data-item^=watak]')).length === 0 && !!(await p.$('[data-act=wear][data-item=watak-kuning]')), 'Pakej A: every character is free to wear, no permata price');
  ok(!(await p.$('[data-act=buy][data-item=jejak-api]')) && /50/.test(await p.textContent('[data-act=buy-gems][data-item=jejak-api]')), 'trails show a permata price, not ringgit');
  await setGems(20); ok((await p.getAttribute('[data-wallet]', 'data-wallet')) === '20', 'the wallet shows the stored permata');
  await p.click('[data-act=buy-gems][data-item=jejak-api]'); await p.waitForSelector('[data-shop-notice]');
  ok(/belum cukup/.test(await p.textContent('[data-shop-notice]')) && !(await p.$('[data-gate]')) && !(await stored()).owned, 'too few permata: nothing bought, no parent gate', JSON.stringify(await stored()));
  await p.click('[data-act=shop-ok]');
  await setGems(100); await p.click('[data-act=buy-gems][data-item=jejak-api]'); await p.waitForSelector('[data-shop-confirm]');
  ok(!(await p.$('[data-gate]')), 'a permata purchase asks to confirm, not the parent gate');
  await p.click('[data-act=gems-ok]'); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  let s = await stored(); ok(s && s.owned.includes('jejak-api') && s.trail === 'jejak-api' && s.gems === 50, 'confirming buys and wears the trail for 50 permata', JSON.stringify(s));
  await p.click('[data-act=buy-gems][data-item=jejak-bintang]'); await p.click('[data-act=gems-ok]'); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  await p.click('[data-act=wear][data-item=watak-kuning]'); s = await stored();
  ok(s.skin === 'watak-kuning' && s.trail === 'jejak-bintang' && s.owned.includes('jejak-api') && s.gems === 20, 'wearing a free character keeps what was bought', JSON.stringify(s));

  // test mode (local host + ?kedai=uji): DENAI Penuh through the parent gate
  await p.goto(url + '?kedai=uji'); await p.click('[data-act=shop]'); await p.waitForSelector('[data-act=shop-test]');
  await buy('penuh', 1000); ok(!!(await p.$('[data-gate]')) && !(await stored()).owned.includes('penuh'), 'a short press does not pass the parent gate');
  await hold(3300); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  ok(!!(await p.$('[data-item=penuh] [data-state=owned]')), 'DENAI Penuh shows as owned');
  await p.click('[data-act=back]'); await p.waitForSelector('[data-act=play]');
  ok(/tanpa had/.test(await p.textContent('[data-act=energy]')), 'title: unlimited energy with the pass');

  // in the game
  await p.evaluate(() => localStorage.setItem('denai.energy.v1', JSON.stringify({ units: 0, at: Date.now(), correct: 0 })));
  await enterGame(p); await p.waitForFunction(() => window.__arena && window.__arena.missions, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  const g = await p.evaluate(() => { const a = window.__arena, P = a.player; return { who: P.who, frame: P.spr.frame.name, trail: !!P.trail, pass: a.pass, inf: a.registry.get('energy') === Infinity, dlg: !!document.querySelector('[data-energy]') }; });
  ok(g.who === 'yellow' && /^character_yellow_/.test(g.frame) && g.trail, 'the player is the yellow character and has the trail', JSON.stringify(g));
  ok(g.pass && g.inf && !g.dlg, 'pass: empty stored energy does not stop the game; the HUD shows it as unlimited');
  await p.evaluate(() => { window.__arena.player.b.setVelocityY(-900); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__arena.player.trail.getAliveParticleCount() > 0), 'the trail shows while jumping');
  const before = (await stored()).gems;
  await p.evaluate(() => { const a = window.__arena; a.registry.set('gems', 3); a.complete(); }); await p.waitForSelector('[data-res-earn]', { timeout: 10000 });
  const after = (await stored()).gems, shown = await p.getAttribute('[data-res-earn]', 'data-res-earn');
  ok(after - before === Number(shown) && Number(shown) >= 3, 'finishing a level adds the collected gems to the wallet and says so', `${before} -> ${after}, shown +${shown}`);
  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
