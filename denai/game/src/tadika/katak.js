// K1 "Katak makan lalat" (prototype only). The child taps flies; the frog catches each with its tongue and it lands in the
// tummy tray, one slot per fly, so number, quantity and counting are seen together. Five levels, five rounds each.
// Rules kept from the zip's Taman Nombor games: nothing is called "salah"; a wrong tap gets a gentle spoken hint; the parent
// can always leave. Speech uses a Malay voice when the device has one (zip kids.js say); the same words are shown on screen.
// D4 (Phase 5): a finished level is saved in the unified profile (areas.kids.katak); the level menu marks it with a gem.
import { LEVELS, ROUNDS, WORDS, makeRound, tapFly } from './katak-logic.js';

let goHub = () => {};
export const setHub = fn => { goHub = fn; };
import { app, el, img, ICON, iconBtn, say, hush, setCaption, later, clearTimers, RM, EN, TI, idle, captionDup } from './common.js';
import { kidsLoad, kidsUpdate } from './kids-save.js';
import { frame } from './lebah.js';

// ---------- shared scenery ----------
function scenery(root, compare) {
  root.style.setProperty('--bank-l', compare ? 1.6 : 3); root.style.setProperty('--bank-r', compare ? 1.6 : 3); root.style.setProperty('--bank-p', compare ? .6 : 1.3);
  const L = el('div', { class: 'bank bank--l' }), R = el('div', { class: 'bank bank--r' });
  // the same corner frame as the meadow games, mirrored on the two banks; the feed sign takes the left bush's place, and the
  // narrow banks of the compare level keep only a tuft at the pond's edge
  const tuft = side => el('div', { class: 'deco deco--tuft' + (side === 'right' ? ' deco--flip' : ''), style: `${side === 'right' ? 'left' : 'right'}:6%` }, img(TI + 'grass.png'));
  L.append(tuft('left')); R.append(tuft('right'));
  if (!compare) R.append(el('div', { class: 'deco deco--flip', style: 'right:1%' }, img(TI + 'bush.png')));
  root.append(el('div', { class: 'pond' }), L, R);
}

// ---------- level menu ----------
const SYM = ['1 – 5', '6 – 10', '3 < 5', '2 + 3', '5 − 2'];   // B9: a child reads numbers and signs before words
export function menu() {
  clearTimers(); hush(); setCaption(null);
  const root = el('section', { class: 'scene', 'data-screen': 'katak-menu' });
  root.append(el('div', { class: 'bank bank--full' }, frame()));   // the same corner frame as the hub and the games
  root.append(el('div', { class: 'menu-body' },
    el('h1', { text: 'Katak makan lalat' }),
    el('div', { class: 'levels' }, LEVELS.map(L => el('button', { class: 'level' + (L.id > 1 ? ' is-locked' : ''), type: 'button', 'data-level': L.id, 'aria-label': `Tahap ${L.id}: ${L.title}`, onclick: e => tryLevel(e.currentTarget, L.id) },
      img(L.kind === 'compare' ? EN + 'frog_idle.png' : EN + 'fly_a.png'), el('b', { text: String(L.id) }), el('em', { class: 'level__sym', 'aria-hidden': 'true', text: SYM[L.id - 1] }), el('span', { text: L.title }))))));
  // levels open in order, like the map: Tambah and Tolak only once counting is done. A locked level wiggles and says why.
  const tryLevel = (b, id) => { if (!b.classList.contains('is-locked')) return play(id); b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); say(`Siapkan tahap ${WORDS[id - 1]} dulu.`); };
  root.append(el('header', { class: 'top' }, iconBtn('', 'hub', 'Kembali ke Taman Nombor', ICON.back, () => goHub())));
  app.replaceChildren(root);
  root.querySelector('.level').focus({ preventScroll: true });
  idle(() => ({ at: root.querySelector('.level:not(.is-locked):not([data-done])') || root.querySelector('.level'), line: 'Pilih satu tahap untuk main.' }));
  kidsLoad().then(k => { root.querySelectorAll('.level').forEach(b => { const id = Number(b.dataset.level); if (id === 1 || k.katak.done.includes(id - 1) || k.katak.done.includes(id)) b.classList.remove('is-locked'); else b.setAttribute('aria-label', b.getAttribute('aria-label') + ', berkunci'); }); k.katak.done.forEach(id => { const b = root.querySelector(`.level[data-level="${id}"]`); if (!b || b.dataset.done) return; b.dataset.done = '1'; b.setAttribute('aria-label', b.getAttribute('aria-label') + ', selesai'); b.append(img(TI + 'gem_blue.png', 'level__done')); }); });
}

