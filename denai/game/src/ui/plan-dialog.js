// Planning dialog (prototype): the Zone 4 scale bridge as real work instead of a multiple-choice question.
// 1. Measure: a map strip with the scale and a ruler the child drags (pointer) or nudges (arrow keys) to measure the gap.
// 2. Plan: choose how many 1 m planks to take from the stall.
// 3. Build: the dialog closes and the world shows the result (short: the planks fall; exact: bridge; too many: bridge + waste).
// Nothing here is a right/wrong verdict: the world shows what the plan does. Result: cb({ planks, moves, hints }).
import { h, svg, S, modal, sfx } from './dom.js';

// map in centimetres: left bank 0..3, gap 3..5 (2 cm), right bank 5..8. Scale 1 cm : 2 m, planks 1 m wide.
export const SKALA = { mapCm: 8, rulerCm: 5, gap: [3, 5], mPerCm: 2, plankM: 1, maxPlanks: 9 };

export function planSkala(cb) {
  const P = SKALA, prev = S.current; S.keepRoot = true;
  let off = 0.5, planks = 1, moves = 0, hints = 0;   // the ruler starts out of line, so the child has to place it

  // ---- 1. map + ruler (all positions in cm, drawn with the --cm unit) ----
  const ticks = Array.from({ length: P.rulerCm * 2 + 1 }, (_, i) => h('i', { class: i % 2 ? 'half' : 'cm', style: `left:calc(var(--cm) * ${i / 2})` }, i % 2 ? null : h('b', { text: String(i / 2) })));
  const ruler = h('div', { class: 'ruler', 'data-ruler': '1', role: 'slider', tabindex: '0', 'aria-label': 'Pembaris. Gerakkan dengan anak panah kiri dan kanan.', 'aria-valuemin': '0', 'aria-valuemax': String(P.mapCm - P.rulerCm), 'aria-valuenow': String(off) }, ...ticks);
  const place = () => { ruler.style.left = `calc(var(--cm) * ${off})`; ruler.setAttribute('aria-valuenow', String(off)); ruler.setAttribute('aria-valuetext', `Sifar pembaris pada ${String(off).replace('.', ',')} cm peta`); };
  const map = h('div', { class: 'pmap', 'aria-hidden': 'true' },
    h('div', { class: 'pmap__bank', style: `left:0;width:calc(var(--cm) * ${P.gap[0]})` }),
    h('div', { class: 'pmap__gap', style: `left:calc(var(--cm) * ${P.gap[0]});width:calc(var(--cm) * ${P.gap[1] - P.gap[0]})` }),
    h('div', { class: 'pmap__bank', style: `left:calc(var(--cm) * ${P.gap[1]});right:0` }),
    h('span', { class: 'pmap__tag', style: `left:calc(var(--cm) * ${(P.gap[0] + P.gap[1]) / 2})`, text: 'jurang' }));
  const wrap = h('div', { class: 'pmeasure', style: `--n:${P.mapCm};--rl:${P.rulerCm}` }, map, ruler);
  const step = d => { off = Math.max(0, Math.min(P.mapCm - P.rulerCm, Math.round((off + d) * 4) / 4)); moves++; place(); };
  ruler.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); step(-0.25); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(0.25); } });
  ruler.addEventListener('pointerdown', e => {
    e.preventDefault(); ruler.setPointerCapture(e.pointerId); ruler.classList.add('is-drag');
    const cm = map.getBoundingClientRect().width / P.mapCm, x0 = e.clientX, o0 = off;
    const mv = ev => { off = Math.max(0, Math.min(P.mapCm - P.rulerCm, Math.round((o0 + (ev.clientX - x0) / cm) * 4) / 4)); place(); };
    const up = () => { moves++; ruler.classList.remove('is-drag'); ruler.removeEventListener('pointermove', mv); ruler.removeEventListener('pointerup', up); ruler.removeEventListener('pointercancel', up); };
    ruler.addEventListener('pointermove', mv); ruler.addEventListener('pointerup', up); ruler.addEventListener('pointercancel', up);
  });
  place();

  // ---- 2. plan: planks from the stall ----
  const out = h('output', { class: 'pplan__n', 'data-planks': '1', 'aria-live': 'polite' });
  const row = h('div', { class: 'pplan__row', 'aria-hidden': 'true' });
  const draw = () => { out.textContent = `${planks} papan = ${planks * P.plankM} m`; out.dataset.planks = String(planks); row.replaceChildren(...Array.from({ length: planks }, () => h('i'))); minus.setAttribute('aria-disabled', String(planks <= 1)); plus.setAttribute('aria-disabled', String(planks >= P.maxPlanks)); };
  const minus = h('button', { class: 'pbtn', type: 'button', 'data-act': 'minus', 'aria-label': 'Kurang satu papan', onclick: () => { if (planks > 1) { planks--; sfx('tap'); draw(); } } }, '−');
  const plus = h('button', { class: 'pbtn', type: 'button', 'data-act': 'plus', 'aria-label': 'Tambah satu papan', onclick: () => { if (planks < P.maxPlanks) { planks++; sfx('tap'); draw(); } } }, '+');
  draw();

  const HINTS = ['Letak angka 0 pembaris di tebing kiri jurang, kemudian baca angka di tebing kanan.', `Skala 1 cm : ${P.mPerCm} m. Darab bacaan pembaris dengan ${P.mPerCm} untuk dapat lebar sebenar. Satu papan selebar ${P.plankM} m.`];
  const tip = h('div', { class: 'phint', role: 'status', 'aria-live': 'polite' });
  const tipBtn = h('button', { class: 'btn btn--ghost', type: 'button', 'data-act': 'hint', onclick: () => { tip.replaceChildren(svg('bulb'), h('span', { text: HINTS[Math.min(hints, HINTS.length - 1)] })); hints++; } }, svg('bulb'), 'Petunjuk');
  const build = h('button', { class: 'btn btn--primary', type: 'button', 'data-act': 'build', onclick: () => { m.close(); S.keepRoot = false; (prev === null) && (S.root.hidden = true); cb({ planks, moves, hints }); } }, 'Bina jambatan');

  const el = h('div', { class: 'dialog dialog--plan', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'plan-t', 'data-plan': 'skala', tabindex: '-1' },
    h('div', { class: 'dialog__head' }, h('span', { class: 'q-sub', text: 'Pelan kerja · Skala peta' })),
    h('h2', { id: 'plan-t', class: 'plan-t' }, 'Bina jambatan merentas jurang berduri'),
    h('div', { class: 'psteps' }, h('section', { class: 'pstep' }, h('h3', {}, h('b', { text: '1' }), 'Ukur jurang pada peta'), h('p', { class: 'pscale' }, 'Skala peta: ', h('b', { text: `1 cm : ${P.mPerCm} m` })), wrap),
    h('section', { class: 'pstep' }, h('h3', {}, h('b', { text: '2' }), `Ambil papan dari gerai (setiap papan ${P.plankM} m)`), h('div', { class: 'pplan' }, minus, out, plus), row)),
    tip,
    h('div', { class: 'pactions' }, tipBtn, build));
  const m = modal(el, null); m.scrim.classList.add('scrim--plan');
  el.focus({ preventScroll: true });
  return el;
}

// After the build: one short line from the mascot about what the plan did (shown as the world's toast by the scene).
export function skalaVerdict(planks) {
  const need = (SKALA.gap[1] - SKALA.gap[0]) * SKALA.mPerCm / SKALA.plankM;
  if (planks < need) return { ok: false, need, text: `${planks} papan = ${planks} m. Jurang lebih lebar. Ukur semula pada peta.` };
  if (planks === need) return { ok: true, need, text: `Tepat! 2 cm × ${SKALA.mPerCm} m = ${need} m, jadi ${need} papan. Tiada kayu terbazir.` };
  return { ok: true, need, waste: planks - need, text: `Jambatan siap, tetapi ${planks - need} papan terbazir. ${need} papan sudah cukup.` };
}
