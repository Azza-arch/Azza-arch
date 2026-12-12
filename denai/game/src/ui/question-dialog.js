// One-question dialog. Ported from zip src/ui/shell.js question().
// Changes: ES module; initial focus on the dialog, not the first answer (V2); the Rune/XP chip (zip DenaiGame) and the per-item draft badge are not part of P1 and were left out.
// Result: cb({ ok, tries, hints, asked }), where asked = the hint button was opened before the answer was final.
import { h, svg, fmt, S, modal, sfx, mascot } from './dom.js';

export function question(it, meta, cb) {
  const prev = S.current; S.keepRoot = true;
  const type = { boss_phase1: 'symbol', game_gate: 'order' }[it.type] || it.type; let tries = 0, done = false, seq = [];
  // attempt limit: 3, but never more than the number of WRONG options, so the last choice is never right by elimination
  const maxTries = type === 'order' ? 3 : Math.max(1, Math.min(3, (type === 'choose' ? it.options.length : type === 'symbol' ? 3 : 2) - 1));
  const fb = h('div', { id: 'dlg-feedback', role: 'status', 'aria-live': 'polite' }), area = h('div', {}), actions = h('div', { class: 'q-actions' });
  const title = type === 'symbol' ? ['Pilih simbol yang betul:', h('br'), h('span', { class: 'q-text', 'data-q': '1', text: `${fmt(it.a)}   ?   ${fmt(it.b)}` })]
    : type === 'order' ? (it.question_type === 'step_order' && typeof it.q === 'string' && it.q ? fmt(it.q) + ' (ketik langkah mengikut urutan)' : 'Susun dari KECIL ke BESAR (ketik mengikut urutan).') : fmt(it.q);
  const qn = (meta && meta.n) || 0, qN = (meta && meta.total) || 0, bar = qN ? h('span', { style: `width:${Math.round((qn - 1) / qN * 100)}%` }) : null;
  let asked = false;
  const tipBtn = h('button', { class: 'btn btn--ghost btn--icon q-tipbtn', type: 'button', 'data-act': 'hint', 'aria-label': 'Buka petunjuk', onclick: () => { if (done) return; asked = true; fb.replaceChildren(h('div', { class: 'tip' }, svg('bulb'), h('div', {}, h('strong', { text: 'Petunjuk: ' }), fmt(it.hints[0])))); dock.dataset.kind = 'tip'; } }, svg('bulb'), h('span', { class: 'q-tipbtn__t', text: 'Petunjuk' }));   // the word, not only an icon: a child does not know what a bare bulb or ? does
  const dock = h('div', { class: 'q-dock', 'data-kind': '' }, fb, actions);
  const el = h('div', { class: 'dialog dialog--q', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-q', 'data-qid': it.id, 'data-mode': 't1', tabindex: '-1' },
    h('div', { class: 'q-top' }, h('div', { class: 'q-exit-slot' }), qN ? h('div', { class: 'progress q-prog', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(qN), 'aria-valuenow': String(qn - 1), 'aria-label': `Kemajuan: soalan ${qn} daripada ${qN}` }, bar) : h('div', { class: 'q-prog-spacer' }), tipBtn),
    h('div', { class: 'dialog__head' }, h('span', { id: 'dlg-count', class: 'q-sub', text: meta && meta.label ? meta.label : 'Soalan' }), meta && meta.why ? h('span', { class: 'q-why', text: meta.why }) : null),
    h('div', { class: 'q-body' }, h('h2', { id: 'dlg-q', class: 'q-text', 'data-qtext': '1' }, ...[].concat(title)), area), dock);
  const m = modal(el, null); m.scrim.classList.add('scrim--q'); m.scrim.dataset.mode = 't1';
  const setFb = (kind, head, expl) => { dock.dataset.kind = kind; fb.replaceChildren(h('div', { class: 'feedback feedback--' + kind }, svg(kind === 'right' ? 'check' : 'x'), mascot(kind === 'right' ? 'happy' : 'oops'), h('div', {}, head, expl ? h('span', { class: 'expl', text: expl }) : null))); };
  const setHint = text => { dock.dataset.kind = 'hint'; fb.replaceChildren(h('div', { class: 'hint' }, svg('bulb'), h('div', {}, h('strong', { text: 'Belum tepat. Petunjuk: ' }), text))); };
  const finish = ok => {
    done = true; if (ok) sfx('right');
    if (bar) { bar.style.width = Math.round(qn / qN * 100) + '%'; bar.parentElement.setAttribute('aria-valuenow', String(qn)); }
    area.querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', 'true'));
    const b = h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'next', onclick: () => { m.close(); S.keepRoot = false; (prev === null) && (S.root.hidden = true); cb({ ok, tries, hints: Math.min(tries - 1, 2) + (ok ? 0 : 1), asked }); } }, 'Teruskan', svg('chevron'));
    actions.replaceChildren(b); b.focus();
  };
  const answerText = () => (Array.isArray(it.answer) ? it.answer.map(fmt).join(it.question_type === 'step_order' ? ' → ' : ' < ') : typeof it.answer === 'boolean' ? (it.answer ? 'Betul' : 'Salah') : fmt(it.answer));
  const check = ok => {
    if (done) return; tries++;
    if (ok) { setFb('right', 'Betul!', fmt(it.why)); mark(true); finish(true); return; }
    if (tries >= maxTries) { setFb('wrong', 'Jawapan: ' + answerText(), fmt(it.why) + ' (soalan ini akan disyorkan untuk diulang)'); mark(false, true); finish(false); return; }
    setHint(fmt(it.hints[Math.min(tries - 1, it.hints.length - 1)])); if (type === 'order') { seq = []; renderOrder(); }
  };
  const mark = (ok, reveal) => { area.querySelectorAll('[data-v]').forEach(b => { const v = b.dataset.v; const isAns = type === 'order' ? false : v === String(it.answer); if (isAns && (ok || reveal)) { b.dataset.state = 'right'; b.prepend(svg('check')); } }); };
  const wrongBtn = b => { sfx('wrong'); b.dataset.state = 'wrong'; b.setAttribute('aria-disabled', 'true'); b.prepend(svg('x')); };
  // V2 (owner-approved): on open, focus the dialog itself (tabindex -1), not the first answer, so no answer looks pre-selected.
  // Tab reaches the answers; keys 1-9 still answer (the keydown listener is on the dialog).
  let orderStarted = false;
  const focusStart = () => el.focus({ preventScroll: true });
  const simple = opts => {
    area.replaceChildren(h('div', { class: 'answers' + (type === 'symbol' ? ' answers--sym' : opts.some(o => String(o.t).length > 14) ? ' answers--col' : '') }, opts.map((o, i) => h('button', { class: 'answer', type: 'button', 'data-v': String(o.v), 'data-opt': String(i + 1), 'aria-label': o.l || null, onclick: ev => { const b = ev.currentTarget; if (b.getAttribute('aria-disabled') === 'true' || done) return; const ok = String(o.v) === String(it.answer); if (!ok) wrongBtn(b); check(ok); } }, o.t))));
    focusStart();
  };
  const renderOrder = () => {
    const tiles = it.items.map((v, i) => h('button', { class: 'answer', type: 'button', 'data-v': String(v), 'data-opt': String(i + 1), 'aria-disabled': seq.includes(v) ? 'true' : null, 'data-state': seq.includes(v) ? 'selected' : null, onclick: ev => { const b = ev.currentTarget; if (b.getAttribute('aria-disabled') === 'true' || done) return; seq.push(v); renderOrder(); if (seq.length === it.items.length) check(seq.join('|') === it.answer.join('|')); } }, fmt(v)));
    const steps = it.question_type === 'step_order', sep = steps ? '  →  ' : '  <  ';
    const sequence = h('div', { class: 'sequence' + (steps ? ' sequence--steps' : ''), 'aria-live': 'polite', 'data-seq': '1' }, seq.length ? [h('span', { class: 'sr-only', text: 'Urutan anda: ' + seq.map(fmt).join(sep) }), steps ? h('ol', {}, seq.map(v => h('li', { text: fmt(v) }))) : h('span', { 'aria-hidden': 'true', text: seq.map(fmt).join(sep) })] : h('span', { class: 'muted', text: 'Urutan anda akan muncul di sini' }));
    area.replaceChildren(h('div', { class: 'stack', style: 'gap:12px' }, h('div', { class: 'answers' + (steps ? ' answers--col' : '') }, tiles), sequence, h('div', { class: 'row' }, h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'undo', 'aria-label': 'Buang pilihan terakhir', onclick: () => { if (done || !seq.length) return; seq.pop(); renderOrder(); } }, svg('undo'), 'Buang'), h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'reset', onclick: () => { if (done) return; seq = []; renderOrder(); } }, 'Ulang'))));
    if (!orderStarted) { orderStarted = true; focusStart(); return; }
    const f = area.querySelector('.answer:not([aria-disabled="true"])'); f && f.focus();
  };
  if (type === 'choose') simple(it.options.map(o => ({ v: o, t: fmt(o) })));
  else if (type === 'symbol') simple([{ v: '<', t: '<', l: 'kurang daripada' }, { v: '=', t: '=', l: 'sama dengan' }, { v: '>', t: '>', l: 'lebih daripada' }]);
  else if (type === 'truefalse') simple([{ v: true, t: 'Betul' }, { v: false, t: 'Salah' }]);
  else renderOrder();
  el.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (/^[1-9]$/.test(e.key) && !done) { const b = area.querySelector(`[data-opt="${e.key}"]`); b && b.click(); } });
  return m;
}
