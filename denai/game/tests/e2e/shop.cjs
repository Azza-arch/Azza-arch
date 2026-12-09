// Kedai: the parent gate (hold 3 s), "Bayaran belum dibuka" outside test mode (nothing granted), test mode grants and
// equips, the character and trail reach the player, and DENAI Penuh stops the energy drain.
// Usage: node tests/e2e/shop.cjs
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

  // test mode (local host + ?kedai=uji)
  await p.goto(url + '?kedai=uji'); await p.click('[data-act=shop]'); await p.waitForSelector('[data-act=shop-test]');
  await buy('watak-kuning', 1000); ok(!!(await p.$('[data-gate]')) && (await stored()) === null, 'a short press does not pass the parent gate');
  await hold(3300); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  let s = await stored(); ok(s && s.owned.includes('watak-kuning') && s.skin === 'watak-kuning', 'holding 3 s buys and wears the character', JSON.stringify(s));
  await buy('jejak-bintang'); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  await p.click('[data-act=wear][data-item=watak-hijau]'); s = await stored();
  ok(s.skin === 'watak-hijau' && s.trail === 'jejak-bintang' && s.owned.includes('watak-kuning'), 'switching back to the free character keeps what was bought', JSON.stringify(s));
  await p.click('[data-act=wear][data-item=watak-kuning]');
  await buy('penuh'); await p.waitForSelector('[data-shop-notice]'); await p.click('[data-act=shop-ok]');
  ok(!!(await p.$('[data-item=penuh] [data-state=owned]')), 'DENAI Penuh shows as owned');
  await p.click('[data-act=back]'); await p.waitForSelector('[data-act=play]');
  ok(/tanpa had/.test(await p.textContent('[data-act=energy]')), 'title: unlimited energy with the pass');

  // in the game
  await p.evaluate(() => localStorage.setItem('denai.energy.v1', JSON.stringify({ units: 0, at: Date.now(), correct: 0 })));
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__arena && window.__arena.missions, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  const g = await p.evaluate(() => { const a = window.__arena, P = a.player; return { who: P.who, frame: P.spr.frame.name, trail: !!P.trail, pass: a.pass, inf: a.registry.get('energy') === Infinity, dlg: !!document.querySelector('[data-energy]') }; });
  ok(g.who === 'yellow' && /^character_yellow_/.test(g.frame) && g.trail, 'the player is the yellow character and has the trail', JSON.stringify(g));
  ok(g.pass && g.inf && !g.dlg, 'pass: empty stored energy does not stop the game; the HUD shows it as unlimited');
  await p.evaluate(() => { window.__arena.player.b.setVelocityY(-900); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__arena.player.trail.getAliveParticleCount() > 0), 'the trail shows while jumping');
  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
