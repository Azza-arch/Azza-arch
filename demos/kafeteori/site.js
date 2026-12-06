// Kafeteori concept: mobile nav, menu tabs, scroll reveal, current-section nav.
// Motion rules (one curve, opacity/transform only, 60ms stagger, max 5) are in DESIGN-AUDIT.md.
(() => {
  window.__kafeteoriMotion = true; // tells motion.js the reveal system is running
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("mobileMenu");

  /* Mobile navigation */
  const closeMenu = (restoreFocus = false) => {
    if (!header?.classList.contains("menu-open")) return;
    header.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka navigasi");
    menu.inert = true;
    if (restoreFocus) toggle.focus();
  };
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
    header.classList.toggle("menu-open", open);
    menu.inert = !open;
  });
  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(true); });
  document.addEventListener("click", (event) => {
    if (header?.classList.contains("menu-open") && !header.contains(event.target)) closeMenu();
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 640) closeMenu(); });

  /* Menu tabs. Without JS every panel shows as one long list. */
  const tablist = document.querySelector(".menu-tabs");
  const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"]')] : [];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const select = (index, { focus = false, animate = true } = {}) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      panels[i].classList.remove("is-entering");
    });
    if (animate) {
      void panels[index].offsetWidth; // restart the short fade
      panels[index].classList.add("is-entering");
    }
    if (focus) tabs[index].focus();
  };
  if (tabs.length) {
    tablist.hidden = false;
    document.querySelector(".menu-panels")?.classList.add("has-tabs");
    panels.forEach((panel) => panel.setAttribute("tabindex", "0"));
    select(0, { animate: false });
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => { if (tab.getAttribute("aria-selected") !== "true") select(i); });
      tab.addEventListener("keydown", (event) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select((keys[event.key] + tabs.length) % tabs.length, { focus: true });
      });
    });
  }

  /* Scroll reveal: each element is observed on its own, so tall sections on phones
     reveal as you reach them. Elements entering together get a 60ms stagger, max 5. */
  const items = [...document.querySelectorAll("[data-reveal]")];
  if (root.classList.contains("motion-ready")) {
    const reveal = new IntersectionObserver((entries) => {
      const entering = entries.filter((e) => e.isIntersecting)
        .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      entering.forEach((entry, i) => {
        entry.target.style.setProperty("--d", `${Math.min(i, 4) * 60}ms`);
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    items.forEach((el) => reveal.observe(el));
  }

  /* Current section in nav */
  const navLinks = [...document.querySelectorAll(".desktop-nav a, .mobile-nav a")];
  const tracked = ["menu", "cerita", "ruang", "lawat"].map((id) => document.getElementById(id)).filter(Boolean);
  const hero = document.querySelector(".hero");
  if ("IntersectionObserver" in window && navLinks.length) {
    const current = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!hit) return;
      if (hit.target === hero) { navLinks.forEach((link) => link.removeAttribute("aria-current")); return; }
      navLinks.forEach((link) => {
        if (link.hash === `#${hit.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -68% 0px", threshold: [0, .15, .4] });
    [hero, ...tracked].filter(Boolean).forEach((s) => current.observe(s));
  }
})();
