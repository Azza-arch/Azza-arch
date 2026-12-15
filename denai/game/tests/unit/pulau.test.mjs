import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, LEVEL_IDS, HUB, geometry, createGame, derive, onMove, act, respawnPoint, isComplete, publicGame, collision, endTop, doorOpen, nextOf, stars, T, LAUNCH, PUSH, BODY, FOE, BOSS, foeAt, bossPose, bossLine } from '../../src/coop/pulau/world.js';
import { clean, finish, addTime, minutesLeft, capReached, DAY_MS } from '../../src/coop/pulau/progress.js';

const seat = (x, y, more = {}) => ({ x, y, arrived: true, connected: true, ...more });
const ALL = [HUB, ...LEVEL_IDS];
// the surface a player at x stands on (ground, ledge), or null over water
const standY = (geo, x) => { const g = geo.ground.find((r) => x >= r.x0 && x <= r.x1); return g ? g.y : null; };

test('six levels and the island, each with the parts the page needs', () => {
  assert.deepEqual(LEVEL_IDS, ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
  for (const id of ALL) {
    const g = geometry(id);
    assert.ok(g && g.w > 0 && g.ground.length, id);
    assert.ok(g.spawn[1] && g.spawn[2], id + ' spawns');
    for (const k of [1, 2]) assert.equal(standY(g, g.spawn[k].x), g.spawn[k].y, `${id} spawn ${k} stands on ground`);
    if (id === HUB) { assert.equal(g.doors.length, 9, 'six level doors, two Misi Berdua doors and Cabaran Harian'); continue; }
    assert.equal(g.n, LEVEL_IDS.indexOf(id) + 1);
    assert.ok(g.exit && g.name && g.learn && g.target > 0, id + ' exit, name, learn card, target time');
    assert.equal(g.relics.length, 5, id + ' has five relics (about one per act)');
    for (const r of g.relics) assert.ok(r.x > 0 && r.x < g.w && r.y > g.top, `${id} relic ${r.id} inside the world`);
    for (const z of g.zones) assert.ok(z.spawn.x >= z.x0 && z.spawn.x < z.x1, `${id} zone spawn inside its zone`);
  }
});

test('every gate can be opened by something that exists in its level', () => {
  for (const id of LEVEL_IDS) {
    const g = geometry(id), plates = new Set(g.plates.map((p) => p.id)), groups = new Set(g.groups.map((q) => q.id));
    for (const gt of g.gates) {
      const ids = [...(gt.any || []), ...(gt.all || [])];
      assert.ok(ids.length || gt.group || g.keys.some((k) => k.id === gt.key && k.lock === gt.id), `${id} ${gt.id} has a way to open`);
      for (const p of ids) assert.ok(plates.has(p), `${id} ${gt.id} plate ${p}`);
      if (gt.group) assert.ok(groups.has(gt.group), `${id} ${gt.id} group ${gt.group}`);
    }
    for (const gr of g.groups) for (const l of gr.levers) assert.ok(g.levers.some((v) => v.id === l), `${id} group ${gr.id} lever ${l}`);
  }
});

test('no lever pair can be pulled by one player alone inside its window', () => {
  const RUN = 230;   // runtime/player.js run speed, px/s
  for (const id of LEVEL_IDS) {
    const g = geometry(id);
    for (const gr of g.groups) {
      const [a, b] = gr.levers.map((l) => g.levers.find((v) => v.id === l));
      assert.ok(Math.abs(a.x - b.x) / RUN * 1000 > gr.window + 300, `${id} ${gr.id}: ${Math.abs(a.x - b.x)} px apart, window ${gr.window} ms`);
    }
  }
});

test('the level order: doors open one by one, the last level has no next', () => {
  assert.ok(doorOpen(1, 0)); assert.ok(!doorOpen(2, 0)); assert.ok(doorOpen(2, 1)); assert.ok(doorOpen(6, 5));
  assert.equal(nextOf('p1'), 'p2'); assert.equal(nextOf('p6'), null); assert.equal(nextOf(HUB), null);
});

test('a plate opens its gate only while someone stands on it', () => {
  const g = geometry('p1'), game = createGame('p1'), a1 = g.plates.find((p) => p.id === 'a1');
  const seats = { 1: seat(a1.x, a1.y), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  onMove(game, 1, seats, 1000);
  assert.equal(game.gates.g1, true);
  seats[1] = seat(a1.x - 300, a1.y); onMove(game, 1, seats, 1100);
  assert.equal(game.gates.g1, false);
});

test('an "all" gate needs both plates at once and stays open (latch)', () => {
  const g = geometry('p1'), game = createGame('p1'), [b1, b2] = ['b1', 'b2'].map((id) => g.plates.find((p) => p.id === id));
  const seats = { 1: seat(b1.x, b1.y), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  onMove(game, 1, seats, 0); assert.equal(game.gates.g2, false);
  seats[2] = seat(b2.x, b2.y); onMove(game, 2, seats, 10); assert.equal(game.gates.g2, true);
  seats[1] = seat(b1.x - 200, b1.y); seats[2] = seat(b2.x + 200, b2.y); onMove(game, 1, seats, 20);
  assert.equal(game.gates.g2, true, 'latched');
});

test('a gate never closes on a player standing in it', () => {
  const g = geometry('p1'), game = createGame('p1'), gt = g.gates.find((q) => q.id === 'g1');
  const seats = { 1: seat(gt.x0 + 32, gt.bottom), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  derive(game, seats, 0); assert.equal(game.gates.g1, true);
});

test('levers: one alone does nothing, both inside the window open their group, too late fails', () => {
  const g = geometry('p4'), [l1, l2] = g.levers, gr = g.groups.find((q) => q.levers.includes(l1.id));
  let game = createGame('p4');
  const seats = { 1: seat(l1.x, l1.y), 2: seat(l2.x, l2.y) };
  let r = act(game, 1, seats[1], { t: 'ACT', id: l1.id }, 1000, seats);
  assert.ok(r.ok && !r.event.opened);
  r = act(game, 2, seats[2], { t: 'ACT', id: l2.id }, 1000 + gr.window - 50, seats);
  assert.ok(r.event.opened); assert.equal(game.bridges[gr.bridge], true);
  game = createGame('p4');
  act(game, 1, seats[1], { t: 'ACT', id: l1.id }, 1000, seats);
  r = act(game, 2, seats[2], { t: 'ACT', id: l2.id }, 1000 + gr.window + 50, seats);
  assert.ok(!r.event.opened); assert.ok(!game.bridges[gr.bridge]);
  assert.equal(act(game, 1, seat(l1.x + 400, l1.y), { t: 'ACT', id: l1.id }, 5000, seats).code, 'TOO_FAR');
});

test('a timed gate stays open for its time, and publicGame sends the time left', () => {
  const g = geometry('p4'), gr = g.groups.find((q) => q.openMs), gt = g.gates.find((q) => q.group === gr.id);
  const [la, lb] = gr.levers.map((id) => g.levers.find((v) => v.id === id)), game = createGame('p4');
  const seats = { 1: seat(la.x, la.y), 2: seat(lb.x, lb.y) };
  act(game, 1, seats[1], { t: 'ACT', id: la.id }, 0, seats); act(game, 2, seats[2], { t: 'ACT', id: lb.id }, 100, seats);
  assert.equal(game.gates[gt.id], true);
  assert.equal(publicGame(game, 1100).timed[gt.id], gr.openMs - 1000);
  derive(game, seats, 100 + gr.openMs + 1); assert.equal(game.gates[gt.id], false);
});

test('an anchor drops its ladder once', () => {
  const g = geometry('p2'), an = g.anchors[0], game = createGame('p2'), seats = { 1: seat(an.x, an.y), 2: seat(0, 0) };
  assert.ok(act(game, 1, seats[1], { t: 'ACT', id: an.id }, 0, seats).ok);
  assert.equal(game.anchors[an.id], true);
  assert.equal(act(game, 1, seats[1], { t: 'ACT', id: an.id }, 1, seats).code, 'ALREADY_DONE');
  assert.equal(collision(game, seats, 1).ladders.length, 1);
});

test('seesaw: landing on the up end from high launches the partner on the down end', () => {
  const g = geometry('p3'), ss = g.seesaws[0], game = createGame('p3'), tilt = game.seesaws[ss.id];
  const upSide = tilt === 1 ? 'L' : 'R', downSide = upSide === 'L' ? 'R' : 'L';
  const upX = (ss[upSide][0] + ss[upSide][1]) / 2, downX = (ss[downSide][0] + ss[downSide][1]) / 2;
  const seats = { 1: seat(upX, endTop(ss, upSide, tilt) - 200, { air: true }), 2: seat(downX, endTop(ss, downSide, tilt)) };
  onMove(game, 1, seats, 0);
  seats[1] = seat(upX, endTop(ss, upSide, tilt));
  const w = onMove(game, 1, seats, 300);
  assert.notEqual(game.seesaws[ss.id], tilt, 'flipped');
  const launch = w.events.find((e) => e.t === 'LAUNCH');
  assert.ok(launch && launch.seat === 2 && launch.vy === LAUNCH.vy);
  assert.deepEqual(w.boosts, [{ seat: 2, px: LAUNCH.boostPx, ms: LAUNCH.boostMs }]);
});

test('seesaw: stepping onto the up end gently does not launch anyone', () => {
  const g = geometry('p3'), ss = g.seesaws[0], game = createGame('p3'), tilt = game.seesaws[ss.id];
  const upSide = tilt === 1 ? 'L' : 'R', upX = (ss[upSide][0] + ss[upSide][1]) / 2, y = endTop(ss, upSide, tilt);
  const seats = { 1: seat(upX - 40, y), 2: seat(0, 0, { arrived: false }) };
  onMove(game, 1, seats, 0); seats[1] = seat(upX, y);
  const w = onMove(game, 1, seats, 100);
  assert.ok(!w.events.some((e) => e.t === 'LAUNCH'));
});

test('the giant crate moves only when both push the same way together', () => {
  const g = geometry('p6'), c = g.crate, game = createGame('p6');
  const behindL = (dx) => seat(c.x - 24 - dx, c.y);
  const seats = { 1: behindL(0), 2: behindL(44) };
  let r = act(game, 1, seats[1], { t: 'PUSH', d: 1 }, 1000, seats);
  assert.ok(r.ok && r.quiet); assert.equal(game.crate.x, c.x);
  r = act(game, 2, seats[2], { t: 'PUSH', d: 1 }, 1100, seats);
  assert.equal(r.event.t, 'CRATE'); assert.equal(game.crate.x, c.x + PUSH.step);
  r = act(game, 1, seats[1], { t: 'PUSH', d: -1 }, 1300, seats); r = act(game, 2, seats[2], { t: 'PUSH', d: 1 }, 1320, seats);
  assert.equal(game.crate.x, c.x + PUSH.step, 'opposite directions do nothing');
  const far = { 1: seats[1], 2: seat(c.x - 400, c.y) };
  act(game, 1, far[1], { t: 'PUSH', d: 1 }, 2000, far); act(game, 2, far[2], { t: 'PUSH', d: 1 }, 2010, far);
  assert.equal(game.crate.x, c.x + PUSH.step, 'both must be behind it');
});

test('the lantern: take, hang, winch across; carried light is what the page uses', () => {
  const g = geometry('p5'), game = createGame('p5'), [pa] = g.posts, wb = g.winches[0];
  const seats = { 1: seat(pa.x, pa.y), 2: seat(wb.x, wb.y) };
  assert.equal(game.lantern.post, pa.id);
  assert.equal(act(game, 2, seats[2], { t: 'ACT', id: wb.id }, 0, seats).event.to, wb.to, 'winch pulls it across');
  assert.deepEqual(game.lantern, { by: 0, post: wb.to });
  const game2 = createGame('p5');
  assert.equal(act(game2, 1, seats[1], { t: 'ACT', id: pa.id }, 0, seats).event.kind, 'take');
  assert.equal(game2.lantern.by, 1);
  assert.equal(act(game2, 2, seats[2], { t: 'ACT', id: wb.id }, 0, seats).code, 'NO_LANTERN');
  assert.equal(act(game2, 1, seats[1], { t: 'ACT', id: pa.id }, 0, seats).event.kind, 'hang');
});

test('relics: claimed once, only when touching', () => {
  const g = geometry('p1'), r = g.relics[0], game = createGame('p1'), seats = { 1: seat(r.x, r.y + 40), 2: seat(0, 0) };
  assert.equal(act(game, 2, seat(r.x + 300, r.y + 40), { t: 'CLAIM_COIN', id: r.id }, 0, seats).code, 'TOO_FAR');
  assert.equal(act(game, 1, seats[1], { t: 'CLAIM_COIN', id: r.id }, 0, seats).event.total, 1);
  assert.equal(act(game, 1, seats[1], { t: 'CLAIM_COIN', id: r.id }, 0, seats).code, 'COIN_ALREADY_TAKEN');
});

test('finish needs both at the exit; a fall comes back next to a grounded partner', () => {
  const g = geometry('p1'), game = createGame('p1'), ex = g.exit;
  assert.ok(!isComplete(game, [null, seat(ex.x, ex.y), seat(0, g.spawn[2].y)]));
  assert.ok(isComplete(game, [null, seat(ex.x - 10, ex.y), seat(ex.x + 10, ex.y)]));
  const z = g.zones[0], seats = { 1: seat(z.spawn.x + 40, z.spawn.y), 2: seat(z.spawn.x + 100, z.spawn.y) };
  assert.deepEqual(respawnPoint(game, 1, seats), { x: seats[2].x, y: seats[2].y });
  assert.deepEqual(respawnPoint(game, 1, seats, true), z.spawn, 'home: back to the area start');
  seats[2].air = true;
  assert.deepEqual(respawnPoint(game, 1, seats), z.spawn, 'not into the air');
});

test('the partner\'s head is something to stand on for the server too', () => {
  const g = geometry('p2'), game = createGame('p2'), seats = { 1: seat(g.spawn[1].x, g.spawn[1].y), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  const c = collision(game, seats, 1);
  assert.ok(c.supports.some((s) => s.id === 'partner' && s.y === seats[2].y - BODY.h));
});

test('stars: finish, every relic, inside the target time', () => {
  const g = geometry('p1');
  assert.equal(stars(g, { relics: 0, time: g.target + 1 }), 1);
  assert.equal(stars(g, { relics: 4, time: g.target + 1 }), 1, 'one relic missing');
  assert.equal(stars(g, { relics: 5, time: g.target + 1 }), 2);
  assert.equal(stars(g, { relics: 5, time: g.target }), 3);
});

test('progress: forged saves are cleaned, best stars kept, daily limit of 30 minutes', () => {
  assert.deepEqual(clean({ done: 99, stars: { p1: 9, p7: 2, p2: 2 }, day: 'x', ms: 5 }, 'y'), { done: 0, stars: { p2: 2 }, bt: {}, plays: 0, daily: { d: 0, t: 0, n: 0 }, day: 'y', ms: 0 });
  let s = clean(null, 'd');
  const r1 = finish(s, 1, 2); assert.equal(r1.state.done, 1); assert.ok(r1.first);
  const r2 = finish(r1.state, 1, 1); assert.equal(r2.state.stars.p1, 2); assert.ok(!r2.first);
  assert.equal(minutesLeft(s), 30);
  for (let i = 0; i < DAY_MS / 1000; i++) s = addTime(s, 5000);   // a long frame counts at most one second
  assert.ok(capReached(s)); assert.equal(minutesLeft(s), 0);
  assert.equal(clean(s, 'next-day').ms, 0, 'a new day starts fresh');
});

test('level data is in tiles and every level fits in the island\'s door list', () => {
  const hub = LEVELS[HUB];
  assert.deepEqual(hub.doors.map((d) => d.id), [...LEVEL_IDS, 'm1', 'm2', 'hx']);
  for (const id of LEVEL_IDS) assert.ok(LEVELS[id].w * T === geometry(id).w);
});

test('creatures walk inside their ground, on something solid, away from the stations', () => {
  for (const id of LEVEL_IDS) {
    const g = geometry(id);
    assert.ok(g.foes.length >= 1, id + ' has a creature');
    if (id === 'p1') assert.ok(g.foes.every((f) => f.kind === 'snail'), 'Tahap 1 is for learning: only slow snails');
    for (const f of g.foes) {
      for (let ms = 0; ms < 60000; ms += 250) {
        const a = foeAt(f, ms);
        assert.ok(a.x >= f.x0 && a.x <= f.x1, `${id} ${f.id} stays in its range`);
        const ground = g.ground.some((r) => a.x >= r.x0 && a.x <= r.x1 && r.y === f.y) || g.ledges.some((l) => a.x >= l.x && a.x <= l.x + l.w && l.y === f.y);
        assert.ok(ground, `${id} ${f.id} stands on ground at ${a.x}`);
      }
      for (const st of [...g.levers, ...g.plates, ...g.anchors, ...g.posts, ...g.winches]) assert.ok(st.x < f.x0 - 24 || st.x > f.x1 + 24, `${id} ${f.id} keeps clear of ${st.id}`);
    }
  }
});

test('a shot knocks a creature out for a while; too far or too soon is refused', () => {
  const g = geometry('p2'), f = g.foes[0], game = createGame('p2');
  onMove(game, 1, [null, seat(100, 0), seat(100, 0)], 1000);   // the level starts (age 0 at t = 1000)
  const at = foeAt(f, 500).x;
  assert.equal(act(game, 1, { x: at - 1500, y: f.y }, { t: 'HIT', id: f.id }, 1500).code, 'TOO_FAR');
  const r = act(game, 1, { x: at - 300, y: f.y }, { t: 'HIT', id: f.id }, 1500);
  assert.equal(r.event.t, 'FOE'); assert.equal(r.event.ms, FOE.stunMs);
  assert.ok(publicGame(game, 2000).stun[f.id] > 0);
  assert.equal(act(game, 2, { x: at, y: f.y }, { t: 'HIT', id: f.id }, 2000).event, null, 'already knocked out');
  assert.equal(publicGame(game, 1500 + FOE.stunMs + 1).stun[f.id], undefined, 'awake again');
  assert.equal(act(game, 1, { x: at, y: f.y }, { t: 'HIT', id: 'nope' }, 9000).code, 'UNKNOWN_TARGET');
});

test('Tahap 6: the levers wake the Cacing Gergasi, the stone breaks its ring, three rounds of shots, then the gate opens', () => {
  const g = geometry('p6'), game = createGame('p6'), gr = g.groups.find((q) => q.id === g.boss.group);
  const [la, lb] = gr.levers.map((id) => g.levers.find((v) => v.id === id)), gate = g.gates.find((q) => q.group === gr.id);
  const S = [null, seat(la.x, la.y), seat(lb.x, lb.y)], pull = (t) => { act(game, 1, S[1], { t: 'ACT', id: la.id }, t); return act(game, 2, S[2], { t: 'ACT', id: lb.id }, t + 100); };
  const shoot = (t) => act(game, 1, S[1], { t: 'HIT', id: 'boss' }, t);
  let t = 10000;
  assert.equal(publicGame(game, t).boss.st, 'sleep');
  assert.equal(pull(t).event.boss, 'rise', 'the twist: the levers wake it instead of opening the gate');
  assert.equal(game.gates[gate.id], undefined, 'the gate stays shut');
  t += BOSS.riseMs + 150; assert.equal(publicGame(game, t).boss.st, 'up');
  assert.equal(shoot(t).event, null, 'the ring: shots bounce off');
  for (let round = 1; round <= BOSS.rounds; round++) {
    assert.equal(pull(t).event.boss, 'drop', 'round ' + round + ': the stone');
    t += 200;
    for (let k = 0; k < BOSS.hits; k++) { const r = shoot(t); t += FOE.hitGap + 5; if (k < BOSS.hits - 1) assert.equal(r.event.st, 'hit'); else assert.equal(r.event.st, round < BOSS.rounds ? 'down' : 'gone'); }
    if (round < BOSS.rounds) { t += BOSS.downMs + 10; assert.equal(publicGame(game, t).boss.st, 'up'); }
  }
  assert.equal(game.gates[gate.id], true, 'beaten: the last gate opens');
  assert.ok(game.groups[gr.id].done);
  assert.equal(act(game, 1, { x: g.boss.x + BOSS.reach + 50, y: g.boss.y }, { t: 'HIT', id: 'boss' }, t + 500).code, 'TOO_FAR');
});

test('the boss: dizzy wears off (the ring comes back), it only hurts while out and fighting, and its lunge reaches the levers', () => {
  const g = geometry('p6'), game = createGame('p6'), gr = g.groups.find((q) => q.id === g.boss.group);
  const [la, lb] = gr.levers.map((id) => g.levers.find((v) => v.id === id));
  act(game, 1, seat(la.x, la.y), { t: 'ACT', id: la.id }, 0); act(game, 2, seat(lb.x, lb.y), { t: 'ACT', id: lb.id }, 50);
  act(game, 1, seat(la.x, la.y), { t: 'ACT', id: la.id }, BOSS.riseMs + 100); act(game, 2, seat(lb.x, lb.y), { t: 'ACT', id: lb.id }, BOSS.riseMs + 150);
  assert.equal(publicGame(game, BOSS.riseMs + 200).boss.st, 'dizzy');
  assert.equal(publicGame(game, BOSS.riseMs + 150 + BOSS.dizzyMs + 10).boss.st, 'up');
  assert.equal(bossPose('sleep', 0).harm, false); assert.equal(bossPose('dizzy', 100).harm, false); assert.equal(bossPose('up', 0).harm, true);
  let reach = 0; for (let el = 0; el < BOSS.cycle * 2; el += 20) { const l = bossLine(g, bossPose('up', el)); reach = Math.max(reach, Math.abs(l.x1 - g.boss.x) + l.r); }
  const gap = Math.min(Math.abs(la.x - g.boss.x), Math.abs(lb.x - g.boss.x));
  assert.ok(reach > gap - BODY.w / 2, 'a lunge reaches a lever: step back when it winds up');
  assert.ok(reach < gap + 3 * T, 'but the arena has room to dodge');
});

// ── the longer levels (COOP-PLAN.md §11): four acts, springs, platforms, cracked blocks, stones, keys, the rope ──
import { SPRING, CRUMBLE, STONE, ROPE, moverPhase, moverPos, crumbleState, ropeFor, onRespawn, Y as YH } from '../../src/coop/pulau/world.js';

test('every level has four acts, each a respawn area, and is long enough for 5-7 minutes', () => {
  for (const id of LEVEL_IDS) {
    const g = geometry(id);
    assert.equal(g.acts.length, 4, id + ' has four acts');
    assert.equal(g.acts[0].x, 0, id + ' act 1 starts the level');
    for (let i = 1; i < 4; i++) assert.ok(g.acts[i].x > g.acts[i - 1].x && g.acts[i].x < g.exit.x, `${id} act ${i + 1} in order`);
    for (const a of g.acts) assert.ok(g.zones.some((z) => z.x0 <= a.x + 64 && z.x1 > a.x + 64), `${id} act at ${a.x / T} has a respawn area`);
    assert.ok(g.w >= 120 * T, `${id} is ${g.w / T} tiles`);
    assert.ok(g.target >= 400, id + ' target time fits a longer level');
    for (const st of g.stones) assert.equal(standY(g, st.x + 32), st.y, `${id} stone ${st.id} stands on ground`);
    for (const k of g.keys) assert.ok(g.gates.some((gt) => gt.id === k.lock && gt.key === k.id), `${id} key ${k.id} has its lock`);
    for (const m of g.movers) for (const pid of [].concat(m.plate || [])) assert.ok(g.plates.some((p) => p.id === pid), `${id} lift ${m.id} plate ${pid}`);
    for (const c of g.crumbles) assert.ok(!g.ground.some((r) => c.x + T > r.x0 && c.x < r.x1 && r.y <= c.y), `${id} ${c.id} is not inside ground`);
  }
});

test('a timed platform pauses at both ends and moves smoothly; a lift follows its plate', () => {
  const m = geometry('p2').movers[0];
  assert.equal(moverPhase(m, 0), 0); assert.equal(moverPhase(m, 500), 0, 'pause at the start');
  assert.equal(moverPhase(m, 700 + m.ms + 100), 1, 'pause at the far end');
  const mid = moverPos(m, moverPhase(m, 700 + m.ms / 2)); assert.ok(Math.abs(mid.x - (m.x0 + m.x1) / 2) < 2);
  const g = geometry('p4'), lift = g.movers[0], game = createGame('p4'), h1 = g.plates.find((p) => p.id === 'h1');
  const seats = { 1: seat(h1.x, h1.y), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  onMove(game, 1, seats, 1000);
  assert.equal(game.lifts[lift.id].dir, 1, 'pressed: the lift rides out');
  assert.ok(Math.abs(publicGame(game, 1000 + lift.ms / 2).lifts[lift.id].p - 0.5) < 0.01);
  seats[1] = seat(h1.x - 300, h1.y); onMove(game, 1, seats, 1000 + lift.ms / 2);
  assert.equal(game.lifts[lift.id].dir, -1, 'released: it comes back');
  assert.ok(Math.abs(publicGame(game, 1000 + lift.ms * 0.75).lifts[lift.id].p - 0.25) < 0.01, 'from where it was');
  assert.equal(publicGame(game, 1000 + lift.ms * 3).lifts[lift.id].p, 0);
  const sup = collision(game, seats, 1).supports.filter((s) => s.id === lift.id);
  assert.ok(sup.some((s) => s.y === lift.y0) && sup.some((s) => s.y === lift.y1), 'the server accepts standing anywhere on its way');
});

test('a spring allows its bounce; the rope holds you like a ladder', () => {
  const g = geometry('p2'), sp = g.springs[0], game = createGame('p2');
  const r = onMove(game, 1, { 1: seat(sp.x, sp.y - 30), 2: seat(100, Y0(g)) }, 0);
  assert.ok(r.boosts.some((b) => b.seat === 1 && b.px === SPRING.boostPx), 'near the pad');
  assert.ok(!onMove(game, 1, { 1: seat(sp.x - 400, sp.y), 2: seat(100, Y0(g)) }, 50).boosts.length, 'not elsewhere');
  assert.ok((SPRING.vy * SPRING.vy) / (2 * 1750) < 136 + SPRING.boostPx, 'the boost covers the bounce');
  const g3 = geometry('p3'), rope = g3.ropes[0], game3 = createGame('p3');
  const a = seat(rope.x0 + 100, YH(5)), b = seat(rope.x0 + 300, YH(5));
  assert.ok(ropeFor(g3, a, b));
  const r3 = onMove(game3, 1, { 1: a, 2: b }, 0);
  assert.ok(r3.boosts.some((q) => q.seat === 1 && q.hold && q.px >= rope.len), 'tied: held like a ladder');
  assert.equal(ropeFor(g3, a, seat(rope.x1 + 200, YH(5))), null, 'only while both are in the stretch');
  assert.equal(ropeFor(g3, a, { ...b, connected: false }), null, 'never to a partner who has gone');
});
const Y0 = (g) => g.spawn[1].y;

test('a cracked block shakes when stood on, falls away, then comes back', () => {
  const g = geometry('p2'), c = g.crumbles[0], game = createGame('p2');
  const r = onMove(game, 1, { 1: seat(c.x + 32, c.y), 2: seat(100, Y0(g)) }, 1000);
  assert.ok(r.events.some((e) => e.t === 'CRUMBLE' && e.id === c.id));
  assert.equal(crumbleState(game.crumble[c.id], 1000 + CRUMBLE.shakeMs - 1), 'shake');
  assert.equal(crumbleState(game.crumble[c.id], 1000 + CRUMBLE.shakeMs + 1), 'gone');
  assert.ok(publicGame(game, 1000 + CRUMBLE.shakeMs + 100).crumble[c.id] > 0);
  assert.ok(!onMove(game, 1, { 1: seat(c.x + 32, c.y), 2: seat(100, Y0(g)) }, 1300).events.some((e) => e.t === 'CRUMBLE'), 'once per fall');
  assert.equal(crumbleState(game.crumble[c.id], 1000 + CRUMBLE.shakeMs + CRUMBLE.goneMs + 1), 'solid');
  assert.ok(!onMove(game, 1, { 1: seat(c.x + 32, c.y, { air: true }), 2: seat(100, Y0(g)) }, 9000).events.length, 'only when standing, not jumping past');
  assert.ok(collision(game, null, null).supports.some((s) => s.id === c.id) && !collision(game, null, null).solids.some((s) => s.id === c.id), 'never a wall on the server');
});

test('one player pushes a small stone; it presses a plate, drops into a hole that fits and stops there', () => {
  const g = geometry('p1'), game = createGame('p1'), s1 = g.stones.find((q) => q.id === 's1'), d1 = g.plates.find((p) => p.id === 'd1');
  const seats = { 1: seat(0, 0), 2: seat(g.spawn[2].x, g.spawn[2].y) };
  let t = 0, guard = 0;
  while (game.stones.s1.x + 32 < d1.x - 8 && guard++ < 100) { seats[1] = seat(game.stones.s1.x - 20, s1.y); assert.ok(act(game, 1, seats[1], { t: 'STONE', id: 's1', d: 1 }, t += 100, seats).ok); }
  assert.equal(game.plates.d1, true, 'the stone presses the plate'); assert.equal(game.gates.g4, true);
  assert.equal(act(game, 1, seat(game.stones.s1.x - 20, s1.y), { t: 'STONE', id: 's1', d: 1 }, t + 20, seats).event, null, 'too soon after the last step');
  assert.equal(act(game, 1, seat(game.stones.s1.x - 200, s1.y), { t: 'STONE', id: 's1', d: 1 }, t + 300, seats).event, null, 'too far behind it');
  assert.equal(act(game, 1, seat(game.stones.s1.x - 20, s1.y), { t: 'STONE', id: 'nope', d: 1 }, t + 300, seats).code, 'UNKNOWN_STONE');
  const g5 = geometry('p5'), game5 = createGame('p5'), st = g5.stones[0], seats5 = { 1: seat(0, 0), 2: seat(0, 0) };
  t = 0; guard = 0; let ev = null;
  while (game5.stones.s1.y === st.y && guard++ < 100) ev = act(game5, 1, seat(game5.stones.s1.x - 20, st.y), { t: 'STONE', id: 's1', d: 1 }, t += 100, seats5).event;
  assert.equal(game5.stones.s1.x, 80 * T, 'it drops only once fully over the hole'); assert.equal(game5.stones.s1.y, YH(4)); assert.equal(ev.y, YH(4));
  assert.equal(act(game5, 1, seat(game5.stones.s1.x - 20, YH(4)), { t: 'STONE', id: 's1', d: 1 }, t += 100, seats5).event, null, 'in the hole it cannot be pushed on');
  assert.ok(collision(game5, null, null).supports.some((s) => s.id === 's1' && s.y === YH(5)), 'its top is now the floor');
  const g1 = geometry('p1'), game1 = createGame('p1'), h = g1.stones.find((q) => q.id === 's3');
  assert.equal(act(game1, 1, seat(h.x + T + 20, h.y), { t: 'STONE', id: 's3', d: -1 }, 100, seats).event, null, 'never pushed back toward the wall, where nobody could get behind it');
  for (const id of LEVEL_IDS) for (const q of geometry(id).stones) assert.ok(q.min <= q.x && q.x <= q.max, `${id} ${q.id} starts inside its stretch`);
});

test('a key: taken by touching, one at a time, dropped when sent back, then opens its lock for good', () => {
  const g = geometry('p1'), game = createGame('p1'), k = g.keys[0], gt = g.gates.find((q) => q.id === k.lock);
  const seats = { 1: seat(k.x, k.y), 2: seat(k.x - 500, k.y) };
  assert.equal(act(game, 2, seats[2], { t: 'ACT', id: k.id }, 0, seats).code, 'TOO_FAR');
  assert.equal(act(game, 1, seats[1], { t: 'ACT', id: gt.id }, 0, seats).code, 'NO_KEY');
  const r = act(game, 1, seats[1], { t: 'ACT', id: k.id }, 0, seats); assert.equal(r.event.t, 'KEY'); assert.equal(r.event.by, 1);
  assert.equal(act(game, 2, seats[1], { t: 'ACT', id: k.id }, 0, seats).code, 'ALREADY_DONE', 'the partner has it');
  const drop = onRespawn(game, 1, { 1: { ...seats[1], gx: k.x + 200, gy: k.y } }, 100);
  assert.ok(drop.changed && drop.events[0].dropped === 1); assert.equal(game.keys[k.id].by, 0); assert.equal(game.keys[k.id].x, k.x + 200, 'where the carrier last stood');
  assert.ok(!onRespawn(game, 2, seats, 100).changed, 'nothing to drop');
  act(game, 1, seat(k.x + 200, k.y), { t: 'ACT', id: k.id }, 200, seats);
  assert.equal(act(game, 1, seat(gt.x0 - 400, gt.bottom), { t: 'ACT', id: gt.id }, 300, seats).code, 'TOO_FAR');
  assert.ok(!game.gates[gt.id]);
  const u = act(game, 1, seat(gt.x0 - 30, gt.bottom), { t: 'ACT', id: gt.id }, 300, seats);
  assert.ok(u.ok && u.event.used); assert.equal(game.gates[gt.id], true);
  derive(game, { 1: seat(0, 0), 2: seat(0, 0) }, 400); assert.equal(game.gates[gt.id], true, 'for good');
  assert.equal(publicGame(game, 400).keys[k.id].used, true);
  assert.equal(act(game, 1, seat(k.x, k.y), { t: 'ACT', id: k.id }, 500, seats).code, 'ALREADY_DONE');
});

test('no ground column is one tile wide (both of its edges need a full tile to draw their outline)', async () => {
  const { LEVELS } = await import('../../src/coop/pulau/levels.js');
  for (const [id, L] of Object.entries(LEVELS)) L.ground.forEach((r, i) => {
    const p = L.ground[i - 1], n = L.ground[i + 1];
    const openL = !p || p[1] < r[0] || p[2] < r[2], openR = !n || n[0] > r[1] || n[2] < r[2];
    if (openL && openR) assert.ok(r[1] - r[0] >= 2, `${id} ground ${JSON.stringify(r)} is a one-tile column`);
  });
});

test('no floating ledge is a lone block: every ledge is at least two tiles wide', async () => {
  const { LEVELS } = await import('../../src/coop/pulau/levels.js');
  for (const [id, L] of Object.entries(LEVELS)) (L.ledges || []).forEach(l => assert.ok(l[2] >= 2, `${id} ledge ${JSON.stringify(l)} is one tile`));
});
