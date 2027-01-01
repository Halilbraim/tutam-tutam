# Karakterin şapkaları ve gözlükleri (oynatan ve boyayan: src/kisi.js; yüz, saç ve sakal insan.py). Boyun kökü (0, 0, 0), ileri +Y, yukarı +Z.
from araclar import *
import numpy as np
import sdf as S
from kisi import kumas, DUZ, ORGU, LASTIK, DOKUMA, DERI, BANT

A = lambda *c: np.array(c, dtype=np.float32)
C = A(0, .020, .160)                    # başın ortası, göz hizası
tepe = lambda s, w: np.exp(-(s / w) ** 2)

# ---------------------------------------------------------------- şapkalar ve gözlükler: kumaş kanalları kisi.py ile aynı (1 = birinci, .5 = ikinci renk)
tac = lambda Q, k=0.: S.elips(Q, (0, -.0140, .0300), (.0845 + k, .1035 + k, .0930 + k))


@model('bas')
def bas_sapka_kep(m):
    """altı dilimli kep: dikişler, düğme, kıvrık siper, arkada ayar bandı"""
    m.mafsal = (0, 0, 0); cizgi = lambda Q: .046 + .10 * Q[:, 1]
    def tacl(P):
        Q = P - C; a = np.arctan2(Q[:, 0], Q[:, 1] + .014); r = np.linalg.norm(Q[:, :2] - A(0, -.014), axis=1); dk = np.abs((a / (math.pi / 3) + 100.5) % 1 - .5) * (math.pi / 3) * np.maximum(r, .004); d = tac(Q) - .0016 * S.gecis(.0045, .0015, np.abs(dk - .003)) + .0016 * tepe(dk, .0009) - .0010 * S.gur(P, 30, 2.); d = np.maximum(d, -tac(Q, -.0042)); d = np.maximum(d, cizgi(Q) - Q[:, 2])
        arka = ((Q[:, 0] / .030) ** 2 + ((Q[:, 2] - cizgi(Q)) / .030) ** 2 < 1) & (Q[:, 1] < -.05); return np.where(arka, np.maximum(d, .0012), d)
    def siper(P):
        Q = P - C; x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]; yz = .0520 - 4.6 * x * x - .16 * (y - .075); al = np.sqrt((x / .0780) ** 2 + ((y - .058) / .1020) ** 2); d = np.maximum(np.abs(z - yz) - .0021, (al - 1) * .078); d = np.maximum(d, -tac(Q, -.002)); d = d + .0005 * (np.abs(np.sin(al * 60)) < .12) * (al > .55); return np.maximum(d, .035 - y) * .85
    S.yont(m, tacl, (-.10, -.13, .19), (.10, .11, .30), .0024, 7000, kumas(DOKUMA, 1, .9, 1., .08)); S.yont(m, siper, (-.09, .04, .15), (.09, .19, .23), .0022, 2800, kumas(DOKUMA, .5, .9, 1., .08)); m.kure(.0062, (0, .006, .2845), 'kiBag', (1, 1, .5), 2)
    S.yont(m, lambda P: np.maximum(np.abs(tac(P - C, .0006)) - .0016, np.maximum(np.abs(P[:, 2] - C[2] - cizgi(P - C) - .006) - .0060, P[:, 1] + .03)), (-.10, -.13, .17), (.10, -.02, .23), .0024, 900, kumas(DERI, 0, .7, .22))


@model('bas')
def bas_sapka_hasir(m):
    """geniş kenarlı hasır şapka, takım renginde kuşak"""
    m.mafsal = (0, 0, 0)
    def f(P):
        Q = P - C; x, y, z = Q[:, 0], Q[:, 1] + .008, Q[:, 2] - .050; r = np.sqrt((x / 1.0) ** 2 + (y / 1.10) ** 2); ken = -.16 * np.maximum(r - .10, 0) + 5.5 * np.maximum(np.abs(x) - .09, 0) ** 2 + .004 * S.gur(P, 13, 3.); d1 = np.maximum(np.abs(z - ken) - .0022, r - .178); ust = S.smax(r - (.0885 - .13 * np.maximum(z, 0)), z - .070 + .0065 * tepe(x, .022), .018); d2 = np.maximum(np.maximum(ust, -(ust + .0040)), -.002 - z); d = S.smin(d1, d2, .006); d = np.maximum(d, -np.maximum(r - .0840 + .13 * np.maximum(z, 0), z - .054)); return d - .0009 * np.abs(np.sin(r * 640 + z * 500)) + .0006
    S.yont(m, f, (-.20, -.22, .17), (.20, .21, .30), .0028, 11000, lambda P, N: (np.clip(A(.86, .70, .42) * (.80 + .30 * S.fbm(P, 30, 3)[:, None] + .25 * (S.gur(P * A(1, 1, 3), 160)[:, None])), 0, 1), 0, .88, .08, 0))
    S.yont(m, lambda P: np.maximum(np.abs(np.sqrt(P[:, 0] ** 2 + ((P[:, 1] - .012) / 1.10) ** 2) - (.0892 - .13 * np.maximum(P[:, 2] - .210, 0))) - .0022, np.abs(P[:, 2] - .2265) - .0125), (-.11, -.12, .19), (.11, .13, .26), .0026, 1500, kumas(DOKUMA, 1, .9, 1., .08))


