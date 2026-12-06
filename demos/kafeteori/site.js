// Kafeteori concept: mobile nav, reveal-on-scroll, menu tabs, current-section nav.
// Built on the Sora Brew demo scaffold.
(() => {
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

  /* Menu tabs: without JS every panel shows as one long list */
  const tablist = document.querySelector(".menu-tabs");
  const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"]')] : [];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
  };
  if (tabs.length) {
    tablist.hidden = false;
    document.querySelector(".menu-panels")?.classList.add("has-tabs");
    panels.forEach((panel) => panel.setAttribute("tabindex", "0"));
    select(0);
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (event) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select((keys[event.key] + tabs.length) % tabs.length, true);
      });
    });
  }

  /* Reveal on scroll */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [...document.querySelectorAll("[data-reveal]")];
  let observer;
  const start = () => {
    observer?.disconnect();
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      root.classList.remove("motion-ready");
      sections.forEach((s) => s.classList.add("is-in-view"));
      return;
    }
    sections.forEach((section) => {
      const groups = new Map();
      section.querySelectorAll("[data-reveal-item], [data-reveal-image]").forEach((item) => {
        const list = groups.get(item.parentElement) ?? [];
        list.push(item);
        groups.set(item.parentElement, list);
      });
      groups.forEach((list) => list.forEach((item, i) => item.style.setProperty("--reveal-delay", `${Math.min(i * 100, 300)}ms`)));
    });
    root.classList.add("motion-ready");
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    sections.forEach((s) => observer.observe(s));
  };
  start();
  reduceMotion.addEventListener?.("change", start);

  /* Current section in nav */
  const navLinks = [...document.querySelectorAll(".desktop-nav a, .mobile-nav a")];
  const tracked = ["menu", "cerita", "ruang", "lawat"].map((id) => document.getElementById(id)).filter(Boolean);
  if ("IntersectionObserver" in window && navLinks.length) {
    const current = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!hit) return;
      navLinks.forEach((link) => {
        if (link.hash === `#${hit.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -68% 0px", threshold: [0, .15, .4] });
    tracked.forEach((s) => current.observe(s));
  }
})();
