// K2 "Ketik dan Kira" (prototype only): tap each ladybug to count it (each gets its number), then choose how many.
// Ported from the zip's Taman Nombor (kids_games.js kira) onto the Kenney stage: the ladybugs stand on the meadow and on
// floating grass ledges, like a platformer level. A wrong answer brings the ladybugs back to count again.
import { el, img, say, later, EN, TI, shell, finishCard, topBottom, PRAISE, idle, captionDup } from './common.js';
import { ROUNDS, kiraRound } from './taman-logic.js';
import { WORDS } from './katak-logic.js';
import { meadow } from './lebah.js';
import { kidsLoad, kidsUpdate, foldMiss } from './kids-save.js';

const miss = {};   // D4: seeded from the save when a game starts, saved when it ends

// tahap (optional, a map level from peta-logic.js): its range, and finish(root) in place of the usual finish card.
export function kira(goHub, tahap = null) {
  let r = 0, prev = 0; const missed = {}, firstTry = [];
  kidsLoad().then(k => { Object.keys(miss).forEach(n => delete miss[n]); Object.assign(miss, k.kira.miss); });
  const S = shell('kira', 'Kembali ke Taman Nombor', goHub, ROUNDS);
  const next = () => { r++; S.drawDots(r); if (r >= ROUNDS) return finish(); later(start, 700); };
  const finish = () => { kidsUpdate(k => { k.kira.plays++; k.kira.miss = foldMiss(k.kira.miss, missed, firstTry); }); if (tahap && tahap.finish) return tahap.finish(S.root); say('Hebat! ' + PRAISE[Math.floor(Math.random() * PRAISE.length)]); finishCard(S.root, EN + 'ladybug_rest.png', 'Hebat!', 'Semua kepik dikira.', [
    { act: 'again', label: 'Main lagi', go: true, fn: () => kira(goHub, tahap) }, { act: 'hub', label: 'Pilih permainan lain', fn: goHub }]); };
  const start = () => {
    const q = kiraRound(r, prev, miss, Math.random, tahap || {}); prev = q.n;
    S.root.dataset.round = r; S.root.dataset.target = q.n; S.stage.replaceChildren(); S.setRepeat(q.say); say(q.say);
    meadow(S.stage);
    let counted = 0, phase = 'count', wrong = false;
    // no tap: counting -> the hand taps the next ladybug to count; choosing -> the question is said again (no hand on an answer)
    idle(() => (phase === 'count' ? { at: S.stage.querySelector('.bug:not([data-counted])'), line: 'Ketik setiap kepik dan kira!' } : phase === 'ask' ? { at: null, line: 'Berapa kepik? Pilih satu nombor.' } : {}));
    // rows: the meadow, then floating grass ledges above it. Pick the number of rows that gives the biggest ladybugs that fit
    // between the top bar and the meadow (each ledge row needs the bug, its ledge and room for the number tag).
    const avail = innerHeight - topBottom() - S.stage.querySelector('.bank').getBoundingClientRect().height - 12, wide = innerWidth * 0.92;
    let best = null;
    for (let rows = 1; rows <= Math.min(3, q.n); rows++) {
      const per = Math.ceil(q.n / rows), bug = Math.min(112, wide / (per * 1.2 + 0.6), avail / ((rows - 1) * 1.9 + 1.45));
      if (!best || bug > best.bug + 4) best = { rows, per, bug };
    }
    const bug = Math.floor(best.bug), tileH = Math.round(bug * 0.5);
    S.stage.style.setProperty('--bug', bug + 'px'); S.stage.style.setProperty('--lift', Math.round(bug * 1.9) + 'px');
    const groups = Array.from({ length: best.rows }, (_, i) => Math.min(best.per, q.n - i * best.per)).filter(k => k > 0);
    const bugs = [];
    groups.forEach((k, i) => {
      const row = el('div', { class: 'ledge' + (i ? '' : ' ledge--ground'), style: `--i:${i};--shift:${i % 2 ? 1 : -1}` });
      for (let j = 0; j < k; j++) {
        const b = el('button', { class: 'bug', type: 'button', 'aria-label': 'Kepik', 'data-bug': bugs.length }, img(EN + 'ladybug_rest.png'));
        if (Math.random() < 0.5) b.querySelector('img').style.transform = 'scaleX(-1)';
        b.addEventListener('click', () => tap(b)); bugs.push(b); row.append(b);
      }
      if (i) {   // a Kenney grass ledge under the bugs: left end, middle tiles, right end
        const n = Math.max(2, Math.ceil((k * bug * 1.2 + bug * 0.6) / tileH));
        row.append(el('div', { class: 'ledge__strip', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, t) => img(TI + 'terrain_grass_horizontal_' + (t === 0 ? 'left' : t === n - 1 ? 'right' : 'middle') + '.png'))));
      }
      S.stage.append(row);
    });
    function tap(b) {
      if (phase !== 'count' || b.dataset.counted) return;
      counted++; b.dataset.counted = String(counted); b.disabled = true; b.querySelector('img').src = EN + 'ladybug_walk_a.png';
      b.append(el('span', { class: 'bug__tag', text: String(counted) })); say(WORDS[counted]);
      if (counted === q.n) { phase = 'ask'; later(ask, 700); }
    }
    function ask() {
      const box = el('div', { class: 'ask ask--dock', role: 'group', 'aria-label': 'Berapa kepik?', 'data-ask': '1' }, el('p', { text: 'Berapa kepik?' }), el('div', {}, q.options.map(v =>
        el('button', { class: 'choice', type: 'button', 'data-choice': v, 'aria-label': String(v), onclick: e => pick(e.currentTarget, v, box) }, String(v)))));
      S.stage.append(box); S.setRepeat('Berapa kepik?'); say('Berapa kepik?'); captionDup(); box.querySelector('button').focus({ preventScroll: true });
    }
    function pick(btn, v, box) {
      if (phase !== 'ask') return;
      if (v === q.n) { if (!wrong) firstTry.push(q.n); phase = 'done'; btn.classList.add('is-right'); say(`Ya! Ada ${WORDS[q.n]} kepik!`); bugs.forEach((b, i) => later(() => b.classList.add('is-away'), 120 * i)); later(next, 1100); }
      else {   // count again: the ladybugs come back, nothing is called wrong
        miss[q.n] = (miss[q.n] || 0) + 1; missed[q.n] = (missed[q.n] || 0) + 1; wrong = true; phase = 'count'; counted = 0; box.remove(); say('Hampir! Kita kira sekali lagi.'); S.setRepeat('Ketik setiap kepik dan kira!');
        bugs.forEach(b => { delete b.dataset.counted; b.disabled = false; b.querySelector('img').src = EN + 'ladybug_rest.png'; const t = b.querySelector('.bug__tag'); if (t) t.remove(); });
      }
    }
  };
  S.drawDots(0); start();
}
