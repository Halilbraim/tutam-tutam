# Koyun (Akkaraman): gövde, boyun, baş ve iki parçalı bacaklar ayrı yontulur (sdf.py), oyunda ayrı ayrı oynar (src/yuru.js).
# İleri = +Y, zemin z = 0. Gözü, ağzı ve ayağı kara, gerisi krem; geniş yağlı kuyruk.
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
YUN, GOLGE, KIL, KARA, PEMBE = A(.96, .93, .86), A(.80, .73, .62), A(.90, .86, .78), A(.085, .070, .065), A(.78, .56, .50)
MALZEME['kyGoz'] = ((.42, .25, .08), 0, .10, 0, 0); MALZEME['kyBebek'] = ((.012, .010, .010), 0, .06, 0, 0); MALZEME['kyIsik'] = ((1, 1, 1), 0, .2, .32, 0)


def kivir(P, s, k=0.):  # yün bukleleri: her hücrede yuvarlak bir tutam. 0 aradaki çukur, 1 tepe
    Q = P * s + k; H = np.floor(Q).astype(np.int64); en = np.full(len(P), 9., dtype=np.float32)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for l in (-1, 0, 1):
                C = H + np.array((i, j, l)); h = C[:, 0] * 73856093 ^ C[:, 1] * 19349663 ^ C[:, 2] * 83492791
                o = np.stack([((h * m + c) % 1009) / 1009. for m, c in ((7919, 11), (6101, 503), (4909, 227))], 1); en = np.minimum(en, ((C + .1 + .8 * o - Q) ** 2).sum(1))
    return np.sqrt(np.clip(1 - en / .62, 0, 1))


def yun_renk(P, s=24.):
    t = np.clip(kivir(P, s) * .95 + .16 + .18 * S.gur(P, 4, 3.1), 0, 1)[:, None]; return GOLGE + (YUN - GOLGE) * t


def yun(d, P, g=1.):  # iri lüle kümelerinin üstünde küçük bukleler: siluet de kıvır kıvır görünür
    return d - g * (.011 * (kivir(P, 24.) - .55) + .008 * (kivir(P, 11., .37) - .6))


def karis(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]


@model('koyun')
def koyun_govde(m):
    def ham(P):
        M = S.ayna(P); d = S.elips(P, (0, -.01, .555), (.205, .33, .195)); d = S.smin(d, S.elips(P, (0, .20, .555), (.175, .17, .205)), .09)     # göğüs kafesi, omuz
        d = S.smin(d, S.elips(P, (0, -.25, .575), (.190, .165, .175)), .09); d = S.smin(d, S.elips(P, (0, .30, .47), (.095, .080, .110)), .07)  # sağrı, döş
        d = S.smin(d, S.elips(M, (.105, .215, .425), (.066, .088, .115)), .06); d = S.smin(d, S.elips(M, (.110, -.245, .435), (.074, .112, .125)), .06)  # kol ve but
        k = S.elips(P, (0, -.415, .525), (.098, .052, .130)); k = S.smin(k, S.elips(M, (.045, -.425, .455), (.058, .046, .075)), .03); d = S.smin(d, k, .035); return S.smin(d, S.elips(P, (0, -.455, .375), (.022, .020, .045)), .03)  # yağlı kuyruk
    kir = lambda P: 1 - .16 * S.gecis(.46, .30, P[:, 2])
    S.yont(m, lambda P: yun(ham(P), P), (-.34, -.56, .22), (.34, .48, .86), .0070, 9500, lambda P, N: (yun_renk(P) * kir(P)[:, None], 0, 1., 0, 0), False)


@model('koyun')
def koyun_boyun(m):
    m.mafsal = (0, .24, .60)
    f = lambda P: yun(S.smin(S.kapsul(P, (0, .20, .58), (0, .345, .70), .148, .112), S.kapsul(P, (0, .345, .70), (0, .455, .800), .110, .080), .06), P, .9)
    S.yont(m, f, (-.22, .0, .36), (.22, .60, .95), .0070, 3000, lambda P, N: (yun_renk(P), 0, 1., 0, 0), False)


