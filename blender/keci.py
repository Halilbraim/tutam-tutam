# Kıl keçisi: tarçın rengi post, sırtında kara çizgi, ak karın ve yüz çizgileri, geriye kıvrık boynuz, sakal.
# Koyun gibi ayrı parçalardan oluşur, oyunda src/yuru.js oynatır. İleri = +Y, zemin z = 0.
from araclar import *
import math
import numpy as np
import sdf as S
from koyun import karis
from canli import tuy

A = lambda *c: np.array(c, dtype=np.float32)
TARCIN, KOYU, KARA, AK, BOYNUZ, PEMBE = A(.66, .40, .20), A(.40, .225, .115), A(.075, .060, .055), A(.93, .89, .80), A(.36, .31, .26), A(.74, .52, .46)
MALZEME['kcGoz'] = ((.72, .47, .10), 0, .10, 0, 0)


def kil(P, s=150.): return S.gur(P * A(1, .30, .55), s) * .6 + S.gur(P * A(1, .30, .55), s * 2.1) * .4


def post(P, N, sirt=.74):
    """gövde boyası: yukarıda koyulaşan tarçın, omurga boyunca kara çizgi, ak karın"""
    n = S.gur(P, 9) * .5 + S.gur(P, 23) * .3; k = kil(P); r = karis(TARCIN, KOYU, np.clip(.30 + 1.1 * n + .7 * k + .35 * S.gecis(.60, .44, P[:, 2]), 0, 1))
    r = karis(r, KARA, S.gecis(.034, .016, np.abs(P[:, 0]) + .012 * n + .006 * k) * S.gecis(.25, .75, N[:, 2])); return karis(r, AK, S.gecis(.10, -.55, N[:, 2] + .25 * n + .12 * k) * S.gecis(.56, .47, P[:, 2]) * .9) * (1 + .22 * k)[:, None]


@model('keci')
def keci_govde(m):
    def f(P):
        M = S.ayna(P); d = S.elips(P, (0, .0, .575), (.150, .315, .165)); d = S.smin(d, S.elips(P, (0, .195, .585), (.128, .140, .182)), .08); d = S.smin(d, S.elips(P, (0, -.235, .600), (.138, .140, .150)), .08)
        d = S.smin(d, S.elips(P, (0, -.02, .500), (.138, .235, .125)), .07); d = S.smin(d, S.kapsul(P, (0, .19, .735), (0, -.25, .722), .038, .046), .06); d = S.smin(d, S.elips(P, (0, .290, .530), (.070, .062, .100)), .06)   # karın, omurga, döş
        d = S.smin(d, S.elips(M, (.088, .195, .480), (.052, .080, .125)), .05); d = S.smin(d, S.elips(M, (.090, -.235, .500), (.060, .100, .130)), .05)  # kürek ve but
        d = S.smin(d, S.zincir(P, [(0, -.345, .690), (0, -.395, .735), (0, -.425, .795), (0, -.415, .835)], [.030, .032, .028, .010], 4, (1.25, 1, 1)), .025)  # dik kuyruk
        sac = .0055 * np.abs(kil(P, 62.)) + .0035 * kil(P, 130.); etek = S.gecis(.52, .42, P[:, 2]); return d - sac * (1 + 1.6 * etek)
    def boya(P, N):
        r = post(P, N); ku = S.gecis(-.350, -.385, P[:, 1]) * S.gecis(.70, .73, P[:, 2]); r = karis(r, KARA * 1.4, ku * S.gecis(-.30, .30, N[:, 1] + .5)); r = karis(r, AK, ku * S.gecis(.1, .5, N[:, 1])); return r, 0, .965 + .03 * S.gecis(.52, .42, P[:, 2]), 0, 0
    S.yont(m, f, (-.24, -.50, .30), (.24, .42, .88), .0066, 7600, boya, False)


