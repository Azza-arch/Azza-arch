// Ekspedisi Berdua e2e, the longer levels (COOP-PLAN.md §11): two Chromium pages on one local co-op server.
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/babak.cjs [shots-dir]
// Both devices have finished the expedition before (all doors open), so each level is entered from its door.
// Covers: the act titles, a stone pushed onto a plate, a key carried, dropped when sent back and used on its lock, a
// spring's bounce, riding a moving platform, a cracked block falling away, the rope pulling the partner up a cliff, a
// lift moved by a plate, a stone filling a hole, and that the server accepted all of that movement (no corrections).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-babak');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const ok = (name, pass, note = '') => { results.push({ name, pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${note ? ' · ' + note : ''}`); };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, want = (id) => !ONLY || ONLY.includes(id);   // ONLY=p3,p4: just those levels
const MOVE_CODES = ['MOVE_TOO_FAR', 'FALL_TOO_FAST', 'RISE_TOO_FAST', 'JUMP_TOO_HIGH', 'INSIDE_SOLID', 'THROUGH_SOLID', 'OUT_OF_BOUNDS'];

(async () => {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  const mk = async (who) => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 620 } });
    await ctx.addInitScript((who) => {
      localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: ['watak-ungu', 'watak-merah'], skin: who === 'A' ? 'watak-ungu' : 'watak-merah', trail: 'jejak-tiada', gems: 0 }));
      const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      localStorage.setItem('denai.pulau.v1', JSON.stringify({ done: 6, stars: {}, day, ms: 0 }));
    }, who);
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`${who}: ${e.message}`); console.log(`[${who} pageerror]`, e.message); });
    page.on('console', m => { if (process.env.TRACE && m.text().startsWith('ERR ')) console.log(`[${who}]`, m.text()); if (m.type() === 'error') console.log(`[${who} ${m.type()}]`, m.text().slice(0, 300)); });
    return page;
  };
  const A = await mk('A'), B = await mk('B');
  const until = async (fn, ms = 8000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return v; await sleep(120); } return v; };
  const geo = (id) => A.evaluate(id => import('./src/coop/pulau/world.js').then(m => JSON.parse(JSON.stringify(m.geometry(id)))), id);
  const me = (p) => p.evaluate(() => { const s = window.__pulau, b = s.player.b; return { level: s.levelId, started: s.started, x: b.center.x, feet: b.bottom, dead: s.player.dead }; });
  const W = (p, f) => p.evaluate(f);
  let code, r0 = 0;
  const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${code}&seat=${seat}&x=${x}&y=${y}`); };
  const rejected = async () => { const r = await (await fetch(`${API}/api/debug/room?room=${code}`)).json(); if (process.env.TRACE) console.log('  rejected', JSON.stringify(r.stats.rejected)); return MOVE_CODES.reduce((n, k) => n + (r.stats.rejected[k] || 0), 0); };
  const closeCard = async (p) => { await p.waitForSelector('.pulau-veil [data-act=start]', { timeout: 4000 }).catch(() => {}); await p.evaluate(() => { const b = document.querySelector('.pulau-veil [data-act=start]'); b && b.click(); }); };
  const enter = async (id) => {   // through the island: both at the level's door
    const inLevel = async () => ((await me(A)).level === id && (await me(B)).level === id);
    if ((await me(A)).level !== 'pulau') { await A.evaluate(() => window.__pulau.vote('pulau')); await B.evaluate(() => window.__pulau.vote('pulau')); await until(async () => (await me(A)).level === 'pulau' && (await me(A)).started && (await me(B)).level === 'pulau', 12000); await sleep(600); }
    const hub = await geo('pulau'), d = hub.doors.find(q => q.id === id);
    await place(1, d.x, d.y); await place(2, d.x + 8, d.y); await sleep(700); await A.keyboard.press('e');
    await until(async () => (await inLevel()) && (await me(A)).started, 12000);
    await sleep(500); await closeCard(A); await closeCard(B); await sleep(500);
    return inLevel();
  };

  await A.goto('http://127.0.0.1:8765/berdua.html');
  await A.waitForSelector('[data-act=create]', { timeout: 20000 }); await sleep(400);
  await A.click('[data-act=create]');
  code = await (await A.waitForSelector('[data-code]', { timeout: 10000 })).getAttribute('data-code');
  await B.goto(`http://127.0.0.1:8765/berdua.html?bilik=${code}`);
  await until(async () => { const a = await me(A).catch(() => null), b = await me(B).catch(() => null); return a && b && a.started && b.started; }, 20000);
  await sleep(800);
  if (process.env.TRACE) for (const p of [A, B]) await p.evaluate(() => window.__berduaNet.on((m) => { if (m.t === 'ERROR') console.log('ERR ' + m.code + ' ' + m.msg); }));

  if (want('p1')) {
  // ── Tahap 1: the acts, a stone onto a plate, the key ──
  ok('p1: entered from its door', await enter('p1'));
  const p1 = await geo('p1');
  ok('p1: four acts, about 190 tiles long, five relics', p1.acts.length === 4 && p1.w >= 180 * 64 && p1.relics.length === 5, `${p1.acts.length} acts, ${p1.w / 64} tiles`);
  const s1 = p1.stones.find(q => q.id === 's1'), d1 = p1.plates.find(q => q.id === 'd1');
  await place(1, s1.x - 30, s1.y); await place(2, s1.x - 140, s1.y); await sleep(900);
  ok('p1: reaching act 3 shows its title', await W(A, () => window.__pulau.things.actSeen === 3));
  await A.keyboard.down('d');
  const onPlate = await until(() => B.evaluate((px) => { const w = window.__pulau.world; return w.stones.s1.x + 32 > px - 32 && w.stones.s1.x + 32 < px + 32 && w.gates.g4; }, d1.x), 12000);
  await A.keyboard.up('d');
  ok('p1: one player pushes the stone onto the plate: the gate opens on both screens', !!onPlate && await W(A, () => window.__pulau.world.gates.g4));
  await A.screenshot({ path: path.join(OUT, '01-p1-batu.png') });
  // the key: taken by touching it, dropped when sent back, then opens its lock
  const k1 = p1.keys[0], g7 = p1.gates.find(q => q.id === 'g7');
  await place(1, k1.x, k1.y); await place(2, k1.x - 160, k1.y);
  ok('p1: touching the key takes it (both screens)', !!await until(() => B.evaluate(() => window.__pulau.world.keys.k1.by === 1), 5000));
  await A.screenshot({ path: path.join(OUT, '02-p1-kunci.png') });
  await A.evaluate(() => window.__pulau.player.die(false)); await sleep(1600);
  ok('p1: sent back, the carrier drops the key', await W(B, () => window.__pulau.world.keys.k1.by === 0));
  const kNow = await W(A, () => window.__pulau.world.keys.k1);
  await place(1, kNow.x, kNow.y); await until(() => A.evaluate(() => window.__pulau.world.keys.k1.by === 1), 5000);
  await place(1, g7.x0 - 30, g7.bottom);
  ok('p1: the key opens its locked gate for both', !!await until(() => B.evaluate(() => window.__pulau.world.gates.g7 && window.__pulau.world.keys.k1.used), 5000));
  await sleep(500); await A.screenshot({ path: path.join(OUT, '03-p1-pintu-kunci.png') });

  }
  if (want('p2')) {
  // ── Tahap 2: a spring, a moving platform, cracked blocks ──
  ok('p2: entered from its door', await enter('p2'));
  const p2 = await geo('p2'), sp = p2.springs[0];
  r0 = await rejected();
  await place(1, sp.x - 70, sp.y); await place(2, sp.x - 260, sp.y); await sleep(900);
  await A.keyboard.down('d');   // walk onto the pad (slow devices run in slow motion: walk until it bounces)
  let top = 1e9, held = true; for (let i = 0; i < 40; i++) { const v = await me(A); top = Math.min(top, v.feet); if (held && v.feet < sp.y - 40) { held = false; await A.keyboard.up('d'); } await sleep(60); }
  if (held) await A.keyboard.up('d');
  const seenTop = await B.evaluate(() => window.__pulau.partner.ty);
  const fps = await A.evaluate(() => window.__pulau.game.loop.actualFps);
  ok('p2: the spring throws you about five tiles up', sp.y - top > 260, `${(sp.y - top).toFixed(0)} px at ${fps.toFixed(0)} fps`);
  await sleep(1500);
  ok('p2: the server accepts the spring\'s bounce', (await rejected()) === r0, `${(await rejected()) - r0} corrections; partner saw ${seenTop}`);
  const m1 = p2.movers[0];
  await place(1, m1.x0 - 40, m1.y0); await place(2, m1.x0 - 120, m1.y0); await sleep(600);
  await until(() => A.evaluate((x0) => Math.abs(window.__pulau.things.movers[0].x - x0) < 2, m1.x0), 9000);
  await place(1, m1.x0 + 64, m1.y0 - 2); await sleep(400);
  r0 = await rejected();
  const ride = await until(async () => (await me(A)).x > m1.x1 + 30, 6000);
  const af = await me(A);
  ok('p2: riding the moving platform carries you across the water', !!ride && !af.dead && Math.abs(af.feet - m1.y0) < 6, `x ${af.x.toFixed(0)}, feet ${af.feet.toFixed(0)}`);
  const ma = await W(A, () => window.__pulau.things.movers[0].x), mb = await W(B, () => window.__pulau.things.movers[0].x);
  ok('p2: both screens show the platform in the same place', Math.abs(ma - mb) < 48, `${ma.toFixed(0)} / ${mb.toFixed(0)}`);
  ok('p2: the server accepts the ride', (await rejected()) === r0);
  await A.screenshot({ path: path.join(OUT, '04-p2-rakit.png') });
  const cb = p2.crumbles[2];
  await place(1, cb.x + 32, cb.y); await place(2, cb.x - 260, cb.y);
  const fell = await until(() => B.evaluate((id) => window.__pulau.things.crumbles.find(o => o.c.id === id).gone, cb.id), 4000);
  ok('p2: a cracked block falls away under you (both screens)', !!fell);
  await sleep(4400);
  ok('p2: ... and comes back a while later', await W(B, () => !window.__pulau.things.crumbles.some(o => o.gone)));

  }
  if (want('p3')) {
  // ── Tahap 3: tied with a rope, the partner pulls you up the cliff ──
  ok('p3: entered from its door', await enter('p3'));
  const p3 = await geo('p3'), rope = p3.ropes[0], cliff = p3.ground.find(g => g.x0 === 94 * 64);
  await place(1, cliff.x0 + 64, cliff.y); await place(2, cliff.x0 - 40, 640 - 5 * 64); await sleep(1000);
  ok('p3: both in the rope stretch: the rope is drawn', await W(B, () => window.__pulau.things.ropeLen !== null));
  r0 = await rejected();
  await A.keyboard.down('d');
  const trace = []; const up = await until(async () => { const b = await me(B), a = await me(A); trace.push(`${a.x.toFixed(0)}:${b.x.toFixed(0)},${b.feet.toFixed(0)}`); return b.feet < cliff.y + 8; }, 9000);
  if (process.env.TRACE) console.log(trace.join(' '));
  await A.keyboard.up('d'); await sleep(600);
  ok('p3: walking away on the cliff top pulls the partner up', !!up, `P2 feet ${(await me(B)).feet.toFixed(0)}, cliff ${cliff.y}`);
  ok('p3: the server accepts the pull', (await rejected()) === r0, `${(await rejected()) - r0} corrections`);
  await B.screenshot({ path: path.join(OUT, '05-p3-tali.png') });

  }
  if (want('p4')) {
  // ── Tahap 4: a lift moved by a plate ──
  ok('p4: entered from its door', await enter('p4'));
  const p4 = await geo('p4'), lift = p4.movers[0], h1 = p4.plates.find(q => q.id === 'h1');
  await place(2, lift.x0 + 64, lift.y0); await place(1, h1.x, h1.y); await sleep(400);
  r0 = await rejected();
  const lifted = await until(async () => (await me(B)).feet <= lift.y1 + 4, 6000);
  ok('p4: standing on the plate sends the lift up with the partner on it', !!lifted, `P2 feet ${(await me(B)).feet.toFixed(0)} → ${lift.y1}`);
  ok('p4: the server accepts the lift', (await rejected()) === r0);
  await B.screenshot({ path: path.join(OUT, '06-p4-lif.png') });

  }
  if (want('p5')) {
  // ── Tahap 5: a stone into a hole ──
  ok('p5: entered from its door', await enter('p5'));
  const p5 = await geo('p5'), st = p5.stones[0];
  await place(1, st.x - 30, st.y); await place(2, st.x - 160, st.y); await sleep(800);
  await A.keyboard.down('d');
  const filled = await until(() => B.evaluate((y) => window.__pulau.world.stones.s1.y > y + 32, st.y), 20000);
  if (process.env.TRACE) console.log(JSON.stringify(await A.evaluate(() => ({ st: window.__pulau.world.stones, me: [window.__pulau.player.b.center.x, window.__pulau.player.b.bottom], L: window.__pulau.world.lantern }))));
  await A.keyboard.up('d');
  ok('p5: the stone drops into the hole and fills it (both screens)', !!filled && await W(A, () => window.__pulau.things.stones[0].ty > window.__pulau.geo.stones[0].y + 32));
  await A.screenshot({ path: path.join(OUT, '07-p5-lubang.png') });

  }
  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close(); srv.close && srv.close();
  const fail = results.filter(r => !r.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
