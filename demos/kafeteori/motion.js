// Runs in <head> before first paint, so hidden-until-revealed content never flashes.
// If site.js has not taken over within 2.5s (blocked or failed), show everything.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  root.classList.add("motion-ready");
  setTimeout(() => { if (!window.__kafeteoriMotion) root.classList.remove("motion-ready"); }, 2500);
})();
