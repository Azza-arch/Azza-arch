// DENAI lore, scene 3 "Peta denai": entering a world from a meadow shows the denai map (the traveller walks from the last world to
// the chosen one, then the world's room opens); a beaten boss's piece of denai is whole, the others broken; a tap, Enter or the
// Langkau button skips it; Tingkatan 2 worlds go through it too; automated browsers skip it unless asked (?cerita=…), so the
// existing tests keep their timing. Denai bercantum is part of it: the first map after a boss is beaten joins that world's piece
// on screen (once a world, denai.cerita.v1 cantum). Usage: node tests/e2e/cerita-peta.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));
const lvAll = (ws, boss) => { const lv = {}; ws.forEach(w => { lv[w] = {}; for (let n = 1; n <= 8; n++) if (n < 8 || boss.includes(w)) lv[w][n] = 2; }); return lv; };

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const page = async (human, prog) => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    if (human) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(url); await p.evaluate(pr => { localStorage.clear(); localStorage.setItem('denai.shop.v1', JSON.stringify({ v: 1, picked: true }));
      localStorage.setItem('denai.cerita.v1', JSON.stringify({ v: 1, seen: { intro: true }, cantum: [], pos: 0 })); if (pr) localStorage.setItem('denai.dunia.v1', JSON.stringify(pr)); }, prog);
    await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 }); await p.click('[data-act=play]');
    await p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 }); return p;
  };
  const ev = (p, f, a) => p.evaluate(f, a);
  const peta = p => p.waitForFunction(() => window.__peta && !window.__peta.done && window.__game.scene.isActive('Peta'), null, { timeout: 30000 });
  const room = (p, w) => p.waitForFunction(r => window.__dunia && window.__dunia.room === r && window.__dunia.scene.isActive() && window.__dunia.player, w, { timeout: 30000 });
  const pieceState = p => ev(p, () => window.__game.scene.getScene('Peta').pieces.map(t => (t.some(im => im.getData('gone')) ? 'putus' : 'cantum')));

  // 1. world 1's boss beaten, world 2 open: door 1 goes through the map into world 1's room
  {
    const p = await page(true, { v: 1, reached: 1, done: [0], last: 0, lv: lvAll([0], [0]) });
    await ev(p, () => window.__dunia.enter(window.__dunia.objs.z0.s)); await peta(p);
    ok(true, 'entering world 1 from the meadow shows the denai map');
    ok(await ev(p, () => window.__peta.cantum.join()) === '0', 'world 1\'s boss is beaten and its piece has not joined yet: it joins on this map');
    ok((await pieceState(p))[0] === 'putus', 'the piece starts broken');
    if (shotDir) { await p.waitForTimeout(450); await p.screenshot({ path: `${shotDir}/cantum-mid.png` }); }
    await p.waitForFunction(() => window.__peta.phase !== 'cantum' && window.__peta.phase !== 'in', null, { timeout: 15000 });
    const ps = await pieceState(p);
    ok(ps[0] === 'cantum' && ps.slice(1).every(x => x === 'putus'), 'world 1 (boss beaten): its denai whole; the other 12 broken', ps.join(','));
    ok(await ev(p, () => window.__game.scene.getScene('Peta').isles.length) === 13 && await ev(p, () => !!window.__game.scene.getScene('Peta').isles[12].tower), '13 worlds on the map, Menara Trigo at the end');
    ok(!!(await p.$('#cerita-skip')), 'a Langkau button');
    if (shotDir) await p.screenshot({ path: `${shotDir}/peta-1.png` });
    const t0 = Date.now(); await room(p, 0); const dt = Date.now() - t0;
    ok(await ev(p, () => window.__peta.done && !window.__peta.skipped), 'it plays to its end by itself, then world 1\'s room opens', dt + ' ms');
    ok(await ev(p, () => JSON.parse(localStorage.getItem('denai.cerita.v1')).pos) === 0, 'the traveller\'s place is kept in denai.cerita.v1');
    ok(await ev(p, () => JSON.parse(localStorage.getItem('denai.dunia.v1')).last) === 0, 'denai.dunia.v1 keeps its own fields as before');

    // 2. back on the meadow; world 2: a tap on the map skips it
    await ev(p, () => window.__dunia.scene.restart({})); await p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
    await ev(p, () => window.__dunia.enter(window.__dunia.objs.z1.s)); await peta(p);
    ok(await ev(p, () => window.__peta.cantum.length) === 0 && (await pieceState(p))[0] === 'cantum', 'next map: world 1\'s piece is simply whole (the join plays once)');
    ok(await ev(p, () => JSON.parse(localStorage.getItem('denai.cerita.v1')).cantum.join()) === '0', 'denai.cerita.v1 remembers the join');
    ok(await ev(p, () => window.__peta.from === 0 && window.__peta.to === 1), 'the walk starts where the traveller last stood (world 1) and ends at world 2');
    await p.mouse.click(640, 360); await room(p, 1);
    ok(await ev(p, () => window.__peta.skipped === true), 'a tap skips the map into world 2\'s room');

    // 3. Enter skips
    await ev(p, () => window.__dunia.scene.restart({})); await p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
    await ev(p, () => window.__dunia.enter(window.__dunia.objs.z0.s)); await peta(p); await p.waitForTimeout(200);
    await p.keyboard.press('Enter'); await room(p, 0);
    ok(await ev(p, () => window.__peta.skipped === true && window.__peta.from === 1 && window.__peta.to === 0), 'Enter skips it too (the walk back from world 2 to world 1)');
    await p.context().close();
  }

  // 4. Tingkatan 2: a world door on the T2 meadow goes through the map as well (and up the ladder)
  {
    const p = await page(true, { v: 1, reached: 4, done: [0, 1, 2, 3, 4], last: 4, lv: lvAll([0, 1, 2, 3, 4], [0, 1, 2, 3, 4]) });
    await ev(p, () => window.__dunia.scene.restart({ region: 2 })); await p.waitForFunction(() => window.__dunia && window.__dunia.region === 2 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
    await ev(p, () => window.__dunia.enter(window.__dunia.objs.w5.s)); await peta(p);
    ok(await ev(p, () => window.__peta.cantum.join()) === '0,1,2,3,4', 'five beaten worlds never joined on screen: all five join on this map');
    await p.waitForFunction(() => window.__peta.phase !== 'cantum' && window.__peta.phase !== 'in', null, { timeout: 15000 });
    const ps = await pieceState(p);
    ok(ps.slice(0, 5).every(x => x === 'cantum') && ps.slice(5).every(x => x === 'putus'), 'Tingkatan 1 all beaten: five pieces whole, the rest broken', ps.join(','));
    ok(await ev(p, () => window.__peta.to === 5), 'world 6 (Tingkatan 2) goes through the map');
    if (shotDir) await p.screenshot({ path: `${shotDir}/peta-t2.png` });
    await room(p, 5); ok(true, 'then world 6\'s room opens');
    await p.context().close();
  }

  // 5. automated browser without ?cerita: no map (the existing tests' timing is unchanged); ?cerita=peta and DENAI_CERITA.play work
  {
    const p = await page(false, null);
    await ev(p, () => window.__dunia.enter(window.__dunia.objs.z0.s)); await room(p, 0);
    ok(await ev(p, () => !window.__peta), 'automated browser: straight into the room, no map');
    await p.goto(url + '?cerita=peta&dari=0&ke=4'); await peta(p);
    ok(await ev(p, () => window.__peta.from === 0 && window.__peta.to === 4), '?cerita=peta&dari=0&ke=4 opens the map for a recording');
    await room(p, 4); ok(true, '…then world 5\'s room');
    await ev(p, () => window.DENAI_CERITA.play('peta', { dari: 4, ke: 2 })); await peta(p);
    ok(await ev(p, () => window.__peta.from === 4 && window.__peta.to === 2), 'DENAI_CERITA.play(\'peta\', { dari, ke })');
    await room(p, 2);
    await ev(p, () => window.DENAI_CERITA.play('cantum', { w: 3 })); await peta(p);
    ok(await ev(p, () => window.__peta.cantum.join()) === '3', 'DENAI_CERITA.play(\'cantum\', { w }) plays a join for a recording');
    await room(p, 3);
    await p.context().close();
  }

  ok(errors.length === 0, 'no page errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
