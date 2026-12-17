// Fasa 2: "Dunia", the Denai home scene. A meadow the player walks along (the same character, controls and feel as the
// adventure), with a door for each world. Walk to a door and press E / Enter, tap "Masuk", or tap the door itself.
// Each world door stands on a strip of its own terrain set, so the meadow shows the five worlds before they are played.
// The same scene also draws a world's room (data.room = world index, for a world with levels): a numbered door for each of its
// 8 levels, "Peta penuh" (the long map from that world's zone) and the way back to the meadow (Fasa 3, Dec 2026).
// Fasa B: the 'Tingkatan 2' door opens a second meadow (data.region = 2) with the Tingkatan 2 worlds (world 6 on); their rooms lead
// back to it.
// Rules and storage: learn/dunia.js. Nothing here changes answers or mastery.
import { W as VW, H as VH, R } from '../../config.js';
import { GameAssets } from '../assets.js';
import { Player } from '../player.js';
import { UI } from '../ui.js';
import { Hooks } from '../hooks.js';
import { RM } from '../motion.js';
import { MEADOW, MEADOWS, REGIONS, regionStates, roomOf, G, doors, nextDoor, zoneStart, levelStates, levelStarsOf, load as duniaLoad, update as duniaUpdate } from '../../learn/dunia.js';
import { hasLevels, worldOf, levelCount } from '../../world/levels/index.js';
import { load as energyLoad, level as energyLevel } from '../../learn/energy.js';
import { energyOut } from '../../ui/energy-dialog.js';
import { hasPass } from '../../learn/shop.js';
import { mount, S } from '../../ui/dom.js';
import { cleanStore, applyShields, streak, localDate } from '/denai/teka/teka-logic.js';
import { load as harianLoad, view as harianView } from '../../learn/harian.js';

const ZOOM = 1.25;
const tekaStreak = () => { try { const d = localDate(); return streak(applyShields(cleanStore(JSON.parse(localStorage.getItem('denai.teka.v1') || 'null'), d), d), d); } catch (e) { return 0; } };
const hubDue = () => {   // Ulang kaji items due today (the Learning Hub's record; read only)
  try {
    const s = JSON.parse(localStorage.getItem('denai-hub-progress-v1') || 'null'), ev = s && Array.isArray(s.events) ? s.events : [];
    const first = new Map(); ev.filter(e => e && e.t === 'attempt' && e.try === 1).forEach(e => { const k = e.q; (first.get(k) || first.set(k, []).get(k)).push(e); });
    const day = iso => Math.floor(new Date(iso).getTime() / 864e5), now = Math.floor(Date.now() / 864e5), steps = [1, 3, 7];
    let due = 0;
    first.forEach(list => { let miss = -1; list.forEach((e, i) => { if (!e.ok) miss = i; }); if (miss < 0) return; let st = 0, last = day(list[miss].at); list.slice(miss + 1).forEach(e => { if (st < 3 && day(e.at) - last >= steps[st]) { st++; last = day(e.at); } }); if (st < 3 && last + steps[st] <= now) due++; });
    return due;
  } catch (e) { return 0; }
};

export class DuniaScene extends Phaser.Scene {
  constructor() { super('Dunia'); }
  preload() { GameAssets.load(this); }
  get t2() { return regionStates(this.prog, 2); }   // the Tingkatan 2 doors, from any meadow (tests and the T2 bar)

