// The Lost Grove: all five sections and the Grove Guardian (P2a). Section 1 was P1a.
// Ported from zip src/scenes/ArenaScene.js (base scene: physics, camera, pause clock, update loop, completion) and
// src/scenes/LevelScene.js (backdrop, world, atmosphere, population, boss gate, restoration), as one class.
// Changes, all listed in docs/PORTING_LOG.md:
//  - one class instead of ArenaScene + LevelScene; the test-arena content is not ported;
//  - co-op, records (DSAVE) and leaderboard hooks removed (D7); the run record goes to the injected `progress.complete` instead;
//  - an extra checkpoint flag at x 1750 (P1a): in the zip the first checkpoint is at x 4500;
//  - the reached checkpoint is saved with a small run snapshot (keys, collected gems) and restored on reload, so a resumed run is
//    consistent: gates and switches before that checkpoint are shown open, as they were when it was reached (zip: no reload resume);
//  - the gate and Guardian questions use the injected item pickers instead of the zip's fixed items G1 and G2;
//  - the boss-gate toast is in Malay ("Gerbang memerlukan dua kunci") instead of the zip's English.
import { W, H, R, BAKE, PS } from '../../config.js';
import { GameAssets } from '../assets.js';
import { UI } from '../ui.js';
import { Player } from '../player.js';
import { allowedFor, newControl, INFO } from '../../learn/controls.js';
import { Projectiles } from '../projectiles.js';
import { GroveStalker, SporeCaster, HollowBeast, Spores } from '../../world/grove/enemies.js';
import { Gem, Checkpoint, MovingPlatform, ExitDoor } from '../../world/grove/pickups.js';
import { PulseSwitch, RootGate, RuneItem, RuneAltar } from '../../world/grove/puzzle.js';
import { Spikes, TimedSpikes, FallingWeight } from '../../world/grove/hazards.js';
import { GroveGuardian } from '../../world/grove/guardian.js';
import { Ask } from '../../learn/ask.js';
import { mount } from '../../ui/dom.js';
import { pause as pauseDialog } from '../../ui/pause-dialog.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';
import { load as energyLoad, save as energySave, spend, level as energyLevel, playMin, ENERGY } from '../../learn/energy.js';
import { energyOut } from '../../ui/energy-dialog.js';
import { hasPass, credit, earned } from '../../learn/shop.js';
const SKY = 0xc3e3ff;
export const ZOOM = 1.4;   // M3   // M1: Kenney's sky colour (top of background_clouds = bottom of background_fade_trees)

export const LV = { w: 11400, G: 412, gemTotal: 10, checkpoints: [1750, 4500, 6140, 7715, 9900] };
// M5: the five sections, named for the zone card (M2 will replace them with the five-zone map)
export const ZONES = [[0, 'Pintu Akar'], [2100, 'Lorong Duri'], [4800, 'Kanopi Tinggi'], [7700, 'Kuil Rune'], [10200, 'Gelanggang Penjaga']];

export class GroveScene extends Phaser.Scene {
  constructor() { super('Arena'); }
  // Phase 4: the five-zone map (zones.js) extends this class; these four say which map is running
  get mapKey() { return 'grove'; }
  get L() { return LV; }
  get zoneList() { return ZONES; }
  get zoneWord() { return 'Bahagian'; }
  get noSave() { return false; }   // Fasa 3: a short Dunia level keeps no checkpoint between visits (the long maps do)
  get homeScene() { return 'Title'; }   // where Keluar goes (Fasa 2: the five-zone map goes back to Dunia)   // key kept as 'Arena' so ported code that looks the scene up by name still works
  preload() { GameAssets.load(this); }

