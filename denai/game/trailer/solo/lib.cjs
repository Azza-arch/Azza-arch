// Solo trailer capture (TRAILER-SOLO.md): one real game page, filmed frame by frame in slow motion (as ../lib.cjs: the page's
// clock runs at K × real time, the DevTools screencast gives timestamped frames, clip.py makes smooth 60 fps clips).
// The player is driven by a script keyed on game time (Player.virtual), so a move is the same in every take: the match cuts
// need the same jump, frame for frame, in five worlds. Every frame also logs the player's spot on screen, for the edit.
const { chromium } = require('playwright');
const { start } = require('../../tests/e2e/server.cjs');
const L = require('../lib.cjs');
const { K, vs, sleep } = L;

function warp(K) {
  const rp = performance.now.bind(performance), rd = Date.now, p0 = rp(), d0 = rd();
  const vnow = () => p0 + (rp() - p0) * K;
  window.__realEpoch = () => performance.timeOrigin + rp();
  performance.now = vnow; Date.now = () => Math.round(d0 + (rd() - d0) * K);
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(() => cb(vnow()));
  const st = window.setTimeout.bind(window), si = window.setInterval.bind(window);
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / K, ...a);
  window.setInterval = (f, ms, ...a) => si(f, (ms || 0) / K, ...a);
  window.__sfx = [];
  document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{cursor:none!important} #pausebtn,#zone-card,.touch,.touchpad{display:none!important}'; document.head.appendChild(s); });
}

async function setup() {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(warp, K);
  await ctx.addInitScript(() => {
    const all = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
    localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 4, done: [0, 1, 2, 3], last: null, lv: { 0: all, 1: all, 2: all, 3: all, 4: all }, lastLevel: null }));
  });
  const page = await ctx.newPage(); page.who = 'A';
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  page.cdp = await ctx.newCDPSession(page);
  await page.cdp.send('Animation.enable'); await page.cdp.send('Animation.setPlaybackRate', { playbackRate: K });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForSelector('[data-act=play]', { timeout: 90000 }); await page.click('[data-act=play]');
  await page.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 90000, polling: 300 });
  return { srv, browser, page };
}

// Open a level, clean: no HUD (hearts, gems, hints, mission cards), no toasts; the game's sounds logged with their time.
async function open(page, world, level, zoomK = 1.0) {
  await page.evaluate(([w, n]) => window.__dunia.scene.start('Arena', { world: w, level: n, fresh: true }), [world, level]);
  await page.waitForFunction(([w, n]) => { const a = window.__arena; return a && a.level && a.level.n === n && a.world === w && a.scene.isActive() && a.player; }, [world, level], { timeout: 90000, polling: 300 });
  await vs(600);
  await page.evaluate(zk => {
    const a = window.__arena, hud = a.scene.get('HUD');
    if (hud) { hud.cameras.main.setVisible(false); }
    a.missionTick = () => {}; a.missions = []; a.player.hurt = () => false; a.player.hp = 99; if (a.zoomTw) a.zoomTw.stop(); a.zoomK = zk; a.setZoomK = () => {}; a.fit();
    a.camAimDY = window.__camDY != null ? window.__camDY : 40; const c = a.cfg; a.cameras.main.setBounds(0, c.top, c.w, c.h + 220); a.registry.set('hp', 99);
    // wider shots than the game's own zoom: the sky strips were cut to its view; widen them past the frame's edges
    if (a.gapFill) { const g = a.gapFill, set = g.setSize.bind(g); g.setSize = (w, h) => set(w + 2400, h); g.x = -1680; const sx = g.setPosition.bind(g); g.setPosition = (x, y) => sx(x - 1200, y); }
    if (a.sky) { a.sky.x = -1680; a.sky.width = a.sky.width + 2400; }
    const proto = Object.getPrototypeOf(a); if (!proto.__logged) { proto.__logged = true; const o = proto.sfx; proto.sfx = function (n, v = 0.5) { window.__sfx.push({ at: window.__realEpoch(), n, v }); return o.call(this, n, v); }; }
  }, zoomK);
}

