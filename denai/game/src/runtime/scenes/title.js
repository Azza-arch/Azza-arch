// Title screen. The canvas backdrop is ported from zip src/scenes/MenuScene.js (grove strip, hero, ladybug);
// the DOM card follows zip shell.js buildMenu(). Changes: the logo image is replaced by a text wordmark until its provenance
// is verified (P1 Spec §5, R10); one Play button goes straight to the Grove (no route screen in P1). P2c: Kemajuan saya.
import { W, H, R, BAKE } from '../../config.js';
import { GameAssets } from '../assets.js';
import { RM } from '../motion.js';
import { UI } from '../ui.js';
import { h, svg, mount, S } from '../../ui/dom.js';
import { DenaiIcons } from '../../ui/icons.js';
import { Hooks } from '../hooks.js';
import { load as energyLoad, level as energyLevel, untilNext, playMin, fmtWait, ENERGY } from '../../learn/energy.js';
import { energyOut } from '../../ui/energy-dialog.js';
import { progressScreen } from '../../ui/progress-screen.js';
import { shopScreen } from '../../ui/shop-screen.js';
import { hasPass, looks, mergeOwned, load as shopLoad } from '../../learn/shop.js';
import { pickScreen } from '../../ui/pick-screen.js';
import { accountScreen } from '../../ui/account-screen.js';
import { boardScreen } from '../../ui/board-screen.js';
import * as API from '../../net/api.js';
import { load as ceritaLoad, auto as ceritaAuto, asked as ceritaAsked } from '../../learn/cerita.js';
import { petaScene, cantumScene, fromAddress } from '../cerita/debug.js';
export const SHOW_COOP = false;   // Main berdua button on the title (hidden for now, owner Dec 2026: solo first)

