// KP2027 Tingkatan 1 geometry and data in the worlds. With worlds 1-5 done: world 4 level 5's pie-chart stones (a wrong sector
// sinks, a right one lights) and level 7's gate asks a Pengendalian data question; world 5 level 1's gate asks a Garis dan sudut
// question and level 6's triangle stones hold only on angles adding to 180°. Both new skills are loaded as Tingkatan 1 packs.
// Usage: node tests/e2e/f11-t1-kp2027.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const room = W => p.waitForFunction(W => window.__dunia && window.__dunia.room === W && window.__dunia.scene.isActive() && window.__dunia.player, W, { timeout: 30000 });
  const meadow = () => p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = (W, n) => p.waitForFunction(([W, n]) => window.__arena && window.__arena.world === W && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, [W, n], { timeout: 30000 });
  const gateSkill = () => ev(() => { const ab = Object.values(window.__arena.answers || {})[0]; return ab ? { skill: ab.it.skill, q: ab.it.q } : null; });
  const stones = () => ev(async () => {
    const a = window.__arena, S = a.stones, wait = ms => new Promise(r => setTimeout(r, ms)), deaths0 = a.registry.get('deaths') || 0;
    const bad = S.st.find(o => !o.v.ok), good = S.st.find(o => o.v.ok);
    a.player.b.reset(bad.cx, bad.pl.top - 40); await wait(300); const toastBad = a.scene.get('HUD').toast.text, sinking = bad.state;
    await wait(2600); const fell = a.player.dead || (a.registry.get('deaths') || 0) > deaths0 || a.player.b.x < bad.cx - 100;
    await wait(1800); a.player.b.reset(good.cx, good.pl.top - 40); await wait(400);
    return { kind: S.rule.kind, bad: bad.n, good: good.n, toastBad, sinking, fell, lit: good.state, toastGood: a.scene.get('HUD').toast.text };
  });
  const toLevel = async (W, n) => { await ev(n => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === n)), n); await level(W, n); await p.waitForTimeout(900); };
  const toRoom = async W => { await ev(() => window.__arena.scene.start('Dunia', {})); await meadow(); await p.waitForTimeout(400);
    await ev(W => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'z' + W)), W); await room(W); await p.waitForTimeout(400); };

  await p.goto(url); await ev(() => localStorage.clear());
  const all = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(all => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 4, done: [0, 1, 2, 3, 4], last: null, lv: { 0: all, 1: all, 2: all, 3: all, 4: all }, lastLevel: null })), all);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  const sk = await ev(() => window.DENAI.skills().filter(s => ['GEO.ANGLE', 'DAT.HANDLE'].includes(s.skill)).map(s => `${s.skill}:${s.items}`));
  ok(sk.length === 2 && sk.every(x => +x.split(':')[1] >= 50), 'Garis, sudut dan poligon and Pengendalian data packs are loaded', sk.join());
  await p.click('[data-act=play]'); await meadow(); await p.waitForTimeout(500);
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'z3'))); await room(3); await p.waitForTimeout(400);

  await toLevel(3, 5);
  const r1 = await stones();
  ok(r1.kind === 'pai' && /360°/.test(r1.toastBad) && /Batu tenggelam/.test(r1.toastBad) && r1.sinking === 'sink' && r1.fell && r1.lit === 'lit' && /✓/.test(r1.toastGood), 'world 4 level 5: a wrong pie sector sinks, a right one lights', JSON.stringify(r1));
  if (shotDir) await p.screenshot({ path: `${shotDir}/w4l5-pai.png` });
  await toRoom(3); await toLevel(3, 7);
  const g1 = await gateSkill(); ok(g1 && g1.skill === 'DAT.HANDLE', 'world 4 level 7: the gate asks a Pengendalian data question', JSON.stringify(g1));
  await ev(() => { const a = window.__arena, g = a.lay.things.find(t => t.k === 'qgate'); a.player.b.reset(g.part.x0 + 40, g.gy - 40); }); await p.waitForTimeout(800);
  if (shotDir) await p.screenshot({ path: `${shotDir}/w4l7-data.png` });

  await toRoom(4); await toLevel(4, 1);
  const g2 = await gateSkill(); ok(g2 && g2.skill === 'GEO.ANGLE', 'world 5 level 1: the gate asks a Garis dan sudut question', JSON.stringify(g2));
  await ev(() => { const a = window.__arena, g = a.lay.things.find(t => t.k === 'qgate'); a.player.b.reset(g.part.x0 + 40, g.gy - 40); }); await p.waitForTimeout(800);
  if (shotDir) await p.screenshot({ path: `${shotDir}/w5l1-sudut.png` });
  await toRoom(4); await toLevel(4, 6);
  const r2 = await stones();
  ok(r2.kind === 'tri' && /180°/.test(r2.toastBad) && r2.sinking === 'sink' && r2.fell && r2.lit === 'lit' && /= 180° ✓/.test(r2.toastGood), 'world 5 level 6: angles not adding to 180° sink, a triangle lights', JSON.stringify(r2));
  if (shotDir) await p.screenshot({ path: `${shotDir}/w5l6-tri.png` });

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
