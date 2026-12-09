// Persediaan (#/tetapan): three short questions that tune Utama — form, the
// chapter being taught at school and the SPM date. All optional; "Bukan sekarang"
// hides the prompt on Utama. Stored by core/profile.js (no personal data).
import { esc, icon, crumbs } from '../ui.js';
import { CHAPTERS, chaptersOfForm } from '../data.js';
import { getProfile, setProfile, daysToSpm } from '../core/profile.js';
import { store } from '../core/store.js';

const chapterOptions = (form, sel) => `<option value="">Belum pasti</option>${chaptersOfForm(form).map((c) => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>Bab ${c.number}: ${esc(c.title)}${c.available ? '' : ' (belum ada di DENAI)'}</option>`).join('')}`;

export function render() {
  const p = getProfile(), cur = p && !p.skipped ? p : {};
  const form = cur.form || (cur.ch ? CHAPTERS.find((c) => c.id === cur.ch)?.form : null) || 4;
  const html = `<div class="wrap wrap-read"><div class="read">
    ${crumbs([['Utama', '#/hub'], ['Persediaan']])}
    <header class="read-head" style="border:0;padding-bottom:0">
      <p class="eyebrow">Persediaan · 3 soalan ringkas</p>
      <h1 class="h1">Sesuaikan DENAI untuk anda</h1>
      <p class="lead">Jawapan ini membantu Utama memilih langkah seterusnya dan mengira hari ke SPM. Semua soalan pilihan. Ia disimpan dalam pelayar ini sahaja.</p>
    </header>
    <form class="setup-form card" id="setup" novalidate>
      <fieldset class="setup-q">
        <legend><b>1.</b> Anda di tingkatan berapa?</legend>
        <div class="seg seg-choice">${[4, 5].map((f) => `<label><input type="radio" name="form" value="${f}"${f === form ? ' checked' : ''}><span>Tingkatan ${f}</span></label>`).join('')}</div>
      </fieldset>
      <div class="setup-q">
        <label for="setup-ch"><b>2.</b> Bab apa yang sedang dipelajari di sekolah?</label>
        <select id="setup-ch" name="ch">${chapterOptions(form, cur.ch)}</select>
        <p class="hint">DENAI akan cadangkan bab ini dahulu jika ia sudah tersedia.</p>
      </div>
      <div class="setup-q">
        <label for="setup-spm"><b>3.</b> Bila tarikh kertas Matematik Tambahan SPM anda?</label>
        <input id="setup-spm" name="spm" type="date" value="${esc(cur.spm || '')}">
        <p class="hint">Semak tarikh rasmi dengan guru atau jadual peperiksaan. Kosongkan jika belum tahu.</p>
        <p class="small" id="setup-days" aria-live="polite"></p>
      </div>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary btn-lg">${icon('check')}Simpan</button>
        <button type="button" class="btn btn-quiet" data-act="skip">Bukan sekarang</button>
      </div>
      ${store.demo ? '<p class="small muted">Mod demo: jawapan ini tidak disimpan.</p>' : ''}
    </form>
  </div></div>`;

  const mount = (view) => {
    const f = view.querySelector('#setup'), sel = f.querySelector('#setup-ch'), date = f.querySelector('#setup-spm'), days = f.querySelector('#setup-days');
    const showDays = () => { const d = daysToSpm({ spm: date.value }); days.textContent = date.value ? (d === null ? 'Tarikh ini sudah lepas.' : `${d} hari lagi dari hari ini.`) : ''; };
    f.querySelectorAll('input[name="form"]').forEach((r) => r.addEventListener('change', () => { sel.innerHTML = chapterOptions(Number(r.value), sel.value); }));
    date.addEventListener('input', showDays); showDays();
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      setProfile({ form: Number(f.querySelector('input[name="form"]:checked')?.value) || null, ch: sel.value || null, spm: date.value || null });
      location.hash = '#/hub';
    });
    f.querySelector('[data-act="skip"]').addEventListener('click', () => { if (!getProfile() || getProfile().skipped) setProfile({ skipped: true }); location.hash = '#/hub'; });
  };
  return { title: 'Persediaan', nav: 'hub', surface: 'read', html, mount };
}
