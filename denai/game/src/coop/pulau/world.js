// Ekspedisi Berdua: level geometry (pixels) and the co-op rules, pure (no Phaser, no Workers APIs). The game page uses the
// geometry to draw and collide; the co-op server (workers/denai-coop/src/pulau.js) runs the rules and checks movement
// against `collision()`. The server owns the state (plates, gates, levers, seesaws, the crate, the lantern, relics); the
// pages draw what it says. Positions follow the server's convention: x = body centre, y = feet, in world pixels.
import { LEVELS, HUB, LEVEL_IDS, MISI_IDS } from './levels.js';
import { makeMission, turn, check, solvedCount, publicMission } from './misi.js';
export { LEVELS, HUB, LEVEL_IDS, MISI_IDS };

export const T = 64, G = 640;
export const Y = (h) => G - h * T;                 // the top of ground at height h
export const WATER = G + 40;                       // water surface in the gaps
export const BOTTOM = G + 420;
export const BODY = { w: 40, h: 80 };
// Movement limits for the server's plausibility check (movement.js). Co-op has no shooting, recoil or dash, so the jump is
// checked tightly: one player alone cannot reach a 3-tile cliff (192 px), only from the partner's head (216 px).
// speed allows a rider carried on a walking partner (230 + 230 px/s).
export const MOTION = Object.freeze({ speed: 520, jump: 720, climb: 260, gravity: 1750, maxFall: 820, bodyWidth: BODY.w, bodyHeight: BODY.h, coyoteMs: 100 });
export const LAUNCH = Object.freeze({ vy: -1150, boostPx: 440, boostMs: 2500, fall: 90 });
export const LIGHT = Object.freeze({ held: 480, hung: 150, self: 92 });
export const REACH = Object.freeze({ actX: 76, actY: 80, relicX: 60, relicY: 76, doorX: 40, doorY: 14, exitX: 56, exitY: 22, plateTol: 14, endTol: 16 });
export const SEESAW = Object.freeze({ down: 16, up: 80, end: 1.5 });
export const PUSH = Object.freeze({ step: 16, gapMs: 110, pairMs: 450, band: 72 });
// Little creatures that walk to and fro (Tahap 2-6): touching one sends you back to your partner; a shot (J / TEMBAK)
// knocks it out for a while. Their walk is a function of the level's age, so both pages and the server agree on it.
export const FOE = Object.freeze({ stunMs: 6000, hitGap: 120, reach: 900, speed: { snail: 55, slime: 80, ladybug: 95, mouse: 120 } });
// Tahap 6's twist: the levers that should open the last gate wake the Cacing Gergasi. It wears an armour ring (shots
// bounce off); pulling the two levers together drops a stone on it: the ring breaks, it is dizzy and shots count. Three
// rounds, then it flees and the gate opens. Nobody is hurt for good: touching it sends you back to your partner.
export const BOSS = Object.freeze({ riseMs: 2200, downMs: 1800, dizzyMs: 5500, goneMs: 1600, hits: 8, rounds: 3, reach: 800, cycle: 2600, lean: 42, len: 352, thick: 52 });
// Longer levels (COOP-PLAN.md §11): four acts each, with real physics things to work with.
// A spring pad throws whoever lands on it high (about 5 tiles, 333 px); the server allows that rise near the pad.
export const SPRING = Object.freeze({ vy: -1080, boostPx: 300, boostMs: 1600, w: 56 });
// A moving platform (mover): a ledge that goes to and fro by itself (timed by the level's age) or, with `plate`, a lift
// that rides to its far end while the plate is pressed and back when it is not.
export const MOVER = Object.freeze({ pauseMs: 700 });
// A cracked block: it shakes when stood on, drops away, and comes back a while later.
export const CRUMBLE = Object.freeze({ shakeMs: 650, goneMs: 3400 });
// A small stone (1 tile): one player can push it; it falls into a hole that fits it (and fills it) or sinks in water.
export const STONE = Object.freeze({ step: 16, gapMs: 90, band: 60 });
// A key opens its lock (a gate) for good; whoever carries it drops it when sent back (a creature, a fall).
export const KEY = Object.freeze({ takeX: 56, takeY: 90, lockX: 100, lockY: 120 });
// The rope that ties the two players together in some stretches: a swing, a climb, a pull. The server allows the rise.
export const ROPE = Object.freeze({ boostMs: 1400, maxV: 470, climb: 200, min: 70 });
// Misi Berdua stations (pulau/misi.js): dials 3 tiles each side of the board, Semak levers 6 tiles each side. The levers
// are 12 tiles (768 px, over 3 s of running) apart and must be pulled within `window`, so it always takes two.
export const STATION = Object.freeze({ dial: 3, lever: 6, window: 2000 });
const cx = (x) => (x + 0.5) * T;
const ledgeTop = (h) => Y(h) + 8;

