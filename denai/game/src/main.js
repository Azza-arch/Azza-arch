// DENAI unified prototype: ES module entry. Phaser 3.90 is the one vendored classic script (window.Phaser).
// Rendering approach unchanged from zip src/main.js: the canvas backing store matches device pixels and the 960x540 world is fitted by camera zoom.
import './runtime/touch.js';
import { TitleScene } from './runtime/scenes/title.js';
import { GroveScene } from './runtime/scenes/grove.js';
import { ZonesScene } from './runtime/scenes/zones.js';
import { DuniaScene } from './runtime/scenes/dunia.js';
import { PetaScene } from './runtime/cerita/peta.js';
import { PenutupScene } from './runtime/cerita/penutup.js';
// Phase 4: the five-zone map is the adventure; ?peta=grove opens Lost Grove (kept for rollback and comparison)
const MAP = /[?&]peta=grove(&|$)/.test(location.search) ? GroveScene : ZonesScene;
import { Hooks } from './runtime/hooks.js';
Hooks.map = MAP === ZonesScene ? 'denai' : 'grove';
import { HUDScene } from './runtime/scenes/hud.js';
import { boot } from './boot.js';
import { RM } from './runtime/motion.js';
import { installCerita } from './runtime/cerita/debug.js';
if (RM()) document.documentElement.classList.add('rm');   // M5: CSS animations follow ?rm=1 as well as the OS setting

const PERF = /[?&]perf=1(&|$)/.test(location.search);

boot().then(async () => {
  if (PERF) (await import('./perf.js')).installPerf();
  const dpr = () => Math.min(window.devicePixelRatio || 1, window.IS_TOUCH ? 1.5 : 3);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: Math.round(window.innerWidth * dpr()),
    height: Math.round(window.innerHeight * dpr()),
    backgroundColor: '#10151c',
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() },
    render: { antialias: true, roundPixels: false },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, fps: 60 } },
    // F1 (owner-approved): Phaser clamps the frame delta to 16.7 ms for `panicMax` (default 120) frames after start or refocus.
    // At 10 FPS that is about 12 s of slow motion, while timers (bolt life, invulnerability) run in real time.
    // With 0, the fixed 60 Hz physics step catches up from the first frame. Spikes are still capped by fps.min (200 ms) and smoothing.
    fps: { panicMax: 0 },
    scene: MAP === ZonesScene ? [TitleScene, MAP, HUDScene, DuniaScene, PetaScene, PenutupScene] : [TitleScene, MAP, HUDScene],   // Fasa 2: Dunia is the home of the five-zone adventure
  });
  const resize = () => game.scale.resize(Math.round(window.innerWidth * dpr()), Math.round(window.innerHeight * dpr()));
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  // landscape only (owner decision, Dec 2026). Browsers allow a lock only in an installed app or fullscreen, so try it on the
  // first tap; otherwise the "Putar telefon" screen (CSS, phones held upright) covers the game and a running level pauses.
  const lock = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (e) { /* not allowed here */ } };
  window.addEventListener('pointerdown', lock, { once: true });
  const upright = matchMedia('(orientation: portrait) and (pointer: coarse)');
  const onTurn = () => { if (!upright.matches) return; const a = window.__arena; if (a && a.scene && a.scene.isActive() && !a.paused && !a.done && a.requestPause) a.requestPause(); };
  upright.addEventListener ? upright.addEventListener('change', onTurn) : upright.addListener(onTurn); onTurn();
  window.__game = game; installCerita(game);
});
