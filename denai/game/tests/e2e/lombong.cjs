// Misi Berdua 2 (Lombong) e2e: two Chromium pages on one local co-op server (wrangler dev).
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/lombong.cjs [shots-dir]
// Covers: the M2 door, only 4 of 6 stations open (closed boards, dead dials), the mine lift (bottom plate sends it up with
// the partner, top plate calls it up for the other), the four open stations open the gate, results and Main lagi.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-lombong');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const ok = (name, pass, note = '') => { results.push({ name, pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${note ? ' · ' + note : ''}`); };

(async () => {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  const mk = async (who) => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 620 } });
    await ctx.addInitScript(() => localStorage.removeItem('denai.pulau.v1'));
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`${who}: ${e.message}`); console.log(`[${who} pageerror]`, e.message); });
    return page;
  };
  const A = await mk('A'), B = await mk('B');
  const view = p => p.evaluate(() => { const s = window.__pulau; if (!s || !s.scene.isActive()) return null; const b = s.player.b, w = s.world;
    return { level: s.levelId, x: b.center.x, feet: b.bottom, started: s.started, done: s.done, gates: w ? w.gates : {}, misi: w && w.misi,
      card: document.querySelector('#ui .dialog--res') ? 'results' : (document.querySelector('.pulau-veil') || {}).dataset?.card || null,
      toast: (document.querySelector('.pulau-toast:not([hidden])') || {}).textContent || '', top: (document.querySelector('.pulau-relic') || {}).textContent || '' }; });
  const until = async (fn, ms = 8000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return v; await sleep(150); } return v; };
  const geo = (p, id) => p.evaluate(id => import('./src/coop/pulau/world.js').then(m => JSON.parse(JSON.stringify(m.geometry(id)))), id);
  let code;
  const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${code}&seat=${seat}&x=${x}&y=${y}`); };
  const room = async () => (await fetch(`${API}/api/debug/room?room=${code}`)).json();
  const closeCard = async (p) => { await p.waitForSelector('.pulau-veil [data-act=start]', { timeout: 4000 }).catch(() => {}); await p.evaluate(() => { const b = document.querySelector('.pulau-veil [data-act=start]'); b && b.click(); }); };
  const face = (p, d) => p.evaluate(d => { window.__pulau.player.face = d; }, d);
  const press = async (p, n, gap = 160) => { for (let i = 0; i < n; i++) { await p.keyboard.press('e'); await sleep(gap); } };


  await A.goto('http://127.0.0.1:8765/berdua.html'); await A.waitForSelector('[data-act=create]', { timeout: 20000 }); await sleep(300);
  await A.click('[data-act=create]');
  code = await (await A.waitForSelector('[data-code]', { timeout: 10000 })).getAttribute('data-code');
  await B.goto(`http://127.0.0.1:8765/berdua.html?bilik=${code}`);
  ok('both land on Pulau Kembar', !!(await until(async () => { const v = await view(A); return v && v.started && v.level === 'pulau'; }, 20000)) && !!(await until(async () => { const v = await view(B); return v && v.started; }, 20000)));

  const hub = await geo(A, 'pulau'), dm = hub.doors.find(d => d.id === 'm2');
  ok('the island has a second Misi door, M2 (Lombong)', !!dm && dm.n === 0 && dm.tag === 'M2' && dm.x > hub.doors.find(d => d.id === 'm1').x);
  await place(1, dm.x, dm.y); await place(2, dm.x + 8, dm.y); await sleep(900);
  await A.screenshot({ path: path.join(OUT, '01-pintu-m2.png') });
  await A.keyboard.press('e');
  ok('both at M2 enter Lombong', !!(await until(async () => { const v = await view(A); return v && v.level === 'm2' && v.started; }, 12000)) && !!(await until(async () => { const v = await view(B); return v && v.level === 'm2'; }, 12000)));
  await sleep(600);
  const kick = await A.evaluate(() => (document.querySelector('.pulau-veil .pulau-kicker') || {}).textContent || '');
  ok('the card says 4 of 6 stations are open', /4 daripada 6/.test(kick), kick);
  await A.screenshot({ path: path.join(OUT, '02-kad.png') });
  await closeCard(A); await closeCard(B); await sleep(300);

  const g = await geo(A, 'm2'), r0 = await room(), v0 = await view(A);
  const offIds = Object.keys(v0.misi.stations).filter(k => v0.misi.stations[k].off), onIds = Object.keys(v0.misi.stations).filter(k => !v0.misi.stations[k].off);
  ok('this round: 4 stations open, 2 closed, the top bar counts to 4', onIds.length === 4 && offIds.length === 2 && /0\/4/.test(v0.top), `${onIds} · ${v0.top}`);
  const offSq = g.stations.find(q => q.id === offIds[0]), offIdx = g.stations.indexOf(offSq);
  await place(1, offSq.dials[0].x, offSq.dials[0].y); await place(2, offSq.x + 30, offSq.y); await sleep(900);
  const offBoard = await A.evaluate(i => window.__pulau.stationObjs[i].board.text, offIdx);
  ok('a closed station\'s board says so', /tutup/i.test(offBoard), offBoard.replace(/\n/g, ' '));
  await A.screenshot({ path: path.join(OUT, '03-stesen-tutup.png') });
  await face(A, 1); await press(A, 2); await sleep(400);
  ok('its dial does nothing', (await view(A)).misi.stations[offSq.id].off && !(await view(A)).misi.stations[offSq.id].v);

  // the mine lift: one stands on the bottom plate, the other rides up; then the top plate calls it up again
  const lf = g.movers[0], [h1, h2] = g.plates;
  await place(1, lf.x0 + 64, lf.y0); await place(2, h1.x, h1.y); await sleep(600);
  const upA = await until(async () => { const v = await view(A); return Math.abs(v.feet - lf.y1) < 8 && v; }, 7000);
  ok('bottom plate held: the lift carries the partner up', !!upA, upA ? `feet ${upA.feet}` : `feet ${(await view(A)).feet}`);
  await A.screenshot({ path: path.join(OUT, '04-lif.png') });
  await place(1, lf.x0 + 128 + 40, lf.y1); await place(2, lf.x0 - 420, lf.y0); await sleep(600);
  const down = await until(async () => { const r = await room(); return r.game && r.game.lifts && r.game.lifts.lf.dir < 0 && r; }, 3000);
  ok('off both plates: the lift goes back down', !!down);
  await sleep(2600); await place(2, lf.x0 + 64, lf.y0); await sleep(800); await place(1, h2.x, h2.y);
  const upB = await until(async () => { const v = await view(B); return Math.abs(v.feet - lf.y1) < 8 && v; }, 7000);
  const dbg = upB ? '' : JSON.stringify({ A: await view(A).then(v => [v.x, v.feet]), B: await view(B).then(v => [v.x, v.feet]), plates: (await room()).game?.plates, lifts: (await room()).game?.lifts, h2: [h2.x, h2.y], lf });
  ok('top plate held: the lift brings the other one up', !!upB, upB ? `feet ${upB.feet}` : `feet ${(await view(B)).feet} ${dbg}`);

  // the four open stations, straight to the right answers
  const setDial = async (p, seat, dial, target, cur) => { await place(seat, dial.x, dial.y); await sleep(600); const d = target >= cur ? 1 : -1; await face(p, d); await press(p, Math.abs(target - cur)); };
  for (const sq of g.stations.filter(q => onIds.includes(q.id))) {
    const cur = (await view(A)).misi.stations[sq.id], [x, y] = r0.misiAnswers[sq.id];
    await setDial(A, 1, sq.dials[0], x, cur.v[0]); await setDial(B, 2, sq.dials[1], y, cur.v[1]); await sleep(400);
    const [la, lb] = g.levers.filter(l => l.group === sq.id);
    await place(1, la.x, la.y); await place(2, lb.x, lb.y); await sleep(700);
    await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(800);
  }
  const w3 = await view(A);
  ok('four open stations solved: the misi gate opens', w3.misi.solved === 4 && w3.gates.gx && /4\/4/.test(w3.top), `${w3.misi.solved} ${w3.top}`);
  await A.screenshot({ path: path.join(OUT, '05-pintu-buka.png') });

  await place(1, g.exit.x - 10, g.exit.y); await place(2, g.exit.x + 10, g.exit.y);
  await until(() => A.evaluate(() => !!document.querySelector('[data-cine]')), 6000);
  for (const p of [A, B]) await p.evaluate(() => document.querySelector('[data-cine]')?.click());
  const ra = await until(async () => (await view(A)).card === 'results', 8000), rb = await until(async () => (await view(B)).card === 'results', 8000);
  ok('both at the flag finish Lombong', ra && rb);
  await sleep(500); await A.screenshot({ path: path.join(OUT, '06-keputusan.png') });
  const prog = await A.evaluate(() => JSON.parse(localStorage.getItem('denai.pulau.v1') || '{}'));
  ok('Lombong keeps its own stars and best time', prog.stars && prog.stars.m2 >= 1 && prog.bt && prog.bt.m2 > 0 && !prog.stars.m1, JSON.stringify(prog));

  // Main lagi: a new round can open a different set of stations
  await A.evaluate(() => document.querySelector('#ui .dialog--res [data-go=m2]').click()); await sleep(400);
  await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go=m2]').click());
  const again = await until(async () => { const v = await view(A); return v && v.level === 'm2' && !v.done && v.misi && v.misi.solved === 0 && v; }, 12000);
  ok('Main lagi: back in Lombong with a fresh round of 4 open stations', !!again && Object.values(again.misi.stations).filter(s => !s.off).length === 4, again ? Object.keys(again.misi.stations).filter(k => !again.misi.stations[k].off).join(',') : '');
  await sleep(700); await closeCard(A); await closeCard(B); await sleep(300);
  const reopened = await A.evaluate(() => window.__pulau.stationObjs.map(o => o.off + ':' + o.board.text.split('\n')[0]).join(' | '));
  ok('boards follow the new round (closed and open ones redrawn)', !reopened.includes('undefined'), reopened);

  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const f = results.filter(r => !r.pass).length;
  console.log(f ? `${f} FAILED` : 'all passed');
  await browser.close(); srv.close && srv.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
