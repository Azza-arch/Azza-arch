// Fasa 3 Denai: the world boss at the end of level 8 of every world. Walking into the arena shuts its gate and starts the
// fight (the boss bar shows its name); the exit stays locked; the boss's attacks hurt; once dizzy, hitting it asks a question
// of the world's skill and a right answer takes one of its three hearts; three right answers beat it and open the exit; falling
// in the arena puts the fight back as it was. Every world, no page errors.
// Usage: node tests/e2e/f3f-bos.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ev = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms);
  await p.goto(url); const all = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  await ev(all => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 4, done: [0, 1, 2, 3], last: null, lv: { 0: all, 1: all, 2: all, 3: all, 4: all }, lastLevel: null })), all);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 }); await p.click('[data-act=play]');
  await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 });
  const answer = async () => {   // the question dialog: the right answer (the boss keeps the item it asked), then go on
    await p.waitForSelector('.dialog--q .answer', { timeout: 8000 });
    const ans = await ev(() => { const it = window.__arena.worldBoss.item; return it ? it.answer : null; });
    for (const v of Array.isArray(ans) ? ans : [ans]) { await p.click(`.dialog--q .answer[data-v="${String(v).replace(/"/g, '\\"')}"]`); await wait(200); }
    await p.waitForSelector('.dialog--q [data-act=next]', { timeout: 4000 }); await p.click('.dialog--q [data-act=next]'); await wait(400);
  };
  for (let w = 0; w < 5; w++) {
    await ev(w => window.__dunia.scene.start('Arena', { world: w, level: 8, fresh: true }), w);
    await p.waitForFunction(w => window.__arena && window.__arena.level && window.__arena.level.n === 8 && window.__arena.world === w && window.__arena.scene.isActive() && window.__arena.player && window.__arena.worldBoss, w, { timeout: 30000 });
    await wait(600);
    const name = await ev(() => window.__arena.worldBoss.cfg.name);
    ok(await ev(() => window.__arena.exit.locked), `D${w + 1}: the exit is locked behind ${name}`);
    await ev(() => { const a = window.__arena, bt = a.worldBoss; a.player.b.reset(bt.x0 + 330, bt.gy - 60); });
    await wait(900);
    const st = await ev(() => { const a = window.__arena, bt = a.worldBoss, bo = a.registry.get('boss'); return { engaged: bt.engaged, gate: !bt.gate.isOpen, bar: bo && bo.name, hp: bo && bo.hp }; });
    ok(st.engaged && st.gate && st.bar === name && st.hp === 3, `D${w + 1}: walking in shuts the gate and starts the fight`, JSON.stringify(st));
    await wait(2600);
    if (shotDir) await p.screenshot({ path: `${shotDir}/bos-d${w + 1}-fight.png` });
    // an attack that lands hurts the player
    const hurt = await ev(() => { const a = window.__arena, hp0 = a.registry.get('hp'); return new Promise(r => { const t0 = Date.now(), tick = () => { if (a.registry.get('hp') < hp0 || Date.now() - t0 > 9000) r({ hp0, hp: a.registry.get('hp') }); else setTimeout(tick, 100); }; tick(); }); });
    ok(hurt.hp < hurt.hp0, `D${w + 1}: standing still, the boss's attacks hurt`, JSON.stringify(hurt));
    for (let k = 0; k < 3; k++) {
      await ev(() => { const a = window.__arena, bt = a.worldBoss; a.player.hp = 8; a.registry.set('hp', 8); bt.left = 0; bt.at = -1e9; if (bt.state !== 'DIZZY') bt.go('IDLE'); bt.at = -1e9; });
      await p.waitForFunction(() => window.__arena.worldBoss.state === 'DIZZY', null, { timeout: 5000 });
      if (k === 0 && shotDir) await p.screenshot({ path: `${shotDir}/bos-d${w + 1}-dizzy.png` });
      if (k === 0) ok(await ev(() => window.__arena.registry.get('boss').exposed), `D${w + 1}: after its attacks the boss is dizzy`);
      await ev(() => { const a = window.__arena; a.player.b.reset(a.worldBoss.home - 300, a.worldBoss.gy - 60); a.worldBoss.hit(1, 1, 'melee'); });
      await answer();
      const hp = await ev(() => window.__arena.worldBoss.hp);
      ok(hp === 2 - k, `D${w + 1}: a right answer takes a heart (${hp} left)`);
    }
    await wait(1500);
    const end = await ev(() => { const a = window.__arena; return { defeated: a.worldBoss.defeated, locked: a.exit.locked, gate: a.worldBoss.gate.isOpen, bar: a.registry.get('boss') }; });
    ok(end.defeated && !end.locked && end.gate && !end.bar, `D${w + 1}: three right answers beat the boss and open the exit`, JSON.stringify(end));
    if (shotDir) await p.screenshot({ path: `${shotDir}/bos-d${w + 1}-won.png` });
    await ev(() => { const a = window.__arena, e = a.exit; a.player.b.reset(e.x, e.y - 40); });
    await p.waitForFunction(() => (document.querySelector('[data-results]')?.textContent || '').includes('TAHAP 8'), null, { timeout: 10000 });
    ok(true, `D${w + 1}: through the exit, level 8 done`);
    await wait(300); await p.click('text=Peta tahap'); await p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive(), null, { timeout: 20000 }); await wait(400);
  }
  // falling during the fight puts it back as it was
  await ev(() => window.__dunia.scene.start('Arena', { world: 0, level: 8, fresh: true }));
  await p.waitForFunction(() => window.__arena && window.__arena.level && window.__arena.level.n === 8 && window.__arena.world === 0 && window.__arena.scene.isActive() && window.__arena.worldBoss, null, { timeout: 30000 });
  await wait(600); await ev(() => { const a = window.__arena, bt = a.worldBoss; a.player.b.reset(bt.x0 + 330, bt.gy - 60); }); await wait(900);
  await ev(() => { const a = window.__arena; a.worldBoss.hp = 1; a.player.hurt(1, 99, 200); }); await wait(2500);
  const rs = await ev(() => { const bt = window.__arena.worldBoss; return { engaged: bt.engaged, hp: bt.hp, gate: bt.gate.isOpen, saws: bt.saws.length }; });
  ok(!rs.engaged && rs.hp === 3 && rs.gate && rs.saws === 0, 'falling in the arena resets the fight', JSON.stringify(rs));
  ok(errors.length === 0, 'no page errors', errors.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} failed` : 'all passed');
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
