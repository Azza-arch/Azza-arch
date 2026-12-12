// Fasa 3: the Dunia levels (world/levels/dunia1.js) drawn by the five-zone scene in "level mode" (zones.js). The ground and gaps
// come from the zone scene's own buildWorld (same tiles, same rules); this file places a level's things on them, and its props.
// Questions come from the world's skill pack (Hooks.items.pickSkill), so answers count as mastery evidence like the zone gates.
// A question gate never blocks the way: a wrong answer still opens it (the worked answer is shown), as everywhere in DENAI.
import { Y, PROPS } from '../../world/zones/layout.js';
import { WORLD } from '../../world/levels/dunia1.js';
import { GroveStalker, SporeCaster } from '../../world/grove/enemies.js';
import { Gem, Checkpoint, ExitDoor } from '../../world/grove/pickups.js';
import { PulseSwitch } from '../../world/grove/puzzle.js';
import { Spikes, TimedSpikes } from '../../world/grove/hazards.js';
import { Sign, Lever, Spring, LockGate, WaterGauge, tap, label } from '../../world/zones/mechanics.js';
import { liftMove, fmtInt } from '../../world/zones/rules.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';
import { UI } from '../ui.js';
import { R } from '../../config.js';

const metres = L => (L > 0 ? '+' : L < 0 ? '−' : '') + Math.abs(L) + ' m';

/** Props of the level's own ground only, in small groups on plain ground (never at a thing the player must touch or reach). */
export function dressLevel(s) {
  const lay = s.lay, near = lay.things.map(t => t.x), f = PROPS[WORLD.set];
  let k = 0;
  lay.runs.forEach(r => {
    for (let x = r.x0 + 72; x < r.x1 - 64; x += 150) {
      if (x < 230 || near.some(t => Math.abs(t - x) < 120)) continue;
      s.deco(x, r.y, f[k % f.length]).setFlipX(k % 2 === 1); k++;
    }
  });
  s.deco(48, Y(lay.parts[0].h), 'sign_right');
}

export function populateLevel(s) {
  const lay = s.lay, E = s.enemies, P = s.pickups;
  s.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(s))); s.fill.setPosition(-480, 448).setSize(lay.w + 960, 2400);
  s.solve = {}; s.switches = {}; s.missions = []; s.dials = []; s.missionKey = ''; s.quiz = { asked: 0, right: 0, gates: 0 };
  // enemies first: the levers and switches below add themselves to the targets list after them
  lay.things.forEach(t => {
    const p = t.part;
    if (t.k === 'stalker') E.push(new GroveStalker(s, p.x0 + (t.dx + t.dx2) / 2, t.gy, p.x0 + t.dx, p.x0 + t.dx2));
    if (t.k === 'caster') E.push(new SporeCaster(s, t.x, t.gy, t.x - 30, t.x + 30));
  });
  s.targets = [...E];
  s.hazards = lay.parts.filter(p => p.spikes).map(p => new Spikes(s, p.spikes.x, p.spikes.y, p.spikes.n));
  const gems = [];
  const arc = (xa, ya, xb, yb, apex = 80) => [0.25, 0.5, 0.75].forEach(u => gems.push(new Gem(s, xa + (xb - xa) * u, ya + (yb - ya) * u - 4 * apex * u * (1 - u) - 40)));
  let qi = 0;
  lay.things.forEach(t => {
    const p = t.part;
    switch (t.k) {
      case 'arc': arc(p.x0 - 40, p.prev.y, p.x1 + 40, p.next.y); break;
      case 'gem': gems.push(new Gem(s, t.x, t.gy - (t.dy || 60))); break;
      case 'ledge': s.ledge(t.x, Y(t.h), t.n || 1, WORLD.set); break;
      case 'spring': P.push(new Spring(s, t.x, t.gy)); break;
      case 'tspike': s.hazards.push(new TimedSpikes(s, t.x, t.gy, 0)); break;
      case 'qgate': questionGate(s, t, 'soalan' + (++qi)); break;
      case 'gauge': gauge(s, t); break;
      case 'lift': lift(s, t); break;
      default: break;
    }
  });
  s.gems = gems; P.push(...gems);
  s.cps = lay.cps.map(([x, y]) => new Checkpoint(s, x, y)); P.push(...s.cps);
  const ex = lay.things.find(t => t.k === 'exit');
  s.exit = new ExitDoor(s, ex.x, ex.gy, false); P.push(s.exit);
  s.arch = [];
}

// A red switch and, three tiles on, a gate of lock blocks. Hitting (or tapping) the switch asks one question of the world's skill.
function questionGate(s, t, key) {
  const gate = new LockGate(s, t.x + 192, t.gy, 3, 'lock_yellow');
  label(s, t.x + 224, t.gy - 3 * 64 - 26, '?', 30, 2.5).setColor('#ffd36b');
  label(s, t.x, t.gy - 84, 'Soalan', 20);
  s.quiz.gates++;
  const sw = new PulseSwitch(s, t.x, t.gy, () => Ask.ask(s, Hooks.items.pickSkill(WORLD.skill), res => {
    if (res && !res.skipped) { s.quiz.asked++; if (res.ok && res.tries === 1) s.quiz.right++; }
    s.registry.set('toast', res && res.ok ? 'Betul! Pintu terbuka.' : 'Pintu terbuka. Semak jawapan tadi ya.');
    gate.open(false); s.solved.add(key);
  }, { label: 'Soalan pintu' }));
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  s.switches[key] = sw;
  s.missions.push({ key, x0: t.x - 128, x1: t.x + 256, title: 'Pintu soalan', goal: 'Pintu berkunci. Satu soalan nombor nisbah membukanya.', ask: 'Sedia untuk menjawab?', how: 'Pukul atau ketik suis merah', now: () => '' });
}

