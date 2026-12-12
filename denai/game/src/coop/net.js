// Main berdua: the co-op room connection (protocol v2 of workers/denai-coop). Adapted from denai/coop/common/net.js:
// seat token per tab and room (sessionStorage), 1 Hz heartbeat, watchdog + back-off reconnection, correction epoch.
// Additions: JOIN carries the player's Kedai character (`look`) and, for Ekspedisi Berdua, the highest level this device has
// finished (`done`, opens the island's doors); MOVE carries `climbing`. One page plays every level: after GO the page loads
// the new level and says ARRIVE (no reload).
import { HUB } from './pulau/world.js';

export const PRODUCTION_SERVER = 'https://denai-coop.syhaziqdev.workers.dev';
const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
export const HTTP_BASE = local ? `http://${location.hostname}:${new URLSearchParams(location.search).get('pelayan') || 8787}` : PRODUCTION_SERVER;
const WS_BASE = HTTP_BASE.replace(/^http/, 'ws');
const tokenKey = (room) => `denai-berdua-token:${room}`;
const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
const FATAL = { 4000: 'full', 4004: 'missing', 4005: 'version', 4006: 'exists', 4007: 'level', 4009: 'closed' };

class Net {
  constructor() {
    this.listeners = new Set(); this.seat = null; this.room = null; this.epoch = 0; this.seq = 0; this.status = 'idle'; this.tries = 0; this.look = 'green'; this.level = HUB; this.done = 0;
    setInterval(() => { if (this.seat && this.ws?.readyState === 1) this.ws.send('{"t":"HB"}'); }, 1000);
    setInterval(() => { if (this.ws && this.seat && Date.now() - this.lastMsg > 5000) { this.setStatus('lost'); this.drop(); this.retry(); } }, 500);
  }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(m) { for (const fn of [...this.listeners]) { try { fn(m); } catch (e) { console.warn('[berdua]', e); } } }
  setStatus(s, extra = {}) { this.status = s; this.emit({ t: '_STATUS', status: s, ...extra }); }
  async newRoom() {
    const r = await fetch(`${HTTP_BASE}/api/new-room`); const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.room) throw new Error(j.error || 'HTTP ' + r.status);
    return j.room;
  }
  connect(room, { create = false, look, done } = {}) {
    if (look) this.look = look; if (Number.isInteger(done)) this.done = done;
    this.room = String(room).toUpperCase(); this.seat = null; this.closedByUser = false; this.create = create;
    const ws = new WebSocket(`${WS_BASE}/ws?room=${this.room}`);
    this.ws = ws; this.lastMsg = Date.now(); this.setStatus('connecting');
    ws.onopen = () => { const j = { t: 'JOIN', v: 2, level: this.level, look: this.look, done: this.done }; const tok = store.get(tokenKey(this.room)); if (tok) j.token = tok; if (this.create && !tok) j.create = true; this.send(j); };
    ws.onmessage = (e) => {
      if (this.ws !== ws) return; this.lastMsg = Date.now();
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'HB_ACK') return;
      if (m.t === 'WELCOME') { this.seat = m.seat; this.epoch = m.epoch || 0; this.tries = 0; store.set(tokenKey(this.room), m.token); this.seq = m.state.players.find((p) => p.seat === m.seat).seq; this.setStatus('connected'); }
      if ((m.t === 'PLAYER_MOVED' && m.seat === this.seat && m.correction) || (m.t === 'PLAYER_RESPAWNED' && m.seat === this.seat)) this.epoch = m.epoch;
      this.emit(m);
    };
    ws.onclose = (e) => {
      if (this.ws !== ws) return; this.seat = null;
      const fatal = FATAL[e.code];
      this.setStatus(fatal ? 'refused' : 'disconnected', { code: e.code, why: fatal || null });
      if (!fatal && !this.closedByUser) this.retry();
    };
  }
  retry() { if (this.retryT || this.closedByUser) return; const d = Math.min(4000, 300 * 2 ** this.tries++); this.retryT = setTimeout(() => { this.retryT = null; this.connect(this.room); }, d); }
  drop() { const ws = this.ws; this.ws = null; this.seat = null; try { ws?.close(); } catch {} }
  leave() { this.closedByUser = true; clearTimeout(this.retryT); this.retryT = null; this.send({ t: 'LEAVE' }); this.drop(); this.room = null; this.setStatus('idle'); }
  send(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  move(x, y, vx, vy, grounded, climbing, simMs) {
    if (!this.seat) return;
    const o = { t: 'MOVE', seq: ++this.seq, x: +x.toFixed(2), y: +y.toFixed(2), vx: +vx.toFixed(1), vy: +vy.toFixed(1), grounded, e: this.epoch, ms: Math.round(simMs) };
    if (climbing) o.climbing = true; this.send(o);
  }
  action(o) { if (this.seat) this.send(o); }
  arrive(level) { this.level = level; if (this.seat) this.send({ t: 'ARRIVE', level }); }
  emote(e) { this.action({ t: 'EMOTE', e }); }
  ping(x, y) { this.action({ t: 'PING_AT', x: Math.round(x), y: Math.round(y) }); }
}
export const net = new Net();
window.__berduaNet = net;
