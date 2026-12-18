// Small helpers shared by the worker: random codes, hashing, Malaysian time, input checks, nicknames.
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no I, L, O, 0, 1 (easy to read aloud and type)

export function randCode(n) { const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => ALPHA[x % ALPHA.length]).join(''); }
export function randToken() { const b = crypto.getRandomValues(new Uint8Array(32)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export const recoveryCode = () => { const c = randCode(12); return `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`; };
export const normRecovery = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export async function sha256(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }

const MYT = 8 * 3600e3;
/** ISO week in Malaysian time, e.g. "2026-W50". The weekly board resets on Monday 00:00 MYT. */
export function weekKey(ms) {
  const d = new Date(ms + MYT); d.setUTCHours(0, 0, 0, 0);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3);
  const y = d.getUTCFullYear(), jan4 = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((d - jan4) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
/** 00:00 MYT on the Monday that starts this board week, as UTC ms. */
export const weekStart = ms => dayStart(ms) - ((new Date(ms + MYT).getUTCDay() + 6) % 7) * 864e5;
export const dayStart = ms => Math.floor((ms + MYT) / 864e5) * 864e5 - MYT;   // 00:00 MYT of that day, as UTC ms
export const fmtDate = ms => new Date(ms + MYT).toISOString().replace('T', ' ').slice(0, 16);
export const rm = sen => 'RM' + (sen / 100).toFixed(2);

/** Malaysian mobile number or an email address; returns the cleaned value or null. */
export function cleanContact(s) {
  const t = String(s || '').trim();
  if (/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(t)) return t.toLowerCase();
  const p = t.replace(/[\s-]/g, '');
  if (/^(\+?60|0)1\d{8,9}$/.test(p)) return p.replace(/^\+?60/, '0');
  return null;
}
export function cleanName(s) { const t = String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim(); return t.length >= 2 && t.length <= 60 ? t : null; }

const ANIMALS = ['Arnab', 'Kucing', 'Rusa', 'Gajah', 'Penyu', 'Burung', 'Katak', 'Tupai', 'Harimau', 'Panda', 'Kancil', 'Ikan', 'Lebah', 'Rama-rama', 'Kura-kura', 'Helang'];
const COLOURS = ['Biru', 'Merah', 'Hijau', 'Kuning', 'Ungu', 'Jingga', 'Emas', 'Perak', 'Pelangi', 'Ceria'];
export function nickname(b = crypto.getRandomValues(new Uint8Array(3))) { return `${ANIMALS[b[0] % ANIMALS.length]} ${COLOURS[b[1] % COLOURS.length]} ${10 + (b[2] % 90)}`; }

/** Escape for Telegram HTML messages. */
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A player without an account: the same generated nickname every time, from a hash of the device id (the id itself never leaves the server). */
export async function deviceNick(device) { const h = await sha256('nick:' + device); return nickname([0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))); }
