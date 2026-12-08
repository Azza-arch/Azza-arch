// Work plans for the DENAI map: every world puzzle is a small job (measure, plan, build) instead of a multiple-choice question.
// Each plan only collects the child's plan; the scene then shows what the plan does in the world (a lift stops at the wrong
// floor, cut logs leave offcuts, a fountain clogs, a key does not fit...). The verdict functions are pure, so tests can use them.
// Shared look: plan.css (the same sheet as the scale-map plan in plan-dialog.js).
import { h, svg, S, modal, sfx } from './dom.js';

// ---------- shared pieces ----------
export function stepper({ name, min, max, value, label, unit = '', onChange }) {
  let v = value;
  const out = h('output', { class: 'pstep__val', 'data-val': name, 'aria-live': 'polite' });
  const minus = h('button', { class: 'pbtn', type: 'button', 'data-act': name + '-minus', 'aria-label': label + ': kurang satu', onclick: () => set(v - 1) }, '−');
  const plus = h('button', { class: 'pbtn', type: 'button', 'data-act': name + '-plus', 'aria-label': label + ': tambah satu', onclick: () => set(v + 1) }, '+');
  const set = n => { if (n < min || n > max) return; if (n !== v) sfx('tap'); v = n; draw(); onChange && onChange(v); };
  const draw = () => { out.textContent = v + unit; out.dataset.n = String(v); minus.setAttribute('aria-disabled', String(v <= min)); plus.setAttribute('aria-disabled', String(v >= max)); };
  draw();
  return { el: h('div', { class: 'pplan' }, minus, out, plus), get: () => v, set };
}

// One sheet: kicker, title, numbered steps, hints that point at the world, and the build button.
function sheet({ id, kicker, title, steps, hints, build, onBuild }) {
  const prev = S.current; S.keepRoot = true; let shown = 0;
  const tip = h('div', { class: 'phint', role: 'status', 'aria-live': 'polite' });
  const tipBtn = h('button', { class: 'btn btn--ghost', type: 'button', 'data-act': 'hint', onclick: () => { tip.replaceChildren(svg('bulb'), h('span', { text: hints[Math.min(shown, hints.length - 1)] })); shown++; } }, svg('bulb'), 'Petunjuk');
  const go = h('button', { class: 'btn btn--primary', type: 'button', 'data-act': 'build', onclick: () => { m.close(); S.keepRoot = false; (prev === null) && (S.root.hidden = true); onBuild(shown); } }, build);
  const el = h('div', { class: 'dialog dialog--plan', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'plan-t', 'data-plan': id, tabindex: '-1' },
    h('div', { class: 'dialog__head' }, h('span', { class: 'q-sub', text: 'Pelan kerja · ' + kicker })),
    h('h2', { id: 'plan-t', class: 'plan-t', text: title }),
    h('div', { class: 'psteps' }, steps.map(([t, ...body], i) => h('section', { class: 'pstep' }, h('h3', {}, h('b', { text: String(i + 1) }), t), ...body))),
    tip, h('div', { class: 'pactions' }, tipBtn, go));
  const m = modal(el, null); m.scrim.classList.add('scrim--plan'); el.focus({ preventScroll: true });
  return el;
}
const p = (text, cls = 'pnote') => h('p', { class: cls }, text);