// ---------- one level: five rounds ----------
// tahap (optional, a map level from peta-logic.js): { level, finish(root) }; the exit goes back to the map.
export function play(levelId, tahap = null) {
  clearTimers(); hush();
  const L = tahap ? tahap.level : LEVELS[levelId - 1], rnd = Math.random;
  let r = 0, prev = null;
  const root = el('section', { class: 'scene', 'data-screen': 'katak', 'data-level': levelId });
  const dots = el('ol', { class: 'dots', 'aria-label': 'Pusingan' });
  const drawDots = () => dots.replaceChildren(...Array.from({ length: ROUNDS }, (_, i) => el('li', { class: (i < r ? 'is-done' : '') + (i === r ? ' is-now' : ''), 'aria-label': `Pusingan ${i + 1}` + (i < r ? ', siap' : '') })));
  let repeat = () => {};
  const caption = setCaption(el('p', { class: 'say', 'aria-live': 'polite' }));   // landscape: inside the top bar; portrait: just under it
  const top = el('header', { class: 'top' }, iconBtn('', 'exit', tahap ? 'Kembali ke peta' : 'Kembali ke pilihan tahap', ICON.x, tahap ? () => goHub() : menu), dots, caption, iconBtn('voice', 'repeat', 'Dengar lagi', ICON.voice, () => repeat()));
  const stage = el('div', { class: 'stage' });
  root.append(stage, top);
  app.replaceChildren(root);

  const next = () => {
    r++; drawDots();
    if (r >= ROUNDS) return finish();
    later(start, 300);
  };
  const finish = () => {
    if (tahap) { kidsUpdate(k => { k.katak.plays++; }); return tahap.finish(root); }
    hush(); say(`Hebat! Tahap ${WORDS[levelId]} selesai.`);
    kidsUpdate(k => { if (!k.katak.done.includes(levelId)) k.katak.done.push(levelId); k.katak.plays++; });
    const card = el('div', { class: 'done', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'done-title', 'data-done': '1' },
      el('div', {}, img(EN + 'frog_jump.png'), el('h2', { id: 'done-title', text: 'Hebat! Katak kenyang.' }), el('p', { style: 'margin:0', text: `Tahap ${levelId} selesai: ${L.title}` }),
        el('div', { class: 'row' },
          levelId < LEVELS.length ? el('button', { class: 'btn btn--go', type: 'button', 'data-act': 'next-level', onclick: () => play(levelId + 1) }, 'Tahap seterusnya') : null,
          el('button', { class: 'btn', type: 'button', 'data-act': 'again', onclick: () => play(levelId) }, 'Main lagi'),
          el('button', { class: 'btn', type: 'button', 'data-act': 'menu', onclick: menu }, 'Pilih tahap'))));
    root.append(card); card.querySelector('button').focus({ preventScroll: true });
  };
  const start = () => {
    const q = makeRound(L, rnd, prev); prev = q.key;
    root.dataset.round = r; root.dataset.kind = q.kind; root.dataset.answer = String(q.answer ?? q.target);
    stage.replaceChildren(); scenery(stage, q.kind === 'compare');
    repeat = () => say(q.say);
    say(q.say);
    (q.kind === 'compare' ? compareRound : feedRound)(stage, q, root, next, s => { repeat = () => say(s); });
  };
  drawDots(); start();
}

