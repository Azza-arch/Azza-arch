// M2 tests: the Learning Hub page in independent Chromium sessions (pre-installed Playwright) against its own
// `wrangler dev --local` (port 8790, separate storage). Plus a pure check that normal movement on the hub map is accepted.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createMover, validatePlatformerMove } from '../src/movement.js';
import { LEVELS } from '../src/levels.js';
import { DOORS, WORLD, doorLabel } from '../../../denai/coop/hub/hub-data.js';
import { makeBody, randomInputs, trajectory } from './lib/platformer-sim.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const PORT = 8787, API = `http://127.0.0.1:${PORT}`, BASE = 'http://127.0.0.1:8080/denai/coop', CFG = { GRACE_MS: 4000, TRANSITION_GRACE_MS: 6000, EMPTY_ROOM_TTL_MS: 5000, HEARTBEAT_TIMEOUT_MS: 5000 };
const EV = process.env.EVIDENCE_DIR || '/tmp/denai-coop-evidence/'; mkdirSync(EV, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], serverLog = [], only = process.argv[2] ? new RegExp(process.argv[2]) : null;
let server, browser;
async function test(id, name, fn) {
  if (only && !only.test(id)) return;
  const t0 = Date.now();
  try { const o = await fn(); results.push({ id, name, result: o.pass ? 'PASS' : 'FAIL', ms: Date.now() - t0, ...o }); }
  catch (e) { results.push({ id, name, result: 'FAIL', ms: Date.now() - t0, observations: [`exception: ${e.message.split('\n')[0]}`] }); }
  const r = results.at(-1); console.log(`${r.result.padEnd(7)} ${id} ${name} (${r.ms} ms)`); for (const o of r.observations || []) console.log('        ' + o);
}
const debug = async (room) => (await fetch(`${API}/api/debug/room?room=${room}`)).json();
const place = async (room, seat, x, y) => (await fetch(`${API}/api/debug/place?room=${room}&seat=${seat}&x=${x}&y=${y}`)).json();
async function open(room) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 760 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${BASE}/${room ? `?room=${room}` : ''}`); if (!room) await page.click('#create');
  return { ctx, page, errs };
}
const S = (c) => c.page.evaluate(() => { const s = window.__m2, sc = window.__m2scene;
  return { seat: s.seat, status: s.status, waiting: s.waiting, phase: s.phase, me: s.me, errors: s.errors, corrections: s.corrections, notice: s.notice, room: s.net.room, log: s.log.slice(-8),
    players: Object.fromEntries(Object.entries(s.players).map(([k, p]) => [k, { pos: p.pos, connected: p.connected }])),
    badge: document.getElementById('me').textContent, waitingVisible: getComputedStyle(document.getElementById('waiting')).display !== 'none',
    fullVisible: getComputedStyle(document.getElementById('full')).display !== 'none',
    frames: sc && { 1: sc.sprites[1].frame.name, 2: sc.sprites[2].frame.name }, spriteBodies: sc && [1, 2].map((k) => !!sc.sprites[k].body),
    body: sc && [sc.player.body.width, sc.player.body.height], scale: sc && [sc.sprites[1].scaleX, sc.sprites[2].scaleX],
    followsLocal: sc && sc.cameras.main._follow === sc.player, scrollX: sc && sc.cameras.main.scrollX,
    doorTexts: sc && Object.fromEntries(Object.entries(sc.doorTexts).map(([k, t]) => [k, t.text])) }; });
const near = (u, v, t = 1) => u && v && Math.abs(u.x - v.x) < t && Math.abs(u.y - v.y) < t;
const drive = async (c, dir, ms, jump = false) => { await c.page.evaluate(([d, j]) => { window.__m2.auto = { dir: d, jump: j }; }, [dir, jump]); await sleep(ms); await c.page.evaluate(() => { window.__m2.auto = { dir: 0, jump: false }; }); };

await test('U1', 'Hub map: normal movement accepted by the server validator; doors stand on the floor', async () => {
  const L = LEVELS.hub; let rej = [], acc = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const traj = trajectory(makeBody(108, 648), randomInputs(seed * 3, 20), { w: WORLD.width, h: L.map.floor, map: L.map });
    let mv = createMover({ x: 108, y: 648 }, 0);
    for (const p of traj) { const r = validatePlatformerMove(mv, p, p.tMs, L); mv = r.mover; if (r.ok) acc++; else { rej.push(`${seed} ${r.code}`); break; } }
  }
  return { pass: rej.length === 0 && DOORS.every((d) => d.feet === WORLD.floor) && DOORS.find((d) => d.level === '1-2').target === 'w1-l2-coop' && DOORS.find((d) => d.level === '2-2').target === 'w2-coop' && DOORS.every((d) => !d.locked), observations: [`40 random 20 s runs: ${acc} accepted, rejections ${rej.length}; doors ${DOORS.map(doorLabel).join(' / ')}`] };
});

server = spawn('npx', ['wrangler', 'dev', '--local', '--ip', '127.0.0.1', '--port', String(PORT), '--persist-to', '.wrangler/m2-state', '--var', 'ALLOWED_ORIGINS:http://127.0.0.1:8080', '--var', 'DEBUG_ENDPOINTS:1', ...Object.entries(CFG).flatMap(([k, v]) => ['--var', `${k}:${v}`])], {
  cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_CF_FETCH_ENABLED: 'false' }, detached: true });
server.stdout.on('data', (d) => serverLog.push(String(d))); server.stderr.on('data', (d) => serverLog.push(String(d)));
process.on('uncaughtException', (e) => { console.error('uncaught:', e); try { process.kill(-server.pid, 'SIGTERM'); } catch {} process.exit(2); });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`${API}/api/new-room`, { headers: { Origin: 'http://127.0.0.1:8080' } })).ok) break; } catch {} await sleep(500); }
try {
  browser = await chromium.launch();
  let A, B, room;
  await test('H1', 'Create a room: P1 sees the waiting state with the room code', async () => {
    A = await open(); await A.page.waitForFunction(() => window.__m2?.seat, null, { timeout: 8000 }); await sleep(400);
    const a = await S(A); room = a.room; const code = await A.page.textContent('#w-code'), d = await debug(room);
    await A.page.screenshot({ path: EV + 'm2-waiting-P1.png' });
    return { pass: a.seat === 1 && a.waitingVisible && code === room && d.phase.level === 'hub' && !d.phase.started,
      observations: [`room ${room}: "${a.badge}", waiting overlay visible=${a.waitingVisible} showing code ${code}; server phase ${JSON.stringify(d.phase)}`] };
  });
  await test('H2', 'P2 joins with the code: both enter the same hub; waiting state clears; P1 green / P2 pink', async () => {
    B = await open(room); await B.page.waitForFunction(() => window.__m2?.phase?.started, null, { timeout: 8000 });
    await A.page.waitForFunction(() => !window.__m2.waiting, null, { timeout: 4000 }); await sleep(600);
    const a = await S(A), b = await S(B), d = await debug(room);
    await A.page.screenshot({ path: EV + 'm2-hub-P1.png' }); await B.page.screenshot({ path: EV + 'm2-hub-P2.png' });
    const ok = a.seat === 1 && b.seat === 2 && b.room === room && !a.waitingVisible && !b.waitingVisible && d.phase.started && d.phase.level === 'hub' && d.sockets === 2
      && a.frames[1] === 0 && a.frames[2] === 4 && b.frames[1] === 0 && b.frames[2] === 4 && a.body.join() === '28,60' && b.body.join() === '28,60' && a.scale[0] === a.scale[1]
      && !a.spriteBodies.some(Boolean) && a.players[2] && b.players[1];
    return { pass: ok, observations: [`"${a.badge}" / "${b.badge}"; same room ${b.room}; server phase ${JSON.stringify(d.phase)}, sockets ${d.sockets}`,
      `sprite frames in both views: P1=${a.frames[1]} (green), P2=${a.frames[2]} (pink); bodies ${a.body.join('x')}/${b.body.join('x')}, scale ${a.scale.join('/')}; sprites have no body: ${!a.spriteBodies.some(Boolean)}; each sees the partner: ${!!a.players[2] && !!b.players[1]}`] };
  });
  await test('H3', 'A third player is refused; the room is unchanged', async () => {
    const C = await open(room); await C.page.waitForFunction(() => window.__m2.errors.includes('ROOM_FULL'), null, { timeout: 6000 }); await sleep(300);
    const c = await S(C), d = await debug(room), a = await S(A); await C.page.screenshot({ path: EV + 'm2-third-refused.png' }); await C.ctx.close();
    return { pass: !c.seat && c.fullVisible && d.sockets === 2 && d.seats.every((s) => s.connected) && a.seat === 1,
      observations: [`third browser: seat ${c.seat}, errors ${c.errors.join(',')}, "room full" shown=${c.fullVisible}; server still sockets ${d.sockets}, seats ${d.seats.map((s) => 'P' + s.seat).join(',')}`] };
  });
  await test('H4', 'Both move independently and see each other; camera follows only the local player', async () => {
    const a0 = await S(A), b0 = await S(B);
    await drive(A, 1, 2400); await drive(B, 1, 500, true); await sleep(1200);
    const a = await S(A), b = await S(B), d = await debug(room);
    const ok = a.me.x > a0.me.x + 400 && b.me.x > b0.me.x + 50 && near(b.players[1].pos, a.me) && near(a.players[2].pos, b.me) && near(d.seats[0], a.me) && near(d.seats[1], b.me)
      && a.corrections + b.corrections === 0 && a.followsLocal && b.followsLocal && a.scrollX > b.scrollX + 100;
    await A.page.screenshot({ path: EV + 'm2-moving-P1.png' }); await B.page.screenshot({ path: EV + 'm2-moving-P2.png' });
    return { pass: ok, observations: [`P1 ${a0.me.x.toFixed(0)} → ${a.me.x.toFixed(0)}, P2 ${b0.me.x.toFixed(0)} → ${b.me.x.toFixed(0)} (jumped); P2 sees P1 ${JSON.stringify(b.players[1].pos)}, P1 sees P2 ${JSON.stringify(a.players[2].pos)}; server agrees; corrections ${a.corrections + b.corrections}, server rejections ${JSON.stringify(d.stats.rejected)}`,
      `cameras follow the local body: ${a.followsLocal}/${b.followsLocal}; scrollX P1 ${a.scrollX.toFixed(0)} vs P2 ${b.scrollX.toFixed(0)}`] };
  });
  await test('H5', 'Entrances labelled; each door refuses one player alone (M3A/M3B rule: both at the door)', async () => {
    const a = await S(A), legend = await A.page.textContent('#door-list'), obs = []; let ok = true;
    for (const d of DOORS) {
      const label = doorLabel(d); ok &&= a.doorTexts[d.id].startsWith(label) && legend.includes(label) && a.doorTexts[d.id].includes(d.locked ? 'terkunci' : 'berdua');
      await place(room, 1, d.x, d.feet); await sleep(400);
      const before = await debug(room), e0 = (await S(A)).errors.length;
      await A.page.evaluate(() => { window.__m2.auto = { dir: 0, jump: false, interact: true }; }); await sleep(400);
      const s = await S(A), after = await debug(room), errs = s.errors.slice(e0);
      ok &&= s.notice.startsWith(label) && s.notice.includes(d.locked ? 'terkunci' : 'tunggu rakan') && after.phase.level === 'hub' && after.phase.run === before.phase.run && after.stats.transitions === 0
        && (d.locked ? errs.length === 0 : errs.includes('DOOR_NEEDS_BOTH'));
      obs.push(`"${a.doorTexts[d.id].replace('\n', ' ')}" → notice "${s.notice}"; server ${errs.join(',') || 'nothing sent'}; level still ${after.phase.level}, transitions ${after.stats.transitions}`);
    }
    await A.page.screenshot({ path: EV + 'm2-door-locked-P1.png' });
    obs.push(`legend: "${legend}"`);
    return { pass: ok, observations: obs };
  });
  await test('H6', 'Refresh and reconnection keep the room, seat and identity', async () => {
    await B.page.reload(); await B.page.waitForFunction(() => window.__m2?.seat && window.__m2.phase?.started, null, { timeout: 8000 }); await sleep(600);
    const b = await S(B), a = await S(A), wl = b.log.find((l) => l.includes('WELCOME'));
    // P1 loses its connection (socket dropped without LEAVE); the page's own watchdog/back-off reconnects it
    await A.page.evaluate(() => { window.__m2.net.drop(); window.__m2.net.retry(); }); await A.page.waitForFunction(() => window.__m2.seat === 1, null, { timeout: 8000 }); await sleep(600);
    const a2 = await S(A), d = await debug(room), bLog = (await S(B)).log;
    return { pass: b.seat === 2 && b.room === room && wl.includes('rejoined') && !b.waitingVisible && a.log.some((l) => l.includes('P2 reconnected')) && a2.log.some((l) => l.includes('WELCOME P1 (rejoined')) && bLog.some((l) => l.includes('P1 reconnected')) && d.sockets === 2 && A.errs.length + B.errs.length === 0,
      observations: [`P2 reload: ${wl.slice(13)}, room ${b.room}; P1 saw "P2 reconnected"`, `P1 connection dropped: ${a2.log.filter((l) => l.includes('WELCOME')).at(-1).slice(13)}; P2 saw "P1 reconnected"; sockets ${d.sockets}; page errors ${A.errs.length + B.errs.length}`] };
  });
  await test('H7', 'P2 leaves: P1 is told and sees the waiting state again', async () => {
    await B.ctx.close(); await A.page.waitForFunction(() => window.__m2.log.some((l) => l.includes('P2 left')), null, { timeout: 4000 });
    await A.page.waitForFunction(() => window.__m2.log.some((l) => l.includes('P2 left (expired')), null, { timeout: CFG.GRACE_MS + 4000 }); await sleep(300);
    const a = await S(A); await A.ctx.close();
    return { pass: a.waitingVisible && a.seat === 1, observations: [`P1 log: ${a.log.filter((l) => l.includes('P2 left')).map((l) => l.slice(13)).join(' → ')}; waiting overlay visible again: ${a.waitingVisible}`] };
  });
  await test('Z1', 'No runtime errors in the server log', async () => {
    const bad = serverLog.join('').replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((l) => /Uncaught|TypeError|ReferenceError|✘ \[ERROR\]/.test(l));
    return { pass: bad.length === 0, observations: [bad.length ? bad.slice(0, 5).join(' | ') : 'none'] };
  });
} finally {
  try { await browser?.close(); } catch {}
  try { process.kill(-server.pid, 'SIGTERM'); } catch {}
  writeFileSync(EV + 'm2-results.json', JSON.stringify({ when: new Date().toISOString(), config: CFG, results }, null, 1));
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`\nM2: ${results.filter((r) => r.result === 'PASS').length} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
}
