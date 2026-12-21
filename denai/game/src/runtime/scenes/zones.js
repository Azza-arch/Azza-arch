// Phase 4 (M2 + M6), rebuilt in Phase 4b: the five-zone map from the design proposal, with maths mechanics in the world.
// It reuses the whole Lost Grove scene (player, camera, pause clock, HUD, Guardian, save) and replaces only the map.
// Phase 4b rules (from the owner's review of Phase 4):
//  A Kenney tiles only, always at their own size: no drawn shapes, no stretched or squashed tiles. Numbers are short Baloo text on
//    Kenney signs (the Kenney digits have no minus sign or colon);
//  B one continuous ground: every width is a whole number of 64 px tiles, same-height ground is one run, a wall edge stops where the
//    lower neighbour's ground starts (no outline line inside the ground), dry pits use the zone's own set, zones meet at a step;
//  C Kenney Sample style: floating platforms, a ladder, hanging platforms on whole chain tiles anchored to a ledge, four beats per zone
//    (meet the idea, use it, a surprise, a test);
//  D proposal items: ladder (Zone 1), scale map (Zone 4), key price 3x + 2 (Zone 5);
//  E one idea per place: things the player touches stand at least 2 tiles apart, signs at least 1.5 tiles from them.
// Lost Grove stays available with ?peta=grove (and its own save area).
import { R } from '../../config.js';
import { GroveScene, ZOOM } from './grove.js';
import { UI } from '../ui.js';
import { GroveStalker, SporeCaster, HollowBeast } from '../../world/grove/enemies.js';
import { Gem, Checkpoint, ExitDoor } from '../../world/grove/pickups.js';
import { PulseSwitch, RootGate } from '../../world/grove/puzzle.js';
import { Spikes, TimedSpikes } from '../../world/grove/hazards.js';
import { GroveGuardian } from '../../world/grove/guardian.js';
import { LIFT, liftMove, fmtInt, SAW, sawLine, sawCut, KSTK, kstkCheck, SKALA, skalaCheck, tradeCheck, tradeNeed, KEY, keyCheck } from '../../world/zones/rules.js';
import { Sign, Lever, Spring, Ladder, LockGate, WaterGauge, HangPlatform, ChasmClock, MineLift, KeyStall, PlankBridge, Balance, DrawBridge, Dial, tap, label } from '../../world/zones/mechanics.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';
import { update as duniaUpdate, reach as duniaReach, finishAll as duniaFinishAll, load as duniaLoad, finishLevel, levelStarsOf } from '../../learn/dunia.js';
import { levelOf, levelLayout, levelStars, worldOf, levelCount } from '../../world/levels/index.js';
import { populateLevel, dressLevel } from './level-build.js';
import { playIntro, farTower } from '../cerita/intro.js';
import { load as ceritaLoad, auto as ceritaAuto, asked as ceritaAsked } from '../../learn/cerita.js';
import { count as harian, onFinish as harianToast } from '../../learn/harian.js';

const W0 = 960;
import { Y, BOTTOM, TILE, ZONE_SPEC, layout, LAY, ZLV, ZZONES, PUZZLES, PROPS } from '../../world/zones/layout.js';
export { Y, ZONE_SPEC, layout, ZLV, ZZONES, PUZZLES };

// World questions: concrete stories from the proposal's maths-to-life table. They are not from the reviewed packs, so they are not
// recorded as mastery evidence (Ask.onResult only records pack items). The bridge uses the pack's own FSTB 12 and 18 item.
export const WORLD_ITEMS = {
  fstb: { id: 'DUNIA-FSTB', type: 'choose', q: 'Papan 12 m dan 18 m dipotong sama panjang, sepanjang yang boleh, tanpa baki. Berapa panjang setiap papan (m)?', options: ['3', '2', '6', '36'], answer: '6',
    hints: ['Senaraikan faktor 12 dan faktor 18.', 'Pilih faktor sepunya yang terbesar (FSTB).'], why: 'Faktor 12: 1, 2, 3, 4, 6, 12. Faktor 18: 1, 2, 3, 6, 9, 18. FSTB ialah 6, jadi 2 + 3 = 5 papan 6 m.' },
  kstk: { id: 'DUNIA-KSTK', type: 'choose', q: 'Platform A turun setiap 4 saat. Platform B turun setiap 6 saat. Kedua-duanya baru turun serentak. Selepas berapa saat mereka turun serentak lagi?', options: ['10', '12', '24', '2'], answer: '12',
    hints: ['Senaraikan gandaan 4 dan gandaan 6.', 'Cari gandaan sepunya yang paling kecil (GSTK).'], why: 'Gandaan 4: 4, 8, 12, 16. Gandaan 6: 6, 12, 18. GSTK ialah 12, jadi setiap 12 saat.' },
  scale: { id: 'DUNIA-SKALA', type: 'choose', q: 'Peta pasar berskala 1 cm : 2 m. Pada peta, jurang itu selebar 2 cm. Berapa meter lebar jurang sebenar?', options: ['4', '1', '2', '6'], answer: '4',
    hints: ['1 cm pada peta ialah 2 m sebenar.', 'Darab 2 cm dengan 2 m.'], why: '2 × 2 m = 4 m. Jadi jambatan perlu 4 papan selebar 1 m.' },
  ratio: { id: 'DUNIA-NISBAH', type: 'choose', q: 'Di gerai tukar, 1 syiling perak = 4 syiling emas. Pintu tol minta 12 syiling emas. Berapa syiling perak perlu ditukar?', options: ['4', '12', '3', '48'], answer: '3',
    hints: ['Perak : emas = 1 : 4.', '12 emas ialah 3 kali 4 emas, jadi darab 1 perak dengan 3.'], why: '1 : 4 = 3 : 12. Jadi 3 syiling perak.' },
  key: { id: 'DUNIA-HARGA', type: 'choose', q: 'Harga kunci pintu takhta ialah (3x + 2) syiling. Jika x = 4, berapakah harga kunci itu?', options: ['14', '12', '9', '34'], answer: '14',
    hints: ['Gantikan x dengan 4.', '3 × 4 = 12, kemudian tambah 2.'], why: '3(4) + 2 = 12 + 2 = 14 syiling.' },
  balance: { id: 'DUNIA-NERACA', type: 'choose', q: 'Neraca seimbang: x + 3 = 8. Berapakah nilai x?', options: ['11', '5', '3', '8'], answer: '5',
    hints: ['Ambil 3 dari kedua-dua belah neraca.', 'x = 8 − 3'], why: 'x + 3 − 3 = 8 − 3, jadi x = 5. Semak: 5 + 3 = 8.' },
};

