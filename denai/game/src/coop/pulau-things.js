// Ekspedisi Berdua: the things of the longer levels (COOP-PLAN.md §11): spring pads, moving platforms and lifts, cracked
// blocks, small stones, keys with their locks, and the rope that ties the two players together. The rules are in
// pulau/world.js (shared with the server). Timed things come from the server as "ms into it" or the level's age, so
// both pages draw the same thing; this page only moves its own player (riding a platform, a spring's bounce, the rope).
import { R } from '../config.js';
import { T, SPRING, CRUMBLE, ROPE, moverPhase, moverPos, crumbleState } from './pulau/world.js';
import { RM } from '../runtime/motion.js';
import { net } from './net.js';

const ROPE_COLOR = 0x8a5a2b;

export class Things {
  constructor(s) {
    this.s = s; this.base = null; this.lifts = {}; this.pushAt = 0; this.actAt = {}; this.ropeLen = null; this.hopAt = 0; this.actSeen = 1;
    const g = s.geo, set = g.set;
    this.springs = g.springs.map((sp) => ({ sp, spr: s.add.image(sp.x, sp.y + 2, 'tiles', 'spring').setOrigin(0.5, 1).setScale(R).setDepth(2.6), out: 0 }));
    this.path = s.add.graphics().setDepth(0.6);
    this.movers = g.movers.map((m) => {
      const c = s.add.container(m.x0, m.y0 - 8).setDepth(2.2);
      for (let i = 0; i < m.n; i++) c.add(s.add.image(i * T - 0.64, -0.64, 'tiles', `terrain_${set}_horizontal_${m.n === 1 ? 'middle' : i === 0 ? 'left' : i === m.n - 1 ? 'right' : 'middle'}`).setOrigin(0).setScale(R * 1.02));
      const body = s.add.rectangle(m.x0 + m.w / 2, m.y0 + 12, m.w, 24).setVisible(false); s.physics.add.existing(body, true);
      Object.assign(body.body.checkCollision, { down: false, left: false, right: false });
      // the way it goes: a faint dotted line, so you can see where it will take you
      const n = Math.ceil(Math.hypot(m.x1 - m.x0, m.y1 - m.y0) / 24);
      for (let i = 0; i <= n; i++) this.path.fillStyle(0xffffff, 0.35).fillCircle(m.x0 + m.w / 2 + (m.x1 - m.x0) * i / n, m.y0 + 12 + (m.y1 - m.y0) * i / n, 3);
      if (m.plate) s.label(m.x0 + m.w / 2, m.y0 - 34, 'Lif', 16);
      return { m, c, body, x: m.x0, y: m.y0 };
    });
    this.crumbles = g.crumbles.map((c) => {
      const img = s.add.image(c.x - 0.64, c.y - 0.64, 'tiles', 'bricks_brown').setOrigin(0).setScale(R * 1.02).setDepth(2);
      const crack = s.add.image(c.x - 0.64, c.y - 0.64, 'tiles', 'brick_brown_diagonal').setOrigin(0).setScale(R * 1.02).setDepth(2.01).setAlpha(0.55);
      const body = s.add.rectangle(c.x + T / 2, c.y + T / 2, T, T).setVisible(false); s.physics.add.existing(body, true);
      return { c, img, crack, body, at: null, gone: false };
    });
    this.stones = g.stones.map((d) => {
      const img = s.add.image(d.x - 0.64, d.y - T - 0.64, 'tiles', 'brick_grey').setOrigin(0).setScale(R * 1.02).setDepth(4);
      const body = s.add.rectangle(d.x + T / 2, d.y - T / 2, T, T).setVisible(false); s.physics.add.existing(body, true);
      return { d, img, body, x: d.x, y: d.y, tx: d.x, ty: d.y };
    });
    this.keys = g.keys.map((k) => {
      const spr = s.add.image(k.x, k.y - 34, 'tiles', 'key_' + k.color).setScale(R * 0.9).setDepth(18);
      if (!RM()) s.tweens.add({ targets: spr, angle: { from: -8, to: 8 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return { k, spr, by: 0, x: k.x, y: k.y, used: false };
    });
    for (const gt of g.gates) if (gt.key) s.label((gt.x0 + gt.x1) / 2, gt.top - 8, 'Berkunci', 16, '#FFCF3F');
    this.rope = s.add.graphics().setDepth(18.5);
  }
  colliders(zone) {
    const ph = this.s.physics;
    for (const o of this.movers) ph.add.collider(zone, o.body);
    for (const o of this.crumbles) ph.add.collider(zone, o.body);
    for (const o of this.stones) ph.add.collider(zone, o.body);
  }

  // ── the server's view ──
  sync(w, quiet) {
    const now = this.s.time.now;
    if (typeof w.age === 'number') { const b = now - w.age; if (this.base === null || Math.abs(b - this.base) > 160) this.base = b; }
    for (const [id, L] of Object.entries(w.lifts || {})) this.lifts[id] = { p: L.p, dir: L.dir, at: now };
    for (const o of this.crumbles) { const el = w.crumble && w.crumble[o.c.id]; if (el !== undefined && (o.at === null || Math.abs(now - el - o.at) > 400)) o.at = now - el; }
    for (const o of this.stones) { const q = w.stones && w.stones[o.d.id]; if (q) this.stoneTo(o, q.x, q.y, quiet, false); }
    for (const o of this.keys) { const q = w.keys && w.keys[o.k.id]; if (q) this.keyState(o, q, true); }
  }
  /** Events: CRUMBLE, STONE, KEY. */
  event(m) {
    const s = this.s, me = net.seat;
    if (m.t === 'CRUMBLE') { const o = this.crumbles.find((q) => q.c.id === m.id); if (o) { o.at = s.time.now - (m.el || 0); s.sfx('bump', 0.25); } return; }
    if (m.t === 'STONE') { const o = this.stones.find((q) => q.d.id === m.id); if (o) this.stoneTo(o, m.x, m.y, false, m.sunk); return; }
    if (m.t === 'KEY') {
      const o = this.keys.find((q) => q.k.id === m.id); if (!o) return;
      this.keyState(o, m, false);
      if (m.used) { s.sfx('magic', 0.7); s.fx.stars.explode(18, o.x, o.y - 40); s.hud.toast(m.seat === me ? 'Kunci dibuka! Pintu terbuka untuk berdua' : 'Rakan buka pintu berkunci!'); }
      else if (m.dropped) { s.sfx('disappear', 0.5); s.hud.toast(m.dropped === me ? 'Kunci terjatuh! Ambil semula' : 'Rakan terjatuhkan kunci'); }
      else if (m.by) { s.sfx('coin', 0.6); s.hud.toast(m.by === me ? 'Kamu bawa kunci: bawa ke pintu berkunci' : 'Rakan ambil kunci'); }
    }
  }
  keyState(o, q, quiet) {
    o.by = q.by || 0; if (q.x !== undefined) { o.x = q.x; o.y = q.y; }
    if (q.used && !o.used) { o.used = true; if (quiet || RM()) o.spr.setVisible(false); else this.s.tweens.add({ targets: o.spr, alpha: 0, scale: R * 1.6, duration: 380, onComplete: () => o.spr.setVisible(false) }); }
  }
  stoneTo(o, x, y, quiet, sunk) {
    if (o.tx === x && o.ty === y && !sunk) return;
    const s = this.s, fell = y > o.ty + 4;
    if (sunk) { s.fx.dust.explode(10, o.x + T / 2, o.y); s.sfx('disappear', 0.5); s.hud.toast('Batu tenggelam: ia kembali ke tempat asal'); }
    o.tx = x; o.ty = y; s.tweens.killTweensOf(o);
    if (quiet || RM() || sunk) { o.x = x; o.y = y; this.placeStone(o); return; }
    s.tweens.add({ targets: o, x, duration: 90, onUpdate: () => this.placeStone(o), onComplete: () => {
      if (!fell) return;
      s.tweens.add({ targets: o, y, duration: 220, ease: 'Bounce.easeOut', onUpdate: () => this.placeStone(o), onComplete: () => { s.sfx('bump', 0.6); s.shake(0.004, 120); s.fx.dust.explode(6, o.x + T / 2, o.y); s.hud.toast('Batu jatuh ke lubang: jalan rata!'); } });
    } });
    if (!fell) s.sfx('bump', 0.2);
  }
  placeStone(o) { o.img.setPosition(o.x - 0.64, o.y - T - 0.64); o.body.setPosition(o.x + T / 2, o.y - T / 2); o.body.body.updateFromGameObject(); }

  // ── every frame ──
  tick(now, dt) {
    const s = this.s, p = s.player, b = p.b;
    if (this.base === null) this.base = now;
    const ground = b.blocked.down || b.touching.down;
    this.moverTick(now, b, p, ground);
    this.springTick(now, b, p);
    this.crumbleTick(now, b);
    this.stoneTick(now, b, p, ground);
    this.keyTick(now, b, p);
    this.ropeTick(now, dt, b, p, ground);
    this.actTick(b);
  }
  moverTick(now, b, p, ground) {
    for (const o of this.movers) {
      const m = o.m, L = this.lifts[m.id];
      const pos = moverPos(m, m.plate ? moverPhase(m, 0, L, now) : moverPhase(m, now - this.base, null, now));
      const dx = pos.x - o.x, dy = pos.y - o.y; if (!dx && !dy) continue;
      const riding = !p.dead && ground && Math.abs(b.bottom - o.y) < 10 && b.right > o.x + 4 && b.left < o.x + m.w - 4;
      o.x = pos.x; o.y = pos.y; o.c.setPosition(pos.x, pos.y - 8);
      o.body.setPosition(pos.x + m.w / 2, pos.y + 12); o.body.body.updateFromGameObject();
      if (riding) { p.zone.x += dx; p.zone.y += dy; }
    }
  }
  springTick(now, b, p) {
    const s = this.s, q = s.partner;
    for (const o of this.springs) {
      const sp = o.sp;
      if (!p.dead && !s.carrying() && b.velocity.y >= -10 && Math.abs(b.center.x - sp.x) < SPRING.w / 2 + 6 && b.bottom >= sp.y - 34 && b.bottom <= sp.y + 4) {
        b.setVelocityY(SPRING.vy); p.jumping = false; p.tGround = -1e9;
        o.out = now + 240; s.sfx('jump', 0.8); s.fx.dust.explode(6, sp.x, sp.y - 8);
        if (!this.springTold) { this.springTold = true; s.hud.toast('Boing! Spring melontar tinggi'); }
      }
      if (q && !q.gone && Math.abs(q.x - sp.x) < SPRING.w / 2 + 6 && q.y >= sp.y - 40 && q.y <= sp.y + 4 && q.ty < q.y) o.out = now + 240;   // the partner bounces
      o.spr.setFrame(now < o.out ? 'spring_out' : 'spring');
    }
  }
  crumbleTick(now, b) {
    for (const o of this.crumbles) {
      const st = crumbleState(o.at, now), x = o.c.x - 0.64;
      if (st === 'shake') { const k = RM() ? 0 : Math.sin(now / 28) * 3; o.img.setX(x + k); o.crack.setX(x + k).setAlpha(0.9); }
      else if (st === 'gone' && !o.gone) {
        o.gone = true; o.body.body.enable = false; o.img.setX(x); o.crack.setX(x);
        if (RM()) { o.img.setAlpha(0); o.crack.setAlpha(0); } else this.s.tweens.add({ targets: [o.img, o.crack], y: o.c.y + 60, alpha: 0, duration: 300, ease: 'Quad.easeIn' });
      } else if (st === 'solid' && o.gone) {
        if (b.right > o.c.x && b.left < o.c.x + T && b.bottom > o.c.y && b.top < o.c.y + T) continue;   // never comes back inside someone
        o.gone = false; o.at = null; o.body.body.enable = true; this.s.tweens.killTweensOf([o.img, o.crack]);
        o.img.setPosition(x, o.c.y - 0.64).setAlpha(0); o.crack.setPosition(x, o.c.y - 0.64).setAlpha(0);
        this.s.tweens.add({ targets: o.img, alpha: 1, duration: RM() ? 0 : 250 }); this.s.tweens.add({ targets: o.crack, alpha: 0.55, duration: RM() ? 0 : 250 });
      } else if (st === 'solid' && o.at !== null && now - o.at > CRUMBLE.shakeMs + CRUMBLE.goneMs) o.at = null;
    }
  }
  stoneTick(now, b, p, ground) {
    if (p.dead || !this.stones.length) return;
    const I = p.input();
    for (const o of this.stones) {
      const vert = b.bottom > o.y - T + 4 && b.top < o.y;
      let d = 0;
      if (vert && ground && I.right && Math.abs(b.right - o.x) < 6) d = 1;
      if (vert && ground && I.left && Math.abs(b.left - (o.x + T)) < 6) d = -1;
      if (d && now - this.pushAt > 100) { this.pushAt = now; net.action({ t: 'STONE', id: o.d.id, d }); }
    }
  }
  keyTick(now, b, p) {
    const s = this.s, me = net.seat, q = s.partner, mine = this.keys.find((o) => o.by === me && !o.used);
    for (const o of this.keys) {
      if (o.used) continue;
      if (o.by === me) o.spr.setPosition(b.center.x, b.top - 24);
      else if (o.by && q) o.spr.setPosition(q.x, q.y - 104);
      else o.spr.setPosition(o.x, o.y - 34 + (RM() ? 0 : Math.sin(now / 300) * 5));
      if (!o.by && !mine && !p.dead && Math.abs(b.center.x - o.x) < 40 && Math.abs(b.bottom - o.y) < 70) this.auto('k:' + o.k.id, now, o.k.id);
    }
    if (mine && !p.dead) {
      const gt = s.geo.gates.find((g) => g.id === mine.k.lock);
      if (gt && Math.abs(b.center.x - (gt.x0 + gt.x1) / 2) < 84 && b.bottom > gt.top && b.bottom < gt.bottom + 90) this.auto('g:' + gt.id, now, gt.id);
    }
  }
  auto(key, now, id) {   // things that happen by touching them: errors from these stay quiet
    if (now < (this.actAt[key] || 0)) return; this.actAt[key] = now + 500; this.s.quietUntil = now + 700;
    net.action({ t: 'ACT', id });
  }
  /** The rope: only when both players stand in a rope stretch. Pulls me toward the partner when stretched (a swing, a
   *  climb when holding jump, a pull when the partner walks away above me); on level ground it just stops us parting. */
  ropeTick(now, dt, b, p, ground) {
    const s = this.s, q = s.partner, g = this.rope; g.clear();
    const live = q && !q.gone && q.here !== false && q.connected !== false && !p.dead && !s.done;
    const r = live && s.geo.ropes.find((z) => b.center.x >= z.x0 && b.center.x <= z.x1 && q.x >= z.x0 && q.x <= z.x1);
    if (!r) { this.ropeLen = null; return; }
    if (this.ropeLen === null) { this.ropeLen = r.len; if (!this.ropeTold) { this.ropeTold = true; s.hud.toast('Kamu berdua diikat tali! Tarik rakan, atau panjat tali (tahan LOMPAT)'); } }
    const I = p.input(), sec = Math.min(dt, 50) / 1000, ax = q.x, ay = q.y - 40, dx = b.center.x - ax, dy = b.center.y - ay, d = Math.hypot(dx, dy) || 1;
    const below = dy > 40, partnerBelow = dy < -40;
    if (ground) this.ropeLen = r.len;
    else if (below && d >= this.ropeLen - 8 && I.jump) {   // climbing the rope
      this.ropeLen = Math.max(ROPE.min, this.ropeLen - ROPE.climb * sec);
      if (this.ropeLen <= ROPE.min + 1 && now - this.hopAt > 700) { this.hopAt = now; b.setVelocityY(-660); b.velocity.x = -Math.sign(dx || 1) * 160; this.ropeLen = r.len; }
    }
    if (d > this.ropeLen) {
      const nx = dx / d, ny = dy / d;
      if (!ground || below) {
        const vr = b.velocity.x * nx + b.velocity.y * ny;
        if (vr > 0) { b.velocity.x -= vr * nx; b.velocity.y -= vr * ny; }
        const pull = Math.min(ROPE.maxV, (d - this.ropeLen) * 7);
        b.velocity.x -= nx * pull; b.velocity.y -= ny * pull;
        if (ground && below && b.velocity.y > -pull * 0.6) b.velocity.y = -pull * 0.6;   // pulled up off the ground
        if (!partnerBelow && (b.blocked.left || b.blocked.right || b.touching.left || b.touching.right)) { b.velocity.y = Math.min(b.velocity.y, -Math.max(220, pull)); b.velocity.x = -Math.sign(dx || 1) * 120; }   // up the wall and over the lip (also the last bit, when the partner has walked on and is no longer above)
        p.tGround = -1e9;
      } else if (partnerBelow) { if (Math.sign(b.velocity.x) === Math.sign(dx) && Math.abs(b.velocity.x) > 140) b.velocity.x = Math.sign(dx) * 140; }   // pulling: slow
      else if (Math.sign(b.velocity.x) === Math.sign(dx)) b.velocity.x = 0;
    }
    if (!ground) { const v = Math.hypot(b.velocity.x, b.velocity.y); if (v > ROPE.maxV) { b.velocity.x *= ROPE.maxV / v; b.velocity.y *= ROPE.maxV / v; } }
    // draw it: taut in a straight line, slack with a sag
    const x0 = b.center.x, y0 = b.center.y - 6, x1 = q.x, y1 = q.y - 46, sag = Math.max(0, r.len - d) * 0.45;
    g.lineStyle(5, ROPE_COLOR, 1);
    new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(x0, y0), new Phaser.Math.Vector2((x0 + x1) / 2, (y0 + y1) / 2 + Math.min(sag, 160)), new Phaser.Math.Vector2(x1, y1)).draw(g, 20);
  }
  actTick(b) {
    const acts = this.s.geo.acts; if (!acts.length || !this.s.started) return;
    for (const a of acts) if (a.n > this.actSeen && b.center.x > a.x + 40) {
      this.actSeen = a.n;
      if (a.n > 1) { this.s.title(`Babak ${a.n}: ${a.name}`, 54); this.s.sfx('select', 0.6); }
    }
  }
  /** The stretch of the rope at x, if any (for the HUD and the demo). */
  ropeAt(x) { return this.s.geo.ropes.find((z) => x >= z.x0 && x <= z.x1) || null; }
}