// ---------- Zone 1a: the mine lift (integers) ----------
// The key is in the store room on floor -4. The lift only has two buttons, "down 3" and "up 2". Plan the trip (at most 5 moves).
export const LIFT = { start: 0, key: -4, down: -3, up: 2, top: 1, bottom: -6, max: 5 };
export const liftEnd = moves => moves.reduce((a, b) => a + b, LIFT.start);
export function liftVerdict(moves) {
  const end = liftEnd(moves);
  if (end !== LIFT.key) return { ok: false, text: `Lif berhenti di tingkat ${fmtInt(end)}. Kunci ada di tingkat ${fmtInt(LIFT.key)}. Rancang semula.` };
  return { ok: true, best: moves.length === 3, text: `${moves.map(fmtInt).join(' ')} = ${fmtInt(end)}. Kunci diambil, gerbang terbuka!` + (moves.length > 3 ? ' (Boleh juga dalam 3 gerakan.)' : '') };
}
export const fmtInt = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
export function planLift(cb) {
  const L = LIFT, moves = [];
  const floors = [], shaft = h('div', { class: 'lift', 'aria-hidden': 'true' });
  for (let f = L.top; f >= L.bottom; f--) { const r = h('div', { class: 'lift__floor' + (f === 0 ? ' is-ground' : '') + (f === L.key ? ' is-key' : ''), 'data-f': String(f) }, h('span', { text: fmtInt(f) }), f === L.key ? h('i', { class: 'lift__key', text: 'kunci' }) : null); floors.push(r); shaft.append(r); }
  const car = h('div', { class: 'lift__car' }); shaft.append(car);
  const list = h('div', { class: 'lift__plan', 'data-plan-moves': '' });
  const now = h('p', { class: 'pnote', 'aria-live': 'polite' });
  const down = h('button', { class: 'btn btn--secondary lift__btn', type: 'button', 'data-act': 'down', onclick: () => add(L.down) }, '▼ Turun 3');
  const up = h('button', { class: 'btn btn--secondary lift__btn', type: 'button', 'data-act': 'up', onclick: () => add(L.up) }, '▲ Naik 2');
  const undo = h('button', { class: 'btn btn--secondary lift__btn', type: 'button', 'data-act': 'undo', onclick: () => { moves.pop(); draw(); } }, '⌫ Padam');
  const add = d => { const e = liftEnd(moves) + d; if (moves.length >= L.max || e < L.bottom || e > L.top) return; sfx('tap'); moves.push(d); draw(); };
  const draw = () => {
    const e = liftEnd(moves), i = L.top - e; car.style.top = `calc(${i} * var(--fl))`;
    list.dataset.planMoves = moves.join(','); list.replaceChildren(...(moves.length ? moves.map(m => h('b', { class: m < 0 ? 'dn' : 'upm', text: fmtInt(m) })) : [h('span', { text: 'Belum ada gerakan' })]));
    now.textContent = `Lif akan berhenti di tingkat ${fmtInt(e)}. Gerakan: ${moves.length} / ${L.max}`;
    down.setAttribute('aria-disabled', String(moves.length >= L.max || e + L.down < L.bottom)); up.setAttribute('aria-disabled', String(moves.length >= L.max || e + L.up > L.top)); undo.setAttribute('aria-disabled', String(!moves.length));
  };
  draw();
  return sheet({ id: 'lift', kicker: 'Integer', title: 'Ambil kunci gerbang dari bilik stor lombong',
    steps: [['Baca papan lif', p(`Kunci ada di tingkat ${fmtInt(L.key)}. Lif bermula di permukaan (0). Butang lif hanya dua: turun 3 dan naik 2.`), shaft],
      ['Rancang perjalanan lif', h('div', { class: 'lift__btns' }, down, up, undo), list, now]],
    hints: ['Turun 3 dua kali membawa lif ke tingkat berapa?', 'Dari tingkat −6, naik 2 sampai ke tingkat berapa?'],
    build: 'Hantar lif', onBuild: hints => cb({ moves: [...moves], hints }) });
}

