(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const hero = $('hero'), hour = $('hour'), cups = [...$('cup').children];
  // One drink per part of the day. "until" is the last hour it is suggested for.
  const day = [
    { until: 9.5, name: 'a long black', price: 'RM10', why: 'Two shots over hot water, before the phone starts.' },
    { until: 12, name: 'a cafe latte', price: 'RM13', why: 'One shot and plenty of milk. Goes well with a tamago sando.' },
    { until: 15, name: 'cold brew', price: 'RM13', why: 'Steeped overnight and poured over ice. It is hot outside.' },
    { until: 17, name: 'a Spanish latte', price: 'RM14', why: 'Iced and sweet, with one shot so you still sleep tonight.' },
    { until: 24, name: 'a warm mocha', price: 'RM14', why: 'Mostly chocolate. Last orders are at 5.45 pm.' }
  ];
  const clock = h => { const m = h % 1 ? '.30' : ''; const n = Math.floor(h); return ((n + 11) % 12 + 1) + m + (n < 12 ? ' am' : ' pm'); };
  const show = h => {
    const i = day.findIndex(d => h < d.until), d = day[i];
    hero.style.setProperty('--t', (h - 7.5) / 10.5);
    const label = clock(Math.round(h * 2) / 2);
    $('time').textContent = label;
    hour.setAttribute('aria-valuetext', label + ', ' + d.name);
    if (hero.dataset.now === String(i)) return;
    hero.dataset.now = hero.dataset.sky = i;
    $('drink').textContent = d.name; $('why').textContent = d.why; $('cost').textContent = d.price;
    cups.forEach((c, n) => c.classList.toggle('on', n === i));
  };
  let moving = 0;
  hour.addEventListener('input', () => { cancelAnimationFrame(moving); show(+hour.value); });

  // The page opens at the present hour in Kuala Terengganu, or 8 am when the shop is shut.
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const now = +parts.hour + parts.minute / 60;
  const prayers = parts.weekday === 'Fri' && now >= 12.75 && now < 14.5;
  const open = now >= 7.5 && now < 18 && !prayers;
  $('status').textContent = open ? 'Open now, until 6 pm' : prayers ? 'Closed for prayers, back at 2.30 pm' : 'Closed now, opens 7.30 am';
  const end = open ? Math.round(now * 2) / 2 : 8;
  hour.value = end;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) show(end);
  else {
    const t0 = performance.now(), length = 500 + (end - 7.5) * 90;
    const step = t => { const p = Math.min(Math.max((t - t0) / length, 0), 1); show(7.5 + (end - 7.5) * (1 - (1 - p) ** 3)); if (p < 1) moving = requestAnimationFrame(step); };
    moving = requestAnimationFrame(step);
  }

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
