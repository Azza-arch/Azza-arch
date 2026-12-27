"""Anjung Nyiur: the timber house as geometry, baked light and a GLB.

Usage (Blender's bpy 5.3.1 from PyPI, Python 3.13):
    python textures.py TEX_DIR
    python build.py OUT_DIR TEX_DIR [--samples 128] [--size 2048] [--only geo|luar|dalam|tanah|langit]

Shape and colour follow images/timber-house.webp. Roof pitch and post spacing are
estimated from that photo, and the back half is invented so the rooms match the page.
Units are metres, z is up, the porch faces -y and the stair is on the +x side."""
import sys, json, struct, pathlib, argparse
import numpy as np
from math import sin, cos, tan, radians, pi, atan2, hypot, sqrt

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('tex')
ap.add_argument('--samples', type=int, default=128); ap.add_argument('--size', type=int, default=2048)
ap.add_argument('--only', default='geo')
A = ap.parse_args()
OUT = pathlib.Path(A.out); OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(11)

# ------------------------------------------------------------------ mesh kit
REPEAT = dict(kayu=1.3, kelarai=.95, papan=1.0, lantai=1.15, simen=1.6, kain=.42, jubin=1.2, tanahliat=.9, licin=1, kaca=1, tanah=3.2)
BAKED = {'luar': 'A', 'atap': 'A', 'dalam': 'B'}
buckets, charts = {}, {'A': [], 'B': []}


def srgb(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


WHITE = np.ones(3)


def rot(axis, deg):
    a = radians(deg); c, s = cos(a), sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis], float)


class Chart:
    """A flat piece of lightmap: w by h metres, packed later."""
    def __init__(s, atlas, w, h, k=1.):
        s.w, s.h, s.k, s.xy = max(w, .01), max(h, .01), k, (0, 0, 1, 1)
        if atlas: charts[atlas].append(s)


def put(group, mat, pos, nor, uv, st, tri, chart, tint):
    b = buckets.setdefault((group, mat), [])
    pos = np.asarray(pos, float); n = len(pos)
    b.append(dict(p=pos, n=np.broadcast_to(np.asarray(nor, float), (n, 3)).copy(), uv=np.asarray(uv, float) / REPEAT[mat],
                  st=np.clip(np.asarray(st, float), 0, 1), t=np.asarray(tri, int).reshape(-1, 3), c=chart, col=np.broadcast_to(np.asarray(tint, float), (n, 3)).copy()))


def face(group, mat, pts, tint=WHITE, up=None, off=None, k=1.):
    """One flat polygon, counter-clockwise from outside. `up` is the grain direction."""
    p = np.asarray(pts, float); nrm = np.cross(p[1] - p[0], p[2] - p[0]); nrm /= np.linalg.norm(nrm)
    v = np.asarray(up if up is not None else p[-1] - p[0], float); v = v - nrm * v.dot(nrm); v /= np.linalg.norm(v); u = np.cross(v, nrm)
    s = np.c_[p @ u, p @ v]; o = s.min(0); e = np.maximum(s.max(0) - o, 1e-4)
    ch = Chart(BAKED.get(group), e[0], e[1], k)
    put(group, mat, p, nrm, s + (rng.random(2) * 5 if off is None else off), (s - o) / e, [(0, i, i + 1) for i in range(1, len(p) - 1)], ch, tint)


def box(group, mat, c, size, R=np.eye(3), tint=WHITE, ch=0., skip='', k=1., vary=.12):
    """Box centred on c. ch > 0 gives softened edges. skip names hidden faces, e.g. '-z'."""
    c, h = np.asarray(c, float), np.asarray(size, float) / 2
    tint = np.asarray(tint) * (1 + (rng.random() - .5) * 2 * vary)
    g = int(np.argmax(size)); off = rng.random(2) * 7
    skip = skip.split(); cs = {}
    for ax in range(3):
        for sg in (1, -1):
            u, v = [i for i in range(3) if i != ax]
            if v != g and u == g: u, v = v, u
            U, V = np.zeros(3), np.zeros(3); U[u] = 1; V[v] = 1
            N = np.zeros(3); N[ax] = sg
            if np.cross(U, V)[ax] * sg < 0: U = -U
            a, b = h[u] - ch, h[v] - ch
            chart = Chart(BAKED.get(group), 2 * h[u], 2 * h[v], k); cs[(ax, sg)] = (chart, U, V, u, v)
            if ('+' if sg > 0 else '-') + 'xyz'[ax] in skip: chart.w = chart.h = .001; continue
            q = [(-a, -b), (a, -b), (a, b), (-a, b)]
            P = np.array([N * h[ax] + U * s + V * t for s, t in q])
            put(group, mat, P @ R.T + c, R @ N, np.array(q) + off, [((s + h[u]) / 2 / h[u], (t + h[v]) / 2 / h[v]) for s, t in q], [0, 1, 2, 0, 2, 3], chart, tint)
    if not ch: return
    def st(key, P):
        chart, U, V, u, v = cs[key]
        return np.c_[(P @ U + h[u]) / 2 / h[u], (P @ V + h[v]) / 2 / h[v]], np.c_[P @ U, P @ V] + off
    for a in range(3):
        for b in range(a + 1, 3):
            w = 3 - a - b
            for sa in (1, -1):
                for sb in (1, -1):
                    if any(('+' if s > 0 else '-') + 'xyz'[i] in skip for i, s in ((a, sa), (b, sb))): continue
                    Na, Nb, W = np.zeros(3), np.zeros(3), np.zeros(3); Na[a] = sa; Nb[b] = sb; W[w] = h[w] - ch
                    A0 = Na * h[a] + Nb * (h[b] - ch); B0 = Na * (h[a] - ch) + Nb * h[b]
                    P = np.array([A0 - W, B0 - W, B0 + W, A0 + W]); N = np.array([Na, Nb, Nb, Na])
                    if np.cross(P[1] - P[0], P[2] - P[0]).dot(Na + Nb) < 0: P, N = P[::-1], N[::-1]
                    s1, uv = st((a, sa), P)
                    put(group, mat, P @ R.T + c, N @ R.T, uv, s1, [0, 1, 2, 0, 2, 3], cs[(a, sa)][0], tint)


def beam(group, mat, a, b, w, d, tint=WHITE, ch=.008, up=(0, 0, 1), **kw):
    """Timber from a to b, w wide and d deep (d along `up`)."""
    a, b = np.asarray(a, float), np.asarray(b, float); y = b - a; L = np.linalg.norm(y); y /= L
    up = (0, 1, 0) if abs(np.dot(y, up)) > .999 else up; x = np.cross(y, up); x /= np.linalg.norm(x); z = np.cross(x, y)
    box(group, mat, (a + b) / 2, (w, L, d), np.c_[x, y, z], tint, ch, **kw)


def grid(group, mat, P, N, UV, tint, w, h, k=1.):
    """Smooth surface from arrays shaped (rows, cols, 3)."""
    r, c = P.shape[:2]; i = np.arange((r - 1) * c).reshape(r - 1, c)[:, :-1].ravel()
    t = np.c_[i, i + 1, i + c + 1, i, i + c + 1, i + c].reshape(-1, 3)
    p = P.reshape(-1, 3); n = N.reshape(-1, 3)
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); m = np.abs(f).sum(1) > 1e-12; t, f = t[m], f[m]
    if (f * n[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    s = np.stack(np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, r)), -1).reshape(-1, 2)
    put(group, mat, p, n, UV.reshape(-1, 2), s, t, Chart(BAKED.get(group), w, h, k), tint)


def lathe(group, mat, c, prof, seg=12, R=np.eye(3), tint=WHITE, k=1.):
    """Turned shape: prof is a list of (radius, height). A repeated point makes a crease."""
    pr = np.array(prof, float); a = np.linspace(0, 2 * pi, seg + 1); d = np.gradient(pr, axis=0)
    n2 = np.c_[d[:, 1], -d[:, 0]]; n2 /= np.maximum(np.linalg.norm(n2, axis=1, keepdims=True), 1e-9)
    ca, sa = np.cos(a), np.sin(a)
    P = np.stack([pr[:, :1] * ca, pr[:, :1] * sa, np.repeat(pr[:, 1:], seg + 1, 1)], -1)
    N = np.stack([n2[:, :1] * ca, n2[:, :1] * sa, np.repeat(n2[:, 1:], seg + 1, 1)], -1)
    ln = np.r_[0, np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]; rm = pr[:, 0].max()
    UV = np.stack(np.meshgrid(a * rm, ln), -1)
    grid(group, mat, P @ R.T + np.asarray(c, float), N @ R.T, UV, tint, 2 * pi * rm, ln[-1], k)


def soft(group, mat, c, size, r=.06, R=np.eye(3), tint=WHITE, n=7, puff=0., skip=''):
    """Cushion or mattress: a box with rounded edges and an optional puffed middle."""
    n = min(n, 6); h = np.asarray(size, float) / 2; r = min(r, *h); c = np.asarray(c, float); skip = skip.split()
    q = np.linspace(-1, 1, n)
    for ax in range(3):
        for sg in (1, -1):
            if ('+' if sg > 0 else '-') + 'xyz'[ax] in skip: continue
            u, v = [i for i in range(3) if i != ax]; P = np.zeros((n, n, 3))
            su = np.sign(q) * np.abs(q) ** .6
            P[..., u], P[..., v] = np.meshgrid(su * h[u], su * h[v]); P[..., ax] = sg * h[ax]
            I = np.clip(P, -(h - r), h - r); D = P - I; D /= np.maximum(np.linalg.norm(D, axis=2, keepdims=True), 1e-9)
            bulge = puff * (1 - su[None, :] ** 2) * (1 - su[:, None] ** 2)
            Q = I + D * r; Q[..., ax] += sg * bulge
            grid(group, mat, Q @ R.T + c, D @ R.T, np.stack([P[..., u], P[..., v]], -1) + rng.random(2), tint, 2 * h[u], 2 * h[v])


inst = {}                                  # name -> list of (pos, quat xyzw, scale, colour)


def quat(R):
    t = np.trace(R)
    if t > 0:
        s = sqrt(t + 1) * 2; return np.array([(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4])
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3
    s = sqrt(max(1 + R[i, i] - R[j, j] - R[k, k], 1e-12)) * 2; q = np.zeros(4)
    q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s
    return q


def place(name, p, R=np.eye(3), s=1., col=WHITE): inst.setdefault(name, []).append((np.asarray(p, float), R, np.broadcast_to(np.asarray(s, float), 3), np.asarray(col, float)))


# ------------------------------------------------------------------ the house
W, F, P0 = 7.2, 1.4, 1.2                   # width, main floor, porch and kitchen floor
Y1, Y2, Y3 = 2.6, 11.6, 17.1               # front wall, end of main house, back wall
T1, T2 = F + 2.6, 3.6                      # wall plates
OV, PITCH, SKIRT, GY = .9, tan(radians(38)), tan(radians(22)), 2.2
GELAP, MERAH, HIJAU = srgb('#cfc0b5'), srgb('#f6d6c2') * 1.3, srgb('#c6cbb4')
CEDAR, KRIM, JATI = srgb('#f3c9a0') * 1.1, srgb('#f7efe2'), srgb('#ffdf9e') * 1.6
D = 'dalam'; L = 'luar'; TP = 'atap'

# posts on concrete footings
def post(x, y, z1, w=.17, g=L):
    box(g, 'kayu', (x, y, (.36 + z1) / 2), (w, w, z1 - .36), tint=GELAP, ch=.012, skip='-z')
    a, b = .23, .16
    q = lambda r, z: [(x - r, y - r, z), (x + r, y - r, z), (x + r, y + r, z), (x - r, y + r, z)]
    lo, hi = q(a, 0), q(b, .4)
    for i in range(4): face(L, 'simen', [lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]], HIJAU * .62)
    face(L, 'simen', hi, HIJAU * .7)


