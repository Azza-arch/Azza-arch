// Misi Berdua: the question maker (pulau/misi.js) and the station rules in world.js. node --test tests/unit/misi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, TYPE_IDS, makeMission, turn, check, publicMission, misiStars, show } from '../../src/coop/pulau/misi.js';
import { geometry, createGame, act, publicGame, STATION, MISI_IDS } from '../../src/coop/pulau/world.js';

test('every question type, over many seeds: answers fit their dials and start away from the answer', () => {
  assert.equal(TYPE_IDS.length, 7); assert.ok(TYPE_IDS.every((k) => typeof TYPES[k] === 'function'));
  for (let seed = 1; seed <= 2000; seed++) {
    const m = makeMission(seed, ['s1', 's2', 's3', 's4']);
    assert.equal(new Set(Object.values(m.stations).map((s) => s.type)).size, 4, 'four different topics');
    for (const s of Object.values(m.stations)) {
      assert.equal(s.lines.length, 2); assert.ok(s.lines.every((l) => l.length <= 26), s.lines.join(' / '));
      [s.A, s.B].forEach((D, k) => { assert.ok(Number.isInteger(s.ans[k]) && s.ans[k] >= D.min && s.ans[k] <= D.max, `${s.type} ${s.lines[k]} = ${s.ans[k]}`); });
      assert.ok(!check(s).ok, `${s.type}: the dials do not start on the answer`);
    }
  }
});

test('the answers are right (spot checks of the arithmetic, per type)', () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let seed = 1; seed <= 500; seed++) for (const s of Object.values(makeMission(seed, ['a', 'b', 'c', 'd', 'e', 'f', 'g']).stations)) {
    const n = s.lines.map((l) => (l.match(/−?\(?−?\d+(\.\d)?\)?/g) || []).map((x) => +x.replace(/[()]/g, '').replace('−', '-')));
    if (s.type === 'integer') { assert.equal(s.ans[0], n[0][0] + n[0][1]); assert.equal(s.ans[1], n[1][0] - n[1][1]); }
    if (s.type === 'fstb') { const [a, b] = n[0]; assert.equal(s.ans[0], gcd(a, b)); assert.equal(s.ans[1], a * b / gcd(a, b)); }
    if (s.type === 'perpuluhan') { assert.equal(s.ans[0], Math.round((n[0][0] + n[0][1]) * 10)); assert.equal(s.ans[1], Math.round((n[1][0] - n[1][1]) * 10)); }
    if (s.type === 'sudut') { assert.equal(s.ans[0] * 10 + n[0][0], 180); assert.equal(s.ans[1] * 10 + n[1][0], 90); }
    if (s.type === 'persamaan') { assert.equal(s.ans[0] + n[0][0], n[0][1]); assert.equal(n[1][0] * s.ans[1] + n[1][1], n[1][2]); }
    if (s.type === 'pecahan' || s.type === 'nisbah') { assert.equal(n[0][0] * n[0][2], n[0][1] * s.ans[0]); assert.equal(n[1][0] * s.ans[1], n[1][1] * n[1][2]); }
  }
});

test('the same seed gives the same round; another seed a different one', () => {
  const a = makeMission(1234, ['s1', 's2']), b = makeMission(1234, ['s1', 's2']), c = makeMission(1235, ['s1', 's2']);
  assert.deepEqual(a, b); assert.notDeepEqual(a.stations, c.stations);
});

test('dials wrap at their ends; show() formats tenths and degrees; stars', () => {
  const st = { A: { min: -2, max: 2 }, B: { min: 0, max: 3 }, v: [2, 0] };
  assert.equal(turn(st, 0, 1), -2); assert.equal(turn(st, 1, -1), 3);
  assert.equal(show(15, 't'), '1.5'); assert.equal(show(12, 'd'), '120°'); assert.equal(show(-4, 'n'), '-4');
  assert.equal(misiStars(300, { wrong: 0, time: 200 }), 3); assert.equal(misiStars(300, { wrong: 2, time: 200 }), 2); assert.equal(misiStars(300, { wrong: 2, time: 400 }), 1);
  assert.ok(!('ans' in publicMission(makeMission(9, ['s1'])).stations.s1), 'pages never see the answers');
});

