// Performance test mode (P1 Spec §1.5), opened with ?perf=1 on any device, no tools needed.
// After Play: 2 extra Grove Stalkers (3 enemies active), particles on, the hero auto-runs right and back for 60 s through the
// existing virtual-input hook of the Player. FPS (game.loop.actualFps) is sampled every 500 ms; the result is shown on screen
// and kept in window.__perf. Nothing is sent anywhere.
import { Hooks } from './runtime/hooks.js';
import { GroveStalker } from './world/grove/enemies.js';

export function installPerf() {
  Hooks.perfEnemies = scene => [new GroveStalker(scene, 600, 412, 400, 800), new GroveStalker(scene, 1300, 412, 1150, 1450)];
  const wait = setInterval(() => {
    const a = window.__arena, g = window.__game; if (!a || !a.player || !a.gate1) return; clearInterval(wait);
    a.gate1.open(true);                                   // the path is open in perf mode: no question
    const samples = [], heap = [], t0 = performance.now(); let dir = 1;
    const tick = setInterval(() => {
      const p = a.player; if (p.b.center.x > 1650) dir = -1; else if (p.b.center.x < 200) dir = 1;
      p.virtual = { left: dir < 0 ? 1 : 0, right: dir > 0 ? 1 : 0, down: 0, jump: (p.b.center.x > 930 && p.b.center.x < 975 && dir > 0) || (p.b.center.x < 1130 && p.b.center.x > 1100 && dir < 0) ? 1 : 0, fire: 1, melee: 0, dash: 0, hurt: 0 };
      p.hp = 8; samples.push(g.loop.actualFps); if (performance.memory) heap.push(performance.memory.usedJSHeapSize);
      if (performance.now() - t0 >= 60000) { clearInterval(tick); p.virtual = null; report(samples, heap, g); }
    }, 500);
  }, 200);
}

function report(samples, heap, g) {
  const s = samples.slice(4).sort((x, y) => x - y), q = f => s[Math.min(s.length - 1, Math.floor(f * (s.length - 1)))];
  const tex = Object.values(g.textures.list).reduce((n, t) => n + t.source.reduce((m, src) => m + (src.width * src.height * 4 || 0), 0), 0);
  const r = { median: Math.round(q(0.5) * 10) / 10, p5: Math.round(q(0.05) * 10) / 10, samples: s.length, heapMB: heap.length ? Math.round(Math.max(...heap) / 1e5) / 10 : null, textureMB: Math.round(tex / 1e5) / 10, ua: navigator.userAgent, screen: `${innerWidth}x${innerHeight}@${devicePixelRatio}` };
  window.__perf = r;
  const el = document.createElement('pre'); el.id = 'perf-result';
  el.style.cssText = 'position:fixed;left:8px;top:8px;z-index:50;background:#233B2C;color:#fff;padding:10px 12px;border-radius:10px;font:13px/1.4 monospace;white-space:pre-wrap;max-width:94vw';
  el.textContent = `Ujian prestasi (60 s)\nFPS median: ${r.median}\nFPS persentil ke-5: ${r.p5}\nHeap JS maks: ${r.heapMB ?? 'tiada (pelayar tidak dedahkan)'} MB\nTekstur (anggaran): ${r.textureMB} MB\nSkrin: ${r.screen}\nAmbang sementara: median ≥ 30, p5 ≥ 24`;
  document.body.appendChild(el);
}
