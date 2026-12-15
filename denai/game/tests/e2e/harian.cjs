// Cabaran Harian e2e: two Chromium pages on one local co-op server (wrangler dev), then a second room.
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/harian.cjs [shots-dir]
// Covers: the H door, the short card with today's date, six open stations, results with the streak and no replay, the
// door marked done today, and another room the same day getting the same questions.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-harian');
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

  const hub = await geo(A, 'pulau'), dh = hub.doors.find(d => d.id === 'hx');
  ok('the island has the Cabaran Harian door, H, last', !!dh && dh.tag === 'H' && dh === hub.doors[hub.doors.length - 1]);
  const label0 = await A.evaluate(() => window.__pulau.doorObjs.find(o => o.d.id === 'hx').st.text);
  ok('the door says today\'s questions are waiting', /hari ini/.test(label0), label0);
  await place(1, dh.x, dh.y); await place(2, dh.x + 8, dh.y); await sleep(900);
  await A.screenshot({ path: path.join(OUT, '01-pintu-h.png') });
  await A.keyboard.press('e');
  ok('both at H enter the challenge', !!(await until(async () => { const v = await view(A); return v && v.level === 'hx' && v.started; }, 12000)) && !!(await until(async () => { const v = await view(B); return v && v.level === 'hx'; }, 12000)));
  await sleep(600);
  const card = await A.evaluate(() => [...document.querySelectorAll('.pulau-veil .pulau-card > *')].map(e => e.textContent.trim()).filter(Boolean));
  ok('a short card: date, name, two sentences, keys, button', /^Cabaran harian · \d+ \w+$/.test(card[0]) && card[1] === 'Cabaran Harian' && card[2].split('. ').length === 2 && card.length === 5, JSON.stringify(card));
  await A.screenshot({ path: path.join(OUT, '02-kad.png') });
  await closeCard(A); await closeCard(B); await sleep(300);

  const g = await geo(A, 'hx'), r0 = await room(), v0 = await view(A);
  ok('all six stations open, the top bar counts to 6', Object.values(v0.misi.stations).filter(s => !s.off).length === 6 && /0\/6/.test(v0.top), v0.top);

  const setDial = async (p, seat, dial, target, cur) => { await place(seat, dial.x, dial.y); await sleep(600); const d = target >= cur ? 1 : -1; await face(p, d); await press(p, Math.abs(target - cur)); };
  for (const sq of g.stations) {
    const cur = (await view(A)).misi.stations[sq.id], [x, y] = r0.misiAnswers[sq.id];
    await setDial(A, 1, sq.dials[0], x, cur.v[0]); await setDial(B, 2, sq.dials[1], y, cur.v[1]); await sleep(400);
    const [la, lb] = g.levers.filter(l => l.group === sq.id);
    await place(1, la.x, la.y); await place(2, lb.x, lb.y); await sleep(700);
    await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(800);
  }
  const w3 = await view(A);
  ok('six stations solved: the gate opens', w3.misi.solved === 6 && w3.gates.gx, w3.top);

  await place(1, g.exit.x - 10, g.exit.y); await place(2, g.exit.x + 10, g.exit.y);
  await until(() => A.evaluate(() => !!document.querySelector('[data-cine]')), 6000);
  for (const p of [A, B]) await p.evaluate(() => document.querySelector('[data-cine]')?.click());
  const ra = await until(async () => (await view(A)).card === 'results', 8000), rb = await until(async () => (await view(B)).card === 'results', 8000);
  ok('both at the flag finish the challenge', ra && rb);
  await sleep(500); await A.screenshot({ path: path.join(OUT, '03-keputusan.png') });
  const res = await A.evaluate(() => document.querySelector('#ui .dialog--res').textContent.replace(/\s+/g, ' '));
  ok('the results card: Cabaran Harian, streak, no Main lagi', /CABARAN HARIAN/i.test(res) && /1 hari berturut-turut/.test(res) && !/Main lagi/.test(res) && !(await A.$('#ui .dialog--res [data-go=hx]')), res.slice(0, 260));
  const prog = await A.evaluate(() => JSON.parse(localStorage.getItem('denai.pulau.v1') || '{}'));
  ok('the device keeps today\'s time and the streak', prog.daily && prog.daily.n === 1 && prog.daily.t > 0, JSON.stringify(prog.daily));

  await A.evaluate(() => document.querySelector('#ui .dialog--res [data-go=pulau]').click()); await sleep(300);
  await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go=pulau]').click());
  ok('back to the island together', !!(await until(async () => { const v = await view(A); return v && v.level === 'pulau' && v.started; }, 12000)));
  await sleep(800);
  const label1 = await A.evaluate(() => window.__pulau.doorObjs.find(o => o.d.id === 'hx').st.text);
  ok('the door now says done today, with the streak', /Siap hari ini · 1 hari/.test(label1), label1);
  await place(1, dh.x - 30, dh.y); await place(2, dh.x - 60, dh.y); await sleep(900);
  await A.screenshot({ path: path.join(OUT, '04-pintu-siap.png') });

  // a second room the same day gets the same round
  const C = await mk('C'); await C.goto('http://127.0.0.1:8765/berdua.html'); await C.waitForSelector('[data-act=create]', { timeout: 20000 }); await sleep(300);
  await C.click('[data-act=create]');
  const code2 = await (await C.waitForSelector('[data-code]', { timeout: 10000 })).getAttribute('data-code');
  const D = await mk('D'); await D.goto(`http://127.0.0.1:8765/berdua.html?bilik=${code2}`);
  await until(async () => { const v = await view(D); return v && v.started; }, 20000);
  const prev = code; code = code2;
  await place(1, dh.x, dh.y); await place(2, dh.x + 8, dh.y); await sleep(900); await C.keyboard.press('e');
  await until(async () => { const v = await view(C); return v && v.level === 'hx'; }, 12000); await sleep(500);
  const r2 = await room();
  ok('another team today gets the same questions', JSON.stringify(r2.misiAnswers) === JSON.stringify(r0.misiAnswers));
  code = prev;

  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const f = results.filter(r => !r.pass).length;
  console.log(f ? `${f} FAILED` : 'all passed');
  await browser.close(); srv.close && srv.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
