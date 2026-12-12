// N1-B: level registry for the prototype. A "level" here is only a page id the room can move between, plus the
// movement model and bounds the server validates against. These are SYNTHETIC test levels: they carry NO DENAI
// geometry (map: null). Collision checks run only where real map data is supplied (see movement.js
// mapFromDenaiLevel; exercised in Node against DENAI World 1 data in tests/n1-unit.test.mjs). Wiring real level
// data into the server is an N2/P1 decision (OD-4), not done here.
import { ARENA, SPAWN } from './protocol.js';
import { MAP_LOCKED, RULES as W1_RULES } from './coop.js';
import { RULES as L22_RULES } from './coop22.js';
import { RULES as L12_RULES } from './coop12.js';
import * as L12 from '../../../denai/coop/l12/l12-map.js';
import * as L22 from '../../../denai/coop/l22/l22-map.js';
import * as HUB from '../../../denai/coop/hub/hub-data.js';
import { mapFromDenaiLevel } from './movement.js';
import { RULES as Z1_RULES, mapFor as z1Map } from './coopz1.js';
import * as Z1 from '../../../denai/game/src/coop/z1-map.js';
import { pulauLevels } from './pulau.js';

export const DEFAULT_LEVEL = 'lobby';
export const LEVELS = Object.freeze({
  // C1's top-down arena, kept as the lobby so every C1 test and the C1 page behave exactly as before.
  lobby: { mode: 'topdown', world: { w: ARENA.w, h: ARENA.h }, spawn: SPAWN, map: null },
  // Platformer test levels (feet-y coordinates; x = body centre, like DENAI's player.x / body.bottom).
  // test-a: both spawn on the world floor. test-b: both spawn high in the air (exercises falling).
  'test-a': { mode: 'platformer', synthetic: true, world: { w: 2400, h: 900 }, spawn: { 1: { x: 200, y: 900 }, 2: { x: 320, y: 900 } }, map: null },
  // M1: World 1 co-op sandbox (DENAI World 1 map data, unchanged). coop: true enables the gameplay authority (coop.js);
  // the server validates movement against the real map (lift deck only after the station is solved).
  'w1-coop': { mode: 'platformer', coop: true, rules: W1_RULES, world: { w: 5940, h: 1600 }, spawn: { 1: { x: 60, y: 1296 }, 2: { x: 110, y: 1296 } }, map: MAP_LOCKED },
  // M2: minimal Learning Hub (public/hub/hub-data.js). Movement validated against its own map; no gameplay state.
  hub: { mode: 'platformer', world: { w: HUB.WORLD.width, h: HUB.WORLD.height }, spawn: HUB.SPAWN, map: mapFromDenaiLevel(HUB), doors: HUB.DOORS, doorReach: HUB.DOOR_REACH },
  // M3A: co-op Level 2-2 "Lembah Puncak" (VD-05 F-8 map; rules in coop22.js; collision follows the station state)
  'w2-coop': { mode: 'platformer', coop: true, rules: L22_RULES, world: { w: L22.WORLD.width, h: L22.WORLD.height }, spawn: L22.SPAWN, map: L22.collision({}) },
  // M3B: co-op Level 1-2 "Jambatan Berkembar" (solo V3 map unchanged; twin-station maths; rules in coop12.js)
  'w1-l2-coop': { mode: 'platformer', coop: true, rules: L12_RULES, world: { w: L12.WORLD.width, h: L12.WORLD.height }, spawn: L12.SPAWN, map: L12.collision({}) },
  // Dec 2026: co-op Zone 1 on the new game (Form 1 integers). Its own movement limits (new player physics) and world top.
  'z1-coop': { mode: 'platformer', coop: true, rules: Z1_RULES, world: { w: Z1.WORLD.w, h: Z1.WORLD.h, top: Z1.WORLD.top }, spawn: Z1.SPAWN, motion: Z1.MOTION, map: z1Map(null) },
  // Dec 2026: Ekspedisi Berdua on Pulau Kembar (no questions): the hub 'pulau' and levels p1..p6 (pulau.js)
  ...pulauLevels(),
  'test-b': { mode: 'platformer', synthetic: true, world: { w: 2400, h: 900 }, spawn: { 1: { x: 200, y: 260 }, 2: { x: 320, y: 260 } }, map: null },
});
export const levelSpawn = (level, seat) => ({ ...LEVELS[level].spawn[seat] });