for x in (0, 3.6, W):
    for y in (Y1, 5.6, 8.6, Y2): post(x, y, T1 - .16 if x != 3.6 else F - .1)
    for y in (14.35, Y3): post(x, y, T2 - .16 if x != 3.6 else P0 - .1)
    post(x, 20.2, P0 - .1)
porch_top = lambda y: 3.3 + SKIRT * (y + .7)
for x in (0, 2.4, 4.8, W): post(x, .1, porch_top(.1) - .16, .16)
post(0, 1.35, P0 - .1); post(W, 1.35, P0 - .1)

# floor frame
for y in (Y1, 5.6, 8.6, Y2): beam(L, 'kayu', (-.25, y, F - .2), (W + .25, y, F - .2), .1, .2, GELAP)
for y in (.1, 1.35, 14.35, Y3, 20.2): beam(L, 'kayu', (-.25, y, P0 - .19), (W + .25, y, P0 - .19), .1, .2, GELAP)
for x in np.arange(0, W + .01, .9):
    beam(L, 'kayu', (x, Y1, F - .08), (x, Y2, F - .08), .07, .1, GELAP, ch=0)
    beam(L, 'kayu', (x, 0, P0 - .08), (x, Y1, P0 - .08), .07, .1, GELAP, ch=0)
    beam(L, 'kayu', (x, Y2, P0 - .08), (x, 20.3, P0 - .08), .07, .1, GELAP, ch=0)
for z, a, b in ((P0, -.02, Y1 - .04), (F, Y1 - .04, Y2 + .04), (P0, Y2 + .04, 20.34)):
    for x in (-.1, W + .1): beam(L, 'kayu', (x, a, z - .1), (x, b, z - .1), .045, .22, MERAH * .7)
beam(L, 'kayu', (-.12, -.04, P0 - .1), (W + .12, -.04, P0 - .1), .045, .22, srgb('#d9c9a8') * 1.5)
beam(L, 'kayu', (-.12, 20.36, P0 - .1), (W + .12, 20.36, P0 - .1), .045, .22, MERAH * .7)
face(L, 'papan', [(-.1, -.02, P0), (W + .1, -.02, P0), (W + .1, Y1, P0), (-.1, Y1, P0)], up=(1, 0, 0), k=1.6)
face(L, 'papan', [(-.1, Y3, P0), (W + .1, Y3, P0), (W + .1, 20.36, P0), (-.1, 20.36, P0)], srgb('#e6d8c8'), up=(1, 0, 0), k=1.6)
face(L, 'kayu', [(0, Y2, F - .03), (W, Y2, F - .03), (W, Y1, F - .03), (0, Y1, F - .03)], GELAP * .8, up=(1, 0, 0), k=.4)
face(L, 'kayu', [(0, Y3, P0 - .03), (W, Y3, P0 - .03), (W, Y2, P0 - .03), (0, Y2, P0 - .03)], GELAP * .8, up=(1, 0, 0), k=.4)


def wall(a, b, z0, z1, holes=(), out=('kelarai', WHITE), inn=('lantai', CEDAR), t=.07, g_out=L, cap=True, split=()):
    """Wall from a to b with its outside on the right-hand side. holes = (from, to, low, high)."""
    z1 -= .13                                              # leave room for the roof
    a, b = np.array(a, float), np.array(b, float); d = b - a; Ln = np.linalg.norm(d); d /= Ln; n = np.array([d[1], -d[0]])
    def pt(s, z, o): q = a + d * s + n * o; return (q[0], q[1], z)
    xs = sorted({0, Ln, *split, *[h[0] for h in holes], *[h[1] for h in holes]})
    for s0, s1 in zip(xs, xs[1:]):
        m = (s0 + s1) / 2; cut = sorted((h[2], h[3]) for h in holes if h[0] < m < h[1]); z = z0
        for lo, hi in cut + [(z1, z1)]:
            if lo - z > .01:
                face(g_out, out[0], [pt(s0, z, t / 2), pt(s1, z, t / 2), pt(s1, lo, t / 2), pt(s0, lo, t / 2)], out[1], (0, 0, 1), np.array([.13, 0.]), k=1.2)
                face(D, inn[0], [pt(s1, z, -t / 2), pt(s0, z, -t / 2), pt(s0, lo, -t / 2), pt(s1, lo, -t / 2)], inn[1], (0, 0, 1), np.array([.37, 0.]))
            z = hi
    for h in holes:
        for s in h[:2]:
            q = [pt(s, h[2], t / 2), pt(s, h[2], -t / 2), pt(s, h[3], -t / 2), pt(s, h[3], t / 2)]
            face(D, 'kayu', q if s == h[1] else q[::-1], GELAP)
    if cap: beam(D, 'kayu', pt(0, z1 - .04, 0), pt(Ln, z1 - .04, 0), t + .05, .09, GELAP, ch=0)


def shutter(hinge, d, w, z0, z1, ang, sgn, g=L):
    """One window leaf. d is the wall direction away from the opening, ang the opening angle."""
    a = atan2(d[1], d[0]) + radians(180 - ang) * sgn; R = rot('z', a * 180 / pi); H = z1 - z0; col = MERAH * 1.15
    at = lambda s, z, o=0: np.array([hinge[0], hinge[1], 0]) + R @ np.array([s, o, 0]) + np.array([0, 0, z])
    for s in (.035, w - .035): box(g, 'kayu', at(s, (z0 + z1) / 2), (.07, .035, H), R, col)
    zs = [z0 + .05, z0 + H * .36, z0 + H * .68, z1 - .04]
    for z in zs: box(g, 'kayu', at(w / 2, z), (w - .14, .034, .085), R, col)
    for lo, hi in zip(zs, zs[1:]):
        box(g, 'kayu', at(w / 2, (lo + hi) / 2), (w - .14, .014, hi - lo - .08), R, col * .8, 0)
        box(g, 'kayu', at(w / 2, (lo + hi) / 2), (w - .23, .026, hi - lo - .18), R, col, .008)


def window(p, d, w, z0, z1, rail=True, ang=158, leaf=True):
    """Tall Malay window: frame, carved vent above, two leaves and a low balustrade. p is its middle, d along the wall."""
    d = np.array([*d, 0.]); n = np.array([d[1], -d[0], 0]); p = np.array([*p, 0.]); up = np.array([0, 0, 1.])
    for s in (-1, 1): beam(L, 'kayu', p + d * s * (w / 2 + .03) + up * (z0 - .05), p + d * s * (w / 2 + .03) + up * (z1 + .38), .13, .075, MERAH, up=d)
    for z, h in ((z0 - .03, .07), (z1 + .03, .06), (z1 + .4, .07)): beam(L, 'kayu', p - d * (w / 2 + .1) + up * z, p + d * (w / 2 + .1) + up * z, .16, h, MERAH)
    # vent: crossed slats in the opening above the leaves
    m = int(w / .095)
    for i in range(m + 1):
        s = -w / 2 + w * i / m
        for q in (-1, 1):
            e = s + q * .3
            if abs(e) <= w / 2 + .02: beam(L, 'kayu', p + d * s + up * (z1 + .06), p + d * e + up * (z1 + .37), .016, .022, MERAH * .8, ch=0, up=n)
    if rail:
        for z in (z0 + .1, z0 + .52): beam(L, 'kayu', p - d * w / 2 + up * z, p + d * w / 2 + up * z, .045, .05, MERAH)
        for i in range(1, int(w / .11)): place('larik', p + d * (-w / 2 + i * w / int(w / .11)) + up * (z0 + .12), s=(.8, .8, .38 / .74), col=MERAH * .8)
    if leaf:
        for s in (-1, 1):
            h = p + d * s * (w / 2 + .05) + n * .085; shutter(h, d * s, w / 2 - .01, z0, z1, ang, 1 if s < 0 else -1)
    place_glow.append(p)


place_glow = []
H = lambda c, w, a, b: (c - w / 2, c + w / 2, a, b)
WZ, WT = F + .12, F + 2.0
# front wall
wall((0, Y1), (W, Y1), F - .22, T1, [H(1.6, 1., WZ, WT + .4), H(5.65, .95, F, F + 2.35)], split=(3.6,))
window((1.6, Y1), (1, 0), 1., WZ, WT)
# right side of the main house, then the left side
wall((W, Y1), (W, Y2), F - .05, T1, [H(1.35, .9, WZ, WT + .4), H(4.4, .9, WZ, WT + .4), H(6.75, .6, F + 1.35, WT + .4), H(8.3, .6, F + 1.35, WT + .4)], split=(3., 6.))
for y in (3.95, 7.0): window((W, y), (0, 1), .9, WZ, WT)
for y in (9.35, 10.9): window((W, y), (0, 1), .6, F + 1.35, WT, rail=False)
wall((0, Y2), (0, Y1), F - .05, T1, [H(1.5, .9, WZ, WT + .4), H(4.5, .9, WZ, WT + .4), H(7.5, .9, WZ, WT + .4)], split=(3., 6.))
for y in (10.1, 7.1, 4.1): window((0, y), (0, -1), .9, WZ, WT)
# kitchen house
KZ, KT = P0 + .9, P0 + 1.75
wall((W, Y2), (W, Y3), P0 - .05, T2, [H(1.6, 1.1, KZ, KT + .4), H(4., 1.1, KZ, KT + .4)], out=('kayu', MERAH * 1.1), inn=('simen', KRIM), split=(2.75,))
for y in (13.2, 15.6): window((W, y), (0, 1), 1.1, KZ, KT, rail=False)
wall((W, Y3), (0, Y3), P0 - .05, T2, [H(1.85, .9, P0, P0 + 2.05), H(5.6, .9, KZ, KT + .4)], out=('kayu', MERAH * 1.1), split=(3.6,))
window((1.6, Y3), (-1, 0), .9, KZ, KT, rail=False)
wall((0, Y3), (0, Y2), P0 - .05, T2, [H(1.5, .9, KZ, KT + .4), H(3.9, .9, KZ, KT + .4)], out=('kayu', MERAH * 1.1), split=(2.75,))
for y in (15.6, 13.2): window((0, y), (0, -1), .9, KZ, KT, rail=False)
# the weatherboards of the kitchen house
for x, s in ((-.05, -1), (W + .05, 1)):
    for i in range(1, 12): beam(L, 'kayu', (x, Y2 + .1, P0 - .05 + i * .2), (x, Y3, P0 - .05 + i * .2), .02, .03, MERAH * .8, ch=0) if not (KZ - .05 < P0 - .05 + i * .2 < KT + .45) else None
# rails along the woven walls
for x in (-.05, W + .05):
    for z in (F + .02, T1 - .25): beam(L, 'kayu', (x, Y1, z), (x, Y2, z), .035, .12, GELAP)
for z in (F - .12, T1 - .25): beam(L, 'kayu', (0, Y1 - .05, z), (W if z > 2 else W, Y1 - .05, z), .035, .13, GELAP)
beam(L, 'kayu', (3.6, Y1 - .05, F - .2), (3.6, Y1 - .05, T1), .12, .04, GELAP, up=(0, 1, 0))

