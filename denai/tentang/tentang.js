// Tentang DENAI (/denai/tentang/): site nav, counts from the registries, and the "Cuba mesin" demo.
import { mountSiteNav } from '/denai/shared/site.js';
import { icon } from '/denai/shared/icons.js';
import { facts } from '/denai/shared/journey.js';

const $ = (id) => document.getElementById(id);
mountSiteNav('about');
document.querySelector('.plank-learn').innerHTML = icon('book');
document.querySelector('.plank-solo').innerHTML = icon('play');
document.querySelector('.plank-duo').innerHTML = icon('full');

try {
  const f = facts();
  $('f-chapters').textContent = `${f.chapters} bab`;
  $('f-solo').textContent = `${f.soloLevels} level dalam ${f.worlds} dunia`;
  $('f-coop').textContent = `${f.coopLevels.length === 2 ? 'Dua' : f.coopLevels.length} level (${f.coopLevels.map((l) => l.level).join(' dan ')})`;
} catch (e) { console.warn('DENAI: maklumat tidak dapat dibaca —', e?.message || e); }

// f(x) = 2x + 1 papan, target 7: build the bridge with the chosen input.
const TARGET = 7, f = (x) => 2 * x + 1;
const planks = $('planks'), msg = $('m-msg'), out = $('m-out'), inp = $('m-in');
const btns = [...document.querySelectorAll('#machine [data-x]')];
btns.forEach((b) => b.addEventListener('click', () => {
  const x = Number(b.dataset.x), y = f(x);
  btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  inp.textContent = `x = ${x}`; out.textContent = `${y} papan`;
  planks.innerHTML = Array.from({ length: Math.min(y, 11) }, () => '<i></i>').join('');
  planks.dataset.state = y === TARGET ? 'ok' : y < TARGET ? 'short' : 'long';
  if (y === TARGET) msg.innerHTML = `<b class="ok">Tepat.</b> f(${x}) = 2(${x}) + 1 = 7. Jambatan terbina.`;
  else if (y < TARGET) msg.innerHTML = `f(${x}) = ${y} papan: <b>kurang ${TARGET - y}</b>. Jambatan tidak sampai, cuba input lebih besar.`;
  else msg.innerHTML = `f(${x}) = ${y} papan: <b>lebih ${y - TARGET}</b>. Papan terlebih, cuba input lebih kecil.`;
}));
btns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
