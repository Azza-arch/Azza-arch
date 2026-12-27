// Plays every act of every story (or those named on the command line) at 60 frames a second and measures what is really drawn:
// nothing may jump (flailing arms are the fastest, 5 units a frame), and hands
// must be on the things they carry (0.3 s after taking hold).
const assert = require('assert');
const { withGame } = require('./helpers.js');

async function measure(open, id) {
  const page = await open({ viewport: { width: 390, height: 844 } });
  await page.evaluate((story) => window.TenseTales.gameplay.timeStory.open(story, 'pastSimple'), id);
  const report = await page.evaluate(async (story) => {
    const list = window.TenseTales.data.beats.stories[story].map((b) => b.act);
    const { stage, clock, acts } = window.TenseTales.gameplay.timeStory.inspect();
    clock.stop();
    const P = window.TenseTales.stage.poses; const jumps = []; const grips = []; let frames = 0; let before = null;
    const at = (a, x, y) => ({ x: a.x + a.facing * a.sx * (x - 48) / 2, y: a.y + a.base + a.sy * (128 - y) / 2 });
    const points = () => {
      const all = {};
      Object.values(stage.actors).filter((a) => !a.hidden).forEach((a) => {
        const v = a.shown; const L = P.fromChest(v, v.hlx, v.hly); const R = P.fromChest(v, v.hrx, v.hry); const N = P.fromChest(v, 48, 60);
        all[`${a.name} left hand`] = at(a, L.x, L.y); all[`${a.name} right hand`] = at(a, R.x, R.y); all[`${a.name} head`] = at(a, N.x, N.y);
        all[`${a.name} left foot`] = at(a, v.flx, v.fly); all[`${a.name} right foot`] = at(a, v.frx, v.fry);
      });
      stage.props.filter((b) => !b.hidden).forEach((b) => {
        all[`prop ${b.id}`] = { x: b.x, y: b.y };
        if (b.grip) { const h = all[`${b.grip} ${b.side === 'l' ? 'left' : 'right'} hand`]; held[b.id] = (held[b.id] || 0) + 1; if (held[b.id] > 18) grips.push(Math.hypot(h.x - b.x, h.y + b.hang - b.y)); } else held[b.id] = 0;
      });
      return all;
    };
    // A body that turns round swings its hands and its bag past the middle.
    let turning = false; const held = {};
    const frame = async (label) => {
      clock.tick(1000 / 60); await new Promise((r) => setTimeout(r, 0));
      turning = Object.values(stage.actors).some((a) => a.facing !== a.flip);
      const now = points(); frames += 1;
      if (before) Object.keys(now).filter((k) => before[k]).forEach((k) => { const d = Math.hypot(now[k].x - before[k].x, now[k].y - before[k].y); if (d > (k.startsWith('prop') ? 5 : k.endsWith('hand') ? 6 : 4) * (turning ? 1.8 : 1)) jumps.push(`${label}: ${k} ${d.toFixed(1)}`); });
      before = now;
    };
    const play = async (label, promise) => { let done = false; stage.state.resting = false; promise.then(() => { done = true; }); while (!done) await frame(label); };
    // Straight through the story, so the joins between acts are measured too.
    for (const act of list) { acts.setup(act); await play(act, acts.play(act)); }
    acts.setup('end'); for (let i = 0; i < 40; i += 1) await frame('end');
    const rewinds = [];
    for (const [act, n] of list.map((name) => [name, name === 'drop' ? 54 : 42])) {
      acts.setup(act); before = null; for (let i = 0; i < 50; i += 1) await frame(`settle ${act}`);
      const start = points(); const lifeAt = JSON.stringify(stage.snapshot().life); stage.record(true); acts.play(act); for (let i = 0; i < n; i += 1) await frame(act);
      clock.cancel(); stage.record(false); stage.restore(stage.snapshot()); await frame(`jam ${act}`);
      before = null; let done = false; stage.rewind().then(() => { done = true; }); while (!done) { clock.tick(1000 / 60); await new Promise((r) => setTimeout(r, 0)); }
      if (JSON.stringify(stage.snapshot().life) !== lifeAt) jumps.push(`rewind ${act}: the background did not go back`);
      const end = points(); Object.keys(end).filter((k) => start[k]).forEach((k) => { const d = Math.hypot(end[k].x - start[k].x, end[k].y - start[k].y); if (d >= 1.5) jumps.push(`rewind ${act}: ${k} ${d.toFixed(1)}`); }); rewinds.push(Math.max(...Object.keys(end).filter((k) => start[k]).map((k) => Math.hypot(end[k].x - start[k].x, end[k].y - start[k].y))));
      acts.setup(act); for (let i = 0; i < 20; i += 1) await frame(`after rewind ${act}`);
    }
    // Visitors leave the stage to the cast, and never two at a time.
    acts.setup(list[0]); stage.state.resting = true; let seen = 0;
    for (let i = 0; i < 1500; i += 1) { clock.tick(33); const on = [...stage.root.querySelectorAll('.ts-visitor')].filter((n) => Number(n.style.opacity) > 0).length; seen = Math.max(seen, on); }
    if (!['doing-homework', 'cooking-together'].includes(story) && seen !== 1) jumps.push(`${seen} visitors at once`);
    stage.state.resting = false; for (let i = 0; i < 20; i += 1) clock.tick(33);
    if ([...stage.root.querySelectorAll('.ts-visitor')].some((n) => Number(n.style.opacity) > 0)) jumps.push('a visitor stays during the act');
    clock.reduced = true; const still = () => [...stage.root.querySelectorAll('.ts-tree, .ts-tuft, .ts-visitor')].map((n) => n.style.transform + n.style.opacity).join();
    stage.state.resting = true; clock.tick(33); const first = still(); for (let i = 0; i < 60; i += 1) clock.tick(100); if (still() !== first) jumps.push('the background moves with reduced motion'); clock.reduced = false; before = null;
    // The gags too: every action picked too early, and every kind of wrong verb.
    for (const beat of window.TenseTales.data.beats.stories[story]) {
      const who = acts.actorFor(beat.act);
      const gags = Object.keys(beat.tooEarly).map((e) => [`${e} during ${beat.act}`, () => acts.tryTooEarly(e, acts.actorFor(e))]).concat([[`puzzle ${beat.act}`, () => acts.puzzle(who, beat.act)], [`limp ${beat.act}`, () => acts.limp(who)]]);
      for (const [label, gag] of gags) { acts.setup(beat.act); before = null; for (let i = 0; i < 30; i += 1) await frame(label); await play(label, gag()); }
    }
    return { jumps, frames, grip: Math.max(...grips), gripped: grips.length, rewinds };
  }, id);
  console.log(`${id}: ${report.frames} frames, ${report.gripped} with a firm grip (hand within ${report.grip.toFixed(2)}); rewind ends within ${Math.max(...report.rewinds).toFixed(2)}`);
  assert.deepStrictEqual(report.jumps, [], id);
  assert.ok(report.gripped > 5 && report.grip < 3.6, `${id}: hand to prop ${report.grip}`);
  assert.ok(Math.max(...report.rewinds) < 1.5, `${id}: the tape returns to the start`);
  assert.deepStrictEqual(page.problems, []);
}

const STORIES = ['climbing-the-tree', 'reading-under-the-tree', 'the-new-phone', 'getting-ready', 'doing-homework', 'cooking-together'];
withGame(async (open) => {
  const only = process.argv.slice(2);
  const results = await Promise.allSettled(STORIES.filter((id) => !only.length || only.includes(id)).map((id) => measure(open, id)));
  results.filter((r) => r.reason).forEach((r) => { console.log('FAIL', r.reason.message.slice(0, 900)); process.exitCode = 1; });
  if (!process.exitCode) console.log('ok motion');
}).catch((error) => { console.error(error.message); process.exitCode = 1; });
