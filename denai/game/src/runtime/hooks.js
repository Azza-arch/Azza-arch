// Injection points between the ported runtime and the learning/persistence layer.
// main.js fills these at start-up, so the runtime never imports storage or content code directly.
export const Hooks = {
  map: 'grove',   // Phase 4: which adventure map main.js registered ('denai' = five zones, 'grove' = Lost Grove)
  progress: { loadCheckpoint: () => null,   // each takes an optional map key last: 'grove' (default) or 'denai'
    saveCheckpoint: () => {}, clearCheckpoint: () => {}, complete: () => null },
  items: { pickGate: () => null, pickBoss: () => null, pickSkill: () => null, byId: () => null },
  learning: { summary: () => null },   // P2c: read-only data for the Kemajuan saya screen
  perfEnemies: null,
};