// ── geometry ──
const CACHE = new Map();
export function geometry(id) {
  if (CACHE.has(id)) return CACHE.get(id);
  const L = LEVELS[id]; if (!L) return null;
  const st = L.stations || [], S = STATION;
  const groups = [...(L.groups || []), ...st.map((q) => ({ id: q.id, levers: [q.id + '-ta', q.id + '-tb'], window: S.window, station: q.id }))];
  const levers = [...(L.levers || []), ...st.flatMap((q) => [{ id: q.id + '-ta', x: q.x - S.lever, h: q.h }, { id: q.id + '-tb', x: q.x + S.lever, h: q.h }])];
  const ground = [...L.ground].sort((a, b) => a[0] - b[0]).map(([x0, x1, h]) => ({ x0: x0 * T, x1: x1 * T, y: Y(h), h }));
  const water = [];
  for (let i = 1; i < ground.length; i++) if (ground[i].x0 > ground[i - 1].x1) water.push({ x0: ground[i - 1].x1, x1: ground[i].x0 });
  const maxH = Math.max(0, ...L.ground.map((g) => g[2]), ...(L.ledges || []).map((l) => l[1]), ...(L.relics || []).map((r) => r[1] + (r[2] || 0)),
    ...(L.movers || []).map((m) => Math.max(m.h, m.to[1])), ...(L.keys || []).map((k) => k.h + (k.up || 0)), ...(L.springs || []).map((p) => p.h + 5));
  const geo = {
    id, n: L.n, name: L.name, set: L.set, dark: !!L.dark, cave: !!L.cave, daily: !!L.daily, w: L.w * T, top: Y(maxH + 4), ground, water,
    ledges: (L.ledges || []).map(([x, h, n]) => ({ x: x * T, y: ledgeTop(h), w: n * T, n })),
    plates: (L.plates || []).map((p) => ({ id: p.id, x: cx(p.x), x0: p.x * T + 4, x1: (p.x + 1) * T - 4, y: Y(p.h) })),
    gates: (L.gates || []).map((g) => ({ ...g, x0: g.x * T, x1: (g.x + 1) * T, top: Y(g.h) - g.rows * T, bottom: Y(g.h) })),
    levers: levers.map((v) => ({ id: v.id, x: cx(v.x), y: Y(v.h), group: groups.find((g) => g.levers.includes(v.id))?.id })),
    groups, misi: !!L.misi, need: L.misi ? Math.min(L.need || st.length, st.length) : 0,
    stations: st.map((q) => ({ id: q.id, x: cx(q.x), y: Y(q.h), dials: [{ id: q.id + '-da', x: cx(q.x - S.dial), y: Y(q.h) }, { id: q.id + '-db', x: cx(q.x + S.dial), y: Y(q.h) }] })),
    anchors: (L.anchors || []).map((a) => ({ id: a.id, x: cx(a.x), y: surfaceY(L, a.x, a.h), bridge: a.bridge || null,
      ladder: a.ladder ? { x: a.ladder.x * T - 32, top: Y(a.ladder.top) - T, bottom: Y(a.ladder.bottom) } : null })),
    bridges: (L.bridges || []).map((b) => ({ id: b.id, x0: b.x0 * T, x1: b.x1 * T, y: Y(b.h) })),
    seesaws: (L.seesaws || []).map((s) => ({ id: s.id, tilt: s.tilt, x0: s.x * T, x1: (s.x + 4) * T, pivot: (s.x + 2) * T, base: Y(s.h),
      L: [s.x * T, (s.x + SEESAW.end) * T], R: [(s.x + 4 - SEESAW.end) * T, (s.x + 4) * T] })),
    crate: L.crate ? { x: L.crate.x * T, min: L.crate.min * T, max: L.crate.max * T, w: 2 * T, h: T, y: Y(L.crate.h) } : null,
    posts: (L.posts || []).map((p) => ({ id: p.id, x: cx(p.x), y: Y(p.h) })),
    winches: (L.winches || []).map((w) => ({ id: w.id, x: cx(w.x), y: Y(w.h), from: w.from, to: w.to })),
    lantern: L.lantern || null,
    foes: (L.foes || []).map((f) => ({ id: f.id, kind: f.kind, x0: f.x0 * T, x1: f.x1 * T, y: f.ledge ? ledgeTop(f.h) : Y(f.h), speed: FOE.speed[f.kind] || 70 })),
    boss: L.boss ? { x: cx(L.boss.x), y: Y(L.boss.h), group: L.boss.group } : null,
    springs: (L.springs || []).map((p, i) => ({ id: 'sp' + i, x: cx(p.x), y: surfaceY(L, p.x, p.h) })),
    movers: (L.movers || []).map((m) => ({ id: m.id, n: m.n, w: m.n * T, x0: m.x * T, y0: Y(m.h), x1: m.to[0] * T, y1: Y(m.to[1]), ms: m.ms, plate: m.plate || null })),
    crumbles: (L.crumbles || []).flatMap(([x, h, n], k) => Array.from({ length: n }, (_, i) => ({ id: `cb${k}_${i}`, x: (x + i) * T, y: Y(h) }))),
    stones: (L.stones || []).map((q) => ({ id: q.id, x: q.x * T, y: surfaceY(L, q.x, q.h), min: (q.min ?? 0) * T, max: (q.max ?? L.w - 1) * T })),
    keys: (L.keys || []).map((k) => ({ id: k.id, x: cx(k.x), y: k.up ? Y(k.h + k.up) : surfaceY(L, k.x, k.h), lock: k.lock, color: k.color || 'yellow' })),
    ropes: (L.ropes || []).map((r) => ({ x0: r.x0 * T, x1: r.x1 * T, len: r.len * T })),
    acts: (L.acts || []).map((a, i) => ({ n: i + 1, x: a.x * T, name: a.name })),
    crystals: (L.crystals || []).map(([x, h], i) => ({ id: 'c' + i, x: x * T, y: Y(h), w: T, h: T })),
    relics: (L.relics || []).map(([x, h, up], i) => ({ id: 'r' + (i + 1), x: cx(x), y: (up ? Y(h + up) : surfaceY(L, x, h)) - 40 })),
    zones: (L.zones || []).map((z) => ({ x0: z.x0 * T, x1: z.x1 * T, yMax: z.hMin !== undefined ? Y(z.hMin) : null, spawn: { x: cx(z.spawn[0]), y: Y(z.spawn[1]) } })),
    spawn: { 1: { x: cx(L.start[0][0]), y: Y(L.start[0][1]) }, 2: { x: cx(L.start[1][0]), y: Y(L.start[1][1]) } },
    exit: L.exit ? { x: cx(L.exit.x), y: Y(L.exit.h), flag: !!L.exit.flag } : null,
    doors: (L.doors || []).map((d) => ({ id: d.id, n: d.n, x: cx(d.x), y: Y(d.h), tag: d.tag || String(d.n) })),
    signs: (L.signs || []).map((s) => ({ x: cx(s.x), y: Y(s.h), text: s.text })),
    torches: (L.torches || []).map(([x, h]) => ({ x: cx(x), y: Y(h) })),
    target: L.target || 0, learn: L.learn || '', line: L.line || '', outro: L.outro || '',
  };
  CACHE.set(id, geo);
  return geo;
}
// the top of whatever stands at tile x, height h: a floating ledge is 8 px lower than ground at the same height
function surfaceY(L, x, h) { return (L.ledges || []).some(([lx, lh, n]) => lh === h && x >= lx && x < lx + n) ? ledgeTop(h) : Y(h); }

