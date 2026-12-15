// Ekspedisi Berdua (Pulau Kembar): the co-op world with no questions (denai/game/COOP-PLAN.md). The level data and the
// rules live in the game's own pure module (denai/game/src/coop/pulau/world.js), so the page and the server use the
// same numbers. This file only adapts them to the room's rules interface (see room.js and coopz1.js).
import { dayNo, dailySeed } from '../../../denai/game/src/coop/pulau/misi.js';
import { geometry, createGame, onMove, act, respawnPoint, isComplete, publicGame, collision, onRespawn, doorOpen, nextOf, MOTION, HUB, LEVEL_IDS, MISI_IDS } from '../../../denai/game/src/coop/pulau/world.js';
export { HUB, LEVEL_IDS, MISI_IDS };
// Misi Berdua: every new round (a new game of the same level) gets new questions from a fresh seed.
// Cabaran Harian (geometry().daily): the seed is the day's (Malaysia time), so every team gets the same round that day.
const newSeed = () => (Math.floor(Math.random() * 0x7fffffff) || 1);
export const seedFor = (id, now = Date.now()) => { const g = geometry(id); return !g.misi ? 1 : g.daily ? dailySeed(dayNo(now)) : newSeed(); };

const rulesFor = (id) => ({
  historyKey: id,
  createGame: () => createGame(id, seedFor(id)),
  mapFor: (game, seats, seat) => collision(game, seats, seat),
  respawnPoint: (game, seat, seats, home) => respawnPoint(game, seat, seats, home),
  isComplete: (game, seats) => isComplete(game, [null, ...seats]),
  publicGame: (game) => publicGame(game),
  anySolved: () => true,                       // the only finish rule is "both at the exit"
  onMove: (game, seat, seats, now) => onMove(game, seat, seats, now),
  act: (game, seat, pos, m, now, _lastAttemptAt, seats) => act(game, seat, pos, m, now, seats),
  onRespawn: (game, seat, seats, now) => onRespawn(game, seat, seats, now),
});

/** Room level entries for the hub and the six levels. */
export function pulauLevels() {
  const out = {};
  for (const id of [HUB, ...LEVEL_IDS, ...MISI_IDS]) {
    const g = geometry(id);
    const e = { mode: 'platformer', pulau: true, vote: true, coop: true, rules: rulesFor(id), world: { w: g.w, h: 1100, top: g.top - 200 },
      spawn: g.spawn, motion: MOTION, map: collision(createGame(id), null, null), next: nextOf(id), again: g.misi && !g.daily };   // again: a mission can be played again from its results
    if (id === HUB) {
      e.doors = g.doors.map((d) => ({ x: d.x, feet: d.y, target: d.id, n: d.n }));
      e.doorReach = 40;
      e.doorLocked = (door, done) => !doorOpen(door.n, done);
    }
    out[id] = e;
  }
  return out;
}
/** The highest level the team has finished: either player's own record (sent in JOIN) or this room's history. */
export function doneCount(seats, history) {
  let n = 0;
  for (const k of [1, 2]) if (seats[k] && Number.isInteger(seats[k].done)) n = Math.max(n, seats[k].done);
  LEVEL_IDS.forEach((id, i) => { if ((history?.[id] || 0) > 0) n = Math.max(n, i + 1); });
  return Math.min(n, LEVEL_IDS.length);
}
