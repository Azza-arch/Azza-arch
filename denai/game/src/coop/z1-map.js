// Co-op Zone 1 "Pinggir Hutan" for two players (pure: no Phaser). Shared by the game page (src/coop/scene.js) and the
// co-op server (workers/denai-coop/src/coopz1.js), so both use the same numbers.
//
// The map is the first zone of the five-zone map (world/zones/layout.js), unchanged, ending at the start of Zone 2.
// Two players, one lever each per machine:
//   Lift (integers): P1 has ▼ 3, P2 has ▲ 2. The key is on floor −4: 0 − 3 − 3 + 2 = −4, so both must play.
//   River gauge: P2 has +2, P1 has −3. The water starts at −5 m; 0 m makes the raft level with the banks:
//   −5 + 2 + 2 + 2 + 2 − 3 = 0, so again both must play.
// Both machines solved opens the exit door; the level ends when both players stand at it.
// Positions follow the server's convention: x = body centre, y = feet (body bottom), in world pixels.
import { LAY, Y, BOTTOM, TILE } from '../world/zones/layout.js';
import { LIFT, liftMove } from '../world/zones/rules.js';

const id = LAY.id;
export const LEVEL = 'z1-coop';
export const END = id.z2.x0;                                   // Zone 2 starts here: the co-op level ends with a wall
export const WORLD = { w: END, top: -800, h: 900 };            // y from -800 (sky) to 900 (below the pits)
export const BODY = { w: 40, h: 80 };                          // Player zone (runtime/player.js)
export const SPAWN = { 1: { x: 120, y: Y(1) }, 2: { x: 190, y: Y(1) } };

// Movement limits for the server's plausibility check (workers/denai-coop/src/movement.js). They are upper bounds of the
// new game's player (runtime/player.js PL): run 230, dash 560, recoil, and the spring (−1000) followed by three
// downward recoils (about 520 px above the take-off in total). The check stays loose on purpose: it stops teleports,
// flying and walking through walls, not skilled play.
export const MOTION = Object.freeze({ speed: 600, jump: 1040, climb: 240, gravity: 1000, maxFall: 800, bodyWidth: BODY.w, bodyHeight: BODY.h, coyoteMs: 100 });

export const LIFT_GATE = { x: id.gate.x0 + 256, gy: Y(1), rows: 4 };
export const LADDER = { x: id.tree.x0 + 160, top: Y(6) - 64, bottom: Y(3) };
export const LOOKOUT = { x: id.tree.x0 + 192, y: Y(6), n: 3 };
export const POOL = { x0: id.pool.x0, x1: id.pool.x1, bank: Y(2), start: -5, min: -12, max: 4 };
export const raftTop = (L) => POOL.bank - L * 16;               // WaterGauge: the raft's top is level with the bank at 0 m
export const DOOR = { x: id.tree.x1 - 80, y: Y(3) };

// Levers: id → machine, step, owner seat, position (ground under it)
export const LEVERS = Object.freeze({
  liftD: { machine: 'lift', d: LIFT.down, seat: 1, x: id.gate.x0 + 32, gy: Y(1), text: '▼ 3' },
  liftU: { machine: 'lift', d: LIFT.up, seat: 2, x: id.gate.x0 + 160, gy: Y(1), text: '▲ 2' },
  poolU: { machine: 'pool', d: 2, seat: 2, x: id.levers.x0 + 168, gy: Y(2), text: '+2' },
  poolD: { machine: 'pool', d: -3, seat: 1, x: id.levers.x0 + 424, gy: Y(2), text: '−3' },
});
export const REACH = { leverX: 170, leverY: 150, gemX: 110, gemY: 110, cpX: 80, cpY: 110, doorX: 48, doorY: 24 };

// Gems: three over the dry pit (as in the solo map), one on the lookout, one over the river for whoever rides the raft.
const arc = (xa, ya, xb, yb, apex = 90) => [0.25, 0.5, 0.75].map((u) => [xa + (xb - xa) * u, ya + (yb - ya) * u - 4 * apex * u * (1 - u) - 40]);
export const GEMS = [...arc(id.dry1.x0 - 40, Y(1), id.dry1.x1 + 40, Y(1)), [LOOKOUT.x + 96, Y(6) - 40], [(POOL.x0 + POOL.x1) / 2, Y(2) - 150]]
  .map(([x, y], i) => ({ id: 'g' + (i + 1), x: Math.round(x), y: Math.round(y) }));