export const endTop = (ss, side, tilt) => ss.base - (((side === 'R') === (tilt === 1)) ? SEESAW.down : SEESAW.up);
const sideOf = (tilt, down) => ((tilt === 1) === down ? 'R' : 'L');   // down=true: the end that is down

// ── state ──
export function createGame(level, seed = 1) {
  const g = geometry(level);
  return {
    misi: g.misi ? makeMission(seed, g.stations.map((q) => q.id), g.need) : null,
    level, completed: false, relics: {}, plates: {}, gates: {}, latched: {}, levers: {}, groups: {}, anchors: {}, bridges: {},
    seesaws: Object.fromEntries(g.seesaws.map((s) => [s.id, s.tilt])), crate: g.crate ? { x: g.crate.x, at: 0 } : null, push: {},
    lantern: g.lantern ? { by: 0, post: g.lantern } : null, hist: { 1: [], 2: [] }, onEnd: { 1: null, 2: null },
    t0: null, stun: {}, hitAt: {}, boss: g.boss ? { st: 'sleep', at: 0, round: 0, hp: 0 } : null,
    lifts: Object.fromEntries(g.movers.filter((m) => m.plate).map((m) => [m.id, { p: 0, at: 0, dir: -1 }])), crumble: {},
    stones: Object.fromEntries(g.stones.map((q) => [q.id, { x: q.x, y: q.y, at: 0 }])),
    keys: Object.fromEntries(g.keys.map((k) => [k.id, { by: 0, x: k.x, y: k.y, used: false }])), unlocked: {},
  };
}

// ── moving platforms ──
/** How far along its path (0 = start, 1 = the far end) a platform is. Timed ones go by the level's age `age` (ms);
 *  lifts by their state { p, at, dir } at `now`. */
export function moverPhase(m, age, lift, now) {
  if (m.plate) { if (!lift) return 0; return Math.max(0, Math.min(1, lift.p + (lift.dir * (now - lift.at)) / m.ms)); }
  const P = MOVER.pauseMs, per = 2 * (m.ms + P), t = (((age || 0) % per) + per) % per;
  const e = (u) => u * u * (3 - 2 * u);
  if (t < P) return 0; if (t < P + m.ms) return e((t - P) / m.ms); if (t < 2 * P + m.ms) return 1; return 1 - e((t - 2 * P - m.ms) / m.ms);
}
export const moverPos = (m, ph) => ({ x: m.x0 + (m.x1 - m.x0) * ph, y: m.y0 + (m.y1 - m.y0) * ph });
const ageOf = (game, now) => (game.t0 === null || game.t0 === undefined ? 0 : now - game.t0);
/** A cracked block's state `now`: solid, shaking (still solid) or gone. */
export function crumbleState(at, now) {
  if (at === undefined || at === null) return 'solid';
  const el = now - at; return el < CRUMBLE.shakeMs ? 'shake' : el < CRUMBLE.shakeMs + CRUMBLE.goneMs ? 'gone' : 'solid';
}
const onTop = (s, x0, x1, y, tol = 12) => !s.air && Math.abs(s.y - y) <= tol && s.x + BODY.w / 2 - 6 > x0 && s.x - BODY.w / 2 + 6 < x1;
const inRope = (geo, s) => geo.ropes.find((r) => s.x >= r.x0 && s.x <= r.x1) || null;
/** The rope zone both players are in (they are tied together there), or null. */
export function ropeFor(geo, a, b) { if (!live(a) || !live(b)) return null; const r = inRope(geo, a); return r && r === inRope(geo, b) ? r : null; }

/** Where a foe is `ms` after the level began: to and fro between x0 and x1 (body centre), and which way it faces. */
export function foeAt(f, ms) {
  const span = Math.max(1, f.x1 - f.x0 - 48), period = (2 * span / f.speed) * 1000, ph = (((ms % period) + period) % period) / period;
  return { x: f.x0 + 24 + span * (ph < 0.5 ? 2 * ph : 2 - 2 * ph), y: f.y, dir: ph < 0.5 ? 1 : -1 };
}
/** The boss's timed states move on by themselves (rise → up, dizzy → up, down → up). Mutates and returns b. */
export function bossNow(b, now) {
  if (!b) return b;
  const step = (from, ms, to, f) => { if (b.st === from && now - b.at >= ms) { b.st = to; b.at += ms; f && f(); } };
  step('rise', BOSS.riseMs, 'up'); step('down', BOSS.downMs, 'up'); step('dizzy', BOSS.dizzyMs, 'up', () => { b.hp = 0; });
  return b;
}
/** How the boss looks and where it reaches, `el` ms into its state: rise 0-1 (how far out of the hole), lean -1..1
 *  (a lunge to the left or right), armour (the ring: shots bounce off), harm (touching it sends you back). */
