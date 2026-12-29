# Koyun: gövde, baş ve bacak ayrı yontulur (sdf.py), oyunda ayrı ayrı oynar. İleri = +Y, zemin z = 0.
from araclar import *
import numpy as np
import sdf as S

YUN, GOLGE, YUZ, YUZ2 = (np.array(c, dtype=np.float32) for c in ((.93, .90, .82), (.66, .59, .47), (.20, .165, .14), (.36, .29, .24)))


def kivir(P, s, k=0.):  # yün bukleleri: her hücrede yuvarlak bir tutam. 0 aradaki çukur, 1 tepe
    Q = P * s + k; H = np.floor(Q).astype(np.int64); en = np.full(len(P), 9., dtype=np.float32)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for l in (-1, 0, 1):
                C = H + np.array((i, j, l)); h = C[:, 0] * 73856093 ^ C[:, 1] * 19349663 ^ C[:, 2] * 83492791
                o = np.stack([((h * m + c) % 1009) / 1009. for m, c in ((7919, 11), (6101, 503), (4909, 227))], 1); en = np.minimum(en, ((C + .1 + .8 * o - Q) ** 2).sum(1))
    return np.sqrt(np.clip(1 - en / .62, 0, 1))


def yun_renk(P, s, k=0.):
    t = np.clip(kivir(P, s, k) * 1.05 + .02 + .30 * S.gur(P, 5, 3.1), 0, 1)[:, None]; return GOLGE + (YUN - GOLGE) * t


def yun(d, P, s=11., g=.040):
    return d - g * (kivir(P, s) - .6)


@model('koyun')
def koyun_govde(m):
    def ham(P):
        d = S.elips(P, (0, -.03, .53), (.235, .36, .225)); d = S.smin(d, S.elips(P, (0, .23, .58), (.185, .20, .20)), .10); d = S.smin(d, S.kapsul(P, (0, .28, .60), (0, .36, .66), .13, .095), .07)
        d = S.smin(d, S.elips(P, (0, -.27, .53), (.20, .17, .195)), .08); M = S.ayna(P)
        for y in (.20, -.25): d = S.smin(d, S.elips(M, (.105, y, .40), (.068, .088, .115)), .075)  # omuz ve but: bacağa doğru incelen yün
        return S.smin(d, S.kapsul(P, (0, -.40, .60), (0, -.455, .47), .045, .034), .03)
    f = lambda P: yun(yun(ham(P), P, 15., .0085), P, 7., .006)  # iri kıvrımın üstünde küçük bukleler
    S.yont(m, f, (-.36, -.58, .22), (.36, .52, .90), .0075, 7000, lambda P, N: ((yun_renk(P, 15.) * .7 + yun_renk(P, 7.) * .3) * (.80 + .20 * S.gecis(.28, .55, P[:, 2]))[:, None], 0, 1., 0, 0), False)


@model('koyun')
def koyun_bas(m):
    m.mafsal = (0, .36, .62); c = np.array(m.mafsal, dtype=np.float32)
    def yuz(P):
        Q = S.ayna(P - c); d = S.kapsul(Q, (0, .02, .035), (0, .10, .015), .072, .066); d = S.smin(d, S.kapsul(Q, (0, .10, .0), (0, .205, -.075), .058, .040), .045); d = S.smin(d, S.kapsul(Q, (0, -.03, -.01), (0, .03, .02), .085, .075), .05)
        d = S.smin(d, S.elips(Q, (.045, .115, .035), (.028, .034, .022)), .018); d = S.oy(d, S.elips(Q, (.056, .125, .022), (.018, .020, .014)), .008)  # kaş ve göz çukuru
        d = S.oy(d, S.kapsul(Q, (.014, .243, -.075), (.022, .232, -.066), .006, .005), .006); d = S.oy(d, S.kapsul(Q, (0, .236, -.098), (.034, .185, -.092), .0035, .003), .005)  # burun deliği, ağız
        kulak = S.zincir(Q, [(.060, .03, .055), (.105, .035, .052), (.150, .045, .030), (.180, .05, .008)], [.018, .030, .026, .010], 4, (1, .8, .42)); return S.smin(d, kulak, .02)
    def tepe(P):
        Q = P - c; d = S.elips(Q, (0, .035, .085), (.072, .080, .055)); d = S.smin(d, S.elips(Q, (0, -.045, .0), (.105, .075, .115)), .04); return yun(d, P, 15., .012)
    goz = lambda P: S.kure(S.ayna(P - c), (.054, .124, .021), .0165)
    f = lambda P: np.minimum(S.smin(yuz(P), tepe(P), .008), goz(P))
    def boya(P, N):
        a, b, g = yuz(P), tepe(P), goz(P); Q = S.ayna(P - c); r = YUZ + (YUZ2 - YUZ) * np.clip(S.gecis(.17, .24, Q[:, 1]) * .8 + .5 * S.gur(P, 30) + .2, 0, 1)[:, None]
        ic = (S.gecis(.10, .16, Q[:, 0]) * (N[:, 1] > .2))[:, None]; r = r * (1 - ic * .5) + np.array((.62, .42, .38), dtype=np.float32) * ic * .5
        y = (b < a)[:, None]; r = np.where(y, yun_renk(P, 17.), r); gz = g < np.minimum(a, b) + .0008; q = Q - np.array((.054, .124, .021), dtype=np.float32); bebek = np.abs(q[:, 2]) < .0048
        r = np.where(gz[:, None], np.where(bebek[:, None], np.array((.02, .02, .02)), np.array((.78, .52, .16))), r); return r, 0, np.where(gz, .12, np.where(b < a, .965, .72)), 0, 0
    S.yont(m, f, (-.24, .18, .42), (.24, .66, .80), .006, 1700, boya, False)


@model('koyun')
def koyun_bacak(m):
    m.mafsal = (0, 0, .35)
    def f(P):
        d = S.zincir(P, [(0, 0, .37), (0, .012, .26), (0, .004, .185), (0, -.004, .10), (0, .004, .045)], [.046, .034, .029, .021, .025], 4); d = S.smin(d, S.kapsul(P, (0, .006, .035), (0, .016, .014), .025, .029), .014)
        d = S.oy(d, S.kapsul(P, (0, .055, .0), (0, .012, .03), .0045, .003), .004); d = np.maximum(d, .001 - P[:, 2]); return S.smin(d, yun(S.kapsul(P, (0, 0, .37), (0, .006, .285), .058, .036), P, 18., .006), .016)
    def boya(P, N):
        z = P[:, 2]; y = S.gecis(.262, .285, z)[:, None]; t = S.gecis(.030, .040, z)[:, None]; r = np.array((.07, .06, .055)) * (1 - t) + (YUZ + (YUZ2 - YUZ) * .3) * t; return r * (1 - y) + yun_renk(P, 17.) * y, 0, np.where(z < .035, .45, .85 + .10 * S.gecis(.262, .30, z)), 0, 0
    S.yont(m, f, (-.10, -.10, -.02), (.10, .11, .44), .0048, 520, boya, False)
