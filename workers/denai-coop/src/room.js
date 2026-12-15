// C1/N1 Room Durable Object: the single authority for one room (max 2 seats).
// Uses the WebSocket Hibernation API (ctx.acceptWebSocket), so in-memory fields can be lost when the object
// hibernates; everything needed to recover (seats, tokens, phase, last accepted positions) is kept in ctx.storage,
// and per-socket liveness is mirrored in the socket attachment.
//
// N1 additions:
//  N1-A heartbeat: every socket has a "last valid activity" time; one alarm sweeps sockets silent for longer than
//       HEARTBEAT_TIMEOUT_MS, closes them (4002) and treats the seat as dropped. Expired sockets are marked, so any
//       message they still deliver is refused (CONNECTION_EXPIRED) and cannot touch room state.
//  N1-B phase + transitions: the room has a phase {level, run, started}. TRANSITION moves the room to a new level
//       (one run per request, duplicates are idempotent), seats enter a "transitioning" window
//       (TRANSITION_GRACE_MS) in which their socket may close without losing the seat. A level starts (LEVEL_START)
//       only when both seats have joined it. Rooms are created only with JOIN {create:true}.
//  N1-C platformer validation via movement.js, with a correction epoch so one violation causes one correction.
import { DurableObject } from 'cloudflare:workers';
import { ARENA, LIMITS, PROTOCOL_VERSION, parseClientMessage, inBounds, plausibleStep } from './protocol.js';
import { LEVELS, DEFAULT_LEVEL, levelSpawn } from './levels.js';
import { createMover, validatePlatformerMove, validationTime } from './movement.js';
import { doneCount } from './pulau.js';
import { statsStub } from './stats.js';
// M3A: every co-op level supplies L.rules (coop.js / coop22.js) with one interface; the room only calls that.
const HB_REQUEST = '{"t":"HB"}', HB_RESPONSE = '{"t":"HB_ACK"}';   // exact strings (auto-response)
// PREVIEW_ENDS_AT (ISO date): public-preview expiry, enforced by this object and the Worker; unset = no expiry.
export const previewEnded = (env, now = Date.now()) => !!env.PREVIEW_ENDS_AT && now >= Date.parse(env.PREVIEW_ENDS_AT);
const GAME_ACTIONS = ['STATION_INPUT', 'STATION_ACT', 'MACHINE_RUN', 'CLAIM_COIN', 'CLAIM_CHECKPOINT', 'CLAIM_SECRET', 'RESPAWN', 'ACT', 'PUSH', 'HIT', 'STONE'];
const SIGNAL_GAP_MS = 400;          // Ekspedisi Berdua: emotes and map pings, at most about two a second per player
const rulesOf = (level) => (level && LEVELS[level]?.rules) || null;
// ENABLED_LEVELS (comma list): production exposes only the released levels (hub, 1-2, 2-2); unset = all (tests).
const levelOk = (env, level) => !!LEVELS[level] && (!env.ENABLED_LEVELS || env.ENABLED_LEVELS.split(',').map((s) => s.trim()).includes(level));