export function bossPose(st, el, round = 0) {
  const ease = (t) => t * t * (3 - 2 * t), c = (t) => Math.max(0, Math.min(1, t));
  if (st === 'rise') return { rise: ease(c((el - 500) / (BOSS.riseMs - 600))), lean: 0, armour: true, harm: el > BOSS.riseMs - 300, shake: el < BOSS.riseMs - 200 };
  if (st === 'up') {
    const cyc = BOSS.cycle - round * 300, k = Math.floor(el / cyc), t = el % cyc, side = k % 2 ? 1 : -1;
    let lean = 0.07 * Math.sin(t / 160);
    const w0 = cyc - 1700, w1 = w0 + 350, l1 = w1 + 280, h1 = l1 + 350;
    if (t >= w0 && t < w1) lean = -side * 0.18 * ease((t - w0) / 350);
    else if (t >= w1 && t < l1) lean = -side * 0.18 + side * 1.18 * ease((t - w1) / 280);
    else if (t >= l1 && t < h1) lean = side;
    else if (t >= h1) lean = side * (1 - ease(c((t - h1) / (cyc - h1))));
    return { rise: 1, lean, armour: true, harm: true, windup: t >= w0 && t < w1, side };
  }
  if (st === 'dizzy') return { rise: 0.82, lean: 0.14 * Math.sin(el / 110), armour: false, harm: false, dizzy: true };
  if (st === 'down') return { rise: 1 - ease(c(el / (BOSS.downMs * 0.6))), lean: 0, armour: true, harm: false };
  if (st === 'gone') return { rise: 0.82 * (1 - ease(c(el / BOSS.goneMs))), lean: 0, armour: false, harm: false };
  return { rise: 0, lean: 0, armour: true, harm: false };
}
/** The boss's body as a line from the hole to its head (world px), for touching and shooting. */
export function bossLine(geo, pose) {
  const a = (pose.lean * BOSS.lean * Math.PI) / 180, out = pose.rise * BOSS.len;
  return { x0: geo.boss.x, y0: geo.boss.y, x1: geo.boss.x + Math.sin(a) * out, y1: geo.boss.y - Math.cos(a) * out, r: BOSS.thick };
}
const ok = (event, extra) => ({ ok: true, event, ...extra });
const no = (code, msg) => ({ ok: false, code, msg });
const live = (s) => !!s && s.arrived !== false && s.connected !== false;
const near = (s, o, rx = REACH.actX, ry = REACH.actY) => Math.abs(s.x - o.x) <= rx && Math.abs(s.y - o.y) <= ry;
const overlapsGate = (s, gt) => s.x + BODY.w / 2 > gt.x0 && s.x - BODY.w / 2 < gt.x1 && s.y > gt.top && s.y - BODY.h < gt.bottom;
const onPlate = (s, p) => Math.abs(s.y - p.y) <= REACH.plateTol && s.x + 16 > p.x0 && s.x - 16 < p.x1;
const onEnd = (s, ss, side, tilt) => { const [a, b] = ss[side]; return s.x + 14 > a && s.x - 14 < b && Math.abs(s.y - endTop(ss, side, tilt)) <= REACH.endTol; };

/** Recompute everything that follows from where the players stand (plates, gates). Returns true if anything public changed. */
export function derive(game, seats, now) {
  const geo = geometry(game.level), before = sig(game, now);
  const S = [seats[1], seats[2]].filter(live), cr = game.crate && geo.crate;
  for (const p of geo.plates) game.plates[p.id] = S.some((s) => onPlate(s, p)) || !!(cr && Math.abs(cr.y - p.y) < 4 && game.crate.x < p.x1 && game.crate.x + cr.w > p.x0)
    || Object.values(game.stones || {}).some((q) => Math.abs(q.y - p.y) < 4 && q.x + 8 < p.x1 && q.x + T - 8 > p.x0);
  for (const m of geo.movers) if (m.plate) {   // a lift: rides out while its plate is pressed
    const L = game.lifts[m.id], dir = [].concat(m.plate).some((k) => game.plates[k]) ? 1 : -1;
    if (L.dir !== dir) { L.p = moverPhase(m, 0, L, now); L.at = now; L.dir = dir; }
  }
  for (const gt of geo.gates) {
    let open = false;
    if (gt.any && gt.any.some((id) => game.plates[id])) open = true;
    if (gt.all) { const all = gt.all.every((id) => game.plates[id]); if (all && gt.latch) game.latched[gt.id] = true; open = open || all || !!game.latched[gt.id]; }
    if (gt.key && game.unlocked[gt.id]) open = true;
    if (gt.misi && game.misi && solvedCount(game.misi) >= game.misi.need) open = true;
    if (gt.group) { const gr = game.groups[gt.group], def = geo.groups.find((q) => q.id === gt.group); if (gr && (def.openMs ? now < gr.at + def.openMs : gr.done)) open = true; }
    if (!open && S.some((s) => overlapsGate(s, gt))) open = true;   // a gate never closes on a player standing in it
    game.gates[gt.id] = open;
  }
  return sig(game, now) !== before;
}
const sig = (g, now) => JSON.stringify([g.plates, g.gates, g.seesaws, g.crate && g.crate.x, g.lantern, g.anchors, g.bridges, g.relics, g.lifts && Object.values(g.lifts).map((l) => l.dir)]);