@model('keci')
def keci_boyun(m):
    m.mafsal = (0, .20, .66)
    def f(P):
        d = S.smin(S.kapsul(P, (0, .165, .625), (0, .300, .785), .108, .074), S.kapsul(P, (0, .300, .785), (0, .385, .900), .074, .056), .05); d = S.smin(d, S.kapsul(P, (0, .250, .560), (0, .350, .760), .060, .040), .05); return d - .0045 * np.abs(kil(P, 62.)) - .003 * kil(P, 130.)
    def boya(P, N):
        r = post(P, N); g = S.gecis(.25, .8, N[:, 1]) * S.gecis(.045, .020, np.abs(P[:, 0]) + .01 * S.gur(P, 30)); return karis(r, AK, g * .8), 0, .968, 0, 0
    S.yont(m, f, (-.17, .02, .44), (.17, .50, 1.0), .0062, 2600, boya, False)


@model('keci')
def keci_bas(m):
    m.mafsal = (0, .385, .895); c = A(0, .395, .925); GZ = (.0480, .066, .014)
    def yuz(P):
        Q = P - c; M = S.ayna(Q); d = S.kapsul(Q, (0, -.020, .006), (0, .050, .000), .058, .054); d = S.smin(d, S.kapsul(Q, (0, .050, -.010), (0, .205, -.082), .046, .031), .04); d = S.smin(d, S.kapsul(Q, (0, .0, -.046), (0, .175, -.104), .034, .021), .03)
        d = S.smin(d, S.elips(M, (.040, .066, .034), (.020, .030, .013)), .014); d = S.smin(d, S.elips(M, (.030, .060, -.038), (.024, .046, .030)), .03); d = S.smin(d, S.elips(M, (.011, .226, -.086), (.017, .018, .017)), .012)  # kaş, yanak, burun
        e = M - A(*GZ); r = np.linalg.norm(e, axis=1); d = S.oy(d, S.elips(M, (.054, .068, .014), (.017, .020, .013)), .008); kapak = np.minimum(np.maximum(r - .0168, .0052 - e[:, 2] + .10 * e[:, 1]), np.maximum(r - .0162, e[:, 2] + .0065)); d = S.smin(d, kapak, .004)
        d = S.oy(d, S.zincir(M, [(.007, .243, -.080), (.0155, .237, -.073), (.0215, .225, -.072)], [.0026, .0043, .0022], 3), .004); d = S.oy(d, S.zincir(M, [(0, .240, -.094), (0, .2385, -.101), (.012, .232, -.106), (.030, .180, -.096)], [.0016, .0020, .0024, .0015], 4), .004)
        return S.smin(d, kulak(M), .012) - .0016 * kil(P, 120.)
    def kulak(M):  # yana açılıp ucu sarkan uzun kulak
        d = S.zincir(M, [(.048, .004, .028), (.092, .004, .026), (.138, .010, -.004), (.160, .018, -.052)], [.014, .027, .025, .008], 5, (1, .48, 1)); return S.oy(d, S.zincir(M, [(.074, .020, .022), (.106, .022, .012), (.140, .026, -.020)], [.009, .016, .009], 4, (1, .5, 1)), .006)
    def boynuz(P):  # kökte kalın, geriye kıvrılıp yana açılan; boğum boğum
        M = S.ayna(P - c); d = S.zincir(M, [(.020, .012, .046), (.027, -.006, .108), (.038, -.055, .172), (.056, -.125, .200), (.078, -.190, .180)], [.0200, .0180, .0145, .0100, .0028], 7, (.78, 1, 1)); t = np.linalg.norm(M - A(.02, .03, .03), axis=1); return d - .0014 * np.sin(t * 430) * S.gecis(.26, .16, t)
    def tel(P):  # alın perçemi ve çene sakalı
        Q = P - c; M = S.ayna(Q); d = S.elips(Q, (0, .028, .052), (.034, .038, .020)); d = d - .004 * np.abs(kil(P, 70.)); k = S.zincir(Q, [(0, .128, -.108), (0, .126, -.160), (0, .108, -.215), (0, .088, -.250)], [.020, .019, .012, .003], 4, (.72, 1, 1)); return np.minimum(d, k - .0030 * np.abs(S.gur(P * A(1, 1, .12), 130)))
    f = lambda P: np.minimum(S.smin(yuz(P), tel(P), .010), boynuz(P))
    def boya(P, N):
        Q = P - c; M = S.ayna(Q); n = S.gur(P, 34) * .5 + S.gur(P, 90) * .3; k = kil(P); r = karis(TARCIN, KOYU, np.clip(.25 + n + .7 * k, 0, 1)); r = karis(r, KARA, S.gecis(.020, .008, np.abs(Q[:, 0]) + .006 * n) * S.gecis(.02, .05, Q[:, 1]) * S.gecis(.2, .6, N[:, 2]) * .85)
        cz = np.linalg.norm((M - np.stack([.040 - .10 * np.clip(Q[:, 1] - .06, 0, .15), Q[:, 1], .028 - .50 * np.clip(Q[:, 1] - .03, 0, .2)], 1)), axis=1); r = karis(r, AK, S.gecis(.017, .008, cz + .006 * n) * S.gecis(-.005, .03, Q[:, 1]) * S.gecis(.215, .18, Q[:, 1]))  # gözden buruna inen ak çizgi
        r = karis(r, AK, S.gecis(.185, .205, Q[:, 1] + .02 * n) * .9); r = karis(r, KARA, S.gecis(.020, .0165, np.linalg.norm(M - A(*GZ), axis=1)))
        burun = S.gecis(.226, .238, Q[:, 1]) * S.gecis(-.105, -.092, Q[:, 2]); r = karis(r, A(.20, .13, .12), burun); ic = S.gecis(.004, -.003, S.zincir(M, [(.074, .020, .022), (.106, .022, .012), (.140, .026, -.020)], [.009, .016, .009], 4, (1, .5, 1))) * S.gecis(.10, .4, N[:, 1]); r = karis(r, PEMBE, ic * .8)
        t = tel(P) < yuz(P) + .002; alt = Q[:, 2] < -.05; r = np.where((t & alt)[:, None], AK * (.80 + .25 * k)[:, None], np.where(t[:, None], KOYU * (1 + .3 * k)[:, None], r)); b = boynuz(P) < np.minimum(yuz(P), tel(P)); u = np.linalg.norm(M - A(.02, .03, .03), axis=1); r = np.where(b[:, None], BOYNUZ * (1.05 + .22 * np.sin(u * 430) - .55 * S.gecis(.12, .28, u) + .3 * S.gur(P * A(1, 1, .4), 120))[:, None], r)
        return r, 0, np.where(b, .48, np.where(burun > .5, .40, np.where(t, .955, .925))), 0, 0
    S.yont(m, f, (-.20, .16, .64), (.20, .68, 1.16), .0035, 7800, boya, False)
    for s in (-1, 1):  # keçinin gözbebeği yatık bir çizgidir
        g = tuple(c + A(s * GZ[0], GZ[1], GZ[2])); m.kure(.0156, g, 'kcGoz', bol=3); m.kure(.0132, (g[0] + s * .0034, g[1] + .0008, g[2]), 'kyBebek', (.98, 1.0, .36), 3); m.kure(.0021, (g[0] + s * .0138, g[1] + .0042, g[2] + .0048), 'kyIsik', bol=1)


