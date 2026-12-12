// The trailer's takes (TRAILER-PLAN.md §2): short pieces of real two-player play on the local co-op server, filmed
// from P1's laptop (A) and, for the split screen, P2's phone (B). Positions use the debug "place" endpoint between
// takes; inside a take everything is real keyboard play. Usage: node trailer/scenes.cjs [take names…] (default: all).
const L = require('./lib.cjs');
const { vs, take, hold, clean, noDemo } = L;
const T = 64, Y = h => 640 - h * T, X = x => x * T;   // X: tile edge in px; tile centre = X(x + 0.5)
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
const both = (...fns) => Promise.all(fns.map(f => f()));
const world = p => p.evaluate(() => { const w = window.__pulau.world; return JSON.stringify({ gates: w.gates, groups: w.groups, bridges: w.bridges, crate: w.crate && w.crate.x, relics: w.relicTotal, lantern: w.lantern }); });
const where = async p => { const v = await L.view(p); return `${p.who} x=${(v.x / T).toFixed(2)} feet=${v.feet.toFixed(0)}`; };

async function level(c, id) {
  await L.go(c, id);
  for (const p of [c.A, c.B]) { await clean(p); await noDemo(p); }
}
// The take's level, entered only if the players are somewhere else (so takes can run alone or in a row).
async function ensure(c, id) { if ((await L.view(c.A)).level !== id) await level(c, id); }
// Jump: hold the jump key for `ms` (a full jump needs about 350 ms), with an optional run key for `runMs`.
async function jump(p, run, runMs = 0, ms = 380) {
  await p.keyboard.down('w'); if (run) await p.keyboard.down(run);
  if (run && runMs < ms) { await vs(runMs); await p.keyboard.up(run); await vs(ms - runMs); await p.keyboard.up('w'); }
  else { await vs(ms); await p.keyboard.up('w'); if (run) { await vs(runMs - ms); await p.keyboard.up(run); } }
}

