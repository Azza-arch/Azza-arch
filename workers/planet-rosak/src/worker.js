// Planet Rosak: server geganti. Satu bilik = satu Durable Object.
// Server tak tahu apa-apa tentang permainan. Kerusi 0 ialah tuan bilik, yang mengira dunia dalam telefonnya.
//   Tuan bilik -> semua tetamu.   Tetamu -> tuan bilik sahaja.
// Data permainan dihantar sebagai [kerusi, data]. Mesej server sendiri bermula dengan teks: ["SIAP", ...], ["MASUK", k], ["KELUAR", k], ["TOLAK", kod].
import { DurableObject } from 'cloudflare:workers';

const VERSI = '1';
const KOD = /^[A-HJ-NP-Z2-9]{6}$/, HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BESAR = { tuan: 64 * 1024, tetamu: 2 * 1024 };   // saiz mesej paling besar
const LAJU = 40, LONJAK = 80;                          // mesej sesaat, dan lonjakan yang dibenarkan
const BASI_MS = 15000;                                 // kerusi yang senyap selama ini boleh diambil semula

const asal = (env) => (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
// Senarai kosong menolak semua orang. Hanya `npm run dev` menetapkan IZIN_SEMUA, untuk telefon lain dalam Wi-Fi yang sama
const semua = (env) => env.IZIN_SEMUA === '1', asalOk = (r, env) => semua(env) || asal(env).includes(r.headers.get('Origin') || '');
const json = (o, status, r, env) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': semua(env) ? '*' : r.headers.get('Origin') || '', vary: 'Origin' } });
const terlebih = async (had, r) => !!had && !(await had.limit({ key: r.headers.get('CF-Connecting-IP') || 'x' })).success;

export default {
  async fetch(r, env) {
    const u = new URL(r.url);
    if (!asalOk(r, env)) return new Response('asal tak dibenarkan', { status: 403 });
    if (u.pathname === '/api/bilik') {
      if (await terlebih(env.HAD_BILIK, r)) return json({ ralat: 'TERLALU_KERAP' }, 429, r, env);
      return json({ kod: Array.from(crypto.getRandomValues(new Uint8Array(6)), (v) => HURUF[v % HURUF.length]).join('') }, 200, r, env);
    }
    if (u.pathname === '/ws') {
      if (r.headers.get('Upgrade') !== 'websocket') return json({ ralat: 'PERLU_WEBSOCKET' }, 426, r, env);
      if (await terlebih(env.HAD_SOKET, r)) return json({ ralat: 'TERLALU_KERAP' }, 429, r, env);
      const kod = u.searchParams.get('kod') || ''; if (!KOD.test(kod)) return json({ ralat: 'KOD_SALAH' }, 400, r, env);
      return env.BILIK.get(env.BILIK.idFromName(kod)).fetch(r);
    }
    return json({ ralat: 'TIADA' }, 404, r, env);
  },
};

export class Bilik extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.token = new Map();
    this.had = Math.min(4, Math.max(2, Number(env.KERUSI) || 2));
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('hb', 'hb'));   // denyut dijawab tanpa membangunkan objek
  }
  // Kerusi disimpan pada soket itu sendiri, jadi tiada storan diperlukan
  duduk() { return this.ctx.getWebSockets().map((ws) => ({ ws, a: ws.deserializeAttachment() || {} })).filter((q) => q.a.k >= 0 && q.ws.readyState === 1); }
  senyap({ ws, a }) { const h = this.ctx.getWebSocketAutoResponseTimestamp(ws); return Date.now() - Math.max(a.t, h ? h.getTime() : 0, this.token.get(ws)?.t || 0); }
  hantar(ws, s) { try { ws.send(s); } catch { /* soket sedang ditutup */ } }

  async fetch(r) {
    const u = new URL(r.url), cipta = u.searchParams.get('cipta') === '1', [klien, ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ k: -1 });
    const tolak = (kod) => { this.hantar(ws, JSON.stringify(['TOLAK', kod])); ws.close(4000, kod); return new Response(null, { status: 101, webSocket: klien }); };
    if (u.searchParams.get('v') !== VERSI) return tolak('VERSI');
    let l = this.duduk(); const tuan = l.find((q) => q.a.k === 0);
    if (cipta && tuan) return tolak('KOD_DIGUNAKAN');
    if (!cipta && !tuan) return tolak('TIADA_BILIK');
    let k = 0;
    if (!cipta) {
      const kosong = () => { for (let i = 1; i < this.had; i++) if (!l.some((q) => q.a.k === i)) return i; return -1; };
      k = kosong();
      if (k < 0) { const b = l.find((q) => q.a.k > 0 && this.senyap(q) > BASI_MS); if (b) { this.buang(b.ws, 4001, 'SENYAP'); l = this.duduk(); k = kosong(); } }
      if (k < 0) return tolak('PENUH');
    }
    ws.serializeAttachment({ k, t: Date.now() });
    this.hantar(ws, JSON.stringify(['SIAP', { k, had: this.had, ada: l.map((q) => q.a.k) }]));
    for (const q of l) this.hantar(q.ws, JSON.stringify(['MASUK', k]));
    return new Response(null, { status: 101, webSocket: klien });
  }

  webSocketMessage(ws, m) {
    const a = ws.deserializeAttachment() || {}; if (!(a.k >= 0) || typeof m !== 'string') return;
    if (m.length > (a.k ? BESAR.tetamu : BESAR.tuan)) return this.buang(ws, 4002, 'TERLALU_BESAR');
    const kini = Date.now(), b = this.token.get(ws) || { n: LONJAK, t: kini, buang: 0 };
    b.n = Math.min(LONJAK, b.n + (kini - b.t) / 1000 * LAJU); b.t = kini; this.token.set(ws, b);
    if (b.n < 1) { if (++b.buang > 400) this.buang(ws, 4003, 'TERLALU_KERAP'); return; }
    b.n--; const s = `[${a.k},${m}]`;
    for (const q of this.duduk()) if (a.k ? q.a.k === 0 : q.a.k > 0) this.hantar(q.ws, s);
  }
  buang(ws, n, sebab) { this.hantar(ws, JSON.stringify(['TOLAK', sebab])); this.pergi(ws); ws.close(n, sebab); }
  pergi(ws) {
    const a = ws.deserializeAttachment() || {}; if (!(a.k >= 0)) return;
    ws.serializeAttachment({ k: -1 }); this.token.delete(ws);
    for (const q of this.duduk()) { this.hantar(q.ws, JSON.stringify(['KELUAR', a.k])); if (!a.k) { q.ws.serializeAttachment({ k: -1 }); q.ws.close(4004, 'TUAN_KELUAR'); } }   // tanpa tuan bilik tiada dunia
  }
  webSocketClose(ws) { this.pergi(ws); }
  webSocketError(ws) { this.pergi(ws); }
}
