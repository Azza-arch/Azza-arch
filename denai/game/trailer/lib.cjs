// Trailer capture (TRAILER-PLAN.md): two real game pages on the local co-op server, filmed frame by frame.
// The software renderer here manages about 17 fps, so every page runs in slow motion: its clock (performance.now,
// Date.now, requestAnimationFrame, timers and CSS animations) goes at K times real speed. A take records the page with
// the DevTools screencast (full 1920×1080 JPEG frames, real timestamps) and maps each frame back to game time, which
// gives smooth 60 fps footage of real play. The game's own sound calls are logged with their game time, and the edit
// puts the same Kenney sounds back at those moments.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('../tests/e2e/server.cjs');

const K = +(process.env.K || 0.12);
const API = 'http://127.0.0.1:8787', SITE = 'http://127.0.0.1:8765';
const OUT = process.env.TAKES || path.join(process.env.SCRATCH || '/tmp', 'takes');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vs = ms => sleep(ms / K);   // wait a span of game time

// Installed before any page script: the page's clock runs at K × real time.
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
  // Clean frame: no developer chrome. The on-screen HUD stays unless a take hides it.
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style'); s.id = 'trailer-css';
    s.textContent = `.is-clean .pulau-chip,.is-clean .pulau-hint,.is-clean .pulau-arrow,.is-clean .pulau-top,.is-clean .pulau-banner,.is-clean .pulau-toast{display:none!important}
      .no-toast .pulau-toast{display:none!important} *{cursor:none!important}`;
    document.head.appendChild(s);
  });
}

