"""Muzik trailer versi 2 (disintesis, tiada lesen diperlukan), desir, letup kecil dan bunyi game. 120 ketuk seminit, satu bar 2 saat. Guna: python3 muzik.py <folder adegan v1> <folder lari2/lari3> <keluar.wav>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
D, D2, KELUAR = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; SINI = Path(__file__).parent; LAMA = json.loads((SINI / '../trailer/pelan.json').read_text())['adegan']; PANJANG = 37.5; SR = 48000; N = int(PANJANG * SR); rng = np.random.default_rng(5)
kering, basah = np.zeros((N, 2)), np.zeros((N, 2))
def letak(bus, x, t, v, pan=0.0):
    i = int(t * SR); k = min(len(x), N - i)
    if i < 0 or k <= 0: return
    bus[i:i + k, 0] += x[:k] * v * np.cos((pan + 1) * np.pi / 4) * 1.414; bus[i:i + k, 1] += x[:k] * v * np.sin((pan + 1) * np.pi / 4) * 1.414
f = lambda n: 440 * 2 ** ((n - 69) / 12); T = lambda s: np.arange(int(s * SR)) / SR
def petik(n, s=1.1): t = T(s); return sum(np.sin(2 * np.pi * f(n) * k * t) / k ** 1.9 * np.exp(-t * (3.2 + 2.2 * k)) for k in (1, 2, 3, 4)) * np.minimum(1, t * 260)
def alas(n, s): t = T(s); e = np.minimum(1, t / .7) * np.minimum(1, (s - t) / .8); return sum(np.sin(2 * np.pi * f(n) * d * t + p) for d, p in ((1, 0), (1.003, 1), (.997, 2))) / 3 * e + .18 * np.sin(4 * np.pi * f(n) * t) * e
def bes(n, s): t = T(s); return (np.sin(2 * np.pi * f(n) * t) + .22 * np.sin(4 * np.pi * f(n) * t)) * np.exp(-t * 2.4) * np.minimum(1, t * 200)
t = T(.3); TENDANG = np.sin(2 * np.pi * (46 * t + 8 * (1 - np.exp(-t * 32)))) * np.exp(-t * 12); t = T(.2); TEPUK = np.diff(rng.normal(0, .4, len(t) + 1)) * np.exp(-t * 22) + .3 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 28); t = T(.06); HAT = np.diff(rng.normal(0, .4, len(t) + 1), 1) * np.exp(-t * 75)
C, G, Am, Fj = (48, [60, 64, 67, 71]), (43, [59, 62, 67, 69]), (45, [60, 64, 69, 71]), (41, [57, 60, 65, 67])
BAR = [C, Am, Fj, G, C, Am, Fj, G, None, None, None, Am, Fj, C, Fj, G, C, Fj, C]   # bar 8 hingga 10: bintang, hampir senyap; bar 11 (22 s): lari; bar 16 (32 s): logo
LAGU = {0: [76, 0, 79, 84], 1: [84, 0, 79, 76], 2: [77, 0, 81, 0], 3: [79, 0, 0, 0], 4: [76, 79, 84, 0], 5: [83, 0, 79, 76], 6: [77, 81, 84, 0], 7: [83, 0, 79, 0], 11: [81, 84, 88, 84], 12: [81, 84, 89, 84], 13: [79, 84, 88, 84], 14: [81, 84, 89, 91], 15: [86, 83, 79, 83], 16: [88, 0, 84, 0], 17: [81, 0, 84, 0], 18: [84, 0, 0, 0]}
for b, k in enumerate(BAR):
    T0 = b * 2.0
    if k is None:
        if b == 8: [letak(basah, petik(n, 1.6), T0 + i * .5, .12, (-1) ** i * .3) for i, n in enumerate((81, 84, 88))]; letak(basah, alas(45, 3.9), T0, .10)
        if b > 8: [letak(kering, bes(33, .4), T0 + i * .5, .12 + .05 * (i + 4 * (b - 9))) for i in range(4)]; [letak(basah, petik((69, 72, 76, 81)[i % 4], .5), T0 + i * .25, .03 + .006 * (i + 8 * (b - 9)), (-1) ** i * .4) for i in range(8)]
        continue
    a, n = k; kuat = 11 <= b <= 15; gerak = 4 <= b <= 7; tutup = b >= 16
    for j, m in enumerate(n[:3]): letak(basah, alas(m, 2.7 if b < 18 else 1.5), T0, .062 if not kuat else .05, (j - 1) * .5)
    letak(kering, bes(a - 12 if a > 44 else a, 1.9), T0, .26 if not kuat else 0)
    for q in range(8):   # petikan seperlapan yang lembut, bertambah padat
        if b < 1 and q % 2 or tutup and q % 2 or b == 18 and q: continue
        letak(basah, petik(n[(q * 3 + b) % 4] + 12, .7), T0 + q * .25, .05 + .012 * min(b, 6) * .4, .55 * np.sin(q * 1.7))
    for q, m in enumerate(LAGU.get(b, [])):
        if m: letak(basah, petik(m, 1.4), T0 + q * .5, .15 if not kuat else .17, .12 * (-1) ** q)
    if gerak or kuat:
        for q in range(4):
            if kuat or q % 2 == 0: letak(kering, TENDANG, T0 + q * .5, .62 if kuat else .36)
            if q % 2: letak(basah, TEPUK, T0 + q * .5, .20 if kuat else .10)
            letak(kering, HAT, T0 + q * .5 + .25, .15 if kuat else .08, .3)
            if kuat: letak(kering, HAT, T0 + q * .5 + .125, .05, -.3); letak(kering, HAT, T0 + q * .5 + .375, .05, -.3); letak(kering, bes(a if q % 2 else a - 12 if a > 44 else a, .42), T0 + q * .5, .34); letak(kering, bes(a, .3), T0 + q * .5 + .25, .24)
# Naik ke lava, dentum, dan desir setiap perpindahan kamera
def bising(s, lk): x = rng.normal(0, 1, int(s * SR)); return np.convolve(x, np.ones(lk) / lk, 'same') * lk ** .5
u = np.linspace(0, 1, int(1.9 * SR)); letak(basah, bising(1.9, 14)[:len(u)] * u ** 3 * np.minimum(1, (1 - u) * 24), 20.1, .13); t = T(1.6); letak(kering, np.sin(2 * np.pi * (32 * t + 16 * (1 - np.exp(-t * 8)))) * np.exp(-t * 2.6), 22, .75); letak(basah, bising(1.4, 5) * np.exp(-T(1.4) * 4.5), 22, .07)
letak(kering, np.sin(2 * np.pi * (30 * t + 10 * (1 - np.exp(-t * 8)))) * np.exp(-t * 3), 32, .4)
for w0, pn in ((1.85, 0), (5, 0), (7.85, 0), (9.85, 0), (11.85, -.3), (13.85, .3), (15.75, 0), (17.85, .3), (22.8, 0), (28, 0), (31.5, 0)): s = .95; w = np.linspace(0, 1, int(s * SR)); letak(basah, bising(s, 9)[:len(w)] * np.sin(np.pi * w ** .75) ** 3, w0 - .5, .04, pn)
def letup(a, z, s=.16): t = T(s); return np.sin(2 * np.pi * np.cumsum(a + (z - a) * np.minimum(1, t / (s * .5))) / SR) * np.exp(-t * 20) * np.minimum(1, t * 900)
for w0, a, z, v in [(.06, 260, 620, .3), (2.3, 500, 760, .1), (2.41, 560, 840, .1), (5.1, 380, 560, .1), (5.21, 420, 640, .1), *[(5.75 + i * .1, 700 + 90 * i, 900 + 90 * i, .09) for i in range(4)], *[(L - .84, 240, 600, .26) for L in (8, 10, 12, 14)], *[(L + .2, 520, 820, .1) for L in (8, 10, 12, 14)], (16.02, 330, 880, .3), (28.6, 520, 820, .12), (32, 260, 640, .3), *[(32.74 + i * .07, 520 + 60 * i, 700 + 70 * i, .1) for i in range(5)], (33.95, 480, 820, .14), *[(34.36 + i * .12, 420 + 60 * i, 700 + 80 * i, .13) for i in range(4)]]: letak(kering, letup(a, z), w0, v)
# Bunyi game sebenar: (adegan, saat klip bermula, nampak dari, nampak hingga)
simpan, dulu, semua = {}, {}, []
for n, m0, a, z in (('camp', 1.6, 1.9, 5), ('kuat', 7.4, 7.9, 9.6), ('panjat', 9.4, 9.9, 11.6), ('selam', 11.4, 11.9, 13.6), ('juru', 13.4, 13.9, 15.7), ('ambil', 17.3, 17.8, 21.7), ('lari', 22, 22.5, 23.5), ('lari2', 23.4, 23.5, 24.5), ('lari3', 24.4, 24.5, 25.5), ('lari', 22.3, 25.5, 27.8), ('lif', 27.3, 28, 31.6)):
    baharu = n in ('lari2', 'lari3'); asal = 0 if baharu else LAMA[n]['mula']
    semua += [(q - asal + m0, *lain) for q, *lain in json.loads(((D2 if baharu else D) / f'{n}.json').read_text()) if a <= q - asal + m0 < z]
for T1, n, v, r in sorted(semua):
    if n == 'disappear' or T1 - dulu.get(n, -9) < .12: continue
    dulu[n] = T1; key = (n, round(r, 2))
    if key not in simpan: simpan[key] = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(SINI / f'../../assets/sfx_{n}.ogg'), '-af', f'asetrate={int(44100 * r)},aresample={SR}', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
    letak(kering, simpan[key], T1, .30 * v)
# Ruang: gema pendek yang lembut
t = T(1.8); ir = np.stack([np.convolve(rng.normal(0, 1, len(t)), np.ones(6) / 6, 'same') * np.exp(-t * 3.6) for _ in (0, 1)], 1); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum(0)); n = 1 << int(np.ceil(np.log2(N + len(ir)))); gema = np.fft.irfft(np.fft.rfft(basah, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:N]
m = kering + basah + .30 * gema; e = np.ones(N); h = int(1.1 * SR); e[-h:] = np.cos(np.linspace(0, np.pi / 2, h)) ** 1.5; e[:480] = np.linspace(0, 1, 480); m = np.tanh(m * 1.15) * e[:, None]
with wave.open(KELUAR, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m / np.abs(m).max() * .85 * 32767).astype(np.int16).tobytes())
