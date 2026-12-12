// Ported from zip src/systems/touch.js. Side-effect module: sets window.TOUCH, window.IS_TOUCH, window.TOUCH_SHOW (unchanged behaviour).
window.TOUCH = { left: 0, right: 0, down: 0, jump: 0, fire: 0, melee: 0, dash: 0 };
(() => {
  const forced = /[?&]touch=1/.test(location.search);
  if (!forced && !('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;
  window.IS_TOUCH = true;   // other systems use this to run a lighter look (lower resolution, no fog/fireflies/colour-grade)
  const css = `
  #touch{position:fixed;inset:0;pointer-events:none;z-index:20;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
  #touch .b{position:absolute;pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;border-radius:50%;
    background:rgba(16,21,28,.30);border:2px solid rgba(207,230,216,.45);color:#e8f5ec;font:700 15px system-ui,sans-serif;text-align:center;line-height:1.05}
  #touch .b.on{background:rgba(160,120,255,.62);border-color:#fff}
  #touch .pad{left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px))}
  #touch .act{right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px))}
  #touch .s{width:56px;height:56px;font-size:22px}
  #touch .j{width:76px;height:76px}
  #touch .f{width:56px;height:56px;font-size:12px}
  #touch .b{transition:opacity .18s ease,transform .18s ease}
  #touch .b.gone{opacity:0;transform:scale(.6);pointer-events:none}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = 'touch'; document.body.appendChild(root);
  const defs = [   // key, label, offset from side edge, offset from bottom, size class, side
    ['left', '◀', 0, 4, 's', 'pad'], ['right', '▶', 64, 4, 's', 'pad'], ['down', '▼', 128, 4, 's', 'pad'],
    ['jump', 'LOMPAT', 0, 0, 'j', 'act'], ['fire', 'TEMBAK', 88, 4, 'f', 'act'], ['melee', 'LIBAS', 8, 86, 'f', 'act'], ['dash', 'PECUT', 76, 76, 'f', 'act'],   // Malay, like the rest of the game
  ];
  window.TOUCH_SHOW = v => { root.style.display = v ? '' : 'none'; if (!v) { Object.keys(window.TOUCH).forEach(k => { window.TOUCH[k] = 0; }); } };   // hidden during menu / results
  const els = {};
  defs.forEach(([k, label, ox, oy, size, side]) => {
    const e = document.createElement('div'); e.className = `b ${side} ${size}`; e.dataset.k = k; e.textContent = label;
    e.style[side === 'pad' ? 'marginLeft' : 'marginRight'] = ox + 'px'; e.style.marginBottom = oy + 'px';
    root.appendChild(e); els[k] = e;
  });
  // HIT shows only when something the melee swing can reach is near (a lever, a switch, an enemy, a balance side): fewer buttons on screen
  // learn/controls.js: only the controls this level allows have a button (null: all)
  let allowed = null;
  window.TOUCH_ALLOW = a => { allowed = a; [['fire', 'fire'], ['dash', 'dash']].forEach(([k, c]) => { const on = !a || a.has(c); els[k].classList.toggle('gone', !on); if (!on) { window.TOUCH[k] = 0; els[k].classList.remove('on'); } }); if (a && !a.has('melee')) window.TOUCH_NEAR(false, true); };
  window.TOUCH_NEAR = (v, force) => { const e = els.melee; if (allowed && !allowed.has('melee')) v = false; if (!e || (!force && e.classList.contains('gone') === !v)) return; e.classList.toggle('gone', !v); if (!v) { window.TOUCH.melee = 0; e.classList.remove('on'); } };
  window.TOUCH_NEAR(false);
  window.TOUCH_LABEL = (k, text) => { if (els[k]) els[k].textContent = text; };   // co-op: the melee button is the AKSI button
  const ptr = new Map();   // pointerId -> key
  let jumpAt = 0, jumpTimer = 0;   // a quick tap must still give a usable hop: a tap = a full jump (hold >= 400 ms; apex is ~390 ms)
  const set = (k, v) => {
    if (k === 'jump') {
      clearTimeout(jumpTimer);
      if (v) jumpAt = performance.now();
      else { const left = 400 - (performance.now() - jumpAt); if (left > 0) { jumpTimer = setTimeout(() => { window.TOUCH.jump = 0; els.jump.classList.remove('on'); }, left); return; } }
    }
    window.TOUCH[k] = v ? 1 : 0; els[k].classList.toggle('on', !!v); };
  const keyAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.dataset && e.dataset.k && els[e.dataset.k] === e ? e.dataset.k : null; };
  const move = (id, k) => { const old = ptr.get(id); if (old === k) return; if (old) { ptr.delete(id); if (![...ptr.values()].includes(old)) set(old, 0); } if (k) { ptr.set(id, k); set(k, 1); } };
  root.addEventListener('pointerdown', e => { const k = e.target.dataset && e.target.dataset.k; if (k) { e.preventDefault(); try { root.setPointerCapture(e.pointerId); } catch (_) {} move(e.pointerId, k); } });
  root.addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) { e.preventDefault(); const k = keyAt(e.clientX, e.clientY); move(e.pointerId, k && (/left|right|down/.test(ptr.get(e.pointerId)) === /left|right|down/.test(k)) ? k : ptr.get(e.pointerId)); } });
  const up = e => move(e.pointerId, null);
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('lostpointercapture', up);
  window.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('blur', () => { ptr.clear(); Object.keys(window.TOUCH).forEach(k => set(k, 0)); });
})();