# ---- bacaklar: eklemler src/modeller.js KECI ile aynı
def bacak_boya(P, N):
    z = P[:, 2]; n = S.gur(P, 40) * .5; k = kil(P); r = karis(TARCIN, KOYU, np.clip(.35 + n + .7 * k + .3 * S.gecis(.35, .2, z), 0, 1)); r = karis(r, KARA * 1.5, S.gecis(.25, .8, N[:, 1] + .3 * n) * S.gecis(.33, .25, z) * .85); r = karis(r, AK * .92, S.gecis(.170, .130, z + .05 * n) * S.gecis(.05, .07, z)); r = karis(r * (1 + .2 * k)[:, None], KARA, S.gecis(.040, .034, z)); return r, 0, np.where(z < .037, .42, .915), 0, 0


def ust(m, kalca, diz, r):
    m.mafsal = (0, *kalca)
    def f(P): d = S.kapsul(P, (0, *kalca), (0, *diz), r[0], r[1]); d = S.smin(d, S.elips(P, (0, *diz), (r[2], r[2] * 1.1, .032)), .02); return d - .0022 * np.abs(kil(P, 90.))
    S.yont(m, f, (-.09, min(kalca[0], diz[0]) - .10, .14), (.09, max(kalca[0], diz[0]) + .10, .58), .0046, 900, bacak_boya, False)