// ---------- Zone 2: the saw (HCF) ----------
export const SAW = { logs: [12, 18], best: 6 };
export function sawVerdict(L) {
  const [a, b] = SAW.logs, ra = a % L, rb = b % L;
  if (ra || rb) return { ok: false, text: `Ada baki kayu: ${[ra && `${a} m → baki ${ra} m`, rb && `${b} m → baki ${rb} m`].filter(Boolean).join(', ')}. Papan mesti sama panjang tanpa baki.` };
  const n = a / L + b / L, cuts = n - 2;
  if (L === SAW.best) return { ok: true, best: true, n, text: `Papan ${L} m: ${a / L} + ${b / L} = ${n} papan, hanya ${cuts} potongan. Tiada baki!` };
  return { ok: true, best: false, n, text: `Jambatan siap, tetapi ${n} papan ${L} m perlu ${cuts} potongan. Papan paling panjang tanpa baki ialah ${SAW.best} m.` };
}
export function planSaw(cb) {
  const [a, b] = SAW.logs, bars = {};
  const bar = len => { const el = h('div', { class: 'saw__log', style: `--w:${len / b}` }); bars[len] = el; return h('div', { class: 'saw__row' }, h('span', { class: 'saw__len', text: len + ' m' }), el); };
  const count = h('p', { class: 'pnote', 'aria-live': 'polite' });
  const draw = L => {
    [a, b].forEach(len => { const n = Math.floor(len / L), r = len % L, el = bars[len];
      el.replaceChildren(...Array.from({ length: n }, () => h('i', { style: `flex:${L}` })), ...(r ? [h('i', { class: 'is-waste', style: `flex:${r}`, title: 'baki' }, h('em', { text: r + ' m' }))] : [])); });
    const ra = a % L, rb = b % L;
    count.textContent = `${a} m → ${Math.floor(a / L)} papan${ra ? `, baki ${ra} m` : ''}. ${b} m → ${Math.floor(b / L)} papan${rb ? `, baki ${rb} m` : ''}.`;
  };
  const st = stepper({ name: 'len', min: 1, max: 12, value: 4, label: 'Panjang setiap papan', unit: ' m', onChange: draw });
  const logs = h('div', { class: 'saw' }, bar(a), bar(b)); draw(st.get());
  return sheet({ id: 'saw', kicker: 'FSTB', title: 'Potong kayu untuk jambatan sungai',
    steps: [['Lihat kayu yang ada', p(`Dua batang kayu: ${a} m dan ${b} m. Jambatan perlukan papan yang sama panjang. Kayu yang berbaki terbuang.`), logs],
      ['Pilih panjang potongan', st.el, count]],
    hints: [`Panjang yang tiada baki mesti faktor ${a} dan juga faktor ${b}.`, 'Papan lebih panjang bermakna kurang potongan. Pilih faktor sepunya yang paling besar.'],
    build: 'Potong kayu', onBuild: hints => cb({ L: st.get(), hints }) });
}