/** Called after every accepted move: plates and gates, and the seesaw (landing launches the partner). */
export function onMove(game, seat, seats, now) {
  const geo = geometry(game.level), s = seats[seat], events = [], boosts = [];
  if (game.t0 === null || game.t0 === undefined) game.t0 = now;
  if (!s) return { changed: false, events, boosts };
  const h = game.hist[seat] || (game.hist[seat] = []);
  h.push([now, s.y]); while (h.length && now - h[0][0] > 1200) h.shift(); if (h.length > 40) h.splice(0, h.length - 40);
  let flipped = false;
  for (const ss of geo.seesaws) {
    const tilt = game.seesaws[ss.id], up = sideOf(tilt, false), down = sideOf(tilt, true), key = ss.id + ':' + up;
    const nowUp = onEnd(s, ss, up, tilt);
    if (nowUp && game.onEnd[seat] !== key) {
      const peak = Math.min(...h.map((q) => q[1]));
      if (endTop(ss, up, tilt) - peak >= LAUNCH.fall) {   // a landing from high: the seesaw flips and launches whoever stands on the other end
        game.seesaws[ss.id] = up === 'R' ? 1 : -1; flipped = true;
        const k = seat === 1 ? 2 : 1, o = seats[k];
        if (live(o) && onEnd(o, ss, down, tilt)) { boosts.push({ seat: k, px: LAUNCH.boostPx, ms: LAUNCH.boostMs }); events.push({ t: 'LAUNCH', seat: k, id: ss.id, vy: LAUNCH.vy, by: seat }); }
        events.push({ t: 'SEESAW', id: ss.id, tilt: game.seesaws[ss.id], by: seat, hard: true });
        continue;
      }
    }
    // gently: someone stands on the up end and nobody on the down end, so it tips toward them
    const S = [seats[1], seats[2]].filter(live);
    if (S.some((q) => onEnd(q, ss, up, tilt)) && !S.some((q) => onEnd(q, ss, down, tilt))) {
      game.seesaws[ss.id] = up === 'R' ? 1 : -1; flipped = true; events.push({ t: 'SEESAW', id: ss.id, tilt: game.seesaws[ss.id], by: seat, hard: false });
    }
  }
  // a spring pad: the rise it gives is allowed around the pad (the page may report the bounce a frame late)
  for (const sp of geo.springs) if (Math.abs(s.x - sp.x) <= 80 && s.y <= sp.y + 12 && s.y >= sp.y - 200) { boosts.push({ seat, px: SPRING.boostPx, ms: SPRING.boostMs }); break; }
  // tied together: the rope holds you like a ladder (a climb, a pull, a swing): each move is measured from the last
  const rp = ropeFor(geo, s, seats[seat === 1 ? 2 : 1]);
  if (rp) boosts.push({ seat, px: rp.len + 80, ms: ROPE.boostMs, hold: true });
  // cracked blocks start to fall when stood on
  for (const c of geo.crumbles) if (crumbleState(game.crumble[c.id], now) === 'solid' && onTop(s, c.x, c.x + T, c.y)) { game.crumble[c.id] = now; events.push({ t: 'CRUMBLE', id: c.id, el: 0 }); }
  const t2 = (ss) => game.seesaws[ss.id];
  game.onEnd[seat] = null; for (const ss of geo.seesaws) for (const side of ['L', 'R']) if (onEnd(s, ss, side, t2(ss))) game.onEnd[seat] = ss.id + ':' + side;
  const changed = derive(game, seats, now) || flipped;
  return { changed, events, boosts };
}

