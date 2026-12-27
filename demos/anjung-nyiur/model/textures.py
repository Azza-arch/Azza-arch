"""Tileable textures for the Anjung Nyiur house, made from noise (no outside assets).
Usage: python textures.py OUT_DIR
Colours follow images/timber-house.webp. Each set is NAME.webp (colour) and NAME-n.webp (normal)."""
import sys, pathlib
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def noise(n, fx, fy, octaves=5, gain=.5):
    """Periodic value noise in 0..1: fx by fy cells across the tile."""
    out = np.zeros((n, n)); amp = 1; tot = 0
    y, x = np.mgrid[0:n, 0:n] / n
    for _ in range(octaves):
        if max(fx, fy) > n // 2: break
        g = rng.random((fy, fx))
        u, v = x * fx, y * fy
        i, j = u.astype(int), v.astype(int)
        a, b = u - i, v - j
        a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
        i1, j1 = (i + 1) % fx, (j + 1) % fy
        out += amp * ((g[j, i] * (1 - a) + g[j, i1] * a) * (1 - b) + (g[j1, i] * (1 - a) + g[j1, i1] * a) * b)
        tot += amp; amp *= gain; fx *= 2; fy *= 2
    return out / tot


def mix(a, b, t): return np.asarray(a, float) * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def save(name, rgb, h, strength, q=82):
    n = h.shape[0]
    Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')).save(OUT / f'{name}.webp', quality=q, method=6)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * n * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * n * strength
    v = np.dstack([-gx, gy, np.ones_like(h)]); v /= np.linalg.norm(v, axis=2, keepdims=True)
    Image.fromarray(((v * .5 + .5) * 255).astype('uint8')).save(OUT / f'{name}-n.webp', quality=q, method=6)


def timber(name, dark, mid, light, n=1024, boards=0, gap=0., wear=0.):
    """Grain runs along v. boards > 0 splits the tile into planks across u."""
    warp = (noise(n, 3, 2, 3) - .5) * .05
    y, x = np.mgrid[0:n, 0:n] / n
    shift = np.zeros((n, n)); tone = np.zeros((n, n)); groove = np.zeros((n, n))
    if boards:
        k = np.floor(x * boards).astype(int) % boards
        shift = rng.random(boards)[k]; tone = (rng.random(boards)[k] - .5)
        e = np.abs((x * boards) % 1 - .5) * 2
        groove = smooth(1 - gap, 1, e)
    fine = noise(n, 180, 3, 2); mid_n = noise(n, 36, 2, 4)
    idx = ((y + shift) % 1 * n).astype(int) % n; col = ((x + warp) % 1 * n).astype(int) % n
    fine, mid_n = fine[idx, col], mid_n[idx, col]
    rings = .5 + .5 * np.sin((mid_n * 5 + fine * .6) * 6.283)
    pores = smooth(.72, .9, noise(n, 256, 14, 2))
    t = np.clip(mid_n * .75 + rings * .25 + tone * .35, 0, 1)
    c = mix(dark, mid, smooth(.15, .6, t)); c = c * (1 - smooth(.55, .95, t))[..., None] + np.asarray(light) * smooth(.55, .95, t)[..., None]
    c *= (1 - .28 * pores - .12 * (fine - .5))[..., None]
    if wear: c = c * (1 - wear * smooth(.5, .8, noise(n, 5, 4, 5)))[..., None] + np.array([150, 132, 116]) * (wear * smooth(.5, .8, noise(n, 5, 4, 5)))[..., None]
    c *= (1 - .75 * groove)[..., None]
    save(name, c, -pores * .0010 + fine * .0009 + rings * .0005 - groove * .006, 1.2)