export class ZonesScene extends GroveScene {
  get mapKey() { return 'denai'; }
  // Fasa 3: level mode (data.world = 0..4, data.level = 1..8): one short level of a world (world/levels/) instead of the long map.
  get L() { return this.level ? this.LV : ZLV; }
  get zoneList() { return this.level ? [[0, this.level.name, this.W.color]] : ZZONES; }
  get zoneWord() { return 'Zon'; }
  zoneLabel(i) { return this.level ? `Dunia ${this.world + 1} · Tahap ${this.level.n}` : `Zon ${i + 1}`; }
  get noSave() { return !!this.level; }
  get homeScene() { return this.endingDue() ? 'Penutup' : 'Dunia'; }   // Fasa 2: Keluar goes back to the Dunia meadow (DENAI lore: the ending first, once)
  // DENAI lore, scene 5: TERITIP MENARA beaten (Dunia 13 Tahap 8 finished with its boss) and the ending not yet seen; tests: ?cerita=…
  endingDue() { return !!(this.level && this.world === 12 && this.level.n === levelCount(12) && this.registry.get('complete') && this.solved && this.solved.has('bos') && !ceritaLoad().seen.penutup && (ceritaAuto() || ceritaAsked())); }
  homeData() {
    if (this.endingDue()) return { next: 'Title' };   // the worlds done before this run (Dunia cheers the ones finished now); a level or the room's long map goes back to the room
    if (this.level) return { room: this.world, level: this.level.n };
    return Number.isInteger(this.fromRoom) ? { room: this.fromRoom, full: true } : { before: this.before || [] };
  }
  restartData() { return this.level ? { world: this.world, level: this.level.n, fresh: true } : { fresh: true, fromRoom: this.fromRoom }; }
  nextLevel() { if (!this.level || this.level.n >= levelCount(this.world)) return; this.scene.stop('HUD'); this.scene.restart({ world: this.world, level: this.level.n + 1, fresh: true }); }

  create(data) {
    this.world = data && Number.isInteger(data.world) && worldOf(data.world) ? data.world : 0; this.W = worldOf(this.world);
    this.level = data && data.level ? levelOf(this.world, data.level) : null; this.fromRoom = data ? data.fromRoom : null;
    this.cut = this.level && this.world === 0 && this.level.n === 1 && data && /^intro/.test(data.cerita || '') ? 'intro' : null;   // DENAI lore: scene 1 plays in Dunia 1 Tahap 1
    if (this.level) { this.lay = levelLayout(this.world, this.level); this.LV = { w: this.lay.w, G: 412, gemTotal: this.lay.gems, checkpoints: this.lay.cps.map(c => c[0]), spawn: this.lay.spawn }; }
    else this.lay = LAY;
    this.kstkClock = false; this.board3 = null;   // the scene object is reused between runs
    this.before = data && Array.isArray(data.before) ? data.before : duniaLoad().done; this.solved = new Set(); this.wrong = {};
    // Misi harian: a puzzle solved in play counts once (not a question gate, not one restored from a checkpoint as the scene starts)
    { const add = this.solved.add.bind(this.solved); this.solved.add = k => { if (!this.solved.has(k) && !/^soalan/.test(String(k)) && this.t0 && this.time.now - this.t0 > 1500) harian('puzzle'); return add(k); }; }
    harianToast(t => this.time.delayedCall(1600, () => this.registry.set('toast', t))); /* after the puzzle's own feedback toast */ this.events.once('shutdown', () => harianToast(null)); this.registry.set('mission', null); this.events.once('shutdown', () => this.registry.set('mission', null)); this.t0 = 0; super.create(data); this.t0 = this.time.now;
    this.farTowerAt = null; this.farTowerObj = null; if (this.level && this.world === 0 && this.level.n === 1) farTower(this);   // DENAI lore: Menara Trigo, small on the horizon
    if (this.cut) playIntro(this, { replay: data.cerita === 'intro-replay' });
    if (data && data.atBoss && this.worldBoss) { const wb = this.worldBoss; this.player.b.reset(wb.x0 + 300, wb.gy - 60); }   // ?bos=N (test hosts only): start at the boss arena
  }

