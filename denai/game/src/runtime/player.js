// Ported from zip src/player/Player.js. Changes: ES module exports/imports; PeerJS co-op sends removed (D7).
import { RM } from './motion.js';
import { R, PS, DENAI_DEV } from '../config.js';
import { looks } from '../learn/shop.js';
import { Pet } from './pet.js';
// Player controller: movement feel, jump forgiveness, Pulse Blaster recoil, dash, melee, state-driven animation.
// Physics = hidden Arcade zone (never squashed); the sprite follows it so squash/stretch can't jitter collisions.
export const PL = {
  run: 230, accel: 1900, decel: 2300, airAccel: 1300, airDecel: 450, overspeedDecay: 700,
  jumpV: -690, gRise: 1750, gFall: 2500, maxFall: 780, cutMul: 0.42, coyote: 100, buffer: 100,
  dashSpeed: 560, dashTime: 140, dashCd: 550,
  fireCd: 190, recoilX: 260, recoilGroundX: 60, recoilUp: 520, airCharges: 3,
  meleeCd: 340, meleeStart: 60, meleeEnd: 170, meleeW: 76, meleeH: 78,
  hp: 8, invuln: 900, stun: 220,
};

export class Player {
  cf(n) { return this.frames[n] || (this.frames[n] = `character_${this.who}_${n}`); }
  constructor(scene, x, y) {
    this.s = scene; this.spawn = { x, y };
    this.zone = scene.add.zone(x, y, 40, 80); scene.physics.add.existing(this.zone);
    this.b = this.zone.body; this.b.setCollideWorldBounds(true).setMaxVelocity(900, 1000);
    this.who = looks().who; this.frames = {};   // shop character: green, purple, pink, yellow or beige (same frame names)
    this.spr = scene.add.sprite(x, y, 'chars', this.cf('idle')).setOrigin(0.5, 1).setDepth(20).setScale(R);
    // Shop cosmetics (learn/shop.js): the chosen character (same body, only the art differs) and a particle trail.
    const lk = looks();
    if (lk.trail) this.trail = scene.add.particles(0, 0, 'p_' + lk.trail.particle, { lifespan: 420, speed: { min: 10, max: 40 }, angle: { min: 0, max: 360 }, scale: { start: (lk.trail.size || 0.32) * PS, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: lk.trail.tint, blendMode: lk.trail.blend || 'ADD', emitting: false }).setDepth(19);
    if (lk.pet) this.pet = new Pet(scene, lk.pet, x, y);   // Pakej B: teman from Kedai (looks only)
    this.reset(x, y);
    const K = scene.input.keyboard, k = K.addKeys('A,D,W,S,SPACE,J,K,SHIFT,LEFT,RIGHT,UP,DOWN' + (DENAI_DEV ? ',H' : ''));   // H (self-damage test key) exists in dev mode only
    this.keys = k; this.virtual = null; this.prev = {};
  }

  reset(x, y) {
    this.hp = PL.hp; this.dead = false; this.charges = PL.airCharges; this.face = 1;
    this.b.reset(x, y); this.s.tweens.killTweensOf(this.spr); this.spr.setVisible(true).setAlpha(1).setAngle(0).clearTint();
    if (this.spawnedOnce && !RM()) { this.spr.setAlpha(0); this.s.tweens.add({ targets: this.spr, alpha: 1, duration: 220 }); } this.spawnedOnce = true;   // V3 (A4): respawn fades in
    Object.assign(this, { tGround: 0, tJumpPress: -1e9, jumping: false, wasGround: true, fireAt: -1e9, meleeAt: -1e9, dashAt: -1e9, dashUntil: 0, dashDir: 1,
      airDash: true, stunUntil: 0, invulnUntil: 0, landUntil: 0, takeoffUntil: 0, turnUntil: 0, kick: 0, lastVy: 0, runPhase: 0, ghostAt: 0, hitSet: null, state: 'idle', sx: 1, sy: 1, ang: 0 });
    this.s.registry.set('hp', this.hp); this.s.registry.set('charges', this.charges);
  }

  input() {
    if (this.s.done) return { left: 0, right: 0, down: 0, jump: 0, fire: 0, melee: 0, dash: 0, hurt: 0 };
    if (this.virtual) return this.virtual;
    const k = this.keys;
    const T = window.TOUCH || {};   // on-screen touch controls (systems/touch.js)
    const A = this.s.allow;   // learn/controls.js: Dunia 1 adds one control per level (null: all)
    if (A) { const i = this.rawInput(k, T); if (!A.has('fire')) i.fire = 0; if (!A.has('melee')) i.melee = 0; if (!A.has('dash')) i.dash = 0; return i; }
    return this.rawInput(k, T);
  }
  rawInput(k, T) {
    return { left: k.A.isDown || k.LEFT.isDown || T.left, right: k.D.isDown || k.RIGHT.isDown || T.right, down: k.S.isDown || k.DOWN.isDown || T.down,
      jump: k.SPACE.isDown || k.W.isDown || k.UP.isDown || T.jump, fire: k.J.isDown || T.fire, melee: k.K.isDown || T.melee, dash: k.SHIFT.isDown || T.dash, hurt: !!(k.H && k.H.isDown) };
  }

  get invulnerable() { return this.s.time.now < this.invulnUntil || this.s.time.now < this.dashUntil; }

  update(now, dtMs) {
    if (this.dead) return;
    const dt = Math.min(dtMs, 34) / 1000, I = this.input(), P = this.prev, b = this.b;
    const edge = n => I[n] && !P[n];
    if (edge('jump')) this.tJumpPress = now;
    const grounded = b.blocked.down || b.touching.down;
    if (grounded) { this.tGround = now; this.airDash = true; this.charges = PL.airCharges; if (this.s.registry.get('charges') !== this.charges) this.s.registry.set('charges', this.charges); }
    const dir = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    if (dir && now >= this.stunUntil) this.face = dir;

    // ---- landing ----
    if (grounded && !this.wasGround && this.lastVy > 220) {
      this.landUntil = now + 110; this.s.fx.dust.explode(5, b.center.x, b.bottom - 2); this.s.sfx('bump', 0.35);
      if (!RM()) { const k = Math.min(1, (this.lastVy - 220) / 500); this.sx = 1.12 + 0.12 * k; this.sy = 0.9 - 0.1 * k; }   // V3 (A3): squash on impact, bigger for a harder landing
    }
    // M5: small dust puffs behind the feet while running on the ground (not with reduced motion)
    // (V3: run dust now comes from each foot step in animate())
    this.wasGround = grounded;

    // ---- dash ----
    const dashing = now < this.dashUntil;
    if (edge('dash') && now - this.dashAt > PL.dashCd && (grounded || this.airDash) && !(this.s.noFly && this.s.noFly()) && now >= this.stunUntil) {   // no dash at an unsolved puzzle: a dash-jump cleared its gap
      this.dashAt = now; this.dashUntil = now + PL.dashTime; this.dashDir = dir || this.face; this.face = this.dashDir;
      if (!grounded) this.airDash = false;
      this.s.fx.dust.explode(4, b.center.x, b.bottom - 4); this.s.sfx('disappear', 0.3);
    }
    if (now < this.dashUntil) {
      b.setVelocity(this.dashDir * PL.dashSpeed, 0);
      if (now - this.ghostAt > 30) { this.ghostAt = now; this.ghost(); }
    } else if (now < this.stunUntil) {
      b.velocity.x = Phaser.Math.Linear(b.velocity.x, 0, 0.04);
      b.velocity.y += PL.gFall * dt;
    } else {
      // ---- horizontal ----
      let vx = b.velocity.x; const target = dir * PL.run;
      if (Math.abs(vx) > PL.run && Math.sign(vx) === dir) vx = Math.sign(vx) * Math.max(PL.run, Math.abs(vx) - PL.overspeedDecay * dt);   // recoil momentum fades, doesn't snap
      else {
        const a = grounded ? (dir ? PL.accel : PL.decel) : (dir ? PL.airAccel : PL.airDecel);
        if (grounded && dir && Math.sign(vx) === -dir && Math.abs(vx) > 120) { this.turnUntil = now + 90; this.s.fx.dust.explode(2, b.center.x, b.bottom - 2); }
        vx = vx < target ? Math.min(vx + a * dt, target) : Math.max(vx - a * dt, target);
      }
      b.velocity.x = vx;
      // ---- vertical ----
      let vy = b.velocity.y + (vy0(b) < 0 ? PL.gRise : PL.gFall) * dt;
      if (this.jumping && vy < 0 && !I.jump) { vy *= PL.cutMul; this.jumping = false; }   // variable height: release early = shorter hop
      if (vy >= 0) this.jumping = false;
      b.velocity.y = Math.min(vy, PL.maxFall);
      // ---- jump (buffer + coyote) ----
      if (now - this.tJumpPress <= PL.buffer && now - this.tGround <= PL.coyote && b.velocity.y >= -50) {
        b.velocity.y = PL.jumpV; this.jumping = true; this.tJumpPress = -1e9; this.tGround = -1e9; this.takeoffUntil = now + 90;
        if (!RM()) { this.sx = 0.84; this.sy = 1.18; }   // V3 (A3): the stretch is set at once on takeoff, then eases back
        this.s.fx.dust.explode(4, b.center.x, b.bottom - 2); this.s.fx.debris.explode(2, b.center.x, b.bottom - 2); this.s.sfx('jump', 0.4);
      }
    }

    // ---- Pulse Blaster ----
    if (I.fire && now - this.fireAt >= PL.fireCd && now >= this.stunUntil) this.fire(now, I, grounded);
    // ---- melee ----
    if (edge('melee') && now - this.meleeAt >= PL.meleeCd && now >= this.stunUntil) { this.meleeAt = now; this.hitSet = new Set(); this.b.velocity.x += this.face * (grounded ? 120 : 60); this.s.sfx('magic', 0.3); }
    this.meleeTick(now);
    if (edge('hurt')) this.hurt(-this.face, 1);       // dev mode only (key registered only when DENAI_DEV): H damages yourself; tests use Player.hurt() / virtual input
    if (this.zone.y > (this.s.cfg ? this.s.cfg.deathY : 650)) this.die(true);

    this.lastVy = b.velocity.y; this.prev = { ...I };
    this.animate(now, dt, grounded, I);
  }

  // shooting down / recoil in the air (LONJAK) is learnt in Dunia 1 level 3. It does not work over a maths puzzle that is not solved yet
  // (ZonesScene.noFly): one lonjak carried the player over a raised chasm, a river or a gate without the answer. Dash neither (below).
  get pogo() { return (!this.s.allow || this.s.allow.has('lonjak')) && !(this.s.noFly && this.s.noFly()); }
  aimDir(I, grounded) { return (I.down && !grounded && this.pogo) ? { x: 0, y: 1 } : { x: this.face, y: 0 }; }

  fire(now, I, grounded) {
    this.fireAt = now; const a = this.aimDir(I, grounded), b = this.b;
    const mx = b.center.x + a.x * 34, my = a.y ? b.bottom + 4 : b.center.y - 12;
    this.s.projectiles.shoot(mx, my, a);
    this.s.fx[a.y ? 'muzzleD' : a.x > 0 ? 'muzzleR' : 'muzzleL'].emitParticleAt(mx + a.x * 22, my + a.y * 22);
    this.s.sfx('throw', 0.35); this.kick = -a.x * 6;
    // recoil is the movement mechanic: costs one air charge, restored on landing
    if (!grounded && this.charges > 0 && this.pogo) {
      this.charges--; this.s.registry.set('charges', this.charges);
      if (a.y) { b.velocity.y = Math.min(b.velocity.y, -PL.recoilUp); this.jumping = false; this.s.fx.dust.explode(3, b.center.x, b.bottom + 6); }
      else { b.velocity.x -= a.x * PL.recoilX; b.velocity.y = Math.min(b.velocity.y, 40) ; }
      this.s.fx.ring.emitParticleAt(mx, my);
    } else if (grounded && !a.y) b.velocity.x -= a.x * PL.recoilGroundX;
  }

  meleeTick(now) {
    const dt = now - this.meleeAt; if (!this.hitSet || dt > PL.meleeEnd) return;
    if (dt >= PL.meleeStart) {
      const b = this.b, w = PL.meleeW, r = new Phaser.Geom.Rectangle(this.face > 0 ? b.center.x : b.center.x - w, b.center.y - PL.meleeH / 2, w, PL.meleeH);
      if (!this.hitSet.has('fx')) { this.hitSet.add('fx'); this.s.fx.slash.emitParticleAt(b.center.x + this.face * 44, b.center.y - 4); }
      this.s.targets.forEach(t => { if (!t.dead && !this.hitSet.has(t) && Phaser.Geom.Intersects.RectangleToRectangle(r, t.rect())) { this.hitSet.add(t); t.hit(2, this.face, 'melee'); } });
    }
  }

  ghost() {
    const g = this.s.add.sprite(this.spr.x, this.spr.y, 'chars', this.spr.frame.name).setOrigin(0.5, 1).setScale(this.spr.scaleX, this.spr.scaleY).setFlipX(this.spr.flipX).setTint(0x9fe8ff).setAlpha(0.45).setDepth(19);
    this.s.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }

  hurt(knockDir, dmg, kb = 260) {
    const now = this.s.time.now; if (this.dead || this.invulnerable) return false;
    this.hp -= dmg; this.s.registry.set('hp', this.hp); this.invulnUntil = now + PL.invuln; this.stunUntil = now + PL.stun;
    this.b.setVelocity(knockDir * kb, -300); this.dashUntil = 0;
    this.s.sfx('hurt', 0.5); this.s.fx.sparks.explode(6, this.b.center.x, this.b.center.y); this.s.shake(0.006, 120); this.s.hitstop(60);
    if (this.hp <= 0) this.die(false);
    return true;
  }

  die(fell) {
    if (this.dead) return; this.dead = true; this.s.registry.set('deaths', (this.s.registry.get('deaths') || 0) + 1); this.b.setVelocity(0, 0);
    this.s.fx.sparks.explode(14, this.b.center.x, Math.min(this.b.center.y, 560)); this.s.fx.ring.emitParticleAt(this.b.center.x, Math.min(this.b.center.y, 560));
    this.s.shake(0.01, 200);
    // V3 (A4): a short knock-out instead of vanishing: the hit frame pops up, tips over and falls out of view as it fades
    if (RM() || fell) this.spr.setVisible(false);
    else { const sp = this.spr; sp.setFrame(this.cf('hit')).clearTint().setAlpha(1); this.s.tweens.killTweensOf(sp);
      this.s.tweens.add({ targets: sp, y: sp.y - 46, angle: -this.face * 25, duration: 220, ease: 'Quad.easeOut', onComplete: () => this.s.tweens.add({ targets: sp, y: sp.y + 140, angle: -this.face * 80, alpha: 0, duration: 420, ease: 'Quad.easeIn' }) }); }
    this.s.time.delayedCall(fell ? 500 : 900, () => this.reset(this.s.checkpoint.x, this.s.checkpoint.y));
  }

  // ---- state-driven animation (real frames: idle, walk_a/b, jump, duck, hit; everything else is procedural) ----
  animate(now, dt, grounded, I) {
    const b = this.b, vx = b.velocity.x, vy = b.velocity.y; let frame = this.cf('idle'), tsx = 1, tsy = 1, ang = 0, state = 'idle';
    let bob = 0;
    if (now < this.stunUntil) { state = 'hurt'; frame = this.cf('hit'); }
    else if (now < this.dashUntil) { state = 'dash'; frame = this.cf('jump'); tsx = 1.18; tsy = 0.88; }
    else if (!grounded) {
      frame = this.cf('jump');
      if (now < this.takeoffUntil) { state = 'takeoff'; frame = this.cf('duck'); tsx = 0.92; tsy = 1.1; }
      else if (vy < -120) { state = 'jump'; tsx = 0.96; tsy = 1.05; }
      else if (vy < 120) { state = 'apex'; }
      else { state = 'fall'; tsx = 0.97; tsy = 1.04; ang = Math.min(vy / 600, 1) * 5 * this.face; }
    } else if (now < this.landUntil) { state = 'land'; frame = this.cf('duck'); tsx = 1.1; tsy = 0.92; }
    else if (Math.abs(vx) > 30) {
      // V3 (A2): a step every 26 px travelled (two Kenney frames); the body rises 2 px on each step and leans into the run;
      // a puff of dust leaves the back foot on every other step at running speed. No body stretch while running.
      state = now < this.turnUntil ? 'turn' : 'run'; const step0 = Math.floor(this.runPhase); this.runPhase += Math.abs(vx) * dt / 26;
      const step = Math.floor(this.runPhase), ph = this.runPhase - step;
      frame = step % 2 ? this.cf('walk_b') : this.cf('walk_a');
      bob = -2 * Math.sin(ph * Math.PI); ang = (state === 'turn' ? -this.face * 6 : this.face * 3 * Math.min(1, Math.abs(vx) / PL.run));
      if (step !== step0 && step % 2 === 0 && Math.abs(vx) > 170 && !RM()) { this.runDust = (this.runDust || 0) + 1; this.s.fx.dust.explode(2, b.center.x - Math.sign(vx) * 14, b.bottom - 2); }
    } else {
      // V3 (A1): standing still is still (no breathing stretch); every few seconds the explorer looks at the player for a moment
      if (!RM() && (now % 4200) > 3600) frame = this.cf('front');
    }
    if (now - this.meleeAt < PL.meleeEnd) { state = 'melee'; tsx *= 1.12; tsy *= 0.95; ang += this.face * 6; }
    else if (now - this.fireAt < 90 && state !== 'hurt') state = state === 'run' ? 'run' : state;  // firing is shown as recoil kick + muzzle flash
    this.state = state;
    const k = 1 - Math.pow(0.001, dt * 6); this.sx += (tsx - this.sx) * k; this.sy += (tsy - this.sy) * k; this.ang += (ang - this.ang) * k;
    this.kick *= Math.pow(0.0005, dt);
    const blink = now < this.invulnUntil && now >= this.stunUntil && Math.floor(now / 80) % 2;
    this.spr.setFrame(frame).setPosition(b.center.x + this.kick, b.bottom + 1 + bob).setFlipX(this.face < 0).setScale(this.sx * R, this.sy * R).setAngle(this.ang).setAlpha(blink ? 0.4 : 1);
    if (now - this.invulnUntil + PL.invuln < 70) this.spr.setTintFill(0xffffff); else this.spr.clearTint();
    if (this.trail && (state === 'jump' || state === 'fall' || state === 'dash') && now - (this.trailAt || 0) > 45) { this.trailAt = now; this.trail.emitParticleAt(b.center.x, b.center.y); }
    if (this.pet) this.pet.update(now, dt * 1000, b.center.x, b.bottom, this.face, this.spr.visible);
  }
}
function vy0(b) { return b.velocity.y; }
