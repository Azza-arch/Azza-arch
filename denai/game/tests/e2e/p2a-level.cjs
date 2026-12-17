// P2a progression test for the whole Lost Grove (sections 2-5 and the Grove Guardian).
// This is a MECHANICS test, not a traversal test: the player is placed next to each object (teleport), then the real game rules
// run (pickups, altar, switches, gates, the boss question, the Guardian's state machine, restoration, exit, results, save).
// Traversal of sections 2-5 by hand on a real device is an owner check (docs/P2_REPORT.md).
// Usage: node tests/e2e/p2a-level.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const fs = require('fs'), path = require('path');
const CONTENT = path.join(__dirname, '../../content'), ITEMS = new Map();   // answers come from the content files, never from the page
fs.readdirSync(CONTENT).filter(f => f.endsWith('.json')).forEach(f => { const d = JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')); (d.items || []).forEach(it => ITEMS.set(it.id, it)); });

let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  // Fasa A: the generated items too (src/learn/gen.js), computed here from the module, never read from the page
  { const gen = await import(require('url').pathToFileURL(path.join(__dirname, '../../src/learn/gen.js')).href); Object.keys(gen.TEMPLATES).forEach(s => gen.generate(s).forEach(it => ITEMS.set(it.id, it))); }
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const put = (x, y) => ev(([x, y]) => { const P = window.__arena.player; P.hp = 8; P.b.reset(x, y); P.b.setVelocity(0, 0); }, [x, y]);
  const until = async (fn, arg, ms = 15000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
  const answerQuestion = async () => {   // answer the open question correctly (any skill): click the option whose value is the answer
    await page.waitForSelector('.dialog--q', { timeout: 10000 });
    const it = ITEMS.get(await page.getAttribute('.dialog--q', 'data-qid'));
    const seq = it.type === 'order' || it.type === 'game_gate' ? it.answer : [String(it.answer)];
    for (const v of seq) await page.click(`.dialog--q .answer[data-v="${String(v).replace(/"/g, '\\"')}"]:not([aria-disabled="true"])`);
    await page.waitForSelector('.dialog--q [data-act=next]', { timeout: 10000 }); await page.click('.dialog--q [data-act=next]');
    await until(() => !document.querySelector('.dialog--q'));
  };

  await page.goto(url); await ev(() => localStorage.clear()); await page.reload();
  await enterGame(page); await until(() => window.__arena && window.__arena.player, null, 30000); await page.waitForTimeout(800);
  // M3 + M4: the world is drawn 1.4x the old fit (10-11 tiles across); HUD in two corners, key slots hidden until a key is found
  const cam = await ev(() => { const a = window.__arena, z = Math.min(a.scale.width / 960, a.scale.height / 540), h = a.scene.get('HUD');
    return { k: a.cameras.main.zoom / z, tiles: a.cameras.main.worldView.width / 64, gemX: h.gemIcon.x, heartX: h.hearts[0].x, keys: h.runeSlots.some(q => q.img.visible) }; });
  ok(Math.abs(cam.k - 1.4) < 0.01 && cam.tiles > 10 && cam.tiles < 11.5, 'M3: camera 1.4x, about 11 tiles across', JSON.stringify(cam));
  ok(cam.gemX < 100 && cam.heartX > 600 && !cam.keys, 'M4: gems top left, hearts top right, no key slots before a key', JSON.stringify(cam));
  ok(await ev(() => window.__arena.cfg.w === 11400 && window.__arena.enemies.length >= 7 && window.__arena.hazards.length === 9), 'whole level built (11400 px, 7 enemies, 9 traps)');

  // S1 gate question as in P1 (opens the root gate either way)
  await ev(() => window.__arena.switch1.hit(1, 1, 'blast')); await answerQuestion();
  ok(await ev(() => window.__arena.gate1.isOpen), 'S1: gate question opens the root gate');

  // S2: a static spike hurts; the ledge lever opens gate 2; checkpoint 4500
  await put(2032, 360); const hurt = await until(() => window.__arena.player.hp < 8, null, 4000);
  ok(hurt, 'S2: spikes hurt the player');
  await ev(() => window.__arena.lever2.hit(1, 1, 'blast')); ok(await ev(() => window.__arena.gate2.isOpen), 'S2: lever opens gate 2');
  await put(4500, 360); ok(await until(() => window.__arena.checkpoint.x === 4500), 'S2: checkpoint 4500 reached');

  // S3: Kunci Akar (rune A); S4 altar asleep before, awake after
  await put(7840, 360); await page.waitForTimeout(400);
  ok(await ev(() => !window.__arena.altar.powered), 'S4: altar stays asleep without Kunci Akar');
  await ev(() => window.__arena.shrines[0].hit(1, 1, 'blast')); ok(await ev(() => !window.__arena.shrines[0].lit), 'S4: shrine switch refuses while the altar sleeps');
  await put(6990, -180); ok(await until(() => window.__arena.registry.get('runeA') === true, null, 4000), 'S3: Kunci Akar picked up');
  await put(7840, 360); ok(await until(() => window.__arena.altar.powered, null, 4000), 'S4: altar wakes with Kunci Akar');
  await ev(() => window.__arena.shrines.forEach(s => s.hit(1, 1, 'blast'))); ok(await ev(() => window.__arena.gate3.isOpen), 'S4: both shrine switches open the root cage');
  await put(9720, 330); ok(await until(() => window.__arena.registry.get('runeB') === true, null, 4000), 'S4: Kunci Bunga picked up');
  await put(9900, 360); ok(await until(() => window.__arena.checkpoint.x === 9900), 'S4: checkpoint 9900 reached');
  const saved = await ev(() => JSON.parse(localStorage.getItem('denai-unified-v1')).adventure.grove.checkpoint);
  ok(saved && saved.x === 9900 && saved.run && saved.run.runeA && saved.run.runeB, 'save: checkpoint stored with both keys', JSON.stringify(saved && saved.run));

  // reload resume at 9900: keys restored, gates before it open
  await page.reload(); await page.click('[data-act=continue]'); await until(() => window.__arena && window.__arena.player, null, 30000); await page.waitForTimeout(800);
  const res = await ev(() => { const a = window.__arena; return { x: Math.round(a.player.b.center.x), A: a.registry.get('runeA'), B: a.registry.get('runeB'), g1: a.gate1.isOpen, g2: a.gate2.isOpen, g3: a.gate3.isOpen }; });
  ok(res.x > 9850 && res.x < 9950 && res.A && res.B && res.g1 && res.g2 && res.g3, 'reload: resumes at 9900 with both keys and earlier gates open', JSON.stringify(res));

  // S5: the stone gate takes both keys; the Guardian asks its question, then fights
  await put(10232, 360); ok(await until(() => window.__arena.bossGate.isOpen, null, 6000), 'S5: stone gate opens with two keys');
  await put(10500, 360); await answerQuestion();
  ok(await until(() => window.__arena.boss.engaged, null, 4000), 'S5: Guardian wakes after its question');
  ok(await until(() => window.__arena.registry.get('boss') !== null), 'HUD: Guardian bar shown');
  ok(await until(() => Math.abs(window.__arena.zoomK - 1) < 0.01, null, 3000), 'M3: camera eases back to 1x for the whole Guardian arena');
  ok(await ev(() => window.__arena.scene.get('HUD').runeSlots.every(q => q.img.visible)), 'M4: both key slots shown once keys are held');
  // fight: keep the player safe in the corner and hit the core whenever it is exposed (3 damage per opening, 18 hp)
  const t0 = Date.now(); let phases = new Set();
  while (Date.now() - t0 < 240000) {
    const st = await ev(() => { const a = window.__arena, g = a.boss, P = a.player; P.hp = 8; P.invulnUntil = a.time.now + 1e5;
      if (g.exposed) g.hit(3, 1, 'melee'); return { hp: g.hp, phase: g.phase, defeated: g.defeated }; });
    phases.add(st.phase); if (st.defeated) break; await page.waitForTimeout(300);
  }
  const g = await ev(() => ({ defeated: window.__arena.boss.defeated, hp: window.__arena.boss.hp }));
  ok(g.defeated, 'S5: Guardian defeated through its exposures', `phases ${[...phases].join(',')}, hp ${g.hp}`);
  ok(phases.has(2) && phases.has(3), 'S5: Guardian went through phases 2 and 3');
  ok(await until(() => window.__arena.registry.get('restored') === true && !window.__arena.exit.locked, null, 8000), 'S5: Grove restored and exit unlocked');
  ok(await until(() => Math.abs(window.__arena.zoomK - 1.4) < 0.01, null, 3000), 'M3: camera back to 1.4x after the fight');
  await put(10620, 360); await page.waitForSelector('[data-results]', { timeout: 8000 }).catch(() => null);
  const card = await ev(() => { const el = document.querySelector('[data-results]'); return el && { title: el.querySelector('#res-title').textContent, gems: (el.querySelector('[data-stat=gems] strong') || {}).textContent, keys: (el.querySelector('[data-stat=keys] strong') || {}).textContent, note: (el.querySelector('[data-res-note]') || {}).textContent }; });
  ok(card && card.title === 'Lost Grove dipulihkan!' && card.keys === '2 / 2', 'results card shown', JSON.stringify(card));
  const prof = await ev(() => JSON.parse(localStorage.getItem('denai-unified-v1')).adventure.grove);
  ok(prof.checkpoint === null && prof.best && prof.best.restored && prof.runs === 1, 'save: run finished, checkpoint cleared, best run kept', JSON.stringify(prof.best));
  await page.click('[data-act=res-path]'); ok(await until(() => !!document.querySelector('[data-act=play]'), null, 8000), 'results: back to the title screen');
  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
