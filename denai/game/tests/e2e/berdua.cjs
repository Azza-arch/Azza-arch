// Ekspedisi Berdua e2e: two Chromium pages on one local co-op server (wrangler dev, levels pulau + p1..p6).
// Needs: `npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1`
// in workers/denai-coop. Usage: node tests/e2e/berdua.cjs [shots-dir]
// Covers: create + join by link, both land on the island with their Kedai character, shared movement, a door needs both,
// plates open gates on both screens, relics are shared, talk phrases reach the partner, both at the exit finish,
// results with stars and permata, both must choose the next level, and a screenshot of every level on the way to p6.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { start } = require('./server.cjs');
const API = 'http://127.0.0.1:8787', OUT = process.argv[2] || path.join(__dirname, 'shots-berdua');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const ok = (name, pass, note = '') => { results.push({ name, pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${note ? ' · ' + note : ''}`); };

(async () => {
  const srv = await start(8765);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  const mk = async (who) => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 620 } });
    await ctx.addInitScript((who) => {
      localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: ['watak-ungu', 'watak-merah'], skin: who === 'A' ? 'watak-ungu' : 'watak-merah', trail: 'jejak-tiada', gems: 0 }));
      localStorage.removeItem('denai.pulau.v1');
    }, who);
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`${who}: ${e.message}`); console.log(`[${who} pageerror]`, e.message); });
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${who} ${m.type()}]`, m.text().slice(0, 300)); });
    return page;
  };
  const A = await mk('A'), B = await mk('B');
  const view = p => p.evaluate(() => { const s = window.__pulau; if (!s || !s.scene.isActive()) return null; const b = s.player.b, w = s.world;
    return { level: s.levelId, seat: window.__berduaNet.seat, room: window.__berduaNet.room, x: b.center.x, feet: b.bottom, started: s.started, done: s.done, who: s.player.who,
      partner: s.partner && { x: s.partner.x, y: s.partner.y, look: s.partner.look, gone: s.partner.gone }, gates: w ? w.gates : {}, relics: w ? w.relicTotal : 0,
      card: document.querySelector('#ui .dialog--res') ? 'results' : (document.querySelector('.pulau-veil') || {}).dataset?.card || null, toast: (document.querySelector('.pulau-toast:not([hidden])') || {}).textContent || '' }; });
  const until = async (fn, ms = 8000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return v; await sleep(150); } return v; };
  const geo = (p, id) => p.evaluate(id => import('./src/coop/pulau/world.js').then(m => { const g = m.geometry(id); return JSON.parse(JSON.stringify(g)); }), id);
  let code;
  const place = async (seat, x, y) => { await fetch(`${API}/api/debug/place?room=${code}&seat=${seat}&x=${x}&y=${y}`); };
  const closeCard = async (p) => { await p.waitForSelector('.pulau-veil [data-act=start]', { timeout: 4000 }).catch(() => {}); await p.evaluate(() => { const b = document.querySelector('.pulau-veil [data-act=start]'); b && b.click(); }); };

  await A.goto('http://127.0.0.1:8765/berdua.html');
  await A.waitForSelector('[data-act=create]', { timeout: 20000 }); await sleep(400);
  await A.screenshot({ path: path.join(OUT, '01-lobi.png') });
  const fine = await A.evaluate(() => document.querySelector('.berdua-fine')?.textContent || '');
  ok('lobby says no energy, 30 min a day', /tiada tenaga/i.test(fine) && /30 minit/.test(fine), fine);
  await A.click('[data-act=create]');
  code = await (await A.waitForSelector('[data-code]', { timeout: 10000 })).getAttribute('data-code');
  ok('room created', /^[A-Z2-9]{6}$/.test(code), code);
  await B.goto(`http://127.0.0.1:8765/berdua.html?bilik=${code}`);
  const a0 = await until(async () => { const v = await view(A); return v && v.started && v; }, 20000), b0 = await until(async () => { const v = await view(B); return v && v.started && v; }, 20000);
  ok('both land on Pulau Kembar', a0 && b0 && a0.level === 'pulau' && b0.level === 'pulau' && a0.seat === 1 && b0.seat === 2);
  await sleep(1000);
  const a1 = await view(A), b1 = await view(B);
  ok('each sees the partner in their Kedai character', a1.partner && a1.partner.look === 'pink' && b1.partner && b1.partner.look === 'purple', `${a1.partner && a1.partner.look}/${b1.partner && b1.partner.look}`);
  await A.screenshot({ path: path.join(OUT, '02-pulau-A.png') });

  await place(2, 1500, 640); await sleep(800);
  await A.keyboard.down('d'); await sleep(900); await A.keyboard.up('d'); await sleep(700);
  const a2 = await view(A), b2 = await view(B);
  ok('movement is shared', Math.abs(b2.partner.x - a2.x) < 24 && a2.x > a1.x + 60, `A ${a2.x.toFixed(0)} seen by B at ${b2.partner.x.toFixed(0)}`);

  // door 1 needs both
  const hub = await geo(A, 'pulau'), d1 = hub.doors[0], d2 = hub.doors[1];
  await place(1, d2.x, d2.y); await sleep(600); await A.keyboard.press('e'); await sleep(400);
  ok('door 2 is locked at the start', /terkunci/.test((await view(A)).toast), (await view(A)).toast);
  await place(1, d1.x, d1.y); await sleep(600); await A.keyboard.press('e'); await sleep(500);
  ok('one player at a door does not go in', (await view(A)).level === 'pulau' && /rakan/i.test((await view(A)).toast), (await view(A)).toast);
  await place(2, d1.x + 8, d1.y); await sleep(700); await A.keyboard.press('e');
  const a3 = await until(async () => { const v = await view(A); return v && v.level === 'p1' && v.started && v; }, 12000), b3 = await until(async () => { const v = await view(B); return v && v.level === 'p1' && v; }, 12000);
  ok('both at door 1 enter Tahap 1 together', !!a3 && !!b3);
  await sleep(500);
  ok('a learn card opens the level', (await view(A)).card === 'learn');
  await A.screenshot({ path: path.join(OUT, '03-p1-kad.png') });
  await closeCard(A); await closeCard(B); await sleep(300);

  // the ghost demo shows how, right where it is needed
  await place(1, 19 * 64, 640); await place(2, 18 * 64, 640); await sleep(2400);
  ok('a ghost demo ("Cuba begini!") plays where the new skill is needed', await A.evaluate(() => !!window.__pulau.demo && window.__pulau.demo.active));
  await A.screenshot({ path: path.join(OUT, '03b-p1-demo.png') });
  // bodies are solid: walking into the partner pushes them
  await place(1, 560, 640); await place(2, 760, 640); await sleep(900);
  const bx0 = (await view(B)).x;
  await A.keyboard.down('d'); await sleep(2600); await A.keyboard.up('d'); await sleep(700);
  const ab = await view(A), bb = await view(B);
  ok('players cannot walk through each other: walking into the partner pushes them', ab.x < bb.x - 24 && bb.x > bx0 + 30, `A ${ab.x.toFixed(0)}, B ${bx0.toFixed(0)} → ${bb.x.toFixed(0)}`);
  // high five: Aksi next to the partner; both = "Geng berdua!"
  await place(1, 600, 640); await place(2, 664, 640); await sleep(900);
  await A.keyboard.press('e'); await sleep(350);
  ok('a high five reaches the partner', /high five/i.test((await view(B)).toast), (await view(B)).toast);
  await B.keyboard.press('e'); await sleep(250);
  ok('both high fives make a combo', await B.evaluate(() => window.__pulau.children.list.some(o => o.text === 'Geng berdua!')));
  await B.screenshot({ path: path.join(OUT, '03c-p1-highfive.png') });
  // plates and gates
  const p1 = await geo(A, 'p1'), pa1 = p1.plates.find(p => p.id === 'a1');
  await place(1, pa1.x, pa1.y); await sleep(1200);
  const a4 = await view(A), b4 = await view(B);
  ok('standing on a plate opens its gate on both screens', a4.gates.g1 && b4.gates.g1, JSON.stringify(b4.gates));
  ok('the open gate has no body on the partner\'s screen', await B.evaluate(() => window.__pulau.gateObjs.find(o => o.gt.id === 'g1').body.body.enable === false));
  await A.screenshot({ path: path.join(OUT, '04-p1-suis.png') });
  await place(1, pa1.x - 300, pa1.y); await sleep(1200);
  ok('stepping off closes it again', !(await view(B)).gates.g1);
  ok('the demo goes away once the players have done it', await A.evaluate(() => !window.__pulau.demo.active));

  // relic shared
  const r = p1.relics[0]; await place(2, r.x, r.y + 40); await sleep(900);
  ok('a relic found by one counts for both', (await view(A)).relics >= 1, `${(await view(A)).relics}`);

  // talk phrase
  await A.keyboard.press('3'); await sleep(500);
  ok('a talk phrase reaches the partner', /Jom/.test((await view(B)).toast), (await view(B)).toast);

  // both at the exit: results, permata, vote for the next level
  const finishLevel = async (id, { watch = false } = {}) => {
    const g = await geo(A, id);
    await place(1, g.exit.x - 10, g.exit.y); await place(2, g.exit.x + 10, g.exit.y);
    const cine = await until(() => A.evaluate(() => !!document.querySelector('[data-cine]')), 6000);
    ok(`${id}: the ending plays before the card`, cine);
    if (watch) {   // let it play: the chapter's story line appears, then the card comes by itself
      await sleep(1600); await A.screenshot({ path: path.join(OUT, `ending-${id}.png`) });
      const story = await A.evaluate(() => document.querySelector('.pulau-story.is-on')?.textContent || '');
      const want = (await geo(A, id)).outro;
      ok(`${id}: the story line ends the chapter`, story === want, story);
    } else { await A.evaluate(() => document.querySelector('[data-cine]')?.click()); }
    await B.evaluate(() => document.querySelector('[data-cine]')?.click());
    if (id === 'p6') {
      const fin = await until(async () => (await view(A)).card === 'finale', watch ? 9000 : 4000);
      ok('p6: the expedition finale card comes before the results', fin);
      await sleep(2400); await A.screenshot({ path: path.join(OUT, '08-p6-finale.png') });
      ok('p6: the finale counts every level\'s stars', await A.evaluate(() => { const t = document.querySelector('.pulau-fin-total'); return !!t && t.textContent === `★ ${t.dataset.total} / 18` && document.querySelectorAll('.pulau-fin-doors li').length === 6; }));
      for (const p of [A, B]) await p.evaluate(() => { const b = document.querySelector('[data-act=finale-next]'); b && b.click(); });
    }
    const ra = await until(async () => { const v = await view(A); return v && v.card === 'results' && v; }, 8000);
    const rb = await until(async () => { const v = await view(B); return v && v.card === 'results' && v; }, 8000);
    return !!ra && !!rb;
  };
  ok('both at the exit finish Tahap 1 on both screens', await finishLevel('p1', { watch: true }));
  await sleep(600); await A.screenshot({ path: path.join(OUT, '05-p1-keputusan.png') });
  const earn = await A.evaluate(() => (document.querySelector('[data-res-earn]') || {}).dataset?.resEarn || null);
  ok('results show permata earned', +earn >= 3, `+${earn}`);
  ok('progress saved on the device', (await A.evaluate(() => JSON.parse(localStorage.getItem('denai.pulau.v1') || '{}').done)) === 1);
  const next = async () => {
    await A.evaluate(() => document.querySelector('#ui .dialog--res [data-go]:not([data-go=pulau])').click()); await sleep(700);
    const waiting = (await view(A)).card === 'results' && /rakan/i.test(await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go]:not([data-go=pulau])').textContent));
    await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go]:not([data-go=pulau])').click());
    return waiting;
  };
  ok('one vote waits for the partner\'s choice', await next());

  for (const id of ['p2', 'p3', 'p4', 'p5', 'p6']) {
    const va = await until(async () => { const v = await view(A); return v && v.level === id && v.started && v; }, 12000);
    await until(async () => { const v = await view(B); return v && v.level === id && v; }, 12000);
    ok(`both reach ${id}`, !!va);
    await sleep(600); await closeCard(A); await closeCard(B); await sleep(700);
    await A.screenshot({ path: path.join(OUT, `06-${id}-mula.png`) });
    if (id === 'p2') {   // an anchor drops a ladder for the partner
      const g = await geo(A, 'p2'), an = g.anchors[0];
      await place(1, an.x, an.y); await sleep(700); await A.keyboard.press('e'); await sleep(800);
      ok('an anchor drops a ladder on both screens', await B.evaluate(id => window.__pulau.world.anchors[id] === true && window.__pulau.ladders.length === 1, an.id));
      await A.screenshot({ path: path.join(OUT, '07-p2-tangga.png') });
    }
    if (id === 'p4') {   // levers: one pull alone does nothing, both within the window open the bridge
      const g = await geo(A, 'p4'), [l1, l2] = g.levers;
      await place(1, l1.x, l1.y); await place(2, l2.x, l2.y); await sleep(800);
      await A.keyboard.press('e'); await sleep(250); await B.keyboard.press('e'); await sleep(900);
      ok('two levers pulled together lay the bridge', await B.evaluate(() => window.__pulau.world.bridges.j1 === true));
      await B.screenshot({ path: path.join(OUT, '07-p4-tuas.png') });
    }
    if (id === 'p5') {   // dark cave: the lantern lights crystals that only then stand
      const lit = await A.evaluate(() => window.__pulau.crystalObjs.filter(o => o.lit).length);
      const g = await geo(A, 'p5'), pa = g.posts[0];
      await place(1, pa.x, pa.y); await sleep(700); await A.keyboard.press('e'); await sleep(700);
      const dbg = await A.evaluate(() => { const s = window.__pulau; return JSON.stringify({ L: s.world.lantern, near: s.nearest(), x: s.player.b.center.x, feet: s.player.b.bottom, busy: s.hud.busy, menu: s.menuOpen, dead: s.player.dead }); });
      ok('the lantern can be taken', await A.evaluate(() => window.__pulau.world.lantern.by === 1), dbg);
      await place(1, g.crystals[0].x - 120, g.crystals[0].y + 64); await sleep(900);
      const lit2 = await A.evaluate(() => window.__pulau.crystalObjs.filter(o => o.lit).length);
      ok('carried light makes crystals solid', lit2 > lit, `${lit} → ${lit2}`);
      await A.screenshot({ path: path.join(OUT, '07-p5-gelap.png') });
    }
    if (id === 'p2') {   // a shot knocks the creature out, on the server and on both screens
      const g = await geo(A, 'p2'), f = g.foes[0];
      const fx = await A.evaluate(() => window.__pulau.foes.list[0].x);   // where the snail is now: shoot from 3 tiles to its left
      await place(1, Math.max(f.x0 - 140, fx - 200), f.y); await place(2, f.x0 - 200, f.y); await sleep(500);
      await A.keyboard.down('d'); await sleep(150); await A.keyboard.up('d'); await A.keyboard.down('j'); await sleep(1500); await A.keyboard.up('j');
      const both = await until(async () => (await A.evaluate((id) => (window.__pulau.world.stun || {})[id] > 0, f.id)) && (await B.evaluate((id) => window.__pulau.foes.list.find((o) => o.f.id === id).dead, f.id)), 4000);
      ok('p2: a shot knocks the snail out on both screens', both);
    }
    if (id === 'p6') {   // the twist: the last levers wake the Cacing Gergasi instead of opening the gate
      const g = await geo(A, 'p6'), [la, lb] = ['l1', 'l2'].map((k) => g.levers.find((v) => v.id === k));
      await place(1, la.x, la.y); await place(2, lb.x, lb.y); await sleep(500);
      await A.keyboard.press('e'); await sleep(150); await B.keyboard.press('e');
      const woke = await until(async () => { const s = await Promise.all([A, B].map((p) => p.evaluate(() => window.__pulau.world.boss && window.__pulau.world.boss.st))); return s.every((x) => x === 'rise' || x === 'up'); }, 5000);
      ok('p6: the levers wake the Cacing Gergasi on both screens, the gate stays shut', woke && !(await A.evaluate(() => window.__pulau.world.gates.g2)));
      await sleep(2600); await A.screenshot({ path: path.join(OUT, '08-p6-cacing.png') });
    }
    if (id === 'p6') {   // solid bodies: the partner walking into me can never squeeze me into the giant crate
      const g = await geo(A, 'p6'), cx = g.crate.x;
      await place(1, cx - 22, g.crate.y); await place(2, cx - 90, g.crate.y); await sleep(900);
      await B.keyboard.down('d'); await sleep(1800); await B.keyboard.up('d'); await sleep(500);
      const a = await view(A), crateNow = await A.evaluate(() => window.__pulau.crate.x);
      ok('p6: being pushed by the partner stops at the crate', a.x + 18 <= crateNow + 2, `P1 ${a.x.toFixed(0)}, crate ${crateNow}`);
    }
    ok(`both finish ${id}`, await finishLevel(id, { watch: id === 'p6' }));
    if (id !== 'p6') await next();
  }
  await sleep(600); await A.screenshot({ path: path.join(OUT, '08-p6-tamat.png') });
  ok('the last level offers no next level', await A.evaluate(() => document.querySelectorAll('#ui .dialog--res [data-go]').length === 1));
  await A.evaluate(() => document.querySelector('#ui .dialog--res [data-go=pulau]').click()); await B.evaluate(() => document.querySelector('#ui .dialog--res [data-go=pulau]').click());
  const back = await until(async () => { const v = await view(A); return v && v.level === 'pulau' && v.started && v; }, 12000);
  ok('back to the island together', !!back);
  await sleep(800);
  await place(1, 32 * 64, 640); await sleep(1500); await A.screenshot({ path: path.join(OUT, '10-pulau-patung.png') });
  ok('a team statue stands on the island after the expedition', await A.evaluate(() => !!window.__pulau.monumentBuilt));
  ok('all six doors open after the expedition', await A.evaluate(() => window.__pulau.doorObjs.every(o => !o.lock.visible)));
  await A.screenshot({ path: path.join(OUT, '09-pulau-semua.png') });
  ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));

  await browser.close(); srv.close && srv.close();
  const fail = results.filter(r => !r.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
