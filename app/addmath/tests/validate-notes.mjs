// Notes validator: structure, curriculum coverage, KaTeX, and independent
// re-solving of every auto-checkable question in every chapter notes file.
//   node app/addmath/tests/validate-notes.mjs [report.md]
// Passing does NOT prove the mathematics or the teaching is right: 'manual'
// items and all explanations still need human review (listed in the report).
import { writeFileSync, existsSync } from 'node:fs';
import katex from '../vendor/katex/katex.mjs';
import { CURRICULUM, chapterById } from '../src/content/curriculum.js';
import { STATUSES } from '../src/content/status.js';
import { NOTE_MODULES, NOTE_STATUS, attachV3, V3_MODULES } from '../src/content/notes/index.js';
import { evaluate, f1, roots, sameFunction, extremaOnInterval, isFunctionMapping, parseSet } from './solvers.mjs';
import { triSolve, geo3, circMeasure, circSolve, nd1, nd2, limitAt, stationary, natureAt, extremum, simpson, areaBetween, riemann, countBrute, binom, binomStat, binomFind, normal, normalInv, trigRoots, trigGraph, lpSolve, lpHolds, halfPlaneSame, kinState, pathLength, kinExtreme } from './triangle.mjs';

const errors = [], warnings = [], manual = [], chapterRows = [];
const err = (id, m) => errors.push(`${id}: ${m}`), warn = (id, m) => warnings.push(`${id}: ${m}`);
const near = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));
const strip = (h) => String(h).replace(/<[^>]+>/g, '').trim();
const LEVELS = ['mudah', 'sederhana', 'mencabar'];

// ---- KaTeX: every \( \) and \[ \] must compile in strict mode
function texCheck(id, s) {
  if (typeof s !== 'string') return;
  for (const m of s.matchAll(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g)) {
    try { katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: 'ignore', displayMode: !!m[1], macros: { '\\uv': '\\underset{\\sim}{#1}', '\\kos': '\\operatorname{kos}', '\\had': '\\operatorname*{had}', '\\sek': '\\operatorname{sek}', '\\kosek': '\\operatorname{kosek}', '\\kot': '\\operatorname{kot}' } }); }
    catch (e) { err(id, `KaTeX: ${e.message.split('\n')[0]} in "${(m[1] ?? m[2]).slice(0, 60)}"`); }
  }
  const open = (s.match(/\\\(/g) || []).length, close = (s.match(/\\\)/g) || []).length;
  if (open !== close) err(id, `unbalanced \\( \\) delimiters (${open} vs ${close})`);
}
function walkStrings(id, obj) {
  if (typeof obj === 'string') return texCheck(id, obj);
  if (Array.isArray(obj)) return obj.forEach((v) => walkStrings(id, v));
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) if (typeof v !== 'function') walkStrings(id, v);
}


// ---- linear-law helpers (least squares on transformed data)
const LAWS = {
  'ab^x': { X: (x) => x, Y: (y) => Math.log10(y), consts: (m, c) => ({ a: 10 ** c, b: 10 ** m }), f: (k, x) => k.a * k.b ** x },
  'ax^n': { X: (x) => Math.log10(x), Y: (y) => Math.log10(y), consts: (m, c) => ({ a: 10 ** c, n: m }), f: (k, x) => k.a * x ** k.n },
  'ax^2+bx': { X: (x) => x, Y: (y, x) => y / x, consts: (m, c) => ({ a: m, b: c }), f: (k, x) => k.a * x * x + k.b * x },
  'a/x+b': { X: (x) => 1 / x, Y: (y) => y, consts: (m, c) => ({ a: m, b: c }), f: (k, x) => k.a / x + k.b },
  'linear': { X: (x) => x, Y: (y) => y, consts: (m, c) => ({ m, c }), f: (k, x) => k.m * x + k.c },
};
function leastSquares(pts) { const n = pts.length, sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0), sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0); const m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m, c: (sy - m * sx) / n }; }

