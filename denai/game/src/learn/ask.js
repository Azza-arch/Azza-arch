// In-level question flow. Ported from zip src/learn/learn.js ask() and valid().
// The scene pauses, the dialog shows one item, the scene resumes and cb(result) runs. A missing or invalid item runs cb at once,
// so the adventure route is never blocked (P1 Spec §3.3).
// Changes: ES module; items come from an explicit list instead of the zip's Phaser JSON cache; recording goes through an
// optional onResult hook (P1b connects the mastery service there; P1a records nothing). P2b: an optional `before` hook can
// show the worked example first and add a short note to the question label (prerequisite question).
import { mount } from '../ui/dom.js';
import { question } from '../ui/question-dialog.js';
import { worked } from '../ui/worked-dialog.js';
import { earnCorrect } from './energy.js';
import { countCorrect } from '../net/api.js';
import { count as harian } from './harian.js';

const TYPES = ['choose', 'symbol', 'truefalse', 'order', 'game_gate', 'boss_phase1'];

export function validItem(a) {   // structural check only (zip Learn.valid)
  if (!a || typeof a.id !== 'string' || !a.id) return false;
  if (!Array.isArray(a.hints) || a.hints.length < 1) return false;
  if (typeof a.why !== 'string' || !a.why) return false;
  const t = a.type; if (!TYPES.includes(t)) return false;
  if (t === 'choose' && !(Array.isArray(a.options) && a.options.length >= 2 && a.options.includes(a.answer))) return false;
  if ((t === 'symbol' || t === 'boss_phase1') && (!['<', '=', '>'].includes(a.answer) || a.a == null || a.b == null)) return false;
  if (t === 'truefalse' && typeof a.answer !== 'boolean') return false;
  if ((t === 'order' || t === 'game_gate') && !(Array.isArray(a.items) && Array.isArray(a.answer) && a.items.length === a.answer.length && [...a.items].sort().join('|') === [...a.answer].sort().join('|'))) return false;
  return true;
}

export const Ask = {
  busy: false,
  onResult: null,   // (item, result) => void
  // P2b: optional extras for the item about to be asked: { worked: {title, explanation, example} | null, note: string | null }
  before: null,     // (item) => extras
  // An answer given in the world (answer blocks, runtime/scenes/answers.js), not in the dialog: recorded the same way.
  record(it, res) {
    try { this.onResult && this.onResult(it, res); } catch (e) { console.warn('[denai] recording failed', e); }
    if (res && res.ok && !res.skipped) { earnCorrect(); countCorrect(); harian('betul'); }
  },
  ask(scene, it, cb, meta) {
    if (!validItem(it) || this.busy) { cb && cb({ ok: true, tries: 0, skipped: true }); return; }
    this.busy = true; window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    scene.scene.pause();
    mount(scene);
    let extra = null; try { extra = this.before && this.before(it); } catch (e) { extra = null; }
    const m = extra && extra.note ? { ...(meta || {}), label: ((meta && meta.label) || 'Soalan') + ' · ' + extra.note } : meta;
    const show = () => question(it, m, res => {
      this.busy = false; scene.scene.resume(); window.TOUCH_SHOW && window.IS_TOUCH && window.TOUCH_SHOW(true);
      try { this.onResult && this.onResult(it, res); } catch (e) { console.warn('[denai] recording failed', e); }
      if (res && res.ok && !res.skipped) { earnCorrect(); countCorrect(); harian('betul'); }   // every 5 correct answers give back one unit of play energy; +1 on the weekly board (M8)
      cb && cb(res);
    });
    if (extra && extra.worked) worked(extra.worked, show); else show();
  },
};
