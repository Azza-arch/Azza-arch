(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const hero = $('hero'), hour = $('hour'), cups = [...$('sky').children];
  // One drink per part of the day. "until" is the last hour it is suggested for.
  const day = [
    { until: 9.5, name: 'a long black', price: 'RM10', why: 'Two shots over hot water, before the phone starts.' },
    { until: 11.5, name: 'a cafe latte', price: 'RM13', why: 'One shot and plenty of milk. Goes well with a tamago sando.' },
    { until: 14, name: 'cold brew', price: 'RM13', why: 'Steeped overnight and poured over ice. It is hot outside.' },
    { until: 16, name: 'a Spanish latte', price: 'RM14', why: 'Iced and sweet, with one shot so you still sleep tonight.' },
    { until: 24, name: 'a warm mocha', price: 'RM14', why: 'Mostly chocolate. Last orders are at 5.45 pm.' }
  ];
  const clock = h => { const m = h % 1 ? '.30' : ''; const n = Math.floor(h); return ((n + 11) % 12 + 1) + m + (n < 12 ? ' am' : ' pm'); };
  const show = h => {
    const i = day.findIndex(d => h < d.until), d = day[i];
    const at = (h - 7.5) / 10.5 * 5 - 0.5;            // where the hour falls among the five cups
    const wide = innerWidth > 760, W = $('sky').clientWidth, S = cups[0].offsetWidth, sizes = [];
    cups.forEach((c, n) => {
      const d = n - Math.min(Math.max(at, 0), 4), near = Math.max(0, 1 - Math.abs(d)), swell = near * near * (3 - 2 * near);
      c.style.setProperty('--d', d.toFixed(3));
      c.style.setProperty('--e', (-Math.min(d * d, 2)).toFixed(3));
      c.style.setProperty('--k', (sizes[n] = 0.58 + 0.42 * swell).toFixed(3));
      c.style.setProperty('--z', Math.round(near * 10));
    });
    // Share the width out so the row always reaches both sides and no cup overlaps.
    const gap = (W - sizes.reduce((s, k) => s + k * S, 0)) / 6;
    let x = gap;
    cups.forEach((c, n) => { c.style.setProperty('--px', wide ? (x + sizes[n] * S / 2).toFixed(1) + 'px' : '0px'); x += sizes[n] * S + gap; });
    const label = clock(Math.round(h * 2) / 2);
    $('time').textContent = label;
    hour.setAttribute('aria-valuetext', label + ', ' + d.name);
    if (hero.dataset.now === String(i)) return;
    hero.dataset.now = hero.dataset.sky = i;
    $('drink').textContent = d.name; $('why').textContent = d.why; $('cost').textContent = d.price;
    cups.forEach((c, n) => c.setAttribute('aria-pressed', n === i));
  };
  let moving = 0;
  hour.addEventListener('input', () => { cancelAnimationFrame(moving); show(+hour.value); });

  cups.forEach((c, n) => c.style.setProperty('--a', ((n - 2) / 2) ** 2));
  addEventListener('resize', () => show(+hour.value));

  // Slide from one hour to another, so the cups swell one after the next.
  const glide = (from, to, length) => {
    cancelAnimationFrame(moving);
    hour.value = to;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show(to);
    const t0 = performance.now();
    const step = t => { const p = Math.min(Math.max((t - t0) / length, 0), 1); show(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) moving = requestAnimationFrame(step); };
    moving = requestAnimationFrame(step);
  };
  $('sky').addEventListener('click', e => { const c = e.target.closest('.cup'); if (c) glide(+hour.value, +c.dataset.h, 600); });

  // The page opens at the present hour in Kuala Terengganu, or 8 am when the shop is shut.
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const now = +parts.hour + parts.minute / 60;
  const prayers = parts.weekday === 'Fri' && now >= 12.75 && now < 14.5;
  const open = now >= 7.5 && now < 18 && !prayers;
  $('status').textContent = open ? 'Open now, until 6 pm' : prayers ? 'Closed for prayers, back at 2.30 pm' : 'Closed now, opens 7.30 am';
  const end = open ? Math.round(now * 2) / 2 : 8;
  show(7.5);
  glide(7.5, end, 700 + (end - 7.5) * 90);

  $('filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    [...$('filter').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    let n = 0;
    [...$('drinks').children].forEach(li => { li.hidden = b.dataset.f !== 'all' && !li.dataset.k.split(' ').includes(b.dataset.f); if (!li.hidden) n++; });
    $('count').textContent = n + ' drinks shown';
  });
})();

// Visitor counter at the very bottom: each browser is counted once, later visits only read the total.
(() => {
  const box = document.getElementById('visitor-count');
  const out = document.getElementById('visitor-count-value');
  if (!box || !out || !window.fetch) return;
  const base = 'https://abacus.jasoncameron.dev';
  const key = 'haziqbuilds/sora-brew-visitors';
  let seen = false;
  try { seen = localStorage.getItem('sora-brew-counted') === '1'; } catch (e) {}
  fetch(`${base}/${seen ? 'get' : 'hit'}/${key}`, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      const n = Number(d && d.value);
      if (!Number.isFinite(n) || n < 1) return;
      if (!seen) { try { localStorage.setItem('sora-brew-counted', '1'); } catch (e) {} }
      out.textContent = n.toLocaleString('en-MY');
      box.hidden = false;
    })
    .catch(() => {});
})();
