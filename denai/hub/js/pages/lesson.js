// Pelajaran interaktif (#/belajar/<chapter>/<subtopic>): one card at a time (see js/lessons/index.js for the design).
// Learning cards wait for their check: a right answer, or two tries, after which the answer is shown with its reason and
// the learner can continue (no dead ends). The quiz score is shown at the end; mastery still moves only through the
// practice set (D13), so the lesson records "note opened" and "note done" exactly like the plain note.
import { esc, icon, crumbs, LEVEL } from '../ui.js';
import { store } from '../core/store.js';
import { HUB } from '../core/keys.js';
import { noteOpen, noteDone } from '../core/events.js';
import { chapter, loadChapter, exerciseCount, chapterLabel } from '../data.js';
import { renderMath, tex, mountVisual, sectionsOf, itemsOf, checkSingle } from '../core/content.js';
import { loadLesson, hasLesson, lessonHref } from '../lessons/index.js';

// { "<ch>/<sub>": card index } so a lesson resumes where it was left. Demo mode keeps nothing (store.demo).
const readPos = () => { if (store.demo) return {}; try { return JSON.parse(localStorage.getItem(HUB.lessonPos) || '{}') || {}; } catch { return {}; } };
const writePos = (k, i) => { if (store.demo) return; try { const p = readPos(); if (i == null) delete p[k]; else p[k] = i; localStorage.setItem(HUB.lessonPos, JSON.stringify(p)); } catch { /* storage blocked */ } };
const KIND_LABEL = { hook: 'Cabaran', learn: 'Fahami', example: 'Contoh', fade: 'Contoh berpandu', try: 'Cuba sendiri', summary: 'Ingat', quiz: 'Kuiz', done: 'Selesai' };

/** One check (mcq or numeric). Calls onDone(firstTry) once it is settled (right, or shown after two tries). */
function checkHtml(a, key) {
  const q = `<p class="lx-q" id="${key}-q">${renderMath(a.q)}</p>`;
  const body = a.kind === 'mcq'
    ? `<div class="lx-opts" role="group" aria-labelledby="${key}-q">${a.options.map((o, i) => `<button type="button" class="lx-opt" data-opt="${i}">${renderMath(o.t)}</button>`).join('')}</div>`
    : `<div class="lx-num"><label class="sr-only" for="${key}-in">Jawapan</label><input id="${key}-in" class="lx-in" inputmode="decimal" autocomplete="off" placeholder="Jawapan"><button type="button" class="btn btn-secondary" data-check>${icon('check')}Semak</button></div>`;
  return `<div class="lx-check" data-check-box="${key}">${q}${body}<div class="lx-fb" aria-live="polite" hidden></div></div>`;
}
function wireCheck(box, a, onDone) {
  let tries = 0, settled = false;
  const fb = box.querySelector('.lx-fb');
  const say = (state, html) => { fb.hidden = false; fb.className = `lx-fb is-${state}`; // lesson texts often open with "Betul." themselves; drop it so the label is not doubled ("Betul! Betul.")
    const body = state === 'right' ? String(html).replace(/^\s*Betul[.!,]?\s*/, '') : html;
    fb.innerHTML = `<b>${state === 'right' ? 'Betul!' : state === 'shown' ? 'Jawapan:' : 'Belum tepat.'}</b> ${body}`; };
  const finish = (first) => { settled = true; box.classList.add('is-settled'); onDone(first); };
  if (a.kind === 'mcq') {
    const btns = [...box.querySelectorAll('.lx-opt')], right = a.options.findIndex((o) => o.ok);
    btns.forEach((b) => b.addEventListener('click', () => {
      if (settled || b.disabled) return;
      const o = a.options[Number(b.dataset.opt)]; tries += 1;
      if (o.ok) { b.classList.add('is-right'); btns.forEach((x) => { x.disabled = true; }); say('right', renderMath(o.why || '')); return finish(tries === 1); }
      b.classList.add('is-wrong'); b.disabled = true;
      if (tries >= 2) { btns[right].classList.add('is-right'); btns.forEach((x) => { x.disabled = true; }); say('shown', `${renderMath(o.why || '')} <span class="lx-then">Jawapan betul: ${renderMath(a.options[right].t)}. ${renderMath(a.options[right].why || '')}</span>`); return finish(false); }
      say('wrong', `${renderMath(o.why || '')} Cuba sekali lagi.`);
    }));
  } else {
    const input = box.querySelector('.lx-in'), btn = box.querySelector('[data-check]');
    const go = () => {
      if (settled) return;
      const r = checkSingle({ type: 'numeric', answer: a.answer, tolerance: a.tol, wrong: a.wrong || [], hint: a.hint, right: a.right }, input.value);
      if (r.state === 'empty' || r.state === 'invalid') { say('wrong', r.html); return; }
      tries += 1;
      if (r.state === 'right') { input.classList.add('is-right'); input.readOnly = true; btn.disabled = true; say('right', renderMath(r.html)); return finish(tries === 1); }
      input.classList.add('is-wrong');
      if (tries >= 2) { input.readOnly = true; btn.disabled = true; say('shown', `${renderMath(r.html)} <span class="lx-then">Jawapan betul: <b>${tex(String(a.answer))}</b>. ${renderMath(a.right || '')}</span>`); return finish(false); }
      say('wrong', `${renderMath(r.html)} Cuba sekali lagi.`); input.select();
    };
    btn.addEventListener('click', go);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    input.addEventListener('input', () => input.classList.remove('is-wrong'));
  }
}

