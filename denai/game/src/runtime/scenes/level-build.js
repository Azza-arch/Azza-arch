// Fasa 3: the Dunia levels (world/levels/dunia1.js, dunia2.js) drawn by the five-zone scene in "level mode" (zones.js). The ground and gaps
// come from the zone scene's own buildWorld (same tiles, same rules); this file places a level's things on them, and its props.
// Questions come from the world's skill pack (Hooks.items.pickSkill), so answers count as mastery evidence like the zone gates.
// A question gate never blocks the way: a wrong answer still opens it (the worked answer is shown), as everywhere in DENAI.
import { Y, PROPS } from '../../world/zones/layout.js';
import { GroveStalker, SporeCaster } from '../../world/grove/enemies.js';
import { Gem, Checkpoint, ExitDoor, MovingPlatform } from '../../world/grove/pickups.js';
import { Walker, Flyer, GemBlock } from '../../world/grove/critters.js';
import { PulseSwitch } from '../../world/grove/puzzle.js';
import { Spikes, TimedSpikes, FallingWeight } from '../../world/grove/hazards.js';
import { Sign, Lever, Spring, Ladder, LockGate, WaterGauge, PlankBridge, HangPlatform, ChasmClock, MineLift, KeyStall, AngleBridge, LiftPlatform, Balance, DrawBridge, Dial, tap, label } from '../../world/zones/mechanics.js';
import { liftMove, fmtInt, sawLine, sawCut, kstkCheck, gcd, lcm, stoneCheck, stoneRule, skalaCheck, skalaNeed, tradeCheck, tradeNeed, keyCheck, keyPrice, keyExpr, fracFill, fracNeed, ropeCheck, ropeNeed, dec, angleCheck, angleNeed, exprShow, ungkapCheck, ungkapNeed, polaCheck, polaNeed, seqShow, rumusCheck, rumusNeed, RUMUS, jarakCheck, jarakNeed, lineShow, stoneTag, lajuCheck, lajuNeed, LAJU, dataCheck, dataNeed, dataSign, DATA, sup } from '../../world/zones/rules.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';
import { UI } from '../ui.js';
import { R } from '../../config.js';
import { rumahKampung } from './rumah.js';
import { kilangPapan } from './kilang.js';
import { WorldBoss } from './boss.js';
import { AnswerBlocks, choices } from './answers.js';

// the question gate's words for each world's skill
const TOPIC = { 'NUM.RAT.OP': 'nombor nisbah', 'NUM.HCF.LCM': 'faktor dan gandaan', 'RAT.RATIO': 'nisbah', 'ALG.LIN.EQ1': 'persamaan linear', 'ALG.EXPR': 'algebra', 'PAT.SEQ': 'pola dan jujukan', 'ALG.FACT': 'pemfaktoran dan rumus', 'GRA.LINE': 'koordinat dan graf', 'SPD.RATE': 'laju dan pecutan', 'STA.DATA': 'statistik dan kebarangkalian', 'GEO.ANGLE': 'garis dan sudut', 'DAT.HANDLE': 'pengendalian data', 'IDX.LAW': 'indeks dan bentuk piawai', 'FIN.CONS': 'matematik pengguna', 'TRIG.RATIO': 'trigonometri dan lukisan berskala' };
const metres = L => (L > 0 ? '+' : L < 0 ? '−' : '') + Math.abs(L) + ' m';

/** Props of the level's own ground only, in small groups on plain ground (never at a thing the player must touch or reach). */
const fitTag = t => { if (t.width > 60) t.setScale(60 / t.width); return t; };   // a stone is 64 wide: a long tag shrinks so neighbours never touch

export function dressLevel(s) {
  const lay = s.lay, near = lay.things.map(t => t.x);
  // a puzzle's whole workplace stays clear (its signs, levers and switches): the bank before a gap puzzle, or the fountain's ground
  const keep = lay.things.flatMap(t => (t.k === 'rumah' ? [[t.x - 40, t.x + 600]] : t.k === 'kilang' ? [[t.x - 40, t.x + 700]] : t.k === 'bos' ? [[t.part.x0, t.part.x1]] : ['saw', 'scale', 'ungkap', 'pola', 'rumus', 'jarak', 'laju', 'data', 'kstk', 'stones', 'gauge', 'frac', 'rope', 'angle'].includes(t.k) ? [[t.part.prev.x0, t.part.x1]] : ['trade', 'lift', 'key', 'balance'].includes(t.k) ? [[t.part.x0, t.part.x1]] : []));
  let k = 0;
  lay.runs.forEach(r => {
    for (let x = r.x0 + 72; x < r.x1 - 64; x += 150) {
      if (x < 230 || near.some(t => Math.abs(t - x) < 120) || keep.some(([a, b]) => x > a - 40 && x < b + 40)) continue;
      const f = PROPS[r.set]; s.deco(x, r.y, f[k % f.length]).setFlipX(k % 2 === 1); k++;
    }
  });
  s.deco(48, Y(lay.parts[0].h), 'sign_right');
}

const END_GEM = [[96, 60], [150, 130], [64, 105]];
const BANDS = [{ key: 'background_fade_trees', fill: 0xc3e3ff }, { key: 'background_fade_hills', dark: 0xf0c9a8, fill: 0xf0c9a8 },
  { key: 'background_color_trees', fill: 0x2ecc71 }, { key: 'background_fade_hills', dark: 0xf3dc9c, fill: 0xf3dc9c }, { key: 'background_fade_trees', dark: 0xd8c8f4, fill: 0xd8c8f4 },
  { key: 'background_fade_hills', dark: 0xdbeaf6, fill: 0xdbeaf6 },   // Dunia 6 (T2): icy hills
  { key: 'background_fade_trees', dark: 0xe8d5bf, fill: 0xe8d5bf },   // Dunia 7 (T2): the workshop's sawdust woods
  { key: 'background_fade_hills', dark: 0xcfe8c4, fill: 0xcfe8c4 },   // Dunia 8 (T2): green graph-paper hills
  { key: 'background_fade_hills', dark: 0xf6d6a8, fill: 0xf6d6a8 },   // Dunia 9 (T2): hot desert track
  { key: 'background_fade_trees', dark: 0xe2d4f2, fill: 0xe2d4f2 },   // Dunia 10 (T2): the island's violet woods
  { key: 'background_fade_hills', dark: 0xc9ced8, fill: 0xc9ced8 },   // Dunia 11 (T3): grey cave hills
  { key: 'background_fade_trees', dark: 0xd6ecc6, fill: 0xd6ecc6 },   // Dunia 12 (T3): the market's green trees
  { key: 'background_fade_hills', dark: 0xe4eef8, fill: 0xe4eef8 }];   // Dunia 13 (T3): snowy tower hills