for (const [id, n] of [['m1', 4], ['m2', 6]]) test(`map ${id}: stations on flat ground, levers too far apart for one player within the window`, () => {
  assert.deepEqual(MISI_IDS, ['m1', 'm2', 'hx']);
  const g = geometry(id);
  assert.ok(g.misi && g.stations.length === n && g.need === 4 && g.exit && g.gates.some((q) => q.misi));
  for (const sq of g.stations) {
    const ls = g.levers.filter((l) => l.group === sq.id);
    assert.equal(ls.length, 2);
    for (const p of [...ls, ...sq.dials]) assert.ok(g.ground.some((r) => p.x > r.x0 && p.x < r.x1 && r.y === sq.y), `${sq.id}: ${p.id} on the station's ground`);
    assert.ok((ls[1].x - ls[0].x) / 230 * 1000 > STATION.window * 1.4, 'one player cannot run from lever to lever in time');
  }
});

test('station rules: dial steps, one lever alone, a wrong pair counted, the right pair solves, the gate opens at the end', () => {
  const g = geometry('m1'), G = createGame('m1', 77), at = (p, more = {}) => ({ x: p.x, y: p.y, arrived: true, connected: true, ...more });
  const seats = { 1: at(g.stations[0].dials[0]), 2: at(g.stations[0].dials[1]) };
  let t = 1000;
  const solve = (sq, right) => {
    const st = G.misi.stations[sq.id];
    for (const k of [0, 1]) { const want = right || k ? st.ans[k] : st.ans[k] === st.A.max ? st.A.min : st.ans[k] + 1;   // wrong: A off by one
      while (st.v[k] !== want) assert.ok(act(G, 1, at(sq.dials[k]), { t: 'ACT', id: sq.dials[k].id + 'p' }, t++, seats).ok); }
    const [la, lb] = g.levers.filter((l) => l.group === sq.id);
    const r1 = act(G, 1, at(la), { t: 'ACT', id: la.id }, t += 10, seats); assert.equal(r1.event.kind, 'lever');
    return act(G, 2, at(lb), { t: 'ACT', id: lb.id }, t += 500, seats).event;
  };
  assert.equal(act(G, 1, at({ x: 0, y: 0 }), { t: 'ACT', id: 's1-dap' }, t, seats).code, 'TOO_FAR');
  const w = solve(g.stations[0], false); assert.equal(w.kind, 'semak'); assert.ok(!w.right && !w.a && w.b); assert.equal(G.misi.wrong, 1);
  for (const sq of g.stations) { const e = solve(sq, true); assert.ok(e.right, sq.id); assert.equal(act(G, 1, at(sq.dials[0]), { t: 'ACT', id: sq.dials[0].id + 'p' }, t++, seats).code, 'ALREADY_DONE'); }
  const pg = publicGame(G);
  assert.equal(pg.misi.solved, 4); assert.ok(pg.gates.gx, 'the misi gate is open');
  // a late lever: pulled 3 s apart checks nothing
  const H = createGame('m1', 5), [la, lb] = g.levers.filter((l) => l.group === 's1');
  act(H, 1, at(la), { t: 'ACT', id: la.id }, 0, seats); assert.equal(act(H, 2, at(lb), { t: 'ACT', id: lb.id }, 3000, seats).event.kind, 'lever');
});

