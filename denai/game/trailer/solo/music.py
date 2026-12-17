"""Original music for the DENAI solo trailer (synthesised here: no samples, no licence needed). 120 BPM, C major, written
to the cut (cues.json from edit.py: the cut times and the match-cut landings), so the hits land on the pictures:
  b0-8   hook: the beat from the first frame; chord stabs on the two words (b4, b5)
  b8-16  calm: drums out, pad and a soft arpeggio; a snare roll builds back in
  b16-27 the five verbs: full groove and the lead; a crash on every cut
  b27-35 the maths: half-time, plucks; b35-42 the answer: bells; a roll and a riser into the match cut
  b42-54 five worlds: double-time hats, a snare + crash on every landing cut
  b54-62 the bosses: A minor, toms, heavy bass, a crash on every hit
  b62-66 dead stop: silence (the secret gem), a swell into
  b66-76 the end: a big C major chord and bells, ringing out
Usage: python3 music.py cues.json out.wav
"""
import json, sys, wave
import numpy as np
from scipy.signal import lfilter, butter

cues = json.load(open(sys.argv[1])); OUTP = sys.argv[2]
SR, BEAT = 44100, 0.5
NB = cues.get('beats', 76); DUR = NB * BEAT + 2.5; N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(11)
tb = lambda b: b * BEAT
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    s = sig[: N - i] * g; L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan)); R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))
def env(n, a=0.004, d=0.2, s=0.0, r=0.03):
    t = np.arange(n) / SR; e = np.exp(-np.maximum(t - a, 0) / max(d, 1e-4)) * (1 - s) + s; ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    ri = int(r * SR); e[-ri:] *= np.linspace(1, 0, ri); return e
