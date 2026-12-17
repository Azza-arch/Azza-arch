// The solo trailer's takes (TRAILER-SOLO.md). Usage: TAKES=<dir> node trailer/solo/shots.cjs [take names…]
const fs = require('fs'), path = require('path');
const T = require('./lib.cjs');
const { vs, take } = T;
const OUT = process.env.TAKES;

// Save a take's per-frame player log next to its frames, in the take's own time (ms).
async function keepLog(page, meta) {
  const lg = (await T.log(page)) || [];
  fs.writeFileSync(path.join(OUT, meta.name, 'log.json'), JSON.stringify(lg.map(f => ({ ...f, tt: (f.at - meta.t0) * T.K }))));
}

// T13: the same run-and-jump in each world; the edit cuts on the landings.
const HOP = { n: 90, name: 'Pentas', hint: '', row: [['s', 2, 44, 'run'], ['s', 2, 6, 'end']],
  things: [{ k: 'exit', at: 'end', dx: 300 }] };
const hopSteps = [[0, 6000, { right: 1 }], ...[0, 1, 2, 3, 4].map(i => [900 + i * 1000, 900 + i * 1000 + 300, { jump: 1 }])];

const TAKES = {};
[0, 1, 2, 3, 4].forEach(w => {
  TAKES['hop' + (w + 1)] = async page => {
    await T.stage(page, w, HOP); await T.open(page, w, 90);
    await page.evaluate(() => { const a = window.__arena; a.enemies.forEach(e => e.dead || e.die(1)); });
    await vs(800);
    const meta = await take('hop' + (w + 1), page, async () => { await vs(200); await T.drive(page, hopSteps, 6000); });
    await keepLog(page, meta);
  };
});

// ── the other takes: real levels, the player put in place, then scripted input ──
const R = (ms) => [0, ms, { right: 1 }];
const kill = (page, x0 = -1e9, x1 = 1e9) => page.evaluate(([x0, x1]) => window.__arena.enemies.forEach(e => { if (!e.dead && e.b.center.x > x0 && e.b.center.x < x1) e.die(1); }), [x0, x1]);
const state = page => page.evaluate(() => { const a = window.__arena; return { ans: Object.values(a.answers || {}).map(q => q.finished + ':' + JSON.stringify(q.result && q.result.ok)).join(), hp: a.player.hp, foes: a.enemies.filter(e => !e.dead).map(e => e.kind + '@' + Math.round(e.b.center.x)).join(' '), gems: a.gems.filter(g => g.got).length }; });
async function shot(page, name, { world, level, x, y, face = 1, killAll = false, killRange, prep, steps, ms, extra, during }) {
  await T.open(page, world, level);
  if (killAll) await kill(page); if (killRange) await kill(page, ...killRange);
  const pr = prep ? await page.evaluate(prep) : null; if (typeof steps === 'function') steps = steps(pr); if (typeof x === 'function') x = x(pr); if (pr && pr.gy != null && !y) y = pr.gy;
  await T.place(page, x, y, face); await vs(900);
  const before = await state(page);
  if (process.env.DRY) { await Promise.all([T.drive(page, steps, ms), during ? during(page) : null]); }
  else { const meta = await take(name, page, async () => { await vs(250); await Promise.all([T.drive(page, steps, ms), during ? during(page) : null]); }); await keepLog(page, meta); if (extra) fs.writeFileSync(path.join(OUT, name, 'extra.json'), JSON.stringify(await page.evaluate(extra))); }
  const lg = await T.log(page), after = await state(page); let pg = null; const ev = [];
  lg.forEach(f => { if (f.ground !== pg) { ev.push(`${f.ground ? 'land' : 'air'}@${Math.round(f.t)}ms x${Math.round(f.x)} y${Math.round(f.y)}`); pg = f.ground; } });
  if (process.env.TRACE) console.log(lg.filter((f, i) => i % 12 === 0).map(f => `${Math.round(f.t)}:${Math.round(f.x)},${Math.round(f.y)}`).join(' '));
  console.log(name, 'before', JSON.stringify(before), 'after', JSON.stringify(after), '\n  ', ev.join(' | '));
}