let lastCloud = 0;
// ?bos=N opens Dunia N Tahap 8 at its boss arena, to try a boss without playing there. Only on local and preview hosts (*.pages.dev),
// never on the live domain, like the shop's test mode.
const bosAsked = () => { try { const h = location.hostname, test = ['localhost', '127.0.0.1'].includes(h) || h.endsWith('.pages.dev'), m = /[?&]bos=(\d+)/.exec(location.search), n = m ? +m[1] : 0; return test && n >= 1 && n <= 13 ? n : 0; } catch (e) { return 0; } };
let lastAsked = false;   // ?cerita=intro starts the intro once per page load   // the title card syncs with the cloud at most every 30 s

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  preload() {
    const t = this.add.text(window.innerWidth / 2, window.innerHeight / 2, 'Memuatkan…', { fontFamily: 'system-ui,sans-serif', fontSize: '22px', color: '#cfe6d8' }).setOrigin(0.5);
    this.load.on('progress', v => t.setText('Memuatkan… ' + Math.round(v * 100) + '%')); this.load.once('complete', () => t.destroy());
    GameAssets.load(this);
  }
  create() {
    window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    this.cameras.main.setBackgroundColor('#c3e3ff'); this.fx = GameAssets.emitters(this);
    const G = 352;
    ['background_clouds', 'background_fade_trees'].forEach((k, b) => { for (let i = -2; i < 9; i++) this.add.image(i * 257.5, b ? 150 : -40, b ? k : UI.smoothClouds(this)).setOrigin(0).setScale(0.503).setDepth(-9 + b); });
    this.add.rectangle(-3000, 80, 7000, 80, 0xffffff).setOrigin(0).setDepth(-10);
    // M1: no sky wash; Kenney's opaque sky, clouds and pale tree band, the same as the level
    for (let x = -576; x < 1600; x += 64) { this.add.image(x - 0.64, G - 0.64, 'tiles', 'terrain_grass_block_top').setOrigin(0).setScale(R * 1.02).setDepth(1); for (let r = 1; r < 8; r++) this.add.image(x - 0.64, G + r * 64 - 0.64, 'tiles', 'terrain_grass_block_center').setOrigin(0).setScale(R * 1.02).setDepth(1); }
    this.add.image(123, G, 'tiles', 'sign_right').setOrigin(0.5, 1).setScale(R).setDepth(2);
    this.torch = this.add.image(766, G, 'tiles', 'torch_on_a').setOrigin(0.5, 1).setScale(R).setDepth(2); this.time.addEvent({ delay: 220, loop: true, callback: () => this.torch.setFrame(this.torch.frame.name === 'torch_on_a' ? 'torch_on_b' : 'torch_on_a') });
    [[40, 'bush'], [225, 'bush'], [700, 'bush'], [829, 'mushroom_red'], [905, 'bush']].forEach(([x, f]) => this.add.image(x, G, 'tiles', f).setOrigin(0.5, 1).setScale(R).setDepth(2));
    this.hero = this.add.sprite(339, G, 'chars', `character_${looks().who}_idle`).setOrigin(0.5, 1).setScale(R * 1.25).setDepth(3);
    this.pet = this.add.sprite(276, G - 150, 'enemies', 'fish_yellow_rest').setScale(R * 0.8).setFlipX(true).setDepth(3);   // Pakej B: the teman from Kedai
    { const d = Math.max(this.pet.displayWidth, this.pet.displayHeight) * 1.9; this.petBub = this.add.image(276, G - 150, 'p_circle_03').setTint(0xBFEFFF).setAlpha(0.55).setDisplaySize(d, d).setDepth(3); }
    if (!RM()) this.tweens.add({ targets: [this.pet, this.petBub], y: G - 162, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.showPet();
    this.tweens.add({ targets: this.hero, scaleY: R * 1.31, scaleX: R * 1.2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const foe = this.add.sprite(570, G, 'enemies', 'ladybug_walk_a').setOrigin(0.5, 1).setScale(R).setDepth(3); this.tweens.add({ targets: foe, x: 500, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => foe.setFlipX(true), onRepeat: () => foe.setFlipX(false) });
    this.time.addEvent({ delay: 170, loop: true, callback: () => foe.setFrame(foe.frame.name === 'ladybug_walk_a' ? 'ladybug_walk_b' : 'ladybug_walk_a') });
    [[10, 3.6, 0x9fd8ac], [105, 2.7, 0xffffff], [950, 3.6, 0x9fd8ac], [855, 2.7, 0xffffff]].forEach(([x, k, c]) => this.add.image(x, 552, 'tiles', 'bush').setOrigin(0.5, 1).setScale(R * k).setTint(c).setDepth(8));
    const fit = () => { this.cameras.main.setZoom(Math.min(this.scale.width / W, this.scale.height / H)).centerOn(W / 2, H / 2); }; fit(); this.scale.on('resize', fit);
    this.events.once('shutdown', () => { this.scale.off('resize', fit); this.card && this.card.remove(); S.current = null; if (S.root) S.root.hidden = true; });
    this.showCard();
  }
  async cloud() {   // M7: cloud save + items approved by the owner; a newer cloud copy (another device) restarts the game
    API.seen(); API.flushPlay();   // the owner's play count, signed in or not
    if (!API.signedIn() || Date.now() - lastCloud < 30e3) return;
    lastCloud = Date.now();
    if ((await API.syncNow()) === 'pulled') { location.reload(); return; }
    API.flushBoard();
    const r = await API.me(); if (!r.ok) return;
    const had = hasPass(); mergeOwned(r.data.owned);
    if (!had && hasPass() && this.card && this.card.dataset.screen === 'title') this.showCard();
  }
  swap(scr, title, back) {   // a screen replaces the card; Back returns to it with focus on the same button
    this.card.remove(); this.card = scr; S.root.replaceChildren(scr); S.root.hidden = false;
    const t = scr.querySelector(title); t && (t.tabIndex = -1, t.focus({ preventScroll: true }));
    return () => { scr.remove(); this.showCard(); const b = this.card.querySelector(`[data-act=${back}]`); b && b.focus({ preventScroll: true }); };
  }
  showAccount() {
    let back = null;
    const scr = accountScreen({ onBack: () => back(), onReload: () => location.reload(), exportJSON: window.DENAI ? () => window.DENAI.exportJSON() : null });
    back = this.swap(scr, '#acc-title', 'account');
  }
  showBoard() {
    let back = null;
    const scr = boardScreen({ onBack: () => back(), onAccount: () => { scr.remove(); this.showCard(); this.showAccount(); } });
    back = this.swap(scr, '#lb-title', 'board');
  }
  showProgress() {   // P2c: Kemajuan saya replaces the card; Back returns to it with focus on the same button
    const scr = progressScreen(Hooks.learning.summary(), () => { scr.remove(); this.showCard(); const b = this.card.querySelector('[data-act=progress]'); b && b.focus({ preventScroll: true }); });
    this.card.remove(); this.card = scr; S.root.replaceChildren(scr); S.root.hidden = false;
    const t = scr.querySelector('#scr-title'); t && (t.tabIndex = -1, t.focus({ preventScroll: true }));
  }
  showShop() {   // Kedai replaces the card; Back returns to it with focus on the same button
    const art = f => this.art(f);
    const scr = shopScreen(art, () => { scr.remove(); this.showCard(); const b = this.card.querySelector('[data-act=shop]'); b && b.focus({ preventScroll: true }); });
    this.card.remove(); this.card = scr; S.root.replaceChildren(scr); S.root.hidden = false;
    const t = scr.querySelector('#shop-title'); t && (t.tabIndex = -1, t.focus({ preventScroll: true }));
  }
  art(f) { const [a, n] = f.includes(':') ? f.split(':') : ['chars', f]; try { return this.textures.getBase64(a, n); } catch (e) { return ''; } }   // 'enemies:frog_idle' for a teman
  // Pakej A: the character pick screen. first: before the first play (then onDone goes on into the game); else from the mascot.
  showPick(first, then) {
    const scr = pickScreen(f => this.art(f), () => { scr.remove(); this.showCard(); if (then) then(); else { const b = this.card.querySelector('[data-act=pick]'); b && b.focus({ preventScroll: true }); } }, { first });
    this.card.remove(); this.card = scr; S.root.replaceChildren(scr); S.root.hidden = false;
    const t = scr.querySelector('#pick-title'); t && (t.tabIndex = -1, t.focus({ preventScroll: true }));
  }
  showPet() { const p = looks().pet; if (!this.pet) return; this.pet.setVisible(!!p); this.petBub.setVisible(!!p); if (p) this.pet.setFrame(p.frames[0]); }
  showCard() {
    mount(this);
    this.showPet();
    if (this.hero) this.hero.setFrame(`character_${looks().who}_idle`);   // the character chosen in Kedai
    const cp = Hooks.progress.loadCheckpoint(Hooks.map);   // Phase 4: the save area of the map that will open
    const pass = hasPass(), now = Date.now(), es = energyLoad(), ev = energyLevel(es, now), next = untilNext(es, now);
    const go = fresh => { if (!pass && energyLevel(energyLoad(), Date.now()) < 1) { energyOut({ play: () => go(fresh), menu: () => {}, menuLabel: 'Kembali' }); return; } start(fresh); };
    const dunia = Hooks.map === 'denai';   // Fasa 2: Main opens the Dunia meadow (its doors start each world); SAMBUNG still resumes directly
    const mustPick = () => !shopLoad().picked && (!navigator.webdriver || /[?&]pilih=1/.test(location.search));   // automated tests skip it unless ?pilih=1
    // DENAI lore: the first Main plays the intro (it ends in Dunia 1 Tahap 1, by the kampung house); automated tests skip it unless ?cerita=intro
    const toIntro = replay => { this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start('Arena', { world: 0, level: 1, fresh: true, cerita: replay ? 'intro-replay' : 'intro' }); };
    const introDue = () => dunia && !ceritaLoad().seen.intro && (ceritaAuto() || ceritaAsked() === 'intro');
    const toDunia = () => { if (mustPick()) { this.showPick(true, () => toDunia()); return; } if (introDue()) { toIntro(false); return; } this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start('Dunia'); };
    const start = fresh => { this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start('Arena', { fresh }); };
    this.card = h('main', { class: 'screen screen--splash', 'aria-label': 'Skrin permulaan', 'data-screen': 'title' },
      h('div', { class: 'splash' },
        h('div', { class: 'splash__art' }, h('h1', { class: 'wordmark' }, 'DENAI'),
          h('button', { class: 'splash__mascot-btn', type: 'button', 'data-act': 'pick', 'aria-label': 'Tukar watak', onclick: () => this.showPick(false) },
            h('img', { class: 'splash__mascot', src: this.art(`character_${looks().who}_front`) || 'assets/ui/mascot_green_happy.png', alt: '' }),
            h('span', { class: 'splash__change', text: 'Tukar watak' }))),
        h('div', { class: 'splash__cta' },
          h('p', { class: 'splash__tag', text: 'Belajar matematik sambil meneroka denai.' }),
          h('div', { class: 'splash__energy' + (pass ? ' is-pass' : ev < 1 ? ' is-empty' : ''), 'data-act': 'energy', role: 'status' },
            h('b', { class: 'splash__energy-n' }, DenaiIcons.make('zap', { fill: true }), pass ? '∞' : `${Math.floor(ev)}/${ENERGY.max}`),
            h('span', { class: 'splash__energy-t', text: pass ? 'Tenaga tanpa had' : ev < 1 ? `Rehat dulu · +1 dalam ${fmtWait(next)}` : next ? `tenaga · +1 dalam ${fmtWait(next)}` : 'tenaga penuh' })),   // Pakej A: one short line (the why is in the energy dialog)
          cp ? h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'continue', onclick: () => go(false) }, svg('play'), 'SAMBUNG') : null,
          h('button', { class: 'btn ' + (cp ? 'btn--secondary' : 'btn--primary btn--lg') + ' btn--block', type: 'button', 'data-act': 'play', onclick: () => (dunia ? toDunia() : go(true)) }, dunia ? (cp ? 'Peta dunia' : [svg('play'), 'Main']) : cp ? 'Mula dari awal' : [svg('play'), 'Main']),
          // co-op hidden for now (owner, Dec 2026): solo first. berdua.html still works by its address; set SHOW_COOP to bring the button back
          SHOW_COOP ? h('a', { class: 'btn btn--secondary btn--block splash__coop', href: 'berdua.html', 'data-act': 'coop' }, DenaiIcons.make('users'), 'Main berdua (Co-op)') : null,
          h('div', { class: 'splash__row splash__row--four' },   // Pakej A: the four doors in one row; Taman Nombor (little ones) as a line under them
            h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'progress', onclick: () => this.showProgress() }, svg('trophy'), 'Kemajuan'),
            h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'shop', onclick: () => this.showShop() }, svg('gift'), 'Kedai'),
            h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'board', onclick: () => this.showBoard() }, DenaiIcons.make('flag'), 'Papan mata'),
            h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'account', onclick: () => this.showAccount() }, DenaiIcons.make('user'), API.account() ? API.account().nick : 'Akaun')),
          h('p', { class: 'splash__kids' }, 'Adik kecil? ', h('a', { href: 'tadika.html', 'data-act': 'tadika' }, 'Taman Nombor →'),
            dunia ? [' · ', h('button', { class: 'splash__link', type: 'button', 'data-act': 'cerita', onclick: () => toIntro(true) }, 'Tonton cerita')] : null))));
    this.card.querySelectorAll('.splash__cta > *').forEach((e, i) => e.style.setProperty('--i', i));   // M5: buttons rise one after another (the card covers the canvas, so the title animations are CSS: tadika-style drop, jump-in, drifting clouds)
    S.root.replaceChildren(this.card); S.current = 'title'; S.root.hidden = false;
    const f = this.card.querySelector('[data-act=continue], [data-act=play]') || this.card.querySelector('button'); f && f.focus({ preventScroll: true });   // Main first (not the mascot)
    this.cloud();
    this.introNow = toIntro;   // trailer recording and tests: window.DENAI_CERITA.play('intro')
    if (dunia && ceritaAsked() === 'intro' && !lastAsked) { lastAsked = true; toIntro(false); }
    else if (dunia && bosAsked() && !lastAsked) { lastAsked = true; this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start('Arena', { world: bosAsked() - 1, level: 8, fresh: true, atBoss: true }); }   // ?bos=6: straight to Dunia 6's boss (local and preview hosts only)
    else if (dunia && ceritaAsked() === 'penutup' && !lastAsked) { lastAsked = true; this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start('Penutup', { next: 'Title' }); }   // ?cerita=penutup
    else if (dunia && /^(peta|cantum)$/.test(ceritaAsked() || '') && !lastAsked) { lastAsked = true; const a = fromAddress(), [k, d] = ceritaAsked() === 'cantum' ? cantumScene(a.w) : petaScene(a.dari, a.ke); this.card.remove(); this.card = null; S.current = null; S.root.hidden = true; this.scene.start(k, d); }   // ?cerita=peta&dari=0&ke=4   // ?cerita=intro: straight into the intro, once per page load
  }
}
