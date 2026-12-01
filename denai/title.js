// DENAI title screen (/denai/). Labels MAIN / SAMBUNG and points it at the level the game's own MAIN button
// would start, using the game's READ-ONLY menu progress view (menu/progress.js) and level registry: no save is
// written and no unlock rule is repeated here. World 1 levels start through the game page (main.html?mula=1, which
// runs the menu's MAIN action); World 2 / 3 levels open their own pages, as the game's launcher does.
// If anything fails, the links keep their plain targets: MAIN still starts the game.
import { worldOneLevels, worldTwoLevels, worldThreeLevels, currentLevel } from '/app/addmath/denai/src/v14/menu/progress.js';
import { LEVELS } from '/app/addmath/denai/src/v14/levels/registry.js';

const GAME = '/app/addmath/denai/';
// Same rule as game.js: on a local preview every level is open.
const localPreview = ['localhost', '127.0.0.1', 'azza-arch.test'].includes(location.hostname);
const $ = (id) => document.getElementById(id);

function refresh() {
  const w1 = worldOneLevels({ localPreview }), c1 = currentLevel(w1);
  const w2 = c1 ? [] : worldTwoLevels({ localPreview }), c2 = c1 ? null : currentLevel(w2);
  const w3 = c1 || c2 ? [] : worldThreeLevels({ localPreview }), cur = c1 ?? c2 ?? currentLevel(w3);
  const started = w1.some((l) => l.completions || l.running);
  const play = $('play');
  play.textContent = started && cur ? 'SAMBUNG' : 'MAIN';
  $('play-sub').textContent = cur ? `Level ${cur.num} · ${cur.title}` : w3.length ? 'Dunia 1–3 selesai · pilih level di Peta Dunia' : 'Dunia 1 selesai · pilih level di Peta Dunia';
  const page = cur && LEVELS.find((l) => l.id === cur.id)?.page;
  play.href = !cur ? `${GAME}main.html?peta=1` : page ? GAME + page : `${GAME}main.html?mula=1`;
  // Finished levels across the three worlds (the lists above stop early once a current level is found).
  const done = [...w1, ...worldTwoLevels({ localPreview }), ...worldThreeLevels({ localPreview })].filter((l) => l.completions > 0).length;
  if (done) $('tally').textContent = `${done}/10 level selesai · 3 dunia`;
}

try { refresh(); } catch (e) { console.warn('DENAI: kemajuan tidak dapat dibaca —', e?.message || e); }
// Back from the game with the browser's back button: the page may come from the cache, so read the save again.
addEventListener('pageshow', (e) => { if (e.persisted) try { refresh(); } catch {} });

// Title-screen feel: one choice is always "selected" (coin cursor). Hover or focus selects it; ↑ / ↓ move the
// selection and Enter / Space start it, like a game menu.
const choices = [...document.querySelectorAll('.actions .btn')];
const select = (el) => choices.forEach((b) => b.classList.toggle('is-sel', b === el));
select(choices[0]);
for (const b of choices) { b.addEventListener('pointerenter', () => select(b)); b.addEventListener('focus', () => select(b)); }
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const i = choices.findIndex((b) => b.classList.contains('is-sel'));
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = choices[(i + (e.key === 'ArrowDown' ? 1 : choices.length - 1)) % choices.length]; n.focus({ preventScroll: true }); select(n); }
  else if ((e.key === 'Enter' || e.key === ' ') && (document.activeElement === document.body || !document.activeElement)) { e.preventDefault(); choices[Math.max(0, i)].click(); }
});