export function populateLevel(s) {
  const lay = s.lay, E = s.enemies, P = s.pickups;
  s.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(s))); s.fill.setPosition(-480, 448).setSize(lay.w + 960, 2400);
  // each world its own far band, so no two worlds look alike: the forest's pale trees, the gorge's red hills, the canopy's
  // full-colour trees, the market's sand dunes, the throne's lilac woods (Kenney's own bands; the pale ones recoloured)
  const band = BANDS[s.world] || BANDS[0], tex = band.dark ? UI.recolorBand(s, band.key, band.dark) : band.key;
  s.bands[1].imgs.forEach(im => im.setTexture(tex)); s.fill.setFillStyle(band.fill);
  s.solve = {}; s.switches = {}; s.answers = {}; s.missions = []; s.dials = []; s.missionKey = ''; s.quiz = { asked: 0, right: 0, gates: 0 };
  s.kstkClock = false; s.kstkT = 0; s.board3 = null;   // the scene object is reused between runs: no jump clock left over from another level
  // enemies first: the levers and switches below add themselves to the targets list after them
  lay.things.forEach(t => {
    const p = t.part;
    if (t.k === 'stalker') {   // its walk stops short of the exit sign, so it never stands on the sign or the door
      const a = p.x0 + t.dx, ex = lay.things.find(q => q.k === 'exit'), stop = ex ? ex.x - 88 - 160 : Infinity, b = stop > a + 96 ? Math.min(p.x0 + t.dx2, stop) : p.x0 + t.dx2;   // 160: clear of the sign and the gem before it
      E.push(new GroveStalker(s, (a + b) / 2, t.gy, a, b));
    }
    if (t.k === 'caster') E.push(new SporeCaster(s, t.x, t.gy, t.x - 30, t.x + 30));
    if (t.k === 'walker') E.push(new Walker(s, p.x0 + (t.dx + t.dx2) / 2, t.gy, p.x0 + t.dx, p.x0 + t.dx2, t.kind));
    if (t.k === 'fly') E.push(new Flyer(s, p.x0 + (t.dx + t.dx2) / 2, t.gy - (t.dy || 170), p.x0 + t.dx, p.x0 + t.dx2, t.kind));
  });
  s.targets = [...E];
  s.hazards = lay.parts.filter(p => p.spikes).map(p => new Spikes(s, p.spikes.x, p.spikes.y, p.spikes.n));
  const gems = [];
  // three gems along the jump over a gap, in one of three shapes so no two levels repeat the same arc: the jump's own curve,
  // a level row at the top of the jump, or a small pyramid over the middle (all inside the jump, never down in the pit)
  let ai = 0;
  const SHAPES = [[[0.25, 0.75], [0.5, 1], [0.75, 0.75]], [[0.3, 0.95], [0.5, 1], [0.7, 0.95]], [[0.38, 0.55], [0.5, 1.15], [0.62, 0.55]]];
  const arc = (xa, ya, xb, yb, apex = 80) => {
    const sh = SHAPES[((s.world || 0) * 8 + ((s.level && s.level.n) || 0) + ai++) % SHAPES.length];
    sh.forEach(([u, k]) => gems.push(new Gem(s, xa + (xb - xa) * u, ya + (yb - ya) * u - apex * k - 40)));
  };
  let qi = 0;
  lay.things.forEach(t => {
    const p = t.part;
    switch (t.k) {
      case 'arc': arc(p.x0 - 40, p.prev.y, p.x1 + 40, p.next.y); break;
      case 'gem': {   // the last gem before the exit sits low, high (a jump) or a step back, by level, so the ends of levels differ
        const end = t.at === 'end' && t.dx === 96 && t.dy === 60, v = END_GEM[((s.level && s.level.n) || 0) % END_GEM.length];
        gems.push(new Gem(s, clearOfExitSign(lay, end ? t.part.x0 + v[0] : t.x), t.gy - (end ? v[1] : t.dy || 60), !!t.secret)); break;
      }
      case 'ledge': s.ledge(t.x, Y(t.h), t.n || 1, p.set); break;
      case 'gblock': { const g = new GemBlock(s, t.x, t.gy, t.lift || 152); gems.push(g.gem); P.push(g); break; }   // its gem joins the level's gems
      case 'mover': P.push(new MovingPlatform(s, p.x0 + 64 + 8, p.x1 - 64 - 8, p.bank, 128, p.set)); break;   // over a wide gap, bank to bank
      case 'weight': s.hazards.push(new FallingWeight(s, t.x, t.gy)); break;
      case 'rumah': rumahKampung(s, t.x, t.gy); break;
      case 'kilang': kilangPapan(s, t.x, t.gy); break;
      case 'spring': P.push(new Spring(s, t.x, t.gy)); break;
      case 'tspike': s.hazards.push(new TimedSpikes(s, t.x, t.gy, 0)); break;
      case 'qgate': questionGate(s, t, 'soalan' + (++qi)); break;
      case 'gauge': gauge(s, t); break;
      case 'lift': lift(s, t); break;
      case 'saw': saw(s, t); break;
      case 'frac': frac(s, t); break;
      case 'rope': rope(s, t); break;
      case 'angle': angle(s, t); break;
      case 'kstk': kstk(s, t); break;
      case 'stones': stones(s, t); break;
      case 'scale': scale(s, t); break;
      case 'ungkap': ungkap(s, t); break;
      case 'pola': pola(s, t); break;
      case 'rumus': rumus(s, t); break;
      case 'jarak': jarak(s, t); break;
      case 'laju': laju(s, t); break;
      case 'data': data(s, t); break;
      case 'trade': trade(s, t); break;
      case 'key': key(s, t); break;
      case 'balance': balance(s, t); break;
      case 'ladder': s.ledge(t.x + 32, Y(t.h), 3, p.set); P.push(new Ladder(s, t.x, Y(t.h) - 64, t.gy)); break;
      case 'crate': s.tile(t.x, t.gy - 64, 'block_planks', 1.2); s.block(t.x, t.gy - 64, 64, 64); break;
      default: break;
    }
  });
  s.gems = gems; P.push(...gems);
  s.cps = lay.cps.map(([x, y]) => new Checkpoint(s, x, y)); P.push(...s.cps);
  const ex = lay.things.find(t => t.k === 'exit');
  s.exit = new ExitDoor(s, ex.x, ex.gy, false); P.push(s.exit);
  s.registry.set('boss', null); s.worldBoss = null;
  const bt = lay.things.find(t => t.k === 'bos');   // level 8: the world boss in its arena, the exit locked until it is beaten
  if (bt) {
    s.worldBoss = new WorldBoss(s, bt, s.exit); P.push(s.worldBoss);   // no mission card: the boss bar at the top says what to do
  }
  s.arch = [];
}

// The exit door's sign stands 88 px left of the door (pickups.js ExitDoor). A gem placed on it reads as clutter, so a
// gem that would overlap the sign moves to stand clear on its left (96 px: a gem's width and a gap).
export function clearOfExitSign(lay, x) {
  const ex = lay.things.find(t => t.k === 'exit'); if (!ex) return x;
  const sx = ex.x - 88; return Math.abs(x - sx) < 96 ? sx - 96 : x;
}