  create(data = {}) {
    this.room = hasLevels(data.room) ? data.room : null;
    this.region = this.room != null ? (REGIONS[worldOf(this.room).form] ? worldOf(this.room).form : 1) : REGIONS[data.region] ? data.region : 1;
    this.R = REGIONS[this.region] || null;
    const M = this.map = this.room != null ? roomOf(this.room) : this.R ? MEADOWS[this.region] : MEADOW, { STATIONS, W, SPAWN_X, groundY } = M;
    this.cfg = { deathY: 2000 }; this.done = false; this.frozen = false; this.targets = []; this.leaving = false; this.here = null;
    this.projectiles = { shoot() {} };   // no shooting on the home meadow
    this.fx = GameAssets.emitters(this);
    this.physics.world.setBounds(0, -600, W, 1400); this.physics.world.gravity.y = 0;
    this.cameras.main.setBackgroundColor('#c3e3ff');
    const saved = Hooks.progress.loadCheckpoint('denai');
    this.prog = duniaLoad(); this.states = doors(this.prog, saved ? saved.x : null); this.savedZone = saved ? STATIONS.find(s => s.kind === 'zone' && s.zone === zoneOfSaved(saved.x)) : null;
    this.lvStates = this.room != null ? levelStates(this.prog, this.room) : []; this.rs = this.R ? regionStates(this.prog, this.region) : [];
    this.backdrop(); this.ground(); this.stations();
    // spawn: in front of the door last entered, else the suggested one (door 1 on a first visit)
    let back, target;
    if (this.room != null) {
      const nl = this.lvStates.indexOf('open'); target = STATIONS.find(s => s.level === (nl >= 0 ? nl + 1 : levelCount(this.room)));
      back = data.level ? STATIONS.find(s => s.level === data.level) : data.full ? STATIONS.find(s => s.id === 'penuh') : null;
    } else if (this.R) {
      const i = this.rs.indexOf('open'); target = STATIONS.find(s => s.kind === 'world' && s.world === this.R.first + (i >= 0 ? i : 0)) || STATIONS.find(s => s.kind === 'soon');
      back = data.from === 't3' ? STATIONS.find(s => s.id === 't3') : data.from != null ? STATIONS.find(s => s.world === data.from) : null;
    } else {
      const nd = nextDoor(this.states); target = STATIONS.find(s => s.zone === nd); back = data.from === 't2' ? STATIONS.find(s => s.id === 't2') : this.prog.last != null ? STATIONS.find(s => s.zone === this.prog.last) : null;
    }
    const sx = data.at != null ? data.at : back ? back.x - 50 : target ? target.x - 50 : SPAWN_X;   // right at the door: its prompt shows at once
    this.checkpoint = { x: sx, y: groundY(sx) - 60 };
    this.player = new Player(this, sx, groundY(sx) - 60);
    this.physics.add.collider(this.player.zone, this.floor);
    const cam = this.cameras.main; cam.setBounds(0, -400, W, 400 + G + 140).startFollow(this.player.zone, true, 0.14, 0.1).setFollowOffset(0, 60);
    this.fit(); this.scale.on('resize', this.fitBound = () => this.fit());
    this.events.once('shutdown', () => { this.scale.off('resize', this.fitBound); this.bar && this.bar.remove(); this.prompt && this.prompt.remove(); window.TOUCH_SHOW && window.TOUCH_SHOW(false); });
    this.allow = new Set(['move', 'jump']); window.TOUCH_ALLOW && window.TOUCH_ALLOW(this.allow);   // nothing to shoot or hit here: no TEMBAK/LIBAS/PECUT
    window.TOUCH_SHOW && window.TOUCH_SHOW(true);
    this.input.keyboard.on('keydown-E', () => this.enterHere());
    this.input.keyboard.on('keydown-ENTER', () => this.enterHere());
    this.overlay();
    window.__dunia = this;
    // a world finished since the last visit: celebrate the door that just opened
    const fresh = this.prog.done.filter(i => !(data.before || []).includes(i));
    if (this.room == null && this.region === 1 && data.before && fresh.length && target) this.cheer(`${STATIONS.find(s => s.zone === fresh[fresh.length - 1]).name} siap! Pintu baharu terbuka.`, target);
  }

  fit() { this.cameras.main.setZoom(Math.min(this.scale.width / VW, this.scale.height / VH) * ZOOM); }
  sfx(n, v = 0.5) { try { if (!this.sound.locked && this.cache.audio.exists('sfx_' + n)) this.sound.play('sfx_' + n, { volume: v }); } catch (e) { /* never break the loop */ } }
  shake(i, d) { this.cameras.main.shake(d, i); }
  hitstop() {}

