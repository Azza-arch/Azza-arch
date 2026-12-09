// Ulang kaji hari ini (#/ulang-kaji): up to five questions the learner got wrong
// on a first try and that are due again (core/review.js: 1, 3, then 7 days).
// One try each, because the point is recall: the answer and full solution show
// straight after. Answers are ordinary practice attempts (so they count towards
// mastery, D13) under a review set id; a wrong answer starts the steps again.
import { esc, icon, crumbs, emptyState, tag, LEVEL } from '../ui.js';
import { chapter, loadChapter, questionPool, subtopicTitle } from '../data.js';
import { renderMath, checkSingle, answerHtml } from '../core/content.js';
import { store } from '../core/store.js';
import { attempt } from '../core/events.js';
import { getLearner } from '../core/learner.js';
import { earnCorrect } from '/denai/game/src/learn/energy.js';

export const REVIEW_SIZE = 5;
const KEYS = 'ABCDEF';
const INPUT_HINT = { numeric: 'Contoh format: 7, -2.5 atau 3/4', expression: 'Contoh format: 2x+1, (x-1)/2, 3(x+4)^2' };

/** Due review items resolved to their questions (skips questions no longer in the bank). */
export async function dueQuestions(l, size = REVIEW_SIZE) {
  const { due } = l.schedule(), out = [], chs = new Map();
  for (const d of due) {
    if (out.length >= size) break;
    if (!chs.has(d.ch)) chs.set(d.ch, await loadChapter(d.ch));
    const q = chs.get(d.ch) && questionPool(chs.get(d.ch), d.sub).find((x) => x.id === d.q);
    if (q) out.push({ ...d, item: q });
  }
  return out;
}