def alt(m, diz, uc, on):
    m.mafsal = (0, *diz); y = uc[0]
    def f(P):
        M = S.ayna(P); d = S.kapsul(P, (0, *diz), (0, y - .006, .078), .0225 if on else .0210, .0150); d = S.smin(d, S.elips(P, (0, *diz), (.0240, .0265, .033)), .018)
        if not on: d = S.smin(d, S.kapsul(P, (0, diz[0] - .021, diz[1] + .012), (0, diz[0] - .012, diz[1] - .040), .0095, .0075), .014)
        d = S.smin(d, S.elips(P, (0, y - .004, .064), (.0200, .0220, .020)), .014); d = S.smin(d, S.kapsul(P, (0, y, .056), (0, y + .012, .034), .0165, .0185), .012); d = S.smin(d, S.elips(M, (.010, y - .026, .058), (.006, .007, .009)), .005)
        tir = S.kapsul(M, (.0112, y + .008, .028), (.0125, y + .024, .008), .0122, .0122); tir = np.maximum(tir, .001 - P[:, 2]); return S.smin(np.maximum(d, .021 - P[:, 2]), tir, .003)
    S.yont(m, f, (-.06, min(y, diz[0]) - .07, -.01), (.06, max(y, diz[0]) + .08, diz[1] + .06), .0035, 1300, bacak_boya, False)


@model('keci')
def keci_on_ust(m): ust(m, (.190, .490), (.212, .235), (.050, .0240, .0250))


@model('keci')
def keci_on_alt(m): alt(m, (.212, .235), (.206, 0), True)


@model('keci')
def keci_ar_ust(m): ust(m, (-.215, .510), (-.290, .265), (.058, .0240, .0245))


@model('keci')
def keci_ar_alt(m): alt(m, (-.290, .265), (-.262, 0), False)


# ================================================================ KAZ: gövde, iki parçalı boyun, baş; bacak but, incik ve perdeli ayak
TUY, GRI, TURUNCU, TURUNCU2 = A(.95, .94, .90), A(.62, .62, .62), A(.96, .46, .09), A(.74, .27, .05)


MALZEME['kazT'] = ((.93, .92, .88), 0, .72, 0, 0); MALZEME['kazG'] = ((.66, .67, .68), 0, .70, 0, 0)
KANAT = ((.105, .072, .335, .045), (.020, .106, .330, .060), (-.115, .098, .335, .050), (-.265, .046, .352, .014))  # kapalı kanat: y, x, z, yarıçap


def yuzde(f, y, z):
    """gövdenin sağ yanında (y, z) hizasındaki yüzey noktası ve normali"""
    X = np.linspace(.20, .0, 400); d = f(np.stack([X, np.full(400, y), np.full(400, z)], 1).astype(np.float32)); i = int(np.argmax(d < 0)); p = np.array([[X[i], y, z]], dtype=np.float32); n = S.grad(f, p, .004)[0]; return Vector(p[0].tolist()), Vector((n / np.linalg.norm(n)).tolist())