/** One player action, judged on the seat's last accepted position. */
export function act(game, seat, pos, m, now, seats) {
  const geo = geometry(game.level);
  if (m.t === 'CLAIM_COIN') {
    const r = geo.relics.find((q) => q.id === m.id); if (!r) return no('UNKNOWN_COIN', 'no such relic');
    if (game.relics[r.id]) return no('COIN_ALREADY_TAKEN', 'already found');
    if (Math.abs(pos.x - r.x) > REACH.relicX || Math.abs(pos.y - 40 - r.y) > REACH.relicY) return no('TOO_FAR', 'not touching that relic');
    game.relics[r.id] = seat;
    return ok({ t: 'COIN_TAKEN', id: r.id, seat, total: Object.keys(game.relics).length });
  }
  if (m.t === 'PUSH') {
    if (!geo.crate) return no('UNSUPPORTED_ACTION', 'no crate here');
    const c = game.crate, d = m.d; game.push[seat] = { d, at: now };
    const o = game.push[seat === 1 ? 2 : 1];
    if (!o || o.d !== d || now - o.at > PUSH.pairMs) return ok(null, { quiet: true });
    if (![1, 2].every((k) => live(seats[k]) && behind(seats[k], c.x, geo.crate, d))) return ok(null, { quiet: true });
    if (now - (c.at || 0) < PUSH.gapMs) return ok(null, { quiet: true });
    const x = Math.max(geo.crate.min, Math.min(geo.crate.max, c.x + d * PUSH.step)); if (x === c.x) return ok(null, { quiet: true });
    c.x = x; c.at = now; derive(game, seats, now);
    return ok({ t: 'CRATE', x, by: seat });
  }
  if (m.t === 'HIT') return hit(game, geo, seat, pos, m.id, now);
  if (m.t === 'STONE') return pushStone(game, geo, seat, pos, m, now, seats);
  if (m.t !== 'ACT') return no('UNSUPPORTED_ACTION', `${m.t} is not used here`);
  const id = m.id;
  const dm = game.misi && /^(.+)-d([ab])([pm])$/.exec(id);
  if (dm) {   // Misi Berdua: a station's dial, one step (+1 facing right, −1 facing left)
    const sq = geo.stations.find((q) => q.id === dm[1]), st = sq && game.misi.stations[sq.id];
    if (!st) return no('UNKNOWN_STATION', 'no such dial');
    if (st.off) return no('STATION_OFF', 'this station is closed this round');
    const part = dm[2] === 'a' ? 0 : 1;
    if (!near(pos, sq.dials[part])) return no('TOO_FAR', 'stand at the dial');
    if (st.done) return no('ALREADY_DONE', 'this station is done');
    const v = turn(st, part, dm[3] === 'p' ? 1 : -1);
    return ok({ t: 'DIAL', id: sq.id, part, v, seat });
  }
  const lv = geo.levers.find((q) => q.id === id);
  if (lv) {
    if (!near(pos, lv)) return no('TOO_FAR', 'stand at the lever');
    const gr = geo.groups.find((q) => q.id === lv.group);
    if (gr && gr.station && game.misi) {   // Misi Berdua: both Semak levers within the window check the two dials
      const st = game.misi.stations[gr.station];
      if (st && st.off) return no('STATION_OFF', 'this station is closed this round');
      if (!st || st.done) return no('ALREADY_DONE', 'this station is done');
      game.levers[id] = now;
      if (!gr.levers.every((k) => now - (game.levers[k] ?? -1e12) <= gr.window)) return ok({ t: 'ACTED', kind: 'lever', id, seat, group: gr.id, opened: false, window: gr.window, openMs: 0 });
      gr.levers.forEach((k) => { delete game.levers[k]; });
      const c = check(st);
      if (c.ok) { st.done = true; game.groups[gr.id] = { done: true, at: now }; derive(game, seats, now); }
      else game.misi.wrong++;
      return ok({ t: 'ACTED', kind: 'semak', id, seat, group: gr.id, station: gr.station, right: c.ok, a: c.a, b: c.b, solved: solvedCount(game.misi), need: game.misi.need, wrong: game.misi.wrong });
    }
    game.levers[id] = now;
    let opened = false;
    if (gr && geo.boss && gr.id === geo.boss.group && game.boss && game.boss.st !== 'gone') {   // Tahap 6: the levers are the boss's
      const b = bossNow(game.boss, now);
      if (gr.levers.every((k) => now - (game.levers[k] ?? -1e12) <= gr.window)) {
        let boss = null;
        if (b.st === 'sleep') { Object.assign(b, { st: 'rise', at: now, round: 0, hp: 0 }); boss = 'rise'; }
        else if (b.st === 'up') { Object.assign(b, { st: 'dizzy', at: now, hp: BOSS.hits }); boss = 'drop'; }
        if (boss) gr.levers.forEach((k) => { delete game.levers[k]; });
        return ok({ t: 'ACTED', kind: 'lever', id, seat, group: gr.id, opened: false, window: gr.window, openMs: 0, boss });
      }
      return ok({ t: 'ACTED', kind: 'lever', id, seat, group: gr.id, opened: false, window: gr.window, openMs: 0 });
    }
    if (gr && gr.levers.every((k) => now - (game.levers[k] ?? -1e12) <= gr.window)) {
      opened = true; gr.levers.forEach((k) => { delete game.levers[k]; });
      game.groups[gr.id] = { done: true, at: now };
      if (gr.bridge) game.bridges[gr.bridge] = true;
    }
    derive(game, seats, now);
    return ok({ t: 'ACTED', kind: 'lever', id, seat, group: gr ? gr.id : null, opened, window: gr ? gr.window : 0, openMs: gr && gr.openMs || 0 });
  }
  const ky = geo.keys.find((q) => q.id === id);
  if (ky) {
    const k = game.keys[id];
    if (k.used) return no('ALREADY_DONE', 'that key is used');
    if (k.by) return no('ALREADY_DONE', k.by === seat ? 'you have it' : 'your partner has it');
    if (Math.abs(pos.x - k.x) > KEY.takeX || Math.abs(pos.y - k.y) > KEY.takeY) return no('TOO_FAR', 'not touching the key');
    if (Object.values(game.keys).some((q) => q.by === seat)) return no('HANDS_FULL', 'one key at a time');
    k.by = seat;
    return ok({ t: 'KEY', id, by: seat, x: k.x, y: k.y });
  }
  const lk = geo.gates.find((q) => q.id === id && q.key);
  if (lk) {
    if (game.unlocked[id]) return no('ALREADY_DONE', 'already open');
    const k = game.keys[lk.key];
    if (!k || k.by !== seat) return no('NO_KEY', 'bring the key');
    if (Math.abs(pos.x - (lk.x0 + lk.x1) / 2) > KEY.lockX || pos.y < lk.top - 20 || pos.y > lk.bottom + KEY.lockY) return no('TOO_FAR', 'stand at the lock');
    k.by = 0; k.used = true; game.unlocked[id] = true; derive(game, seats, now);
    return ok({ t: 'KEY', id: lk.key, by: 0, used: true, gate: id, seat });
  }
  const an = geo.anchors.find((q) => q.id === id);
  if (an) {
    if (!near(pos, an)) return no('TOO_FAR', 'stand at the rope');
    if (game.anchors[id]) return no('ALREADY_DONE', 'already down');
    game.anchors[id] = true; if (an.bridge) game.bridges[an.bridge] = true;
    return ok({ t: 'ACTED', kind: 'anchor', id, seat });
  }
  const po = geo.posts.find((q) => q.id === id);
  if (po && game.lantern) {
    if (!near(pos, po)) return no('TOO_FAR', 'stand at the post');
    const L = game.lantern;
    if (L.by === seat && !L.post) { game.lantern = { by: 0, post: id }; return ok({ t: 'ACTED', kind: 'hang', id, seat }); }
    if (!L.by && L.post === id) { game.lantern = { by: seat, post: null }; return ok({ t: 'ACTED', kind: 'take', id, seat }); }
    return no('NOTHING_HERE', 'the lantern is not here');
  }
  const wi = geo.winches.find((q) => q.id === id);
  if (wi && game.lantern) {
    if (!near(pos, wi)) return no('TOO_FAR', 'stand at the rope');
    if (game.lantern.by || game.lantern.post !== wi.from) return no('NO_LANTERN', 'the lantern is not on the other post');
    game.lantern = { by: 0, post: wi.to };
    return ok({ t: 'ACTED', kind: 'winch', id, seat, to: wi.to });
  }
  return no('UNKNOWN_STATION', 'nothing to use here');
}
// A shot landed (the page sees it hit): a foe is knocked out for a while; the boss loses a hit while dizzy.
function hit(game, geo, seat, pos, id, now) {
  if (game.t0 === null) game.t0 = now;
  if (now - (game.hitAt[seat] || 0) < FOE.hitGap) return ok(null, { quiet: true });
  if (id === 'boss') {
    if (!geo.boss || !game.boss) return no('UNKNOWN_TARGET', 'no boss here');
    if (Math.abs(pos.x - geo.boss.x) > BOSS.reach) return no('TOO_FAR', 'too far from the boss');
    const b = bossNow(game.boss, now);
    if (b.st !== 'dizzy') return ok(null, { quiet: true });   // the ring: shots bounce off
    game.hitAt[seat] = now;
    b.hp = Math.max(0, b.hp - 1);
    if (b.hp > 0) return ok({ t: 'BOSS', st: 'hit', hp: b.hp, round: b.round, seat });
    b.round++;
    if (b.round >= BOSS.rounds) {
      Object.assign(b, { st: 'gone', at: now }); game.groups[geo.boss.group] = { done: true, at: now };
      for (const gt of geo.gates) if (gt.group === geo.boss.group) game.gates[gt.id] = true;
      return ok({ t: 'BOSS', st: 'gone', round: b.round, seat });
    }
    Object.assign(b, { st: 'down', at: now });
    return ok({ t: 'BOSS', st: 'down', round: b.round, seat });
  }
  const f = geo.foes.find((q) => q.id === id); if (!f) return no('UNKNOWN_TARGET', 'no such creature');
  if ((game.stun[f.id] || 0) > now) return ok(null, { quiet: true });
  if (Math.abs(pos.x - foeAt(f, now - game.t0).x) > FOE.reach) return no('TOO_FAR', 'too far from that creature');
  game.hitAt[seat] = now; game.stun[f.id] = now + FOE.stunMs;
  return ok({ t: 'FOE', id: f.id, ms: FOE.stunMs, seat });
}
// One player pushes a small stone a step; it falls into a hole that fits it, or sinks in water (and comes back home).
function pushStone(game, geo, seat, pos, m, now, seats) {
  const def = geo.stones.find((q) => q.id === m.id); if (!def) return no('UNKNOWN_STONE', 'no such stone');
  const st = game.stones[def.id], d = m.d;
  if (now - (st.at || 0) < STONE.gapMs) return ok(null, { quiet: true });
  if (Math.abs(pos.y - st.y) > 20) return ok(null, { quiet: true });
  if (d > 0 ? !(pos.x >= st.x - STONE.band && pos.x <= st.x + 4) : !(pos.x <= st.x + T + STONE.band && pos.x >= st.x + T - 4)) return ok(null, { quiet: true });
  const nx = Math.max(def.min, Math.min(def.max, st.x + d * STONE.step));   // its stretch: never pushed where nobody can get behind it
  if (nx === st.x || stoneBlocked(game, geo, def.id, nx, st.y)) return ok(null, { quiet: true });
  st.x = nx; st.at = now;
  const under = stoneFloor(game, geo, def.id, nx, st.y);
  let sunk = false;
  if (under === null) { sunk = true; st.x = def.x; st.y = def.y; } else st.y = under;
  derive(game, seats, now);
  return ok({ t: 'STONE', id: def.id, x: st.x, y: st.y, sunk, by: seat });
}
/** The tops of everything a stone can rest on or bump into: ground, ledges, laid bridges, the other stones. */
function stoneSurfaces(game, geo, id) {
  const out = geo.ground.map((g) => ({ x0: g.x0, x1: g.x1, top: g.y, deep: true })).concat(geo.ledges.map((l) => ({ x0: l.x, x1: l.x + l.w, top: l.y })));
  for (const b of geo.bridges) if (game.bridges[b.id]) out.push({ x0: b.x0, x1: b.x1, top: b.y });
  for (const [k, q] of Object.entries(game.stones)) if (k !== id) out.push({ x0: q.x, x1: q.x + T, top: q.y - T, h: T });
  for (const gt of geo.gates) if (!game.gates[gt.id]) out.push({ x0: gt.x0, x1: gt.x1, top: gt.top, h: gt.bottom - gt.top });
  if (game.crate && geo.crate) out.push({ x0: game.crate.x, x1: game.crate.x + geo.crate.w, top: geo.crate.y - geo.crate.h, h: geo.crate.h });
  return out;
}
function stoneBlocked(game, geo, id, nx, y) {
  return stoneSurfaces(game, geo, id).some((q) => q.x0 < nx + T - 2 && q.x1 > nx + 2 && q.top < y - 2 && (q.deep || q.top + (q.h || 40) > y - T + 2));
}
function stoneFloor(game, geo, id, nx, y) {
  const c = stoneSurfaces(game, geo, id).filter((q) => q.x0 < nx + T - 4 && q.x1 > nx + 4 && q.top >= y - 2);
  return c.length ? Math.min(...c.map((q) => q.top)) : null;
}
/** A player sent back drops the key they carried where they last stood. */
export function onRespawn(game, seat, seats, now) {
  const s = seats && seats[seat], events = [];
  for (const [id, k] of Object.entries(game.keys || {})) if (k.by === seat) {
    k.by = 0; if (s) { k.x = s.gx ?? s.x; k.y = s.gy ?? s.y; }
    events.push({ t: 'KEY', id, by: 0, x: k.x, y: k.y, dropped: seat });
  }
  return { changed: events.length > 0, events };
}
function behind(s, x, cr, d) {
  if (Math.abs(s.y - cr.y) > 20) return false;
  return d > 0 ? s.x >= x - PUSH.band && s.x <= x - 4 : s.x <= x + cr.w + PUSH.band && s.x >= x + cr.w + 4;
}