// Team checkpoints (flags), in order. A later flag moves the team checkpoint; an earlier one does nothing.
export const CHECKPOINTS = [
  { id: 'cp0', x: SPAWN[1].x, y: Y(1), hidden: true },
  { id: 'cp1', x: id.levers.x0 + 40, y: Y(2) },
  { id: 'cp2', x: id.spring.x0 + 60, y: Y(1) },
];

// ── the two machines (pure rules) ──
export function createMachines() { return { lift: { floor: LIFT.start, solved: false, moves: 0 }, pool: { L: POOL.start, solved: false, moves: 0 } }; }
/** One lever pull. Returns { ok, text, state } (state is the new machine state; unchanged when the pull is refused). */
export function pull(machines, leverId) {
  const lv = LEVERS[leverId], m = machines[lv.machine];
  if (m.solved) return { ok: false, text: 'Sudah selesai.', state: m };
  if (lv.machine === 'lift') {
    const v = liftMove(m.floor, lv.d);
    const st = { ...m, floor: v.floor, moves: m.moves + 1, solved: v.ok };
    return { ok: v.floor !== m.floor, text: v.ok ? `${v.text}: kunci diambil!` : v.text, state: st };
  }
  const n = m.L + lv.d;
  if (n < POOL.min || n > POOL.max) return { ok: false, text: 'Tuas tersekat: paras ' + (n < POOL.min ? 'terlalu rendah' : 'terlalu tinggi'), state: m };
  const f = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  return { ok: true, text: `${f(m.L)} ${lv.d < 0 ? '−' : '+'} ${Math.abs(lv.d)} = ${f(n)} m${n === 0 ? ': rakit sama tinggi!' : ''}`, state: { ...m, L: n, moves: m.moves + 1, solved: n === 0 } };
}

// ── collision for the server (solids, supports, ladders). Machine-dependent parts follow the machine state. ──
export function collision(machines = createMachines()) {
  const solids = [], supports = [], low = BOTTOM + 200;
  const ground = (x0, x1, y, tag) => { solids.push({ x: x0, y, w: x1 - x0, h: low - y, id: tag }); supports.push({ x: x0, y, w: x1 - x0, id: tag }); };
  LAY.runs.filter((r) => r.x1 <= END).forEach((r, i) => ground(r.x0, r.x1, r.y, 'run' + i));
  LAY.parts.filter((p) => p.kind === 'dry' && p.x1 <= END).forEach((p) => ground(p.x0, p.x1, p.floor, p.id + '-floor'));
  // the lookout ledge (ZonesScene.ledge: body 8 px under the tile top, 40 px thick)
  const lx = LOOKOUT.x, ly = LOOKOUT.y + 8, lw = LOOKOUT.n * TILE;
  solids.push({ x: lx, y: ly, w: lw, h: 40, id: 'lookout' }); supports.push({ x: lx, y: ly, w: lw, id: 'lookout' });
  if (!machines.lift.solved) { const g = LIFT_GATE, h = g.rows * TILE; solids.push({ x: g.x, y: g.gy - h, w: TILE, h, id: 'gate1' }); supports.push({ x: g.x, y: g.gy - h, w: TILE, id: 'gate1' }); }
  // the raft moves with the water: a support at every height it can stand at (the player rides it while it moves)
  const rw = 3 * TILE, rx = (POOL.x0 + POOL.x1) / 2 - rw / 2;
  for (let L = POOL.min; L <= POOL.max; L++) supports.push({ x: rx, y: raftTop(L), w: rw, id: 'raft' + L });
  solids.push({ x: -64, y: -2000, w: 64, h: 4000, id: 'wall-l' }, { x: END, y: -2000, w: 64, h: 4000, id: 'wall-r' });
  return { solids, supports, ladders: [{ x: LADDER.x, top: LADDER.top, bottom: LADDER.bottom, id: 'ladder' }] };
}