// The water gauge on a 'pool' gap: the levers on the ground before it add `up` metres or take away `down` metres; at 0 m the raft is
// level with both banks. As Zone 1 of the long map, with this level's own numbers.
function gauge(s, t) {
  const p = t.part, lv = p.prev, key = 'pool';
  const board = new Sign(s, lv.x0 + 296, lv.y, metres(t.start));
  const g = new WaterGauge(s, p.x0, p.x1, lv.y, t.start, L => { board.set(metres(L)); s.sfx('disappear', 0.3); if (L === 0) solve(); });
  s.pickups.push(g); s.waterPits.push({ x0: p.x0, x1: p.x1, wy: () => g.top });
  const levers = [new Lever(s, lv.x0 + 168, lv.y, `+${t.up}`, () => g.add(t.up)), new Lever(s, lv.x0 + 424, lv.y, `−${t.down}`, () => g.add(-t.down))];
  const solve = () => { g.solved = true; levers.forEach(l => l.disable()); board.set('0 m ✓'); s.sfx('magic', 0.6); s.registry.set('toast', 'Paras 0 m: rakit sama tinggi dengan tebing'); s.solved.add(key); };
  s.solve[key] = solve; s.dials.push(...levers);
  s.missions.push({ key, x0: lv.x0 + 64, x1: p.x1, title: 'Paras air', goal: `Rakit perlu sama tinggi dengan tebing. Air kini ${metres(t.start)}.`, ask: 'Bagaimana nak bawa air tepat ke 0 m?',
    how: `Tuas kiri: air naik ${t.up} m · tuas kanan: air turun ${t.down} m`, now: () => `Paras air: ${metres(g.L)}` });
}

// The mine lift: floors from `top` down to `bottom` on a board between two levers; the key waits on floor `key`. When the lift stops
// there the key flies to the gate. As Zone 1 of the long map, with this level's own numbers.
function lift(s, t) {
  const gx = t.part.x0, gy = t.gy, L = { top: t.top, bottom: t.bottom, key: t.key }, key = 'lift';
  const gate = new LockGate(s, gx + 320, gy, 4, 'lock_red');
  // the board fits between the HUD (camera is zoomed in) and the lever labels below it; tall boards get smaller numbers
  const step = Math.min(18, 112 / (L.top - L.bottom)), fs = Math.min(18, Math.round(step + 2)), fx = gx + 96, fy = f => gy - 222 - (f - L.top) * step;
  let floor = L.top, moves = 0;
  const floors = []; for (let f = L.top; f >= L.bottom; f--) floors.push(label(s, fx, fy(f), f ? fmtInt(f) : '0', fs, 2.5));
  label(s, fx + 52, fy(L.key), 'kunci', Math.min(16, fs), 2.5).setColor('#ffd36b');
  const car = label(s, fx - 26, fy(L.top), '▶', fs, 2.5).setColor('#ffd36b');
  const show = () => { floors.forEach((tx, i) => { const on = L.top - i === floor; tx.setColor(on ? '#ffd36b' : '#ffffff').setScale(on ? 1.3 : 1); }); s.tweens.add({ targets: car, y: fy(floor), duration: RM() ? 0 : 300, ease: 'Quad.easeOut' }); };
  const move = d => {
    if (s.solved.has(key)) return; const v = liftMove(floor, d, L); moves++; s.registry.set('toast', v.text);
    if (v.floor === floor) { gate.shake(); return; } floor = v.floor; show(); if (v.ok) solve();
  };
  const levers = [new Lever(s, gx + 32, gy, `▼ ${t.down}`, () => move(-t.down)), new Lever(s, gx + 160, gy, `▲ ${t.up}`, () => move(t.up))];
  const solve = () => {
    levers.forEach(l => l.disable()); s.solved.add(key);
    if (RM()) { gate.open(false); return; }
    const k = s.add.image(fx, fy(L.key), 'tiles', 'key_red').setScale(R).setDepth(6);
    s.tweens.add({ targets: k, x: gate.x + 32, y: gy - 140, duration: 600, ease: 'Quad.easeOut', onComplete: () => { k.destroy(); gate.open(false); } });
    s.registry.set('toast', `Tingkat ${fmtInt(L.key)}: kunci diambil!`);
  };
  s.solve[key] = solve; s.dials.push(...levers);
  s.missions.push({ key, x0: gx - 32, x1: gx + 384, title: 'Lif lombong', goal: `Kunci ada di tingkat ${fmtInt(L.key)}. Lif bermula di tingkat 0.`, ask: `Bagaimana lif boleh berhenti tepat di ${fmtInt(L.key)}?`,
    how: `Tuas kiri ▼ turun ${t.down} · tuas kanan ▲ naik ${t.up}`, now: () => `Lif di tingkat ${floor ? fmtInt(floor) : '0'} · gerakan: ${moves}` });
}
