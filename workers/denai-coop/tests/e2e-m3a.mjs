// M3A end-to-end: two Chromium sessions go hub → Lembah Puncak (2-2) → hub through the real room, solve D/E/F in the
// page UI, collect coins and the secret, take the cellar ladder, respawn from water, reconnect, finish together.
// Key traversal segments use real (scripted) input on the client physics; /api/debug/place (local test endpoint,
// same as a server respawn) only shortens the walks between them. Own wrangler on port 8792.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import * as L from '../../../denai/coop/l22/l22-map.js';
import { DOORS } from '../../../denai/coop/hub/hub-data.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const PORT = 8787, API = `http://127.0.0.1:${PORT}`, BASE = 'http://127.0.0.1:8080/denai/coop', CFG = { GRACE_MS: 6000, TRANSITION_GRACE_MS: 15000, EMPTY_ROOM_TTL_MS: 8000, HEARTBEAT_TIMEOUT_MS: 5000 };
const EV = process.env.EVIDENCE_DIR || '/tmp/denai-coop-evidence/'; mkdirSync(EV, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], serverLog = [];
const { wx, wy, DATA } = L;
let server, browser, A, B, room;
const D22 = DOORS.find((d) => d.target === 'w2-coop');

const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
async function test(id, name, fn) {
  if (only && !only.test(id)) return;
  const t0 = Date.now();
  try { const o = await fn(); results.push({ id, name, result: o.pass ? 'PASS' : 'FAIL', ms: Date.now() - t0, ...o }); }
  catch (e) { results.push({ id, name, result: 'FAIL', ms: Date.now() - t0, observations: [`exception: ${e.message.split('\n')[0]}`] }); }
  const r = results.at(-1); console.log(`${r.result.padEnd(7)} ${id} ${name} (${r.ms} ms)`); for (const o of r.observations || []) console.log('        ' + o);
}
const debug = async () => (await fetch(`${API}/api/debug/room?room=${room}`)).json();
const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${room}&seat=${seat}&x=${x}&y=${y}`); await sleep(350); };
const G = (c) => c.page.evaluate(() => { const s = window.__l22, sc = window.__l22scene;
  return { seat: s.seat, me: s.me, game: s.game, phase: s.phase, errors: s.errors, corrections: s.corrections, respawns: s.respawns, complete: s.complete, room: s.net.room, log: s.log.slice(-10),
    players: Object.fromEntries(Object.entries(s.players).map(([k, p]) => [k, { pos: p.pos, connected: p.connected }])), climbing: !!s.climbing, built: sc?.builtKey,
    frames: sc && { 1: sc.sprites[1].frame.name, 2: sc.sprites[2].frame.name }, spriteBodies: sc && [1, 2].map((k) => !!sc.sprites[k].body), followsLocal: sc && sc.cameras.main._follow === sc.player }; });
const H = (c) => c.page.evaluate(() => { const s = window.__m2; return { seat: s.seat, phase: s.phase, errors: s.errors, notice: s.notice, room: s.net.room, log: s.log.slice(-8) }; });
const auto = (c, o) => c.page.evaluate((o) => { window[window.__l22 ? '__l22' : '__m2'].auto = o; }, o);
const until = (c, fn, arg, ms = 6000) => c.page.waitForFunction(fn, arg, { timeout: ms });
/** Wait until the tab has navigated to `path` and the page's state satisfies `pred` (survives the navigation itself). */
async function onPage(c, path, pred, ms = 10000) {
  const t0 = Date.now();
  for (;;) {
    try { if (await c.page.evaluate(([p, f]) => location.pathname.replace(/\.html$/, '') === p.replace(/\.html$/, '') && new Function(`return (${f})()`)(), [path, pred.toString()])) return; } catch {}
    if (Date.now() - t0 > ms) throw new Error(`timeout waiting for ${path}`); await sleep(100);
  }
}
const raw = (c, o) => c.page.evaluate((o) => window.__l22.net.action(o), o);
const errAfter = async (c, o, ms = 300) => { const n = (await G(c)).errors.length; await raw(c, o); await sleep(ms); return (await G(c)).errors.slice(n); };
const clickLever = async (c, lever, dir, times) => { for (let i = 0; i < times; i++) await c.page.click(`#s-levers .lever:has(#lv-${lever}) button[data-d="${dir}"]`); };
/** Short hops to the right (hold right ~0.2 s with a jump, then let go), as a player climbs 1-tile steps. */
async function hopUntil(c, done, tries = 14) {
  let a = await G(c);
  const settle = async () => { let prev = null; for (let k = 0; k < 20; k++) { await sleep(120); const n = await G(c); if (prev && Math.abs(n.me.x - prev.x) < 0.5 && Math.abs(n.me.y - prev.y) < 0.5) return n; prev = n.me; } return G(c); };
  for (let i = 0; i < tries && !done(a.me); i++) { await auto(c, { dir: 1, jump: true }); await sleep(200); await auto(c, { dir: 0, jump: false }); a = await settle(); }   // judge only once landed
  return a;
}
/** Walk (real input) toward a target x until within 12 px, from either side. */
async function walkTo(c, x) {
  const me = (await G(c)).me, dir = Math.sign(x - me.x) || 1;
  await walkUntil(c, dir, new Function(`return Math.abs(window.__l22.me.x - ${x}) < 12`), 6000);
}
/** Hold a direction until the predicate on the local player holds (real client physics), then stop. */
async function walkUntil(c, dir, pred, ms = 6000, extra = {}) {
  await auto(c, { dir, jump: false, ...extra });
  try { await until(c, pred, null, ms); } finally { await auto(c, { dir: 0, jump: false }); }
  await sleep(250);
}