/** Drive the player: steps [[fromMs, toMs, {right:1, jump:1, ...}], ...] in game time from now; every frame logs where the
 *  player is on the screen (px of the 1920×1080 frame) and whether it stands. Resolves when the script ends. */
async function drive(page, steps, ms) {
  await page.evaluate(([steps, ms]) => {
    const a = window.__arena, P = a.player, cam = a.cameras.main, t0 = a.time.now; window.__log = [];
    const none = { left: 0, right: 0, down: 0, jump: 0, fire: 0, melee: 0, dash: 0, hurt: 0 };
    if (a.__drive) a.events.off('preupdate', a.__drive);
    a.__drive = () => {
      const t = a.time.now - t0, x = P.b.center.x;
      // a step: [fromMs, toMs, input] by time, or { x0, d, x1, t0, t1, i }: starts once the player passes x0 (then lasts d ms),
      // stops once it passes x1
      const st = steps.filter(s => {
        if (Array.isArray(s)) return t >= s[0] && t < s[1];
        if (s.t0 != null && t < s.t0) return false; if (s.t1 != null && t >= s.t1) return false; if (s.x1 != null && x >= s.x1) return false;
        if (s.near) { if (s.at == null && a.enemies.some(e => !e.dead && e.kind === s.near && e.b.center.x - x > 0 && e.b.center.x - x < s.dx)) s.at = t; if (s.at == null) return false; if (s.d != null && t >= s.at + s.d) return false; }
        if (s.x0 != null) { if (s.at == null && x >= s.x0) s.at = t; if (s.at == null) return false; if (s.d != null && t >= s.at + s.d) return false; }
        return true;
      }).map(s => Array.isArray(s) ? s[2] : s.i);
      P.virtual = t < ms ? Object.assign({}, none, ...st) : null;
      const z = cam.zoom * (1920 / a.scale.width), b = P.b;
      window.__log.push({ t, at: window.__realEpoch(), sx: (b.center.x - cam.worldView.x) * z, sy: (b.bottom - cam.worldView.y) * z, x: b.center.x, y: b.bottom, ground: !!(b.blocked.down || b.touching.down), vy: b.velocity.y });
      if (t >= ms) { a.events.off('preupdate', a.__drive); a.__drive = null; P.virtual = null; }
    };
    a.events.on('preupdate', a.__drive);
  }, [steps, ms]);
  await vs(ms + 100);
}
const log = page => page.evaluate(() => window.__log);
// Put the player somewhere (feet at y), standing still; optionally clear the foes near it.
const place = (page, x, y, face = 1) => page.evaluate(([x, y, face]) => { const P = window.__arena.player; P.b.reset(x, y - 40); P.b.setVelocity(0, 0); P.face = face; }, [x, y, face]);
const geo = page => page.evaluate(() => { const a = window.__arena; return { parts: a.lay.parts.map(p => ({ id: p.id, kind: p.kind, x0: p.x0, x1: p.x1, y: p.y, h: p.h, bank: p.bank })), things: a.lay.things.map(t => ({ k: t.k, at: t.at, x: t.x, gy: t.gy, h: t.h, n: t.n, dx: t.dx, dy: t.dy })) }; });

module.exports = { ...L, warp, setup, open, drive, log, sleep, place, geo };

// A trailer stage: a level made of the world's own parts (its ground, props, background, critters), added for filming only
// (never saved: it lives in the page's copy of the level list). The match cut needs the same ground in all five worlds.
async function stage(page, world, level) {
  await page.evaluate(([w, lv]) => import('./src/world/levels/index.js').then(m => { const L = m.WORLDS[w].LEVELS, i = L.findIndex(q => q.n === lv.n); if (i >= 0) L.splice(i, 1); L.push(lv); }), [world, level]);
}
module.exports.stage = stage;
