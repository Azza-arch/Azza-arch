// DENAI · Pelajaran pantas 1.1 Fungsi (prototype).
// One idea per screen · one button (SEMAK → TERUSKAN) · instant feedback · missed questions come back at the end.
// Content is taken from the published 1.1 note (app/addmath/src/content/notes/t4-1/s1-1.js).

const $ = (id) => document.getElementById(id);
const stage = $('stage'), go = $('go'), foot = $('foot');
const LINKS = {
  next: '/denai/hub/#/nota/t4-1/1.2',
  note: '/denai/hub/#/nota/t4-1/1.1',
  game: '/denai/main/',
};

// ---------- tiny maths helper: m`f(<i>x</i>) = 2<i>x</i> + 1` ----------
const M = (s) => `<span class="m">${s.replace(/-/g, '−')}</span>`;
const fx = (rhs, v = 'x') => M(`<i>f</i>(<i>${v}</i>) = ${rhs}`);

// ---------- arrow diagram (inline SVG) ----------
function mapSvg({ domain, codomain, pairs, from = 'Objek', to = 'Imej', draw = false, w = 300 }) {
  const n = Math.max(domain.length, codomain.length), rowH = 40, top = 34, h = top + n * rowH + 14;
  const lx = 62, rx = w - 62;
  const y = (i, len) => top + 14 + (i + (n - len) / 2) * rowH + rowH / 2 - 8;
  const pos = (arr, v) => arr.indexOf(v);
  let s = `<svg class="map${draw ? ' draw' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Rajah anak panah: ${pairs.map(([a, b]) => `${a} ke ${b}`).join(', ')}">`;
  s += `<text class="cap" x="${lx}" y="16" text-anchor="middle">${from.toUpperCase()}</text><text class="cap" x="${rx}" y="16" text-anchor="middle">${to.toUpperCase()}</text>`;
  s += `<rect class="set" x="${lx - 30}" y="${top - 6}" width="60" height="${n * rowH + 12}" rx="28"/><rect class="set" x="${rx - 30}" y="${top - 6}" width="60" height="${n * rowH + 12}" rx="28"/>`;
  pairs.forEach(([a, b], k) => {
    const y1 = y(pos(domain, a), domain.length) + 6, y2 = y(pos(codomain, b), codomain.length) + 6;
    const x1 = lx + 22, x2 = rx - 30, ang = Math.atan2(y2 - y1, x2 - x1), d = `${k * 0.18}s`;
    const hx = x2 + 8 * Math.cos(ang), hy = y2 + 8 * Math.sin(ang);
    const p = (r, t) => `${hx - 12 * Math.cos(ang - t)},${hy - 12 * Math.sin(ang - t)}`;
    s += `<path class="arr" style="animation-delay:${d}" d="M${x1},${y1} L${x2},${y2}"/>`;
    s += `<polygon class="head" style="animation-delay:calc(${d} + .4s)" points="${hx},${hy} ${p(0, 0.45)} ${p(0, -0.45)}"/>`;
  });
  domain.forEach((v, i) => { s += `<text x="${lx}" y="${y(i, domain.length) + 12}" text-anchor="middle">${String(v).replace('-', '−')}</text>`; });
  codomain.forEach((v, i) => { s += `<text x="${rx}" y="${y(i, codomain.length) + 12}" text-anchor="middle">${String(v).replace('-', '−')}</text>`; });
  return s + '</svg>';
}

