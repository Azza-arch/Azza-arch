// Gerakan laman hadapan. Mesti fail sendiri: CSP dalam /_headers menyekat skrip dalam halaman.
(() => {
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches, v = document.querySelector('.skar video'), mata = document.querySelector('.hero .mata');
  if (tenang || !('IntersectionObserver' in window)) v.controls = true;
  else {
    document.documentElement.classList.add('hidup');
    const o = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('nampak'); o.unobserve(e.target); } }), { threshold: .2 });
    document.querySelectorAll('.lantun').forEach((e) => o.observe(e));
    new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: .35 }).observe(v);
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => { mata.style.translate = `${(e.clientX / innerWidth - .5) * 14}px ${(e.clientY / innerHeight - .5) * 10}px`; }, { passive: true });
  }
})();
