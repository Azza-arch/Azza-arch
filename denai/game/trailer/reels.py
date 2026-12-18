"""Edits the four vertical reels of 22–26 Dec (denai/SKRIP-KLIP-21-27-DIS.md) from the takes of reels.cjs.
1080×1920, 60 fps: P1's screen (1080×960) above P2's. Cuts on movement, one freeze or one zoom per reel, the game's
own sounds put back where they happened, the trailer music (music.py) coming in just before the picture changes,
and the DENAI logo (cards.html "logo") as the only added picture at the end.

Usage: python3 reels.py <takes> <cards> <work> <out dir>   →  reel-1-tali.mp4 … reel-4-puncak.mp4
"""
import json, os, subprocess, sys, wave
import numpy as np

TAKES, CARDS, WORK, OUT = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
SFX_DIR = os.path.join(HERE, '..', 'assets', 'kenney', 'new-platformer-pack', 'Sounds')
FPS, SR = 60, 44100
BPM = 124; BAR = 4 * 60 / BPM
LOGO = 1.8
GAIN = {'bump': 0.35, 'jump': 0.8, 'gem': 0.9, 'coin': 0.9, 'magic': 0.9, 'select': 0.7, 'disappear': 0.8, 'hurt': 0.8, 'throw': 0.7}
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)

# A shot: take, start, end, each a number of seconds or (kind, name, offset) with kind 'mark' or 'sfx'.
#   freeze=(moment, seconds): hold the picture at a moment;  zoom=(moment, factor): P1's screen pushes in from then.
# music: the trailer music bar it starts from, and when it comes in (seconds into the reel).
REELS = {
    'reel-1-tali': dict(music=(9, None), music_in=('tali', ('mark', 'pull', -0.25)), shots=[
        dict(take='tali', a=('mark', 'try1', -0.1), b=('mark', 'bagus', 1.4), zoom=(('mark', 'pull', 0.3), 1.22)),
    ]),
    'reel-2-pintu': dict(music=(5, None), music_in=0.0, shots=[
        dict(take='pintu', a=('mark', 'run', -0.1), b=('mark', 'through', 1.3), freeze=(('sfx', 'bump', 0.12), 0.5)),
    ]),
    'reel-3-babak': dict(music=(9, None), music_in=0.0, shots=[
        dict(take='bahu', a=('mark', 'run', -0.05), b=('mark', 'jump2', 0.3)),
        dict(take='spring', a=('mark', 'walk', -0.05), b=('sfx', 'bump', 0.35)),
        dict(take='runtuh', a=('mark', 'walk', 0.0), b=('mark', 'across', 0.6)),
    ]),
    'reel-4-puncak': dict(music=(23, None), music_in=0.0, shots=[
        dict(take='kunci6', a=('mark', 'walk', -0.05), b=('mark', 'key', 0.3)),
        dict(take='tangga6', a=('mark', 'run', 0.2), b=('mark', 'top', 0.2)),
        dict(take='tikus6', a=('mark', 'fire', -0.15), b=('mark', 'fire', 1.1)),
        dict(take='pintu6', a=('mark', 'walk', 0.15), b=('mark', 'open', 0.9)),
    ]),
}


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode: print(' '.join(args)); print(r.stderr[-3000:]); raise SystemExit(1)


def meta(take): return json.load(open(os.path.join(TAKES, take, 'take.json')))


def when(take, a):
    if isinstance(a, (int, float)): return float(a)
    kind, name, off = a
    m = meta(take)
    if kind == 'mark': return m['marks'][name] / 1000 + off
    hits = sorted(s['t'] for p in m['sfx'].values() for s in p if s['n'] == name)
    return hits[0] / 1000 + off


def clip(take, page):
    out = os.path.join(TAKES, take, f'{page}.mp4')
    if not os.path.exists(out):
        run(['env', 'SIZE=1080:960', 'python3', os.path.join(HERE, 'clip.py'), TAKES, take, page])
    return out


def piece(take, t0, d, out, zoom=None):
    """[t0, t0+d] of a take: P1 over P2, a thin dark line between. zoom=(from, factor): P1's half pushes in."""
    za = ''
    if zoom:
        z0, f = zoom; z0 -= t0
        za = (f",zoompan=z='1+{f - 1:.3f}*min(1\\,max(0\\,(on/{FPS}-{z0:.3f})/0.9))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
              f":d=1:s=1080x960:fps={FPS}")
    fc = (f"[0:v]setpts=PTS-STARTPTS{za}[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]vstack=2,"
          f"drawbox=x=0:y=957:w=1080:h=6:color=0x1d2a22@1:t=fill,format=yuv420p[v]")
    run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t0:.4f}', '-i', clip(take, 'A'), '-ss', f'{t0:.4f}', '-i', clip(take, 'B'),
         '-filter_complex', fc, '-map', '[v]', '-frames:v', str(int(round(d * FPS))), '-r', str(FPS),
         '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', out])
    return out


