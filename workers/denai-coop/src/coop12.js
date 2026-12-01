// M3B: server gameplay authority for co-op Level 1-2 "Jambatan Berkembar" (pure: unit-tested in Node).
// Two-machine composition, DENAI's twin-station model (composition.js, arithmetic authority unchanged):
//   order 'fg' = f(g(x)): Machine G runs first (inner), its output crate goes to Machine F (outer);
//   order 'gf' = g(f(x)): Machine F runs first, its output crate goes to Machine G.
// The operator of the INNER machine chooses x (0–4) and runs it; the operator of the OUTER machine receives the crate
// and runs it. A station is solved when BOTH orders have hit their targets (DENAI solved(): receivers fg and gf).
// Roles: Dua Mesin P1 = G, P2 = F; Jambatan Akhir swapped. Positions are the seat's last ACCEPTED position.
import { collision, MACHINES, ROLES, MACHINE_FN, MACHINE_REACH, STATION_ORDER, W, FUNCTIONS, TARGETS, compose } from '../../../denai/coop/l12/l12-map.js';

export const ATTEMPT_GAP_MS = 600;
export const REACH = { coinX: 30 + 8, coinY: 48 + 8, secretX: 55, secretY: 12, cpX: 44 + 8, cpY: 8 + 4, goalX: 84, goalY: 16 };
const MAP_CACHE = new Map();
export function mapFor(game) {
  const s = { twins: game.stations.twins.solved, final: game.stations.final.solved }, k = `${+s.twins}${+s.final}`;
  if (!MAP_CACHE.has(k)) MAP_CACHE.set(k, collision(s));
  return MAP_CACHE.get(k);
}
export function createGame() {
  return { level: 'w1-l2-coop', checkpoint: W.CHECKPOINTS[0].id, coins: {}, secrets: {}, completed: false,
    stations: Object.fromEntries(STATION_ORDER.map((id) => [id, { solved: false, receivers: { fg: false, gf: false }, pending: null, runs: 0, last: null }])) };
}
const ok = (event) => ({ ok: true, event });
const no = (code, msg) => ({ ok: false, code, msg });