  create(data) {
    const L = this.L, c = this.cfg = { level: true, w: L.w, top: -800, h: 1340, deathY: 650, spawn: L.spawn || { x: 120, y: 340 }, gemTotal: L.gemTotal };
    this.physics.world.setBounds(0, c.top - 300, c.w, c.h + 800); this.physics.world.gravity.y = 0;
    this.fx = GameAssets.emitters(this);
    const saved = (data && data.fresh) || this.noSave ? null : Hooks.progress.loadCheckpoint(this.mapKey);
    if (data && data.fresh && !this.noSave) Hooks.progress.clearCheckpoint(this.mapKey);
    const resume = saved && L.checkpoints.includes(saved.x) ? saved : null;
    const start = resume ? { x: resume.x, y: resume.y } : { ...c.spawn };
    this.checkpoint = { ...start }; this.savedCp = this.checkpoint; this.frozen = false; this.done = false; this.startAt = this.time.now;
    ['gems', 'deaths'].forEach(k => this.registry.set(k, 0)); this.registry.set('complete', null); this.registry.set('toast', '');
    ['restored', 'runeA', 'runeB'].forEach(k => this.registry.set(k, false)); this.registry.set('boss', null);
    // one new control per level (learn/controls.js): ZonesScene levels set world/level; the free maps allow everything
    this.allow = this.level ? allowedFor(this.world, this.level.n) : null; this.registry.set('allow', this.allow ? [...this.allow] : null);
    window.TOUCH_ALLOW && window.TOUCH_ALLOW(this.allow);
    window.TOUCH_SHOW && window.TOUCH_SHOW(!this.cut);   // a story scene (cerita) plays first: no touch buttons, HUD or energy drain until it ends
    this.buildWorld();
    this.projectiles = new Projectiles(this);
    this.player = new Player(this, start.x, start.y);
    this.spores = new Spores(this);
    this.targets = []; this.enemies = []; this.hazards = []; this.pickups = [];
    this.populate();
    if (resume) this.resumeAt(resume);
    this.physics.add.collider(this.player.zone, this.solids);
    const cam = this.cameras.main; cam.setBounds(0, c.top, c.w, c.h).startFollow(this.player.zone, true, 0.14, 0.1).setDeadzone(24, 96).setFollowOffset(0, 64);   // the player stands below centre: more room above for jumps and puzzles, less solid ground below   // V3 (A6): small hops do not move the camera up and down
    this.fit(); this.scale.on('resize', this.fitBound = () => this.fit()); this.events.once('shutdown', () => this.scale.off('resize', this.fitBound));
    this.input.keyboard.on('keydown-R', () => this.restartRun());
    // Pause clock (zip U1): the scene clock is game-loop time minus time spent in the pause menu, so timers resume where they stopped.
    this.paused = false; this.leaving = false; this.pauseMs = this.pauseMs || 0;
    if (!this.sys.__u1Step) { const step = this.sys.step.bind(this.sys); this.sys.step = (t, d) => step(t - this.pauseMs, d); this.sys.__u1Step = true; }
    this.input.keyboard.on('keydown-ESC', () => this.requestPause());
    if (!this.cut) this.scene.launch('HUD');
    window.__arena = this;
    this.pass = hasPass();   // DENAI Penuh: unlimited energy
    this.energy = energyLoad(); this.energyOut = false; this.energyWarned = false; this.registry.set('energy', this.pass ? Infinity : energyLevel(this.energy, Date.now()));   // play-time energy (learn/energy.js)
    this.events.once('shutdown', () => { if (!this.pass) this.flushEnergy(); });
    if (resume) this.registry.set('toast', 'Sambung dari titik semak');
    this.zoneShown = -1; if (!this.cut) this.beginPlay();
    this.events.once('shutdown', () => { clearTimeout(this.zoneT); const c = document.getElementById('zone-card'); if (c) c.remove(); });
  }
  beginPlay() {   // the level's own start: the new-control card and the zone card (after a story scene, when it ends)
    const nc = this.level ? newControl(this.world, this.level.n) : null;   // a level that adds a control says so first, once, on a card
    if (nc) this.time.delayedCall(600, () => { if (!this.done) this.registry.set('learn', { ...INFO[nc], at: Date.now() }); });
    this.time.delayedCall(400, () => this.showZone(this.zoneAt(this.player.b.center.x)));
  }
  // DENAI lore: a story scene ends in play, where the traveller stands (no black screen): camera follows again, HUD and touch on.
  endCut({ x, y }) {
    this.cut = null; const P = this.player, cam = this.cameras.main;
    P.b.reset(x, y); P.face = 1; P.spr.setVisible(true).setAlpha(1).setPosition(x, y + 40);
    cam.startFollow(P.zone, true, 0.14, 0.1); if (this.zoomK !== ZOOM) this.setZoomK(ZOOM, RM() ? 0 : 500);
    this.scene.launch('HUD'); window.TOUCH_SHOW && window.TOUCH_SHOW(true); this.startAt = this.time.now;
    this.beginPlay();
  }
  leaveToTitle() { this.leaving = true; window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.scene.stop('HUD'); this.scene.start('Title'); }

  jumpFish() {   // a Kenney fish arcs out of the nearest pit on screen
    const v = this.cameras.main.worldView, pit = this.pits.find(([a, b]) => b > v.x && a < v.right);
    if (!pit || this.frozen) return;
    const [a, b, wy] = pit, x0 = a + 24 + Math.random() * (b - a - 48), dir = Math.random() < 0.5 ? -1 : 1, G = wy != null ? wy - 36 : LV.G, f = this.add.sprite(x0, G + 60, 'enemies', 'fish_blue_swim_a').setScale(R * 0.8).setDepth(0.6).setFlipX(dir > 0);
    this.fish++; this.sfx('disappear', 0.15);
    this.tweens.addCounter({ from: 0, to: 1, duration: 900, onUpdate: tw => { const k = tw.getValue(); f.x = x0 + dir * 50 * k; f.y = G + 60 - 4 * 110 * k * (1 - k); f.setAngle(dir * (k - 0.5) * 140); f.setFrame(Math.floor(k * 8) % 2 ? 'fish_blue_swim_b' : 'fish_blue_swim_a'); },
      onComplete: () => { this.fx.dust.explode(3, f.x, G + 40); f.destroy(); } });
  }

  zoneAt(x) { let z = 0; this.zoneList.forEach(([x0], i) => { if (x >= x0) z = i; }); return z; }
  showZone(i) {   // M5: "Bahagian N: name" slides down from the top for 1.5 s (reduced motion: a short fade)
    this.zoneShown = i; this.zoneCardUntil = this.time.now + 1900; let card = document.getElementById('zone-card');
    if (!card) { card = document.createElement('div'); card.id = 'zone-card'; card.className = 'zone-card'; card.setAttribute('role', 'status'); document.body.appendChild(card); }
    card.innerHTML = ''; const sm = document.createElement('small'), b = document.createElement('b'); sm.textContent = this.zoneLabel ? this.zoneLabel(i) : this.zoneWord + ' ' + (i + 1); b.textContent = this.zoneList[i][1]; card.append(sm, b);
    card.dataset.zone = String(i + 1); card.dataset.map = this.mapKey; if (this.zoneList[i][2]) card.style.setProperty('--zc', this.zoneList[i][2]); else card.style.removeProperty('--zc'); card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
    clearTimeout(this.zoneT); this.zoneT = setTimeout(() => card.classList.remove('is-in'), 1500);
  }

