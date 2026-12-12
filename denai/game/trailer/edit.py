"""Cuts the trailer from the takes (scenes.cjs → clip.py), the cards (render-cards.cjs) and the music (music.py).
Every cut lands on a bar of the 124 BPM track. Each shot is placed by an anchor (a moment marked in the take, or one
of the game's own sounds) at a given time, so the action hits the beat. The game's sounds are put back where they
happened; the edit adds only a splash, card whooshes and the star chimes.

Usage: python3 edit.py <takes> <cards> <work> <out dir>
Writes trailer-16x9.mp4 (about 76 s) and trailer-9x16.mp4 (about 33 s).
"""
import json, os, subprocess, sys, wave
import numpy as np

TAKES, CARDS, WORK, OUT = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.environ.get('FONT', os.path.join(WORK, '..', 'fonts', 'baloo2-800.ttf'))
SFX_DIR = os.path.join(HERE, '..', 'assets', 'kenney', 'new-platformer-pack', 'Sounds')
FPS, SR = 60, 44100
BPM = 124; BEAT = 60 / BPM; BAR = 4 * BEAT
b = lambda bars, beats=0: bars * BAR + beats * BEAT
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode: print(' '.join(args)); print(r.stderr[-3000:]); raise SystemExit(1)


def meta(take): return json.load(open(os.path.join(TAKES, take, 'take.json')))


def anchor_time(take, a):
    """('mark', name) or ('sfx', name, nth) → seconds in the take."""
    m = meta(take)
    if a[0] == 'mark': return m['marks'][a[1]] / 1000
    hits = [s['t'] for s in m['sfx']['A'] if s['n'] == a[1]]
    return hits[a[2] if len(a) > 2 else 0] / 1000


def clip(take, page='A'):
    out = os.path.join(TAKES, take, f'{page}.mp4')
    if not os.path.exists(out): run(['python3', os.path.join(HERE, 'clip.py'), TAKES, take, page])
    return out