  backdrop() {   // Kenney's opaque sky, clouds and pale trees, drifting slower than the ground
    const { W } = this.map;
    // 256 apart at 257.5 wide: the copies overlap by a pixel and a half, so no hairline seams show while the camera scrolls
    [[UI.smoothClouds(this), -40, -9, 0.15], ['background_fade_trees', 150, -8, 0.35]].forEach(([k, y, depth, f]) => {
      for (let i = -2; i < Math.ceil((W * f + VW * 2) / 256) + 2; i++) this.add.image(i * 256, y, k).setOrigin(0).setScale(0.503).setDepth(depth).setScrollFactor(f, 1);
    });
    this.add.rectangle(-500, 100, W * 2, 200, 0xfbfdff).setOrigin(0).setDepth(-10).setScrollFactor(0.15, 1);
  }

  ground() {   // stepped ground: each segment is one run of its terrain set; the side of a higher step shows its edge tiles
    const T = 64, { SEGMENTS, PROPS_AT, SPAWN_X, groundY } = this.map;
    this.floor = this.physics.add.staticGroup();
    SEGMENTS.forEach((g, gi) => {
      const top = G - g.h * T, prev = SEGMENTS[gi - 1], next = SEGMENTS[gi + 1];
      for (let x = g.x0; x < g.x1; x += T) {
        const set = g.set, first = x === g.x0 && prev && prev.h < g.h, last = x + T >= g.x1 && next && next.h < g.h;
        const side = first ? '_left' : last ? '_right' : '';
        this.add.image(x - 0.64, top - 0.64, 'tiles', `terrain_${set}_block_top${side}`).setOrigin(0).setScale(R * 1.02).setDepth(1);
        for (let y = top + T; y < G + 4 * T; y += T) this.add.image(x - 0.64, y - 0.64, 'tiles', `terrain_${set}_block_${side ? side.slice(1) : 'center'}`).setOrigin(0).setScale(R * 1.02).setDepth(1);
      }
      const r = this.add.rectangle((g.x0 + g.x1) / 2, top + 300, g.x1 - g.x0, 600); this.floor.add(r);
    });
    // dressing between the stations (never in front of a door)
    PROPS_AT.forEach(({ x, frame }, i) => this.add.image(x, groundY(x), 'tiles', frame).setOrigin(0.5, 1).setScale(R).setDepth(2).setFlipX(i % 2 === 1));
    if (this.room == null) this.add.image(SPAWN_X - 70, groundY(SPAWN_X - 70), 'tiles', 'sign_right').setOrigin(0.5, 1).setScale(R).setDepth(2);
  }

  label(x, y, text, size, color = '#ffffff', depth = 6) {
    return this.add.text(x, y, text, { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: size + 'px', fontStyle: '800', color, stroke: '#233B2C', strokeThickness: Math.min(8, Math.max(4, size / 6)), align: 'center' }).setOrigin(0.5, 1).setResolution(2).setDepth(depth);
  }

