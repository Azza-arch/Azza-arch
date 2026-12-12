// Pure helpers for the player counter (src/stats.js): week keys, input cleaning and the Telegram report text.
// No Cloudflare imports, so the unit tests can load this file directly in Node.
export const DAY = 86400e3;
const MYT = 8 * 3600e3;
const KEY_RE = /^(players|rooms|(start|done):[a-z0-9-]{1,16})$/;
const MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
// Ekspedisi Berdua levels, in play order, with the names used in the report.
export const REPORT_LEVELS = [['p1', 'Pulau 1'], ['p2', 'Pulau 2'], ['p3', 'Pulau 3'], ['p4', 'Pulau 4'], ['p5', 'Pulau 5'], ['p6', 'Pulau 6 (tamat)']];

// The Monday (Malaysia time) of the week that contains ms, as "YYYY-MM-DD".
export function weekKey(ms) {
  const d = new Date(ms + MYT), day = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)).toISOString().slice(0, 10);
}
const fmtDay = (ms) => { const d = new Date(ms); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export function weekLabel(week) {
  const a = Date.parse(week + 'T00:00:00Z'), b = a + 6 * DAY;
  return `${fmtDay(a)} – ${fmtDay(b)} ${new Date(b).getUTCFullYear()}`;
}
export function cleanItems(items) {
  const out = {};
  for (const [k, n] of Object.entries(items || {})) if (KEY_RE.test(k) && Number.isInteger(n) && n > 0 && n <= 10) out[k] = n;
  return out;
}
const sumPrefix = (o, p) => Object.entries(o).reduce((s, [k, n]) => (k.startsWith(p) ? s + n : s), 0);
const diff = (a, b) => (a === b ? 'sama' : a > b ? `+${a - b}` : `${a - b}`);

// The Telegram message (plain text). cur / prev / total are {key: n}.
export function reportText(week, cur, prev, total) {
  const n = (o, k) => o[k] || 0;
  const lines = [
    `DENAI Co-op: minggu ${weekLabel(week)}`,
    '',
    `Pemain: ${n(cur, 'players')} (minggu lepas ${n(prev, 'players')}, ${diff(n(cur, 'players'), n(prev, 'players'))})`,
    `Main berdua: ${n(cur, 'rooms')} bilik`,
    `Level habis: ${sumPrefix(cur, 'done:')} (minggu lepas ${sumPrefix(prev, 'done:')})`,
  ];
  const per = REPORT_LEVELS.filter(([id]) => n(cur, 'start:' + id) || n(cur, 'done:' + id));
  if (per.length) {
    lines.push('', 'Ikut pulau (mula / habis):');
    for (const [id, name] of per) lines.push(`- ${name}: ${n(cur, 'start:' + id)} / ${n(cur, 'done:' + id)}`);
  }
  lines.push('', `Sejak mula: ${n(total, 'players')} pemain, ${n(total, 'rooms')} bilik, ${n(total, 'done:p6')} kali tamat ekspedisi.`,
    '', 'Nota: "pemain" dikira setiap kali seorang mula main dalam satu bilik. Budak yang sama main di bilik lain dikira semula, jadi ini bukan bilangan orang unik.');
  return lines.join('\n');
}

