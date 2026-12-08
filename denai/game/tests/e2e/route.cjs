// P1a acceptance route (P1 Spec §1.3 steps 1-5, and step 6 in touch emulation).
// Usage: node tests/e2e/route.cjs [--touch] [--runs N] [--shots DIR]
// Drives the real game in Chromium through the keyboard (or the on-screen touch buttons) and checks game state.
const { chromium, devices } = require('playwright');
const { start } = require('./server.cjs');

const args = process.argv.slice(2), TOUCH = args.includes('--touch');
const RUNS = +(args[args.indexOf('--runs') + 1] || 0) || 1;
const SHOTS = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); if (!ok) throw new Error('failed: ' + name); };

async function run(url, n) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });   // no GPU in CI containers
  // DPR 1 and small canvases: this container renders on the CPU (~8 FPS at 1280x800, ~40 at 640x360)
  const ctx = TOUCH ? await browser.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: 812, height: 375 }, deviceScaleFactor: 1 })
    : await browser.newContext({ viewport: { width: 640, height: 360 } });
  const page = await ctx.newPage();
  const errors = [], requests = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.on('request', r => requests.push(r.url()));
  const content = { items: [] };   // every pack the build lists (P2: five skills), else the P1b gate pack or the P1a placeholders
  const idx = await fetch(url.split('?')[0] + 'content/index.json').then(r => r.ok ? r.json() : null).catch(() => null);
  for (const f of idx ? idx.packs.map(p => 'content/' + p) : ['content/alg-lin-eq1.json', 'content/gate-p1a.json']) { const r = await fetch(url.split('?')[0] + f); if (r.ok) content.items.push(...(await r.json()).items); }
  const P1B = content.items.some(i => i.skill === 'ALG.LIN.EQ1');
  let askedSkill = 'ALG.LIN.EQ1';
  const st = () => page.evaluate(() => { const a = window.__arena, p = a && a.player; return a ? { vx: Math.round(p.b.velocity.x), face: p.face, g: p.b.blocked.down, x: Math.round(p.b.center.x), y: Math.round(p.b.center.y), dead: p.dead, hp: p.hp, gate: a.gate1.isOpen, cp: a.checkpoint, now: a.time.now, paused: a.paused, status: a.sys.settings.status, foe: a.enemies[0] && { x: a.enemies[0].b.center.x, dead: a.enemies[0].dead } } : null; });

  // input: keyboard, or the DOM touch buttons via pointer events (the same path a finger takes)
  const K = { left: 'a', right: 'd', jump: 'Space', fire: 'j', melee: 'k' };
  const down = k => TOUCH ? page.evaluate(k => { const e = document.querySelector(`#touch [data-k=${k}]`); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 10 + k.length, pointerType: 'touch' })); }, k) : page.keyboard.down(K[k]);
  const up = k => TOUCH ? page.evaluate(k => { const r = document.getElementById('touch'); r.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 10 + k.length, pointerType: 'touch' })); }, k) : page.keyboard.up(K[k]);
  const tap = async (k, ms = 120) => { await down(k); await page.waitForTimeout(ms); await up(k); };
  const click = sel => TOUCH ? page.tap(sel) : page.click(sel);
  const until = async (fn, ms, step = 50) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (s && fn(s)) return s; await page.waitForTimeout(step); } return st(); };
  async function walkTo(x, opts = {}) {
    await down('right');
    const s = await until(s => s.x >= x || s.dead || (opts.stopIf && opts.stopIf(s)), opts.ms || 15000, 30);
    await up('right'); return s;
  }

  try {
    console.log(`--- run ${n} (${TOUCH ? 'touch, 812x375' : 'keyboard, 640x360'})`);
    await page.goto(url + (TOUCH ? '&touch=1' : ''));
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await page.reload();
    await page.waitForSelector('[data-act=play]', { timeout: 20000 });
    if (SHOTS && n === 1) await page.screenshot({ path: `${SHOTS}/${TOUCH ? 'touch' : 'kb'}-1-title.png` });
    await click('[data-act=play]');
    let s = await until(s => true, 20000);
    check('1. Play loads the Grove', s && s.x > 0);
    await page.waitForTimeout(800);
    check('1. no console errors after load', errors.length === 0, errors.join(' | '));

    // 2. walk right, jump onto the first ledge (x 500-692, y 300), hit the switch at x 720
    // take off from a standstill at x <= 380: the ledge (x 500-692, top y 308) has a solid side. Up to 3 tries, as a player would.
    for (let i = 0; i < 3; i++) {
      s = await until(s => true, 100);
      if (s.x > 380 || i === 0) { if (s.x > 380) { await down('left'); s = await until(s => s.x <= 360, 6000, 16); await up('left'); } else { s = await walkTo(350); } }
      s = await until(s => Math.abs(s.vx) < 5 && s.g, 3000);
      await down('right'); await down('jump'); s = await until(s => s.g && s.y < 300, 2500, 16); await up('jump'); await up('right');
      if (s.g && s.y < 300) break;
    }
    check('2. jumped onto the first ledge', s.g && s.y < 300, `x ${s.x} y ${s.y}`);
    s = await walkTo(880);                        // drop off the ledge; the closed root gate (x 920) stops the hero
    s = await until(s => s.y > 330, 3000);
    // face the switch (x 720) from x <= 820 and shoot it. Close range on purpose: bolt life is 800 ms of scene time but bolts move
    // one physics step per rendered frame, so at a low frame rate they fall short (finding P1A-F1, docs/P1A_REPORT.md)
    await down('left'); s = await until(s => s.face === -1 && s.x <= 820, 6000, 16); await up('left');
    await down('fire');                                        // held until the question opens (frame-rate independent)
    await page.waitForSelector('.dialog--q', { timeout: 8000 }).finally(() => up('fire'));
    check('3. question gate opened a question', true);
    s = await until(s => s.status === Phaser_PAUSED, 2000); check('3. level paused during the question', s.status === Phaser_PAUSED, 'status ' + s.status);
    if (SHOTS && n === 1) await page.screenshot({ path: `${SHOTS}/${TOUCH ? 'touch' : 'kb'}-2-question.png` });

    // 3. answer wrong once (hint), then right
    const qid = await page.getAttribute('.dialog--q', 'data-qid');
    const it = content.items.find(i => i.id === qid); if (it && it.skill) askedSkill = it.skill;
    const answerSeq = it.type === 'game_gate' || it.type === 'order' ? it.answer : [String(it.answer)];
    const wrongSeq = it.type === 'game_gate' || it.type === 'order' ? [...it.answer].reverse() : [String(it.type === 'choose' ? it.options.find(o => o !== it.answer) : it.type === 'symbol' ? ['<', '=', '>'].find(o => o !== it.answer) : !it.answer)];
    for (const v of wrongSeq) await click(`.dialog--q .answer[data-v="${v}"]:not([aria-disabled="true"])`);
    await page.waitForSelector('.dialog--q .hint', { timeout: 3000 });
    check('3. wrong answer shows a hint', true, qid);
    for (const v of answerSeq) await click(`.dialog--q .answer[data-v="${v}"]:not([aria-disabled="true"])`);
    await page.waitForSelector('.dialog--q .feedback--right', { timeout: 3000 });
    await click('[data-act=next]');
    s = await until(s => s.gate, 3000);
    check('3. right answer opens the gate', s.gate);
    s = await until(s => s.status === Phaser_RUNNING, 3000);
    const x0 = s.x; await down('left'); s = await until(s => s.x < x0 - 20, 4000); await up('left');
    check('3. movement possible after the question', s.status === Phaser_RUNNING && s.x < x0 - 20, `x ${x0} -> ${s.x}`);

    // 4. pause (Esc, then the on-screen button), 5 s, resume: clock and enemies frozen
    for (const how of ['esc', 'button']) {
      if (how === 'esc') { if (TOUCH) { continue; } await page.keyboard.press('Escape'); } else await click('#pausebtn');
      await page.waitForSelector('[data-pause]', { timeout: 3000 });
      const a = await st(); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const a1 = await st();
      check(`4. pause (${how}): frozen one frame after pausing`, a1.now === a.now && a1.foe.x === a.foe.x, `t ${a.now}->${a1.now}`);
      await page.waitForTimeout(5000);
      const b = await st();
      check(`4. pause (${how}): clock and enemy unchanged after 5 s`, b.now === a.now && b.foe.x === a.foe.x);
      await click('[data-act=pause-resume]');
      await page.waitForTimeout(600);
      const c = await st();
      check(`4. resume (${how}): game runs again`, c.status === Phaser_RUNNING && c.now > b.now && c.now - b.now < 1500, `advanced ${Math.round(c.now - b.now)} ms`);
    }

    // 5. jump the gap (x 1000-1096), deal with the stalker, reach the checkpoint at x 1750, reload
    s = await walkTo(955);
    await down('right'); await tap('jump', 380); s = await until(s => s.x > 1110, 3000); await up('right');
    check('2. jumped the first gap', s.x > 1110 && !s.dead, `x ${s.x}`);
    s = await walkTo(1240);                       // the Grove Stalker patrols x 1400-1700: wait for it here and shoot
    await down('fire'); s = await until(s => !s.foe || s.foe.dead || s.dead, 25000); await up('fire');
    check('5. Grove Stalker defeated', s.foe && s.foe.dead && !s.dead, `hp ${s.hp}`);
    s = await walkTo(1760, { ms: 25000 });
    s = await until(s => s.cp && s.cp.x === 1750, 4000);
    check('5. reached the checkpoint', s.cp && s.cp.x === 1750, `x ${s.x} hp ${s.hp}`);
    if (SHOTS && n === 1) await page.screenshot({ path: `${SHOTS}/${TOUCH ? 'touch' : 'kb'}-3-checkpoint.png` });
    await page.reload();
    await page.waitForSelector('[data-act=continue]', { timeout: 20000 });
    await click('[data-act=continue]');
    s = await until(s => true, 20000); await page.waitForTimeout(500); s = await st();
    check('5. reload respawns at the checkpoint', Math.abs(s.x - 1750) < 40, `x ${s.x}`);
    if (P1B) {   // P1b: the answer was recorded as live evidence and the checkpoint lives in the unified profile
      const d = await page.evaluate(sk => ({ rec: window.DENAI.record(sk), keys: Object.keys(localStorage), prof: JSON.parse(localStorage.getItem('denai-unified-v1') || 'null') }), askedSkill);
      check('P1b: the gate answer was recorded (first attempt wrong, hint shown)', d.rec.evidence.length >= 2 && d.rec.evidence[0].source === 'live' && d.rec.evidence[0].ok === false, JSON.stringify(d.rec.evidence.map(a => [a.item, a.attemptNo, a.ok])));
      check('P1b: checkpoint stored in denai-unified-v1; no temporary P1a key', d.prof && d.prof.adventure.grove.checkpoint && d.prof.adventure.grove.checkpoint.x === 1750 && !d.keys.includes('denai-proto-p1a'), d.keys.join(','));
    }
    check('all steps: no console errors', errors.length === 0, errors.join(' | '));
    check('no PeerJS or PlayFab request', !requests.some(u => /peerjs|playfab/i.test(u)));
  } finally { await browser.close(); }
}
const Phaser_RUNNING = 5, Phaser_PAUSED = 6;   // Phaser.Scenes.RUNNING / PAUSED

(async () => {
  const { srv, url } = await start(0, 'peta=grove');
  let pass = 0;
  try { for (let i = 1; i <= RUNS; i++) { try { await run(url, i); pass++; } catch (e) { console.log('RUN FAILED:', e.message); } } }
  finally { srv.close(); }
  console.log(`\n${pass}/${RUNS} runs passed`);
  process.exit(pass === RUNS ? 0 : 1);
})();