const TAKES = {
  // ── Tahap 1 ──
  // 0:00 hook (comedy): P1 stands on P2's head for the relic over the water; P2 walks off; P1 drops in.
  async air(c) {
    const { A, B, place } = c;
    await level(c, 'p1');
    await place(2, X(13.62), Y(0)); await place(1, X(9.4), Y(0)); await vs(1200);
    log(await where(A), await where(B));
    await take('air', A, async (mark) => {
      await vs(500); mark('run');
      await A.keyboard.down('d'); await vs(560); await A.keyboard.down('w'); await vs(380); await A.keyboard.up('w'); await vs(200); await A.keyboard.up('d');
      mark('onhead'); await vs(700);
      log('stack', await where(A), await where(B));
      mark('jump');
      await both(() => jump(A, 'd', 140, 360), async () => { await vs(260); await hold(B, 'a', 900); });
      await vs(2600);
    });
    log(await world(A));
  },
  // 0:09 genre: split screen. P1 (laptop) steps on the button; on P2's phone the gate opens and P2 walks through.
  async pintu(c) {
    const { A, B, place } = c;
    await ensure(c, 'p1');
    await place(1, X(21.6), Y(0)); await place(2, X(26.7), Y(0)); await vs(1200);
    await take('pintu', [A, B], async (mark) => {
      await vs(600); mark('walk');
      await hold(A, 'd', 640); mark('on');
      await vs(450); mark('go');
      await hold(B, 'd', 1400);
      await vs(250); await B.keyboard.press('5');   // "Bagus!"
      await vs(2600);
    });
    log(await where(A), await where(B), await world(A));
  },
  // 0:44 chaos: P1 holds the gate for P2, then steps off just as P2 gets there. "Tunggu!" Then lets them through.
  async kacau(c) {
    const { A, B, place } = c;
    await ensure(c, 'p1');
    await place(1, X(24.5), Y(0)); await place(2, X(25.9), Y(0)); await vs(1200);
    await take('kacau', A, async (mark) => {
      await vs(500); mark('walk');
      await both(() => hold(B, 'd', 700), async () => { await vs(330); await hold(A, 'a', 300); mark('off'); });
      await vs(250); await B.keyboard.press('2');   // "Tunggu"
      await vs(500); await A.keyboard.press('3'); mark('jom');   // "Jom!"
      await vs(500); await hold(A, 'd', 300); mark('back');
      await vs(250); await hold(B, 'd', 900);
      await vs(1200);
    });
    log(await where(A), await where(B));
  },
  // 0:17 mechanic 1: two buttons at once open the big gate.
  async serentak(c) {
    const { A, B, place } = c;
    await ensure(c, 'p1');
    await place(1, X(51.8), Y(3)); await place(2, X(42.4), Y(1)); await vs(1200);
    await take('serentak', A, async (mark) => {
      await vs(500); mark('walk');
      await both(async () => { await vs(250); await hold(A, 'a', 150); }, () => hold(B, 'd', 520));
      mark('open'); await vs(3200);
    });
    log(await where(A), await where(B), await world(A));
  },
  // ── Tahap 2 ──
  // mechanic 2: P2 jumps onto P1's head, then up the cliff.
  async bahu(c) {
    const { A, B, place } = c;
    await level(c, 'p2');
    await place(1, X(11.25), Y(0)); await place(2, X(9.0), Y(0)); await vs(1200);
    await take('bahu', A, async (mark) => {
      await vs(500); mark('jump1');
      await jump(B, 'd', 560, 380);
      await vs(450); mark('jump2');
      await jump(B, 'd', 420, 380);
      await vs(1300); await B.keyboard.press('5');   // "Bagus!"
      await vs(1200);
    });
    log(await where(A), await where(B));
  },
  // chaos: high five, the combo, a talk phrase and a ping.
  async geng(c) {
    const { A, B, place } = c;
    await ensure(c, 'p2');
    await place(1, X(3.5), Y(0)); await place(2, X(4.5), Y(0)); await vs(1200);
    await take('geng', A, async (mark) => {
      await vs(400); mark('five');
      await B.keyboard.press('e'); await vs(420); await A.keyboard.press('e');
      log('five', await B.evaluate(() => [window.__pulau.fiveAt, window.__pulau.nearest() && window.__pulau.nearest().kind]), await A.evaluate(() => [window.__pulau.fiveAt, window.__pulau.fiveGot]));
      await vs(1100); mark('tolong');
      await B.keyboard.press('4');   // "Tolong!"
      await vs(500);
      const box = await A.evaluate(() => { const cam = window.__pulau.cameras.main, d = Math.min(window.devicePixelRatio || 1, 3), x = 7.5 * 64, y = 640 - 2 * 64; return { x: (x - cam.worldView.x) * cam.zoom / d, y: (y - cam.worldView.y) * cam.zoom / d }; });
      await A.mouse.click(box.x, box.y); mark('ping');
      await vs(400); await A.keyboard.press('1');   // "Sini!"
      await vs(1500);
    });
  },
  // ── Tahap 3 ──
  // 0:04 hook (wow): P2 drops off the cliff onto the seesaw's high end and P1 flies out of the top of the screen.
  async jungkat(c) {
    const { A, B, place } = c;
    await level(c, 'p3');
    await place(1, X(18.3), Y(0) - 16); await place(2, X(13.2), Y(3)); await vs(1200);
    await take('jungkat', A, async (mark) => {
      await vs(500); mark('walk');
      await hold(B, 'd', 650); mark('land');
      await vs(250); await hold(A, 'd', 700);   // P1 steers onto the high ledge
      await vs(3200);
    });
  },
  // mechanic 3: the other way round on the second seesaw: P1 drops, P2 flies.
  async jungkat2(c) {
    const { A, B, place } = c;
    await ensure(c, 'p3');
    await place(2, X(69.3), Y(0) - 16); await place(1, X(64.2), Y(3)); await vs(1200);
    await take('jungkat2', A, async (mark) => {
      await vs(400); mark('walk');
      await hold(A, 'd', 650); mark('land');
      await vs(3300);
    });
    log(await where(A), await where(B));
  },
  // ── Tahap 4 ──
  // mechanic 4: two levers pulled together lay the bridge.
  async tuas(c) {
    const { A, B, place } = c;
    await level(c, 'p4');
    await place(1, X(18.5), Y(2)); await place(2, X(11.5), Y(0)); await vs(1200);
    await take('tuas', A, async (mark) => {
      await vs(500); mark('pull');
      await A.keyboard.press('e'); await vs(110); await B.keyboard.press('e'); mark('bridge');
      await vs(900);
      await both(() => hold(A, 'd', 2600), async () => { await vs(150); await hold(B, 'd', 2600); });   // both run on over the bridge
      await vs(500);
    });
    log(await world(A));
  },
  // ── Tahap 5 ──
  // mechanic 6 + the quiet beat: P1 takes the lantern; crystals appear in its light; P2 hops across them.
  async gua(c) {
    const { A, B, place } = c;
    await level(c, 'p5');
    await place(1, X(6.6), Y(0)); await place(2, X(9.75), Y(0)); await vs(1500);
    await take('gua', A, async (mark) => {
      await vs(500); await hold(A, 'd', 380); await A.keyboard.press('e'); mark('take');
      await vs(300); await hold(A, 'd', 160); mark('lit');
      await vs(900); mark('hop');
      await B.keyboard.down('d');
      for (let k = 0; k < 4; k++) { await jump(B, null, 0, 150); await vs(420); }
      await vs(250); await B.keyboard.up('d');
      log('hops', await where(B));
      await vs(500); await B.keyboard.press('5');   // "Bagus!"
      await vs(400); await A.keyboard.press('3');   // "Jom!"
      await vs(1500);
    });
    log(await where(A), await where(B), await world(A));
  },
  // ── Tahap 6 ──
  // mechanic 5: the giant crate moves only when both push.
  async kotak(c) {
    const { A, B, place } = c;
    await level(c, 'p6');
    await place(1, X(9.55), Y(0)); await place(2, X(8.75), Y(0)); await vs(1200);
    await take('kotak', A, async (mark) => {
      await vs(400); mark('push');
      await both(() => hold(A, 'd', 2600), () => hold(B, 'd', 2600));
      await vs(500);
    });
    log(await world(A));
  },
  // 0:54 climax: the last two levers, the gate, the flag, the fireworks, the finale card and the stars.
  // ── Tahap 6: the twist ──
  // The last two levers should open the gate to the flag; instead the ground shakes and the Cacing Gergasi comes out.
  // One function, several takes in a row (the boss's rounds carry on between them).
  async puncak(c) {
    const { A, B, place } = c;
    await ensure(c, 'p6');
    for (const [x, y] of [[X(20.5), Y(4) - 8], [X(41.5), Y(7) - 8], [X(55.25), Y(10.5)]]) { await place(1, x, y); await vs(500); }   // the three stars
    const boss = () => A.evaluate(() => JSON.stringify(window.__pulau.world.boss));
    const levers = async () => { await place(1, X(60.5), Y(9)); await place(2, X(66.5), Y(9)); await vs(500); };
    const pull = async () => { await A.keyboard.press('e'); await vs(110); await B.keyboard.press('e'); };
    const face = async (p, k) => { await p.keyboard.down(k); await vs(40); await p.keyboard.up(k); };
    const fire = async (ms) => { await A.keyboard.down('j'); await B.keyboard.down('j'); await vs(ms); await A.keyboard.up('j'); await B.keyboard.up('j'); };
    await levers(); await vs(1000);
    // 1. the pull, the silence, the rise and the title
    await take('bangun', A, async (mark) => {
      await vs(500); mark('pull');
      await pull();
      await vs(2000); mark('title');
      await vs(2600);
    });
    log('after bangun', await boss());
    // 2. it lunges; P2 walks in at the wrong moment and is sent back (to P1)
    await levers(); await vs(300);
    await take('terkam', A, async (mark) => {
      await vs(300); mark('walk');
      await hold(B, 'a', 1500);
      await vs(2600);
    });
    log('after terkam', await boss());
    // 3. the stone: both levers together; 4. both shoot the dizzy worm until it hides
    await levers(); await face(A, 'd'); await face(B, 'a'); await vs(200);
    await take('batu', A, async (mark) => {
      await vs(300); mark('pull');
      await pull();
      await vs(700); mark('fire');
      await fire(2600);
      await vs(1500);
    });
    log('after batu', await boss());
    // round 2, off camera
    await vs(1500); await levers(); await face(A, 'd'); await face(B, 'a'); await pull(); await vs(500); await fire(2600); await vs(2400);
    log('after round 2', await boss());
    // 5. the last round: it flees, the gate opens, the flag, the finale, the results
    await levers(); await face(A, 'd'); await face(B, 'a'); await vs(200);
    await take('lari', A, async (mark) => {
      await vs(300); mark('pull');
      await pull();
      await vs(600); mark('fire');
      await fire(2400); mark('gone');
      await vs(1600); mark('run');
      await both(() => hold(A, 'd', 2700), async () => { await vs(200); await hold(B, 'd', 1200); });
      mark('flag');
      await vs(5200); mark('finale');
      await vs(2600);
      for (const p of [A, B]) await p.evaluate(() => { const b = document.querySelector('[data-act=finale-next]'); b && b.click(); });
      mark('results');
      await vs(3400);
    });
    log('after lari', await boss());
  },
  // the chaos montage: P1 shoots a snail that walks at them (Tahap 2)
  async siput(c) {
    const { A, B, place } = c;
    await level(c, 'p2');
    await place(1, X(63.6), Y(3)); await place(2, X(62.9), Y(3)); await vs(800);
    await take('siput', A, async (mark) => {
      await vs(400); await hold(A, 'd', 300); mark('fire');
      await A.keyboard.down('j'); await vs(700); await A.keyboard.up('j');
      await vs(300); await B.keyboard.press('5');   // "Bagus!"
      await vs(2200);
    });
    log(await world(A));
  },
  // ── the island ──
  // reward + card backgrounds: the team statue, the six doors.
  // 0:15 the whole island: a wide shot of the six doors, the camera pushes in to door 1 and the two walk in.
  // The camera is the game's own (zoomed out, then its zoom/pan effects); the doors, players and fade are real play.
  async dunia(c) {
    const { A, B, place } = c;
    await L.go(c, 'pulau');
    for (const p of [A, B]) await clean(p);
    await place(1, X(3.9), Y(0)); await place(2, X(3.0), Y(0)); await vs(1200);
    const cam = (fn, ...a) => A.evaluate(([f, a]) => { const s = window.__pulau, cam = s.cameras.main; return new Function('s', 'cam', 'a', f)(s, cam, a); }, [fn, a]);
    // The sky bands are screen-fixed and sized for the normal zoom: while zoomed out, scale them back to how they
    // look in play (every frame, after the scene has placed them), so the wide shot has the game's own sky.
    await cam(`const z0 = cam.zoom; s.__z0 = z0;
      const rect = s.children.list.find(o => o.type === 'Rectangle' && o.scrollFactorX === 0 && o.depth === -8);
      const items = [...s.bands.flatMap(b => b.imgs), rect].map(o => ({ o, sx: o.scaleX, sy: o.scaleY, x: o.x, y: o.y }));
      s.__bgfix = () => { const k = z0 / cam.zoom, W = cam.width / 2, H = cam.height / 2;
        for (const it of items) { const o = it.o, x = o === rect ? it.x : o.x, y = o === rect ? it.y : o.y;
          o.x = W + (x - W) * k; o.y = H + (y - H) * k; o.setScale(it.sx * k, it.sy * k); } };
      s.events.on('postupdate', s.__bgfix);
      cam.stopFollow(); cam.removeBounds(); cam.setZoom(0.9); cam.centerOn(1200, 960 - 540 / 0.9);`);
    await vs(400);
    await take('dunia', A, async (mark) => {
      await vs(900); mark('push');
      await cam(`cam.zoomTo(1.64, 1700, 'Sine.easeInOut'); cam.pan(560, 588, 1700, 'Sine.easeInOut');`);
      await vs(250);
      await both(async () => { await A.keyboard.down('d'); await L.until(async () => (await L.view(A)).x >= 562, 120000); await A.keyboard.up('d'); },
        async () => { await vs(120); await B.keyboard.down('d'); await L.until(async () => (await L.view(B)).x >= 526, 120000); await B.keyboard.up('d'); });
      await vs(600); mark('door');
      await A.keyboard.press('e'); mark('enter');
      await L.until(async () => (await L.view(A)).level === 'p1', 30000);
      mark('in'); await vs(1600);
    });
    await A.evaluate(() => { const s = window.__pulau; s.events.off('postupdate', s.__bgfix); });
    await L.closeCard(A); await L.closeCard(B);
  },
  async pulau(c) {
    const { A, B, place } = c;
    await L.go(c, 'pulau');
    for (const p of [A, B]) await clean(p);
    await place(1, X(22.5), Y(0)); await place(2, X(21.5), Y(0)); await vs(1500);
    await take('pulau', A, async (mark) => {
      await vs(300); mark('walk');
      await both(() => hold(A, 'd', 2300), async () => { await vs(250); await hold(B, 'd', 2300); });
      mark('statue'); await vs(600);
      await A.keyboard.press('e'); await vs(250); await B.keyboard.press('e');
      await vs(2200);
    });
  },
};

(async () => {
  const want = process.argv.slice(2), c = await L.setup(); log('setup');
  for (const [k, fn] of Object.entries(TAKES)) if (!want.length || want.includes(k)) { await fn(c); log('done', k); }
  await c.browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