# front door: frame, one leaf open into the room
for x in (5.65 - .52, 5.65 + .52): box(L, 'kayu', (x, Y1 - .02, F + 1.17), (.09, .16, 2.38), tint=MERAH, ch=.008)
for z in (F + 2.03, F + 2.37): box(L, 'kayu', (5.65, Y1 - .02, z), (1.12, .16, .08), tint=MERAH, ch=.008)
for i in range(11): box(L, 'kayu', (5.65 - .43 + i * .086, Y1 - .02, F + 2.2), (.02, .03, .28), tint=MERAH * .8)
shutter((5.65 - .47, Y1 + .04), (1, 0, 0), .92, F + .02, F + 2.0, 92, -1, D)
box(L, 'papan', (5.65, Y1 - .3, P0 + .1), (1.1, .42, .2), tint=GELAP * .6, ch=.01, skip='-z')
# back door
shutter((W - 1.4, Y3 + .05), (1, 0, 0), .86, P0 + .02, P0 + 2.0, 178, 1)
for x in (W - 1.38, W - 2.32): box(L, 'kayu', (x, Y3, P0 + 1.03), (.08, .15, 2.1), tint=MERAH, ch=.008)
box(L, 'kayu', (W - 1.85, Y3, P0 + 2.09), (1.1, .15, .08), tint=MERAH, ch=.008)

# porch rails with turned balusters, open where the stair comes up
def rail(a, b, z=P0, col=GELAP):
    a, b = np.array([*a, 0.]), np.array([*b, 0.]); d = b - a; Ln = np.linalg.norm(d); d /= Ln; u = np.array([0, 0, 1.])
    beam(L, 'kayu', a + u * (z + .13), b + u * (z + .13), .06, .06, col); beam(L, 'kayu', a + u * (z + .92), b + u * (z + .92), .09, .06, col)
    n = max(int(Ln / .125), 2)
    for i in range(1, n): place('larik', a + d * Ln * i / n + u * (z + .16), col=MERAH * .7)


def newel(x, y, z=P0):
    box(L, 'kayu', (x, y, z + .5), (.11, .11, 1.05), tint=MERAH, ch=.012)
    lathe(L, 'kayu', (x, y, z + 1.02), [(.045, 0), (.03, .02), (.055, .05), (.06, .08), (.045, .115), (0, .13)], 10, tint=MERAH)


xs = (0, 2.4, 4.8, W)
for a, b in zip(xs, xs[1:]): rail((a + .08, .1), (b - .08, .1))
rail((0, .18), (0, Y1 - .05)); rail((W, .18), (W, .72)); rail((W, 1.93), (W, Y1 - .05)); newel(W, .78); newel(W, 1.87)
for a, b in (((0, Y3 + .1), (0, 20.2)), ((0, 20.2), (3.6, 20.2)), ((3.6, 20.2), (W, 20.2)), ((W, Y3 + .1), (W, 18.2)), ((W, 19.3), (W, 20.2))): rail(a, b, col=srgb('#e6d8c8'))
newel(0, 20.2); newel(W, 20.2); newel(3.6, 20.2); newel(W, 18.25); newel(W, 19.25)


def stair(x, y0, y1, z, n=7, run=1.35):
    for y in (y0, y1): beam(L, 'kayu', (x - .08, y, z + .02), (x + run, y, .02), .05, .24, MERAH)
    for i in range(1, n):
        t = i / n; box(L, 'papan', (x + run * t + .01, (y0 + y1) / 2, z * (1 - t)), (.27, y1 - y0 - .05, .04), tint=srgb('#d9b89c'), ch=.006)


stair(W + .12, .88, 1.77, P0); stair(W + .12, 18.35, 19.15, P0)

# ------------------------------------------------------------------ the roof
ex, ez = OV, T1 - OV * PITCH                               # eave line of the main roof
RZ = T1 + W / 2 * PITCH; half = W / 2 + OV
y_front = GY - .55; y_back = Y2 + .6
hip = PITCH / SKIRT; dx0 = (GY + .7) * SKIRT / PITCH       # where the skirt meets the gable
P2 = tan(radians(30)); OV2 = .8; ez2 = T2 - OV2 * P2; RZ2 = T2 + W / 2 * P2; half2 = W / 2 + OV2
roofs = []                                                 # tile fields for the page: origin, u, v, rows


def field(o, u, v, length, u0, u1, step=.1):
    """Rows of roof tiles up the slope v; u0(v) and u1(v) give each row's ends."""
    rows = [[round(s, 3), round(u0(s), 3), round(u1(s), 3)] for s in np.arange(.02, length - .02, step) if u1(s) - u0(s) > .08]
    roofs.append(dict(o=[*map(float, o)], u=[*map(float, u)], v=[*map(float, v)], rows=rows))


for s in (1, -1):
    X = lambda dx: W / 2 + s * (half - dx); Zm = lambda dx: ez + PITCH * dx; Zr = lambda dx: ez2 + P2 * dx
    c = 1 / sqrt(1 + PITCH ** 2); v = (-s * c, 0, PITCH * c)
    ys = lambda t: -.7 + hip * t * c if t * c < dx0 else y_front
    if s > 0: field((X(0), 0, Zm(0)), (0, 1, 0), v, half / c, ys, lambda t: y_back)
    else: field((X(0), 0, Zm(0)), (0, -1, 0), v, half / c, lambda t: -y_back, lambda t: -ys(t))
    c2 = 1 / sqrt(1 + P2 ** 2); v2 = (-s * c2, 0, P2 * c2)
    field((X(0) - s * (half - half2), 0, ez2), (0, s, 0), v2, half2 / c2, (lambda t: Y2 - .2) if s > 0 else (lambda t: -Y3 - .7), (lambda t: Y3 + .7) if s > 0 else (lambda t: -Y2 + .2))
    Xr = lambda dx: W / 2 + s * (half2 - dx)
    # sheets under the tiles: upper side and the clay seen from below
    for dz, flip, tint, mat in ((0, False, srgb('#6b4636'), 'tanahliat'), (-.03, True, srgb('#b08a78'), 'tanahliat')):
        for poly in ([(X(0), -.7, Zm(0)), (X(0), y_back, Zm(0)), (X(dx0), y_back, Zm(dx0)), (X(dx0), GY, Zm(dx0))],
                     [(X(dx0), y_front, Zm(dx0)), (X(dx0), y_back, Zm(dx0)), (X(half), y_back, Zm(half)), (X(half), y_front, Zm(half))],
                     [(Xr(0), Y2 - .2, Zr(0)), (Xr(0), Y3 + .7, Zr(0)), (Xr(half2), Y3 + .7, Zr(half2)), (Xr(half2), Y2 - .2, Zr(half2))]):
            q = [(a, b, z + dz) for a, b, z in poly]
            face(TP, mat, q if (s > 0) != flip else q[::-1], tint, up=(1, 0, .7), k=.8)
    # rafters and battens
    for y in np.arange(-.3, y_back, .6):
        d0 = 0.03; d1 = half - .02
        if y < GY - .02: d1 = (y + .7) / hip
        if d1 - d0 > .25: beam(TP, 'kayu', (X(d0), y, Zm(d0) - .085), (X(d1), y, Zm(d1) - .085), .05, .09, GELAP, ch=0)
    for y in np.arange(Y2 + .3, Y3 + .6, .6): beam(TP, 'kayu', (Xr(.03), y, Zr(.03) - .085), (Xr(half2 - .02), y, Zr(half2 - .02) - .085), .05, .09, GELAP, ch=0)
    for dx in np.arange(.15, OV + .1, .22):
        beam(TP, 'kayu', (X(dx), -.7 + hip * dx, Zm(dx) - .04), (X(dx), y_back, Zm(dx) - .04), .03, .02, GELAP, ch=0)
    # eave boards, wall plates
    beam(TP, 'kayu', (X(-.01), -.72, Zm(0) - .06), (X(-.01), y_back, Zm(0) - .06), .035, .19, srgb('#c4bdb4'))
    beam(TP, 'kayu', (Xr(-.01), Y2 + .62, Zr(0) - .06), (Xr(-.01), Y3 + .7, Zr(0) - .06), .035, .17, srgb('#c4bdb4'))
    xw = W / 2 + s * W / 2
    beam(TP, 'kayu', (xw, .1, porch_top(.1) - .12), (xw, Y1, porch_top(.1) - .12), .12, .16, GELAP)
    beam(TP, 'kayu', (X(0), -.7, ez - .07), (X(dx0), GY, Zm(dx0) - .07), .08, .13, GELAP)
    # pemeleh: the board on the gable edge, sweeping out a little at the foot
    def barge(y, xf, zf, d0, d1, wide, n=12):
        t = np.linspace(0, 1, n + 1); dx = d0 + (d1 - d0) * t; sweep = .16 * (1 - t) ** 5
        cx = np.array([xf(a) for a in dx]) + s * sweep; cz = np.array([zf(a) for a in dx]) + sweep * .55; w = wide * (1 + .25 * (1 - t) ** 3)
        up_ = np.c_[cx, np.full(n + 1, y), cz + .05]; lo = np.c_[cx, np.full(n + 1, y), cz + .05 - w]
        for i in range(n):
            for yy, f in ((0, s < 0), (.045, s > 0)):
                q = np.array([lo[i], lo[i + 1], up_[i + 1], up_[i]]) + (0, yy, 0)
                face(TP, 'kayu', q if f else q[::-1], srgb('#b9aaa0'), up=up_[i + 1] - up_[i], off=np.array([i * .4, 0]))
            q = np.array([lo[i], lo[i + 1], lo[i + 1] + (0, .045, 0), lo[i] + (0, .045, 0)]); face(TP, 'kayu', q if s > 0 else q[::-1], GELAP)
            q = np.array([up_[i], up_[i + 1], up_[i + 1] + (0, .045, 0), up_[i] + (0, .045, 0)]); face(TP, 'kayu', q if s < 0 else q[::-1], GELAP)
    barge(y_front - .05, X, Zm, dx0 - .12, half, .3); barge(y_back, X, Zm, 0, half, .28); barge(Y3 + .7, Xr, Zr, 0, half2, .26)

# front skirt over the porch
ks = 1 / sqrt(1 + SKIRT ** 2)
zs_ = lambda dy: ez + SKIRT * dy
field((0, -.7, ez), (1, 0, 0), (0, ks, SKIRT * ks), (GY + .7) / ks, lambda t: -OV + t * ks / hip, lambda t: W + OV - t * ks / hip)
q = [(-OV, -.7, ez), (W + OV, -.7, ez), (W + OV - dx0, GY, zs_(GY + .7)), (-OV + dx0, GY, zs_(GY + .7))]
face(TP, 'tanahliat', q, srgb('#6b4636'), up=(0, 1, .4), k=.8); face(TP, 'tanahliat', [(a, b, z - .03) for a, b, z in q[::-1]], srgb('#b08a78'), up=(0, 1, .4), k=.8)
for x in np.arange(-.6, W + .7, .6):
    d1 = min(GY + .7, (x + OV) * hip, (W + OV - x) * hip)
    if d1 > .3: beam(TP, 'kayu', (x, -.68, zs_(.02) - .085), (x, -.7 + d1, zs_(d1) - .085), .05, .09, GELAP, ch=0)
for dy in np.arange(.15, GY + .6, .22): beam(TP, 'kayu', (-OV + dy / hip, -.7 + dy, zs_(dy) - .04), (W + OV - dy / hip, -.7 + dy, zs_(dy) - .04), .03, .02, GELAP, ch=0)
beam(TP, 'kayu', (-OV, -.72, ez - .06), (W + OV, -.72, ez - .06), .035, .19, srgb('#c4bdb4'))
beam(TP, 'kayu', (-.08, .1, porch_top(.1) - .12), (W + .08, .1, porch_top(.1) - .12), .12, .16, GELAP)