// feed / add / sub: tap flies into the tray (add starts with some already eaten); add and sub then ask a number
function feedRound(stage, q, root, done, setRepeat) {
  let eaten = 0, over = false;
  let cols = 8, rows = 2;
  // no tap: the hand taps a fly that is still flying (any fly is right to tap) and the frog asks again
  idle(() => (over ? {} : { at: stage.querySelector('.fly:not([data-taken])'), line: q.say }));
  const sign = el('div', { class: 'sign', 'aria-hidden': 'true' }, el('b', { text: String(q.target) }), el('i', {}, Array.from({ length: q.target }, () => el('span'))));
  const frogImg = img(EN + 'frog_idle.png'), frog = el('div', { class: 'frog', 'aria-hidden': 'true' }, frogImg);
  const wrap = el('div', { class: 'frog-wrap' }, frog, el('div', { class: 'log' }));
  const tray = el('div', { class: 'tray', 'aria-label': 'Perut katak' });
  const slots = Array.from({ length: q.tray }, (_, i) => el('div', { class: 'slot' + (i < q.pre ? ' is-pre' : ''), 'data-slot': i }, i < q.pre ? img(EN + 'fly_rest.png') : null));
  slots.forEach((s, i) => { if (i < q.pre) s.dataset.full = '1'; }); tray.append(...slots);
  const flies = el('div', { class: 'flies', style: `--cols:${cols};--rows:${rows}` });
  stage.append(sign, wrap, tray, flies);
  // the flies get a square grid (one fly plus a little air per cell) in the open sky below the top bar;
  // cells over the sign, frog or tray are skipped, so every fly can be seen and tapped on any screen
  flies.style.top = Math.ceil(document.querySelector('.top').getBoundingClientRect().bottom + 14) + 'px';   // +14: room for the fly's bob (12px up)
  const fr = flies.getBoundingClientRect(), f = flySize(flies), c = f + 8;
  cols = Math.max(3, Math.floor(fr.width / c)); rows = Math.max(2, Math.floor(fr.height / c));
  flies.style.setProperty('--cols', cols); flies.style.setProperty('--rows', rows);
  const { all } = freeCells(flies, cols, rows, [sign, wrap, tray, document.querySelector('.top')]);
  const cells = all.slice(0, q.flies);
  cells.forEach((cell, i) => {
    const b = el('button', { class: 'fly' + (RM() ? '' : ' bob'), type: 'button', 'data-fly': i, 'aria-label': 'Lalat', style: `grid-column:${cell % cols + 1};grid-row:${Math.floor(cell / cols) + 1};animation-delay:${-(i * 0.37).toFixed(2)}s` },
      img(EN + 'fly_a.png', 'a'), img(EN + 'fly_b.png', 'b'));
    if (cell % cols < cols / 2) b.querySelectorAll('img').forEach(im => { im.style.transform = 'scaleX(-1)'; });   // Kenney's fly faces left: flip the left-hand flies so all face the frog
    b.addEventListener('click', () => tap(b));
    flies.append(b);
  });
  root.dataset.target = String(q.target); root.dataset.flies = String(cells.length);

  function tap(b) {
    if (b.dataset.taken) return;   // a fly already on its way to the tray cannot be counted twice (fast double taps)
    if (over) { b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); say(`Katak sudah kenyang. Dia mahu ${WORDS[q.target]} sahaja.`); frog.classList.remove('is-full'); void frog.offsetWidth; frog.classList.add('is-full'); return; }   // full: the fly just wiggles, no penalty
    const t = tapFly(q, eaten);
    if (!t.eat) { b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); say(`Katak sudah kenyang. Dia mahu ${WORDS[q.target]} sahaja.`); frog.classList.remove('is-full'); void frog.offsetWidth; frog.classList.add('is-full'); return; }
    eaten = t.eaten; root.dataset.eaten = String(eaten); b.dataset.taken = '1'; b.disabled = true;
    const slot = slots[t.inTray - 1];
    lick(frog, b);
    later(() => {   // the fly flies into its tray slot
      const a = b.getBoundingClientRect(), z = slot.getBoundingClientRect();
      b.style.animation = 'none'; b.style.transform = `translate(${z.left + z.width / 2 - (a.left + a.width / 2)}px, ${z.top + z.height / 2 - (a.top + a.height / 2)}px) scale(.45)`;
      later(() => { b.classList.add('is-gone'); slot.append(img(EN + 'fly_rest.png')); slot.dataset.full = '1'; }, 300);
    }, 160);
    say(WORDS[t.inTray] + '!', true);
    if (t.done) { over = true; later(() => (q.kind === 'feed' ? win(frog, frogImg, done) : askNumber(stage, q, root, frog, frogImg, done, setRepeat)), 800); }
  }
}

// grid cells of the fly area, free ones first (not over the frog, sign, tray or top bar), so every fly can be tapped.
// Blocked cells are only used if a small screen has too few free ones; a round always shows more flies than the target.
function flySize(box) { const probe = el('button', { class: 'fly' }); box.append(probe); const f = probe.getBoundingClientRect().width; probe.remove(); return f || 64; }
function freeCells(box, cols, rows, avoid) {
  const f = flySize(box);
  const r = box.getBoundingClientRect(), cw = r.width / cols, ch = r.height / rows, pad = 4;
  const blocks = avoid.filter(Boolean).map(e => e.getBoundingClientRect()).filter(k => k.width && k.height);
  const free = [], blocked = [];
  for (let i = 0; i < cols * rows; i++) {
    const cx = r.left + (i % cols + 0.5) * cw, cy = r.top + (Math.floor(i / cols) + 0.5) * ch, h = f / 2 + pad;
    (blocks.some(k => cx - h < k.right && k.left < cx + h && cy - h < k.bottom && k.top < cy + h) ? blocked : free).push(i);
  }
  const mix = a => a.sort(() => Math.random() - 0.5);
  return { all: [...mix(free), ...mix(blocked)], free: free.length };
}

