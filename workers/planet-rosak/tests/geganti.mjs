// Ujian server geganti. Perlukan `npm run dev` pada port 8788 (atau SERVER=http://...).
import assert from 'node:assert/strict';
const S = process.env.SERVER || 'http://127.0.0.1:8788', tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const kodBaru = async () => (await (await fetch(S + '/api/bilik')).json()).kod;
function sambung(kod, x = '') {
  const ws = new WebSocket(`${S.replace('http', 'ws')}/ws?kod=${kod}&v=1${x}`), o = { ws, m: [], j: (d) => ws.send(JSON.stringify(d)) };
  ws.onmessage = (e) => { if (e.data === 'hb') return; try { o.m.push(JSON.parse(e.data)); } catch { o.m.push('ROSAK'); } }; 
  return new Promise((r) => { ws.onopen = async () => { await tunggu(150); r(o); }; ws.onerror = () => r(o); });
}
const uji = async (n, f) => { await f(); console.log('ok  ' + n); };
await uji('tuan dan tetamu duduk di kerusi 0 dan 1', async () => {
  const k = await kodBaru(); assert.match(k, /^[A-HJ-NP-Z2-9]{6}$/); const a = await sambung(k, '&cipta=1'), b = await sambung(k);
  assert.equal(a.m[0][1].k, 0); assert.equal(b.m[0][1].k, 1); assert.deepEqual(a.m[1], ['MASUK', 1]);
  a.j({ c: 1 }); b.j({ p: 2 }); await tunggu(100); assert.deepEqual(b.m.at(-1), [0, { c: 1 }]); assert.deepEqual(a.m.at(-1), [1, { p: 2 }]);
  const c = await sambung(k), c2 = await sambung(k); assert.equal(c2.m[0][1].k, 3); c.j({ q: 1 }); await tunggu(100); assert.deepEqual(a.m.at(-1), [2, { q: 1 }]); assert.notDeepEqual(b.m.at(-1), [2, { q: 1 }]);   // tetamu tak mendengar tetamu lain
  assert.deepEqual((await sambung(k)).m[0], ['TOLAK', 'PENUH']); const n = a.m.length;
  b.ws.close(); await tunggu(150); assert.deepEqual(a.m.slice(n), [['KELUAR', 1]]); const d = await sambung(k); assert.equal(d.m[0][1].k, 1);   // kerusi boleh diduduki semula
  a.ws.close(); await tunggu(200); assert.deepEqual(d.m.at(-1), ['KELUAR', 0]); const e = await sambung(k); assert.deepEqual(e.m[0], ['TOLAK', 'TIADA_BILIK']);
});
await uji('kod yang tak wujud, kod yang sedang digunakan, versi lama', async () => {
  const k = await kodBaru(); assert.deepEqual((await sambung(k)).m[0], ['TOLAK', 'TIADA_BILIK']);
  const a = await sambung(k, '&cipta=1'); assert.deepEqual((await sambung(k, '&cipta=1')).m[0], ['TOLAK', 'KOD_DIGUNAKAN']);
  const v = new WebSocket(`${S.replace('http', 'ws')}/ws?kod=${k}&v=0`), l = []; v.onmessage = (e) => l.push(JSON.parse(e.data)); await tunggu(200); assert.deepEqual(l[0], ['TOLAK', 'VERSI']); a.ws.close();
});
await uji('tetamu tak boleh menyamar sebagai kerusi lain', async () => {
  const k = await kodBaru(), a = await sambung(k, '&cipta=1'), b = await sambung(k); const n = a.m.length; b.ws.send('1],[0,2'); b.ws.send('{"ok":1}'); await tunggu(150);
  assert.deepEqual(a.m.slice(n), ['ROSAK', [1, { ok: 1 }]]); a.ws.close();
});
await uji('mesej terlalu besar memutuskan penghantar, banjir mesej dihadkan', async () => {
  const k = await kodBaru(), a = await sambung(k, '&cipta=1'), b = await sambung(k); const n = a.m.length; for (let i = 0; i < 300; i++) b.j({ i }); await tunggu(400);
  assert.ok(a.m.length - n < 130, 'terima ' + (a.m.length - n)); b.j({ x: 'z'.repeat(3000) }); await tunggu(300); assert.deepEqual(b.m.at(-1), ['TOLAK', 'TERLALU_BESAR']); assert.deepEqual(a.m.at(-1), ['KELUAR', 1]); a.ws.close();
});
console.log('LULUS'); process.exit(0);
