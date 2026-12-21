// DENAI lore: play any story scene on demand (trailer recording, owners, tests). In the browser console:
//   DENAI_CERITA.play('intro')     scene 1, ends in play in Dunia 1 Tahap 1     · play('intro-replay') ends back at the title
//   DENAI_CERITA.play('peta', { dari: 0, ke: 4 })   scene 3, the denai map from world 1 to world 5, then into world 5's room
//   DENAI_CERITA.play('cantum', { w: 3 })          the map's denai piece of world 4 joining back (as after its boss), then its room
//   DENAI_CERITA.play('penutup')                  scene 5, the ending at the top of Menara Trigo, then the end card
//   DENAI_CERITA.reset()           forget which scenes have played (denai.cerita.v1 only)
// The same scenes also open from the address: ?cerita=intro
import { KEY } from '../../learn/cerita.js';

const SCENES = { intro: ['Arena', { world: 0, level: 1, fresh: true, cerita: 'intro' }], 'intro-replay': ['Arena', { world: 0, level: 1, fresh: true, cerita: 'intro-replay' }], penutup: ['Penutup', { next: 'Title' }] };
const petaScene = (dari = 0, ke = 0) => ['Peta', { from: +dari || 0, to: +ke || 0, next: { scene: 'Dunia', data: { room: +ke || 0 } } }];
const cantumScene = (w = 0) => ['Peta', { from: +w || 0, to: +w || 0, cantum: +w || 0, next: { scene: 'Dunia', data: { room: +w || 0 } } }];
export const fromAddress = () => { const q = new URLSearchParams(location.search); return { dari: q.get('dari'), ke: q.get('ke'), w: q.get('w') }; };
export { petaScene, cantumScene };
export function installCerita(game) {
  window.DENAI_CERITA = {
    scenes: Object.keys(SCENES),
    play(name, o = {}) {
      const sc = name === 'peta' ? petaScene(o.dari, o.ke) : name === 'cantum' ? cantumScene(o.w) : SCENES[name]; if (!sc) return false;
      const ui = document.getElementById('ui'); if (ui) ui.hidden = true;
      game.scene.getScenes(true).forEach(s => { if (s.scene.key !== sc[0]) s.scene.stop(); });
      const t = game.scene.getScene(sc[0]);
      if (t.scene.isActive() || t.scene.isPaused()) t.scene.restart({ ...sc[1] }); else game.scene.start(sc[0], { ...sc[1] });
      return true;
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* private mode */ } },
    state: () => window.__cerita || null,
  };
}