  buildWorld() {
    const S = this.solids = this.physics.add.staticGroup(), { parts, runs } = this.lay;
    this.backdrop();
    const tile = (x, y, f, d = 1) => this.add.image(x - 0.64, y - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02).setDepth(d);
    const deco = (x, y, f, d = 2) => this.add.image(x, y, 'tiles', f).setOrigin(0.5, 1).setScale(R).setDepth(d);
    const block = (x, y, w, h) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false); this.physics.add.existing(r, true); S.add(r); return r; };
    this.tile = tile; this.deco = deco; this.block = block;
    // How far down a side wall shows its outline: to the neighbour's ground (a lower step), to a dry pit's floor, or to the bottom (water).
    const edgeTo = (y, n) => !n ? null : n.kind === 's' ? (n.y > y ? n.y : null) : n.kind === 'dry' ? n.floor : BOTTOM;
    const ground = (x0, x1, y, set, eL, eR, d = 1) => {   // one run of whole tiles; eL / eR: wall depth on that side, or null when closed
      // V1 (R1): the plain body is ONE repeating texture (no overlapping tiles, so no stripes or seams); only the top row and the
      // outlined wall columns are single tiles, drawn over the body with the usual 1-px overlap.
      const T = 'terrain_' + set + '_block_';
      const fill = this.add.tileSprite(x0, y + 32, (x1 - x0) / R, (BOTTOM + TILE - y - 32) / R, 'tiles', T + 'center').setOrigin(0).setScale(R).setDepth(d - 0.01); fill.tilePositionY = 32 / R;   // starts half a tile down (below the rounded corners), pattern on the tile grid
      const ta = eL != null ? x0 + TILE : x0, tb = eR != null ? x1 - TILE : x1; if (tb > ta) this.add.tileSprite(ta, y, (tb - ta) / R, (TILE - 2) / R, 'tiles', T + 'top').setOrigin(0).setScale(R).setDepth(d);
      // wall tiles: outer edge and top exact (their outline meets the strip's), the usual 1.02 overlap inward and downward to hide filtering seams
      const edge = (x, yy, f, ox) => this.add.image(x, yy, 'tiles', f).setOrigin(ox, 0).setScale(R * 1.02).setDepth(d + 0.001);
      if (eL != null) { edge(x0, y, T + 'top_left', 0); for (let yy = y + TILE; yy < eL && yy < BOTTOM; yy += TILE) edge(x0, yy, T + 'left', 0); }
      if (eR != null) { edge(x1, y, T + 'top_right', 1); for (let yy = y + TILE; yy < eR && yy < BOTTOM; yy += TILE) edge(x1, yy, T + 'right', 1); }
      block(x0, y, x1 - x0, BOTTOM + 200 - y);
    };
    runs.forEach(r => ground(r.x0, r.x1, r.y, r.set, r.x0 > 0 ? edgeTo(r.y, r.prev) : null, r.x1 < this.lay.w ? edgeTo(r.y, r.next) : null));
    block(-64, -900, 64, 1800); block(this.lay.w, -900, 64, 1800);   // end walls
    // gaps: water (water a quarter tile below the lower bank) or a dry pit (floor 1.5 tiles down in the zone's own set, spikes on it)
    this.water = []; this.pits = []; this.waterPits = [];
    parts.filter(p => p.kind !== 's').forEach(p => {
      const w = p.x1 - p.x0;
      if (p.kind === 'dry') { ground(p.x0, p.x1, p.floor, p.set, null, null, 0.8); p.spikes = { x: p.x0, y: p.floor, n: w / TILE }; return; }
      if (p.kind === 'pool') return;   // the Zone 1 gauge draws its own water (its level moves)
      this.water.push(this.add.tileSprite(p.x0, p.wy, w / R, 64 / R, 'tiles', 'water_top').setOrigin(0).setScale(R).setDepth(0.5));
      this.add.tileSprite(p.x0, p.wy + 63, w / R, (BOTTOM - p.wy) / R, 'tiles', 'water').setOrigin(0).setScale(R).setDepth(0.5);
      this.waterPits.push({ x0: p.x0, x1: p.x1, wy: () => p.wy }); this.pits.push([p.x0, p.x1, p.wy]);
    });
    this.time.addEvent({ delay: 420, loop: true, callback: () => { this.waterT = !this.waterT; this.water.forEach(w => w.setFrame(this.waterT ? 'water_top_low' : 'water_top')); } });
    if (!RM()) {
      this.fish = 0; this.time.addEvent({ delay: 2600, loop: true, callback: () => this.jumpFish() });
    }
    if (this.level) { dressLevel(this); return; }
    // two-tile step in Zone 2: a Kenney crate (one tile), so the climb is two ordinary jumps
    const cr = this.lay.id.crate; tile(cr.x1 - 64, cr.y - 64, 'block_planks', 1.2); block(cr.x1 - 64, cr.y - 64, 64, 64);
    this.landmarks();
    this.dress();
  }

  // A floating platform of Kenney "horizontal" tiles (left, middle..., right) with a thin body under its walking surface.
  ledge(x, y, n, set, { body = true, d = 2 } = {}) {
    for (let i = 0; i < n; i++) this.tile(x + i * TILE, y, (n === 1 ? 'terrain_' + set + '_cloud' : 'terrain_' + set + '_horizontal_' + (i === 0 ? 'left' : i === n - 1 ? 'right' : 'middle')), d);
    if (body) this.block(x, y + 8, n * TILE, 40);
  }

  // V2 (L7): the canopy beam. A stone beam over the chasm on two stone posts (one per bank); the platforms' chains hang from it.
  canopyBeam(ch, ay) {
    const n = (ch.x1 - ch.x0) / TILE + 2, x0 = ch.x0 - TILE;
    // One stone gate built as a single block (Kenney's 9-slice stone block), so no outline runs between the beam and a post:
    // a two-row beam (its top row one tile above the beam line) whose end tiles carry only the outer edge, and posts of
    // vertical tiles under those ends. Nothing is turned on its side; all of it sits behind the ground (depth 1).
    const k = i => i === 0 ? 'left' : i === n - 1 ? 'right' : '';
    for (let i = 0; i < n; i++) {
      this.tile(x0 + i * TILE, ay - TILE, 'terrain_stone_block_top' + (k(i) ? '_' + k(i) : ''), 0.96);
      this.tile(x0 + i * TILE, ay, 'terrain_stone_block_' + (k(i) || 'bottom'), 0.96);
    }
    [[x0, ch.prev.y], [ch.x1, ch.next.y]].forEach(([x, gy]) => {
      for (let y = ay + TILE; y < gy; y += TILE) this.tile(x, y, 'terrain_stone_vertical_middle', 0.96);
    });
  }

  // One landmark per zone, built from Kenney tiles only.
  landmarks() {
    const { id, cx, gy } = this.lay, tile = this.tile, deco = this.deco, M = this.marks = {};
    // Zone 1: lookout. A floating grass platform three tiles up, reached by a ladder; a flag and a gem on top.
    const t = id.tree; this.ledge(t.x0 + 192, Y(6), 3, 'grass');
    this.ladder = new Ladder(this, t.x0 + 160, Y(6) - 64, Y(3));
    deco(t.x0 + 352, Y(6) + 8, 'flag_green_a', 1.9); M.lookout = { x: t.x0 + 288, y: Y(6) };
    // Zone 2: the river crossing. Overhanging dirt lips on both banks (the planks come with the FSTB answer).
    const rv = id.river;   // V2 (L6): no overhang lips (they drew a stray curve on both banks)
    M.bridge = { x: (rv.x0 + rv.x1) / 2, y: rv.bank };
    // Zone 3: the canopy. Each hanging platform's ledge, plus a high grass cloud island over the far bank.
    const h = id.house; ['cloud_left', 'cloud_middle', 'cloud_right'].forEach((k, i) => tile(h.x0 + 64 + i * 64, Y(9), 'terrain_grass_' + k, 0.9));
    deco(h.x0 + 128, Y(9) + 4, 'bush', 0.9); M.canopy = { x: h.x0 + 128, y: Y(9) };
    // Zone 4: a market stall of Kenney bricks with a window, a door and a plank roof.
    const m = id.market, sx = m.x0 + 16;
    [0, 1, 2].forEach(i => { tile(sx + i * 64, m.y - 64, i === 1 ? 'door_closed' : 'bricks_brown', 0.9); tile(sx + i * 64, m.y - 128, i === 1 ? 'window' : 'bricks_brown', 0.9); });
    [0, 1, 2].forEach(i => tile(sx + i * 64, m.y - 192, 'block_planks', 0.95)); tile(sx + 64, m.y - 128, 'bricks_brown', 0.89);
    M.stall = { x: sx + 96, y: m.y - 192 };
    // Zone 5: throne arch before the Guardian (two stone pillars and a lintel; the Guardian is the throne's keeper)
    this.arch = [];
    const arch = (x, d = 2) => { for (let i = 0; i < 5; i++) this.arch.push(deco(x + 32, gy - i * 64, 'terrain_stone_vertical_middle', d)); };
    arch(cx - 1010, 22); arch(cx - 810); ['left', 'middle', 'middle', 'middle', 'right'].forEach((k, i) => this.arch.push(tile(cx - 1038 + i * 64, gy - 6 * 64, 'terrain_stone_horizontal_' + k, 2)));
    M.arch = { x: cx - 910, y: gy - 384 };
    this.block(cx - 95, -900, 40, 900 + gy);   // arena back wall: the Guardian stands behind it, as in the Grove
  }

  // Decoration in small clusters (3 pieces, one idea each) with plain ground between, never next to something the player must touch.
  dress() {
    const { cx } = this.lay, deco = this.deco;
    const sets = PROPS;   // one ground type per world, only its own props
    const clusters = [['start', 200, 3], ['pond2', 30, 2], ['z2', 190, 2], ['z2end', 60, 3], ['z3', 130, 2], ['z3end', 40, 3], ['z4', 196, 2]];
    let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    clusters.forEach(([k, off, n]) => { const p = this.lay.id[k], f = sets[p.set]; for (let i = 0; i < n; i++) deco(p.x0 + off + i * 34 + rr() * 6, p.y, f[i % f.length]).setFlipX(rr() > 0.5); });
    [40, 104].forEach(x => deco(x, Y(1), 'fence'));
    deco(160, Y(1), 'sign_right');
    this.torches = [cx - 720].map(x => deco(x, Y(4), 'torch_on_a'));   // V2 (L19): one torch past the throne arch, clear of the checkpoint and the gatehouse
    this.time.addEvent({ delay: 200, loop: true, callback: () => this.torches.forEach(t => t.setFrame(t.frame.name === 'torch_on_a' ? 'torch_on_b' : 'torch_on_a')) });
  }

  populate() {
    if (this.level) { populateLevel(this); return; }
    const { id, cx, gy } = this.lay, E = this.enemies, P = this.pickups;
    this.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(this))); this.fill.setPosition(-480, 448).setSize(W0 + 960, 2400);
    this.bands[1].imgs.forEach(im => im.setTexture('background_fade_trees')); this.fill.setFillStyle(0xc3e3ff);   // a level of another world may have changed the far band
    // enemies: one per zone, on ground with no puzzle on it
    E.push(new GroveStalker(this, id.spring.x0 + 120, Y(1), id.spring.x0 + 40, id.spring.x0 + 190));
    E.push(new SporeCaster(this, id.z2.x0 + 140, Y(4), id.z2.x0 + 110, id.z2.x0 + 180));
    E.push(new HollowBeast(this, id.z3.x0 + 110, Y(4), id.z3.x0 + 60, id.z3.x0 + 150));   // V2 (L9): not where the player lands from the hanging platform
    E.push(new GroveStalker(this, id.z4.x0 + 170, Y(3), id.z4.x0 + 130, id.z4.x0 + 225));
    if (Hooks.perfEnemies) E.push(...Hooks.perfEnemies(this));
    this.targets = [...E];
    // hazards: spikes on the floor of the three dry pits, one on the Zone 2 bank, timed spikes on the Zone 4 high step
    this.hazards = this.lay.parts.filter(p => p.spikes).map(p => new Spikes(this, p.spikes.x, p.spikes.y, p.spikes.n));
    this.hazards.push(new Spikes(this, id.crate.x0 + 64, Y(3), 1), new TimedSpikes(this, id.z4end.x0 + 64, Y(4), 0));
    // gems in arcs along the jump they point to (3 per zone), and one on the Zone 1 lookout
    const arc = (xa, ya, xb, yb, apex = 90) => [0.25, 0.5, 0.75].map(u => [xa + (xb - xa) * u, ya + (yb - ya) * u - 4 * apex * u * (1 - u) - 40]);
    const d1 = id.dry1, d2 = id.dry2;
    this.gems = [
      ...arc(d1.x0 - 40, Y(1), d1.x1 + 40, Y(1)),
      ...arc(id.crate.x1 - 150, Y(3), id.crate.x1 - 32, Y(5), 70),
      ...arc(id.house.x1 - 60, Y(5), id.z3end.x0 + 110, Y(4), 50),
      ...arc(d2.x0 - 40, Y(3), d2.x1 + 40, Y(3), 100),
      ...arc(id.z4end.x1 - 70, Y(4), id.z5.x0 + 110, Y(3), 60),
      [this.marks.lookout.x, Y(6) - 40],
    ].map(([x, y]) => new Gem(this, x, y));
    P.push(...this.gems);
    this.cps = this.lay.cps.map(([x, y]) => new Checkpoint(this, x, y)); P.push(...this.cps);
    P.push(this.ladder);
    this.mechanics();
    // Guardian arena: the boss gate stays open (the drawbridge is this map's way in); the Guardian closes it behind the player
    this.bossGate = new RootGate(this, cx - 942, gy, 128, 320, 2, 'stone'); this.bossGate.open(true);
    this.boss = new GroveGuardian(this, cx, gy, this.bossGate); P.push(this.boss);
    this.exit = new ExitDoor(this, cx - 490, gy, true); P.push(this.exit);
  }

  // M6: the maths mechanics. `solve[name](quiet)` puts each in its finished state (also used when a checkpoint is resumed).
  mechanics() {
    const { id } = this.lay, s = this, P = this.pickups;
    const done = n => { this.solved.add(n); };
    this.solve = {};
    // Zone 1a: the mine lift (integers), worked in the world. A headframe of Kenney tiles (MineLift) with a ledge for each floor 0 to −6;
    // the crate car starts at 0 and the key lies on the ledge at −4. Two levers: ▼ 3 and ▲ 2. Each hit moves the lift at once; when it stops on −4 the key comes up and the gate opens.
    const gt = id.gate;
    this.gate1 = new LockGate(this, gt.x0 + 256, Y(1), 4, 'lock_red');   // V2 (L1): one gate style, a column of lock blocks
    this.floor = LIFT.start;
    this.lift = new MineLift(this, gt.x0 + 96, Y(1), LIFT, { fmt: f => (f ? fmtInt(f) : '0') });   // the headframe stands between the two levers
    const showFloor = () => this.lift.show(this.floor);
    const move = d => { if (this.solved.has('gate1')) return; const v = liftMove(this.floor, d); this.liftMoves = (this.liftMoves || 0) + 1; this.registry.set('toast', v.text); if (v.floor === this.floor) { this.gate1.shake(); return; } this.floor = v.floor; showFloor(); if (v.ok) this.solve.gate1(); };
    this.liftLevers = [new Lever(this, gt.x0 + 32, Y(1), '▼ 3', () => move(LIFT.down)), new Lever(this, gt.x0 + 160, Y(1), '▲ 2', () => move(LIFT.up))];
    this.solve.gate1 = q => {
      this.floor = LIFT.key; this.lift.show(LIFT.key, q); this.liftLevers.forEach(l => l.disable());
      this.lift.takeKey(this.gate1.x + 32, Y(1) - 140, q, () => this.gate1.open(q));
      if (!q) this.registry.set('toast', `Tingkat −4: kunci diambil!`);
      done('gate1');
    };
    // Zone 1b: the river gauge. Start at −6 m; levers +2 and −3; the raft is level with the banks at 0 m. The sign shows the level.
    const lv = id.levers, pool = id.pool;
    this.gauge = new WaterGauge(this, pool.x0, pool.x1, Y(2), -6, L => this.onLevel(L)); P.push(this.gauge);
    this.waterPits.push({ x0: pool.x0, x1: pool.x1, wy: () => this.gauge.top });   // no fish here: the level moves
    this.board1 = new Sign(this, lv.x0 + 296, Y(2), this.levelText(-6));
    this.levers = [new Lever(this, lv.x0 + 168, Y(2), '+2', () => this.gauge.add(2)), new Lever(this, lv.x0 + 424, Y(2), '−3', () => this.gauge.add(-3))];
    this.solve.pool = q => { this.gauge.L = 0; this.gauge.solved = true; if (q) this.gauge.snap(); this.levers.forEach(l => l.disable()); this.board1.set('0 m ✓'); if (!q) { s.sfx('magic', 0.6); s.registry.set('toast', 'Paras 0 m: rakit sama tinggi dengan tebing'); } done('pool'); };
    this.spring = new Spring(this, id.spring.x1 - 40, Y(1)); P.push(this.spring);
    // Zone 2: FSTB bridge. Two piles of Kenney log tiles (12 m and 18 m); the pack's own item "FSTB bagi 12 dan 18" (recorded).
    const rv = id.river, logs = id.logs;
    [[logs.x0 + 40, '12 m', 2], [logs.x0 + 112, '18 m', 3]].forEach(([x, t, n]) => { for (let i = 0; i < n; i++) this.tile(x - 32, Y(3) - 26 - i * 22, 'bridge_logs', 1.5 + i * 0.01); });   // the lines above say which log is which   // V2 (L5): a stacked pile on the ground
    this.bridge = new PlankBridge(this, rv.x0, rv.x1, Y(3), { piers: true }); P.push(this.bridge);
    // Worked in the world: the lever sets the plank length; above the logs, each log shows what it would turn into
    // ("12 m = 4 + 4 + 4 ✓", "18 m = 4 + 4 + 4 + 4 + baki 2 ✗"). The switch cuts. The river has a post under every plank joint: only
    // the longest length with nothing left over (the FSTB, 6 m) reaches post to post; shorter planks fall in (rules.js sawCut).
    const lines = SAW.logs.map((len, i) => label(this, logs.x0 + 110, Y(3) - 128 + i * 24, '', 18, 2.5));
    const showCut = L => SAW.logs.forEach((len, i) => { const t = sawLine(len, L); lines[i].setText(t).setColor(t.endsWith('✓') ? '#b9f6a0' : '#ffb4a0'); });
    this.sawDial = new Dial(this, logs.x0 + 192, Y(3), { min: 1, max: SAW.max, value: 1, fmt: L => `${L} m`, onChange: showCut }); showCut(1);
    label(this, logs.x0 + 320, Y(3) - 84, 'Potong', 20);
    this.sawTries = 0;
    this.switch2 = new PulseSwitch(this, logs.x0 + 320, Y(3), sw => {
      const L = this.sawDial.value, v = sawCut(L); this.sawTries++; this.registry.set('toast', v.text); this.lastPlan = { key: 'bridge', L, ...v };
      if (!v.ok) { this.miss('bridge'); this.bridge.fall(2); this.time.delayedCall(RM() ? 600 : 1600, () => sw.rearm()); return; }
      this.solve.bridge(); this.sawDial.disable();
      const it = Hooks.items.byId('T1B2-2.1.3-01');   // the pack's own "FSTB 12 and 18" item: cutting at 6 m on the first try counts as evidence
      if (it) try { Ask.onResult && Ask.onResult(it, { ok: !!v.best && this.sawTries === 1, tries: this.sawTries, hints: 0, asked: false }); } catch (e) { console.warn('[denai] recording failed', e); }
    }).paint('green');
    this.solve.bridge = q => { this.bridge.build(q); if (q) { this.sawDial.to(SAW.best); showCut(SAW.best); this.sawDial.disable(); } done('bridge'); };
    // Zone 3: KSTK. Platforms A and B hang raised from the clock gantry over the chasm (out of jump reach, not solid). The lever sets
    // the moment T; the Mula switch runs the gantry clock, which lowers A at every multiple of 4 s and B at every multiple of 6 s
    // (ChasmClock), so the multiples can be watched. Only at a common multiple are both down at T: then they lock down as a bridge.
    // Waiting or jumping does not cross the chasm.
    const ch = id.chasm, top = Y(6), k = id.kstk;
    this.hang = [new HangPlatform(this, ch.x0 + 104, top, top - 228, KSTK.a * 1000, `A · ${KSTK.a} s`), new HangPlatform(this, ch.x0 + 272, top, top - 228, KSTK.b * 1000, `B · ${KSTK.b} s`)]; P.push(...this.hang);
    this.canopyBeam(ch, top - 228);   // V2 (L7): both chains hang from one beam on two stone posts; the clock hangs between them
    this.kstkT = 1;
    this.board3 = new ChasmClock(this, this.hang, (ch.x0 + ch.x1) / 2, top - 228 - 64 - 26, (ok, T) => {
      const v = kstkCheck(T); this.lastPlan = { key: 'kstk', T, ...v };
      if (ok) { this.registry.set('toast', `${v.text} Jambatan terkunci.`); this.kstkDial.disable(); done('kstk'); return; }
      this.registry.set('toast', v.text); this.miss('kstk'); this.time.delayedCall(RM() ? 600 : 1500, () => this.switch3.rearm());
    });
    this.kstkDial = new Dial(this, id.step5.x0 + 96, Y(5), { min: 1, max: KSTK.max, value: 1, fmt: T => `${T} s`, onChange: T => { this.kstkT = T; this.kstkClock = true; this.board3.set(`jam ${T} s`); } });
    label(this, k.x0 + 160, Y(6) - 84, 'Mula', 20);
    this.switch3 = new PulseSwitch(this, k.x0 + 160, Y(6), () => { this.kstkT = this.kstkDial.value; this.board3.run(this.kstkT); }).paint('yellow');
    this.solve.kstk = q => { if (q) { this.kstkT = KSTK.best; this.kstkDial.to(KSTK.best); } this.kstkClock = true; this.board3.finish(); this.board3.set(`${this.kstkT} s ✓`); this.kstkDial.disable(); done('kstk'); };
    // Zone 4a: scale map. The signs show the map's scale and the gap on the map; the answer lays 4 planks of 1 m over the spikes.
    const m = id.market, sc = id.scale;
    // Worked in the world: the map sign gives the gap on the map (2 cm) and the scale; the lever sets how many 1 m planks to take;
    // the switch builds. Too few planks fall into the spikes; too many leave waste on the spikes.
    this.signScale = new Sign(this, m.x0 + 248, Y(3), '1 cm :\n2 m'); this.signMap = new Sign(this, m.x0 + 320, Y(3), 'jurang\n2 cm');
    this.scaleBridge = new PlankBridge(this, sc.x0, sc.x1, Y(3)); P.push(this.scaleBridge);
    this.waterPits.push({ x0: sc.x0, x1: sc.x1, wy: () => sc.floor - 64 });   // falling onto the spikes sends the player back (walking over them cost only hearts)
    this.plankDial = new Dial(this, m.x0 + 120, Y(3), { min: 1, max: SKALA.max, value: 1, fmt: n => `${n} papan` });
    label(this, m.x0 + 424, Y(3) - 84, 'Bina', 20);
    this.switchS = new PulseSwitch(this, m.x0 + 424, Y(3), sw => {
      const n = this.plankDial.value, v = skalaCheck(n); this.registry.set('toast', v.text); this.lastPlan = { key: 'scale', planks: n, ...v };
      if (v.ok) { this.solve.scale(false, v.waste || 0); return; }
      this.miss('scale'); this.scaleBridge.fall(n); this.time.delayedCall(RM() ? 900 : 1800, () => sw.rearm());
    });
    this.solve.scale = (q, k = 0) => { this.scaleBridge.build(q); if (k) this.scaleBridge.waste(k); this.plankDial.disable(); if (q) this.plankDial.to(4); this.signMap.set('4 m ✓'); done('scale'); };
    // Zone 4b: the coin exchange stall of Pasar Lama (ratio). The toll gate wants 12 gold coins; the stall changes 1 silver for 4 gold.
    // The lever counts the silver; Tukar changes it: the silver flies to the stall, the gold flies on to the gate. Only 3 silver
    // (1 : 4 = 3 : 12) pays the toll exactly. Kenney tiles only (brick post, coin block, coins). The puzzle keeps its old save name
    // 'fountain' (saved runs, the Dunia progress and the landing page use it); it replaced the dye fountain in Dec 2026.
    const f = id.fountain, gy = Y(3), TR = { rate: [1, 4], want: 12 }, mx = f.x0 + 272, need = tradeNeed(TR);
    this.signRatio = new Sign(this, f.x0 + 48, gy, '1 perak\n= 4 emas', { icon: 'coin_silver' });
    this.tile(mx - 32, gy - 64, 'bricks_brown', 2.2);
    const box = this.add.image(mx, gy - 64, 'tiles', 'block_strong_coin').setOrigin(0.5, 1).setScale(R).setDepth(2.3);
    this.gate4 = new LockGate(this, f.x1 - 64, gy, 4, 'lock_blue');   // V2 (L13)
    this.toll = label(this, this.gate4.x + 32, gy - 4 * 64 - 22, `tol: ${TR.want} emas`, 18, 2.5);
    this.tradeDial = new Dial(this, f.x0 + 184, gy, { min: 0, max: 9, value: 0, fmt: n => `${n} perak` });
    label(this, f.x0 + 384, gy - 84, 'Tukar', 20);
    const fly = (frame, x0, y0, x1, y1, i, end) => { const c = this.add.image(x0, y0, 'tiles', frame).setScale(R * 0.6).setDepth(7); this.tweens.add({ targets: c, x: x1, y: y1, duration: 420, delay: i * 70, ease: 'Quad.easeInOut', onComplete: () => { c.destroy(); end && end(); } }); };
    this.switch4 = new PulseSwitch(this, f.x0 + 384, gy, sw => {
      const n = this.tradeDial.value, v = tradeCheck(n, TR); this.lastPlan = { key: 'fountain', silver: n, ...v };
      const after = () => { this.registry.set('toast', v.text); if (v.ok) { this.solve.fountain(); return; } this.miss('fountain'); this.gate4.shake(); this.time.delayedCall(RM() ? 600 : 900, () => sw.rearm()); };
      if (RM() || !n) { after(); return; }
      const k = Math.min(n, 9), gold = Math.min(Math.max(0, v.gold || 0), 12);
      for (let i = 0; i < k; i++) fly('coin_silver', f.x0 + 184, gy - 60, mx, gy - 100, i, i === k - 1 ? () => {
        box.setFrame('block_strong_coin_active'); this.sfx('coin', 0.5); this.time.delayedCall(250, () => box.setFrame('block_strong_coin'));
        if (!gold) { after(); return; }
        for (let j = 0; j < gold; j++) fly('coin_gold', mx, gy - 100, this.gate4.x + 32, gy - 120, j, j === gold - 1 ? after : null);
      } : null);
    }).paint('blue');
    this.solve.fountain = q => { this.tradeDial.disable(); this.tradeDial.to(need); this.toll.setText(`tol: ${TR.want} emas ✓`); this.gate4.open(q); if (!q) this.sfx('magic', 0.6); done('fountain'); };
    // Zone 5a: the key. A key with x teeth costs 3x + 2 coins; the lock gate shows it needs a 4-tooth key. The lever counts the coins
    // to pay; the switch pays. Too little: the gate rattles. Exact or more: the gate opens (more gives change back).
    const z5 = id.z5;
    this.signKey = new Sign(this, z5.x0 + 136, Y(3), '3x+2');
    this.keyGate = new LockGate(this, z5.x1 - 96, Y(3), 3, 'lock_yellow');   // V2 (L17): ground on both sides of the gate
    label(this, this.keyGate.x + 64, Y(3) - 3 * 64 - 22, `kunci: x = ${KEY.teeth} gigi`, 18, 2.5).setOrigin(1, 0.5);   // ends over the gate: the Neraca's x + 3 = 8 starts just after it
    this.keyStall = new KeyStall(this, this.keyGate.x - 48, Y(3));   // the locksmith's counter beside the gate: the 4-tooth key waits on it
    this.payDial = new Dial(this, z5.x0 + 232, Y(3), { min: 0, max: KEY.max, value: 0, fmt: n => `${n} syiling` });
    label(this, z5.x0 + 368, Y(3) - 84, 'Bayar', 20);
    this.switchK = new PulseSwitch(this, z5.x0 + 368, Y(3), sw => {
      const n = this.payDial.value, v = keyCheck(n); this.registry.set('toast', v.text); this.lastPlan = { key: 'key', pay: n, ...v }; this.keyStall.pay(z5.x0 + 232, Y(3) - 60, n);
      if (v.ok) { this.solve.key(); return; }
      this.miss('key'); this.keyGate.shake(); this.time.delayedCall(RM() ? 900 : 1800, () => sw.rearm());
    }).paint('yellow');
    this.solve.key = q => { this.keyStall.sell(this.keyGate.x + 32, Y(3) - 110, q); this.keyGate.open(q); this.payDial.disable(); if (q) this.payDial.to(14); done('key'); };
    // Zone 5b: the balance lowers the drawbridge over the moat
    const bl = id.balance, mt = id.moat;
    // worked in the world: tap a weight (or hit a side) to take it off; the switch puts every weight back
    this.balance = new Balance(this, bl.x0 + 224, Y(4), { onSolve: () => this.solve.balance(), say: t => this.registry.set('toast', t) }); P.push(this.balance);
    this.drawbridge = new DrawBridge(this, mt.x0, mt.x1, Y(4)); P.push(this.drawbridge);
    for (let k = 1; k <= 5; k++) this.tile(mt.x1, Y(4) - k * 64, k === 5 ? 'terrain_stone_vertical_top' : 'terrain_stone_vertical_middle', 2.1);   // V2 (L18): the gatehouse post the raised bridge stands against
    this.switch5 = new PulseSwitch(this, bl.x1 - 32, Y(4), sw => { this.miss('balance'); this.balance.reset(); this.time.delayedCall(RM() ? 300 : 700, () => sw.rearm()); });
    label(this, bl.x1 - 32, Y(4) - 84, '↺', 26);
    this.solve.balance = q => { this.balance.settle(q); this.drawbridge.lower(q); if (!q) this.registry.set('toast', `x + 3 − 3 = 8 − 3, jadi x = 5`); done('balance'); };
    this.switches = { bridge: this.switch2, kstk: this.switch3, scale: this.switchS, fountain: this.switch4, key: this.switchK, balance: this.switch5 };
    Object.values(this.switches).forEach(sw => tap(sw.spr, () => sw.hit(1, 0, 'tap')));   // a tap works like a hit
    this.dials = [...this.liftLevers, this.sawDial.lever, this.kstkDial.lever, this.plankDial.lever, this.tradeDial.lever, this.payDial.lever];
    // Mission card (HUD): when the player is at a puzzle, it says what the puzzle wants, how to work it and where the plan stands now.
    // Stars: 3 for the first try, one less for each try that did not work (at least 1), so thinking first pays more than guessing.
    // After two tries that did not work, a hint line appears.
    const B = this.balance, pv = id.pool;
    this.missions = [
      { key: 'gate1', x0: gt.x0 - 32, x1: gt.x1, title: 'Lif lombong', goal: 'Kunci ada di tingkat −4. Lif bermula di tingkat 0.', ask: 'Bagaimana lif boleh berhenti tepat di −4?', how: 'Tuas kiri ▼ turun 3 · tuas kanan ▲ naik 2', hint: '0 − 3 − 3 = −6. Dari −6, naik berapa ke −4?', now: () => `Lif di tingkat ${this.floor ? fmtInt(this.floor) : '0'} · gerakan: ${this.liftMoves || 0}` },
      { key: 'pool', x0: lv.x0, x1: pv.x1, title: 'Paras air', goal: 'Rakit perlu sama tinggi dengan tebing. Air kini −6 m.', ask: 'Bagaimana nak bawa air tepat ke 0 m?', how: 'Tuas kiri: air naik 2 m · tuas kanan: air turun 3 m', now: () => `Paras air: ${this.levelText(this.gauge.L)}` },
      { key: 'bridge', x0: logs.x0, x1: rv.x1, title: 'Jambatan kayu', goal: 'Kayu 12 m dan 18 m dipotong jadi papan yang sama panjang, tanpa sisa.', ask: 'Papan paling panjang berapa meter?', how: 'Ketik tuas: tukar panjang · ketik suis Potong', hint: 'Cari nombor terbesar yang membahagi 12 dan 18 tanpa baki (FSTB).', now: () => `Panjang papan: ${this.sawDial.value} m` },
      { key: 'kstk', x0: id.step5.x0, x1: ch.x1, title: 'Platform gaung', goal: 'Platform A turun setiap 4 s. Platform B turun setiap 6 s.', ask: 'Pada saat ke berapa kedua-duanya turun serentak?', how: 'Ketik tuas: set saat · ketik suis Mula · lihat bila A dan B turun', hint: 'Gandaan 4: 4, 8, 12 … Gandaan 6: 6, 12 … Mana yang sama?', now: () => this.kstkClock ? `Jam: ${this.kstkT} s` : 'Jam belum diset' },
      { key: 'scale', x0: m.x0, x1: sc.x1, title: 'Jambatan papan', goal: 'Di peta, jurang selebar 2 cm. Skala 1 cm : 2 m. Satu papan = 1 m.', ask: 'Berapa papan cukup untuk merentas jurang?', how: 'Ketik tuas: tukar bilangan papan · ketik suis Bina', hint: '2 cm × 2 m = ? m. Satu papan = 1 m.', now: () => `Papan diambil: ${this.plankDial.value}` },
      { key: 'fountain', x0: f.x0, x1: f.x1, title: 'Gerai tukar', goal: 'Pintu tol minta 12 syiling emas. Kadar tukar: 1 perak = 4 emas.', ask: 'Berapa syiling perak perlu ditukar?', how: 'Ketik tuas: kira syiling perak · ketik suis Tukar', hint: '1 perak = 4 emas. 12 emas = 3 kali 4 emas.', now: () => `Bayar: ${this.tradeDial.value} perak` },
      { key: 'key', x0: z5.x0, x1: z5.x1, title: 'Tukang kunci', goal: 'Harga kunci = 3x + 2 syiling, x = bilangan gigi. Pintu perlu 4 gigi.', ask: 'Berapa syiling perlu dibayar?', how: 'Ketik tuas: tambah syiling · ketik suis Bayar', hint: 'Ganti x = 4: 3 × 4 + 2 = ?', now: () => `Bayaran: ${this.payDial.value} syiling` },
      { key: 'balance', x0: bl.x0, x1: bl.x1, x2: mt.x1, title: 'Neraca', goal: 'Angkat pemberat, tetapi neraca mesti kekal seimbang.', ask: 'Berapa berat kotak x?', how: 'Ketik pemberat untuk angkat · suis ↺ letak semula', hint: 'Angkat 1 dari kiri DAN 1 dari kanan setiap kali.', now: () => B.eq.text.replace(/\s+/g, ' ') },
    ];
    this.missionKey = '';
  }

  // No lonjak (air recoil) inside an unsolved puzzle's area: its mission range, to x2 when the obstacle lies past it, plus one tile.
  // Without this, one shot down in the air carried the player over the chasm, the river or a lock gate without the answer.
  noFly() {
    if (!this.missions || !this.player) return false; const x = this.player.b.center.x;
    const on = this.missions.some(m => !this.solved.has(m.key) && x >= m.x0 - 64 && x <= Math.max(m.x1, m.x2 || 0) + 64);
    if (on && this.player.b && !(this.player.b.blocked.down || this.player.b.touching.down) && this.time.now - (this.noFlyTold || -1e9) > 5000 && this.player.input && this.player.input().down) {
      this.noFlyTold = this.time.now; this.registry.set('toast', 'Lonjak tak berfungsi di sini. Selesaikan teka-teki!');
    }
    return on;
  }
  levelText(L) { return (L > 0 ? '+' : L < 0 ? '−' : '') + Math.abs(L) + ' m'; }
  miss(k) { this.wrong[k] = (this.wrong[k] || 0) + 1; }
  missionTick() {
    const x = this.player.b.x, m = this.missions.find(q => x >= q.x0 && x < q.x1);
    const on = m && this.time.now >= (this.zoneCardUntil || 0) && !(m.done ? m.done() : this.solved.has(m.key));   // wait for the zone name card to go
    this.camAimX = m && !(m.done ? m.done() : this.solved.has(m.key)) ? (m.aim != null ? m.aim : (m.x0 + m.x1) / 2) : null;   // the camera frames the whole puzzle, clear of the touch buttons
    this.camAimDY = this.camAimX == null ? null : m.key === 'pool' ? -48 : m.lookY != null ? m.lookY : null;   // Paras air: look down into the pit, so the water and the raft show from the levers; a mission's lookY looks up (the rope cliff)
    const zk = on && m.zoom ? m.zoom : null;   // answer blocks: the camera eases back to 1x so the blocks, their answers and the card all show
    if (zk !== (this.missionZoom || null)) { this.missionZoom = zk; if (!(this.worldBoss && this.worldBoss.engaged && !this.worldBoss.defeated)) this.setZoomK(zk || ZOOM); }
    const d = on ? { color: (ZZONES[this.zoneAt(x)] || [])[2], title: m.title, goal: m.goal, ask: m.ask, how: m.how, now: m.now(), pin: !!m.pin,
      hint: m.hintNow ? m.hintNow() : m.hint && this.wrong[m.key] >= 2 ? 'Petunjuk: ' + m.hint : '' } : null;
    const k = d ? JSON.stringify(d) : ''; if (k !== this.missionKey) { this.missionKey = k; this.registry.set('mission', d); }
  }
  onLevel(L) {
    this.board1.set(this.levelText(L)); this.sfx('disappear', 0.3);
    if (L === 0) this.solve.pool(false);
  }

  updateBossGate() {}   // the drawbridge is the way in; nothing to insert

  mapUpdate(now) {
    const p = this.player;
    if (this.missions) this.missionTick();
    // V1 (R2): the river surface drifts smoothly every frame (12 px/s), not in 50 ms steps
    if (!RM()) { const dt = Math.min(now - (this.waterAt || now), 50); this.waterAt = now; const v = dt * 0.012; this.water.forEach(w => { if (w.tilePositionX !== undefined) w.tilePositionX += v; }); }
    // falling into water: a splash and back to the checkpoint (instead of sinking out of view)
    if (!p.dead) for (const w of this.waterPits) { const cx = p.b.center.x; if (cx > w.x0 && cx < w.x1 && p.b.bottom > w.wy() + 30) { this.fx.dust.explode(8, cx, w.wy() + 8); this.sfx('disappear', 0.5); p.die(true); break; } }
  }

  guardianRestored(boss) {   // as the Grove, with the arena positions of this map
    if (this.restored) return; this.restored = true; const G = this.lay.gy, cx = this.lay.cx; this.registry.set('restored', true);
    boss.core.setTint(0x8fd8ff); boss.halo.setTint(0x8fd8ff).setAlpha(0.5); this.hitstop(160); this.sfx('magic', 0.6);
    this.tweens.add({ targets: boss.body, scaleY: R * 3.0, duration: 900, ease: 'Sine.easeInOut' });
    this.registry.set('toast', 'Penjaga berehat');
    this.time.delayedCall(1400, () => {
      this.registry.set('toast', 'Takhta kembali hidup'); this.cameras.main.flash(500, 255, 240, 170, true);
      boss.decor.forEach(d => d.setTint(0xb8f08a)); boss.body.setTint(0x9bd27a); this.arch.forEach(a => a.setTint(0xd2efb0));
      const frames = [...PROPS.purple, 'grass_purple', 'grass_purple'];   // the throne stands on purple ground: its own props
      for (let x = cx - 840, i = 0; x < cx - 110; x += 47, i++) { const f = this.add.image(x, G, 'tiles', frames[i % 5]).setOrigin(0.5, 1).setScale(0).setDepth(2); this.tweens.add({ targets: f, scale: R, duration: 600, delay: i * 70, ease: 'Back.easeOut' }); }
      this.sfx('magic', 0.7);
    });
    this.time.delayedCall(3000, () => { this.exit.unlock(); this.bossGate.open(true); this.registry.set('toast', 'Laluan terbuka'); this.cameras.main.setBounds(0, this.cfg.top, this.cfg.w, this.cfg.h); this.setZoomK(ZOOM); });
  }

  snapshot() { return { gems: this.gems.map((g, i) => (g.got ? i : -1)).filter(i => i >= 0), solved: [...this.solved] }; }
  resumeAt(cp) {
    const run = cp.run || {}, r = this.registry;
    const lit = sw => { if (!sw || sw.lit) return; sw.lit = true; sw.spr.setFrame(sw.col && sw.col !== 'red' ? `switch_${sw.col}_pressed` : 'switch_green_pressed'); sw.pulse.stop(); sw.glow.setTint(0x7dffb0).setAlpha(0.8); };
    (Array.isArray(run.solved) ? run.solved : []).forEach(n => { if (!this.solve[n]) return; this.solve[n](true); lit(this.switches[n]); });
    (Array.isArray(run.gems) ? run.gems : []).forEach(i => { const g = this.gems[i]; if (g && !g.got) { g.got = true; g.spr.destroy(); r.set('gems', (r.get('gems') || 0) + 1); } });
    this.cps.forEach(c => { if (c.x > cp.x || (c.x === cp.x && c.y - 50 !== cp.y)) return; c.on = true; c.spr.destroy(); c.spr = this.add.sprite(c.x, c.y, 'tiles').setOrigin(0.5, 1).setScale(R).setDepth(4).play('flag_on'); });
  }

  showZone(i) { super.showZone(i); if (!this.level) duniaUpdate(p => duniaReach(p, i)); }   // Fasa 2: reaching a zone finishes the ones before it
  complete() { super.complete(); if (!this.level) duniaUpdate(duniaFinishAll); }
  extendRecord(rec) {
    rec.runes = null;
    if (!this.level) { rec.puzzles = PUZZLES.filter(n => this.solved.has(n)).length; rec.puzzlesTotal = PUZZLES.length; return; }
    const n = this.level.n;
    rec.stars = levelStars(this.level, { gems: rec.gems, total: rec.total, deaths: rec.deaths });
    rec.level = { world: this.world + 1, n, name: this.level.name, next: n < levelCount(this.world) };
    rec.questions = this.quiz && this.quiz.asked ? { right: this.quiz.right, asked: this.quiz.asked } : null;
    // Misi harian: what this finished level counts towards today's missions (the results card names any that finished)
    harianToast(null);
    const got = [harian('tahap'), harian('permata', rec.gems), rec.stars === 3 ? harian('bintang3') : null, rec.secret ? harian('rahsia') : null, rec.deaths === 0 ? harian('bersih') : null].filter(Boolean);
    const fin = got.flatMap(r => r.finished || []);
    rec.harian = fin.length ? { names: fin.map(m => m.t), permata: got.reduce((a, r) => a + (r.permata || 0), 0) } : null;
  }
  // a finished level: its best stars in the Dunia save (the long map keeps its own record in the profile)
  get recordRun() {
    if (!this.level) return null;
    return rec => { const n = this.level.n; let first = false, best = 0; const w = this.world; duniaUpdate(p => { first = !levelStarsOf(p, w, n); const o = finishLevel(p, w, n, rec.stars); best = levelStarsOf(o, w, n); return o; }); return { saved: true, first, best }; };
  }
  runProgress() { return super.runProgress() || this.solved.size > 0; }
}