// ---------- lesson content ----------
const STEPS = [
  { id: 'parkir', type: 'choice', kicker: 'Soalan pemanas',
    title: 'Parkir RM3 sejam. Letak kereta <strong>2 jam</strong>, bayar berapa?',
    choices: ['RM5', 'RM6', 'RM9'], answer: 1,
    ok: 'Setiap tempoh masa ada <b>satu</b> bayaran sahaja. Tiada siapa dapat dua resit untuk 2 jam yang sama.',
    bad: { _: '3 × 2 = 6. Bayaran ialah RM6.' } },

  { id: 'idea', type: 'learn', kicker: 'Idea utama',
    html: () => `<div><p class="kicker learn">Idea utama</p><h1>Itulah <strong>fungsi</strong>.</h1></div>
      <p class="lead">Setiap input menghasilkan <strong>tepat satu</strong> output.</p>
      <div class="card">${mapSvg({ domain: ['1 jam', '2 jam', '3 jam'], codomain: ['RM3', 'RM6', 'RM9'], pairs: [['1 jam', 'RM3'], ['2 jam', 'RM6'], ['3 jam', 'RM9']], draw: true })}</div>
      <div class="terms"><div class="term"><b>Input</b>dipanggil <strong>objek</strong></div><div class="term"><b>Output</b>dipanggil <strong>imej</strong></div></div>` },

  { id: 'bukan', type: 'choice', kicker: 'Cuba', diagram: true,
    title: 'Yang mana satu <strong>bukan</strong> fungsi?',
    choices: [
      { label: 'Rajah A', svg: mapSvg({ domain: [-2, 2, 3], codomain: [4, 9], pairs: [[-2, 4], [2, 4], [3, 9]] }) },
      { label: 'Rajah B', svg: mapSvg({ domain: [4, 9], codomain: [-3, -2, 2, 3], pairs: [[4, -2], [4, 2], [9, -3], [9, 3]] }) },
    ], answer: 1,
    ok: 'Dalam rajah B, objek 4 ada <b>dua</b> imej (−2 dan 2). Itu melanggar syarat fungsi.',
    bad: { 0: 'Perangkap biasa! Dalam rajah A, −2 dan 2 berkongsi imej 4, tetapi setiap objek masih ada <b>satu</b> imej sahaja. Itu masih fungsi. Rajah B pula: objek 4 ada dua imej.' } },

  { id: 'tatatanda', type: 'reveal', kicker: 'Tatatanda',
    title: `Kita tulis fungsi begini: ${fx('2<i>x</i> + 1')}`,
    lead: `${M('<i>f</i>(3)')} dibaca “<i>f</i> bagi 3”. Ia <strong>bukan</strong> ${M('<i>f</i> × 3')}.`,
    question: `Cari ${M('<i>f</i>(3)')}`,
    steps: [
      [M('<i>f</i>(3) = 2(3) + 1'), 'Ganti <i>x</i> dengan 3.'],
      [M('= 6 + 1'), 'Darab dahulu.'],
      [M('= 7'), 'Imej bagi objek 3 ialah 7.'],
    ] },

  { id: 'negatif', type: 'choice', kicker: 'Cuba', grid: true,
    title: `${fx('2<i>x</i> + 1')}<br>Cari ${M('<i>f</i>(−2)')}.`,
    choices: ['−3', '−5', '5', '3'].map((c) => M(c)), answer: 0,
    ok: `${M('2(−2) + 1 = −4 + 1 = −3')}`,
    bad: {
      1: `Hampir. ${M('2(−2) = −4')}, kemudian <b>tambah</b> 1: ${M('−4 + 1 = −3')}.`,
      2: `Tanda negatif hilang. Letak −2 dalam kurungan: ${M('2(−2) + 1 = −3')}.`,
      3: `${M('−4 + 1 = −3')}, bukan 3. Nombor masih negatif.`,
    } },

  { id: 'songsang', type: 'reveal', kicker: 'Terbalikkan',
    title: 'Kalau <strong>imej</strong> diberi, cari <strong>objek</strong>.',
    lead: `${fx('3<i>x</i> − 4')} dan ${M('<i>f</i>(<i>a</i>) = 11')}. Cari ${M('<i>a</i>')}.`,
    question: 'Bina persamaan, kemudian selesaikan',
    steps: [
      [M('3<i>a</i> − 4 = 11'), 'Imej ialah 11, jadi samakan.'],
      [M('3<i>a</i> = 15'), 'Tambah 4 pada kedua-dua belah.'],
      [M('<i>a</i> = 5'), 'Bahagi kedua-dua belah dengan 3.'],
    ],
    check: `Semak: ${M('<i>f</i>(5) = 3(5) − 4 = 11')} ✓` },

  { id: 'objek', type: 'number', kicker: 'Cuba',
    title: `${fx('3<i>x</i> − 4')}<br>Imej ialah 5. Cari objek ${M('<i>x</i>')}.`,
    answer: 3, prefix: M('<i>x</i> ='),
    ok: `${M('3<i>x</i> − 4 = 5')} → ${M('3<i>x</i> = 9')} → ${M('<i>x</i> = 3')}`,
    bad: {
      11: `11 ialah imej bagi objek 5, arah yang terbalik. Bina ${M('3<i>x</i> − 4 = 5')}.`,
      _: `Bina ${M('3<i>x</i> − 4 = 5')}. Tambah 4: ${M('3<i>x</i> = 9')}, kemudian bahagi dengan 3.`,
    } },
];

// ---------- state ----------
const state = { queue: STEPS.map((s) => ({ step: s, retry: false })), i: 0, firstTry: 0, asked: 0, missed: new Set(), t0: Date.now(), phase: 'answer', pick: null };
let soundOn = true;
try { soundOn = localStorage.getItem('denai-pantas-sound') !== '0'; } catch { /* storage blocked: keep default */ }

