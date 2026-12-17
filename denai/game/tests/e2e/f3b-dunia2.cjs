// Fasa 3 Denai: World 2's eight levels. With world 1 done, door 2 on the meadow opens World 2's room (dirt, "Gaung Kayu"); its
// level 1 is open; the saw builds the bridge at the FSTB and drops planks at a wrong length; the jump clock takes the GSTK; every
// level loads without errors and the results card goes on to the next; the last finishes world 2.
// Usage: node tests/e2e/f3b-dunia2.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a);
  const room = () => p.waitForFunction(() => window.__dunia && window.__dunia.room === 1 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const level = n => p.waitForFunction(n => window.__arena && window.__arena.world === 1 && window.__arena.level && window.__arena.level.n === n && window.__arena.scene.isActive() && window.__arena.player, n, { timeout: 30000 });
  const store = () => ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1') || '{}'));
  const beatBoss = async () => { if (await ev(() => { const wb = window.__arena.worldBoss; if (!wb || wb.defeated) return false; wb.defeat(); return true; })) await p.waitForTimeout(1300); };   // level 8: the world boss guards the exit
  const finish = async () => { await beatBoss(); return ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); }); };

  await p.goto(url); await ev(() => localStorage.clear());
  const w1 = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(w1 => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 1, done: [0], last: null, lv: { 0: w1 }, lastLevel: null })), w1);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(600);
  ok(/Dunia 2/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')), 'the meadow suggests door 2', await ev(() => document.querySelector('.dunia-prompt')?.textContent || ''));
  await p.click('[data-act=masuk]'); await room(); await p.waitForTimeout(700);

  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'world 2: level 1 open, 2-8 locked');
  ok(/Dunia 2 · Gaung Kayu/.test(await ev(() => document.querySelector('.dunia-room')?.textContent || '')), 'the bar names world 2');
  ok(await ev(() => window.__dunia.map.SEGMENTS.every(g => g.set === 'dirt')), 'the room is on dirt');
  if (shotDir) await p.screenshot({ path: `${shotDir}/room2.png` });

  // level 1, finished through its results card
  await p.click('[data-act=masuk]'); await level(1); await p.waitForTimeout(900);
  ok(/Dunia 2 · Tahap 1/.test(await ev(() => document.body.textContent)), 'level 1 names world 2');
  ok(await ev(() => (a => a.lay.parts[0].set === 'dirt' && a.lay.parts.some(p => p.set === 'sand'))(window.__arena)), 'level 1 starts on dirt and changes ground by act');
  if (shotDir) await p.screenshot({ path: `${shotDir}/w2l1.png` });
  await finish(); await p.waitForSelector('[data-results]', { timeout: 10000 }); await p.waitForTimeout(500);
  const res = await ev(() => document.querySelector('[data-results]').textContent.replace(/\s+/g, ' '));
  ok(/DUNIA 2 · TAHAP 1/i.test(res) && /Tahap 2 kini terbuka/.test(res), 'results card: world 2 level 1 done', res.slice(0, 100));
  const s1 = await store(); ok(s1.lv[1] && s1.lv[1][1] >= 1 && Object.keys(s1.lv[0]).length === 8, 'stars saved under world 2', JSON.stringify(s1.lv));
  await p.click('[data-act=res-path]'); await room(); await p.waitForTimeout(500);
  ok(await ev(() => window.__dunia.lvStates.slice(0, 3).join()) === 'done,open,locked', 'back in world 2\'s room: level 2 open');

  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.level === 2)));
  for (let n = 2; n <= 8; n++) {
    await level(n); await p.waitForTimeout(900);
    const info = await ev(() => { const a = window.__arena; return { exit: !!a.exit, gems: a.gems.length, kinds: [...new Set(a.lay.things.map(t => t.k))].join(',') }; });
    ok(info.exit && info.gems >= 3, `level ${n} loads with its exit and gems`, JSON.stringify(info));
    if (info.kinds.includes('saw')) {   // a wrong length drops planks; the FSTB builds the bridge
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'saw'), g = (x, y) => (y ? g(y, x % y) : x), best = g(t.logs[0], t.logs[1]);
        const m = a.missions.find(q => q.key === 'saw'), sw = a.switches.saw, d = a.sawDial, bad = [...Array(d.max).keys()].map(i => i + 1).find(L => t.logs[0] % L || t.logs[1] % L);
        a.player.b.reset(m.x0 + 40, t.part.prev.y - 40); await new Promise(r => setTimeout(r, 500));
        d.to(bad); sw.hit(1, 0, 'tap'); const wrong = !a.solved.has('saw'); await new Promise(r => setTimeout(r, 2000));
        d.to(1); sw.rearm(); sw.hit(1, 0, 'tap'); const short = !a.solved.has('saw') && /tiang/.test(a.scene.get('HUD').toast.text); await new Promise(r => setTimeout(r, 2000)); sw.rearm();
        d.to(best); sw.hit(1, 0, 'tap'); await new Promise(r => setTimeout(r, 300));
        return { best, bad, wrong, short, solved: a.solved.has('saw'), toast: a.scene.get('HUD').toast.text };
      });
      ok(r.wrong && r.short && r.solved && /Tiada baki/.test(r.toast), `level ${n}: an offcut or a too-short plank (1 m) leaves the river open, the FSTB builds the bridge`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w2l${n}-saw.png` });
    }
    if (info.kinds.includes('kstk')) {   // A and B wait raised; the clock lowers them at their multiples; only the GSTK locks both down
      const r = await ev(async () => {
        const a = window.__arena, t = a.lay.things.find(t => t.k === 'kstk'), m = a.missions.find(q => q.key === 'kstk'), g = (x, y) => (y ? g(y, x % y) : x), best = t.a / g(t.a, t.b) * t.b;
        a.player.b.reset(m.x0 + 40, t.part.prev.y - 40); const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(400);
        const raised = a.hang.every(h => !h.p.body.enable && !h.down), d = a.kstkDial, sw = a.switches.kstk, toast = () => a.scene.get('HUD').toast.text;
        const runTo = async T => { d.to(T - 1); d.lever.at = -1e9; d.lever.hit(); sw.hit(1, 0, 'tap'); for (let i = 0; i < 80 && a.board3.running !== false; i++) await wait(100); for (let i = 0; i < 80 && a.board3.running; i++) await wait(100); };
        await runTo(t.a); const wrong = !a.solved.has('kstk'), toastWrong = toast();   // a's own period: A down, B up
        for (let i = 0; i < 40 && sw.lit; i++) await wait(100);
        await runTo(best); await wait(200);
        return { a: t.a, b: t.b, best, raised, wrong, toastWrong, ok: a.solved.has('kstk'), locked: a.hang.every(h => h.locked), toast: toast(), clock: a.kstkT };
      });
      await p.waitForTimeout(700);
      ok(r.raised && r.wrong && /B di atas/.test(r.toastWrong) && r.ok && r.locked && /serentak/.test(r.toast) && r.clock === r.best, `level ${n}: A and B wait raised; ${r.a} s drops only A; the GSTK on the gantry clock locks both down`, JSON.stringify(r));
      if (shotDir) await p.screenshot({ path: `${shotDir}/w2l${n}-kstk.png` });
    } else if (shotDir) await p.screenshot({ path: `${shotDir}/w2l${n}.png` });
    await finish();
    await p.waitForFunction(n => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP ' + n), n, { timeout: 10000 }); await p.waitForTimeout(300);
    if (n < 8) await p.click('[data-act=res-next]');
  }
  const s8 = await store();
  ok(Object.keys(s8.lv[1]).length === 8 && s8.done.includes(1) && s8.reached >= 2, 'all eight levels finished: world 2 done, door 3 open', JSON.stringify(s8));
  ok(/Semua tahap Dunia 2 siap/.test(await ev(() => document.querySelector('[data-results]').textContent)), 'the last card says world 2 is done');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
