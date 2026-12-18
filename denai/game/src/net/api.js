// Client for the DENAI API (workers/denai-api): the parent's account, cloud save, the weekly board and manual-transfer
// purchases. Every call resolves { ok, status, data } and never throws: without a network (or without an API on this
// host) the game simply stays local, as before.
//   - API address: the live/preview site uses PRODUCTION_API; localhost has none unless ?api=<url> is given (tests, dev).
//   - Account: { token, nick } in localStorage. The recovery code is shown once and never stored on the device.
//   - Play count: every device (signed in or not) sends a random device id and its correct answers to /api/play, so the
//     owner's report counts anonymous players too. No name or contact goes with it.
//   - Cloud save: the keys in SYNC_KEYS as one blob; last write wins; a fresh device or a restore takes the cloud copy.
export const PRODUCTION_API = 'https://denai-api.syhaziqdev.workers.dev';
export const ACCOUNT_KEY = 'denai.account.v1', SYNC_META = 'denai.sync.v1', LB_QUEUE = 'denai.lbq.v1';
export const DEVICE_KEY = 'denai.device.v1', PLAY_QUEUE = 'denai.playq.v1', PLAY_DAY = 'denai.playday.v1';
export const SYNC_KEYS = ['denai-unified-v1', 'denai.energy.v1', 'denai.shop.v1'];

const LS = () => { try { return window.localStorage; } catch (e) { return null; } };
const read = (k, d = null) => { try { const v = JSON.parse(LS()?.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
const write = (k, v) => { try { v == null ? LS()?.removeItem(k) : LS()?.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };

export function apiBase(loc = (typeof location !== 'undefined' ? location : null)) {
  if (!loc) return null;
  const q = /(?:^|[?&])api=([^&]+)/.exec(loc.search || '');
  if (q) { const v = decodeURIComponent(q[1]); if (/^https?:\/\/[\w.:-]+$/.test(v)) { try { sessionStorage.setItem('denai.api', v); } catch (e) { /* */ } return v; } }
  try { const s = sessionStorage.getItem('denai.api'); if (s) return s; } catch (e) { /* */ }
  const host = loc.hostname || '';
  if (host === 'haziqbuilds.com' || host.endsWith('.pages.dev')) return PRODUCTION_API;
  return null;   // localhost and file: no server
}

export const account = () => { const a = read(ACCOUNT_KEY); return a && typeof a.token === 'string' ? a : null; };
export const signedIn = () => !!account();
export const available = () => !!apiBase();

export async function api(method, path, payload, { timeout = 10000 } = {}) {
  const base = apiBase(); if (!base) return { ok: false, status: 0, data: { error: 'no_api' } };
  const headers = {}, a = account(); if (a) headers.authorization = 'Bearer ' + a.token;
  let body; if (payload instanceof FormData) body = payload; else if (payload !== undefined) { body = JSON.stringify(payload); headers['content-type'] = 'application/json'; }
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(base + path, { method, headers, body, signal: ctl && ctl.signal });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && a) write(ACCOUNT_KEY, null);   // signed out elsewhere (restored on another phone, or deleted)
    return { ok: r.ok, status: r.status, data };
  } catch (e) { return { ok: false, status: 0, data: { error: 'network' } }; }
  finally { t && clearTimeout(t); }
}

// ---- account ----
export async function register({ parent, contact, lb = true }) {
  const r = await api('POST', '/api/register', { parent, contact, consent: true, lb });
  if (r.ok) { write(ACCOUNT_KEY, { token: r.data.token, nick: r.data.nick }); write(SYNC_META, null); await syncNow(); }
  return r;
}
/** Restore on this device with the recovery code; the cloud copy replaces local progress. Resolves { ok, pulled }. */
export async function restore(code) {
  const r = await api('POST', '/api/restore', { recovery: code });
  if (!r.ok) return r;
  write(ACCOUNT_KEY, { token: r.data.token, nick: r.data.nick }); write(SYNC_META, null);
  const pulled = await pull();
  return { ...r, pulled };
}
export const me = () => api('GET', '/api/me');
export const setBoard = lb => api('PATCH', '/api/me', { lb });
export function signOut() { write(ACCOUNT_KEY, null); write(SYNC_META, null); write(LB_QUEUE, null); }
export async function deleteAccount() { const r = await api('DELETE', '/api/me'); if (r.ok) signOut(); return r; }

// ---- cloud save ----
function collect() { const keys = {}; for (const k of SYNC_KEYS) { try { const v = LS()?.getItem(k); if (v != null) keys[k] = v; } catch (e) { /* */ } } return keys; }
export function sig(keys) { const s = SYNC_KEYS.map(k => k + '=' + (keys[k] ?? '')).join('\n'); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; }
function apply(keys) { for (const k of SYNC_KEYS) { try { if (typeof keys[k] === 'string') LS()?.setItem(k, keys[k]); } catch (e) { /* */ } } }
async function pull() {
  const r = await api('GET', '/api/save'); if (!r.ok) return false;
  if (r.data.data && r.data.data.keys) { apply(r.data.data.keys); write(SYNC_META, { at: r.data.at, sig: sig(collect()) }); return true; }
  return (await push()) && false;
}
async function push() {
  const keys = collect(), r = await api('PUT', '/api/save', { keys });
  if (r.ok) write(SYNC_META, { at: r.data.at, sig: sig(keys) });
  return r.ok;
}
/**
 * One sync step. Resolves 'off' (not signed in / no server), 'pulled' (the cloud copy was newer and this device had no
 * unsaved change: local data replaced, the caller reloads), 'pushed', 'same' or 'error'.
 */
export async function syncNow() {
  if (!account() || !available()) return 'off';
  const meta = read(SYNC_META, { at: 0, sig: '' }), localSig = sig(collect());
  const r = await api('GET', '/api/save'); if (!r.ok) return 'error';
  const remoteNewer = r.data.at > (meta.at || 0) && r.data.data;
  if (remoteNewer && (localSig === meta.sig || !meta.at)) {
    apply(r.data.data.keys); write(SYNC_META, { at: r.data.at, sig: sig(collect()) }); return 'pulled';
  }
  if (localSig !== meta.sig || !r.data.at) return (await push()) ? 'pushed' : 'error';
  return 'same';
}
export const lastSync = () => (read(SYNC_META, { at: 0 }).at || 0);

// ---- anonymous play count (owner's report) ----
export function deviceId() {
  let d = read(DEVICE_KEY);
  if (typeof d !== 'string' || !/^[A-Za-z0-9_-]{16,40}$/.test(d)) {
    const b = new Uint8Array(16); try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 16; i++) b[i] = Math.random() * 256; }
    d = Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); write(DEVICE_KEY, d);
  }
  return d;
}
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);   // Malaysian date
/** Once a day, tell the server this device opened the game (counts as playing even before a correct answer). */
export async function seen() {
  if (!available() || read(PLAY_DAY) === today()) return;
  const r = await api('POST', '/api/play', { device: deviceId(), n: 0 });
  if (r.ok) write(PLAY_DAY, today());
}
export async function flushPlay() {
  let q = read(PLAY_QUEUE, 0) | 0;
  while (q > 0) {
    const n = Math.min(10, q), r = await api('POST', '/api/play', { device: deviceId(), n });
    if (!r.ok) return; q -= n; write(PLAY_QUEUE, q || null); write(PLAY_DAY, today());
  }
}

