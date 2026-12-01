// TEST-ONLY protocol client for the N1 end-to-end tests (Node 22 built-in WebSocket; no dependency).
// Behaves like a well-behaved game client: JOIN with token/level, 1 Hz PING heartbeat, ordered partner view,
// snap + epoch on correction, optional watchdog + auto-reconnect with back-off, and physics-driven movement
// (tests/lib/platformer-sim.mjs) sent at 15 Hz.
import { makeBody, step } from './platformer-sim.mjs';
import { LEVELS } from '../../src/levels.js';

export class Bot {
  constructor({ name, port, room, level, create = false, token = null, autoReconnect = false, watchdogMs = 5000, pingMs = 1000 }) {
    Object.assign(this, { name, port, room, level, create, token, autoReconnect, watchdogMs, pingMs });
    this.seat = null; this.events = []; this.errors = []; this.corrections = 0; this.closes = []; this.rtt = [];
    this.partner = {}; this.phase = null; this.levelStarts = []; this.gos = []; this.welcomes = []; this.left = [];
    this.game = null; this.results = []; this.coinEvents = []; this.cpEvents = []; this.respawned = []; this.completes = [];
    this.seq = 0; this.epoch = 0; this.sent = 0; this.reconnects = 0; this.stopped = false; this.body = null;
  }
  log(kind, m) { this.events.push({ at: Date.now(), kind, ...m }); }
  connect({ create = this.create, level = this.level, port = this.port } = {}) {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?room=${this.room}`);
    this.ws = ws; this.seat = null; this.lastMsgAt = Date.now(); this.connectPort = port;
    const welcome = new Promise((resolve) => { this._welcome = resolve; });
    ws.onopen = () => { const j = { t: 'JOIN', v: 2 }; if (this.token) j.token = this.token; if (level) j.level = level; if (create) j.create = true; this.raw(j); };
    ws.onmessage = (e) => { if (this.ws !== ws) return; this.lastMsgAt = Date.now(); let m; try { m = JSON.parse(e.data); } catch { this.errors.push('CLIENT_BAD_FRAME'); return; } this.onMessage(m); };
    ws.onclose = (e) => { this.closes.push({ code: e.code, reason: e.reason, at: Date.now(), current: this.ws === ws }); if (this.ws !== ws) return; this.seat = null; this._welcome?.(null); if (this.autoReconnect && !this.stopped) this.scheduleReconnect(); };
    ws.onerror = () => {};
    clearInterval(this.pingT); this.pingT = setInterval(() => { if (this.seat) this.raw({ t: 'PING', id: Math.round(performance.now() * 1000) }); }, this.pingMs);
    clearInterval(this.wdT);
    if (this.autoReconnect) this.wdT = setInterval(() => {   // no message for watchdogMs: assume a dead link, abandon it
      if (!this.stopped && this.ws === ws && Date.now() - this.lastMsgAt > this.watchdogMs) { this.log('watchdog', {}); this.abandon(); this.scheduleReconnect(); }
    }, 250);
    return welcome;
  }
  abandon() { const ws = this.ws; this.ws = null; this.seat = null; try { ws?.close(); } catch {} }
  scheduleReconnect() {
    if (this.reconnectT) return;
    const delay = Math.min(4000, 250 * 2 ** Math.min(4, this.reconnectTries = (this.reconnectTries || 0) + 1));
    this.reconnectT = setTimeout(() => { this.reconnectT = null; this.reconnects++; this.connect({ create: false, level: this.level, port: this.connectPort }); }, delay);
  }
  onMessage(m) {
    this.log(m.t, m);
    switch (m.t) {
      case 'WELCOME': {
        this.seat = m.seat; this.token = m.token; this.epoch = m.epoch || 0; this.welcomes.push(m); this.reconnectTries = 0; this.phase = m.state.phase; this.game = m.state.game ?? null;
        const me = m.state.players.find((p) => p.seat === m.seat); this.seq = me.seq; this.pos = { x: me.x, y: me.y };
        if (this.body) { this.body = makeBody(me.x, me.y); this.body.grounded = false; }
        this.partner = {}; for (const p of m.state.players) if (p.seat !== m.seat) this.partner = { seat: p.seat, x: p.x, y: p.y, seq: p.seq, connected: p.connected };
        this._welcome?.(m); this._welcome = null; break;
      }
      case 'ROOM_STATE': this.phase = m.phase; if (m.game) this.game = m.game;
        for (const p of m.players) if (p.seat !== this.seat && (!this.partner.seq || p.seq >= this.partner.seq)) this.partner = { seat: p.seat, x: p.x, y: p.y, seq: p.seq, connected: p.connected };
        if (!m.players.some((p) => p.seat !== this.seat)) this.partner = {};
        break;
      case 'PLAYER_MOVED':
        if (m.seat === this.seat) { if (m.correction) { this.corrections++; this.epoch = m.epoch; this.pos = { x: m.x, y: m.y }; if (this.body) { this.body.x = m.x; this.body.y = m.y; this.body.vx = 0; this.body.vy = 0; } } }
        else if (!this.partner.seq || m.seq > this.partner.seq) this.partner = { ...this.partner, seat: m.seat, x: m.x, y: m.y, seq: m.seq };
        else this.partnerOutOfOrder = (this.partnerOutOfOrder || 0) + 1;
        break;
      case 'PLAYER_LEFT': this.left.push(m); if (m.reason === 'leave' || m.reason === 'expired') this.partner = {}; break;
      case 'GO': this.gos.push(m); break;
      case 'STATION_RESULT': this.results.push(m); break;
      case 'COIN_TAKEN': this.coinEvents.push(m); break;
      case 'CHECKPOINT': this.cpEvents.push(m); break;
      case 'LEVEL_COMPLETE': this.completes.push(m); break;
      case 'PLAYER_RESPAWNED': this.respawned.push(m);
        if (m.seat === this.seat) { this.epoch = m.epoch; this.pos = { x: m.x, y: m.y }; if (this.body) Object.assign(this.body, { x: m.x, y: m.y, vx: 0, vy: 0 }); }
        else this.partner = { ...this.partner, seat: m.seat, x: m.x, y: m.y };
        break;
      case 'LEVEL_START': this.levelStarts.push(m); break;
      case 'ERROR': this.errors.push(m.code); break;
      case 'PONG': this.rtt.push(performance.now() - m.id / 1000); break;
    }
  }
  raw(o) { if (this.ws?.readyState === 1) { this.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); this.sent++; } }
  move(x, y, extra = {}) { this.raw({ t: 'MOVE', seq: ++this.seq, x, y, e: this.epoch, ...extra }); this.pos = { x, y }; }
  /** Wait until fn(this) is true (polling), or throw after ms. */
  async until(fn, ms = 5000, what = 'condition') {
    const t0 = Date.now();
    while (!fn(this)) { if (Date.now() - t0 > ms) throw new Error(`${this.name}: timeout waiting for ${what}`); await new Promise((r) => setTimeout(r, 20)); }
    return Date.now() - t0;
  }
  /** Drive DENAI-like physics in real time with an input function (seconds -> {dir, jump}); send 15 Hz. */
  startPhysics(inputAt) {
    const L = LEVELS[this.phase?.level ?? this.level];
    this.body = makeBody(this.pos.x, this.pos.y); this.body.grounded = this.pos.y >= L.world.h;
    let simT = 0, last = performance.now(), frame = 0;
    this.physT = setInterval(() => {
      const now = performance.now(); let steps = Math.floor((now - last) / (1000 / 60));
      while (steps-- > 0) {
        last += 1000 / 60; simT += 1 / 60; frame++;
        step(this.body, inputAt(simT), L.map ? { w: L.world.w, h: L.map.floor, map: this.mapFn ? this.mapFn() : L.map } : { w: L.world.w, h: L.world.h });
        if (frame % 4 === 0 && this.seat) { const b = this.body; this.move(+b.x.toFixed(2), +b.y.toFixed(2), { vx: +b.vx.toFixed(1), vy: +b.vy.toFixed(1), grounded: b.grounded }); }
      }
    }, 8);
  }
  stopPhysics() { clearInterval(this.physT); this.physT = null; }
  close() { this.stopped = true; this.stopPhysics(); clearInterval(this.pingT); clearInterval(this.wdT); clearTimeout(this.reconnectT); try { this.ws?.close(); } catch {} this.ws = null; }
}