# ── the cut: (start, length, kind, …) ──
# shot: take, anchor, where the anchor lands (seconds after the shot's start), caption.
# The journey (bars 9-23) runs through the six levels in order, the way the players meet them: the whole island, in
# through door 1, then each level hands over to the next with a whip pan (the world slides left: the expedition moves
# right), and a route badge at the top left fills in stop by stop. Into the dark cave: a dip to black.
#   enter='whip'   whip pan from the shot before (overlaps WHIP s each side of the cut)
#   fadein/fadeout dip through black; speed: footage played faster (the capture is slow motion, so it stays smooth)
#   badge: a route badge (cards r0…r6) at the shot's start
WHIP = 0.17
CUT = [
    dict(t=b(0), d=b(2), kind='shot', take='air', anchor=('sfx', 'disappear'), at=b(1, 3.5) - b(0)),
    dict(t=b(2), d=b(2), kind='shot', take='jungkat', anchor=('sfx', 'jump'), at=0.12, flash=True),
    dict(t=b(4), d=b(1), kind='card', card='pemain', take='pulau', src=('mark', 'walk'), off=0.2),
    dict(t=b(5), d=b(3), kind='split', take='pintu', anchor=('mark', 'on'), at=1.3, caption='Setiap orang guna peranti sendiri'),
    dict(t=b(8), d=b(1), kind='card', card='seorang', take='pintu', src=('mark', 'go'), off=0.8),
    dict(t=b(9), d=b(1.5), kind='shot', take='dunia', anchor=('mark', 'push'), at=0.4, speed=1.15, badge='r0', fadeout=0.2),
    dict(t=b(10.5), d=b(2), kind='shot', take='serentak', anchor=('mark', 'walk'), at=0.45, caption='Pijak butang', badge='r1', fadein=0.22),
    dict(t=b(12.5), d=b(2), kind='shot', take='bahu', anchor=('mark', 'jump1'), at=0.4, caption='Naik bahu', badge='r2', enter='whip'),
    dict(t=b(14.5), d=b(2), kind='shot', take='jungkat2', anchor=('mark', 'land'), at=1.0, caption='Terpelanting', badge='r3', enter='whip'),
    dict(t=b(16.5), d=b(2), kind='shot', take='tuas', anchor=('mark', 'pull'), at=0.55, caption='Tarik serentak', badge='r4', enter='whip', fadeout=0.28),
    dict(t=b(18.5), d=b(1.5), kind='shot', take='gua', anchor=('mark', 'take'), at=0.9, caption='Bawa tanglung', badge='r5', fadein=0.3),
    dict(t=b(20), d=b(3), kind='shot', take='gua', anchor=('mark', 'hop'), at=0.3),
    dict(t=b(23), d=b(2), kind='shot', take='kacau', anchor=('mark', 'off'), at=1.1),
    dict(t=b(25), d=b(1), kind='card', card='kacau', take='kacau', src=('mark', 'jom'), off=0.0),
    dict(t=b(26), d=b(1), kind='shot', take='siput', anchor=('mark', 'fire'), at=0.25, caption='Tembak!'),
    dict(t=b(27), d=b(1.5), kind='shot', take='kotak', anchor=('mark', 'push'), at=0.25, caption='Tolak berdua', badge='r6', enter='whip'),
    # the twist: the last levers (bar 29: the music stops dead), the ground shakes, the title lands on bar 30
    dict(t=b(28.5), d=b(2.5), kind='shot', take='bangun', anchor=('sfx', 'hurt'), at=b(1.5)),   # its roar (the title) on bar 30
    dict(t=b(31), d=b(2), kind='shot', take='batu', anchor=('mark', 'pull'), at=0.2, caption='Jatuhkan batu, kemudian tembak!'),
    dict(t=b(33), d=b(1), kind='shot', take='lari', anchor=('sfx', 'magic'), at=b(0.5)),   # it flees on the big major hit
    dict(t=b(34), d=b(1), kind='shot', take='lari', anchor=('mark', 'flag'), at=0.45),
    dict(t=b(35), d=b(1), kind='shot', take='lari', anchor=('mark', 'results'), at=0.2),
    dict(t=b(36), d=b(3) + 1.0, kind='card', card='end', take='pulau', src=('mark', 'walk'), off=0.0, end=True),
]
TOTAL = CUT[-1]['t'] + CUT[-1]['d']
for k, s in enumerate(CUT):   # handles: extra footage either side of a whip
    s['hin'] = WHIP if s.get('enter') == 'whip' else 0.0
    s['hout'] = WHIP if k + 1 < len(CUT) and CUT[k + 1].get('enter') == 'whip' else 0.0


def caption_filter(text, d, off=0.0):
    t = text.replace(':', r'\:').replace("'", r"\'")
    tt = f'(t-{off:.4f})'
    return (f"drawtext=fontfile='{FONT}':text='{t}':fontsize=66:fontcolor=white:box=1:boxcolor=0x233B2C@0.86:boxborderw=26:"
            f"x=(w-tw)/2:y=h-170+18*max(0\\,1-{tt}/0.18):alpha='max(0\\,min(1\\,{tt}/0.14)*min(1\\,({d:.3f}-{tt})/0.12))':"
            f"enable='between(t\\,{off:.4f}\\,{off + d:.4f})'")


def frames(d): return int(round(d * FPS))


