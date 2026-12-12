// One new control per level (owner decision, Dec 2026): Dunia 1 teaches the controls one at a time instead of six at once.
// L1 gerak + lompat (switches open by walking into them or tapping them) · L2 + tembak · L3 + lonjak (shoot down in the air)
// · L4 + libas (the water levers) · L5 + pecut (timed spikes). From level 6, and in every later world, all controls are on.
// Pure data, no Phaser: player.js masks its input with allowedFor(); touch.js hides the buttons; hud.js writes the key line.

export const ALL = ['move', 'jump', 'fire', 'lonjak', 'melee', 'dash'];
export const NEW_AT = { 2: 'fire', 3: 'lonjak', 4: 'melee', 5: 'dash' };   // Dunia 1 level -> the control it adds

/** The set of controls a level allows, or null for all of them. world: 0-based index; n: level number (null: not a level). */
export function allowedFor(world, n) {
  if (world !== 0 || !n) return null;
  const s = new Set(['move', 'jump']);
  for (const [lv, c] of Object.entries(NEW_AT)) if (n >= Number(lv)) s.add(c);
  return s.size === ALL.length ? null : s;
}
/** The control this level adds (shown on a card at the start), or null. */
export const newControl = (world, n) => (world === 0 && n ? NEW_AT[n] || null : null);

export const INFO = {
  move: { name: 'GERAK', key: 'A/D atau ← →', touch: '◀ ▶' },
  jump: { name: 'LOMPAT', key: 'Space', touch: 'LOMPAT' },
  fire: { name: 'TEMBAK', key: 'J', touch: 'TEMBAK', line: 'Tembak kumbang dari jauh. Suis juga boleh ditembak.' },
  lonjak: { name: 'LONJAK', key: '↓ + J di udara', touch: '▼ + TEMBAK di udara', line: 'Di udara, tahan ↓ dan tembak ke bawah untuk melantun lebih tinggi. Boleh 3 kali sebelum mendarat.' },
  melee: { name: 'LIBAS', key: 'K', touch: 'LIBAS', line: 'Libas tuas dan musuh yang dekat. Butang LIBAS muncul bila ada sesuatu dekat.' },
  dash: { name: 'PECUT', key: 'Shift', touch: 'PECUT', line: 'Pecut melepasi duri. Kamu kebal semasa memecut.' },
};
const ON = a => (a ? ALL.filter(c => a.has(c)) : ALL);

/** The key line at the bottom of the screen: only what this level allows. */
export function keyLine(allow, touch) {
  if (touch) return allow && !allow.has('fire') ? 'Jalan ke suis merah, atau ketik suis pada skrin' : 'Ketik terus tuas dan suis pada skrin';
  return ON(allow).map(c => `${INFO[c].key} ${INFO[c].name.toLowerCase()}`).join(' · ');
}
