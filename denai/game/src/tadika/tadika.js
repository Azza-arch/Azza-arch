// Tadika entry (K1 + K2, prototype only): the Taman Nombor hub with three games. ?main=katak|lebah|kira opens a game,
// ?tahap=1..5 opens a Katak level directly (K1 behaviour kept).
import { app, el, img, clearTimers, hush, setCaption, EN } from './common.js';
import { menu as katakMenu, play as katakPlay, setHub } from './katak.js';
import { LEVELS } from './katak-logic.js';
import { lebah, frame } from './lebah.js';
import { kira } from './kira.js';
import { kidsLoad } from './kids-save.js';

const GAMES = [
  // easiest first: know the numbers, then count one by one, then the frog's five levels (count, compare, add, subtract)
  ['lebah', 'Tangkap Lebah', EN + 'bee_a.png', 'Kenal nombor 1 hingga 9', () => lebah(hub)],
  ['kira', 'Ketik dan Kira', EN + 'ladybug_rest.png', 'Kira satu demi satu', () => kira(hub)],
  ['katak', 'Katak makan lalat', EN + 'frog_idle.png', 'Kira, banding, tambah, tolak', () => katakMenu()],
];

export function hub() {
  clearTimers(); hush(); setCaption(null);
  const root = el('section', { class: 'scene', 'data-screen': 'hub' });
  root.append(el('div', { class: 'bank bank--full' }, frame()));   // the same corner frame as the games
  root.append(el('div', { class: 'menu-body' },
    el('h1', { text: 'Taman Nombor' }),
    el('div', { class: 'games' }, GAMES.map(([k, name, pic, sub, go]) => el('button', { class: 'game', type: 'button', 'data-game': k, 'aria-label': `${name}: ${sub}`, onclick: go },
      img(pic), el('b', { text: name }), el('span', { text: sub }))))));
  root.append(el('a', { class: 'back-link', href: 'index.html', text: 'Ibu bapa: kembali ke DENAI' }));
  app.replaceChildren(root);
  root.querySelector('.game').focus({ preventScroll: true });
  kidsLoad().then(k => {   // D4: what this child has done here (kept in the shared save)
    const note = { katak: k.katak.done.length ? `Tahap siap: ${k.katak.done.length} / 5` : '', lebah: k.lebah.plays ? `Dimain ${k.lebah.plays} kali` : '', kira: k.kira.plays ? `Dimain ${k.kira.plays} kali` : '' };
    root.querySelectorAll('.game').forEach(b => { const t = note[b.dataset.game]; if (t && !b.querySelector('.game__note')) b.append(el('small', { class: 'game__note', text: t })); });
  });
}
setHub(hub);

const qs = new URLSearchParams(location.search), lvl = Number(qs.get('tahap')), main = qs.get('main');
// wait for the fonts (at most a second) so the top bar has its final height before anything is placed under it
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1000))]).then(() => {
  if (lvl >= 1 && lvl <= LEVELS.length) katakPlay(lvl);
  else { const g = GAMES.find(x => x[0] === main); if (g) g[4](); else hub(); }
});
window.__katak = { LEVELS };
