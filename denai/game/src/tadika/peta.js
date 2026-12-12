// Fasa 1 KidDenai: the Taman map is now the Taman Nombor home screen (data-screen=hub). Ten levels on a winding path, the
// sticker book, the soft daily limit, and the three games still free to play below the map ("Main bebas").
// Progress goes into the unified save (areas.kids.peta, see learn/profile.js sanitizeKids). No name, age or form is asked.
import { app, el, img, ICON, iconBtn, say, hush, setCaption, clearTimers, later, RM, EN, TI, idle } from './common.js';
import { kidsLoad, kidsUpdate } from './kids-save.js';
import { frame, lebah } from './lebah.js';
import { kira } from './kira.js';
import { play as katakPlay } from './katak.js';
import { jejak } from './jejak.js';
import { localDate } from '../learn/mastery.js';
import { MAP_NAME, TAMAN, mapState, isOpen, finishLevel, stickers, bookSlots, sleepy, addTime, addExtra, blankPeta } from './peta-logic.js';
import { WORDS } from './katak-logic.js';

const PIC = { lebah: 'bee_a', kira: 'ladybug_rest', katak: 'frog_idle', jejak: 'frog_jump' };
const peta = k => (k && k.peta) || blankPeta();
let running = null;   // the level being played: { n, t0 } (its time is added when the child comes back to the map)
let hubFn = () => {};
let hopFrom = 0;      // the level just finished: the map frog hops from it to the next one

async function stopClock() {
  if (!running) return;
  const ms = performance.now() - running.t0; running = null;
  await kidsUpdate(k => { k.peta.time = addTime(k.peta.time, localDate(), ms); });
}