// A question gate: a gate of lock blocks two tiles before the end of its ground, and answer blocks (runtime/scenes/answers.js)
// hanging over the ground before it. The question is on the mission card; knocking the right block opens the gate. A wrong
// answer to the end still opens it (the right block shows itself and the card says why), as the dialog did: the route is
// never blocked. An item that cannot be blocks (none in the packs today) is asked in the dialog from a red switch.
function questionGate(s, t, key) {
  const p = t.part, gate = new LockGate(s, p.x1 - 128, t.gy, 3, 'lock_yellow');
  label(s, gate.x + 32, t.gy - 3 * 64 - 26, '?', 30, 2.5).setColor('#ffd36b');
  s.quiz.gates++;
  const skill = (s.level && s.level.skill) || s.W.skill, it = Hooks.items.pickSkill(skill);   // a level may ask another Tingkatan 1 topic (KP2027 geometry, data)
  const done = res => {
    if (res && !res.skipped) { s.quiz.asked++; if (res.ok && res.tries === 1) s.quiz.right++; }
    s.registry.set('toast', res && res.ok ? 'Betul! Pintu terbuka.' : 'Pintu terbuka. Semak jawapan tadi ya.');
    gate.open(false); s.solved.add(key);
  };
  if (choices(it)) {
    const ab = s.answers[key] = new AnswerBlocks(s, it, { key, x0: p.x0 + 64, x1: gate.x - 32, gy: t.gy, onDone: done });
    s.missions.push(ab.card({ title: 'Pintu soalan', x0: p.x0 - 128, x1: gate.x + 64 }));
    return;
  }
  const sw = new PulseSwitch(s, p.x0 + 128, t.gy, () => Ask.ask(s, it, done, { label: 'Soalan pintu', why: 'Jawab untuk membuka pintu. Ada petunjuk jika perlu.' }));
  label(s, p.x0 + 128, t.gy - 84, 'Soalan', 20);
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  sw.walk = true;   // a question gate opens by walking into its switch (Dunia 1 level 1 has no shooting yet)
  s.switches[key] = sw;
  s.missions.push({ key, x0: p.x0 - 128, x1: gate.x + 64, title: 'Pintu soalan', goal: `Pintu berkunci. Satu soalan ${TOPIC[(s.level && s.level.skill) || s.W.skill] || 'matematik'} membukanya.`, ask: 'Sedia untuk menjawab?', how: 'Jalan ke suis merah (atau tembak / ketik suis)', now: () => '' });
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
  // the headframe fits between the HUD (camera is zoomed in) and the lever labels below it; tall shafts get closer floors
  const step = Math.min(19, 114 / (L.top - L.bottom)), fs = Math.min(16, Math.round(step - 1)), fx = gx + 96;
  let floor = L.top, moves = 0;
  const lf = new MineLift(s, fx, gy, L, { step, fs, fmt: f => (f ? fmtInt(f) : '0') });
  const show = () => lf.show(floor);
  const move = d => {
    if (s.solved.has(key)) return; const v = liftMove(floor, d, L); moves++; s.registry.set('toast', v.text);
    if (v.floor === floor) { gate.shake(); return; } floor = v.floor; show(); if (v.ok) solve();
  };
  const levers = [new Lever(s, gx + 32, gy, `▼ ${t.down}`, () => move(-t.down)), new Lever(s, gx + 160, gy, `▲ ${t.up}`, () => move(t.up))];
  const solve = () => {
    levers.forEach(l => l.disable()); s.solved.add(key);
    lf.takeKey(gate.x + 32, gy - 140, false, () => gate.open(false));
    if (RM()) return;
    s.registry.set('toast', `Tingkat ${fmtInt(L.key)}: kunci diambil!`);
  };
  s.solve[key] = solve; s.dials.push(...levers);
  s.missions.push({ key, x0: gx - 32, x1: gx + 384, title: 'Lif lombong', goal: `Kunci ada di tingkat ${fmtInt(L.key)}. Lif bermula di tingkat 0.`, ask: `Bagaimana lif boleh berhenti tepat di ${fmtInt(L.key)}?`,
    how: `Tuas kiri ▼ turun ${t.down} · tuas kanan ▲ naik ${t.up}`, now: () => `Lif di tingkat ${floor ? fmtInt(floor) : '0'} · gerakan: ${moves}` });
}

