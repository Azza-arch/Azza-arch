"""The solo trailer's cut (TRAILER-SOLO.md): 120 BPM, every cut on a beat, every shot placed by an anchor (a landing, a
take-off, a stomp, a game sound or a moment of the input script) so its action lands where the music wants it.
Words: the cards from render.cjs, straight over the footage (no boxes, no blur). Sound: music.py (written for this cut,
from cues.json) plus the game's own sounds put back where they happened.
Usage: python3 edit.py <takes> <cards> <work> <out.mp4>
"""
import json, os, sys, subprocess, wave
import numpy as np
from cuts import take as load_take, landings, apexes

TAKES, CARDS, WORK, OUT = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
SFX_DIR = os.path.join(HERE, '..', '..', 'assets', 'kenney', 'new-platformer-pack', 'Sounds')
FPS, SR, BEAT = 60, 44100, 0.5
B = lambda n: n * BEAT
os.makedirs(WORK, exist_ok=True)


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode: print(' '.join(args)[:2000]); print(r.stderr[-3000:]); raise SystemExit(1)


def fr(t): return int(round(t * FPS))


T = {}
def tk(name):
    if name not in T: T[name] = load_take(TAKES, name)
    return T[name]


def anchor(name, a):
    mp4, meta, lg = tk(name)
    if a[0] == 't': return a[1]
    if a[0] == 'sfx': return [s['t'] for s in meta['sfx']['A'] if s['n'] == a[1]][a[2] if len(a) > 2 else 0] / 1000
    if a[0] == 'drive': return min(lg, key=lambda f: abs(f['t'] - a[1]))['tt'] / 1000
    land, off = landings(lg)
    if a[0] == 'land': return land[a[1]]
    if a[0] == 'off': return off[a[1]]
    if a[0] == 'apex': return apexes(lg)[a[1]]
    if a[0] == 'stomp':   # the bounce off a foe: falling, then thrown up hard in the air
        for p, q in zip(lg, lg[1:]):
            if not q['ground'] and p['vy'] > 50 and q['vy'] < -450: return q['tt'] / 1000
    raise ValueError(a)


# ── the cut ── t, d in beats; at: where the anchor sits (s after the shot's start)
CUT = [
    dict(t=0, d=8, take='hook', a=('stomp',), at=B(4), card=('hook', 4), flash=[4]),
    dict(t=8, d=8, take='walk', a=('t', 0.35), at=0, card=('kssm', 9), drift=True),
    dict(t=16, d=2, take='lompat', a=('off', 0), at=0.30, card=('lompat', 16)),
    dict(t=18, d=2, take='tembak', a=('drive', 500), at=0.10, card=('tembak', 18)),
    dict(t=20, d=3, take='lonjak', a=('off', 0), at=0.18, card=('lonjak', 20)),
    dict(t=23, d=2, take='libas', a=('drive', 700), at=0.22, card=('libas', 23)),
    dict(t=25, d=2, take='pecut', a=('drive', 700), at=0.20, card=('pecut', 25), whip_out=True),
    dict(t=27, d=6, take='batu', a=('off', 0), at=0.75, whip=True),
    dict(t=33, d=2, take='salah', a=('land', 0), at=0.40),
    dict(t=35, d=7, take='jawab', a=('off', 0), at=1.05, card=('q', 35), card2=('jawab', 37), pushin=True),
    dict(t=42, d=12, kind='t13', card=('dunia', 45)),
    dict(t=54, d=2, take='bos1', a=('sfx', 'hurt'), at=B(2) - 0.12, card=('bos', 54), flash_end=True),
    dict(t=56, d=2, take='bos2', a=('sfx', 'hurt'), at=B(2) - 0.12, flash_end=True),
    dict(t=58, d=1, take='bos3', a=('sfx', 'hurt'), at=B(1) - 0.12, flash_end=True),
    dict(t=59, d=1, take='bos4', a=('sfx', 'hurt'), at=B(1) - 0.12, flash_end=True),
    dict(t=60, d=2, take='bos5', a=('sfx', 'hurt'), at=0.45),
    dict(t=62, d=4, take='rahsia', a=('land', 1), at=1.6),
    dict(t=66, d=10, take='akhir', a=('t', 0.3), at=0, card=('akhir', 66.5), whitein=True),
]
TOTAL = B(76)
cues = {'cuts': [B(c['t']) for c in CUT], 'beats': 76}


def enc(args, out, n):
    run(['ffmpeg', '-loglevel', 'error', '-y', *args, '-frames:v', str(n), '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', out])
    return out


