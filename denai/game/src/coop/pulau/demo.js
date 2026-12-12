// Ekspedisi Berdua: "Cuba begini!" ghost demos. At the start of each level two see-through characters act out the level's
// new way of working together, right where it is first needed, so a child who does not read the card still sees how.
// The demo loops a few times and fades away as soon as the players do it themselves (done()).
// Positions: x in tiles (64 px), y as feet height in px from world.js Y(h). Pure data plus a small player (runDemo).
import { Y, T } from './world.js';

const head = (h) => Y(h) - 80;   // standing on a partner's head
export const DEMOS = {
  p1: { start: { a: [22.5, Y(0)], b: [21.5, Y(0)] },
    steps: [{ a: [24.5, Y(0)], ms: 900, say: 'Pijak butang' }, { b: [30.5, Y(0)], ms: 1400, pop: 'a' }, { b: [32.5, Y(0)], ms: 500, say: 'Rakan tahan pintu' }, { a: [29.5, Y(0)], ms: 1000, pop: 'b' }],
    done: (w, s) => s.g1 },
  p2: { start: { a: [9.5, Y(0)], b: [8, Y(0)] },
    steps: [{ a: [11.4, Y(0)], ms: 800, say: 'Berdiri dekat tebing' }, { b: [11.4, head(0)], jump: true, ms: 600, say: 'Lompat atas kepala' }, { ms: 350 },
      { b: [12.8, Y(3)], jump: true, ms: 600 }, { b: [13.5, Y(3)], ms: 400, say: 'Turunkan tangga', pop: 'b' }],
    done: (w) => !!w.anchors.r1 },
  p3: { start: { a: [17, Y(0)], b: [13.6, Y(3)] },
    steps: [{ a: [18.3, Y(0) - 16], ms: 700, say: 'Berdiri di hujung bawah' }, { b: [15.7, Y(0) - 80], jump: true, ms: 600, say: 'Rakan terjun ke hujung atas' },
      { a: [21, Y(5) + 8], jump: true, high: true, ms: 900, say: 'Terpelanting!' }],
    done: (w, s) => s.flip || !!w.anchors.r1 },
  p4: { start: { a: [8, Y(0)], b: [9, Y(0)] },
    steps: [{ a: [11.5, Y(0)], b: [14.5, Y(1)], jump: 'b', ms: 900, say: 'Seorang satu tuas' }, { b: [18.5, Y(2)], jump: true, ms: 900 },
      { ms: 1100, say: '3, 2, 1… tarik serentak!' }, { ms: 500, pop: 'ab' }],
    done: (w) => !!w.groups.k1 },
  p5: { start: { a: [6, Y(0)], b: [7, Y(0)] },
    steps: [{ a: [8.5, Y(0)], ms: 700, say: 'Ambil tanglung' }, { a: [10, Y(0)], ms: 600, torch: true, say: 'Terangi jalan rakan' },
      { b: [11.5, Y(0)], jump: true, ms: 450 }, { b: [13.5, Y(0)], jump: true, ms: 450 }, { b: [15.5, Y(0)], jump: true, ms: 450 }, { b: [17.5, Y(0)], jump: true, ms: 450 }],
    done: (w) => !!w.lantern && (!!w.lantern.by || w.lantern.post !== 'pa') },
  p6: { start: { a: [9.6, Y(0)], b: [8.9, Y(0)] }, crate: true,
    steps: [{ ms: 400, say: 'Tolak berdua serentak!' }, { a: [11.1, Y(0)], b: [10.4, Y(0)], ms: 1800 }],
    done: (w, s) => s.crate },
};

