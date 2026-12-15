// Fasa 3 Denai: World 5's eight levels. With worlds 1-4 done, door 5 on the meadow opens World 5's room ("Takhta Penjaga", purple);
// its level 1 is open; the locksmith opens at the exact price only; the balance tips when one side alone is lifted and lowers the
// drawbridge when x stands alone; an equation stone that is false for x sinks; every level loads and goes on to the next; the last
// finishes every world.
// Usage: node tests/e2e/f3e-dunia5.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const room = () => p.waitForFunction(() => window.__dunia && window.__dunia.room === 4 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = n => p.waitForFunction(n => window.__arena && window.__arena.world === 4 && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, n, { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));
  const beatBoss = async () => { if (await ev(() => { const wb = window.__arena.worldBoss; if (!wb || wb.defeated) return false; wb.defeat(); return true; })) await p.waitForTimeout(1300); };   // level 8: the world boss guards the exit
  const finish = async () => { await beatBoss(); return ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); }); };

  await p.goto(url); await ev(() => localStorage.clear());
  const w1 = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(w1 => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 4, done: [0, 1, 2, 3], last: null, lv: { 0: w1, 1: w1, 2: w1, 3: w1 }, lastLevel: null })), w1);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(600);
  ok(/Dunia 5/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')), 'the meadow suggests door 5', await ev(() => document.querySelector('.dunia-prompt')?.textContent || ''));
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);

  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'world 5: level 1 open, 2-8 locked');
  ok(/Dunia 5 · Takhta Penjaga/.test(await ev(() => document.querySelector('.dunia-room')?.textContent || '')), 'the bar names world 5');
  ok(await ev(() => window.__dunia.map.SEGMENTS.every(g => g.set === 'purple')), 'the room is on purple ground');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room5.png` });

  // the angle bridge: no jumping the river; 5° short stays raised, 5° over dips, only m·x + a = 180 lays it flat and it carries the player
  const angle = async n => {
    const t0 = await ev(() => { const a = window.__arena, t = a.lay.things.find(t => t.k === 'angle'); a.player.b.reset(t.part.x0 - 40, t.part.prev.y - 40); return { x1: t.part.x1 }; });
    await p.waitForTimeout(300); await p.keyboard.down('ArrowRight'); await p.keyboard.down('Shift');
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(250); }
    await p.keyboard.up('Shift'); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(1500);
    ok(await ev(x1 => window.__arena.player.b.x < x1, t0.x1), `level ${n}: running, dashing and jumping do not cross the raised bridge`);
    await ev(() => { const a = window.__arena, t = a.lay.things.find(t => t.k === 'angle'), m = a.missions.find(q => q.key === 'angle'); a.player.b.reset(m.x0 + 60, t.part.prev.y - 40); });
    await p.waitForTimeout(1200); if (shotDir) await p.screenshot({ path: `${shotDir}/w5l${n}-angle-up.png` });
    const r = await ev(async () => {
      const a = window.__arena, t = a.lay.things.find(t => t.k === 'angle'), sw = a.switches.angle, d = a.angleDial, x = (180 - t.a) / t.m, wait = ms => new Promise(r => setTimeout(r, ms));
      const toast = () => a.scene.get('HUD').toast.text;
      d.to(x / 5 - 1); sw.hit(1, 0, 'tap'); const short = !a.solved.has('angle') && /Belum 180°: masih terangkat/.test(toast()); await wait(2400);
      d.to(x / 5 + 1); sw.hit(1, 0, 'tap'); const over = !a.solved.has('angle') && /terjunam/.test(toast()); await wait(2400);
      d.to(x / 5); sw.hit(1, 0, 'tap'); const right = a.solved.has('angle') && /Garis lurus/.test(toast()), text = toast();
      await wait(1600); a.player.b.reset((t.part.x0 + t.part.x1) / 2, t.part.prev.y - 60); await wait(900);
      return { x, short, over, right, text, stands: Math.abs(a.player.b.bottom - t.part.prev.y) < 6 };
    });
    ok(r.short && r.over, `level ${n}: 5° short or over does not lay the bridge flat`, JSON.stringify(r));
    ok(r.right && r.stands, `level ${n}: x = ${r.x}° lays the bridge flat and it carries the player`, r.text);
    if (shotDir) await p.screenshot({ path: `${shotDir}/w5l${n}-angle.png` });
  };

  // level 1, finished through its results card
  await p.click('[data-act=masuk]'); await level(1); await p.waitForTimeout(900);
  ok(/Dunia 5 · Tahap 1/.test(await ev(() => document.body.textContent)), 'level 1 names world 5');
  ok(await ev(() => window.__arena.lay.parts.every(p => p.set === 'purple')), 'level 1 is on purple ground');
  if (shotDir) await p.screenshot({ path: `${shotDir}/w5l1.png` });
  await angle(1);
  await finish(); await p.waitForSelector('[data-results]', { timeout: 10000 }); await p.waitForTimeout(500);
  const res = await ev(() => document.querySelector('[data-results]').textContent.replace(/\s+/g, ' '));
  ok(/DUNIA 5 · TAHAP 1/i.test(res) && /Tahap 2 kini terbuka/.test(res), 'results card: world 5 level 1 done', res.slice(0, 100));
  const s1 = await store(); ok(s1.lv[4] && s1.lv[4][1] >= 1 && Object.keys(s1.lv[3]).length === 8, 'stars saved under world 5', JSON.stringify(s1.lv));
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(500);
  ok(await ev(() => window.__dunia.lvStates.slice(0, 3).join()) === 'done,open,locked', 'back in world 5\'s room: level 2 open');

  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2)));
  for (let n = 2; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, kinds: [...new Set(a.lay.things.map(t => t.k))].join(',') }; });
    ok(info.exit && info.gems >= 3, `level ${n} loads with its exit and gems`, JSON.stringify(info));
    if (info.kinds.includes('angle')) await angle(n);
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
      if (shotDir) await p.screenshot({ path: `${shotDir}/w5l${n}-stones.png` });
    }
    if (info.kinds.includes('key')) {   // one coin short rattles the gate; the exact price opens it
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'key'), price = t.perTooth * t.teeth + t.fee, wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'key'); a.player.b.reset(m.x0 + 80, t.part.y - 40); await wait(400);
        a.keyDial.to(price + 1); a.switches.key.hit(1, 0, 'tap'); const wrong = !a.solved.has('key'), toastWrong = a.scene.get('HUD').toast.text; for (let i = 0; i < 80 && a.switches.key.lit; i++) await wait(100); await wait(200);
        a.keyDial.to(price); a.switches.key.hit(1, 0, 'tap'); await wait(300);
        return { price, wrong, toastWrong, solved: a.solved.has('key'), toast: a.scene.get('HUD').toast.text };
      });
      ok(r.wrong && /terlebih/.test(r.toastWrong) && r.solved && /Pintu terbuka/.test(r.toast), `level ${n}: overpaying rattles the gate, the exact price opens it`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w5l${n}-key.png` });
    }
    if (info.kinds.includes('balance')) {   // lifting from one side tips it; ↺ puts the weights back; one from each side in turn solves it
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'balance'), B = a.balance, wait = ms => new Promise(r => setTimeout(r, ms));
        const m = a.missions.find(q => q.key === 'balance'); a.player.b.reset(m.x0 + 40, t.part.y - 40); await wait(400);
        B.take('r'); await wait(700); const tipped = B.diff() !== 0 && !a.solved.has('balance'), eqTip = B.eq.text;
        a.switches.balance.hit(1, 0, 'tap'); await wait(900); const reset = B.l === t.left && B.r === t.right;
        for (let i = 0; i < t.left; i++) { B.take('l'); await wait(320); B.take('r'); await wait(320); }
        await wait(1400);
        return { X: t.X, tipped, eqTip, reset, solved: a.solved.has('balance'), down: a.pickups.some(p => p.lower && p.down), eq: B.eq.text };
      });
      ok(r.tipped && r.reset && r.solved && r.down && new RegExp('x = ' + r.X).test(r.eq), `level ${n}: one side tips, ↺ resets, pairs solve it and the drawbridge comes down`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w5l${n}-balance.png` });
    }
    if (shotDir && !/key|balance|stones/.test(info.kinds)) await p.screenshot({ path: `${shotDir}/w5l${n}.png` });
    await finish();
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 10000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[4]).length === 8 && s8.done.join() === '0,1,2,3,4', 'all eight levels finished: every world done', JSON.stringify(s8));
  ok(/Semua tahap Dunia 5 siap/.test(await ev(() => document.querySelector('[data-results]').textContent)), 'the last card says world 5 is done');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
