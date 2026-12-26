"""Gabungkan adegan di atas satu satah besar dengan satu kamera yang tak pernah putus. Guna: python3 gabung.py <folder> <keluar.mp4> [mula tamat]
Setiap perpindahan guna lengkung yang sama, kabur gerakan 200 darjah, dan tepi yang melebur hanya semasa bergerak. Teks melekat pada dunia, jadi ia bergerak bersama kamera."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(sys.argv[1]); SINI = Path(__file__).parent; V = json.loads((SINI / 'pelan.json').read_text()); F, W, H, B = V['fps'], V['lebar'], V['tinggi'], V['bulu']; SX, SY = W, H
T0, T1 = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (0, V['panjang'])
def lapis(n): a = np.asarray(Image.open(D / f'{n}.png').convert('RGBA'), np.float32); return a[..., :3], a[..., 3:] / 255
TANAH = np.array([42, 26, 28], np.float32)
class Adegan:
    def __init__(s, n, a, x, y, teks=None):
        s.a, s.x, s.y, s.k = a, x * SX, y * SY, -1; mula = max(0, T0 - a['mula']); s.k0 = round(mula * F); s.k = s.k0 - 1; s.n = round((a['tamat'] - a['mula']) * F)
        s.p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', f'{s.k0 / F:.6f}', '-i', str(D / f'{n}.mp4'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL); s.img = None; s.t = lapis(teks) if teks else None
    def bingkai(s, t):
        k = min(s.n - 1, max(s.k0, round((t - s.a['mula']) * F)))
        while s.k < k:
            b = s.p.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            s.k += 1; s.mentah = b; s.img = None
        if s.img is None:
            s.img = np.frombuffer(s.mentah, np.uint8).reshape(H, W, 3).astype(np.float32)
            if s.t is not None: c, a = s.t; s.img = s.img * (1 - a) + c * a
        return s.img
class Jalur:
    def __init__(s, x, y, warna, teks=None): s.x, s.y = x * SX, y * SY; s.warna = warna; s.t = lapis(teks) if teks else None; s.img = None
    def bingkai(s, t):
        if s.img is None: s.img = np.broadcast_to(np.float32(s.warna), (H, W, 3)).copy(); (s.t is not None) and np.copyto(s.img, s.img * (1 - s.t[1]) + s.t[0] * s.t[1])
        return s.img
def warna_atas(n, saat): b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(saat), '-i', str(D / f'{n}.mp4'), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout; return np.median(np.frombuffer(b, np.uint8).reshape(H, W, 3)[4:30, 60:800].reshape(-1, 3), 0).astype(np.float32)
A = V['adegan']; langit1, langit2 = warna_atas('lif', 3.4), warna_atas('akhir', 1)
S = [Adegan('camp', A['camp'], 0, 0, 't_empat'), Jalur(0, 1, TANAH, 't_lombong'), Adegan('kuat', A['kuat'], 0, 2, 'n_kuat'), Adegan('panjat', A['panjat'], 1, 2, 'n_panjat'), Adegan('selam', A['selam'], 2, 2, 'n_selam'), Adegan('juru', A['juru'], 3, 2, 'n_juru'),
     Jalur(3, 3, TANAH, 't_bintang'), Adegan('ambil', A['ambil'], 3, 4), Adegan('lari', A['lari'], 10, 10), Jalur(10, 9, TANAH, 't_balik'), Adegan('lif', A['lif'], 10, 8), Jalur(10, 7, langit1), Jalur(20, 9, langit2), Adegan('akhir', A['akhir'], 20, 10)]
# cubic-bezier(.62, 0, .14, 1): mula tegas, henti sangat lembut
_u = np.linspace(0, 1, 2001); _x = 3 * (1 - _u) ** 2 * _u * .62 + 3 * (1 - _u) * _u ** 2 * .14 + _u ** 3; _y = 3 * (1 - _u) * _u ** 2 + _u ** 3; lengkung = lambda u: float(np.interp(u, _x, _y)); LAMA = 1.2
GERAK = [(4, (0, 0), (0, 1)), (6, (0, 1), (0, 2)), (8, (0, 2), (1, 2)), (10, (1, 2), (2, 2)), (12, (2, 2), (3, 2)), (14, (3, 2), (3, 3)), (16, (3, 3), (3, 4)), (26, (10, 10), (10, 9)), (28, (10, 9), (10, 8)), (31, (10, 8), (10, 7)), (31.75, (20, 9), (20, 10))]
LOMPAT = [(20.5, (10, 10)), (31.45, (20, 9))]   # hanya ketika skrin penuh dengan lava, atau penuh dengan langit
def kamera(t):
    p = (0, 0)
    for m, a, b in GERAK:
        s = m - LAMA * .38
        if t >= s: u = lengkung(min(1, (t - s) / LAMA)); p = (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
        for l, q in LOMPAT:
            if t >= l and s < l: p = q if t < next((x[0] - LAMA * .38 for x in GERAK if x[1] == q), 1e9) else p
    return p[0] * SX, p[1] * SY
hal = lambda u: u * u * (3 - 2 * u)
def satah(x0, y0, w, h, t):
    """Kawasan satah. Semasa bergerak, adegan bertemu dalam jalur lebur; semasa berhenti, jalur itu sifar supaya jiran tak kelihatan."""
    ada = [s for s in S if s.x < x0 + w and s.x + W > x0 and s.y < y0 + h and s.y + H > y0]
    if not ada: return np.broadcast_to(TANAH, (h, w, 3)).copy()
    p = ada[0]; ix = np.clip(np.arange(x0, x0 + w) - p.x, 0, W - 1); iy = np.clip(np.arange(y0, y0 + h) - p.y, 0, H - 1)
    if len(ada) == 1:
        if x0 >= p.x and y0 >= p.y and x0 + w <= p.x + W and y0 + h <= p.y + H: return p.bingkai(t)[y0 - p.y:y0 - p.y + h, x0 - p.x:x0 - p.x + w].copy()
        return p.bingkai(t)[iy][:, ix]
    q = ada[1]; pj = p.x != q.x
    if (q.x < p.x) or (q.y < p.y): p, q = q, p
    M, a0, n = (W, x0, w) if pj else (H, y0, h); sm = (q.x if pj else q.y); r = np.arange(a0, a0 + n) - sm   # jarak dari garis temu
    bahagi = np.clip((sm - a0) / n, 0, 1); b = max(1.0, B * (4 * bahagi * (1 - bahagi)) ** .8)
    cermin = lambda i: np.where(i < 0, -i - 1, np.where(i >= M, 2 * M - 1 - i, i)).clip(0, M - 1)
    ip, iq = cermin(r + M), cermin(r); anjak = 1 if isinstance(q, Jalur) else 0 if isinstance(p, Jalur) else .5   # dengan jalur teks, adegan pudar dalam kawasannya sendiri: tiada pantulan
    m = hal(np.clip(r / (2 * b) + anjak, 0, 1)).astype(np.float32); lp, lq = np.where(m < 1)[0], np.where(m > 0)[0]; o = np.zeros((h, w, 3), np.float32)
    lain = slice(y0 - p.y, y0 - p.y + h) if pj else slice(x0 - p.x, x0 - p.x + w); P, Q = p.bingkai(t), q.bingkai(t)
    if pj: o[:, lp] = P[lain][:, ip[lp]] * (1 - m[lp])[None, :, None]; o[:, lq] += Q[lain][:, iq[lq]] * m[lq][None, :, None]
    else: o[lp] = P[ip[lp]][:, lain] * (1 - m[lp])[:, None, None]; o[lq] += Q[iq[lq]][:, lain] * m[lq][:, None, None]
    return o
def pandang(t):
    x, y = kamera(t); x1, y1 = kamera(t + 1 / F); vx, vy = (x1 - x, y1 - y) if abs(x1 - x) < 400 and abs(y1 - y) < 400 else (0, 0); pj = abs(vx) > abs(vy); v = (abs(vx) if pj else abs(vy)) * .56
    if v < .02 and abs(x - round(x)) < .01 and abs(y - round(y)) < .01: return satah(round(x), round(y), W, H, t)
    L = max(1.0, v); c = (x if pj else y) - (L - 1) / 2; i0 = int(np.floor(c)); f = c - i0; n = int(np.ceil(L + f)) + 1; N = W if pj else H
    g = satah(i0, round(y), W + n, H, t) if pj else satah(round(x), i0, W, H + n, t); ax = 1 if pj else 0
    if L <= 1.0: a, b = (g[:, :W], g[:, 1:W + 1]) if pj else (g[:H], g[1:H + 1]); return a * (1 - f) + b * f
    C = np.concatenate([np.zeros_like(g[:, :1] if pj else g[:1]), np.cumsum(g, ax, dtype=np.float32)], ax)
    def titik(p): k = int(np.floor(p)); r = p - k; return (C[:, k:k + N] * (1 - r) + C[:, k + 1:k + 1 + N] * r) if pj else (C[k:k + N] * (1 - r) + C[k + 1:k + 1 + N] * r)
    return (titik(f + L) - titik(f)) / L
# Lava daripada jubin game sendiri
at = json.loads((SINI / '../../assets/atlas.json').read_text()); at = at.get('frames') or at; atlas = Image.open(SINI / '../../assets/atlas.png').convert('RGBA'); J = 160
def jubin(n): x, y, w, h = (at[n] if isinstance(at[n], list) else [at[n][k] for k in 'xywh'])[:4]; return atlas.crop((x, y, x + w, y + h)).resize((J, J), Image.LANCZOS)
lv = Image.new('RGBA', (W + J, J * 10)); [lv.paste(jubin('lava_top' if j == 0 else 'lava'), (i, j * J)) for j in range(10) for i in range(0, W + J, J)]; LV = np.asarray(lv, np.float32); LARI = lapis('t_lari')
def lava(o, t):
    if not 19.2 < t < 22.2: return o
    naik = lengkung(np.clip((t - 19.25) / 1.05, 0, 1)) if t < 20.7 else 1 - lengkung(np.clip((t - 21.15) / 1.1, 0, 1)); y = round(H + 20 - (H + 220) * naik); a, b = max(0, y), min(H, y + J * 10)
    if a >= b: return o
    s = int(t * 130) % J; g = LV[a - y:b - y, s:s + W]; m = g[..., 3:] / 255; q = g[..., :3].copy(); c, k = LARI; q = q * (1 - k[a:b]) + c[a:b] * k[a:b]; o = o.copy(); o[a:b] = o[a:b] * (1 - m) + q * m; return o
Z = [lapis(n) for n in ('z1', 'z2', 'z3')]
def logo(o, t):
    for i, (c, a) in enumerate(Z):
        u = (t - 32.1 - i * .16) / 1.0
        if u <= 0: continue
        e = 1 - (1 - min(1, u)) ** 5; d = (1 - e) * 46; k = int(d); f = d - k; ys = np.where(a.max((1, 2)) > 0)[0]; p, q = ys[0], ys[-1] + 2
        ca = c[p - 1:q] * a[p - 1:q]; aa = a[p - 1:q]; ca = ca[1:] * (1 - f) + ca[:-1] * f; aa = aa[1:] * (1 - f) + aa[:-1] * f; r = o[p + k:q + k]; r[:] = r * (1 - aa * e) + ca * e
    return o
if __name__ == '__main__':
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(F), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', sys.argv[2]], stdin=subprocess.PIPE)
    lk = int(__import__('os').environ.get('LANGKAU', 1))
    for k in range(round(T0 * F), round(T1 * F), lk):
        t = k / F; o = logo(lava(pandang(t), t).copy(), t); ff.stdin.write(np.clip(o + .5, 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait(); print(sys.argv[2])
