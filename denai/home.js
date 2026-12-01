// DENAI Home (/denai/). Fills the next step and the three doors from REAL data only (shared/journey.js):
//   new player        → MULA MAIN starts Level 1-1 at once (main.html?mula=1, the game's own MAIN action)
//   returning player  → SAMBUNG opens the level the game's MAIN would open; the Solo door shows x/10 on the Garis Denai
//   learner           → the Belajar door names the chapter last opened in the Hub and links straight back to it
//   everything done   → PETA DUNIA
// If anything cannot be read the plain links stay: MULA MAIN still starts the game.
import { mountSiteNav } from './shared/site.js';
import { icon } from './shared/icons.js';
import { facts, soloProgress, lastLearning } from './shared/journey.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

mountSiteNav('home');
document.querySelector('.plank-learn').innerHTML = icon('book');
document.querySelector('.plank-solo').innerHTML = icon('play');
document.querySelector('.plank-duo').innerHTML = icon('full');
document.querySelectorAll('.door-go').forEach((el) => { el.innerHTML = icon('chevron'); });

function refresh() {
  const f = facts();
  $('coop-sub').textContent = `2 pemain · 2 peranti · ${f.coopLevels.length} level · perlu internet`;
  $('learn-sub').textContent = `Nota & latihan · ${f.chapters} bab Tingkatan 4 & 5`;
  $('tally').textContent = `${f.soloLevels} level · ${f.worlds} dunia`;

  const solo = soloProgress(), learn = lastLearning(), play = $('play'), sub = $('play-sub');
  if (solo.started && solo.current) {
    play.textContent = 'SAMBUNG';
    play.href = solo.current.href;
    sub.innerHTML = `<b>Level ${esc(solo.current.num)}</b> · ${esc(solo.current.title)}`;
    $('hello').textContent = 'Selamat kembali. Jalan anda masih terbuka.';
  } else if (solo.started) {
    play.textContent = 'PETA DUNIA';
    play.href = solo.mapHref;
    sub.textContent = `Semua ${solo.total} level selesai · pilih mana-mana level di Peta Dunia`;
    $('hello').textContent = 'Selamat kembali. Semua level sudah selesai.';
  } else {
    play.textContent = 'MULA MAIN';
    play.href = solo.current?.href || play.href;
    if (solo.current) sub.innerHTML = `<b>Level ${esc(solo.current.num)}</b> · ${esc(solo.current.title)}`;
    if (learn) $('hello').textContent = 'Selamat kembali. Sedia untuk cuba di dalam dunia?';
  }
  if (solo.started) {
    $('tally').textContent = `${solo.done}/${solo.total} level selesai · ${f.worlds} dunia`;
    const trail = $('solo-trail');
    trail.innerHTML = solo.levels.map((l) => `<li data-state="${l.state}"><span>${esc(l.num)} ${esc(l.title)}: ${{ done: 'selesai', current: 'seterusnya', open: 'terbuka', locked: 'dikunci' }[l.state]}</span></li>`).join('');
    trail.setAttribute('aria-label', `Kemajuan solo: ${solo.done} daripada ${solo.total} level selesai`);
    trail.hidden = false;
  }
  if (learn) {
    $('learn-sub').textContent = `Sambung Bab ${learn.number} ${learn.title} · ${learn.kind} ${learn.sub}`;
    $('learn').href = learn.href;
  }
}

try { refresh(); } catch (e) { console.warn('DENAI: kemajuan tidak dapat dibaca —', e?.message || e); }
// Back from the game with the browser's Back button: the page may come from the cache, so read the saves again.
addEventListener('pageshow', (e) => { if (e.persisted) try { refresh(); } catch { /* keep the plain links */ } });

// Title-screen feel: one choice is always "selected" (coin cursor). Hover or focus selects it; ↑ / ↓ move the
// selection and Enter / Space start it, like a game menu.
const choices = [...document.querySelectorAll('.choice')];
const select = (el) => choices.forEach((b) => b.classList.toggle('is-sel', b === el));
select(choices[0]);
for (const b of choices) { b.addEventListener('pointerenter', () => select(b)); b.addEventListener('focus', () => select(b)); }
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const i = choices.findIndex((b) => b.classList.contains('is-sel'));
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = choices[(i + (e.key === 'ArrowDown' ? 1 : choices.length - 1)) % choices.length];
    n.focus({ preventScroll: false }); select(n);
  } else if ((e.key === 'Enter' || e.key === ' ') && (document.activeElement === document.body || !document.activeElement)) {
    e.preventDefault(); choices[Math.max(0, i)].click();
  }
});
