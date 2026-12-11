// Fasa 1 Denai: the Teka harian page. Rules in teka-logic.js; this file only draws and saves.
// Saved in this browser only ('denai.teka.v1'): the guesses of each day, the shields held and the days they covered.
// Permata for shields come from the game's shop wallet ('denai.shop.v1', learn/shop.js), so they move with the cloud save.
import { puzzle, examples, check, fits, play, blankDay, shareText, cleanStore, applyShields, streak, bestStreak, stats, buyShield,
  localDate, addDays, TRIES, SHIELD_PRICE, SHIELD_MAX } from './teka-logic.js';
import { load as loadWallet, save as saveWallet } from '../game/src/learn/shop.js';
import { store as hubStore } from '../hub/js/core/store.js';
import { reviewSchedule } from '../hub/js/core/review.js';

const KEY = 'denai.teka.v1';
const root = document.getElementById('teka');
const qHari = new URLSearchParams(location.search).get('hari');
const today = qHari && /^\d{4}-\d{2}-\d{2}$/.test(qHari) && location.hostname !== 'haziqbuilds.com' ? qHari : localDate();   // ?hari= only for testing, never on the live site
const P = puzzle(today);

const el = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) { if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]); }
  kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
};
const LS = (() => { try { const s = localStorage; s.length; return s; } catch (e) { return null; } })();
const read = () => { let raw = null; try { raw = JSON.parse((LS && LS.getItem(KEY)) || 'null'); } catch (e) { raw = null; } return cleanStore(raw, today); };
const write = st => { try { LS && LS.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: the game still plays */ } };

let st = applyShields(read(), today); write(st);
let day = st.days[today] || blankDay();
let a = '', b = '', note = '';

const signed = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
const rule = (A, B) => `${A} × x ${signed(B)}`;
const ARROW = { up: '↑', down: '↓', '': '✓' }, WORD = { g: 'betul', y: 'hampir', x: 'jauh' };
const tile = (v, m, name) => el('span', { class: `tile tile--${m.c}`, 'aria-label': `${name} ${v}: ${WORD[m.c]}${m.dir === 'up' ? ', jawapan lebih besar' : m.dir === 'down' ? ', jawapan lebih kecil' : ''}` }, el('b', { text: String(v) }), el('i', { 'aria-hidden': 'true', text: ARROW[m.dir] }));

function render() {
  const ex = examples(P, day.done ? TRIES - 1 : day.guesses.length);
  const head = el('header', { class: 'teka__head' },
    el('p', { class: 'kicker', text: `Teka harian #${P.no} · ${P.level}` }),
    el('h1', { text: 'Mesin nombor' }),
    el('p', { class: 'lead', text: 'Mesin ini mendarab x dengan satu nombor, kemudian menambah satu nombor. Cari kedua-duanya dalam 5 cubaan.' }));
  const machine = el('section', { class: 'machine', 'aria-labelledby': 'h-ex' },
    el('h2', { id: 'h-ex', class: 'machine__h', text: 'Apa mesin buat' }),
    el('ul', { class: 'examples' }, ex.map((e, i) => el('li', { class: i === ex.length - 1 && i > 0 && !day.done ? 'is-new' : '' }, el('span', { class: 'in', text: String(e.x) }), el('span', { class: 'arrow', 'aria-label': 'menjadi', text: '→' }), el('span', { class: 'out', text: String(e.y) })))),
    el('p', { class: 'machine__hint', text: day.done ? '' : day.guesses.length ? 'Setiap cubaan salah menunjukkan satu contoh lagi.' : 'Satu contoh dahulu. Cubaan salah membuka contoh baharu.' }));
  const rows = el('ol', { class: 'rows', 'aria-label': 'Cubaan' }, Array.from({ length: TRIES }, (_, i) => {
    const g = day.guesses[i];
    if (!g) return el('li', { class: 'row row--empty', 'aria-label': `Cubaan ${i + 1}: belum` }, el('span', { class: 'tile tile--empty' }), el('span', { class: 'op', text: '× x +' }), el('span', { class: 'tile tile--empty' }));
    const c = check(P, g);
    return el('li', { class: 'row', 'aria-label': `Cubaan ${i + 1}` }, tile(g.a, c.a, 'Darab'), el('span', { class: 'op', text: '× x +' }), tile(g.b, c.b, 'Tambah'));
  }));
  root.replaceChildren(head, machine, rows, day.done ? result() : form(), howTo());
  if (!day.done) { const f = root.querySelector('#ga'); if (f && !a) f.focus({ preventScroll: true }); }
}

function form() {
  const inp = (id, label, val, set) => el('label', { class: 'field', for: id }, el('span', { text: label }),
    el('input', { id, type: 'text', inputmode: 'numeric', pattern: '-?[0-9]*', autocomplete: 'off', maxlength: '3', value: val, 'aria-describedby': 'teka-note', oninput: e => { set(e.target.value.replace(/[^0-9-]/g, '')); } }));
  const f = el('form', { class: 'guess', onsubmit: e => { e.preventDefault(); submit(); } },
    el('div', { class: 'guess__line' }, el('span', { class: 'xin', text: 'x →' }), inp('ga', 'Darab', a, v => { a = v; }), el('span', { class: 'op', text: '× x +' }), inp('gb', 'Tambah', b, v => { b = v; })),
    el('p', { class: 'note', id: 'teka-note', text: note }),
    el('button', { class: 'dn-btn dn-btn--gold', type: 'submit', 'data-act': 'teka' }, `Teka (${TRIES - day.guesses.length} lagi)`));
  return f;
}

