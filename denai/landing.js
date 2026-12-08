// DENAI landing (/denai/). Turns the main buttons into "Sambung" from REAL saves only:
//   adventure  → the unified save (denai-unified-v1): a checkpoint names the zone to carry on in; a finished run says so
//   notes      → the Learning Hub's last opened note or exercise (as shared/journey.js lastLearning, without loading the old game), linked straight back
// Nothing is written. If a save cannot be read, the plain links stay as they are.
import { CURRICULUM } from '/app/addmath/src/content/curriculum.js';
import { sanitizeState } from '/denai/hub/js/core/store.js';
import { HUB } from '/denai/hub/js/core/keys.js';

const ZONES = ['Pinggir Hutan', 'Gaung Kayu', 'Kanopi', 'Pasar Lama', 'Takhta Penjaga'];
// Each zone's puzzles, in map order (game/src/runtime/scenes/zones.js PUZZLES). The first unsolved one names the zone.
const ZONE_OF = { gate1: 1, pool: 1, bridge: 2, kstk: 3, scale: 4, fountain: 4, key: 5, balance: 5 };

function adventure() {
  let s;
  try { s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); } catch { return null; }
  const d = s && s.adventure && s.adventure.denai;
  if (!d || typeof d !== 'object') return null;
  const cp = d.checkpoint;
  if (cp && typeof cp === 'object') {
    const solved = Array.isArray(cp.run && cp.run.solved) ? cp.run.solved : [];
    const next = Object.keys(ZONE_OF).find((k) => !solved.includes(k));
    const z = next ? ZONE_OF[next] : 5;
    return { kind: 'checkpoint', zone: z, name: ZONES[z - 1] };
  }
  if (d.best && typeof d.best === 'object') return { kind: 'finished' };
  return null;
}

function lastLearning() {   // same rule as shared/journey.js
  let s;
  try { s = sanitizeState(JSON.parse(localStorage.getItem(HUB.progress) || 'null')); } catch { return null; }
  const e = s.events.at(-1); if (!e) return null;
  const ch = CURRICULUM.find((c) => c.id === e.ch); if (!ch) return null;
  const isEx = e.t === 'attempt' || e.t === 'hint' || e.t === 'set-done';
  return { number: ch.number, title: ch.title, sub: e.sub, kind: isEx ? 'latihan' : 'nota', href: `/denai/hub/#/${isEx ? 'latihan' : 'nota'}/${ch.id}/${e.sub}` };
}

const text = (el, t) => { if (el) el.textContent = t; };
try {
  const a = adventure(), play = document.getElementById('play'), sub = document.getElementById('play-sub');
  if (a && play && sub) {
    if (a.kind === 'checkpoint') {
      text(play, 'Sambung');
      sub.replaceChildren('Zon ' + a.zone + ': ', Object.assign(document.createElement('b'), { textContent: a.name }));
    } else {
      text(play, 'Main semula');
      text(sub, 'Takhta Penjaga sudah dipulihkan. Cuba kumpul semua permata.');
    }
    sub.hidden = false;
  }
} catch { /* keep the plain links */ }

try {
  const l = lastLearning(), notes = document.getElementById('notes');
  if (l && notes) { notes.textContent = `Sambung Bab ${l.number}`; notes.href = l.href; notes.title = `${l.title} · ${l.kind} ${l.sub}`; }
} catch { /* keep the plain link */ }
