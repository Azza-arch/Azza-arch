// Teka harian page. Rules in teka-logic.js; this file only draws and saves.
// One screen, top to bottom: the bar (back, puzzle number, streak), THE MACHINE (in -> ? × x + ? -> out), the log of steps,
// then the keypad and one gold action. Feeding a number is a step; "Saya tahu!" turns the machine's face into the guess.
// Saved in this browser only ('denai.teka.v1'). Permata for shields come from the game's shop wallet ('denai.shop.v1').
import { puzzle, check, fits, play, feed, cannotFeed, seen, isFeed, stepsLeft, blankDay, shareText, cleanStore, applyShields,
  streak, bestStreak, stats, buyShield, localDate, TRIES, SHIELD_PRICE, SHIELD_MAX, FEED_MIN, FEED_MAX } from './teka-logic.js';
import { load as loadWallet, save as saveWallet } from '../game/src/learn/shop.js';
import { store as hubStore } from '../hub/js/core/store.js';
import { reviewSchedule } from '../hub/js/core/review.js';

const KEY = 'denai.teka.v1';
const root = document.getElementById('teka');
const q = new URLSearchParams(location.search), qHari = q.get('hari');
const today = qHari && /^\d{4}-\d{2}-\d{2}$/.test(qHari) && location.hostname !== 'haziqbuilds.com' ? qHari : localDate();   // ?hari= only for testing, never on the live site
const fromGame = q.get('dari') === 'dunia';
const BACK = fromGame ? { href: '/denai/game/', label: 'Kembali ke game' } : { href: '/denai/', label: 'Kembali ke DENAI' };
const P = puzzle(today);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const el = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) { if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]); }
  kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
};
const LS = (() => { try { const s = localStorage; s.length; return s; } catch (e) { return null; } })();
const read = () => { let raw = null; try { raw = JSON.parse((LS && LS.getItem(KEY)) || 'null'); } catch (e) { raw = null; } return cleanStore(raw, today); };
const write = s => { try { LS && LS.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: the page still plays */ } };

let st = applyShields(read(), today); write(st);
let day = st.days[today] || blankDay();
// UI state: mode 'feed' (type x) or 'guess' (type a and b on the machine's face); `fresh` marks what just changed, for one animation
const ui = { mode: 'feed', field: 'x', x: '', a: '', b: '', note: '', fresh: null };
if (!day.done && stepsLeft(day) === 1) { ui.mode = 'guess'; ui.field = 'a'; }

const signed = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
const fmt = n => String(n).replace('-', '−');
const num = v => (v === '' || v === '-' ? null : Number(v));
const ARROW = { up: '↑', down: '↓' }, WORD = { g: 'betul', y: 'hampir, beza 1', x: 'jauh' };
const save = () => { st = { ...st, days: { ...st.days, [today]: day } }; write(st); };

// ---------------------------------------------------------------- draw
function render() {
  root.replaceChildren(bar(), machine(), log(), day.done ? result() : controls(), howTo());
  root.dataset.mode = day.done ? 'done' : ui.mode;
  ui.fresh = null;
}

function bar() {
  const s = streak(st, today);
  return el('header', { class: 'tk-bar' },
    el('a', { class: 'tk-back', href: BACK.href, 'aria-label': BACK.label }, '←'),
    el('div', { class: 'tk-title' }, el('h1', { text: `Teka #${P.no}` }), el('span', { class: `tk-level tk-level--${P.level.toLowerCase()}`, text: P.level })),
    el('span', { class: 'tk-streak', 'data-streak': s, title: 'Streak: hari berturut-turut', 'aria-label': `Streak ${s} hari` + (st.shields ? `, ${st.shields} perisai` : '') },
      el('b', { text: `🔥 ${s}` }), st.shields ? el('small', { text: `🛡${st.shields}` }) : null));
}

