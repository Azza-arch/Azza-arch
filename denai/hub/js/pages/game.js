// Game (#/main, #/main?bab=<id>) — the fourth primary destination (D14).
// Shows every world on the game's own map with its real state, how each playable
// mission maps to a subtopic, and keeps game records apart from academic mastery:
// the hub only reads game saves (core/game-records.js), never writes them, and nothing in the game changes a
// mastery level. Main DENAI opens the current game (/denai/game/, as on the landing page); the Add Math
// Solo worlds (Chill Boy) are listed below it with their own play button.
import { esc, icon, masteryTag, tag } from '../ui.js';
import { chapter, GAME, GAMES, WORLDS, GAME_URL, GAME_LANDING_URL, DENAI_GAME, subtopicTitle, gameChapters } from '../data.js';
import { renderMath } from '../core/content.js';
import { getLearner } from '../core/learner.js';
import { gameRecords, timeText } from '../core/game-records.js';

const STATE = { playable: ['Boleh dimain', 'done'], development: ['Sedang dibina', 'progress'], soon: ['Akan datang', 'soon'] };

export async function render(route) {
  const from = chapter(route.query.get('bab') || '');
  const l = await getLearner();
  const gr = l.demo ? null : gameRecords();
  const rec = (no) => { const r = gr?.[no]; if (!r) return ''; return r.done ? `${tag('Selesai', 'done', 'check')}<span class="small muted"> ${r.completions} kali${r.bestMs ? ` · terbaik ${timeText(r.bestMs)}` : ''}</span>` : r.running ? tag('Sedang dimain', 'progress') : `<span class="small muted">Belum dimain</span>`; };
  const withGame = GAMES.flatMap((g) => gameChapters(g).map(chapter)).map((c) => `<b>Bab ${c.number} ${esc(c.title)}</b>`).join(' dan ');
  const notice = from && !from.hasGame
    ? `<p class="notice" style="margin-top:16px">${icon('info')}<span>Bab ${from.number} ${esc(from.title)} belum mempunyai misi game. Misi yang boleh dimain sekarang ialah untuk ${withGame}.</span></p>` : '';

  const missionsOf = (g) => `<ol class="levels">${g.levels.map((lv) => { const gc = chapter(lv.chapter ?? g.chapter); return `<li class="level"><span class="level-no">${lv.no}</span><div>
      <h3>${esc(lv.title)}</h3>
      ${gr ? `<p class="level-rec">${rec(lv.no)}</p>` : ''}
      <p><b>Konsep:</b> ${esc(lv.concept)} · subtopik ${esc(lv.sub)} ${esc(subtopicTitle(gc.id, lv.sub))}</p>
      <details class="level-more"><summary>Butiran misi</summary>
      <p>${renderMath(lv.text)}</p>
      <p class="small muted">SP ${esc(lv.sp.join(', '))}</p>
      <p class="level-mastery"><span class="small muted">Tahap penguasaan anda bagi ${esc(lv.sub)} (daripada latihan, bukan game):</span>${masteryTag(l.level(gc.id, lv.sub))}</p></details>
      <p class="path-actions"><a href="#/nota/${gc.id}/${lv.sub}">${icon('book')}Nota ${esc(lv.sub)}</a><a href="#/latihan/${gc.id}/${lv.sub}">${icon('pencil')}Latihan ${esc(lv.sub)}</a>${lv.url || g.url ? `<a href="${lv.url || g.url}">${icon('play')}Main Level ${esc(lv.no)}</a>` : ''}</p>
    </div></li>`; }).join('')}</ol>`;

  const world = (w) => {
    const [label, kind] = STATE[w.state];
    const c = chapter(w.chapter);
    return `<li class="world${w.state === 'playable' ? ' is-playable' : ''}">
      <div class="world-head"><span class="world-no">${w.no}</span><div><h3>Dunia ${w.no}: ${esc(w.name)}</h3><p class="small muted">${esc(w.topic)} · ${(w.chapters ?? [w.chapter]).map(chapter).map((x) => `Tingkatan ${x.form} Bab ${x.number}`).join(' + ')}</p></div>${tag(label, kind)}</div>
      ${w.state === 'playable' ? missionsOf(GAMES.find((g) => g.chapter === w.chapter)) + (w.soon ? `<p class="small muted world-note">Akan datang: ${w.soon.map(esc).join(', ')}.</p>` : '')
        : `<p class="small muted world-note">${w.state === 'development' ? `Misi sedang dibina dalam game${w.levels ? ` (${w.levels.map(esc).join(', ')})` : ''}. Belum boleh dimain.` : 'Belum dibina.'} Sementara itu, pelajari topik ini dalam <a href="#/bab/${c.id}">Belajar: Bab ${c.number}</a>.</p>`}
    </li>`;
  };

  const html = `
  <section class="sky-band">
    <div class="wrap">
      ${notice}
      <div class="game-hero">
        <div>
          <p class="eyebrow">Game DENAI</p>
          <h1 class="h1 display" style="font-size:var(--fs-hero);line-height:1;margin-top:10px">Jawab, dan jalan terbuka</h1>
          <p class="lead" style="margin-top:14px;color:var(--ink)">Pengembaraan platform dalam pelayar. Pintu gerbang, jambatan dan gerai tukar di setiap zon hanya bergerak bila jawapanmu betul, dan setiap jawapan betul disertai cara kerjanya.</p>
          <div class="btn-row" style="margin-top:24px"><a class="btn btn-primary btn-lg" href="${DENAI_GAME.url}" id="play">${icon('play')}Main DENAI</a><a class="btn btn-quiet" href="${DENAI_GAME.coopUrl}">Main berdua (beta)</a></div>
          <p class="hero-note">Percuma, tanpa daftar. Game dibuka dalam halaman penuh; kemajuan disimpan dalam pelayar ini.</p>
        </div>
        <div class="stage">
          <div class="stage-shot"><img src="${DENAI_GAME.shot.src}" width="${DENAI_GAME.shot.w}" height="${DENAI_GAME.shot.h}" alt="${esc(DENAI_GAME.shot.alt)}"></div>
          <img class="stage-mascot" src="/denai/img/k/mascot_green_happy.png" width="164" height="193" alt="" aria-hidden="true">
        </div>
      </div>
    </div>
    <div class="ground" aria-hidden="true"></div>
  </section>

  <div class="wrap">
    <section class="section" style="margin-top:32px" aria-labelledby="h-zones">
      <div class="section-head"><div><h2 class="h2" id="h-zones">Lima zon, satu pengembaraan</h2><p>Setiap zon membawa satu idea matematik, dari integer hingga persamaan, dan berakhir dengan Penjaga di takhtanya.</p></div></div>
      <ol class="zones">${DENAI_GAME.zones.map((z, i) => `<li class="zone"><span class="zone-pin"><i>${i + 1}</i></span><div><b>${esc(z.name)}</b><span>${esc(z.idea)}</span></div></li>`).join('')}</ol>
    </section>

    <section class="section grid grid-2 grid-gap-lg" aria-label="Cara main">
      <div class="card"><h2 class="h3">Kawalan</h2>
        <ul class="keys" style="margin-top:12px"><li><kbd>A</kbd><kbd>D</kbd> Gerak</li><li><kbd>Space</kbd> Lompat</li><li><kbd>J</kbd> Tembak</li><li><kbd>K</kbd> Libas</li><li><kbd>Shift</kbd> Pecut</li></ul>
        <p class="small muted" style="margin-top:12px">Telefon: butang sentuh muncul di skrin.</p></div>
      <div class="card"><h2 class="h3">Salah pun tak apa</h2>
        <p class="small muted" style="margin-top:8px">Tersilap? Cuba lagi, minta petunjuk, atau lihat contoh jalan kerja. Soalan yang tersilap kembali kemudian. Maklumat lanjut di <a href="${GAME_LANDING_URL}">laman DENAI</a>.</p></div>
    </section>

    <section class="section solo" style="margin-top:40px" aria-labelledby="h-worlds">
      <div class="section-head"><div><p class="eyebrow">Dunia Solo · Add Math Tingkatan 4 &amp; 5</p><h2 class="h2" id="h-worlds">Misi Add Math bersama Chill Boy</h2><p>Game berasingan untuk bab Add Math: setiap misi menggunakan satu konsep daripada nota. Dunia 1 hingga 3 boleh dimain sekarang.</p></div></div>
      <p class="btn-row" style="margin:12px 0 4px"><a class="btn btn-secondary" href="${GAME_URL}" id="play-solo">${icon('play')}Buka Dunia Solo</a></p>
      <p class="notice game-sep" style="margin-top:16px">${icon('info')}<span><b>Rekod game bukan bukti penguasaan.</b> Tahap penguasaan hanya berubah melalui jawapan latihan.</span></p>
      <ol class="worlds" style="margin-top:16px">${WORLDS.map(world).join('')}</ol>
    </section>

    <details class="more game-more"><summary>Tangkapan skrin Dunia Solo</summary><div class="more-body">
    <section class="section" aria-labelledby="h-shots">
      <h2 class="h2" id="h-shots" style="margin-bottom:16px">Dalam Dunia Solo</h2>
      <div class="grid grid-3">${GAME.shots.map((s) => `<figure class="shot"><img src="${s.src}" width="${s.w}" height="${s.h}" loading="lazy" alt="${esc(s.alt)}"><figcaption><b>${s.title}.</b> ${esc(s.text)}</figcaption></figure>`).join('')}</div>
    </section>

    </div></details>
  </div>`;
  return { title: 'Game', nav: 'main', surface: 'play', html };
}