function submit() {
  const A = Number(a), B = Number(b);
  if (a === '' || b === '' || !Number.isInteger(A) || !Number.isInteger(B)) { note = 'Isi kedua-dua nombor dahulu (nombor bulat, boleh negatif untuk tambah).'; return render(); }
  const g = { a: A, b: B };
  note = !check(P, g).win && !fits(P, g, day.guesses.length) ? 'Petua: tekaan tadi tidak padan dengan semua contoh. Uji dengan contoh dahulu.' : '';
  day = play(P, day, g); a = ''; b = '';
  st = { ...st, days: { ...st.days, [today]: day } }; write(st);
  render();
}

function result() {
  const s = streak(st, today), best = bestStreak(st), t = stats(st), text = shareText(P, day);
  const wallet = loadWallet();
  const box = el('section', { class: 'result', 'aria-labelledby': 'h-res', 'data-result': day.won ? 'menang' : 'kalah' },
    el('h2', { id: 'h-res', text: day.won ? (day.guesses.length === 1 ? 'Sekali cuba! Luar biasa.' : `Betul dalam ${day.guesses.length} cubaan!`) : 'Hampir! Esok cuba lagi.' }),
    el('p', { class: 'answer' }, 'Peraturan hari ini: ', el('b', { text: `x → ${rule(P.a, P.b)}` })),
    el('dl', { class: 'stats' },
      el('div', {}, el('dt', { text: 'Streak' }), el('dd', { 'data-streak': s, text: `${s} hari` })),
      el('div', {}, el('dt', { text: 'Terbaik' }), el('dd', { text: `${best} hari` })),
      el('div', {}, el('dt', { text: 'Dimain' }), el('dd', { text: String(t.played) })),
      el('div', {}, el('dt', { text: 'Menang' }), el('dd', { text: t.played ? Math.round(t.won / t.played * 100) + '%' : '0%' }))),
    el('pre', { class: 'grid', 'aria-label': 'Grid untuk dikongsi' }, text),
    el('div', { class: 'actions' },
      el('button', { class: 'dn-btn dn-btn--gold', type: 'button', 'data-act': 'kongsi', onclick: e => share(text, e.currentTarget) }, 'Kongsi keputusan'),
      el('a', { class: 'dn-btn dn-btn--line', href: '/denai/' }, 'Main DENAI')),
    el('p', { class: 'next', text: `Teka-teki baharu esok (${addDays(today, 1)}). Grid tidak menunjukkan jawapan, jadi selamat dikongsi.` }),
    review(),
    shields(wallet));
  return box;
}

// Ulang kaji hari ini: Add Math questions missed before that are due again (Learning Hub, 1, 3 then 7 days)
function review() {
  let due = 0; try { due = reviewSchedule(hubStore.state().events).due.length; } catch (e) { due = 0; }
  if (!due) return null;
  return el('div', { class: 'review', 'data-review': due },
    el('h3', { text: `Ulang kaji hari ini: ${due} soalan` }),
    el('p', { text: 'Soalan Add Math yang pernah salah sudah tiba masa untuk dicuba semula. Lima minit sahaja.' }),
    el('a', { class: 'dn-btn dn-btn--line', href: '/denai/hub/#/ulang-kaji' }, 'Mula ulang kaji'));
}

function shields(wallet) {
  const msg = el('p', { class: 'shield__msg', role: 'status' });
  const full = st.shields >= SHIELD_MAX;
  const box = el('div', { class: 'shield', 'data-shields': st.shields },
    el('h3', { text: `Perisai streak: ${st.shields} / ${SHIELD_MAX}` }),
    el('p', { text: 'Terlepas sehari? Satu perisai menyelamatkan streak secara automatik. Beli dengan permata yang dikumpul dalam game DENAI, bukan dengan duit.' }),
    el('button', { class: 'dn-btn dn-btn--line', type: 'button', 'data-act': 'beli-perisai', disabled: full ? '' : null, onclick: () => {
      const r = buyShield(st, loadWallet());
      if (!r.ok) { msg.textContent = r.reason === 'full' ? 'Perisai sudah penuh.' : `Perlu ${r.need} permata lagi. Kumpul permata dalam game DENAI.`; return; }
      saveWallet({ ...loadWallet(), gems: r.wallet.gems }); st = r.store; write(st); render();
      const m = root.querySelector('.shield__msg'); if (m) m.textContent = 'Perisai dibeli!';
    } }, full ? 'Perisai penuh' : `Beli 1 perisai: ${SHIELD_PRICE} permata (ada ${wallet.gems})`),
    msg);
  return box;
}

async function share(text, btn) {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Disalin! Tampal di WhatsApp atau Threads'; }
  catch (e) { btn.textContent = 'Salin grid di atas'; }
}

function howTo() {
  return el('details', { class: 'how' }, el('summary', { text: 'Cara main' }),
    el('ul', {},
      el('li', { text: 'Mesin mengikut peraturan x → (nombor) × x + (nombor). Contoh: 2 × x + 3 menjadikan 4 kepada 11.' }),
      el('li', {}, el('b', { text: 'Hijau ✓' }), ' betul. ', el('b', { text: 'Kuning' }), ' kurang atau lebih 1. ', el('b', { text: 'Kelabu' }), ' lebih jauh. Anak panah menunjukkan sama ada jawapan lebih besar (↑) atau lebih kecil (↓).'),
      el('li', { text: 'Setiap cubaan salah membuka satu contoh baharu. Dengan dua contoh, anda boleh menyelesaikannya dengan algebra.' }),
      el('li', { text: 'Satu teka-teki sehari, sama untuk semua orang. Isnin paling mudah, hujung minggu paling mencabar.' })));
}

render();
