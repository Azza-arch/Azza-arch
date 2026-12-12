// C1 Worker entry: serves the static test page (assets), creates room codes, and routes each room's
// WebSocket to exactly one Durable Object (idFromName(roomCode)).
import { Room, previewEnded } from './room.js';
import { ROOM_RE } from './protocol.js';
import { Stats, statsStub, sendWeekly } from './stats.js';
export { Room, Stats };

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRoomCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(b, (v) => ALPHABET[v % ALPHABET.length]).join('');
}
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...extra } });
// Production hardening (public preview):
// - ALLOWED_ORIGINS (comma list, e.g. "https://haziqbuilds.com"): only pages from these origins may create rooms or
//   open room sockets (browsers always send Origin on cross-origin fetches and WebSocket upgrades). Unset = allow all
//   (local development / tests).
// - Debug endpoints exist only when DEBUG_ENDPOINTS = "1" AND the request is addressed to localhost/127.0.0.1, so they
//   can never answer on a public hostname even if the variable were set by mistake.
const origins = (env) => (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const originOk = (request, env) => { const list = origins(env); return !list.length || list.includes(request.headers.get('Origin') || ''); };
const cors = (request, env) => (origins(env).length ? { 'access-control-allow-origin': request.headers.get('Origin'), vary: 'Origin' } : { 'access-control-allow-origin': '*' });
const debugAllowed = (url, env) => env.DEBUG_ENDPOINTS === '1' && ['127.0.0.1', 'localhost'].includes(url.hostname);
// Per-IP rate limits (Workers Rate Limiting bindings ROOM_CREATE_LIMITER / SOCKET_LIMITER, if configured): across ALL
// rooms, so one client cannot flood room creation or open sockets to many room codes. Absent bindings = no limit (tests).
async function limited(limiter, request) {
  if (!limiter) return false;
  const { success } = await limiter.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
  return !success;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/status') {   // public-preview status for the co-op pages (no state, no rooms touched)
      if (!originOk(request, env)) return json({ error: 'ORIGIN_NOT_ALLOWED' }, 403);
      return json({ open: !previewEnded(env), endsAt: env.PREVIEW_ENDS_AT || null }, 200, cors(request, env));
    }
    if (url.pathname === '/api/new-room') {
      if (!originOk(request, env)) return json({ error: 'ORIGIN_NOT_ALLOWED' }, 403);
      if (previewEnded(env)) return json({ error: 'PREVIEW_ENDED', endsAt: env.PREVIEW_ENDS_AT }, 410, cors(request, env));
      if (await limited(env.ROOM_CREATE_LIMITER, request)) return json({ error: 'RATE_LIMITED' }, 429, cors(request, env));
      return json({ room: newRoomCode() }, 200, cors(request, env));
    }
    if (url.pathname === '/ws') {
      if (!originOk(request, env)) return json({ error: 'ORIGIN_NOT_ALLOWED' }, 403);
      if (previewEnded(env)) return json({ error: 'PREVIEW_ENDED' }, 410);
      if (await limited(env.SOCKET_LIMITER, request)) return json({ error: 'RATE_LIMITED' }, 429);
      const room = (url.searchParams.get('room') || '').toUpperCase();
      if (!ROOM_RE.test(room)) return json({ error: 'BAD_ROOM_CODE' }, 400);
      if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'EXPECTED_WEBSOCKET' }, 426);
      return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
    }
    if (url.pathname === '/api/debug/place' && debugAllowed(url, env)) {   // M1 tests only: server-side "teleport" of a seat
      const room = (url.searchParams.get('room') || '').toUpperCase();
      if (!ROOM_RE.test(room)) return json({ error: 'BAD_ROOM_CODE' }, 400);
      return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(new Request('https://room/debug-place' + url.search));
    }
    if (url.pathname === '/api/debug/room' && debugAllowed(url, env)) {
      const room = (url.searchParams.get('room') || '').toUpperCase();
      if (!ROOM_RE.test(room)) return json({ error: 'BAD_ROOM_CODE' }, 400);
      return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(new Request('https://room/debug'));
    }
    if (url.pathname === '/api/debug/stats' && debugAllowed(url, env)) {   // tests: this week's counts, or ?send=1 runs the weekly report
      if (url.searchParams.get('send')) return json(await sendWeekly(env, Number(url.searchParams.get('now')) || Date.now()));
      const stub = statsStub(env);
      return json({ total: await stub.total() });
    }
    return json({ error: 'NOT_FOUND' }, 404);   // (local dev: static files are served by the assets layer before this)
  },
  // Cron trigger (wrangler.jsonc): every Monday morning, last week's player counts go to Telegram.
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(sendWeekly(env, controller.scheduledTime).then((r) => console.log('weekly report', r.sent ? 'sent' : r.reason || r.status)));
  },
};
