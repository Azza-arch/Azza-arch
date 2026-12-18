// DENAI lore: play any story scene on demand (trailer recording, owners, tests). In the browser console:
//   DENAI_CERITA.play('intro')     scene 1, ends in play in Dunia 1 Tahap 1     · play('intro-replay') ends back at the title
//   DENAI_CERITA.reset()           forget which scenes have played (denai.cerita.v1 only)
// The same scenes also open from the address: ?cerita=intro
import { KEY } from '../../learn/cerita.js';

const SCENES = { intro: ['Arena', { world: 0, level: 1, fresh: true, cerita: 'intro' }], 'intro-replay': ['Arena', { world: 0, level: 1, fresh: true, cerita: 'intro-replay' }] };
export function installCerita(game) {
  window.DENAI_CERITA = {
    scenes: Object.keys(SCENES),
    play(name) {
      const sc = SCENES[name]; if (!sc) return false;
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
