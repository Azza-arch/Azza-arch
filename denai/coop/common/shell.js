// DENAI Co-op shell (shared by the hub and both co-op levels): touch controls, game sizing for any screen,
// connection status and friendly messages. The scenes read touch input through `T` alongside the keyboard.
const $ = (id) => document.getElementById(id);
const html = document.documentElement;

// Touch devices get on-screen controls. A coarse pointer, or the first real touch, switches them on.
const coarse = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches;
if (coarse) html.classList.add('touch');
addEventListener('touchstart', () => html.classList.add('touch'), { once: true, passive: true });
export const isTouch = () => html.classList.contains('touch');

/** Held directions + one-shot presses (jump, act, respawn), consumed by the scene's update loop. */
export const T = {
  left: false, right: false, up: false, down: false, edges: new Set(),
  take(k) { return this.edges.delete(k); },
  dir() { return (this.right ? 1 : 0) - (this.left ? 1 : 0); },
};

function bindHold(el, key) {
  const on = (e) => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); T[key] = true; T.edges.add(key); el.classList.add('on'); };
  const off = (e) => { e.preventDefault(); T[key] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
/** Left pad: one finger can slide between ◀ and ▶ without lifting. */
function bindDpad(pad) {
  const L = pad.querySelector('[data-k="left"]'), R = pad.querySelector('[data-k="right"]');
  let id = null;
  const set = (x) => {
    const r = R.getBoundingClientRect(), l = L.getBoundingClientRect(), mid = (l.right + r.left) / 2;
    T.left = x < mid; T.right = x >= mid; L.classList.toggle('on', T.left); R.classList.toggle('on', T.right);
  };
  const clear = () => { id = null; T.left = T.right = false; L.classList.remove('on'); R.classList.remove('on'); };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; pad.setPointerCapture?.(id); set(e.clientX); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e.clientX); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, (e) => { if (e.pointerId === id) clear(); });
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}
const touchEl = $('touch');
if (touchEl) {
  bindDpad(touchEl.querySelector('.pad.left'));
  for (const b of touchEl.querySelectorAll('.pad.right [data-k]')) bindHold(b, b.dataset.k);
}
// Release everything if the page loses focus (a call, app switch), so the player never runs on by itself.
const releaseAll = () => { T.left = T.right = T.up = T.down = false; T.edges.clear(); touchEl?.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); };
addEventListener('blur', releaseAll); document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

let actLabel = null, ladder = null;
/** Contextual action button (door, note). null hides it. */
export function setAction(label) {
  if (label === actLabel) return; actLabel = label; const b = $('t-act'); if (!b) return;
  b.hidden = !label; if (label) b.textContent = label;
}
/** ▲/▼ appear only when a ladder is in reach. */
export function setLadder(on) {
  on = !!on; if (on === ladder) return; ladder = on;
  for (const id of ['t-up', 't-down']) { const b = $(id); if (b) b.hidden = !on; }
  if (!on) { T.up = T.down = false; }
}

/** Keep the Phaser game crisp on every screen: logical height 540 (460 on short landscape phones), width follows the
 *  space available (so a portrait phone sees a narrower slice of the world at a readable zoom, not a tiny letterbox). */
export function fitGame(game) {
  const box = $('game');
  const fit = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const H = h < 420 && w > h ? 460 : 540, W = Math.round(Math.max(400, Math.min(1440, H * w / h)));
    if (game.scale.width !== W || game.scale.height !== H) game.scale.setGameSize(W, H);
    game.scale.refresh();
  };
  new ResizeObserver(fit).observe(box);
  addEventListener('orientationchange', () => setTimeout(fit, 250));
  game.events.once('ready', fit);
  return fit;
}

/** Connection state → coloured dot + reconnect banner. Raw status text stays in #status for tests. */
export function showStatus(s) {
  const dot = $('net-dot'), ban = $('net-banner');
  const ok = s === 'connected', fatal = /tamat|4000|4004|4005|4006|4007/.test(s);
  if (dot) { dot.className = `net ${ok ? 'ok' : fatal ? 'bad' : s === 'idle' ? '' : 'wait'}`; dot.title = s; }
  if (!ban) return;
  let text = '';
  if (/tamat/.test(s)) text = s;
  else if (/4000/.test(s)) text = 'Bilik ini sudah penuh (2 pemain).';
  else if (/4004/.test(s)) text = 'Bilik tidak ditemui atau sudah tamat. Cipta bilik baharu dari hab.';
  else if (/4005/.test(s)) text = 'Versi permainan lama. Muat semula halaman.';
  else if (/lost|disconnected/.test(s)) text = 'Sambungan terputus. Menyambung semula…';
  ban.className = `banner${fatal ? ' bad' : ''}`;
  ban.innerHTML = ''; ban.append(text);
  if (fatal && !/tamat/.test(s)) { const a = document.createElement('a'); a.href = '/denai/coop/'; a.textContent = ' Ke lobi'; ban.append(' ·', a); }
  ban.style.display = text ? 'block' : 'none';
}

// Portrait hint (touch only, dismissible, remembered for this tab).
const rot = $('rotate');
if (rot) {
  let hidden = false; try { hidden = sessionStorage.getItem('coop-rotate-hint') === '0'; } catch {}
  if (hidden) rot.classList.add('hide');
  rot.querySelector('button')?.addEventListener('click', () => { rot.classList.add('hide'); try { sessionStorage.setItem('coop-rotate-hint', '0'); } catch {} });
  setTimeout(() => rot.classList.add('hide'), 9000);
}

/** Partner chip text in Malay. */
export function partnerText(p) {
  const s = p.empty ? 'belum masuk' : { active: 'sedia', connected: 'sedia', disconnected: 'terputus', transition: 'bertukar tahap', transitioning: 'bertukar tahap', 'wrong-level': 'memuatkan', empty: 'belum masuk' }[p.status] || p.status;
  return `P${p.seat} ${s}`;
}

/** When the station panel floats over the game (landscape/desktop), shift the camera so the player stays visible
 *  to the left of it. In portrait the panel is docked below the game, so no shift is needed. */
let panelShift = null;
export function panelCamera(cam, open) {
  const el = $('station'), cv = $('game').querySelector('canvas');
  let off = 0;
  if (open && el && cv && getComputedStyle(el).position === 'absolute') {
    const c = cv.getBoundingClientRect(), p = el.getBoundingClientRect(), k = c.width / cam.width;
    const covered = Math.max(0, c.right - p.left) / k; off = -Math.round(Math.min(covered / 2 + 30, cam.width / 2 - 80));
  }
  if (off === panelShift) return; panelShift = off; cam.setFollowOffset(off, 0);
}

/** The server maps each player's physics clock (MOVE.ms) to its own time and keeps that mapping across a reload or a
 *  page change. A fresh page would restart the clock at 0 and look "slow" to the validator, so the clock continues per
 *  tab: it resumes from the last saved value plus the real time that passed. */
export function simBase() {
  try { const o = JSON.parse(sessionStorage.getItem('coop-sim') || 'null'); if (o && Number.isFinite(o.ms)) return o.ms + Math.max(0, Date.now() - o.at); } catch {}
  return 0;
}
export function trackSim(get) {
  const save = () => { try { sessionStorage.setItem('coop-sim', JSON.stringify({ ms: get(), at: Date.now() })); } catch {} };
  setInterval(save, 250); addEventListener('pagehide', save);
}
