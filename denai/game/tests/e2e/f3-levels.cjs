// Fasa 3 Denai: World 1's eight levels. Door 1 on the meadow opens a room with a door per level; level 1 is open, the rest
// locked; finishing a level shows its results card, saves its stars and opens the next; every level loads without errors.
// Usage: node tests/e2e/f3-levels.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const room = () => p.waitForFunction(() => window.__dunia && window.__dunia.room === 0 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = n => p.waitForFunction(n => window.__arena && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, n, { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));

  await p.goto(url); await ev(() => localStorage.clear()); await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 });
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);

  // the room
  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'fresh save: level 1 open, 2-8 locked');
  ok(/Tahap 1/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')) && !!(await p.$('[data-act=masuk]')), 'the player starts at level 1 with a Main button');
  ok(/Pinggir Hutan/.test(await ev(() => document.querySelector('.dunia-room')?.textContent || '')), 'the bar names the world');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room.png` });
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2))); await p.waitForTimeout(600);
  ok(await ev(() => window.__dunia.scene.isActive() && !(window.__arena && window.__arena.scene.isActive())), 'a locked level does not start');

  // play level 1 and finish it
  await p.click('[data-act=masuk]'); await level(1); await p.waitForTimeout(800);
  ok(/Tahap 1/.test(await ev(() => document.body.textContent)), 'level 1 starts and names itself');
  await ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); });
  await p.waitForSelector('[data-results]', { timeout: 10000 }); await p.waitForTimeout(600);
  const res = await ev(() => document.querySelector('[data-results]').textContent.replace(/\s+/g, ' '));
  ok(/TAHAP 1/i.test(res) && /Tahap 2 kini terbuka/.test(res), 'results card: level 1 done, level 2 now open', res.slice(0, 120));
  ok(!!(await p.$('[data-act=res-next]')), 'results card offers the next level');
  if (shotDir) await p.screenshot({ path: `${shotDir}/results.png` });
  const s1 = await store(); ok(s1.lv && s1.lv[0] && s1.lv[0][1] >= 1, 'level 1 stars saved', JSON.stringify(s1.lv));

  // Peta tahap: back to the room, level 2 now open
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(600);
  ok(await ev(() => window.__dunia.lvStates.slice(0, 3).join()) === 'done,open,locked', 'back in the room: level 1 done, level 2 open', await ev(() => window.__dunia.lvStates.join()));
  ok(Math.abs(await ev(() => window.__dunia.player.b.center.x - window.__dunia.map.STATIONS.find(s => s.level === 1).x)) < 120, 'the player stands at the level just played');

  // every level loads and can be finished, going on with the results card's "Tahap N" button; the last opens world 2
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2)));
  for (let n = 2; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, w: a.lay.w }; });
    ok(info.exit && info.gems >= 3, `level ${n} loads with its exit and gems`, JSON.stringify(info));
    if (shotDir) await p.screenshot({ path: `${shotDir}/l${n}.png` });
    await ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); });
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 10000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[0]).length === 8 && s8.done.includes(0), 'all eight levels finished: world 1 done', JSON.stringify(s8));
  ok(!(await p.$('[data-act=res-next]')), 'no next level after level 8');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
