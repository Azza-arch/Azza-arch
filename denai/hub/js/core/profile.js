// Learner setup (Persediaan): form, the chapter being taught at school and the
// SPM date. No personal data: a number, a chapter id and a date only.
// Real mode: localStorage HUB.profile. Demo mode: in memory only (never stored).
import { HUB } from './keys.js';
import { store } from './store.js';

let demoProfile = null;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeProfile(p) {
  if (!p || typeof p !== 'object' || p.v !== 1) return null;
  if (p.skipped === true) return { v: 1, skipped: true };
  const form = p.form === 4 || p.form === 5 ? p.form : null;
  const ch = typeof p.ch === 'string' && /^t[45]-\d{1,2}$/.test(p.ch) ? p.ch : null;
  const spm = typeof p.spm === 'string' && DATE.test(p.spm) && !Number.isNaN(Date.parse(p.spm)) ? p.spm : null;
  return { v: 1, form, ch, spm };
}

export function getProfile() {
  if (store.demo) return demoProfile;
  try { return sanitizeProfile(JSON.parse(localStorage.getItem(HUB.profile) || 'null')); } catch { return null; }
}

export function setProfile(p) {
  const clean = sanitizeProfile({ ...p, v: 1 });
  if (store.demo) { demoProfile = clean; return; }
  try { localStorage.setItem(HUB.profile, JSON.stringify(clean)); } catch { /* storage blocked */ }
}

/** Whole days from today to the SPM date (local calendar), or null when unset or past. */
export function daysToSpm(p, now = new Date()) {
  if (!p?.spm) return null;
  const [y, m, d] = p.spm.split('-').map(Number);
  const diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return diff >= 0 ? diff : null;
}
