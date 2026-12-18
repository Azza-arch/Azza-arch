// The four vertical reels of 22–26 Dec (denai/SKRIP-KLIP-21-27-DIS.md): real two-player play on the local co-op
// server (worker-warp.mjs), filmed in slow motion like the trailer (lib.cjs). Both players are on laptops with a
// 720×640 window (1080×960 frames), so the edit (reels.py) stacks P1's screen above P2's: 1080×1920.
// Positions are set between takes with the debug "place" endpoint; inside a take everything is real keyboard play.
// Usage: TAKES=<dir> node trailer/reels.cjs [take names…]   (default: all)
const L = require('./lib.cjs');
const { vs, take, hold, clean, noDemo, view, until } = L;
const T = 64, Y = h => 640 - h * T, X = x => x * T;
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
const both = (...fns) => Promise.all(fns.map(f => f()));
const where = async p => { const v = await view(p); return `${p.who} x=${(v.x / T).toFixed(2)} feet=${v.feet.toFixed(0)}`; };
const W = (p, f, a) => p.evaluate(f, a);

// P2's screen is the lower half: lift its camera so the player sits above the app buttons of TikTok / Reels.
const frame = async (c) => {
  // closer than in play (the reel is watched on a phone): 1.45 × the game's own zoom
  await W(c.A, () => { const cam = window.__pulau.cameras.main; window.__pulau.fit(); cam.setZoom(cam.zoom * 1.45); cam.setFollowOffset(0, 40); });
  await W(c.B, () => { const cam = window.__pulau.cameras.main; window.__pulau.fit(); cam.setZoom(cam.zoom * 1.45); cam.setFollowOffset(0, -70); });
};
async function level(c, id) {
  await L.go(c, id);
  for (const p of [c.A, c.B]) { await clean(p); await noDemo(p); }
  await frame(c);
}
async function ensure(c, id) { if ((await view(c.A)).level !== id) await level(c, id); else await frame(c); }
// A full jump with the run key held (or not) for the whole jump.
async function jump(p, run, ms = 400) { if (run) await p.keyboard.down(run); await hold(p, 'w', ms); if (run) await p.keyboard.up(run); }
const say = (p, n) => p.keyboard.press(String(n));   // 1 Sini! · 2 Tunggu · 3 Jom! · 4 Tolong! · 5 Bagus!

