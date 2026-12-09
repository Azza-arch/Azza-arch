// Co-op Zone 1 "Pinggir Hutan" on the new DENAI game (/denai/game/berdua.html). Pure: unit-tested in Node.
// Map, levers, roles and machine rules come from the game's own module (denai/game/src/coop/z1-map.js), so the page and
// the server cannot disagree. Owner decisions (Dec 2026): co-op follows the Form 1 zones, uses energy (on each device),
// and shows each player's Kedai character.
import { LEVERS, GEMS, CHECKPOINTS, DOOR, REACH, createMachines, pull, collision } from '../../../denai/game/src/coop/z1-map.js';

export const ATTEMPT_GAP_MS = 250;   // a lever can be pulled about four times a second per player
const MAP_CACHE = new Map();
export function mapFor(game) {
  const k = game?.machines.lift.solved ? 'open' : 'shut';
  if (!MAP_CACHE.has(k)) MAP_CACHE.set(k, collision(game ? game.machines : createMachines()));
  return MAP_CACHE.get(k);
}
export function createGame() {
  return { level: 'z1-coop', machines: createMachines(), gems: {}, checkpoint: CHECKPOINTS[0].id, completed: false };
}
const ok = (event) => ({ ok: true, event });
const no = (code, msg) => ({ ok: false, code, msg });
const solvedAll = (g) => g.machines.lift.solved && g.machines.pool.solved;

export function pullLever(game, seat, pos, leverId, now, lastAttemptAt = 0) {
  const lv = LEVERS[leverId];
  if (!lv) return no('UNKNOWN_STATION', 'no such lever');
  if (lv.seat !== seat) return no('NOT_YOUR_LEVER', `lever ${leverId} belongs to P${lv.seat}`);
  if (Math.abs(pos.x - lv.x) > REACH.leverX || Math.abs(pos.y - lv.gy) > REACH.leverY) return no('TOO_FAR', 'stand near the lever');
  if (now - lastAttemptAt < ATTEMPT_GAP_MS) return no('TOO_FAST', 'wait before pulling again');
  const r = pull(game.machines, leverId);
  game.machines[lv.machine] = r.state;
  return ok({ t: 'STATION_RESULT', station: leverId, machine: lv.machine, seat, moved: r.ok, text: r.text, state: { ...r.state }, open: solvedAll(game) });
}
export function claimGem(game, seat, pos, gid) {
  const g = GEMS.find((q) => q.id === gid);
  if (!g) return no('UNKNOWN_COIN', 'no such gem');
  if (game.gems[gid]) return no('COIN_ALREADY_TAKEN', `already taken by P${game.gems[gid]}`);
  if (Math.abs(pos.x - g.x) > REACH.gemX || Math.abs(pos.y - 40 - g.y) > REACH.gemY) return no('TOO_FAR', 'not touching that gem');
  game.gems[gid] = seat;
  return ok({ t: 'COIN_TAKEN', id: gid, seat, total: Object.keys(game.gems).length });
}
export function claimCheckpoint(game, seat, pos, cid) {
  const i = CHECKPOINTS.findIndex((c) => c.id === cid), c = CHECKPOINTS[i];
  if (!c) return no('UNKNOWN_CHECKPOINT', 'no such checkpoint');
  if (Math.abs(pos.x - c.x) > REACH.cpX || Math.abs(pos.y - c.y) > REACH.cpY) return no('TOO_FAR', 'not at that flag');
  if (i <= CHECKPOINTS.findIndex((k) => k.id === game.checkpoint)) return no('CHECKPOINT_BEHIND', 'the team is already past this flag');
  game.checkpoint = cid;
  return ok({ t: 'CHECKPOINT', id: cid, seat, x: c.x, y: c.y });
}
export function respawnPoint(game) { const c = CHECKPOINTS.find((k) => k.id === game.checkpoint); return { x: c.x, y: c.y }; }
export function isComplete(game, seats) {
  if (game.completed || !solvedAll(game)) return false;
  return seats.every((s) => s && s.connected && s.arrived && Math.abs(s.x - DOOR.x) <= REACH.doorX && Math.abs(s.y - DOOR.y) <= REACH.doorY);
}
export const publicGame = (g) => g && { level: g.level, machines: JSON.parse(JSON.stringify(g.machines)), gems: { ...g.gems },
  gemTotal: Object.keys(g.gems).length, checkpoint: g.checkpoint, open: solvedAll(g), completed: g.completed };

export const RULES = {
  historyKey: 'z1-coop', createGame, mapFor, respawnPoint, isComplete, publicGame,
  anySolved: solvedAll,
  act(game, seat, pos, m, now, lastAttemptAt) {
    if (m.t === 'STATION_ACT') return pullLever(game, seat, pos, m.station, now, lastAttemptAt);
    if (m.t === 'CLAIM_COIN') return claimGem(game, seat, pos, m.id);
    if (m.t === 'CLAIM_CHECKPOINT') return claimCheckpoint(game, seat, pos, m.id);
    return no('UNSUPPORTED_ACTION', `${m.t} is not used in this level`);
  },
};