@model('koyun')
def koyun_bas(m):
    m.mafsal = (0, .46, .80); c = A(0, .47, .83); GZ = (.0535, .078, .012)
    def yuz(P):
        Q = P - c; M = S.ayna(Q); d = S.kapsul(Q, (0, -.02, .008), (0, .06, -.008), .068, .062); d = S.smin(d, S.kapsul(Q, (0, .06, -.015), (0, .200, -.105), .054, .037), .05); d = S.smin(d, S.kapsul(Q, (0, .0, -.052), (0, .165, -.122), .038, .025), .035)
        d = S.smin(d, S.elips(Q, (0, .130, -.030), (.028, .066, .030)), .03); d = S.smin(d, S.elips(M, (.047, .080, .032), (.024, .032, .015)), .016); d = S.smin(d, S.elips(M, (.036, .070, -.045), (.028, .050, .034)), .03)  # koç burnu, kaş, yanak
        d = S.smin(d, S.elips(M, (.013, .226, -.108), (.020, .020, .020)), .014); e = M - A(*GZ); r = np.linalg.norm(e, axis=1)
        d = S.oy(d, S.elips(M, (.060, .080, .012), (.018, .021, .013)), .008); kapak = np.minimum(np.maximum(r - .0172, .0050 - e[:, 2] + .10 * e[:, 1]), np.maximum(r - .0168, e[:, 2] + .0065)); d = S.smin(d, kapak, .004)
        d = S.oy(d, S.zincir(M, [(.009, .247, -.100), (.018, .241, -.093), (.0245, .228, -.092)], [.0030, .0048, .0024], 3), .004); d = S.oy(d, S.zincir(M, [(0, .243, -.116), (0, .2425, -.124), (.014, .236, -.130), (.034, .180, -.118)], [.0018, .0022, .0026, .0016], 4), .004)
        return S.smin(d, kulak(M), .014)
    def kulak(M):
        d = S.zincir(M, [(.058, .012, .032), (.098, .008, .030), (.140, .006, .006), (.166, .012, -.030)], [.016, .031, .028, .008], 5, (1, .55, 1)); return S.oy(d, S.zincir(M, [(.082, .026, .024), (.112, .024, .018), (.146, .024, -.008)], [.010, .018, .010], 4, (1, .5, 1)), .006)
    def tepe(P):  # alın perçemi ve ense yünü
        Q = P - c; d = S.elips(Q, (0, .018, .058), (.056, .060, .038)); d = S.smin(d, S.elips(Q, (0, -.045, .000), (.086, .058, .084)), .04); return yun(d, P, .8)
    f = lambda P: S.smin(yuz(P), tepe(P), .006)
    def boya(P, N):
        Q = P - c; M = S.ayna(Q); n = S.gur(P, 34) * .5 + S.gur(P, 90) * .3; r = np.broadcast_to(KIL, P.shape) * (1 + .10 * n[:, None]); e = np.linalg.norm((M - A(*GZ)) * A(1, .85, 1.1), axis=1)
        kara = np.clip(S.gecis(.036, .026, e + .012 * n) + S.gecis(.165, .195, Q[:, 1] + .03 * n) + S.gecis(.128, .150, M[:, 0] + .02 * n), 0, 1); r = karis(r, KARA, kara)
        ic = S.gecis(.004, -.003, S.zincir(M, [(.082, .026, .024), (.112, .024, .018), (.146, .024, -.008)], [.010, .018, .010], 4, (1, .5, 1))) * S.gecis(.10, .4, N[:, 1]); r = karis(r, PEMBE * .8, ic * .8)
        b = tepe(P) < yuz(P); r = np.where(b[:, None], yun_renk(P), r); isl = S.gecis(.215, .235, Q[:, 1]); return r, 0, np.where(b, .965, np.where(isl > .5, .42, .78)), 0, 0
    S.yont(m, f, (-.20, .28, .62), (.20, .76, .97), .0036, 7000, boya, False)
    for s in (-1, 1):
        g = tuple(c + A(s * GZ[0], GZ[1], GZ[2])); m.kure(.0160, g, 'kyGoz', bol=3); m.kure(.0135, (g[0] + s * .0036, g[1] + .0009, g[2]), 'kyBebek', (.98, 1.0, .40), 3); m.kure(.0022, (g[0] + s * .0142, g[1] + .0042, g[2] + .0048), 'kyIsik', bol=1)


