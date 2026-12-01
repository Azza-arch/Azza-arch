// LIVE end-to-end: two independent mobile browsers (iPhone 13 and Pixel 7 emulation, separate contexts = separate
// players) play DENAI Co-op through the real website and the deployed Worker. NO debug endpoints and NO test placement:
// every movement is player input. Touch is driven with real touch events (CDP Input.dispatchTouchEvent) for the hub,
// the doors, the station panels and a level segment; long precise jump routes use the pages' input hook (st.auto),
// which feeds the same input path as the keyboard / touch buttons.
//   SITE=https://haziqbuilds.com node tests/live-coop.mjs        (default: http://127.0.0.1:8080 with local wrangler)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const SITE = process.env.SITE || 'http://127.0.0.1:8080', HUB = `${SITE}/denai/coop/`;
const EV = process.env.EVIDENCE_DIR || '/tmp/denai-coop-live/'; mkdirSync(EV, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = []; let A, B, browser, room;
const wy = (y) => 1400 - 54 * y, wx = (x) => 54 * x;

async function test(id, name, fn) {
  const t0 = Date.now();
  try { const o = await fn(); results.push({ id, name, result: o.pass ? 'PASS' : 'FAIL', ms: Date.now() - t0, ...o }); }
  catch (e) { results.push({ id, name, result: 'FAIL', ms: Date.now() - t0, observations: [`exception: ${e.message.split('\n')[0]}`] }); }
  const r = results.at(-1); console.log(`${r.result.padEnd(5)} ${id} ${name} (${r.ms} ms)`); for (const o of r.observations || []) console.log('      ' + o);
  if (r.result === 'FAIL' && process.env.STOP_ON_FAIL) throw new Error('stop');
}
const K = () => A.page.evaluate(() => (window.__l12 ? '__l12' : window.__l22 ? '__l22' : '__m2'));
const S = (c) => c.page.evaluate(() => { const k = window.__l12 ? '__l12' : window.__l22 ? '__l22' : '__m2', s = window[k];
  return { k, seat: s.seat, me: s.me, phase: s.phase, game: s.game, errors: s.errors, corrections: s.corrections, complete: s.complete, room: s.net?.room, status: s.status,
    partner: Object.values(s.players).map((p) => ({ seat: p.seat, x: Math.round(p.pos?.x), y: Math.round(p.pos?.y), connected: p.connected })), log: s.log.slice(-6), crates: s.crates?.length, results: s.results }; });
const auto = (c, o) => c.page.evaluate((o) => { const k = window.__l12 ? '__l12' : window.__l22 ? '__l22' : '__m2'; window[k].auto = o; }, o);
const until = (c, fn, arg, ms = 8000) => c.page.waitForFunction(fn, arg, { timeout: ms, polling: 50 });
const settle = async (c) => { let prev = null; for (let k = 0; k < 40; k++) { await sleep(120); const n = (await S(c)).me; if (prev && Math.abs(n.x - prev.x) < 0.5 && Math.abs(n.y - prev.y) < 0.5) return n; prev = n; } return prev; };
async function onPage(c, path, pred, ms = 20000) {
  const t0 = Date.now();
  for (;;) {
    try { if (await c.page.evaluate(([p, f]) => location.pathname === p && new Function(`return (${f})()`)(), [path, pred.toString()])) return; } catch {}
    if (Date.now() - t0 > ms) throw new Error(`timeout waiting for ${path}`); await sleep(150);
  }
}

// ── real touch (CDP) ──
async function touchPoint(c, sel) { const b = await c.page.locator(sel).boundingBox(); if (!b) throw new Error(`no box for ${sel}`); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }
async function touches(c) { const pts = [...c.fingers.values()]; return pts; }
const send = (c, o) => Promise.race([c.cdp.send('Input.dispatchTouchEvent', o), sleep(4000).then(() => { throw new Error(`${c.name}: touch event not acknowledged (${o.type})`); })]);
async function down(c, sel, id) { const p = await touchPoint(c, sel); c.fingers.set(id, { ...p, id }); if (process.env.DEBUG) console.log(c.name, 'down', sel, p); await send(c, { type: 'touchStart', touchPoints: await touches(c) }); }
async function up(c, id) {   // CDP touchEnd lifts every finger, so lift all, then put the still-held fingers back down
  c.fingers.delete(id);
  try { await send(c, { type: 'touchEnd', touchPoints: [] }); if (c.fingers.size) await send(c, { type: 'touchStart', touchPoints: await touches(c) }); }
  catch (e) { if (process.env.DEBUG) console.log(e.message, '(page navigated)'); }
}
async function tap(c, sel, id = 9) { await down(c, sel, id); await sleep(80); await up(c, id); }
/** Hold ◀/▶ with a real finger until the local x passes `x`; tap ▲ (second finger) at each x in `jumps`. */
async function touchWalk(c, toX, jumps = [], ms = 15000) {
  const me0 = (await S(c)).me, dir = toX > me0.x ? 1 : -1, j = [...jumps];
  await down(c, `[data-k="${dir > 0 ? 'right' : 'left'}"]`, 1);
  const t0 = Date.now();
  try {
    for (;;) {
      const me = (await S(c)).me;
      if (j.length && (me.x - j[0]) * dir >= 0) { j.shift(); await tap(c, '[data-k="jump"]', 2); }
      if ((me.x - toX + 32 * dir) * dir >= 0 || Date.now() - t0 > ms) break;   // release early: braking slides ~35 px
      await sleep(25);
    }
  } finally { await up(c, 1); }
  return settle(c);
}
/** Input-hook walk (same input path as the buttons): hold a direction, jump at listed x, release at stopAtX. */
async function go(c, jumps, stopAtX, ms = 15000) {
  const k = await c.page.evaluate(() => (window.__l12 ? 'l12' : 'l22'));
  const me = (await S(c)).me, dir = stopAtX > me.x ? 1 : -1;
  if (k === 'l12' && dir > 0) await auto(c, { dir, jump: false, jumps: [...jumps], stopAtX });
  else if (k === 'l22' && jumps.length === 1 && dir > 0) {   // exact frame jump (page hook jumpAtX), then release at stopAtX
    await auto(c, { dir, jump: false, jumpAtX: jumps[0] }); const t0 = Date.now();
    while (Date.now() - t0 < ms && (await S(c)).me.x < stopAtX) await sleep(16);
    await auto(c, { dir: 0, jump: false });
  } else {
    await auto(c, { dir, jump: false });
    const t0 = Date.now(), j = [...jumps];
    for (;;) { const m = (await S(c)).me; if (j.length && (m.x - j[0]) * dir >= 0) { j.shift(); await c.page.evaluate(() => { const s = window.__l22 || window.__l12; s.auto.jump = true; }); }
      if ((m.x - stopAtX) * dir >= 0 || Date.now() - t0 > ms) break; await sleep(16); }
    await auto(c, { dir: 0, jump: false });
  }
  if (k === 'l12' && dir > 0) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = (await S(c)).me; if (m.x >= stopAtX - 1) break; await sleep(60); } }
  const r = await settle(c); await auto(c, { dir: 0, jump: false }); return r;
}
async function hopUntil(c, done, tries = 16) {
  let me = (await S(c)).me;
  for (let i = 0; i < tries && !done(me); i++) { await auto(c, { dir: 1, jump: true }); await sleep(200); await auto(c, { dir: 0, jump: false }); me = await settle(c); }
  return me;
}
const leverTap = async (c, lever, d, n) => { for (let i = 0; i < n; i++) { await tap(c, `#s-levers .lever:has(#lv-${lever}) button[data-d="${d}"]`); await sleep(120); } };
const leverTo = async (c, lever, target) => {   // tap ◀/▶ until the lever shows the target (levers step by their own options)
  for (let i = 0; i < 12; i++) { const cur = +(await c.page.textContent(`#lv-${lever}`)).replace(',', '.'); if (cur === target) return; await leverTap(c, lever, target > cur ? 1 : -1, 1); }
  throw new Error(`lever ${lever} did not reach ${target}`);
};
const shot = (c, n) => c.page.screenshot({ path: EV + n + '.png' });