server = spawn('npx', ['wrangler', 'dev', '--local', '--ip', '127.0.0.1', '--port', String(PORT), '--persist-to', '.wrangler/m3a-state', '--var', 'ALLOWED_ORIGINS:http://127.0.0.1:8080', '--var', 'DEBUG_ENDPOINTS:1', ...Object.entries(CFG).flatMap(([k, v]) => ['--var', `${k}:${v}`])], {
  cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_CF_FETCH_ENABLED: 'false' }, detached: true });
server.stdout.on('data', (d) => serverLog.push(String(d))); server.stderr.on('data', (d) => serverLog.push(String(d)));
process.on('uncaughtException', (e) => { console.error('uncaught:', e); try { process.kill(-server.pid, 'SIGTERM'); } catch {} process.exit(2); });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`${API}/api/new-room`, { headers: { Origin: 'http://127.0.0.1:8080' } })).ok) break; } catch {} await sleep(500); }
try {
  browser = await chromium.launch();
  const open = async (url) => { const ctx = await browser.newContext({ viewport: { width: 1000, height: 780 } }), page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message)); await page.goto(url); return { ctx, page, errs }; };

  await test('T1', 'Hub → 2-2: both at the door, one presses E; same room and identities; level starts only with both', async () => {
    A = await open(`${BASE}/`); await A.page.click('#create'); await until(A, () => window.__m2?.seat);
    room = (await H(A)).room; B = await open(`${BASE}/?room=${room}`); await until(B, () => window.__m2?.phase?.started);
    const toks = await Promise.all([A, B].map((c) => c.page.evaluate((r) => sessionStorage.getItem(`m1-seat-token:${r}`), room)));
    await place(1, D22.x, D22.feet);
    await auto(A, { dir: 0, jump: false, interact: true }); await sleep(400);
    const alone = (await H(A)).errors.includes('DOOR_NEEDS_BOTH');
    await place(2, D22.x + 20, D22.feet);
    await auto(A, { dir: 0, jump: false, interact: true });
    await onPage(A, '/denai/coop/l22/', () => window.__l22?.phase?.started); await onPage(B, '/denai/coop/l22/', () => window.__l22?.phase?.started); await sleep(600);
    const a = await G(A), b = await G(B), d = await debug();
    const toks2 = await Promise.all([A, B].map((c) => c.page.evaluate((r) => sessionStorage.getItem(`m1-seat-token:${r}`), room)));
    await A.page.screenshot({ path: EV + 'm3a-start-P1.png' });
    return { pass: alone && a.seat === 1 && b.seat === 2 && a.room === room && b.room === room && toks2.join() === toks.join() && d.phase.level === 'w2-coop' && d.phase.started && d.sockets === 2 && a.game.variant === 'base',
      observations: [`P1 alone at the 2-2 door → ${alone ? 'DOOR_NEEDS_BOTH' : 'NOT refused'}; with both there → GO, both pages loaded l22.html`, `room ${room} kept; seats P${a.seat}/P${b.seat}; tokens unchanged: ${toks2.join() === toks.join()}; phase ${JSON.stringify(d.phase)}; variant ${a.game.variant}`] };
  });

  await test('T2', 'Both see each other (P1 green, P2 pink), sprites have no body, cameras follow their own player', async () => {
    await walkUntil(B, 1, () => window.__l22.me.x > 330, 3000); await sleep(400);
    const a = await G(A), b = await G(B), d = await debug();
    const near = (u, v) => u && v && Math.abs(u.x - v.x) < 1 && Math.abs(u.y - v.y) < 1;
    return { pass: near(a.players[2].pos, b.me) && near(b.players[1].pos, a.me) && near(d.seats[1], b.me) && a.frames[1] === 0 && a.frames[2] === 4 && !a.spriteBodies.some(Boolean) && a.followsLocal && b.followsLocal && a.corrections + b.corrections === 0,
      observations: [`P2 walked to x ${b.me.x.toFixed(0)}; P1 sees P2 at ${JSON.stringify(a.players[2].pos)}; server agrees; frames P1=${a.frames[1]} P2=${a.frames[2]}; corrections ${a.corrections + b.corrections}`] };
  });

  await test('T3', 'Pool jump (real input) and water respawn at the team checkpoint', async () => {
    await place(1, wx(7.25), wy(2));
    await auto(A, { dir: 1, jump: false, jumpAtX: 418 });   // from the step: run and jump at its edge (the step ends at x 432)
    await until(A, () => window.__l22.me.x > 560 && Math.abs(window.__l22.me.y - 1400) < 1, null, 5000); await auto(A, { dir: 0, jump: false }); await sleep(300);
    const a = await G(A), errLog = (await A.page.evaluate(() => window.__l22.log.filter((l) => /ERROR|correction/.test(l)))).map((l) => l.slice(13));
    await place(2, wx(9), wy(2)); await until(B, () => window.__l22.respawns >= 1, null, 4000); await sleep(300);
    const b = await G(B), d = await debug();
    return { pass: Math.abs(a.me.y - wy(0)) < 1 && a.corrections === 0 && b.respawns === 1 && Math.abs(b.me.x - wx(DATA.checkpoints[0].x)) < 1 && Math.abs(d.seats[1].y - wy(3)) < 1,
      observations: [`P1 ran along the step and jumped the pool and landed in the valley at (${a.me.x.toFixed(0)}, ${a.me.y.toFixed(0)}), corrections ${a.corrections}`, `P2 dropped over the pool → respawned at checkpoint entry (${b.me.x.toFixed(0)}, ${b.me.y.toFixed(0)})`].concat(errLog.length ? [`P1 log: ${errLog.join(' | ')}`] : []) };
  });

  await test('T4', 'Station D in the page UI: wrong answer shared, correct answer raises the steps for both; climb them (real input)', async () => {
    await walkTo(A, wx(12));
    await A.page.waitForSelector('#station', { state: 'visible', timeout: 5000 });
    await A.page.click('#s-act'); await until(B, () => window.__l22.log.some((l) => l.includes('station D: P1')), null, 3000);
    const wrong = (await G(B)).log.find((l) => l.includes('station D'));
    await sleep(900); await clickLever(A, 'x', 1, 2); await clickLever(A, 'y', 1, 3);
    const shown = await A.page.textContent('#s-levers'); await A.page.click('#s-act');
    await until(B, () => window.__l22.game?.stations.D.solved, null, 3000); await sleep(300);
    const b = await G(B), panel = await A.page.textContent('#s-feedback');
    const a = await hopUntil(A, (m) => m.y <= wy(4) + 0.5 && m.x > wx(22));   // walk + short hops up the three 1-tile steps
    return { pass: wrong.includes('not yet') && shown.replace(/\s/g, '').includes('x=◀3▶') && b.game.stations.D.solved && b.game.checkpoint === 'after-d' && b.built.startsWith('1') && Math.abs(a.me.y - wy(4)) < 1 && a.corrections === 0,
      observations: [`P2 saw P1's first try: "${wrong.slice(13)}"`, `levers set to x 3, y 4 → "${panel}"; P2: D solved, checkpoint ${b.game.checkpoint}, terrain rebuilt (${b.built})`, `P1 climbed the risen steps to the plateau: (${a.me.x.toFixed(0)}, ${a.me.y.toFixed(0)}), corrections ${a.corrections}`] };
  });

  await test('T5', 'Forged and invalid actions are rejected by the server', async () => {
    const e1 = await errAfter(A, { t: 'STATION_ACT', station: 'F', x: 3 });
    const e2 = await errAfter(B, { t: 'STATION_ACT', station: 'E', x: 2 });
    await place(1, wx(25.5), wy(4)); await sleep(900);
    const e3 = await errAfter(A, { t: 'STATION_ACT', station: 'E', x: 2.25 });
    const e4 = await errAfter(A, { t: 'STATION_ACT', station: 'D', x: 3, y: 4 });
    const e5 = await errAfter(B, { t: 'CLAIM_COIN', id: 'd11' });
    const e6 = await errAfter(B, { t: 'CLAIM_SECRET', id: 'atas-gerbang' });
    const e7 = await errAfter(A, { t: 'CLAIM_COIN', id: 'd5', seat: 2 });
    const e8 = await errAfter(A, { t: 'TRANSITION', level: 'hub' });
    const d = await debug();
    const ok = e1.includes('PREVIOUS_NOT_SOLVED') && e2.includes('TOO_FAR') && e3.includes('BAD_VALUE') && e4.includes('ALREADY_SOLVED') && e5.includes('TOO_FAR') && e6.includes('TOO_FAR') && e7.includes('IDENTITY_NOT_ALLOWED') && e8.includes('LEVEL_NOT_COMPLETE') && !d.game.stations.E.solved && !d.game.coins.d11;
    return { pass: ok, observations: [`F before E → ${e1}; E from the shelf → ${e2}; E with x 2.25 → ${e3}; D again → ${e4}; far coin → ${e5}; far secret → ${e6}; forged seat → ${e7}; back to hub before finishing → ${e8}`] };
  });

  await test('T6', 'Station E (shared): P2 rings the bell at x = 2 from its own panel; the gate opens for both', async () => {
    await place(2, wx(25.5), wy(4)); await B.page.waitForSelector('#station', { state: 'visible' });
    await clickLever(B, 'x', 1, 3); await B.page.click('#s-act');
    await until(A, () => window.__l22.game?.stations.E.solved, null, 3000); await sleep(300);
    const a = await G(A), d = await debug();
    await place(1, wx(31), wy(4)); await walkUntil(A, 1, () => window.__l22.me.x > 1900, 4000); const a2 = await G(A);
    return { pass: a.game.stations.E.solved && a.game.stations.E.by === 2 && a.game.checkpoint === 'after-e' && !L.collision({ D: true, E: true }).solids.some((s) => s.id === 'gate-W') && a2.me.x > 1900 && a2.corrections === 0,
      observations: [`E solved by P${a.game.stations.E.by}; checkpoint ${a.game.checkpoint}; P1 walked through the open gate to x ${a2.me.x.toFixed(0)} (corrections ${a2.corrections})`] };
  });

  await test('T7', 'Coins: one owner; the partner cannot take it again', async () => {
    await place(2, wx(23.5), wy(4)); await until(A, () => window.__l22.game?.coins.d5, null, 3000);
    const owner = (await G(A)).game.coins.d5, other = owner === 1 ? B : A, otherSeat = 3 - owner;   // whoever reached it first owns it
    const dup = await errAfter(other, { t: 'CLAIM_COIN', id: 'd5' }); await place(otherSeat, wx(23.5), wy(4)); const dupNear = await errAfter(other, { t: 'CLAIM_COIN', id: 'd5' });
    const visible = await other.page.evaluate(() => window.__l22scene.coinImgs.d5.visible), d = await debug();
    return { pass: d.game.coins.d5 === owner && d.game.coinTotal === Object.keys(d.game.coins).length && dup.includes('COIN_ALREADY_TAKEN') && dupNear.includes('COIN_ALREADY_TAKEN') && !visible,
      observations: [`d5 owned by P${owner}; P${otherSeat} claims it → ${dup}, even standing on it → ${dupNear}; hidden in P${otherSeat}'s view: ${!visible}`] };
  });

  await test('T8', 'Station F: pen width 3 raises the lift; climb the lift ledges (real input)', async () => {
    await place(1, wx(37), wy(4)); await A.page.waitForSelector('#station', { state: 'visible' });
    await A.page.click('#s-act'); await sleep(900); await clickLever(A, 'x', 1, 2); await A.page.click('#s-act');
    await until(B, () => window.__l22.game?.stations.F.solved, null, 3000);
    await place(1, wx(45.6), wy(4));
    const a = await hopUntil(A, (m) => m.y <= wy(8) + 0.5);                     // short hops up the three plank ledges
    await B.page.screenshot({ path: EV + 'm3a-lift-P2.png' });
    return { pass: (await G(B)).game.stations.F.solved && Math.abs(a.me.y - wy(8)) < 1 && a.corrections === 0,
      observations: [`F solved (first try x 1 refused, then x 3); P1 jumped up the lift ledges to (${a.me.x.toFixed(0)}, ${a.me.y.toFixed(0)}) = top 8, corrections ${a.corrections}`] };
  });

  await test('T9', 'Secret cellar: drop down the shaft, collect d9/d10, climb the ladder back (real input)', async () => {
    await place(1, wx(49.5), wy(8));
    await walkUntil(A, 1, () => window.__l22.me.y >= 1183 && window.__l22.me.x > 2730, 3000);
    await walkUntil(A, 1, () => window.__l22.game.coins.d10, 4000);
    const coins = (await G(A)).game.coins;
    await walkUntil(A, -1, () => window.__l22.me.x < 2735, 4000);
    await auto(A, { dir: 0, jump: false, up: true }); await until(A, () => window.__l22.climbing, null, 3000);
    await until(A, () => window.__l22.climbing && window.__l22.me.y <= 969, null, 5000);   // clinging to the top of the shaft ladder
    await auto(A, { dir: 1, jump: true }); await sleep(300); await auto(A, { dir: 0, jump: false }); await sleep(700);   // F-8 main route: on to the outcrop
    const a = await G(A), onOutcrop = a.me.x > wx(51) && [9, 10, 11, 8].some((t) => Math.abs(a.me.y - wy(t)) < 1);
    const rj = (await debug()).stats.rejected;
    return { pass: coins.d9 === 1 && coins.d10 === 1 && onOutcrop && a.corrections === 0,
      observations: [`dropped into the cellar, collected d9/d10 (owner P1); climbed the shaft ladder and jumped off onto the outcrop at (${a.me.x.toFixed(0)}, ${a.me.y.toFixed(0)}) = top ${((1400 - a.me.y) / 54).toFixed(1)}; corrections ${a.corrections}; server rejections so far ${JSON.stringify(rj)}`] };
  });

  await test('T10', 'Secret gem: outcrop climb and the jump to the gate lintel (real input)', async () => {
    await place(2, wx(53.5), wy(11));
    await auto(B, { dir: 1, jump: true }); await until(B, () => Object.keys(window.__l22.game?.secrets || {}).length, null, 3000); await auto(B, { dir: 0, jump: false }); await sleep(300);
    const a = await G(A), b = await G(B);
    return { pass: a.game.secrets['atas-gerbang'] === 2 && b.corrections === 0, observations: [`P2 jumped from outcrop-3 onto the lintel: secret found by P${a.game.secrets['atas-gerbang']} (seen by P1); corrections ${b.corrections}`] };
  });

  await test('T11', 'P2 reloads mid-level: same room/seat, shared state restored, no correction', async () => {
    const before = await G(B); await B.page.reload(); await until(B, () => window.__l22?.seat && window.__l22.game, null, 8000); await sleep(800);
    const b = await G(B), a = await G(A), wl = b.log.find((l) => l.includes('WELCOME'));
    return { pass: b.seat === 2 && b.room === room && wl.includes('rejoined') && b.game.stations.F.solved && b.game.secrets['atas-gerbang'] === 2 && b.corrections === 0 && b.built === '111' && a.log.some((l) => l.includes('P2 reconnected')),
      observations: [`${wl.slice(13)}; restored: D/E/F solved ${['D', 'E', 'F'].map((k) => b.game.stations[k].solved).join('/')}, coins ${Object.keys(b.game.coins).length}, secret yes; terrain ${b.built}; corrections ${b.corrections}`] };
  });

  await test('T12', 'Completion needs both at the exit; then both return to the hub with the same room and identities', async () => {
    await place(1, wx(58), wy(8)); await sleep(600);
    const early = (await G(A)).complete;
    await place(2, wx(57.6), wy(8));
    await until(A, () => window.__l22.complete, null, 4000); await until(B, () => window.__l22.complete, null, 4000);
    await B.page.screenshot({ path: EV + 'm3a-complete-P2.png' });
    const d = await debug();
    await A.page.click('#to-hub');
    await onPage(A, '/denai/coop/', () => window.__m2?.phase?.started); await onPage(B, '/denai/coop/', () => window.__m2?.phase?.started); await sleep(500);
    const ha = await H(A), hb = await H(B), d2 = await debug(), locked = await A.page.evaluate(() => window.__m2scene.doorTexts['door-1-2'].text);
    await A.page.screenshot({ path: EV + 'm3a-back-in-hub-P1.png' });
    return { pass: !early && d.game.completed && d.history['w2-coop'] === 1 && ha.seat === 1 && hb.seat === 2 && ha.room === room && d2.phase.level === 'hub' && d2.phase.started && d2.sockets === 2 && locked.includes('berdua') && A.errs.length + B.errs.length === 0,
      observations: [`P1 alone at the exit → complete=${early}; both → LEVEL_COMPLETE on both; completions recorded ${d.history['w2-coop']}`, `back in the hub: room ${ha.room}, P${ha.seat}/P${hb.seat}, phase ${JSON.stringify(d2.phase)}; Level 1-2 door (opened in M3B): "${locked.replace('\n', ' ')}"; page errors ${A.errs.length + B.errs.length}`] };
  });

  await test('T13', 'Replay: entering 2-2 again uses DENAI\'s replay variant (Station D curve y = −x² + 8x − 12)', async () => {
    await place(1, D22.x, D22.feet); await place(2, D22.x + 20, D22.feet); await auto(A, { dir: 0, jump: false, interact: true });
    await onPage(A, '/denai/coop/l22/', () => window.__l22?.phase?.started && window.__l22.game);
    const a = await G(A), formula = await A.page.evaluate(() => { const s = window.__l22; return s.game.variant; });
    await A.ctx.close(); await B.ctx.close();
    return { pass: a.game.variant === 'alt' && !a.game.stations.D.solved && Object.keys(a.game.coins).length === 0, observations: [`second run: variant ${formula}, fresh stations and coins (run ${a.phase.run})`] };
  });

  await test('Z1', 'No runtime errors in the server log', async () => {
    const bad = serverLog.join('').replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((l) => /Uncaught|TypeError|ReferenceError|✘ \[ERROR\]/.test(l));
    return { pass: bad.length === 0, observations: [bad.length ? bad.slice(0, 5).join(' | ') : 'none'] };
  });
} finally {
  try { await browser?.close(); } catch {}
  try { process.kill(-server.pid, 'SIGTERM'); } catch {}
  writeFileSync(EV + 'm3a-results.json', JSON.stringify({ when: new Date().toISOString(), config: CFG, results }, null, 1));
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`\nM3A e2e: ${results.filter((r) => r.result === 'PASS').length} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
}