def gable(y, zlow, hw, ztop, sg, col):
    """Tebar layar: overlapping boards filling the gable."""
    n = int((ztop - zlow) / .15)
    for i in range(n):
        z0 = zlow + (ztop - zlow) * i / n; z1 = zlow + (ztop - zlow) * (i + 1) / n; w0 = hw * (1 - i / n); w1 = hw * (1 - (i + 1) / n)
        a, b = y + sg * .05, y + sg * .015
        q = [(W / 2 - w0, a, z0), (W / 2 + w0, a, z0), (W / 2 + w1, b, z1), (W / 2 - w1, b, z1)]
        if w1 < .01: q = q[:3]
        face(TP, 'kayu', q if sg < 0 else q[::-1], col, up=(1, 0, 0))
        q = [(W / 2 - w0, a, z0), (W / 2 + w0, a, z0), (W / 2 + w0, y, z0), (W / 2 - w0, y, z0)]
        face(TP, 'kayu', q if sg > 0 else q[::-1], col * .6, up=(1, 0, 0), k=.5)


gable(GY, zs_(GY + .7) - .02, half - dx0, RZ - .03, -1, GELAP * .75)
gable(Y2 + .02, RZ2 - .9, (RZ - RZ2 + .9) / PITCH, RZ - .03, 1, GELAP * .8); gable(Y3 + .02, T2, W / 2, RZ2 - .03, 1, GELAP * .9)
# tebar layar fan on the front gable: slats rising from the middle of the base
zb = zs_(GY + .7) + .04
for a in np.linspace(24, 156, 13):
    t = radians(a); dirx, dirz = cos(t), sin(t); r = 1 / (abs(dirx) / (half - dx0) + dirz / (RZ - zb)) - .32
    if r > .4: beam(TP, 'kayu', (W / 2 + dirx * .32, GY - .1, zb + dirz * .32), (W / 2 + dirx * r, GY - .1, zb + dirz * r), .055, .03, MERAH * .85, up=(0, 1, 0))
for r in (.3,):
    for a in np.linspace(0, 165, 12): beam(TP, 'kayu', (W / 2 + r * cos(radians(a)), GY - .11, zb + r * sin(radians(a))), (W / 2 + r * cos(radians(a + 15)), GY - .11, zb + r * sin(radians(a + 15))), .06, .035, MERAH, up=(0, 1, 0), ch=0)


def ridge(a, b, r=.1, step=.24):
    """Row of half-round ridge tiles, each lapping over the last."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; Ln = np.linalg.norm(d); d /= Ln
    x = np.cross(d, (0, 0, 1)); x /= np.linalg.norm(x); z = np.cross(x, d); n = int(Ln / step); t = np.linspace(-.15, pi + .15, 7)
    for i in range(n):
        p0, p1 = a + d * Ln * i / n, a + d * (Ln * (i + 1) / n + .03); rr = np.array([r * 1.12, r * .94])
        ring = np.cos(t)[:, None] * x + np.sin(t)[:, None] * z
        P = np.stack([p0 + ring * rr[0], p1 + ring * rr[1]]); grid(TP, 'tanahliat', P, np.stack([ring, ring]), np.stack([np.c_[t * r, t * 0], np.c_[t * r, t * 0 + step]]) + rng.random(2) * 3, WHITE * (.8 + rng.random() * .3), .3, step, .6)


ridge((W / 2, y_front - .08, RZ - .02), (W / 2, y_back + .05, RZ - .02)); ridge((W / 2, y_back - .1, RZ2 - .02), (W / 2, Y3 + .74, RZ2 - .02))
for s in (1, -1): ridge((W / 2 + s * half, -.7, ez), (W / 2 + s * (half - dx0), GY - .04, zs_(GY + .7)), .085)
beam(TP, 'kayu', (W / 2, y_front, RZ - .16), (W / 2, y_back, RZ - .16), .08, .16, GELAP); beam(TP, 'kayu', (W / 2, Y2, RZ2 - .15), (W / 2, Y3 + .68, RZ2 - .15), .08, .15, GELAP)
# porch lamp
beam(TP, 'licin', (3.6, 1.2, 3.35), (3.6, 1.2, 4.05), .012, .012, srgb('#222222'), ch=0)
lathe(TP, 'licin', (3.6, 1.2, 3.1), [(.17, 0), (.165, .02), (.1, .16), (.03, .24), (.02, .27)], 16, tint=srgb('#2f3a35'))

# ------------------------------------------------------------------ rooms
face(D, 'lantai', [(0, Y1, F), (W, Y1, F), (W, 8.6, F), (0, 8.6, F)], up=(0, 1, 0)); face(D, 'lantai', [(0, 8.6, F), (4.4, 8.6, F), (4.4, Y2, F), (0, Y2, F)], up=(0, 1, 0))
face(D, 'jubin', [(4.4, 8.6, F), (W, 8.6, F), (W, Y2, F), (4.4, Y2, F)], srgb('#dfe7e2'), up=(0, 1, 0))
face(D, 'lantai', [(0, Y2, P0), (3.2, Y2, P0), (3.2, Y3, P0), (0, Y3, P0)], up=(0, 1, 0)); face(D, 'jubin', [(3.2, Y2, P0), (W, Y2, P0), (W, Y3, P0), (3.2, Y3, P0)], srgb('#d9c4ae'), up=(0, 1, 0))
part = dict(out=('simen', KRIM), inn=('simen', KRIM), g_out=D); dr = lambda a, b, z=F: (a, b, z, z + 2.05)
wall((3.2, Y1), (3.2, Y2), F, T1, [dr(2., 2.8), dr(3.3, 4.1), dr(6.4, 7.2)], **part)
wall((0, 5.6), (3.2, 5.6), F, T1, **part); wall((0, 8.6), (3.2, 8.6), F, T1, **part)
wall((4.4, 8.6), (W, 8.6), F, T1, out=('simen', KRIM), inn=('jubin', WHITE), g_out=D)
wall((4.4, 8.6), (4.4, Y2), F, T1, [dr(.4, 1.1), dr(2., 2.7)], out=('jubin', WHITE), inn=('simen', KRIM), g_out=D)
wall((4.4, 10.1), (W, 10.1), F, T1, out=('jubin', WHITE), inn=('jubin', WHITE), g_out=D)
wall((0, Y2), (W, Y2), P0 - .05, T1, [(3.4, 4.2, F, F + 2.05)], **part)
wall((3.2, Y2), (3.2, Y3), P0, T2, [dr(.5, 1.3, P0)], **part)
for x, y, z, dirn in ((3.2, 4.6, F, 1), (3.2, 5.9, F, 1), (3.2, 9., F, 1), (4.4, 9., F, 1), (4.4, 10.6, F, 1), (3.2, 12.1, P0, 1)):
    w = .7 if x == 4.4 else .8
    for yy in (y, y + w): box(D, 'kayu', (x, yy, z + 1.02), (.11, .06, 2.05), tint=CEDAR, ch=.006)
    box(D, 'kayu', (x, y + w / 2, z + 2.05), (.11, w + .06, .06), tint=CEDAR, ch=.006)
for z, y in ((F - .1, Y2 + .2),): box(D, 'papan', (3.8, y, z), (.9, .3, .2), ch=.01)

LINEN, COTTON = srgb('#f4efe6'), srgb('#e9dcc8')


def bed(x, y, w, d, z, cover, l=2.0):
    """Bed with its head at (x, y); d is the direction the sleeper's feet point."""
    a = atan2(d[1], d[0]); R = rot('z', degrees_(a)); at = lambda s, o, h: np.array([x, y, z]) + R @ np.array([s, o, 0]) + (0, 0, h)
    box(D, 'kayu', at(.03, 0, .52), (.06, w + .1, 1.04), R, CEDAR, .012)
    for i in range(5): box(D, 'kayu', at(.07, (i - 2) * w / 5.2, .72), (.025, w / 6.4, .5), R, CEDAR * 1.1, .006)
    box(D, 'kayu', at(l / 2 + .05, 0, .22), (l + .06, w + .08, .16), R, CEDAR, .012)
    for s in (.12, l - .02):
        for o in (-1, 1): box(D, 'kayu', at(s, o * (w / 2 - .04), .08), (.08, .08, .16), R, CEDAR)
    soft(D, 'kain', at(l / 2 + .06, 0, .42), (l, w, .26), .07, R, LINEN, skip='-z')
    soft(D, 'kain', at(l * .64 + .06, 0, .475), (l * .74, w + .05, .22), .07, R, cover, 9, .015, '-z')
    soft(D, 'kain', at(l * .3, 0, .585), (.3, w + .055, .035), .017, R, LINEN, skip='-z')
    m = 2 if w > 1.3 else 1
    for i in range(m):
        o = (i - (m - 1) / 2) * w / 2; soft(D, 'kain', at(.33, o, .64), (.42, w / m - .12, .14), .07, R @ rot('y', -14), LINEN, 8, .03)
        if m == 2: soft(D, 'kain', at(.52, o * .8, .68), (.34, .34, .11), .05, R @ rot('y', -52), cover * .8, 7, .03)


degrees_ = lambda a: a * 180 / pi


def table(x, y, z, w, d, h, tint=CEDAR, g=D, top=.035, leg=.06):
    box(g, 'papan' if g == L else 'kayu', (x, y, z + h - top / 2), (w, d, top), tint=tint, ch=.008)
    for a in (-1, 1):
        for b in (-1, 1): box(g, 'kayu', (x + a * (w / 2 - leg), y + b * (d / 2 - leg), z + (h - top) / 2), (leg, leg, h - top), tint=tint, ch=.006)
    for b in (-1, 1): box(g, 'kayu', (x, y + b * (d / 2 - leg), z + h - top - .05), (w - leg * 3, .025, .08), tint=tint)


def lamp(x, y, z):
    lathe(D, 'licin', (x, y, z), [(.0, 0), (.07, 0), (.075, .015), (.05, .05), (.075, .13), (.05, .22), (.015, .25), (.012, .32)], 14, tint=srgb('#8d9a92'))
    lathe(D, 'kain', (x, y, z + .29), [(.15, 0), (.1, .19)], 16, tint=srgb('#f6e7c8'))


def rug(x, y, z, w, d, c1, c2):
    box(D, 'kain', (x, y, z + .008), (w, d, .016), tint=c1, vary=0)
    for i in range(3): m = .1 + i * .09; [box(D, 'kain', (x + a * (w / 2 - m), y, z + .017), (.03, d - 2 * m, .004), tint=c2, vary=0) for a in (-1, 1)]; [box(D, 'kain', (x, y + a * (d / 2 - m), z + .017), (w - 2 * m, .03, .004), tint=c2, vary=0) for a in (-1, 1)]


def wardrobe(x, y, z, w, d, h, front):
    box(D, 'lantai', (x, y, z + h / 2), (w, d, h), tint=CEDAR, ch=.01)
    ax = 0 if front[0] else 1; s = front[ax]; span = d if ax == 0 else w
    for i in (-1, 1):
        c = np.array([x, y, z + h / 2 + .03]); c[ax] += s * ((w if ax == 0 else d) / 2 + .008); c[1 - ax] += i * span / 4
        sz = [0, 0, h - .16]; sz[ax] = .016; sz[1 - ax] = span / 2 - .03; box(D, 'kayu', c, sz, tint=MERAH * 1.1, ch=.004)
        c[ax] += s * .02; c[1 - ax] -= i * (span / 4 - .06); box(D, 'licin', c, (.02, .02, .16), tint=srgb('#b9a36a'), ch=.004)


