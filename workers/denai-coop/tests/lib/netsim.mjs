// TEST-ONLY network simulator: a local TCP proxy between a test client and `wrangler dev`.
// One WebSocket rides one TCP stream, so the simulator keeps byte ORDER (TCP never reorders) but can:
//   latency   fixed one-way delay added in EACH direction (so the added round trip is 2 x latency)
//   jitter    extra uniform random delay 0..jitter per chunk (bunching, as with real queues)
//   spikes    with probability spikeP a chunk is held spikeMs longer (models TCP retransmission after loss: on a
//             TCP stream a lost packet shows up as a delay, not as a missing message)
//   freeze()  stop delivering in both directions WITHOUT closing (silent connection loss: no FIN, no close frame)
//   thaw()    deliver everything that was held
//   cut()     destroy both sides (the server sees the TCP connection end, like a crashed tab or dropped Wi-Fi)
// This is a local simulation. It does NOT reproduce real internet behaviour (routing, NAT, Wi-Fi/mobile radio,
// proxies, middleboxes, real packet loss patterns).
import net from 'node:net';

export class NetSim {
  constructor({ targetPort, profile = {}, seed = 1 }) {
    this.targetPort = targetPort; this.profile = { latency: 0, jitter: 0, spikeP: 0, spikeMs: 0, ...profile };
    this.links = new Set(); this.seed = seed;
    this.server = net.createServer((c) => this.link(c));
  }
  listen() { return new Promise((r) => this.server.listen(0, '127.0.0.1', () => { this.port = this.server.address().port; r(this.port); })); }
  rand() { let t = (this.seed += 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  setProfile(p) { Object.assign(this.profile, p); }
  link(client) {
    const upstream = net.connect(this.targetPort, '127.0.0.1');
    const L = { client, upstream, frozen: false, last: { up: 0, down: 0 }, q: { up: [], down: [] }, timer: {}, dead: false };
    this.links.add(L);
    // One FIFO queue per direction drained by a single timer: chunks can be delayed and bunched, never reordered
    // (independent per-chunk timers can fire out of order and would corrupt the byte stream).
    const drain = L.drain = (dir) => {
      L.timer[dir] = null;
      if (L.frozen) return;                                   // a blackout also holds data already in flight
      const q = L.q[dir], now = Date.now();
      while (q.length && q[0].at <= now) { const { dest, chunk } = q.shift(); if (!L.dead && !dest.destroyed) dest.write(chunk); }
      if (q.length) L.timer[dir] = setTimeout(() => drain(dir), q[0].at - now);
    };
    const deliver = (dir, dest, chunk) => {
      if (L.dead) return;
      const p = this.profile, now = Date.now();
      const at = Math.max(L.last[dir], now + p.latency + this.rand() * p.jitter + (this.rand() < p.spikeP ? p.spikeMs : 0));
      L.last[dir] = at; L.q[dir].push({ at, dest, chunk });
      if (!L.timer[dir]) L.timer[dir] = setTimeout(() => drain(dir), at - now);
    };
    client.on('data', (d) => deliver('up', upstream, d));
    upstream.on('data', (d) => deliver('down', client, d));
    const end = () => { if (L.frozen) return; this.kill(L); };   // a frozen link never reports the end (silent)
    client.on('close', end); upstream.on('close', end);
    client.on('error', () => {}); upstream.on('error', () => {});
  }
  kill(L) { L.dead = true; clearTimeout(L.timer.up); clearTimeout(L.timer.down); this.links.delete(L); L.client.destroy(); L.upstream.destroy(); }
  freeze() { for (const L of this.links) L.frozen = true; }
  thaw() {
    for (const L of [...this.links]) {
      L.frozen = false;
      for (const dir of ['up', 'down']) { clearTimeout(L.timer[dir]); L.drain(dir); }   // everything held is released, in order
      if (L.client.destroyed || L.upstream.destroyed) this.kill(L);
    }
  }
  cut() { for (const L of [...this.links]) this.kill(L); }
  close() { this.cut(); return new Promise((r) => this.server.close(() => r())); }
}
