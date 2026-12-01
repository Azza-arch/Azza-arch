// M3B end-to-end: two Chromium sessions, hub → Jambatan Berkembar (1-2) → hub → Lembah Puncak (2-2).
// T2–T3 are the GENUINE critical puzzle sequence: no test placement at all — both players walk from the spawn with real
// (scripted key) input, P2 crosses the river on the real piers, and the Dua Mesin composition is played through the page
// UI. Later tests use /api/debug/place (local test endpoint) only to shorten walks. Own wrangler on port 8794.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import * as L from '../../../denai/coop/l12/l12-map.js';
import { DOORS } from '../../../denai/coop/hub/hub-data.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const PORT = 8787, API = `http://127.0.0.1:${PORT}`, BASE = 'http://127.0.0.1:8080/denai/coop', CFG = { GRACE_MS: 6000, TRANSITION_GRACE_MS: 15000, EMPTY_ROOM_TTL_MS: 8000, HEARTBEAT_TIMEOUT_MS: 5000 };
const EV = process.env.EVIDENCE_DIR || '/tmp/denai-coop-evidence/'; mkdirSync(EV, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], serverLog = [], only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const { W } = L;
let server, browser, A, B, room, placementsUsed = 0;
const D12 = DOORS.find((d) => d.level === '1-2'), D22 = DOORS.find((d) => d.level === '2-2');

async function test(id, name, fn) {
  if (only && !only.test(id)) return;
  const t0 = Date.now();
  try { const o = await fn(); results.push({ id, name, result: o.pass ? 'PASS' : 'FAIL', ms: Date.now() - t0, ...o }); }
  catch (e) { results.push({ id, name, result: 'FAIL', ms: Date.now() - t0, observations: [`exception: ${e.message.split('\n')[0]}`] }); }
  const r = results.at(-1); console.log(`${r.result.padEnd(7)} ${id} ${name} (${r.ms} ms)`); for (const o of r.observations || []) console.log('        ' + o);
}
const debug = async () => (await fetch(`${API}/api/debug/room?room=${room}`)).json();
const place = async (seat, x, y) => { placementsUsed++; await fetch(`${API}/api/debug/place?room=${room}&seat=${seat}&x=${x}&y=${y}`); await sleep(350); };
const G = (c) => c.page.evaluate(() => { const s = window.__l12, sc = window.__l12scene;
  return { seat: s.seat, me: s.me, game: s.game, phase: s.phase, errors: s.errors, corrections: s.corrections, respawns: s.respawns, complete: s.complete, room: s.net.room, log: s.log.slice(-12),
    players: Object.fromEntries(Object.entries(s.players).map(([k, p]) => [k, { pos: p.pos }])), crates: s.crates.length, results: s.results, built: sc?.builtKey, climbing: !!s.climbing }; });
const H = (c) => c.page.evaluate(() => { const s = window.__m2; return { seat: s.seat, phase: s.phase, errors: s.errors, notice: s.notice, room: s.net.room, me: s.me }; });
const auto = (c, o) => c.page.evaluate((o) => { const k = window.__l12 ? '__l12' : window.__l22 ? '__l22' : '__m2'; window[k].auto = o; }, o);
const until = (c, fn, arg, ms = 6000) => c.page.waitForFunction(fn, arg, { timeout: ms });
const raw = (c, o) => c.page.evaluate((o) => window.__l12.net.action(o), o);
const errAfter = async (c, o, ms = 300) => { const n = (await G(c)).errors.length; await raw(c, o); await sleep(ms); return (await G(c)).errors.slice(n); };
async function onPage(c, path, pred, ms = 12000) {
  const t0 = Date.now();
  for (;;) {
    try { if (await c.page.evaluate(([p, f]) => location.pathname.replace(/\.html$/, '') === p && new Function(`return (${f})()`)(), [path, pred.toString()])) return; } catch {}
    if (Date.now() - t0 > ms) throw new Error(`timeout waiting for ${path}`); await sleep(100);
  }
}
/** Real (scripted key) movement: hold right, press jump at the listed x, release at stopAtX; wait until settled. */
async function go(c, jumps, stopAtX, ms = 8000) {
  await auto(c, { dir: 1, jump: false, jumps: [...jumps], stopAtX });
  const t0 = Date.now(); let last = null, still = 0;
  while (Date.now() - t0 < ms) { await sleep(150); const s = await G(c); if (last && Math.abs(s.me.x - last.x) < 0.5 && Math.abs(s.me.y - last.y) < 0.5) { if (++still >= 3) break; } else still = 0; last = s.me; }
  await auto(c, { dir: 0, jump: false }); return (await G(c)).me;
}
/** Hub: walk with real input until within 12 px of x (the hub page exposes __m2). */
async function hubWalk(c, x) {
  const me = (await H(c)).me, dir = Math.sign(x - me.x) || 1;
  await auto(c, { dir, jump: false });
  try { await until(c, new Function(`return Math.abs(window.__m2.me.x - ${x}) < 12`), null, 8000); } finally { await auto(c, { dir: 0, jump: false }); }
  await sleep(300);
}
const clickX = async (c, target) => { const cur = +(await c.page.textContent('#lv-x')); const dir = target > cur ? 1 : -1; for (let i = 0; i < Math.abs(target - cur); i++) await c.page.click(`#s-levers button[data-d="${dir}"]`); };