// Polygon area by a fan of triangles, each by Heron's formula (independent of the shoelace formula taught).
function heronArea(pts) { const d = (U, V) => Math.hypot(U[0] - V[0], U[1] - V[1]); let s = 0; for (let k = 1; k < pts.length - 1; k++) { const a = d(pts[0], pts[k]), b = d(pts[k], pts[k + 1]), c = d(pts[k + 1], pts[0]), h = (a + b + c) / 2; s += Math.sqrt(Math.max(0, h * (h - a) * (h - b) * (h - c))); } return s; }
// ---- independent answer checks
function expected(check, id) {
  switch (check.kind) {
    case 'evaluate': return evaluate(check.rule, { x: check.x });
    case 'solve': { const r = roots(f1(check.rule), check.target, check.from ?? -60, check.to ?? 60); if (!r.length) { err(id, 'no real root'); return NaN; } if (r.length > 1 && !check.pick) { err(id, `${r.length} roots (${r}) but question expects one; add pick or rephrase`); } return check.pick === 'max' ? Math.max(...r) : check.pick === 'min' ? Math.min(...r) : r[0]; }
    case 'undefined': { const r = []; for (let k = -2000; k <= 2000; k++) { const x = k / 20; try { const v = evaluate(check.expr, { x }); if (!Number.isFinite(v)) r.push(x); } catch { r.push(x); } } if (r.length !== 1) err(id, `expected exactly one undefined point, found ${r}`); return r[0]; }
    case 'range-interval': { const e = extremaOnInterval(f1(check.rule), check.from, check.to); return check.part === 'min' ? e.min : e.max; }
    case 'compose-value': { const f = f1(check.f), g = f1(check.g); return check.order === 'fg' ? f(g(check.x)) : g(f(check.x)); }
    case 'compose-solve': { const f = f1(check.f), g = f1(check.g); const h = check.order === 'fg' ? (x) => f(g(x)) : (x) => g(f(x)); const r = roots(h, check.target); if (r.length !== 1) err(id, `composite has ${r.length} solutions (${r})`); return r[0]; }
    case 'inverse-value': { const r = roots(f1(check.f), check.y, -1000, 1000, 400000); if (r.length !== 1) err(id, `f(x) = ${check.y} has ${r.length} solutions`); return r[0]; }
    case 'fixed-point': { const f = f1(check.f); const r = roots((x) => f(x) - x, 0); if (r.length !== 1) err(id, `f(x) = x has ${r.length} solutions`); return r[0]; }
    case 'substitute': return null; // handled with the answer below
    case 'value': return evaluate(check.expr);
    case 'tri': { // built from coordinates, not from the sine/cosine rules (tests/triangle.mjs)
      const sols = triSolve(check.given);
      if (check.want === 'count') return sols.length;
      if (!sols.length) { err(id, 'no triangle fits the given data'); return NaN; }
      const vals = sols.map((s) => s[check.want]);
      if (vals.length > 1 && !check.pick) err(id, `${vals.length} triangles fit (${vals.map((v) => v.toFixed(4))}); add pick or rephrase`);
      return check.pick === 'max' ? Math.max(...vals) : check.pick === 'min' ? Math.min(...vals) : vals[0]; }
    case 'geo3': return geo3(check.pts, check.want, check.of);
    case 'circ': return check.solveFor ? circSolve({ ...check, lo: check.lo ?? 1e-6, hi: check.hi ?? (check.solveFor === 'j' ? 1000 : 2 * Math.PI) }) : circMeasure(check, check.want);
    case 'limit': { const v = limitAt(f1(check.expr), check.at ?? 0); if (!Number.isFinite(v)) err(id, 'limit does not exist (sides disagree)'); return v; }
    case 'deriv-at': return (check.order === 2 ? nd2 : nd1)(f1(check.f), check.x);
    case 'stationary': { const r = stationary(f1(check.f), check.from, check.to); if (!r.length) { err(id, 'no stationary point'); return NaN; } if (r.length > 1 && !check.pick) err(id, `${r.length} stationary points (${r.map((v) => v.toFixed(5))}); add pick`); const x = check.pick === 'max' ? Math.max(...r) : check.pick === 'min' ? Math.min(...r) : r[0]; return check.want === 'y' ? f1(check.f)(x) : x; }
    case 'extremum': { const e = extremum(f1(check.f), check.from, check.to, check.type); return check.want === 'x' ? e.x : e.v; }
    case 'line-at': { const f = f1(check.f), m = nd1(f, check.at), mm = check.line === 'normal' ? -1 / m : m; return check.y !== undefined ? check.at + (check.y - f(check.at)) / mm : mm * (check.x0 - check.at) + f(check.at); } // tangent/normal value at x0, or x where it equals y
    case 'inflection': { const f = f1(check.f), g = (x) => nd2(f, x); const out = []; const N = 20000; for (let k = 0; k < N; k++) { const a = check.from + ((check.to - check.from) * k) / N, b = check.from + ((check.to - check.from) * (k + 1)) / N; if (g(a) * g(b) < 0) { let lo = a, hi = b; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); } } if (out.length !== 1) err(id, `${out.length} inflection points (${out})`); return out[0]; }
    case 'integral': return simpson(f1(check.f), check.a, check.b); // signed
    case 'area-curve': return areaBetween(f1(check.f), check.g ? f1(check.g) : () => 0, check.a, check.b);
    case 'volume': { const f = f1(check.f); return Math.PI * simpson((x) => f(x) ** 2, check.a, check.b); } // axis y: f gives x in terms of the variable along the axis
    case 'riemann': return riemann(f1(check.f), check.a, check.b, check.n, check.rule);
    case 'count': return countBrute(check);
    case 'prob-count': { const all = countBrute({ ...check, where: undefined }); return countBrute(check) / all; } // equally likely outcomes, enumerated
    case 'binom': return binom(check);
    case 'binom-stat': return binomStat(check);
    case 'binom-find': return binomFind(check);
    case 'normal': return normal(check);
    case 'normal-inv': return normalInv(check);
    case 'normal-param': { const z = normalInv({ prob: check.prob, tail: check.tail }); return check.want === 'sigma' ? (check.x - check.mu) / z : check.x - z * check.sigma; }
    case 'trig-solve': { const r = trigRoots(f1(check.f), check.from, check.to, check.deg !== false); if (check.want === 'count') return r.length; if (!r.length) { err(id, 'no solution in the interval'); return NaN; } return check.want === 'max' ? r[r.length - 1] : check.want === 'nth' ? r[check.n] : r[0]; }
    case 'trig-graph': return trigGraph(f1(check.f), check.want, check.from ?? 0, check.to ?? 360, check.deg !== false);
    case 'rate': return nd1(f1(check.f), check.x) * check.dxdt; // dy/dt = (dy/dx)(dx/dt), dy/dx measured numerically
    case 'rate-inverse': return check.dydt / nd1(f1(check.f), check.x); // dx/dt from dy/dt
    case 'small-change': { const f = f1(check.f); const d = nd1(f, check.x) * check.dx; return check.want === 'approx' ? f(check.x) + d : check.want === 'percent' ? (d / f(check.x)) * 100 : d; }
    case 'index': { // from raw quantities: Q1/Q0 × 100, or chained through intermediate times
      if (check.qs) { const q = check.qs; return (q[q.length - 1] / q[0]) * 100; }
      if (check.want === 'q1') return (check.I * check.q0) / 100; if (check.want === 'q0') return (check.q1 * 100) / check.I; return (check.q1 / check.q0) * 100; }
    case 'composite': { // weighted mean of indices; equal weights when w is omitted
      const w = check.w || check.I.map(() => 1); const sw = w.reduce((s, x) => s + x, 0); if (!(sw > 0)) { err(id, 'weights sum to zero'); return NaN; }
      return check.I.reduce((s, I, k) => s + I * w[k], 0) / sw; }
    case 'vec': { // combination Σ kᵢ·vᵢ, component by component
      if (check.want === 'ratio') { const [u, v] = [check.u, check.v]; const r = u[0] / v[0]; if (Math.abs(u[1] - r * v[1]) > 1e-9) err(id, 'vectors are not parallel'); return r; }
      const s = check.ops.reduce((acc, [k, [x, y]]) => [acc[0] + k * x, acc[1] + k * y], [0, 0]); const mag = Math.hypot(s[0], s[1]);
      return { x: s[0], y: s[1], mag, 'unit-x': s[0] / mag, 'unit-y': s[1] / mag }[check.want]; }
    case 'divide': { const [A, B] = [check.A, check.B], k = check.m / (check.m + check.n); const P = [A[0] + k * (B[0] - A[0]), A[1] + k * (B[1] - A[1])]; return check.want === 'x' ? P[0] : check.want === 'y' ? P[1] : Math.hypot(P[0] - A[0], P[1] - A[1]); }
    case 'dist-ratio': { const d = (U, V) => Math.hypot(U[0] - V[0], U[1] - V[1]); const [A, B, P] = [check.A, check.B, check.P]; if (Math.abs(d(A, P) + d(P, B) - d(A, B)) > 1e-9) err(id, 'P is not on segment AB'); return d(A, P) / d(P, B); }
    case 'area': return heronArea(check.pts);
    case 'line-two-points': { const [[x1, y1], [x2, y2]] = [check.p1, check.p2]; const m = (y2 - y1) / (x2 - x1), c = y1 - m * x1; return { m, c, 'y-at': m * check.at + c, 'x-at': (check.at - c) / m }[check.want]; }
    case 'law-from-line': { const L = LAWS[check.law]; const { m, c } = leastSquares([check.p1, check.p2]); const k = L.consts(m, c); return check.want === 'y-at' ? L.f(k, check.at) : k[check.want]; }
    case 'law-fit': { const L = LAWS[check.law]; const pts = check.data.map(([x, y]) => [L.X(x), L.Y(y, x)]); const { m, c } = leastSquares(pts); const k = L.consts(m, c);
      // the fitted law must reproduce the data (exact-data questions only)
      if (!check.noisy) check.data.forEach(([x, y]) => { if (Math.abs(L.f(k, x) - y) > 1e-6 * Math.max(1, Math.abs(y))) err(id, `data point (${x}, ${y}) does not follow ${check.law}`); });
      return check.want === 'y-at' ? L.f(k, check.at) : check.want === 'm' ? m : check.want === 'c' ? c : k[check.want]; }
    case 'seq': { // AP/GP by direct iteration (not by the formulas being taught)
      const step = (v) => (check.type === 'ap' ? v + check.d : v * check.r);
      const termN = (n) => { let v = check.a; for (let k = 1; k < n; k++) v = step(v); return v; };
      const sumN = (n) => { let v = check.a, s = 0; for (let k = 0; k < n; k++) { s += v; v = step(v); } return s; };
      if (check.what === 'term') return termN(check.n);
      if (check.what === 'sum') return sumN(check.n);
      if (check.what === 'inf') { if (check.type !== 'gp' || Math.abs(check.r) >= 1) { err(id, 'sum to infinity needs a GP with |r| < 1'); return NaN; } return sumN(5000); }
      if (check.what === 'n-for-term') { for (let n = 1; n <= 100000; n++) if (Math.abs(termN(n) - check.value) < 1e-9) return n; err(id, `${check.value} is not a term`); return NaN; }
      if (check.what === 'first-n-sum-exceeds') { for (let n = 1; n <= 100000; n++) if (sumN(n) > check.value) return n; return NaN; }
      return undefined; }
    case 'bounce': { let h = check.h0, total = check.h0; for (let k = 0; k < 5000; k++) { h *= check.ratio; total += 2 * h; } return total; }
    case 'first-n-power-below': { for (let n = 0; n <= 10000; n++) if (check.a * check.r ** n < check.limit) return n; return NaN; }
    case 'linear3': { // Cramer's rule on [[a,b,c,d],…] meaning ax + by + cz = d
      const M = check.eqs, det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const A = M.map((r) => r.slice(0, 3)), D = det(A); if (Math.abs(D) < 1e-12) { err(id, 'system has no unique solution'); return NaN; }
      const col = { x: 0, y: 1, z: 2 }[check.want]; const Ak = A.map((r, i) => r.map((v, j) => (j === col ? M[i][3] : v))); return det(Ak) / D; }
    case 'sim2': { // one linear + one non-linear equation in x, y
      const lin = (x, y) => evaluate(check.linear, { x, y }), yx = (x) => evaluate(check.yOfX, { x });
      for (const x of [-2.3, 0.7, 3.1]) if (Math.abs(lin(x, yx(x))) > 1e-9) err(id, `yOfX ${check.yOfX} does not satisfy ${check.linear} = 0`);
      const r = roots((x) => evaluate(check.g, { x, y: yx(x) }), 0); if (!r.length) { err(id, 'no real solution'); return NaN; }
      const xs = check.pick === 'max' ? Math.max(...r) : check.pick === 'min' ? Math.min(...r) : (r.length > 1 ? (err(id, `${r.length} solutions, add pick`), r[0]) : r[0]);
      return check.want === 'y' ? yx(xs) : xs; }
    case 'vertex-x': { const f = f1(check.rule); let best = null; for (let k = -200000; k <= 200000; k++) { const x = k / 1000; const v = f(x); if (best === null || (check.type === 'max' ? v > best.v : v < best.v)) best = { x, v }; } return best.x; }
    case 'lp': { // T5 Bab 7: vertex enumeration + grid cross-check, or lattice brute force (tests/triangle.mjs)
      const r = lpSolve(check); if (r.unbounded || r.value === null) { err(id, 'LP has no bounded optimum'); return NaN; }
      if (check.want === 'value' || !check.want) return r.value;
      if (r.points.length > 1) err(id, `${r.points.length} optimal points (${JSON.stringify(r.points)}); ask for the value only`);
      return check.want === 'x' ? r.points[0][0] : r.points[0][1]; }
    case 'line-cross': { const [a1, b1, c1] = check.l1, [a2, b2, c2] = check.l2, D = a1 * b2 - a2 * b1; if (Math.abs(D) < 1e-12) { err(id, 'lines are parallel'); return NaN; } return check.want === 'x' ? (c1 * b2 - c2 * b1) / D : (a1 * c2 - a2 * c1) / D; }
    case 'kin': { // T5 Bab 8: x stands for t in the expressions; motion rebuilt numerically (RK4 / finite differences)
      const m = { s: check.s && f1(check.s), v: check.v && f1(check.v), a: check.a && f1(check.a), v0: check.v0 ?? 0, s0: check.s0 ?? 0 };
      return kinState(m, check.at)[check.want]; }
    case 'kin-extreme': { // largest / smallest s or v over [from, to], scanned on the motion marched forward from t = 0
      const m = { s: check.s && f1(check.s), v: check.v && f1(check.v), a: check.a && f1(check.a), v0: check.v0 ?? 0, s0: check.s0 ?? 0 };
      return kinExtreme(m, check.want, check.type, check.from, check.to); }
    case 'distance': { const m = { s: check.s && f1(check.s), v: check.v && f1(check.v), a: check.a && f1(check.a), v0: check.v0 ?? 0, s0: check.s0 ?? 0 }; return pathLength(m, check.from, check.to); }
    default: return undefined;
  }
}
function checkNumeric(spec, id) {
  if (!Number.isFinite(spec.answer)) { err(id, 'numeric answer missing'); return; }
  if (spec.check.kind === 'substitute') { const v = evaluate(spec.check.expr, { [spec.check.variable]: spec.answer }); if (Math.abs(v - spec.check.equals) > (spec.tolerance ? spec.tolerance * 10 : 1e-7 * Math.max(1, Math.abs(spec.check.equals)))) err(id, `substituting ${spec.answer} gives ${v}, not ${spec.check.equals}`); }
  else { const want = expected(spec.check, id); const tol = spec.tolerance ?? 1e-7 * Math.max(1, Math.abs(want)); /* tolerance is absolute, as in src/notes/practice.js */ if (want === undefined) err(id, `unknown check ${spec.check.kind}`); else if (!(Math.abs(spec.answer - want) <= tol)) err(id, `independent solve gives ${want}, stored answer ${spec.answer} (tolerance ${tol})`); if (spec.tolerance && spec.tolerance > 0.01) warn(id, `tolerance ${spec.tolerance} is loose`); }
  for (const w of spec.wrong || []) { if (near(w.value, spec.answer) || (spec.tolerance && Math.abs(w.value - spec.answer) <= spec.tolerance)) err(id, `wrong-answer feedback for ${w.value} would be accepted as correct`); if (!w.feedback) err(id, `wrong value ${w.value} has no feedback`); if (w.derive !== undefined) { const d = evaluate(w.derive); if (!(Math.abs(d - w.value) <= (spec.tolerance ?? 1e-7 * Math.max(1, Math.abs(d))))) err(id, `wrong value ${w.value} does not match its stated mistake ${w.derive} = ${d}`); } }
}
function checkExpression(spec, id) {
  const c = spec.check, A = f1(spec.answer);
  let ref;
  switch (c.kind) {
    case 'compose-expr': { const f = f1(c.f), g = f1(c.g); ref = c.order === 'fg' ? (x) => f(g(x)) : (x) => g(f(x)); break; }
    case 'find-inner': { const f = f1(c.f), fg = f1(c.fg); if (!sameFunction((x) => f(A(x)), fg)) err(id, `f(answer(x)) is not fg(x)`); ref = A; break; }
    case 'find-outer': { const g = f1(c.g), fg = f1(c.fg); if (!sameFunction((x) => A(g(x)), fg)) err(id, `answer(g(x)) is not fg(x)`); ref = A; break; }
    case 'iterate': { const f = f1(c.f); ref = (x) => { let v = x; for (let k = 0; k < c.n; k++) v = f(v); return v; }; break; }
    case 'inverse-expr': { const f = f1(c.f); if (!sameFunction((x) => f(A(x)), (x) => x) || !sameFunction((x) => A(f(x)), (x) => x)) err(id, 'answer is not the inverse: f(answer(x)) and answer(f(x)) must both equal x'); ref = A; break; }
    case 'equiv-expr': ref = f1(c.expr); break;
    case 'antideriv': { const g = f1(c.integrand); if (!sameFunction((x) => nd1(A, x), g)) err(id, 'd/dx(answer) does not give the integrand back'); for (const w of spec.wrong || []) if (sameFunction((x) => nd1(f1(w.expr), x), g)) err(id, `wrong expression ${w.expr} differentiates to the integrand (it is correct up to a constant)`); if (!spec.upToConstant) err(id, 'indefinite integral question needs upToConstant: true'); ref = A; break; }
    case 'curve-through': { const g = f1(c.gradient); if (!sameFunction((x) => nd1(A, x), g)) err(id, 'd/dx(answer) is not the given gradient function'); if (Math.abs(A(c.point[0]) - c.point[1]) > 1e-9) err(id, `answer does not pass through (${c.point})`); ref = A; break; }
    case 'deriv': { const f = f1(c.f); ref = (x) => (c.order === 2 ? nd2 : nd1)(f, x); break; }
    case 'tangent-line': { const f = f1(c.f), m = nd1(f, c.at), y0 = f(c.at); ref = (x) => m * (x - c.at) + y0; break; }
    case 'normal-line': { const f = f1(c.f), m = -1 / nd1(f, c.at), y0 = f(c.at); ref = (x) => m * (x - c.at) + y0; break; }
    case 'line-through': ref = (x) => c.slope * (x - c.point[0]) + c.point[1]; break;
    case 'from-roots': ref = (x) => (c.lead ?? 1) * (x - c.roots[0]) * (x - c.roots[1]); break;
    default: err(id, `unknown expression check ${c.kind}`); return;
  }
  if (!sameFunction(A, ref)) err(id, `answer ${spec.answer} does not match the independent result`);
  for (const w of spec.wrong || []) { if (sameFunction(f1(w.expr), A)) err(id, `wrong expression ${w.expr} is equivalent to the answer`); if (!w.feedback) err(id, `wrong expression ${w.expr} has no feedback`); }
}
function checkMcq(q, id) {
  const correct = q.options.filter((o) => o.correct);
  if (correct.length !== 1) err(id, `exactly one correct option required, found ${correct.length}`);
  const texts = q.options.map((o) => strip(o.text)); if (new Set(texts).size !== texts.length) err(id, 'duplicate options');
  q.options.forEach((o, k) => { if (!o.feedback) err(id, `option ${k + 1} has no feedback`); if (!o.correct && /^Betul/.test(strip(o.feedback))) err(id, `wrong option ${k + 1} says "Betul"`); });
  const c = q.check;
  if (c.kind === 'mapping-function') q.options.forEach((o) => { if (isFunctionMapping(o.data) !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees with mapping data`); });
  else if (c.kind === 'range-discrete') { const want = [...new Set(c.domain.map((x) => evaluate(c.rule, { x })))].sort((a, b) => a - b); q.options.forEach((o) => { const s = parseSet(strip(o.text).replace(/\\\(|\\\)|\\\{|\\\}|\\dots/g, (m) => (m === '\\{' ? '{' : m === '\\}' ? '}' : m === '\\dots' ? '' : ''))); const isIt = s && JSON.stringify(s) === JSON.stringify(want); if (isIt !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees with range {${want}}`); }); }
  else if (c.kind === 'one-to-one') q.options.forEach((o) => { const f = f1(o.data.rule); const seen = new Map(); let inj = true; for (let k = -600; k <= 600; k++) { const x = (k / 100) * (c.interval[1] / 6); const v = +f(x).toFixed(9); if (seen.has(v) && Math.abs(seen.get(v) - x) > 1e-9) { inj = false; break; } seen.set(v, x); } if (inj !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: one-to-one = ${inj}`); });
  else if (c.kind === 'root-type') { const [a, b, cc] = c.coeffs; const D = b * b - 4 * a * cc; const want = D > 1e-12 ? 'two' : Math.abs(D) <= 1e-12 ? 'equal' : 'none'; q.options.forEach((o) => { if ((o.data.type === want) !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: discriminant ${D} → ${want}`); }); }
  else if (c.kind === 'quad-ineq') { const f = f1(c.rule); const holds = (x) => { const v = f(x); return c.op === '<' ? v < 0 : c.op === '<=' ? v <= 1e-12 : c.op === '>' ? v > 0 : v >= -1e-12; };
    q.options.forEach((o) => { const s = o.data; const inSet = (x) => s.kind === 'between' ? (s.closed ? x >= s.a && x <= s.b : x > s.a && x < s.b) : s.kind === 'outside' ? (s.closed ? x <= s.a || x >= s.b : x < s.a || x > s.b) : s.kind === 'all' ? true : s.kind === 'lt' ? (s.closed ? x <= s.a : x < s.a) : s.kind === 'gt' ? (s.closed ? x >= s.a : x > s.a) : false;
      let match = true; for (let k = -4000; k <= 4000; k++) { const x = k / 200 + 0.0013; if (holds(x) !== inSet(x)) { match = false; break; } } for (const x of [s.a, s.b].filter(Number.isFinite)) if (holds(x) !== inSet(x)) match = false;
      if (match !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees with the solution set of ${c.rule} ${c.op} 0`); }); }
  else if (c.kind === 'value-equal') { const want = evaluate(c.target); q.options.forEach((o) => { const v = evaluate(o.data.value); const same = Math.abs(v - want) <= 1e-9 * Math.max(1, Math.abs(want)); if (same !== !!o.correct) err(id, `option "${strip(o.text)}" (= ${v}) key disagrees with target ${c.target} = ${want}`); }); }
  else if (c.kind === 'seq-type') q.options.forEach((o) => { const tm = o.data.terms; const ap = tm.every((v, k) => k < 2 || Math.abs((tm[k] - tm[k - 1]) - (tm[1] - tm[0])) < 1e-12); const gp = tm.every((v) => v !== 0) && tm.every((v, k) => k < 2 || Math.abs(tm[k] / tm[k - 1] - tm[1] / tm[0]) < 1e-12); const is = c.type === 'ap' ? ap : gp; if (is !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: is ${c.type} = ${is}`); });
  else if (c.kind === 'table-linear') q.options.forEach((o) => { const { xs, ys } = o.data; const dx = xs[1] - xs[0], dy = ys[1] - ys[0]; const lin = xs.every((x, k) => k < 1 || (Math.abs(xs[k] - xs[k - 1] - dx) < 1e-12 && Math.abs(ys[k] - ys[k - 1] - dy) < 1e-12)); if (lin !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: linear = ${lin}`); });
  else if (c.kind === 'locus') { const g = c.type === 'distance' ? (x, y) => (x - c.C[0]) ** 2 + (y - c.C[1]) ** 2 - c.r ** 2 : (x, y) => (x - c.A[0]) ** 2 + (y - c.A[1]) ** 2 - c.k ** 2 * ((x - c.B[0]) ** 2 + (y - c.B[1]) ** 2);
    const S = [[0.37, 1.91], [-2.3, 0.6], [4.1, -1.7], [1.3, 3.9], [-0.8, -2.6], [2.9, 2.2]];
    q.options.forEach((o) => { const f = (x, y) => evaluate(o.data.expr, { x, y }); const ratios = S.map(([x, y]) => f(x, y) / g(x, y)); const prop = ratios.every((r) => Number.isFinite(r) && Math.abs(r) > 1e-12 && Math.abs(r - ratios[0]) < 1e-7 * Math.max(1, Math.abs(ratios[0]))); if (prop !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: matches locus = ${prop}`); }); }
  else if (c.kind === 'collinear') q.options.forEach((o) => { const col = heronArea(o.data.pts) < 1e-9; if (col !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: collinear = ${col}`); });
  else if (c.kind === 'tri-count') q.options.forEach((o) => { const n = triSolve(o.data.given).length; if ((n === c.count) !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: ${n} triangle(s)`); });
  else if (c.kind === 'nature') q.options.forEach((o) => { const n = natureAt(f1(c.f), c.x); if ((o.data.nature === n) !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: point is ${n}`); });
  else if (c.kind === 'halfplane') q.options.forEach((o) => { const same = halfPlaneSame(o.data.h, c.target); if (same !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: same region as target = ${same}`); });
  else if (c.kind === 'lp-point') q.options.forEach((o) => { const inR = lpHolds(c.cons, o.data.pt[0], o.data.pt[1]); if (inR !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: in region = ${inR}`); });
  else if (c.kind === 'expr-equal') q.options.forEach((o) => { const same = sameFunction(f1(o.data.expr), f1(c.target)); if (same !== !!o.correct) err(id, `option "${strip(o.text)}" key disagrees: equals ${c.target} = ${same}`); });
  else if (c.kind === 'manual') manual.push(`${id} (objektif) — ${strip(q.prompt).slice(0, 110)}`);
  else err(id, `unknown mcq check ${c.kind}`);
}
function checkQuestion(q, chapterId) {
  const id = q.id;
  for (const f of ['id', 'chapter', 'subtopic', 'sp', 'difficulty', 'type', 'prompt', 'status', 'provenance', 'review']) if (q[f] === undefined) err(id, `missing ${f}`);
  if (!STATUSES.includes(q.status)) err(id, `bad status ${q.status}`);
  if (!LEVELS.includes(q.difficulty)) err(id, `bad difficulty ${q.difficulty}`);
  const ch = chapterById(chapterId); const allSp = ch.contentStandards.flatMap((s) => s.learningStandards);
  for (const c of q.sp || []) if (!allSp.includes(c)) err(id, `SP ${c} not in DSKP for ${chapterId}`);
  if (q.status === 'published' && !q.review?.ownerApproved) err(id, 'published without owner approval');
  if (q.type === 'mcq') checkMcq(q, id);
  else if (q.type === 'numeric') { checkNumeric(q, id); if (!q.solution?.length) err(id, 'no solution'); }
  else if (q.type === 'expression') { checkExpression(q, id); if (!q.solution?.length) err(id, 'no solution'); }
  else if (q.type === 'reasoning') { manual.push(`${id} (penaakulan) — ${strip(q.prompt).slice(0, 110)}`); if (!q.solution?.length) err(id, 'no model solution'); }
  else if (q.type === 'structured') q.parts.forEach((p, k) => { const pid = `${id}(${'abcdef'[k]})`; if (!p.solution?.length) err(pid, 'no solution'); if (p.type === 'numeric') checkNumeric(p, pid); else if (p.type === 'expression') checkExpression(p, pid); else if (p.type === 'reasoning') manual.push(`${pid} (penaakulan) — ${strip(p.prompt).slice(0, 110)}`); else err(pid, `bad part type ${p.type}`); });
  else err(id, `unknown type ${q.type}`);
  if (q.type === 'mcq' && !q.solution?.length) err(id, 'no solution');
}

// ---- run every chapter notes file
for (const [chapterId, load] of Object.entries(NOTE_MODULES)) {
  const { CHAPTER } = await load();
  const meta = chapterById(chapterId);
  if (!meta) { err(chapterId, 'not in curriculum'); continue; }
  if (CHAPTER.id !== chapterId) err(chapterId, `file declares id ${CHAPTER.id}`);
  if (NOTE_STATUS[chapterId] !== CHAPTER.status) err(chapterId, `NOTE_STATUS (${NOTE_STATUS[chapterId]}) differs from chapter status (${CHAPTER.status})`);
  await attachV3(chapterId, CHAPTER); // V3 layer is compiled and checked like the rest
  walkStrings(chapterId, CHAPTER);
  if (!V3_MODULES[chapterId]) warn(chapterId, 'V3 (Fahami/Ulang Kaji ringkas) belum ditulis; halaman guna paparan sandaran');
  for (const sub of CHAPTER.subtopics) {
    const v = sub.v3, where = `${chapterId} ${sub.id} v3`;
    if (!v) { if (V3_MODULES[chapterId]) err(where, 'missing'); continue; }
    for (const f of ['lead', 'idea', 'when']) if (!v[f] || strip(v[f]).length < 20) err(where, `${f} missing or too short`);
    if (!Array.isArray(v.steps) || v.steps.length < 2) err(where, 'needs at least 2 solution steps');
    const n = (kind) => sub.sections.filter((s) => s.kind === kind).flatMap((s) => s.items || [s]).length;
    if (!(v.example >= 0 && v.example < n('examples'))) err(where, `example index ${v.example} out of range`);
    if (!(v.mistake >= 0 && v.mistake < n('mistakes'))) err(where, `mistake index ${v.mistake} out of range`);
    if (!(v.visual >= 0 && v.visual < sub.sections.filter((s) => s.kind === 'visual').length)) err(where, `visual index ${v.visual} out of range`);
    if (strip(v.idea).split(/\s+/).length > 90) warn(where, 'idea is long (> 90 words); keep the main idea short');
  }
  const qs = CHAPTER.questions || [];
  const ids = qs.map((q) => q.id); if (new Set(ids).size !== ids.length) err(chapterId, 'duplicate question ids');
  qs.forEach((q) => checkQuestion(q, chapterId));
  // coverage: every SP of the chapter must be taught, exemplified and practised
  const coverage = [];
  for (const sk of meta.contentStandards) for (const sp of sk.learningStandards) {
    const sub = CHAPTER.subtopics.find((s) => s.sp.includes(sp));
    const concept = sub?.sections.some((s) => s.kind === 'concept' && (s.sp || []).includes(sp));
    const example = sub?.sections.some((s) => s.kind === 'examples' && s.items.some((e) => (e.sp || []).includes(sp)));
    const nq = qs.filter((q) => (q.sp || []).includes(sp)).length;
    coverage.push({ sp, sub: sub?.id || '—', concept: !!concept, example: !!example, nq });
    if (!sub) err(chapterId, `SP ${sp} has no subtopic`);
    else { if (!concept) err(chapterId, `SP ${sp}: no concept section`); if (!example) err(chapterId, `SP ${sp}: no worked example`); if (nq < 1) err(chapterId, `SP ${sp}: no practice question`); else if (nq < 2) warn(chapterId, `SP ${sp}: only ${nq} question`); }
  }
  for (const sub of CHAPTER.subtopics) {
    const sq = qs.filter((q) => q.subtopic === sub.id);
    for (const lv of LEVELS) if (!sq.some((q) => q.difficulty === lv)) err(`${chapterId} ${sub.id}`, `no ${lv} question`);
    const types = new Set(sq.map((q) => q.type)); if (types.size < 3) warn(`${chapterId} ${sub.id}`, `only ${types.size} question types`);
    const kinds = new Set(sub.sections.map((s) => s.kind));
    for (const k of ['intro', 'concept', 'visual', 'formula', 'examples', 'mistakes', 'summary', 'next']) if (!kinds.has(k)) err(`${chapterId} ${sub.id}`, `missing section "${k}"`);
    [sub, ...sub.sections].forEach((s) => { if (s.title && /[\\\t\n\r]/.test(s.title)) err(`${chapterId} ${sub.id}`, `title "${s.title.replace(/\s/g, '␣')}" must be plain text (no TeX, no control characters): it is shown raw in the section chips`); });
    sub.sections.filter((s) => s.kind === 'visual').forEach((s, k) => { if (!s.alt || strip(s.alt).length < 40) err(`${chapterId} ${sub.id}`, `visual ${k + 1} lacks a text alternative`); });
    sub.sections.filter((s) => s.kind === 'examples').forEach((s) => s.items.forEach((e, k) => { for (const f of ['question', 'given', 'find', 'method', 'steps', 'check', 'conclusion']) if (!e[f] || (Array.isArray(e[f]) && !e[f].length)) err(`${chapterId} ${sub.id} contoh ${k + 1}`, `missing ${f}`); }));
  }
  // structural integrity (acceptance audit 2026-11-23): DSKP ids, status consistency, steps, internal links
  for (const sub of CHAPTER.subtopics) {
    const where = `${chapterId} ${sub.id}`, sk = meta.contentStandards.find((c) => c.code === sub.sk);
    if (!sk) err(where, `subtopic SK ${sub.sk} is not a DSKP content standard of ${chapterId}`);
    else { for (const sp of sub.sp) if (!sk.learningStandards.includes(sp)) err(where, `SP ${sp} does not belong to SK ${sub.sk}`); for (const sp of sk.learningStandards) if (!sub.sp.includes(sp)) err(where, `SK ${sub.sk} learning standard ${sp} missing from the subtopic`); }
    if (sub.status !== CHAPTER.status) err(where, `subtopic status ${sub.status} differs from chapter status ${CHAPTER.status}`);
    for (const sec of sub.sections) {
      for (const sp of sec.sp || []) if (!sub.sp.includes(sp)) err(where, `${sec.kind} section tagged SP ${sp} outside the subtopic`);
      if (sec.kind === 'examples') sec.items.forEach((e, k) => { if ((e.sp || []).length && !(e.sp || []).some((sp) => sub.sp.includes(sp))) err(`${where} contoh ${k + 1}`, `none of its SP tags (${e.sp}) belongs to the subtopic`); /* extra same-chapter SPs = prerequisites applied (e.g. 1.4 Aplikasi) */ if (!(e.sp || []).length) err(`${where} contoh ${k + 1}`, 'no SP tag'); if (!LEVELS.includes(e.level)) err(`${where} contoh ${k + 1}`, `bad level ${e.level}`); e.steps.forEach((st, j) => { if (!st || !strip(st.do || '').length) err(`${where} contoh ${k + 1}`, `step ${j + 1} is empty`); }); });
      const hrefs = [...(sec.links || []).map((l) => l.href), ...[...String(sec.html || '').matchAll(/href="([#/][^"]*)"/g)].map((m) => m[1])];
      for (const h of hrefs) { if (h.startsWith('/')) { const f = new URL(`../../..${h}`, import.meta.url); if (!existsSync(f) && !existsSync(new URL(`../../..${h}index.html`, import.meta.url)) && !existsSync(new URL(`../../..${h}.html`, import.meta.url))) err(where, `site link ${h} does not exist`); continue; } const m = /^#\/(nota|bab|latihan|ulangkaji)\/(t[45]-\d+)(?:\/([\d.]+))?$/.exec(h); if (!m) { err(where, `unrecognised internal link ${h}`); continue; } if (!NOTE_MODULES[m[2]]) err(where, `link ${h}: chapter ${m[2]} has no notes`); else if (m[3]) { const tgt = m[2] === chapterId ? CHAPTER : (await NOTE_MODULES[m[2]]()).CHAPTER; if (!tgt.subtopics.some((x) => x.id === m[3])) err(where, `link ${h}: subtopic ${m[3]} does not exist`); } }
    }
  }
  for (const q of qs) { const sub = CHAPTER.subtopics.find((x) => x.id === q.subtopic); if (!sub) err(q.id, `subtopic ${q.subtopic} does not exist`); else if (!(q.sp || []).some((sp) => sub.sp.includes(sp))) err(q.id, `none of its SP tags (${q.sp}) is taught in subtopic ${q.subtopic}`); if (q.status !== CHAPTER.status) err(q.id, `question status ${q.status} differs from chapter status ${CHAPTER.status}`); if (q.chapter !== chapterId) err(q.id, `chapter field ${q.chapter} ≠ ${chapterId}`); if (!new RegExp(`^${chapterId}\\.${String(q.subtopic).split('.')[1]}-\\d{2}$`).test(q.id)) err(q.id, `id does not follow ${chapterId}.${String(q.subtopic).split('.')[1]}-NN`); }
  // Laluan (Hub path) questions: same answer checks as the bank; their own status (review until the owner approves).
  const lq = CHAPTER.laluan || [];
  const allIds = [...ids, ...lq.map((q) => q.id)]; if (new Set(allIds).size !== allIds.length) err(chapterId, 'laluan question id repeats a bank id');
  for (const q of lq) {
    checkQuestion(q, chapterId);
    const sub = CHAPTER.subtopics.find((x) => x.id === q.subtopic);
    if (!sub) err(q.id, `subtopic ${q.subtopic} does not exist`); else if (!(q.sp || []).some((sp) => sub.sp.includes(sp))) err(q.id, `none of its SP tags (${q.sp}) is taught in subtopic ${q.subtopic}`);
    if (q.chapter !== chapterId) err(q.id, `chapter field ${q.chapter} ≠ ${chapterId}`);
    if (!new RegExp(`^${chapterId}\\.${String(q.subtopic).split('.')[1]}-\\d{2}$`).test(q.id)) err(q.id, `id does not follow ${chapterId}.${String(q.subtopic).split('.')[1]}-NN`);
    if (!['mcq', 'numeric', 'expression'].includes(q.type)) err(q.id, 'laluan questions must be auto-checkable (mcq, numeric, expression)');
    if (q.tier !== undefined && q.tier !== 'kbat') err(q.id, `bad tier ${q.tier}`);
    if (q.tier === 'kbat' && q.difficulty !== 'mencabar') err(q.id, 'a KBAT question keeps difficulty mencabar');
    if (q.awas !== undefined) { const m = sub?.sections.filter((s) => s.kind === 'mistakes').flatMap((s) => s.items) || []; if (!(Number.isInteger(q.awas) && q.awas >= 0 && q.awas < m.length)) err(q.id, `awas ${q.awas} is not a mistake of ${q.subtopic}`); }
  }
  for (const [qid, k] of Object.entries(CHAPTER.laluanAwas || {})) { const q = qs.find((x) => x.id === qid); const m = q && CHAPTER.subtopics.find((x) => x.id === q.subtopic)?.sections.filter((s) => s.kind === 'mistakes').flatMap((s) => s.items); if (!q) err(chapterId, `laluanAwas names unknown question ${qid}`); else if (!(Number.isInteger(k) && k >= 0 && k < m.length)) err(qid, `laluanAwas ${k} is not a mistake of ${q.subtopic}`); }
  const nEx = CHAPTER.subtopics.reduce((n, s) => n + s.sections.filter((x) => x.kind === 'examples').reduce((m, x) => m + x.items.length, 0), 0);
  const nVis = CHAPTER.subtopics.reduce((n, s) => n + s.sections.filter((x) => x.kind === 'visual').length, 0);
  chapterRows.push({ chapterId, title: meta.title, status: CHAPTER.status, subs: CHAPTER.subtopics.length, nEx, nVis, nQ: qs.length, coverage });
}

const covered = chapterRows.length;
const report = [
  '# Laporan pengesahan nota', '',
  `Bab dengan fail nota: ${covered} daripada ${CURRICULUM.length}.`, '',
  `**Ralat: ${errors.length} · Amaran: ${warnings.length} · Perlu semakan manusia: ${manual.length}**`, '',
  ...chapterRows.flatMap((c) => [`## ${c.chapterId} ${c.title} (status: ${c.status})`, '', `${c.subs} subtopik · ${c.nEx} contoh · ${c.nVis} visual · ${c.nQ} soalan`, '', '| SP | Subtopik | Konsep | Contoh | Soalan |', '|---|---|---|---|---|', ...c.coverage.map((r) => `| ${r.sp} | ${r.sub} | ${r.concept ? '✓' : '✗'} | ${r.example ? '✓' : '✗'} | ${r.nq} |`), '']),
  '## Ralat', ...(errors.length ? errors.map((e) => `- ${e}`) : ['- tiada']), '',
  '## Amaran', ...(warnings.length ? warnings.map((e) => `- ${e}`) : ['- tiada']), '',
  '## Perlu semakan manusia', ...(manual.length ? manual.map((e) => `- ${e}`) : ['- tiada']), '',
  '> Lulus pengesahan automatik ≠ diluluskan untuk diterbitkan. Penerangan, contoh dan soalan penaakulan perlu disemak oleh pemilik.',
].join('\n');
if (process.argv[2]) writeFileSync(process.argv[2], report);
console.log(report);
process.exit(errors.length ? 1 : 0);