def lp(x, f): b, a = butter(2, min(f, SR / 2 - 100) / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def saw(f, n): t = np.arange(n) / SR; return 2 * ((t * f) % 1) - 1
def sq(f, n, duty=0.5): t = np.arange(n) / SR; return np.where((t * f) % 1 < duty, 1.0, -1.0)

def kick(g=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 50 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g
def snare(g=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (hp(rng.normal(0, 1, n), 1500) * np.exp(-t * 18) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5) * g
def clap(g=1.0):
    n = int(0.2 * SR); t = np.arange(n) / SR; x = hp(rng.normal(0, 1, n), 1000); e = np.exp(-t * 22)
    for k in (0.0, 0.012, 0.024): e += np.exp(-np.maximum(t - k, 0) * 80) * (t >= k) * 0.4
    return x * e * 0.5 * g
def hat(g=1.0, open_=False):
    n = int((0.25 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.normal(0, 1, n), 7000) * np.exp(-t * (10 if open_ else 70)) * 0.35 * g
def crash(g=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR; return hp(rng.normal(0, 1, n), 4000) * np.exp(-t * 2.2) * 0.45 * g
def tom(f0=110, g=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.6 * np.exp(-t * 25))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * g
def boom(g=1.0):
    n = int(1.8 * SR); t = np.arange(n) / SR; f = 38 + 60 * np.exp(-t * 6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + lp(rng.normal(0, 1, n), 300) * np.exp(-t * 4) * 0.5) * g
def riser(d, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); out = np.zeros(n); seg = int(0.01 * SR)
    for i in range(0, n, seg):
        fc = 400 + 7000 * (i / n) ** 2; b, a = butter(2, [fc * 0.7 / (SR / 2), min(fc * 1.4, SR / 2 - 200) / (SR / 2)], 'band'); out[i:i + seg] = lfilter(b, a, x[i:i + seg])
    return out * (t / d) ** 2 * 0.6 * g
def bass(note, d, g=1.0, dist=False):
    n = int(d * SR); x = saw(midi(note), n) * 0.6 + sq(midi(note - 12), n) * 0.4
    x = lp(x, 900 if not dist else 1400) * env(n, 0.005, d * 0.8, 0.6, 0.03)
    if dist: x = np.tanh(x * 2.5) * 0.6
    return x * 0.45 * g
def lead(note, d, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = midi(note) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * (t > 0.12))
    ph = np.cumsum(f) / SR; x = np.where(ph % 1 < 0.25, 1.0, -1.0) * 0.5 + np.sin(2 * np.pi * ph) * 0.5
    return lp(x, 3500) * env(n, 0.01, 0.3, 0.55, 0.05) * 0.22 * g
def pluck(note, g=1.0):
    n = int(0.45 * SR); x = sq(midi(note), n, 0.3); return lp(x, 2500) * env(n, 0.002, 0.12, 0.0, 0.02) * 0.18 * g
def bell(note, g=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR; f = midi(note)
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for a, m, k in ((1, 1, 2.2), (0.5, 2.76, 4), (0.25, 5.4, 7)))
    return x * 0.18 * g
def pad(notes, d, g=1.0, cut=2200):
    n = int(d * SR); x = sum(saw(midi(m) * (1 + dt), n) for m in notes for dt in (-0.004, 0.004))
    return lp(x, cut) * env(n, 0.25, 10, 1.0, 0.4) * 0.05 * g
def stab(notes, g=1.0):
    n = int(0.5 * SR); x = sum(saw(midi(m), n) + sq(midi(m) * 1.002, n) for m in notes); return lp(x, 4000) * env(n, 0.003, 0.18, 0.0, 0.05) * 0.09 * g

# chords by bar (4 beats): C G Am F; boss: Am F G E
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
BOSS = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67]), (40, [56, 59, 64])]
def chord(b, boss=False): P = BOSS if boss else PROG; return P[int(b // 4) % 4]
HOOK = [72, 74, 76, 79, 76, 74, 72, 67]   # the lead's phrase (8 eighths) over a bar
def groove(b0, b1, half=False, hats=1, boss=False, dist=False):
    for b in np.arange(b0, b1, 0.5):
        t = tb(b); on = abs(b - round(b)) < 1e-6; root, ch = chord(b, boss)
        if on and (not half or int(b) % 2 == 0): add(kick(), t, 0.9)
        if on and int(b) % 2 == 1: add(clap() if half else snare(), t, 0.7)
        if hats: add(hat(), t, 0.6 * hats, pan=0.3)
        if hats == 2: add(hat(), t + 0.125, 0.45, pan=-0.3)
        add(bass(root + (12 if (not on and not half) else 0), 0.24, 0.9, dist), t)
        if boss and not on: add(tom(98 if int(b * 2) % 4 == 1 else 82, 0.7), t, pan=-0.2)
def melody(b0, b1, oct_=0, g=1.0):
    for k, b in enumerate(np.arange(b0, b1, 0.5)):
        root, ch = chord(b); note = HOOK[k % 8] + oct_
        if note % 12 not in [c % 12 for c in ch] and k % 2 == 0: note = min(ch, key=lambda c: abs((c + 12) - note)) + 12 + oct_
        add(lead(note, 0.28, g), tb(b), pan=0.15)

# hook
groove(0, 8); melody(0, 4, 0, 0.8); add(crash(), 0, 0.8)
for b, ch in ((4, [60, 64, 67, 72]), (5, [62, 67, 71, 74])): add(stab(ch), tb(b), 1.3); add(crash(0.7), tb(b))
melody(6, 8, 0, 0.8)
# calm
for bar in range(2, 4):
    root, ch = chord(bar * 4); add(pad(ch + [root + 12], 2.1, 1.0, 1500), tb(bar * 4))
    for k in range(8): add(pluck(ch[k % 3] + 12 * (k // 3 % 2), 0.8), tb(bar * 4 + k * 0.5), pan=(-0.3 if k % 2 else 0.3))
for k in range(16): add(snare(0.15 + 0.5 * k / 16), tb(14 + k * 0.125))
add(riser(1.0, 0.8), tb(14))
# verbs
groove(16, 27, hats=2); melody(16, 27, 0); add(crash(), tb(16))
for b in (18, 20, 23, 25): add(crash(0.55), tb(b)); add(kick(), tb(b), 0.4)
add(riser(0.55, 1.0), tb(27) - 0.55)
# maths
groove(27, 42, half=True)
for b in np.arange(27, 42, 0.5):
    root, ch = chord(b); add(pluck(ch[int(b * 2) % 3] + 12, 0.9), tb(b), pan=(0.35 if int(b * 2) % 2 else -0.35))
for k, b in enumerate(np.arange(35, 40, 1.0)): add(bell([76, 79, 81, 79, 84][k]), tb(b), 0.8)
for k in range(16): add(snare(0.2 + 0.6 * k / 16), tb(40 + k * 0.125))
add(riser(1.0, 1.0), tb(41))
# five worlds
add(crash(1.0), tb(42)); add(boom(0.6), tb(42))
groove(42, 54, hats=2); melody(42, 54, 12, 0.85)
for t in cues.get('t13', []): add(snare(0.9), t); add(crash(0.6), t)
add(riser(0.35, 0.8), tb(54) - 0.35)
# bosses
add(boom(1.0), tb(54)); add(crash(1.0), tb(54))
groove(54, 62, boss=True, dist=True, hats=1)
for b in (56, 58, 59, 60): add(crash(0.8), tb(b)); add(boom(0.35), tb(b))
for b in np.arange(54, 62, 1.0): root, ch = chord(b, True); add(stab([c + 12 for c in ch], 0.5), tb(b))
# dead stop at b62 (the secret gem): silence, then a swell
add(pad([60, 64, 67, 72], 1.6, 0.8, 1200) * np.linspace(0, 1, int(1.6 * SR)), tb(64.8))
# the end
add(boom(0.5), tb(66)); add(crash(0.8), tb(66))
add(pad([48, 60, 64, 67, 72, 76], 5.5, 1.6, 2600), tb(66))
for k, (b, n) in enumerate([(66, 72), (67, 76), (68, 79), (69, 84), (71, 79), (72, 84)]): add(bell(n, 0.9), tb(b))
add(bass(36, 4.0, 0.8), tb(66))

x = np.vstack([L, R]); x = np.tanh(x * 1.1) * 0.9; x /= max(1e-6, np.max(np.abs(x))) / 0.92
with wave.open(OUTP, 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes())
print(OUTP, f'{DUR:.1f} s')