// The saw (Dunia 2): two logs on the bank before a river, a lever that sets the plank length and a Potong switch. Each log shows what
// it would turn into ("12 m = 6 + 6 ✓", "18 m = 4 + 4 + 4 + 4 + baki 2 ✗"). The river has a post under every plank joint: only the
// longest length with nothing left over (the logs' FSTB) reaches post to post and builds the bridge. As Zone 2 of the long map.
function saw(s, t) {
  const rv = t.part, lg = rv.prev, gy = lg.y, key = 'saw', [a, b] = t.logs, best = gcd(a, b);
  [[lg.x0 + 40, a <= b ? 2 : 3], [lg.x0 + 112, a <= b ? 3 : 2]].forEach(([x, n]) => { for (let i = 0; i < n; i++) s.tile(x - 32, gy - 26 - i * 22, 'bridge_logs', 1.5 + i * 0.01); });
  const bridge = new PlankBridge(s, rv.x0, rv.x1, gy, { piers: true }); s.pickups.push(bridge);
  const lines = t.logs.map((len, i) => label(s, lg.x0 + 110, gy - 128 + i * 24, '', 18, 2.5));
  const show = L => t.logs.forEach((len, i) => { const tx = sawLine(len, L); lines[i].setText(tx).setColor(tx.endsWith('✓') ? '#b9f6a0' : '#ffb4a0'); });
  const dial = new Dial(s, lg.x0 + 192, gy, { min: 1, max: t.max, value: 1, fmt: L => `${L} m`, onChange: show }); show(1);
  label(s, lg.x0 + 320, gy - 84, 'Potong', 20);
  const sw = new PulseSwitch(s, lg.x0 + 320, gy, x => {
    const v = sawCut(dial.value, t.logs); s.registry.set('toast', v.text);
    if (!v.ok) { s.miss(key); bridge.fall(2); s.time.delayedCall(RM() ? 600 : 1600, () => x.rearm()); return; }
    solve(false);
  }).paint('green');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q => { bridge.build(q); if (q) { dial.to(best); show(best); } dial.disable(); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.sawDial = dial;
  s.missions.push({ key, x0: lg.x0, x1: rv.x1, title: 'Jambatan kayu', goal: `Kayu ${a} m dan ${b} m dipotong jadi papan yang sama panjang, tanpa sisa.`, ask: 'Papan paling panjang berapa meter?',
    how: 'Ketik tuas: tukar panjang · ketik suis Potong', hint: `Cari nombor terbesar yang membahagi ${a} dan ${b} tanpa baki (FSTB).`, now: () => `Panjang papan: ${dial.value} m` });
}

// The fraction bridge (Dunia 1): part of the bridge already reaches out from the near bank, built = a/b of the river ("siap 1/3"
// over it); the player can walk to its end and see the water left. On the bank lies a pile of planks, each 1/d of the river (its
// sign says so). The lever counts planks, Bina lays them on from the built end: only a/b + n/d = 1 reaches the far bank; too few or
// too many and the planks fall into the river (rules.js fracFill). The water left open is never narrower than 3 tiles, so the
// player's jump (2 tiles; no dash or lonjak at an unsolved puzzle) cannot cross it.
function frac(s, t) {
  const rv = t.part, bk = rv.prev, gy = bk.y, key = 'frac', F = { built: t.built, d: t.d }, [a, b] = t.built, need = fracNeed(F);
  const tiles = Math.round((rv.x1 - rv.x0) / 64), have = tiles - need, xm = rv.x0 + have * 64;   // the built part ends at xm
  const done = new PlankBridge(s, rv.x0, xm, gy, { piers: true }); done.build(true); s.pickups.push(done);
  for (let k = 0; k < 2; k++) s.add.image(xm, gy + 22 + k * 64, 'tiles', 'rope').setOrigin(0.5, 0).setScale(R).setDepth(0.45);   // the pier at its end
  label(s, (rv.x0 + xm) / 2, gy - 44, `siap ${a}/${b}`, 18, 2.5).setColor('#ffd36b');
  const bridge = new PlankBridge(s, xm, rv.x1, gy, { piers: true }); s.pickups.push(bridge);
  for (let i = 0; i < 3; i++) s.tile(bk.x1 - 384, gy - 26 - i * 22, 'bridge', 1.5 + i * 0.01);   // the pile of planks
  new Sign(s, bk.x1 - 288, gy, `1/${t.d}`);
  const dial = new Dial(s, bk.x1 - 192, gy, { min: 0, max: t.d, value: 0, fmt: n => `${n}/${t.d}` });
  label(s, bk.x1 - 64, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, bk.x1 - 64, gy, x => {
    const v = fracFill(dial.value, F); s.registry.set('toast', v.text);
    if (!v.ok) { s.miss(key); if (v.n) bridge.fall(Math.min(v.n, need)); s.time.delayedCall(RM() ? 600 : 1600, () => x.rearm()); return; }
    solve(false);
  }).paint('green');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q => { bridge.build(q); if (q) dial.to(need); dial.disable(); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.fracDial = dial;
  s.missions.push({ key, x0: bk.x1 - 416, x1: rv.x1, title: 'Jambatan pecahan', goal: `Jambatan sudah siap ${a}/${b}. Setiap papan ialah 1/${t.d} jambatan.`,
    ask: `Berapa papan 1/${t.d} lagi supaya jambatan jadi 1 penuh?`, how: 'Ketik tuas: kira papan · ketik suis Bina',
    hint: b === t.d ? `Satu jambatan penuh = ${t.d}/${t.d}.` : `${a}/${b} = ${(t.d * a) / b}/${t.d}. Satu jambatan penuh = ${t.d}/${t.d}.`, now: () => `Papan: ${dial.value}/${t.d}` });
}

// The rope cliff (Dunia 1, decimals): a cliff h metres high (its height on its face), rope pieces of p metres coiled at its foot (the
// sign says how long one is). The lever counts pieces, Ikat ties them at the top and lets them down: only n × p = h reaches the
// ground and becomes a rope to climb. Too short and it hangs out of reach, then falls; too long and the rest piles on the ground
// (rules.js ropeCheck). One rope tile is one piece, so the cliff is h / p tiles high: no jump, dash or lonjak gets up it.
function rope(s, t) {
  const top = t.part, ft = top.prev, gy = ft.y, ty = top.y, key = 'rope', Rp = { h: t.h, p: t.p }, need = ropeNeed(Rp), x = top.x0 - 22;
  label(s, top.x0 + 44, (gy + ty) / 2, `${dec(t.h)} m`, 20, 2.5).setColor('#ffd36b');   // the height, on the cliff face
  for (let i = 0; i < 3; i++) s.add.image(ft.x1 - 352, gy - 10 - i * 14, 'tiles', 'rope').setScale(R).setAngle(90).setDepth(2.2);   // the coiled pieces
  new Sign(s, ft.x1 - 288, gy, `${dec(t.p)} m`);
  const dial = new Dial(s, ft.x1 - 192, gy, { min: 0, max: need + 3, value: 0, fmt: n => `${n} tali` });
  label(s, ft.x1 - 88, gy - 84, 'Ikat', 20);
  let shown = [];
  const clear = () => { shown.forEach(o => o.destroy()); shown = []; };
  const hang = n => {   // a try: n pieces let down from the top edge; the extra ones lie on the ground
    clear(); const k = Math.min(n, need);
    for (let i = 0; i < k; i++) shown.push(s.add.image(x - 32, ty + i * 64, 'tiles', i ? 'rope' : 'rop_attached').setOrigin(0).setScale(R * 1.02).setDepth(1.8));
    for (let i = 0; i < n - k; i++) shown.push(s.add.image(x - 40 - i * 30, gy - 8, 'tiles', 'rope').setScale(R).setAngle(90 + (i % 2 ? 12 : -12)).setDepth(2.3));
    if (RM()) return;
    shown.slice(0, k).forEach((o, i) => { const y = o.y; o.y = ty - 64; o.setAlpha(0); s.tweens.add({ targets: o, y, alpha: 1, duration: 260, delay: i * 120, ease: 'Quad.easeOut' }); });
  };
  const sw = new PulseSwitch(s, ft.x1 - 88, gy, x2 => {
    const v = ropeCheck(dial.value, Rp); s.registry.set('toast', v.text);
    if (!v.ok) {
      s.miss(key); hang(v.n);
      const drop = () => { if (!RM()) shown.forEach(o => s.tweens.add({ targets: o, y: o.y + 90, alpha: 0, duration: 420, ease: 'Quad.easeIn' })); s.time.delayedCall(RM() ? 0 : 450, clear); };
      s.time.delayedCall(RM() ? 900 : 1500, () => { drop(); x2.rearm(); }); return;
    }
    solve(false);
  }).paint('blue');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q => { clear(); if (!q) { hang(need); s.time.delayedCall(RM() ? 0 : need * 120 + 300, clear); } s.pickups.push(new Ladder(s, x, ty - 64, gy, { rope: true })); if (q) dial.to(need); dial.disable(); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.ropeDial = dial;
  s.missions.push({ key, x0: ft.x1 - 416, x1: top.x0 + 96, lookY: 32 * need - 28, title: 'Tali perpuluhan',   // the camera looks up: the cliff top and the rope show
    goal: `Tebing setinggi ${dec(t.h)} m. Setiap tali ${dec(t.p)} m.`,
    ask: 'Berapa tali perlu diikat supaya sampai tepat ke bawah?', how: 'Ketik tuas: kira tali · ketik suis Ikat',
    hint: `${dec(t.p)} + ${dec(t.p)} + … = ${dec(t.h)}. Atau ${dec(t.h)} ÷ ${dec(t.p)} = ?`, now: () => `Tali: ${dial.value} × ${dec(t.p)} m = ${dec(dial.value * t.p)} m` });
}

// The angle bridge (Dunia 5): a drawbridge stands raised from the near bank over a river. Its angle with the bank is marked (a°),
// the angle on the river side is m·x. Bridge and bank lie on a straight line when it is down, so m·x + a = 180 (rules.js
// angleCheck). The lever sets x in steps of 5°, Turun swings the bridge down by m·x: short of flat it stays up, past flat it dips
// into the river; only the right x lays it down. The river is 5 tiles: no jump, dash or lonjak crosses it.
function angle(s, t) {
  const rv = t.part, bk = rv.prev, gy = bk.y, key = 'angle', A = { a: t.a, m: t.m }, up = 180 - t.a, need = angleNeed(A), hx = rv.x0;
  const br = new AngleBridge(s, rv.x0, rv.x1, gy, up); s.pickups.push(br);
  label(s, hx - 56, gy - 30, `${t.a}°`, 20, 2.5).setColor('#ffd36b');   // between the bridge and the bank
  const h = (up / 2) * Math.PI / 180;
  const xl = label(s, hx + Math.cos(h) * 96, gy - Math.sin(h) * 96, t.m === 1 ? 'x' : `${t.m}x`, 22, 2.5).setColor('#ffd36b');   // on the river side
  const dial = new Dial(s, bk.x1 - 256, gy, { min: 0, max: Math.floor(up / t.m / 5) + 2, value: 0, fmt: v => `x = ${v * 5}°` });
  label(s, bk.x1 - 128, gy - 84, 'Turun', 20);
  const sw = new PulseSwitch(s, bk.x1 - 128, gy, x2 => {
    const v = angleCheck(dial.value * 5, A); s.registry.set('toast', v.text);
    if (!v.ok) { s.miss(key); br.swing(t.m * v.x, () => x2.rearm()); return; }
    solve(false);
  }).paint('yellow');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q => { br.lower(q); xl.setText(`${t.m === 1 ? '' : t.m}x = ${up}°`).setVisible(false); if (q) dial.to(need / 5); dial.disable(); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.angleDial = dial;
  s.missions.push({ key, x0: bk.x1 - 352, x1: rv.x1, title: 'Jambatan sudut', goal: `Jambatan terangkat ${t.a}° dari tebing. Bila rata, jambatan dan tebing ialah garis lurus (180°).`,
    ask: `${t.m === 1 ? 'x' : t.m + 'x'} + ${t.a}° = 180°. Berapakah x?`, how: 'Ketik tuas: tukar x · ketik suis Turun',
    hint: t.m === 1 ? `x = 180° − ${t.a}°` : `${t.m}x = 180° − ${t.a}° = ${up}°. Bahagi dengan ${t.m}.`, now: () => `x = ${dial.value * 5}°` });
}

// Swinging platforms (Dunia 2 and 3): A and B hang raised over a chasm from a stone beam (out of jump reach, not solid). The lever
// on the bank before sets the moment T; the Mula switch runs the gantry clock (ChasmClock), which lowers A at every multiple of a s
// and B at every multiple of b s. Only at a common multiple are both down at T: then they lock down as a bridge. As Zone 3 of the
// long map, with this level's own periods; the first common multiple is their GSTK.
function kstk(s, t) {
  const ch = t.part, bk = ch.prev, top = bk.y, key = 'kstk', K = { a: t.a, b: t.b }, best = lcm(t.a, t.b);
  const hang = [new HangPlatform(s, ch.x0 + 104, top, top - 228, t.a * 1000, `A · ${t.a} s`, { set: ch.set }), new HangPlatform(s, ch.x0 + 272, top, top - 228, t.b * 1000, `B · ${t.b} s`, { set: ch.set })];
  s.pickups.push(...hang); s.canopyBeam(ch, top - 228); s.hang = hang; s.kstkT = 1;
  let sw = null;
  const clock = s.board3 = new ChasmClock(s, hang, (ch.x0 + ch.x1) / 2, top - 228 - 64 - 26, (ok, T) => {   // the clock sits on top of the beam: below it the raised platforms hid it
    const v = kstkCheck(T, K);
    if (ok) { s.registry.set('toast', `${v.text} Jambatan terkunci.`); dial.disable(); s.solved.add(key); return; }
    s.registry.set('toast', v.text); s.miss(key); s.time.delayedCall(RM() ? 600 : 1500, () => sw.rearm());
  });
  const dial = new Dial(s, bk.x0 + 96, top, { min: 1, max: t.max, value: 1, fmt: T => `${T} s`, onChange: T => { s.kstkT = T; s.kstkClock = true; clock.set(`jam ${T} s`); } });
  label(s, bk.x0 + 256, top - 84, 'Mula', 20);
  sw = new PulseSwitch(s, bk.x0 + 256, top, () => { s.kstkT = dial.value; clock.run(s.kstkT); }).paint('yellow');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  s.solve[key] = q => { if (q) { s.kstkT = best; dial.to(best); } s.kstkClock = true; clock.finish(); clock.set(`${s.kstkT} s ✓`); dial.disable(); s.solved.add(key); };
  s.switches[key] = sw; s.dials.push(dial.lever); s.kstkDial = dial;
  s.missions.push({ key, x0: bk.x0, x1: ch.x1, title: 'Platform berayun', goal: `Platform A turun setiap ${t.a} s. Platform B turun setiap ${t.b} s.`, ask: 'Pada saat ke berapa kedua-duanya turun serentak?',
    how: 'Ketik tuas: set saat · ketik suis Mula · lihat bila A dan B turun', hint: `Gandaan ${t.a} dan gandaan ${t.b}: cari yang sama (GSTK).`, now: () => s.kstkClock ? `Jam: ${s.kstkT} s` : 'Jam belum diset', done: () => s.player.b.x > ch.x1 });
}

// Number stones (Dunia 3): one floating stone per tile across a river, each with a number on it. Standing on one that fits the rule
// (a common multiple, or a common factor, of a and b) lights it green; any other gives way at once (its body goes, so running over it
// does not work), drops into the water with the player (back to the checkpoint) and comes back up. The sign on the bank gives the rule.
class NumberStones {
  constructor(s, t) {
    const p = t.part, y = p.prev.y;
    Object.assign(this, { s, rule: t.rule, y0: y });
    const len = Math.max(...t.nums.map(n => String(n).length)), fs = len > 5 ? 13 : len > 3 ? 15 : 22;   // one size for the whole row
    this.st = t.nums.map((n, i) => {
      const cx = p.x0 + i * 64 + 32, pl = new LiftPlatform(s, cx, y, 1, () => 'terrain_' + p.set + '_horizontal_middle', { depth: 3, lip: 0 });
      return { n, cx, pl, v: stoneCheck(n, t.rule), state: 'idle', at: 0, tag: fitTag(label(s, cx, y + 40, stoneTag(n, t.rule) || (['line', 'grad'].includes(t.rule.kind) ? String(n).replace(/-/g, '−') : ['sol', 'val', 'same', 'fac'].includes(t.rule.kind) ? String(n).replace(/-/g, '−') : String(n).replace(':', ' : ')), stoneTag(n, t.rule) ? 15 : fs, 3.6)) };
    });
  }
  solid(o, on) { const w = this.s.physics.world, b = o.pl.body, inTree = w.staticTree.search(b).includes(b); if (on) { b.enable = true; if (!inTree) w.staticTree.insert(b); } else { if (inTree) w.staticTree.remove(b); b.enable = false; } }
  update(now, dt) {
    const s = this.s;
    this.st.forEach(o => {
      if (o.state === 'idle' && o.pl.standing()) {
        s.registry.set('toast', o.v.text);
        if (o.v.ok) { o.state = 'lit'; o.pl.tiles.forEach(t => t.setTint(0xc8f7c0)); o.tag.setColor('#b9f6a0'); s.sfx('magic', 0.4); }
        else { o.state = 'sink'; o.at = now; this.solid(o, false); s.sfx('bump', 0.4); if (s.miss) s.miss('stones'); }
      }
      if (o.state === 'sink') {   // the tiles drop and fade; the body is already gone
        const k = Math.min(1, (now - o.at) / 500); o.pl.tiles.forEach(t => { t.y = this.y0 - 0.64 + k * 140; t.setAlpha(1 - k * 0.8); }); o.tag.y = this.y0 + 40 + k * 140; o.tag.setAlpha(1 - k);
        if (now - o.at > 2200) { o.state = 'idle'; o.pl.tiles.forEach(t => { t.y = this.y0 - 0.64; t.setAlpha(1); }); o.tag.y = this.y0 + 40; o.tag.setAlpha(1); this.solid(o, true); }
      }
    });
  }
}
function stones(s, t) {
  const p = t.part, key = 'stones', rs = stoneRule(t.rule);
  s.pickups.push(s.stones = new NumberStones(s, t));
  new Sign(s, p.prev.x1 - 96, p.prev.y, t.rule.kind === 'trig' ? `${t.rule.fn} θ\n= ${t.rule.p}/${t.rule.q}` : t.rule.kind === 'faedah' ? `${t.rule.r}%\nI = RM${t.rule.I}` : t.rule.kind === 'idx' ? `= ${t.rule.b}${sup(t.rule.p)}` : t.rule.kind === 'pai' ? `pai\n${t.rule.n} murid` : t.rule.kind === 'tri' ? 'segi tiga\n= 180°' : t.rule.kind === 'min' ? `min\n= ${t.rule.m}` : t.rule.kind === 'median' ? `median\n= ${t.rule.m}` : t.rule.kind === 'laju' ? `laju\n${t.rule.v} km/j` : t.rule.kind === 'pecut' ? `pecutan\n${t.rule.a} m/s²`.replace('-', '−') : t.rule.kind === 'line' ? lineShow(t.rule.m, t.rule.c).replace('= ', '=\n') : t.rule.kind === 'grad' ? `A(${t.rule.ax}, ${t.rule.ay})\nm = ${t.rule.m}`.replace(/-/g, '−') : t.rule.kind === 'fac' ? `faktor\n${exprShow(t.rule.e)}` : t.rule.kind === 'seq' ? `${t.rule.a}, ${t.rule.a + t.rule.d},\n${t.rule.a + 2 * t.rule.d}, …` : t.rule.kind === 'val' ? `x = ${t.rule.x}\nnilai ${t.rule.v}` : t.rule.kind === 'same' ? `sama\n${exprShow(t.rule.e)}` : t.rule.kind === 'sol' ? `benar bila\nx = ${t.rule.x}` : t.rule.kind === 'eq' ? `setara\n${t.rule.a} : ${t.rule.b}` : t.rule.kind === 'cm' ? `gandaan\n${t.rule.a} & ${t.rule.b}` : `faktor\n${t.rule.a} & ${t.rule.b}`);
  const list = (n, k) => Array.from({ length: k }, (_, i) => n * (i + 1)).join(', ');
  const fac = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0).join(', ');
  s.missions.push({ key, x0: p.prev.x1 - 192, x1: p.x1, title: t.rule.kind === 'trig' ? 'Batu trigo' : t.rule.kind === 'faedah' ? 'Batu faedah' : t.rule.kind === 'idx' ? 'Batu indeks' : t.rule.kind === 'pai' ? 'Batu carta pai' : t.rule.kind === 'tri' ? 'Batu segi tiga' : t.rule.kind === 'min' ? 'Batu min' : t.rule.kind === 'median' ? 'Batu median' : t.rule.kind === 'laju' ? 'Batu laju' : t.rule.kind === 'pecut' ? 'Batu pecutan' : t.rule.kind === 'line' ? 'Batu titik' : t.rule.kind === 'grad' ? 'Batu kecerunan' : t.rule.kind === 'fac' ? 'Batu faktor' : t.rule.kind === 'seq' ? 'Batu jujukan' : ['val', 'same'].includes(t.rule.kind) ? 'Batu ungkapan' : 'Batu nombor', goal: `Hanya batu ${rs} yang kukuh. Batu lain tenggelam.${t.rule.kind === 'trig' ? ' Setiap batu: sisi bertentangan θ, sisi bersebelahan θ, hipotenus h.' : ''}`, ask: 'Batu mana yang selamat dipijak?',
    how: 'Lompat dari batu ke batu', hint: t.rule.kind === 'pai' ? `Sudut sektor = murid ÷ ${t.rule.n} × 360°. Contoh: ${t.rule.n / 4} murid = 90°.` : t.rule.kind === 'tri' ? 'Tambah tiga sudut itu. Segi tiga mesti 180° tepat.' : t.rule.kind === 'min' ? `Min = jumlah ÷ 3. Jumlah tiga nombor mesti ${t.rule.m * 3}.` : t.rule.kind === 'median' ? `Susun tiga nombor dahulu. Nombor di tengah mesti ${t.rule.m}.` : t.rule.kind === 'laju' ? `Laju = jarak ÷ masa. Batu "120 km, 2 j": 120 ÷ 2 = 60. Sama dengan ${t.rule.v}?` : t.rule.kind === 'pecut' ? `Pecutan = (laju akhir − laju awal) ÷ masa. Batu "2→14, 4 s": (14 − 2) ÷ 4 = 3.` : t.rule.kind === 'line' ? `Ganti x titik ke dalam ${lineShow(t.rule.m, t.rule.c)}. Dapat y titik itu?` : t.rule.kind === 'grad' ? `Kecerunan = (y − ${t.rule.ay}) ÷ (x − ${t.rule.ax}). Sama dengan ${t.rule.m}?`.replace(/-(\d)/g, '−$1') : t.rule.kind === 'fac' ? `Kembangkan batu: 2(3x + 4) = 6x + 8. Sama dengan ${exprShow(t.rule.e)}?` : t.rule.kind === 'seq' ? `Beza ialah ${t.rule.d}. Terus tambah: ${seqShow(t.rule.a, t.rule.d, 6)}` : t.rule.kind === 'val' ? `Ganti x dengan ${t.rule.x}: 2x bermaksud 2 × ${t.rule.x}. Kira, sama dengan ${t.rule.v}?` : t.rule.kind === 'same' ? `Kumpul sebutan x, kemudian nombor. Kurungan: darab setiap sebutan. Hasilnya ${exprShow(t.rule.e)}?` : t.rule.kind === 'sol' ? `Ganti x dengan ${t.rule.x} di sebelah kiri. Sama dengan sebelah kanan?` : t.rule.kind === 'eq' ? `Darab ${t.rule.a} dan ${t.rule.b} dengan nombor yang sama: ${t.rule.a * 2} : ${t.rule.b * 2}, ${t.rule.a * 3} : ${t.rule.b * 3} …` : t.rule.kind === 'cm' ? `Gandaan ${t.rule.a}: ${list(t.rule.a, 5)} … Gandaan ${t.rule.b}: ${list(t.rule.b, 4)} …` : `Faktor ${t.rule.a}: ${fac(t.rule.a)} · Faktor ${t.rule.b}: ${fac(t.rule.b)}`,
    now: () => '', done: () => s.player.b.x > p.x1 });
}

// The scale map (Dunia 4): on the ground before a spiked gap, a sign with the map's scale and one with the gap on the map; a lever takes
// planks of the level's length and Bina builds. Too few fall onto the spikes; too many still build, with the spare planks on the spikes.
// As Zone 4 of the long map, with this level's own numbers (the gap is as many tiles as the planks it needs).
function scale(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'scale', S = { mapCm: t.mapCm, mPerCm: t.mPerCm, plankM: t.plankM }, need = skalaNeed(S);
  new Sign(s, m.x0 + 248, gy, `1 cm :\n${t.mPerCm} m`); const mapSign = new Sign(s, m.x0 + 320, gy, `jurang\n${t.mapCm} cm`);
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });   // falling onto the spikes sends the player back (walking over them cost only hearts)
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = skalaCheck(n, S); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); mapSign.set(`${t.mapCm * t.mPerCm} m ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.scaleDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Peta skala', goal: `Di peta, jurang selebar ${t.mapCm} cm. Skala 1 cm : ${t.mPerCm} m. Satu papan = ${t.plankM} m.`, ask: 'Berapa papan cukup untuk merentas jurang?',
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `${t.mapCm} cm × ${t.mPerCm} m = ? m. Bahagi dengan ${t.plankM} m sekeping.`, now: () => `Papan diambil: ${dial.value}` });
}

// The expression bridge (Dunia 3, Fasa A: Ungkapan algebra): the same lever, Bina switch and plank bridge as the scale map, over a spiked gap
// that is (a·x + b) planks wide. One sign gives the gap as an expression, the other gives x: the player works out the value.
function ungkap(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'ungkap', U = { a: t.a, b: t.b, x: t.xv }, need = ungkapNeed(U);
  const e = exprShow(`${t.a === 1 ? '' : t.a}x${t.b > 0 ? '+' + t.b : t.b < 0 ? t.b : ''}`);
  const gapSign = new Sign(s, m.x0 + 248, gy, `jurang\n${e}`); new Sign(s, m.x0 + 320, gy, `x = ${t.xv}`);
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 9, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = ungkapCheck(n, U); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); gapSign.set(`${need} papan ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.ungkapDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Jambatan ungkapan', goal: `Jurang selebar ${e} papan. Di sini, x = ${t.xv}.`, ask: 'Berapa papan cukup untuk merentas jurang?',
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `Ganti x dengan ${t.xv}: ${e.replace(/(\d)x/, `$1 × ${t.xv}`).replace('x', String(t.xv))}.`, now: () => `Papan diambil: ${dial.value}` });
}

