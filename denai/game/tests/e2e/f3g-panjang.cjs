// Fasa 3 Denai, long levels (Dec 2026): Dunia 1's levels are long, four acts each, with foes to stomp, gem blocks, moving
// platforms and a red secret gem. Checked with the real game rules: landing on a snail squashes it and bounces the player up;
// walking into its side hurts; jumping into a gem block from below pops its gem into the counter; the moving platform moves and
// carries the player; the secret gem on its high ledge counts as found; a fly can be stomped too; every level loads clean.
// Usage: node tests/e2e/f3g-panjang.cjs [--shots <dir>]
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
  await ev(all => localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 2, done: [0], last: null, lv: { 0: all, 1: all }, lastLevel: null })), all);
  await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 }); await p.click('[data-act=play]');
  await p.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 });
  const open = async (n, w = 0) => {
    await ev(([n, w]) => window.__dunia.scene.start('Arena', { world: w, level: n, fresh: true }), [n, w]);
    await p.waitForFunction(([n, w]) => window.__arena && window.__arena.level && window.__arena.level.n === n && window.__arena.world === w && window.__arena.scene.isActive() && window.__arena.player, [n, w], { timeout: 30000 });
    await wait(700);
  };

  await open(1);
  // stomp: drop onto the first snail
  const st = await ev(async () => {
    const a = window.__arena, e = a.enemies.find(q => q.kind === 'snail' && !q.dead), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.hp = 8; a.registry.set('hp', 8); P.b.reset(e.b.center.x, e.b.top - 120); P.b.setVelocity(0, 300);
    let vy = 0; for (let i = 0; i < 40 && !e.dead; i++) await wait(25); await wait(40); vy = P.b.velocity.y;
    return { dead: e.dead, vy, hp: P.hp };
  });
  ok(st.dead && st.vy < 0 && st.hp === 8, 'L1: landing on a snail squashes it and bounces the player up, no harm', JSON.stringify(st));
  // its side hurts
  const side = await ev(async () => {
    const a = window.__arena, e = a.enemies.filter(q => q.kind === 'snail' && !q.dead)[0], P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.hp = 8; a.registry.set('hp', 8); P.invulnUntil = 0; P.b.reset(e.b.center.x + e.face * 30, e.b.bottom - 40); P.b.setVelocity(0, 0);
    for (let i = 0; i < 40 && P.hp === 8; i++) await wait(25); return { hp: P.hp, dead: e.dead };
  });
  ok(side.hp < 8 && !side.dead, 'L1: walking into a snail\'s side hurts', JSON.stringify(side));
  // a gem block from below
  await ev(() => { const a = window.__arena, g = a.pickups.find(q => q.gem && !q.used), P = a.player; P.hp = 8; P.invulnUntil = 0; a.enemies.forEach(e => { if (!e.dead && Math.abs(e.b.center.x - g.x) < 300) e.die(1); }); P.b.reset(g.x, g.top + 64 + 152 - 50); P.b.setVelocity(0, 0); window.__gb = g; });
  await wait(600); const g0 = await ev(() => window.__arena.registry.get('gems') || 0);
  await p.keyboard.down('Space'); await wait(450); await p.keyboard.up('Space'); await wait(700);
  const gb = await ev(() => ({ used: window.__gb.used, got: window.__gb.gem.got, gems: window.__arena.registry.get('gems') || 0 }));
  ok(gb.used && gb.got && gb.gems === g0 + 1, 'L1: jumping into a gem block pops its gem into the counter', JSON.stringify({ ...gb, g0 }));
  if (shotDir) await p.screenshot({ path: `${shotDir}/panjang-gblock.png` });
  // the secret: stand on its ledge
  const sec = await ev(async () => {
    const a = window.__arena, g = a.gems.find(q => q.secret), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.b.reset(g.x, g.y - 20); P.b.setVelocity(0, 0); for (let i = 0; i < 40 && !g.got; i++) await wait(25); return { got: g.got, toast: a.scene.get('HUD').toast.text };
  });
  ok(sec.got && /Rahsia/.test(sec.toast), 'L1: the red secret gem on its high ledge counts as found', JSON.stringify(sec));

  await open(2);
  // the moving platform moves and carries the player
  const mv = await ev(async () => {
    const a = window.__arena, m = a.pickups.find(q => q.amp && q.tiles), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    a.enemies.forEach(e => e.dead || e.die(1));
    const x0 = m.cx; await wait(400); const moved = Math.abs(m.cx - x0) > 4;
    P.hp = 8; P.b.reset(m.cx, m.y - 50); P.b.setVelocity(0, 0); await wait(300); const px0 = P.b.center.x, mx0 = m.cx; await wait(700);
    return { moved, carried: Math.abs((P.b.center.x - px0) - (m.cx - mx0)) < 12 && Math.abs(m.cx - mx0) > 10, onTop: Math.abs(P.b.bottom - (m.y + 8)) < 12 };
  });
  ok(mv.moved && mv.carried && mv.onTop, 'L2: the moving platform moves and carries the player', JSON.stringify(mv));
  // a fly can be stomped
  await open(2);
  const fl = await ev(async () => {
    const a = window.__arena, e = a.enemies.find(q => q.kind === 'fly' && !q.dead), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.hp = 8; for (let i = 0; i < 30 && !e.dead; i++) { P.b.reset(e.b.center.x, e.b.top - 60); P.b.setVelocity(0, 280); await wait(60); }
    return { dead: e.dead, hp: P.hp };
  });
  ok(fl.dead, 'L2: a fly can be stomped', JSON.stringify(fl));

  // Dunia 2: a worm is stomped like a snail
  await open(1, 1);
  const wm = await ev(async () => {
    const a = window.__arena, e = a.enemies.find(q => q.kind === 'worm' && !q.dead), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.hp = 8; P.b.reset(e.b.center.x, e.b.top - 120); P.b.setVelocity(0, 300); for (let i = 0; i < 40 && !e.dead; i++) await wait(25); return { dead: e.dead, hp: P.hp };
  });
  ok(wm.dead && wm.hp === 8, 'D2 L1: a worm is stomped', JSON.stringify(wm));

  // Dunia 3: a canopy bee is stomped like a fly
  await open(1, 2);
  const be = await ev(async () => {
    const a = window.__arena, e = a.enemies.find(q => q.kind === 'bee' && !q.dead), P = a.player, wait = ms => new Promise(r => setTimeout(r, ms));
    P.hp = 8; for (let i = 0; i < 30 && !e.dead; i++) { P.b.reset(e.b.center.x, e.b.top - 60); P.b.setVelocity(0, 280); await wait(60); }
    return { dead: e.dead, frame: e.spr.frame.name };
  });
  ok(be.dead, 'D3 L1: a bee can be stomped', JSON.stringify(be));

  // every level of Dunia 1, 2 and 3: long, loads clean, has foes, gem blocks and its secret
  for (const [w, n] of [0, 1, 2].flatMap(w => [1, 2, 3, 4, 5, 6, 7, 8].map(n => [w, n]))) {
    await open(n, w);
    if (shotDir && w === 2) {
      const W = await ev(() => { const a = window.__arena; a.zoomTw && a.zoomTw.stop(); a.missions = []; return a.lay.w; });
      for (let i = 0; i * 1800 + 900 < W; i++) {
        await ev(x => { const a = window.__arena, P = a.player, part = a.lay.parts.find(q => q.kind === 's' && q.x1 > x) || a.lay.parts[0]; P.hp = 99; P.b.reset(Math.max(x, part.x0 + 40), part.y - 60); a.zoomK = 0.5; a.fit(); }, i * 1800 + 900);
        await wait(700); await p.screenshot({ path: `${shotDir}/d${w + 1}-l${n}-${i}.png` });
      }
    }
    const info = await ev(() => { const a = window.__arena; return { tiles: a.lay.w / 64, foes: a.enemies.length, blocks: a.pickups.filter(q => q.gem).length, secret: a.gems.filter(g => g.secret).length, gems: a.gems.length }; });
    ok(info.tiles >= 85 && info.foes >= 3 && info.blocks >= 1 && info.secret === 1, `D${w + 1} L${n}: a long level with foes, gem blocks and a secret`, JSON.stringify(info));
  }
  ok(errors.length === 0, 'no page errors', errors.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} failed` : 'all passed');
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