// A (P1) is a laptop at 1080p; B (P2) is a phone held sideways, with the real touch controls.
// phoneB false: B is a second laptop too (the vertical reels film two square-ish views, one above the other).
async function setup({ done = 6, wA = 1280, hA = 720, wB = 844, hB = 390, dsfA = 1.5, dsfB = 1.5, phoneB = true } = {}) {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async (who, w, h, dsf, phone) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, ...(phone ? { isMobile: true, hasTouch: true } : {}) });
    await ctx.addInitScript(warp, K);
    await ctx.addInitScript(({ who, done }) => {
      localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: ['watak-ungu', 'watak-merah'], skin: who === 'A' ? 'watak-ungu' : 'watak-merah', trail: 'jejak-tiada', gems: 0 }));
      localStorage.setItem('denai.pulau.v1', JSON.stringify({ done, stars: done ? { p1: 3, p2: 3, p3: 2, p4: 3, p5: 2, p6: 0 } : {} }));
    }, { who, done });
    const page = await ctx.newPage(); page.who = who;
    page.on('pageerror', e => console.log(`[${who} pageerror]`, e.message));
    page.cdp = await ctx.newCDPSession(page);
    await page.cdp.send('Animation.enable'); await page.cdp.send('Animation.setPlaybackRate', { playbackRate: K });
    return page;
  };
  const A = await mk('A', wA, hA, dsfA, false), B = await mk('B', wB, hB, dsfB, phoneB);
  await A.goto(SITE + '/berdua.html'); await A.waitForSelector('[data-act=create]', { timeout: 60000 }); await vs(300);
  await A.click('[data-act=create]');
  const code = await (await A.waitForSelector('[data-code]', { timeout: 60000 })).getAttribute('data-code');
  await B.goto(`${SITE}/berdua.html?bilik=${code}`);
  for (const p of [A, B]) await p.waitForFunction(() => window.__pulau && window.__pulau.started, null, { timeout: 120000, polling: 200 });
  for (const p of [A, B]) await hookSfx(p);
  const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${code}&seat=${seat}&x=${Math.round(x)}&y=${Math.round(y)}`); };
  return { srv, browser, A, B, code, place };
}

// Log every game sound with its real time; the scene is reused between levels, so patch its prototype once.
async function hookSfx(p) {
  await p.evaluate(() => {
    const proto = Object.getPrototypeOf(window.__pulau); if (proto.__logged) return; proto.__logged = true;
    const orig = proto.sfx; proto.sfx = function (n, v = 0.5) { window.__sfx.push({ at: window.__realEpoch(), n, v }); return orig.call(this, n, v); };
  });
}

const view = p => p.evaluate(() => { const s = window.__pulau; if (!s) return null; const b = s.player.b;
  return { level: s.levelId, started: s.started, x: b.center.x, feet: b.bottom, done: s.done, card: (document.querySelector('.pulau-veil') || {}).dataset?.card || null }; });
const until = async (fn, ms = 20000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return v; await sleep(150); } return v; };
const geo = (p, id) => p.evaluate(id => import('./src/coop/pulau/world.js').then(m => JSON.parse(JSON.stringify(m.geometry(id)))), id);
const closeCard = async (p) => { await p.waitForSelector('.pulau-veil [data-act=start]', { timeout: 30000 }).catch(() => {}); await p.evaluate(() => { const b = document.querySelector('.pulau-veil [data-act=start]'); b && b.click(); }); };
// No "Cuba begini!" ghosts in a shot (they come back on the next level).
const noDemo = p => p.evaluate(() => { const s = window.__pulau; s.demoTried = true; s.demo && s.demo.stop(); });
const clean = (p, on = true) => p.evaluate(on => document.documentElement.classList.toggle('is-clean', on), on);

/** Film `pages` (one or two) while fn runs. Saves JPEG frames and take.json (frame game-times in ms, sounds). */
async function take(name, pages, fn) {
  pages = [].concat(pages);
  const t0 = Date.now(), meta = { name, K, t0, pages: {} };
  const hs = [];
  for (const p of pages) {
    const dir = path.join(OUT, name, p.who); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const frames = meta.pages[p.who] = []; let i = 0;
    await p.evaluate(() => { window.__sfx = []; });
    const h = async (f) => {
      const file = `${String(i++).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(dir, file), Buffer.from(f.data, 'base64'));
      frames.push({ file, t: (f.metadata.timestamp * 1000 - t0) * K });
      p.cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    };
    p.cdp.on('Page.screencastFrame', h); hs.push([p, h]);
    await p.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
  }
  const marks = {}; const mark = (k) => { marks[k] = (Date.now() - t0) * K; };
  try { await fn(mark); } finally {
    for (const [p, h] of hs) { await p.cdp.send('Page.stopScreencast'); p.cdp.off('Page.screencastFrame', h); }
    await sleep(300);
  }
  meta.marks = marks; meta.dur = (Date.now() - t0) * K;
  meta.sfx = {};
  for (const p of pages) meta.sfx[p.who] = (await p.evaluate(() => window.__sfx)).map(s => ({ n: s.n, v: s.v, t: (s.at - t0) * K }));
  fs.writeFileSync(path.join(OUT, name, 'take.json'), JSON.stringify(meta, null, 1));
  const n = Object.values(meta.pages).map(f => f.length).join('+');
  console.log(`take ${name}: ${(meta.dur / 1000).toFixed(1)} s game time, ${n} frames (${(meta.pages[pages[0].who].length / (meta.dur / 1000)).toFixed(0)} fps)`);
  return meta;
}

// Go to a level: both players at its door on the island, Aksi.
async function enter(ctx, id) {
  const { A, B, place } = ctx;
  const v = await view(A);
  if (v.level !== 'pulau') throw new Error('enter() from the island only');
  const hub = await geo(A, 'pulau'), d = hub.doors.find(q => q.id === id);
  await place(1, d.x - 6, d.y); await place(2, d.x + 8, d.y); await vs(700);
  await A.keyboard.press('e');
  for (const p of [A, B]) await until(async () => { const q = await view(p); return q && q.level === id && q.started; }, 60000);
  await vs(400); await closeCard(A); await closeCard(B); await vs(500);
}
// Go to any level: back to the island if needed (both vote, as from the pause menu), then in through its door.
async function go(ctx, id) {
  const { A, B } = ctx;
  if ((await view(A)).level !== 'pulau') {
    for (const p of [A, B]) await p.evaluate(() => window.__pulau.vote('pulau'));
    for (const p of [A, B]) await until(async () => { const q = await view(p); return q && q.level === 'pulau' && q.started; }, 90000);
    await vs(600);
  }
  if (id !== 'pulau') await enter(ctx, id);
}
// Hold keys for a span of game time.
async function hold(p, keys, ms) { keys = [].concat(keys); for (const k of keys) await p.keyboard.down(k); await vs(ms); for (const k of keys) await p.keyboard.up(k); }

module.exports = { K, API, OUT, sleep, vs, setup, take, view, until, geo, closeCard, clean, noDemo, enter, go, hold };