const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
const num = (v, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Number(v));
const CLIENT_PING_MS = 1000;        // the client heartbeat interval (C1 client already pinged at 1 Hz)
const FLOOD_DROPS = 150;            // dropped (rate-limited) messages within FLOOD_WINDOW_MS before the socket is closed
const FLOOD_WINDOW_MS = 5000;

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.grace = num(env.GRACE_MS, 8000);
    this.ttl = num(env.EMPTY_ROOM_TTL_MS, 15000);
    this.hbTimeout = num(env.HEARTBEAT_TIMEOUT_MS, 5000);
    this.transitionGrace = num(env.TRANSITION_GRACE_MS, 30000);
    this.rate = new Map();          // ws -> token bucket (in memory only; resets after hibernation)
    this.seen = new Map();          // ws -> server ms of last VALID message (also mirrored in the attachment, ≤1 s stale)
    this.lastMoveAt = new Map();    // seat -> server ms of last accepted move (top-down C1 check)
    this.movers = new Map();        // seat -> platformer validator state (rebuilt from the seat when missing)
    this.lastAttempt = new Map();   // seat -> ms of last judged station answer (M1)
    this.lastRespawn = new Map();   // seat -> ms of last respawn (M1)
    this.lastShot = new Map();      // seat -> ms of the last SHOT relayed
    this.lastSignal = new Map();    // seat -> ms of last emote / ping (Ekspedisi Berdua)
    this.votes = {};                // seat -> level the player chose next (Ekspedisi Berdua: both must choose the same)
    this.stats = { accepted: 0, rejected: {}, stale: 0, preCorrection: 0, heartbeatTimeouts: 0, transitions: 0,
      duplicateTransitions: 0, levelStarts: 0, expiredMessages: 0, floodClosed: 0, wsMessages: 0, flags: {} };
    this.posFlushMs = num(env.POSITION_FLUSH_MS, 1000);
    // Heartbeat without waking the object: the runtime itself answers the client's exact ping string while the object
    // hibernates; getWebSocketAutoResponseTimestamp() then tells the heartbeat sweep when each socket last pinged.
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(HB_REQUEST, HB_RESPONSE)); } catch {}
    ctx.blockConcurrencyWhile(async () => {
      this.seats = (await ctx.storage.get('seats')) || { 1: null, 2: null };
      this.rev = (await ctx.storage.get('rev')) || 0;
      this.emptySince = (await ctx.storage.get('emptySince')) ?? null;
      this.phase = (await ctx.storage.get('phase')) || null;
      this.game = (await ctx.storage.get('game')) || null;   // M1 co-op gameplay state for the current run
      this.history = (await ctx.storage.get('history')) || {}; // M3A: completions per co-op level (replay variant)
      this.counted = (await ctx.storage.get('counted')) || []; // seat tokens already counted as players (src/stats.js)
      this.storedEmptySince = this.emptySince;
      this.dirtyPos = false;
      // Rooms stored by the C1 version have seats but no phase: treat them as an existing lobby room.
      if (!this.phase && [1, 2].some((s) => this.seats[s])) this.phase = { level: DEFAULT_LEVEL, run: 1, started: true };
      for (const s of [1, 2]) if (this.seats[s] && this.seats[s].level === undefined) Object.assign(this.seats[s], { level: this.phase.level, arrived: true, transitionUntil: null, epoch: 0 });
      // Recovery after a crash/restart: seats stored as "connected" but no live socket means the close events were
      // never delivered. Treat them as dropped now, so the grace and cleanup timers apply (no permanent leak).
      if (ctx.getWebSockets().length === 0 && [1, 2].some((s) => this.seats[s]?.connected)) {
        for (const s of [1, 2]) if (this.seats[s]?.connected) { this.seats[s].connected = false; this.seats[s].droppedAt = Date.now(); }
        this.recovered = true;
        await this.persist();
        await this.scheduleAlarm();
      }
    });
  }

  // ───── HTTP: WebSocket upgrade and local debug view ─────
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/debug-place') {   // M1 tests only (behind DEBUG_ENDPOINTS in the worker)
      const seat = Number(url.searchParams.get('seat')), x = Number(url.searchParams.get('x')), y = Number(url.searchParams.get('y'));
      if (!this.seats[seat] || !Number.isFinite(x) || !Number.isFinite(y)) return Response.json({ ok: false }, { status: 400 });
      await this.placeSeat(seat, { x, y }, 'debug');
      return Response.json({ ok: true, seat, x, y });
    }
    if (url.pathname === '/debug') {
      const stored = await this.ctx.storage.get('seats'), now = Date.now();
      const live = this.liveSockets();
      return Response.json({ exists: !!stored, seats: this.publicSeats(), stored: !!stored, rev: this.rev, phase: this.phaseState(),
        sockets: live.length, rawSockets: this.ctx.getWebSockets().length,
        socketDetail: live.map((ws) => { const a = ws.deserializeAttachment() || {}; return { seat: a.seat ?? null, idleMs: now - this.lastSeen(ws, a) }; }),
        seatDetail: [1, 2].map((s) => this.seats[s] && { seat: s, level: this.seats[s].level, arrived: this.seats[s].arrived, connected: this.seats[s].connected,
          epoch: this.seats[s].epoch || 0, transitionLeftMs: this.seats[s].transitionUntil ? this.seats[s].transitionUntil - now : null,
          droppedForMs: this.seats[s].droppedAt ? now - this.seats[s].droppedAt : null }),
        game: this.publicGameState(), history: this.history,
        misiAnswers: this.game?.misi ? Object.fromEntries(Object.entries(this.game.misi.stations).map(([k, s]) => [k, s.ans])) : null,   // local tests only config: { graceMs: this.grace, ttlMs: this.ttl, heartbeatTimeoutMs: this.hbTimeout, transitionGraceMs: this.transitionGrace },
        stats: this.stats, alarm: await this.ctx.storage.getAlarm() });
    }
    const pair = new WebSocketPair(), now = Date.now();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ seat: null, seenAt: now });
    this.seen.set(pair[1], now);
    await this.scheduleAlarm();               // an opened-but-silent socket is also subject to the heartbeat timeout
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  // ───── messages ─────
  async webSocketMessage(ws, raw) {
    this.stats.wsMessages++;
    const att = ws.deserializeAttachment() || {};
    if (raw === HB_REQUEST) { this.markSeen(ws, att); return this.send(ws, JSON.parse(HB_RESPONSE)); }   // only if auto-response is unavailable
    if (att.closing) {   // expired / replaced / left: nothing it sends may change room state
      this.stats.expiredMessages++;
      return this.reject(ws, att.expired ? 'CONNECTION_EXPIRED' : 'CONNECTION_CLOSED', 'this connection is no longer valid; reconnect');
    }
    if (!this.allowRate(ws, att)) return;
    const p = parseClientMessage(raw);
    if (!p.ok) return this.reject(ws, p.code, p.msg);
    this.markSeen(ws, att);                      // only VALID messages count as activity
    const m = p.msg;
    if (m.t === 'PING') return this.send(ws, { t: 'PONG', id: m.id, serverTime: Date.now() });
    if (m.t === 'JOIN') return this.onJoin(ws, att, m);
    if (!att.seat) return this.reject(ws, 'NOT_JOINED', 'send JOIN first');
    if (m.t === 'MOVE') return this.onMove(ws, att.seat, m);
    if (m.t === 'LEAVE') return this.onLeave(ws, att.seat);
    if (m.t === 'TRANSITION') return this.onTransition(ws, att.seat, m);
    if (m.t === 'ARRIVE') return this.onArrive(ws, att.seat, m);
    if (m.t === 'EMOTE' || m.t === 'PING_AT') return this.onSignal(ws, att.seat, m);
    if (m.t === 'SHOT') return this.onShot(ws, att.seat, m);
    if (GAME_ACTIONS.includes(m.t)) return this.onGameAction(ws, att.seat, m);
  }

  // ───── M1: co-op gameplay authority. Every action is judged on the seat's last ACCEPTED position. ─────
  async onGameAction(ws, seat, m) {
    const s = this.seats[seat], L = LEVELS[this.phase.level], now = Date.now();
    const R = L.rules;
    if (!R || !this.game) return this.reject(ws, 'NO_GAME', 'this level has no co-op gameplay');
    if (!s.arrived) return this.reject(ws, 'NOT_IN_LEVEL', 'not in the current level');
    if (!this.phase.started) return this.reject(ws, 'LEVEL_NOT_STARTED', 'waiting for both players');
    if (this.game.completed) return this.reject(ws, 'LEVEL_COMPLETE', 'the level is already complete');
    const pos = { x: s.x, y: s.y };
    if (m.t === 'RESPAWN') {
      if (now - (this.lastRespawn.get(seat) ?? 0) < 1000) return this.reject(ws, 'TOO_FAST', 'respawn at most once per second');
      this.lastRespawn.set(seat, now);
      const dr = R.onRespawn ? R.onRespawn(this.game, seat, this.seats, now) : null;   // Ekspedisi Berdua: a carried key drops
      if (dr && dr.changed) { this.rev++; for (const e of dr.events) this.broadcast(e); this.broadcast({ t: 'WORLD', game: R.publicGame(this.game), rev: this.rev }); this.dirtyGame = true; }
      return this.placeSeat(seat, R.respawnPoint(this.game, seat, this.seats, !!m.home), m.home ? 'home' : 'respawn');
    }
    const r = R.act(this.game, seat, pos, m, now, this.lastAttempt.get(seat), this.seats);
    if (r.ok && (m.t === 'STATION_INPUT' || m.t === 'STATION_ACT' || m.t === 'MACHINE_RUN')) this.lastAttempt.set(seat, now);
    if (!r.ok) return this.reject(ws, r.code, r.msg);
    if (!r.event) return;                         // accepted, nothing changed (one player pushing the crate alone)
    this.rev++;
    if (r.event.t === 'CRATE' || r.event.t === 'DIAL' || (r.event.t === 'STONE' && !r.event.sunk)) {   // frequent: saved with positions
      this.broadcast(r.event);
      if (r.event.t === 'STONE' || r.event.t === 'DIAL') this.broadcast({ t: 'WORLD', game: R.publicGame(this.game), rev: this.rev });   // a stone may press a plate
      this.dirtyGame = true; this.dirtyPos = true; this.schedulePosFlush(); return;
    }
    await this.persist();
    this.broadcast(r.event);
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
    await this.maybeComplete();
  }
  async placeSeat(seat, p, reason) {   // the only way a position changes without a validated MOVE (respawn, test placement)
    const s = this.seats[seat];
    Object.assign(s, { x: p.x, y: p.y, gx: p.x, gy: p.y, air: false });
    s.epoch = (s.epoch || 0) + 1; this.movers.delete(seat); this.rev++;
    await this.persist();
    this.broadcast({ t: 'PLAYER_RESPAWNED', seat, x: p.x, y: p.y, epoch: s.epoch, reason, rev: this.rev });
  }
  async maybeComplete() {
    const R = rulesOf(this.phase.level);
    if (!this.game || !R || !this.phase.started) return;
    if (!R.isComplete(this.game, [this.seats[1], this.seats[2]])) return;
    this.game.completed = true; this.rev++;
    this.history[R.historyKey] = (this.history[R.historyKey] || 0) + 1;
    await this.persist();
    this.tally({ ['done:' + this.phase.level]: 1 });
    this.broadcast({ t: 'LEVEL_COMPLETE', level: this.phase.level, run: this.phase.run, coins: Object.keys(this.game.coins || this.game.gems || this.game.relics || {}).length });
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
  }

  async onJoin(ws, att, m) {
    if (att.seat) return this.reject(ws, 'ALREADY_JOINED', `already seat ${att.seat}`);
    if (previewEnded(this.env)) return this.refuse(ws, 'PREVIEW_ENDED', 'the DENAI Co-op public preview has ended', 4009);
    if (m.v !== undefined && m.v !== PROTOCOL_VERSION) return this.refuse(ws, 'VERSION_MISMATCH', `server speaks protocol ${PROTOCOL_VERSION}`, 4005);
    const level = m.level ?? DEFAULT_LEVEL;
    if (!levelOk(this.env, level)) return this.refuse(ws, 'UNKNOWN_LEVEL', `no level ${level}`, 4007);
    let seat = null, rejoined = false;
    if (m.token) for (const s of [1, 2]) if (this.seats[s]?.token === m.token) { seat = s; rejoined = true; }
    // Duplicate-room prevention: only a lobby "create" may bring a room into existence, and a create never takes
    // over an existing room (the creator must pick a new code). Every later page JOINs, it never creates.
    if (!this.phase && !m.create) return this.refuse(ws, 'ROOM_NOT_FOUND', 'no such room (it may have expired)', 4004);
    if (this.phase && m.create && !rejoined) return this.refuse(ws, 'ROOM_EXISTS', 'this room code is already in use', 4006);
    if (!this.phase) { this.phase = { level, run: 1, started: false }; this.rev = 0; this.game = this.newGame(level, 1); }
    if (rejoined) {   // replace any older socket still attached to this seat (e.g. a half-open connection or old page)
      for (const other of this.ctx.getWebSockets()) {
        if (other !== ws && other.deserializeAttachment()?.seat === seat) {
          other.serializeAttachment({ seat: null, replaced: true, closing: true });
          this.seen.delete(other);
          try { other.close(4001, 'replaced by a newer connection'); } catch {}
        }
      }
    } else {
      seat = [1, 2].find((s) => !this.seats[s]);
      if (!seat) return this.refuse(ws, 'ROOM_FULL', 'this room already has two players', 4000);
      this.seats[seat] = { token: hex(16), ...levelSpawn(this.phase.level, seat), seq: 0, connected: true, droppedAt: null,
        level, arrived: false, transitionUntil: null, epoch: 0, air: false };
      this.movers.delete(seat); this.lastMoveAt.delete(seat);
    }
    const s = this.seats[seat], now = Date.now();
    s.connected = true; s.droppedAt = null; s.level = level; if (m.look) s.look = m.look; if (m.done !== undefined) s.done = Math.max(s.done || 0, m.done);
    s.arrived = level === this.phase.level;
    if (s.arrived) {
      s.transitionUntil = null;
      // Reconnect mid-jump must not grant a fresh jump from the air: restore the last grounded accepted position.
      if (s.air && s.gx !== undefined) { s.x = s.gx; s.y = s.gy; s.air = false; this.movers.delete(seat); }
    }
    ws.serializeAttachment({ seat, seenAt: now });
    this.lastMoveAt.set(seat, now);
    await this.persist();
    const L = LEVELS[this.phase.level];
    this.send(ws, { t: 'WELCOME', seat, token: s.token, rejoined, protocol: PROTOCOL_VERSION,
      arena: L.mode === 'topdown' ? ARENA : { ...L.world, size: 0 }, level: this.phase.level, mode: L.mode, epoch: s.epoch || 0,
      limits: { maxSpeed: LIMITS.maxSpeed, maxMsgsPerSec: LIMITS.maxMsgsPerSec },
      graceMs: this.grace, transitionGraceMs: this.transitionGrace, heartbeat: { intervalMs: CLIENT_PING_MS, timeoutMs: this.hbTimeout },
      state: this.roomState() });
    this.broadcast({ t: 'PLAYER_JOINED', seat, rejoined, arrived: s.arrived }, ws);
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
    if (!s.arrived) this.send(ws, { t: 'GO', level: this.phase.level, run: this.phase.run, reason: 'wrong-level' });
    await this.maybeStartLevel();
    await this.scheduleAlarm();
  }

  onMove(ws, seat, m) {
    const s = this.seats[seat];
    if (!s) return this.reject(ws, 'NOT_JOINED', 'seat no longer held');
    if (!s.arrived) return this.reject(ws, 'NOT_IN_LEVEL', `the room is in ${this.phase.level}; move there first`);
    if (m.e !== undefined && m.e < (s.epoch || 0)) { this.stats.preCorrection++; return; }   // sent before the client saw a correction
    if (m.seq <= s.seq) { this.stats.stale++; return; }               // stale or duplicate: dropped silently, counted
    const L = LEVELS[this.phase.level], now = Date.now();
    if (L.mode === 'topdown') {   // C1 behaviour, unchanged
      if (!inBounds(m.x, m.y)) return this.correct(ws, seat, 'OUT_OF_BOUNDS', 'position outside the arena');
      const dt = (now - (this.lastMoveAt.get(seat) ?? now)) / 1000;
      if (!plausibleStep(s.x, s.y, m.x, m.y, dt)) return this.correct(ws, seat, 'MOVE_TOO_FAR', 'step exceeds the speed limit');
      this.lastMoveAt.set(seat, now);
    } else {
      const mv0 = this.mover(seat, now), { clock, vt } = validationTime(mv0.clock, now, m.ms);   // M3A: client physics time, clamped
      const r = validatePlatformerMove(mv0, m, vt, L.rules && this.game ? { ...L, map: L.rules.mapFor(this.game, this.seats, seat) } : L, L.motion);
      r.mover.clock = clock; this.movers.set(seat, r.mover);
      for (const f of Object.keys(r.flags)) if (f !== 'ladder') this.stats.flags[f] = (this.stats.flags[f] || 0) + 1;
      if (!r.ok) return this.correct(ws, seat, r.code, r.detail);
      s.air = !r.grounded; if (r.grounded) { s.gx = m.x; s.gy = m.y; }
    }
    s.x = m.x; s.y = m.y; s.seq = m.seq; this.rev++; this.stats.accepted++;
    const out = { t: 'PLAYER_MOVED', seat, x: s.x, y: s.y, seq: s.seq, rev: this.rev };
    for (const k of ['vx', 'vy', 'grounded', 'climbing']) if (m[k] !== undefined) out[k] = m[k];   // relayed for animation only
    this.broadcast(out, ws);
    this.dirtyPos = true; this.schedulePosFlush();
    if (L.rules?.onMove && this.game && this.phase.started && !this.game.completed) {   // Ekspedisi Berdua: plates, gates, the seesaw
      const w = L.rules.onMove(this.game, seat, this.seats, now);
      for (const b of w.boosts) {
        const mv = this.mover(b.seat, now); mv.boost = { px: b.px, until: now + b.ms };
        if (b.hold) { const q = this.seats[b.seat]; Object.assign(mv, { refY: q.y, airSince: null, airDx: 0 }); }   // held by the rope, like a ladder
      }
      for (const e of w.events) this.broadcast(e);
      if (w.changed) { this.rev++; this.broadcast({ t: 'WORLD', game: L.rules.publicGame(this.game), rev: this.rev }); this.dirtyGame = true; }
    }
    if (L.rules && this.game && !this.game.completed && L.rules.anySolved(this.game)) this.maybeComplete().catch(() => {});
  }

  // Ekspedisi Berdua: the page has loaded the room's new level (one page, no reload between levels).
  async onArrive(ws, seat, m) {
    const s = this.seats[seat];
    if (!s) return this.reject(ws, 'NOT_JOINED', 'seat no longer held');
    if (m.level !== this.phase.level) return this.send(ws, { t: 'GO', level: this.phase.level, run: this.phase.run, reason: 'wrong-level' });
    if (!s.arrived) {
      Object.assign(s, { arrived: true, level: m.level, transitionUntil: null, air: false, gx: s.x, gy: s.y });
      this.movers.delete(seat); this.lastMoveAt.set(seat, Date.now());
      await this.persist();
    }
    this.send(ws, { t: 'ARRIVED', level: m.level, x: s.x, y: s.y, epoch: s.epoch || 0, state: this.roomState() });
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
    await this.maybeStartLevel();
    await this.scheduleAlarm();
  }
  // Ekspedisi Berdua: five fixed phrases and map pings for the partner (no free text: players are children).
  onSignal(ws, seat, m) {
    const s = this.seats[seat], now = Date.now();
    if (!s?.arrived) return;
    if (now - (this.lastSignal.get(seat) ?? 0) < SIGNAL_GAP_MS) return this.count('SIGNAL_TOO_FAST');
    this.lastSignal.set(seat, now);
    if (m.t === 'EMOTE') this.broadcast({ t: 'EMOTE', seat, e: m.e }, ws);
    else { const W = LEVELS[this.phase.level].world; this.broadcast({ t: 'PING', seat, x: Math.max(0, Math.min(W.w, m.x)), y: Math.max(W.top ?? -2000, Math.min(W.h, m.y)) }, ws); }
  }

  // A shot is only drawn on the partner's page; whether it hit anything is a HIT, judged by the rules.
  onShot(ws, seat, m) {
    const s = this.seats[seat], now = Date.now();
    if (!s?.arrived) return;
    if (now - (this.lastShot.get(seat) ?? 0) < 120) return this.count('SHOT_TOO_FAST');
    this.lastShot.set(seat, now);
    this.broadcast({ t: 'SHOT', seat, d: m.d, x: s.x, y: s.y }, ws);
  }

  async onTransition(ws, seat, m) {
    const s = this.seats[seat], ph = this.phase;
    if (!levelOk(this.env, m.level)) return this.reject(ws, 'UNKNOWN_LEVEL', `no level ${m.level}`);
    if (!ph.started) {
      // Both players pressed at nearly the same time: the first request already moved the room. Idempotent.
      if (m.level === ph.level && ph.from !== undefined) { this.stats.duplicateTransitions++; return this.send(ws, { t: 'GO', level: ph.level, run: ph.run, reason: 'duplicate' }); }
      return this.reject(ws, 'TRANSITION_NOT_ALLOWED', 'both players must be in the current level first');
    }
    if (!s.arrived) return this.reject(ws, 'NOT_IN_LEVEL', 'not in the current level');
    const cur = LEVELS[ph.level], again = !!(cur.again && this.game?.completed && m.level === ph.level);   // Misi Berdua: play the mission again
    if (m.level === ph.level && !again) return this.reject(ws, 'ALREADY_IN_LEVEL', `already in ${m.level}`);
    if (cur.doors) {   // M3A hub: a level is entered only through its unlocked door, with BOTH players at it
      const door = cur.doors.find((d) => d.target === m.level);
      if (!door || (cur.doorLocked ? cur.doorLocked(door, doneCount(this.seats, this.history)) : door.locked)) return this.reject(ws, 'DOOR_LOCKED', 'that level is not available');
      const at = (k) => { const q = this.seats[k]; return q && q.connected && q.arrived && Math.abs(q.x - door.x) <= cur.doorReach + 12 && Math.abs(q.y - door.feet) <= 12; };
      if (!at(1) || !at(2)) return this.reject(ws, 'DOOR_NEEDS_BOTH', 'both players must stand at the door');
    } else if (cur.vote) {   // Ekspedisi Berdua: back to the island any time, the next level once finished; both players choose
      const okTarget = m.level === 'pulau' || again || (this.game?.completed && m.level === cur.next);
      if (!okTarget) return this.reject(ws, this.game?.completed ? 'TRANSITION_NOT_ALLOWED' : 'LEVEL_NOT_COMPLETE', 'not a way out of this level');
      this.votes[seat] = m.level;
      if (this.votes[seat === 1 ? 2 : 1] !== m.level) { this.broadcast({ t: 'VOTE', seat, level: m.level }); return; }
    } else if (cur.rules && !this.game?.completed) return this.reject(ws, 'LEVEL_NOT_COMPLETE', 'finish the level together before leaving');
    this.votes = {};
    const now = Date.now();
    this.phase = { level: m.level, run: ph.run + 1, started: false, from: ph.level, at: now };
    this.game = this.newGame(m.level, this.phase.run);
    for (const k of [1, 2]) {
      const st = this.seats[k]; if (!st) continue;
      Object.assign(st, levelSpawn(m.level, k), { arrived: false, transitionUntil: now + this.transitionGrace, air: false });
      st.gx = st.x; st.gy = st.y;
      this.movers.delete(k); this.lastMoveAt.delete(k);
    }
    this.stats.transitions++; this.rev++;
    await this.persist();
    this.broadcast({ t: 'GO', level: m.level, run: this.phase.run, by: seat, transitionGraceMs: this.transitionGrace });
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
    await this.scheduleAlarm();
  }

  async maybeStartLevel() {
    if (!this.phase || this.phase.started) return;
    if (![1, 2].every((k) => this.seats[k]?.connected && this.seats[k].arrived)) return;
    this.phase.started = true; this.stats.levelStarts++;
    await this.persist();
    await this.countStart();
    this.broadcast({ t: 'LEVEL_START', level: this.phase.level, run: this.phase.run });
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
  }

  async onLeave(ws, seat) {
    this.seats[seat] = null; this.lastMoveAt.delete(seat); this.movers.delete(seat);
    ws.serializeAttachment({ seat: null, left: true, closing: true });
    this.seen.delete(ws);
    await this.persist();
    this.broadcast({ t: 'PLAYER_LEFT', seat, reason: 'leave' }, ws);
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() }, ws);
    try { ws.close(1000, 'left'); } catch {}
    await this.scheduleAlarm();
  }

  async webSocketClose(ws) { await this.onDrop(ws, 'close'); }
  async webSocketError(ws) { await this.onDrop(ws, 'error'); }
  async onDrop(ws, cause) {
    const att = ws.deserializeAttachment() || {};
    this.rate.delete(ws); this.seen.delete(ws);
    if (!att.seat) return;                              // never joined, left, replaced or already expired
    ws.serializeAttachment({ ...att, seat: null, closing: true });
    await this.seatDropped(att.seat, ws, cause);
  }
  async seatDropped(seat, ws, cause) {
    const s = this.seats[seat];
    if (!s) return;
    const stillOpen = this.liveSockets().some((o) => o !== ws && o.deserializeAttachment()?.seat === seat);
    if (stillOpen) return;
    const now = Date.now();
    s.connected = false; s.droppedAt = now;
    await this.persist();
    const transit = !s.arrived && s.transitionUntil > now;
    this.broadcast({ t: 'PLAYER_LEFT', seat, reason: transit ? 'transition' : 'disconnect', cause,
      graceMs: transit ? s.transitionUntil - now : this.grace }, ws);
    this.broadcast({ t: 'ROOM_STATE', ...this.roomState() }, ws);
    await this.scheduleAlarm();
  }
  async expireSocket(ws, att, cause) {
    this.stats.heartbeatTimeouts++;
    ws.serializeAttachment({ ...att, seat: null, closing: true, expired: true });
    this.seen.delete(ws); this.rate.delete(ws);
    try { ws.close(4002, 'heartbeat timeout'); } catch {}
    if (att.seat) await this.seatDropped(att.seat, ws, cause);
  }

  // ───── timers: heartbeat sweep, seat grace / transition expiry and empty-room cleanup (one alarm) ─────
  seatDeadline(k) {
    const s = this.seats[k];
    if (!s) return null;
    if (!s.arrived && s.transitionUntil) return s.transitionUntil;   // must arrive in the new level by then
    if (!s.connected) return s.droppedAt + this.grace;
    return null;
  }
  cleanupAt() {
    return Math.max((this.emptySince ?? Date.now()) + this.ttl, ...[1, 2].map((k) => this.seatDeadline(k) ?? 0));
  }
  async scheduleAlarm() {
    const now = Date.now(), d = [];
    for (const ws of this.liveSockets()) d.push(this.lastSeen(ws, ws.deserializeAttachment() || {}) + this.hbTimeout);
    for (const k of [1, 2]) { const dl = this.seatDeadline(k); if (dl !== null) d.push(dl); }
    if (this.phase) {
      if (!this.anyConnected()) { this.emptySince ??= now; d.push(this.cleanupAt()); } else this.emptySince = null;
      if (this.emptySince !== this.storedEmptySince) { await this.ctx.storage.put('emptySince', this.emptySince ?? null); this.storedEmptySince = this.emptySince; }
    }
    if (d.length) await this.ctx.storage.setAlarm(Math.max(now + 10, Math.min(...d)));
    else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    const now = Date.now();
    let changed = false;
    if (previewEnded(this.env, now)) {   // preview over: close every socket now and let the room be cleaned up
      for (const ws of this.liveSockets()) { ws.serializeAttachment({ seat: null, closing: true }); try { ws.close(4009, 'preview ended'); } catch {} }
      for (const k of [1, 2]) if (this.seats[k]) { this.seats[k].connected = false; this.seats[k].droppedAt = now - this.grace; this.seats[k].transitionUntil = null; this.seats[k].arrived = true; }
      this.emptySince = now - this.ttl;
    }
    for (const ws of this.liveSockets()) {           // N1-A: silent connections
      const att = ws.deserializeAttachment() || {};
      if (now >= this.lastSeen(ws, att) + this.hbTimeout) await this.expireSocket(ws, att, 'heartbeat');
    }
    for (const k of [1, 2]) {
      const dl = this.seatDeadline(k);
      if (dl === null || now < dl) continue;
      const transit = !this.seats[k].arrived && !!this.seats[k].transitionUntil;
      for (const ws of this.liveSockets()) if (ws.deserializeAttachment()?.seat === k) {   // still on an old page
        ws.serializeAttachment({ seat: null, closing: true, expired: true });
        try { ws.close(4003, 'transition expired'); } catch {}
      }
      this.seats[k] = null; this.movers.delete(k); this.lastMoveAt.delete(k); changed = true;
      this.broadcast({ t: 'PLAYER_LEFT', seat: k, reason: 'expired', cause: transit ? 'transition' : 'grace' });
      this.broadcast({ t: 'ROOM_STATE', ...this.roomState() });
    }
    if (this.phase && !this.anyConnected() && now >= this.cleanupAt() - 5) {
      for (const ws of this.ctx.getWebSockets()) try { ws.close(1001, 'room expired'); } catch {}
      this.seats = { 1: null, 2: null }; this.rev = 0; this.emptySince = null; this.storedEmptySince = null; this.phase = null; this.game = null; this.history = {}; this.counted = [];
      this.movers.clear(); this.lastMoveAt.clear();
      await this.ctx.storage.deleteAlarm();
      await this.ctx.storage.deleteAll();     // the room is gone: no storage left behind
      return;
    }
    if (changed || this.dirtyPos) await this.persist();   // a plain heartbeat sweep writes nothing
    await this.scheduleAlarm();
  }

  // ───── player counter (anonymous weekly totals, src/stats.js) ─────
  async countStart() {
    const items = { ['start:' + this.phase.level]: 1 };
    const fresh = [1, 2].map((k) => this.seats[k]?.token).filter((t) => t && !this.counted.includes(t));
    if (fresh.length) {
      items.players = fresh.length;
      if (!this.counted.length) items.rooms = 1;
      this.counted = [...this.counted, ...fresh].slice(-8);
      await this.ctx.storage.put('counted', this.counted);
    }
    this.tally(items);
  }
  tally(items) {   // never blocks or breaks the game: a failed count is only logged
    const stub = statsStub(this.env);
    if (stub) stub.add(items).catch((e) => console.log('stats add failed', String(e)));
  }

  // ───── helpers ─────
  liveSockets() { return this.ctx.getWebSockets().filter((ws) => !ws.deserializeAttachment()?.closing); }
  lastSeen(ws, att) {
    let auto = 0; try { auto = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0; } catch {}
    return Math.max(this.seen.get(ws) ?? 0, att.seenAt ?? 0, auto);
  }
  markSeen(ws, att) {
    const now = Date.now();
    this.seen.set(ws, now);
    if (now - (att.seenAt ?? 0) >= 1000) { att.seenAt = now; ws.serializeAttachment(att); }   // hibernation-safe copy
  }
  mover(seat, now) {
    let mv = this.movers.get(seat);
    if (!mv) { const s = this.seats[seat]; mv = createMover({ x: s.x, y: s.y }, now, (this.phase && LEVELS[this.phase.level]?.motion) || undefined); this.movers.set(seat, mv); }
    return mv;
  }
  anyConnected() { return [1, 2].some((s) => this.seats[s]?.connected); }
  seatStatus(k) {
    const s = this.seats[k], now = Date.now();
    if (!s) return 'empty';
    if (s.connected) return s.arrived ? 'active' : 'wrong-level';
    return !s.arrived && s.transitionUntil > now ? 'transitioning' : 'disconnected';
  }
  publicSeats() {
    return [1, 2].map((k) => { const s = this.seats[k]; return s ? { seat: k, x: s.x, y: s.y, seq: s.seq, connected: s.connected, status: this.seatStatus(k), level: s.level, arrived: !!s.arrived, ...(s.look ? { look: s.look } : {}) } : { seat: k, empty: true }; });
  }
  phaseState() {
    if (!this.phase) return null;
    return { level: this.phase.level, run: this.phase.run, started: this.phase.started,
      waitingFor: [1, 2].filter((k) => !this.seats[k] || !this.seats[k].arrived || !this.seats[k].connected) };
  }
  newGame(level, run) { const R = rulesOf(level); return R ? R.createGame(run, { completions: this.history?.[R.historyKey] || 0 }) : null; }
  publicGameState() { const R = this.phase && rulesOf(this.phase.level); return R && this.game ? R.publicGame(this.game) : null; }
  roomState() { const o = { players: this.publicSeats().filter((p) => !p.empty), rev: this.rev, phase: this.phaseState() }; const g = this.publicGameState(); if (g) o.game = g; if (this.phase && LEVELS[this.phase.level]?.pulau) o.done = doneCount(this.seats, this.history); return o; }
  async persist() { this.dirtyPos = false; this.dirtyGame = false; await this.ctx.storage.put({ seats: this.seats, rev: this.rev, emptySince: this.emptySince ?? null, phase: this.phase, game: this.game, history: this.history }); this.storedEmptySince = this.emptySince ?? null; }
  schedulePosFlush() {   // positions: at most one write per POSITION_FLUSH_MS, of the 'seats' key only (rows written are billed)
    if (this.flushTimer) return;
    this.flushTimer = setTimeout(async () => { this.flushTimer = null; if (this.dirtyPos && this.phase) { this.dirtyPos = false; const g = this.dirtyGame; this.dirtyGame = false; await this.ctx.storage.put(g ? { seats: this.seats, game: this.game } : { seats: this.seats }); } }, this.posFlushMs);
  }
  allowRate(ws, att) {
    const now = Date.now(), r = this.rate.get(ws) || { tokens: LIMITS.maxMsgsPerSec, at: now, warned: 0, drops: 0, dropsSince: now };
    r.tokens = Math.min(LIMITS.maxMsgsPerSec, r.tokens + ((now - r.at) / 1000) * LIMITS.maxMsgsPerSec); r.at = now;
    this.rate.set(ws, r);
    if (r.tokens >= 1) { r.tokens -= 1; return true; }
    this.count('RATE_LIMITED');
    if (now - r.dropsSince > FLOOD_WINDOW_MS) { r.drops = 0; r.dropsSince = now; }
    if (++r.drops >= FLOOD_DROPS) {   // sustained flooding: disconnect (the seat keeps its normal grace)
      this.stats.floodClosed++;
      this.send(ws, { t: 'ERROR', code: 'FLOODING', msg: 'too many messages; connection closed' });
      ws.serializeAttachment({ ...att, seat: null, closing: true });
      try { ws.close(4008, 'flooding'); } catch {}
      if (att.seat) this.seatDropped(att.seat, ws, 'flood').catch(() => {});
      return false;
    }
    if (now - r.warned > 1000) { r.warned = now; this.send(ws, { t: 'ERROR', code: 'RATE_LIMITED', msg: `over ${LIMITS.maxMsgsPerSec} messages/s` }); }
    return false;
  }
  count(code) { this.stats.rejected[code] = (this.stats.rejected[code] || 0) + 1; }
  reject(ws, code, msg) { this.count(code); this.send(ws, { t: 'ERROR', code, msg }); }
  refuse(ws, code, msg, closeCode) {   // reject and close a socket that has no seat
    this.reject(ws, code, msg);
    ws.serializeAttachment({ seat: null, closing: true });
    this.seen.delete(ws);
    try { ws.close(closeCode, code.toLowerCase().replace(/_/g, ' ')); } catch {}
  }
  correct(ws, seat, code, msg) {   // reject, tell the sender its authoritative position, and open a new epoch
    this.reject(ws, code, msg);
    const s = this.seats[seat];
    s.epoch = (s.epoch || 0) + 1;
    // Platformer: never correct to a mid-air point. Its airtime may already be used up, so every following move
    // would be rejected again (a correction cascade). Return to the last grounded accepted position with a fresh
    // validator state (same rule as reconnecting mid-jump).
    if (this.phase && LEVELS[this.phase.level].mode === 'platformer') {
      if (s.air && s.gx !== undefined) { s.x = s.gx; s.y = s.gy; s.air = false; this.rev++; }
      this.movers.delete(seat);
      this.broadcast({ t: 'PLAYER_MOVED', seat, x: s.x, y: s.y, seq: s.seq, rev: this.rev }, ws);
    }
    this.dirtyPos = true; this.schedulePosFlush();
    this.send(ws, { t: 'PLAYER_MOVED', seat, x: s.x, y: s.y, seq: s.seq, rev: this.rev, correction: true, epoch: s.epoch });
  }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  broadcast(o, except) {
    const data = JSON.stringify(o);
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (ws === except || !a?.seat || a.closing) continue;
      try { ws.send(data); } catch {}
    }
  }
}