server = spawn('npx', ['wrangler', 'dev', '--local', '--ip', '127.0.0.1', '--port', String(PORT), '--persist-to', '.wrangler/m3b-state', '--var', 'ALLOWED_ORIGINS:http://127.0.0.1:8080', '--var', 'DEBUG_ENDPOINTS:1', ...Object.entries(CFG).flatMap(([k, v]) => ['--var', `${k}:${v}`])], {
  cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_CF_FETCH_ENABLED: 'false' }, detached: true });
server.stdout.on('data', (d) => serverLog.push(String(d))); server.stderr.on('data', (d) => serverLog.push(String(d)));
process.on('uncaughtException', (e) => { console.error('uncaught:', e); try { process.kill(-server.pid, 'SIGTERM'); } catch {} process.exit(2); });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`${API}/api/new-room`, { headers: { Origin: 'http://127.0.0.1:8080' } })).ok) break; } catch {} await sleep(500); }
try {
  browser = await chromium.launch();
  const open = async (url) => { const ctx = await browser.newContext({ viewport: { width: 1000, height: 780 } }), page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message)); await page.goto(url); return { ctx, page, errs }; };

  await test('T1', 'Hub → 1-2: both WALK to the 1-2 door, one presses E; same room and identities; level starts with both', async () => {
    A = await open(`${BASE}/`); await A.page.click('#create'); await until(A, () => window.__m2?.seat);
    room = (await H(A)).room; B = await open(`${BASE}/?room=${room}`); await until(B, () => window.__m2?.phase?.started);
    const toks = await Promise.all([A, B].map((c) => c.page.evaluate((r) => sessionStorage.getItem(`m1-seat-token:${r}`), room)));
    await hubWalk(A, D12.x - 10); await hubWalk(B, D12.x + 10);
    await auto(A, { dir: 0, jump: false, interact: true });
    await onPage(A, '/denai/coop/l12/', () => window.__l12?.phase?.started); await onPage(B, '/denai/coop/l12/', () => window.__l12?.phase?.started); await sleep(600);
    const a = await G(A), b = await G(B), d = await debug();
    const toks2 = await Promise.all([A, B].map((c) => c.page.evaluate((r) => sessionStorage.getItem(`m1-seat-token:${r}`), room)));
    await A.page.screenshot({ path: EV + 'm3b-start-P1.png' });
    return { pass: a.seat === 1 && b.seat === 2 && toks.join() === toks2.join() && d.phase.level === 'w1-l2-coop' && d.phase.started && d.sockets === 2 && placementsUsed === 0,
      observations: [`walked to the "${D12.name}" door (no placement); room ${room}, P${a.seat}/P${b.seat}, identities kept: ${toks.join() === toks2.join()}; phase ${JSON.stringify(d.phase)}`] };
  });

  await test('T2', 'GENUINE: both walk from the spawn to their machines (P2 crosses the river on the piers); no test placement', async () => {
    const pa = await go(A, [600, 930], 1380);
    const pb1 = await go(B, [600, 930], 1700), pb2 = await go(B, [1810], 1890), pb3 = await go(B, [1925], 2030), pb4 = await go(B, [], 2250);
    const pb = await go(B, [], 2385);
    const a = await G(A), b = await G(B), d = await debug();
    await B.page.screenshot({ path: EV + 'm3b-at-machines-P2.png' });
    const atG = Math.abs(pa.x - L.MACHINES.twins.G.x) < 76 && pa.y === 1296, atF = Math.abs(pb.x - L.MACHINES.twins.F.x) < 76 && pb.y === 1296;
    return { pass: atG && atF && a.corrections + b.corrections === 0 && placementsUsed === 0 && a.game.coins['l2-coin-1'] && d.game.checkpoint !== 'entry',
      observations: [`P1 at Machine G (${pa.x.toFixed(0)}, ${pa.y}); P2 via (${pb1.x.toFixed(0)}, ${pb1.y}) → pier-low (${pb2.x.toFixed(0)}, ${pb2.y}) → pier-high (${pb3.x.toFixed(0)}, ${pb3.y}) → landing (${pb4.x.toFixed(0)}, ${pb4.y}) → Machine F (${pb.x.toFixed(0)}, ${pb.y})`,
        `on the way: coins ${Object.keys(a.game.coins).join(',')}; team checkpoint ${d.game.checkpoint}; corrections ${a.corrections + b.corrections}; placements used ${placementsUsed}`] };
  });

  await test('T3', 'GENUINE: Dua Mesin in the page UI — f(g(2)) = 9 (P1 G → P2 F), a miss g(f(1)) = 9 ≠ 25, then g(f(2)) = 25; bridge for both', async () => {
    await A.page.waitForSelector('#station', { state: 'visible' }); await B.page.waitForSelector('#station', { state: 'visible' });
    const panelB0 = await B.page.textContent('#s-text');
    await clickX(A, 2); await A.page.click('#s-act');                                                   // P1: g(2) = 4 → crate to F
    await until(B, () => window.__l12.crates.length === 1, null, 3000); await sleep(300);
    const panelB1 = await B.page.textContent('#s-text'); await B.page.click('#s-act');                 // P2: f(4) = 9 ✓
    await until(A, () => window.__l12.results.length === 1, null, 3000); await sleep(800);
    await clickX(B, 1); await B.page.click('#s-act');                                                   // P2 starts g(f(x)): f(1) = 3 → crate to G
    await until(A, () => window.__l12.crates.length === 2, null, 3000); await sleep(800); await A.page.click('#s-act');   // P1: g(3) = 9 ✗ (25)
    await until(B, () => window.__l12.results.length === 2, null, 3000); await sleep(800);
    await clickX(B, 2); await B.page.click('#s-act'); await until(A, () => window.__l12.crates.length === 3, null, 3000); await sleep(800); await A.page.click('#s-act');   // f(2)=5 → g(5)=25 ✓
    await until(B, () => window.__l12.game?.stations.twins.solved, null, 3000); await sleep(400);
    const a = await G(A), b = await G(B), rs = b.results.map((r) => `${r.notation}=${r.output}${r.hit ? '✓' : '✗'}`);
    await A.page.screenshot({ path: EV + 'm3b-dua-mesin-P1.png' });
    return { pass: panelB0.includes('P1') === false && panelB1.includes('4') && rs.join() === 'f(g(2))=9✓,g(f(1))=9✗,g(f(2))=25✓' && a.game.stations.twins.solved && a.built === '10' && b.built === '10' && placementsUsed === 0,
      observations: [`P2's panel before: "${panelB0}" / after P1 ran G: "${panelB1}"`, `shared results seen by both: ${rs.join(' · ')}; Dua Mesin solved; bridge colliders P1 ${a.built} P2 ${b.built}; placements used ${placementsUsed}`] };
  });

  await test('T4', 'P1 walks over the new Dua Mesin bridge (real input)', async () => {
    const me = await go(A, [], 2200, 8000); const a = await G(A);
    return { pass: me.x > 2160 && me.y === 1296 && a.corrections === 0, observations: [`P1 crossed the river on the bridge to (${me.x.toFixed(0)}, ${me.y}); corrections ${a.corrections}`] };
  });

  await test('T5', 'Forged and invalid machine actions are rejected', async () => {
    const e1 = await errAfter(B, { t: 'MACHINE_RUN', station: 'twins', machine: 'G', x: 2 });
    const e2 = await errAfter(A, { t: 'MACHINE_RUN', station: 'final', machine: 'F', x: 3 });
    const e3 = await errAfter(B, { t: 'MACHINE_RUN', station: 'final', machine: 'G', x: 3 });
    const e4 = await errAfter(A, { t: 'MACHINE_RUN', station: 'twins', machine: 'F', x: 2, seat: 2 });
    const e5 = await errAfter(A, { t: 'MACHINE_RUN', station: 'twins', machine: 'Q' });
    const e6 = await errAfter(B, { t: 'CLAIM_COIN', id: 'l2-coin-15' });
    const e7 = await errAfter(A, { t: 'TRANSITION', level: 'hub' });
    const d = await debug();
    return { pass: e1.includes('ALREADY_SOLVED') && e2.includes('TOO_FAR') && e3.includes('TOO_FAR') && e4.includes('IDENTITY_NOT_ALLOWED') && e5.includes('UNKNOWN_MACHINE') && e6.includes('TOO_FAR') && e7.includes('LEVEL_NOT_COMPLETE') && !d.game.stations.final.solved,
      observations: [`twins again → ${e1}; final F from afar → ${e2}; final G from afar → ${e3}; forged seat → ${e4}; unknown machine → ${e5}; far coin → ${e6}; leave early → ${e7}`] };
  });

  await test('T6', 'Jambatan Akhir: roles SWAPPED (P2 = G, P1 = F); wrong operator refused; both orders → final bridge', async () => {
    await place(2, L.MACHINES.final.G.x, 1242); await place(1, L.MACHINES.final.F.x, 1242);
    await A.page.waitForSelector('#station', { state: 'visible' }); const panelA = await A.page.textContent('#s-name') + ' / ' + await A.page.textContent('#s-text');
    const wrong = await errAfter(A, { t: 'MACHINE_RUN', station: 'final', machine: 'G', x: 3 });
    await B.page.waitForSelector('#station', { state: 'visible' }); await clickX(B, 3); await B.page.click('#s-act');   // P2: g(3) = 9 → F
    await until(A, () => window.__l12.crates.length === 4, null, 3000); await sleep(300); await A.page.click('#s-act');  // P1: f(9) = 19 ✓
    await until(B, () => window.__l12.results.length === 4, null, 3000); await sleep(800);
    await clickX(A, 3); await A.page.click('#s-act'); await until(B, () => window.__l12.crates.length === 5, null, 3000); await sleep(800); await B.page.click('#s-act');   // f(3)=7 → g(7)=49 ✓
    await until(A, () => window.__l12.game?.stations.final.solved, null, 3000); await sleep(300);
    const a = await G(A), rs = a.results.slice(3).map((r) => `${r.notation}=${r.output}${r.hit ? '✓' : '✗'} by P${r.seat}`);
    return { pass: wrong.includes('NOT_YOUR_MACHINE') && panelA.includes('Mesin F') && rs.join() === 'f(g(3))=19✓ by P1,g(f(3))=49✓ by P2' && a.built === '11',
      observations: [`P1 at final Machine F: "${panelA}"; P1 trying Machine G → ${wrong}`, `results: ${rs.join(' · ')}; final bridge colliders ${a.built}`] };
  });

  await test('T7', 'Secret note (E), water respawn at the team checkpoint, checkpoints', async () => {
    const q = W.SECRETS[0]; await place(2, q.x, q.feet); await auto(B, { dir: 0, jump: false, interact: true }); await until(A, (id) => window.__l12.game?.secrets[id], q.id, 3000);
    const dupl = await errAfter(A, { t: 'CLAIM_SECRET', id: q.id });
    await place(2, 1950, 1400); await until(B, () => window.__l12.respawns >= 1, null, 4000); await sleep(300);
    const b = await G(B), d = await debug(), cp = W.CHECKPOINTS.find((c) => c.id === d.game.checkpoint);
    return { pass: dupl.includes('SECRET_ALREADY_FOUND') && b.respawns === 1 && Math.abs(b.me.x - cp.x) < 1, observations: [`P2 read "${q.id}" with E; P1 claims it again → ${dupl}`, `P2 fell in the river → respawned at team checkpoint ${cp.id} (${b.me.x.toFixed(0)}, ${b.me.y.toFixed(0)})`] };
  });

  await test('T8', 'P2 reloads mid-level: same seat/room, both bridges and progress restored, no correction', async () => {
    await B.page.reload(); await until(B, () => window.__l12?.seat && window.__l12.game, null, 8000); await sleep(800);
    const b = await G(B), a = await G(A), w = b.log.find((l) => l.includes('WELCOME'));
    return { pass: b.seat === 2 && b.room === room && w.includes('rejoined') && b.game.stations.twins.solved && b.game.stations.final.solved && b.built === '11' && b.corrections === 0 && a.log.some((l) => l.includes('P2 reconnected')),
      observations: [`${w.slice(13)}; restored twins/final solved ${b.game.stations.twins.solved}/${b.game.stations.final.solved}, coins ${Object.keys(b.game.coins).length}, secrets ${Object.keys(b.game.secrets).length}; colliders ${b.built}; corrections ${b.corrections}`] };
  });

  await test('T9', 'P1 walks over the final bridge (real input); completion needs BOTH at the exit; back to the hub', async () => {
    await place(1, 3830, 1242); const me = await go(A, [4500], 4560, 8000);
    await place(1, W.GOAL.x, W.GOAL.feet); await sleep(600); const early = (await G(A)).complete;
    await place(2, W.GOAL.x - 30, W.GOAL.feet); await until(A, () => window.__l12.complete, null, 4000); await until(B, () => window.__l12.complete, null, 4000);
    await B.page.screenshot({ path: EV + 'm3b-complete-P2.png' });
    const d = await debug(); await A.page.click('#to-hub');
    await onPage(A, '/denai/coop/', () => window.__m2?.phase?.started); await onPage(B, '/denai/coop/', () => window.__m2?.phase?.started); await sleep(500);
    const ha = await H(A), hb = await H(B), d2 = await debug();
    return { pass: me.x > 4212 && !early && d.game.completed && ha.seat === 1 && hb.seat === 2 && ha.room === room && d2.phase.level === 'hub' && d2.sockets === 2,
      observations: [`P1 crossed the final bridge to (${me.x.toFixed(0)}, ${me.y}); alone at the goal → complete=${early}; both → LEVEL_COMPLETE`, `back in the hub: room ${ha.room}, P${ha.seat}/P${hb.seat}, phase ${JSON.stringify(d2.phase)}`] };
  });

  await test('T10', 'The 2-2 entrance still works from the same hub room (walk to the door, E)', async () => {
    await hubWalk(A, D22.x - 10); await hubWalk(B, D22.x + 10); await auto(A, { dir: 0, jump: false, interact: true });
    await onPage(A, '/denai/coop/l22/', () => window.__l22?.phase?.started && window.__l22.game); await onPage(B, '/denai/coop/l22/', () => window.__l22?.phase?.started);
    const d = await debug(), seats = await Promise.all([A, B].map((c) => c.page.evaluate(() => window.__l22.seat)));
    await A.ctx.close(); await B.ctx.close();
    return { pass: d.phase.level === 'w2-coop' && d.phase.started && seats.join() === '1,2' && A.errs.length + B.errs.length === 0, observations: [`room ${room} entered Lembah Puncak: phase ${JSON.stringify(d.phase)}, seats ${seats.join('/')}; page errors ${A.errs.length + B.errs.length}`] };
  });

  await test('Z1', 'No runtime errors in the server log', async () => {
    const bad = serverLog.join('').replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((l) => /Uncaught|TypeError|ReferenceError|✘ \[ERROR\]/.test(l));
    return { pass: bad.length === 0, observations: [bad.length ? bad.slice(0, 5).join(' | ') : 'none'] };
  });
} finally {
  try { await browser?.close(); } catch {}
  try { process.kill(-server.pid, 'SIGTERM'); } catch {}
  writeFileSync(EV + 'm3b-results.json', JSON.stringify({ when: new Date().toISOString(), config: CFG, results }, null, 1));
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`\nM3B e2e: ${results.filter((r) => r.result === 'PASS').length} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
}
