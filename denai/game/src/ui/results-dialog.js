// End-of-level results card. Ported from zip src/ui/shell.js results() (Isu 01). Changes: ES module; the primary action reads
// "Kembali ke menu" (the prototype has no Laluan screen). Shows only the real run record; a missing value is left out.
// Ekspedisi Berdua (c.pulau) uses the same card: relics instead of gems, the target time, and its own buttons (votes),
// so a co-op ending looks like a solo one. The stars pop in one by one (not with reduced motion).
import { h, S, modal, sfx } from './dom.js';
const mmss = t => (t == null ? '--' : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'));
const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search); } catch (e) { return false; } };
const KS = 'assets/kenney/new-platformer-pack/Sprites/';
const okNum = v => Number.isFinite(v) && v >= 0;
export function results(c, act) {
  c = c || {}; const rec = c.rec || {}, PU = c.pulau || null, Z = c.map === 'denai' || !!c.coop, LV = c.level || null; S.keepRoot = true; let busy = false;   // Z: Phase 4 five-zone map · LV: Fasa 3 Dunia level
  const go = (kind, btn) => { if (busy) return; busy = true; el.querySelectorAll('button').forEach(b => { b.disabled = true; }); btn.setAttribute('aria-busy', 'true'); m.close(); S.keepRoot = false; (kind === 'path' ? act.path : kind === 'next' ? act.next : act.replay)(); };
  const stat = (key, icon, label, value) => value == null ? null : h('li', { class: 'res-stat', 'data-stat': key }, h('img', { src: KS + icon, alt: '', 'aria-hidden': 'true' }), h('span', { class: 'res-stat__label', text: label }), h('strong', { class: 'res-stat__value', text: value }));
  const frac = (a, b) => okNum(a) && okNum(b) && b > 0 ? `${a} / ${b}` : null;
  const stars = okNum(c.stars) ? Math.max(0, Math.min(3, Math.round(c.stars))) : null;
  const note = !rec.saved ? null : LV ? (rec.first ? (LV.next ? `Tahap ${LV.n + 1} kini terbuka!` : `Semua tahap Dunia ${LV.world} siap!`) : null) : rec.newTime ? 'Masa terbaik baharu!' : rec.first ? 'Kali pertama selesai' : okNum(rec.bestTime) ? 'Masa terbaik: ' + mmss(rec.bestTime) : null;
  const canNext = LV && LV.next && act.next;
  const custom = PU && PU.actions ? PU.actions.map(a => { const b = h('button', { class: a.cls || 'btn btn--secondary btn--block', type: 'button', 'data-act': a.act || 'res-custom', onclick: e => a.onclick(e.currentTarget) }, a.label); if (a.go) { b.dataset.go = a.go; b.dataset.label = a.label; } return b; }) : null;
  const pathBtn = h('button', { class: canNext ? 'btn btn--secondary btn--block' : 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'res-path', onclick: e => go('path', e.currentTarget) }, LV ? 'Peta tahap' : 'Kembali ke menu');
  const nextBtn = canNext ? h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'res-next', onclick: e => go('next', e.currentTarget) }, `Tahap ${LV.n + 1} →`) : null;
  const againBtn = h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'res-again', onclick: e => go('replay', e.currentTarget) }, 'Main semula');
  const el = h('div', { class: 'dialog dialog--res', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'res-title', 'aria-describedby': 'res-sub', tabindex: '-1', 'data-results': '1' },
    h('div', { class: 'res-head' },
      h('img', { class: 'res-hero', src: c.hero || 'assets/ui/mascot_green_happy.png', alt: '', 'aria-hidden': 'true' }),   // Pakej A: the player's own character
      h('div', { class: 'res-titles' },
        h('p', { class: 'res-kicker', text: PU && PU.misi && PU.misi.daily ? 'MAIN BERDUA · CABARAN HARIAN' : PU && PU.misi ? 'MAIN BERDUA · MISI' : PU ? `MAIN BERDUA · TAHAP ${PU.n}` : LV ? `DUNIA ${LV.world} · TAHAP ${LV.n}` : c.coop ? 'DENAI · MAIN BERDUA' : Z ? 'DENAI · 5 ZON' : 'DENAI · LOST GROVE' }),
        h('h2', { id: 'res-title', text: PU && PU.misi && PU.misi.daily ? 'Cabaran hari ini selesai!' : PU && PU.misi ? 'Misi berjaya berdua!' : PU ? (PU.n === 6 ? 'Ekspedisi berjaya!' : `${PU.name}: siap berdua!`) : LV ? `${LV.name}: siap!` : c.coop ? 'Zon 1 selesai berdua!' : c.restored ? (Z ? 'Takhta Penjaga dipulihkan!' : 'Lost Grove dipulihkan!') : 'Denai diteruskan!' }),
        h('p', { id: 'res-sub', class: 'res-sub', text: PU && PU.misi ? 'Bintang: tamat bersama · salah semak paling banyak sekali · dalam masa sasaran.' : PU ? 'Bintang: tamat bersama · 3 relik · dalam masa sasaran.' : LV ? 'Bintang: tamat · semua permata · tanpa tumbang.' : 'Satu langkah lagi dalam pengembaraanmu.' }),
        stars == null ? null : h('p', { class: 'res-stars', 'data-stars': String(stars), 'aria-label': `${stars} daripada 3 bintang` }, [0, 1, 2].map(i => h('img', { class: i < stars ? 'on' : '', style: `--i:${i}`, src: KS + 'Tiles/Default/star.png', alt: '', 'aria-hidden': 'true' }))))),
    h('div', { class: 'res-body' },
      okNum(c.time) ? h('div', { class: 'res-time' }, h('span', { text: PU && okNum(PU.target) ? `Masa · sasaran ${mmss(PU.target)}` : 'Masa' }), h('strong', { 'data-stat': 'time', text: mmss(c.time) + (PU && okNum(PU.target) && c.time <= PU.target ? ' ✓' : '') })) : null,
      PU ? h('ul', { class: 'res-stats', 'aria-label': 'Keputusan' },
        PU.misi ? stat('stations', 'Tiles/Default/switch_green.png', 'Stesen', frac(PU.misi.solved, PU.misi.need)) : stat('relics', 'Tiles/Default/star.png', 'Relik', frac(PU.relics, PU.total)),
        PU.misi ? stat('wrong', 'Tiles/Default/hud_heart_empty.png', 'Salah semak', PU.misi.wrong + ' kali') : null,
        stat('together', 'Tiles/Default/hud_key_green.png', 'Tamat', 'Berdua')) :
      h('ul', { class: 'res-stats', 'aria-label': 'Keputusan' },
        stat('gems', 'Tiles/Default/gem_blue.png', 'Permata', frac(c.gems, c.total)),
        LV ? (c.questions ? stat('questions', 'Tiles/Default/switch_green.png', 'Betul cubaan pertama', frac(c.questions.right, c.questions.asked)) : null)
          : Z ? stat('puzzles', 'Tiles/Default/switch_green.png', 'Cabaran matematik', frac(c.puzzles, c.puzzlesTotal)) : stat('keys', 'Tiles/Default/hud_key_green.png', 'Kunci', frac(c.runes, 2)),
        LV ? null : stat('foes', 'Enemies/Default/ladybug_rest.png', 'Musuh dikalahkan', frac(c.foes, c.foesTotal)),   // Pakej A: a Dunia level card keeps three numbers
        stat('deaths', 'Tiles/Default/hud_heart_empty.png', 'Tumbang', okNum(c.deaths) ? c.deaths + ' kali' : null),
        LV ? null : stat('secret', 'Tiles/Default/gem_yellow.png', 'Rahsia', typeof c.secret === 'boolean' ? (c.secret ? 'Ditemui' : 'Tersembunyi') : null)),
      okNum(c.earned) && c.earned > 0 ? h('p', { class: 'res-earn', 'data-res-earn': String(c.earned) }, h('img', { src: KS + 'Tiles/Default/gem_blue.png', alt: '', 'aria-hidden': 'true' }),
        h('span', { text: `+${c.earned} permata untuk Kedai` + (okNum(c.wallet) ? ` · jumlah ${c.wallet}` : '') })) : null,
      c.harian && Array.isArray(c.harian.names) && c.harian.names.length ? h('p', { class: 'res-earn', 'data-res-harian': String(c.harian.names.length) }, h('img', { src: KS + 'Tiles/Default/star.png', alt: '', 'aria-hidden': 'true' }),
        h('span', { text: `Misi harian siap: ${c.harian.names.join(', ')} · +${c.harian.permata} permata` })) : null,
      PU && PU.note ? h('p', { class: 'res-note', 'data-res-note': '1', text: PU.note }) : null,
      !PU && note ? h('p', { class: 'res-note', 'data-res-note': '1', text: note }) : null),
    h('div', { class: 'res-actions' }, ...(custom || [nextBtn, pathBtn, againBtn])));
  const m = modal(el, null); m.scrim.classList.add('scrim--res'); if (!RM()) el.classList.add('res-anim'); else el.classList.add('res-still');
  el.focus({ preventScroll: true });   // the dialog takes focus (no ring on a button for touch / mouse players); Tab reaches the two buttons
  el.addEventListener('keydown', e => { if (e.key === 'Escape') e.preventDefault(); });   // the result is a decision point: Escape does not dismiss it silently
  try { sfx('unlock'); } catch (e) { /* sound optional */ }
  if (!RM()) for (let i = 0; i < (stars || 0); i++) setTimeout(() => { try { sfx('right'); } catch (e) { /* sound optional */ } }, 560 + i * 260);   // one chime per star as it lands
  return m;
}