test('Lombong: 4 of 6 stations open each round, the open set changes between rounds, closed stations refuse', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const m = makeMission(seed, ['s1', 's2', 's3', 's4', 's5', 's6'], 4), on = Object.keys(m.stations).filter((k) => !m.stations[k].off);
    assert.equal(on.length, 4); assert.equal(m.need, 4);
    assert.equal(new Set(on.map((k) => m.stations[k].type)).size, 4, 'four different topics');
    for (const k of Object.keys(m.stations)) if (m.stations[k].off) assert.deepEqual(publicMission(m).stations[k], { off: true, done: false });
    seen.add(on.join());
  }
  assert.equal(seen.size, 15, 'every choice of 4 stations out of 6 comes up');
  assert.deepEqual(makeMission(42, ['a', 'b', 'c', 'd']), makeMission(42, ['a', 'b', 'c', 'd'], 4), 'all-open maps unchanged');
  const g = geometry('m2'), G = createGame('m2', 11), at = (p) => ({ x: p.x, y: p.y, arrived: true, connected: true });
  const off = g.stations.find((q) => G.misi.stations[q.id].off), seats = { 1: at(off.dials[0]), 2: at(off.dials[1]) };
  assert.equal(act(G, 1, at(off.dials[0]), { t: 'ACT', id: off.dials[0].id + 'p' }, 100, seats).code, 'STATION_OFF');
  const [la] = g.levers.filter((l) => l.group === off.id);
  assert.equal(act(G, 1, at(la), { t: 'ACT', id: la.id }, 200, seats).code, 'STATION_OFF');
  // solving the four open stations opens the misi gate
  let t = 1000;
  for (const sq of g.stations.filter((q) => !G.misi.stations[q.id].off)) {
    const st = G.misi.stations[sq.id];
    for (const k of [0, 1]) while (st.v[k] !== st.ans[k]) assert.ok(act(G, 1, at(sq.dials[k]), { t: 'ACT', id: sq.dials[k].id + 'p' }, t++, seats).ok);
    const [a, b] = g.levers.filter((l) => l.group === sq.id);
    act(G, 1, at(a), { t: 'ACT', id: a.id }, t += 10, seats); assert.ok(act(G, 2, at(b), { t: 'ACT', id: b.id }, t += 300, seats).event.right);
  }
  assert.ok(publicGame(G).gates.gx && publicGame(G).misi.solved === 4);
});

test('Lombong lift: one player cannot ride it alone (plates beside it, not on it)', () => {
  const g = geometry('m2'), lf = g.movers[0], [h1, h2] = g.plates;
  for (const p of [h1, h2]) assert.ok(p.x1 < lf.x0 || p.x0 > lf.x0 + lf.w, `${p.id} off the lift`);
  assert.ok(lf.y1 === g.stations[3].y && h2.y === lf.y1 && h1.y === lf.y0);
});

test('Cabaran Harian: Lombong with all six stations, the day turns at midnight Malaysia time, streak and best time', async () => {
  const { dayNo, dailySeed, dayLabel } = await import('../../src/coop/pulau/misi.js');
  const { finishDaily, dailyDone, clean } = await import('../../src/coop/pulau/progress.js');
  const g = geometry('hx');
  assert.ok(g.daily && g.misi && g.need === 6 && g.stations.length === 6);
  const m = makeMission(dailySeed(dayNo(Date.UTC(2026, 11, 15, 4))), g.stations.map((q) => q.id), g.need);
  assert.ok(Object.values(m.stations).every((s) => !s.off), 'every station open');
  assert.equal(dayNo(Date.UTC(2026, 11, 15, 15, 59)), dayNo(Date.UTC(2026, 11, 15, 0)));
  assert.equal(dayNo(Date.UTC(2026, 11, 15, 16, 0)), dayNo(Date.UTC(2026, 11, 15, 0)) + 1);
  assert.equal(dayLabel(dayNo(Date.UTC(2026, 11, 15, 4))), '15 Dis');
  const seeds = new Set(); for (let d = 20000; d < 20400; d++) seeds.add(dailySeed(d)); assert.equal(seeds.size, 400, 'a different round every day');
  let s = clean({}, 'x'); const D = 20800;
  let r = finishDaily(s, D, 300); assert.ok(r.first && r.streak === 1 && r.bestTime === 300 && dailyDone(r.state, D) && !dailyDone(r.state, D + 1));
  r = finishDaily(r.state, D, 250); assert.ok(!r.first && r.streak === 1 && r.bestTime === 250, 'same day: best time, same streak');
  r = finishDaily(r.state, D + 1, 400); assert.ok(r.first && r.streak === 2 && r.bestTime === 400, 'next day: streak grows, new day\'s time');
  r = finishDaily(r.state, D + 3, 400); assert.equal(r.streak, 1, 'a missed day starts again');
  assert.deepEqual(clean(r.state, 'x').daily, { d: D + 3, t: 400, n: 1 }, 'kept by clean');
});
