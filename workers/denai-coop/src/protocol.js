// C1/N1 message protocol: constants and pure validation (no Workers APIs, so it can be unit-checked in Node).
// N1 (protocol v2) adds: JOIN.level/create/v, TRANSITION, and optional platformer MOVE fields (vx, vy, grounded,
// climbing, e = correction epoch). Every v2 field is optional, so a C1 (v1) client still works unchanged.
export const PROTOCOL_VERSION = 2;
export const ARENA = { w: 800, h: 450, size: 32 };          // positions are the square's top-left corner
export const LIMITS = {
  maxSeats: 2,
  maxMessageBytes: 512,
  maxSpeed: 300,          // px/s accepted by the server (client moves at 240 px/s)
  slackPx: 12,            // tolerance for timer jitter per update
  minDtSec: 0.05,         // a burst of updates is judged as if at least 50 ms apart
  maxDtSec: 0.2,          // ...and never as if more than 200 ms apart: idle time does NOT bank movement (max step 72 px)
  maxMsgsPerSec: 30,      // token bucket per socket (client sends 15 Hz)
};
export const LOOKS = ['green', 'purple', 'pink', 'yellow', 'beige'];
export const ROOM_RE = /^[A-HJ-NP-Z2-9]{6}$/;              // 6 chars, no 0/O/1/I
export const TOKEN_RE = /^[a-f0-9]{32}$/;
export const LEVEL_RE = /^[a-z0-9-]{1,24}$/;                // level / page id (N1)
export const ID_RE = /^[A-Za-z0-9-]{1,32}$/;               // station / coin / checkpoint ids (M1; M3A: 2-2 stations are D/E/F)
export const C2S = ['JOIN', 'MOVE', 'PING', 'HB', 'LEAVE', 'TRANSITION', 'STATION_INPUT', 'CLAIM_COIN', 'CLAIM_CHECKPOINT', 'RESPAWN', 'STATION_ACT', 'CLAIM_SECRET', 'MACHINE_RUN',
  'ARRIVE', 'EMOTE', 'PING_AT', 'ACT', 'PUSH', 'HIT', 'SHOT', 'STONE'];   // Dec 2026 (Ekspedisi Berdua; HIT/SHOT: the foes and the boss)
export const S2C = ['WELCOME', 'PLAYER_JOINED', 'PLAYER_LEFT', 'ROOM_STATE', 'PLAYER_MOVED', 'ERROR', 'PONG', 'GO', 'LEVEL_START',
  'STATION_RESULT', 'COIN_TAKEN', 'CHECKPOINT', 'PLAYER_RESPAWNED', 'LEVEL_COMPLETE', 'SECRET_FOUND', 'CRATE_SENT', 'MACHINE_RESULT',
  'ARRIVED', 'WORLD', 'LAUNCH', 'SEESAW', 'ACTED', 'CRATE', 'EMOTE', 'PING', 'VOTE', 'FOE', 'BOSS', 'SHOT', 'CRUMBLE', 'STONE', 'KEY', 'DIAL'];   // DIAL: Misi Berdua

