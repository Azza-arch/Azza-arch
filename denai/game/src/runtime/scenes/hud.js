// HUD in its own scene/camera so it stays pinned whatever the world zoom is.
// Ported from zip src/scenes/HUDScene.js. Changes: ES module; co-op pill removed (D7). P2a restored the two key slots, the
// Guardian bar and the results card; "Kembali ke menu" goes to the title screen (the prototype has no Laluan screen).
import { W, H, R } from '../../config.js';
import { DenaiIcons } from '../../ui/icons.js';
import { mount } from '../../ui/dom.js';
import { results } from '../../ui/results-dialog.js';
import { looks } from '../../learn/shop.js';
import { RM } from '../motion.js';
import { keyLine } from '../../learn/controls.js';

/** The mission card's short text: the whole goal when it is short, else its first sentence (a question block's card keeps its
 *  whole question). The ask and how lines are gone: the signs, blocks and toasts in the level carry them. */
export const oneLine = m => { const g = (m.goal || '').replace(/ Batu lain tenggelam\./, ''); return m.pin || m.title === 'Soalan' || g.length <= 75 ? g : (g.match(/^.*?[.!?](?=\s|$)/) || [g])[0]; };

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }
  create() {
    const FB = '"Nunito Sans", system-ui, sans-serif', FH = '"Baloo 2", "Nunito Sans", system-ui, sans-serif'; this.fontTexts = []; this.resShown = false;
    const tx = (x, y, str, st) => { const t = this.add.text(x, y, str, st).setResolution(2); this.fontTexts.push(t); return t; };
    // M4: two corners, no panels. Gems (and the keys, once one is found) top left; LONJAK, hearts and pause top right,
    // all on one row (one row lower, LONJAK covered the top of the lift gauge).
    const HX = W - 64 - 4 * 46;
    this.hearts = [0, 1, 2, 3].map(i => this.add.image(HX + i * 46, 6, 'tiles', 'hud_heart').setOrigin(0).setScale(R * 0.75));
    this.airLbl = tx(HX - 146, 13, 'LONJAK', { fontFamily: FB, fontSize: '19px', fontStyle: '800', color: '#ffffff', stroke: '#233B2C', strokeThickness: 4 });
    this.airX = this.add.image(HX - 68, 15, 'tiles', 'hud_character_multiply').setOrigin(0).setScale(R * 0.4);
    this.airN = this.add.image(HX - 44, 9, 'tiles', 'hud_character_3').setOrigin(0).setScale(R * 0.52);
    this.help = tx(W / 2, H - 14, 'A/D gerak · Space lompat · J tembak (tahan ↓ di udara = lonjak) · K libas · Shift pecut', { fontFamily: FB, fontSize: '17px', fontStyle: '600', color: '#ffffff', backgroundColor: '#233B2CCC', padding: { x: 12, y: 5 } }).setOrigin(0.5, 1);
    // only the controls this level allows (learn/controls.js); touch: the one thing the buttons do not say
    const allow0 = this.registry.get('allow'), A0 = allow0 ? new Set(allow0) : null;
    this.help.setText(keyLine(A0, !!window.IS_TOUCH)); if (window.IS_TOUCH) this.help.setY(H - 96);
    // LONJAK (air jumps) only once it is learnt; it says what it is: "Lonjak udara"
    this.airLbl.setText('LONJAK').setX(HX - 146); if (A0 && !A0.has('lonjak')) [this.airLbl, this.airX, this.airN].forEach(o => o.setVisible(false));
    // the card that introduces a new control (registry 'learn', set by the level at its start)
    this.learnBox = this.add.container(W / 2, 150).setAlpha(0).setDepth(9);
    const lbBg = this.add.graphics(), lbTitle = tx(0, -44, '', { fontFamily: FH, fontSize: '30px', fontStyle: '800', color: '#233B2C' }).setOrigin(0.5, 0);
    const lbKey = tx(0, -6, '', { fontFamily: FH, fontSize: '22px', fontStyle: '800', color: '#1B6AAE' }).setOrigin(0.5, 0), lbLine = tx(0, 26, '', { fontFamily: FB, fontSize: '18px', fontStyle: '700', color: '#4A433C', align: 'center', wordWrap: { width: 520 } }).setOrigin(0.5, 0);
    this.learnBox.add([lbBg, lbTitle, lbKey, lbLine]);
    this.showLearn = c => {
      lbTitle.setText('Kawalan baharu: ' + c.name); lbKey.setText(window.IS_TOUCH ? 'Butang ' + c.touch : 'Tekan ' + c.key); lbLine.setText(c.line || '');
      const h = 86 + lbLine.height, w = 580; lbBg.clear().fillStyle(0x233B2C, 1).fillRoundedRect(-w / 2, -56 + 5, w, h, 18).fillStyle(0xFFF8E7, 1).fillRoundedRect(-w / 2, -56, w, h, 18).lineStyle(3, 0x233B2C, 1).strokeRoundedRect(-w / 2, -56, w, h, 18);
      this.tweens.killTweensOf(this.learnBox); this.learnBox.setAlpha(0).setScale(0.9);
      this.tweens.add({ targets: this.learnBox, alpha: 1, scale: 1, duration: RM() ? 0 : 260, ease: 'Back.Out' });
      this.tweens.add({ targets: this.learnBox, alpha: 0, delay: 6500, duration: 600 });
    };
    this.tweens.add({ targets: this.help, alpha: 0, delay: 9000, duration: 1500 });
    this.gemIcon = this.add.image(12, 8, 'tiles', 'gem_blue').setOrigin(0).setScale(R * 0.7);
    this.gemTxt = tx(54, 6, '0', { fontFamily: FH, fontSize: '30px', fontStyle: '800', color: '#fff', stroke: '#233B2C', strokeThickness: 6 });
    // Energy (learn/energy.js): nothing while there is plenty (no clock on screen while learning); a small orange chip with
    // the minutes left appears under the gems in the last 10 minutes. The full picture is on the title and in the pause menu.
    this.enG = this.add.graphics(); this.enAt = -1; this.enMin = -1;
    this.enTxt = tx(46, 51, '', { fontFamily: FH, fontSize: '20px', fontStyle: '800', color: '#ffffff' }).setVisible(false);
    this.runeSlots = [['runeA', 'hud_key_blue'], ['runeB', 'hud_key_yellow']].map(([k, f], i) => ({ k, img: this.add.image(14 + i * 46, 88, 'tiles', f).setOrigin(0).setScale(R * 0.62).setTint(0x8a8a8a).setAlpha(0.35) }));
    this.toast = tx(W / 2, 96, '', { fontFamily: FH, fontSize: '30px', fontStyle: '800', color: '#fff', stroke: '#233B2C', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0);
    // Mission card (DENAI map): what the puzzle here wants, how to work it, where the plan stands, a hint
    const MW = 500; this.mis = this.add.container(W / 2 - 34, 6).setVisible(false).setDepth(5); this.misData = undefined;
    // same look as the zone name card: cream paper, rounded corners, a border and a bottom lip in the zone's colour, dark ink
    this.misG = this.add.graphics(); this.misBg = this.add.rectangle(0, 0, MW, 100, 0x000000, 0).setOrigin(0.5, 0);   // misBg: the tap area
    const mt = (y, size, color, weight = '700', font = FB) => tx(-MW / 2 + 16, y, '', { fontFamily: font, fontSize: size + 'px', fontStyle: weight, color, wordWrap: { width: MW - 28 }, lineSpacing: -2 });
    this.misTitle = mt(7, 19, '#2F2A26', '800', FH);
    this.misGoal = mt(0, 18, '#4A433C', '700'); this.misAsk = mt(0, 19, '#2F2A26', '800', FH); this.misHow = mt(0, 16, '#6B6158', '700'); this.misNow = mt(0, 20, '#1B6AAE', '800', FH); this.misHint = mt(0, 16, '#8B4A25', '800');
    this.mis.add([this.misG, this.misBg, this.misTitle, this.misGoal, this.misAsk, this.misHow, this.misNow, this.misHint]);
    this.misBg.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => { e && e.stopPropagation && e.stopPropagation(); if (this.time.now < this.misOpenUntil) { this.misOpenUntil = 0; this.layMission(); } else this.openMission(); });   // a tap opens or folds it
    const BX = (180 + HX - 160) / 2;   // the boss bar sits between the gem count and the LONJAK counter
    this.bossBar = this.add.container(0, 0).setVisible(false);
    this.bbBack = this.add.rectangle(BX, 34, 380, 16, 0x000000, 0.7).setStrokeStyle(2, 0xffffff, 0.8); this.bbFill = this.add.rectangle(BX - 188, 34, 376, 10, 0x6fdc6f).setOrigin(0, 0.5);
    this.bbName = tx(BX, 14, 'PENJAGA LOST GROVE', { fontFamily: FB, fontSize: '19px', fontStyle: '800', color: '#fff', stroke: '#233B2C', strokeThickness: 4 }).setOrigin(0.5);
    this.bbHint = tx(BX, 60, '', { fontFamily: FB, fontSize: '17px', fontStyle: '700', color: '#fff', stroke: '#233B2C', strokeThickness: 4 }).setOrigin(0.5);
    this.bbTick = [1 / 3, 2 / 3].map(f => this.add.rectangle(BX - 188 + 376 * f, 34, 2, 16, 0xffffff, 0.9));
    this.bossBar.add([this.bbBack, this.bbFill, this.bbName, this.bbHint, ...this.bbTick]);
    if (document.fonts && document.fonts.load) Promise.all(['800 16px "Baloo 2"', '800 16px "Nunito Sans"', '600 16px "Nunito Sans"'].map(f => document.fonts.load(f).catch(() => null))).then(() => { this.fontTexts.forEach(t => { if (t.active) t.updateText(); }); }).catch(() => {});
    const r = this.registry, upd = () => {
      const hp = r.get('hp') ?? 8, ch = r.get('charges') ?? 3;
      this.hearts.forEach((h, i) => h.setFrame(hp - i * 2 >= 2 ? 'hud_heart' : hp - i * 2 === 1 ? 'hud_heart_half' : 'hud_heart_empty'));
      const n = Math.max(0, Math.min(9, ch | 0)); this.airN.setFrame('hud_character_' + n); [this.airLbl, this.airX, this.airN].forEach(o => o.setAlpha(n ? 1 : 0.45));
      const anyKey = this.runeSlots.some(q => r.get(q.k));   // M4: the key slots appear once the first key is found
      this.runeSlots.forEach(q => { const on = !!r.get(q.k); q.img.setVisible(anyKey); if (on) q.img.clearTint(); else q.img.setTint(0x8a8a8a); q.img.setAlpha(on ? 1 : 0.35); });
      const en = r.get('energy'); if (en != null && en !== this.enAt) { this.enAt = en; const mn = Number.isFinite(en) ? Math.ceil(en * 10) : Infinity; if (mn !== this.enMin) { this.enMin = mn; this.drawEnergy(mn); } }
      const tot = (window.__arena && window.__arena.cfg.gemTotal) || 0; this.gemTxt.setText((r.get('gems') || 0) + (tot ? ' / ' + tot : ''));
      const mi = r.get('mission'); if (mi !== this.misData) { this.misData = mi; this.showMission(mi); }
      const t = r.get('toast'); if (t) { r.set('toast', ''); this.toast.setText(t).setAlpha(1); this.tweens.killTweensOf(this.toast); this.tweens.add({ targets: this.toast, alpha: 0, delay: 1400, duration: 600 }); }
      const bo = r.get('boss'), bh = !!(bo && bo.hint !== ''); if (this.bossBar.visible !== !!bo || this.bbHinted !== bh) { this.bbHinted = bh; this.bossBar.setVisible(!!bo); if (bo) this.bbHint.setText(bh ? bo.hint || ' ' : ''); this.layMission(); }
      if (bo && bo.hint === '' && this.toast.alpha > 0) { this.tweens.killTweensOf(this.toast); this.toast.setAlpha(0); }   // a boss question is up: an old toast would sit on its answer blocks
      if (bo) { this.bbFill.setSize(376 * bo.hp / bo.max, 10).setFillStyle(bo.exposed ? 0xffd24a : 0x6fdc6f); this.bbName.setText(bo.name && bo.name !== 'GROVE GUARDIAN' ? bo.name + (bo.exposed ? '  ·  PENING!' : '') : bo.exposed ? 'TERAS TERDEDAH — SERANG!' : 'PENJAGA LOST GROVE  ·  FASA ' + bo.phase); this.bbHint.setText(bo.hint === '' ? '' : bo.hint || (bo.exposed ? 'Tembak atau libas teras sekarang' : 'Elak serangan. Teras terbuka selepas serangan.')); }
      const lc = r.get('learn'); if (lc) { r.set('learn', null); this.showLearn(lc); }
      const gf = r.get('gemFly'); if (gf) { r.set('gemFly', null); this.flyGem(gf); }
      const c = r.get('complete'); if (c && !this.resShown) this.showResults(c);
    };
    r.events.on('changedata', upd); this.events.once('shutdown', () => r.events.off('changedata', upd)); upd();
    const old = document.getElementById('pausebtn'); if (old) old.remove();
    const pb = this.pauseBtn = document.createElement('button'); pb.type = 'button'; pb.id = 'pausebtn'; pb.className = 'pausebtn'; pb.dataset.act = 'pause'; pb.setAttribute('aria-label', 'Jeda permainan');
    pb.appendChild(DenaiIcons.make('pause', { fill: true }));
    pb.addEventListener('click', () => { const lv = this.scene.get('Arena'); if (lv && lv.requestPause) lv.requestPause(); });
    document.body.appendChild(pb);
    const placePause = () => {
      const cv = this.game.canvas.getBoundingClientRect(), z = Math.min(cv.width / W, cv.height / H), s = 44;
      pb.style.left = Math.round(cv.left + cv.width / 2 + (W - 32 - W / 2) * z - s / 2) + 'px';   // M4: far top right, next to the hearts
      pb.style.top = Math.round(Math.max(cv.top + 4, cv.top + cv.height / 2 + (8 - H / 2) * z)) + 'px';
    };
    const fit = () => { const z = Math.min(this.scale.width / W, this.scale.height / H); this.cameras.main.setZoom(z).centerOn(W / 2, H / 2); placePause(); };
    fit(); this.scale.on('resize', fit);
    this.events.once('shutdown', () => { this.scale.off('resize', fit); pb.remove(); if (this.pauseBtn === pb) this.pauseBtn = null; });
  }

  // Mission card: full (goal + state + hint) when the player arrives, when a hint appears or when tapped; after 5 s it folds to
  // one line (title · state) so the screen stays clear.
  drawEnergy(min) {   // min: whole minutes of play left (Infinity with DENAI Penuh)
    const g = this.enG.clear(), show = min <= 10; this.enTxt.setVisible(show); if (!show) return;
    const x0 = 12, y0 = 48, red = min <= 2, w = 50 + (min >= 10 ? 74 : 62);
    this.enTxt.setText(min + ' min');
    g.fillStyle(red ? 0xC8452B : 0xE07A45, 1).fillRoundedRect(x0, y0, w, 30, 15).lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(x0, y0, w, 30, 15);
    g.fillStyle(0xffffff, 1).fillPoints([{ x: x0 + 20, y: y0 + 5 }, { x: x0 + 11, y: y0 + 17 }, { x: x0 + 18, y: y0 + 17 }, { x: x0 + 15, y: y0 + 26 }, { x: x0 + 25, y: y0 + 12 }, { x: x0 + 18, y: y0 + 12 }], true);
    if (red && !RM()) { this.tweens.killTweensOf([this.enG, this.enTxt]); this.tweens.add({ targets: [this.enG, this.enTxt], alpha: 0.45, yoyo: true, repeat: 3, duration: 380 }); }
  }
  showMission(m) {
    const prev = this.misShown; this.misShown = m;
    if (!m) { this.misOpenUntil = 0; this.layMission(); return; }
    if (!prev || prev.title !== m.title || (m.hint && !prev.hint)) this.openMission();
    else this.layMission();
  }
  openMission() { this.misOpenUntil = this.time.now + 6000; this.layMission(); if (this.misT) this.misT.remove(false); this.misT = this.time.delayedCall(6050, () => this.layMission()); }   // long enough to read one line
  layMission() {
    const m = this.misShown; this.mis.setVisible(!!m); if (!m) { this.toast.setY(96); return; }
    const open = m.pin || this.time.now < this.misOpenUntil, top = this.bossBar.visible ? (this.bbHint.text ? 80 : 50) : 6;   // a pinned card (answer blocks) stays open; under the boss bar in a boss fight
    this.mis.setY(top);
    this.misTitle.setText(open ? 'MISI · ' + m.title : `${m.title}  ·  ${m.now}  ·  ketik untuk baca`);
    let y = this.misTitle.y + this.misTitle.height + 2;
    [this.misGoal, this.misAsk, this.misHow, this.misNow, this.misHint].forEach(t => t.setVisible(open));
    if (open) {
      this.misGoal.setY(y).setText(oneLine(m)); y += this.misGoal.height + 2;   // one short line: the signs, blocks and toasts in the level carry the rest
      [this.misAsk, this.misHow, this.misNow].forEach(t => t.setVisible(false));
      if (m.hint) { this.misHint.setY(y).setText(m.hint).setVisible(true); y += this.misHint.height + 2; } else this.misHint.setVisible(false);
    }
    const h = y + 6, w = this.misBg.width, zc = Phaser.Display.Color.HexStringToColor(m.color || '#233B2C').color, g = this.misG.clear();
    g.fillStyle(zc, 1).fillRoundedRect(-w / 2, 4, w, h, 14);   // the lip under the card
    g.fillStyle(0xFFFDF8, 1).fillRoundedRect(-w / 2, 0, w, h, 14).lineStyle(3, zc, 1).strokeRoundedRect(-w / 2, 0, w, h, 14);
    if (m.hint && open) { const hy = this.misHint.y - 3; g.fillStyle(0xF5B82E, 0.22).fillRoundedRect(-w / 2 + 8, hy, w - 16, this.misHint.height + 6, 8); }
    this.misBg.setSize(w, h + 4); this.misBg.input && this.misBg.input.hitArea.setSize(w, h + 4); y = h;
    this.toast.setY(top + y + 8 + 24).setX(W / 2);
  }
  flyGem(g) {   // M5: the collected gem flies from where it was to the counter, then the counter pops (reduced motion: just the count)
    this.gemsFlown = (this.gemsFlown || 0) + 1;
    if (RM()) return;
    const p = this.cameras.main.getWorldPoint(g.sx, g.sy), tx = this.gemIcon.x + this.gemIcon.displayWidth / 2, ty = this.gemIcon.y + this.gemIcon.displayHeight / 2;
    const im = this.add.image(p.x, p.y, 'tiles', g.red ? 'gem_red' : 'gem_blue').setScale(R * 0.9).setDepth(30), mx = (p.x + tx) / 2, my = Math.min(p.y, ty) - 80;
    this.tweens.addCounter({ from: 0, to: 1, duration: 520, ease: 'Sine.easeIn', onUpdate: tw => { const k = tw.getValue(), u = 1 - k; im.x = u * u * p.x + 2 * u * k * mx + k * k * tx; im.y = u * u * p.y + 2 * u * k * my + k * k * ty; im.setScale(R * (0.9 - 0.25 * k)); },
      onComplete: () => { im.destroy(); this.tweens.killTweensOf([this.gemIcon, this.gemTxt]); this.gemIcon.setScale(R * 0.7); this.gemTxt.setScale(1);
        this.tweens.add({ targets: this.gemIcon, scale: R * 0.95, duration: 110, yoyo: true }); this.tweens.add({ targets: this.gemTxt, scale: 1.2, duration: 110, yoyo: true }); } });
  }

  showResults(c) {   // zip HUDScene.showResults: the results card is the app's DOM dialog
    this.resShown = true; if (this.pauseBtn) this.pauseBtn.hidden = true; window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.help && this.help.setVisible(false); this.toast.setAlpha(0);
    const lv = this.scene.get('Arena');
    let hero = null; try { hero = this.textures.getBase64('chars', `character_${looks().who}_front`); } catch (e) { /* the mascot then */ }
    mount(this); results({ ...c, hero }, { path: () => this.toMenu(), replay: () => this.playAgain(), next: lv && lv.level && lv.nextLevel ? () => { this.help && this.help.setVisible(true); lv.nextLevel(); } : null });
  }
  playAgain() { this.help && this.help.setVisible(true); const lv = this.scene.get('Arena'); if (lv && lv.restartRun) lv.restartRun(); }
  toMenu() { window.TOUCH_SHOW && window.TOUCH_SHOW(false); const a = this.scene.get('Arena'), home = (a && a.homeScene) || 'Title', d = a && a.homeData ? a.homeData() : {}; this.scene.stop('Arena'); this.scene.start(home, d); }
}