def still(src, at_last, d, out):
    """Hold the last frame of src for d seconds."""
    run(['ffmpeg', '-loglevel', 'error', '-y', '-sseof', '-0.02', '-i', src, '-vf', f'tpad=stop_mode=clone:stop_duration={d:.3f},trim=duration={d:.3f},setpts=PTS-STARTPTS',
         '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-pix_fmt', 'yuv420p', out])
    return out


def logo(out):
    run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(CARDS, 'logo', '%05d.png'),
         '-t', f'{LOGO:.3f}', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', out])
    return out


# ── sound ──
def load_ogg(name, cache={}):
    if name not in cache:
        p = os.path.join(WORK, f'sfx_{name}.wav')
        run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(SFX_DIR, f'sfx_{name}.ogg'), '-ar', str(SR), '-ac', '1', p])
        with wave.open(p) as w: cache[name] = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
    return cache[name]


def read_wav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
        return x.reshape(-1, w.getnchannels()).T


def place(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i < 0 or i >= buf.shape[1]: return
    sig = sig[: buf.shape[1] - i] * gain
    buf[0, i:i + len(sig)] += sig * 0.7; buf[1, i:i + len(sig)] += sig * 0.7


def events(take, t0, t1):
    """The game's sounds in [t0, t1) from both screens, one per moment (both pages play a shared event)."""
    m = meta(take); out = []
    for e in sorted((s for p in m['sfx'].values() for s in p), key=lambda s: s['t']):
        t = e['t'] / 1000
        if not (t0 <= t < t1) or e['n'] not in GAIN: continue
        if any(o['n'] == e['n'] and abs(o['t'] - t) < 0.09 for o in out): continue
        out.append({'n': e['n'], 'v': e['v'], 't': t})
    return out


def build(name, R, music_wav):
    segs, timeline, t = [], [], 0.0
    for k, s in enumerate(R['shots']):
        a, b = when(s['take'], s['a']), when(s['take'], s['b'])
        base = os.path.join(WORK, f'{name}-{k}')
        if s.get('freeze'):
            fm, fd = s['freeze']; fm = when(s['take'], fm)
            p1 = piece(s['take'], a, fm - a, base + 'a.mp4')
            segs += [p1, still(p1, True, fd, base + 'f.mp4'), piece(s['take'], fm, b - fm, base + 'b.mp4')]
            timeline += [(t, s['take'], a, fm), (t + (fm - a) + fd, s['take'], fm, b)]
            t += (b - a) + fd
        else:
            z = s.get('zoom'); zoom = (when(s['take'], z[0]), z[1]) if z else None
            segs.append(piece(s['take'], a, b - a, base + '.mp4', zoom))
            timeline.append((t, s['take'], a, b)); t += b - a
    segs.append(logo(os.path.join(WORK, f'{name}-logo.mp4')))
    total = t + LOGO
    lst = os.path.join(WORK, f'{name}.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in segs))
    video = os.path.join(WORK, f'{name}-v.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video])
    # audio: music from its bar, coming in at music_in (fade 0.15 s), ending under the logo; the game's sounds on top
    n = int((total + 0.3) * SR); buf = np.zeros((2, n))
    mus = read_wav(music_wav); bar = R['music'][0]
    mi = R['music_in']
    if isinstance(mi, tuple):   # (take, anchor): in the reel's time
        tk, an = mi; at = when(tk, an); mi = next(t0 + (at - a) for t0, tk2, a, b in timeline if tk2 == tk and a <= at < b)
    s0 = int(bar * BAR * SR); seg = mus[:, s0:s0 + n - int(mi * SR)].copy()
    fi = int(0.15 * SR); seg[:, :fi] *= np.linspace(0, 1, fi)
    buf[:, int(mi * SR):int(mi * SR) + seg.shape[1]] += seg * 0.55
    for t0, tk, a, b in timeline:
        for e in events(tk, a, b): place(buf, load_ogg(e['n']), t0 + e['t'] - a, e['v'] * GAIN[e['n']] * 1.4)
    fo = int(1.0 * SR); buf[:, n - fo:] *= np.linspace(1, 0, fo)
    peak = np.max(np.abs(buf))
    if peak > 0.98: buf *= 0.98 / peak
    wav = os.path.join(WORK, f'{name}.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf.T * 32767).astype('<i2').tobytes())
    out = os.path.join(OUT, f'{name}.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', wav, '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out])
    print(out, f'{total:.2f} s')


if __name__ == '__main__':
    music = os.path.join(WORK, 'music.wav')
    if not os.path.exists(music): run(['python3', os.path.join(HERE, 'music.py'), music])
    for name in (sys.argv[5:] or REELS): build(name, REELS[name], music)