const proxy = SITE.startsWith('https') && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
try {
  browser = await chromium.launch({ proxy });
  const open = async (name, dev) => {
    const ctx = await browser.newContext({ ...devices[dev] }), page = await ctx.newPage(), errs = [];
    page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/cloudflareinsights/.test(m.text())) errs.push(m.text()); });
    const c = { name, ctx, page, errs, cdp: await ctx.newCDPSession(page), fingers: new Map() };
    page.on('load', () => c.fingers.clear());
    return c;
  };
  A = await open('P1', 'iPhone 13'); B = await open('P2', 'Pixel 7');

  await test('L1', 'Phone A creates a room (touch), phone B joins with the code typed in (touch); both in the hub', async () => {
    await A.page.goto(HUB); await tap(A, '#create'); await until(A, () => window.__m2?.seat, null, 15000);
    room = (await S(A)).room; await shot(A, 'L1-waiting-A');
    await B.page.goto(HUB); await tap(B, '#room'); await B.page.keyboard.type(room.toLowerCase()); await tap(B, '#join');
    await until(B, () => window.__m2?.phase?.started, null, 15000); await until(A, () => window.__m2?.phase?.started, null, 8000); await sleep(800);
    const a = await S(A), b = await S(B), waiting = await A.page.isVisible('#waiting');
    await shot(B, 'L1-hub-B');
    return { pass: a.seat === 1 && b.seat === 2 && b.room === room && !waiting, observations: [`room ${room} on ${SITE}; A = P${a.seat} (iPhone 13), B = P${b.seat} (Pixel 7); waiting overlay cleared: ${!waiting}`] };
  });

  await test('L2', 'Both walk with touch at the same time and see each other move; door needs both; enter 1-2 with the Masuk button', async () => {
    const [ma, mb] = await Promise.all([touchWalk(A, 690), touchWalk(B, 720)]);
    await sleep(500); const a = await S(A), b = await S(B);
    const seesB = a.partner.find((p) => p.seat === 2), seesA = b.partner.find((p) => p.seat === 1);
    const act = await A.page.isVisible('#t-act'); await shot(A, 'L2-door-A');
    await tap(A, '#t-act');
    await onPage(A, '/denai/coop/l12/', () => window.__l12?.phase?.started && window.__l12.game); await onPage(B, '/denai/coop/l12/', () => window.__l12?.phase?.started && window.__l12.game);
    await sleep(800);
    return { pass: Math.abs(ma.x - 690) < 40 && Math.abs(mb.x - 720) < 40 && Math.abs(seesB.x - mb.x) < 20 && Math.abs(seesA.x - ma.x) < 20 && act,
      observations: [`A at x ${ma.x.toFixed(0)}, B at x ${mb.x.toFixed(0)} (walked simultaneously with touch); A sees B at ${seesB.x}, B sees A at ${seesA.x}; Masuk button shown: ${act}; both loaded 1-2`] };
  });

  await test('L3', '1-2: both walk to their machines (A by touch d-pad + jump button, B by input) at the same time', async () => {
    const [pa, pb] = await Promise.all([
      (async () => { await touchWalk(A, 1000, [600, 930]); return go(A, [], 1380); })(),
      (async () => { await go(B, [600, 930], 1700); await go(B, [1810], 1890); await go(B, [1925], 2030); await go(B, [], 2250); return go(B, [], 2385); })(),
    ]);
    const a = await S(A), b = await S(B); await shot(A, 'L3-machineG-A'); await shot(B, 'L3-machineF-B');
    return { pass: Math.abs(pa.x - 1404) < 76 && pa.y === 1296 && Math.abs(pb.x - 2400) < 76 && pb.y === 1296 && a.corrections + b.corrections === 0,
      observations: [`A at Machine G (${pa.x.toFixed(0)}, ${pa.y}); B crossed the river on the piers to Machine F (${pb.x.toFixed(0)}, ${pb.y}); corrections ${a.corrections + b.corrections}; coins ${Object.keys(a.game.coins).length}`] };
  });

  await test('L4', '1-2 Dua Mesin with taps on the panels: f(g(2)) = 9 then g(f(2)) = 25 builds the bridge for both', async () => {
    await A.page.waitForSelector('#station', { state: 'visible' }); await B.page.waitForSelector('#station', { state: 'visible' });
    await leverTo(A, 'x', 2); await tap(A, '#s-act'); await until(B, () => window.__l12.crates.length === 1, null, 5000); await sleep(400);
    await tap(B, '#s-act'); await until(A, () => window.__l12.results.length === 1, null, 5000); await sleep(600);
    await leverTo(B, 'x', 2); await tap(B, '#s-act'); await until(A, () => window.__l12.crates.length === 2, null, 5000); await sleep(400);
    await tap(A, '#s-act'); await until(B, () => window.__l12.game?.stations.twins.solved, null, 5000); await sleep(400);
    const a = await S(A), b = await S(B); await shot(B, 'L4-dua-mesin-B');
    return { pass: a.game.stations.twins.solved && b.game.stations.twins.solved, observations: [`results seen by A: ${a.results.map((r) => `${r.notation}=${r.output}${r.hit ? '✓' : '✗'}`).join(' · ')}`] };
  });

  await test('L5', '1-2: both cross to the final yard (bridge, two water gaps) at the same time', async () => {
    const [pa, pb] = await Promise.all([go(A, [2450, 2780, 3070], 3780, 20000), go(B, [2450, 2780, 3070], 3510, 20000)]);
    const a = await S(A), b = await S(B);
    return { pass: Math.abs(pa.x - 3780) < 60 && pa.y === 1242 && Math.abs(pb.x - 3510) < 60 && pb.y === 1242 && a.corrections + b.corrections === 0,
      observations: [`A at final Machine F (${pa.x.toFixed(0)}, ${pa.y}); B at final Machine G (${pb.x.toFixed(0)}, ${pb.y}); team checkpoint ${a.game.checkpoint}; corrections ${a.corrections + b.corrections}`] };
  });

  await test('L6', '1-2 Jambatan Akhir (roles swapped) by taps: f(g(3)) = 19, g(f(3)) = 49', async () => {
    await A.page.waitForSelector('#station', { state: 'visible' }); await B.page.waitForSelector('#station', { state: 'visible' });
    const n0 = (await S(A)).crates;
    await leverTo(B, 'x', 3); await tap(B, '#s-act'); await until(A, (n) => window.__l12.crates.length === n + 1, n0, 5000); await sleep(400);
    await tap(A, '#s-act'); await sleep(900);
    await leverTo(A, 'x', 3); await tap(A, '#s-act'); await until(B, (n) => window.__l12.crates.length === n + 2, n0, 5000); await sleep(400);
    await tap(B, '#s-act'); await until(A, () => window.__l12.game?.stations.final.solved, null, 5000); await sleep(400);
    const a = await S(A);
    return { pass: a.game.stations.final.solved, observations: [`results: ${a.results.slice(-2).map((r) => `${r.notation}=${r.output}${r.hit ? '✓' : '✗'} by P${r.seat}`).join(' · ')}`] };
  });

  await test('L7', 'Network loss: phone B goes offline for 4 s, comes back with the same seat and shared state', async () => {
    await B.ctx.setOffline(true); await sleep(4000);
    const aMid = await S(A); await B.ctx.setOffline(false);
    await until(B, () => window.__l12.status === 'connected' && window.__l12.seat === 2, null, 20000); await sleep(800);
    const b = await S(B), a = await S(A);
    return { pass: b.seat === 2 && b.game.stations.final.solved && a.partner.find((p) => p.seat === 2)?.connected !== false,
      observations: [`while offline A saw partner connected=${aMid.partner.find((p) => p.seat === 2)?.connected}; after: B seat ${b.seat}, status ${b.status}, final bridge ${b.game.stations.final.solved}; B log: ${b.log.slice(-2).join(' | ')}`] };
  });

  await test('L8', '1-2: both cross the final bridge to the exit; completion shown on both; back to the hub', async () => {
    const [pa, pb] = await Promise.all([go(A, [4490], 4720, 15000), go(B, [4490], 4680, 15000)]);
    await until(A, () => window.__l12.complete, null, 8000); await until(B, () => window.__l12.complete, null, 8000);
    await shot(A, 'L8-complete-A'); const text = await A.page.textContent('#c-text');
    await tap(B, '#to-hub');
    await onPage(A, '/denai/coop/', () => window.__m2?.phase?.started); await onPage(B, '/denai/coop/', () => window.__m2?.phase?.started); await sleep(800);
    const a = await S(A), b = await S(B);
    return { pass: a.seat === 1 && b.seat === 2 && a.room === room, observations: [`A (${pa.x.toFixed(0)}, ${pa.y}) B (${pb.x.toFixed(0)}, ${pb.y}) at the goal → "${text}"; back in hub room ${a.room} as P${a.seat}/P${b.seat}`] };
  });

  await test('L9', 'Hub → 2-2 with touch: both at the Lembah Puncak door, B taps Masuk', async () => {
    await Promise.all([touchWalk(A, 1066), touchWalk(B, 1094)]); await sleep(400);
    await tap(B, '#t-act');
    await onPage(A, '/denai/coop/l22/', () => window.__l22?.phase?.started && window.__l22.game); await onPage(B, '/denai/coop/l22/', () => window.__l22?.phase?.started && window.__l22.game);
    await sleep(800); const a = await S(A); await shot(A, 'L9-l22-A');
    return { pass: a.seat === 1 && a.game && !a.game.completed, observations: [`entered 2-2 in room ${a.room}; stations ${JSON.stringify(Object.fromEntries(Object.entries(a.game.stations).map(([k, v]) => [k, v.solved])))}`] };
  });

  await test('L10', '2-2: both jump the pool (A with touch) and reach Station D; D solved by taps; both climb the stairs', async () => {
    const pool = async (c, touch, stop) => {   // walk the shelf (A by touch), jump the pool; a miss means a respawn at the checkpoint, so try again
      for (let i = 0; i < 4; i++) {
        let me = (await S(c)).me; if (Math.abs(me.y - wy(0)) < 1 && me.x > wx(10)) break;
        if (Math.abs(me.y - wy(3)) > 1 && Math.abs(me.y - wy(2)) > 1) { await sleep(800); continue; }   // mid-respawn
        if (touch && i === 0) await touchWalk(c, 380); else await go(c, [], 380);
        me = await go(c, [418], stop); c.tries = (c.tries || 0) + 1;
      }
      return go(c, [], stop);
    };
    const [qa, qb] = await Promise.all([pool(A, true, wx(11)), pool(B, false, wx(11.5))]);
    if (process.env.DEBUG) console.log('pool', qa, qb, A.tries, B.tries);
    const p0 = await go(A, [], wx(12)); if (process.env.DEBUG) console.log('A at', p0, (await S(A)).log);
    await A.page.waitForSelector('#station', { state: 'visible', timeout: 8000 });
    await leverTo(A, 'x', 3); await leverTo(A, 'y', 4); await tap(A, '#s-act');
    await until(B, () => window.__l22.game?.stations.D.solved, null, 5000); await sleep(400);
    await Promise.all([go(A, [], wx(18.6)), go(B, [], wx(18.2))]);
    const [pa, pb] = await Promise.all([hopUntil(A, (m) => m.y <= wy(4) + 0.5 && m.x > wx(22)), hopUntil(B, (m) => m.y <= wy(4) + 0.5 && m.x > wx(22))]);
    return { pass: Math.abs(pa.y - wy(4)) < 1 && Math.abs(pb.y - wy(4)) < 1, observations: [`D solved; A on the plateau (${pa.x.toFixed(0)}, ${pa.y.toFixed(0)}), B (${pb.x.toFixed(0)}, ${pb.y.toFixed(0)})`] };
  });

  await test('L11', '2-2: Station E by B (taps, bell x = 2), gate opens; Station F by A (taps, width 3), lift rises', async () => {
    await Promise.all([go(B, [], wx(25.5)), go(A, [], wx(24.6))]);
    await B.page.waitForSelector('#station', { state: 'visible' }); await leverTo(B, 'x', 2); await tap(B, '#s-act');
    await until(A, () => window.__l22.game?.stations.E.solved, null, 5000); await sleep(400);
    await Promise.all([go(A, [], wx(37)), go(B, [], wx(36))]);
    await A.page.waitForSelector('#station', { state: 'visible' }); await leverTo(A, 'x', 3); await tap(A, '#s-act');
    await until(B, () => window.__l22.game?.stations.F.solved, null, 5000); await sleep(400);
    const a = await S(A); await shot(A, 'L11-F-A');
    return { pass: a.game.stations.E.solved && a.game.stations.F.solved, observations: [`E by P${a.game.stations.E.by}, F by P${a.game.stations.F.by}; checkpoint ${a.game.checkpoint}`] };
  });

  await test('L12', 'Phone A reloads mid-level: same seat, room and progress', async () => {
    await A.page.reload(); await until(A, () => window.__l22?.seat && window.__l22.game, null, 15000); await sleep(800);
    const a = await S(A);
    return { pass: a.seat === 1 && a.room === room && a.game.stations.F.solved, observations: [`after reload: P${a.seat}, room ${a.room}, D/E/F ${['D', 'E', 'F'].map((k) => a.game.stations[k].solved).join('/')}; ${a.log.find((l) => l.includes('WELCOME'))?.slice(13)}`] };
  });

  await test('L13', '2-2: both cross the arch, climb the lift, jump the shaft and finish together; back to the hub', async () => {
    await Promise.all([go(A, [], wx(45.6)), go(B, [], wx(45.3))]);
    const [la, lb] = await Promise.all([hopUntil(A, (m) => m.y <= wy(8) + 0.5), hopUntil(B, (m) => m.y <= wy(8) + 0.5)]);
    const toExit = async (c, stop) => {   // jump the shaft onto the outcrop, hop up its three steps, then on to the exit
      await go(c, [wx(49.75)], wx(51.6));
      await hopUntil(c, (m) => m.x > wx(53.1) && m.y <= wy(11) + 0.5);
      return go(c, [], stop);
    };
    const [pa, pb] = await Promise.all([toExit(A, wx(58.2)), toExit(B, wx(57.7))]);
    A.corr = (await S(A)).corrections; B.corr = (await S(B)).corrections;
    A.corrLog = await A.page.evaluate(() => window.__l22.log.filter((l) => /correction|ERROR/.test(l))); B.corrLog = await B.page.evaluate(() => window.__l22.log.filter((l) => /correction|ERROR/.test(l)));
    await until(A, () => window.__l22.complete, null, 8000); await until(B, () => window.__l22.complete, null, 8000);
    await shot(B, 'L13-complete-B'); const text = await B.page.textContent('#c-text');
    await tap(A, '#to-hub');
    await onPage(A, '/denai/coop/', () => window.__m2?.phase?.started); await onPage(B, '/denai/coop/', () => window.__m2?.phase?.started); await sleep(600);
    const a = await S(A), cor = A.corr + B.corr;
    return { pass: a.room === room && a.seat === 1 && cor === 0, observations: [`corrections after the reload: ${cor} ${JSON.stringify({ A: A.corrLog, B: B.corrLog })}`, `lift top A (${la.x.toFixed(0)}, ${la.y.toFixed(0)}) B (${lb.x.toFixed(0)}, ${lb.y.toFixed(0)}); exit A (${pa.x.toFixed(0)}, ${pa.y.toFixed(0)}) B (${pb.x.toFixed(0)}, ${pb.y.toFixed(0)}) → "${text}"; back in hub ${a.room}`] };
  });

  await test('Z1', 'No page errors on either phone; no horizontal overflow', async () => {
    const ov = await Promise.all([A, B].map((c) => c.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)));
    return { pass: A.errs.length + B.errs.length === 0 && ov.every((v) => v <= 0), observations: [`errors: ${[...A.errs, ...B.errs].slice(0, 4).join(' | ') || 'none'}; overflow ${ov.join('/')}`] };
  });
} finally {
  try { await browser?.close(); } catch {}
  writeFileSync(EV + 'live-results.json', JSON.stringify({ when: new Date().toISOString(), site: SITE, room, results }, null, 1));
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`\nLIVE co-op: ${results.filter((r) => r.result === 'PASS').length} PASS, ${failed} FAIL  (${SITE})`);
  process.exitCode = failed ? 1 : 0;
}
