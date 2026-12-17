// Answer blocks: a question answered in the world, not in a dialog. Each option is a Kenney block hanging over the path, its
// answer written above it; the question itself is on the mission card at the top (pinned while the blocks are up). The player
// answers by jumping and knocking the block from below, like a coin block, or by shooting, hitting or tapping it.
//   right: the block turns green and pops; the gate opens / the boss takes the hit
//   wrong: the block turns red and crumbles, a hint shows on the card; after the last try the right block shows itself green
// The result is recorded like a dialog answer (Ask.record): tries, hints counted the dialog's way.
// Only 'choose' and 'truefalse' items work as blocks; any other item falls back to the dialog (Ask.ask).
import { R } from '../../config.js';
import { Ask, validItem } from '../../learn/ask.js';
import { fmt } from '../../ui/dom.js';
import { label, tap } from '../../world/zones/mechanics.js';
import { RM } from '../motion.js';

// lift: the block's bottom above the ground (a standing player's head is 80 px up; a full jump reaches about 216 px).
// gap: centre to centre at most; wrap: how wide an answer's text may run before it wraps.
export const ANS = { lift: 152, gap: 140, wrap: 124, show: 2200 };

export function choices(it) {
  if (!validItem(it)) return null;
  if (it.type === 'truefalse') return [{ t: 'Betul', v: true }, { t: 'Salah', v: false }];
  if (it.type === 'choose') return it.options.map(o => ({ t: fmt(o), v: o }));
  return null;
}
export const maxTries = n => Math.max(1, Math.min(3, n - 1));   // as the dialog: 4 options 3 tries, 2 options 1 try
export const blockXs = (n, x0, x1) => { const gap = Math.min(ANS.gap, (x1 - x0 - 64) / Math.max(1, n - 1)), cx = (x0 + x1) / 2; return Array.from({ length: n }, (_, i) => Math.round(cx + (i - (n - 1) / 2) * gap)); };

