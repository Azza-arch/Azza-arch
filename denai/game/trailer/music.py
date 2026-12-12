"""Original trailer music for "DENAI · Ekspedisi Berdua" (no samples, no licence needed): 124 BPM, C major.
The arrangement follows the trailer's bars (TRAILER-PLAN.md §2), so every cut can land on a beat:

  bar  0-1  hook (comedy)    light plucks, stops dead for the splash
  bar  2-3  hook (wow)       full beat drops in with the seesaw launch
  bar  4    card             drums + stab
  bar  5-7  genre            groove
  bar  8    card             fill
  bar  9-19 six mechanics    groove + lead, builds
  bar 20-22 dark cave        drums out: pad, soft arpeggio, low drone
  bar 23-26 chaos            bouncy groove back
  bar 27-28 climax           everything, high lead: the last levers…
  bar 29    the twist        everything stops dead: a rumble and a heartbeat (the Cacing Gergasi comes out)
  bar 30-33 boss             A minor, heavy drums and toms, driving bass; a big C major hit at bar 33 beat 2 (it flees)
  bar 34-35 reward           big chords, chimes
  bar 36-38 end card         final chord rings out

Usage: python3 music.py out.wav
"""
import sys, wave
import numpy as np
from scipy.signal import lfilter

SR = 44100
BPM = 124
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 39
DUR = BARS * BAR + 3.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def midi(n): return 440.0 * 2 ** ((n - 69) / 12)


def t_at(bar, beat=0.0): return bar * BAR + beat * BEAT


def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def env(n, a=0.005, d=0.2, s=0.0, r=0.05, hold=None):
    """ADSR over n samples; hold = sustain length in seconds (default: until release)."""
    t = np.arange(n) / SR
    e = np.ones(n)
    ai = max(1, int(a * SR))
    e[:ai] = np.linspace(0, 1, ai)
    dec = np.exp(-(t - a) / max(d, 1e-4)) * (1 - s) + s
    e[ai:] = dec[ai:]
    ri = int(r * SR)
    if ri and n > ri: e[-ri:] *= np.linspace(1, 0, ri)
    return e


def lowpass(x, fc):   # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)


# ── instruments ──
def kick(gain=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    s[:200] += rng.normal(0, 0.25, 200) * np.linspace(1, 0, 200)   # click
    return s * gain


def snare():
    n = int(0.25 * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    noise = noise - lowpass(noise, 1200)          # high-pass
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (noise * np.exp(-t * 16) * 0.55 + tone * 0.6)


def clap():
    n = int(0.3 * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n); noise = noise - lowpass(noise, 900)
    e = np.zeros(n)
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR); e[i:] += np.exp(-(t[: n - i]) * (60 if k < 2 else 13))
    return noise * e * 0.4


def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n); noise = noise - lowpass(noise, 6000)
    return noise * np.exp(-t * (14 if open_ else 70)) * 0.3


def sq(f, n, duty=0.5):
    ph = (np.arange(n) * f / SR) % 1.0
    return np.where(ph < duty, 1.0, -1.0)


def saw(f, n):
    ph = (np.arange(n) * f / SR) % 1.0
    return 2 * ph - 1


def tri(f, n):
    ph = (np.arange(n) * f / SR) % 1.0
    return 2 * np.abs(2 * ph - 1) - 1


def bass(note, beats, gain=0.5):
    n = int(beats * BEAT * SR * 0.92)
    f = midi(note)
    s = 0.6 * sq(f, n, 0.5) + 0.5 * np.sin(2 * np.pi * f * np.arange(n) / SR)
    s = lowpass(s, 700)
    return s * env(n, 0.004, 0.25, 0.55, 0.04) * gain


def pluck(note, beats, gain=0.3, bright=3200):
    n = int(min(beats * BEAT, 0.6) * SR)
    f = midi(note)
    s = 0.6 * saw(f, n) + 0.4 * sq(f * 1.003, n, 0.3)
    s = lowpass(s, bright)
    return s * env(n, 0.002, 0.12, 0.0, 0.02) * gain