/** The home screen: the Taman map. `games` is the "Main bebas" list from tadika.js. */
export function mapScreen(games) {
  hubFn = () => mapScreen(games);
  clearTimers(); hush(); setCaption(null);
  const root = el('section', { class: 'scene scene--peta', 'data-screen': 'hub' });
  root.append(el('div', { class: 'bank bank--full' }, frame()));
  if (!RM()) root.append(...[0, 1].map(i => el('div', { class: 'drifter drifter--' + i, 'aria-hidden': 'true' }, img(EN + (i ? 'fly' : 'bee') + '_a.png', 'a'), img(EN + (i ? 'fly' : 'bee') + '_b.png', 'b'))));   // a living garden (decoration only)
  const path = el('ol', { class: 'tpath', 'aria-label': `Peta ${MAP_NAME}: 10 tahap` });
  const body = el('div', { class: 'menu-body menu-body--peta' },
    el('h1', { text: MAP_NAME }),
    path,
    el('div', { class: 'free', role: 'group', 'aria-label': 'Main bebas' }, el('span', { class: 'free__label', text: 'Main bebas' }),
      games.map(([k, name, pic, sub, go]) => el('button', { class: 'game game--mini', type: 'button', 'data-game': k, 'aria-label': `${name}: ${sub}`, onclick: go }, img(pic), el('b', { text: name })))));
  const book = el('button', { class: 'round-btn book-btn', type: 'button', 'data-act': 'book', 'aria-label': 'Buku pelekat', onclick: () => bookScreen() }, img(TI + 'gem_blue.png'));
  root.append(body, el('header', { class: 'top top--peta' }, el('span'), book));
  root.append(el('a', { class: 'back-link', href: 'index.html', text: 'Ibu bapa: kembali ke DENAI' }));
  app.replaceChildren(root);
  draw([], false);
  stopClock().then(() => kidsLoad()).then(k => {
    const p = peta(k); draw(p.done, true);
    // D4: what was done in each free game (read by screen readers; the mini buttons have no room to show it)
    const note = { katak: k && k.katak.done.length ? `Tahap siap: ${k.katak.done.length} / 5` : '', lebah: k && k.lebah.plays ? `Dimain ${k.lebah.plays} kali` : '', kira: k && k.kira.plays ? `Dimain ${k.kira.plays} kali` : '' };
    root.querySelectorAll('.game').forEach(b => { const t = note[b.dataset.game]; if (t && !b.querySelector('.game__note')) b.append(el('small', { class: 'game__note', text: t })); });
    const count = stickers(p).length; if (count) book.append(el('small', { class: 'book-btn__n', text: String(count) }));
    if (sleepy(p.time, localDate())) return restCard(root);
    // say what to do (a four-year-old cannot read the map); no tap for a while: the hand taps the open level
    const open = mapState(p.done).find(L => L.state === 'open');
    const line = open ? `Ketik tahap ${WORDS[open.n]} untuk main!` : 'Hebat! Pilih mana-mana tahap untuk main lagi.';
    say(line);
    idle(() => ({ at: root.querySelector('.tnode--open') || root.querySelector('.tnode'), line }));
  });

  function draw(done, real) {
    path.replaceChildren(...mapState(done).map(L => {
      const b = el('button', { class: `tnode tnode--${L.state}`, type: 'button', 'data-tahap': L.n, 'data-state': L.state, 'aria-label': `Tahap ${L.n}: ${L.title}` + (L.state === 'done' ? ', selesai' : L.state === 'locked' ? ', berkunci' : ''),
        onclick: () => (L.state === 'locked' ? say('Siapkan tahap sebelumnya dulu.') : startLevel(L.n)) },
        img(L.state === 'locked' ? TI + 'lock_yellow.png' : EN + PIC[L.game] + '.png'), el('b', { text: String(L.n) }),
        L.state === 'done' ? img(TI + 'gem_blue.png', 'tnode__done') : null);
      return el('li', {}, b);
    }));
    const now = path.querySelector('.tnode--open') || path.querySelector('.tnode');
    if (now) now.focus({ preventScroll: true });
    if (real) requestAnimationFrame(() => walker(done));
  }

  // the track behind the nodes (done part green) and the frog standing at the open level; after a level it hops there
  function walker(done) {
    if (!path.isConnected) return;
    const lis = [...path.querySelectorAll(':scope > li')], at = n => lis[n - 1];
    const open = path.querySelector('.tnode--open'), here = open ? open.closest('li') : lis[lis.length - 1];
    const c = li => [li.offsetLeft + li.offsetWidth / 2, li.offsetTop + li.offsetHeight / 2];
    const pts = lis.map(c), lastDone = done.length ? Math.max(...done.filter(n => n <= lis.length)) : 0;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ttrack'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', path.scrollWidth); svg.setAttribute('height', path.scrollHeight);
    const line = (p, cls) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); l.setAttribute('points', p.map(q => q.join(',')).join(' ')); l.setAttribute('class', cls); svg.append(l); };
    // B11: one line per row (two rows on an upright phone): no diagonal across the map; an arrow at the end of a row says
    // the path carries on at the start of the next one, like reading
    const rows = []; lis.forEach((li, i) => { const r = rows[rows.length - 1]; if (r && Math.abs(lis[r[0]].offsetTop - li.offsetTop) < 4) r.push(i); else rows.push([i]); });
    rows.forEach(r => { line(r.map(i => pts[i]), 'ttrack__all'); const d = r.filter(i => i + 1 <= lastDone || i === lastDone); if (lastDone && d.length > 1) line(d.map(i => pts[i]), 'ttrack__done'); });
    path.querySelectorAll('.ttrack, .walker, .tpath__wrap').forEach(e => e.remove());
    rows.slice(0, -1).forEach(r => { const li = lis[r[r.length - 1]], a = el('div', { class: 'tpath__wrap', 'aria-hidden': 'true', style: `left:${li.offsetLeft + li.offsetWidth - 6}px;top:${li.offsetTop + li.offsetHeight - 4}px` });
      a.innerHTML = '<svg viewBox="0 0 34 34"><path d="M8 4c14 0 20 6 20 14S22 30 10 30" fill="none" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/><path d="M14 24l-6 6 6 5" fill="none" stroke="#c9a86a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; path.append(a); });
    path.prepend(svg);
    const w = el('div', { class: 'walker', 'aria-hidden': 'true' }, img(EN + 'frog_idle.png'));
    const put = li => { w.style.left = (li.offsetLeft + li.offsetWidth / 2) + 'px'; w.style.top = (li.offsetTop - li.offsetHeight * 0.56) + 'px'; };   // stands on top of the node, never over its number
    const from = hopFrom && at(hopFrom) && at(hopFrom) !== here ? at(hopFrom) : null; hopFrom = 0;
    put(from || here); path.append(w);
    if (from && !RM()) { void w.offsetWidth; w.classList.add('is-moving'); put(here); later(() => w.classList.remove('is-moving'), 700); }
    else if (from) put(here);
  }
}

/** Play one map level (also opened with ?tahap-peta=N while testing). */
export async function startLevel(n) {
  const k = await kidsLoad(), p = peta(k);
  if (!isOpen(p.done, n)) return hubFn();
  if (sleepy(p.time, localDate())) return hubFn();
  const L = TAMAN.find(x => x.n === n);
  running = { n, t0: performance.now() };
  const t = { ...L, finish: root => finished(root, n) };
  if (L.game === 'lebah') lebah(hubFn, t);
  else if (L.game === 'kira') kira(hubFn, t);
  else if (L.game === 'katak') katakPlay(n, t);
  else jejak(hubFn, t);
}