/** Where a fallen player comes back: next to the partner when the partner is in the same area, else the area's start. */
export function zoneOf(geo, x, y) {
  const i = geo.zones.findIndex((z) => x >= z.x0 && x < z.x1 && (z.yMax === null || y <= z.yMax + 6));
  return i < 0 ? 0 : i;
}
export function respawnPoint(game, seat, seats, home = false) {
  const geo = geometry(game.level), s = seats && seats[seat], o = seats && seats[seat === 1 ? 2 : 1];
  if (!s) return geo.spawn[seat] || geo.spawn[1];
  const z = zoneOf(geo, s.gx ?? s.x, s.gy ?? s.y);
  if (!home && live(o) && !o.air && zoneOf(geo, o.x, o.y) === z) return { x: o.x, y: o.y };
  return { ...geo.zones[z].spawn };
}
export function isComplete(game, seats) {
  const ex = geometry(game.level).exit;
  if (!ex || game.completed) return false;
  return [seats[1], seats[2]].every((s) => live(s) && Math.abs(s.x - ex.x) <= REACH.exitX && Math.abs(s.y - ex.y) <= REACH.exitY);
}
/** What the pages see. Timed things are sent as "ms left", so the two clocks never need to agree. */
export function publicGame(game, now = Date.now()) {
  const geo = geometry(game.level), timed = {}, pulled = {};
  for (const gt of geo.gates) if (gt.group) { const gr = game.groups[gt.group], def = geo.groups.find((q) => q.id === gt.group); if (gr && def.openMs) timed[gt.id] = Math.max(0, gr.at + def.openMs - now); }
  for (const [k, at] of Object.entries(game.levers)) { const gr = geo.groups.find((q) => q.levers.includes(k)); const left = gr ? at + gr.window - now : 0; if (left > 0) pulled[k] = left; }
  return { level: game.level, plates: { ...game.plates }, gates: { ...game.gates }, timed, pulled, groups: Object.fromEntries(Object.entries(game.groups).map(([k, v]) => [k, !!v.done])),
    anchors: { ...game.anchors }, bridges: { ...game.bridges }, seesaws: { ...game.seesaws }, crate: game.crate ? game.crate.x : null,
    lantern: game.lantern ? { ...game.lantern } : null, relics: { ...game.relics }, relicTotal: Object.keys(game.relics).length, completed: !!game.completed,
    age: game.t0 === null || game.t0 === undefined ? 0 : now - game.t0,
    stun: Object.fromEntries(Object.entries(game.stun || {}).filter(([, t]) => t > now).map(([k, t]) => [k, t - now])),
    lifts: Object.fromEntries(Object.entries(game.lifts || {}).map(([k, L]) => [k, { p: moverPhase(geometry(game.level).movers.find((m) => m.id === k), 0, L, now), dir: L.dir }])),
    crumble: Object.fromEntries(Object.entries(game.crumble || {}).filter(([, at]) => crumbleState(at, now) !== 'solid').map(([k, at]) => [k, now - at])),
    stones: Object.fromEntries(Object.entries(game.stones || {}).map(([k, q]) => [k, { x: q.x, y: q.y }])),
    keys: Object.fromEntries(Object.entries(game.keys || {}).map(([k, q]) => [k, { by: q.by, x: q.x, y: q.y, used: q.used }])), unlocked: { ...(game.unlocked || {}) },
    misi: game.misi ? publicMission(game.misi) : null,
    boss: game.boss ? (bossNow(game.boss, now), { st: game.boss.st, el: game.boss.st === 'sleep' ? 0 : now - game.boss.at, round: game.boss.round, hp: game.boss.hp }) : null };
}