def seg_shot(i, s):
    """The shot with its handles: covers [t - hin, t + d + hout] of the trailer."""
    src = clip(s['take'])
    sp = s.get('speed', 1.0)
    a = anchor_time(s['take'], s['anchor'])
    sin = a - s['at'] * sp           # source time at the shot's start (t)
    s['src_in'] = sin
    hin, hout = s['hin'], s['hout']
    ext = s['d'] + hin + hout
    s0 = sin - hin * sp
    vf = []
    pre = ''
    if s0 < 0: pre = f'tpad=start_duration={-s0:.4f}:start_mode=clone,'; s0_ss = 0
    else: s0_ss = s0
    vf.append(pre + 'setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=3')   # never short (the cut is exact)
    if sp != 1.0: vf.append(f'setpts=PTS/{sp},fps={FPS}')
    if s.get('zoom'):   # (scale, centre x 0-1, centre y 0-1): a closer framing of the same footage
        z, cx, cy = s['zoom']; w, h = int(1920 / z) // 2 * 2, int(1080 / z) // 2 * 2
        x = min(max(0, int(cx * 1920 - w / 2)), 1920 - w); y = min(max(0, int(cy * 1080 - h / 2)), 1080 - h)
        vf.append(f'crop={w}:{h}:{x}:{y},scale=1920:1080:flags=lanczos')
    if s.get('flash'): vf.append(f'fade=in:st={hin:.4f}:d=0.16:color=white')
    if s.get('fadein'): vf.append(f"fade=in:st={hin:.4f}:d={s['fadein']:.3f}")
    if s.get('fadeout'): vf.append(f"fade=out:st={hin + s['d'] - s['fadeout']:.4f}:d={s['fadeout']:.3f}")
    if s.get('caption'):   # not on screen while a whip is moving: in after it, gone before the next
        c0 = hin + (WHIP + 0.04 if hin else 0)
        vf.append(caption_filter(s['caption'], hin + s['d'] - hout - (0.1 if hout else 0) - c0, c0))
    out = os.path.join(WORK, f'seg{i:02d}.mp4')
    args = ['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{s0_ss:.4f}', '-i', src]
    if s.get('badge'):
        args += ['-framerate', str(FPS), '-i', os.path.join(CARDS, s['badge'], '%05d.png'),
                 '-filter_complex', f"[0:v]{','.join(vf)}[v0];[1:v]format=rgba,setpts=PTS-STARTPTS+{hin + 0.12:.4f}/TB[bd];[v0][bd]overlay=0:0:eof_action=pass[v]", '-map', '[v]']
    else:
        args += ['-vf', ','.join(vf)]
    run(args + ['-frames:v', str(frames(ext)), '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', out])
    return out


def cut_piece(src, t0, d, out):
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-vf', f'trim=start_frame={frames(t0)}:end_frame={frames(t0) + frames(d)},setpts=PTS-STARTPTS',
         '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', out])
    return out


def whip(a_src, a_t0, b_src, out):
    """Whip pan: the outgoing shot slides off to the left as the incoming one slides in, eased, with motion blur
    (drawn at 480 fps, then 8 frames blended into each 60 fps frame)."""
    T2 = 2 * WHIP; n = frames(T2)
    fa, fb = frames(a_t0), 0
    fc = (f"[0:v]trim=start_frame={fa}:end_frame={fa + n},setpts=PTS-STARTPTS,fps=480[a];"
          f"[1:v]trim=start_frame={fb}:end_frame={fb + n},setpts=PTS-STARTPTS,fps=480[b];"
          f"[a][b]hstack,crop=1920:1080:x='1920*(0.5-0.5*cos(PI*min(1\\,t/{T2 - 1 / 480:.5f})))':y=0,tmix=frames=8,fps={FPS}[v]")
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a_src, '-i', b_src, '-filter_complex', fc, '-map', '[v]', '-frames:v', str(n),
         '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', out])
    return out


def seg_card(i, s):
    src = clip(s['take'])
    sin = max(0.0, anchor_time(s['take'], s['src']) + s['off'])
    s['src_in'] = None   # no game sounds under a card
    n = frames(s['d'])
    cdir = os.path.join(CARDS, s['card'])
    dark = 'eq=brightness=-0.20:saturation=0.75' if not s.get('end') else 'eq=brightness=-0.28:saturation=0.7'
    # slow push-in on the blurred footage under the text
    fc = (f"[0:v]tpad=stop_mode=clone:stop_duration={s['d']:.3f},setpts=PTS-STARTPTS,boxblur=22:2,{dark},"
          f"scale=w='1920*(1+0.04*t/{s['d']:.3f})':h=-2:eval=frame,crop=1920:1080[bg];"
          f"[1:v]format=rgba[fg];[bg][fg]overlay=0:0:shortest=0:eof_action=repeat[v]")
    out = os.path.join(WORK, f'seg{i:02d}.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{sin:.4f}', '-i', src, '-framerate', str(FPS), '-i', os.path.join(cdir, '%05d.png'),
         '-filter_complex', fc, '-map', '[v]', '-frames:v', str(n), '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-pix_fmt', 'yuv420p', out])
    return out


