// Play (/denai/main/): verified facts and the same next step as Home, from shared/journey.js (read-only).
import { mountSiteNav } from '/denai/shared/site.js';
import { icon } from '/denai/shared/icons.js';
import { facts, soloProgress } from '/denai/shared/journey.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
mountSiteNav('play');
document.querySelectorAll('.plank-solo').forEach((e) => { e.innerHTML = icon('play'); });
document.querySelectorAll('.plank-duo').forEach((e) => { e.innerHTML = icon('full'); });

try {
  const f = facts();
  $('solo-content').textContent = `${f.soloLevels} level · ${f.worlds} dunia`;
  $('duo-content').textContent = f.coopLevels.map((l) => `${l.level} ${l.name}`).join(' · ');
  // worlds with their real levels (numbers and names from the game's own menu list)
  const solo = soloProgress();
  const byWorld = (n) => solo.levels.filter((l) => l.num?.startsWith(`${n}-`));
  $('world-list').innerHTML = f.worldList.map((w) => {
    const lv = byWorld(w.num);
    const line = w.playable ? `${lv.length} level: ${lv.map((l) => esc(l.num)).join(', ')}` : 'Akan datang';
    return `<li class="${w.playable ? '' : 'soon'}"><span class="wn">${esc(w.num)}</span><span><b>${esc(w.name)}</b><small>${esc(w.topic)}</small><small class="lv">${line}</small></span></li>`;
  }).join('');
  if (solo.started && solo.current) {
    $('solo-go').textContent = 'SAMBUNG'; $('solo-go').href = solo.current.href;
    $('solo-sub').innerHTML = `<b>Level ${esc(solo.current.num)}</b> · ${esc(solo.current.title)} · ${solo.done}/${solo.total} selesai`;
  } else if (solo.started) {
    $('solo-go').textContent = 'PETA DUNIA'; $('solo-go').href = solo.mapHref;
    $('solo-sub').textContent = `Semua ${solo.total} level selesai`;
  } else if (solo.current) {
    $('solo-go').href = solo.current.href;
    $('solo-sub').textContent = `Level ${solo.current.num} · ${solo.current.title}`;
  }
} catch (e) { console.warn('DENAI: maklumat tidak dapat dibaca —', e?.message || e); }
