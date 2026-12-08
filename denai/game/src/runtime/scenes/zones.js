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
import { planSkala, skalaVerdict } from '../../ui/plan-dialog.js';
import { planLift, liftVerdict, planSaw, sawVerdict, planKstk, kstkVerdict, planTank, tankVerdict, planKey, keyVerdict } from '../../ui/plans.js';
import { mount } from '../../ui/dom.js';
import { Sign, Lever, Spring, Ladder, LockGate, WaterGauge, HangPlatform, PlankBridge, Fountain, Balance, DrawBridge, label } from '../../world/zones/mechanics.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';

const W0 = 960;
export const Y = h => 412 - (h - 1) * 64;   // surface of ground of height h tiles (h 1 = the Grove's ground)
const BOTTOM = 768;
const TILE = 64;

// The proposal's zone table: name, colour, terrain set, skill. Row entries: ['s', height, tiles, id?] for ground, [kind, tiles, id?] for a gap.
// Every zone starts one step above or below the last, so the change of terrain set sits on a cliff edge (rule B).
export const ZONE_SPEC = [
  { name: 'Pinggir Hutan', color: '#7ccf5a', set: 'grass', skill: 'NUM.RAT.OP',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'dry1'], ['s', 1, 6, 'gate'], ['s', 2, 8, 'levers'], ['pool', 4, 'pool'], ['s', 2, 2, 'pond2'], ['s', 1, 5, 'spring'], ['s', 3, 6, 'tree']] },
  { name: 'Gaung Kayu', color: '#e07a45', set: 'dirt', skill: 'NUM.HCF.LCM',
    row: [['s', 4, 4, 'z2'], ['s', 3, 6, 'logs'], ['river', 5, 'river'], ['s', 3, 4, 'crate'], ['s', 5, 3, 'z2end']] },
  { name: 'Kanopi', color: '#2f9e6f', set: 'grass', skill: 'NUM.HCF.LCM',
    row: [['s', 4, 3, 'z3'], ['s', 5, 3, 'step5'], ['s', 6, 5, 'kstk'], ['chasm', 6, 'chasm'], ['s', 5, 4, 'house'], ['s', 4, 3, 'z3end']] },
  { name: 'Pasar Lama', color: '#d9a441', set: 'sand', skill: 'RAT.RATIO',
    row: [['s', 3, 4, 'z4'], ['dry', 2, 'dry2'], ['s', 3, 7, 'market'], ['dry', 4, 'scale'], ['s', 3, 9, 'fountain'], ['s', 4, 3, 'z4end']] },
  { name: 'Takhta Penjaga', color: '#8c6ad6', set: 'purple', skill: 'ALG.LIN.EQ1',
    row: [['s', 3, 9, 'z5'], ['s', 4, 8, 'balance'], ['moat', 5, 'moat'], ['s', 4, 22, 'arena']] },
];

// Pure layout: positions of every ground step and gap, the ground runs, zone starts, checkpoints and the Guardian. Exported for tests.
export function layout() {
  const parts = [], id = {}; let x = 0;
  ZONE_SPEC.forEach((z, zi) => z.row.forEach(e => {
    const n = e[0] === 's' ? e[2] : e[1], p = e[0] === 's' ? { kind: 's', h: e[1], set: z.set } : { kind: e[0], set: z.set };
    Object.assign(p, { x0: x, x1: x + n * TILE, zone: zi, id: e[0] === 's' ? e[3] : e[2] });
    parts.push(p); if (p.id) id[p.id] = p; x = p.x1;
  }));
  parts.forEach((p, i) => { p.y = p.kind === 's' ? Y(p.h) : null; p.prev = parts[i - 1] || null; p.next = parts[i + 1] || null; });
  parts.filter(p => p.kind !== 's').forEach(p => { p.bank = Math.max(p.prev.y, p.next.y); p.wy = p.bank + 16; if (p.kind === 'dry') p.floor = p.bank + 96; });
  // rule B: consecutive ground of the same height and set is one run (one fill, no seam between parts)
  const runs = [];
  parts.forEach(p => { if (p.kind !== 's') return; const r = runs[runs.length - 1]; if (r && r.x1 === p.x0 && r.y === p.y && r.set === p.set) { r.x1 = p.x1; r.next = p.next; } else runs.push({ x0: p.x0, x1: p.x1, y: p.y, set: p.set, prev: p.prev, next: p.next }); });
  const w = x, cx = w - 290;   // the Guardian stands 290 px from the end, as in the Grove (arena positions follow from it)
  const zones = ZONE_SPEC.map((z, i) => [parts.find(p => p.zone === i).x0, z.name, z.color]);
  const cps = [[id.levers.x0 + 40, Y(2)], [id.z2.x0 + 60, Y(4)], [id.z3.x0 + 60, Y(4)], [id.z4.x0 + 70, Y(3)], [id.z5.x0 + 40, Y(3)], [id.arena.x0 + 78, Y(4)]];
  return { parts, runs, id, w, cx, gy: Y(4), zones, cps };
}
const LAY = layout();
export const ZLV = { w: LAY.w, G: 412, gemTotal: 16, checkpoints: LAY.cps.map(c => c[0]), spawn: { x: 120, y: 340 } };
export const ZZONES = LAY.zones;
export const PUZZLES = ['gate1', 'pool', 'bridge', 'kstk', 'scale', 'fountain', 'key', 'balance'];

