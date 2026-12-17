// Fasa B: Tingkatan 2. On a fresh save, the 'Tingkatan 2' door on the meadow opens the T2 meadow: world 6 "Lembah Pola" is open
// (no Tingkatan 1 needed), worlds 7-10 are 'Akan datang' signs. World 6's room is on snow, with no long map; its levels load; a
// number that is not a term of the sequence sinks, a term lights; the pattern bridge takes exactly the nth term; the gate asks a
// sequence question; the boss is a frog; finishing all eight marks world 6 done on the T2 meadow, and the way back leads home.
// Usage: node tests/e2e/f6-t2.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const meadow = r => p.waitForFunction(r => window.__dunia && window.__dunia.room == null && window.__dunia.region === r && window.__dunia.scene.isActive() && window.__dunia.player, r, { timeout: 30000 });
  const room = () => p.waitForFunction(() => window.__dunia && window.__dunia.room === 5 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = n => p.waitForFunction(n => window.__arena && window.__arena.world === 5 && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, n, { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));
  const prompt = () => ev(() => document.querySelector('.dunia-prompt')?.textContent || '');
  const walkTo = id => ev(id => { const d = window.__dunia, s = d.map.STATIONS.find(x => x.id === id); d.player.b.reset(s.x - 30, d.map.groundY(s.x) - 60); }, id);
  const beatBoss = async () => { if (await ev(() => { const wb = window.__arena.worldBoss; if (!wb || wb.defeated) return false; wb.defeat(); return true; })) await p.waitForTimeout(1300); };
  const finish = async () => { await beatBoss(); return ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); }); };

  await p.goto(url); await ev(() => localStorage.clear()); await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  ok(await ev(() => window.DENAI.skills().some(s => s.skill === 'PAT.SEQ' && s.items >= 40)), 'the Pola dan jujukan pack is loaded');
  await p.click('[data-act=play]'); await meadow(1); await p.waitForTimeout(500);
  await walkTo('t2'); await p.waitForTimeout(500);
  ok(/Tingkatan 2/.test(await prompt()) && await ev(() => !!document.querySelector('[data-act=masuk]')), 'the meadow has a Tingkatan 2 door, open on a fresh save', await prompt());
  if (shotDir) await p.screenshot({ path: `${shotDir}/t2-door.png` });
  await p.click('[data-act=masuk]'); await meadow(2); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.t2.join()) === 'open,locked,locked,locked,soon', 'T2 meadow: world 6 open, 7 to 9 locked, the rest to come');
  ok(/Tingkatan 2/.test(await ev(() => document.querySelector('.dunia-room')?.textContent || '')), 'the bar says Tingkatan 2');
  ok(/Dunia 6: Lembah Pola/.test(await prompt()), 'the player stands at door 6', await prompt());
  if (shotDir) await p.screenshot({ path: `${shotDir}/t2-meadow.png` });
  await walkTo('w9'); await p.waitForTimeout(400);
  ok(/Dunia 10/.test(await prompt()) && /akan datang/.test(await prompt()) && await ev(() => !document.querySelector('[data-act=masuk]')), 'world 10 is to come, with no button', await prompt());
  if (shotDir) await p.screenshot({ path: `${shotDir}/t2-soon.png` });
  await walkTo('w5'); await p.waitForTimeout(400);
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'world 6: level 1 open, 2-8 locked');
  ok(await ev(() => window.__dunia.map.SEGMENTS.every(g => g.set === 'snow') && !window.__dunia.map.STATIONS.some(s => s.id === 'penuh')), 'the room is on snow, with no long map');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room6.png` });

  await p.click('[data-act=masuk]'); await level(1); await p.waitForTimeout(900);
  ok(/Dunia 6 · Tahap 1/.test(await ev(() => document.body.textContent)), 'level 1 names world 6');
  ok(await ev(() => window.__arena.lay.parts[0].set === 'snow'), 'level 1 starts on snow');
  if (shotDir) await p.screenshot({ path: `${shotDir}/w6l1.png` });
  // the question gate asks a sequence question (its world's own skill), as answer blocks in the level or a switch
  const asked = await ev(() => { const a = window.__arena, ab = Object.values(a.answers || {})[0]; if (ab) return { skill: ab.it.skill, q: ab.it.q }; const k = Object.keys(a.switches).find(k => /^soalan/.test(k)); return { k }; });
  ok(asked.skill === 'PAT.SEQ', 'the gate asks a Pola dan jujukan question', JSON.stringify(asked));
  await ev(() => { const a = window.__arena, g = a.lay.things.find(t => t.k === 'qgate'); a.player.b.reset(g.part.x0 + 40, g.gy - 40); });
  await p.waitForTimeout(800); if (shotDir) await p.screenshot({ path: `${shotDir}/w6l1-soalan.png` });
  await finish(); await p.waitForSelector('[data-results]', { timeout: 15000 }); await p.waitForTimeout(500);
  const res = await ev(() => document.querySelector('[data-results]').textContent.replace(/\s+/g, ' '));
  ok(/DUNIA 6 · TAHAP 1/i.test(res) && /Tahap 2 kini terbuka/.test(res), 'results card: world 6 level 1 done', res.slice(0, 100));
  const s1 = await store(); ok(s1.lv[5] && s1.lv[5][1] >= 1 && s1.done.length === 0, 'stars saved under world 6, Tingkatan 1 untouched', JSON.stringify(s1));
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(500);
  ok(await ev(() => window.__dunia.lvStates.slice(0, 3).join()) === 'done,open,locked', 'back in world 6\'s room: level 2 open');

  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2)));
  for (let n = 2; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, kinds: [...new Set(a.lay.things.map(t => t.k))].join(',') }; });
    ok(info.exit && info.gems >= 3, `level ${n} loads with its exit and gems`, JSON.stringify(info));
    if (info.kinds.includes('stones')) {
      const r = await ev(async () => {
        const a = window.__arena, S = a.stones, wait = ms => new Promise(r => setTimeout(r, ms)), deaths0 = a.registry.get('deaths') || 0;
        const bad = S.st.find(o => !o.v.ok), good = S.st.find(o => o.v.ok);
        a.player.b.reset(bad.cx, bad.pl.top - 40); await wait(300); const toastBad = a.scene.get('HUD').toast.text, sinking = bad.state;
        await wait(2600); const fell = a.player.dead || (a.registry.get('deaths') || 0) > deaths0 || a.player.b.x < bad.cx - 100;
        await wait(1800); a.player.b.reset(good.cx, good.pl.top - 40); await wait(400);
        return { bad: bad.n, good: good.n, toastBad, sinking, fell, lit: good.state, toastGood: a.scene.get('HUD').toast.text };
      });
      ok(/bukan sebutan/.test(r.toastBad) && r.sinking === 'sink' && r.fell && r.lit === 'lit' && /sebutan ke-\d+ ✓/.test(r.toastGood), `level ${n}: a non-term sinks, a term lights`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w6l${n}-stones.png` });
    }
    if (info.kinds.includes('pola')) {
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'pola'), need = t.a + (t.nth - 1) * t.d, wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'pola'); a.player.b.reset(m.x0 + 60, t.part.prev.y - 40); await wait(400);
        a.polaDial.to(need - 1); a.switches.pola.hit(1, 0, 'tap'); const short = !a.solved.has('pola'), toastShort = a.scene.get('HUD').toast.text; for (let i = 0; i < 80 && a.switches.pola.lit; i++) await wait(100); await wait(200);
        a.polaDial.to(need); a.switches.pola.hit(1, 0, 'tap'); await wait(200);
        return { need, short, toastShort, solved: a.solved.has('pola'), toast: a.scene.get('HUD').toast.text, gap: (t.part.x1 - t.part.x0) / 64 };
      });
      await p.waitForTimeout(700);
      ok(r.short && /tak cukup/.test(r.toastShort) && r.solved && /Tepat/.test(r.toast) && r.gap === r.need, `level ${n}: the pattern bridge: one short falls, the nth term builds`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w6l${n}-pola.png` });
    } else if (!info.kinds.includes('stones') && shotDir) await p.screenshot({ path: `${shotDir}/w6l${n}.png` });
    if (n === 8) {
      const boss = await ev(async () => { const a = window.__arena, t = a.lay.things.find(t => t.k === 'bos'); a.player.b.reset(t.part.x0 + 200, t.gy - 40); await new Promise(r => setTimeout(r, 2200)); const wb = a.worldBoss; return wb ? { name: wb.cfg && wb.cfg.name } : null; });
      ok(boss && /KATAK SALJI/.test(boss.name || ''), 'the world 6 boss is the snow frog', JSON.stringify(boss));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w6l8-bos.png` });
    }
    await finish();
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 15000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[5]).length === 8 && s8.done.length === 0, 'all eight levels of world 6 saved', JSON.stringify(s8));
  if (shotDir) await p.screenshot({ path: `${shotDir}/w6-siap.png` });
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(400);
  await walkTo('keluar'); await p.waitForTimeout(300); await p.click('[data-act=masuk]'); await meadow(2); await p.waitForTimeout(600);
  ok(await ev(() => window.__dunia.t2[0]) === 'done' && /Dunia 6/.test(await prompt()), 'back on the T2 meadow at door 6, world 6 done', await prompt());
  await walkTo('keluar'); await p.waitForTimeout(300); await p.click('[data-act=masuk]'); await meadow(1); await p.waitForTimeout(600);
  ok(/Tingkatan 2/.test(await prompt()), 'back on the first meadow, at the Tingkatan 2 door', await prompt());

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
