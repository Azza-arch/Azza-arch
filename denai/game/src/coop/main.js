// Main berdua entry (berdua.html). Same boot as the solo game (learning store, energy, Kedai), with the room screen as
// 'Title' and the co-op Zone 1 scene as 'Arena', so the solo HUD, pause, energy and results work unchanged.
import '../runtime/touch.js';
import { boot } from '../boot.js';
import { Hooks } from '../runtime/hooks.js';
import { HUDScene } from '../runtime/scenes/hud.js';
import { RM } from '../runtime/motion.js';
import { CoopTitle } from './title.js';
import { CoopScene } from './scene.js';
if (RM()) document.documentElement.classList.add('rm');

boot().then(() => {
  // Co-op never reads or writes the solo save areas (checkpoints, best times); it keeps no record of its own yet.
  const solo = Hooks.progress;
  Hooks.map = 'berdua';
  Hooks.progress = {
    loadCheckpoint: (map) => (map === 'berdua' ? null : solo.loadCheckpoint(map)),
    saveCheckpoint: (cp, map) => { if (map !== 'berdua') solo.saveCheckpoint(cp, map); },
    clearCheckpoint: (map) => { if (map !== 'berdua') solo.clearCheckpoint(map); },
    complete: (rec, map) => (map === 'berdua' ? { saved: false } : solo.complete(rec, map)),
  };
  const dpr = () => Math.min(window.devicePixelRatio || 1, window.IS_TOUCH ? 1.5 : 3);
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game',
    width: Math.round(window.innerWidth * dpr()), height: Math.round(window.innerHeight * dpr()),
    backgroundColor: '#10151c', scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() },
    render: { antialias: true, roundPixels: false },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, fps: 60 } },
    fps: { panicMax: 0 },
    scene: [CoopTitle, CoopScene, HUDScene],
  });
  const resize = () => game.scale.resize(Math.round(window.innerWidth * dpr()), Math.round(window.innerHeight * dpr()));
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  window.__game = game;
});