// World questions: concrete stories from the proposal's maths-to-life table. They are not from the reviewed packs, so they are not
// recorded as mastery evidence (Ask.onResult only records pack items). The bridge uses the pack's own FSTB 12 and 18 item.
export const WORLD_ITEMS = {
  fstb: { id: 'DUNIA-FSTB', type: 'choose', q: 'Papan 12 m dan 18 m dipotong sama panjang, sepanjang yang boleh, tanpa baki. Berapa panjang setiap papan (m)?', options: ['3', '2', '6', '36'], answer: '6',
    hints: ['Senaraikan faktor 12 dan faktor 18.', 'Pilih faktor sepunya yang terbesar (FSTB).'], why: 'Faktor 12: 1, 2, 3, 4, 6, 12. Faktor 18: 1, 2, 3, 6, 9, 18. FSTB ialah 6, jadi 2 + 3 = 5 papan 6 m.' },
  kstk: { id: 'DUNIA-KSTK', type: 'choose', q: 'Platform A turun setiap 4 saat. Platform B turun setiap 6 saat. Kedua-duanya baru turun serentak. Selepas berapa saat mereka turun serentak lagi?', options: ['10', '12', '24', '2'], answer: '12',
    hints: ['Senaraikan gandaan 4 dan gandaan 6.', 'Cari gandaan sepunya yang paling kecil (GSTK).'], why: 'Gandaan 4: 4, 8, 12, 16. Gandaan 6: 6, 12, 18. GSTK ialah 12, jadi setiap 12 saat.' },
  scale: { id: 'DUNIA-SKALA', type: 'choose', q: 'Peta pasar berskala 1 cm : 2 m. Pada peta, jurang itu selebar 2 cm. Berapa meter lebar jurang sebenar?', options: ['4', '1', '2', '6'], answer: '4',
    hints: ['1 cm pada peta ialah 2 m sebenar.', 'Darab 2 cm dengan 2 m.'], why: '2 × 2 m = 4 m. Jadi jambatan perlu 4 papan selebar 1 m.' },
  ratio: { id: 'DUNIA-NISBAH', type: 'choose', q: 'Resipi air sirap: sirap : air = 1 : 4. Ada 3 cawan sirap. Berapa cawan air diperlukan?', options: ['4', '7', '12', '3'], answer: '12',
    hints: ['1 cawan sirap perlukan 4 cawan air.', 'Darab kedua-dua sebutan dengan 3.'], why: '1 : 4 = 3 : 12. Jadi 12 cawan air.' },
  key: { id: 'DUNIA-HARGA', type: 'choose', q: 'Harga kunci pintu takhta ialah (3x + 2) syiling. Jika x = 4, berapakah harga kunci itu?', options: ['14', '12', '9', '34'], answer: '14',
    hints: ['Gantikan x dengan 4.', '3 × 4 = 12, kemudian tambah 2.'], why: '3(4) + 2 = 12 + 2 = 14 syiling.' },
  balance: { id: 'DUNIA-NERACA', type: 'choose', q: 'Neraca seimbang: x + 3 = 8. Berapakah nilai x?', options: ['11', '5', '3', '8'], answer: '5',
    hints: ['Ambil 3 dari kedua-dua belah neraca.', 'x = 8 − 3'], why: 'x + 3 − 3 = 8 − 3, jadi x = 5. Semak: 5 + 3 = 8.' },
};