async function finished(root, n) {
  const today = localDate(), ms = running ? performance.now() - running.t0 : 0; running = null; hopFrom = n;
  let res = null;
  await kidsUpdate(k => { const r = finishLevel(peta(k), n, today); r.peta.time = addTime(r.peta.time, today, ms); k.peta = r.peta; res = r; });
  const p = res ? res.peta : peta(await kidsLoad()), tired = sleepy(p.time, today);
  const next = TAMAN.find(x => x.n === n + 1);
  const lines = [`Tahap ${n} selesai!`];
  if (res && res.newSticker) lines.push('Kamu dapat pelekat baharu!');
  if (res && res.newMap) lines.push(`Peta ${MAP_NAME} siap! Pelekat besar untuk kamu.`);
  if (tired) lines.push('Katak sudah mengantuk. Jumpa esok!');
  say('Hebat! ' + lines.join(' '));
  const btn = (act, label, go, fn) => el('button', { class: 'btn' + (go ? ' btn--go' : ''), type: 'button', 'data-act': act, onclick: fn }, label);
  const buttons = tired ? [btn('map', 'Kembali ke peta', true, hubFn)]
    : [next ? btn('next-tahap', 'Tahap seterusnya', true, () => startLevel(n + 1)) : null, btn('again', 'Main lagi', !next, () => startLevel(n)), btn('map', 'Peta', false, hubFn)];
  const card = el('div', { class: 'done', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'done-title', 'data-done': '1', 'data-sticker': res && res.newSticker ? '1' : '0' },
    el('div', {}, reveal(p, res, tired), el('h2', { id: 'done-title', text: 'Hebat!' }),
      lines.map(t => el('p', { style: 'margin:0', text: t })),
      el('div', { class: 'row' }, buttons)));
  root.append(card); card.querySelector('button').focus({ preventScroll: true });
}

// the finish card's picture: the new sticker pops in (the big map sticker when the map is done), else the frog
function reveal(p, res, tired) {
  const list = stickers(p), s = res && res.newMap ? list[list.length - 1] : res && res.newSticker ? list.filter(x => x.kind === 'day').pop() : null;
  if (!s) return img(EN + (tired ? 'frog_idle' : 'frog_jump') + '.png');
  return el('div', { class: 'sticker sticker--new' + (s.kind === 'map' ? ' sticker--big' : ''), style: `--tint:${s.tint}`, 'aria-hidden': 'true' }, img((s.pic === 'gem_blue' ? TI : EN) + s.pic + '.png'));
}

// ---------- the soft limit: the frog is sleepy; a parent holds a button to add 5 minutes ----------
function restCard(root) {
  const line = 'Katak sudah mengantuk. Kita main lagi esok!';
  say(line);
  const hold = el('button', { class: 'btn hold', type: 'button', 'data-act': 'parent-more', 'aria-label': 'Ibu bapa: tekan dan tahan untuk tambah 5 minit' }, el('span', { class: 'hold__fill' }), el('span', { class: 'hold__text', text: 'Ibu bapa: tekan dan tahan, +5 minit' }));
  const card = el('div', { class: 'done rest', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rest-title', 'data-rest': '1' },
    el('div', {}, img(EN + 'frog_idle.png'), el('h2', { id: 'rest-title', text: 'Jumpa esok!' }), el('p', { style: 'margin:0', text: line }),
      el('div', { class: 'row' }, el('button', { class: 'btn btn--go', type: 'button', 'data-act': 'book', onclick: () => bookScreen() }, 'Lihat pelekat'), hold)));
  root.append(card); card.querySelector('button').focus({ preventScroll: true });
  let t = null;
  const begin = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.repeat || t) return; e.preventDefault(); hold.classList.add('is-holding'); t = setTimeout(async () => { t = null; await kidsUpdate(k => { k.peta.time = addExtra(k.peta.time, localDate()); }); card.remove(); say('Lima minit lagi. Selamat bermain!'); }, 1500); };
  const end = () => { hold.classList.remove('is-holding'); if (t) { clearTimeout(t); t = null; } };
  hold.addEventListener('pointerdown', begin); hold.addEventListener('keydown', begin);
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(ev => hold.addEventListener(ev, end));
  hold.addEventListener('contextmenu', e => e.preventDefault());
}

// ---------- the sticker book ----------
export async function bookScreen() {
  clearTimers(); hush();
  const root = el('section', { class: 'scene scene--book', 'data-screen': 'pelekat' });
  root.append(el('div', { class: 'bank bank--full' }, frame()));
  const grid = el('ol', { class: 'stickers', 'aria-label': 'Pelekat' });
  root.append(el('div', { class: 'menu-body menu-body--book' }, el('h1', { text: 'Buku pelekat' }), grid));
  root.append(el('header', { class: 'top' }, iconBtn('', 'map', 'Kembali ke peta', ICON.back, () => hubFn()), el('span')));
  app.replaceChildren(root);
  const list = stickers(peta(await kidsLoad())), slots = bookSlots(list.length);
  grid.replaceChildren(...Array.from({ length: slots }, (_, i) => {
    const s = list[i];
    if (!s) return el('li', { class: 'sticker sticker--empty', 'aria-label': 'Belum ada' });
    const label = s.kind === 'map' ? `Pelekat besar: peta ${s.name} siap` : `Pelekat hari ${s.i}`;
    return el('li', { class: 'sticker' + (s.kind === 'map' ? ' sticker--big' : ''), style: `--tint:${s.tint}`, 'aria-label': label, 'data-sticker': s.kind },
      img((s.pic === 'gem_blue' ? TI : EN) + s.pic + '.png'), el('small', { text: s.kind === 'map' ? s.name : String(s.i) }));
  }));
  say(list.length ? `Kamu ada ${list.length <= 10 ? WORDS[list.length] : list.length} pelekat!` : 'Main satu tahap untuk dapat pelekat pertama!');
}