@model('keci')
def kaz_govde(m):
    def f(P):
        M = S.ayna(P); d = S.elips(P, (0, .0, .295), (.112, .215, .112)); d = S.smin(d, S.elips(P, (0, .115, .300), (.098, .115, .112)), .06); d = S.smin(d, S.elips(P, (0, -.12, .262), (.090, .125, .082)), .06)
        d = S.smin(d, S.kapsul(P, (0, .15, .335), (0, .215, .395), .076, .054), .05); d = S.smin(d, S.zincir(P, [(0, -.19, .312), (0, -.27, .338), (0, -.325, .356)], [.056, .038, .014], 4, (1.25, 1, .55)), .04)  # boyun kökü, kuyruk
        d = S.smin(d, S.zincir(M, [(x, y, z) for y, x, z, r in KANAT], [k[3] for k in KANAT], 5, (.42, 1, 1)), .012); return S.smin(d, S.elips(M, (.052, -.015, .215), (.040, .055, .052)), .03) - .0006 * S.gur(P, 60)
    def boya(P, N):
        a = np.arctan2(P[:, 0], P[:, 2] - .30); q = -P[:, 1] * 30; i = np.floor(q); v = np.abs(((a * 6.5 + .5 * (i % 2)) % 1) - .5) * 2; k = (q + .45 * v * v) % 1; return np.broadcast_to(TUY, P.shape) * (1 - .10 * S.gecis(.22, .0, k) - .16 * S.gecis(.24, .17, P[:, 2]) + .04 * S.gur(P, 90))[:, None], 0, .74, 0, 0
    S.yont(m, f, (-.16, -.38, .13), (.16, .30, .48), .0052, 4000, boya, False)
    def yatir(y, z, egim, L, w, kalk, mat, nu, sivri):  # tüyü gövdenin yüzeyine yatırır
        p, n = yuzde(f, y, z); yon = Vector((0, -1, egim)); yon = (yon - n * yon.dot(n)).normalized(); yan = yon.cross(n)
        for s in (-1, 1): tuy(m, (s * (p.x + n.x * kalk), p.y, p.z + n.z * kalk), (s * yon.x, yon.y, yon.z), (s * yan.x, yan.y, yan.z), L, w, 'kazT', mat, .0, .30, nu, 3, sivri, (s * n.x, n.y, n.z))
    for i in range(7): yatir(-.035 - .010 * i, .298 + .0125 * i, .05 + .012 * i, .215 - .014 * i, .0125, .0030 + .0006 * i, lambda t, q: 'kazG' if t > .84 or q < -.62 else 'kazT', 6, .8)  # uzun kanat tüyleri kuyruğun üstüne uzanır, uçları gri
    for sira, (y0, n, L, w) in enumerate(((.005, 6, .080, .0150), (.045, 6, .070, .0150), (.082, 5, .058, .0145))):  # örtü tüyleri, kiremit gibi üç sıra
        for i in range(n): yatir(y0 - .005 * abs(i - 2), .288 + .0165 * i, .04, L, w, .0044 + .0012 * sira, lambda t, q: 'kazG' if t > .90 else 'kazT', 4, .55)
    for i in range(4, -1, -1):  # kuyruk yelpazesi
        for s in (-1, 1): an = math.radians(2 + 3.5 * i) * s; tuy(m, (s * .006 * i, -.245, .347 - .003 * i), (math.sin(an), -math.cos(an), .30), (1, 0, 0), .118 - .009 * i, .0135, 'kazT', lambda t, q: 'kazG' if t > .9 else 'kazT', -.02, .2, 4, 2, .8)


@model('keci')
def kaz_boyun(m):  # gövdeden başa S çizer; oyunda iki ucundan oynar
    m.mafsal = (0, .195, .385)
    f = lambda P: S.zincir(P, [(0, .165, .345), (0, .226, .430), (0, .234, .525), (0, .224, .605), (0, .240, .668)], [.062, .0460, .0350, .0310, .0315], 6) - .0008 * np.abs(S.gur(P * A(1, 1, .25), 110))
    S.yont(m, f, (-.08, .08, .28), (.08, .32, .71), .0042, 1900, lambda P, N: (np.broadcast_to(TUY, P.shape) * (.98 - .05 * np.abs(S.gur(P * A(1, 1, .25), 110)))[:, None], 0, .76, 0, 0), False)


@model('keci')
def kaz_bas(m):
    m.mafsal = (0, .240, .665); c = A(0, .252, .680)
    bas = lambda Q: S.smin(S.elips(Q, (0, .004, .004), (.0330, .0470, .0370)), S.kapsul(Q, (0, -.010, -.012), (0, .030, -.002), .0300, .0245), .015)
    def gaga(Q):
        u = S.zincir(Q, [(0, .034, .010), (0, .062, .004), (0, .092, -.008), (0, .108, -.016)], [.0200, .0165, .0125, .0070], 5, (1, 1, .82)); a = S.zincir(Q, [(0, .034, -.011), (0, .066, -.014), (0, .100, -.020)], [.0125, .0105, .0055], 4, (1, 1, .6)); M = S.ayna(Q); d = S.oy(np.minimum(u, a), S.kapsul(M, (.014, .030, -.0055), (.012, .102, -.0165), .0014, .0014), .002); return S.oy(d, S.kapsul(M, (.0150, .060, .0085), (.0140, .070, .0055), .0026, .0022), .002)
    f = lambda P: S.smin(bas(P - c), gaga(P - c), .005)
    def boya(P, N):
        Q = P - c; M = S.ayna(Q); g = S.gecis(.002, -.001, gaga(Q) - bas(Q)); r = karis(np.broadcast_to(TUY, P.shape) * (1 + .05 * S.gur(P, 120))[:, None], karis(TURUNCU, TURUNCU2, np.clip(S.gecis(.10, .03, Q[:, 1]) * .35 + S.gur(P, 60) * .4, 0, 1)), g); r = karis(r, A(.97, .88, .76), g * S.gecis(.098, .106, Q[:, 1])); h = np.linalg.norm(M - A(.0285, .018, .012), axis=1); r = karis(r, TURUNCU * .95, S.gecis(.0125, .0100, h) * (1 - g)); return r, 0, np.where(g > .5, .34, .74), 0, 0
    S.yont(m, f, (-.06, .17, .61), (.06, .39, .74), .0028, 2600, boya, False)
    for s in (-1, 1): g = (s * .0268, .2700, .6920); m.kure(.0078, g, 'kyBebek', bol=3); m.kure(.0014, (g[0] + s * .0066, g[1] + .0026, g[2] + .0030), 'kyIsik', bol=1)