function askNumber(stage, q, root, frog, frogImg, done, setRepeat) {
  const hint = q.kind === 'add' ? 'Kira semua lalat dalam perut katak.' : 'Kira lalat yang masih terbang.';
  const sign = stage.querySelector('.sign');   // B8: the sign now shows the sum the child just made, with the symbol
  if (sign) { sign.classList.add('sign--sum'); sign.querySelector('b').textContent = q.kind === 'add' ? `${q.pre} + ${q.target}` : `${q.flies} − ${q.target}`; sign.querySelector('i').replaceChildren(); }
  const box = el('div', { class: 'ask ' + (q.kind === 'add' ? 'ask--top' : 'ask--dock'), role: 'group', 'aria-label': q.ask, 'data-ask': '1' }, el('p', { text: q.ask }), el('div', {}, q.options.map(v =>
    el('button', { class: 'choice', type: 'button', 'data-choice': v, 'aria-label': String(v), onclick: e => pick(e.currentTarget, v) }, String(v)))));
  stage.append(box); if (q.kind === 'add') box.style.top = Math.ceil(document.querySelector('.top').getBoundingClientRect().bottom + 10) + 'px';
  setRepeat(q.ask); say(q.ask); captionDup(); box.querySelector('button').focus({ preventScroll: true });
  idle(() => (solved ? {} : { at: null, line: q.ask + ' ' + (q.kind === 'add' ? 'Kira lalat dalam perut katak.' : 'Kira lalat yang masih terbang.') }));
  let solved = false;
  function pick(btn, v) {
    if (solved || btn.getAttribute('aria-disabled') === 'true') return;
    if (v === q.answer) { solved = true; btn.classList.add('is-right'); later(() => { box.remove(); win(frog, frogImg, done, `${WORDS[v]} lalat. Betul!`); }, 500); }
    else { btn.setAttribute('aria-disabled', 'true'); say(hint); }
  }
}

// compare: two frogs, each already ate some flies; tap the frog that ate more (or fewer)
function compareRound(stage, q, root, done, setRepeat) {
  let solved = false;
  const side = (n, key) => {
    const frogImg = img(EN + 'frog_idle.png'), frog = el('button', { class: 'frog', type: 'button', 'data-frog': key, 'aria-label': `Katak ${key === 'left' ? 'kiri' : 'kanan'}, makan ${n} lalat`, onclick: () => pick(key, frog, frogImg) }, frogImg);
    const mini = el('div', { class: 'mini', 'aria-hidden': 'true' }, Array.from({ length: n }, () => img(EN + 'fly_rest.png')));
    return el('div', { class: 'frog-wrap' }, mini, frog, el('div', { class: 'log' }));
  };
  stage.append(el('div', { class: 'cmp' }, side(q.left, 'left'), side(q.right, 'right')));
  root.dataset.target = '';
  idle(() => (solved ? {} : { at: null, line: q.say + ' Kira lalat di atas setiap katak.' }));
  function pick(key, frog, frogImg) {
    if (solved || frog.classList.contains('is-off')) return;
    if (key === q.answer) { solved = true; win(frog, frogImg, done, q.more ? 'Ya, katak ini makan lebih banyak!' : 'Ya, katak ini makan lebih sedikit!'); }
    else { frog.classList.add('is-off'); say('Kira lalat di atas setiap katak, kemudian cuba lagi.'); }
  }
}

function lick(frog, target) {
  const f = frog.getBoundingClientRect(), t = target.getBoundingClientRect();
  const mx = f.left + f.width * 0.62, my = f.top + f.height * 0.42, tx = t.left + t.width / 2, ty = t.top + t.height / 2;
  const len = Math.hypot(tx - mx, ty - my), ang = Math.atan2(ty - my, tx - mx);
  const tg = el('div', { class: 'tongue', style: `left:${mx}px;top:${my - 8}px;width:${len}px;--a:${ang}rad` });
  app.firstChild.append(tg); later(() => tg.remove(), 320);
}

const PRAISE = ['Sedap!', 'Hebat!', 'Bagus!', 'Pandai!'];
function win(frog, frogImg, done, extra) {
  frogImg.src = EN + 'frog_jump.png'; frog.classList.add('is-happy');
  const wrap = frog.closest('.frog-wrap'); if (wrap && !RM()) { const sp = el('span', { class: 'splash' }); wrap.append(sp); later(() => sp.remove(), 800); }
  say(PRAISE[Math.floor(Math.random() * PRAISE.length)] + ' ' + (extra || 'Katak kenyang.'));
  later(() => { frogImg.src = EN + 'frog_idle.png'; frog.classList.remove('is-happy'); done(); }, 1400);
}

const lvl = Number(new URLSearchParams(location.search).get('tahap'));