# ---- bacaklar: üst parça yünün içinden çıkar, alt parça diz / topuk ekleminden döner. Eklemler src/modeller.js KOYUN_BACAK ile aynı.
def bacak_boya(P, N, yunlu):
    z = P[:, 2]; n = S.gur(P, 40) * .5; ince = S.gur(P * A(1, 1, .3), 190); r = karis(np.broadcast_to(KIL * .90, P.shape), A(.60, .50, .40), np.clip(S.gecis(.24, .10, z + .05 * n) * .75 + .30 * S.gecis(.1, .5, n + .3 * ince), 0, 1)); r = karis(r * (1 + .16 * n + .14 * ince)[:, None], KARA * 1.8, S.gecis(.135, .085, z + .045 * n + .012 * ince)); r = karis(r, A(.055, .050, .048), S.gecis(.036, .031, z))
    y = S.gecis(.255, .285, z + .02 * n) if yunlu else np.zeros(len(P)); return karis(r, yun_renk(P), y), 0, np.where(z < .034, .45, .915 + .045 * y), 0, 0


def ust(m, kalca, diz, r):
    m.mafsal = (0, *kalca)
    def f(P): d = S.kapsul(P, (0, *kalca), (0, *diz), r[0], r[1]); d = S.smin(d, S.elips(P, (0, *diz), (r[2], r[2] * 1.1, .034)), .02); t = np.array(kalca) * .42 + np.array(diz) * .58; return S.smin(d, yun(S.kapsul(P, (0, *kalca), (0, *t), .072, .041), P, .8), .018)
    S.yont(m, f, (-.10, min(kalca[0], diz[0]) - .11, .12), (.10, max(kalca[0], diz[0]) + .11, .54), .0048, 900, lambda P, N: bacak_boya(P, N, True), False)


def alt(m, diz, uc, on):
    m.mafsal = (0, *diz); y = uc[0]
    def f(P):
        M = S.ayna(P); d = S.kapsul(P, (0, *diz), (0, y - .006, .075), .0245 if on else .0230, .0165); d = S.smin(d, S.elips(P, (0, *diz), (.0255, .028, .034)), .018)
        if not on: d = S.smin(d, S.kapsul(P, (0, diz[0] - .022, diz[1] + .012), (0, diz[0] - .012, diz[1] - .040), .010, .008), .014)  # topuk çıkıntısı
        d = S.smin(d, S.elips(P, (0, y - .004, .062), (.0215, .0235, .021)), .014); d = S.smin(d, S.kapsul(P, (0, y, .055), (0, y + .012, .032), .0175, .0195), .012); d = S.smin(d, S.elips(M, (.010, y - .027, .056), (.006, .007, .009)), .005)
        tir = S.kapsul(M, (.0115, y + .008, .026), (.0125, y + .024, .008), .0125, .0125); tir = np.maximum(tir, .001 - P[:, 2]); return S.smin(np.maximum(d, .020 - P[:, 2]), tir, .003)
    S.yont(m, f, (-.06, min(y, diz[0]) - .07, -.01), (.06, max(y, diz[0]) + .08, diz[1] + .06), .0036, 1300, lambda P, N: bacak_boya(P, N, False), False)


@model('koyun')
def koyun_on_ust(m): ust(m, (.215, .440), (.238, .205), (.050, .0255, .0265))


@model('koyun')
def koyun_on_alt(m): alt(m, (.238, .205), (.232, 0), True)


@model('koyun')
def koyun_ar_ust(m): ust(m, (-.215, .450), (-.290, .225), (.060, .0250, .0255))


@model('koyun')
def koyun_ar_alt(m): alt(m, (-.290, .225), (-.262, 0), False)