@model('bas')
def bas_sapka_bere(m):
    """kıvrık kenarlı örgü bere"""
    m.mafsal = (0, 0, 0); ck = lambda Q: .030 + .16 * Q[:, 1]
    def f(P): Q = P - C; u = Q[:, 2]; return np.maximum(S.smin(tac(Q, .0005), S.elips(Q, (0, -.030, .078), (.066, .074, .062)), .03) - .0022 * S.gur(P, 22) - .0012 * np.cos(np.arctan2(Q[:, 0], Q[:, 1] + .014) * 40), ck(Q) + .006 - u)
    def kenar(P): Q = P - C; u = Q[:, 2] - ck(Q) - .018; return np.sqrt(np.maximum(np.abs(tac(Q, .0045)) - .0020, 0) ** 2 + np.maximum(np.abs(u) - .015, 0) ** 2) - .0035 - .0011 * np.cos(np.arctan2(Q[:, 0], Q[:, 1] + .014) * 40)
    S.yont(m, f, (-.11, -.15, .17), (.11, .11, .32), .0026, 6000, kumas(LASTIK, 1)); S.yont(m, kenar, (-.11, -.14, .15), (.11, .12, .25), .0024, 4500, kumas(LASTIK, .5))


@model('bas')
def bas_sapka_kulaklik(m):
    """gürültüden koruyan iş kulaklığı"""
    m.mafsal = (0, 0, 0); M_ = lambda P: S.ayna(P - C)
    S.yont(m, lambda P: np.maximum(S.zincir(M_(P), [(0, -.010, .1270), (.0420, -.010, .1180), (.0800, -.011, .0780), (.0950, -.013, .0350)], [.0052, .0050], 6, (1, 2.2, 1)), -M_(P)[:, 0] * 0 - 1), (-.11, -.05, .17), (.11, .04, .31), .0024, 1800, kumas(DUZ, 0, .45, .10))
    kap = lambda P, k=0.: S.elips(M_(P), (.0960 + k, -.0130, -.0020), (.0150, .0300, .0390))
    S.yont(m, lambda P: S.smax(kap(P) - .002, .0900 - M_(P)[:, 0], .004), (-.125, -.06, .10), (.125, .04, .22), .0024, 3600, kumas(DUZ, 1, .32, 1., .04)); S.yont(m, lambda P: S.smax(S.elips(M_(P), (.0840, -.0130, -.0020), (.0090, .0330, .0420)), M_(P)[:, 0] - .0902, .003), (-.10, -.06, .10), (.10, .04, .22), .0024, 1600, kumas(DERI, 0, .6, .16))


def cerceve(m, L, r, renk=.07):
    """gözlük: L = camın çevresi (x, z), köprü ve saplar"""
    yy = lambda x: .0900 - 2.7 * max(0, abs(x) - .018) ** 1.5; n = [(x, yy(x), z) for x, z in L]; k = kumas(DUZ, 0, .25, renk, .02)
    S.yont(m, lambda P: S.zincir(S.ayna(P - C), n + n[:1], [r, r], 2), (-.07, .05, .12), (.07, .12, .20), .0012, 2600, k); xd = max(x for x, _ in L); zd = [z for x, z in L if x == xd][0]; xi = min(x for x, _ in L); zi = [z for x, z in L if x == xi][0]
    S.yont(m, lambda P: np.minimum(S.zincir(S.ayna(P - C), [(0, .0945, zi + .004), (xi * .6, .0930, zi + .0035), (xi + .001, yy(xi), zi)], [r * .95, r], 3), S.zincir(S.ayna(P - C), [(xd - .0005, yy(xd), zd), (xd + .0070, yy(xd) - .008, zd + .0010), (.0780, .030, zd + .0010), (.0825, -.008, .0150), (.0810, -.026, .0020)], [r, r, r * .9, r * .9, r * 1.1], 4)), (-.10, -.03, .12), (.10, .12, .20), .0015, 1900, k); return yy


YUVAR = [(.0335 + .0200 * math.cos(a), -.0010 + .0190 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 19)[:-1]]
DAMLA = [(.0135, .0100), (.0200, .0140), (.0330, .0150), (.0470, .0135), (.0545, .0080), (.0540, -.0020), (.0480, -.0130), (.0380, -.0185), (.0270, -.0165), (.0180, -.0090), (.0140, .0010)]


@model('bas')
def bas_gozluk_yuvarlak(m): m.mafsal = (0, 0, 0); cerceve(m, YUVAR, .00125, .09)


@model('bas')
def bas_gozluk_gunes(m):
    """damla camlı güneş gözlüğü"""
    m.mafsal = (0, 0, 0); yy = cerceve(m, DAMLA, .00130, .05); K_ = np.array(DAMLA); mr_ = K_.mean(0)
    def cam(P):
        M = S.ayna(P - C); q = M[:, [0, 2]]; d = np.full(len(P), -1e9, dtype=np.float32)
        for a, b in zip(DAMLA, DAMLA[1:] + DAMLA[:1]): t = np.array(b) - np.array(a); n = np.array([t[1], -t[0]]) / np.hypot(*t); n = n if (mr_ - a) @ n < 0 else -n; d = np.maximum(d, (q - a) @ n)
        y = .0900 - 2.7 * np.maximum(0, np.abs(M[:, 0]) - .018) ** 1.5; return np.maximum(np.abs(M[:, 1] - y) - .0008, d)
    S.yont(m, cam, (-.07, .05, .12), (.07, .12, .20), .0012, 1800, lambda P, N: (np.clip(A(.045, .040, .038) + S.gecis(.168, .142, P[:, 2])[:, None] * A(.14, .09, .05), 0, 1), .2, .05, 0, 0))