export class AnswerBlocks {
  // o: { x0, x1 (the span the blocks fill), gy (ground under them), onDone(res), key }
  constructor(s, it, o) {
    const opts = choices(it);
    Object.assign(this, { s, it, o, tries: 0, hint: '', finished: false, result: null, bumpAt: 0, blocks: [] });
    if (!opts) { this.finished = true; return; }
    this.max = maxTries(opts.length);
    const top = o.gy - ANS.lift - 64;
    this.blocks = blockXs(opts.length, o.x0, o.x1).map((x, i) => {
      const op = opts[i], b = { x, top, bottom: top + 64, op, right: op.v === it.answer, out: false, dead: false, ans: this };
      b.img = s.add.image(x, top + 32, 'tiles', 'block_yellow').setScale(R * 1.02).setDepth(6);
      b.txt = label(s, x, top - 6, op.t, op.t.length > 10 ? 17 : 22, 7).setOrigin(0.5, 1).setWordWrapWidth(ANS.wrap).setAlign('center');
      if (b.txt.width > ANS.wrap + 8) b.txt.setScale((ANS.wrap + 8) / b.txt.width);   // one long word (no space to wrap at): shrink it to fit
      b.body = s.block(x - 32, top, 64, 64);
      b.rect = () => new Phaser.Geom.Rectangle(x - 48, top - 16, 96, 96);   // a little larger than the block, so a bolt counts before it stops on it
      b.hit = () => this.pick(b); tap(b.img, () => this.pick(b));   // a tap works too, as on the old switch
      if (!RM()) { b.img.setScale(0); s.tweens.add({ targets: b.img, scale: R * 1.02, duration: 260, delay: i * 70, ease: 'Back.easeOut' }); }
      s.targets.push(b); return b;
    });
    s.pickups.push(this);
  }
  get dead() { return this.finished; }
  answerText() { const b = this.blocks.find(q => q.right); return b ? b.op.t : ''; }
  // the mission card for these blocks: the question, how to answer, and a hint after a wrong block
  card(extra) {
    return { key: this.o.key, x0: this.o.x0 - 96, x1: this.o.x1 + 96, title: 'Soalan', goal: fmt(this.it.q), ask: '', how: 'Lompat & ketuk blok dari bawah, atau tembak',
      now: () => this.tries ? `Cubaan ${Math.min(this.tries + 1, this.max)} / ${this.max}` : '', hintNow: () => this.hint, pin: true, lookY: 170, zoom: 1, done: () => this.finished, ...extra };
  }
  update() {   // a head bump: the player's body stopped by a block's underside
    const P = this.s.player; if (this.finished || this.lingering || !P || P.dead) return; const b = P.b;
    if (!(b.blocked.up || b.touching.up) || this.s.time.now - this.bumpAt < 300) return;
    const q = this.blocks.find(k => !k.out && Math.abs(b.top - k.bottom) < 14 && b.center.x > k.x - 40 && b.center.x < k.x + 40);
    if (q) { this.bumpAt = this.s.time.now; this.pick(q); }
  }
  pick(b) {
    const s = this.s; if (this.finished || this.lingering || b.out) return;
    this.tries++;
    if (!RM()) s.tweens.add({ targets: b.img, y: b.top + 32 - 14, yoyo: true, duration: 90, ease: 'Quad.easeOut' });
    if (b.right) { this.win(b); return; }
    b.out = true; b.dead = true; b.img.setFrame('block_red'); b.txt.setAlpha(0.4); s.sfx('bump', 0.5); s.fx.debris.explode(5, b.x, b.top + 32);
    s.solids.remove(b.body, true, true); b.body = null;
    s.tweens.add({ targets: b.img, alpha: 0, scale: R * 0.6, angle: 20, delay: 260, duration: 260, ease: 'Quad.easeIn' });
    if (this.tries >= this.max) { this.lose(); return; }
    this.hint = 'Petunjuk: ' + fmt(this.it.hints[Math.min(this.tries - 1, this.it.hints.length - 1)]);
    s.registry.set('toast', 'Belum tepat. Cuba blok lain!');
  }
  win(b) {
    const s = this.s; b.img.setFrame('block_green'); s.sfx('magic', 0.6); s.fx.stars.explode(10, b.x, b.top); s.fx.ring.emitParticleAt(b.x, b.top + 32);
    this.finish({ ok: true, tries: this.tries, hints: Math.min(this.tries - 1, 2), asked: false }, 700);
  }
  lose() {   // out of tries: the right block shows itself, the card says why
    const s = this.s, b = this.blocks.find(q => q.right); if (b) { b.img.setFrame('block_green'); b.txt.setColor('#b6ff9e'); }
    this.hint = `Jawapan: ${this.answerText()}. ${fmt(this.it.why)}`; s.registry.set('toast', 'Jawapan: ' + this.answerText());
    this.finish({ ok: false, tries: this.tries, hints: Math.min(this.tries - 1, 2) + 1, asked: false }, ANS.show);
  }
  finish(res, ms) {
    this.result = res; Ask.record(this.it, res);
    this.lingering = true; this.s.time.delayedCall(ms, () => { if (this.gone) return; this.destroy(); this.o.onDone && this.o.onDone(res); });
  }
  destroy() {   // blocks gone (also when the boss fight resets)
    const s = this.s; if (this.gone) return; this.gone = true; this.finished = true;
    this.blocks.forEach(b => {
      b.dead = true; if (b.body) { s.solids.remove(b.body, true, true); b.body = null; }
      if (!RM() && b.img.alpha > 0) s.tweens.add({ targets: [b.img, b.txt], alpha: 0, scale: 0, duration: 220, onComplete: () => { b.img.destroy(); b.txt.destroy(); } });
      else { b.img.destroy(); b.txt.destroy(); }
    });
    const drop = (arr, keep) => { for (let i = arr.length - 1; i >= 0; i--) if (!keep(arr[i])) arr.splice(i, 1); };   // in place: other code holds these arrays
    drop(s.targets, t => !this.blocks.includes(t)); drop(s.pickups, p => p !== this);
  }
}