def seg_split(i, s):
    a_src, b_src = clip(s['take'], 'A'), clip(s['take'], 'B')
    a = anchor_time(s['take'], s['anchor'])
    sin = max(0.0, a - s['at']); s['src_in'] = sin
    n = frames(s['d'])
    back = os.path.join(CARDS, 'split', '00000.png')
    cap = caption_filter(s['caption'], s['d']) if s.get('caption') else 'null'
    fc = (f"[0:v]loop=-1:1,setpts=N/{FPS}/TB,format=yuv420p[bg];"
          f"[1:v]setpts=PTS-STARTPTS,scale=1056:594:flags=lanczos[a];"
          f"[2:v]setpts=PTS-STARTPTS,scale=520:240:flags=lanczos[p];"
          f"[bg][a]overlay=120:190[t1];[t1][p]overlay=1300:360,{cap}[v]")
    out = os.path.join(WORK, f'seg{i:02d}.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', back, '-ss', f'{sin:.4f}', '-i', a_src, '-ss', f'{sin:.4f}', '-i', b_src,
         '-filter_complex', fc, '-map', '[v]', '-frames:v', str(n), '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-pix_fmt', 'yuv420p', out])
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


def place(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= buf.shape[1]: return
    sig = sig[: buf.shape[1] - i] * gain
    buf[0, i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); buf[1, i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def resample(x, rate): return np.interp(np.arange(0, len(x), rate), np.arange(len(x)), x)


rng = np.random.default_rng(3)


def splash():
    n = int(0.9 * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    from scipy.signal import butter, lfilter
    bb, aa = butter(2, [400 / (SR / 2), 5000 / (SR / 2)], 'band'); s = lfilter(bb, aa, noise) * np.exp(-t * 6) * 0.9
    for k in range(7):   # bubbles
        f0 = rng.uniform(500, 1100); st = rng.uniform(0.08, 0.6); i = int(st * SR); m = int(0.07 * SR)
        tt = np.arange(m) / SR; s[i:i + m] += np.sin(2 * np.pi * (f0 + 3000 * tt) * tt) * np.exp(-tt * 40) * 0.25
    return s


def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    from scipy.signal import butter, lfilter
    noise = rng.normal(0, 1, n); out = np.zeros(n); seg = int(0.02 * SR)
    for i in range(0, n, seg):
        fc = 300 + 2500 * np.sin(np.pi * i / n)
        bb, aa = butter(2, [max(80, fc * 0.6) / (SR / 2), min(fc * 1.6, 15000) / (SR / 2)], 'band'); out[i:i + seg] = lfilter(bb, aa, noise[i:i + seg])
    return out * np.sin(np.pi * t / d) ** 2 * 0.5


GAIN = {'bump': 0.35, 'jump': 0.8, 'gem': 0.9, 'coin': 0.9, 'magic': 0.9, 'select': 0.7, 'disappear': 0.8, 'hurt': 0.8, 'throw': 0.7}


def mix(music_wav):
    mus = read_wav(music_wav)
    n = int((TOTAL + 0.5) * SR)
    buf = np.zeros((2, n)); m = min(n, mus.shape[1]); buf[:, :m] = mus[:, :m] * 0.82
    for s in CUT:
        if s['kind'] == 'card':
            place(buf, whoosh(0.45), s['t'] - 0.22, 0.5)
            continue
        if s.get('src_in') is None: continue
        if s.get('enter') == 'whip': place(buf, whoosh(0.42), s['t'] - 0.21, 0.55)
        if s.get('fadein'): place(buf, whoosh(0.6), s['t'] - 0.3, 0.3)
        ev = meta(s['take'])['sfx']['A']
        for e in ev:
            ts = (e['t'] / 1000 - s['src_in']) / s.get('speed', 1.0)
            if 0 <= ts < s['d'] - 0.05 and e['n'] in GAIN:
                place(buf, load_ogg(e['n']), s['t'] + ts, e['v'] * GAIN[e['n']] * 1.3)
        if s['take'] == 'air':
            place(buf, splash(), s['t'] + anchor_time('air', ('sfx', 'disappear')) - s['src_in'] - 0.03, 0.9)
        if s['take'] == 'lari' and s['anchor'] == ('mark', 'results'):
            base = s['t'] + anchor_time('lari', ('mark', 'results')) - s['src_in']
            for k in range(3): place(buf, resample(load_ogg('coin'), 1 / (1.0 + 0.12 * k)), base + 0.56 + 0.26 * k, 0.9)
    fade = int(1.4 * SR); buf[:, -fade:] *= np.linspace(1, 0, fade)
    peak = np.max(np.abs(buf))
    if peak > 0.98: buf *= 0.98 / peak
    out = os.path.join(WORK, 'mix.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf.T * 32767).astype('<i2').tobytes())
    return out


def main():
    exts = []
    for i, s in enumerate(CUT):
        f = {'shot': seg_shot, 'card': seg_card, 'split': seg_split}[s['kind']](i, s)
        exts.append(f); print(f"{i:02d} {s['t']:6.2f}–{s['t'] + s['d']:6.2f} {s['kind']:5s} {s.get('take', '')} {s.get('card', '')} {s.get('enter', '')}")
    # pieces: each shot's body (less the parts a whip takes), and the whips themselves
    segs = []
    for i, s in enumerate(CUT):
        if s.get('enter') == 'whip':
            p = CUT[i - 1]
            segs.append(whip(exts[i - 1], p.get('hin', 0) + p['d'] - WHIP, exts[i], os.path.join(WORK, f'whip{i:02d}.mp4')))
        hin, hout = s.get('hin', 0), s.get('hout', 0)
        if hin or hout:
            segs.append(cut_piece(exts[i], 2 * hin, s['d'] - hin - hout, os.path.join(WORK, f'body{i:02d}.mp4')))
        else:
            segs.append(exts[i])
    lst = os.path.join(WORK, 'segs.txt')
    open(lst, 'w').write(''.join(f"file '{f}'\n" for f in segs))
    video = os.path.join(WORK, 'video.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video])
    music = os.path.join(WORK, 'music.wav'); run(['python3', os.path.join(HERE, 'music.py'), music])
    audio = mix(music)
    wide = os.path.join(OUT, 'trailer-16x9.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', audio, '-vf', f'fade=out:st={TOTAL - 1.2:.3f}:d=1.2', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow',
         '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', wide])
    # 9:16 (about 36 s): hook, the creature + the twist + the boss, end card. The 16:9 picture sits in the middle over a blurred copy.
    parts = [(b(0), b(4)), (b(25), TOTAL)]
    vlist = os.path.join(WORK, 'v.txt'); files = []
    for k, (t0, t1) in enumerate(parts):
        f = os.path.join(WORK, f'v{k}.mp4'); files.append(f)
        run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t0:.4f}', '-i', wide, '-t', f'{t1 - t0:.4f}',
             '-filter_complex', "[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.15[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2[v]",
             '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', f])
    open(vlist, 'w').write(''.join(f"file '{f}'\n" for f in files))
    tall = os.path.join(OUT, 'trailer-9x16.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', vlist, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', tall])
    print(wide, f'{TOTAL:.2f} s'); print(tall)


if __name__ == '__main__':
    main()