def shot(i, c):
    mp4, meta, lg = tk(c['take'])
    d = B(c['d']); n = fr(d)
    s0 = anchor(c['take'], c['a']) - c['at']; c['src_in'] = s0
    vf = []
    pre = f'tpad=start_duration={-s0:.4f}:start_mode=clone,' if s0 < 0 else ''
    vf.append(pre + 'setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4')
    if c.get('pushin'):   # T12: the last 0.45 s push in on the gate (right of frame), into the white flash
        p0 = d - 0.45
        n0 = fr(p0); z = f"if(gte(in\\,{n0})\\,1+1.6*pow((in-{n0})/{fr(0.45)}\\,2)\\,1)"   # zoompan: the player's spot stays put
        vf.append(f"zoompan=z='{z}':x='iw*0.46*(1-1/zoom)':y='ih*0.66*(1-1/zoom)':d=1:s=1920x1080:fps={FPS}")
    if c.get('whip_out'):   # T8: whip pan out of the dash: a hard horizontal smear over the last 4 frames...
        vf.append(f"avgblur=sizeX=90:sizeY=1:enable='gte(t\\,{d - 4 / FPS:.4f})'")
    if c.get('whip'):       # ...and into the stones over the first 4, so the cut hides inside the blur
        vf.append(f"avgblur=sizeX=90:sizeY=1:enable='lt(t\\,{4 / FPS:.4f})'")
    if c.get('whitein'): vf.append('fade=in:st=0:d=0.22:color=white')            # T17: out of white into the end
    if c['take'] == 'rahsia': vf.append(f'fade=out:st={d - 0.2:.3f}:d=0.2:color=white')   # the gem's sparkle goes white
    out = os.path.join(WORK, f'seg{i:02d}.mp4')
    return enc(['-ss', f'{max(s0, 0):.4f}', '-i', mp4, '-vf', ','.join(vf)], out, n)


def t13(i, c):
    """The match cut (t13.py): D1 from half a second before its landing, landing to landing in D2 and D3, D4 landing →
    top of the jump, D5 top → landing, then it runs on and the camera tilts up (T14)."""
    parts = []
    for w in range(1, 6):
        mp4, meta, lg = tk(f'hop{w}'); land, off = landings(lg); ap = apexes(lg)
        a, b = land[1], land[2]
        if w == 4: a, b = land[1], next(t for t in ap if t > land[1])
        if w == 5: a = next(t for t in ap if t > land[1]); b = None
        parts.append([mp4, a, b])
    # D1 gets the run-up and its own landing: piece 1 is [land2 - 1.5, land2] of hop1 so the first cut is a landing at B(45)
    mp4, meta, lg = tk('hop1'); land, _ = landings(lg); parts[0] = [mp4, land[2] - 1.5, land[2]]
    mp4, meta, lg = tk('hop2'); land, _ = landings(lg); parts[1] = [mp4, land[1], land[2]]
    used = sum(b - a for _, a, b in parts[:-1]); parts[-1][2] = parts[-1][1] + (B(c['d']) - used)
    c['pieces'] = [(a, b) for _, a, b in parts]
    args, fc = [], []
    for k, (mp4, a, b) in enumerate(parts):
        args += ['-ss', f'{a:.4f}', '-i', mp4]
        fc.append(f'[{k}:v]trim=end_frame={fr(b - a)},setpts=PTS-STARTPTS[p{k}]')
    tilt0 = B(c['d']) - 0.35   # T14: the camera tilts up off the last world, into the sky
    fc.append(''.join(f'[p{k}]' for k in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=0,split[a][b]")
    # the sky above the frame: its top row stretched up, so the tilt never shows an edge or stretches the picture
    fc.append(f"[a]crop=1920:2:0:0,scale=1920:1080[sky];[sky][b]vstack,crop=1920:1080:0:'1080-1080*pow(max(0\\,t-{tilt0:.3f})/0.35\\,2)',"
              f"avgblur=sizeX=1:sizeY=40:enable='gte(t\\,{tilt0 + 0.08:.3f})'[v]")
    out = os.path.join(WORK, f'seg{i:02d}.mp4')
    cues['t13'] = [B(c['t']) + sum(b - a for a, b in c['pieces'][:k + 1]) for k in range(4)]
    return enc([*args, '-filter_complex', ';'.join(fc), '-map', '[v]'], out, fr(B(c['d'])))


segs = [t13(i, c) if c.get('kind') == 't13' else shot(i, c) for i, c in enumerate(CUT)]
lst = os.path.join(WORK, 'segs.txt'); open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
body = os.path.join(WORK, 'body.mp4')
run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', body])

# ── words and flashes over the whole cut ──
ins, fc, last = ['-i', body], [], '0:v'
k = 1
for c in CUT:
    for key in ('card', 'card2'):
        if not c.get(key): continue
        name, at = c[key]; t0 = B(at)
        end = B(c['t'] + c['d']) if key == 'card' or True else None
        if name in ('lompat', 'tembak', 'lonjak', 'libas', 'pecut', 'jawab', 'dunia', 'bos', 'q'): end = B(c['t'] + c['d'])
        if name == 'bos': end = B(62)
        if name == 'dunia': end = B(54) - 0.35
        if name == 'jawab': end = B(c['t'] + c['d']) - 0.45
        if name == 'q': end = B(c['t'] + c['d']) - 0.45
        ins += ['-framerate', str(FPS), '-i', os.path.join(CARDS, name, '%05d.png')]
        x = f"'-90*(t-{t0:.3f})'" if c.get('drift') else '0'   # in the world: drifts left as the camera follows the player
        fc.append(f"[{k}:v]format=rgba,tpad=stop_mode=clone:stop_duration=20,setpts=PTS-STARTPTS+{t0:.4f}/TB[c{k}];"
                  f"[{last}][c{k}]overlay=x={x}:y=0:enable='between(t\\,{t0:.4f}\\,{end:.4f})'[o{k}]")
        last = f'o{k}'; k += 1
# white flashes: the stomp, the push into T13, each boss hit; a white dissolve into the end
fl = [B(4)] + [B(42)] + [B(c['t'] + c['d']) for c in CUT if c.get('flash_end')]
flash = '+'.join(f"between(t\\,{t - 1 / FPS:.4f}\\,{t + 2 / FPS:.4f})" for t in fl)
fc.append(f"[{last}]drawbox=x=0:y=0:w=iw:h=ih:color=white@1:t=fill:enable='{flash}'[v]")
video = os.path.join(WORK, 'video.mp4')
run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-frames:v', str(fr(TOTAL)), '-r', str(FPS),
     '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', video])