// The pattern bridge (Dunia 6, Fasa B: Pola dan jujukan): the same lever, Bina switch and plank bridge, over a spiked gap. The signs
// say how many planks bridges 1, 2 and 3 took (a, a + d, a + 2d); this gap is bridge n, so it takes the nth term.
function pola(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'pola', P = { a: t.a, d: t.d, n: t.nth }, need = polaNeed(P);
  new Sign(s, m.x0 + 248, gy, `${t.a}, ${t.a + t.d},\n${t.a + 2 * t.d} …`); const gapSign = new Sign(s, m.x0 + 320, gy, `jambatan\nke-${t.nth}`);
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 12, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = polaCheck(n, P); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); gapSign.set(`${need} papan ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.polaDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Jambatan pola', goal: `Jambatan 1, 2 dan 3 perlukan ${t.a}, ${t.a + t.d} dan ${t.a + 2 * t.d} papan. Jurang ini jambatan ke-${t.nth}.`, ask: 'Berapa papan untuk jambatan ini?',
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `Setiap jambatan tambah ${t.d} papan. Teruskan: ${seqShow(t.a, t.d, Math.min(t.nth, 6))}`, now: () => `Papan diambil: ${dial.value}` });
}

// The formula bridge (Dunia 7, Fasa B: Rumus algebra): the same lever, Bina switch and plank bridge, over a spiked gap. One sign gives
// a formula, the other the values known; the gap is as many planks as the unknown (the player makes it the subject of the formula).
function rumus(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'rumus', F = RUMUS[t.f], R0 = { ...t }, need = rumusNeed(R0);
  const [l1, l2] = F.f.split(' = ');
  new Sign(s, m.x0 + 236, gy, `${l1} =\n${l2}`); const known = new Sign(s, m.x0 + 330, gy, F.give(R0), { maxK: 1.6 });
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 12, value: 1, fmt: n => `${F.unk} = ${n}` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = rumusCheck(n, R0); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); known.set(`${F.unk} = ${need} ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.rumusDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Jambatan rumus', goal: `Rumus ${F.f}. Jurang ini ${F.unk} papan lebar. ${F.give(R0).replace('\n', ', ')}.`, ask: `Berapakah ${F.unk}?`,
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `Jadikan ${F.unk} perkara rumus: ${F.how}.`, now: () => `Papan diambil: ${dial.value}` });
}