// ---------- Zone 3: the drop timetable (LCM) ----------
export const KSTK = { a: 4, b: 6, span: 24, best: 12 };
export function kstkVerdict(T) {
  const A = T % KSTK.a === 0, B = T % KSTK.b === 0;
  if (!(A && B)) return { ok: false, text: `Pada saat ${T}: ${A ? 'A turun' : 'A masih di atas'}, ${B ? 'B turun' : 'B masih di atas'}. Kedua-duanya mesti turun serentak.` };
  return { ok: true, best: T === KSTK.best, text: T === KSTK.best ? `Saat ${T}: A (gandaan ${KSTK.a}) dan B (gandaan ${KSTK.b}) turun serentak. Jam ditetapkan!` : `Saat ${T} pun serentak, tetapi saat ${KSTK.best} lebih awal. Jam ditetapkan ke ${T} s.` };
}
export function planKstk(cb) {
  const K = KSTK, rows = {};
  const grid = h('div', { class: 'tt', style: `--n:${K.span}` },
    h('span', { class: 'tt__lab', text: 's' }), ...Array.from({ length: K.span }, (_, i) => h('span', { class: 'tt__n', text: String(i + 1) })),
    ...['A', 'B'].flatMap(r => [h('span', { class: 'tt__lab', text: r + (r === 'A' ? ' · 4 s' : ' · 6 s') }), ...Array.from({ length: K.span }, (_, i) => {
      const c = h('button', { class: 'tt__c', type: 'button', 'data-row': r, 'data-s': String(i + 1), 'aria-pressed': 'false', 'aria-label': `${r} turun pada saat ${i + 1}?`, onclick: () => { const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', String(on)); sfx('tap'); } });
      (rows[r] = rows[r] || []).push(c); return c; })]));
  const st = stepper({ name: 'jump', min: 1, max: K.span, value: 1, label: 'Saat untuk melompat', unit: ' s' });
  return sheet({ id: 'kstk', kicker: 'GSTK', title: 'Tetapkan jam lompatan merentas gaung',
    steps: [['Tandakan bila setiap platform turun', p(`Platform A turun setiap ${K.a} saat, B setiap ${K.b} saat. Ketik petak untuk menanda (ini kertas kerja kamu).`), grid],
      ['Pilih saat untuk melompat', p('Lompat bila A dan B turun serentak.'), st.el]],
    hints: [`Tanda saat ${K.a}, ${K.a * 2}, ${K.a * 3}... di baris A, dan ${K.b}, ${K.b * 2}... di baris B.`, 'Cari saat pertama yang ditanda pada kedua-dua baris.'],
    build: 'Tetapkan jam', onBuild: hints => cb({ T: st.get(), marks: Object.fromEntries(Object.entries(rows).map(([r, cs]) => [r, cs.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => +c.dataset.s)])), hints }) });
}

// ---------- Zone 4b: the fountain tank (ratio) ----------
export const TANK = { syrup: 3, ratio: [1, 4], max: 20 };
export function tankVerdict(w) {
  const need = TANK.syrup * TANK.ratio[1] / TANK.ratio[0];
  if (w < need) return { ok: false, text: `3 : ${w} terlalu pekat. Air pancut tersumbat. Campuran mesti 1 : 4.` };
  if (w > need) return { ok: false, text: `3 : ${w} terlalu cair. Pancutan lemah dan pudar. Campuran mesti 1 : 4.` };
  return { ok: true, text: `1 : 4 = 3 : ${need}. Campuran tepat, air pancut naik tinggi!` };
}
export function planTank(cb) {
  const T = TANK, tank = h('div', { class: 'tank', 'aria-hidden': 'true' }), mix = h('div', { class: 'tank__mix' }), fill = h('div', { class: 'tank__buckets' });
  tank.append(mix);
  const draw = w => { mix.style.height = `${(T.syrup + w) / (T.syrup + T.max) * 100}%`;
    fill.replaceChildren(...Array.from({ length: T.syrup }, () => h('i', { class: 'is-syrup' })), ...Array.from({ length: w }, () => h('i'))); };
  const st = stepper({ name: 'water', min: 0, max: T.max, value: 0, label: 'Baldi air', unit: ' baldi air', onChange: draw }); draw(0);
  return sheet({ id: 'tank', kicker: 'Nisbah', title: 'Bancuh pewarna untuk air pancut',
    steps: [['Baca arahan pada tangki', p(`Pewarna pekat : air = ${T.ratio[0]} : ${T.ratio[1]}. Ada ${T.syrup} baldi pewarna pekat, semuanya mesti digunakan.`), h('div', { class: 'tank__wrap' }, tank, fill)],
      ['Tambah air', st.el]],
    hints: ['1 baldi pewarna perlukan 4 baldi air.', `Ada ${T.syrup} baldi pewarna: darab kedua-dua sebutan nisbah dengan ${T.syrup}.`],
    build: 'Isi tangki', onBuild: hints => cb({ w: st.get(), hints }) });
}

// ---------- Zone 5a: ordering the throne key (algebraic expression) ----------
export const KEY = { perTooth: 3, fee: 2, pins: 4, purse: 20 };
export function keyVerdict(n, pay) {
  const price = KEY.perTooth * n + KEY.fee;
  if (pay < price) return { ok: false, text: `Kunci ${n} gigi berharga 3(${n}) + 2 = ${price} syiling. Bayaran ${pay} tidak cukup.` };
  if (n !== KEY.pins) return { ok: false, text: `Kunci ${n} gigi tidak muat: lubang kunci ada ${KEY.pins} pin. Kira pin dahulu.` };
  if (pay > price) return { ok: true, text: `Kunci siap! Harga 3(${n}) + 2 = ${price}. Tukang pulangkan baki ${pay - price} syiling.` };
  return { ok: true, best: true, text: `3(${n}) + 2 = ${price} syiling, bayaran tepat. Kunci muat, pintu terbuka!` };
}
export function planKey(cb) {
  const K = KEY, hole = h('div', { class: 'keyhole', 'aria-label': `Lubang kunci dengan ${K.pins} pin`, role: 'img' }, ...Array.from({ length: K.pins }, () => h('i')));
  const coins = h('div', { class: 'coins', 'aria-hidden': 'true' });
  const teeth = stepper({ name: 'teeth', min: 1, max: 8, value: 1, label: 'Bilangan gigi kunci', unit: ' gigi' });
  const pay = stepper({ name: 'pay', min: 0, max: K.purse, value: 0, label: 'Syiling dibayar', unit: ' syiling', onChange: n => coins.replaceChildren(...Array.from({ length: n }, () => h('i'))) });
  return sheet({ id: 'key', kicker: 'Ungkapan algebra', title: 'Tempah kunci pintu takhta',
    steps: [['Kira pin pada lubang kunci', p('Setiap pin perlukan satu gigi pada kunci.'), hole, teeth.el],
      ['Bayar tukang kunci', p(`Harga: ${K.perTooth} syiling setiap gigi + ${K.fee} syiling upah, iaitu (${K.perTooth}x + ${K.fee}) syiling untuk x gigi. Kamu ada ${K.purse} syiling.`), pay.el, coins]],
    hints: ['Kira pin pada lubang kunci: itulah nilai x.', `Gantikan x dalam ${K.perTooth}x + ${K.fee}: darab dahulu, kemudian tambah ${K.fee}.`],
    build: 'Tempah kunci', onBuild: hints => cb({ n: teeth.get(), pay: pay.get(), hints }) });
}

// ---------- Zone 5b: the balance (linear equation) ----------
export const BAL = { x: 5, left: 3, right: 8 };
export function balVerdict(l, r) {
  const tilt = BAL.x + l - r;
  if (tilt !== 0) return { ok: false, text: `Neraca condong ke ${tilt > 0 ? 'kiri' : 'kanan'}. Angkat pemberat yang sama dari kedua-dua belah supaya ia kekal seimbang.` };
  if (l > 0) return { ok: false, text: `Neraca seimbang, tetapi masih ada ${l} pemberat di sebelah x. Asingkan x dahulu.` };
  return { ok: true, text: `x + 3 − 3 = 8 − 3, jadi x = ${r}. Semak: ${r} + 3 = 8. Neraca seimbang!` };
}
export function planBalance(cb) {
  let l = BAL.left, r = BAL.right;
  const beam = h('div', { class: 'bal__beam' }), L = h('div', { class: 'bal__pan' }), R = h('div', { class: 'bal__pan' });
  beam.append(L, R);
  const scene = h('div', { class: 'bal', 'aria-hidden': 'true' }, beam, h('div', { class: 'bal__post' }));
  const eq = h('p', { class: 'bal__eq', 'aria-live': 'polite', 'data-eq': '' });
  const draw = () => {
    L.replaceChildren(h('b', { class: 'bal__x', text: 'x' }), ...Array.from({ length: l }, () => h('i')));
    R.replaceChildren(...Array.from({ length: r }, () => h('i')));
    beam.style.setProperty('--tilt', `${Math.max(-12, Math.min(12, (BAL.x + l - r) * -4))}deg`);
    eq.textContent = `x${l ? ' + ' + l : ''} ${BAL.x + l === r ? '=' : BAL.x + l > r ? '>' : '<'} ${r}`; eq.dataset.eq = `${l},${r}`;
    bL.setAttribute('aria-disabled', String(!l)); bR.setAttribute('aria-disabled', String(!r)); bB.setAttribute('aria-disabled', String(!l || !r));
  };
  const bL = h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'take-left', onclick: () => { if (l) { l--; sfx('tap'); draw(); } } }, 'Angkat 1 dari kiri');
  const bR = h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'take-right', onclick: () => { if (r) { r--; sfx('tap'); draw(); } } }, 'Angkat 1 dari kanan');
  const bB = h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'take-both', onclick: () => { if (l && r) { l--; r--; sfx('tap'); draw(); } } }, 'Angkat 1 dari kedua-dua belah');
  const bZ = h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'reset', onclick: () => { l = BAL.left; r = BAL.right; draw(); } }, 'Letak semula');
  draw();
  return sheet({ id: 'balance', kicker: 'Persamaan linear', title: 'Cari berat kotak x dengan neraca',
    steps: [['Lihat neraca', p('Kotak x dan 3 pemberat di kiri, 8 pemberat di kanan. Neraca seimbang: x + 3 = 8.'), scene, eq],
      ['Asingkan x tanpa mencondongkan neraca', h('div', { class: 'bal__btns' }, bB, bL, bR, bZ)]],
    hints: ['Kalau angkat dari satu belah sahaja, neraca condong.', 'Angkat 1 dari kedua-dua belah sehingga x tinggal seorang diri. Kira pemberat di kanan.'],
    build: 'Siap', onBuild: hints => cb({ l, r, hints }) });
}
