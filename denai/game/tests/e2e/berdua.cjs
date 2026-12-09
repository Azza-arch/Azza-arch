// Main berdua e2e: two Chromium pages on one local co-op server (wrangler dev, level z1-coop).
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/berdua.cjs [shots-dir]
// Covers: create + join by link, both see each other with their Kedai character, lever roles, both machines need both
// players, shared gems and flag, energy drains, the door needs both players, results with permata.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-berdua');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const ok = (name, pass, note = '') => { results.push({ name, pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${note ? ' · ' + note : ''}`); };

(async () => {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const mk = async (who) => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 620 } });
    await ctx.addInitScript((who) => { localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: ['watak-ungu', 'watak-merah'], skin: who === 'A' ? 'watak-ungu' : 'watak-merah', trail: 'jejak-tiada', gems: 0 })); }, who);
    const page = await ctx.newPage(); page.on('pageerror', e => console.log(`[${who} pageerror]`, e.message)); page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log(`[${who} ${m.type()}]`, m.text().slice(0, 300)); });
    return page;
  };
  const A = await mk('A'), B = await mk('B');
  const arena = p => p.evaluate(() => { const s = window.__arena; if (!s || !s.scene.isActive()) return null; const b = s.player.b;
    return { seat: window.__berduaNet.seat, room: window.__berduaNet.room, x: b.center.x, feet: b.bottom, partner: s.partner && { x: s.partner.x, y: s.partner.y, look: s.partner.look, gone: s.partner.gone },
      floor: s.floor, L: s.gauge.L, solved: [...s.solved], gems: s.registry.get('gems'), door: !s.exit.locked, done: s.done, complete: s.registry.get('complete'), energy: s.registry.get('energy'), who: s.player.who }; });
  const until = async (fn, ms = 8000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return v; await sleep(150); } return v; };

  await A.goto('http://127.0.0.1:8765/berdua.html');
  await A.waitForSelector('[data-act=create]', { timeout: 20000 }); await sleep(400);
  await A.screenshot({ path: path.join(OUT, '01-lobi.png') });
  await A.click('[data-act=create]');
  const code = await (await A.waitForSelector('[data-code]', { timeout: 10000 })).getAttribute('data-code');
  await sleep(1500); await A.screenshot({ path: path.join(OUT, '02-tunggu.png') });
  ok('room created', /^[A-Z2-9]{6}$/.test(code), code);
  await B.goto(`http://127.0.0.1:8765/berdua.html?bilik=${code}`);
  const a0 = await until(() => arena(A), 20000), b0 = await until(() => arena(B), 20000);
  ok('both players start the level', !!a0 && !!b0 && a0.seat === 1 && b0.seat === 2);
  await A.evaluate(() => { window.__msgs = []; window.__berduaNet.on(m => window.__msgs.push(m.t)); });
  await sleep(1200);
  const a1 = await arena(A), b1 = await arena(B);
  ok('each sees the partner in their Kedai character', a1.partner && a1.partner.look === 'pink' && b1.partner && b1.partner.look === 'purple' && a1.who === 'purple', `${a1.partner && a1.partner.look}/${b1.partner && b1.partner.look}`);
  await A.screenshot({ path: path.join(OUT, '03-mula-A.png') });

  // walk right with real keys for a moment: B must see A move
  await A.keyboard.down('d'); await sleep(900); await A.keyboard.up('d'); await sleep(600);
  const a2 = await arena(A), b2 = await arena(B);
  ok('movement is shared', Math.abs(b2.partner.x - a2.x) < 20 && a2.x > a1.x + 60, `A ${a2.x.toFixed(0)} seen by B at ${b2.partner.x.toFixed(0)}`);

  const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${code}&seat=${seat}&x=${x}&y=${y}`); await sleep(500); };
  const L = await A.evaluate(() => import('./src/coop/z1-map.js').then(m => ({ LEVERS: m.LEVERS, GEMS: m.GEMS, CPS: m.CHECKPOINTS, DOOR: m.DOOR })));
  const pull = async (p, id) => { await p.evaluate(id => window.__arena.levers[id].hit(), id); await sleep(650); };
  // lift: P2 cannot use P1's lever; P1 −3 −3, P2 +2
  await place(1, L.LEVERS.liftD.x + 10, L.LEVERS.liftD.gy); await place(2, L.LEVERS.liftU.x + 10, L.LEVERS.liftU.gy);
  await pull(B, 'liftD');
  ok('a lever belongs to one player', (await arena(A)).floor === 0);
  await pull(A, 'liftD'); await pull(A, 'liftD'); await pull(B, 'liftU'); await sleep(500);
  const a3 = await arena(A), b3 = await arena(B);
  ok('lift needs both: −3 −3 +2 = −4 opens the gate on both screens', a3.solved.includes('gate1') && b3.solved.includes('gate1') && b3.floor === -4);
  await B.screenshot({ path: path.join(OUT, '04-lif-B.png') });
  // river: P2 +2 four times, P1 −3
  await place(2, L.LEVERS.poolU.x + 10, L.LEVERS.poolU.gy); await place(1, L.LEVERS.poolD.x - 10, L.LEVERS.poolD.gy);
  for (let i = 0; i < 4; i++) await pull(B, 'poolU');
  ok('river level follows the partner', (await arena(A)).L === 3);
  await pull(A, 'poolD'); await sleep(1200);
  const a4 = await arena(A);
  ok('river needs both: −5 +2+2+2+2 −3 = 0, door opens', a4.solved.includes('pool') && a4.door, `L ${a4.L}`);
  await A.screenshot({ path: path.join(OUT, '05-air-A.png') });

  // a gem and a flag are shared
  const g = L.GEMS[0]; await place(1, g.x, g.y + 50); await sleep(600);
  ok('a gem taken by one counts for both', (await arena(B)).gems >= 1);
  const c = L.CPS[2]; await place(2, c.x, c.y); await sleep(700);
  ok('a flag reached by one is the team checkpoint', (await A.evaluate(() => window.__arena.checkpoint.x)) === c.x);

  // energy drains while playing (no DENAI Penuh)
  ok('energy is used in co-op', a4.energy < 5, `energy ${a4.energy && a4.energy.toFixed(3)}`);

  // the door needs both players
  await place(1, L.DOOR.x, L.DOOR.y); await sleep(800);
  ok('one player at the door does not finish', !(await arena(A)).done);
  await place(2, L.DOOR.x + 10, L.DOOR.y); await sleep(1500);
  const a5 = await arena(A), b5 = await arena(B);
  if (!a5.done) console.log(JSON.stringify(await A.evaluate(() => window.__msgs.filter(t => t !== 'PLAYER_MOVED').slice(-15))), JSON.stringify(await (await fetch(`${API}/api/debug/room?room=${code}`)).json()).slice(0, 1500), JSON.stringify(a5));
  ok('both at the door finish the level on both screens', a5.done && b5.done && a5.complete && a5.complete.coop);
  await sleep(1200); await A.screenshot({ path: path.join(OUT, '06-tamat-A.png') });
  const earn = await A.evaluate(() => (document.querySelector('[data-res-earn]') || {}).dataset?.resEarn || null);
  ok('results card shows permata earned', !!earn, `+${earn}`);

  await browser.close(); srv.close && srv.close();
  const fail = results.filter(r => !r.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