// The machine: an input slot, the body with the rule's face, an output slot. Its face is the guess in guess mode.
function machine() {
  const last = seen(P, day).at(-1), guessing = !day.done && ui.mode === 'guess';
  const slot = (f, v, label, ghost = '') => el('button', { type: 'button', class: 'tk-slot' + (ui.field === f ? ' is-on' : '') + (v === '' ? (ghost ? ' is-ghost' : ' is-empty') : ''), 'data-field': f,
    'aria-label': `${label}: ${v === '' ? 'kosong' : v}`, 'aria-pressed': String(ui.field === f), onclick: () => { ui.field = f; render(); } }, v === '' ? ghost || '?' : fmt(v));
  const typing = !guessing && !day.done && ui.x !== '';   // a new number typed: the output waits for Suap
  const face = day.done
    ? el('p', { class: 'tk-face is-solved', 'aria-label': `Peraturan: ${P.a} darab x ${signed(P.b)}` }, el('b', { text: String(P.a) }), ' × x ', el('b', { text: signed(P.b) }))
    : guessing
      ? el('p', { class: 'tk-face is-guess' }, slot('a', ui.a, 'Darab'), el('span', { text: '× x +' }), slot('b', ui.b, 'Tambah'))
      : el('p', { class: 'tk-face', 'aria-label': 'Peraturan rahsia: nombor darab x, tambah nombor' }, el('b', { text: '?' }), ' × x + ', el('b', { text: '?' }));
  return el('section', { class: 'tk-machine' + (ui.fresh === 'feed' && !REDUCED ? ' is-running' : ''), 'aria-label': 'Mesin nombor' },
    el('div', { class: 'tk-port tk-port--in' }, el('span', { class: 'tk-port__l', text: 'Masuk' }),
      guessing || day.done ? el('span', { class: 'tk-slot is-shown', 'aria-label': `Masuk ${last.x}` }, fmt(last.x)) : slot('x', ui.x, 'Nombor masuk', fmt(last.x))),
    el('div', { class: 'tk-body' },
      el('span', { class: 'tk-gear tk-gear--a', 'aria-hidden': 'true' }), el('span', { class: 'tk-gear tk-gear--b', 'aria-hidden': 'true' }),
      el('span', { class: 'tk-body__l', text: guessing ? 'Teka peraturannya' : day.done ? 'Peraturan hari ini' : 'Mesin nombor' }), face),
    el('div', { class: 'tk-port tk-port--out' }, el('span', { class: 'tk-port__l', text: 'Keluar' }),
      el('output', { class: 'tk-slot is-shown' + (ui.fresh === 'feed' ? ' is-new' : '') + (typing ? ' is-empty' : ''), 'aria-label': typing ? 'Keluar: tekan Suap' : `Keluar ${last.y}` }, typing ? '?' : fmt(last.y))));
}

// Every step in order: the free example, then feeds (x → y) and guesses (two coloured boxes), then the steps left.
function log() {
  const ex = seen(P, day);
  let fed = 0;
  const rows = [el('li', { class: 'tk-row tk-row--free' }, el('span', { class: 'tk-row__n', text: 'Contoh' }), io(ex[0]))];
  day.moves.forEach((m, i) => {
    const isNew = i === day.moves.length - 1 && ui.fresh ? ' is-new' : '';
    if (isFeed(m)) { fed++; rows.push(el('li', { class: 'tk-row' + isNew, 'data-step': 'suap' }, el('span', { class: 'tk-row__n', text: `${i + 1}` }), io(ex[fed]))); return; }
    const c = check(P, m);
    rows.push(el('li', { class: 'tk-row' + isNew, 'data-step': 'teka' }, el('span', { class: 'tk-row__n', text: `${i + 1}` }),
      el('span', { class: 'tk-guess' }, tile(m.a, c.a, 'Darab'), el('span', { class: 'tk-op', text: '× x +' }), tile(m.b, c.b, 'Tambah'))));
  });
  for (let i = day.moves.length; i < TRIES; i++) rows.push(el('li', { class: 'tk-row tk-row--empty', 'aria-label': `Langkah ${i + 1}: belum` }, el('span', { class: 'tk-row__n', text: `${i + 1}` }), el('span', { class: 'tk-dash' })));
  return el('ol', { class: 'tk-log', 'aria-label': `Langkah: ${day.moves.length} daripada ${TRIES}` }, rows);
}
const io = e => el('span', { class: 'tk-io' }, el('b', { text: fmt(e.x) }), el('span', { class: 'tk-arrow', 'aria-label': 'menjadi', text: '→' }), el('b', { text: fmt(e.y) }));
const tile = (v, m, name) => el('span', { class: `tk-tile tk-tile--${m.c}`, 'aria-label': `${name} ${v}: ${WORD[m.c]}${m.dir === 'up' ? ', jawapan lebih besar' : m.dir === 'down' ? ', jawapan lebih kecil' : ''}` },
  el('b', { text: fmt(v) }), m.dir ? el('i', { 'aria-hidden': 'true', text: ARROW[m.dir] }) : null);

