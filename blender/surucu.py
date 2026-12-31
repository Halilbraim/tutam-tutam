# Karakterin başı (boyun kökü 0, ileri +Y): koyu, yana taranmış dalgalı saç, hafif sakal. Beden: kisi.py, oynatan: src/kisi.js
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
TEN, CEKET, PANT, GRI, BOT, TABAN, SAC = A(.80, .600, .480), A(.115, .113, .118), A(.092, .092, .098), A(.60, .60, .61), A(.105, .098, .095), A(.060, .058, .058), A(.098, .070, .052)
for _a, _m in dict(srAk=((.80, .77, .74), 0, .20, 0, 0), srIris=((.150, .082, .042), 0, .10, 0, 0), srBebek=((.010, .009, .009), 0, .05, 0, 0), srIsik=((1, 1, 1), 0, .2, .30, 0), srDugme=((.035, .035, .038), 0, .32, 0, 0), srBag=((.16, .155, .15), 0, .8, 0, 0)).items(): MALZEME[_a] = _m


def karis(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]


# ---------------------------------------------------------------- baş: boyun kökü (0,0,0)
C = A(0, .020, .160); GZ = (.0315, .0780, .0040)


@model('surucu')
def surucu_bas(m):
    m.mafsal = (0, 0, 0)
    def kulakl(M): d = S.elips(M, (.0785, -.011, -.004), (.0080, .0165, .0275)); return d
    def yuz(P):
        Q = P - C; M = S.ayna(Q); d = S.elips(Q, (0, -.014, .028), (.0745, .096, .086)); d = S.smin(d, S.elips(Q, (0, .030, -.028), (.0635, .062, .080)), .035); d = S.smin(d, S.elips(Q, (0, .062, -.092), (.0275, .022, .020)), .030)
        d = S.smin(d, S.kapsul(M, (.0570, -.002, -.048), (.0250, .056, -.092), .0165, .0170), .030); d = S.smin(d, S.elips(M, (.0430, .056, -.022), (.0190, .024, .0170)), .022); d = S.smin(d, S.elips(M, (.0330, .063, -.046), (.0230, .023, .0250)), .024)  # çene açısı, elmacık, yanak
        d = S.smin(d, S.kapsul(M, (.0100, .0865, .0215), (.0440, .0730, .0235), .0095, .0085), .016); d = S.oy(d, S.elips(M, (.0315, .0960, .0035), (.0175, .0125, .0115)), .012)  # kaş kemeri, göz çukuru
        d = S.smin(d, S.kapsul(Q, (0, .0860, .0130), (0, .1085, -.0260), .0078, .0112), .013); d = S.smin(d, S.elips(Q, (0, .1090, -.0305), (.0098, .0100, .0088)), .006); d = S.smin(d, S.elips(M, (.0135, .0965, -.0335), (.0076, .0100, .0072)), .006); d = S.oy(d, S.kapsul(M, (.0062, .1060, -.0405), (.0084, .0980, -.0400), .0028, .0034), .003)
        d = S.smin(d, S.elips(Q, (0, .0800, -.0600), (.0270, .0190, .0190)), .016); d = S.smin(d, S.elips(Q, (0, .0960, -.0572), (.0210, .0082, .0054)), .005); d = S.smin(d, S.elips(Q, (0, .0948, -.0685), (.0190, .0090, .0066)), .005); d = S.oy(d, S.zincir(M, [(0, .1045, -.0628), (.0120, .1000, -.0624), (.0245, .0880, -.0632)], [.0016, .0016, .0012], 4), .004); d = S.oy(d, S.elips(Q, (0, .0960, -.0790), (.0160, .0060, .0042)), .008)
        kl = kulakl(M); kl = S.oy(kl, S.elips(M, (.0868, -.0075, .0010), (.0070, .0098, .0165)), .003); d = S.smin(d, kl, .006)
        b = S.kapsul(P, (0, .006, -.040), (0, .008, .105), .0430, .0515); b = S.smin(b, S.kapsul(S.ayna(P), (.046, -.004, .100), (.012, .040, .002), .0120, .0100), .018); b = S.smin(b, S.elips(P, (0, .055, .058), (.0110, .0120, .0140)), .016); d = S.smin(d, b, .020)
        e = M - A(*GZ); r = np.linalg.norm(e, axis=1); ey = e[:, 2] - .10 * e[:, 0]; kap = np.minimum(np.maximum(r - .0148, .0045 - ey - 13. * e[:, 0] ** 2), np.maximum(r - .0142, ey + .0062 - 10. * e[:, 0] ** 2)); d = S.smin(d, kap, .0030); return d + 0 * r
    def sakal_m(P):
        Q = P - C; M = S.ayna(Q); x, y, z = M[:, 0], Q[:, 1], Q[:, 2]; ag = np.sqrt((x / .0235) ** 2 + ((z + .0628) / .0095) ** 2); ust = -.044 - .10 * np.maximum(y - .06, 0) + 1.55 * np.maximum(.058 - y, 0) * .55 + .25 * np.maximum(x - .040, 0)
        yog = np.clip(.95 * S.gecis(.034, .016, x) * S.gecis(-.070, -.082, z) + .26 * S.gecis(.050, .072, -z) + .40 * S.gecis(.030, .018, x) * S.gecis(-.057, -.050, z) * 1.9 + .24, 0, 1)  # çenede koyu, yanakta ve bıyıkta seyrek
        return np.clip(S.gecis(.012, -.018, z - ust + .003 * S.gur(P, 120)) * S.gecis(-.128, -.108, z) * S.gecis(.95, 1.25, ag) * S.gecis(-.010, .010, y) * yog, 0, 1)
    tel_ = lambda P: S.gur(P * A(1, 1, .35), 330, 3.)
    def f(P): return yuz(P) - sakal_m(P) * (.0014 + .0010 * tel_(P))
    def boya(P, N):
        Q = P - C; M = S.ayna(Q); n = S.fbm(P, 42, 3); r = TEN * (1 + .10 * n[:, None]); kz = np.clip(.75 * np.exp(-(np.linalg.norm(M - A(.044, .070, -.028), axis=1) / .022) ** 2) + .45 * np.exp(-(np.linalg.norm(Q - A(0, .118, -.031), axis=1) / .013) ** 2) + .6 * S.gecis(.004, 0, kulakl(M)), 0, 1); r = r * (1 - kz[:, None] * A(.02, .19, .20)) * (1 - .42 * S.gecis(.0025, -.0020, S.elips(M, (.0868, -.0075, .0010), (.0070, .0098, .0165))))[:, None]
        ag = np.sqrt((M[:, 0] / .0225) ** 2 + ((Q[:, 2] + .0630) / .0098) ** 2); du = S.gecis(1.02, .80, ag) * (Q[:, 1] > .078); r = karis(r, A(.62, .345, .300), du * .85); r = karis(r, A(.34, .16, .14), np.exp(-((Q[:, 2] + .0628) / .0014) ** 2) * S.gecis(.026, .020, M[:, 0]) * (Q[:, 1] > .082) * .8)
        g = np.linalg.norm(M - A(*GZ), axis=1); r = karis(r, r * A(.72, .60, .58), S.gecis(.026, .016, g) * .55); kirp = S.gecis(.0022, .0004, np.abs(M[:, 2] - GZ[2] - .0045 - .10 * (M[:, 0] - GZ[0]))) * S.gecis(.0170, .0150, g) * (Q[:, 1] > .082); r = karis(r, SAC * .5, kirp * .9)
        r = karis(r, SAC * A(1.15, 1.30, 1.45) * (1 + .8 * tel_(P))[:, None], sakal_m(P) * (.62 + .30 * tel_(P))); return r, 0, np.where(sakal_m(P) > .5, .85, np.where(du > .5, .40, .54)), 0, 0
    S.yont(m, f, (-.10, -.13, -.075), (.10, .150, .290), .0024, 15000, boya)
    for s in (-1, 1):
        g = tuple(C + A(s * GZ[0], GZ[1], GZ[2])); m.kure(.01300, g, 'srAk', bol=3); m.kure(.0098, (g[0] - s * .0002, g[1] + .0052, g[2]), 'srIris', (.78, .93, .78), 3); m.kure(.0056, (g[0] - s * .0002, g[1] + .0098, g[2]), 'srBebek', (.64, .95, .64), 3); m.kure(.0011, (g[0] + .0022, g[1] + .0141, g[2] + .0022), 'srIsik', bol=1)
    # kaş, saç
    def kas(P): M = S.ayna(P - C); return S.zincir(M, [(.0125, .0950, .0225), (.0260, .0932, .0262), (.0410, .0832, .0268), (.0525, .0715, .0205)], [.0030, .0041, .0034, .0010], 6, (1, .75, 1)) - .0005 * np.sin(M[:, 0] * 2600 + M[:, 2] * 1700)
    S.yont(m, kas, (-.064, .06, .16), (.064, .13, .20), .0013, 1600, lambda P, N: (SAC * (1 + .6 * tel_(P))[:, None], 0, .85, 0, 0))
    # saç: yanlar kısa, üst dalgalı; alından yukarı kalkıp yana ve arkaya taranmış tutamlar
    rg = np.random.default_rng(11); tutam = []
    for i in range(34):
        x0 = -.052 + .104 * ((i % 12) + .5) / 12 + rg.uniform(-.003, .003); kat_ = i // 12; y0 = (.066 - .30 * abs(x0) ** 1.0 * .9) - .034 * kat_; z0 = .058 + .017 * kat_ - 6. * x0 * x0 * (1 - .3 * kat_)
        yan = .016 + .012 * rg.random(); boy_ = rg.uniform(.85, 1.15); tutam.append(([(x0, y0, z0 + .004), (x0 + yan * .35, y0 + .010 - .004 * kat_, z0 + .030 * boy_), (x0 + yan * 1.1, y0 - .022, z0 + .050 * boy_ - .016 * kat_), (x0 + yan * 1.7, y0 - .056, z0 + .046 * boy_ - .022 * kat_)], [.0060, .0098, .0090, .0035]))
    def sac(P):
        Q = P - C; M = S.ayna(Q); x, y, z = M[:, 0], Q[:, 1], Q[:, 2]; d = S.elips(Q, (0, -.015, .030), (.0785, .1000, .0895)); d = S.smin(d, S.elips(Q, (.002, -.006, .080), (.0580, .0700, .0340)), .020)
        yakin = z > .035; T = np.full(len(P), 1e9, dtype=np.float32)
        for nk, rk in tutam: T = np.minimum(T, S.zincir(Q, nk, rk, 3))
        d = S.smin(d, T, .0040) - .0022 * S.gur(P * A(1, .6, 1), 62, 1.7) * S.gecis(.03, .07, z); tel = np.sin((Q[:, 0] - .42 * (Q[:, 2] - .06)) * 1050 + 3.2 * S.gur(P, 38)); yanlar = np.sin(np.arctan2(Q[:, 0], -y) * 60 + 2.5 * S.gur(P, 44)); d = d - .0006 * np.where(yakin & (y > -.05), tel, yanlar) - .0004 * tel_(P)
        cizgi = .036 + .019 * S.gecis(.022, .058, y) - .005 * np.exp(-(x / .013) ** 2) + .0022 * S.gur(P, 95)  # alın çizgisi
        fv = np.maximum(np.abs(y - .0155) - .0085, -.024 - z); arka = np.maximum(-.050 + .9 * np.maximum(y + .030, 0) - z, y - .002 - .3 * np.maximum(z, 0)); return S.smax(d, np.minimum(np.minimum(arka, fv), cizgi - z), .0035)
    S.yont(m, sac, (-.11, -.14, .08), (.11, .13, .32), .0026, 11000, lambda P, N: (SAC * (1.35 + .9 * tel_(P) + .45 * S.gur(P, 60))[:, None], 0, .84, 0, 0))
