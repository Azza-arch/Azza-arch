// Laluan — a chapter as a Duolingo-style path of short units in four tiers
// (Asas, Sederhana, Mahir, KBAT; owner decision 2026-12-11). Route:
//   #/laluan/<ch>          the path map
//   #/laluan/<ch>/<unit>   play one unit (about 5 questions)
// Questions, checking, hints and events are the same as Latihan (exercise.js):
//   * two tries per question; the first mistake shows only the targeted feedback;
//   * hints reveal the worked solution step by step, never the last two steps;
//   * after a wrong try, a "Awas" card shows the subtopic's matching common mistake
//     (Salah / Kenapa / Betul) — shown after the error, not before it (research doc);
//   * every attempt is a normal learning event, so mastery and spaced review stay in step.
// A unit is passed at ≥ 80% right; passing opens the next unit. XP: 10 first try, 5 second.
import { esc, icon, crumbs, tag, emptyState } from '../ui.js';
import { chapter, loadChapter, chapterLabel } from '../data.js';
import { renderMath, checkSingle, answerHtml, itemsOf } from '../core/content.js';
import { store } from '../core/store.js';
import { attempt, setDone, hintUsed } from '../core/events.js';
import { buildPath, pathProgress, crowns, nextUnit, pathXp, streak, newSetId, PASS, XP, TIERS } from '../core/path.js';
import { hasLesson, lessonHref } from '../lessons/index.js';
import { hintsAllowed } from './exercise.js';
import { earnCorrect } from '/denai/game/src/learn/energy.js';

const KEYS = 'ABCDEF';
const INPUT_HINT = { numeric: 'Contoh format: 7, -2.5 atau 3/4', expression: 'Contoh format: 2x+1, (x-1)/2, 3(x+4)^2' };
const TIER_NOTE = {
  asas: 'Konsep dan gantian terus. Mula di sini.',
  sederhana: 'Soalan bentuk peperiksaan, beberapa langkah.',
  mahir: 'Soalan mencabar, campuran semua subtopik.',
  kbat: 'Situasi sebenar: fikir, pilih kaedah, semak.',
};

async function setup(id) {
  const c = chapter(id);
  if (!c || !c.available) return null;
  const ch = await loadChapter(id);
  if (!ch?.hasPath) return null;
  const all = [...ch.questions, ...ch.laluan];
  const path = buildPath(ch.subtopics, all);
  return { c, ch, path, byId: new Map(all.map((q) => [q.id, q])) };
}

const stats = (id, path) => {
  const ev = store.state().events, prog = pathProgress(path, ev, id);
  return { prog, crown: crowns(path, prog), xp: pathXp(ev, id), st: streak(ev) };
};

