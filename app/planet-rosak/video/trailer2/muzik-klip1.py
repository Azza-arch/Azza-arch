"""Muzik klip 1: guna alat muzik yang sama seperti muzik.py, dengan susunan pendek. Guna: python3 muzik-klip1.py <folder rakaman> <keluar.wav>"""
import re, sys
from pathlib import Path
D, KE = sys.argv[1:3]; f = Path(__file__).parent / 'muzik.py'; s = f.read_text()
def r(a, b):
    global s
    if s.count(a) != 1: raise SystemExit(f'muzik.py berubah: {a}')
    s = s.replace(a, b)
r("PANJANG = 37.5", "PANJANG = 15.5"); i = s.index("BAR = ["); j = s.index("\nfor b, k in enumerate(BAR)")
s = s[:i] + """BAR = [Am, Fj, C, G, Am, G, C, Fj]
LAGU = {0: [81, 0, 84, 88], 1: [81, 84, 89, 84], 2: [79, 84, 88, 84], 3: [79, 83, 86, 83], 4: [81, 84, 88, 91], 5: [86, 83, 79, 83], 6: [88, 0, 84, 0], 7: [81, 0, 84, 0]}""" + s[j:]
r("kuat = 11 <= b <= 15; gerak = 4 <= b <= 7; tutup = b >= 16", "kuat = b <= 5; gerak = False; tutup = b >= 6"); r("20.1, .13)", "10.1, .10)"); r("22, .75)", "0, .55)"); r("22, .07)", "0, .05)"); r("- .5, .04, pn)", "- .5, .04, pn)")
s = re.sub(r"for w0, pn in \(.*?\)\): s = \.95", "for w0, pn in ((11.6, 0),): s = .95", s); s = re.sub(r"for w0, a, z, v in \[.*\]: letak", "for w0, a, z, v in [(.12, 380, 760, .16), (8.5, 420, 840, .16), (12, 260, 640, .3), *[(12.63 + i * .056, 520 + 60 * i, 700 + 70 * i, .1) for i in range(5)], (13.6, 480, 820, .14), *[(13.93 + i * .096, 420 + 60 * i, 700 + 80 * i, .13) for i in range(4)]]: letak", s)
r("np.exp(-t * 3), 32, .4)", "np.exp(-t * 3), 12, .4)"); s = re.sub(r"for n, m0, a, z in \(.*\)\):", "for n, m0, a, z in (('larian', 0, 0, 11.6),):", s); r("n in ('lari2', 'lari3')", "True"); r(".30 * v)", ".42 * v)")
sys.argv = [str(f), D, D, KE]; exec(compile(s, 'muzik-klip1', 'exec'), {'__file__': str(f), '__name__': '__main__'})
