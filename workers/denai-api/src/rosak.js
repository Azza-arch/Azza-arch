// Planet Rosak (/denai/lombong/): anonymous counts, one-question feedback, and the owner's /rosak and /suara reports.
//   POST /api/rosak  { d: device, e: event, dari?: link tag, r?: 1 when playing with friends, j?: answer, t?: comment }
//   POST /api/rosak  { d: device, e: 'tahap', n: 0..5 }   how far a round got: 0 = first star lifted, 1 to 5 = that many stars saved
//   'kalah' may carry b: 0..4, the stars already saved when the mine collapsed. 'cuba' = went on after a collapse, 'sambung' = came back to a saved mine.
// Counts per device per day, never per person: a device is a random id made by the game. See migrations/0004_rosak.sql 0005_rosak_tahap.sql and 0006_rosak_lain.sql.
import { dayStart, fmtDate, esc } from './util.js';

const DAY = 864e5, CAP = 200, KEEP = 60 * DAY, GOAL = 10000;
const EVENTS = ['lihat', 'buka', 'mula', 'menang', 'kalah', 'bilik', 'kawan', 'kongsi'];
const MORE = ['sambung', 'cuba'];   // kept in rosak_lain, one row per name, so a new count needs no new column
const ANSWERS = { nak: 'Nak', mungkin: 'Mungkin', tak: 'Tak' }, FRIEND = "('bilik', 'kawan')";
const PER_DAY = { suara: 4 };   // answers + comments stored per device per day

// The same statements as the migration, run on first use, so a deploy needs no manual D1 step.
const TABLES = [
  "CREATE TABLE IF NOT EXISTS rosak_peranti (device TEXT PRIMARY KEY, hari INTEGER NOT NULL, dari TEXT NOT NULL DEFAULT '', main INTEGER NOT NULL DEFAULT 0)",
  `CREATE TABLE IF NOT EXISTS rosak_hari (device TEXT NOT NULL, day INTEGER NOT NULL, ${['lihat', 'buka', 'mula', 'ramai', 'menang', 'kalah', 'bilik', 'kawan', 'kongsi', 'suara'].map(c => c + ' INTEGER NOT NULL DEFAULT 0').join(', ')}, PRIMARY KEY (device, day))`,
  'CREATE INDEX IF NOT EXISTS rosak_hari_day ON rosak_hari (day)',
  "CREATE TABLE IF NOT EXISTS rosak_suara (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, jawab TEXT NOT NULL DEFAULT '', teks TEXT NOT NULL DEFAULT '')",
  'CREATE TABLE IF NOT EXISTS rosak_tahap (device TEXT NOT NULL, day INTEGER NOT NULL, tahap INTEGER NOT NULL, PRIMARY KEY (device, day, tahap))',
  'CREATE TABLE IF NOT EXISTS rosak_lain (device TEXT NOT NULL, day INTEGER NOT NULL, apa TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (device, day, apa))',
];
let ready = null;
async function tables(env) { if (ready === env.DB) return; for (const s of TABLES) await env.DB.prepare(s).run(); ready = env.DB; }

/** A comment is for the game only: phone numbers and email addresses are taken out before it is stored. */
export function cleanComment(s) {
  return String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[dibuang]').replace(/\+?\d(?:[\s().-]*\d){6,}/g, '[dibuang]').replace(/\s+/g, ' ').trim().slice(0, 200);
}

/** Records one event. Returns null when it is accepted, or the name of the bad field. */
export async function record(env, b, t) {
  if (!b || typeof b.d !== 'string' || !/^[a-f0-9]{32}$/.test(b.d)) return 'd';
  if (b.e === 'tahap') {
    if (!Number.isInteger(b.n) || b.n < 0 || b.n > 5) return 'n';
    await tables(env); await env.DB.prepare('INSERT OR IGNORE INTO rosak_tahap (device, day, tahap) VALUES (?, ?, ?)').bind(b.d, dayStart(t), b.n).run(); return null;
  }
  const voice = b.e === 'suara', dari = typeof b.dari === 'string' && /^[a-z0-9-]{1,20}$/.test(b.dari) ? b.dari : '';
  const lain = MORE.includes(b.e); if (!voice && !lain && !EVENTS.includes(b.e)) return 'e';
  if (b.e === 'kalah' && b.b !== undefined && !(Number.isInteger(b.b) && b.b >= 0 && b.b <= 4)) return 'b';
  const jawab = voice && Object.hasOwn(ANSWERS, b.j) ? b.j : '', teks = voice ? cleanComment(b.t) : '';
  if (voice && !jawab && !teks) return 'j';
  await tables(env); const day = dayStart(t), DB = env.DB;
  if (voice) { const r = await DB.prepare('SELECT suara FROM rosak_hari WHERE device = ? AND day = ?').bind(b.d, day).first(); if (r && r.suara >= PER_DAY.suara) return null; }
  await DB.prepare('INSERT OR IGNORE INTO rosak_peranti (device, hari, dari) VALUES (?, ?, ?)').bind(b.d, day, dari).run();
  const more = apa => DB.prepare(`INSERT INTO rosak_lain (device, day, apa, n) VALUES (?, ?, ?, 1) ON CONFLICT (device, day, apa) DO UPDATE SET n = MIN(n + 1, ${CAP})`).bind(b.d, day, apa).run();
  if (lain) { await more(b.e); return null; }
  if (b.e === 'kalah' && b.b !== undefined) await more('runtuh' + b.b);
  const cols = [b.e]; if (b.e === 'mula' && b.r) cols.push('ramai');   // from the fixed list above, never from the request
  await DB.prepare(`INSERT INTO rosak_hari (device, day, ${cols.join(', ')}) VALUES (?, ?, ${cols.map(() => 1).join(', ')}) ON CONFLICT (device, day) DO UPDATE SET ${cols.map(c => `${c} = MIN(${c} + 1, ${CAP})`).join(', ')}`).bind(b.d, day).run();
  if (b.e === 'mula') await DB.prepare('UPDATE rosak_peranti SET main = ? WHERE device = ? AND main = 0').bind(day, b.d).run();   // the first day it really played
  if (voice) await DB.prepare('INSERT INTO rosak_suara (at, jawab, teks) VALUES (?, ?, ?)').bind(t, jawab, teks).run();
  return null;
}