// ── collision for the server's movement check ──
// Permissive where the page decides (crystals only stand in light, the crate's exact place): those are surfaces, never walls.
export function collision(game, seats, seat) {
  const geo = geometry(game.level), solids = [], supports = [], ladders = [];
  const solid = (x, y, w, h, id) => { solids.push({ x, y, w, h, id }); supports.push({ x, y, w, id }); };
  geo.ground.forEach((g, i) => solid(g.x0, g.y, g.x1 - g.x0, BOTTOM + 200 - g.y, 'ground' + i));
  geo.ledges.forEach((l, i) => solid(l.x, l.y, l.w, 40, 'ledge' + i));
  for (const gt of geo.gates) if (!game.gates[gt.id]) solid(gt.x0, gt.top, gt.x1 - gt.x0, gt.bottom - gt.top, gt.id);
  for (const b of geo.bridges) if (game.bridges[b.id]) solid(b.x0, b.y, b.x1 - b.x0, 24, b.id);
  for (const c of geo.crystals) supports.push({ x: c.x, y: c.y, w: c.w, id: c.id });
  for (const ss of geo.seesaws) for (const side of ['L', 'R']) for (const t of [1, -1]) supports.push({ x: ss[side][0], y: endTop(ss, side, t), w: ss[side][1] - ss[side][0], id: ss.id + side });
  if (geo.crate && game.crate) supports.push({ x: game.crate.x - 8, y: geo.crate.y - geo.crate.h, w: geo.crate.w + 16, id: 'crate' });
  for (const a of geo.anchors) if (a.ladder && game.anchors[a.id]) ladders.push({ ...a.ladder, id: a.id });
  // moving platforms: a support all along the path (where exactly it is at this moment is the page's to draw)
  for (const m of geo.movers) {
    const n = Math.max(1, Math.ceil(Math.hypot(m.x1 - m.x0, m.y1 - m.y0) / 8));
    if (m.y0 === m.y1) supports.push({ x: Math.min(m.x0, m.x1), y: m.y0, w: Math.abs(m.x1 - m.x0) + m.w, id: m.id });
    else for (let i = 0; i <= n; i++) supports.push({ x: m.x0 + (m.x1 - m.x0) * i / n, y: m.y0 + (m.y1 - m.y0) * i / n, w: m.w, id: m.id });
  }
  for (const c of geo.crumbles) supports.push({ x: c.x, y: c.y, w: T, id: c.id });   // never walls: a block may come back under someone
  for (const sp of geo.springs) supports.push({ x: sp.x - 32, y: sp.y - 20, w: 64, id: sp.id });
  if (game.stones) for (const [k, q] of Object.entries(game.stones)) supports.push({ x: q.x - 4, y: q.y - T, w: T + 8, id: k });
  const o = seats && seat && seats[seat === 1 ? 2 : 1];
  if (live(o)) for (const d of [-12, 0, 12]) supports.push({ x: o.x - 26, y: o.y - BODY.h + d, w: 52, id: 'partner' });   // standing on the partner's head
  solids.push({ x: -64, y: -3000, w: 64, h: 6000, id: 'wall-l' }, { x: geo.w, y: -3000, w: 64, h: 6000, id: 'wall-r' });
  return { solids, supports, ladders };
}

/** Hub doors: a level's door is open once the level before it is finished. */
export const doorOpen = (n, done) => n <= done + 1;   // done: the highest level the team (either player) has finished
export const levelOf = (id) => LEVELS[id] || null;
export const nextOf = (id) => { const i = LEVEL_IDS.indexOf(id); return i >= 0 && i < LEVEL_IDS.length - 1 ? LEVEL_IDS[i + 1] : null; };
export const stars = (geo, { relics, time }) => 1 + (relics >= geo.relics.length ? 1 : 0) + (geo.target && time <= geo.target ? 1 : 0);