// ---------- sound (Web Audio, starts only after a tap) ----------
let ac;
function tone(notes, type = 'triangle', gain = 0.12, step = 0.08, dur = 0.35) {
  if (!soundOn) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, k) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * step;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    });
  } catch { /* audio unavailable */ }
}
const sfx = { ok: () => tone([880, 1108.7, 1318.5]), bad: () => tone([196, 174.6], 'square', 0.05, 0.12, 0.25), done: () => tone([784, 987.8, 1174.7, 1568], 'triangle', 0.12, 0.1, 0.6) };
const SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';
const SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function paintSound() { const b = $('sound'); b.innerHTML = soundOn ? SOUND_ON : SOUND_OFF; b.setAttribute('aria-pressed', String(soundOn)); b.setAttribute('aria-label', soundOn ? 'Bunyi: hidup' : 'Bunyi: mati'); }
$('sound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem('denai-pantas-sound', soundOn ? '1' : '0'); } catch { /* ignore */ } paintSound(); };
paintSound();

// ---------- rendering ----------
function progress() {
  const total = state.queue.length, done = Math.min(state.i, total);
  $('bar').style.width = `${(done / total) * 100}%`;
  document.querySelector('.bar').setAttribute('aria-valuenow', String(Math.round((done / total) * 100)));
  $('count').textContent = state.i < total ? `${state.i + 1}/${total}` : `${total}/${total}`;
}
function setFoot(kind, title, text, label, enabled = true) {
  foot.className = 'foot' + (kind ? ' ' + kind : '');
  $('fb').hidden = !kind;
  if (kind) { $('fb-ico').textContent = kind === 'ok' ? '✓' : '!'; $('fb-title').innerHTML = title; $('fb-text').innerHTML = text || ''; }
  go.textContent = label; go.disabled = !enabled;
}

function render() {
  progress();
  state.pick = null;
  if (state.i >= state.queue.length) return finish();
  const { step: s, retry } = state.queue[state.i];
  const kicker = `<p class="kicker${retry ? ' retry' : ''}">${retry ? 'Cuba sekali lagi' : s.kicker}</p>`;
  let html = '';
  if (s.type === 'learn') {
    html = s.html();
    state.phase = 'continue'; setFoot('', '', '', 'Teruskan');
  } else if (s.type === 'choice') {
    const cls = s.diagram ? '' : s.grid ? ' grid2' : '';
    html = `<div>${kicker}<h1>${s.title}</h1></div><div class="choices${cls}${s.diagram ? ' grid2' : ''}" id="choices" role="group" aria-label="Pilihan jawapan">` +
      s.choices.map((c, k) => s.diagram
        ? `<button class="choice diagram" type="button" data-k="${k}" aria-pressed="false"><span class="lbl"><span class="key">${k + 1}</span>${c.label}</span>${c.svg}</button>`
        : `<button class="choice" type="button" data-k="${k}" aria-pressed="false"><span class="key">${k + 1}</span>${c}</button>`).join('') + '</div>';
    state.phase = 'answer'; setFoot('', '', '', 'Semak', false);
  } else if (s.type === 'reveal') {
    html = `<div>${kicker}<h1>${s.title}</h1></div><p class="lead">${s.lead}</p>
      <div class="card"><p style="margin:0 0 8px;font-weight:800">${s.question}</p><ol class="steps" id="steps"></ol>
      <button class="reveal" type="button" id="reveal">Tunjuk langkah seterusnya ↓</button>
      ${s.check ? `<p class="check-row" id="checkrow" hidden>${s.check}</p>` : ''}</div>`;
    state.phase = 'reveal'; state.shown = 0; setFoot('', '', '', 'Teruskan', false);
  } else if (s.type === 'number') {
    html = `<div>${kicker}<h1>${s.title}</h1></div><label class="entry" for="num">${s.prefix}<input id="num" inputmode="numeric" autocomplete="off" pattern="-?[0-9]*" aria-label="Jawapan"></label>`;
    state.phase = 'answer'; setFoot('', '', '', 'Semak', false);
  }
  stage.innerHTML = `<section class="screen">${html}</section>`;
  stage.scrollTop = 0;
  wire(s);
}

function wire(s) {
  if (s.type === 'choice') {
    stage.querySelectorAll('.choice').forEach((b) => b.onclick = () => select(+b.dataset.k));
  } else if (s.type === 'reveal') {
    $('reveal').onclick = () => revealNext(s);
    revealNext(s);
  } else if (s.type === 'number') {
    const inp = $('num');
    inp.oninput = () => { inp.value = inp.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, ''); state.pick = inp.value; go.disabled = !/^-?\d+$/.test(inp.value); };
    inp.onkeydown = (e) => { if (e.key === 'Enter' && !go.disabled) { e.preventDefault(); act(); } };
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }
}

