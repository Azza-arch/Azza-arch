"""T13 sample: the match cut across the five worlds. The same run-and-jump was filmed in each world (shots.cjs hop1..hop5);
each piece runs landing to landing, so every cut falls on the frame the feet touch down, with the player in the same spot.
D4 and D5 are half pieces (landing → top of the jump → landing), so the cuts speed up. 120 BPM: a landing on every beat pair.
Usage: python3 t13.py <takes> <out.mp4>
"""
import sys, os, numpy as np, wave
from cuts import take, landings, apexes, snap, run

root, out = sys.argv[1], sys.argv[2]
pieces = []   # (mp4, t0, t1)
for w in range(1, 6):
    mp4, meta, lg = take(root, f'hop{w}')
    land, off = landings(lg); ap = apexes(lg)
    a, b = land[1], land[2]
    if w == 1: a = land[0] - 0.4   # run-up: the first jump, then the first cut
    if w == 4: b = next(t for t in ap if t > a)          # D4: landing → top
    if w == 5:
        a = next(t for t in ap if t > land[1]); b = land[3] + 0.9   # D5: top → landing, then runs on
    pieces.append((mp4, snap(a), snap(b)))
    print(f'D{w}', [round(x, 3) for x in (a, b)], 'screen at cut', [round(f['sx']) for f in lg if abs(f['tt'] / 1000 - a) < 0.009][:1])

args, parts = [], []
for i, (mp4, a, b) in enumerate(pieces):
    args += ['-ss', f'{a:.4f}', '-t', f'{b - a:.4f}', '-i', mp4]
    parts.append(f'[{i}:v]setpts=PTS-STARTPTS,fps=60[v{i}]')
fc = ';'.join(parts) + ';' + ''.join(f'[v{i}]' for i in range(len(pieces))) + f'concat=n={len(pieces)}:v=1:a=0[v]'
silent = out.replace('.mp4', '-v.mp4')
run([*args, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', silent])

# a plain beat so the timing can be judged: kick on the beats, a snare on every cut (the landings)
SR = 44100; dur = sum(b - a for _, a, b in pieces); N = int((dur + 0.5) * SR); x = np.zeros(N)
def hit(t, f0, d, g, noise=0):
    i = int(t * SR); n = int(d * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * f0 * tt * (1 - 0.5 * tt / d)) * np.exp(-tt / (d / 4)) if not noise else np.random.default_rng(1).normal(0, 1, n) * np.exp(-tt / (d / 5))
    x[i:i + n] += g * s[:N - i]
cuts = np.cumsum([b - a for _, a, b in pieces])[:-1]
for c in cuts: hit(c, 0, 0.18, 0.35, noise=1); hit(c, 70, 0.25, 0.8)
x = np.clip(x, -1, 1); wav = out.replace('.mp4', '.wav')
with wave.open(wav, 'w') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32000).astype(np.int16).tobytes())
run(['-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-shortest', out])
print(out, round(dur, 2), 's; cuts at', [round(c, 3) for c in cuts])
