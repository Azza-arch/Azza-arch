// Fasa A: Misi harian in the browser, on a fixed day (18 Jan 2027: "Jawab 5 soalan", "Tamatkan 2 tahap", "3 bintang dalam satu tahap").
// The meadow board lists today's missions with their progress; a right answer, a stomp and a finished level count through the game's
// own hooks; a mission finishing shows a toast in play; the results card names the missions the level finished and the permata go to
// the Kedai wallet; back on the meadow the board says 3/3.
// Usage: node tests/e2e/f4-harian.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));
const DAY = '2027-01-18';

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.clock.install({ time: new Date(DAY + 'T10:00:00') }); await ctx.clock.resume();
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const harian = () => ev(() => JSON.parse(localStorage.getItem('denai.harian.v1') || 'null'));
  const wallet = () => ev(() => (JSON.parse(localStorage.getItem('denai.shop.v1') || '{}').gems) || 0);
  const toast = () => ev(() => window.__arena.scene.get('HUD').toast.text || '');

  await p.goto(url); await ev(() => localStorage.clear());
  await ev(DAY => localStorage.setItem('denai.harian.v1', JSON.stringify({ date: DAY, c: { betul: 4, tahap: 1 }, done: [], bonus: false })), DAY);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(600);

  // the board on the meadow
  await ev(() => { const d = window.__dunia, s = d.map.STATIONS.find(s => s.id === 'misi'); d.player.b.reset(s.x, d.map.groundY(s.x) - 60); });
  await p.waitForSelector('.dunia-prompt[data-station=misi] .dunia-misi li', { timeout: 5000 }); await p.waitForTimeout(400);
  const lines = await ev(() => [...document.querySelectorAll('.dunia-misi li')].map(li => li.textContent));
  ok(lines.length === 3 && /Jawab 5 soalan.*\(4\/5\)/.test(lines[0]) && /Tamatkan 2 tahap.*\(1\/2\)/.test(lines[1]) && /3 bintang.*\(0\/1\)/.test(lines[2]), 'the board lists today\'s three missions with their progress', lines.join(' | '));
  ok(!(await p.$('.dunia-prompt[data-station=misi] [data-act=masuk]')), 'nothing to enter at the board');
  if (shotDir) await p.screenshot({ path: `${shotDir}/harian-papan.png` });

  // Dunia 1, level 1
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.zone === 0)));
  await p.waitForFunction(() => window.__dunia && window.__dunia.room === 0 && window.__dunia.objs, null, { timeout: 30000 }); await p.waitForTimeout(500);
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 1)));
  await p.waitForFunction(() => window.__arena && window.__arena.level && window.__arena.scene.isActive() && window.__arena.player, null, { timeout: 30000 }); await p.waitForTimeout(1800);
  const w0 = await wallet();

  // a right answer, through the game's own Ask module: the fifth one finishes the first mission, with a toast
  await ev(async () => { const { Ask } = await import(new URL('src/learn/ask.js', location.href).href); Ask.record({ id: 'x', skill: 'NUM.RAT.OP' }, { ok: true, tries: 1 }); });
  await p.waitForTimeout(1900);   // the mission toast waits for the puzzle's own toast (1.6 s)
  const t1 = await toast(), h1 = await harian();
  ok(/Misi harian siap: Jawab 5 soalan/.test(t1) && h1.done.includes('betul5') && (await wallet()) === w0 + 5, 'the fifth right answer finishes "Jawab 5 soalan": toast and +5 permata', `${t1} · wallet ${w0} -> ${await wallet()}`);
  if (shotDir) await p.screenshot({ path: `${shotDir}/harian-toast.png` });

  // a stomp counts (the first walker, the player dropped onto it)
  const stomp = await ev(async () => {
    const a = window.__arena, w = a.enemies.find(e => e.constructor.name === 'Walker' && !e.dead), wait = ms => new Promise(r => setTimeout(r, ms));
    if (!w) return 'no walker';
    for (let i = 0; i < 20 && !w.dead; i++) { a.player.b.reset(w.b.center.x, w.b.y - 70); a.player.b.setVelocity(0, 300); await wait(120); }
    return w.dead;
  });
  await p.waitForTimeout(300);
  ok(stomp === true && (await harian()).c.pijak >= 1, 'a stomp counts towards Pijak musuh', JSON.stringify({ stomp, pijak: (await harian()).c.pijak }));

  // finish with every gem and no fall: 3 stars; that finishes "Tamatkan 2 tahap" and "3 bintang" and pays the bonus for all three
  const w1 = await wallet();
  await ev(() => { const a = window.__arena, e = a.exit; a.registry.set('gems', a.LV.gemTotal); a.registry.set('deaths', 0); a.player.b.reset(e.x, e.y - 40); });
  await p.waitForSelector('[data-results]', { timeout: 10000 }); await p.waitForTimeout(500);
  const card = await ev(() => document.querySelector('[data-res-harian]')?.textContent || '');
  const h2 = await harian(), earned = await ev(() => +(document.querySelector('[data-res-earn]')?.dataset.resEarn || 0));
  ok(/Misi harian siap/.test(card) && /Tamatkan 2 tahap/.test(card) && /3 bintang/.test(card) && /\+15 permata/.test(card), 'the results card names the two missions and +15 permata (5 + 5 + bonus 5)', card);
  ok(h2.done.length === 3 && h2.bonus && (await wallet()) === w1 + 15 + earned, 'all three done, bonus paid once, permata in the wallet with the level\'s own', JSON.stringify({ h2, w1, now: await wallet(), earned }));
  if (shotDir) await p.screenshot({ path: `${shotDir}/harian-results.png` });

  // the board on the meadow now says 3/3
  await p.click('[data-act=res-path]');
  await p.waitForFunction(() => window.__dunia && window.__dunia.room === 0 && window.__dunia.objs, null, { timeout: 30000 }); await p.waitForTimeout(400);
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.kind === 'back')));
  await p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.objs && window.__dunia.objs.misi, null, { timeout: 30000 }); await p.waitForTimeout(500);
  await ev(() => { const d = window.__dunia, s = d.map.STATIONS.find(s => s.id === 'misi'); d.player.b.reset(s.x, d.map.groundY(s.x) - 60); });
  await p.waitForSelector('.dunia-prompt[data-station=misi] .dunia-misi li', { timeout: 5000 });
  const done = await ev(() => [...document.querySelectorAll('.dunia-misi li.is-done')].length);
  ok(done === 3, 'back on the meadow: all three ticked', String(done));
  if (shotDir) await p.screenshot({ path: `${shotDir}/harian-siap.png` });

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
