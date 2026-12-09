// Helaian rumus (#/rumus, #/rumus/<chapter>): every formula of every published
// chapter on one page, grouped by chapter and subtopic, taken from the notes'
// own `formula` sections. Reachable from the top bar on every page.
import { esc, icon, crumbs } from '../ui.js';
import { CHAPTERS, loadChapter, chapterLabel } from '../data.js';
import { renderMath, tex, itemsOf } from '../core/content.js';

export async function render(route) {
  const want = route.params[0];
  const list = CHAPTERS.filter((c) => c.available);
  const loaded = await Promise.all(list.map(async (c) => ({ c, ch: await loadChapter(c.id) })));
  const blocks = loaded.filter((x) => x.ch).map(({ c, ch }) => {
    const subs = ch.subtopics.map((s) => ({ s, f: itemsOf(s, 'formula') })).filter((x) => x.f.length);
    if (!subs.length) return '';
    return `<section class="sheet-ch" id="rumus-${c.id}" aria-labelledby="h-${c.id}">
      <h2 class="h3" id="h-${c.id}">${esc(chapterLabel(c))}</h2>
      ${subs.map(({ s, f }) => `<div class="sheet-sub"><h3 class="sheet-sub-h"><a href="#/nota/${c.id}/${s.id}">${esc(s.id)} ${esc(s.title)}</a></h3>
        <dl class="formulas">${f.map((x) => `<div class="formula"><dt>${tex(x.tex, true)}</dt><dd>${renderMath(x.html)}</dd></div>`).join('')}</dl></div>`).join('')}
    </section>`;
  }).join('');
  const jump = loaded.filter((x) => x.ch).map(({ c }) => `<li><a class="chip" href="#/rumus/${c.id}"${c.id === want ? ' aria-current="true"' : ''}><b>${c.number}</b>${esc(c.title)}</a></li>`).join('');
  const html = `<div class="wrap wrap-read"><div class="read sheet">
    ${crumbs([['Belajar', '#/bab'], ['Helaian rumus']])}
    <header class="read-head" style="border:0;padding-bottom:0">
      <p class="eyebrow">Rujukan pantas</p>
      <h1 class="h1">Helaian rumus</h1>
      <p class="lead">Semua rumus daripada bab yang tersedia, mengikut subtopik. Tekan nama subtopik untuk nota penuhnya.</p>
      <ul class="chip-list sheet-jump" aria-label="Lompat ke bab">${jump}</ul>
    </header>
    ${blocks}
    <p class="source-line">Rumus diambil daripada nota DENAI. Semak juga senarai rumus rasmi yang diberi dalam kertas peperiksaan. <a href="#top" data-act="top">Ke atas</a></p>
  </div></div>`;
  const mount = (view) => {
    if (want) view.querySelector(`#rumus-${CSS.escape(want)}`)?.scrollIntoView({ block: 'start' });
    view.querySelector('[data-act="top"]')?.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo(0, 0); });
  };
  return { title: 'Helaian rumus', nav: '', surface: 'read', html, mount };
}