const SCHEMA = {   // allowed keys and their checks; anything else in a message is rejected
  JOIN: { token: (v) => v === undefined || (typeof v === 'string' && TOKEN_RE.test(v)),
    level: isLevel, create: (v) => v === true, v: (v) => Number.isSafeInteger(v) && v > 0,
    look: (v) => LOOKS.includes(v),                                  // Dec 2026: the player's Kedai character (art only), shown to the partner
    done: (v) => Number.isSafeInteger(v) && v >= 0 && v <= 20 },     // Ekspedisi Berdua: the highest level this player has finished (opens doors)
  MOVE: { seq: (v) => Number.isSafeInteger(v) && v > 0, x: isNum, y: isNum,
    vx: isVel, vy: isVel, grounded: isBool, climbing: isBool, e: (v) => Number.isSafeInteger(v) && v >= 0,
    ms: (v) => isNum(v) && v >= 0 },   // M3A: client simulation time (ms), see movement.js validationTime
  PING: { id: (v) => Number.isSafeInteger(v) && v >= 0 },
  HB: {},   // M-deploy: heartbeat; normally answered by the runtime's WebSocket auto-response without waking the room
  LEAVE: {},
  TRANSITION: { level: isLevel },
  STATION_INPUT: { station: isId, value: (v) => Number.isSafeInteger(v) && Math.abs(v) <= 1000 },
  CLAIM_COIN: { id: isId },
  CLAIM_CHECKPOINT: { id: isId },
  RESPAWN: { home: isBool },   // home: back to the area's start instead of next to the partner (the pause menu's way out)
  STATION_ACT: { station: isId, x: isLever, y: isLever },          // M3A (2-2): lever values; the server checks them against peak.js options
  CLAIM_SECRET: { id: isId },
  MACHINE_RUN: { station: isId, machine: isId, x: isLever },      // M3B (1-2): run Machine G/F; x only on the machine that runs first
  ARRIVE: { level: isLevel },                                     // Ekspedisi Berdua: this page has loaded the room's new level
  EMOTE: { e: (v) => Number.isSafeInteger(v) && v >= 0 && v < 6 }, // one of five fixed phrases (no free chat: children), 5 = high five
  PING_AT: { x: isNum, y: isNum },                                // a marker on the map for the partner
  ACT: { id: isId },                                              // Aksi: a lever, a rope, a lantern post or a winch
  PUSH: { d: (v) => v === 1 || v === -1 },                        // pushing the big crate this way
  HIT: { id: isId },                                              // a shot hit a foe or the boss (the page sees it hit)
  SHOT: { d: (v) => v === 1 || v === -1 },                        // a shot fired this way: drawn on the partner's page
  STONE: { id: isId, d: (v) => v === 1 || v === -1 },             // pushing a small stone this way (one player is enough)
};
const REQUIRED = { JOIN: [], MOVE: ['seq', 'x', 'y'], PING: ['id'], HB: [], LEAVE: [], TRANSITION: ['level'], STATION_INPUT: ['station', 'value'], CLAIM_COIN: ['id'], CLAIM_CHECKPOINT: ['id'], RESPAWN: [], STATION_ACT: ['station'], CLAIM_SECRET: ['id'], MACHINE_RUN: ['station', 'machine'],
  ARRIVE: ['level'], EMOTE: ['e'], PING_AT: ['x', 'y'], ACT: ['id'], PUSH: ['d'], HIT: ['id'], SHOT: ['d'], STONE: ['id', 'd'] };
function isNum(v) { return typeof v === 'number' && Number.isFinite(v); }
function isVel(v) { return isNum(v) && Math.abs(v) <= 5000; }   // informational only (relayed for animation), never trusted
function isBool(v) { return typeof v === 'boolean'; }
function isLever(v) { return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 100; }
function isId(v) { return typeof v === 'string' && ID_RE.test(v); }
function isLevel(v) { return typeof v === 'string' && LEVEL_RE.test(v); }

/** Parse and validate one client message. Returns { ok: true, msg } or { ok: false, code, msg }. */
export function parseClientMessage(raw) {
  if (typeof raw !== 'string') return bad('BINARY_NOT_ALLOWED', 'text JSON messages only');
  if (raw.length > LIMITS.maxMessageBytes) return bad('TOO_LARGE', `message over ${LIMITS.maxMessageBytes} bytes`);
  let m;
  try { m = JSON.parse(raw); } catch { return bad('BAD_JSON', 'not valid JSON'); }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return bad('BAD_SHAPE', 'message must be an object');
  if (!C2S.includes(m.t)) return bad('UNKNOWN_TYPE', `unknown type ${String(m.t).slice(0, 20)}`);
  const schema = SCHEMA[m.t];
  for (const k of Object.keys(m)) {
    if (k === 't') continue;
    if (k === 'seat' || k === 'player' || k === 'id' && !['PING', 'CLAIM_COIN', 'CLAIM_CHECKPOINT', 'CLAIM_SECRET', 'ACT', 'HIT', 'STONE'].includes(m.t) || k === 'players')
      return bad('IDENTITY_NOT_ALLOWED', 'the server assigns identity; clients may not name a player');
    if (!(k in schema)) return bad('UNKNOWN_FIELD', `field ${k.slice(0, 20)} not allowed in ${m.t}`);
  }
  for (const k of REQUIRED[m.t]) if (!(k in m)) return bad('MISSING_FIELD', `${m.t} needs ${k}`);
  for (const [k, check] of Object.entries(schema)) if (k in m && !check(m[k])) return bad('BAD_FIELD', `${m.t}.${k} invalid`);
  return { ok: true, msg: m };
}
function bad(code, msg) { return { ok: false, code, msg }; }

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x <= ARENA.w - ARENA.size && y <= ARENA.h - ARENA.size;
}
/** Is a move from (px,py) to (x,y) after dtSec plausible? */
export function plausibleStep(px, py, x, y, dtSec) {
  const allowed = LIMITS.maxSpeed * Math.min(LIMITS.maxDtSec, Math.max(dtSec, LIMITS.minDtSec)) + LIMITS.slackPx;
  return Math.hypot(x - px, y - py) <= allowed;
}
export const SPAWN = { 1: { x: 120, y: 209 }, 2: { x: 648, y: 209 } };
