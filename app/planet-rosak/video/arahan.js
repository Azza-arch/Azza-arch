// Adegan yang disusun: tempat berdiri dan butang yang ditekan. Gerakan, balingan dan fiziknya tetap enjin sebenar.
// sedia(lb, S, P) dipanggil sebelum adegan; otak(i, t, P) memulangkan kekunci untuk watak i pada langkah t (60 sesaat, 0 = bingkai pertama). '!' bermaksud ketuk sekali.
window.ARAHAN = {
  atas: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [22.6, 22, 19.4, 25.4][i], 13)),
    otak: (i, t) => i ? [] : t === -20 ? ['!KeyE'] : t === 14 ? ['KeyW', '!KeyE'] : t > 8 && t < 18 ? ['KeyW'] : [] },
  tebing: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [43.4, 42.8, 41, 40][i], 12)),
    otak: (i, t) => i ? [] : t === -20 ? ['!KeyE'] : t === 24 ? ['!KeyE'] : [] },
  lubang: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [24.9, 23.9, 21.6, 19.4][i], 13)),
    otak: (i, t, P) => { if (!i) return [8, 80, 160].includes(t) ? ['!KeyE'] : [38, 110, 190].includes(t) ? ['!KeyE'] : []; const mula = [0, -999, 44, 92][i]; return i > 1 && t > mula && P[i].x < 23.9 && !P[i].held && P[i].y < 13.5 ? ['KeyD'] : []; } },
  // Trailer: empat kawan berlari dan terjun ke dalam lubang seorang demi seorang
  terjun: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [23.2, 21.6, 20, 18.4][i], 13)), otak: (i, t, P) => { const m = 22 + i * 16; return t < m ? [] : P[i].y < 13.6 && P[i].x < 27.4 ? P[i].x > 25.3 && P[i].x < 26.2 ? ['KeyD', 'Space', 'KeyW'] : ['KeyD'] : []; } },
  // Trailer: berkumpul di atas pada waktu siang, tanpa bintang di tangan supaya pusingan belum tamat
  siang: { sedia: (lb, S, P) => { S.lava = 200; P.forEach((q, i) => { q.carry = null; letak(lb, q, [19.9, 21.4, 22.9, 24.4][i], 13); }); }, otak: menari },
  tari: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [18.9, 20.7, 22.5, 24.3][i], 13)), otak: menari },
  kad: { sedia: (lb, S, P) => P.forEach((q, i) => letak(lb, q, [19.9, 21.4, 22.9, 24.4][i], 13)), otak: menari },
};
function menari() { const S = __lb.S; if (!S.tari) { S.tari = S.t; S.ketuk = -1; } return []; }
function letak(lb, q, x, y) { lb.pindah(q, x, y); q.vx = q.vy = 0; q.face = 1; q.fly = 0; q.hitT = 0; }
