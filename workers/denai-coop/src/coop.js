// M1 (N2 minimum): server gameplay authority for the World 1 co-op sandbox. Pure (no Workers APIs): unit-tested in Node.
// Reuses DENAI data and maths unchanged (byte-identical copies in public/denai/, checked against the DENAI repo by
// tests/m1-unit.test.mjs): World 1 map, TERMINALS (lift), CHECKPOINTS, COLLECTIBLES, GOAL, and the 1-1 supply-store
// puzzle judged by DENAI's own linear-cost.checkPurchase. No new puzzle or mechanic is introduced.
//
// Simplest reversible choices (documented in M1-REPORT.md):
//  - the lift station is shared: either player may answer; the first correct answer opens the bridge for both;
//  - respawn is always at the team checkpoint (no partner respawn yet);
//  - checkpoints only move forward (a later one in DENAI's list), so nobody can drag the team back;
//  - the crate puzzle is not part of M1, so 'optional' (crate-revealed) surfaces are left out of the co-op map.
import * as W1 from '../../../app/addmath/denai/src/v14/level.js';
import { puzzlesFor } from '../../../app/addmath/denai/src/v14/puzzles/index.js';
import { checkPurchase } from '../../../app/addmath/denai/src/v14/puzzles/models/linear-cost.js';
import { mapFromDenaiLevel, DENAI_MOTION as M } from './movement.js';

export const STATION = W1.TERMINALS.find((t) => t.id === 'lift');           // { x: 2484, feet: 1242, gate: 'lift' }
export const SUPPLY = puzzlesFor('supply-store').filter((d) => d.status === 'live');
export const REACH = { stationX: 80, stationY: 48, checkpointX: 80, checkpointY: 12, goalX: 62, goalY: 12, coinPad: 14 };
export const ATTEMPT_GAP_MS = 800;   // one answer per 0.8 s per player (no brute-force through the 8 choices)

// Co-op surfaces: everything except crate-revealed ledges; the lift deck only once the station is solved.
const base = W1.SURFACES.filter((s) => s.kind !== 'optional' && s.kind !== 'gate');
const mapData = (open) => ({ ...W1, SURFACES: open ? [...base, ...W1.SURFACES.filter((s) => s.kind === 'gate')] : base });
export const MAP_LOCKED = mapFromDenaiLevel(mapData(false));
export const MAP_OPEN = mapFromDenaiLevel(mapData(true));
export const mapFor = (game) => (game?.station.solved ? MAP_OPEN : MAP_LOCKED);

export function createGame(run) {
  const def = SUPPLY[(Math.max(1, run) - 1) % SUPPLY.length];          // a different live variant per run
  return { station: { id: STATION.id, puzzleId: def.id, solved: false, by: null, attempts: 0 },
    checkpoint: W1.CHECKPOINTS[0].id, coins: {}, completed: false };
}
const ok = (event) => ({ ok: true, event });
const no = (code, msg) => ({ ok: false, code, msg });
const def = (game) => SUPPLY.find((d) => d.id === game.station.puzzleId);

/** pos = the seat's last ACCEPTED position {x, y(feet)} on the server; never a position sent with the action. */
export function stationInput(game, seat, pos, msg, now, lastAttemptAt = 0) {
  if (msg.station !== STATION.id) return no('UNKNOWN_STATION', 'no such station');
  if (game.station.solved) return no('ALREADY_SOLVED', 'the bridge is already open');
  if (Math.abs(pos.x - STATION.x) > REACH.stationX || Math.abs(pos.y - STATION.feet) > REACH.stationY) return no('TOO_FAR', 'stand at the terminal');
  if (now - lastAttemptAt < ATTEMPT_GAP_MS) return no('TOO_FAST', 'wait before answering again');
  game.station.attempts++;
  const r = checkPurchase(def(game).parameters, msg.value);                       // DENAI's own maths
  if (!r.ok) return ok({ t: 'STATION_RESULT', station: STATION.id, seat, value: msg.value, correct: false, code: r.code, cost: r.cost ?? null });
  game.station.solved = true; game.station.by = seat;
  return ok({ t: 'STATION_RESULT', station: STATION.id, seat, value: msg.value, correct: true, cost: r.cost, change: r.change });
}

export function claimCoin(game, seat, pos, id) {
  const c = W1.COLLECTIBLES.find((k) => k.id === id);
  if (!c) return no('UNKNOWN_COIN', 'no such coin');
  if (game.coins[id]) return no('COIN_ALREADY_TAKEN', `already taken by P${game.coins[id]}`);
  const hw = M.bodyWidth / 2 + REACH.coinPad;
  if (Math.abs(pos.x - c.x) > hw || c.y < pos.y - M.bodyHeight - REACH.coinPad || c.y > pos.y + REACH.coinPad) return no('TOO_FAR', 'not touching that coin');
  game.coins[id] = seat;
  return ok({ t: 'COIN_TAKEN', id, seat, total: Object.keys(game.coins).length });
}

export function claimCheckpoint(game, seat, pos, id) {
  const i = W1.CHECKPOINTS.findIndex((k) => k.id === id), cp = W1.CHECKPOINTS[i];
  if (!cp) return no('UNKNOWN_CHECKPOINT', 'no such checkpoint');
  if ((cp.requires || []).some((r) => r === 'lift' && !game.station.solved)) return no('LOCKED', 'checkpoint needs the bridge');
  if (Math.abs(pos.x - cp.x) > REACH.checkpointX || Math.abs(pos.y - cp.feet) > REACH.checkpointY) return no('TOO_FAR', 'not at that checkpoint');
  if (i <= W1.CHECKPOINTS.findIndex((k) => k.id === game.checkpoint)) return no('NOT_FORWARD', 'the team is already past this checkpoint');
  game.checkpoint = id;
  return ok({ t: 'CHECKPOINT', id, seat });
}

export function respawnPoint(game) { const cp = W1.CHECKPOINTS.find((k) => k.id === game.checkpoint); return { x: cp.x, y: cp.feet }; }

/** Both players at the goal with the bridge solved. seats = [{x,y,connected,arrived}] for seats 1 and 2. */
export function isComplete(game, seats) {
  if (game.completed || !game.station.solved) return false;
  return seats.every((s) => s && s.connected && s.arrived && Math.abs(s.x - W1.GOAL.x) <= REACH.goalX && Math.abs(s.y - W1.GOAL.feet) <= REACH.goalY);
}
export const publicGame = (g) => g && { station: { ...g.station }, checkpoint: g.checkpoint, coins: { ...g.coins }, coinTotal: Object.keys(g.coins).length, completed: g.completed };

/** M3A: the same interface as coop22.js RULES, so the room treats every co-op level alike (M1 behaviour unchanged). */
export const RULES = {
  historyKey: 'w1-coop', createGame: (run) => createGame(run), mapFor, respawnPoint, isComplete, publicGame,
  anySolved: (g) => g.station.solved,
  act(game, seat, pos, m, now, lastAttemptAt) {
    if (m.t === 'STATION_INPUT') return stationInput(game, seat, pos, m, now, lastAttemptAt);
    if (m.t === 'CLAIM_COIN') return claimCoin(game, seat, pos, m.id);
    if (m.t === 'CLAIM_CHECKPOINT') return claimCheckpoint(game, seat, pos, m.id);
    return no('UNSUPPORTED_ACTION', `${m.t} is not used in this level`);
  },
};