  // A door of Kenney tiles with a big number (or word) over it: white when open, grey when locked, gold when done.
  door(s, label, st, { suggest = false, sub = null } = {}) {
    const gy = this.map.groundY(s.x), locked = st === 'locked';
    const door = this.add.image(s.x, gy, 'tiles', locked ? 'door_closed' : 'door_open').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
    const top = this.add.image(s.x, gy - 79, 'tiles', locked ? 'door_closed_top' : 'door_open_top').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
    this.label(s.x, gy - 168, label, label.length > 2 ? 26 : 56, locked ? '#C9D2CC' : st === 'done' ? '#FFCF3F' : '#ffffff', 5);
    if (sub) this.label(s.x, gy - 146, sub, 22, '#FFCF3F', 5);
    if (locked) this.add.image(s.x, gy - 46, 'tiles', 'lock_yellow').setOrigin(0.5, 0.5).setScale(R * 0.9).setDepth(4);
    if (st === 'done') { const f = this.add.sprite(s.x + 62, gy, 'tiles', 'flag_green_a').setOrigin(0.5, 1).setScale(R).setDepth(3); this.time.addEvent({ delay: 300, loop: true, callback: () => f.setFrame(f.frame.name === 'flag_green_a' ? 'flag_green_b' : 'flag_green_a') }); }
    if (suggest) { const a = this.label(s.x, gy - 232, '▼', 30, '#FFCF3F', 6); if (!RM()) this.tweens.add({ targets: a, y: a.y - 12, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
    door.setInteractive({ useHandCursor: !locked }).on('pointerdown', () => this.enter(s));
    top.setInteractive({ useHandCursor: !locked }).on('pointerdown', () => this.enter(s));
    return { gy, locked };
  }

  stations() {
    this.objs = {};
    const due = hubDue(), sk = tekaStreak(), { STATIONS, groundY } = this.map, nl = this.lvStates.indexOf('open');
    STATIONS.forEach(s => {
      const o = this.objs[s.id] = { s, parts: [] };
      if (s.kind === 'level') {   // the room: one door per level, its best stars under the number
        const st = this.lvStates[s.level - 1], n = levelStarsOf(this.prog, this.room, s.level);
        o.locked = this.door(s, String(s.level), st, { suggest: nl === s.level - 1, sub: n ? '★'.repeat(n) + '☆'.repeat(3 - n) : null }).locked;
      } else if (s.kind === 'back') {   // the way back to the meadow
        const gy = groundY(s.x), b = this.add.image(s.x, gy, 'tiles', 'sign_left').setOrigin(0.5, 1).setScale(R * 1.4).setDepth(3);
        this.label(s.x, gy - 104, this.room == null ? `Tingkatan ${this.region - 1}` : this.R ? this.R.name : 'Dunia', 20); b.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enter(s));
      } else if (s.kind === 'region') {   // Fasa B / D: the door to the next Tingkatan's meadow
        o.locked = this.door(s, 'T' + s.region, 'open', { sub: REGIONS[s.region].name }).locked;
      } else if (s.kind === 'world') {   // the Tingkatan 2 meadow: a world with levels
        const st = this.rs[s.world - this.R.first];
        o.locked = this.door(s, String(s.world + 1), st, { suggest: st === 'open' && this.rs.indexOf('open') === s.world - this.R.first }).locked;
      } else if (s.kind === 'soon') {   // a Tingkatan 2 world not built yet: a sign, no door
        const gy = groundY(s.x); this.add.image(s.x, gy, 'tiles', 'sign').setOrigin(0.5, 1).setScale(R * 1.6).setDepth(3);
        this.label(s.x, gy - 50, String(s.world + 1), 24, '#C9D2CC', 5); this.label(s.x, gy - 112, s.name, 20); this.label(s.x, gy - 90, 'Akan datang', 14, '#FFE27A');
        o.locked = true;
      } else if (s.kind === 'zone' && this.room != null) {   // the room: the whole long map
        o.locked = this.door(s, 'Peta penuh', 'open').locked;
        if (this.savedZone && this.savedZone.zone === this.room) this.label(s.x, groundY(s.x) - 96, 'Sambung', 14, '#FFE27A', 6);
      } else if (s.kind === 'zone') {
        const st = this.states[s.zone], locked = st === 'locked';
        const gy = groundY(s.x);
        const door = this.add.image(s.x, gy, 'tiles', locked ? 'door_closed' : 'door_open').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
        const top = this.add.image(s.x, gy - 79, 'tiles', locked ? 'door_closed_top' : 'door_open_top').setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
        // one big number over the door (the name shows when the player stands there): white, grey when locked, gold when done
        this.label(s.x, gy - 168, String(s.zone + 1), 56, locked ? '#C9D2CC' : st === 'done' ? '#FFCF3F' : '#ffffff', 5);
        if (locked) this.add.image(s.x, gy - 46, 'tiles', 'lock_yellow').setOrigin(0.5, 0.5).setScale(R * 0.9).setDepth(4);
        if (st === 'done') { const f = this.add.sprite(s.x + 62, gy, 'tiles', 'flag_green_a').setOrigin(0.5, 1).setScale(R).setDepth(3); this.time.addEvent({ delay: 300, loop: true, callback: () => f.setFrame(f.frame.name === 'flag_green_a' ? 'flag_green_b' : 'flag_green_a') }); }
        if (st === 'open' && s.zone === nextDoor(this.states)) {   // the suggested door: a bouncing arrow over the number
          const a = this.label(s.x, gy - 232, '▼', 30, '#FFCF3F', 6);
          if (!RM()) this.tweens.add({ targets: a, y: a.y - 12, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
        if (this.savedZone && this.savedZone.zone === s.zone && st !== 'locked') this.label(s.x, gy - 96, 'Sambung', 14, '#FFE27A', 6);
        door.setInteractive({ useHandCursor: !locked }).on('pointerdown', () => this.enter(s));
        top.setInteractive({ useHandCursor: !locked }).on('pointerdown', () => this.enter(s));
        o.locked = locked;
      } else if (s.id === 'menara') {   // a brick tower with a door at its foot
        for (let r = 0; r < 5; r++) for (let c = -1; c <= 1; c++) this.add.image(s.x + c * 64, G - 64 * r, 'tiles', r === 4 ? 'brick_grey' : 'bricks_grey').setOrigin(0.5, 1).setScale(R).setDepth(2.5);
        this.add.image(s.x, G - 64 * 2.1, 'tiles', 'window').setOrigin(0.5, 1).setScale(R).setDepth(2.6);
        this.add.image(s.x - 64, G - 320, 'tiles', 'flag_blue_a').setOrigin(0.5, 1).setScale(R).setDepth(2.6);
        const d = this.add.image(s.x, G, 'tiles', 'door_open').setOrigin(0.5, 1).setScale(R).setDepth(3);
        this.label(s.x, G - 330, 'Menara Add Math', 20); this.label(s.x, G - 306, 'Bab 1: Asas → KBAT', 14, '#FFE27A');
        d.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enter(s));
      } else if (s.kind === 'misi') {   // Misi harian: a board with today's count (n/3), gold while open, green when all three are done
        const v = harianView(harianLoad()), n = v.filter(m => m.ok).length;
        const b = this.add.image(s.x, groundY(s.x), 'tiles', 'sign').setOrigin(0.5, 1).setScale(R * 1.6).setDepth(3);
        this.label(s.x, G - 50, `${n}/${v.length}`, 24, n === v.length ? '#B8E986' : '#FFCF3F', 5);
        this.label(s.x, G - 112, s.name, 20); this.label(s.x, G - 90, n === v.length ? 'Semua siap hari ini!' : `${v.length - n} misi menunggu`, 14, '#FFE27A');
        b.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enter(s));
      } else {   // a notice board: Teka harian (with the streak) or Ulang kaji (with the count due)
        const b = this.add.image(s.x, groundY(s.x), 'tiles', 'sign').setOrigin(0.5, 1).setScale(R * 1.6).setDepth(3);
        const n = s.id === 'teka' ? (sk ? `🔥 ${sk}` : '?') : due ? String(due) : '✓';
        this.label(s.x, G - 50, n, 24, s.id === 'teka' ? '#FFCF3F' : due ? '#FF8A6B' : '#B8E986', 5);
        this.label(s.x, G - 112, s.name, 20); this.label(s.x, G - 90, s.id === 'teka' ? 'Satu teka-teki setiap hari' : due ? `${due} soalan menunggu` : 'Tiada yang menunggu', 14, '#FFE27A');
        b.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enter(s));
      }
    });
  }

  // ---- the DOM overlay: a small top bar and the "Masuk" prompt at the bottom ----
  overlay() {
    this.bar = document.createElement('header'); this.bar.className = 'dunia-bar'; this.bar.dataset.screen = 'dunia';
    this.bar.innerHTML = `<button type="button" class="dunia-btn" data-act="menu" aria-label="Menu utama">☰</button>
      ${this.room != null
        ? `<span class="dunia-gems" aria-label="${worldOf(this.room).name}: tahap siap ${this.lvStates.filter(x => x === 'done').length} daripada ${this.lvStates.length}">${this.lvStates.map(x => `<i class="${x === 'done' ? 'is-done' : ''}"></i>`).join('')}</span>`
        : this.R ? `<span class="dunia-gems" aria-label="${this.R.name}: dunia siap ${this.rs.filter(x => x === 'done').length} daripada ${this.rs.length}">${this.rs.map(x => `<i class="${x === 'done' ? 'is-done' : ''}"></i>`).join('')}</span>`
        : `<span class="dunia-gems" aria-label="Dunia siap: ${this.prog.done.length} daripada ${this.states.length}">${this.states.map(x => `<i class="${x === 'done' ? 'is-done' : ''}"></i>`).join('')}</span>`}`;
    if (this.room != null || this.R) { const t = document.createElement('span'); t.className = 'dunia-room'; t.textContent = this.room != null ? `Dunia ${this.room + 1} · ${worldOf(this.room).name}` : this.R.name; this.bar.append(t); }   // owner: no streak/permata/tenaga chips here (no use on this screen)
    this.bar.querySelector('[data-act=menu]').addEventListener('click', () => this.scene.start('Title'));
    this.prompt = document.createElement('div'); this.prompt.className = 'dunia-prompt'; this.prompt.hidden = true; this.prompt.setAttribute('role', 'status');
    document.body.append(this.bar, this.prompt);
    this.here = null;
  }
  showPrompt(s) {
    if (s === this.here) return; this.here = s; const p = this.prompt;
    if (!s) { p.hidden = true; p.innerHTML = ''; return; }
    const o = this.objs[s.id], room = this.room != null, st = s.kind === 'level' ? this.lvStates[s.level - 1] : s.kind === 'zone' && !room ? this.states[s.zone] : s.kind === 'world' ? this.rs[s.world - this.R.first] : 'open';
    p.innerHTML = ''; p.hidden = false; p.dataset.station = s.id;
    const t = document.createElement('div'); t.className = 'dunia-prompt__t';
    t.innerHTML = `<b></b><small></small>`; t.querySelector('b').textContent = s.kind === 'zone' && !room ? `Dunia ${s.zone + 1}: ${s.name}` : s.kind === 'world' || s.kind === 'soon' ? `Dunia ${s.world + 1}: ${s.name}` : s.name;
    const stars = s.kind === 'level' ? levelStarsOf(this.prog, this.room, s.level) : 0;
    t.querySelector('small').textContent = s.kind === 'soon' ? `${s.sub} · akan datang` : o.locked ? this.lockedText(s)
      : s.sub + (stars ? ` · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : st === 'done' ? ' · siap ✓' : '');
    p.append(t);
    if (s.kind === 'misi') {   // today's three missions, each with its progress; nothing to enter
      t.querySelector('small').textContent = 'Siapkan untuk +5 permata setiap satu, +5 lagi untuk ketiga-tiganya.';
      const ul = document.createElement('ul'); ul.className = 'dunia-misi';
      harianView(harianLoad()).forEach(m => { const li = document.createElement('li'); li.className = m.ok ? 'is-done' : ''; li.textContent = `${m.ok ? '✓' : '○'} ${m.t} (${m.have}/${m.n})`; ul.append(li); });
      t.append(ul); return;
    }
    if (!o.locked) { const b = document.createElement('button'); b.type = 'button'; b.className = 'dunia-go'; b.dataset.act = 'masuk';
      b.textContent = s.kind === 'back' ? 'Keluar' : s.kind === 'level' ? (stars ? 'Main lagi' : 'Main') : s.kind === 'world' || s.kind === 'region' ? 'Masuk' : s.kind === 'zone' ? (this.savedZone && this.savedZone.zone === s.zone && (room || s.zone > 0) ? 'Sambung' : 'Masuk') : 'Buka';
      b.addEventListener('click', () => this.enter(s)); p.append(b); }
  }
  enterHere() { if (this.here) this.enter(this.here); }
  lockedText(s) {
    if (s.kind === 'level') return `Siapkan Tahap ${s.level - 1} dulu.`;
    if (s.kind === 'world') return `Siapkan ${this.map.STATIONS.find(x => x.world === s.world - 1).name} dulu.`;
    return `Siapkan ${this.map.STATIONS.find(x => x.zone === s.zone - 1).name} dulu.`;
  }

  enter(s) {
    if (this.leaving) return;
    if (s.kind === 'link') { this.leaving = true; location.href = s.href; return; }
    if (s.kind === 'misi') return;   // the prompt already lists the missions
    if (s.kind === 'soon') { this.cheer(`${s.name}: akan datang!`, s); return; }
    const fade = go => { if (RM()) go(); else { this.cameras.main.fadeOut(260, 0, 0, 0); this.time.delayedCall(280, go); } };
    if (s.kind === 'back') {   // a room goes back to its meadow (by its door); the T2 meadow goes back to the first meadow (by the T2 door)
      const to = this.room != null ? (this.R ? { region: this.region, from: this.room } : {}) : this.region === 3 ? { region: 2, from: 't3' } : { from: 't2' };
      this.leaving = true; this.sfx('select', 0.5); fade(() => this.scene.restart(to)); return;
    }
    if (s.kind === 'region') { this.leaving = true; this.sfx('select', 0.5); fade(() => this.scene.restart({ region: s.region })); return; }
    if (s.kind === 'world' && !this.objs[s.id].locked) { this.leaving = true; this.sfx('select', 0.5); fade(() => this.scene.restart({ room: s.world })); return; }
    if (s.kind === 'zone' && hasLevels(s.zone) && this.room == null && !this.objs[s.id].locked) {   // a world with levels: its door opens its room
      this.leaving = true; duniaUpdate(p => ({ ...p, last: s.zone })); this.sfx('select', 0.5); fade(() => this.scene.restart({ room: s.zone })); return;
    }
    if (this.objs[s.id].locked) { this.cheer(this.lockedText(s), s); return; }
    if (!hasPass() && energyLevel(energyLoad(), Date.now()) < 1) { mount(this); energyOut({ play: () => this.enter(s), menu: () => { if (S.root) S.root.hidden = true; }, menuLabel: 'Kembali' }); return; }
    this.leaving = true;
    if (s.kind === 'level') { const w = this.room; duniaUpdate(p => ({ ...p, last: w, lastLevel: s.level })); this.sfx('magic', 0.5); fade(() => this.scene.start('Arena', { world: w, level: s.level, fresh: true })); return; }
    duniaUpdate(p => ({ ...p, last: s.zone }));
    const saved = Hooks.progress.loadCheckpoint('denai');
    const resume = saved && zoneOfSaved(saved.x) === s.zone;
    if (!resume) { const cp = zoneStart(s.zone); if (cp) Hooks.progress.saveCheckpoint(cp, 'denai'); else Hooks.progress.clearCheckpoint('denai'); }
    this.sfx('magic', 0.5);
    fade(() => this.scene.start('Arena', { fresh: false, fromDunia: true, before: [...this.prog.done], fromRoom: this.room }));
  }

  cheer(text, s) {
    const t = this.label(s.x, this.map.groundY(s.x) - 262, text, 18, '#ffffff', 8).setBackgroundColor('#233B2C').setPadding(10, 6, 10, 6);
    this.tweens.add({ targets: t, y: t.y - 20, alpha: 0, delay: 1800, duration: 600, onComplete: () => t.destroy() });
  }

  update(time, delta) {
    if (!this.player) return;
    this.player.update(time, delta);
    this.showPrompt(this.map.stationAt(this.player.b.center.x));
  }
}

function zoneOfSaved(x) { return [0, 2432, 3840, 5376, 7232].reduce((z, x0, i) => (x >= x0 ? i : z), 0); }
