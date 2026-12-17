// Fasa 3 Denai: World 4's eight levels. With worlds 1-3 done, door 4 on the meadow opens World 4's room ("Pasar Lama", sand); its
// level 1 is open; the scale map builds at the right plank count and drops planks when short; the coin stall pays the toll at the exact
// silver for its rate; a ratio stone that is not equivalent sinks; every level loads and goes on to the next; the last finishes world 4.
// Usage: node tests/e2e/f3d-dunia4.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const room = () => p.waitForFunction(() => window.__dunia && window.__dunia.room === 3 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = n => p.waitForFunction(n => window.__arena && window.__arena.world === 3 && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, n, { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));
  const beatBoss = async () => { if (await ev(() => { const wb = window.__arena.worldBoss; if (!wb || wb.defeated) return false; wb.defeat(); return true; })) await p.waitForTimeout(1300); };   // level 8: the world boss guards the exit
  const finish = async () => { await beatBoss(); return ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); }); };

  await p.goto(url); await ev(() => localStorage.clear());
  const w1 = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(w1 => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 3, done: [0, 1, 2], last: null, lv: { 0: w1, 1: w1, 2: w1 }, lastLevel: null })), w1);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(600);
  ok(/Dunia 4/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')), 'the meadow suggests door 4', await ev(() => document.querySelector('.dunia-prompt')?.textContent || ''));
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);

  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'world 4: level 1 open, 2-8 locked');
  ok(/Dunia 4 · Pasar Lama/.test(await ev(() => document.querySelector('.dunia-room')?.textContent || '')), 'the bar names world 4');
  ok(await ev(() => window.__dunia.map.SEGMENTS.every(g => g.set === 'sand')), 'the room is on sand');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room4.png` });

  // level 1, finished through its results card
  await p.click('[data-act=masuk]'); await level(1); await p.waitForTimeout(900);
  ok(/Dunia 4 · Tahap 1/.test(await ev(() => document.body.textContent)), 'level 1 names world 4');
  ok(await ev(() => window.__arena.lay.parts.every(p => p.set === 'sand')), 'level 1 is on sand');
  if (shotDir) await p.screenshot({ path: `${shotDir}/w4l1.png` });
  await finish(); await p.waitForSelector('[data-results]', { timeout: 10000 }); await p.waitForTimeout(500);
  const res = await ev(() => document.querySelector('[data-results]').textContent.replace(/\s+/g, ' '));
  ok(/DUNIA 4 · TAHAP 1/i.test(res) && /Tahap 2 kini terbuka/.test(res), 'results card: world 4 level 1 done', res.slice(0, 100));
  const s1 = await store(); ok(s1.lv[3] && s1.lv[3][1] >= 1 && Object.keys(s1.lv[2]).length === 8, 'stars saved under world 4', JSON.stringify(s1.lv));
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(500);
  ok(await ev(() => window.__dunia.lvStates.slice(0, 3).join()) === 'done,open,locked', 'back in world 4\'s room: level 2 open');

  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2)));
  for (let n = 2; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, kinds: [...new Set(a.lay.things.map(t => t.k))].join(',') }; });
    ok(info.exit && info.gems >= 3, `level ${n} loads with its exit and gems`, JSON.stringify(info));
    if (info.kinds.includes('stones')) {   // stand on a wrong stone: it sinks and the player falls in; stand on a right one: it lights
      const r = await ev(async () => {
        const a = window.__arena, S = a.stones, wait = ms => new Promise(r => setTimeout(r, ms)), deaths0 = a.registry.get('deaths') || 0;
        const bad = S.st.find(o => !o.v.ok), good = S.st.find(o => o.v.ok);
        a.player.b.reset(bad.cx, bad.pl.top - 40); await wait(300); const toastBad = a.scene.get('HUD').toast.text, sinking = bad.state, through = !bad.pl.body.enable;
        await wait(2600); const fell = a.player.dead || (a.registry.get('deaths') || 0) > deaths0 || a.player.b.x < bad.cx - 100;
        await wait(1800); const back = bad.state === 'idle' && bad.pl.body.enable;
        a.player.b.reset(good.cx, good.pl.top - 40); await wait(400);
        return { bad: bad.n, good: good.n, toastBad, sinking, through, fell, back, lit: good.state, toastGood: a.scene.get('HUD').toast.text };
      });
      ok(/Batu tenggelam/.test(r.toastBad) && r.sinking === 'sink' && r.through && r.fell && r.back && r.lit === 'lit' && /✓/.test(r.toastGood), `level ${n}: a wrong stone sinks with the player and comes back, a right one lights`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w4l${n}-stones.png` });
    }
    if (info.kinds.includes('scale')) {   // one plank short: they fall; the right count builds the bridge
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'scale'), need = t.mapCm * t.mPerCm / t.plankM, wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'scale'); a.player.b.reset(m.x0 + 60, t.part.prev.y - 40); await wait(400);
        a.scaleDial.to(need - 1); a.switches.scale.hit(1, 0, 'tap'); const short = !a.solved.has('scale'), toastShort = a.scene.get('HUD').toast.text; for (let i = 0; i < 80 && a.switches.scale.lit; i++) await wait(100); await wait(200);
        a.scaleDial.to(need); a.switches.scale.hit(1, 0, 'tap'); await wait(200);
        return { need, short, toastShort, solved: a.solved.has('scale'), toast: a.scene.get('HUD').toast.text };
      });
      ok(r.short && /lebih lebar/.test(r.toastShort) && r.solved && /Tepat/.test(r.toast), `level ${n}: short planks fall, ${'the right count'} builds the bridge`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w4l${n}-scale.png` });
    }
    if (info.kinds.includes('trade')) {   // paying the toll number in silver is wrong; the exact silver for the rate pays it and opens the gate
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'trade'), need = t.want * t.rate[0] / t.rate[1], wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'trade'); a.player.b.reset(m.x0 + 120, t.part.y - 40); await wait(400);
        a.tradeDial.to(t.want); a.switches.trade.hit(1, 0, 'tap'); for (let i = 0; i < 80 && a.switches.trade.lit; i++) await wait(100); await wait(200); const wrong = !a.solved.has('trade'), toastWrong = a.scene.get('HUD').toast.text;
        a.tradeDial.to(need); a.switches.trade.hit(1, 0, 'tap'); for (let i = 0; i < 80 && !a.solved.has('trade'); i++) await wait(100);
        return { need, wrong, toastWrong, solved: a.solved.has('trade'), toast: a.scene.get('HUD').toast.text };
      });
      ok(r.wrong && /emas|habis/.test(r.toastWrong) && r.solved && /Tol dibayar/.test(r.toast), `level ${n}: a wrong payment rattles the gate, the exact silver pays the toll`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w4l${n}-trade.png` });
    }
    if (shotDir && !/scale|trade|stones/.test(info.kinds)) await p.screenshot({ path: `${shotDir}/w4l${n}.png` });
    await finish();
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 10000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[3]).length === 8 && s8.done.includes(3) && s8.reached >= 4, 'all eight levels finished: world 4 done, door 5 open', JSON.stringify(s8));
  ok(/Semua tahap Dunia 4 siap/.test(await ev(() => document.querySelector('[data-results]').textContent)), 'the last card says world 4 is done');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