# ── sound: the music (written to the cues), then the game's sounds where they happened ──
json.dump(cues, open(os.path.join(WORK, 'cues.json'), 'w'))
mus = os.path.join(WORK, 'music.wav')
run(['python3', os.path.join(HERE, 'music.py'), os.path.join(WORK, 'cues.json'), mus])
def read_wav(p):
    with wave.open(p) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768; return x.reshape(-1, w.getnchannels()).T
OGG = {}
def ogg(n):
    if n not in OGG:
        p = os.path.join(WORK, f'sfx_{n}.wav'); run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(SFX_DIR, f'sfx_{n}.ogg'), '-ar', str(SR), '-ac', '1', p])
        OGG[n] = read_wav(p)[0]
    return OGG[n]
def place(buf, sig, t, g):
    i = int(t * SR)
    if 0 <= i < buf.shape[1]: s = sig[: buf.shape[1] - i] * g; buf[:, i:i + len(s)] += s
music = read_wav(mus); N = int((TOTAL + 0.2) * SR); buf = np.zeros((2, N)); m = min(N, music.shape[1]); buf[:, :m] = music[:, :m] * 0.8
GAIN = {'jump': 0.55, 'gem': 0.8, 'coin': 0.8, 'magic': 0.8, 'bump': 0.5, 'hurt': 0.7, 'throw': 0.45, 'disappear': 0.5, 'select': 0.5}
for c in CUT:
    if c.get('kind') == 't13' or 'src_in' not in c: continue
    if c['take'] == 'rahsia': pass
    for e in tk(c['take'])[1]['sfx']['A']:
        ts = e['t'] / 1000 - c['src_in']
        if 0 <= ts < B(c['d']) - 0.03 and e['n'] in GAIN: place(buf, ogg(e['n']), B(c['t']) + ts, e['v'] * GAIN[e['n']] * 1.4)
fade = int(1.2 * SR); buf[:, -fade:] *= np.linspace(1, 0, fade)
pk = np.max(np.abs(buf)); buf *= 0.95 / pk if pk > 0.95 else 1
wav = os.path.join(WORK, 'mix.wav')
with wave.open(wav, 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf.T * 32767).astype('<i2').tobytes())
run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', OUT])
print(OUT, f'{TOTAL:.1f} s')