// ------------------------------------------------------------------ map
function mapPage(S) {
  const { c, ch, path } = S, id = c.id;
  const { prog, crown, xp, st } = stats(id, path);
  const next = nextUnit(path, prog);
  const nCrowns = Object.values(crown).filter(Boolean).length;
  const seen = new Set();
  let k = 0;
  const node = (u) => {
    const p = prog[u.id], side = ['l', 'c', 'r', 'c'][k++ % 4];
    const state = p.passed ? 'is-done' : next?.id === u.id ? 'is-current' : p.open ? 'is-open' : 'is-locked';
    const faham = u.tier === 'asas' && u.perSub && !seen.has(u.sub) && hasLesson(id, u.sub);
    if (u.tier === 'asas') seen.add(u.sub);
    const label = `${u.title}: ${u.qids.length} soalan${p.passed ? `, lulus (${Math.round(p.best * 100)}%)` : p.open ? '' : ', berkunci'}`;
    const dot = p.passed ? icon('check') : p.open ? icon('play') : icon('lock');
    return `${faham ? `<li class="ln ln-${side} ln-faham"><a class="ln-dot" href="${lessonHref(id, u.sub)}" aria-label="Faham dahulu: pelajaran ${esc(u.sub)}">${icon('book')}</a><span class="ln-text"><b>Faham ${esc(u.sub)}</b><small>Pelajaran pendek, pilihan</small></span></li>` : ''}
      <li class="ln ln-${side} ${state}">
        ${p.open ? `<a class="ln-dot" href="#/laluan/${id}/${u.id}" aria-label="${esc(label)}">${dot}</a>` : `<span class="ln-dot" role="img" aria-label="${esc(label)}">${dot}</span>`}
        <span class="ln-text"><b>${esc(u.title)}</b><small>${u.qids.length} soalan${p.passed ? ` · terbaik ${Math.round(p.best * 100)}%` : ''}</small></span>
        ${next?.id === u.id ? `<a class="btn btn-primary btn-sm ln-go" href="#/laluan/${id}/${u.id}">${p.done ? 'Cuba lagi' : 'Mula'} ${icon('arrow')}</a>` : ''}
      </li>`;
  };
  const tierHtml = (t) => `<section class="lt" aria-labelledby="lt-${t.id}">
      <header class="lt-head"><h2 id="lt-${t.id}">${esc(t.label)}</h2>${crown[t.id] ? tag('Mahkota', 'done', 'check') : ''}<p class="small muted">${TIER_NOTE[t.id]}</p></header>
      ${t.units.length ? `<ol class="lpath">${t.units.map(node).join('')}</ol>`
        : `<p class="notice">${icon('clock')}<span>Soalan tahap ini sedang disemak dan akan dibuka tidak lama lagi.</span></p>`}
    </section>`;
  const html = `<div class="wrap wrap-read"><div class="read">
    ${crumbs([['Belajar', '#/bab'], [`Bab ${c.number}`, `#/bab/${id}`], ['Laluan']])}
    <header class="read-head" style="border:0;padding-bottom:0">
      <p class="eyebrow">Laluan · ${esc(chapterLabel(c))}</p>
      <h1 class="h1">Laluan ${esc(c.title)}</h1>
      <p class="lead">Unit pendek, 3 hingga 5 minit. Lulus 80% untuk buka unit seterusnya. Salah tak apa: setiap kesilapan ada penerangan.</p>
      <dl class="lstats">
        <div><dt>Streak</dt><dd>${st.days} hari</dd></div>
        <div><dt>XP</dt><dd>${xp}</dd></div>
        <div><dt>Mahkota</dt><dd>${nCrowns}/${TIERS.length}</dd></div>
      </dl>
      ${st.days && !st.today ? `<p class="small muted" style="margin-top:8px">Jawab satu soalan hari ini untuk kekalkan streak ${st.days} hari.</p>` : ''}
      ${next ? `<p style="margin-top:16px"><a class="btn btn-primary" href="#/laluan/${id}/${next.id}">${prog[next.id].done ? 'Sambung' : xp ? 'Sambung' : 'Mula'}: ${esc(next.title)} ${icon('arrow')}</a></p>` : `<p class="notice" style="margin-top:16px">${icon('check')}<span>Semua unit yang ada sudah lulus. Ulang mana-mana unit untuk ulang kaji.</span></p>`}
    </header>
    ${path.tiers.map(tierHtml).join('')}
    <p class="source-line">Soalan asal daripada bank soalan DENAI (bukan soalan SPM sebenar). ${store.demo ? 'Mod demo: keputusan tidak disimpan.' : 'Kemajuan disimpan dalam pelayar ini.'}</p>
  </div></div>`;
  return { title: `Laluan Bab ${c.number}`, nav: 'bab', surface: 'read', preview: c.preview, html };
}

// ------------------------------------------------------------------ unit player
function playPage(S, unitId) {
  const { c, ch, path, byId } = S, id = c.id;
  const unit = path.units.find((u) => u.id === unitId);
  if (!unit) return { redirect: `#/laluan/${id}` };
  if (!stats(id, path).prog[unit.id].open) return { redirect: `#/laluan/${id}` };
  const tierLabel = TIERS.find((t) => t.id === unit.tier).label;
  const html = `<div class="wrap wrap-read"><div class="read lplay">
    <div class="lbar"><a class="btn btn-quiet btn-sm" href="#/laluan/${id}" aria-label="Keluar ke laluan">${icon('x')}</a>
      <div class="lprog" role="progressbar" aria-label="Kemajuan unit" aria-valuemin="0" aria-valuemax="${unit.qids.length}" aria-valuenow="0"><i style="width:0"></i></div>
      <span class="lxp" aria-live="polite">+0 XP</span></div>
    <p class="eyebrow" style="margin-top:12px">${esc(tierLabel)} · ${esc(unit.title)}</p>
    <div id="lp-host" aria-live="polite"></div>
  </div></div>`;

  const mount = (view) => {
    const host = view.querySelector('#lp-host');
    const set = newSetId(unit.id);
    const results = [];
    let i = 0, gained = 0;
    const ui = {};
    const reset = () => Object.assign(ui, { pick: null, text: '', msg: '', tryNo: 1, wrong: [], retry: null, resolved: null, hints: 0, check: null, missed: false });
    reset();
    const q = () => byId.get(unit.qids[i]);
    const subOf = (qq) => ch.subtopics.find((s) => s.id === qq.subtopic);
    const awasOf = (qq) => { const k = qq.awas ?? ch.laluanAwas[qq.id]; return Number.isInteger(k) ? itemsOf(subOf(qq), 'mistakes')[k] || null : null; };
    const bar = () => {
      const p = view.querySelector('.lprog'); p.setAttribute('aria-valuenow', String(results.length));
      p.querySelector('i').style.width = `${(results.length / unit.qids.length) * 100}%`;
      view.querySelector('.lxp').textContent = `+${gained} XP`;
    };

    function card() {
      const qq = q(), done = !!ui.resolved;
      const correctIdx = qq.type === 'mcq' ? qq.options.findIndex((o) => o.correct) : -1;
      const opt = (o, k) => {
        const tried = ui.wrong.includes(k);
        let cls = '';
        if (done) cls = k === correctIdx ? ' is-right' : (k === ui.pick || tried) ? ' is-wrong' : ' is-dim';
        else if (tried) cls = ' is-tried';
        return `<li role="none"><button type="button" class="option${cls}" role="radio" aria-checked="${k === ui.pick}" data-opt="${k}"${done || tried ? ' disabled' : ''}><span class="opt-key">${KEYS[k]}</span><span class="opt-text">${renderMath(o.text)}</span><span class="opt-mark">${done && k === correctIdx ? icon('check', 'Jawapan betul') : tried || (done && k === ui.pick) ? icon('x', 'Pilihan salah') : ''}</span></button></li>`;
      };
      const field = qq.type === 'mcq'
        ? `<ul class="options" role="radiogroup" aria-label="Pilihan jawapan">${qq.options.map(opt).join('')}</ul>`
        : `<div class="answer-field"><label for="ans">Jawapan anda${qq.unit ? ` (${renderMath(qq.unit)})` : ''}</label>
            <input id="ans" type="text" inputmode="${qq.type === 'numeric' ? 'decimal' : 'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(ui.text)}"${done ? ` readonly class="${ui.resolved.ok ? 'is-right' : 'is-wrong'}"` : ''}>
            <span class="hint">${INPUT_HINT[qq.type]}</span><span class="inline-msg" id="ans-msg">${ui.msg}</span></div>`;
      const ready = qq.type === 'mcq' ? ui.pick !== null : ui.text.trim() !== '';
      const max = hintsAllowed(qq), shown = Math.min(ui.hints, max);
      const retry = ui.retry && !done ? `<div class="feedback is-retry" role="status" tabindex="-1"><p class="feedback-title">${icon('refresh')}Cuba sekali lagi</p><div class="prose small">${renderMath(ui.retry)}</div>
          ${shown ? `<div class="hint-box"><p class="hint-title">${icon('bulb')}Petunjuk</p><ol class="prose small">${qq.solution.slice(0, shown).map((x) => `<li>${renderMath(x)}</li>`).join('')}</ol></div>` : ''}
          ${shown < max ? `<div><button type="button" class="btn btn-quiet btn-sm" data-act="hint">${icon('bulb')}${shown ? 'Langkah seterusnya' : 'Tunjuk langkah'}</button></div>` : ''}</div>` : '';
      let after = '';
      if (done) {
        const r = ui.resolved, fb = qq.type === 'mcq' && ui.pick !== null ? qq.options[ui.pick].feedback : ui.check?.html;
        const m = ui.missed ? awasOf(qq) : null;
        after = `<div class="feedback ${r.ok ? 'is-right' : 'is-wrong'}" role="status" tabindex="-1">
            <p class="feedback-title">${icon(r.ok ? 'check' : 'x')}${r.ok ? (r.first ? `Betul! +${XP.first} XP` : `Betul pada cubaan kedua. +${XP.second} XP`) : 'Belum tepat'}</p>
            ${fb && fb !== 'Betul.' ? `<div class="prose small">${renderMath(fb)}</div>` : ''}
            ${r.ok ? '' : `<p class="correct-line"><b>Jawapan betul:</b> ${answerHtml(qq)}</p>`}
          </div>
          ${m ? `<div class="mistake lawas" role="note"><p class="lawas-title">${icon('info')}Awas: kesilapan biasa</p><p><b>✗ Salah:</b> ${renderMath(m.wrong)}</p><p><b>Kenapa:</b> ${renderMath(m.why)}</p><p class="fix"><b>✓ Betul:</b> ${renderMath(m.fix)}</p></div>` : ''}
          ${qq.solution?.length ? `<details class="explain"${r.ok ? '' : ' open'}><summary>${icon('bulb')}Jalan kerja penuh</summary><ol class="prose">${qq.solution.map((s) => `<li>${renderMath(s)}</li>`).join('')}</ol></details>` : ''}`;
      }
      const last = i === unit.qids.length - 1;
      host.innerHTML = `<article class="qcard" aria-labelledby="q-prompt" style="margin-top:12px">
          <div class="qcard-body">
            <div class="qmeta">${qq.tier === 'kbat' ? tag('KBAT', 'progress') : ''}${ui.tryNo === 2 && !done ? tag('Cubaan 2 daripada 2', 'progress') : ''}<span class="small muted">Soalan ${i + 1} daripada ${unit.qids.length}</span></div>
            <div class="qprompt" id="q-prompt">${renderMath(qq.prompt)}</div>
            ${field}
          </div>
          ${retry}${after}
          <div class="qactions"><span class="qstatus"></span>
            ${done ? `<button type="button" class="btn btn-primary" data-act="next">${last ? 'Lihat keputusan' : 'Teruskan'} ${icon('arrow')}</button>`
              : `<button type="button" class="btn btn-ok" data-act="submit"${ready ? '' : ' disabled'}>${icon('check')}Semak</button>`}
          </div>
        </article>`;
      bind(qq);
    }

    function bind(qq) {
      host.querySelectorAll('[data-opt]:not([disabled])').forEach((b) => b.addEventListener('click', () => { ui.pick = Number(b.dataset.opt); card(); host.querySelector(`[data-opt="${ui.pick}"]`)?.focus(); }));
      const input = host.querySelector('#ans:not([readonly])');
      if (input) {
        input.addEventListener('input', () => { ui.text = input.value; ui.msg = ''; host.querySelector('[data-act="submit"]').disabled = !input.value.trim(); host.querySelector('#ans-msg').textContent = ''; });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); submit(qq); } });
      }
      host.querySelector('[data-act="submit"]')?.addEventListener('click', () => submit(qq));
      host.querySelector('[data-act="hint"]')?.addEventListener('click', () => {
        ui.hints = Math.min(ui.hints + 1, hintsAllowed(qq));
        store.append(hintUsed({ ch: id, sub: qq.subtopic, q: qq.id, set, step: ui.hints }));
        card(); host.querySelector('.hint-box')?.setAttribute('tabindex', '-1'); host.querySelector('.hint-box')?.focus();
      });
      host.querySelector('[data-act="next"]')?.addEventListener('click', advance);
    }

    function submit(qq) {
      let ok, misc, fb;
      if (qq.type === 'mcq') {
        if (ui.pick === null) return;
        const o = qq.options[ui.pick]; ok = !!o.correct; misc = o.misconception; fb = o.feedback; ui.check = null;
      } else {
        const r = checkSingle(qq, ui.text);
        if (r.state === 'empty' || r.state === 'invalid') { ui.msg = r.html; card(); host.querySelector('#ans')?.focus(); return; }
        ok = r.state === 'right'; ui.check = r;
        fb = r.html && !/^Belum tepat\./.test(r.html) ? r.html : 'Belum tepat. Semak semula langkah anda.';
      }
      store.append(attempt({ ch: id, sub: qq.subtopic, q: qq, set, tryNo: ui.tryNo, ok, misc }));
      if (ok && !store.demo) earnCorrect();
      if (!ok && ui.tryNo === 1) {
        ui.tryNo = 2; ui.missed = true; ui.retry = fb;
        if (qq.type === 'mcq') { ui.wrong.push(ui.pick); ui.pick = null; }
        card(); host.querySelector('.feedback')?.focus();
        return;
      }
      ui.resolved = { ok, first: ok && ui.tryNo === 1 };
      if (ok) gained += ui.tryNo === 1 ? XP.first : XP.second;
      results.push({ q: qq.id, ok, first: ui.resolved.first });
      bar(); card(); host.querySelector('.feedback')?.focus();
    }

    function advance() {
      i += 1;
      if (i < unit.qids.length) { reset(); card(); (host.querySelector('[data-opt]') || host.querySelector('#ans'))?.focus(); window.scrollTo({ top: 0 }); return; }
      finish();
    }

    function finish() {
      const total = results.length, right = results.filter((r) => r.ok).length, first = results.filter((r) => r.first).length;
      const before = stats(id, path);
      store.append(setDone({ ch: id, sub: unit.sub, set, total, first, right }));
      const after = stats(id, path);
      const passed = right / total >= PASS - 1e-9, pct = Math.round((right / total) * 100);
      const nu = nextUnit(path, after.prog);
      const newCrown = TIERS.find((t) => after.crown[t.id] && !before.crown[t.id]);
      host.innerHTML = `<section class="qcard done" style="margin-top:16px" aria-labelledby="h-done">
        <div class="score-ring" style="--v:${pct}" role="img" aria-label="Betul ${right} daripada ${total}"><div><b>${right}/${total}</b><span>Betul</span></div></div>
        <h2 id="h-done" tabindex="-1">${passed ? 'Unit lulus!' : 'Hampir!'}</h2>
        <p>${passed ? `Anda dapat <b>+${gained} XP</b>.` : `Perlu ${Math.ceil(PASS * total)} betul untuk lulus. Baca jalan kerja soalan yang salah, kemudian cuba lagi.`}</p>
        ${newCrown ? `<p class="notice" style="margin-top:12px">${icon('check')}<span><b>Mahkota ${esc(newCrown.label)}!</b> Semua unit tahap ${esc(newCrown.label)} sudah lulus.</span></p>` : ''}
        <p class="small muted" style="margin-top:8px">Streak: ${after.st.days} hari · Jumlah XP Bab ${c.number}: ${after.xp}</p>
        <div class="btn-row">
          <a class="btn btn-secondary" href="#/laluan/${id}/${unit.id}" data-act="again">${icon('refresh')}Ulang unit</a>
          ${passed && nu ? `<a class="btn btn-primary" href="#/laluan/${id}/${nu.id}">Unit seterusnya ${icon('arrow')}</a>` : `<a class="btn btn-primary" href="#/laluan/${id}">Ke laluan ${icon('arrow')}</a>`}
        </div>
        ${!passed && hasLesson(id, unit.sub) ? `<p style="margin-top:12px"><a class="textlink" href="${lessonHref(id, unit.sub)}">${icon('book')}Ulang pelajaran ${esc(unit.sub)}</a></p>` : ''}
        <p class="small muted" style="margin-top:16px">${store.demo ? 'Mod demo: keputusan ini tidak disimpan.' : 'Soalan yang salah akan datang semula dalam Ulang kaji.'}</p>
      </section>`;
      host.querySelector('#h-done').focus();
      // Same hash as now: the router will not re-render, so restart here.
      host.querySelector('[data-act="again"]').addEventListener('click', (e) => { e.preventDefault(); location.reload(); });
    }

    card();
  };
  return { title: `${tierLabel}: ${unit.title}`, nav: 'bab', surface: 'read', preview: c.preview, html, mount };
}

export async function render(route) {
  const [id, unitId] = route.params;
  const S = await setup(id);
  if (!S) {
    const c = chapter(id);
    if (!c) return { redirect: '#/bab' };
    return { title: 'Laluan', nav: 'bab', surface: 'read', html: `<div class="wrap" style="padding-top:48px">${emptyState({ ico: 'clock', title: 'Laluan bab ini belum dibuka', text: 'Laluan Asas hingga KBAT bermula dengan Bab 1 Fungsi.', actions: `<a class="btn btn-primary" href="#/laluan/t4-1">Laluan Bab 1</a><a class="btn btn-quiet" href="#/bab/${esc(id)}">Kembali ke bab</a>` })}</div>` };
  }
  return unitId ? playPage(S, unitId) : mapPage(S);
}
