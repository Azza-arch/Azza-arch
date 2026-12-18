// Fasa D: world 13 "Menara Trigo". With worlds 11 and 12 done, the T3 meadow suggests door 13; its room is on snow; every level loads;
// a triangle stone with the wrong ratio sinks and a right one lights; the trigonometry bridge takes exactly the answer; the gate asks a
// trigonometry question; the boss is TERITIP MENARA.
// Usage: node tests/e2e/f14-dunia13.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));
const W = 12;

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const meadow = () => p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.region === 3 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const room = () => p.waitForFunction(W => window.__dunia && window.__dunia.room === W && window.__dunia.scene.isActive() && window.__dunia.player, W, { timeout: 30000 });
  const level = n => p.waitForFunction(([W, n]) => window.__arena && window.__arena.world === W && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, [W, n], { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));
  const prompt = () => ev(() => document.querySelector('.dunia-prompt')?.textContent || '');
  const beatBoss = async () => { if (await ev(() => { const wb = window.__arena.worldBoss; if (!wb || wb.defeated) return false; wb.defeat(); return true; })) await p.waitForTimeout(1300); };
  const finish = async () => { await beatBoss(); return ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); }); };

  await p.goto(url); await ev(() => localStorage.clear());
  const all = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(all => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 0, done: [], last: null, lv: { 10: all, 11: all }, lastLevel: null })), all);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 });
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 't2')));
  await p.waitForFunction(() => window.__dunia && window.__dunia.region === 2 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(500);
  const t3door = await ev(() => { const s = window.__dunia.map.STATIONS.find(s => s.id === 't3'); window.__dunia.player.b.reset(s.x, s.y || 300); return s && { kind: s.kind, name: s.name }; }); await p.waitForTimeout(700);
  ok(t3door && t3door.kind === 'region' && /Tingkatan 3/.test(await prompt()), 'the T2 meadow ends at the Tingkatan 3 door, open without finishing T2', JSON.stringify(t3door) + ' ' + await prompt());
  if (shotDir) await p.screenshot({ path: `${shotDir}/t2-door-t3.png` });
  await p.click('[data-act=masuk]'); await meadow(); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.rs.join()) === 'done,done,open,soon,soon', 'T3 meadow: worlds 11 and 12 done, world 13 open');
  ok(/Dunia 13: Menara Trigo/.test(await prompt()), 'the T3 meadow suggests door 13', await prompt());
  ok(await ev(() => /Tingkatan 3/.test(document.querySelector('.dunia-room')?.textContent || '')), 'the bar says Tingkatan 3');
  if (shotDir) await p.screenshot({ path: `${shotDir}/t3-door12.png` });
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.map.SEGMENTS.every(g => g.set === 'snow') && /Dunia 13 · Menara Trigo/.test(document.querySelector('.dunia-room')?.textContent || '')), 'world 13 room: snow, named in the bar');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room12.png` });

  await p.click('[data-act=masuk]');
  for (let n = 1; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, kinds: [...new Set(a.lay.things.map(t => t.k))].join(','), set: a.lay.parts[0].set }; });
    ok(info.exit && info.gems >= 3 && info.set === 'snow', `level ${n} loads on snow with its exit and gems`, JSON.stringify(info));
    if (n === 1) {
      const asked = await ev(() => { const a = window.__arena, ab = Object.values(a.answers || {})[0]; return ab ? { skill: ab.it.skill, q: ab.it.q } : null; });
      ok(asked && asked.skill === 'TRIG.RATIO', 'the gate asks a trigonometry question', JSON.stringify(asked));
      await ev(() => { const a = window.__arena, g = a.lay.things.find(t => t.k === 'qgate'); a.player.b.reset(g.part.x0 + 40, g.gy - 40); }); await p.waitForTimeout(800);
      if (shotDir) await p.screenshot({ path: `${shotDir}/w13l1-soalan.png` });
    }
    if (info.kinds.includes('stones')) {
      const r = await ev(async () => {
        const a = window.__arena, S = a.stones, wait = ms => new Promise(r => setTimeout(r, ms)), deaths0 = a.registry.get('deaths') || 0;
        const bad = S.st.find(o => !o.v.ok), good = S.st.find(o => o.v.ok);
        a.player.b.reset(bad.cx, bad.pl.top - 40); await wait(300); const toastBad = a.scene.get('HUD').toast.text, sinking = bad.state;
        await wait(2600); const fell = a.player.dead || (a.registry.get('deaths') || 0) > deaths0 || a.player.b.x < bad.cx - 100;
        await wait(1800); a.player.b.reset(good.cx, good.pl.top - 40); await wait(400);
        return { bad: bad.n, good: good.n, toastBad, sinking, fell, lit: good.state, toastGood: a.scene.get('HUD').toast.text };
      });
      ok(/Batu tenggelam/.test(r.toastBad) && r.sinking === 'sink' && r.fell && r.lit === 'lit' && /✓/.test(r.toastGood), `level ${n}: a wrong triangle sinks, a right one lights`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w13l${n}-stones.png` });
    }
    if (info.kinds.includes('data')) {
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'data'), need = (t.part.x1 - t.part.x0) / 64, wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'data'); a.player.b.reset(m.x0 + 60, t.part.prev.y - 40); await wait(400);
        a.dataDial.to(need - 1); a.switches.data.hit(1, 0, 'tap'); const short = !a.solved.has('data'), toastShort = a.scene.get('HUD').toast.text; for (let i = 0; i < 80 && a.switches.data.lit; i++) await wait(100); await wait(200);
        a.dataDial.to(need); a.switches.data.hit(1, 0, 'tap'); await wait(200);
        return { f: t.f, need, short, toastShort, solved: a.solved.has('data'), toast: a.scene.get('HUD').toast.text };
      });
      await p.waitForTimeout(700);
      ok(r.short && /tak cukup/.test(r.toastShort) && r.solved && /Tepat/.test(r.toast), `level ${n}: the trigonometry bridge (${r.f}): one short is not enough, the answer builds`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w13l${n}-data.png` });
    }
    if (n === 8) {
      const boss = await ev(async () => { const a = window.__arena, t = a.lay.things.find(t => t.k === 'bos'); a.player.b.reset(t.part.x0 + 300, t.gy - 40); await new Promise(r => setTimeout(r, 3500)); const wb = a.worldBoss; return wb ? { name: wb.cfg && wb.cfg.name } : null; });
      ok(boss && /TERITIP MENARA/.test(boss.name || ''), 'the world 13 boss is TERITIP MENARA', JSON.stringify(boss));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w13l8-bos.png` });
    }
    await finish();
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 15000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[12] || {}).length === 8 && s8.done.length === 0, 'all eight levels of world 13 saved, Tingkatan 1 untouched', JSON.stringify(s8));
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(300);
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'keluar'))); await meadow(); await p.waitForTimeout(600);
  ok(await ev(() => window.__dunia.rs.join()) === 'done,done,done,soon,soon' && /Dunia 13/.test(await prompt()), 'back on the T3 meadow at door 13, worlds 11 to 13 done', await prompt());
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'keluar')));
  await p.waitForFunction(() => window.__dunia && window.__dunia.region === 2 && window.__dunia.room == null && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(600);
  ok(/Tingkatan 3/.test(await prompt()), 'Keluar goes back to the T2 meadow, in front of the Tingkatan 3 door', await prompt());
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  ok(Object.keys((await store()).lv[12] || {}).length === 8, 'world 13 progress kept after a reload');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
