// Misi Berdua e2e: two Chromium pages on one local co-op server (wrangler dev, levels pulau + m1).
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/misi.cjs [shots-dir]
// Covers: the Misi door on the island (open from the start, both must stand at it), the boards show the server's questions,
// a dial turns +1 facing right and −1 facing left on both screens, one Semak lever alone checks nothing, a wrong pair is
// counted, the right pair solves the station, the misi gate opens only when every station is done, both at the flag
// finish with the misi results card, and "Main lagi" played by both starts the same map with NEW questions.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-misi');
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

  // the Misi door: open from the start, both must stand at it
  const hub = await geo(A, 'pulau'), dm = hub.doors.find(d => d.id === 'm1');
  ok('the island has the Misi door past the six level doors', !!dm && dm.n === 0 && dm.x > hub.doors[5].x);
  await place(1, dm.x, dm.y); await place(2, dm.x + 8, dm.y); await sleep(900);
  await A.screenshot({ path: path.join(OUT, '01-pintu-misi.png') });
  await A.keyboard.press('e');
  ok('both at the Misi door enter the mission (no level needed first)', !!(await until(async () => { const v = await view(A); return v && v.level === 'm1' && v.started; }, 12000)) && !!(await until(async () => { const v = await view(B); return v && v.level === 'm1'; }, 12000)));
  await sleep(600);
  ok('a card explains the mission', (await view(A)).card === 'learn');
  await A.screenshot({ path: path.join(OUT, '02-kad.png') });
  await closeCard(A); await closeCard(B); await sleep(300);

  const g = await geo(A, 'm1'), s1 = g.stations[0];
  const r0 = await room(), ans = id => r0.misiAnswers[id];
  const v0 = await view(A);
  ok('the server picked a question for every station, and the pages never get the answers', Object.keys(v0.misi.stations).length === 4 && Object.values(v0.misi.stations).every(s => s.lines.length === 2 && !('ans' in s)));
  ok('four different topics in one round', new Set(Object.values(v0.misi.stations).map(s => s.type)).size === 4, Object.values(v0.misi.stations).map(s => s.type).join(','));
  const board = await A.evaluate(() => window.__pulau.stationObjs[0].board.text);
  ok('the board shows the station\'s questions', board.includes(v0.misi.stations.s1.lines[0]), board.replace(/\n/g, ' | '));

  // dials: +1 facing right, −1 facing left, on both screens
  const [da, db] = s1.dials;
  await place(1, da.x, da.y); await sleep(700); await face(A, 1); await press(A, 3);
  await face(A, -1); await press(A, 1); await sleep(500);
  const st1 = (await view(B)).misi.stations.s1;
  ok('a dial turns +1 facing right and −1 facing left, and the partner sees it', st1.v[0] === 2, JSON.stringify(st1.v));
  await A.screenshot({ path: path.join(OUT, '03-roda.png') });

  // set the dials to a wrong pair (A right, B wrong) and check
  const setDial = async (p, seat, dial, target, cur) => { await place(seat, dial.x, dial.y); await sleep(600); const d = target >= cur ? 1 : -1; await face(p, d); await press(p, Math.abs(target - cur)); };
  const [a1, b1] = ans('s1');
  await setDial(A, 1, da, a1, st1.v[0]);
  await setDial(B, 2, db, b1 + 1 > st1.B.max ? b1 - 1 : b1 + 1, 0);
  await sleep(500);
  const [ta, tb] = g.levers.filter(l => l.group === 's1');
  await place(1, ta.x, ta.y); await sleep(600); await A.keyboard.press('e'); await sleep(2400);
  ok('one Semak lever alone checks nothing', !(await view(A)).misi.stations.s1.done && (await view(A)).misi.wrong === 0);
  await place(2, tb.x, tb.y); await sleep(600);
  await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(700);
  const w1 = await view(A);
  ok('a wrong pair is counted and says which one is right', !w1.misi.stations.s1.done && w1.misi.wrong === 1 && /A betul/.test(w1.toast), w1.toast);
  await A.screenshot({ path: path.join(OUT, '04-salah.png') });

  // fix B and check again: the station is solved
  await setDial(B, 2, db, b1, (await view(B)).misi.stations.s1.v[1]); await sleep(400);
  await place(2, tb.x, tb.y); await sleep(600);
  await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(800);
  const w2 = await view(B);
  ok('the right pair solves the station', w2.misi.stations.s1.done && w2.misi.solved === 1 && /Betul/.test(w2.toast), w2.toast);
  await B.screenshot({ path: path.join(OUT, '05-betul.png') });
  ok('the misi gate stays shut until every station is done', !w2.gates.gx);

  // the other three, straight to the right answers
  for (const sq of g.stations.slice(1)) {
    const cur = (await view(A)).misi.stations[sq.id], [x, y] = ans(sq.id);
    await setDial(A, 1, sq.dials[0], x, cur.v[0]); await setDial(B, 2, sq.dials[1], y, cur.v[1]); await sleep(400);
    const [la, lb] = g.levers.filter(l => l.group === sq.id);
    await place(1, la.x, la.y); await place(2, lb.x, lb.y); await sleep(700);
    await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(800);
    if (sq.id === 's3') await A.screenshot({ path: path.join(OUT, '06-stesen-3.png') });
  }
  const w3 = await view(A);
  ok('all four stations solved: the misi gate opens', w3.misi.solved === 4 && w3.gates.gx, `${w3.misi.solved} ${JSON.stringify(w3.gates)} ${w3.top}`);
  ok('the top bar counts stations and wrong checks', /✔ 4\/4/.test(w3.top) && /✗ 1/.test(w3.top), w3.top);

  // both at the flag: the mission results
  await place(1, g.exit.x - 10, g.exit.y); await place(2, g.exit.x + 10, g.exit.y);
  await until(() => A.evaluate(() => !!document.querySelector('[data-cine]')), 6000);
  for (const p of [A, B]) await p.evaluate(() => document.querySelector('[data-cine]')?.click());
  const ra = await until(async () => (await view(A)).card === 'results', 8000), rb = await until(async () => (await view(B)).card === 'results', 8000);
  ok('both at the flag finish the mission on both screens', ra && rb);
  await sleep(500); await A.screenshot({ path: path.join(OUT, '07-keputusan.png') });
  const card = await A.evaluate(() => document.querySelector('#ui .dialog--res').textContent.replace(/\s+/g, ' '));
  ok('the results card is the mission\'s: stations, wrong checks, Main lagi', /Misi berjaya berdua/.test(card) && /Stesen/.test(card) && /Salah semak/.test(card) && /Main lagi/.test(card), card.slice(0, 220));
  const prog = await A.evaluate(() => JSON.parse(localStorage.getItem('denai.pulau.v1') || '{}'));
  ok('the device keeps the mission\'s best stars and time, and does not touch the expedition', prog.stars && prog.stars.m1 >= 1 && prog.bt && prog.bt.m1 > 0 && prog.done === 0 && prog.plays === 1, JSON.stringify(prog));

  // Main lagi, chosen by both: the same map, new questions
  const before = JSON.stringify(Object.values(w3.misi.stations).map(s => s.lines));
  await A.evaluate(() => document.querySelector('#ui .dialog--res [data-go=m1]').click()); await sleep(600);
  ok('one vote waits for the partner', (await view(A)).card === 'results');
  await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go=m1]').click());
  const again = await until(async () => { const v = await view(A); return v && v.level === 'm1' && !v.done && v.misi && v.misi.solved === 0 && v; }, 12000);
  ok('Main lagi: both back in the mission, nothing solved', !!again);
  const after = again ? JSON.stringify(Object.values(again.misi.stations).map(s => s.lines)) : before;
  ok('…with new questions', after !== before, after.slice(0, 160));
  await sleep(700); await closeCard(A); await closeCard(B); await sleep(400);
  await place(1, s1.x - 40, s1.y); await place(2, s1.x + 40, s1.y); await sleep(1200);
  await A.screenshot({ path: path.join(OUT, '08-main-lagi.png') });

  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const f = results.filter(r => !r.pass).length;
  console.log(f ? `${f} FAILED` : 'all passed');
  await browser.close(); srv.close && srv.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