def kaz_deri(P, N):
    k = np.sin(P[:, 2] * 620) * .5 + .5; n = S.gur(P, 130); r = karis(TURUNCU, TURUNCU2, np.clip(.22 + .32 * k * S.gecis(.02, .05, P[:, 2]) + .5 * n, 0, 1)); r = karis(r, A(.20, .14, .11), S.gecis(.128, .134, P[:, 1]) * S.gecis(.012, .006, P[:, 2])); return r, 0, .50, 0, 0


@model('keci')
def kaz_but(m):
    m.mafsal = (0, -.005, .215)
    f = lambda P: S.smin(S.kapsul(P, (0, -.005, .215), (0, -.030, .125), .0330, .0125), S.kapsul(P, (0, -.030, .135), (0, -.030, .105), .0110, .0115), .012) - .0012 * np.abs(S.gur(P, 130))
    S.yont(m, f, (-.06, -.09, .08), (.06, .06, .27), .0036, 620, lambda P, N: (karis(kaz_deri(P, N)[0], TUY * .93, S.gecis(.118, .134, P[:, 2] + .006 * S.gur(P, 70))), 0, .70, 0, 0), False)


@model('keci')
def kaz_incik(m):
    m.mafsal = (0, -.030, .110)
    f = lambda P: S.smin(S.smin(S.kapsul(P, (0, -.030, .110), (0, -.008, .018), .0100, .0082), S.elips(P, (0, -.032, .112), (.0118, .0125, .0140)), .008), S.elips(P, (0, -.006, .016), (.0125, .0125, .0110)), .006)
    S.yont(m, f, (-.03, -.06, -.005), (.03, .03, .14), .0026, 420, kaz_deri, False)


@model('keci')
def kaz_ayak(m):  # üç parmak arasında perde; arkada küçük tırnak
    m.mafsal = (0, -.008, .014)
    def f(P):
        M = S.ayna(P); d = np.minimum(S.zincir(P, [(0, -.006, .014), (0, .055, .012), (0, .112, .0075), (0, .132, .0048)], [.0090, .0076, .0064, .0030], 4), S.zincir(M, [(.003, -.004, .013), (.028, .046, .011), (.050, .092, .0070), (.056, .110, .0046)], [.0086, .0070, .0060, .0028], 4))
        u = (P[:, 1] + .004) / .106; en = np.clip(u, 0, 1) * .052 + .003; ky = .101 - .012 * np.cos(np.abs(P[:, 0]) / .050 * 6.283); perde = np.maximum(np.maximum(np.abs(P[:, 2] - (.0108 - .045 * np.clip(P[:, 1], 0, .2))) - .0017, (M[:, 0] - en) * .8), np.maximum(P[:, 1] - ky, -.004 - P[:, 1])); return np.maximum(S.smin(S.smin(d, perde, .005), S.zincir(P, [(0, -.012, .018), (0, -.030, .012), (0, -.038, .006)], [.0060, .0042, .0020], 3), .005), -.0008 - P[:, 2])
    S.yont(m, f, (-.075, -.055, -.006), (.075, .150, .035), .0022, 900, kaz_deri, False)