export async function clean(env, t) {
  await tables(env); const old = dayStart(t) - KEEP;
  await env.DB.prepare('DELETE FROM rosak_hari WHERE day < ?').bind(old).run(); await env.DB.prepare('DELETE FROM rosak_suara WHERE at < ?').bind(old).run();
  for (const t of ['rosak_tahap', 'rosak_lain']) await env.DB.prepare(`DELETE FROM ${t} WHERE day < ?`).bind(old).run();
}

// A device played on a day when it started a round, or went on with a saved one.
const PLAYED = "(SELECT device, day FROM rosak_hari WHERE mula > 0 UNION SELECT device, day FROM rosak_lain WHERE apa = 'sambung')";

const share = (a, b) => (b ? `${Math.round(100 * a / b)}% (${a}/${b})` : 'belum ada data');

/** Every number the /rosak report shows, for the last 7 Malaysian days. */
export async function numbers(env, t) {
  await tables(env); const d0 = dayStart(t), w0 = d0 - 6 * DAY, one = async (sql, ...v) => (await env.DB.prepare(sql).bind(...v).first()) || {};
  const from = async (sql, ...v) => (await env.DB.prepare(sql).bind(...v).all()).results.map(r => [r.dari || 'terus', r.n]);
  const all = await one('SELECT COUNT(*) AS n FROM rosak_peranti WHERE main > 0');
  const today = await one(`SELECT COUNT(*) AS n FROM ${PLAYED} WHERE day = ?`, d0), yday = await one(`SELECT COUNT(*) AS n FROM ${PLAYED} WHERE day = ?`, d0 - DAY), main = await one(`SELECT COUNT(DISTINCT device) AS n FROM ${PLAYED} WHERE day >= ?`, w0);
  const w = await one(`SELECT COUNT(DISTINCT CASE WHEN lihat + buka + mula > 0 THEN device END) AS lawat, COUNT(DISTINCT CASE WHEN ramai > 0 THEN device END) AS ramai,
    COALESCE(SUM(mula), 0) AS mula, COALESCE(SUM(menang), 0) AS menang, COALESCE(SUM(kalah), 0) AS kalah, COALESCE(SUM(bilik), 0) AS bilik, COALESCE(SUM(kawan), 0) AS kawan, COALESCE(SUM(kongsi), 0) AS kongsi FROM rosak_hari WHERE day >= ?`, w0);
  // First played 2 to 8 days ago, so the whole next day is over for everyone counted
  const back = await one('SELECT COUNT(*) AS n, COALESCE(SUM(EXISTS (SELECT 1 FROM rosak_hari h WHERE h.device = p.device AND h.day = p.main + ? AND h.buka + h.mula > 0)), 0) AS esok FROM rosak_peranti p WHERE p.main BETWEEN ? AND ?', DAY, d0 - 8 * DAY, d0 - 2 * DAY);
  const baru = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(dari IN ${FRIEND}), 0) AS kawan FROM rosak_peranti WHERE main >= ?`, w0);
  const jawab = Object.fromEntries((await env.DB.prepare("SELECT jawab, COUNT(*) AS n FROM rosak_suara WHERE at >= ? AND jawab <> '' GROUP BY jawab").bind(w0).all()).results.map(r => [r.jawab, r.n]));
  const lain = Object.fromEntries((await env.DB.prepare('SELECT apa, SUM(n) AS n FROM rosak_lain WHERE day >= ? GROUP BY apa').bind(w0).all()).results.map(r => [r.apa, r.n]));
  // How far devices got. Only days since this count began, or earlier players would look as if they had all stopped at the start.
  const sejak = Math.max(w0, (await one('SELECT MIN(day) AS d FROM rosak_tahap')).d ?? d0), had = [];
  had.push((await one(`SELECT COUNT(*) AS n FROM (SELECT device FROM ${PLAYED} WHERE day >= ? UNION SELECT device FROM rosak_tahap WHERE day >= ?)`, sejak, sejak)).n);
  for (let i = 0; i <= 5; i++) had.push((await one('SELECT COUNT(DISTINCT device) AS n FROM rosak_tahap WHERE day >= ? AND tahap >= ?', sejak, i)).n);
  return { had, semua: all.n, hariIni: today.n, semalam: yday.n, ...w, main: main.n, lain, asas: back.n, esok: back.esok, baru: baru.n, dibawa: baru.kawan, jawab,
    dariSemalam: await from(`SELECT p.dari, COUNT(*) AS n FROM ${PLAYED} h JOIN rosak_peranti p ON p.device = h.device WHERE h.day = ? GROUP BY p.dari ORDER BY n DESC LIMIT 6`, d0 - DAY),
    dariBaru: await from('SELECT dari, COUNT(*) AS n FROM rosak_peranti WHERE main >= ? GROUP BY dari ORDER BY n DESC LIMIT 8', w0) };
}

// had: [started, lifted a star, saved 1, 2, 3, 4, 5]. The biggest loss between two neighbours is where most people stop.
const STOP = ['sebelum angkat bintang pertama', 'semasa lari dengan bintang pertama', 'antara bintang 1 dan 2', 'antara bintang 2 dan 3'];
function progress(had) {
  if (!had[1]) return ['Sampai mana pemain pergi: belum ada data'];
  const loss = STOP.map((_, i) => had[i] - had[i + 1]), worst = Math.max(...loss);
  return [`Sampai mana pemain pergi: mula ${had[0]}, angkat bintang ${share(had[1], had[0])}, selamat 1 bintang ${share(had[2], had[0])}, 2 bintang ${share(had[3], had[0])}, 3 bintang ${share(had[4], had[0])}`,
    ...(worst ? [`Paling ramai berhenti: <b>${STOP[loss.indexOf(worst)]}</b> (${worst} peranti)`] : []), ...(had[5] ? [`Pusingan penuh: bintang 4 ${had[5]} peranti, bintang 5 ${had[6]}`] : [])];
}

// Where the mine collapsed, and how often people went on afterwards.
function collapses(l) {
  const n = [0, 1, 2, 3, 4].map(i => l['runtuh' + i] || 0), sum = n.reduce((a, b) => a + b, 0); if (!sum) return [];
  return [`Runtuh ketika: ${n.map((v, i) => v && (i ? `${i} bintang dah selamat ${v}` : `belum ada bintang ${v}`)).filter(Boolean).join(', ')}. Cuba lagi selepas runtuh: ${share(l.cuba || 0, sum)}`];
}

export async function rosakReport(env, t) {
  const n = await numbers(env, t), list = l => (l.length ? l.map(([k, v]) => `${esc(k)} ${v}`).join(', ') : 'tiada');
  return [
    '🪐 <b>Planet Rosak</b>',
    `Pernah main: <b>${n.semua}</b> peranti daripada sasaran ${GOAL.toLocaleString('en-US')}`,
    `Main semalam: <b>${n.semalam}</b> (${list(n.dariSemalam)})`,
    `Main hari ini setakat ini: <b>${n.hariIni}</b>`,
    '',
    '<b>7 hari terakhir</b>',
    `Pelawat yang mula main: ${share(n.main, n.lawat)}`,
    `Pusingan yang menang: ${share(n.menang, n.mula)}, runtuh ${n.kalah} kali`,
    ...progress(n.had), ...collapses(n.lain),
    `Main dengan kawan: ${share(n.ramai, n.main)}`,
    `Bilik yang dimasuki kawan: ${share(n.kawan, n.bilik)}`,
    `Kembali esoknya: ${share(n.esok, n.asas)}`,
    `Pemain baru: ${n.baru}. Dibawa kawan: ${n.baru ? (10 * n.dibawa / n.baru).toFixed(1) : '0'} daripada setiap 10`,
    `Dari mana pemain baru: ${list(n.dariBaru)}`,
    `Cabar kawan ditekan: ${n.kongsi} kali`,
    `Nak main lagi? ${Object.entries(ANSWERS).map(([k, v]) => `${v} ${n.jawab[k] || 0}`).join(', ')}. Baca cadangan: /suara`,
  ].join('\n');
}

export async function voices(env, limit = 15) {
  await tables(env); const l = (await env.DB.prepare("SELECT at, teks FROM rosak_suara WHERE teks <> '' ORDER BY id DESC LIMIT ?").bind(limit).all()).results;
  return l.length ? '💬 <b>Cadangan pemain</b>\n' + l.map(r => `${fmtDate(r.at).slice(5)} · ${esc(r.teks)}`).join('\n') : 'Belum ada cadangan pemain.';
}
