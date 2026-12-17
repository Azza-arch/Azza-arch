// Phase 4 / 4b: M2 (five-zone map and its layout rules) and M6 (maths mechanics in the world).
// Like p2a-level.cjs this is a MECHANICS test: the player is placed next to each object, then the real game rules run.
// Answers come from the content files and from the world items in zones.js, never from the page.
// Usage: node tests/e2e/m2m6-zones.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const fs = require('fs'), path = require('path');
const ITEMS = new Map(), CONTENT = path.join(__dirname, '../../content');
fs.readdirSync(CONTENT).filter(f => f.endsWith('.json')).forEach(f => { const d = JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')); (d.items || []).forEach(it => ITEMS.set(it.id, it)); });
const ZSRC = fs.readFileSync(path.join(__dirname, '../../src/runtime/scenes/zones.js'), 'utf8');
for (const m of ZSRC.matchAll(/id: '(DUNIA-[A-Z]+)'[^\n]*?answer: '([^']+)'/g)) ITEMS.set(m[1], { id: m[1], type: 'choose', answer: m[2] });

let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  // Fasa A: the generated items too (src/learn/gen.js), computed here from the module, never read from the page
  { const gen = await import(require('url').pathToFileURL(path.join(__dirname, '../../src/learn/gen.js')).href); Object.keys(gen.TEMPLATES).forEach(s => gen.generate(s).forEach(it => ITEMS.set(it.id, it))); }
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const until = async (fn, arg, ms = 15000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
  const put = (x, y) => ev(([x, y]) => { const P = window.__arena.player; P.hp = 8; P.invulnUntil = window.__arena.time.now + 3000; P.b.reset(x, y); P.b.setVelocity(0, 0); }, [x, y]);
  const answer = async () => {
    await page.waitForSelector('.dialog--q', { timeout: 10000 }); const qid = await page.getAttribute('.dialog--q', 'data-qid'); const it = ITEMS.get(qid);
    await page.click(`.dialog--q .answer[data-v="${String(it.answer)}"]:not([aria-disabled="true"])`);
    await page.waitForSelector('.dialog--q [data-act=next]', { timeout: 10000 }); await page.click('.dialog--q [data-act=next]');
    await until(() => !document.querySelector('.dialog--q')); return qid;
  };
  // world puzzles (no dialogs): a dial lever steps its value on every hit; set it to v, then press the puzzle's switch
  const dial = async (d, v) => { for (let i = 0; i < 30 && (await ev(n => window.__arena[n].value, d)) !== v; i++) { await ev(n => { const l = window.__arena[n].lever; l.at = -1e9; l.hit(); }, d); await page.waitForTimeout(20); } return ev(n => window.__arena[n].value, d); };
  const press = sw => ev(n => window.__arena[n].hit(1, 1, 'blast'), sw);
  const noDialog = () => ev(() => !document.querySelector('.dialog--plan, .dialog--q'));
  const rearmed = sw => until(n => !window.__arena[n].lit, sw, 5000);
  const profile = () => ev(() => JSON.parse(localStorage.getItem('denai-unified-v1') || '{}'));

  await page.goto(url); await ev(() => localStorage.clear()); await page.reload(); await page.waitForSelector('[data-act=play]', { timeout: 30000 });
  await enterGame(page); await until(() => window.__arena && window.__arena.player, null, 30000);
  const L = await ev(() => { const a = window.__arena; return { map: a.mapKey, w: a.cfg.w, parts: a.lay.parts.map(p => ({ kind: p.kind, id: p.id, x0: p.x0, x1: p.x1, y: p.y, zone: p.zone, bank: p.bank, wy: p.wy })), cx: a.lay.cx, zones: a.zoneList }; });
  ok(L.map === 'denai' && L.zones.length === 5, 'M2: the adventure opens on the five-zone map', L.zones.map(z => z[1]).join(', '));
  ok(await until(() => { const c = document.getElementById('zone-card'); return c && c.classList.contains('is-in') && /Zon 1/.test(c.textContent) && /Pinggir Hutan/.test(c.textContent); }, null, 3000), 'M2: zone card "Zon 1: Pinggir Hutan"');
  const zc = await ev(() => getComputedStyle(document.getElementById('zone-card')).borderTopColor);
  ok(zc === 'rgb(124, 207, 90)', 'M2: zone card border in the zone colour (#7ccf5a)', zc);

  // ---- layout rules, read from the built world
  const G = L.parts.filter(p => p.kind === 's'), steps = [];
  L.parts.forEach((p, i) => { const n = L.parts[i + 1]; if (p.kind === 's' && n && n.kind === 's') steps.push({ at: n.x0, rise: p.y - n.y }); });
  const big = steps.filter(s => s.rise > 64);
  const helps = await ev(big => { const a = window.__arena; return big.map(s => (Math.abs(a.spring.x - s.at) < 80) || a.lay.id.crate.x1 === s.at); }, big);
  ok(steps.every(s => Math.abs(s.rise) <= 128) && helps.every(Boolean), 'M2: every step is 1 or 2 tiles; each 2-tile climb has a spring or a crate step', `${steps.length} steps, ${big.length} two-tile climbs`);
  const zoneHeights = [0, 1, 2, 3, 4].map(z => [...new Set(G.filter(p => p.zone === z).map(p => (412 - p.y) / 64 + 1))]);
  ok(zoneHeights.every(h => h.length >= 2), 'M2: each zone uses its own run of heights (stepped ground)', JSON.stringify(zoneHeights));
  const water = await ev(() => { const a = window.__arena; return a.lay.parts.filter(p => ['river', 'chasm', 'moat'].includes(p.kind)).map(p => { const t = a.water.find(w => Math.abs(w.x - p.x0) < 1); return { kind: p.kind, top: t && t.y, bank: p.bank }; }); });
  ok(water.length === 3 && water.every(w => w.top === w.bank + 16), 'rule 2: water a quarter tile (16 px) below the lower bank, no gap above it', JSON.stringify(water));
  const gauge0 = await ev(() => { const g = window.__arena.gauge, L = g.L; g.L = 0; const at0 = g.wy(); g.L = L; return { bank: g.bankY, at0 }; });
  ok(gauge0.at0 === gauge0.bank + 16, 'rule 2: the Zone 1 pool also sits 16 px below the bank at its 0 m mark');
  const dry = await ev(() => { const a = window.__arena; return a.lay.parts.filter(p => p.kind === 'dry').map(p => ({ floor: !!a.solids.getChildren().find(r => Math.abs(r.x - r.width / 2 - p.x0) < 1 && r.y - r.height / 2 === p.bank + 96), spikes: a.hazards.some(h => h.r && h.r.x >= p.x0 && h.r.right <= p.x1 + 1) })); });
  ok(dry.length === 3 && dry.every(d => d.floor && d.spikes), 'rule 3: dry pits (3) have a floor with spikes', JSON.stringify(dry));
  // ---- Phase 4b rules A and B, read from the built world
  const art = await ev(() => { const a = window.__arena, L = a.children.list, R = 0.5;
    const odd = L.filter(o => (o.type === 'Image' || o.type === 'TileSprite') && o.texture.key === 'tiles' && o !== a.boss.core && !([R, R * 1.02].some(k => Math.abs(o.scaleX - k) < 1e-6 && Math.abs(o.scaleY - k) < 1e-6))).map(o => o.frame.name + '@' + o.scaleX.toFixed(2) + 'x' + o.scaleY.toFixed(2));
    return { graphics: L.filter(o => o.type === 'Graphics').length, odd }; });
  ok(art.graphics === 0 && art.odd.length === 0, 'rule A: no drawn shapes; every Kenney tile at its own size (no stretching or squashing)', JSON.stringify(art));
  const grid = await ev(() => { const a = window.__arena; return { parts: a.lay.parts.every(p => p.x0 % 64 === 0 && p.x1 % 64 === 0), runs: a.lay.runs.every((r, i, rs) => !rs[i + 1] || rs[i + 1].x0 !== r.x1 || rs[i + 1].y !== r.y || rs[i + 1].set !== r.set) }; });
  ok(grid.parts && grid.runs, 'rule B: every ground piece is whole 64 px tiles; same-height ground is drawn as one run');
  const borders = L.zones.slice(1).map(z => { const i = L.parts.findIndex(p => p.x0 === z[0]), a = L.parts[i - 1], b = L.parts[i]; return a.kind === 's' && b.kind === 's' && a.y !== b.y; });
  ok(borders.every(Boolean), 'rule B: zones meet at a step, so the change of terrain set sits on a cliff edge', JSON.stringify(borders));
  const chains = await ev(() => { const a = window.__arena; return a.hang.map(h => ({ upLinks: Math.ceil((h.downY - h.up - h.chainTop) / 64), downLinks: Math.ceil((h.downY - h.chainTop) / 64), tiles: h.chains.flat().every(c => c.frame.name === 'chain' && c.scaleX === 0.5) })); });
  ok(chains.every(c => c.downLinks <= 3 && c.upLinks > 0 && c.tiles), 'rule 1: hanging platforms hang from their ledge on at most 3 whole chain tiles', JSON.stringify(chains));
  const gems = await ev(() => window.__arena.gems.slice(0, 15).map(g => [Math.round(g.x), Math.round(g.y)]));
  const arcs = [0, 1, 2, 3, 4].map(i => gems.slice(i * 3, i * 3 + 3)); const zoneOf = x => L.parts.filter(p => p.x0 <= x).pop().zone;
  ok(arcs.every(a => a[0][0] < a[1][0] && a[1][0] < a[2][0] && a[1][1] < Math.max(a[0][1], a[2][1])) && arcs.every((a, i) => zoneOf(a[1][0]) === i || zoneOf(a[2][0]) === i), 'rule 5: gems in arcs (3 per zone) that rise over a jump');
  const marks = await ev(() => { const m = window.__arena.marks; return Object.keys(m).join(',') + ' arch ' + window.__arena.arch.length; });
  ok(marks === 'lookout,bridge,canopy,stall,arch arch 15', 'rule 6: one landmark per zone, from Kenney tiles (lookout, river crossing, canopy, market stall, throne arch)', marks);
  ok(L.parts.find(p => p.id === 'arena').x0 <= 8700, 'rule C: the map is shorter (about 8,600 px to the arena, was 9,500)', String(L.parts.find(p => p.id === 'arena').x0));
  const spc = await ev(() => { const a = window.__arena, touch = [], signs = [];
    Object.entries(a.switches).forEach(([k, s]) => touch.push(['switch ' + k, s.x])); a.levers.forEach((l, i) => touch.push(['lever ' + i, l.x])); a.dials.forEach((l, i) => touch.push(['dial ' + i, l.x]));
    touch.push(['spring', a.spring.x], ['ladder', a.ladder.x], ['gate1', a.gate1.x + 32], ['gate4', a.gate4.x + 32], ['keyGate', a.keyGate.x + 32]); a.cps.forEach((c, i) => touch.push(['cp ' + i, c.x]));
    ['board1', 'signScale', 'signMap', 'signRatio', 'signKey'].forEach(k => signs.push([k, a[k].spr.x]));
    touch.sort((p, q) => p[1] - q[1]); const close = [];
    touch.forEach((t, i) => { const n = touch[i + 1]; if (n && n[1] - t[1] < 128) close.push(t[0] + '~' + n[0] + ' ' + Math.round(n[1] - t[1])); });
    signs.forEach(([k, x]) => touch.forEach(t => { if (Math.abs(t[1] - x) < 96) close.push(k + '~' + t[0] + ' ' + Math.round(Math.abs(t[1] - x))); }));
    return { n: touch.length, close }; });
  ok(spc.close.length === 0, 'rule E: things the player touches stand at least 2 tiles (128 px) apart; signs at least 96 px from them', spc.close.length ? spc.close.join(', ') : spc.n + ' objects');

  // ---- Zone 1: the mine lift (integers), worked in the world: ▼ 3 and ▲ 2 levers, the key is on floor −4
  await put(await ev(() => window.__arena.liftLevers[0].x + 60), 340);
  const lift = async i => { await ev(i => { const l = window.__arena.liftLevers[i]; l.at = -1e9; l.hit(); }, i); await page.waitForTimeout(120); return ev(() => window.__arena.floor); };
  let fl = await lift(1); ok(fl === 0 && !(await ev(() => window.__arena.gate1.isOpen)), 'M6 Zone 1 lift: it cannot go above floor 0 (it stays there)', String(fl));
  fl = await lift(0); ok(fl === -3 && !(await ev(() => window.__arena.gate1.isOpen)) && await noDialog(), 'M6 Zone 1 lift: ▼ 3 takes it to −3, in the world (no dialog); the gate stays shut', String(fl));
  fl = await lift(0); fl = await lift(1);
  ok(fl === -4 && await until(() => window.__arena.gate1.isOpen, null, 3000), 'M6 Zone 1 lift: 0 − 3 − 3 + 2 = −4 fetches the key and the gate opens', String(fl));
  // ---- Zone 1: water gauge
  const lv = await ev(() => window.__arena.levers.map(l => l.x));
  await put(lv[0] + 60, 260);
  const hitLever = async i => { await ev(i => window.__arena.levers[i].hit(), i); await page.waitForTimeout(650); return ev(() => ({ L: window.__arena.gauge.L, board: window.__arena.board1.txt.text })); };
  let g = await hitLever(1); ok(g.L === -9 && /−9 m/.test(g.board), 'M6 Zone 1: lever −3 takes the level from −6 to −9 m', g.board.replace('\n', ' / '));
  g = await hitLever(0); g = await hitLever(0); g = await hitLever(0); ok(g.L === -3, 'M6 Zone 1: +2 three times: −9 → −7 → −5 → −3', String(g.L));
  g = await hitLever(1); g = await hitLever(1); g = await hitLever(1); g = await hitLever(1); g = await hitLever(1); g = await hitLever(1);
  ok(g.L === -12 && await ev(() => window.__arena.gauge.refused === 3), 'M6 Zone 1: the gauge stops at −12 m and refuses a press past it (no clipped arithmetic)', String(g.L));
  for (let i = 0; i < 6; i++) g = await hitLever(0);
  ok(g.L === 0 && await ev(() => window.__arena.solved.has('pool') && window.__arena.levers.every(l => !l.enabled)), 'M6 Zone 1: at 0 m the puzzle is solved and the levers lock', g.board.replace('\n', ' / '));
  ok(await until(() => { const a = window.__arena; return Math.abs(a.gauge.raft.y - a.gauge.bankY) < 1; }, null, 8000), 'M6 Zone 1: the raft rises level with the banks');
  const pool = L.parts.find(p => p.id === 'pool'); await put((pool.x0 + pool.x1) / 2, 280); await page.waitForTimeout(900);
  ok(await ev(() => { const a = window.__arena, P = a.player; return !P.dead && Math.abs(P.b.bottom - a.gauge.raft.y) < 4; }), 'M6 Zone 1: the player can stand on the raft');
  // ladder (Zone 1 lookout): hold up to climb, then step onto the platform
  const lad = await ev(() => { const l = window.__arena.ladder; return { x: l.x, top: l.top, bottom: l.bottom }; });
  await put(lad.x, lad.bottom - 50); await page.waitForTimeout(400);
  await page.keyboard.down('ArrowUp'); await until(t => window.__arena.player.b.bottom < t + 8, lad.top, 4000); await page.keyboard.up('ArrowUp');
  const climbed = await ev(() => ({ bottom: window.__arena.player.b.bottom, climbs: window.__arena.ladder.climbs }));
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(450); await page.keyboard.up('ArrowRight'); await page.waitForTimeout(700);
  const onTop = await ev(() => { const a = window.__arena, P = a.player; return { bottom: P.b.bottom, x: P.b.center.x, dead: P.dead }; });
  ok(climbed.climbs >= 1 && climbed.bottom < lad.top + 8 && !onTop.dead && Math.abs(onTop.bottom - (lad.top + 64 + 8)) < 4, 'Zone 1: the ladder climbs to the lookout platform', `${Math.round(climbed.bottom)} -> stands at ${Math.round(onTop.bottom)}`);
  // spring
  const sp = await ev(() => window.__arena.spring.x); await put(sp, 380); await page.waitForTimeout(250);
  ok(await until(() => window.__arena.spring.uses >= 1 && window.__arena.player.b.bottom < 260, null, 3000), 'Zone 1: the spring throws the player above the two-tile step');

  // ---- Zone 2: FSTB bridge (the pack's own item, recorded)
  const rv = L.parts.find(p => p.id === 'river');
  ok(!(await ev(() => window.__arena.bridge.r.body.enable)), 'M6 Zone 2: no bridge before the answer');
  await put(await ev(() => window.__arena.switch2.x - 50), 200);
  await dial('sawDial', 4); const lines4 = await ev(() => window.__arena.children.list.filter(o => o.type === 'Text' && /^1[28] m = /.test(o.text)).map(o => o.text).sort());
  ok(JSON.stringify(lines4) === JSON.stringify(['12 m = 4 + 4 + 4 ✓', '18 m = 4 + 4 + 4 + 4 + baki 2 ✗']), 'M6 Zone 2 saw: the logs show what 4 m pieces leave (18 m has 2 m over)', lines4.join(' | '));
  await press('switch2');
  ok(!(await ev(() => window.__arena.bridge.built)) && await noDialog() && await rearmed('switch2'), 'M6 Zone 2 saw: cutting with an offcut builds no bridge; the switch re-arms');
  await dial('sawDial', 6); await press('switch2'); const q2 = 'T1B2-2.1.3-01';
  ok(await until(() => window.__arena.bridge.built && window.__arena.bridge.planks.every(p => p.visible), null, 4000), 'M6 Zone 2 saw: 6 m pieces, no offcut: the bridge is built');
  ok(((await profile()).mastery['NUM.HCF.LCM'] || { evidence: [] }).evidence.some(e => e.item === q2), 'M6 Zone 2: the plan is recorded as evidence for the pack item (NUM.HCF.LCM)');
  await put((rv.x0 + rv.x1) / 2, rv.bank - 80); await page.waitForTimeout(900);
  const onBr = await ev(() => { const P = window.__arena.player; return { dead: P.dead, bottom: Math.round(P.b.bottom), x: Math.round(P.b.center.x) }; });
  ok(!onBr.dead && Math.abs(onBr.bottom - rv.bank) < 4, 'M6 Zone 2: the player stands on the bridge over the river', JSON.stringify(onBr));

  // ---- Zone 3: KSTK platforms: raised until the gantry clock lowers them; only a common multiple locks both down
  const ch = L.parts.find(p => p.id === 'chasm');
  const raised = () => ev(() => window.__arena.hang.map(h => ({ y: Math.round(h.p.y), up: h.downY - h.up, solid: h.p.body.enable })));
  await page.waitForTimeout(2500);
  const r0 = await raised();
  ok(r0.every(h => h.y === h.up && !h.solid), 'M6 Zone 3: A and B wait raised and not solid: no cycling by themselves, so waiting does not cross', JSON.stringify(r0));
  ok(await ev(() => { const h = window.__arena.hang[0]; return h.downY - h.up + h.p.lip < h.downY - 138; }), 'M6 Zone 3: a raised platform is above jump height (136 px)');
  // water: falling in sends the player back to the checkpoint (there is nothing to stand on before the answer)
  const d0 = await ev(() => window.__arena.registry.get('deaths') || 0);
  await put(await ev(() => window.__arena.hang[0].cx), ch.wy - 200);
  ok(await until(d0 => (window.__arena.registry.get('deaths') || 0) > d0, d0, 4000), 'Water: with A and B raised, the player falls into the chasm water and respawns');
  await page.waitForTimeout(1500);
  await put(await ev(() => window.__arena.kstkDial.x - 50), 80); await dial('kstkDial', 8);
  ok((await ev(() => window.__arena.board3.txt.text)) === 'jam 8 s' && !(await ev(() => window.__arena.solved.has('kstk'))), 'M6 Zone 3: the lever sets the clock (8 s) on the gantry; nothing is solved yet');
  await press('switch3');
  ok(await until(() => window.__arena.board3.txt.text === '1 s', null, 2000), 'M6 Zone 3: Mula runs the gantry clock 1, 2, … s');
  const sawA = await until(() => window.__arena.hang[0].down && !window.__arena.hang[1].down, null, 4000);
  ok(sawA, 'M6 Zone 3: at 4 s only A comes down (a multiple of 4, not of 6)');
  ok(await until(() => /Saat 8: A turun, B di atas/.test(window.__arena.scene.get('HUD').toast.text), null, 6000) && !(await ev(() => window.__arena.solved.has('kstk'))) && await noDialog(),
    'M6 Zone 3: 8 s is not together (only A); the platforms go back up', await ev(() => window.__arena.scene.get('HUD').toast.text));
  await rearmed('switch3'); await page.waitForTimeout(1600);
  ok((await raised()).every(h => h.y === h.up && !h.solid), 'M6 Zone 3: after a wrong moment both are raised again');
  await dial('kstkDial', 12); await press('switch3');
  ok(await until(() => window.__arena.solved.has('kstk') && window.__arena.hang.every(h => h.locked), null, 9000), 'M6 Zone 3: 12 s, A and B come down together and lock as a bridge');
  await page.waitForTimeout(800);
  ok((await raised()).every(h => h.solid), 'M6 Zone 3: the locked platforms are solid');
  const A = await ev(() => { const h = window.__arena.hang[0]; return { x: h.cx, top: h.p.top }; });
  await put(A.x, A.top - 60); await page.waitForTimeout(700);
  ok(await ev(t => { const P = window.__arena.player; return !P.dead && Math.abs(P.b.bottom - t) < 6; }, A.top), 'M6 Zone 3: the player stands on platform A over the chasm');
  ok(!JSON.stringify((await profile()).mastery).includes('DUNIA-'), 'M6: world questions are not recorded as mastery evidence');

  // ---- Zone 4: scale map lays 4 planks over the spikes
  await page.waitForTimeout(1500);
  ok(!(await ev(() => window.__arena.scaleBridge.r.body.enable)), 'M6 Zone 4: no planks over the scale gap before the answer');
  await put(await ev(() => window.__arena.switchS.x - 40), 200);
  await dial('plankDial', 3); await press('switchS');
  ok(!(await ev(() => window.__arena.scaleBridge.built)) && await noDialog() && await until(() => window.__arena.scaleBridge.planks.every(p => !p.visible), null, 5000) && !(await ev(() => window.__arena.scaleBridge.r.body.enable)),
    'M6 Zone 4 scale: 3 planks (3 m) is too short; they fall and there is still no bridge');
  await rearmed('switchS'); await dial('plankDial', 4); await press('switchS');
  ok(await until(() => window.__arena.scaleBridge.built && window.__arena.scaleBridge.planks.length === 4 && window.__arena.scaleBridge.planks.every(p => p.visible), null, 4000),
    'M6 Zone 4 scale: 2 cm × 2 = 4 m; four planks build the bridge');
  const sg = L.parts.find(p => p.id === 'scale'); await put((sg.x0 + sg.x1) / 2, sg.bank - 80); await page.waitForTimeout(1500);
  ok(await ev(b => { const P = window.__arena.player; return !P.dead && Math.abs(P.b.bottom - b) < 4; }, sg.bank), 'M6 Zone 4: the player stands on the planks over the spikes');
  // ---- Zone 4: the coin exchange stall (1 perak = 4 emas) pays the 12-gold toll gate
  ok(!(await ev(() => window.__arena.gate4.isOpen)), 'M6 Zone 4: the toll gate is shut before the answer');
  await put(await ev(() => window.__arena.tradeDial.x - 30), 200); await dial('tradeDial', 2); await press('switch4');
  ok(await until(() => /2 perak = 8 emas/.test(window.__arena.scene.get('HUD').toast.text), null, 6000) && !(await ev(() => window.__arena.gate4.isOpen)) && await noDialog() && await rearmed('switch4'),
    'M6 Zone 4 stall: 2 silver = 8 gold is not the toll; the gate stays shut', await ev(() => window.__arena.scene.get('HUD').toast.text));
  await dial('tradeDial', 3); await press('switch4');
  ok(await until(() => window.__arena.gate4.isOpen && window.__arena.solved.has('fountain'), null, 8000), 'M6 Zone 4 stall: 1 : 4 = 3 : 12; three silver pay the toll and the gate opens');
  // ---- Zone 5: the key price 3x + 2 opens the lock gate
  ok(!(await ev(() => window.__arena.keyGate.isOpen)), 'M6 Zone 5: the lock gate is shut before the answer');
  await put(await ev(() => window.__arena.switchK.x - 40), 200); await dial('payDial', 12); await press('switchK');
  ok(!(await ev(() => window.__arena.keyGate.isOpen)) && await noDialog() && await rearmed('switchK'), 'M6 Zone 5 key: 12 coins is not enough for 3(4) + 2; the gate stays shut');
  await dial('payDial', 14); await press('switchK');
  ok(await until(() => window.__arena.keyGate.isOpen && !window.__arena.keyGate.r.body.enable, null, 3000), 'M6 Zone 5 key: pay 3(4) + 2 = 14; the lock gate opens');
  // ---- Zone 5: balance lowers the drawbridge
  ok(!(await ev(() => window.__arena.drawbridge.r.body.enable)), 'M6 Zone 5: the drawbridge is up before the answer');
  // worked in the world: no dialog; take weights off the seesaw (a side hit = a tap), the switch puts them back
  const take = async k => {   // one weight off side k (a side hit = a tap); retries if the hit landed inside the 250 ms cooldown
    const n0 = await ev(k => window.__arena.balance[k], k);
    for (let i = 0; i < 6 && (await ev(k => window.__arena.balance[k], k)) === n0; i++) { await ev(k => { const B = window.__arena.balance; B.at = -1e9; B.sides[k === 'l' ? 0 : 1].hit(); }, k); await page.waitForTimeout(80); }
  };
  await put(await ev(() => window.__arena.balance.x - 150), 140);
  ok(await until(() => { const m = window.__arena.registry.get('mission'); return m && m.title === 'Neraca' && /x \+ 3 = 8/.test(m.now) && !('stars' in m); }, null, 3000), 'mission card: at a puzzle the HUD says what it wants and where the plan stands', JSON.stringify(await ev(() => window.__arena.registry.get('mission'))));
  await take('l');
  const tip = await ev(() => { const B = window.__arena.balance; return { l: B.l, r: B.r, angle: B.c.angle, eq: B.eq.text, dialog: !!document.querySelector('.dialog--plan') }; });
  ok(tip.l === 2 && tip.r === 8 && !tip.dialog && !(await ev(() => window.__arena.drawbridge.down)) && await until(() => window.__arena.balance.c.angle > 1, null, 2000), 'M6 Zone 5 balance: taking from one side tips it, in the world (no dialog); the drawbridge stays up', JSON.stringify(tip));
  await ev(() => window.__arena.switch5.hit(1, 1, 'blast'));
  ok(await until(() => { const B = window.__arena.balance; return B.l === 3 && B.r === 8; }, null, 2000) && await rearmed('switch5'), 'M6 Zone 5 balance: the switch puts every weight back');
  for (let i = 0; i < 3; i++) { await take('l'); await take('r'); }
  ok(await until(() => window.__arena.drawbridge.down && window.__arena.drawbridge.r.body.enable && window.__arena.balance.boxTxt.text === '5', null, 3000), 'M6 Zone 5 balance: take 3 from both sides, x = 5; the drawbridge comes down');
  const mt = L.parts.find(p => p.id === 'moat'); await put((mt.x0 + mt.x1) / 2, mt.bank - 80); await page.waitForTimeout(1500);
  ok(await ev(() => { const P = window.__arena.player; return !P.dead && P.b.bottom <= 222; }), 'M6 Zone 5: the player crosses the moat on the drawbridge');

  // ---- save: checkpoint in Zone 5 keeps the solved puzzles; reload resumes them
  const cp = await ev(() => window.__arena.L.checkpoints[5]); await put(cp, 140);
  await until(() => window.__arena.checkpoint.x === window.__arena.L.checkpoints[5], null, 4000); await page.waitForTimeout(300);
  const saved = (await profile()).adventure;
  ok(saved.denai.checkpoint && saved.denai.checkpoint.x === cp && ['gate1', 'pool', 'bridge', 'kstk', 'scale', 'fountain', 'key', 'balance'].every(n => saved.denai.checkpoint.run.solved.includes(n)) && saved.grove.checkpoint === null, 'save: own area (adventure.denai) with the solved puzzles; the Grove area is untouched', JSON.stringify(saved.denai.checkpoint.run));
  await page.reload(); const cont = await page.waitForSelector('[data-act=continue]', { timeout: 30000 }).catch(() => null);
  ok(!!cont, 'title: SAMBUNG offered from the five-zone save'); if (cont) await cont.click(); else await enterGame(page);
  await until(() => window.__arena && window.__arena.player, null, 30000); await page.waitForTimeout(600);
  const res = await ev(() => { const a = window.__arena; return { x: Math.round(a.player.b.center.x), gate1: a.gate1.isOpen, bridge: a.bridge.built, pool: a.gauge.solved, gate4: a.gate4.isOpen, drawbridge: a.drawbridge.down, scale: a.scaleBridge.built, key: a.keyGate.isOpen }; });
  ok(Math.abs(res.x - cp) < 60 && res.gate1 && res.bridge && res.pool && res.gate4 && res.drawbridge && res.scale && res.key, 'resume: back at the Zone 5 checkpoint with every solved puzzle still solved', JSON.stringify(res));

  // ---- Guardian in this map's arena, then the results card and the best run
  await put(L.cx - 600, 140); await answer();
  ok(await until(() => window.__arena.boss.engaged, null, 4000), 'Guardian: wakes after its question in the Zone 5 arena');
  ok(await until(c => window.__arena.cameras.main._bounds.x === c - 840, L.cx, 3000), 'Guardian: the camera frames this map\'s arena');
  const t0 = Date.now();
  while (Date.now() - t0 < 240000) { const st = await ev(() => { const a = window.__arena, g = a.boss, P = a.player; P.hp = 8; P.invulnUntil = a.time.now + 1e5; if (g.exposed) g.hit(3, 1, 'melee'); return g.defeated; }); if (st) break; await page.waitForTimeout(300); }
  ok(await until(() => window.__arena.registry.get('restored') === true && !window.__arena.exit.locked, null, 10000), 'Guardian: defeated, throne restored, exit unlocked');
  await put(L.cx - 490, 140); await page.waitForSelector('[data-results]', { timeout: 8000 }).catch(() => null);
  const card = await ev(() => { const el = document.querySelector('[data-results]'); return el && { title: el.querySelector('#res-title').textContent, kicker: el.querySelector('.res-kicker').textContent, puzzles: (el.querySelector('[data-stat=puzzles] strong') || {}).textContent, keys: !!el.querySelector('[data-stat=keys]') }; });
  ok(card && card.title === 'Takhta Penjaga dipulihkan!' && card.puzzles === '8 / 8' && !card.keys, 'results: five-zone card with "Cabaran matematik 8 / 8"', JSON.stringify(card));
  const fin = (await profile()).adventure;
  ok(fin.denai.best && fin.denai.runs === 1 && fin.denai.checkpoint === null && !fin.grove.best, 'save: best run kept in adventure.denai only', JSON.stringify(fin.denai.best));
  await page.click('[data-act=res-path]');
  // Fasa 2: the five-zone map's home is Dunia; every door is done there, and its menu button leads to the title
  ok(await until(() => window.__dunia && window.__dunia.scene.isActive() && window.__dunia.states && window.__dunia.states.every(x => x === 'done'), null, 15000), 'results: back to Dunia with every door done');
  await page.click('.dunia-bar [data-act=menu]').catch(() => {}); await page.waitForSelector('[data-act=progress]', { timeout: 8000 }).catch(() => null);
  const pbtn = await page.$('[data-act=progress]');
  if (pbtn) { await pbtn.click(); ok(await until(() => !!document.querySelector('[data-adventure=denai]') && !!document.querySelector('[data-adventure="1"]'), null, 5000), 'Kemajuan saya: one card for the five-zone map and one for Lost Grove'); }
  else ok(false, 'Kemajuan saya button on the title');

  // ---- ?peta=grove still opens Lost Grove
  await page.goto(url + '?peta=grove'); await page.waitForSelector('[data-act=play]', { timeout: 30000 }); await enterGame(page);
  ok(!(await page.$('[data-act=continue]')), '?peta=grove: no SAMBUNG (the Grove save area is empty)');
  await until(() => window.__arena && window.__arena.player, null, 30000);
  ok(await ev(() => window.__arena.mapKey === 'grove' && window.__arena.cfg.w === 11400), '?peta=grove: Lost Grove is still there');
  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
