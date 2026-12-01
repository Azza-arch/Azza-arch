// M3A: server gameplay authority for co-op Level 2-2 "Lembah Puncak" (pure: unit-tested in Node).
// Owner decisions for M3A (2026-11-30): SHARED stations (either player operates D/E/F; same as the M1 lift),
// team-checkpoint respawn, both-players-at-the-door hub entry. D1 role split (O-7), partner respawn (O-8) and door
// plates (O-10) remain unapproved and are NOT implemented.
// Maths: DENAI's peak.js unchanged (catchOutcome / bellOutcome / penOutcome / solves); replay variant from
// level-2-2-data.js variantFor(completions). Positions are always the seat's last ACCEPTED position.
import { collision, stations, DATA, wx, wy, variantFor, T } from '../../../denai/coop/l22/l22-map.js';
import { catchOutcome, bellOutcome, penOutcome, solves } from '../../../app/addmath/denai/src/v14/levels/w2/peak.js';

export const ORDER = ['D', 'E', 'F'];
export const CHECKPOINT_AFTER = { D: 'after-d', E: 'after-e' };       // as in the solo game: solving D/E moves the checkpoint
export const REACH = { leverX: 80, leverY: 12, coinX: 46, coinY: 58, goalX: 28, goalY: 12, secretY: 12 };
export const ATTEMPT_GAP_MS = 800;
const MAP_CACHE = new Map();
const stateOf = (g) => ({ D: g.stations.D.solved, E: g.stations.E.solved, F: g.stations.F.solved });
export function mapFor(game) {
  const s = stateOf(game), k = `${+s.D}${+s.E}${+s.F}`;
  if (!MAP_CACHE.has(k)) MAP_CACHE.set(k, collision(s));
  return MAP_CACHE.get(k);
}
export function createGame(run, history = {}) {
  const variant = variantFor(history.completions || 0);
  return { level: 'w2-coop', variant, checkpoint: DATA.checkpoints[0].id, coins: {}, secrets: {}, completed: false,
    stations: Object.fromEntries(ORDER.map((id) => [id, { solved: false, by: null, attempts: 0, last: null }])) };
}
const ok = (event) => ({ ok: true, event });
const no = (code, msg) => ({ ok: false, code, msg });

export function stationAct(game, seat, pos, msg, now, lastAttemptAt = 0) {
  const s = stations(game.variant).find((q) => q.id === msg.station);
  if (!s) return no('UNKNOWN_STATION', 'no such station');
  const g = game.stations[s.id];
  if (g.solved) return no('ALREADY_SOLVED', `station ${s.id} is already solved`);
  const prev = ORDER[ORDER.indexOf(s.id) - 1];
  if (prev && !game.stations[prev].solved) return no('PREVIOUS_NOT_SOLVED', `solve station ${prev} first`);
  if (Math.abs(pos.x - wx(s.leverX)) > REACH.leverX || Math.abs(pos.y - s.leverFeet) > REACH.leverY) return no('TOO_FAR', 'stand at the station lever');
  if (now - lastAttemptAt < ATTEMPT_GAP_MS) return no('TOO_FAST', 'wait before trying again');
  const c = {};
  for (const lv of s.st.levers) { if (!s.st.options[lv].includes(msg[lv])) return no('BAD_VALUE', `${lv} must be one of ${s.st.options[lv].join(', ')}`); c[lv] = msg[lv]; }
  for (const k of ['x', 'y']) if (msg[k] !== undefined && !s.st.levers.includes(k)) return no('BAD_VALUE', `station ${s.id} has no ${k} lever`);
  const outcome = s.id === 'D' ? catchOutcome(s.st, c) : s.id === 'E' ? bellOutcome(s.st, c) : penOutcome(s.st, c);
  const correct = solves(s.st, c);
  g.attempts++; g.last = { seat, ...c };
  if (correct) { g.solved = true; g.by = seat; if (CHECKPOINT_AFTER[s.id]) game.checkpoint = CHECKPOINT_AFTER[s.id]; }
  return ok({ t: 'STATION_RESULT', station: s.id, seat, values: c, outcome, correct, checkpoint: game.checkpoint });
}
export function claimCoin(game, seat, pos, id) {
  const c = DATA.coins.find((k) => k.id === id);
  if (!c) return no('UNKNOWN_COIN', 'no such coin');
  if (game.coins[id]) return no('COIN_ALREADY_TAKEN', `already taken by P${game.coins[id]}`);
  if (Math.abs(wx(c.x) - pos.x) > REACH.coinX || Math.abs(wy(c.y) - (pos.y - 30)) > REACH.coinY) return no('TOO_FAR', 'not touching that coin');
  game.coins[id] = seat;
  return ok({ t: 'COIN_TAKEN', id, seat, total: Object.keys(game.coins).length });
}
export function claimSecret(game, seat, pos, id) {
  const q = DATA.secrets.find((k) => k.id === id);
  if (!q) return no('UNKNOWN_SECRET', 'no such secret');
  if (game.secrets[id]) return no('SECRET_ALREADY_FOUND', `already found by P${game.secrets[id]}`);
  const on = q.platforms.some((p) => pos.x >= wx(p.x0) && pos.x <= wx(p.x1) && Math.abs(pos.y - wy(p.top)) <= REACH.secretY);
  if (!on || Math.abs(pos.x - wx(q.x)) > 1.5 * T) return no('TOO_FAR', 'not at the secret');
  game.secrets[id] = seat;
  return ok({ t: 'SECRET_FOUND', id, seat });
}
export function respawnPoint(game) { const cp = DATA.checkpoints.find((k) => k.id === game.checkpoint); return { x: wx(cp.x), y: wy(cp.y) }; }
export function isComplete(game, seats) {
  if (game.completed || !ORDER.every((id) => game.stations[id].solved)) return false;
  return seats.every((s) => s && s.connected && s.arrived && s.x >= wx(DATA.goal.x) - 20 - REACH.goalX && Math.abs(s.y - wy(DATA.goal.y)) <= REACH.goalY);
}
export const publicGame = (g) => g && { level: g.level, variant: g.variant, stations: JSON.parse(JSON.stringify(g.stations)), checkpoint: g.checkpoint,
  coins: { ...g.coins }, coinTotal: Object.keys(g.coins).length, secrets: { ...g.secrets }, completed: g.completed };

/** One interface per co-op level (the room calls only this). */
export const RULES = {
  historyKey: 'w2-coop', createGame, mapFor, respawnPoint, isComplete, publicGame,
  anySolved: (g) => ORDER.every((id) => g.stations[id].solved),
  act(game, seat, pos, m, now, lastAttemptAt) {
    if (m.t === 'STATION_ACT') return stationAct(game, seat, pos, m, now, lastAttemptAt);
    if (m.t === 'CLAIM_COIN') return claimCoin(game, seat, pos, m.id);
    if (m.t === 'CLAIM_SECRET') return claimSecret(game, seat, pos, m.id);
    return no('UNSUPPORTED_ACTION', `${m.t} is not used in this level`);
  },
};