# bilik depan, tengah, ibu, belakang
bed(.06, 4.35, 1.6, (1, 0), F, srgb('#7e9a92')); table(.33, 3.2, F, .42, .42, .5); lamp(.33, 3.2, F + .5); wardrobe(2.4, 5.24, F, 1.2, .55, 1.95, (0, -1)); rug(2.1, 3.95, F, 1.2, 1.8, srgb('#c9b18c'), srgb('#6d3c2c'))
bed(.06, 6.2, .95, (1, 0), F, srgb('#c08a5c')); bed(.06, 8.0, .95, (1, 0), F, srgb('#c08a5c')); table(.33, 7.1, F, .42, .42, .5); lamp(.33, 7.1, F + .5); rug(1.2, 7.1, F, 1.3, .7, srgb('#a9b7ae'), srgb('#f1ebdd'))
bed(.06, 10.35, 1.6, (1, 0), F, srgb('#8e4a35')); table(.33, 9.2, F, .42, .42, .5); lamp(.33, 9.2, F + .5); wardrobe(2.2, 11.27, F, 1.5, .55, 1.95, (0, -1)); rug(2.35, 9.7, F, 1., 1.6, srgb('#d8c7a6'), srgb('#43594f'))
bed(.95, 17.0, .95, (0, -1), P0, srgb('#5f7a86')); bed(2.3, 17.0, .95, (0, -1), P0, srgb('#5f7a86')); table(1.62, 16.75, P0, .36, .4, .5); lamp(1.62, 16.75, P0 + .5); wardrobe(.32, 12.6, P0, .55, 1.3, 1.9, (1, 0)); rug(1.6, 14.1, P0, 1.8, 1.1, srgb('#c9b18c'), srgb('#5f7a86'))


# living room
def sofa(x, y, w, a, col):
    R = rot('z', a); at = lambda s, o, h: np.array([x, y, F]) + R @ np.array([s, o, 0]) + (0, 0, h); n = round(w / .62)
    box(D, 'kayu', at(0, 0, .25), (w, .72, .07), R, CEDAR, .01)
    for s in (-1, 1):
        for o in (-.32, .3): box(D, 'kayu', at(s * (w / 2 - .03), o, .3), (.06, .06, .6), R, CEDAR, .008)
        box(D, 'kayu', at(s * (w / 2 - .03), 0, .61), (.09, .74, .035), R, CEDAR, .01)
    box(D, 'kayu', at(0, .36, .72), (w, .04, .07), R, CEDAR, .01); box(D, 'kayu', at(0, .35, .38), (w, .04, .07), R, CEDAR, .01)
    for i in range(n):
        c = (i - (n - 1) / 2) * (w - .16) / n
        soft(D, 'kain', at(c, -.03, .36), ((w - .18) / n, .66, .15), .05, R, col, 7, .02); soft(D, 'kain', at(c, .26, .63), ((w - .18) / n, .15, .44), .06, R @ rot('x', -12), col, 7, .03)
    for s in (-1, 1): soft(D, 'kain', at(s * (w / 2 - .27), .12, .6), (.36, .12, .36), .05, R @ rot('x', -20) @ rot('y', s * 10), srgb('#b4552f'), 7, .04)


OLIVE = srgb('#a9ad92')
rug(5.25, 5.9, F, 2.5, 2.0, srgb('#d9ccb2'), srgb('#7c4431'))
sofa(5.25, 7.55, 1.95, 0, OLIVE); sofa(3.9, 6.05, .8, 90, OLIVE)
table(5.25, 5.95, F, 1.05, .6, .4); lathe(D, 'licin', (5.05, 5.95, F + .4), [(0, 0), (.09, .005), (.15, .04), (.155, .05), (.14, .045), (0, .02)], 18, tint=srgb('#5d7f79')); box(D, 'kain', (5.5, 5.9, F + .415), (.2, .28, .03), rot('z', 12), srgb('#a83e28'))
box(D, 'lantai', (6.0, 3.02 + .5, F + .22), (.4, .0 + 1.5, .44), tint=CEDAR, ch=.01) if False else None
box(D, 'lantai', (6.95, 5.6, F + .24), (.42, 1.35, .46), tint=CEDAR, ch=.01); box(D, 'licin', (7.05, 5.6, F + .86), (.04, 1.15, .66), tint=srgb('#141516'), ch=.006); box(D, 'licin', (7.03, 5.6, F + .5), (.18, .4, .02), tint=srgb('#141516'))
# plant by the front window
lathe(D, 'licin', (3.65, 3.05, F), [(0, 0), (.13, 0), (.17, .28), (.18, .3), (.16, .3), (.15, .26), (0, .26)], 16, tint=srgb('#e2ddd0')); place('pokokdalam', (3.65, 3.05, F + .25), s=1.)
for i, y in enumerate((4., 4.5)): pass
# dining set for six in the kitchen house
def chair(x, y, a, z=P0, g=D, tint=CEDAR):
    R = rot('z', a); at = lambda s, o, h: np.array([x, y, z]) + R @ np.array([s, o, 0]) + (0, 0, h)
    for s in (-.18, .18):
        box(g, 'kayu', at(s, -.18, .22), (.035, .035, .44), R, tint); box(g, 'kayu', at(s, .19, .46), (.035, .035, .92), R @ rot('x', -4), tint)
    box(g, 'kayu', at(0, 0, .45), (.42, .42, .03), R, tint, .008)
    for h in (.62, .74, .86): box(g, 'kayu', at(0, .2 + (h - .5) * .07, h), (.34, .02, .06), R, tint, .005)


table(4.75, 13.75, P0, .95, 1.75, .75, CEDAR * 1.1)
for y in (13.2, 13.75, 14.3): chair(4.08, y, 90); chair(5.42, y, -90)
lathe(D, 'licin', (4.75, 13.75, P0 + .75), [(0, 0), (.08, 0), (.14, .06), (.145, .07), (.12, .06), (0, .02)], 18, tint=srgb('#e8e4d8'))
for i in range(4): t = i * 1.7; lathe(D, 'licin', (4.75 + .05 * cos(t), 13.75 + .05 * sin(t), P0 + .79), [(0, 0), (.03, .012), (.037, .035), (.028, .06), (0, .068)], 9, tint=srgb('#c9682c'))

# kitchen along the right wall and the back
PUTIHBATU = srgb('#d8d8d2')
def cabinet(x0, x1, y0, y1, front, h=.86, doors=3):
    x, y = (x0 + x1) / 2, (y0 + y1) / 2; w, d = x1 - x0, y1 - y0
    box(D, 'kayu', (x, y, P0 + .05), (w - .06, d - .06, .1), tint=GELAP * .4); box(D, 'lantai', (x, y, P0 + .47), (w, d, .76), tint=CEDAR)
    box(D, 'licin', (x, y, P0 + h + .02), (w + .03, d + .03, .04), tint=PUTIHBATU, ch=.006, vary=0)
    ax = 0 if front[0] else 1; s = front[ax]; span = d if ax == 0 else w
    for i in range(doors):
        c = np.array([x, y, P0 + .47]); c[ax] += s * ((w if ax == 0 else d) / 2 + .008); c[1 - ax] += (i - (doors - 1) / 2) * span / doors
        sz = [0, 0, .72]; sz[ax] = .018; sz[1 - ax] = span / doors - .014; box(D, 'kayu', c, sz, tint=MERAH * 1.25, ch=.004)
        c[ax] += s * .02; c[2] += .26; sz = [.02, .02, .02]; sz[1 - ax] = .16; box(D, 'licin', c, sz, tint=srgb('#c9c9c4'), ch=.004)


cabinet(W - .64, W - .04, 12.05, 15.0, (-1, 0), doors=5)
STEEL = srgb('#b9bcbc')
box(D, 'licin', (W - .33, 13.2, P0 + .885), (.4, .62, .02), tint=STEEL * .6, vary=0); box(D, 'licin', (W - .33, 13.2, P0 + .896), (.34, .56, .004), tint=STEEL * .25, vary=0)
lathe(D, 'licin', (W - .13, 13.2, P0 + .88), [(.018, 0), (.014, .02), (.012, .28)], 10, tint=STEEL); beam(D, 'licin', (W - .13, 13.2, P0 + 1.16), (W - .33, 13.2, P0 + 1.12), .02, .02, STEEL)
box(D, 'licin', (W - .34, 14.4, P0 + .9), (.5, .6, .025), tint=srgb('#1a1b1c'), ch=.004)
for dx in (-.12, .12):
    for dy in (-.15, .15): lathe(D, 'licin', (W - .34 + dx, 14.4 + dy, P0 + .91), [(.075, 0), (.075, .012), (.05, .014), (.045, .005), (0, .005)], 14, tint=srgb('#3a3b3c'))
lathe(D, 'licin', (W - .22, 14.55, P0 + .925), [(0, 0), (.115, 0), (.12, .02), (.12, .14), (.125, .15), (.11, .155), (.02, .175), (.018, .2), (0, .2)], 18, tint=STEEL)
box(D, 'licin', (W - .37, 16.0, P0 + .9), (.66, .72, 1.8), tint=srgb('#c4c9c8'), ch=.02); box(D, 'licin', (W - .705, 16.0, P0 + 1.22), (.012, .7, .012), tint=srgb('#4a4d4d'))
for z in (.95, 1.5): box(D, 'licin', (W - .73, 15.74, P0 + z), (.03, .03, .34), tint=STEEL, ch=.008)
box(D, 'papan', (W - .17, 14.4 - .02, P0 + 1.62) if False else (W - .17, 14.4, P0 + 1.72), (.24, .9, .035), tint=CEDAR, ch=.006)
for i in range(5): lathe(D, 'licin', (W - .17, 14.08 + i * .16, P0 + 1.74), [(0, 0), (.04, 0), (.055, .09), (.057, .1), (.05, .095), (0, .02)], 12, tint=[LINEN, srgb('#9fb8ae')][i % 2])
box(D, 'licin', (3.62, 16.7, P0 + .43), (.6, .6, .86), tint=srgb('#eceeec'), ch=.015); lathe(D, 'licin', (3.62, 16.39, P0 + .43), [(.2, 0), (.2, .02), (.16, .03), (.15, .0), (0, .0)], 20, rot('x', 90), srgb('#5a6468'))

# two bathrooms
for y0, y1, vy in ((8.6, 10.1, 8.95), (10.1, Y2, 11.2)):
    m = (y0 + y1) / 2; top = y0 < 9
    ty = y0 + .5 if not top else y1 - .5
    soft(D, 'licin', (W - .5, m, F + .2), (.42, .37, .4), .09, tint=srgb('#f6f7f5'), n=8, skip='-z'); soft(D, 'licin', (W - .5, m, F + .42), (.46, .38, .05), .025, tint=srgb('#ffffff')); soft(D, 'licin', (W - .16, m, F + .6), (.18, .4, .42), .04, tint=srgb('#f6f7f5'))
    yy = y0 + .3 if top else y1 - .3
    box(D, 'kayu', (5.75, yy, F + .4), (.85, .45, .76), tint=MERAH * .9, ch=.008); box(D, 'licin', (5.75, yy, F + .8), (.9, .49, .04), tint=PUTIHBATU, ch=.006)
    lathe(D, 'licin', (5.75, yy, F + .82), [(.0, .03), (.12, .035), (.17, .09), (.18, .1), (.19, .09), (.13, 0)], 20, tint=srgb('#ffffff'))
    wy = y0 + .05 if top else y1 - .05; box(D, 'licin', (5.75, wy, F + 1.5), (.7, .025, .85), tint=srgb('#c5d2d2'), ch=.006)
    yk = y1 - .45 if top else y0 + .45
    box(D, 'jubin', (4.95 + .02, yk, F + .02), (.9, .8, .04), tint=srgb('#aebcb6')); lathe(D, 'licin', (4.6, yk, F + 2.0), [(.1, 0), (.1, .012), (.02, .03), (.012, .1)], 16, tint=STEEL); beam(D, 'licin', (4.47, yk, F + .9), (4.47, yk, F + 2.1), .02, .02, STEEL)
    face('kaca', 'kaca', [(5.45, yk - .4, F + .05), (5.45, yk + .4, F + .05), (5.45, yk + .4, F + 1.95), (5.45, yk - .4, F + 1.95)], srgb('#dff0ec'))

