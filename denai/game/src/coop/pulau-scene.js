// Ekspedisi Berdua: one scene for the island (hub) and the six co-op levels (COOP-PLAN.md). Two players on two devices;
// this page simulates only its own player (the solo game's Player: same feel and Kedai character) and draws the partner.
// The server (workers/denai-coop, levels 'pulau' and 'p1'..'p6') owns the world state: plates, gates, levers, the seesaw,
// the crate, the lantern and the relics. No questions, no energy: a fall, or touching a creature, brings you back next to
// your partner. Controls: move, jump, Aksi (E / K / Enter, or the AKSI button) and TEMBAK (J, or the button): a shot
// knocks a creature out for a while (pulau-foes.js; Tahap 6 ends with the Cacing Gergasi). Talk with five fixed phrases and map pings.
// Each level has four acts (COOP-PLAN.md §11); springs, moving platforms, cracked blocks, stones, keys and the rope are
// in pulau-things.js.
import { W as VW, H as VH, R } from '../config.js';
import { GameAssets } from '../runtime/assets.js';
import { Player } from '../runtime/player.js';
import { UI } from '../runtime/ui.js';
import { RM } from '../runtime/motion.js';
import { Sign } from '../world/zones/mechanics.js';
import { credit } from '../learn/shop.js';
import { geometry, endTop, T, Y, G, WATER, BOTTOM, BODY, LAUNCH, LIGHT, REACH, HUB, nextOf, doorOpen, stars as starsFor } from './pulau/world.js';
import * as Prog from './pulau/progress.js';
import { Hud, EMOTES, FIVE } from './pulau-hud.js';
import { net } from './net.js';
import { runDemo, DEMOS } from './pulau/demo.js';
import { Projectiles } from '../runtime/projectiles.js';
import { Foes, Boss } from './pulau-foes.js';
import { Things } from './pulau-things.js';
import { show as showDial, misiStars, dayNo } from './pulau/misi.js';

const SEND_MS = 1000 / 15, ZOOM = 0.82;   // wider than solo play: both players should usually be on screen
const COLORS = ['blue', 'red', 'yellow', 'green'];
const TINT = { blue: 0x1cb0f6, red: 0xe04848, yellow: 0xf5b82e, green: 0x58b52a };
const other = (seat) => (seat === 1 ? 2 : 1);

export class PulauScene extends Phaser.Scene {
  constructor() { super('Pulau'); }
  preload() { GameAssets.load(this); }
  init(data) { this.levelId = (data && data.level) || HUB; this.startState = data && data.state; }

