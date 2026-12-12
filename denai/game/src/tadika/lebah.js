// K2 "Tangkap Lebah" (prototype only): hear a number, catch the bee that carries it. Ported from the zip's Taman Nombor
// (kids_games.js lebah) onto the Kenney stage of K1: sky, clouds, pale hills, a meadow, big bees under the top bar.
// A wrong bee wiggles and the number is said again; after two misses the sign on the meadow shows the number.
import { el, img, say, later, RM, EN, TI, shell, finishCard, topBottom, PRAISE, idle } from './common.js';
import { ROUNDS, lebahRound } from './taman-logic.js';
import { WORDS } from './katak-logic.js';
import { kidsLoad, kidsUpdate, foldMiss } from './kids-save.js';

const miss = {};   // missed numbers come back more often; D4: seeded from the save when a game starts, saved when it ends

// tahap (optional): a range { lo, hi, bees } (a map level, or the free-play range from freeRange), and for a map level
// finish(root) in place of the usual finish card.
export function lebah(goHub, tahap = null) {
  let r = 0, prev = 0; const missed = {}, firstTry = [];
  kidsLoad().then(k => { Object.keys(miss).forEach(n => delete miss[n]); Object.assign(miss, k.lebah.miss); });
  const S = shell('lebah', 'Kembali ke Taman Nombor', goHub, ROUNDS);
  const next = () => { r++; S.drawDots(r); if (r >= ROUNDS) return finish(); later(start, 700); };
  const finish = () => { kidsUpdate(k => { k.lebah.plays++; k.lebah.miss = foldMiss(k.lebah.miss, missed, firstTry); }); if (tahap && tahap.finish) return tahap.finish(S.root); say('Hebat! ' + PRAISE[Math.floor(Math.random() * PRAISE.length)]); finishCard(S.root, EN + 'bee_a.png', 'Hebat!', 'Semua lebah ditangkap.', [
    { act: 'again', label: 'Main lagi', go: true, fn: () => lebah(goHub, tahap) }, { act: 'hub', label: 'Pilih permainan lain', fn: goHub }]); };
  const start = () => {
    const q = lebahRound(r, prev, miss, Math.random, tahap || {}); prev = q.target;
    S.root.dataset.round = r; S.root.dataset.target = q.target; S.stage.replaceChildren(); S.setRepeat(q.say); say(q.say);
    meadow(S.stage, { sign: true });   // the hint sign stands in the left corner
    idle(() => ({ at: S.top.querySelector('.voice'), line: q.say }));   // no tap: hear the number again (the hand shows the voice button, never the bee)
    const sign = el('div', { class: 'sign sign--hint', 'aria-hidden': 'true' }, el('b', { text: '?' }));
    const sky = el('div', { class: 'sky-area' });
    S.stage.append(sign, sky);
    sky.style.top = Math.ceil(topBottom() + 14) + 'px';
    const sr = sign.getBoundingClientRect();   // keep the bees off the hint sign: beside it (landscape) or above it (portrait)
    if (innerHeight > innerWidth) sky.style.bottom = Math.ceil(innerHeight - sr.top + 8) + 'px'; else sky.style.left = Math.ceil(sr.right + 8) + 'px';
    let misses = 0, over = false;
    const box = sky.getBoundingClientRect(), portrait = box.height > box.width, n = q.nums.length;
    const cols = portrait ? 2 : n, rows = Math.ceil(n / cols);
    const bees = q.nums.map((v, i) => {
      const b = el('button', { class: 'bee', type: 'button', 'data-n': v, 'aria-label': `Lebah nombor ${v}` },
        el('span', { class: 'bee__pic' + (RM() ? '' : ' is-fly') }, img(EN + 'bee_a.png', 'a'), img(EN + 'bee_b.png', 'b')), el('span', { class: 'bee__card', text: String(v) }));
      const c = i % cols, rr = Math.floor(i / cols), stagger = cols > 2 ? (c % 2 ? 0.22 : -0.22) : (c ? 0.18 : -0.18);
      b.style.left = ((c + 0.5) / cols * 100) + '%';
      b.style.top = (Math.min(0.85, Math.max(0.15, (rr + 0.5 + (rows === 1 ? stagger : stagger / 2)) / rows)) * 100) + '%';
      // Kenney's bee faces left: bees on the left half are flipped so every bee faces the middle (they turn as they drift)
      if (c < cols / 2) b.querySelector('.bee__pic').classList.add('is-right');
      b.addEventListener('click', () => {
        if (over) return;
        if (v === q.target) { over = true; if (!misses) firstTry.push(q.target); b.classList.add('is-caught'); say(`Ya! ${WORDS[v][0].toUpperCase() + WORDS[v].slice(1)}!`); later(next, 900); }
        else {
          misses++; miss[q.target] = (miss[q.target] || 0) + 1; missed[q.target] = (missed[q.target] || 0) + 1;
          b.classList.remove('is-wiggle'); void b.offsetWidth; b.classList.add('is-wiggle'); say(`Itu nombor ${WORDS[v]}. Cari ${WORDS[q.target]}.`);
          if (misses >= 2) { sign.querySelector('b').textContent = String(q.target); sign.classList.add('is-shown'); }   // after two misses the sign shows the number
        }
      });
      return b;
    });
    sky.append(...bees);
    // a bee is about 1.4x as tall as it is wide (picture + number card): shrink them on short screens so they never touch
    const base = bees[0].offsetWidth || 88, fit = Math.floor(Math.min(base, box.height / rows / 1.4, box.width / cols / 1.15));
    if (fit < base) sky.style.setProperty('--bee', Math.max(64, fit) + 'px');
    if (!RM()) {   // the bees drift slowly (reduced motion: they stay still)
      const t0 = performance.now();
      const fly = () => { if (over || !sky.isConnected) return; const t = (performance.now() - t0) / 1000; bees.forEach((b, i) => { b.style.translate = `${Math.sin(t * 0.7 + i * 1.7) * 14}px ${Math.sin(t * 1.3 + i) * 8}px`; b.firstChild.classList.toggle('is-right', Math.cos(t * 0.7 + i * 1.7) > 0); }); requestAnimationFrame(fly); };   // each bee turns to face the way it drifts, never flying backwards
      requestAnimationFrame(fly);
    }
  };
  S.drawDots(0); start();
}

// a meadow: one grass ground across the screen, with bushes, grass and a fence (decoration only, behind the bees)
// One tidy frame for every Taman Nombor screen: a bush in each corner with a grass tuft beside it, mirrored, nothing in the
// middle where the child plays and nothing cut off at the screen edge. `sign`: a sign stands in the left corner, so it takes
// the left bush's place (only the tuft stays, just past the sign).
export const frame = ({ sign = false, left = true, right = true } = {}) => [
  ...(left ? (sign ? [['grass.png', 'deco--tuft', 'left:calc(var(--t) * 2.4)']] : [['bush.png', '', 'left:1%'], ['grass.png', 'deco--tuft', 'left:calc(1% + var(--t) * 1.05)']]) : []),
  ...(right ? [['grass.png', 'deco--tuft deco--flip', 'right:calc(1% + var(--t) * 1.05)'], ['bush.png', 'deco--flip', 'right:1%']] : []),
].map(([f, cls, st]) => el('div', { class: ('deco ' + cls).trim(), style: st }, img(TI + f)));

export function meadow(stage, { sign = false } = {}) {   // the full-width grass ground, framed at the two corners only
  const g = el('div', { class: 'bank bank--full' }); g.append(...frame({ sign })); stage.append(g);
}