# back deck: table for six and folding chairs
table(2.9, 18.75, P0, 1.7, .95, .74, JATI * .7, L)
for x in (2.3, 2.9, 3.5): chair(x, 18.05, 180, P0, L, JATI); chair(x, 19.45, 0, P0, L, JATI)
lathe(L, 'licin', (2.9, 18.75, P0 + .74), [(0, 0), (.07, 0), (.1, .06), (.1, .16), (.06, .2), (.07, .22), (.05, .2), (0, .1)], 16, tint=srgb('#8a9b90'))
# porch bench with cushions
box(L, 'papan', (.42, 1.3, P0 + .42), (.5, 1.5, .04), tint=JATI * .6, ch=.008)
for y in (.65, 1.95):
    for x in (.22, .62): box(L, 'kayu', (x, y, P0 + .2), (.06, .06, .4), tint=JATI * .8, ch=.006)
for y in (.95, 1.65): soft(L, 'kain', (.42, y, P0 + .49), (.46, .64, .1), .04, tint=OLIVE, n=7, puff=.02); soft(L, 'kain', (.24, y, P0 + .7), (.12, .42, .4), .05, rot('y', -14), srgb('#b4552f'), 7, .04)

# ------------------------------------------------------------------ the yard
BATA, KERB = srgb('#a8917c'), srgb('#b9a48a')
def paving(x0, y0, x1, y1, step=.21):
    nx, ny = max(1, round((x1 - x0) / step)), max(1, round((y1 - y0) / (step / 2))); w, d = (x1 - x0) / nx, (y1 - y0) / ny
    for j in range(ny):
        for i in range(nx):
            z = .03 + rng.random() * .008
            place('bata', (x0 + (i + .5 + (.25 if j % 2 else -.25)) * w, y0 + (j + .5) * d, z), s=(w * .95, d * .9, .05), col=BATA * (.7 + rng.random() * .45))


paving(-1.5, -1.35, W + 1.5, -.75); paving(W + .95, -.75, W + 1.55, 11.)
for a, b in (((-1.6, -1.45), (W + 1.65, -1.45)), ((-1.6, -.68), (W + .85, -.68)), ((W + 1.65, -1.45), (W + 1.65, 11.)), ((W + .85, -.68), (W + .85, .5))): beam(L, 'simen', (*a, .05), (*b, .05), .12, .16, KERB, .02, k=.7)
box(L, 'simen', (W + 1.95, 1.32, .035), (.95, 1.3, .07), tint=KERB * 1.2, ch=.015)
for i, (x, y, a) in enumerate(((9.95, 1.2, 4), (10.75, .85, 14), (11.5, .3, 26), (12.2, -.4, 40), (12.75, -1.2, 52), (13.2, -2.1, 62), (13.5, -3.05, 70))): box(L, 'simen', (x, y, .015), (.48, .85, .06), rot('z', a), KERB * (1.15 + (i % 2) * .15), .012)
# name board on a log frame
SB = np.array([5.1, -2.95, 0]); Rb = rot('z', 14); at = lambda s, o, h: SB + Rb @ np.array([s, o, 0]) + (0, 0, h)
def log(a, b, r):
    a, b = np.array(a), np.array(b); d = b - a; Ln = np.linalg.norm(d); d /= Ln; x = np.cross(d, (0, 1, .01)); x /= np.linalg.norm(x); y = np.cross(d, x); n = 9
    lathe(L, 'kayu', a, [(0, 0), (r * 1.05, 0)] + [(r * (1 + .12 * sin(i * 2.4)), Ln * i / n) for i in range(n + 1)] + [(0, Ln)], 11, np.c_[x, y, d], srgb('#d8c8bb') * 1.3)


for s in (-1.02, 1.02): log(at(s, 0, -.05), at(s, 0, 1.78), .068)
log(at(-1.22, 0, 1.82), at(1.22, 0, 1.82), .062)
t = np.linspace(0, 2 * pi, 41); el = np.c_[.74 * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .7, .33 * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .8]
for o, f in ((-.03, 1), (.03, -1)):
    P = np.array([at(a, o, 1.32 + b) for a, b in el[:-1]][::f]); s = el[:-1][::f] / (1.5, .68) + .5
    put(L, 'kayu', P, Rb @ np.array([0, -f, 0]), el[:-1][::f][:, ::-1], s, [(0, i, i + 1) for i in range(1, 39)], Chart('A', 1.5, .7), srgb('#8a7b72'))
P = np.array([[at(a, o, 1.32 + b) for a, b in el] for o in (-.03, .03)]); N = np.array([[Rb @ np.array([a / .55, 0, b / .11]) for a, b in el]] * 2); N /= np.linalg.norm(N, axis=2, keepdims=True)
grid(L, 'kayu', P, N, np.stack([np.c_[t, t * 0], np.c_[t, t * 0 + .06]]), srgb('#c8b5a5'), 3.4, .06)
for s in (-.5, .5): beam(L, 'licin', at(s, 0, 1.6), at(s, 0, 1.78), .012, .012, srgb('#333333'), ch=0)
# glazed pots beside the stair
for x, y in ((9.05, .1), (9.25, 2.75)):
    lathe(L, 'licin', (x, y, .05), [(0, 0), (.15, 0), (.17, .02), (.23, .2), (.255, .36), (.275, .4), (.28, .43), (.25, .44), (.23, .4), (0, .38)], 20, tint=srgb('#4a4640')); lathe(L, 'tanahliat', (x, y, .47), [(.283, 0), (.29, .015), (.283, .035), (.25, .035)], 20)
    put(L, 'tanah', [(x, y, .455)] + [(x + .245 * cos(a), y + .245 * sin(a), .445) for a in np.linspace(0, 2 * pi, 15)], (0, 0, 1), [(0, 0)] + [(.245 * cos(a), .245 * sin(a)) for a in np.linspace(0, 2 * pi, 15)], [(.5, .5)] * 16, [(0, i, i + 1) for i in range(1, 15)], Chart('A', .4, .4), srgb('#8a6a55'))
    place('pokokpasu', (x, y, .42), rot('z', x * 90))
# slippers left at the foot of the stair
for i in (0, 1): soft(L, 'licin', (8.82, 1.93 + i * .11, .09), (.24, .085, .03), .014, rot('z', 8 - i * 14), srgb('#8d2f2f'), 6)
# water jar (tempayan) for washing feet, by tradition at the stair
lathe(L, 'tanahliat', (8.15, 2.3, 0), [(0, 0), (.17, 0), (.27, .16), (.31, .34), (.27, .52), (.18, .6), (.19, .66), (.21, .67), (.17, .66), (.15, .6), (.0, .56)], 24, tint=srgb('#9a7a68'))

# ------------------------------------------------------------------ plants (instanced)
proto = {}


def pgrid(P, N, col): return P.reshape(-1, 3), N.reshape(-1, 3), np.broadcast_to(col, P.reshape(-1, 3).shape)