/** Plays a level's demo in the scene. Returns { stop(), active }. */
export function runDemo(scene, id) {
  const D = DEMOS[id]; if (!D) return null;
  const S = scene, mk = (look) => S.add.sprite(0, 0, 'chars', `character_${look}_idle`).setOrigin(0.5, 1).setScale(0.5).setDepth(18).setAlpha(0);
  const g = { a: mk('beige'), b: mk('yellow') }, look = { a: 'beige', b: 'yellow' };
  const say = S.add.text(0, 0, '', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '20px', fontStyle: '800', color: '#233B2C', backgroundColor: '#FFF6D8', padding: { x: 8, y: 3 }, resolution: 2 }).setOrigin(0.5, 1).setDepth(26).setAlpha(0);
  const tag = S.add.text(0, 0, 'Cuba begini!', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '16px', fontStyle: '800', color: '#ffffff', backgroundColor: '#1cb0f6', padding: { x: 6, y: 2 }, resolution: 2 }).setOrigin(0.5, 1).setDepth(26).setAlpha(0);
  const torch = S.add.image(0, 0, 'tiles', 'torch_on_a').setOrigin(0.5, 1).setScale(0.5).setDepth(18).setAlpha(0);
  const crate = D.crate && S.geo.crate ? S.add.rectangle(0, 0, 2 * T, T, 0xffffff, 0.25).setStrokeStyle(4, 0xffffff, 0.8).setOrigin(0, 1).setDepth(18).setAlpha(0) : null;
  const st = { moving: { a: false, b: false }, jumping: { a: false, b: false }, face: { a: 1, b: 1 } };
  let loops = 0, stopped = false, timers = [];
  const at = (ms, fn) => timers.push(S.time.delayedCall(ms, fn));
  const place = () => {
    for (const k of ['a', 'b']) g[k].setPosition(D.start[k][0] * T, D.start[k][1]).setAlpha(0);
    torch.setAlpha(0); if (crate) crate.setPosition(S.geo.crate.x, S.geo.crate.y).setAlpha(0);
  };
  const pop = (k) => { const o = g[k]; S.fx.stars.explode(6, o.x, o.y - 90); };
  const loop = () => {
    if (stopped) return; if (loops++ >= 5) { stop(); return; }
    place(); const show = [g.a, g.b, tag]; if (crate) show.push(crate);
    S.tweens.add({ targets: show, alpha: (t) => (t === tag ? 1 : t === crate ? 1 : 0.55), duration: 250 });
    let t = 350;
    for (const step of D.steps) {
      at(t, () => {
        if (step.say) { say.setText(step.say).setAlpha(1); }
        if (step.torch) torch.setAlpha(0.8);
        if (step.pop) [...step.pop].forEach(pop);
        for (const k of ['a', 'b']) {
          if (!step[k]) continue;
          const o = g[k], x1 = step[k][0] * T, y1 = step[k][1], x0 = o.x, y0 = o.y, jump = step.jump === true || step.jump === k;
          st.face[k] = x1 >= x0 ? 1 : -1; st.moving[k] = true; st.jumping[k] = jump;
          const peak = Math.min(y0, y1) - (step.high ? 160 : 70);
          S.tweens.addCounter({ from: 0, to: 1, duration: step.ms, onUpdate: (tw) => {
            const u = tw.getValue(); o.x = x0 + (x1 - x0) * u;
            o.y = jump ? (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * peak + u * u * y1 : y0 + (y1 - y0) * u;
            if (crate && !step.jump && k === 'a') crate.x = S.geo.crate.x + (o.x - D.start.a[0] * T);
          }, onComplete: () => { st.moving[k] = false; st.jumping[k] = false; } });
        }
      });
      t += step.ms;
    }
    at(t + 700, () => { S.tweens.add({ targets: [g.a, g.b, tag, say, torch, ...(crate ? [crate] : [])], alpha: 0, duration: 300 }); });
    at(t + 1600, loop);
  };
  const tick = (now) => {
    if (stopped) return;
    for (const k of ['a', 'b']) {
      const f = st.jumping[k] ? 'jump' : st.moving[k] ? (Math.floor(now / 130) % 2 ? 'walk_a' : 'walk_b') : 'idle';
      g[k].setFrame(`character_${look[k]}_${f}`).setFlipX(st.face[k] < 0);
    }
    torch.setPosition(g.a.x + 20, g.a.y - 30);
    const far = Math.abs(g.a.x - g.b.x) > 260, mx = far ? g.a.x : (g.a.x + g.b.x) / 2, top = (far ? g.a.y : Math.min(g.a.y, g.b.y)) - 96;   // far apart: the words stay with the first ghost
    tag.setPosition(mx, top - 30); say.setPosition(mx, top);
  };
  function stop() {
    if (stopped) return; stopped = true; timers.forEach((e) => e.remove(false));
    const all = [g.a, g.b, tag, say, torch, ...(crate ? [crate] : [])];
    S.tweens.add({ targets: all, alpha: 0, duration: 300, onComplete: () => all.forEach((o) => o.destroy()) });
  }
  loop();
  return { stop, tick, done: D.done, get active() { return !stopped; } };
}