Object.assign(TAKES, {
  // T1 hook: stomp the snail, bounce, hop up the step, knock the gem block
  hook: p => shot(p, 'hook', { world: 0, level: 1, x: 1300, y: 412, steps: [R(4200), { near: 'snail', dx: Number(process.env.HOOKDX || 150), d: 300, i: { jump: 1 } }, { x0: 1790, d: 300, i: { jump: 1 } }], ms: 4200 }),
  // calm: past the kampung house at the start of Dunia 1
  walk: p => shot(p, 'walk', { world: 0, level: 1, x: 70, y: 412, killAll: true, steps: [R(4500)], ms: 4500 }),
  // verbs
  lompat: p => shot(p, 'lompat', { world: 1, level: 1, x: 860, y: 412, killAll: true, steps: [R(2600), { x0: 1050, d: 300, i: { jump: 1 } }], ms: 2600 }),
  tembak: p => shot(p, 'tembak', { world: 2, level: 3, x: 1130, y: 348, killRange: [0, 1100], steps: [[0, 500, { right: 1 }], [500, 2800, { fire: 1 }]], ms: 2800 }),
  lonjak: p => shot(p, 'lonjak', { world: 2, level: 5, x: 4120, y: 284, killAll: true, steps: [[0, 300, { jump: 1 }], [250, 320, { down: 1 }], [270, 320, { fire: 1 }], [480, 560, { down: 1 }], [500, 560, { fire: 1 }], [560, 1400, { right: 1 }]], ms: 2600 }),
  libas: p => shot(p, 'libas', { world: 2, level: 1, x: 1300, y: 412, steps: [R(2600), [700, 2600, { melee: 1 }]], ms: 2600 }),
  pecut: p => shot(p, 'pecut', { world: 3, level: 4, x: 7 * 64 + 60, y: 412, killAll: true, steps: [R(2600), [700, 800, { dash: 1 }], [1500, 1600, { dash: 1 }]], ms: 2600 }),
  // the maths
  batu: p => shot(p, 'batu', { world: 2, level: 2, x: 1480, y: 412, killAll: true, steps: [{ t1: 4200, x1: 1752, i: { right: 1 } }, { x0: 1600, d: 300, i: { jump: 1 } }, { t0: 1700, t1: 4200, i: { right: 1 } }, { t0: 1700, d: 300, x0: 0, i: { jump: 1 } }, { t0: 2600, d: 300, x0: 1870, i: { jump: 1 } }], ms: 4200 }),
  salah: p => shot(p, 'salah', { world: 2, level: 2, x: 1520, y: 412, killAll: true, steps: [{ x1: 1650, i: { right: 1 } }, { x0: 1580, d: 200, i: { jump: 1 } }], ms: 2600 }),
  jawab: p => shot(p, 'jawab', { world: 0, level: 1, x: 3230, y: 412, killAll: true, prep: () => { const ab = Object.values(window.__arena.answers || {})[0]; return ab.blocks.find(b => b.right).x; },
    x: rx => rx - 200, steps: rx => [{ x1: rx - 4, i: { right: 1 } }, { x0: rx - 60, d: 300, i: { jump: 1 } }], ms: 3400,
    extra: () => { const ab = Object.values(window.__arena.answers || {})[0]; return { q: ab.it.q, right: ab.answerText(), blocks: ab.blocks.map(b => [b.x, b.op.t, b.right]) }; } }),
});

// T15 bosses: the fight starts (its attacks are the action), later it is dizzy, the player runs into it (a hit) and answers right
const BOSS = [[0, 8], [1, 8], [2, 8], [3, 8], [4, 8]];
BOSS.forEach(([w, n], i) => {
  TAKES['bos' + (i + 1)] = p => shot(p, 'bos' + (i + 1), { world: w, level: n, killAll: true,
    prep: () => { const a = window.__arena, B = a.worldBoss; return { x0: B.x0, gy: B.gy }; },
    x: g => g.x0 + 330, y: 0,
    steps: g => [[0, 200, { right: 1 }], [900, 1200, { jump: 1 }], [1700, 2000, { jump: 1 }], [400, 2400, { fire: 1 }], { t0: 2600, t1: 4000, i: { right: 1 } }], ms: 4400,
    during: async page => {
      await page.evaluate(() => window.__arena.worldBoss.start()); await vs(2500);
      await page.evaluate(() => window.__arena.worldBoss.getDizzy()); await vs(700);
      await page.evaluate(() => { const B = window.__arena.worldBoss; if (B.answers) { B.answers.destroy(); B.answers = null; } B.answered({ ok: true, tries: 1 }); });
    } });
});
// T16 the quiet moment: the red secret gem on its high ledge (Dunia 2 level 3)
TAKES.rahsia = p => shot(p, 'rahsia', { world: 1, level: 3, x: 4690, y: 28, killAll: true, steps: [{ t1: 2400, i: { right: 1 } }, { x0: 4770, d: 300, i: { jump: 1 } }, { x0: 4770, d: 0, i: {} }], ms: 2400 });
// end card: calm ground, the player stands at the left; the words go on the right
TAKES.akhir = async p => {
  await T.stage(p, 0, HOP);
  await shot(p, 'akhir', { world: 0, level: 90, x: 420, y: 348, killAll: true, prep: () => { const a = window.__arena; a.camAimX = a.player.b.center.x + 300; }, steps: [[0, 400, { right: 1 }]], ms: 5200 });
};

(async () => {
  const want = process.argv.slice(2); const { browser, page } = await T.setup();
  for (const [k, f] of Object.entries(TAKES)) if (!want.length || want.includes(k)) { console.log('take', k); await f(page); }
  await browser.close(); process.exit(0);
})();