def tri_mesh(tris, cols, bend=0.):
    p = np.array(tris, float).reshape(-1, 3); n = np.cross(p[1::3] - p[::3], p[2::3] - p[::3]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    n[n[:, 2] < 0] *= -1; n = np.repeat(n, 3, 0) + (0, 0, bend); n /= np.linalg.norm(n, axis=1, keepdims=True)
    return dict(p=p, n=n, col=np.repeat(np.array(cols), 3, 0), t=np.arange(len(p)).reshape(-1, 3))


def leaf(base, d, side, l, w, fold=.25):
    b, d, s = np.array(base, float), np.array(d, float), np.array(side, float); m = b + d * l * .45; u = np.cross(d, s) * fold * w
    return [b, m + s * w / 2 + u, b + d * l, b, b + d * l, m - s * w / 2 + u]


def frond(L_=3.4, n=44):
    """Coconut frond along +x: an arched rib and drooping leaflets."""
    tr, co = [], []; g0, g1 = srgb('#54683a'), srgb('#8c9a5c')
    at = lambda t: np.array([L_ * t * (1 - .16 * t * t), 0, .55 * t - 1.5 * t ** 2.4])
    for i in range(12):
        a, b = at(i / 12), at((i + 1) / 12); w = .035 * (1 - i / 13)
        tr += [a + (0, -w, 0), b + (0, -w * .8, 0), b + (0, w * .8, 0), a + (0, -w, 0), b + (0, w * .8, 0), a + (0, w, 0)]; co += [srgb('#a39a58')] * 2
    for i in range(n):
        t = .14 + .86 * i / n; b = at(t); d = at(min(t + .02, 1.02)) - b; d /= np.linalg.norm(d)
        l = 1.05 * (sin(pi * min(t * .86 + .12, 1)) ** .7) * (.9 + rng.random() * .2)
        for s in (-1, 1):
            e = d * .55 + np.array([0, s * .82, -.12 - rng.random() * .12]); e /= np.linalg.norm(e); q = e * .8 + np.array([0, 0, -.55 - rng.random() * .3]); q /= np.linalg.norm(q)
            m = b + e * l * .55; tip = m + q * l * .5; wv = d * .026; c = g0 + (g1 - g0) * rng.random()
            tr += [b - wv * .5, b + wv * .5, m + wv, b - wv * .5, m + wv, m - wv, m - wv, m + wv, tip]; co += [c] * 3
    return tri_mesh(tr, co, .25)


def sprig(n=30, r=.52, l=.2, w=.085, cols=('#46552f', '#7d8a55')):
    tr, co = [], []; a, b = map(srgb, cols)
    for _ in range(n):
        d = rng.normal(size=3) + (0, 0, .35); d /= np.linalg.norm(d); p = d * r * rng.random() ** .45 * (1, 1, .6); d2 = d + rng.normal(size=3) * .5; d2 /= np.linalg.norm(d2)
        s = np.cross(d2, rng.normal(size=3)); s /= np.linalg.norm(s); tr += leaf(p, d2, s, l * (.7 + rng.random() * .6), w); co += [a + (b - a) * rng.random()] * 2
    return tri_mesh(tr, co, .5)


def tuft(n=9, h=.17, cols=('#7d8646', '#c0ae72')):
    tr, co = [], []; a, b = map(srgb, cols)
    for _ in range(n):
        p = np.array([*rng.normal(size=2) * .05, 0]); an = rng.random() * 6.28; s = np.array([cos(an), sin(an), 0]); tip = p + np.array([*rng.normal(size=2) * .09, h * (.5 + rng.random() * .8)])
        tr += [p - s * .005, p + s * .005, tip]; co += [a + (b - a) * rng.random()]
    m = tri_mesh(tr, co); m['n'][:] = (0, 0, 1); return m


def shrub(n=90, r=.34, cols=('#7d6a58', '#a8957e')):
    """Pot plant: bare branching stems with small leaves, as in the photo."""
    tr, co = [], []; tips = []
    def branch(p, d, l, w, k):
        e = p + d * l; s = np.cross(d, (.3, .9, .1)); s /= np.linalg.norm(s); u = np.cross(d, s)
        for v in (s, u): tr.extend([p - v * w, p + v * w, e + v * w * .7, p - v * w, e + v * w * .7, e - v * w * .7]); co.extend([srgb('#77604e')] * 2)
        if k == 0: tips.append(e); return
        for _ in range(3): q = d + rng.normal(size=3) * .55 + (0, 0, .15); branch(e, q / np.linalg.norm(q), l * .74, w * .62, k - 1)
    branch(np.zeros(3), np.array([0, 0, 1.]), .2, .014, 3); a, b = map(srgb, cols)
    for e in tips:
        for _ in range(20):
            d = rng.normal(size=3); d /= np.linalg.norm(d); s = np.cross(d, rng.normal(size=3)); s /= np.linalg.norm(s); tr.extend(leaf(e + rng.normal(size=3) * .075, d, s, .065, .034)); co.extend([a + (b - a) * rng.random()] * 2)
    return tri_mesh(tr, co, .4)


def houseplant():
    tr, co = [], []
    for i in range(26):
        a = i * 2.4; el = .35 + rng.random() * .8; d = np.array([cos(a) * cos(el), sin(a) * cos(el), sin(el)]); s = np.array([-sin(a), cos(a), 0]); l = .45 + rng.random() * .35; m = d * l * .6; tip = m + (d + (0, 0, -.7)) * l * .5
        c = srgb('#3f5e30') + (srgb('#7c9a4e') - srgb('#3f5e30')) * rng.random(); tr += [(0, 0, 0), m + s * .05, tip, (0, 0, 0), tip, m - s * .05]; co += [c] * 2
    return tri_mesh(tr, co, .4)


proto.update(pelepah=frond(), daun=sprig(), rumput=tuft(), pokokpasu=shrub(), pokokdalam=houseplant())


def lathe_proto(prof, seg=8):
    a = np.linspace(0, 2 * pi, seg + 1); pr = np.array(prof); d = np.gradient(pr, axis=0); n = np.c_[d[:, 1], -d[:, 0]]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    P = np.stack([pr[:, :1] * np.cos(a), pr[:, :1] * np.sin(a), np.repeat(pr[:, 1:], seg + 1, 1)], -1).reshape(-1, 3); N = np.stack([n[:, :1] * np.cos(a), n[:, :1] * np.sin(a), np.repeat(n[:, 1:], seg + 1, 1)], -1).reshape(-1, 3)
    c = seg + 1; i = np.arange((len(pr) - 1) * c).reshape(-1, c)[:, :-1].ravel(); return dict(p=P, n=N, col=np.ones_like(P), t=np.c_[i, i + 1, i + c + 1, i, i + c + 1, i + c].reshape(-1, 3))


proto['larik'] = lathe_proto([(.021, 0), (.021, .1), (.012, .115), (.024, .15), (.026, .2), (.013, .3), (.012, .36), (.02, .375), (.012, .39), (.013, .45), (.026, .56), (.022, .61), (.012, .635), (.021, .65), (.021, .74)])
def cube():
    b = {}; buckets_, charts_ = dict(buckets), len(charts['A']); buckets.clear()
    box('x', 'kayu', (0, 0, 0), (1, 1, 1), ch=.05, vary=0); r = buckets[('x', 'kayu')]; buckets.clear(); buckets.update(buckets_)
    o = 0; t = []
    for q in r: t.append(q['t'] + o); o += len(q['p'])
    return dict(p=np.concatenate([q['p'] for q in r]), n=np.concatenate([q['n'] for q in r]), col=np.ones((o, 3)), t=np.concatenate(t))
proto['bata'] = cube()


def toward(d):
    """Rotation taking +x to d, keeping z up."""
    x = np.array(d, float); x /= np.linalg.norm(x); y = np.cross((0, 0, 1), x); y /= max(np.linalg.norm(y), 1e-6); return np.c_[x, y, np.cross(x, y)]


def palm(x, y, h, lean=(0, 0), far=False, s=1.):
    n = 14; P = lambda t: np.array([x + lean[0] * t ** 1.6, y + lean[1] * t ** 1.6, h * t]); a = np.linspace(0, 2 * pi, 9)
    if not far:
        ring = lambda i: np.stack([P(i / n / 3) + np.array([cos(q), sin(q), 0]) * (.13 + .1 * (1 - min(i / 5, 1)) ** 2 + .012 * (i % 3 == 0)) for q in a])
        V = np.stack([ring(i) for i in range(3 * n + 1)]); N = np.stack([np.c_[np.cos(a), np.sin(a), a * 0]] * (3 * n + 1)); UV = np.stack(np.meshgrid(a * .15, np.linspace(0, h, 3 * n + 1)), -1); grid(L, 'simen', V, N, UV, srgb('#8d8171'), 1., h, .15)
    top = P(1.)
    for i in range(24 if not far else 16):
        az = i * 2.39996; el = 1.05 - 1.75 * (i / 24); place('jauh_pelepah' if far else 'pelepah', top, rot('z', degrees_(az)) @ rot('y', -degrees_(el)), s * (.85 + rng.random() * .25), WHITE * (.75 + rng.random() * .4) * ((1.25, 1.05, .7) if el < -.5 else (1, 1, 1)))
    if not far:
        for i in range(6): a_ = i * 1.05; lathe(L, 'licin', top + np.array([cos(a_) * .22, sin(a_) * .22, -.28]), [(0, -.13), (.09, -.09), (.12, 0), (.09, .1), (0, .14)], 9, tint=srgb('#8a9a4a') if i % 2 else srgb('#a9783c'), k=.2)


def tree(x, y, h, r, far=False, dens=1., hue=(1, 1, 1)):
    base = np.array([x, y, 0.])
    if not far:
        V = lambda t, rr: np.stack([base + np.array([cos(q) * rr, sin(q) * rr, t]) for q in np.linspace(0, 2 * pi, 10)])
        q = np.linspace(0, 2 * pi, 10); zs = np.linspace(0, h * .72, 9); grid(L, 'simen', np.stack([V(z, .24 * (1 - .75 * z / h) + .12 * np.exp(-z * 3)) for z in zs]), np.stack([np.c_[np.cos(q), np.sin(q), q * 0]] * 9), np.stack(np.meshgrid(q * .3, zs), -1), srgb('#7a6a5a'), 1.4, h * .7, .15)
    blobs = []
    for i in range(9 if not far else 7):
        a = i * 2.4; f = i / 8; blobs.append((base + np.array([cos(a) * r * .55 * (1 - f * .45), sin(a) * r * .55 * (1 - f * .45), h * (.5 + .4 * f)]), r * (.62 - .2 * f)))
        if not far: beam(L, 'simen', base + (0, 0, h * (.3 + .3 * f)), blobs[-1][0], .09, .09, srgb('#7a6a5a'), ch=0, k=.2)
    for c, br in blobs:
        for _ in range(int((62 if not far else 26) * dens)):
            d = rng.normal(size=3); d /= np.linalg.norm(d); d[2] = abs(d[2]) if rng.random() < .55 else d[2]
            p = c + d * br * (.62 + .42 * rng.random()) * (1, 1, .8); shade = .55 + .5 * (d[2] * .5 + .5) + rng.random() * .2
            place('jauh_daun' if far else 'daun', p, rot('z', rng.random() * 360) @ rot('x', rng.normal() * 25), (1. if not far else 2.1) * (.9 + rng.random() * .5) * (r / 3) ** .3, np.array(hue) * shade)


tree(-9.5, 16.5, 11.5, 4.3); tree(-10.5, 5., 8, 3.1, dens=.8, hue=(1.05, 1.02, .95)); tree(17.8, 14.5, 9.5, 3.6, hue=(.9, 1, .9))
palm(-4.3, 1.6, 7.4, (-1., -.6)); palm(-7.2, -4.4, 8.6, (.9, .5)); palm(13.6, 19.3, 9.2, (-1., .3)); palm(-5.5, 21.5, 8.2, (.7, .8))
for x, y, r in ((-2.4, -2.6, .6), (-3.2, 8.9, .8), (-2.7, 13.7, .7), (10.7, 9.8, .6), (10.6, 15.2, .75), (-2.9, 18.8, .7), (3.4, 23., .8), (9.6, 21.5, .7)):
    for _ in range(int(55 * r)):
        a, q = rng.random() * 6.28, sqrt(rng.random()) * r; place('daun', (x + cos(a) * q, y + sin(a) * q, .12 + rng.random() * r * .9), rot('z', degrees_(a)), .55 + rng.random() * .4, np.array((.95, 1.1, .8)) * (.55 + rng.random() * .6))


def inside(x, y): return (-1.7 < x < W + 1.75 and -1.6 < y < 20.6)
def grassy(x, y): return .5 + .5 * sin(x * .55 + 1.3 * sin(y * .31)) * cos(y * .47 + .8 * sin(x * .27))
k = 0
while k < 3300:
    a, r = rng.random() * 6.283, 26 * sqrt(rng.random()); x, y = 3.6 + r * cos(a), 8.5 + r * sin(a)
    if inside(x, y) or rng.random() > max(grassy(x, y) - .28, .04) * 1.5 or (9 < x < 14 and -4 < y < 2.4): continue
    place('rumput', (x, y, 0), rot('z', rng.random() * 360), .7 + rng.random() * .9, WHITE * (.75 + rng.random() * .45)); k += 1

# ------------------------------------------------------------------ pack the light atlases
def pack(cs, size):
    lo, hi = 5., 400.
    def attempt(d, commit=False):
        items = []
        for c in cs:
            w, h = max(2, round(c.w * d * c.k)), max(2, round(c.h * d * c.k)); r = h > w and w < size
            items.append((min(w, h), max(w, h), h > w, c))
        items.sort(key=lambda q: (-q[0], -q[1])); x = y = row = 0
        for h, w, tall, c in items:
            w = min(w, size - 4)
            if x + w + 3 > size: x = 0; y += row + 3; row = 0
            if y + h + 3 > size: return False
            if commit: c.xy = (x + 2, y + 2, w - 1, h - 1, tall)
            x += w + 3; row = max(row, h)
        return True
    for _ in range(18):
        m = (lo + hi) / 2; lo, hi = (m, hi) if attempt(m) else (lo, m)
    attempt(lo, True); print('atlas', len(cs), 'charts', round(lo, 1), 'px/m')


for q in charts.values(): pack(q, 2048)


def uv1(ch, st, size):
    x, y, w, h, tall = ch.xy; s, t = (st[:, 1], st[:, 0]) if tall else (st[:, 0], st[:, 1]); return np.c_[(x + s * w) / size, (y + t * h) / size]


def merged(key):
    out = dict(p=[], n=[], uv=[], uv1=[], col=[], t=[]); o = 0
    for q in buckets[key]:
        out['p'].append(q['p']); out['n'].append(q['n']); out['uv'].append(q['uv']); out['col'].append(q['col']); out['t'].append(q['t'] + o); o += len(q['p'])
        out['uv1'].append(uv1(q['c'], q['st'], 2048) if key[0] in BAKED else q['st'])
    return {k: np.concatenate(v) for k, v in out.items()}


# ground: a grid that the light map covers from (-16, -12) to (24, 28)
G0, GS = np.array([-22., -17.]), 51.
n = 65; gx, gy = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); gp = np.c_[gx.ravel() * GS + G0[0], gy.ravel() * GS + G0[1]]
gz = np.array([0. if inside(x, y) else .05 * sin(x * .7) * cos(y * .6) - .02 for x, y in gp]); mixg = np.clip([grassy(x, y) - .2 for x, y in gp], 0, 1)
gi = np.arange((n - 1) * n).reshape(n - 1, n)[:, :-1].ravel()
ground = dict(p=np.c_[gp, gz], n=np.tile((0., 0, 1), (n * n, 1)), uv=gp / REPEAT['tanah'], uv1=np.c_[gx.ravel(), gy.ravel()],
              col=(srgb('#ffe9d2')[None] * (1 - mixg[:, None]) + srgb('#cfd0a0')[None] * mixg[:, None]) * (.86 + .14 * np.sin(gp[:, :1] * .9 + gp[:, 1:] * .5)), t=np.c_[gi, gi + 1, gi + n + 1, gi, gi + n + 1, gi + n].reshape(-1, 3))