// The keypad and the one gold action. Feed mode: gold "Saya tahu!", line "Suap". Guess mode: gold "Semak", quiet "Batal".
function controls() {
  const guessing = ui.mode === 'guess', left = stepsLeft(day), last = left === 1;
  const key = (k, label) => el('button', { type: 'button', class: 'tk-key' + (k === '⌫' || k === '±' ? ' tk-key--fn' : ''), 'data-key': k, 'aria-label': k === '⌫' ? 'Padam' : k === '±' ? 'Tukar tanda negatif' : k, onclick: () => press(k) }, label);
  const pad = el('div', { class: 'tk-pad', role: 'group', 'aria-label': 'Papan nombor' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫'].map(k => key(k, k === '±' ? '±' : k)));
  const hint = el('p', { class: 'tk-note' + (ui.note ? ' is-warn' : ''), role: 'status' }, ui.note || (guessing
    ? (last ? 'Langkah terakhir: teka peraturannya.' : 'Isi dua nombor pada mesin, kemudian Semak.')
    : day.moves.length ? `${left} langkah lagi. Suap nombor lain, atau teka bila dah tahu.` : 'Suap satu nombor ke mesin. Dah tahu peraturannya? Tekan Saya tahu!'));
  const acts = guessing
    ? el('div', { class: 'tk-acts' },
      last ? null : el('button', { type: 'button', class: 'dn-btn dn-btn--line dn-btn--lg', 'data-act': 'batal', onclick: () => { ui.mode = 'feed'; ui.field = 'x'; ui.note = ''; render(); } }, 'Batal'),
      el('button', { type: 'button', class: 'dn-btn dn-btn--gold dn-btn--lg', 'data-act': 'semak', onclick: submitGuess }, 'Semak'))
    : el('div', { class: 'tk-acts' },
      el('button', { type: 'button', class: 'dn-btn dn-btn--line dn-btn--lg', 'data-act': 'suap', onclick: submitFeed }, 'Suap'),
      el('button', { type: 'button', class: 'dn-btn dn-btn--gold dn-btn--lg', 'data-act': 'tahu', onclick: () => { ui.mode = 'guess'; ui.field = 'a'; ui.note = ''; render(); } }, 'Saya tahu!'));
  return el('section', { class: 'tk-controls', 'aria-label': 'Kawalan' }, hint, pad, acts);
}

// ---------------------------------------------------------------- input
function press(k) {
  if (day.done) return;
  const f = ui.field; let v = ui[f];
  if (k === '⌫') v = v.slice(0, -1);
  else if (k === '±') v = v.startsWith('-') ? v.slice(1) : '-' + v;
  else if (/^\d$/.test(k) && v.replace('-', '').length < 2) v = (v === '0' ? '' : v === '-0' ? '-' : v) + k;
  ui[f] = v; ui.note = '';
  render();
}
function submitFeed() {
  const x = num(ui.x);
  if (x == null) { ui.note = 'Tekan satu nombor dahulu, kemudian Suap.'; return render(); }
  const why = cannotFeed(P, day, x);
  if (why) { ui.note = why === 'seen' ? `Mesin sudah tunjuk ${fmt(x)}. Cuba nombor lain.` : why === 'range' ? `Pilih nombor dari ${fmt(FEED_MIN)} hingga ${FEED_MAX}.` : 'Langkah terakhir mesti teka.'; return render(); }
  day = feed(P, day, x); save(); ui.x = ''; ui.note = ''; ui.fresh = 'feed';
  if (stepsLeft(day) === 1) { ui.mode = 'guess'; ui.field = 'a'; }
  render();
}
function submitGuess() {
  const a = num(ui.a), b = num(ui.b);
  if (a == null || b == null) { ui.note = a == null ? 'Isi nombor darab dahulu.' : 'Isi nombor tambah dahulu.'; ui.field = a == null ? 'a' : 'b'; return render(); }
  const g = { a, b }, fit = fits(P, g, day);
  day = play(P, day, g); save(); ui.fresh = 'guess'; ui.a = ''; ui.b = ''; ui.field = 'a';
  if (!day.done) {
    ui.note = fit ? 'Belum tepat. Anak panah tunjuk arah jawapan.' : 'Belum tepat, dan tak padan dengan contoh. Uji dengan contoh dulu.';
    if (stepsLeft(day) > 1) { ui.mode = 'feed'; ui.field = 'x'; }
  }
  render();
  if (day.won && !REDUCED) root.querySelector('.tk-machine')?.classList.add('is-win');
  if (day.done) root.querySelector('.tk-result')?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
}
document.addEventListener('keydown', e => {
  if (day.done || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target; if (t && (t.tagName === 'A' || t.tagName === 'SUMMARY')) return;
  if (/^\d$/.test(e.key)) { press(e.key); e.preventDefault(); }
  else if (e.key === '-') { press('±'); e.preventDefault(); }
  else if (e.key === 'Backspace') { press('⌫'); e.preventDefault(); }
  else if (e.key === 'Enter' && !(t && t.tagName === 'BUTTON')) { (ui.mode === 'guess' ? submitGuess : submitFeed)(); e.preventDefault(); }
});

// ---------------------------------------------------------------- end of the day
function result() {
  const s = streak(st, today), best = bestStreak(st), t = stats(st), text = shareText(P, day), n = day.moves.length;
  return el('section', { class: 'tk-result', 'aria-labelledby': 'h-res', 'data-result': day.won ? 'menang' : 'kalah' },
    el('h2', { id: 'h-res', text: day.won ? (n === 1 ? 'Sekali cuba! Luar biasa.' : `Betul dalam ${n} langkah!`) : 'Hampir! Esok cuba lagi.' }),
    el('p', { class: 'tk-answer' }, 'Peraturan hari ini: ', el('b', { text: `x → ${P.a} × x ${signed(P.b)}` })),
    el('pre', { class: 'tk-share', 'aria-label': 'Grid untuk dikongsi' }, text),
    el('div', { class: 'tk-acts' },
      el('a', { class: 'dn-btn dn-btn--line dn-btn--lg', href: BACK.href }, fromGame ? 'Kembali ke game' : 'Main DENAI'),
      el('button', { class: 'dn-btn dn-btn--gold dn-btn--lg', type: 'button', 'data-act': 'kongsi', onclick: e => share(text, e.currentTarget) }, 'Kongsi')),
    el('dl', { class: 'tk-stats' },
      el('div', {}, el('dt', { text: 'Streak' }), el('dd', { text: `🔥 ${s}` })),
      el('div', {}, el('dt', { text: 'Terbaik' }), el('dd', { text: String(best) })),
      el('div', {}, el('dt', { text: 'Dimain' }), el('dd', { text: String(t.played) })),
      el('div', {}, el('dt', { text: 'Menang' }), el('dd', { text: t.played ? Math.round(t.won / t.played * 100) + '%' : '0%' }))),
    el('p', { class: 'tk-next', text: 'Teka-teki baharu esok. Grid tak tunjuk jawapan, jadi selamat dikongsi.' }),
    review(), shields());
}

// Ulang kaji hari ini: Add Math questions missed before that are due again (Learning Hub, 1, 3 then 7 days)
function review() {
  let due = 0; try { due = reviewSchedule(hubStore.state().events).due.length; } catch (e) { due = 0; }
  if (!due) return null;
  return el('div', { class: 'tk-extra', 'data-review': due },
    el('h3', { text: `Ulang kaji: ${due} soalan menunggu` }),
    el('p', { text: 'Soalan Add Math yang pernah salah. Lima minit sahaja.' }),
    el('a', { class: 'dn-btn dn-btn--line', href: '/denai/hub/#/ulang-kaji' }, 'Mula ulang kaji'));
}

function shields() {
  const wallet = loadWallet(), full = st.shields >= SHIELD_MAX;
  const msg = el('p', { class: 'tk-extra__msg', role: 'status' });
  return el('div', { class: 'tk-extra', 'data-shields': st.shields },
    el('h3', { text: `🛡 Perisai streak ${st.shields}/${SHIELD_MAX}` }),
    el('p', { text: 'Terlepas sehari? Perisai jaga streak secara automatik. Beli dengan permata dari game, bukan duit.' }),
    el('button', { class: 'dn-btn dn-btn--line', type: 'button', 'data-act': 'beli-perisai', disabled: full ? '' : null, onclick: () => {
      const r = buyShield(st, loadWallet());
      if (!r.ok) { msg.textContent = r.reason === 'full' ? 'Perisai sudah penuh.' : `Perlu ${r.need} permata lagi. Kumpul dalam game DENAI.`; return; }
      saveWallet({ ...loadWallet(), gems: r.wallet.gems }); st = r.store; write(st); render();
      const m = root.querySelector('.tk-extra__msg'); if (m) m.textContent = 'Perisai dibeli!';
    } }, full ? 'Perisai penuh' : `Beli: ${SHIELD_PRICE} permata (ada ${wallet.gems})`), msg);
}

async function share(text, btn) {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Disalin!'; }
  catch (e) { btn.textContent = 'Salin grid di atas'; }
}

function howTo() {
  return el('details', { class: 'tk-how' }, el('summary', { text: 'Cara main' }),
    el('ul', {},
      el('li', { text: 'Mesin ikut peraturan rahsia: (nombor) × x + (nombor). Contoh: 2 × x + 3 tukar 4 jadi 11.' }),
      el('li', { text: 'Ada 5 langkah. Suap satu nombor = 1 langkah. Teka = 1 langkah. Langkah terakhir mesti teka.' }),
      el('li', {}, el('b', { text: 'Hijau' }), ' betul. ', el('b', { text: 'Kuning' }), ' beza 1. ', el('b', { text: 'Kelabu' }), ' jauh. ↑ jawapan lebih besar, ↓ lebih kecil.'),
      el('li', { text: 'Petua: dua contoh sudah cukup untuk selesaikan dengan algebra.' }),
      el('li', { text: 'Satu teka-teki sehari, sama untuk semua. Isnin paling mudah, hujung minggu paling mencabar.' })));
}

render();
