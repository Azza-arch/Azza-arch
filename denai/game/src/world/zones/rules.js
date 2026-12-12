// The maths behind the DENAI map puzzles, worked in the world (no dialogs). Pure functions, so the unit tests can check them.
// Every `text` is one short line for the mascot's toast (it must fit on a phone held sideways).

export const fmtInt = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

// Zone 1a: the mine lift. It starts at floor 0; the key is on floor −4; the lift only goes down 3 or up 2.
export const LIFT = { start: 0, key: -4, down: -3, up: 2, top: 0, bottom: -6 };
export function liftMove(floor, d, L = LIFT) {   // L: the lift's numbers (the Dunia levels use their own)
  const to = floor + d;
  if (to < L.bottom) return { floor, ok: false, text: `Tiada tingkat ${fmtInt(to)}. Paling bawah ${fmtInt(L.bottom)}.` };
  if (to > L.top) return { floor, ok: false, text: 'Lif sudah di atas. Tiada tingkat lebih tinggi.' };
  return { floor: to, ok: to === L.key, text: `${fmtInt(floor)} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${fmtInt(to)}` };
}

// Zone 2: cut two logs (12 m and 18 m) into planks that are all the same length, with nothing left over.
export const SAW = { logs: [12, 18], best: 6, max: 9 };
export function sawLine(len, L) {   // what one log turns into, e.g. "12 m = 4 + 4 + 4 ✓" or "18 m = 4 + 4 + 4 + 4 + baki 2 ✗"
  const n = Math.floor(len / L), rest = len % L;
  const parts = n <= 6 ? Array(n).fill(L).join(' + ') : `${n} × ${L}`;
  return `${len} m = ${parts}${rest ? ` + baki ${rest}` : ''} ${rest ? '✗' : '✓'}`;
}
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => a / gcd(a, b) * b;
export function sawCut(L, logs) {   // logs: the two lengths (the Dunia 2 levels use their own); the best cut is their FSTB
  const [a, b] = Array.isArray(logs) ? logs : SAW.logs, best = gcd(a, b), rest = a % L + b % L, n = Math.floor(a / L) + Math.floor(b / L);
  if (rest) return { ok: false, n, text: `Ada baki kayu terbuang. Cuba panjang lain.` };
  if (L === best) return { ok: true, best: true, n, text: `${a / L} + ${b / L} = ${n} papan ${L} m. Tiada baki!` };
  return { ok: true, best: false, n, text: `Siap: ${n} papan. Cuba ${best} m: kurang potongan!` };
}

// Zone 3: platform A drops every 4 s, B every 6 s. Set the jump clock to a moment when both are down together.
export const KSTK = { a: 4, b: 6, best: 12, max: 24 };
export function kstkCheck(T, K) {   // K: the two periods (the Dunia 2 levels use their own); the best clock is their GSTK
  if (!K || !K.a) K = KSTK;   // also when called from Array.map (an index, not periods)
  const A = T % K.a === 0, B = T % K.b === 0;
  if (!(A && B)) return { ok: false, text: `Saat ${T}: ${A ? 'A turun' : 'A di atas'}, ${B ? 'B turun' : 'B di atas'}.` };
  return { ok: true, best: T === lcm(K.a, K.b), text: `Saat ${T}: A dan B turun serentak!` };
}

// Dunia 3: number stones over a river. A stone holds if its number fits the rule, else it sinks: common multiples ('cm') or common
// factors ('cf') of a and b.
export const stoneOk = (n, r) => (r.kind === 'cm' ? n % r.a === 0 && n % r.b === 0 : r.a % n === 0 && r.b % n === 0);
export const stoneRule = r => `${r.kind === 'cm' ? 'gandaan' : 'faktor'} sepunya ${r.a} dan ${r.b}`;
export function stoneCheck(n, r) {
  const w = r.kind === 'cm' ? 'gandaan' : 'faktor', A = r.kind === 'cm' ? n % r.a === 0 : r.a % n === 0, B = r.kind === 'cm' ? n % r.b === 0 : r.b % n === 0;
  if (A && B) return { ok: true, text: `${n}: ${w} ${r.a} dan ${r.b} ✓` };
  return { ok: false, text: `${n} bukan ${w} ${A ? r.b : r.a}. Batu tenggelam!` };
}

// Zone 4a: scale map. The gap is 2 cm on the map, the scale is 1 cm : 2 m, each plank is 1 m.
export const SKALA = { mapCm: 2, mPerCm: 2, plankM: 1, max: 9 };
export const skalaNeed = () => SKALA.mapCm * SKALA.mPerCm / SKALA.plankM;
export function skalaCheck(planks) {
  const need = skalaNeed();
  if (planks < need) return { ok: false, need, text: `${planks} papan = ${planks} m. Jurang lebih lebar!` };
  if (planks === need) return { ok: true, need, text: `2 cm × 2 = ${need} m. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir.` };
}

// Zone 4b: mix 3 buckets of dye with water at dye : water = 1 : 4.
export const TANK = { dye: 3, ratio: [1, 4], max: 20 };
export const tankNeed = () => TANK.dye * TANK.ratio[1] / TANK.ratio[0];
export function tankCheck(w) {
  const need = tankNeed();
  if (w < need) return { ok: false, text: `3 : ${w} terlalu pekat. Air tersumbat!` };
  if (w > need) return { ok: false, text: `3 : ${w} terlalu cair. Pancutan lemah!` };
  return { ok: true, text: `1 : 4 = 3 : ${need}. Air pancut naik!` };
}

// Zone 5a: a key with x teeth costs 3x + 2 coins. The lock has 4 pins, so x = 4.
export const KEY = { perTooth: 3, fee: 2, teeth: 4, max: 20 };
export const keyPrice = () => KEY.perTooth * KEY.teeth + KEY.fee;
export function keyCheck(pay) {
  const p = keyPrice();
  if (pay < p) return { ok: false, text: `${pay} syiling tak cukup. 3(4) + 2 = ?` };
  if (pay > p) return { ok: true, text: `3(4) + 2 = ${p}. Baki ${pay - p} syiling dipulangkan.` };
  return { ok: true, best: true, text: `3(4) + 2 = ${p} syiling. Pintu terbuka!` };
}