  restartRun() { if (!this.noSave) Hooks.progress.clearCheckpoint(this.mapKey); this.scene.stop('HUD'); this.scene.restart(this.restartData ? this.restartData() : { fresh: true }); }

  // M3: the world is drawn 1.4x larger than the old fit (about 11 tiles across instead of 15), so the player is about 1/6 of the
  // screen height, like the Kenney sample. The Guardian arena (960 wide) eases back to 1x so the whole fight stays in view.
  fit() { this.cameras.main.setZoom(Math.min(this.scale.width / W, this.scale.height / H) * (this.zoomK || ZOOM)); }
  setZoomK(k, ms = 600) {
    if (this.zoomTw) this.zoomTw.stop();
    const o = { k: this.zoomK || ZOOM }; this.zoomK = o.k;
    this.zoomTw = this.tweens.add({ targets: o, k, duration: ms, ease: 'Sine.easeInOut', onUpdate: () => { this.zoomK = o.k; this.fit(); } });
  }

  backdrop() {   // zip ArenaScene.backdrop + LevelScene.backdrop. M1: Kenney's own layering (sky, clouds, pale fade_trees), all opaque; depth comes from paler colour, not alpha
    this.bands = [['background_clouds', 0, -9, 0.1], ['background_fade_trees', 210, -8, 0.3]].map(([key, y, depth, f]) => {
      const n = Math.ceil((W + 960) / 256) + 1, imgs = Array.from({ length: n }, () => this.add.image(0, y, key).setOrigin(0).setScale(R * 1.006).setDepth(depth).setScrollFactor(0));
      return { imgs, f };
    });
    this.fill = this.add.rectangle(-480, 466, W + 960, 600, SKY).setOrigin(0).setDepth(-8).setScrollFactor(0);
    this.sky = this.add.rectangle(-480, -600, W + 960, 1800, SKY).setOrigin(0).setDepth(-12).setScrollFactor(0);
    this.gapFill = this.add.rectangle(-480, 250, W + 960, 0, 0xffffff).setOrigin(0).setDepth(-8.5).setScrollFactor(0);   // M1: clouds end white and the tree band starts white
    // M1: the half-transparent bush/mushroom layer (alpha 0.5) was removed: the pale tree band already gives depth
  }

