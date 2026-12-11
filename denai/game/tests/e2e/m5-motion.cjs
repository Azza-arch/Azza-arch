// M5 animations: title (logo drop, hero jumps in, clouds drift), zone card, run dust, water and fish, checkpoint flag and bell,
// gem flying to the HUD, enemy warnings of at least 0.4 s. Run twice: normal motion, then ?rm=1 (reduce motion), where the
// movement must be skipped while the game still works. Usage: node tests/e2e/m5-motion.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  for (const rm of [false, true]) {
    const tag = rm ? '[rm] ' : '';
    const page = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const ev = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, arg, ms = 15000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
    await page.goto(url + (rm ? '&rm=1' : '')); await ev(() => localStorage.clear());
    await page.goto(url + (rm ? '&rm=1' : '')); await page.waitForSelector('[data-screen=title]');
    const look = () => ev(() => { const m = document.querySelector('.splash__mascot'), cs = getComputedStyle(document.querySelector('.screen--splash'), '::before');
      return { word: getComputedStyle(document.querySelector('.wordmark')).animationName, mascot: getComputedStyle(m).animationName, mx: Math.round(m.getBoundingClientRect().left), clouds: cs.animationName, cx: cs.backgroundPositionX }; });
    const t0 = await look(); await page.waitForTimeout(2600); const t1 = await look();
    if (!rm) {
      ok(t0.word === 'wm-drop', 'title: the DENAI wordmark drops in and bounces', t0.word);
      ok(/mascot-in/.test(t0.mascot) && t0.mx < t1.mx - 40, 'title: the mascot jumps in from the left, then bobs', `${t0.mascot}; x ${t0.mx} -> ${t1.mx}`);
      ok(t0.clouds === 'clouds-drift' && t0.cx !== t1.cx, 'title: Kenney clouds drift slowly behind the card', `${t0.cx} -> ${t1.cx}`);
    } else {
      ok(t0.word === 'none' && t0.mascot === 'none' && t0.clouds === 'none' && t0.mx === t1.mx, `${tag}title: no drop, no jump-in, clouds still`, JSON.stringify({ t0, t1 }));
    }

    await enterGame(page); await until(() => window.__arena && window.__arena.player, null, 30000);
    await ev(() => { const a = window.__arena; window.__sfx = []; const f = a.sfx.bind(a); a.sfx = (n, v) => { window.__sfx.push(n); f(n, v); }; });
    ok(await until(() => { const c = document.getElementById('zone-card'); return c && c.classList.contains('is-in') && /Bahagian 1/.test(c.textContent) && /Pintu Akar/.test(c.textContent); }, null, 3000), `${tag}zone card: "Bahagian 1: Pintu Akar" at the start`);
    ok(await until(() => !document.getElementById('zone-card').classList.contains('is-in'), null, 3000), `${tag}zone card leaves after about 1.5 s`);

    // run dust: hold right on open ground
    await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1300); await page.keyboard.up('ArrowRight');
    const dust = await ev(() => window.__arena.player.runDust || 0);
    ok(rm ? dust === 0 : dust >= 3, `${tag}run: ${rm ? 'no' : 'small'} dust puffs while running`, `puffs ${dust}`);

    // gem: flies to the HUD counter, which pops
    const gem = await ev(() => { const a = window.__arena, g = a.pickups.find(o => o.constructor.name === 'Gem' && !o.got); a.player.b.reset(g.x, g.y + 20); a.player.b.setVelocity(0, 0); return g.x; });
    await until(() => window.__arena.registry.get('gems') >= 1, null, 3000); await page.waitForTimeout(120);
    const fly = await ev(() => { const h = window.__game.scene.getScene('HUD'); return { flown: h.gemsFlown || 0, flying: h.children.list.filter(o => o.depth === 30 && o.type === 'Image').length }; });
    ok(fly.flown === 1 && (rm ? fly.flying === 0 : fly.flying === 1), `${tag}gem at x ${gem}: ${rm ? 'counted without a flight' : 'flies to the HUD counter'}`, JSON.stringify(fly));

    // a section further on: the next zone card
    await ev(() => { const P = window.__arena.player; P.b.reset(2300, 340); P.b.setVelocity(0, 0); });
    ok(await until(() => /Bahagian 2/.test(document.getElementById('zone-card').textContent) && document.getElementById('zone-card').classList.contains('is-in'), null, 3000), `${tag}zone card: "Bahagian 2" on entering section 2`);

    // checkpoint 4500: the flag rises, a bell rings
    await ev(() => { window.__sfx.length = 0; const P = window.__arena.player; P.b.reset(4500, 340); P.b.setVelocity(0, 0); });
    await until(() => window.__arena.pickups.some(o => o.constructor.name === 'Checkpoint' && o.x === 4500 && o.on), null, 4000);
    const flag = await ev(() => { const c = window.__arena.pickups.find(o => o.constructor.name === 'Checkpoint' && o.x === 4500); return { sy: c.spr.scaleY, sfx: window.__sfx.filter(n => n === 'coin').length }; });
    ok(flag.sfx >= 1 && (rm ? Math.abs(flag.sy - 0.5) < 0.001 : flag.sy < 0.5), `${tag}checkpoint: ${rm ? 'flag up at once' : 'the flag rises'}, bell rings`, JSON.stringify(flag));

    // fish in a pit near the camera
    await ev(() => { const a = window.__arena, [x0, x1] = a.pits[0]; a.player.b.reset(x0 - 60, 340); a.player.b.setVelocity(0, 0); a.player.hp = 8; });
    await page.waitForTimeout(6000);
    const fish = await ev(() => window.__arena.fish || 0);
    ok(rm ? fish === 0 : fish >= 1, `${tag}water: ${rm ? 'no' : 'a'} fish jumping from a pit`, `fish ${fish}`);

    if (!rm) {   // enemy warnings: the time from the warning state to the attack, measured on the scene clock
      const kinds = await ev(() => { const a = window.__arena, out = {};
        a.enemies.forEach(e => { if (out[e.kind]) return; out[e.kind] = []; const g = e.go.bind(e); e.go = (st, now) => { out[e.kind].push([st, now]); g(st, now); }; });
        window.__warn = out; return Object.keys(out); });
      const warn = {};
      for (const k of kinds) {
        const st = await ev(k => { const a = window.__arena, e = a.enemies.find(x => x.kind === k && !x.dead); const offs = k === 'caster' ? [-260, 260, -200, 200] : [-70, 70], x = offs.map(o => e.b.center.x + o).find(x => a.runs.some(([r0, r1]) => x > r0 + 30 && x < r1 - 30)); a.player.b.reset(x, Math.min(340, e.b.bottom - 72)); /* stand on ground, not over a pit */ a.player.b.setVelocity(0, 0); return !!e; }, k);
        if (!st) continue;
        await until(k => { const a = window.__arena; a.player.hp = 8; a.player.invulnUntil = a.time.now + 1e5; const l = window.__warn[k]; return l.some(([s]) => s === 'lunge' || s === 'slam' || s === 'fire'); }, k, 12000);
        warn[k] = await ev(k => { const l = window.__warn[k], i = l.findIndex(([s]) => s === 'lunge' || s === 'slam' || s === 'fire'); return i > 0 ? Math.round(l[i][1] - l[i - 1][1]) : null; }, k);
      }
      ok(Object.values(warn).length >= 3 && Object.values(warn).every(v => v !== null && v >= 400), 'enemies: every attack is warned at least 0.4 s ahead', JSON.stringify(warn));
    }
    ok(errors.length === 0, `${tag}no console errors`, errors.slice(0, 3).join(' | '));
    await page.context().close();
  }
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