def lead(note, beats, gain=0.22):
    n = int(beats * BEAT * SR * 0.95)
    t = np.arange(n) / SR
    f = midi(note) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 4 - 0.6, 0, 1))
    ph = np.cumsum(f) / SR % 1.0
    s = np.where(ph < 0.25, 1.0, -1.0) * 0.55 + (2 * np.abs(2 * ph - 1) - 1) * 0.45
    s = lowpass(s, 4200)
    return s * env(n, 0.006, 0.3, 0.7, 0.06) * gain


def pad(notes, beats, gain=0.09, bright=1800):
    n = int(beats * BEAT * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for nt in notes:
        for det in (-0.08, 0.0, 0.08):
            s += saw(midi(nt + det), n)
    s = lowpass(s / (3 * len(notes)), bright)
    e = np.minimum(1, t / 0.25) * np.minimum(1, (t[-1] - t) / 0.4 + 0.001)
    return s * e * gain * len(notes)


def bell(note, gain=0.25, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = midi(note)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return s * np.exp(-t * 2.8) * gain


def drone(note, secs, gain=0.12):
    n = int(secs * SR); t = np.arange(n) / SR; f = midi(note)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 1.5 * t + 0.5 * np.sin(2 * np.pi * 0.3 * t))
    e = np.minimum(1, t / 1.0) * np.minimum(1, (t[-1] - t) / 1.0 + 1e-3)
    return s * e * gain


def riser(secs, gain=0.18):
    n = int(secs * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    out = np.zeros(n); seg = int(0.05 * SR)
    for i in range(0, n, seg):   # rising high-pass sweep, segment by segment
        fc = 300 + 7000 * (i / n) ** 2
        chunk = noise[i:i + seg]; out[i:i + seg] = chunk - lowpass(chunk, fc)
    return out * (t / t[-1]) ** 2 * gain


def rumble(d, gain=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    x = lowpass(rng.normal(0, 1, n), 120) * 6
    return x * np.minimum(1, t / 0.15) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.exp(-t * 0.4) * gain


# ── harmony: C – G – Am – F (one chord per bar) ──
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
MEL = [  # (beat, midi, beats): a 4-bar hook in C major pentatonic
    (0, 76, 1), (1, 79, 0.5), (1.5, 76, 0.5), (2, 74, 1), (3, 72, 1),
    (4, 74, 1.5), (5.5, 76, 0.5), (6, 79, 2),
    (8, 81, 1), (9, 79, 0.5), (9.5, 76, 0.5), (10, 74, 1), (11, 76, 1),
    (12, 72, 1.5), (13.5, 74, 0.5), (14, 72, 2)]
STOP = t_at(1, 3.5)   # the splash: everything stops, half a beat of silence before bar 2
BOSS_PROG = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (40, [56, 59, 64])]   # Am – F – G – E
BOSS_MEL = [(0, 69, 0.5), (0.5, 72, 0.5), (1, 76, 1), (2, 74, 0.5), (2.5, 72, 0.5), (3, 71, 1),
            (4, 69, 0.5), (4.5, 72, 0.5), (5, 77, 1), (6, 76, 0.5), (6.5, 74, 0.5), (7, 72, 1),
            (8, 71, 0.5), (8.5, 74, 0.5), (9, 79, 1), (10, 77, 0.5), (10.5, 76, 0.5), (11, 74, 1),
            (12, 76, 0.5), (12.5, 75, 0.5), (13, 76, 1), (14, 80, 2)]
TWIST = t_at(29)      # the hard stop before the boss
WIN = t_at(33, 2)     # the boss flees: the big major hit


def drums(bar, style):
    for b in range(4):
        t = t_at(bar, b)
        if style in ('full', 'climax', 'chaos'):
            add(kick(), t, 0, 0.95)
            if b in (1, 3): add(snare(), t, 0.05, 0.55); add(clap(), t, -0.05, 0.5 if style == 'climax' else 0.35)
            add(hat(), t + BEAT / 2, 0.3, 0.8); add(hat(), t, -0.3, 0.45)
            if style == 'climax': add(hat(), t + BEAT / 4, 0.3, 0.3); add(hat(), t + 3 * BEAT / 4, -0.3, 0.3)
            if style == 'chaos' and b == 3: add(kick(), t + BEAT / 2, 0, 0.6)
        elif style == 'light':
            if b in (0, 2): add(kick(0.6), t)
            add(hat(), t + BEAT / 2, 0.3, 0.5)
        elif style == 'fill':
            add(kick(), t)
            for k in range(4 if b >= 2 else 2): add(snare(), t + k * BEAT / (4 if b >= 2 else 2), 0, 0.3 + 0.1 * b)
        elif style == 'card':
            if b == 0: add(kick(), t); add(clap(), t, 0, 0.6)
            add(hat(True), t + BEAT / 2, 0.2, 0.35)


def tom(f0=110, gain=0.6):
    n = int(0.35 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f0 * (1 + 0.6 * np.exp(-t * 18))) * t) * np.exp(-t * 9) * gain


def boss_bar(bar, last=False):
    k = bar - 30; root, ch = BOSS_PROG[k % 4]
    for b in range(4):
        t = t_at(bar, b)
        if last and t >= WIN: break
        add(kick(), t, 0, 1.0); add(kick(0.5), t + BEAT / 2, 0, 0.35)
        if b in (1, 3): add(snare(), t, 0.05, 0.7); add(clap(), t, -0.05, 0.45)
        for q in range(4): add(hat(), t + q * BEAT / 4, (-0.3, 0.3)[q % 2], 0.35 if q % 2 else 0.55)
        if b == 3 and k % 2 == 1: [add(tom(f, 0.55), t + i * BEAT / 4, (-0.4, -0.1, 0.2, 0.4)[i]) for i, f in enumerate([180, 150, 120, 95])]
    for q in range(8):
        t = t_at(bar, q / 2)
        if last and t >= WIN: break
        add(bass(root + (12 if q % 4 == 2 else 0), 0.5, 0.5), t, 0)
        if q % 2 == 1: add(pluck(ch[q % 3] + 12, 0.4, 0.16, 2600), t, (-0.5, 0.5)[q % 4 == 1])
    add(pad(ch, 2 if last else 4, 0.09, 1800), t_at(bar), 0)
    for (bt, n, ln) in BOSS_MEL:
        if k * 4 <= bt < k * 4 + 4 and t_at(bar, bt - k * 4) < (WIN if last else 1e9): add(lead(n, ln), t_at(bar, bt - k * 4), 0.1)


def harmony(bar, style, lead_on=False, octave=0):
    root, ch = PROG[bar % 4]
    if style == 'pluck':   # hook: plucky arps only
        for k in range(8):
            if t_at(bar, k / 2) >= STOP: break
            add(pluck(ch[k % 3] + 12, 0.5, 0.22), t_at(bar, k / 2), (-0.4, 0.4)[k % 2])
        return
    if style == 'cave':
        add(pad([n - 12 for n in ch] + [ch[0]], 4, 0.07, 900), t_at(bar), 0)
        for k in range(8): add(pluck(ch[(k * 2) % 3] + 24, 0.5, 0.06, 1800), t_at(bar, k / 2), (-0.6, 0.6)[k % 2])
        return
    for k in range(8):   # bass: root eighths with an octave bounce
        n = root + (12 if k % 4 == 3 else 0)
        add(bass(n, 0.5, 0.42 if style != 'climax' else 0.48), t_at(bar, k / 2), 0)
    add(pad(ch, 4, 0.08 if style != 'climax' else 0.11, 2200), t_at(bar), 0)
    for k in range(8):
        if k % 2 == 1 or style in ('climax', 'chaos'):
            add(pluck(ch[k % 3] + 12, 0.5, 0.12), t_at(bar, k / 2), (-0.5, 0.5)[k % 2])
    if lead_on:
        off = (bar % 4) * 4
        for (bt, n, ln) in MEL:
            if off <= bt < off + 4: add(lead(n + octave, ln), t_at(bar, bt - off), 0.1)


def build():
    for bar in range(BARS):
        if bar <= 1: drums(bar, 'light'); harmony(bar, 'pluck')
        elif bar <= 3: drums(bar, 'full'); harmony(bar, 'full', lead_on=True)
        elif bar == 4: drums(bar, 'card'); harmony(bar, 'full')
        elif bar <= 7: drums(bar, 'full'); harmony(bar, 'full')
        elif bar == 8: drums(bar, 'fill'); harmony(bar, 'full')
        elif bar <= 19: drums(bar, 'full'); harmony(bar, 'full', lead_on=bar >= 13)
        elif bar <= 22: harmony(bar, 'cave')
        elif bar <= 26: drums(bar, 'chaos'); harmony(bar, 'chaos', lead_on=bar >= 25)
        elif bar <= 28: drums(bar, 'climax'); harmony(bar, 'climax', lead_on=True, octave=12 if bar == 28 else 0)
        elif bar == 29:   # the twist: everything so far stops dead (the tails too), then a rumble and a heartbeat
            i0 = int(TWIST * SR); i1 = i0 + int(0.05 * SR)
            for ch_ in (L, R): ch_[i0:i1] *= np.linspace(1, 0, i1 - i0); ch_[i1:] = 0
            add(drone(28, BAR, 0.16), t_at(bar)); add(rumble(BAR), t_at(bar))
            for b in (0.5, 1.0, 2.5, 3.0): add(kick(0.7), t_at(bar, b), 0, 0.8)
            add(riser(BAR * 0.5, 0.14), t_at(bar, 2))
        elif bar <= 33: boss_bar(bar, last=bar == 33)
        elif bar <= 35:
            root, ch = PROG[bar % 4]
            add(pad(ch + [ch[0] + 12], 4, 0.12, 2600), t_at(bar)); add(bass(root, 4, 0.35), t_at(bar))
            add(kick(), t_at(bar)); add(hat(True), t_at(bar, 2), 0, 0.4)
            for k in range(4): add(bell(ch[k % 3] + 24, 0.12), t_at(bar, k), (-0.5, 0.5)[k % 2])
        elif bar == 36:   # end card: one big C chord, then it rings
            add(kick(1.1), t_at(bar)); add(clap(), t_at(bar), 0, 0.7); add(hat(True), t_at(bar), 0, 0.6)
            add(pad([48, 55, 60, 64, 67, 72], 12, 0.16, 2600), t_at(bar)); add(bass(36, 8, 0.4), t_at(bar))
            for k, n in enumerate([72, 76, 79, 84]): add(bell(n, 0.16, 4.0), t_at(bar, k * 0.5), (-0.4, 0.4)[k % 2])
    # the boss flees: a big C major hit that rings into the reward
    add(kick(1.1), WIN); add(clap(), WIN, 0, 0.8); add(pad([48, 55, 60, 64, 67, 72], 3.5, 0.15, 2800), WIN); add(bass(36, 2, 0.45), WIN)
    for k, n in enumerate([72, 76, 79, 84]): add(bell(n, 0.14, 2.0), WIN + k * BEAT / 4, (-0.4, 0.4)[k % 2])
    add(drone(36, 6 * BAR / 2, 0.10), t_at(20))           # cave drone
    add(riser(BAR), t_at(26))                             # into the climax
    add(riser(BAR, 0.12), t_at(7))                        # into the second card
    # the hard stop at the splash: silence the hook's tail
    i0, i1 = int(STOP * SR), int(t_at(2) * SR)
    L[i0:i1] *= np.linspace(1, 0, i1 - i0) ** 8; R[i0:i1] *= np.linspace(1, 0, i1 - i0) ** 8


def master():
    x = np.stack([L, R])
    x = np.tanh(x * 1.4) / np.tanh(1.4)                   # soft clip glue
    x /= np.max(np.abs(x)) / 0.89
    fade = int(2.5 * SR); x[:, -fade:] *= np.linspace(1, 0, fade)
    return x


if __name__ == '__main__':
    build()
    x = master()
    out = sys.argv[1] if len(sys.argv) > 1 else 'music.wav'
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x.T * 32767).astype('<i2').tobytes())
    print(f'{out}: {DUR:.1f} s, bar = {BAR:.4f} s')
