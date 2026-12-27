// Plays every act at 60 frames a second and measures what is really drawn:
// nothing may jump (flailing arms are the fastest, 5 units a frame), and hands
// must be on the books they carry.
const assert = require('assert');
const { withGame } = require('./helpers.js');

withGame(async (open) => {
  const page = await open({ viewport: { width: 390, height: 844 } });
  await page.click('#home-play');
  const report = await page.evaluate(async () => {
    const { stage, clock, acts } = window.TenseTales.gameplay.timeStory.inspect();
    clock.stop();
    const P = window.TenseTales.stage.poses; const jumps = []; const grips = []; let frames = 0; let before = null;
    const at = (a, x, y) => ({ x: a.x + a.facing * a.sx * (x - 48) / 2, y: a.y + a.sy * (128 - y) / 2 });
    const points = () => {
      const all = {};
      Object.values(stage.actors).forEach((a) => {
        const v = a.shown; const L = P.fromChest(v, v.hlx, v.hly); const R = P.fromChest(v, v.hrx, v.hry); const N = P.fromChest(v, 48, 60);
        all[`${a.name} left hand`] = at(a, L.x, L.y); all[`${a.name} right hand`] = at(a, R.x, R.y); all[`${a.name} head`] = at(a, N.x, N.y);
        all[`${a.name} left foot`] = at(a, v.flx, v.fly); all[`${a.name} right foot`] = at(a, v.frx, v.fry);
      });
      stage.books.forEach((b) => {
        all[`book ${b.id}`] = { x: b.x, y: b.y };
        if (b.grip) { const h = all[`${b.grip} right hand`]; grips.push(Math.hypot(h.x - b.x, h.y - b.y)); }
      });
      return all;
    };
    const frame = async (label) => {
      clock.tick(1000 / 60); await new Promise((r) => setTimeout(r, 0));
      const now = points(); frames += 1;
      if (before) Object.keys(now).forEach((k) => { const d = Math.hypot(now[k].x - before[k].x, now[k].y - before[k].y); if (d > (k.startsWith('book') ? 5 : k.endsWith('hand') ? 6 : 4)) jumps.push(`${label}: ${k} ${d.toFixed(1)}`); });
      before = now;
    };
    const play = async (label, promise) => { let done = false; promise.then(() => { done = true; }); while (!done) await frame(label); };
    // Straight through the story, so the joins between acts are measured too.
    for (const act of ['carry', 'drop', 'pickUp', 'give']) { acts.setup(act); await play(act, acts.play(act)); }
    acts.setup('end'); for (let i = 0; i < 40; i += 1) await frame('end');
    const rewinds = [];
    for (const [act, n] of [['carry', 42], ['drop', 60], ['pickUp', 60], ['give', 50]]) {
      acts.setup(act); before = null; for (let i = 0; i < 50; i += 1) await frame(`settle ${act}`);
      const start = points(); stage.record(true); acts.play(act); for (let i = 0; i < n; i += 1) await frame(act);
      clock.cancel(); stage.record(false); stage.restore(stage.snapshot()); await frame(`jam ${act}`);
      before = null; let done = false; stage.rewind().then(() => { done = true; }); while (!done) { clock.tick(1000 / 60); await new Promise((r) => setTimeout(r, 0)); }
      const end = points(); rewinds.push(Math.max(...Object.keys(end).map((k) => Math.hypot(end[k].x - start[k].x, end[k].y - start[k].y))));
      acts.setup(act); for (let i = 0; i < 20; i += 1) await frame(`after rewind ${act}`);
    }
    return { jumps, frames, grip: Math.max(...grips), gripped: grips.length, rewinds };
  });
  console.log(report.frames, 'frames,', report.gripped, 'with a book in hand; rewind ends within', Math.max(...report.rewinds).toFixed(2));
  assert.deepStrictEqual(report.jumps, []);
  assert.ok(report.gripped > 60 && report.grip < 3.6, `hand to book ${report.grip}`);
  assert.ok(Math.max(...report.rewinds) < 1.5, 'the tape returns to the start');
  console.log('ok motion');
}).catch((error) => { console.error(error.message); process.exitCode = 1; });
