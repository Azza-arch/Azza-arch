// M1 co-op network adapter (browser). Protocol v2 client: JOIN with seat token (sessionStorage, per tab and room),
// 1 Hz heartbeat, watchdog + back-off reconnection, correction epoch, ordered partner updates.
import { WS_BASE } from './config.js';
export const LEVEL = 'w1-coop';
const tokenKey = (room) => `m1-seat-token:${room}`;
const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };

export class CoopNet {
  constructor(onMessage, level = LEVEL) {   // M2: the hub passes its own level id; M1 keeps the default
    this.onMessage = onMessage; this.level = level; this.seat = null; this.room = null; this.epoch = 0; this.seq = 0; this.status = 'idle';
    this.sent = 0; this.tries = 0; this.closedByUser = false;
    // Heartbeat: an exact string the server's runtime answers itself ('{"t":"HB_ACK"}'), so an idle room can hibernate.
    setInterval(() => { if (this.seat && this.ws?.readyState === 1) { this.ws.send('{"t":"HB"}'); this.sent++; } }, 1000);
    setInterval(() => {   // watchdog: the server answers every ping; 5 s of silence = dead link
      if (this.ws && this.seat && Date.now() - this.lastMsg > 5000) { this.setStatus('connection lost (no reply)'); this.drop(); this.retry(); }
    }, 500);
  }
  setStatus(s) { this.status = s; this.onMessage({ t: '_STATUS', status: s }); }
  connect(room, { create = false } = {}) {
    this.room = room.toUpperCase(); this.seat = null; this.closedByUser = false;
    const ws = new WebSocket(`${WS_BASE}/ws?room=${this.room}`);   // production: the co-op Worker (config.js)
    this.ws = ws; this.lastMsg = Date.now(); this.setStatus('connecting');
    ws.onopen = () => { const j = { t: 'JOIN', v: 2, level: this.level }; const tok = store.get(tokenKey(this.room)); if (tok) j.token = tok; if (create) j.create = true; this.send(j); this.setStatus('joining'); };
    ws.onmessage = (e) => {
      if (this.ws !== ws) return; this.lastMsg = Date.now();
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'WELCOME') { this.seat = m.seat; this.epoch = m.epoch || 0; this.tries = 0; store.set(tokenKey(this.room), m.token); this.seq = m.state.players.find((p) => p.seat === m.seat).seq; this.setStatus('connected'); }
      if (m.t === 'PLAYER_MOVED' && m.seat === this.seat && m.correction) this.epoch = m.epoch;
      if (m.t === 'PLAYER_RESPAWNED' && m.seat === this.seat) this.epoch = m.epoch;
      this.onMessage(m);
    };
    ws.onclose = (e) => {
      if (this.ws !== ws) return; this.seat = null;
      const fatal = [4000, 4004, 4005, 4006, 4007, 4009].includes(e.code);   // room full / not found / version / exists / level / preview ended
      this.setStatus(e.code === 4009 ? 'DENAI Co-op ditutup buat sementara.' : `disconnected (${e.code}${e.reason ? ' ' + e.reason : ''})`);
      if (!fatal && !this.closedByUser) this.retry();
    };
  }
  retry() { if (this.retryT) return; const d = Math.min(4000, 300 * 2 ** this.tries++); this.retryT = setTimeout(() => { this.retryT = null; this.connect(this.room); }, d); }
  drop() { const ws = this.ws; this.ws = null; this.seat = null; try { ws?.close(); } catch {} }
  send(o) { if (this.ws?.readyState === 1) { this.ws.send(JSON.stringify(o)); this.sent++; } }
  move(x, y, vx, vy, grounded, simMs) {   // simMs (M3A): the page's physics time, so slow frames are judged fairly
    if (!this.seat) return; const o = { t: 'MOVE', seq: ++this.seq, x: +x.toFixed(2), y: +y.toFixed(2), vx: +vx.toFixed(1), vy: +vy.toFixed(1), grounded, e: this.epoch };
    if (simMs !== undefined) o.ms = Math.round(simMs); this.send(o);
  }
  action(o) { if (this.seat) this.send(o); }
}