export async function render() {
  const l = await getLearner();
  const list = await dueQuestions(l);
  const head = `${crumbs([['Utama', '#/hub'], ['Ulang kaji hari ini']])}
    <header class="read-head" style="border:0;padding-bottom:0">
      <p class="eyebrow">Ulang kaji berjarak</p>
      <h1 class="h1">Ulang kaji hari ini</h1>
      <p class="lead">Soalan yang pernah tersilap kembali selepas 1 hari, 3 hari dan 1 minggu. Jawab betul setiap kali, dan ia keluar dari senarai.</p>
    </header>`;
  if (!list.length) {
    const { upcoming } = l.schedule();
    const nextIn = upcoming[0]?.inDays;
    return { title: 'Ulang kaji hari ini', nav: 'hub', surface: 'read', html: `<div class="wrap wrap-read"><div class="read">${head}<div style="margin-top:24px">${emptyState({ ico: 'check', title: 'Tiada soalan ulang kaji hari ini', text: nextIn ? `Soalan seterusnya kembali dalam ${nextIn} hari.` : 'Soalan yang tersilap dalam latihan akan muncul di sini esok.', actions: `<a class="btn btn-primary" href="#/hub">Kembali ke Utama</a>` })}</div></div></div>` };
  }
  const set = `rk${Date.now().toString(36)}`;
  const html = `<div class="wrap wrap-read"><div class="read">${head}<div id="rk-host" aria-live="polite"></div>
    <p class="source-line">Satu cubaan bagi setiap soalan. Jawapan dan penyelesaian penuh ditunjuk selepas anda menjawab. ${store.demo ? 'Mod demo: jawapan tidak disimpan.' : 'Jawapan disimpan dalam pelayar ini.'}</p></div></div>`;

  const mount = (view) => {
    const host = view.querySelector('#rk-host');
    let i = 0, pick = null, text = '', msg = '', done = null;
    const res = [];
    const cur = () => list[i];

    function draw() {
      const { ch, sub, item: q } = cur(), last = i === list.length - 1;
      const correct = q.type === 'mcq' ? q.options.findIndex((o) => o.correct) : -1;
      const field = q.type === 'mcq'
        ? `<ul class="options" role="radiogroup" aria-label="Pilihan jawapan">${q.options.map((o, k) => {
          const cls = done ? (k === correct ? ' is-right' : k === pick ? ' is-wrong' : ' is-dim') : '';
          return `<li role="none"><button type="button" class="option${cls}" role="radio" aria-checked="${k === pick}" data-opt="${k}"${done ? ' disabled' : ''}><span class="opt-key">${KEYS[k]}</span><span class="opt-text">${renderMath(o.text)}</span><span class="opt-mark">${done && k === correct ? icon('check', 'Jawapan betul') : done && k === pick ? icon('x', 'Pilihan salah') : ''}</span></button></li>`;
        }).join('')}</ul>`
        : `<div class="answer-field"><label for="ans">Jawapan anda${q.unit ? ` (${renderMath(q.unit)})` : ''}</label>
            <input id="ans" type="text" inputmode="${q.type === 'numeric' ? 'decimal' : 'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(text)}"${done ? ` readonly class="${done.ok ? 'is-right' : 'is-wrong'}"` : ''}>
            <span class="hint">${INPUT_HINT[q.type] || ''}</span><span class="inline-msg" id="ans-msg">${msg}</span></div>`;
      const ready = q.type === 'mcq' ? pick !== null : text.trim() !== '';
      const fb = done && (q.type === 'mcq' ? q.options[pick]?.feedback : done.html);
      host.innerHTML = `<div class="ex-top"><span class="ex-count">Soalan ${i + 1} daripada ${list.length}</span><ol class="dots" aria-hidden="true">${list.map((_, k) => `<li class="${res[k] === undefined ? (k === i ? 'is-current' : '') : res[k] ? 'is-right' : 'is-wrong'}"></li>`).join('')}</ol></div>
        <article class="qcard" aria-labelledby="q-prompt"><div class="qcard-body">
          <div class="qmeta">${tag(`${sub} ${subtopicTitle(ch, sub)}`)}${q.difficulty ? tag(LEVEL[q.difficulty] || q.difficulty, 'ready') : ''}${tag(cur().stage === 0 ? 'Kali pertama diulang' : `Ulangan ke-${cur().stage + 1}`, 'progress')}</div>
          <div class="qprompt" id="q-prompt">${renderMath(q.prompt)}</div>${field}</div>
          ${done ? `<div class="feedback ${done.ok ? 'is-right' : 'is-wrong'}" role="status" tabindex="-1"><p class="feedback-title">${icon(done.ok ? 'check' : 'x')}${done.ok ? 'Betul! Soalan ini kembali kemudian untuk dikukuhkan.' : 'Belum tepat. Soalan ini akan kembali esok.'}</p>
            ${fb && fb !== 'Betul.' ? `<div class="prose small">${renderMath(fb)}</div>` : ''}${done.ok ? '' : `<p class="correct-line"><b>Jawapan betul:</b> ${answerHtml(q)}</p>`}</div>
            ${q.solution?.length ? `<details class="explain"${done.ok ? '' : ' open'}><summary>${icon('bulb')}Penyelesaian penuh</summary><ol class="prose">${q.solution.map((s) => `<li>${renderMath(s)}</li>`).join('')}</ol></details>` : ''}` : ''}
          <div class="qactions"><span class="qstatus">${done ? '' : ready ? 'Sedia untuk disemak' : q.type === 'mcq' ? 'Pilih satu jawapan' : 'Tulis jawapan anda'}</span>
            ${done ? `<button type="button" class="btn btn-primary" data-act="next">${last ? 'Lihat keputusan' : 'Soalan seterusnya'} ${icon('arrow')}</button>` : `<button type="button" class="btn btn-ok" data-act="submit"${ready ? '' : ' disabled'}>${icon('check')}Semak jawapan</button>`}</div>
        </article>`;
      host.querySelectorAll('[data-opt]:not([disabled])').forEach((b) => b.addEventListener('click', () => { pick = Number(b.dataset.opt); draw(); host.querySelector(`[data-opt="${pick}"]`)?.focus(); }));
      const input = host.querySelector('#ans:not([readonly])');
      if (input) {
        input.addEventListener('input', () => { text = input.value; msg = ''; host.querySelector('[data-act="submit"]').disabled = !text.trim(); host.querySelector('#ans-msg').textContent = ''; });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); submit(); } });
      }
      host.querySelector('[data-act="submit"]')?.addEventListener('click', submit);
      host.querySelector('[data-act="next"]')?.addEventListener('click', next);
    }

    function submit() {
      const { ch, sub, item: q } = cur();
      let ok, misc, html = '';
      if (q.type === 'mcq') { if (pick === null) return; ok = !!q.options[pick].correct; misc = q.options[pick].misconception; }
      else {
        const r = checkSingle(q, text);
        if (r.state === 'empty' || r.state === 'invalid') { msg = r.html; draw(); host.querySelector('#ans')?.focus(); return; }
        ok = r.state === 'right'; html = r.html && !/^Belum tepat\./.test(r.html) ? r.html : '';
      }
      store.append(attempt({ ch, sub, q, set, tryNo: 1, ok, misc }));
      if (ok && !store.demo) earnCorrect();
      res[i] = ok; done = { ok, html };
      draw(); host.querySelector('.feedback')?.focus({ preventScroll: false });
    }

    function next() {
      i += 1; pick = null; text = ''; msg = ''; done = null;
      if (i < list.length) { draw(); host.querySelector('.qprompt')?.scrollIntoView({ block: 'center' }); (host.querySelector('[data-opt]') || host.querySelector('#ans'))?.focus({ preventScroll: true }); return; }
      const right = res.filter(Boolean).length;
      host.innerHTML = `<section class="qcard done" style="margin-top:16px" aria-labelledby="h-done">
        <div class="score-ring" style="--v:${Math.round((right / list.length) * 100)}" role="img" aria-label="Betul ${right} daripada ${list.length}"><div><b>${right}/${list.length}</b><span>Betul</span></div></div>
        <h2 id="h-done" tabindex="-1">Ulang kaji selesai</h2>
        <p>${right === list.length ? 'Semua betul. Soalan ini akan kembali sekali lagi selepas beberapa hari untuk dikukuhkan.' : 'Soalan yang tersilap akan kembali esok. Baca penyelesaiannya sekali lagi sebelum tidur.'}</p>
        <div class="btn-row"><a class="btn btn-primary" href="#/hub">Kembali ke Utama ${icon('arrow')}</a><a class="btn btn-quiet" href="#/kemajuan">Lihat topik lemah</a></div>
      </section>`;
      host.querySelector('#h-done').focus({ preventScroll: false });
    }
    draw();
  };
  return { title: 'Ulang kaji hari ini', nav: 'hub', surface: 'read', html, mount };
}