// The distance bridge (Dunia 8, Fasa B: Koordinat): the same lever, Bina switch and plank bridge, over a spiked gap. Two signs give
// the points A and B; the gap is AB planks wide, so the player works out √(dx² + dy²).
function jarak(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'jarak', J = { ax: t.ax, ay: t.ay, bx: t.bx, by: t.by }, need = jarakNeed(J), pt = (x, y) => `(${x}, ${y})`.replace(/-/g, '−');
  new Sign(s, m.x0 + 248, gy, `A${pt(t.ax, t.ay)}\nB${pt(t.bx, t.by)}`); const gapSign = new Sign(s, m.x0 + 320, gy, 'jurang\n= AB');
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 12, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = jarakCheck(n, J); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); gapSign.set(`AB = ${need} ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.jarakDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Jambatan jarak', goal: `Jurang ini sama panjang dengan AB, A${pt(t.ax, t.ay)} dan B${pt(t.bx, t.by)}. Satu unit, satu papan.`, ask: 'Berapakah jarak AB?',
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `Beza x = ${Math.abs(t.bx - t.ax)}, beza y = ${Math.abs(t.by - t.ay)}. AB = √(beza x² + beza y²)`, now: () => `Papan diambil: ${dial.value}` });
}

// The speed bridge (Dunia 9, Fasa B: Laju dan pecutan): the same lever, Bina switch and plank bridge, over a spiked gap. One sign gives
// the formula, the other the cart's numbers; the gap is the distance it runs (v × t) or its final speed (u + at), one plank a metre.
function laju(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'laju', F = LAJU[t.f], L = { ...t }, need = lajuNeed(L);
  new Sign(s, m.x0 + 236, gy, F.sign); const known = new Sign(s, m.x0 + 330, gy, F.give(L), { maxK: 1.6 });
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 12, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = lajuCheck(n, L); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); known.set(`${F.ask}\n= ${need} ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.lajuDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: 'Jambatan laju', goal: `Jurang ini selebar ${F.ask} troli (1 papan = 1 m). ${F.give(L).replace('\n', ', ')}.`, ask: `Berapakah ${F.ask}?`,
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `Guna ${F.f}.`, now: () => `Papan diambil: ${dial.value}` });
}

