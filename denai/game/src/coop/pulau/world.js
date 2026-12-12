// Ekspedisi Berdua: level geometry (pixels) and the co-op rules, pure (no Phaser, no Workers APIs). The game page uses the
// geometry to draw and collide; the co-op server (workers/denai-coop/src/pulau.js) runs the rules and checks movement
// against `collision()`. The server owns the state (plates, gates, levers, seesaws, the crate, the lantern, relics); the
// pages draw what it says. Positions follow the server's convention: x = body centre, y = feet, in world pixels.
import { LEVELS, HUB, LEVEL_IDS } from './levels.js';
export { LEVELS, HUB, LEVEL_IDS };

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
const cx = (x) => (x + 0.5) * T;
const ledgeTop = (h) => Y(h) + 8;

// ── geometry ──
const CACHE = new Map();
export function geometry(id) {
  if (CACHE.has(id)) return CACHE.get(id);
  const L = LEVELS[id]; if (!L) return null;
  const ground = [...L.ground].sort((a, b) => a[0] - b[0]).map(([x0, x1, h]) => ({ x0: x0 * T, x1: x1 * T, y: Y(h), h }));
  const water = [];
  for (let i = 1; i < ground.length; i++) if (ground[i].x0 > ground[i - 1].x1) water.push({ x0: ground[i - 1].x1, x1: ground[i].x0 });
  const maxH = Math.max(0, ...L.ground.map((g) => g[2]), ...(L.ledges || []).map((l) => l[1]), ...(L.relics || []).map((r) => r[1] + (r[2] || 0)));
  const geo = {
    id, n: L.n, name: L.name, set: L.set, dark: !!L.dark, w: L.w * T, top: Y(maxH + 4), ground, water,
    ledges: (L.ledges || []).map(([x, h, n]) => ({ x: x * T, y: ledgeTop(h), w: n * T, n })),
    plates: (L.plates || []).map((p) => ({ id: p.id, x: cx(p.x), x0: p.x * T + 4, x1: (p.x + 1) * T - 4, y: Y(p.h) })),
    gates: (L.gates || []).map((g) => ({ ...g, x0: g.x * T, x1: (g.x + 1) * T, top: Y(g.h) - g.rows * T, bottom: Y(g.h) })),
    levers: (L.levers || []).map((v) => ({ id: v.id, x: cx(v.x), y: Y(v.h), group: (L.groups || []).find((g) => g.levers.includes(v.id))?.id })),
    groups: L.groups || [],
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
    crystals: (L.crystals || []).map(([x, h], i) => ({ id: 'c' + i, x: x * T, y: Y(h), w: T, h: T })),
    relics: (L.relics || []).map(([x, h, up], i) => ({ id: 'r' + (i + 1), x: cx(x), y: (up ? Y(h + up) : surfaceY(L, x, h)) - 40 })),
    zones: (L.zones || []).map((z) => ({ x0: z.x0 * T, x1: z.x1 * T, yMax: z.hMin !== undefined ? Y(z.hMin) : null, spawn: { x: cx(z.spawn[0]), y: Y(z.spawn[1]) } })),
    spawn: { 1: { x: cx(L.start[0][0]), y: Y(L.start[0][1]) }, 2: { x: cx(L.start[1][0]), y: Y(L.start[1][1]) } },
    exit: L.exit ? { x: cx(L.exit.x), y: Y(L.exit.h), flag: !!L.exit.flag } : null,
    doors: (L.doors || []).map((d) => ({ id: d.id, n: d.n, x: cx(d.x), y: Y(d.h) })),
    signs: (L.signs || []).map((s) => ({ x: cx(s.x), y: Y(s.h), text: s.text })),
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
export function createGame(level) {
  const g = geometry(level);
  return {
    level, completed: false, relics: {}, plates: {}, gates: {}, latched: {}, levers: {}, groups: {}, anchors: {}, bridges: {},
    seesaws: Object.fromEntries(g.seesaws.map((s) => [s.id, s.tilt])), crate: g.crate ? { x: g.crate.x, at: 0 } : null, push: {},
    lantern: g.lantern ? { by: 0, post: g.lantern } : null, hist: { 1: [], 2: [] }, onEnd: { 1: null, 2: null },
    t0: null, stun: {}, hitAt: {}, boss: g.boss ? { st: 'sleep', at: 0, round: 0, hp: 0 } : null,
  };
}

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
  for (const p of geo.plates) game.plates[p.id] = S.some((s) => onPlate(s, p)) || !!(cr && Math.abs(cr.y - p.y) < 4 && game.crate.x < p.x1 && game.crate.x + cr.w > p.x0);
  for (const gt of geo.gates) {
    let open = false;
    if (gt.any && gt.any.some((id) => game.plates[id])) open = true;
    if (gt.all) { const all = gt.all.every((id) => game.plates[id]); if (all && gt.latch) game.latched[gt.id] = true; open = open || all || !!game.latched[gt.id]; }
    if (gt.group) { const gr = game.groups[gt.group], def = geo.groups.find((q) => q.id === gt.group); if (gr && (def.openMs ? now < gr.at + def.openMs : gr.done)) open = true; }
    if (!open && S.some((s) => overlapsGate(s, gt))) open = true;   // a gate never closes on a player standing in it
    game.gates[gt.id] = open;
  }
  return sig(game, now) !== before;
}
const sig = (g, now) => JSON.stringify([g.plates, g.gates, g.seesaws, g.crate && g.crate.x, g.lantern, g.anchors, g.bridges, g.relics]);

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
  if (m.t !== 'ACT') return no('UNSUPPORTED_ACTION', `${m.t} is not used here`);
  const id = m.id;
  const lv = geo.levers.find((q) => q.id === id);
  if (lv) {
    if (!near(pos, lv)) return no('TOO_FAR', 'stand at the lever');
    game.levers[id] = now;
    const gr = geo.groups.find((q) => q.id === lv.group);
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
  const o = seats && seat && seats[seat === 1 ? 2 : 1];
  if (live(o)) for (const d of [-12, 0, 12]) supports.push({ x: o.x - 26, y: o.y - BODY.h + d, w: 52, id: 'partner' });   // standing on the partner's head
  solids.push({ x: -64, y: -3000, w: 64, h: 6000, id: 'wall-l' }, { x: geo.w, y: -3000, w: 64, h: 6000, id: 'wall-r' });
  return { solids, supports, ladders };
}

/** Hub doors: a level's door is open once the level before it is finished. */
export const doorOpen = (n, done) => n <= done + 1;   // done: the highest level the team (either player) has finished
export const levelOf = (id) => LEVELS[id] || null;
export const nextOf = (id) => { const i = LEVEL_IDS.indexOf(id); return i >= 0 && i < LEVEL_IDS.length - 1 ? LEVEL_IDS[i + 1] : null; };
export const stars = (geo, { relics, time }) => 1 + (relics >= 3 ? 1 : 0) + (geo.target && time <= geo.target ? 1 : 0);