export function machineRun(game, seat, pos, msg, now, lastAt = 0) {
  const sid = msg.station, s = game.stations[sid], M = MACHINES[sid]?.[msg.machine];
  if (!s) return no('UNKNOWN_STATION', 'no such station');
  if (!M) return no('UNKNOWN_MACHINE', 'machine must be G or F');
  if (s.solved) return no('ALREADY_SOLVED', 'this bridge is already built');
  const prev = STATION_ORDER[STATION_ORDER.indexOf(sid) - 1];
  if (prev && !game.stations[prev].solved) return no('PREVIOUS_NOT_SOLVED', 'solve Dua Mesin first');
  if (ROLES[sid][msg.machine] !== seat) return no('NOT_YOUR_MACHINE', `Machine ${msg.machine} here is operated by P${ROLES[sid][msg.machine]}`);
  if (Math.abs(pos.x - M.x) > MACHINE_REACH.x || Math.abs(pos.y - M.feet) > MACHINE_REACH.y) return no('TOO_FAR', 'stand at your machine');
  if (now - lastAt < ATTEMPT_GAP_MS) return no('TOO_FAST', 'wait before running the machine again');
  const fn = MACHINE_FN[msg.machine], p = s.pending;
  if (p && p.inner !== fn) {                                       // the crate is waiting at THIS (outer) machine: run it
    if (msg.x !== undefined) return no('BAD_VALUE', 'the crate already carries its number; no x here');
    const r = compose(p.input, p.order);                            // DENAI's arithmetic authority
    const target = TARGETS[sid][p.order], hit = r.output === target;
    if (hit) s.receivers[p.order] = true;
    s.pending = null; s.runs++; s.last = { ...r, target, hit, by: seat };
    s.solved = s.receivers.fg && s.receivers.gf;
    return ok({ t: 'MACHINE_RESULT', station: sid, seat, machine: msg.machine, ...r, target, hit, receivers: { ...s.receivers }, solved: s.solved });
  }
  // this machine runs first (inner): choose x, run it, the crate goes to the other machine
  if (!Number.isInteger(msg.x) || msg.x < 0 || msg.x > 4) return no('BAD_VALUE', 'x must be a whole number from 0 to 4');
  const order = fn === 'g' ? 'fg' : 'gf';
  if (s.receivers[order]) return no('ORDER_DONE', `${order === 'fg' ? 'f(g(x))' : 'g(f(x))'} has already hit its target`);
  const middle = FUNCTIONS[fn](msg.x);
  s.pending = { order, input: msg.x, inner: fn, middle, by: seat }; s.runs++;
  return ok({ t: 'CRATE_SENT', station: sid, seat, machine: msg.machine, order, input: msg.x, middle, to: msg.machine === 'G' ? 'F' : 'G', replaced: !!p });
}
export function claimCoin(game, seat, pos, id) {
  const c = W.COINS.find((k) => k.id === id);
  if (!c) return no('UNKNOWN_COIN', 'no such coin');
  if (game.coins[id]) return no('COIN_ALREADY_TAKEN', `already taken by P${game.coins[id]}`);
  if (Math.abs(pos.x - c.x) > REACH.coinX || Math.abs((pos.y - 30) - c.y) > REACH.coinY) return no('TOO_FAR', 'not touching that coin');
  game.coins[id] = seat;
  return ok({ t: 'COIN_TAKEN', id, seat, total: Object.keys(game.coins).length });
}
export function claimSecret(game, seat, pos, id) {
  const q = W.SECRETS.find((k) => k.id === id);
  if (!q) return no('UNKNOWN_SECRET', 'no such secret');
  if (game.secrets[id]) return no('SECRET_ALREADY_FOUND', `already found by P${game.secrets[id]}`);
  if (Math.abs(pos.x - q.x) > REACH.secretX || Math.abs(pos.y - q.feet) > REACH.secretY) return no('TOO_FAR', 'not at that note');
  game.secrets[id] = seat;
  return ok({ t: 'SECRET_FOUND', id, seat });
}
export function claimCheckpoint(game, seat, pos, id) {
  const i = W.CHECKPOINTS.findIndex((k) => k.id === id), cp = W.CHECKPOINTS[i];
  if (!cp) return no('UNKNOWN_CHECKPOINT', 'no such checkpoint');
  if (cp.requires && !game.stations.final.solved) return no('LOCKED', 'the exit checkpoint needs the final bridge');   // solo: requires the V3 workshop; co-op: the final station
  const onLanding = Math.abs(pos.y - cp.feet) <= REACH.cpY || (cp.id === 'beyond-twins' && Math.abs(pos.y - 1134) <= REACH.cpY);
  if (Math.abs(pos.x - cp.x) > REACH.cpX || !onLanding) return no('TOO_FAR', 'not at that checkpoint');
  if (i <= W.CHECKPOINTS.findIndex((k) => k.id === game.checkpoint)) return no('NOT_FORWARD', 'the team is already past this checkpoint');
  game.checkpoint = id;
  return ok({ t: 'CHECKPOINT', id, seat });
}
export function respawnPoint(game) { const cp = W.CHECKPOINTS.find((k) => k.id === game.checkpoint); return { x: cp.x, y: cp.feet }; }
export function isComplete(game, seats) {
  if (game.completed || !STATION_ORDER.every((id) => game.stations[id].solved)) return false;
  return seats.every((s) => s && s.connected && s.arrived && Math.abs(s.x - W.GOAL.x) < REACH.goalX && Math.abs(s.y - W.GOAL.feet) < REACH.goalY);
}
export const publicGame = (g) => g && { level: g.level, stations: JSON.parse(JSON.stringify(g.stations)), checkpoint: g.checkpoint,
  coins: { ...g.coins }, coinTotal: Object.keys(g.coins).length, secrets: { ...g.secrets }, completed: g.completed };

export const RULES = {
  historyKey: 'w1-l2-coop', createGame, mapFor, respawnPoint, isComplete, publicGame,
  anySolved: (g) => STATION_ORDER.every((id) => g.stations[id].solved),
  act(game, seat, pos, m, now, lastAt) {
    if (m.t === 'MACHINE_RUN') return machineRun(game, seat, pos, m, now, lastAt);
    if (m.t === 'CLAIM_COIN') return claimCoin(game, seat, pos, m.id);
    if (m.t === 'CLAIM_SECRET') return claimSecret(game, seat, pos, m.id);
    if (m.t === 'CLAIM_CHECKPOINT') return claimCheckpoint(game, seat, pos, m.id);
    return no('UNSUPPORTED_ACTION', `${m.t} is not used in this level`);
  },
};