meshes = {k: merged(k) for k in buckets}; meshes[('tanah', 'tanah')] = ground
print({'-'.join(k): len(v['t']) for k, v in meshes.items()}, 'verts', sum(len(v['p']) for v in meshes.values())); print({k: (len(v), len(proto[k]['t']) if k in proto else 0) for k, v in inst.items()})

# ------------------------------------------------------------------ GLB
YUP = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.]])


def write_glb(path):
    blob = bytearray(); views, acc, ms, nodes = [], [], [], []
    def add(arr, typ, comp, norm=False, mm=False, target=34962):
        while len(blob) % 4: blob.append(0)
        raw = arr.tobytes(); views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(raw), **({'target': target} if target else {}))); blob.extend(raw)
        if arr.ndim > 1 and arr.strides[0] != arr.dtype.itemsize * dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)[typ]: views[-1]['byteStride'] = arr.strides[0]
        a = dict(bufferView=len(views) - 1, componentType=comp, count=len(arr), type=typ, **({'normalized': True} if norm else {}))
        if mm: a['min'], a['max'] = arr[:, :3].min(0).tolist(), arr[:, :3].max(0).tolist()
        acc.append(a); return len(acc) - 1
    def geom(m, uv=True):
        p = m['p'] @ YUP.T; lo = p.min(0); sc = float((p.max(0) - lo).max()); q = np.zeros((len(p), 4), 'uint16'); q[:, :3] = np.round((p - lo) / sc * 65535)
        nn = np.zeros((len(p), 4), 'int8'); nn[:, :3] = np.round(m['n'] @ YUP.T * 127); c = np.full((len(p), 4), 255, 'uint8'); top = max(1., m['col'].max()); c[:, :3] = np.round(np.clip(m['col'] / top, 0, 1) * 255)
        at = dict(POSITION=add(q, 'VEC3', 5123, True, True), NORMAL=add(nn, 'VEC3', 5120, True), COLOR_0=add(c, 'VEC4', 5121, True))
        if uv: at['TEXCOORD_0'] = add(m['uv'].astype('<f4'), 'VEC2', 5126); at['TEXCOORD_1'] = add(np.round(np.clip(m['uv1'], 0, 1) * 65535).astype('<u2'), 'VEC2', 5123, True)
        t = m['t'].ravel(); big = len(p) > 65535; i = add(t.astype('<u4' if big else '<u2'), 'SCALAR', 5125 if big else 5123, target=34963)
        ms.append(dict(primitives=[dict(attributes=at, indices=i)])); return len(ms) - 1, lo.tolist(), sc, float(top)
    for (g, mat), m in meshes.items():
        i, lo, sc, top = geom(m); nodes.append(dict(name=f'{g}-{mat}', mesh=i, translation=lo, scale=[sc] * 3, extras=dict(top=top)))
    data = {}
    for k, lst in inst.items():
        if k.startswith('jauh_'): continue
        i, lo, sc, top = geom(proto[k], False); Q = YUP
        T = np.array([Q @ a[0] for a in lst]).astype('<f4'); Rm = [Q @ a[1] @ Q.T for a in lst]
        S = np.array([[a[2][0], a[2][2], a[2][1]] for a in lst]); quats = np.array([quat(r) for r in Rm]).astype('<f4'); C = np.array([a[3] for a in lst]).astype('<f4') * top
        nodes.append(dict(name=k, mesh=i, extras=dict(lo=lo, sc=sc), extensions=dict(EXT_mesh_gpu_instancing=dict(attributes=dict(TRANSLATION=add(T, 'VEC3', 5126, target=None), ROTATION=add(quats, 'VEC4', 5126, target=None), SCALE=add(S.astype('<f4'), 'VEC3', 5126, target=None), _COLOR_0=add(C, 'VEC3', 5126, target=None))))))
    sc = dict(nodes=list(range(len(nodes))), extras=dict(atap=roofs, papan=dict(p=at(0, -.034, 1.32).tolist(), a=14)))
    doc = dict(asset=dict(version='2.0', generator='anjung-nyiur/model/build.py'), extensionsUsed=['KHR_mesh_quantization', 'EXT_mesh_gpu_instancing'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[sc], nodes=nodes, meshes=ms, accessors=acc, bufferViews=views)
    while len(blob) % 4: blob.append(0)
    doc['buffers'] = [dict(byteLength=len(blob))]; j = json.dumps(doc, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); print('glb', path.stat().st_size)


write_glb(OUT / 'rumah.glb')
if A.only == 'geo': sys.exit()

# ------------------------------------------------------------------ light, baked in Cycles
import bpy
from PIL import Image
from scipy.ndimage import gaussian_filter
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = A.samples; cy.use_denoising = False; cy.max_bounces = 5; cy.sample_clamp_indirect = 4
AVG = {}
for m in REPEAT:
    f = pathlib.Path(A.tex) / f'{m}.webp'
    if f.exists(): c = np.asarray(Image.open(f).convert('RGB').resize((64, 64)), float) / 255; AVG[m] = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).mean((0, 1))
    else: AVG[m] = np.ones(3)
mats = {}


def material(m, trans=0.):
    if m in mats: return mats[m]
    M = bpy.data.materials.new(m); M.use_nodes = True; nt = M.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'tint'; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*AVG.get(m, np.ones(3)), 1)
    nt.links.new(a.outputs['Color'], x.inputs[6]); nt.links.new(x.outputs[2], b.inputs['Base Color']); mats[m] = M; return M


def mesh_obj(name, parts):
    """parts: list of (material, mesh dict) joined into one object."""
    P, T, U, C, MI, o = [], [], [], [], [], 0
    for i, (m, q) in enumerate(parts): P.append(q['p']); T.append(q['t'] + o); o += len(q['p']); C.append(q['col']); MI.append(np.full(len(q['t']), i)); U.append(q.get('uv1', np.zeros((len(q['p']), 2))))
    P, T, U, C, MI = map(np.concatenate, (P, T, U, C, MI)); me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], T.tolist())
    l = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', l); uv = me.uv_layers.new(name='lm'); uv.data.foreach_set('uv', U[l].ravel())
    ca = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[np.clip(C, 0, 1.6), np.ones(len(C))].ravel()); me.polygons.foreach_set('material_index', MI)
    for m, _ in parts: me.materials.append(material(m))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob


by = lambda g: [(k[1], v) for k, v in meshes.items() if k[0] == g]
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.6; sun.color = (1, .9, .76); sun.angle = radians(1.2); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
from mathutils import Vector
SUN = Vector((.80, -.40, .78)).normalized(); so.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler()
wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True; nt = wo.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0])
rp.color_ramp.elements[0].color = (.68, .78, .81, 1); rp.color_ramp.elements[1].color = (.27, .44, .58, 1); rp.color_ramp.elements[1].position = .75


def bake(ob, name, size, gain):
    im = bpy.data.images.new(name, size, size, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    for s in ob.data.materials:
        nd = s.node_tree.nodes.get('bk') or s.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'bk'; nd.image = im; s.node_tree.nodes.active = nd
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; tot = 0
    for sky, flt in ((1, {'DIRECT', 'INDIRECT'}), (0, {'INDIRECT'})):
        bg.inputs[1].default_value = sky; so.hide_render = bool(sky)
        bpy.ops.object.bake(type='DIFFUSE', pass_filter=flt, margin=3, margin_type='EXTEND', use_clear=True)
        a = np.empty(size * size * 4, 'f4'); im.pixels.foreach_get(a); tot = tot + a.reshape(size, size, 4)[..., :3]
    np.save(OUT / f'{name}.npy', tot); a = np.clip(gaussian_filter(tot, (.7, .7, 0)) / gain, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
    print(name, 'mean', tot.mean(), 'p99', np.percentile(tot, 99.5)); Image.fromarray((a * 255 + .5).astype('uint8')).save(OUT / f'{name}.webp', quality=86, method=6)


if A.only in ('luar', 'dalam', 'tanah'):
    gr = mesh_obj('tanah', [('tanah', ground)]); ext = mesh_obj('luar', by('luar') + (by('atap') if A.only != 'dalam' else [])); inn = mesh_obj('dalam', by('dalam'))
    bake({'luar': ext, 'dalam': inn, 'tanah': gr}[A.only], f'cahaya-{A.only}', A.size, 1.5)
elif A.only == 'langit':
    # the distant tree line, seen from the middle of the plot
    def scatter():
        for i in range(190):
            a = rng.random() * 6.283; r = 38 + 45 * rng.random() ** 1.2; x, y = 3.6 + r * cos(a), 8.5 + r * sin(a)
            if rng.random() < .2: palm(x, y, 9 + rng.random() * 5, far=True, s=1.35)
            else: tree(x, y, 6 + rng.random() * 8 + r * .03, 3.2 + rng.random() * 2.4, True, hue=np.array((1.25 + rng.random() * .6, 1.3 + rng.random() * .3, 1.2 + rng.random() * .5)) * 1.25)
        for i in range(7600):
            a = rng.random() * 6.283; r = 37 + rng.random() ** 1.5 * 22; place('jauh_daun', (3.6 + r * cos(a), 8.5 + r * sin(a), rng.random() * (2.6 + 2.4 * (.5 + .5 * sin(a * 17 + 2 * sin(a * 5))))), rot('z', rng.random() * 360), 1.7 + rng.random() * 1.5, np.array((1.5, 1.55, 1.4)) * (.7 + rng.random() * .7))
    scatter()
    for k in ('daun', 'pelepah'):
        lst = inst['jauh_' + k]; q = proto[k]; o = len(q['p'])
        P = np.concatenate([q['p'] * a[2] @ a[1].T + a[0] for a in lst]); mesh_obj(k, [('licin', dict(p=P, t=np.concatenate([q['t'] + i * o for i in range(len(lst))]), col=np.concatenate([q['col'] * a[3] for a in lst])))])
    big = 400.; mesh_obj('g', [('tanah', dict(p=np.array([(-big, -big, 0), (big, -big, 0), (big, big, 0), (-big, big, 0.)]), t=np.array([[0, 1, 2], [0, 2, 3]]), col=np.tile(srgb('#e6dcc0') * 1.0, (4, 1))))])
    cam = bpy.data.cameras.new('c'); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; co = bpy.data.objects.new('c', cam); co.location = (3.6, 8.5, 2.6); co.rotation_euler = (pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
    cy.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 4096, 2048; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.filepath = str(OUT / 'langit.exr'); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(str(OUT / 'langit.exr')); im.colorspace_settings.name = 'Non-Color'; a = np.empty(4096 * 2048 * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(2048, 4096, 4)[::-1, :, :3]
    a = np.clip(a / 1.5, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); Image.fromarray((a * 255 + .5).astype('uint8')).save(OUT / 'langit.webp', quality=80, method=6)