export async function render(route) {
  const [id, subId] = route.params;
  const c = chapter(id);
  if (!c) return { redirect: '#/bab' };
  if (!hasLesson(id, subId)) return { redirect: `#/nota/${id}/${subId}` };
  const [ch, lesson] = await Promise.all([loadChapter(id), loadLesson(id, subId)]);
  const sub = ch?.subtopics.find((s) => s.id === subId);
  if (!sub || !lesson) return { redirect: `#/bab/${id}` };

  const concepts = sectionsOf(sub, 'concept'), visuals = sectionsOf(sub, 'visual'), examples = itemsOf(sub, 'examples');
  const formulas = itemsOf(sub, 'formula'), summary = sectionsOf(sub, 'summary')[0];
  const findBy = (list, title) => list.find((s) => s.title === title);
  const cards = lesson.cards, total = cards.length, key = `${id}/${subId}`;
  const idx = ch.subtopics.indexOf(sub), next = ch.subtopics[idx + 1];
  const n = exerciseCount(ch, sub.id);
  const noteHref = `#/nota/${id}/${sub.id}`;

  const html = `<div class="wrap wrap-read"><div class="lx" data-lesson="${esc(key)}">
    ${crumbs([['Belajar', '#/bab'], [`Bab ${c.number}`, `#/bab/${id}`], [`${sub.id} ${sub.title}`, noteHref], ['Pelajaran']])}
    <header class="lx-top">
      <h1 class="lx-title"><span class="lx-kicker">Pelajaran · ${esc(chapterLabel(c))}</span>${esc(sub.id)} ${esc(sub.title)}</h1>
      <div class="lx-progress"><div class="lx-bar" role="progressbar" aria-label="Kemajuan pelajaran" aria-valuemin="1" aria-valuemax="${total}"><i></i></div><span class="lx-count" aria-hidden="true"></span></div>
    </header>
    <section class="lx-card" aria-live="polite" tabindex="-1"></section>
    <footer class="lx-foot">
      <button type="button" class="btn btn-quiet" data-act="back">${icon('left')}Kembali</button>
      <span class="lx-wait small muted" aria-live="polite"></span>
      <button type="button" class="btn btn-primary btn-lg" data-act="next"><span data-next-label>Teruskan</span> ${icon('arrow')}</button>
    </footer>
    <p class="lx-alt small muted">Lebih suka membaca? <a href="${noteHref}">Buka nota penuh ${esc(sub.id)}</a> (semua penerangan, visual dan contoh dalam satu halaman). <a href="#/rumus/${id}">Helaian rumus Bab ${c.number}</a>.</p>
  </div></div>`;

  const mount = async (view) => {
    const lastOpen = [...store.state().events].reverse().find((e) => e.t === 'note-open');
    if (!(lastOpen && lastOpen.ch === id && lastOpen.sub === sub.id && Date.now() - Date.parse(lastOpen.at) < 30 * 60000)) store.append(noteOpen(id, sub.id));
    const $card = view.querySelector('.lx-card'), $bar = view.querySelector('.lx-bar'), $count = view.querySelector('.lx-count');
    const $next = view.querySelector('[data-act="next"]'), $back = view.querySelector('[data-act="back"]'), $wait = view.querySelector('.lx-wait');
    const quizScore = new Map();   // quiz question index -> right on first try
    let at = Math.min(Math.max(0, Number(readPos()[key]) || 0), total - 1);
    let gate = 0;                  // open checks or steps on the current card

    const passed = new Set();
    // A locked Teruskan stays tappable (aria-disabled): on a phone the sticky bar can sit over the question, so a tap
    // scrolls to what is still open instead of doing nothing, and the label says what is missing.
    const $label = $next.querySelector('[data-next-label]');
    const waitText = () => (cards[at].kind === 'example' ? 'Lihat semua langkah' : cards[at].kind === 'quiz' ? 'Jawab semua soalan' : 'Jawab soalan dahulu');
    const block = () => {
      if (gate <= 0) { gate = 0; passed.add(at); }
      const locked = gate > 0;
      $next.setAttribute('aria-disabled', String(locked)); $next.classList.toggle('is-locked', locked);
      $label.textContent = locked ? waitText() : 'Teruskan';
      $wait.textContent = locked ? `${waitText()} untuk teruskan` : '';
    };
    const pending = () => $card.querySelector('.lx-check:not(.is-settled)') || $card.querySelector('[data-step]:not([hidden])');
    const visualHtml = (v, k) => `${v.html ? `<div class="prose">${renderMath(v.html)}</div>` : ''}<figure class="visual-fig"><div class="visual-host" data-lvis="${k}"></div><figcaption><details><summary>Penerangan teks bagi visual ini</summary>${renderMath(v.alt || '')}</details></figcaption></figure>`;
    const stepsHtml = (e, upto) => `<ol class="wsteps">${e.steps.slice(0, upto).map((s) => `<li><div>${renderMath(s.do)}</div>${s.why ? `<div class="why"><b>Kenapa:</b> ${renderMath(s.why)}</div>` : ''}</li>`).join('')}</ol>`;
    const exHead = (e) => `<div class="example-q"><p class="eyebrow" style="margin-bottom:6px">${LEVEL[e.level] || ''}</p><div class="prose">${renderMath(e.question)}</div></div>`;

    const quizAt = cards.findIndex((x) => x.kind === 'quiz');
    let skipped = false;
    const skipHtml = () => (quizAt > 0 && at < quizAt ? `<p class="lx-skip"><button type="button" class="btn btn-quiet btn-sm" data-act="skip">Saya dah tahu topik ini · terus ke kuiz ${icon('arrow')}</button></p>` : '');
    function cardHtml(cd) {
      const head = `<p class="lx-kind lx-kind--${cd.kind}">${KIND_LABEL[cd.kind] || ''}</p><h2 class="lx-h">${esc(cd.title)}</h2>`;
      const lead = cd.lead ? `<div class="prose">${renderMath(cd.lead)}</div>` : '';
      if (cd.kind === 'hook') return `${head}<div class="prose">${renderMath(cd.html)}</div>${checkHtml(cd.ask, 'c0')}${skipHtml()}`;
      if (cd.kind === 'learn' || cd.kind === 'try') {
        const con = cd.concept && findBy(concepts, cd.concept), vis = cd.visual && findBy(visuals, cd.visual);
        return `${head}${lead}${con ? `<div class="prose">${renderMath(con.html)}</div>` : ''}${vis ? visualHtml(vis, visuals.indexOf(vis)) : ''}${checkHtml(cd.ask, 'c0')}`;
      }
      if (cd.kind === 'example') { const e = examples[cd.example]; return `${head}${lead}<article class="example lx-ex">${exHead(e)}<div class="lx-steps"></div><div class="lx-stepbar"><button type="button" class="btn btn-secondary" data-step>${icon('list')}Langkah seterusnya</button><span class="small muted" data-steppos></span></div><div class="example-tail" hidden>${e.check ? `<p class="example-end"><b>Semak:</b> ${renderMath(e.check)}</p>` : ''}<p class="example-end"><b>Jawapan:</b> ${renderMath(e.conclusion)}</p></div></article>`; }
      if (cd.kind === 'fade') { const e = examples[cd.example]; return `${head}${lead}<article class="example lx-ex">${exHead(e)}${stepsHtml(e, e.steps.length - 1)}<div class="lx-blank"><span class="lx-blank-n">${e.steps.length}</span>${checkHtml(cd.ask, 'c0')}</div><div class="example-tail" hidden><p class="example-end"><b>Jawapan:</b> ${renderMath(e.conclusion)}</p></div></article>`; }
      if (cd.kind === 'summary') return `${head}${summary?.points?.length ? `<ul class="lx-points">${summary.points.map((x) => `<li>${icon('check')}<span>${renderMath(x)}</span></li>`).join('')}</ul>` : ''}${formulas.length ? `<dl class="formulas">${formulas.map((f) => `<div class="formula"><dt>${tex(f.tex, true)}</dt><dd>${renderMath(f.html)}</dd></div>`).join('')}</dl>` : ''}`;
      if (cd.kind === 'quiz') return `${head}<p class="muted">${cd.questions.length} soalan bercampur daripada seluruh pelajaran. Jawapan pertama yang betul dikira.</p><ol class="lx-quiz">${cd.questions.map((q, i) => `<li>${checkHtml(q, `q${i}`)}</li>`).join('')}</ol>`;
      if (cd.kind === 'done') {
        const qn = cards.find((x) => x.kind === 'quiz')?.questions.length || 0, got = [...quizScore.values()].filter(Boolean).length;
        const stars = qn ? (got === qn ? 3 : got >= Math.ceil(qn / 2) ? 2 : 1) : 3;
        return `<div class="lx-done"><p class="lx-stars" aria-label="${stars} daripada 3 bintang">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</p>
          <h2 class="lx-h">Pelajaran ${esc(sub.id)} selesai!</h2>
          ${qn ? `<p class="lead">Kuiz: <b>${got} / ${qn}</b> betul pada cubaan pertama.</p>` : ''}
          ${skipped && got < qn ? `<p class="notice lx-skip-note">${icon('info')}<span>Ada soalan kuiz yang tersilap. Lalui pelajaran dari awal dahulu sebelum latihan. <button type="button" class="btn btn-quiet btn-sm" data-act="restart">Mula dari kad pertama</button></span></p>` : ''}
          <p class="muted">Langkah seterusnya: latihan 5 soalan. Tahap penguasaan kamu dikira daripada latihan itu.</p>
          <div class="btn-row lx-done-actions">${n ? `<a class="btn btn-primary btn-lg" href="#/latihan/${id}/${sub.id}" data-act="practice">${icon('pencil')}Mula latihan</a>` : ''}
            ${next ? `<a class="btn btn-secondary" href="${hasLesson(id, next.id) ? lessonHref(id, next.id) : `#/nota/${id}/${next.id}`}">${esc(next.id)} ${esc(next.title)} ${icon('arrow')}</a>` : ''}
            <a class="btn btn-quiet" href="${noteHref}">${icon('book')}Nota penuh</a></div></div>`;
      }
      return head;
    }

    function show(i, focus) {
      at = i; const cd = cards[i];
      writePos(key, cd.kind === 'done' ? null : i);
      if (cd.kind === 'done' && !(store.state().events.some((e) => e.t === 'note-done' && e.ch === id && e.sub === sub.id))) store.append(noteDone(id, sub.id));
      $bar.style.setProperty('--v', String(((i + 1) / total) * 100)); $bar.setAttribute('aria-valuenow', String(i + 1)); $bar.setAttribute('aria-valuetext', `Kad ${i + 1} daripada ${total}`);
      $count.textContent = `${i + 1} / ${total}`;
      $card.className = `lx-card lx-card--${cd.kind}`; $card.innerHTML = cardHtml(cd);
      $back.hidden = i === 0; $next.hidden = cd.kind === 'done';
      gate = 0;
      $card.querySelectorAll('[data-lvis]').forEach((h) => { try { mountVisual(h, visuals[Number(h.dataset.lvis)].spec); } catch (e) { console.warn('DENAI hub: visual not shown', e); h.closest('figure').hidden = true; } });
      if (cd.ask) { gate += 1; wireCheck($card.querySelector('[data-check-box="c0"]'), cd.ask, () => { gate -= 1; if (cd.kind === 'fade') $card.querySelector('.example-tail').hidden = false; block(); }); }
      if (cd.kind === 'quiz') cd.questions.forEach((q, k) => { gate += 1; wireCheck($card.querySelector(`[data-check-box="q${k}"]`), q, (first) => { if (!quizScore.has(k)) quizScore.set(k, first); gate -= 1; block(); }); });
      if (cd.kind === 'example') {
        const e = examples[cd.example], host = $card.querySelector('.lx-steps'), btn = $card.querySelector('[data-step]'), pos = $card.querySelector('[data-steppos]');
        let shown = 0; gate += 1;
        const step = () => { shown += 1; host.innerHTML = stepsHtml(e, shown); pos.textContent = `Langkah ${shown} daripada ${e.steps.length}`;
          if (shown >= e.steps.length) { btn.hidden = true; $card.querySelector('.example-tail').hidden = false; gate -= 1; block(); } };
        btn.addEventListener('click', step); step();
      }
      $card.querySelector('[data-act="skip"]')?.addEventListener('click', () => { skipped = true; for (let k = 0; k < quizAt; k += 1) passed.add(k); show(quizAt, true); });
      $card.querySelector('[data-act="restart"]')?.addEventListener('click', () => { skipped = false; passed.clear(); quizScore.clear(); show(0, true); });
      if (passed.has(i)) gate = 0;   // a card already passed is not locked again when the learner comes back
      block();
      if (focus) { $card.focus({ preventScroll: true }); view.querySelector('.lx-top').scrollIntoView({ block: 'start', behavior: 'auto' }); }
    }
    $next.addEventListener('click', () => {
      if (gate > 0) {
        const t = pending(); if (!t) return;
        t.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        const box = t.closest('.lx-check') || t; box.classList.remove('is-nudge'); void box.offsetWidth; box.classList.add('is-nudge');
        (t.matches('button, input') ? t : t.querySelector('input, button:not([disabled])'))?.focus({ preventScroll: true });
        return;
      }
      if (at < total - 1) show(at + 1, true);
    });
    $back.addEventListener('click', () => { if (at > 0) show(at - 1, true); });
    show(at, false);
  };
  return { title: `Pelajaran ${sub.id} ${sub.title}`, nav: 'bab', surface: 'read', preview: c.preview, html, mount };
}