// ---- weekly board ----
let flushT = null, playT = null;
/** Count one correct answer: the anonymous play count always, this week's board when signed in (queued, sent in batches). */
export function countCorrect() {
  if (!available()) return;
  write(PLAY_QUEUE, Math.min(500, (read(PLAY_QUEUE, 0) | 0) + 1));
  clearTimeout(playT); playT = setTimeout(flushPlay, 2500);
  if (!account()) return;
  write(LB_QUEUE, Math.min(500, (read(LB_QUEUE, 0) | 0) + 1));
  clearTimeout(flushT); flushT = setTimeout(flushBoard, 2500);
}
export async function flushBoard() {
  let q = read(LB_QUEUE, 0) | 0;
  while (q > 0 && account()) {
    const n = Math.min(10, q), r = await api('POST', '/api/lb/add', { n });
    if (!r.ok) return; q -= n; write(LB_QUEUE, q || null);
  }
}
/** This week's board. Without an account the device id goes along, so the player sees their own guest nickname and place. */
export const board = () => api('GET', account() ? '/api/lb' : '/api/lb?device=' + deviceId());

// ---- purchases (manual transfer, approved by the owner) ----
export const payInfo = () => api('GET', '/api/pay/info');
export function claim(item, file, ref = '') { const fd = new FormData(); fd.set('item', item); fd.set('ref', ref); fd.set('receipt', file); return api('POST', '/api/pay/claim', fd, { timeout: 30000 }); }
