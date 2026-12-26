"""Muzik asli (disintesis, tiada lesen diperlukan) dan bunyi game pada saat ia berlaku. Guna: python3 bunyi.py b.json keluar.wav"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
SR = 44100; J = json.load(open(sys.argv[1])); BEAT = 60 / J['bpm']; N = int(J['panjang'] * SR); rng = np.random.default_rng(3); m = np.zeros(N)
def letak(x, t, v):
    i = int(t * SR)
    if 0 <= i < N: k = min(len(x), N - i); m[i:i + k] += x[:k] * v
def nada(n, s, jenis='petik'):
    f = 440 * 2 ** ((n - 69) / 12); t = np.arange(int(s * SR)) / SR
    if jenis == 'bes': return (np.sin(2 * np.pi * f * t) + .35 * np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 9)) * np.exp(-t * 4) * np.minimum(1, t * 400)
    return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * (6 + 3 * k)) for k in (1, 2, 3, 4)) * np.minimum(1, t * 500)
t = np.arange(int(.22 * SR)) / SR; TENDANG = np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 34)))) * np.exp(-t * 15)
t = np.arange(int(.16 * SR)) / SR; SNER = (rng.normal(0, .5, len(t)) + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 26)
t = np.arange(int(.05 * SR)) / SR; HAT = np.diff(rng.normal(0, .5, len(t) + 1)) * np.exp(-t * 90)
KORD = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]; LAGU = [76, 0, 72, 74, 76, 0, 79, 76, 74, 0, 72, 69, 72, 0, 74, 0]
J0 = J.get('jatuh', 0)   # sebelum ketuk ini: petikan sahaja, kemudian naik, senyap separuh ketuk, dan dram masuk
for b in range(int(J['panjang'] / BEAT) + 1):
    T = b * BEAT; bes, k = KORD[(b // 4) % 4]
    if b < J0:
        letak(nada(k[0], 1.6), T, .1) if b % 2 == 0 else None
        for q in range(4):
            if b < J0 - 1 or q < 2: letak(nada(k[(b * 4 + q) % 3] + 12, .25), T + q * BEAT / 4, .05 + .1 * b / J0)
        continue
    letak(TENDANG, T, .8)
    if b % 2: letak(SNER, T, .34)
    for q in (0, .5): letak(HAT, T + (q + .25) * BEAT, .16); letak(nada(bes - 12 + (12 if q else 0), .3, 'bes'), T + q * BEAT, .34)
    for q in range(4): letak(nada(k[(b * 4 + q) % 3] + 12, .25), T + q * BEAT / 4, .085)
    for q in (0, 1):
        n = LAGU[(b * 2 + q) % 16]
        if n: letak(nada(n, .4), T + q * BEAT / 2, .17)
if J0:   # desir naik ke saat jatuh, kemudian dentum
    n = int(min(4, J0) * BEAT * SR); u = np.linspace(0, 1, n); letak(np.convolve(rng.normal(0, 1, n), np.ones(6) / 6, 'same') * u ** 3 * (u < .93), J0 * BEAT - n / SR, .3); t = np.arange(int(1.1 * SR)) / SR; letak(np.sin(2 * np.pi * (34 * t + 14 * (1 - np.exp(-t * 9)))) * np.exp(-t * 3.4), J0 * BEAT, 1.0)
for T in J.get('sapu', []): u = np.linspace(0, 1, int(.3 * SR)); letak(np.convolve(rng.normal(0, 1, len(u)), np.ones(5) / 5, 'same') * np.sin(np.pi * u) ** 2, T - .15, .34)
m *= .55; A = Path(__file__).parent / '../assets'; simpan = {}; dulu = {}
for T, n, v, r in J['bunyi']:
    if n == 'disappear' or T - dulu.get(n, -9) < .09: continue   # percikan lava yang jauh berulang terlalu kerap
    dulu[n] = T; key = (n, round(r, 2))
    if key not in simpan: simpan[key] = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(A / f'sfx_{n}.ogg'), '-af', f'asetrate={int(44100 * r)},aresample={SR}', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
    letak(simpan[key], T, .8 * v)
f = int(.5 * SR); m[-f:] *= np.linspace(1, 0, f); m = np.tanh(m * 1.1); x = (m / np.abs(m).max() * .9 * 32767).astype(np.int16)
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