def kelarai(n=1024, cells=48):
    """Woven split bamboo in the zigzag 'siku keluang' twill, stained dark red."""
    y, x = np.mgrid[0:n, 0:n] / n * cells
    i, j = x.astype(int), y.astype(int); fx, fy = x - i, y - j
    zig = np.abs((j % 16) - 8)
    over = ((i + zig) % 4) < 2
    def edge(d): return ((i + d + zig) % 4) < 2
    zu, zd = np.abs(((j + 1) % cells) % 16 - 8), np.abs(((j - 1) % cells) % 16 - 8)
    up, dn = ((i + zu) % 4) < 2, ((i + zd) % 4) < 2
    # across-strip roundness times a dip where the strip goes under its neighbour
    prof = lambda t: np.clip(1 - np.abs(t * 2 - 1) ** 4, 0, 1)
    hz = prof(fy) * (1 - .8 * np.where(edge(-1), 0, smooth(.45, 0, fx)) - .8 * np.where(edge(1), 0, smooth(.55, 1, fx)))
    vt = prof(fx) * (1 - .8 * np.where(~dn, 0, smooth(.45, 0, fy)) - .8 * np.where(~up, 0, smooth(.55, 1, fy)))
    h = np.where(over, hz, vt)
    rs, cs = rng.random(cells), rng.random(cells)
    tone = np.where(over, rs[j], cs[i])
    fib = np.where(over, noise(n, 10, 300, 2), noise(n, 300, 10, 2))
    c = mix([96, 47, 33], [160, 95, 68], np.clip(tone * .6 + fib * .45 + np.where(over, .12, -.06), 0, 1))
    c *= (.34 + .66 * smooth(0, .7, h))[..., None]
    c *= (.86 + .28 * noise(n, 4, 4, 4))[..., None]
    save('kelarai', c, h * .0052 + fib * .0006, 1.0, 80)


def soil(n=1024):
    a, b = noise(n, 6, 6, 7, .62), noise(n, 40, 40, 4)
    c = mix([166, 128, 100], [198, 163, 134], smooth(.25, .75, a)); c = c * (.86 + .28 * b)[..., None]
    h = a * .03 + b * .008
    y, x = np.mgrid[0:n, 0:n]
    for _ in range(2600):                       # pebbles and grit
        r = 1.4 + rng.pareto(2.6) * 1.8; r = min(r, 11)
        cx, cy = rng.random(2) * n; R = int(r + 3)
        ys, xs = np.arange(int(cy) - R, int(cy) + R + 1), np.arange(int(cx) - R, int(cx) + R + 1)
        el = 1 + rng.random() * .6
        d = np.hypot((xs - cx)[None, :] * el, (ys - cy)[:, None]) / r
        m = np.clip(1.15 - d, 0, 1) ** .5 * (d < 1.15)
        ix = np.ix_(ys % n, xs % n)
        tone = np.array([176, 140, 112]) * (.62 + rng.random() * .62)
        k = smooth(1.1, .8, d)[..., None]
        c[ix] = c[ix] * (1 - k) + tone * k
        h[ix] += m * r / n * .8
    save('tanah', c, h, .8, 78)


def plaster(n=512):
    a, b = noise(n, 5, 5, 6), noise(n, 90, 90, 2)
    c = mix([196, 190, 180], [232, 228, 220], a) * (.93 + .14 * b)[..., None]
    save('simen', c, a * .004 + b * .0022, 1.0, 80)


def cloth(n=512, k=64):
    y, x = np.mgrid[0:n, 0:n] / n * k
    o = (x.astype(int) + y.astype(int)) % 2 == 0
    h = np.where(o, np.sin((x % 1) * np.pi), np.sin((y % 1) * np.pi))
    c = np.full((n, n, 3), 232.) * (.8 + .2 * h)[..., None] * (.94 + .12 * noise(n, 30, 30, 3))[..., None]
    save('kain', c, h * .003, 1.0, 78)


def tiles(n=512, k=6):
    y, x = np.mgrid[0:n, 0:n] / n * k
    e = np.maximum(np.abs(x % 1 - .5), np.abs(y % 1 - .5)) * 2
    g = smooth(.95, .985, e)
    t = rng.random((k, k))[y.astype(int), x.astype(int)]
    c = mix([226, 230, 226], [240, 243, 240], t); c = c * (1 - g)[..., None] + np.array([168, 170, 164]) * g[..., None]
    save('jubin', c, -g * .004, .8, 80)


def clay(n=512):
    a, b, m = noise(n, 6, 6, 6), noise(n, 70, 70, 3), noise(n, 9, 7, 5, .65)
    c = mix([142, 84, 64], [196, 134, 106], smooth(.25, .75, a)) * (.85 + .3 * b)[..., None]
    c = mix_img(c, np.array([92, 74, 64]), .55 * smooth(.56, .74, m))     # lichen and soot
    save('tanahliat', c, a * .012 + b * .004, 1.0, 80)


def mix_img(c, col, t): return c * (1 - t)[..., None] + col * t[..., None]


timber('kayu', [46, 28, 21], [84, 53, 40], [122, 82, 63], wear=.12)
timber('papan', [84, 58, 44], [136, 101, 80], [176, 140, 114], boards=7, gap=.05, wear=.25)
timber('lantai', [92, 52, 32], [142, 86, 54], [180, 120, 80], boards=9, gap=.025)
kelarai(); soil(); plaster(); cloth(); tiles(); clay()