  buildWorld() {   // zip LevelScene.buildWorld, geometry unchanged
    const S = this.solids = this.physics.add.staticGroup(), G = LV.G;
    this.backdrop();
    const tile = (x, y, f) => this.add.image(x - 0.64, y - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02).setDepth(1);
    const deco = (x, y, f, d = 2) => this.add.image(x, y, 'tiles', f).setOrigin(0.5, 1).setScale(R).setDepth(d);
    const block = (x, y, w, h) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false); this.physics.add.existing(r, true); S.add(r); };
    this.ground = [[0, 1000], [1096, 2700], [2930, 4600], [4600, 4850], [7700, 11400]];
    this.ground.forEach(([x0, x1]) => block(x0, G, x1 - x0, 128));   // collision: unchanged by LG1
    // LG1 look (Kenney sample style): touching segments draw as one run; rounded grass corners and cliff walls at every drop;
    // the last column is aligned to the run's end so grass never hangs over a gap; the earth fill is one tiling strip per run.
    const runs = this.runs = this.ground.reduce((a, [x0, x1]) => { const l = a[a.length - 1]; if (l && l[1] === x0) l[1] = x1; else a.push([x0, x1]); return a; }, []);
    runs.forEach(([x0, x1]) => {
      const cols = []; for (let x = x0; x + 64 <= x1; x += 64) cols.push(x); if (!cols.length || cols[cols.length - 1] + 64 < x1) cols.push(x1 - 64);
      const openL = x0 > 0, openR = x1 < LV.w;
      this.add.tileSprite(x0, G + 62, (x1 - x0) / R, 200 / R, 'tiles', 'terrain_grass_block_center').setOrigin(0).setScale(R).setDepth(1);
      cols.forEach((x, i) => {
        const L = i === 0 && openL, Rt = i === cols.length - 1 && openR;
        tile(x, G, L ? 'terrain_grass_block_top_left' : Rt ? 'terrain_grass_block_top_right' : 'terrain_grass_block_top');
        if (L || Rt) for (let r = 1; r < 3; r++) tile(x, G + r * 64, L ? 'terrain_grass_block_left' : 'terrain_grass_block_right');
      });
    });
    this.ledges = [
      [500, 300, 3], [2150, 300, 2], [8600, 290, 2],                                           // S1/S2/S4
      [4950, 330, 2], [5150, 235, 2], [5350, 140, 2], [5560, 0, 2], [5800, -110, 2], [6000, -110, 3],   // S3 climb
      [6850, -110, 3], [7080, -10, 2], [7260, 100, 2], [7440, 220, 2], [7560, 330, 2],                 // S3 descent
      [5520, -330, 3],                                                                         // secret alcove
      [4000, 290, 2], [9250, 290, 2]                                                           // S2 lever ledge, S4 rune ledge
    ];
    this.ledges.forEach(([x, y, n]) => { for (let i = 0; i < n; i++) tile(x + i * 64, y, i === 0 ? 'terrain_grass_horizontal_left' : i === n - 1 ? 'terrain_grass_horizontal_right' : 'terrain_grass_horizontal_middle'); block(x, y + 8, n * 64, 48); });
    block(-64, -900, 64, 1800); block(LV.w, -900, 64, 1800);   // end walls
    // decoration and guidance
    // LG1 dressing: denser grass, bushes and rocks, never beside something the player can touch (switches, gates, traps, checkpoints, items);
    // the Guardian arena stays clean (the restoration plants grow there). Seeded, so every run looks the same.
    const keep = [720, 920, 1750, 2000, 3500, 3680, 3770, 4100, 4260, 4500, 7715, 7840, 7950, 8400, 8700, 9350, 9500, 9560, 9720, 9780, 9900].map(x => [x - 90, x + 90]).concat([[10000, LV.w]]);
    const free = x => !keep.some(([a, b]) => x > a && x < b) && runs.some(([a, b]) => x > a + 48 && x < b - 48);
    let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let x = 150; x < 10000; x += 80 + rr() * 120) { if (!free(x)) continue; const k = rr(); deco(x, G, k < 0.5 ? 'grass' : k < 0.72 ? 'bush' : k < 0.86 ? 'rock' : 'mushroom_brown').setFlipX(rr() > 0.5).setScale(R * 0.85); }   // M3: decor green/brown and smaller; red is kept for danger
    [150, 214].forEach(x => deco(x, G, 'fence'));   // the entrance
    this.ledges.forEach(([x, y, n], i) => { if (n >= 3 && i % 2 === 0) deco(x + 64 * n - 34, y + 8, 'grass'); });
    // water at the bottom of every drop (Kenney water tiles, two frames swapped like the torches)
    this.water = [];
    runs.forEach(([, x1], i) => { const nx = runs[i + 1] && runs[i + 1][0]; if (!nx) return;   // exactly the pit's width, behind the cliff walls (depth 0.5 < ground 1)
      this.water.push(this.add.tileSprite(x1, G + 36, (nx - x1) / R, 64 / R, 'tiles', 'water_top').setOrigin(0).setScale(R).setDepth(0.5));
      this.add.tileSprite(x1, G + 99, (nx - x1) / R, 120 / R, 'tiles', 'water').setOrigin(0).setScale(R).setDepth(0.5); });
    this.time.addEvent({ delay: 420, loop: true, callback: () => { this.waterT = !this.waterT; this.water.forEach(w => w.setFrame(this.waterT ? 'water_top_low' : 'water_top')); } });
    // M5: the water surface drifts slowly, and now and then a fish jumps out of a pit and dives back (not with reduced motion)
    this.pits = runs.map(([, x1], i) => runs[i + 1] && [x1, runs[i + 1][0]]).filter(Boolean).filter(([a, b]) => b - a >= 120 && a < 10000);
    if (!RM()) {
      this.time.addEvent({ delay: 50, loop: true, callback: () => this.water.forEach(w => { w.tilePositionX += 0.6; }) });
      this.fish = 0; this.time.addEvent({ delay: 2600, loop: true, callback: () => this.jumpFish() });
    }
    deco(850, G, 'sign_right'); deco(2640, G, 'sign_right'); deco(4780, G, 'sign_right'); deco(5815, -102, 'sign_left'); deco(7640, 338, 'sign_right');
    [300, 760, 1400, 2000, 3300, 3950, 8100, 9300].forEach((x, i) => deco(x, G, ['bush', 'grass', 'mushroom_brown'][i % 3]).setScale(R * 0.85));
    this.torches = [60, 1850, 4650, 7760, 9850].map((x, i) => deco(x, G, i % 2 ? 'torch_on_b' : 'torch_on_a'));   // flames flicker: swap the two Kenney torch frames
    this.time.addEvent({ delay: 200, loop: true, callback: () => this.torches.forEach(t => t.setFrame(t.frame.name === 'torch_on_a' ? 'torch_on_b' : 'torch_on_a')) });
    this.arch = [];
    const arch = (x, d = 2) => { for (let i = 0; i < 5; i++) this.arch.push(deco(x + 32, G - i * 64, 'terrain_stone_vertical_middle', d)); };   // d > 20 = drawn in front of the player
    // first pillar in FRONT of the hero (he walks behind it into the gate); the second stays behind
    arch(10100, 22); arch(10300); ['left', 'middle', 'middle', 'middle', 'right'].forEach((k, i) => this.arch.push(tile(10072 + i * 64, G - 6 * 64, 'terrain_stone_horizontal_' + k)));
    block(11015, -900, 40, 900 + G);   // arena back wall: the Guardian stands behind it; the player faces its core from the open floor
    // guidance (readable cues, no new mechanics): boost chain above the recoil step, glints toward the secret, rail under the moving platform
    const glint = (x, y, c = 0xfff3a0) => { const g = this.add.image(x, y, 'p_star_01_' + BAKE).setScale(PS * 0.7).setTint(c).setBlendMode('ADD').setDepth(6); this.tweens.add({ targets: g, alpha: { from: 0.15, to: 0.8 }, yoyo: true, repeat: -1, duration: 900 + (x % 5) * 90 }); };
    [[5440, 90], [5440, 50], [5440, 10]].forEach(([x, y]) => glint(x, y, 0x8ff7ff)); deco(5262, 243, 'sign_right');
    [[5740, -190], [5690, -240], [5640, -290]].forEach(([x, y]) => glint(x, y));
    this.add.rectangle(6530, -96, 600, 3, 0x7a5230, 0.7).setDepth(2);
  }

  atmosphere() {   // zip LevelScene.atmosphere. M1: sky wash, drifting fog, light shafts and fireflies removed (they hazed every frame); pits and chains stay until M2
    const G = LV.G;
    this.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(this)));   // same smooth cloud band as the menu
    this.fill.setPosition(-480, 448).setSize(W + 960, 2400).setFillStyle(SKY);   // below the tree band: the band's own bottom colour, so tall windows show no seam
    // pits: a dark chasm shade so a gap reads as a drop, not as a flat green slab (the cyan glow strips along every ledge edge were removed: they drew a second line above the grass)
    [[1000, 1096], [2700, 2930]].forEach(([x0, x1]) => { const c = this.add.graphics().setDepth(-2); c.fillGradientStyle(0x2a5a4a, 0x2a5a4a, 0x0e2a2a, 0x0e2a2a, 1).fillRect(x0, G, x1 - x0, 360); });
    // hanging chains: the climb ledges and the moving platform hang from the canopy
    const chain = (x, y, n) => { for (let k = 0; k < n; k++) this.add.image(x, y + 2 - k * 58, 'tiles', 'chain').setOrigin(0.5, 1).setScale(R).setDepth(2); };   // bottom link sits ON the surface (M1: opaque)
    [[5150, 235, 2], [5560, 0, 2], [6000, -110, 3], [7260, 100, 2], [7080, -10, 2]].forEach(([x, y, n]) => chain(x + n * 32, y + 8, 11));
    this.mpChains = [-42, 42].map(dx => Array.from({ length: 11 }, (_, k) => ({ dx, im: this.add.image(0, -100 - k * 58, 'tiles', 'chain').setOrigin(0.5, 1).setScale(R).setDepth(2) })));
    // colour grade
  }

  populate() {
    const G = LV.G, E = this.enemies;
    this.atmosphere();
    E.push(new GroveStalker(this, 1500, G, 1400, 1700));
    if (Hooks.perfEnemies) E.push(...Hooks.perfEnemies(this));   // performance test only (adds enemies; never in normal play)
    E.push(new GroveStalker(this, 2350, G, 2250, 2550), new SporeCaster(this, 3100, G, 3000, 3250), new GroveStalker(this, 3900, G, 3800, 4100));
    E.push(new SporeCaster(this, 8200, G, 8100, 8300), new HollowBeast(this, 8950, G, 8800, 9150), new SporeCaster(this, 9400, G, 9300, 9500));
    this.targets = [...E];
    this.hazards = [new Spikes(this, 2000, G, 1), new Spikes(this, 3500, G, 1), new FallingWeight(this, 6940, -102),
      new TimedSpikes(this, 7950, G, 0), new TimedSpikes(this, 8400, G, 900), new TimedSpikes(this, 9780, G, 1800), new TimedSpikes(this, 3680, G, 0), new TimedSpikes(this, 3770, G, 1425), new FallingWeight(this, 9500, G)];
    const P = this.pickups;
    this.gems = [[560, 240], [1064, 300], [2214, 240], [2795, 300], [5214, 175], [6525, -170], [7320, 40], [8660, 230], [9990, 340]].map(([x, y]) => new Gem(this, x, y));
    this.gems.push(new Gem(this, 5640, -390, true)); P.push(...this.gems);
    this.cps = [new Checkpoint(this, 1750, G), new Checkpoint(this, 4500, G), new Checkpoint(this, 9900, G), new Checkpoint(this, 6140, -102), new Checkpoint(this, 7715, G)]; P.push(...this.cps);   // 1750: prototype addition (P1a)   // third: on the last ledge before the moving platform; fourth: where the descent lands in the shrine
    P.push(new MovingPlatform(this, 6310, 6740, -110, 128));
    // PROGRESSION GRAPH
    //  S1 switch -> gate1 (learn: world objects change the path)
    //  S2 timed spikes + ledge lever -> gate2 (read a pattern, then use the environment), CP1
    //  S3 climb: Rune A (traversal: recoil, moving platform, falling weight)   [secret red gem = optional]
    //  S4 altar wakes with Rune A -> two shrine switches -> root cage opens -> Rune B (puzzle) -> CP2
    //  Boss gate: needs Rune A + Rune B -> Guardian -> restored -> exit
    this.gate1 = new RootGate(this, 920, G, 64, 256, 1);
    this.switch1 = new PulseSwitch(this, 720, G, () => Ask.ask(this, Hooks.items.pickGate(), () => this.gate1.light(), { label: 'Soalan gerbang' }));
    this.gate2 = new RootGate(this, 4260, G, 64, 256, 1); this.lever2 = new PulseSwitch(this, 4100, 298, () => this.gate2.light());
    this.runeItems = { A: new RuneItem(this, 6990, -145, 'A', 0x7fe8ff, 'Kunci Akar') }; P.push(this.runeItems.A);
    this.altar = new RuneAltar(this, 7840, G); P.push(this.altar);
    this.gate3 = new RootGate(this, 9560, G, 64, 256, 2);
    const shrine = x => new PulseSwitch(this, x, 298, () => { this.gate3.light(); const n = this.gate3.litCount; if (n < 2) this.registry.set('toast', 'Suis kuil bangun (' + n + ' / 2)'); }, () => this.altar.powered);
    this.shrines = [shrine(8700), shrine(9350)];
    this.runeItems.B = new RuneItem(this, 9720, G - 60, 'B', 0xffc34a, 'Kunci Bunga'); P.push(this.runeItems.B);
    this.bossGate = new RootGate(this, 10168, G, 128, 320, 2, 'stone');
    this.boss = new GroveGuardian(this, 11110, G, this.bossGate); P.push(this.boss);
    this.exit = new ExitDoor(this, 10620, G, true); P.push(this.exit);
  }

  updateBossGate() {   // the stone gate accepts both runes when the player stands before it
    const g = this.bossGate, P = this.player, r = this.registry; if (g.isOpen || g.inserting || P.dead) return;
    if (Math.abs(P.b.center.x - 10232) > 190) return;
    const n = (r.get('runeA') ? 1 : 0) + (r.get('runeB') ? 1 : 0);
    if (n === 2) { g.inserting = true; this.sfx('magic', 0.6); g.light(); this.time.delayedCall(450, () => { this.sfx('magic', 0.7); g.light(); }); }
    else if (this.time.now - (this.gateTold || -1e9) > 5000) { this.gateTold = this.time.now; r.set('toast', 'Gerbang memerlukan dua kunci (' + n + ' / 2)'); }
  }

  guardianRestored(boss) {   // "The Grove Remembers": silence -> restoration -> reward -> exit. Player keeps control throughout.
    if (this.restored) return; this.restored = true; const G = LV.G, s = this; this.registry.set('restored', true);
    boss.core.setTint(0x8fd8ff); boss.halo.setTint(0x8fd8ff).setAlpha(0.5); this.hitstop(160); this.sfx('magic', 0.6);
    this.tweens.add({ targets: boss.body, scaleY: R * 3.0, duration: 900, ease: 'Sine.easeInOut' });
    this.registry.set('toast', 'Penjaga berehat');
    this.time.delayedCall(1400, () => {      // restoration
      this.registry.set('toast', 'Hutan kembali hidup'); this.cameras.main.flash(500, 255, 240, 170, true);
      boss.decor.forEach(d => d.setTint(0xb8f08a)); boss.body.setTint(0x9bd27a); this.arch.forEach(a => a.setTint(0xd2efb0));
      const frames = ['bush', 'mushroom_red', 'grass', 'mushroom_brown', 'bush'];
      for (let x = 10270, i = 0; x < 11000; x += 47, i++) { const f = this.add.image(x, G, 'tiles', frames[i % 5]).setOrigin(0.5, 1).setScale(0).setDepth(2); this.tweens.add({ targets: f, scale: R, duration: 600, delay: i * 70, ease: 'Back.easeOut' }); if (i % 3 === 0) this.time.delayedCall(i * 70, () => this.fx.stars.explode(4, x, G - 20)); }
      this.sfx('magic', 0.7);
    });
    this.time.delayedCall(3000, () => {      // reward + exit
      this.exit.unlock(); this.bossGate.open(true); this.registry.set('toast', 'Laluan terbuka'); this.cameras.main.setBounds(0, this.cfg.top, this.cfg.w, this.cfg.h); this.setZoomK(ZOOM);
    });
  }

  // Reload resume (prototype): rebuild the state the run had when the saved checkpoint was reached. Everything before that
  // checkpoint on the route is shown done (gates open, switches lit, earlier flags raised); keys and gems come from the snapshot.
  snapshot() {
    const r = this.registry;
    return { runeA: !!r.get('runeA'), runeB: !!r.get('runeB'), gems: this.gems.map((g, i) => (g.got ? i : -1)).filter(i => i >= 0) };
  }
  resumeAt(cp) {
    const x = cp.x, run = cp.run || {}, G = LV.G, r = this.registry;
    const lit = sw => { if (sw.lit) return; sw.lit = true; sw.spr.setFrame('switch_green_pressed'); sw.pulse.stop(); sw.glow.setTint(0x7dffb0).setAlpha(0.8); };
    if (x >= 1750) { this.gate1.open(true); lit(this.switch1); }
    if (x >= 4500) { this.gate2.open(true); lit(this.lever2); }
    if (x >= 9900) { this.altar.powered = true; this.altar.orb.setTint(0x7fe8ff); this.altar.socket.setTint(0x7fe8ff); this.altar.torch.setFrame('torch_on_a'); this.shrines.forEach(lit); this.gate3.litCount = 2; this.gate3.open(true); }
    ['A', 'B'].forEach(k => { const it = this.runeItems[k]; if (run['rune' + k] && !it.got) { it.got = true; r.set('rune' + k, true); [it.spr, it.core, it.halo, ...it.orbit].forEach(o => o.destroy()); } });
    (Array.isArray(run.gems) ? run.gems : []).forEach(i => { const g = this.gems[i]; if (g && !g.got) { g.got = true; g.spr.destroy(); r.set('gems', (r.get('gems') || 0) + 1); } });
    this.cps.forEach(c => { if (c.x > x || (c.x === x && c.y - 50 !== cp.y)) return; c.on = true; c.spr.destroy(); c.spr = this.add.sprite(c.x, c.y, 'tiles').setOrigin(0.5, 1).setScale(R).setDepth(4).play('flag_on'); });
  }

  complete() {   // zip ArenaScene.complete; the record goes to the injected progress adapter (zip: DSAVE)
    if (this.done) return; this.done = true; const P = this.player;
    this.sfx('magic', 0.7); this.fx.stars.explode(24, P.b.center.x, P.b.center.y - 30); this.fx.ring.emitParticleAt(P.b.center.x, P.b.center.y - 30);
    const gems = this.registry.get('gems') || 0, deaths = this.registry.get('deaths') || 0, time = Math.round((this.time.now - this.startAt) / 1000);
    const rec = { time, gems, total: this.cfg.gemTotal || 0, deaths, restored: !!this.registry.get('restored'), runes: (this.registry.get('runeA') ? 1 : 0) + (this.registry.get('runeB') ? 1 : 0),
      foes: this.enemies.filter(e => e.dead).length, foesTotal: this.enemies.length, secret: this.pickups.some(p => p.secret && p.got), stars: 1 + (gems >= Math.ceil(0.8 * (this.cfg.gemTotal || 10)) ? 1 : 0) + (deaths <= 3 ? 1 : 0) };   // Phase 4: 80% of the gems (8 of 10 in the Grove, as before)
    rec.map = this.mapKey; if (this.extendRecord) this.extendRecord(rec);   // Phase 4: the five-zone map adds its own fields
    rec.rec = (this.recordRun ? this.recordRun(rec) : Hooks.progress.complete(rec, this.mapKey)) || { saved: false };
    rec.earned = earned(gems, rec.secret); try { rec.wallet = credit(rec.earned).gems; } catch (e) { /* storage blocked: the run still counts */ }   // M10: gems collected become permata for the shop
    this.registry.set('complete', rec);
  }

  // ---- pause / resume / restart / exit (zip ArenaScene U1, co-op parts removed)
  canPause() {
    return !this.cut && !this.done && !this.paused && !this.leaving && !this.registry.get('complete') && this.sys.settings.status === Phaser.Scenes.RUNNING && !Ask.busy && !document.querySelector('#ui .scrim');
  }
  requestPause() {
    if (!this.canPause() || this.game.loop.time - (this.resumedAt || -1e9) < 250) return false;
    this.paused = true; this.pausedAt = this.game.loop.time; this.scene.pause(); window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    mount(this);
    pauseDialog({ energy: this.energyLine(), progress: () => this.runProgress(), resume: () => this.resumeGame(), restart: () => this.leavePause('restart'), exit: () => this.leavePause('exit') });
    return true;
  }
  unpauseClock() { this.pauseMs += this.game.loop.time - this.pausedAt; }
  resumeGame() {
    if (!this.paused || this.leaving) return; this.unpauseClock(); this.paused = false; this.resumedAt = this.game.loop.time; this.scene.resume();
    if (window.IS_TOUCH && window.TOUCH_SHOW) window.TOUCH_SHOW(true);
  }
  leavePause(kind) {
    if (!this.paused || this.leaving) return; this.leaving = true; this.unpauseClock();
    if (kind === 'restart') { this.restartRun(); return; }
    window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.scene.stop('HUD'); this.scene.start(this.homeScene, this.homeData ? this.homeData() : {});
  }
  // Energy: active play time empties the bar (the scene does not update while paused or while a question is open).
  // Play time is added up and taken from the stored bar once a second, so energy earned meanwhile (Hub practice in another
  // tab, questions in the game) is never overwritten.
  drainEnergy(dt) {
    if (this.pass || this.done || this.energyOut || this.registry.get('complete')) return;
    this.energyMs = (this.energyMs || 0) + Math.min(dt || 0, 100);
    const now = Date.now(), lv = energyLevel(this.energy, now) - this.energyMs / ENERGY.playMs;
    if (now - (this.energySavedAt || 0) > 1000 || lv <= 0) this.flushEnergy(now);
    const v = energyLevel(this.energy, now);
    if (!this.energyWarned && v <= 0.2 && v > 0) { this.energyWarned = true; this.registry.set('toast', 'Tenaga tinggal 2 minit'); }
    if (v <= 0) this.outOfEnergy();
  }
  energyLine() {   // the pause menu says how much play is left
    if (this.pass) return '⚡ Tenaga tanpa had · DENAI Penuh';
    this.flushEnergy(); const now = Date.now(), m = playMin(this.energy, now);
    return `⚡ Lebih kurang ${m} min main lagi · tenaga ${Math.floor(energyLevel(this.energy, now))}/${ENERGY.max}`;
  }
  flushEnergy(now = Date.now()) {
    this.energySavedAt = now; this.energy = spend(energyLoad(now), this.energyMs || 0, now); this.energyMs = 0;
    energySave(this.energy); this.registry.set('energy', energyLevel(this.energy, now));
  }
  outOfEnergy() {
    if (this.energyOut || this.paused || this.leaving) return;
    this.energyOut = true; this.paused = true; this.pausedAt = this.game.loop.time; this.scene.pause(); window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    mount(this);
    energyOut({
      play: () => { this.energy = energyLoad(); this.energyOut = false; this.energyWarned = false; this.registry.set('energy', energyLevel(this.energy, Date.now())); this.resumeGame(); },
      menu: () => this.leavePause('exit'),
    });
  }
  runProgress() {
    const r = this.registry, sp = this.cfg.spawn, p = this.player;
    return (r.get('gems') || 0) > 0 || !!r.get('runeA') || !!r.get('runeB') || !!r.get('restored') || this.enemies.some(e => e.dead) || this.checkpoint.x !== sp.x || this.checkpoint.y !== sp.y || (!!p && Math.abs(p.b.center.x - sp.x) > 400);
  }

  sfx(n, v = 0.5) { try { if (!this.sound.locked && this.cache.audio.exists('sfx_' + n)) this.sound.play('sfx_' + n, { volume: v }); } catch (e) { /* audio must never break the game loop */ } }
  shake(i, d) { this.cameras.main.shake(d, i); }
  hitstop(ms) { if (this.frozen) return; this.frozen = true; this.physics.world.pause(); this.time.delayedCall(ms, () => { this.frozen = false; this.physics.world.resume(); }); }

  update(_, dt) {
    if (this.frozen) return;
    if (this.cut) { const p = this.player; p.pet && p.pet.update(this.time.now, dt, p.b.center.x, p.b.bottom, 1, false); this.enemies.forEach(e => e.update(this.time.now, dt)); this.parallax(); return; }   // a story scene: no control, no energy used
    this.drainEnergy(dt);
    const now = this.time.now, p = this.player, cam = this.cameras.main;
    p.update(now, dt); this.projectiles.update(now); this.pickups.forEach(o => o.update(now, dt));
    this.enemies.forEach(e => e.update(now, dt)); this.spores.update(now, dt); this.hazards.forEach(h => h.update(now, dt));
    if (!p.dead) {
      const hurtbox = p.b;
      this.enemies.forEach(e => { const r = !e.dead && e.attackRect(); if (r && Phaser.Geom.Intersects.RectangleToRectangle(r, hurtbox)) p.hurt(Math.sign(p.b.center.x - e.b.center.x) || 1, 1, e.kind === 'beast' ? 460 : 320); });
      this.hazards.forEach(h => { const r = h.hitbox(now); if (r && Phaser.Geom.Intersects.RectangleToRectangle(r, hurtbox)) p.hurt(Math.sign(p.b.center.x - (r.x + r.width / 2)) || 1, h.dmg, h.kb); });
    }
    if (this.checkpoint !== this.savedCp) { this.savedCp = this.checkpoint; if (!this.noSave) Hooks.progress.saveCheckpoint({ ...this.checkpoint, run: this.snapshot() }, this.mapKey); }   // a Checkpoint object replaced it
    this.updateBossGate(); this.mapUpdate && this.mapUpdate(now, dt);
    if (window.TOUCH_NEAR && now - (this.nearAt || 0) > 120) {   // touch: show HIT only when a hittable thing is within melee reach
      this.nearAt = now; const b = p.b, reach = new Phaser.Geom.Rectangle(b.center.x - 130, b.top - 50, 260, b.height + 90);
      window.TOUCH_NEAR(!p.dead && this.targets.some(t => !t.dead && !t.lit && t.enabled !== false && t.rect && Phaser.Geom.Intersects.RectangleToRectangle(t.rect(), reach)));
    }
    if (this.zoneShown >= 0 && !p.dead) { const z = this.zoneAt(p.b.center.x); if (z > this.zoneShown) this.showZone(z); }   // only forward: walking back does not repeat the card
    const mp = this.pickups.find(o => o instanceof MovingPlatform); if (mp && this.mpChains) this.mpChains.flat().forEach(c => c.im.x = mp.r.x + c.dx);
    const aim = this.camAimX;   // at a puzzle (zones): frame the whole puzzle so its levers and switches sit mid-screen, not under the touch buttons
    cam.followOffset.x = Phaser.Math.Linear(cam.followOffset.x, aim != null ? Phaser.Math.Clamp(p.b.center.x - aim, -260, 260) : -p.face * 70, 0.04);
    if (this.camAimDY !== undefined) cam.followOffset.y = Phaser.Math.Linear(cam.followOffset.y, this.camAimDY != null ? this.camAimDY : 64, 0.04);   // zones: a puzzle can ask to look lower
    this.parallax();
  }
  parallax() {
    const cam = this.cameras.main;
    if (this.farTowerAt) this.farTowerAt(cam);   // DENAI lore: Menara Trigo on the horizon (Dunia 1 Tahap 1)
    this.bands.forEach(b => { const o = (((cam.scrollX * b.f) % 256) + 256) % 256; b.imgs.forEach((im, i) => im.x = -480 - o + i * 256); });
    const sy = cam.scrollY, dy = Math.min(0, sy);
    this.bands.forEach((b, k) => b.imgs.forEach(im => im.y = (k ? 210 : 0) - dy * b.f * 0.9));
    if (this.gapFill) { const c0 = this.bands[0].imgs[0], t0 = this.bands[1].imgs[0]; this.gapFill.setPosition(-480, c0.y + c0.displayHeight - 4).setSize(W + 960, Math.max(0, t0.y - c0.y - c0.displayHeight + 40)); }   // M1: white between the bands as they part when the camera climbs
    this.fill.y = 448 - dy * 0.27;
  }
}