const TAKES = {
  // ── Klip 1 (Selasa): P2 cannot reach the cliff alone; tied with the rope, P1 pulls it up ──
  async tali(c) {
    const { A, B, place } = c;
    await ensure(c, 'p3');
    await place(1, X(95), Y(10)); await place(2, X(94) - 40, Y(5)); await vs(3500);
    log(await where(A), await where(B), 'rope', await W(B, () => window.__pulau.things.ropeLen));
    await take('tali', [A, B], async (mark) => {
      await vs(500); mark('try1');
      await hold(B, 'a', 250); await jump(B, 'd'); await vs(900);
      mark('try2');
      await hold(B, 'a', 250); await jump(B, 'd'); await vs(800);
      mark('help'); await say(B, 4); await vs(1100);
      mark('pull');
      await A.keyboard.down('d');
      const up = await until(async () => (await view(B)).feet < Y(10) + 8, 30000);
      await vs(250); await A.keyboard.up('d'); mark('up');
      log('pulled', !!up, await where(A), await where(B));
      await vs(500); await say(A, 5); mark('bagus'); await vs(1800);
    });
  },

  // ── Klip 2 (Khamis): P2 holds the button, then steps off as P1 reaches the gate ──
  async pintu(c) {
    const { A, B, place } = c;
    await ensure(c, 'p1');
    await place(2, X(32.5), Y(0)); await place(1, X(19), Y(0)); await vs(3500);
    log(await where(A), await where(B), 'g1', await W(A, () => window.__pulau.world.gates.g1));
    await take('pintu', [A, B], async (mark) => {
      await vs(500); mark('run');
      await A.keyboard.down('d');
      await until(async () => (await view(A)).x > X(28) - 190, 20000);
      await hold(B, 'd', 380); mark('off');
      await vs(900); await A.keyboard.up('d'); mark('bonk');
      log('gate', await W(A, () => window.__pulau.world.gates.g1), await where(A));
      await vs(500); await say(A, 2); await vs(800);
      await say(B, 3); await vs(250); await hold(B, 'd', 650); mark('away'); await vs(500);
      await B.keyboard.down('a');
      await until(async () => (await view(B)).x < X(32.5) + 8, 20000);
      await B.keyboard.up('a'); mark('back');
      await vs(500);
      await A.keyboard.down('d'); await vs(1600); mark('through');
      await B.keyboard.down('d'); await vs(1400); await A.keyboard.up('d'); await B.keyboard.up('d');
      log('after', await where(A), await where(B));
      await vs(400);
    });
  },

  // ── Klip 3 (Jumaat): the four acts of level 2 (titles from the game itself) ──
  async bahu(c) {   // act 1: P1 jumps onto P2's head, then up the 3-tile wall
    const { A, B, place } = c;
    await ensure(c, 'p2');
    await place(2, X(11.3), Y(0)); await place(1, X(7.08), Y(0)); await vs(3500);
    log(await where(A), await where(B));
    await take('bahu', [A, B], async (mark) => {
      await vs(400); mark('run');
      await A.keyboard.down('d'); await vs(560); await A.keyboard.down('w'); await vs(380); await A.keyboard.up('w'); await vs(200); await A.keyboard.up('d');
      await vs(600); log('stack', await where(A), await where(B)); mark('onhead');
      await jump(A, 'd', 420); mark('jump2'); await vs(900);
      log('top', await where(A)); await vs(400);
    });
  },
  async spring(c) {   // act 3 title, then the spring
    const { A, B, place } = c;
    await ensure(c, 'p2');
    await place(1, X(91.5), Y(1)); await place(2, X(90.5), Y(1)); await vs(3500);
    await W(A, () => { window.__pulau.things.actSeen = 2; }); await W(B, () => { window.__pulau.things.actSeen = 2; });
    await take('spring', [A, B], async (mark) => {
      await vs(300); mark('walk');
      await both(() => A.keyboard.down('d'), () => B.keyboard.down('d'));
      await until(async () => (await view(B)).x > X(92.6), 20000); await B.keyboard.up('d');
      let top = 1e9, held = true;
      for (let i = 0; i < 400; i++) { const v = await view(A); top = Math.min(top, v.feet); if (held && v.feet < Y(1) - 40) { held = false; mark('boing'); } if (!held && v.feet > Y(1) - 4 && v.feet < Y(1) + 4 && i > 10 && top < Y(1) - 200) break; await L.sleep(40); }
      await A.keyboard.up('d');
      log('spring top', ((Y(1) - top) / T).toFixed(1), 'tiles', await where(A)); await vs(700);
    });
  },
  async runtuh(c) {   // act 4 title, cracked blocks fall behind both
    const { A, B, place } = c;
    await ensure(c, 'p2');
    await place(1, X(131.2), Y(5)); await place(2, X(130.2), Y(5)); await vs(3500);
    await W(A, () => { window.__pulau.things.actSeen = 3; }); await W(B, () => { window.__pulau.things.actSeen = 3; });
    await take('runtuh', [A, B], async (mark) => {
      await vs(300); mark('walk');
      await both(() => A.keyboard.down('d'), () => B.keyboard.down('d'));
      await until(async () => (await view(B)).x > X(140.5), 30000);
      await both(() => A.keyboard.up('d'), () => B.keyboard.up('d'));
      mark('across'); log('across', await where(A), await where(B));
      await vs(1400);
    });
  },

  // ── Klip 4 (Sabtu): level 6, act "Spring & kunci" ──
  async kunci6(c) {   // the spring throws P1 up to the ledge with the red key
    const { A, B, place } = c;
    await ensure(c, 'p6');
    await place(1, X(66), Y(9)); await place(2, X(67.5), Y(9)); await vs(3500);
    await take('kunci6', [A, B], async (mark) => {
      await vs(300); mark('walk');
      await A.keyboard.down('a');
      let up = false;
      for (let i = 0; i < 600; i++) { const v = await view(A); if (!up && v.feet < Y(9) - 40) { up = true; mark('boing'); } if (up && await W(A, () => window.__pulau.world.keys.k1.by === 1 && window.__pulau.player.b.blocked.down)) break; await L.sleep(25); }
      await A.keyboard.up('a');
      await vs(500);
      log('ledge', await where(A), 'key', JSON.stringify(await W(A, () => window.__pulau.world.keys.k1)));
      mark('key'); await vs(1200);
    });
  },
  async tangga6(c) {   // P2 hops up the cracked steps; each falls away behind
    const { A, B, place } = c;
    await ensure(c, 'p6');
    await place(2, X(81), Y(9)); await place(1, X(80.6), Y(9)); await vs(3500);
    await take('tangga6', [A, B], async (mark) => {
      await vs(300); mark('run');
      // one hop per cracked step, from standing: run + jump, brake over the step's middle
      const grounded = () => W(B, () => window.__pulau.player.b.blocked.down);
      for (const [cx, h] of [[84.5, 10], [86.5, 11], [88.5, 12]]) {
        await until(grounded, 8000);
        await B.keyboard.down('d');
        if (h === 10) await until(async () => (await view(B)).x >= X(82.1), 8000);   // a run-up: the first block stands on the ground
        await B.keyboard.down('w');
        const t0 = Date.now();
        await until(async () => { if ((Date.now() - t0) * L.K > 400) await B.keyboard.up('w'); return (await view(B)).x >= X(cx) - 14; }, 8000);
        await B.keyboard.up('d'); await B.keyboard.up('w'); await hold(B, 'a', 110);
        await until(async () => { const v = await view(B); return Math.abs(v.feet - Y(h)) < 3 && await grounded(); }, 8000);
        mark('step' + h); log('step', h, await where(B));
        await vs(120);
      }
      await B.keyboard.down('d'); await B.keyboard.down('w'); await vs(400); await B.keyboard.up('w');
      await until(async () => (await view(B)).x > X(90.8), 8000);
      await B.keyboard.up('d'); mark('top');
      log('steps', await where(B)); await vs(1500);
    });
  },
  async tikus6(c) {   // P2 shoots the mouse on the summit path
    const { A, B, place } = c;
    await ensure(c, 'p6');
    await place(2, X(90.5), Y(12)); await place(1, X(89.2), Y(12)); await vs(900);
    await take('tikus6', [A, B], async (mark) => {
      await vs(300); mark('fire');
      for (let i = 0; i < 6; i++) { await hold(B, 'j', 120); await vs(260); }
      mark('done'); await vs(900);
      log('foes', JSON.stringify(await W(B, () => window.__pulau.world.foes || null)));
    });
  },
  async pintu6(c) {   // P1 brings the red key to its lock
    const { A, B, place } = c;
    await ensure(c, 'p6');
    await place(1, X(96.2), Y(12)); await place(2, X(95), Y(12)); await vs(900);
    log('key before', JSON.stringify(await W(A, () => window.__pulau.world.keys.k1)));
    await take('pintu6', [A, B], async (mark) => {
      await vs(300); mark('walk');
      await both(() => A.keyboard.down('d'), () => B.keyboard.down('d'));
      await until(async () => await W(A, () => !!window.__pulau.world.gates.g3), 12000); mark('open');
      await vs(900); await both(() => A.keyboard.up('d'), () => B.keyboard.up('d'));
      log('gate', await W(A, () => window.__pulau.world.gates.g3), await where(A)); await vs(1000);
    });
  },
};

(async () => {
  const c = await L.setup({ wA: 720, hA: 640, wB: 720, hB: 640, phoneB: false });
  log('room', c.code);
  for (const p of [c.A, c.B]) p.on('framenavigated', f => { if (f === p.mainFrame()) log(p.who, 'navigated', f.url()); });
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TAKES);
  for (const n of names) { log('take', n); await TAKES[n](c); }
  await c.browser.close(); c.srv.close && c.srv.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