// The data bridge (Dunia 10, Fasa B: Statistik dan kebarangkalian): the same lever, Bina switch and plank bridge, over a spiked gap.
// One sign says what the gap is (the range, the missing number of a mean, or the red marbles of a probability), the other the data.
function data(s, t) {
  const g = t.part, m = g.prev, gy = m.y, key = 'data', F = DATA[t.f], D = { ...t }, need = dataNeed(D);
  new Sign(s, m.x0 + 236, gy, dataSign(D, 'rule')); const known = new Sign(s, m.x0 + 330, gy, dataSign(D, 'data'), { maxK: 1.6 });   // the data board grows rather than leave its words floating
  const bridge = new PlankBridge(s, g.x0, g.x1, gy); s.pickups.push(bridge);
  s.waterPits.push({ x0: g.x0, x1: g.x1, wy: () => g.floor - 64 });
  const dial = new Dial(s, m.x0 + 120, gy, { min: 1, max: t.max || 12, value: 1, fmt: n => `${n} papan` });
  label(s, m.x0 + 424, gy - 84, 'Bina', 20);
  const sw = new PulseSwitch(s, m.x0 + 424, gy, x => {
    const n = dial.value, v = dataCheck(n, D); s.registry.set('toast', v.text);
    if (v.ok) { solve(false, v.waste || 0); return; }
    s.miss(key); bridge.fall(n); s.time.delayedCall(RM() ? 900 : 1800, () => x.rearm());
  });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = (q, k = 0) => { bridge.build(q); if (k) bridge.waste(k); dial.disable(); if (q) dial.to(need); known.set(`${need} ✓`); s.solved.add(key); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.dataDial = dial;
  s.missions.push({ key, x0: m.x0, x1: g.x1, title: F.title || 'Jambatan data', goal: F.goal ? `Jurang ini selebar ${F.ask}. ${F.goal(D)}` : `Jurang ini selebar ${F.ask}. ${F.lead || 'Data'}: ${dataSign(D, 'data').replace('\n', ' ')}. ${dataSign(D, 'rule').replace('\n', ' ')}.`, ask: `Berapakah ${F.ask}?`,
    how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: `${typeof F.tip === 'function' ? F.tip(D) : F.tip}.`, now: () => `Papan diambil: ${dial.value}` });
}

// The coin stall (Dunia 4): a toll gate wants `want` gold coins and the stall changes p silver for q gold. The lever counts the silver
// to pay; Tukar pays it. The silver flies into the stall and the gold it buys flies to the gate: the exact amount opens it; too little
// or too much rattles the gate, and silver that does not change into whole gold coins bounces back. Kenney coins and blocks only.
function trade(s, t) {
  const f = t.part, gy = f.y, key = 'trade', T = { rate: t.rate, want: t.want }, need = tradeNeed(T), [p, q] = t.rate;
  new Sign(s, f.x0 + 48, gy, `${p} perak\n= ${q} emas`, { icon: 'coin_silver' });
  const mx = f.x0 + 288, sx = mx + 88;   // the stall: a brick post with a coin block on top; its Tukar switch beside it
  s.add.image(mx, gy, 'tiles', 'bricks_brown').setOrigin(0.5, 1).setScale(R).setDepth(2.2);
  const box = s.add.image(mx, gy - 64, 'tiles', 'block_strong_coin').setOrigin(0.5, 1).setScale(R).setDepth(2.3);
  const toll = new Sign(s, f.x1 - 160, gy, `tol\n${t.want} emas`, { icon: 'coin_gold' });
  const gate = new LockGate(s, f.x1 - 64, gy, 4, 'lock_blue');
  const dial = new Dial(s, f.x0 + 184, gy, { min: 0, max: t.max, value: 0, fmt: n => `${n} perak` });
  label(s, sx, gy - 84, 'Tukar', 20);
  const fly = (frame, x0, y0, x1, y1, i, done) => {
    const c = s.add.image(x0, y0, 'tiles', frame).setScale(R * 0.6).setDepth(7);
    s.tweens.add({ targets: c, x: x1, y: y1, duration: 420, delay: i * 70, ease: 'Quad.easeInOut', onComplete: () => { c.destroy(); done && done(); } });
  };
  let busy = false;
  const sw = new PulseSwitch(s, sx, gy, x => {
    if (busy) return; busy = true;
    const n = dial.value, v = tradeCheck(n, T), gold = Math.max(0, v.gold || 0);
    const after = () => {
      s.registry.set('toast', v.text); busy = false;
      if (v.ok) { solve(false); return; }
      s.miss(key); gate.shake(); s.time.delayedCall(RM() ? 600 : 900, () => x.rearm());
    };
    if (RM() || !n) { after(); return; }
    const k = Math.min(n, 10);
    for (let i = 0; i < k; i++) fly('coin_silver', f.x0 + 184, gy - 60, mx, gy - 100, i, i === k - 1 ? () => {
      box.setFrame('block_strong_coin_active'); s.sfx('coin', 0.5); s.time.delayedCall(250, () => box.setFrame('block_strong_coin'));
      if (!Number.isInteger(n * q / p)) { for (let j = 0; j < k; j++) fly('coin_silver', mx, gy - 100, f.x0 + 184, gy - 40, j, j === k - 1 ? after : null); return; }
      const g = Math.min(gold, 10); if (!g) { after(); return; }
      for (let j = 0; j < g; j++) fly('coin_gold', mx, gy - 100, gate.x + 32, gy - 120, j, j === g - 1 ? after : null);
    } : null);
  }).paint('blue');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q2 => { dial.disable(); dial.to(need); toll.set(`${t.want} emas ✓`); gate.open(q2); s.solved.add(key); if (!q2) s.sfx('magic', 0.6); };
  s.solve[key] = solve; s.switches[key] = sw; s.dials.push(dial.lever); s.tradeDial = dial;
  s.missions.push({ key, x0: f.x0, x1: f.x1, title: 'Kedai tukar', goal: `Pintu tol minta ${t.want} syiling emas. Kadar tukar: ${p} perak = ${q} emas.`, ask: 'Berapa syiling perak perlu ditukar?',
    how: 'Ketik tuas: kira syiling perak · ketik suis Tukar', hint: `${q} emas perlu ${p} perak. ${t.want} emas = ${t.want / q} kali ${q} emas.`, now: () => `Bayar: ${dial.value} perak` });
}

// The locksmith (Dunia 5): a key with x teeth costs ax + b coins; the gate says how many teeth its key needs. The lever counts the
// coins, Bayar pays: only the exact price opens the gate (too little or too much rattles it). As Zone 5 of the long map, with this
// level's own price.
function key(s, t) {
  const f = t.part, gy = f.y, k = 'key', K = { perTooth: t.perTooth, fee: t.fee, teeth: t.teeth, exact: true }, price = keyPrice(K);
  new Sign(s, f.x0 + 136, gy, keyExpr(K).replace(/ /g, ''));
  const gate = new LockGate(s, f.x1 - 96, gy, 3, 'lock_yellow');
  const stall = new KeyStall(s, gate.x - 48, gy);   // the locksmith's counter beside the gate: the key waits on it
  label(s, gate.x + 32, gy - 3 * 64 - 22, `kunci: x = ${t.teeth} gigi`, 18, 2.5);
  const dial = new Dial(s, f.x0 + 232, gy, { min: 0, max: t.max, value: 0, fmt: n => `${n} syiling` });
  label(s, f.x0 + 368, gy - 84, 'Bayar', 20);
  const sw = new PulseSwitch(s, f.x0 + 368, gy, x => {
    const v = keyCheck(dial.value, K); s.registry.set('toast', v.text); stall.pay(f.x0 + 232, gy - 60, dial.value);
    if (v.ok) { solve(false); return; }
    s.miss(k); gate.shake(); s.time.delayedCall(RM() ? 600 : 1200, () => x.rearm());
  }).paint('yellow');
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  const solve = q => { stall.sell(gate.x + 32, gy - 110, q); gate.open(q); dial.disable(); dial.to(price); s.solved.add(k); };
  s.solve[k] = solve; s.switches[k] = sw; s.dials.push(dial.lever); s.keyDial = dial;
  s.missions.push({ key: k, x0: f.x0, x1: f.x1, title: 'Tukang kunci', goal: `Harga kunci = ${keyExpr(K)} syiling, x = bilangan gigi. Pintu perlu ${t.teeth} gigi.`, ask: 'Berapa syiling perlu dibayar?',
    how: 'Ketik tuas: tambah syiling · ketik suis Bayar', hint: `Ganti x = ${t.teeth}: ${t.perTooth} × ${t.teeth} + ${t.fee} = ?`, now: () => `Bayaran: ${dial.value} syiling` });
}

// The balance (Dunia 5): x + left = right on a seesaw; tap a weight (or hit a side) to take it off, the beam tilts with the real masses,
// the ↺ switch puts every weight back. When x stands alone and the beam is level, the drawbridge over the moat comes down.
// As Zone 5 of the long map, with this level's own numbers.
function balance(s, t) {
  const bl = t.part, mt = bl.next, gy = bl.y, k = 'balance';
  const B = new Balance(s, bl.x0 + 224, gy, { X: t.X, left: t.left, right: t.right, onSolve: () => s.solve[k](false), say: x => s.registry.set('toast', x) }); s.pickups.push(B);
  const bridge = new DrawBridge(s, mt.x0, mt.x1, gy); s.pickups.push(bridge);
  for (let i = 1; i <= 5; i++) s.tile(mt.x1, gy - i * 64, i === 5 ? 'terrain_stone_vertical_top' : 'terrain_stone_vertical_middle', 2.1);   // the gatehouse post the raised bridge stands against
  const sw = new PulseSwitch(s, bl.x1 - 32, gy, x => { s.miss(k); B.reset(); s.time.delayedCall(RM() ? 300 : 700, () => x.rearm()); });
  tap(sw.spr, () => sw.hit(1, 0, 'tap'));
  label(s, bl.x1 - 32, gy - 84, '↺', 26);
  s.solve[k] = q => { B.settle(q); bridge.lower(q); if (!q) s.registry.set('toast', `x + ${t.left} − ${t.left} = ${t.right} − ${t.left}, jadi x = ${t.X}`); s.solved.add(k); };
  s.switches[k] = sw; s.balance = B;
  s.missions.push({ key: k, x0: bl.x0, x1: bl.x1, x2: mt.x1, title: 'Neraca', goal: `Neraca seimbang: x + ${t.left} = ${t.right}. Angkat pemberat, tetapi neraca mesti kekal seimbang.`, ask: 'Berapa berat kotak x?',
    how: 'Ketik pemberat untuk angkat · suis ↺ letak semula', hint: 'Angkat 1 dari kiri DAN 1 dari kanan setiap kali.', now: () => B.eq.text.replace(/\s+/g, ' ') });
}