export class ZonesScene extends GroveScene {
  get mapKey() { return 'denai'; }
  get L() { return ZLV; }
  get zoneList() { return ZZONES; }
  get zoneWord() { return 'Zon'; }

  create(data) { this.lay = LAY; this.solved = new Set(); this.planTries = {}; this.t0 = 0; super.create(data); this.t0 = this.time.now; }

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
    // two-tile step in Zone 2: a Kenney crate (one tile), so the climb is two ordinary jumps
    const cr = this.lay.id.crate; tile(cr.x1 - 64, cr.y - 64, 'block_planks', 1.2); block(cr.x1 - 64, cr.y - 64, 64, 64);
    this.landmarks();
    this.dress();
  }

  // A floating platform of Kenney "horizontal" tiles (left, middle..., right) with a thin body under its walking surface.
  ledge(x, y, n, set, { body = true, d = 2 } = {}) {
    for (let i = 0; i < n; i++) this.tile(x + i * TILE, y, 'terrain_' + set + '_horizontal_' + (n === 1 ? 'middle' : i === 0 ? 'left' : i === n - 1 ? 'right' : 'middle'), d);
    if (body) this.block(x, y + 8, n * TILE, 40);
  }

  // V2 (L7): the canopy beam. A stone beam over the chasm on two stone posts (one per bank); the platforms' chains hang from it.
  // Every world puzzle is a work plan: open the sheet, then let the world show what the plan does. A plan that does not work
  // leaves the puzzle unsolved and re-arms the switch, so the child changes the plan and tries again (no lives lost).
  work(key, sw, open, judge, onOk, onFail) {
    if (Ask.busy || this.solved.has(key)) return;
    Ask.busy = true; window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.scene.pause(); mount(this);
    const tries = (this.planTries[key] = (this.planTries[key] || 0) + 1);
    open(r => {
      Ask.busy = false; this.scene.resume(); window.TOUCH_SHOW && window.IS_TOUCH && window.TOUCH_SHOW(true);
      const v = judge(r); this.lastPlan = { key, ...r, ...v, tries };
      if (v.ok) { onOk(v, r, tries); this.registry.set('toast', v.text); return; }
      onFail && onFail(v, r); this.registry.set('toast', v.text); this.time.delayedCall(RM() ? 900 : 1800, () => sw.rearm());
    });
  }
  canopyBeam(ch, ay) {
    const n = (ch.x1 - ch.x0) / TILE + 2, x0 = ch.x0 - TILE;
    for (let i = 0; i < n; i++) this.tile(x0 + i * TILE, ay, 'terrain_stone_horizontal_' + (i === 0 ? 'left' : i === n - 1 ? 'right' : 'middle'), 2.7);
    [[x0, ch.prev.y], [ch.x1, ch.next.y]].forEach(([x, gy]) => { for (let y = ay + TILE; y < gy; y += TILE) this.tile(x, y, 'terrain_stone_vertical_middle', 2.65); });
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
    const sets = { grass: ['grass', 'bush', 'rock'], dirt: ['rock', 'fence_broken', 'grass'], sand: ['cactus', 'rock', 'cactus'], purple: ['grass_purple', 'rock', 'grass_purple'] };
    const clusters = [['start', 200, 3], ['pond2', 30, 2], ['z2', 190, 2], ['z2end', 60, 3], ['z3', 130, 2], ['z3end', 40, 3], ['z4', 196, 2]];
    let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    clusters.forEach(([k, off, n]) => { const p = this.lay.id[k], f = sets[p.set]; for (let i = 0; i < n; i++) deco(p.x0 + off + i * 34 + rr() * 6, p.y, f[i % f.length]).setFlipX(rr() > 0.5); });
    [40, 104].forEach(x => deco(x, Y(1), 'fence'));
    deco(160, Y(1), 'sign_right');
    this.torches = [cx - 720].map(x => deco(x, Y(4), 'torch_on_a'));   // V2 (L19): one torch past the throne arch, clear of the checkpoint and the gatehouse
    this.time.addEvent({ delay: 200, loop: true, callback: () => this.torches.forEach(t => t.setFrame(t.frame.name === 'torch_on_a' ? 'torch_on_b' : 'torch_on_a')) });
  }

  populate() {
    const { id, cx, gy } = this.lay, E = this.enemies, P = this.pickups;
    this.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(this))); this.fill.setPosition(-480, 448).setSize(W0 + 960, 2400);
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
    // Zone 1a: integer gate. The question comes from the zone's own skill (integers) and is recorded as mastery evidence.
    const gt = id.gate;
    this.gate1 = new LockGate(this, gt.x0 + 256, Y(1), 4, 'lock_red');   // V2 (L1): one gate style, a column of lock blocks
    this.switch1 = new PulseSwitch(this, gt.x0 + 128, Y(1), () => this.work('gate1', this.switch1, planLift, r => liftVerdict(r.moves), () => this.solve.gate1()));   // work plan: the mine lift
    this.solve.gate1 = q => { this.gate1.open(q); done('gate1'); };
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
    [[logs.x0 + 64, '12 m', 2], [logs.x0 + 160, '18 m', 3]].forEach(([x, t, n]) => { for (let i = 0; i < n; i++) this.tile(x - 32, Y(3) - 26 - i * 22, 'bridge_logs', 1.5 + i * 0.01); label(this, x, Y(3) - 26 - (n - 1) * 22 - 18, t, 22, 1.6); });   // V2 (L5): a stacked pile on the ground
    this.bridge = new PlankBridge(this, rv.x0, rv.x1, Y(3)); P.push(this.bridge);
    this.switch2 = new PulseSwitch(this, logs.x0 + 320, Y(3), () => this.work('bridge', this.switch2, planSaw, r => sawVerdict(r.L), (v, r, tries) => {   // work plan: the saw
      this.solve.bridge(); const it = Hooks.items.byId('T1B2-2.1.3-01');   // the pack's own FSTB 12 and 18 item: the plan applies exactly it, so it still counts as evidence
      if (it) try { Ask.onResult && Ask.onResult(it, { ok: !!v.best && tries === 1, tries, hints: r.hints, asked: r.hints > 0 }); } catch (e) { console.warn('[denai] recording failed', e); } }));
    this.solve.bridge = q => { this.bridge.build(q); done('bridge'); };
    // Zone 3: KSTK platforms over the chasm, each hanging on whole chain tiles from its own floating ledge.
    const ch = id.chasm, top = Y(6), k = id.kstk;
    this.hang = [new HangPlatform(this, ch.x0 + 104, top, top - 228, 4000, 'A · 4 s'), new HangPlatform(this, ch.x0 + 272, top, top - 228, 6000, 'B · 6 s')]; P.push(...this.hang);
    this.canopyBeam(ch, top - 228);   // V2 (L7): both chains hang from one beam on two stone posts
    this.board3 = new Sign(this, k.x0 + 160, Y(6), '? s');   // V2 (L8): one countdown board; A and B carry their period on the platform
    this.switch3 = new PulseSwitch(this, id.step5.x0 + 96, Y(5), () => this.work('kstk', this.switch3, planKstk, r => kstkVerdict(r.T), (v, r) => { this.kstkT = r.T; this.solve.kstk(); }, (v, r) => { this.kstkT = r.T; this.kstkClock = true; }));   // work plan: the timetable; a wrong plan still sets the clock, so the board calls the wrong moment
    this.solve.kstk = () => { this.kstkClock = true; done('kstk'); };
    // Zone 4a: scale map. The signs show the map's scale and the gap on the map; the answer lays 4 planks of 1 m over the spikes.
    const m = id.market, sc = id.scale;
    // Planning prototype: no multiple choice. The switch opens a work plan (measure the gap on the map, take planks from the stall);
    // the world then shows what the plan does: too few planks fall into the spikes, extra planks are left over as waste.
    this.signScale = new Sign(this, m.x0 + 248, Y(3), '1 cm :\n2 m'); this.signMap = new Sign(this, m.x0 + 320, Y(3), 'jurang\n? m');
    this.scaleBridge = new PlankBridge(this, sc.x0, sc.x1, Y(3)); P.push(this.scaleBridge);
    this.switchS = new PulseSwitch(this, m.x0 + 424, Y(3), () => this.work('scale', this.switchS, planSkala, r => skalaVerdict(r.planks), v => this.solve.scale(false, v.waste || 0), (v, r) => this.scaleBridge.fall(r.planks)));
    this.solve.scale = (q, k = 0) => { this.scaleBridge.build(q); if (k) this.scaleBridge.waste(k); this.signMap.set('4 m ✓'); done('scale'); };
    // Zone 4b: the ratio fountain opens the stone gate.
    const f = id.fountain;
    this.signRatio = new Sign(this, f.x0 + 48, Y(3), '1 : 4');
    this.fountain = new Fountain(this, f.x0 + 304, Y(3)); P.push(this.fountain);
    this.board4 = new Sign(this, f.x0 + 432, Y(3), '3 : ?');
    this.gate4 = new LockGate(this, f.x1 - 64, Y(3), 4, 'lock_blue');   // V2 (L13)
    this.switch4 = new PulseSwitch(this, f.x0 + 176, Y(3), () => this.work('fountain', this.switch4, planTank, r => tankVerdict(r.w), () => this.solve.fountain(), () => this.fountain.sputter()));   // work plan: the mixing tank
    this.solve.fountain = q => { this.fountain.start(q); this.board4.set('3 : 12'); this.gate4.open(q); done('fountain'); };
    // Zone 5a: the key price 3x + 2 opens the gate of Kenney lock blocks.
    const z5 = id.z5;
    this.signKey = new Sign(this, z5.x0 + 136, Y(3), '3x + 2'); this.signX = new Sign(this, z5.x0 + 208, Y(3), 'x = ?');
    this.keyGate = new LockGate(this, z5.x1 - 128, Y(3), 3, 'lock_yellow');   // V2 (L17): ground on both sides of the gate
    this.switchK = new PulseSwitch(this, z5.x0 + 320, Y(3), () => this.work('key', this.switchK, planKey, r => keyVerdict(r.n, r.pay), () => this.solve.key(), () => this.keyGate.shake && this.keyGate.shake()));   // work plan: order the key
    this.solve.key = q => { this.keyGate.open(q); this.signX.set('14 ✓'); done('key'); };
    // Zone 5b: the balance lowers the drawbridge over the moat
    const bl = id.balance, mt = id.moat;
    // worked in the world: tap a weight (or hit a side) to take it off; the switch puts every weight back
    this.balance = new Balance(this, bl.x0 + 224, Y(4), { onSolve: () => this.solve.balance(), say: t => this.registry.set('toast', t) }); P.push(this.balance);
    this.drawbridge = new DrawBridge(this, mt.x0, mt.x1, Y(4)); P.push(this.drawbridge);
    for (let k = 1; k <= 5; k++) this.tile(mt.x1, Y(4) - k * 64, k === 5 ? 'terrain_stone_vertical_top' : 'terrain_stone_vertical_middle', 2.1);   // V2 (L18): the gatehouse post the raised bridge stands against
    this.switch5 = new PulseSwitch(this, bl.x1 - 32, Y(4), sw => { this.balance.reset(); this.time.delayedCall(RM() ? 300 : 700, () => sw.rearm()); });
    label(this, bl.x1 - 32, Y(4) - 84, '↺', 26);
    this.solve.balance = q => { this.balance.settle(q); this.drawbridge.lower(q); if (!q) this.registry.set('toast', `x + 3 − 3 = 8 − 3, jadi x = 5. Neraca seimbang!`); done('balance'); };
    this.switches = { gate1: this.switch1, bridge: this.switch2, kstk: this.switch3, scale: this.switchS, fountain: this.switch4, key: this.switchK, balance: this.switch5 };
  }

  levelText(L) { return (L > 0 ? '+' : L < 0 ? '−' : '') + Math.abs(L) + ' m'; }
  onLevel(L) {
    this.board1.set(this.levelText(L)); this.sfx('disappear', 0.3);
    if (L === 0) this.solve.pool(false);
  }

  updateBossGate() {}   // the drawbridge is the way in; nothing to insert

  mapUpdate(now) {
    const p = this.player;
    // V1 (R2): the river surface drifts smoothly every frame (12 px/s), not in 50 ms steps
    if (!RM()) { const dt = Math.min(now - (this.waterAt || now), 50); this.waterAt = now; const v = dt * 0.012; this.water.forEach(w => { if (w.tilePositionX !== undefined) w.tilePositionX += v; }); }
    // falling into water: a splash and back to the checkpoint (instead of sinking out of view)
    if (!p.dead) for (const w of this.waterPits) { const cx = p.b.center.x; if (cx > w.x0 && cx < w.x1 && p.b.bottom > w.wy() + 30) { this.fx.dust.explode(8, cx, w.wy() + 8); this.sfx('disappear', 0.5); p.die(true); break; } }
    if (this.kstkClock) { const P = (this.kstkT || 12) * 1000, t = (now - this.t0) % P, n = Math.ceil((P - t) / 1000), txt = t < 2000 ? 'Lompat!' : n + ' s'; if (this.board3.txt.text !== txt) this.board3.set(txt); }
  }

  guardianRestored(boss) {   // as the Grove, with the arena positions of this map
    if (this.restored) return; this.restored = true; const G = this.lay.gy, cx = this.lay.cx; this.registry.set('restored', true);
    boss.core.setTint(0x8fd8ff); boss.halo.setTint(0x8fd8ff).setAlpha(0.5); this.hitstop(160); this.sfx('magic', 0.6);
    this.tweens.add({ targets: boss.body, scaleY: R * 3.0, duration: 900, ease: 'Sine.easeInOut' });
    this.registry.set('toast', 'Penjaga berehat');
    this.time.delayedCall(1400, () => {
      this.registry.set('toast', 'Takhta kembali hidup'); this.cameras.main.flash(500, 255, 240, 170, true);
      boss.decor.forEach(d => d.setTint(0xb8f08a)); boss.body.setTint(0x9bd27a); this.arch.forEach(a => a.setTint(0xd2efb0));
      const frames = ['bush', 'grass_purple', 'grass', 'mushroom_brown', 'bush'];
      for (let x = cx - 840, i = 0; x < cx - 110; x += 47, i++) { const f = this.add.image(x, G, 'tiles', frames[i % 5]).setOrigin(0.5, 1).setScale(0).setDepth(2); this.tweens.add({ targets: f, scale: R, duration: 600, delay: i * 70, ease: 'Back.easeOut' }); }
      this.sfx('magic', 0.7);
    });
    this.time.delayedCall(3000, () => { this.exit.unlock(); this.bossGate.open(true); this.registry.set('toast', 'Laluan terbuka'); this.cameras.main.setBounds(0, this.cfg.top, this.cfg.w, this.cfg.h); this.setZoomK(ZOOM); });
  }

  snapshot() { return { gems: this.gems.map((g, i) => (g.got ? i : -1)).filter(i => i >= 0), solved: [...this.solved] }; }
  resumeAt(cp) {
    const run = cp.run || {}, r = this.registry;
    const lit = sw => { if (!sw || sw.lit) return; sw.lit = true; sw.spr.setFrame('switch_green_pressed'); sw.pulse.stop(); sw.glow.setTint(0x7dffb0).setAlpha(0.8); };
    (Array.isArray(run.solved) ? run.solved : []).forEach(n => { if (!this.solve[n]) return; this.solve[n](true); lit(this.switches[n]); });
    (Array.isArray(run.gems) ? run.gems : []).forEach(i => { const g = this.gems[i]; if (g && !g.got) { g.got = true; g.spr.destroy(); r.set('gems', (r.get('gems') || 0) + 1); } });
    this.cps.forEach(c => { if (c.x > cp.x || (c.x === cp.x && c.y - 50 !== cp.y)) return; c.on = true; c.spr.destroy(); c.spr = this.add.sprite(c.x, c.y, 'tiles').setOrigin(0.5, 1).setScale(R).setDepth(4).play('flag_on'); });
  }

  extendRecord(rec) { rec.runes = null; rec.puzzles = PUZZLES.filter(n => this.solved.has(n)).length; rec.puzzlesTotal = PUZZLES.length; }
  runProgress() { return super.runProgress() || this.solved.size > 0; }
}