  create() {
    const geo = this.geo = geometry(this.levelId); this.dark = null; this.lightImg = null; this.sentOnce = false; this.tmPrev = false; this.crate = null; this.exitSpr = null; this.seen = {}; this.demo = null; this.demoTried = false; this.fiveAt = 0; this.fiveGot = 0; this.onLadder = false; this.climbing = false; this.nearAt = 0; this.progSavedAt = 0; this.pushToldAt = 0; this.startedAt = 0;
    this.isHub = this.levelId === HUB; this.done = false; this.started = false; this.leaving = false; this.menuOpen = false;
    this.cfg = { deathY: BOTTOM - 40 }; this.targets = []; this.frozen = false; this.safeUntil = 0; this.foes = null; this.boss = null; this.quietUntil = 0;
    this.world = null; this.partner = null; this.sentAt = 0; this.lastSent = ''; this.idleSent = 0; this.claimAt = {}; this.pushAt = 0; this.timeMs = 0;
    this.prog = Prog.load(); this.unlocked = this.prog.done; this.votes = {};
    this.physics.world.setBounds(0, geo.top - 400, geo.w, BOTTOM - geo.top + 800); this.physics.world.gravity.y = 0;
    // A slow device (long frames): the Player adds at most 34 ms of gravity a frame, so the physics must not step more
    // either, or jumps and springs float far too high. The game then runs in slow motion instead, and the moves are
    // stamped with this simulation clock, which the server's movement check is built for (movement.js, M3A).
    this.physics.disableUpdate(); this.simMs = 0;
    this.fx = GameAssets.emitters(this);
    ['gems', 'deaths'].forEach(k => this.registry.set(k, 0));
    this.allow = new Set(['move', 'jump', 'fire']);   // Player: the Pulse Blaster (no recoil jumps), no melee or dash in co-op
    window.TOUCH_ALLOW && window.TOUCH_ALLOW(new Set(['move', 'jump', 'melee', 'fire'])); window.TOUCH_LABEL && window.TOUCH_LABEL('melee', 'AKSI');
    window.TOUCH_NEAR && window.TOUCH_NEAR(false, true); window.TOUCH_SHOW && window.TOUCH_SHOW(true);
    this.backdrop(); this.buildWorld();
    this.projectiles = new Projectiles(this);
    this.things = new Things(this);
    if (geo.foes.length) this.foes = new Foes(this);
    if (geo.boss) this.boss = new Boss(this);
    const me = net.seat || 1, st = this.startState && (this.startState.players || []).find(p => p.seat === me);
    const sp = st && st.level === this.levelId ? { x: st.x, y: st.y } : geo.spawn[me];
    this.checkpoint = { x: sp.x, y: sp.y - BODY.h / 2 };
    this.player = new Player(this, sp.x, sp.y - BODY.h / 2); this.player.b.setMaxVelocity(900, 1250);
    const p = this.player, die = p.die.bind(p), input = p.input.bind(p);
    p.die = (fell) => { if (p.dead) return; net.action({ t: 'RESPAWN' }); this.sfx('disappear', 0.5); die(fell); };
    const fire = p.fire.bind(p); p.fire = (now, I, gr) => { fire(now, I, gr); net.action({ t: 'SHOT', d: p.face }); };   // the partner sees the shot
    p.input = () => { const i = input(); if (this.menuOpen || this.hud?.busy) { i.left = i.right = i.jump = i.down = 0; } if (this.carrying()) i.jump = 0; return i; };   // the lantern is heavy: no jumping
    this.colliders();
    this.monumentBuilt = false; this.monument();
    const cam = this.cameras.main; cam.setBounds(0, geo.top - 160, geo.w, BOTTOM - geo.top + 60).startFollow(p.zone, true, 0.14, 0.1).setDeadzone(24, 96).setFollowOffset(0, 60);
    cam.setBackgroundColor(geo.dark || geo.cave ? '#1a1f2e' : '#c3e3ff');
    this.fit(); this.scale.on('resize', this.fitBound = () => this.fit());
    const K = this.input.keyboard;
    ['E', 'K', 'ENTER'].forEach(k => K.on('keydown-' + k, () => this.aksi()));
    K.on('keydown-ESC', () => this.hud && this.hud.menu());
    K.on('keydown-SPACE', () => { if (this.done) this.hud.skip(); });
    for (let i = 0; i < EMOTES.length; i++) K.on('keydown-' + ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'][i], () => this.emote(i));
    this.pinging();
    this.hud = new Hud(this);
    this.off = net.on(m => this.onNet(m));
    this.events.once('shutdown', () => this.cleanup());
    if (this.startState) this.applyRoom(this.startState, true);
    net.arrive(this.levelId);
    this.hud.banner(this.isHub ? '' : 'Menunggu rakan…');
    if (!this.isHub) this.time.delayedCall(500, () => this.hud.learn(geo));
    else this.time.delayedCall(400, () => this.hud.toast(`Kamu P${me}. Pilih pintu dan masuk bersama rakan.`));
    window.__pulau = this;
  }
  cleanup() {
    this.scale.off('resize', this.fitBound); this.off && this.off(); this.hud && this.hud.destroy(); this.lightImg && this.lightImg.destroy(); this.dark = null; this.lightImg = null;
    window.TOUCH_LABEL && window.TOUCH_LABEL('melee', 'LIBAS');
  }
  fit() { this.cameras.main.setZoom(Math.min(this.scale.width / VW, this.scale.height / VH) * ZOOM); if (this.dark) this.sizeDark(); }
  sfx(n, v = 0.5) { try { if (!this.sound.locked && this.cache.audio.exists('sfx_' + n)) this.sound.play('sfx_' + n, { volume: v }); } catch (e) { /* never break the loop */ } }
  shake(i, d) { this.cameras.main.shake(d, i); }
  hitstop() {}
  /** A big title in the middle of the screen (the boss's entrance). */
  title(text, size = 96) {
    const cam = this.cameras.main, t = this.label(0, 0, text, size, '#FFCF3F').setScrollFactor(0).setDepth(60).setOrigin(0.5);
    const z = cam.zoom; t.setScale(1 / z).setPosition(cam.width / 2, cam.height * 0.32);
    if (RM()) { this.time.delayedCall(1600, () => t.destroy()); return; }
    t.setAlpha(0); this.tweens.add({ targets: t, alpha: 1, scale: { from: 0.4 / z, to: 1 / z }, duration: 320, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 400, onComplete: () => t.destroy() });
  }

  // ── drawing ──
  backdrop() {
    const dark = this.geo.dark || this.geo.cave;   // cave (Lombong): the dark cave sky, without the lantern's darkness
    this.bands = [['background_clouds', 0, -9, 0.1], ['background_fade_trees', 210, -8, 0.3]].map(([key, y, depth, f]) => {
      const n = Math.ceil((VW + 960) / 256) + 1, imgs = Array.from({ length: n }, () => this.add.image(0, y, key).setOrigin(0).setScale(R * 1.006).setDepth(depth).setScrollFactor(0).setTint(dark ? 0x39405a : 0xffffff));
      if (key === 'background_clouds' && !dark) imgs.forEach(im => im.setTexture(UI.smoothClouds(this)));
      return { imgs, f, y };
    });
    this.add.rectangle(-480, 466, VW + 960, 2400, dark ? 0x232a3d : 0xc3e3ff).setOrigin(0).setDepth(-8).setScrollFactor(0);
  }
  tile(x, y, f, d = 1) { return this.add.image(x - 0.64, y - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02).setDepth(d); }
  buildWorld() {
    const g = this.geo, set = g.set, S = this.solids = this.physics.add.staticGroup();
    const block = (x, y, w, h) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false); this.physics.add.existing(r, true); S.add(r); return r; };
    this.block = block;
    const runs = g.ground, P = 'terrain_' + set + '_block_';
    runs.forEach((r, i) => {
      const prev = runs[i - 1], next = runs[i + 1];
      const openL = !prev || prev.x1 < r.x0 || prev.y > r.y, openR = !next || next.x0 > r.x1 || next.y > r.y;
      const fill = this.add.tileSprite(r.x0, r.y + 32, (r.x1 - r.x0) / R, (BOTTOM + T - r.y - 32) / R, 'tiles', P + 'center').setOrigin(0).setScale(R).setDepth(0.99); fill.tilePositionY = 32 / R;
      const ta = openL && r.x0 > 0 ? r.x0 + T : r.x0, tb = openR && r.x1 < g.w ? r.x1 - T : r.x1;
      if (tb > ta) this.add.tileSprite(ta, r.y, (tb - ta) / R, (T - 2) / R, 'tiles', P + 'top').setOrigin(0).setScale(R).setDepth(1);
      const edge = (x, y, f, ox) => this.add.image(x, y, 'tiles', f).setOrigin(ox, 0).setScale(R * 1.02).setDepth(1.001);
      const depthTo = (n) => (!n ? BOTTOM : n.x0 > r.x1 || n.x1 < r.x0 ? BOTTOM : n.y);
      if (openL && r.x0 > 0) { edge(r.x0, r.y, P + 'top_left', 0); for (let y = r.y + T; y < depthTo(prev) && y < BOTTOM; y += T) edge(r.x0, y, P + 'left', 0); }
      if (openR && r.x1 < g.w) { edge(r.x1, r.y, P + 'top_right', 1); for (let y = r.y + T; y < depthTo(next) && y < BOTTOM; y += T) edge(r.x1, y, P + 'right', 1); }
      block(r.x0, r.y, r.x1 - r.x0, BOTTOM + 200 - r.y);
    });
    block(-64, -3000, 64, 6000); block(g.w, -3000, 64, 6000);
    this.waters = [];
    g.water.forEach(w => {
      const top = this.add.tileSprite(w.x0, WATER - 24, (w.x1 - w.x0) / R, 64 / R, 'tiles', 'water_top').setOrigin(0).setScale(R).setDepth(0.5);
      this.add.tileSprite(w.x0, WATER + 39, (w.x1 - w.x0) / R, (BOTTOM - WATER) / R, 'tiles', 'water').setOrigin(0).setScale(R).setDepth(0.5);
      this.waters.push(top);
    });
    this.time.addEvent({ delay: 420, loop: true, callback: () => { this.waterT = !this.waterT; this.waters.forEach(w => w.setFrame(this.waterT ? 'water_top_low' : 'water_top')); } });
    g.ledges.forEach(l => {
      for (let i = 0; i < l.n; i++) this.tile(l.x + i * T, l.y - 8, (l.n === 1 ? 'terrain_' + set + '_cloud' : 'terrain_' + set + '_horizontal_' + (i === 0 ? 'left' : i === l.n - 1 ? 'right' : 'middle')), 2);
      block(l.x, l.y, l.w, 40);
    });
    // gates and the plates that open them share a colour
    const color = {}; g.gates.forEach((gt, i) => { const c = COLORS[i % COLORS.length]; color[gt.id] = c; (gt.any || []).concat(gt.all || []).forEach(pid => { color['p:' + pid] = color['p:' + pid] || c; }); });
    this.gateObjs = g.gates.map(gt => {
      const c = color[gt.id], imgs = [];
      for (let k = 0; k < gt.rows; k++) imgs.push(this.tile(gt.x0, gt.bottom - (k + 1) * T, 'lock_' + c, 3));
      const body = block(gt.x0, gt.top, T, gt.bottom - gt.top);
      return { gt, imgs, body, open: false, c };
    });
    this.plateObjs = g.plates.map(pl => {
      const c = color['p:' + pl.id] || 'blue';
      const spr = this.add.image(pl.x, pl.y, 'tiles', 'switch_' + c).setOrigin(0.5, 1).setScale(R).setDepth(2.5);
      return { pl, spr, c, on: false };
    });
    this.leverObjs = g.levers.map((lv, i) => {
      const spr = this.add.image(lv.x, lv.y, 'tiles', 'lever_left').setOrigin(0.5, 1).setScale(R).setDepth(6);
      const ring = this.add.graphics().setDepth(6.5);
      const tag = this.label(lv.x, lv.y - 96, g.groups.find(q => q.id === lv.group)?.station ? 'Semak ' + (i % 2 ? 'B' : 'A') : 'Tuas ' + (i % 2 ? 'B' : 'A'), 18);
      return { lv, spr, ring, tag, left: 0, done: false };
    });
    // Misi Berdua: each station's board (the two questions) and its two dials; the questions come from the server
    this.stationObjs = g.stations.map(sq => {
      this.add.image(sq.x, sq.y, 'tiles', 'sign').setOrigin(0.5, 1).setScale(R).setDepth(2.4);
      const board = this.add.text(sq.x, sq.y - 70, '…', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '22px', fontStyle: '800', color: '#ffffff', backgroundColor: '#233B2C', align: 'center', padding: { x: 14, y: 8 }, lineSpacing: 2, resolution: 2 }).setOrigin(0.5, 1).setDepth(7);
      const dials = sq.dials.map((d, k) => ({ d, spr: this.add.image(d.x, d.y, 'tiles', 'block_exclamation').setOrigin(0.5, 1).setScale(R).setDepth(2.4),
        val: this.label(d.x, d.y - 70, (k ? 'B' : 'A') + ' = 0', 28, '#FFCF3F') }));
      return { sq, board, dials, key: '', done: false, off: false };
    });
    this.bridgeObjs = g.bridges.map(b => {
      const imgs = []; for (let x = b.x0; x < b.x1; x += T) imgs.push(this.tile(x, b.y - 2, 'bridge', 2).setVisible(false));
      const body = block(b.x0, b.y, b.x1 - b.x0, 24); body.body.enable = false;
      return { b, imgs, body, on: false };
    });
    this.anchorObjs = g.anchors.map(a => {
      const spr = this.add.image(a.x, a.y, 'tiles', 'rop_attached').setOrigin(0.5, 1).setScale(R).setDepth(5);
      const tag = this.label(a.x, a.y - 80, a.bridge ? 'Jambatan' : 'Tangga', 18);
      return { a, spr, tag, on: false, rungs: [] };
    });
    this.ladders = [];
    this.seesawObjs = g.seesaws.map(ss => {
      this.add.image(ss.pivot, ss.base, 'tiles', 'block_strong_empty').setOrigin(0.5, 1).setScale(R * 0.9).setDepth(2);
      const plank = this.add.container(ss.pivot, ss.base - 48).setDepth(2.2);
      for (let i = -2; i < 2; i++) plank.add(this.add.image(i * T + T / 2, 0, 'tiles', 'bridge').setScale(R));
      const end = (side) => { const r = this.add.rectangle((ss[side][0] + ss[side][1]) / 2, 0, ss[side][1] - ss[side][0], 16).setVisible(false); this.physics.add.existing(r, true); return r; };
      const o = { ss, plank, ends: { L: end('L'), R: end('R') }, tilt: null };
      this.setTilt(o, ss.tilt, true);
      return o;
    });
    if (g.crate) {
      const c = this.add.container(g.crate.x, g.crate.y - T).setDepth(4);
      c.add([this.add.image(0, 0, 'tiles', 'block_planks').setOrigin(0).setScale(R * 1.02), this.add.image(T, 0, 'tiles', 'block_planks').setOrigin(0).setScale(R * 1.02),
        this.add.image(T, T / 2, 'tiles', 'weight').setScale(R * 0.7)]);
      const body = this.add.rectangle(g.crate.x + T, g.crate.y - T / 2, 2 * T, T).setVisible(false); this.physics.add.existing(body, true);
      this.crate = { c, body, x: g.crate.x, tx: g.crate.x };
      this.label(g.crate.x + T, g.crate.y - T - 24, 'Kotak gergasi', 16).setName('crateTag');
    }
    this.postObjs = g.posts.map(po => ({ po, spr: this.add.image(po.x, po.y, 'tiles', 'torch_off').setOrigin(0.5, 1).setScale(R).setDepth(3) }));
    this.winchObjs = g.winches.map(w => { const spr = this.add.image(w.x, w.y, 'tiles', 'lever').setOrigin(0.5, 1).setScale(R).setDepth(6); this.label(w.x, w.y - 92, 'Tarik tali', 16); return { w, spr }; });
    this.lanternSpr = g.posts.length ? this.add.sprite(0, 0, 'tiles', 'torch_on_a').setOrigin(0.5, 1).setScale(R).setDepth(21) : null;
    if (this.lanternSpr) this.time.addEvent({ delay: 220, loop: true, callback: () => this.lanternSpr.setFrame(this.lanternSpr.frame.name === 'torch_on_a' ? 'torch_on_b' : 'torch_on_a') });
    this.crystalObjs = g.crystals.map(c => {
      const img = this.tile(c.x, c.y, 'block_blue', 2.4).setAlpha(0);
      const r = this.add.rectangle(c.x + T / 2, c.y + T / 2, T, T).setVisible(false); this.physics.add.existing(r, true); r.body.enable = false;
      return { c, img, body: r, lit: false };
    });
    this.relicObjs = g.relics.map(r => {
      const spr = this.add.image(r.x, r.y, 'tiles', 'star').setScale(R * 0.9).setDepth(8);
      if (!RM()) this.tweens.add({ targets: spr, y: r.y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return { r, spr, got: false };
    });
    if (g.exit) {
      if (g.exit.flag) { const f = this.add.sprite(g.exit.x, g.exit.y, 'tiles', 'flag_off').setOrigin(0.5, 1).setScale(R * 1.3).setDepth(3); this.exitSpr = f; }
      else { this.add.image(g.exit.x, g.exit.y, 'tiles', 'door_open').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3); this.add.image(g.exit.x, g.exit.y - 79, 'tiles', 'door_open_top').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3); }
      this.label(g.exit.x, g.exit.y - (g.exit.flag ? 120 : 176), g.exit.flag ? 'Pacak bendera berdua' : 'Keluar berdua', 18);
    }
    g.signs.forEach(s => new Sign(this, s.x, s.y, s.text));
    this.doorObjs = g.doors.map(d => {
      const prog = this.prog.stars[d.n ? 'p' + d.n : d.id] || 0;   // n 0: the Misi Berdua door (its best stars under its id)
      const door = this.add.image(d.x, d.y, 'tiles', 'door_open').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
      const top = this.add.image(d.x, d.y - 79, 'tiles', 'door_open_top').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
      const num = this.label(d.x, d.y - 236, d.tag, 48);
      const name = this.label(d.x, d.y - 186, geometry(d.id).name, 22);
      const dly = geometry(d.id).daily, today = dly && Prog.dailyDone(this.prog, dayNo());   // Cabaran Harian: done today or not
      const st = this.label(d.x, d.y - 158, dly ? (today ? `Siap hari ini · ${this.prog.daily.n} hari` : 'Soalan hari ini!') : prog ? '★'.repeat(prog) + '☆'.repeat(3 - prog) : '', 18).setColor('#FFCF3F');
      const lock = this.add.image(d.x, d.y - 46, 'tiles', 'lock_yellow').setScale(R * 0.9).setDepth(4);
      return { d, door, top, num, name, st, lock };
    });
    if (this.doorObjs.length) this.showDoors();
    g.torches.forEach(t => this.add.image(t.x, t.y, 'tiles', 'torch_on_a').setOrigin(0.5, 1).setScale(R).setDepth(2.2));
    if (g.dark) this.makeDark();
  }
  label(x, y, text, size, color = '#ffffff') {
    return this.add.text(x, y, text, { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: size + 'px', fontStyle: '800', color, stroke: '#233B2C', strokeThickness: Math.min(8, Math.max(4, size / 5)), align: 'center', resolution: 2 }).setOrigin(0.5, 1).setDepth(7);
  }
  showDoors() {
    this.doorObjs.forEach(o => {
      const open = doorOpen(o.d.n, this.unlocked);
      o.door.setFrame(open ? 'door_open' : 'door_closed'); o.top.setFrame(open ? 'door_open_top' : 'door_closed_top');
      o.lock.setVisible(!open); o.num.setColor(open ? (this.prog.stars[o.d.n ? 'p' + o.d.n : o.d.id] ? '#FFCF3F' : '#ffffff') : '#C9D2CC');
    });
  }
  setTilt(o, tilt, quiet) {
    if (o.tilt === tilt) return; o.tilt = tilt;
    for (const side of ['L', 'R']) { const r = o.ends[side]; r.setY(endTop(o.ss, side, tilt) + 8); r.body.updateFromGameObject(); }
    const ang = tilt === 1 ? 21 : -21;
    if (quiet || RM()) o.plank.setAngle(ang); else { this.tweens.add({ targets: o.plank, angle: ang, duration: 160, ease: 'Quad.easeOut' }); this.sfx('bump', 0.5); }
  }

  colliders() {
    const p = this.player, ph = this.physics;
    ph.add.collider(p.zone, this.solids);
    this.seesawObjs.forEach(o => ['L', 'R'].forEach(s => ph.add.collider(p.zone, o.ends[s])));
    if (this.crate) ph.add.collider(p.zone, this.crate.body);
    this.things.colliders(p.zone);
    this.crystalObjs.forEach(o => ph.add.collider(p.zone, o.body));
    // the partner's head is a platform (only from above)
    const hz = this.head = this.add.zone(-500, -500, 52, 12); ph.add.existing(hz); hz.body.setAllowGravity(false).setImmovable(true);
    hz.body.checkCollision.down = false; hz.body.checkCollision.left = false; hz.body.checkCollision.right = false;
    ph.add.collider(p.zone, hz, null, () => !!this.partner && !this.partner.gone && p.b.velocity.y >= -20 && p.b.bottom <= hz.body.top + 12);
    // and the rest of the partner's body is solid too (Pico Park style): bump into each other, push each other along.
    // Only a light overlap is separated, so two players who end up inside each other (a respawn) simply walk apart.
    const sz = this.side = this.add.zone(-500, -500, 36, BODY.h - 18); ph.add.existing(sz); sz.body.setAllowGravity(false).setImmovable(true); sz.body.checkCollision.up = false;
    ph.add.collider(p.zone, sz, null, () => { const q = this.partner; return !!q && !q.gone && q.here !== false && q.connected !== false && !q.climbing && !this.climbing && !p.dead && !this.pushingPartner && Math.abs(p.b.center.x - q.x) > 22; });
  }

  // ── darkness (Gua Gelap): only light circles show the cave; crystals stand only in the lantern's light ──
  makeDark() {
    if (!this.textures.exists('pulau-light')) {
      const c = this.textures.createCanvas('pulau-light', 256, 256), x = c.getContext(), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.65, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); c.refresh();
    }
    this.lightImg = this.make.image({ key: 'pulau-light', add: false });
    this.sizeDark();
  }
  sizeDark() {
    const cam = this.cameras.main, w = Math.ceil(this.scale.width / cam.zoom) + 64, h = Math.ceil(this.scale.height / cam.zoom) + 64;
    if (this.dark && this.dark.width >= w && this.dark.height >= h) return;
    this.dark && this.dark.destroy(); this.dark = this.add.renderTexture(0, 0, w, h).setOrigin(0).setDepth(30);
  }
  drawDark(lights) {
    const v = this.cameras.main.worldView, rt = this.dark; rt.setPosition(v.x - 32, v.y - 32);
    rt.clear(); rt.fill(0x05070d, 0.94);
    for (const l of lights) { this.lightImg.setScale(l.r * 2 / 256).setPosition(l.x - rt.x, l.y - rt.y); rt.erase(this.lightImg); }
  }

  // ── state from the server ──
  applyRoom(rs, quiet) {
    if (rs.done !== undefined && rs.done !== this.unlocked) { this.unlocked = Math.max(rs.done, this.prog.done); if (this.doorObjs.length) this.showDoors(); this.monument(); }
    if (rs.game && rs.game.level === this.levelId) this.applyWorld(rs.game, quiet);
    for (const p of rs.players || []) if (p.seat !== net.seat) this.partnerState(p);
    if (!(rs.players || []).some(p => p.seat !== net.seat) && this.partner) this.partner.gone = true;
    const ph = rs.phase; if (ph && ph.level === this.levelId && ph.started && !this.started) this.begin();
    this.hud && this.hud.chip();
  }
  begin() { this.started = true; this.startedAt = this.time.now; this.hud.banner(''); }
  applyWorld(w, quiet) {
    const prev = this.world; this.world = w;
    this.gateObjs.forEach(o => {
      const open = !!w.gates[o.gt.id]; if (open === o.open) return; o.open = open; o.body.body.enable = !open;
      o.imgs.forEach((im, k) => { this.tweens.killTweensOf(im); if (quiet || RM()) im.setAlpha(open ? 0 : 1); else this.tweens.add({ targets: im, alpha: open ? 0 : 1, duration: 180, delay: k * 40 }); });
      if (!quiet) this.sfx(open ? 'magic' : 'bump', 0.35);
      o.until = w.timed[o.gt.id] ? this.time.now + w.timed[o.gt.id] : 0;
    });
    this.plateObjs.forEach(o => { const on = !!w.plates[o.pl.id]; if (on !== o.on) { o.on = on; o.spr.setFrame('switch_' + o.c + (on ? '_pressed' : '')); if (!quiet && on) this.sfx('select', 0.3); } });
    this.leverObjs.forEach(o => {
      const done = !!(o.lv.group && w.groups[o.lv.group]) && !w.timed[this.gateOfGroup(o.lv.group)];
      o.left = w.pulled[o.lv.id] ? this.time.now + w.pulled[o.lv.id] : 0; o.done = done && !this.groupTimed(o.lv.group);
      o.spr.setFrame(o.done ? 'lever' : o.left ? 'lever_right' : 'lever_left'); o.tag.setAlpha(o.done ? 0.45 : 1);
    });
    this.bridgeObjs.forEach(o => {
      const on = !!w.bridges[o.b.id]; if (on === o.on) return; o.on = on; o.body.body.enable = on;
      o.imgs.forEach((im, k) => { im.setVisible(on); if (!quiet && !RM()) { im.setAlpha(0).setY(im.y - 30); this.tweens.add({ targets: im, alpha: 1, y: im.y + 30, duration: 260, delay: k * 60, ease: 'Back.easeOut' }); } });
      if (!quiet) this.sfx('magic', 0.5);
    });
    this.anchorObjs.forEach(o => {
      const on = !!w.anchors[o.a.id]; if (on === o.on) return; o.on = on; o.tag.setAlpha(0.45); o.spr.setFrame('rope');
      if (o.a.ladder) { const L = o.a.ladder; for (let y = L.top + 32, i = 0; y < L.bottom + 32; y += T, i++) o.rungs.push(this.tile(L.x - 32, y, i === 0 ? 'ladder_top' : y + T >= L.bottom + 32 ? 'ladder_bottom' : 'ladder_middle', 1.8)); this.ladders.push(L); }
      if (!quiet) this.sfx('magic', 0.5);
    });
    this.seesawObjs.forEach(o => this.setTilt(o, w.seesaws[o.ss.id], quiet));
    if (this.foes) this.foes.sync(w);
    if (this.boss) this.boss.sync(w.boss);
    this.things.sync(w, quiet);
    if (w.misi) this.syncMisi(w.misi, quiet);
    if (this.crate && w.crate !== null && w.crate !== undefined) this.moveCrate(w.crate, quiet);
    this.relicObjs.forEach(o => { if (w.relics[o.r.id] && !o.got) this.takeRelic(o, w.relics[o.r.id], true); });
    this.hud && this.hud.relics(w.relicTotal || 0, this.geo.relics.length);
    if (w.gates && Object.values(w.gates).some(Boolean)) Object.keys(w.gates).forEach((k) => { if (w.gates[k]) this.seen[k] = true; });
    if (this.seesawObjs.some((o) => o.tilt !== o.ss.tilt)) this.seen.flip = true;
    if (this.geo.crate && w.crate !== null && w.crate !== undefined && w.crate !== this.geo.crate.x) this.seen.crate = true;
    if (w.completed && !this.done && prev) this.finish();
  }
  syncMisi(m, quiet) {
    for (const o of this.stationObjs) {
      const st = m.stations[o.sq.id]; if (!st) continue;
      o.off = !!st.off;
      if (st.off) {   // Lombong: closed this round (another station is open instead)
        if (o.key !== 'off') { o.key = 'off'; o.board.setText('Stesen tutup\npusingan ini').setBackgroundColor('#5b6670').setAlpha(0.85); o.dials.forEach(dd => { dd.val.setText('—'); dd.spr.setFrame('block_exclamation').setAlpha(0.45); }); this.leverObjs.forEach(l => { if (l.lv.group === o.sq.id) { l.spr.setAlpha(0.45); l.tag.setText('Tutup'); } }); }
        o.done = false; continue;
      }
      const key = st.lines.join('|') + st.done;
      if (key !== o.key) {
        if (o.key === 'off' || o.key === '') { o.board.setAlpha(1); o.dials.forEach(dd => dd.spr.setAlpha(1)); this.leverObjs.forEach((l, i) => { if (l.lv.group === o.sq.id) { l.spr.setAlpha(1); l.tag.setText('Semak ' + (i % 2 ? 'B' : 'A')); } }); }
        o.key = key; o.board.setText(`${st.topic}\n${st.lines.join('\n')}`).setBackgroundColor(st.done ? '#2e7d12' : '#233B2C');
      }
      o.dials.forEach((dd, k) => { const D = k ? st.B : st.A, t = `${k ? 'B' : 'A'} = ${showDial(st.v[k], D.fmt)}`; if (dd.val.text !== t) { dd.val.setText(t); if (!quiet && !RM()) { this.tweens.killTweensOf(dd.val); dd.val.setScale(1.25); this.tweens.add({ targets: dd.val, scale: 1, duration: 140 }); } } dd.spr.setFrame(st.done ? 'block_exclamation_active' : 'block_exclamation'); });
      if (st.done && !o.done && !quiet) { this.fx.stars.explode(18, o.sq.x, o.sq.y - 120); this.sfx('magic', 0.6); }
      o.done = st.done;
    }
    this.hud && this.hud.misi(m.solved, m.need, m.wrong);
  }
  gateOfGroup(gid) { const gt = this.geo.gates.find(g => g.group === gid); return gt ? gt.id : null; }
  groupTimed(gid) { const gr = this.geo.groups.find(g => g.id === gid); return !!(gr && gr.openMs); }
  moveCrate(x, quiet) {
    const c = this.crate; if (c.tx === x) return; c.tx = x;
    if (quiet || RM()) { c.x = x; this.placeCrate(); return; }
    this.tweens.killTweensOf(c); this.tweens.add({ targets: c, x, duration: 120, onUpdate: () => this.placeCrate() }); this.sfx('bump', 0.25);
  }
  placeCrate() {
    const c = this.crate, g = this.geo.crate, dx = c.x + T - c.body.x;
    c.c.setX(c.x); c.body.setX(c.x + T); c.body.body.updateFromGameObject();
    const t = this.children.getByName('crateTag'); t && t.setX(c.x + T);
    const b = this.player.b; if (b.touching.down && Math.abs(b.bottom - (g.y - T)) < 6 && b.right > c.x - 2 && b.left < c.x + 2 * T + 2) this.player.zone.x += dx;   // riding on top
  }
  // Being pushed by the partner moves my body directly, so it must stop at whatever is solid: walls, the giant crate and
  // closed gates (found while filming the trailer: P2 walking into P1 squeezed P1 through the crate).
  shove(dx) {
    const b = this.player.b;
    if ((dx > 0 && (b.blocked.right || b.touching.right)) || (dx < 0 && (b.blocked.left || b.touching.left))) return;
    const walls = [];
    if (this.crate) { const g = this.geo.crate; walls.push({ x0: this.crate.x, x1: this.crate.x + g.w, top: g.y - g.h, bottom: g.y }); }
    for (const o of this.gateObjs || []) if (o.body.body.enable) walls.push({ x0: o.gt.x0, x1: o.gt.x1, top: o.gt.top, bottom: o.gt.bottom });
    for (const w of walls) {
      if (!(b.bottom > w.top + 4 && b.top < w.bottom)) continue;
      if (dx > 0 && b.right <= w.x0 + 1) dx = Math.min(dx, Math.max(0, w.x0 - b.right));
      if (dx < 0 && b.left >= w.x1 - 1) dx = Math.max(dx, Math.min(0, w.x1 - b.left));
    }
    if (dx) this.player.zone.x += dx;
  }
  takeRelic(o, by, quiet) {
    if (o.got) return; o.got = true; this.tweens.killTweensOf(o.spr);
    if (quiet) { o.spr.destroy(); return; }
    this.fx.stars.explode(14, o.r.x, o.r.y); this.fx.ring.emitParticleAt(o.r.x, o.r.y); this.sfx('gem', 0.6);
    this.tweens.add({ targets: o.spr, y: o.r.y - 50, alpha: 0, scale: R * 1.8, duration: 380, onComplete: () => o.spr.destroy() });
    this.hud.toast(by === net.seat ? 'Relik dijumpai!' : 'Rakan jumpa relik!');
  }

  // ── the partner ──
  partnerState(p) { this.partnerMove({ seat: p.seat, x: p.x, y: p.y, snap: !this.partner, look: p.look }); if (this.partner) { this.partner.connected = p.connected !== false; this.partner.here = p.level === this.levelId && p.arrived !== false; } }
  partnerMove(m) {
    if (!this.partner) {
      const look = m.look || 'green', spr = this.add.sprite(m.x, m.y, 'chars', `character_${look}_idle`).setOrigin(0.5, 1).setScale(R).setDepth(19);
      const tag = this.add.text(m.x, m.y - 92, `P${m.seat}`, { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '18px', fontStyle: '800', color: '#fff', backgroundColor: m.seat === 1 ? '#2e7d12' : '#c2185b', padding: { x: 6, y: 2 }, resolution: 2 }).setOrigin(0.5, 1).setDepth(19);
      this.partner = { seat: m.seat, look, spr, tag, x: m.x, y: m.y, tx: m.x, ty: m.y, vx: 0, grounded: true, connected: true, here: true, gone: false, face: 1, dx: 0 };
    }
    const q = this.partner; if (m.look && m.look !== q.look) q.look = m.look;
    q.tx = m.x; q.ty = m.y; if (m.vx !== undefined) q.vx = m.vx; if (m.grounded !== undefined) q.grounded = m.grounded; q.climbing = !!m.climbing;
    if (m.snap || Math.hypot(q.tx - q.x, q.ty - q.y) > 360) { q.x = q.tx; q.y = q.ty; }
  }
  drawPartner(now, dt) {
    const q = this.partner; if (!q) { this.head.body.reset(-500, -500); this.side.body.reset(-500, -500); return; }
    const k = 1 - Math.pow(0.0001, Math.min(dt, 50) / 1000 * 3), x0 = q.x; q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.dx = q.x - x0;
    if (Math.abs(q.vx) > 20) q.face = Math.sign(q.vx);
    const f = q.climbing ? (Math.floor(now / 160) % 2 ? 'climb_a' : 'climb_b') : !q.grounded ? 'jump' : Math.abs(q.vx) > 30 ? (Math.floor(now / 130) % 2 ? 'walk_b' : 'walk_a') : 'idle';
    const vis = !q.gone && q.here !== false;
    q.spr.setFrame(this.textures.get('chars').has(`character_${q.look}_${f}`) ? `character_${q.look}_${f}` : `character_${q.look}_idle`).setPosition(q.x, q.y + 1).setFlipX(q.face < 0).setAlpha(!vis ? 0 : q.connected ? 1 : 0.45);
    q.tag.setPosition(q.x, q.y - 92).setAlpha(vis ? 1 : 0);
    // riding on the partner's head: move with them
    const b = this.player.b, onHead = vis && b.touching.down && Math.abs(b.bottom - (q.y - BODY.h)) < 8 && Math.abs(b.center.x - q.x) < 40;
    if (onHead && Math.abs(q.dx) < 40) this.player.zone.x += q.dx;
    const mdx = b.center.x - q.x;   // pushed: the partner walks into my body (their page lets them, see pushTick)
    if (vis && !onHead && !this.player.dead && Math.abs(mdx) < 38 && Math.abs(b.bottom - q.y) < 30 && q.dx && Math.sign(q.dx) === Math.sign(mdx || 1) && Math.abs(q.dx) < 20) this.shove(q.dx);
    if (vis) { this.head.body.reset(q.x, q.y - BODY.h + 6); this.side.body.reset(q.x, q.y - (BODY.h - 18) / 2); } else { this.head.body.reset(-500, -500); this.side.body.reset(-500, -500); }
  }

  // ── what the player can use (Aksi) ──
  carrying() { const L = this.world && this.world.lantern; return !!L && L.by === net.seat; }
  nearest() {
    const b = this.player.b, x = b.center.x, y = b.bottom, w = this.world || {}, near = (o, rx = REACH.actX, ry = REACH.actY) => Math.abs(x - o.x) <= rx && Math.abs(y - o.y) <= ry;
    if (this.isHub) { const d = this.geo.doors.find(d => near(d, 44, 20)); if (d) return { kind: 'door', d }; }
    const shut = (gid) => (this.stationObjs || []).some(o => o.off && o.sq.id === gid);
    for (const o of this.leverObjs) if (!o.done && !shut(o.lv.group) && near(o.lv)) return { kind: 'lever', id: o.lv.id };
    for (const o of this.stationObjs || []) if (!o.done && !o.off) for (const dd of o.dials) if (near(dd.d)) return { kind: 'dial', id: dd.d.id };
    for (const o of this.anchorObjs) if (!o.on && near(o.a)) return { kind: 'anchor', id: o.a.id };
    const L = w.lantern;
    if (L) {
      for (const o of this.postObjs) if (near(o.po) && ((L.by === net.seat && !L.post) || (!L.by && L.post === o.po.id))) return { kind: 'post', id: o.po.id };
      for (const o of this.winchObjs) if (near(o.w) && !L.by && L.post === o.w.from) return { kind: 'winch', id: o.w.id };
    }
    const q = this.partner; if (q && !q.gone && q.here !== false && Math.abs(q.x - x) < 90 && Math.abs(q.y - y) < 140) return { kind: 'five' };   // 140: the partner is still in their high-five hop
    return null;
  }
  aksi() {
    if (this.done) { this.hud.skip(); return; }
    if (this.menuOpen || this.hud.busy || this.player.dead) return;
    const n = this.nearest(); if (!n) { this.hud.toast('Tiada apa untuk diguna di sini'); return; }
    if (n.kind === 'five') { this.highFive(true); return; }
    if (n.kind === 'door') {
      if (!doorOpen(n.d.n, this.unlocked)) { this.hud.toast(`Pintu ${n.d.n} terkunci: siapkan tahap ${n.d.n - 1} dulu`); return; }
      const q = this.partner, there = q && !q.gone && Math.abs(q.x - n.d.x) < 52 && Math.abs(q.y - n.d.y) < 24;
      if (!there) { this.hud.toast('Panggil rakan ke pintu ini. Masuk berdua!'); return; }
      net.action({ t: 'TRANSITION', level: n.d.id }); return;
    }
    if (n.kind === 'dial') { net.action({ t: 'ACT', id: n.id + (this.player.face < 0 ? 'm' : 'p') }); this.sfx('select', 0.35); return; }
    net.action({ t: 'ACT', id: n.id });
    if (n.kind === 'lever') { const o = this.leverObjs.find(q => q.lv.id === n.id); o.spr.setFrame('lever_right'); this.sfx('select', 0.5); }
  }
  // High five: Aksi next to the partner. Both pressing within 1.5 s is a "Geng!" combo with a bigger burst.
  highFive(mine) {
    const now = this.time.now, q = this.partner, b = this.player.b; if (!q) return;
    if (mine) { if (now - this.fiveAt < 700) return; this.fiveAt = now; net.emote(FIVE); if (b.blocked.down || b.touching.down) b.setVelocityY(-420); }
    else this.fiveGot = now;
    const combo = Math.abs(this.fiveAt - this.fiveGot) < 1500 && this.fiveAt && this.fiveGot;
    const x = (b.center.x + q.x) / 2, y = Math.min(b.top, q.y - BODY.h) - 10;
    this.fx.stars.explode(combo ? 28 : 10, x, y); if (combo) this.fx.ring.emitParticleAt(x, y);
    this.sfx(combo ? 'magic' : 'coin', 0.6);
    const t = this.add.text(x, y - 10, combo ? 'Geng berdua!' : '✋', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: combo ? '34px' : '40px', fontStyle: '800', color: '#FFCF3F', stroke: '#233B2C', strokeThickness: 6, resolution: 2 }).setOrigin(0.5, 1).setDepth(27);
    this.tweens.add({ targets: t, y: t.y - 50, alpha: { from: 1, to: 0 }, scale: { from: 0.6, to: 1.2 }, duration: RM() ? 10 : 900, onComplete: () => t.destroy() });
    if (combo) { this.fiveAt = 0; this.fiveGot = 0; } else if (!mine) this.hud.toast('Rakan high five! Tekan AKSI dekat rakan untuk balas ✋');
  }
  emote(i) { if (!EMOTES[i]) return; net.emote(i); this.bubble(this.player.b.center.x, this.player.b.top, EMOTES[i].text, true); }
  bubble(x, y, text, mine) {
    const t = this.add.text(x, y - 20, text, { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '22px', fontStyle: '800', color: '#233B2C', backgroundColor: mine ? '#E8F6FF' : '#FFF6D8', padding: { x: 10, y: 4 }, resolution: 2 }).setOrigin(0.5, 1).setDepth(26);
    this.tweens.add({ targets: t, y: t.y - 24, alpha: { from: 1, to: 0 }, delay: 1800, duration: 600, onComplete: () => t.destroy() });
    return t;
  }
  pinging() {   // a click (mouse) or a long press (touch) on the world puts a marker where the partner can see it
    let hold = null;
    this.input.on('pointerdown', (p) => {
      if (this.menuOpen) return;
      if (!p.wasTouch) { if (p.button === 0) this.ping(p.worldX, p.worldY, true); return; }
      hold = this.time.delayedCall(450, () => { hold = null; this.ping(p.worldX, p.worldY, true); });
    });
    const cancel = () => { if (hold) { hold.remove(false); hold = null; } };
    this.input.on('pointerup', cancel); this.input.on('pointermove', (p) => { if (p.getDistance() > 24) cancel(); });
  }
  ping(x, y, mine) {
    if (mine) net.ping(x, y);
    const c = mine ? 0x1cb0f6 : 0xffcf3f, ring = this.add.circle(x, y, 26).setStrokeStyle(5, c).setDepth(27), dot = this.add.circle(x, y, 7, c).setDepth(27);
    this.tweens.add({ targets: ring, scale: { from: 0.4, to: 1.6 }, alpha: { from: 1, to: 0 }, duration: 700, repeat: 2 });
    this.time.delayedCall(2400, () => { ring.destroy(); dot.destroy(); });
    if (!mine) { this.sfx('select', 0.6); this.hud.pingAt = { x, y, until: this.time.now + 3000 }; }
  }

  // ── network ──
  onNet(m) {
    switch (m.t) {
      case 'ROOM_STATE': this.applyRoom(m); break;
      case 'ARRIVED': if (m.state) this.applyRoom(m.state); if (!this.sentOnce) this.placeLocal(m.x, m.y); break;
      case 'WORLD': if (m.game && m.game.level === this.levelId) this.applyWorld(m.game); break;
      case 'LEVEL_START': if (m.level === this.levelId) this.begin(); break;
      case 'PLAYER_MOVED': if (m.seat === net.seat) { if (m.correction) this.placeLocal(m.x, m.y); } else this.partnerMove(m); break;
      case 'PLAYER_RESPAWNED':
        if (m.seat === net.seat) { this.checkpoint = { x: m.x, y: m.y - BODY.h / 2 }; this.safeUntil = this.time.now + 1500; if (!this.player.dead) this.placeLocal(m.x, m.y); }
        else this.partnerMove({ ...m, snap: true });
        break;
      case 'LAUNCH': if (m.seat === net.seat) this.launch(); else this.hud.toast('Rakan terpelanting!'); break;
      case 'SEESAW': break;
      case 'ACTED': this.acted(m); break;
      case 'FOE': if (this.foes) this.foes.knocked(m.id, m.ms); break;
      case 'BOSS': if (this.boss) this.boss.event(m); break;
      case 'CRUMBLE': case 'STONE': case 'KEY': this.things.event(m); break;
      case 'SHOT': if (this.partner && m.seat !== net.seat && this.partner.here !== false) this.projectiles.shoot(this.partner.x + m.d * 34, this.partner.y - BODY.h / 2 - 12, { x: m.d, y: 0 }, true); break;
      case 'CRATE': if (this.crate) this.moveCrate(m.x); break;
      case 'DIAL': break;   // the WORLD that follows carries the new value
      case 'COIN_TAKEN': { const o = this.relicObjs.find(q => q.r.id === m.id); o && this.takeRelic(o, m.seat, false); this.hud.relics(m.total, this.geo.relics.length); break; }
      case 'EMOTE': if (m.e === FIVE) { this.highFive(false); break; } if (this.partner && EMOTES[m.e]) { this.bubble(this.partner.x, this.partner.y - BODY.h, EMOTES[m.e].text, false); this.sfx('select', 0.5); this.hud.toast('Rakan: ' + EMOTES[m.e].text); } break;
      case 'PING': this.ping(m.x, m.y, false); break;
      case 'VOTE': if (m.seat !== net.seat) { this.votes[m.seat] = m.level; this.hud.vote(m.level); } break;
      case 'GO': this.go(m.level, m.reason); break;
      case 'LEVEL_COMPLETE': if (m.level === this.levelId) this.finish(); break;
      case 'PLAYER_LEFT': if (m.seat !== net.seat) { this.hud.toast(m.reason === 'leave' || m.reason === 'expired' ? 'Rakan keluar dari bilik' : m.reason === 'transition' ? '' : 'Rakan terputus… menunggu'); if (this.partner && (m.reason === 'leave' || m.reason === 'expired')) this.partner.gone = true; } this.hud.chip(); break;
      case 'PLAYER_JOINED': if (m.seat !== net.seat) { this.hud.toast(m.rejoined ? 'Rakan kembali!' : 'Rakan masuk!'); if (this.partner) this.partner.gone = false; } break;
      case 'ERROR': this.error(m.code); break;
      case '_STATUS': this.hud.chip(); if (m.status === 'refused') this.hud.toast('Bilik ditutup'); if (m.status === 'connected') net.arrive(this.levelId); break;
    }
  }
  error(code) {
    if (this.time.now < this.quietUntil && ['TOO_FAR', 'ALREADY_DONE', 'HANDS_FULL', 'NO_KEY'].includes(code)) return;   // keys and locks are used by touching them
    const say = { DOOR_NEEDS_BOTH: 'Berdua mesti berdiri di pintu', DOOR_LOCKED: 'Pintu itu belum dibuka', TOO_FAR: 'Dekati dulu', NO_LANTERN: 'Tanglung tiada di tiang seberang',
      NOTHING_HERE: 'Tanglung tiada di sini', NO_KEY: 'Bawa kunci dulu', HANDS_FULL: 'Satu kunci sahaja', LEVEL_NOT_COMPLETE: 'Siapkan tahap ini dulu', STATION_OFF: 'Stesen ini tutup pusingan ini: cari stesen lain', ALREADY_DONE: '' }[code];
    if (say) this.hud.toast(say);
  }
  acted(m) {
    const mine = m.seat === net.seat;
    if (m.kind === 'lever' && this.boss && m.group === this.geo.boss.group && m.boss) {   // Tahap 6: the levers wake the boss, then drop the stone
      this.boss.lever(m.boss); this.leverObjs.forEach(o => { o.left = 0; o.spr.setFrame('lever_left'); });
      return;
    }
    if (m.kind === 'semak') {   // Misi Berdua: both Semak levers pulled together
      this.leverObjs.forEach(o => { if (o.lv.group === m.group) { o.left = 0; o.spr.setFrame(m.right ? 'lever' : 'lever_left'); } });
      const sq = this.geo.stations.find(q => q.id === m.station);
      if (m.right) { this.hud.toast(m.solved >= m.need ? 'Semua stesen selesai! Pintu misi terbuka: ke bendera!' : `Betul! Stesen ${m.solved}/${m.need} selesai.`); this.sfx('magic', 0.7); }
      else { this.hud.toast(!m.a && !m.b ? 'Belum tepat: semak A dan B semula.' : !m.a ? 'B betul, A belum tepat. Cuba lagi!' : 'A betul, B belum tepat. Cuba lagi!'); this.sfx('bump', 0.6); if (sq) this.shake(0.004, 160); }
      return;
    }
    if (m.kind === 'lever') {
      const o = this.leverObjs.find(q => q.lv.id === m.id); if (o && !m.opened) { o.spr.setFrame('lever_right'); o.left = this.time.now + m.window; }
      if (m.opened) { this.sfx('magic', 0.7); this.fx.stars.explode(16, o ? o.lv.x : 0, o ? o.lv.y - 60 : 0); this.hud.toast(m.openMs ? `Serentak! Pintu terbuka ${Math.round(m.openMs / 1000)} saat: lalu cepat!` : 'Serentak! Berjaya!'); }
      else this.hud.toast(mine ? 'Tuas ditarik: rakan tarik tuas satu lagi SEKARANG!' : 'Rakan tarik tuas! Tarik tuas kamu sekarang!');
      if (!mine) this.sfx('select', 0.6);
    } else if (m.kind === 'anchor') this.hud.toast(mine ? 'Diturunkan untuk rakan!' : 'Rakan turunkan untuk kamu!');
    else if (m.kind === 'take') this.hud.toast(mine ? 'Kamu bawa tanglung: tidak boleh melompat' : 'Rakan bawa tanglung');
    else if (m.kind === 'hang') this.hud.toast(mine ? 'Tanglung digantung' : 'Rakan gantung tanglung');
    else if (m.kind === 'winch') { this.hud.toast(mine ? 'Tanglung ditarik ke seberang!' : 'Rakan tarik tanglung ke seberang'); this.sfx('magic', 0.4); }
  }
  launch() {
    const b = this.player.b; if (this.player.dead) return;
    b.setVelocityY(LAUNCH.vy); this.player.jumping = false; this.player.tGround = -1e9;
    this.fx.dust.explode(8, b.center.x, b.bottom); this.sfx('jump', 0.7); this.hud.toast('Terbang!');
  }
  placeLocal(x, feet) { const b = this.player.b; b.reset(x, feet - b.height / 2); b.setVelocity(0, 0); }
  go(level, reason) {
    if (this.leaving) return;
    if (level === this.levelId && (!this.done || reason)) return;   // a GO for the level we are in (a duplicate, or a wrong-level nudge); a finished mission played again restarts
    this.leaving = true; this.hud.close();
    net.level = level;
    this.cameras.main.fadeOut(RM() ? 0 : 220, 0, 0, 0);
    this.time.delayedCall(RM() ? 0 : 240, () => this.scene.restart({ level }));
  }
  vote(level) { this.votes[net.seat] = level; net.action({ t: 'TRANSITION', level }); }
  leaveRoom() { this.leaving = true; net.leave(); window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.scene.start('Title', { left: true }); }
  respawnHome() { if (!this.player.dead) net.action({ t: 'RESPAWN', home: true }); }

  finish() {
    if (this.done) return; this.done = true;
    const p = this.player, time = Math.round(this.timeMs / 1000), relics = this.world ? this.world.relicTotal || 0 : 0, n = this.geo.n;
    this.sfx('magic', 0.8); this.fx.stars.explode(30, p.b.center.x, p.b.center.y - 30);
    if (this.exitSpr) this.exitSpr.setFrame('flag_green_a');
    if (this.partner && !this.partner.gone) this.fx.stars.explode(30, this.partner.x, this.partner.y - 70);   // both get the burst, as solo play does at the goal
    const misi = this.geo.misi && this.world && this.world.misi, wrong = misi ? misi.wrong : 0;
    const st = misi ? misiStars(this.geo.target, { wrong, time }) : starsFor(this.geo, { relics, time });
    const cur = Prog.load(), base = { ...cur, ms: Math.max(cur.ms, this.prog.day === cur.day ? this.prog.ms : 0) };
    const daily = this.geo.daily;
    const r = daily ? Prog.finishDaily(base, dayNo(), time) : misi ? Prog.finishMisi(base, this.levelId, st, time) : Prog.finish(base, n, st); Prog.save(r.state); this.prog = r.state;
    const gems = misi ? 2 + st + (daily && r.first ? 3 : 0) : 3 + 2 * relics; let wallet; try { wallet = credit(gems).gems; } catch (e) { /* storage blocked */ }
    this.ending({ n, name: this.geo.name, stars: st, best: r.best, first: r.first, wallet, relics, total: this.geo.relics.length, time, target: this.geo.target, gems, next: nextOf(this.levelId), cap: Prog.capReached(this.prog),
      misi: misi ? { id: this.levelId, wrong, solved: misi.solved, need: misi.need, bestTime: r.bestTime, topics: Object.values(misi.stations).filter(s => !s.off).map(s => s.topic),
        daily: daily ? { streak: r.streak, first: r.first } : null } : null });
  }
  // The ending of a level, before the stars card. Tahap 1–5: the camera closes in on both players, they hop, stars burst
  // between them and the level's story line ends the chapter (about 3 s). Tahap 6, the expedition's finale: the flag
  // waves, fireworks, the camera rises over the summit, then the finale card (all doors, all stars) before the results.
  // A tap, Enter, Space or E skips to the card. Reduced motion: no camera moves, straight to the cards.
  ending(res) {
    const final = this.geo.n === 6, p = this.player, cam = this.cameras.main, q = this.partner && !this.partner.gone ? this.partner : null;
    this.endShown = false; this.endEvents = [];
    const show = () => {
      if (this.endShown || this.leaving) return; this.endShown = true;
      this.endEvents.forEach((e) => e.remove(false)); this.hud.cinema(false);
      if (final) this.hud.finale(res, () => this.hud.results(res)); else this.hud.results(res);
    };
    if (RM()) { show(); return; }
    const at = (ms, fn) => this.endEvents.push(this.time.delayedCall(ms, fn));
    const hop = () => { if (!p.dead) p.b.setVelocityY(-520); };
    const mx = q ? (p.b.center.x + q.x) / 2 : p.b.center.x, my = (q ? Math.min(p.b.bottom, q.y) : p.b.bottom) - 90, z = cam.zoom;
    cam.stopFollow(); this.hud.cinema(true, show);
    if (!final) {
      cam.pan(mx, my, 700, 'Sine.easeInOut'); cam.zoomTo(z * 1.4, 700, 'Sine.easeInOut');
      at(250, hop); at(950, hop);
      at(480, () => { this.fx.stars.explode(22, mx, my - 20); this.fx.ring.emitParticleAt(mx, my - 20); this.sfx('coin', 0.6); });   // the high five
      at(800, () => this.hud.story(this.geo.outro));
      at(3400, show);
    } else {
      const ex = this.geo.exit;
      if (this.exitSpr) this.endEvents.push(this.time.addEvent({ delay: 200, loop: true, callback: () => this.exitSpr.setFrame(this.exitSpr.frame.name === 'flag_green_a' ? 'flag_green_b' : 'flag_green_a') }));
      cam.pan(ex.x, ex.y - 220, 2000, 'Sine.easeInOut'); cam.zoomTo(z * 0.78, 2000, 'Sine.easeInOut');
      this.endEvents.push(this.time.addEvent({ delay: 280, repeat: 16, callback: () => {   // fireworks over the summit
        const v = cam.worldView, x = v.x + v.width * (0.15 + Math.random() * 0.7), y = v.y + v.height * (0.1 + Math.random() * 0.35);
        this.fx.stars.explode(18, x, y); this.fx.ring.emitParticleAt(x, y); this.sfx('coin', 0.3);
      } }));
      at(300, hop); at(1100, hop); at(1900, hop);
      at(900, () => this.hud.story(this.geo.outro));
      at(4600, show);
    }
  }
  // Island reward once the expedition is finished: a golden statue of the team, with the stars won.
  monument() {
    if (!this.isHub || this.monumentBuilt || Math.max(this.unlocked, this.prog.done) < 6) return; this.monumentBuilt = true;
    const x = 32.5 * T, y = G, gold = 0xffd75e, total = Object.values(Prog.load().stars).reduce((a, b) => a + b, 0);
    this.add.image(x - 32, y, 'tiles', 'block_strong_empty').setOrigin(0.5, 1).setScale(R).setDepth(2).setTint(gold);
    this.add.image(x + 32, y, 'tiles', 'block_strong_empty').setOrigin(0.5, 1).setScale(R).setDepth(2).setTint(gold);
    const who = this.player.who || 'green', mate = (this.partner && this.partner.look) || 'pink';
    this.statue = [this.add.image(x - 30, y - 64, 'chars', `character_${who}_idle`).setOrigin(0.5, 1).setScale(R).setDepth(2.1).setTint(gold),
      this.add.image(x + 30, y - 64, 'chars', `character_${mate}_idle`).setOrigin(0.5, 1).setScale(R).setDepth(2.1).setTint(gold).setFlipX(true)];
    this.label(x, y - 160, 'Pasukan Ekspedisi', 22, '#FFCF3F');
    this.label(x, y - 184 - 8, `★ ${total} / 18`, 26, '#FFCF3F');
    if (!RM()) this.time.addEvent({ delay: 900, loop: true, callback: () => this.fx.stars.explode(3, x + (Math.random() - 0.5) * 120, y - 120 - Math.random() * 60) });
  }

  // ── every frame ──
  update(t, dt) {
    const step = Math.min(dt, 34); this.physics.world.update(t, step); this.simMs += step;
    const now = this.time.now, p = this.player, b = p.b, cam = this.cameras.main;
    this.drawPartner(now, dt);
    const tm = !!(window.TOUCH && window.TOUCH.melee); if (tm && !this.tmPrev) this.aksi(); this.tmPrev = tm;   // the AKSI button
    p.update(now, dt);
    this.things.tick(now, dt);
    this.projectiles.update(this.simMs);   // shots live 800 ms of simulation time (their range stays the same on a slow device)
    if (this.foes) this.foes.tick(now);
    if (this.boss) this.boss.tick(now);
    this.ladderTick();
    // water
    if (!p.dead) for (const w of this.geo.water) { const x = b.center.x; if (x > w.x0 && x < w.x1 && b.bottom > WATER + 30 && !this.overBridge(x)) { this.fx.dust.explode(8, x, WATER); p.die(true); break; } }
    // relics: ask the server when touching one
    if (!p.dead) for (const o of this.relicObjs) if (!o.got && Math.abs(b.center.x - o.r.x) < REACH.relicX - 8 && Math.abs(b.center.y - o.r.y) < REACH.relicY - 8 && now > (this.claimAt[o.r.id] || 0)) { this.claimAt[o.r.id] = now + 400; net.action({ t: 'CLAIM_COIN', id: o.r.id }); }
    this.pushTick(now);
    // the ghost demo starts when a player comes near the place it shows
    if (!this.isHub && this.started && !this.done && !this.demoTried && !this.hud.busy && !RM() && DEMOS[this.levelId] && Math.abs(b.center.x - DEMOS[this.levelId].start.a[0] * T) < 640) { this.demoTried = true; this.demo = runDemo(this, this.levelId); }
    if (this.demo && this.demo.active) { if (this.world && this.demo.done(this.world, this.seen)) this.demo.stop(); else this.demo.tick(now); }
    this.lightTick(now);
    this.leverTick(now);
    // tell the server where we are
    if (!p.dead && now - this.sentAt >= SEND_MS && net.seat) {
      this.sentAt = now;
      const grounded = b.blocked.down || b.touching.down, k = `${b.center.x.toFixed(1)},${b.bottom.toFixed(1)}`;
      if (k !== this.lastSent || now - this.idleSent > 1000) { this.lastSent = k; this.idleSent = now; this.sentOnce = true; net.move(b.center.x, b.bottom, b.velocity.x, b.velocity.y, grounded, !!this.climbing, this.simMs); }
    }
    if (window.TOUCH_NEAR && now - (this.nearAt || 0) > 150) { this.nearAt = now; this.nearNow = !p.dead && !!this.nearest(); window.TOUCH_NEAR(this.nearNow); this.hud.hint(this.nearNow ? this.nearest() : null); }
    if (this.started && !this.done) this.timeMs += Math.min(dt, 100);
    if (this.started) { this.prog = Prog.addTime(this.prog, Math.min(dt, 100)); if (now - (this.progSavedAt || 0) > 5000) { this.progSavedAt = now; const s = Prog.load(); Prog.save({ ...s, day: this.prog.day, ms: Math.max(s.ms, this.prog.ms) }); } }
    if (this.isHub && Prog.capReached(this.prog) && !this.hud.capShown) this.hud.capOver();
    this.hud.tick(now);
    // parallax
    this.bands.forEach((bd, k) => { const o = (((cam.scrollX * bd.f) % 256) + 256) % 256; bd.imgs.forEach((im, i) => { im.x = -480 - o + i * 256; im.y = (k ? 210 : 0) - Math.min(0, cam.scrollY) * bd.f * 0.9; }); });
  }
  overBridge(x) { return this.bridgeObjs.some(o => o.on && x > o.b.x0 && x < o.b.x1); }
  ladderTick() {
    const P = this.player, b = P.b; this.climbing = false; if (P.dead || !this.ladders.length) return;
    const L = this.ladders.find(l => Math.abs(b.center.x - l.x) < 26 && b.bottom > l.top - 2 && b.bottom <= l.bottom + 2); if (!L) { this.onLadder = false; return; }
    const I = P.input(), ground = b.blocked.down || b.touching.down;
    if (I.jump) { this.onLadder = true; b.velocity.y = -240; P.jumping = false; this.climbing = true; }
    else if (I.down && !ground) { this.onLadder = true; b.velocity.y = 240; this.climbing = true; }
    else if (this.onLadder && !ground) { b.velocity.y = 0; this.climbing = true; }
  }
  pushTick(now) {
    const q = this.partner, P = this.player, pb = P.b; this.pushingPartner = false;
    if (q && !q.gone && q.here !== false && !P.dead) {
      const I = P.input(), dir = (I.right ? 1 : 0) - (I.left ? 1 : 0), dx = q.x - pb.center.x;
      if (dir && Math.sign(dx) === dir && Math.abs(dx) < 44 && Math.abs(pb.bottom - q.y) < 30) { this.pushingPartner = true; pb.velocity.x = dir * Math.min(Math.abs(pb.velocity.x), 110); }
    }
    const c = this.crate; if (!c || this.player.dead) return;
    const b = this.player.b, g = this.geo.crate, I = this.player.input(), ground = b.blocked.down || b.touching.down;
    const vert = b.bottom > g.y - g.h + 4 && b.top < g.y;
    let d = 0;
    if (vert && ground && I.right && Math.abs(b.right - c.x) < 6) d = 1;
    if (vert && ground && I.left && Math.abs(b.left - (c.x + g.w)) < 6) d = -1;
    if (d && now - this.pushAt > 150) { this.pushAt = now; net.action({ t: 'PUSH', d }); if (now - (this.pushToldAt || 0) > 4000) { this.pushToldAt = now; this.hud.toast('Berat! Tolak berdua serentak'); } }
  }
  leverTick(now) {
    for (const o of this.leverObjs) {
      o.ring.clear(); if (!o.left) continue;
      const left = o.left - now, gr = this.geo.groups.find(g => g.id === o.lv.group);
      if (left <= 0) { o.left = 0; if (!o.done) o.spr.setFrame('lever_left'); continue; }
      o.ring.lineStyle(6, 0xffcf3f, 1).beginPath().arc(o.lv.x, o.lv.y - 112, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / gr.window).strokePath();
    }
    this.gateObjs.forEach(o => { if (o.until && o.open) { const s = Math.ceil((o.until - now) / 1000); const k = s > 0 ? String(s) : ''; if (o.cd !== k) { o.cd = k; if (!o.cdTxt) o.cdTxt = this.label(o.gt.x0 + T / 2, o.gt.top - 8, '', 28, '#FFCF3F'); o.cdTxt.setText(k); } } else if (o.cdTxt && o.cd) { o.cd = ''; o.cdTxt.setText(''); } });
  }
  lightTick() {
    const L = this.world && this.world.lantern;
    let lx = null, ly = null, r = 0;
    if (L && this.lanternSpr) {
      if (L.by === net.seat) { lx = this.player.b.center.x + this.player.face * 22; ly = this.player.b.top + 30; r = LIGHT.held; }
      else if (L.by && this.partner) { lx = this.partner.x + this.partner.face * 22; ly = this.partner.y - 50; r = LIGHT.held; }
      else if (L.post) { const po = this.geo.posts.find(q => q.id === L.post); lx = po.x; ly = po.y - 60; r = LIGHT.hung; }
      this.lanternSpr.setVisible(lx !== null); if (lx !== null) this.lanternSpr.setPosition(lx, ly + 30);
      this.postObjs.forEach(o => o.spr.setVisible(!(L.post === o.po.id)));
    }
    for (const o of this.crystalObjs) {
      const cx = o.c.x + T / 2, cy = o.c.y + T / 2, d = lx === null ? 1e9 : Math.hypot(cx - lx, cy - ly), lit = o.lit ? d <= r + 12 : d <= r;
      if (lit !== o.lit) { o.lit = lit; o.body.body.enable = lit; this.tweens.killTweensOf(o.img); this.tweens.add({ targets: o.img, alpha: lit ? 1 : 0, duration: RM() ? 0 : 200 }); }
    }
    if (this.dark) {
      const lights = [{ x: this.player.b.center.x, y: this.player.b.center.y, r: LIGHT.self }];
      if (this.partner && !this.partner.gone) lights.push({ x: this.partner.x, y: this.partner.y - 40, r: LIGHT.self });
      if (lx !== null) lights.push({ x: lx, y: ly, r: r === LIGHT.held ? 300 : r + 30 });   // drawn smaller than the light's reach: the cave stays dark, lit crystals glow on their own
      this.crystalObjs.forEach(o => { if (o.lit) lights.push({ x: o.c.x + T / 2, y: o.c.y + T / 2, r: 64 }); });
      this.relicObjs.forEach(o => { if (!o.got) lights.push({ x: o.r.x, y: o.r.y, r: 46 }); });
      this.geo.exit && lights.push({ x: this.geo.exit.x, y: this.geo.exit.y - 80, r: 90 });
      this.drawDark(lights);
    }
  }
}