function select(k) {
  if (state.phase !== 'answer') return;
  state.pick = k;
  stage.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === k)));
  go.disabled = false;
}

function revealNext(s) {
  const ol = $('steps');
  if (state.shown < s.steps.length) {
    const [math, why] = s.steps[state.shown++];
    ol.insertAdjacentHTML('beforeend', `<li class="new"><span>${math}<span class="why">${why}</span></span></li>`);
  }
  if (state.shown >= s.steps.length) {
    $('reveal').hidden = true;
    if ($('checkrow')) $('checkrow').hidden = false;
    go.disabled = false; tone([1318.5], 'sine', 0.06, 0, 0.2);
  }
}

function grade(s) {
  const correct = s.type === 'number' ? Number(state.pick) === s.answer : state.pick === s.answer;
  const key = s.type === 'number' ? Number(state.pick) : state.pick;
  const entry = state.queue[state.i];
  if (!entry.retry) { state.asked++; if (correct) state.firstTry++; }
  if (s.type === 'choice') {
    const box = $('choices'); box.classList.add('locked');
    box.querySelectorAll('.choice').forEach((b) => { const k = +b.dataset.k; if (k === s.answer) b.classList.add('is-ok'); else if (k === state.pick) b.classList.add('is-bad'); });
  } else { $('num').classList.add(correct ? 'is-ok' : 'is-bad'); $('num').readOnly = true; }
  if (correct) {
    sfx.ok(); setFoot('ok', ['Betul!', 'Tepat!', 'Bagus!'][state.i % 3], s.ok, 'Teruskan');
  } else {
    sfx.bad(); setFoot('bad', 'Belum tepat', s.bad[key] || s.bad._ || '', 'Faham, teruskan');
    if (!entry.retry && !state.missed.has(s.id)) { state.missed.add(s.id); state.queue.push({ step: s, retry: true }); }
  }
  state.phase = 'continue';
  go.focus({ preventScroll: true });
}

function act() {
  const s = state.queue[state.i]?.step;
  if (state.phase === 'answer' && s) return grade(s);
  if (state.phase === 'finish') return (location.href = LINKS.next);
  state.i++; render();
}
go.onclick = act;

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const s = state.queue[state.i]?.step;
  if (s?.type === 'choice' && state.phase === 'answer' && /^[1-9]$/.test(e.key) && +e.key <= s.choices.length) select(+e.key - 1);
  else if (e.key === 'Enter' && !go.disabled && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); act(); }
  else if (e.key === ' ' && state.phase === 'reveal' && !$('reveal')?.hidden) { e.preventDefault(); revealNext(s); }
});

function finish() {
  const secs = Math.round((Date.now() - state.t0) / 1000), mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  sfx.done();
  stage.innerHTML = `<section class="screen">
    <div class="hello"><div class="cb" role="img" aria-label="Chill Boy"></div><p class="bubble">Pelajaran selesai! 1.1 Fungsi ✓</p></div>
    <div class="stats">
      <div class="stat"><b>${state.firstTry}/${state.asked}</b><span>betul cubaan pertama</span></div>
      <div class="stat"><b>${mm}:${ss}</b><span>masa</span></div>
      <div class="stat"><b>${state.missed.size}</b><span>diulang semula</span></div>
    </div>
    <div class="card"><p class="kicker learn" style="margin:0 0 8px">Ringkasan 30 saat</p><ul class="recap">
      <li>Fungsi: setiap objek ada <b>tepat satu</b> imej. Banyak kepada satu masih fungsi.</li>
      <li>${M('<i>f</i>(3)')} = imej bagi objek 3. Ganti, kemudian kira.</li>
      <li>Imej diberi? Bina persamaan ${M('<i>f</i>(<i>x</i>) = imej')} dan selesaikan.</li></ul></div>
    <div class="links">
      <a href="${LINKS.game}"><span>Cuba dalam game<small>Level 1-1 · Jejak Taman Fungsi</small></span><span aria-hidden="true">→</span></a>
      <a href="${LINKS.note}"><span>Nota penuh 1.1 (rujukan)<small>Domain, julat, nilai mutlak, graf</small></span><span aria-hidden="true">→</span></a>
    </div></section>`;
  stage.scrollTop = 0;
  $('bar').style.width = '100%'; $('count').textContent = 'Selesai';
  state.phase = 'finish'; setFoot('', '', '', 'Teruskan: 1.2 Fungsi Gubahan');
}

render();
