# Oyuncunun karakteri, eklem eklem ayrı parçalar (src/kisi.js oynatır): kalça, uyluk, kaval, bot; gövde ve kollar üç kıyafette (kazak, ceket, yelek). İleri = +Y, sağ taraf modellenir, sol aynalanır.
# Her parçanın sıfırı kendi eklemidir: gövde ve kalça leğen kemiğinde, uyluk kalçada, kaval dizde, bot bilekte, üst kol omuzda, ön kol dirsekte.
# Köşe kanalları: renk = kumaşın açığı koyusu; dördüncü malzeme kanalı 1 = ana renk, .5 = ikinci renk, 0 = rengin kendisi (oyunda seçilir); ışıma kanalı kumaşın türü: 0 düz, .2 örgü, .4 lastik, .6 dokuma, .8 deri, 1 yansıtıcı bant
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
DUZ, ORGU, LASTIK, DOKUMA, DERI, BANT = 0, .2, .4, .6, .8, 1.
UYLUK, KAVAL, UST, ON = .43, .425, .285, .275
for _a, _m in dict(kiDugme=((.035, .035, .038), 0, .32, 0, 0), kiBag=((.16, .155, .15), 0, .8, 0, 0)).items(): MALZEME[_a] = _m


def kirisik(P, c, eks, s, g, r):
    """eklemde toplanan kumaş: eklemin çevresinde, eksene dik, dalgalı kıvrımlar"""
    Q = P - A(*c); e = A(*eks) / np.linalg.norm(eks); t = Q @ e; u = np.linalg.norm(Q, axis=1); w = np.sin(t * s + 3.4 * S.gur(P, 15, 2.1) + 1.2 * S.gur(P, 34, 5.)); return g * (np.abs(w) ** .7 * np.sign(w)) * S.gecis(r, r * .25, u)


def kumas(tur, slot, p=.92, c=1., g=.16):
    """boya(P, N): açıklı koyulu kumaş. slot: 1 ana renk, .5 ikinci renk, 0 rengin kendisi"""
    return lambda P, N: (np.clip(np.broadcast_to(A(*([c] * 3)) if np.isscalar(c) else A(*c), P.shape) * (.86 + g * S.fbm(P, 30, 3)[:, None] + .06 * S.gur(P, 170)[:, None]), 0, 1), 0, p, tur, slot)


def govde(L):
    """giysinin altındaki beden: karın, göğüs, omuz"""
    M = S.ayna(L); g = S.elips(L, (0, .004, .06), (.160, .122, .130)); g = S.smin(g, S.elips(L, (0, .018, .185), (.154, .122, .145)), .06); g = S.smin(g, S.elips(L, (0, .006, .350), (.172, .118, .150)), .07); g = S.smin(g, S.elips(M, (.072, .064, .378), (.074, .046, .058)), .05); g = S.smin(g, S.elips(M, (.080, -.060, .390), (.070, .050, .085)), .05)
    g = S.smin(g, S.kapsul(M, (.0, -.012, .540), (.135, -.006, .487), .040, .044), .05); return S.smin(g, S.kure(M, (.180, .002, .466), .060), .045)


def lega(L):
    """leğen: kalçalar ve uyluk başları"""
    M = S.ayna(L); d = S.elips(L, (0, -.006, .010), (.164, .124, .098)); d = S.smin(d, S.elips(M, (.074, -.052, -.030), (.080, .074, .086)), .04); return S.smin(d, S.kapsul(M, (.092, .012, .005), (.094, .012, -.060), .087, .083), .045)


giysi = lambda L: S.smin(govde(L), lega(L), .05)


# ---------------------------------------------------------------- bacaklar
@model('kisi')
def kisi_kalca(m):
    m.mafsal = (0, 0, 0)
    def f(P):
        M = S.ayna(P); d = lega(P) - .004 - kirisik(M, (.092, .080, -.030), (.5, .1, 1), 88, .0042, .10) - kirisik(P, (0, .07, -.05), (0, .4, 1), 95, .0036, .08) - .0022 * S.gur(P, 16, 4.); d = S.oy(d, S.kapsul(P, (0, -.16, -.070), (0, -.11, .02), .004, .003), .018)
        return S.smax(S.smax(d, P[:, 2] - .085, .008), -.115 - P[:, 2] - .10 * np.maximum(M[:, 0] - .03, 0), .012)
    S.yont(m, f, (-.24, -.20, -.18), (.24, .20, .12), .0058, 3600, kumas(DOKUMA, 1))


@model('kisi')
def kisi_uyluk(m):
    m.mafsal = (0, 0, 0)
    def f(P):
        d = S.kapsul(P, (0, 0, -.01), (0, 0, -UYLUK), .086, .064); d = S.smin(d, S.elips(P, (.004, .022, -.16), (.070, .070, .170)), .05); d = S.smin(d, S.elips(P, (0, .008, -UYLUK), (.060, .062, .060)), .04)
        return d - .003 - kirisik(P, (0, -.03, -UYLUK), (0, .25, 1), 88, .0052, .17) - kirisik(P, (0, .06, .0), (.2, -.2, 1), 78, .0050, .15) - .0034 * S.gur(P * A(1, 1, .55), 13, 4.)
    S.yont(m, f, (-.12, -.12, -.52), (.12, .13, .11), .0056, 4200, kumas(DOKUMA, 1))
    S.yont(m, lambda P: S.smax(S.smax(f(P) - .0016, np.abs(P[:, 1] - .004) - .013, .0012), .060 - P[:, 0], .002) + .004 * (P[:, 2] > .02), (.02, -.03, -.50), (.12, .04, .06), .0036, 900, kumas(DOKUMA, .5, .85))  # yandaki şerit


@model('kisi')
def kisi_kaval(m):
    m.mafsal = (0, 0, 0)
    def f(P):
        d = S.kapsul(P, (0, .004, 0), (0, -.002, -.385), .0640, .0585); d = S.smin(d, S.elips(P, (0, -.024, -.115), (.054, .054, .110)), .04); d = d - .003 - kirisik(P, (0, -.03, .0), (0, .25, 1), 88, .0052, .15) - kirisik(P, (0, 0, -.330), (.15, .12, 1), 104, .0062, .13) - .0030 * S.gur(P * A(1, 1, .6), 14, 7.)
        return S.smax(d, -.398 - P[:, 2] + .012 * S.gecis(.0, .06, P[:, 1]), .004)
    S.yont(m, f, (-.10, -.11, -.42), (.10, .10, .09), .0054, 4200, kumas(DOKUMA, 1))
    S.yont(m, lambda P: S.smax(S.smax(f(P) - .0016, np.abs(P[:, 1] + .002) - .013, .0012), .034 - P[:, 0], .002), (.01, -.03, -.42), (.10, .03, .07), .0036, 800, kumas(DOKUMA, .5, .85))


@model('kisi')
def kisi_bot(m):
    """bağcıklı iş botu: bilekte iki boğum, dikişli burun, dişli taban"""
    m.mafsal = (0, 0, 0); t = -.095
    def f(P):
        d = S.kapsul(P, (0, -.002, .066), (0, -.004, -.03), .0425, .0450); d = S.smin(d, S.kapsul(P, (0, -.022, t + .043), (.010, .140, t + .037), .0420, .0390), .03); d = S.smin(d, S.elips(P, (.011, .158, t + .037), (.0455, .057, .041)), .02); d = S.smin(d, S.elips(P, (0, -.034, t + .050), (.040, .036, .050)), .02)
        d = d + .0016 * np.exp(-((P[:, 1] - .118 + .25 * np.abs(P[:, 0] - .008)) / .003) ** 2) + .0014 * np.exp(-((P[:, 1] + .020 - .25 * (P[:, 2] - t)) / .0028) ** 2) - kirisik(P, (0, .050, -.03), (0, .6, -1), 150, .0024, .06); return S.smax(S.smax(d, t + .020 - P[:, 2], .003), P[:, 2] - .070, .006)
    der = lambda P, N: (np.clip(.78 + .5 * S.fbm(P, 26, 3) - .30 * S.gecis(.05, .0, P[:, 2] - t) + .22 * S.gecis(.10, .16, P[:, 1]) * S.gecis(.0, .3, S.gur(P, 40)), 0, 1)[:, None] * A(1, 1, 1), 0, .46 + .2 * S.gur(P, 40), DERI, 1)
    S.yont(m, f, (-.08, -.10, -.11), (.09, .24, .09), .0036, 5200, der)
    def taban(P):
        u = np.maximum(S.kapsul(P * A(1, 1, 0), A(0, -.030, 0), A(.011, .165, 0), .0485, .0520), np.abs(P[:, 2] - t - .012) - .012); d = (np.sin(P[:, 1] * 330) > .1) & (P[:, 2] < t + .007); return u + .004 * d
    S.yont(m, taban, (-.08, -.10, -.11), (.09, .24, -.06), .0036, 1700, lambda P, N: (np.broadcast_to(A(.06, .058, .058), P.shape), 0, .85, DUZ, 0)); S.yont(m, lambda P: np.abs(np.maximum(S.kapsul(P * A(1, 1, 0), A(0, -.030, 0), A(.011, .165, 0), .0498, .0532), np.abs(P[:, 2] - t - .0215) - .0010)) - .0006, (-.08, -.10, -.085), (.09, .24, -.065), .0024, 700, lambda P, N: (np.broadcast_to(A(.72, .62, .42), P.shape), 0, .8, DUZ, 0))  # taban dikişi
    # dil ve bağcık
    S.yont(m, lambda P: S.smax(np.abs(f(P) + .001) - .0040, np.maximum(np.abs(P[:, 0]) - .021, np.maximum(-.030 - P[:, 2], .018 - P[:, 1])), .003), (-.04, .0, -.05), (.04, .12, .08), .0030, 700, der)
    P1 = lambda x, y, z: f(A(x, y, z)[None])[0]
    def yuz(x, z):  # botun ön yüzü
        return next((y for y in np.arange(.15, .0, -.001) if P1(x, y, z) < 0), .04)
    for i in range(6):
        z = .058 - .021 * i; q = [(x, yuz(x, z) + (.0045 if abs(x) < .02 else .0020), z + (.004 if abs(x) < .012 else 0)) for x in (-.024, -.011, .011, .024)]; m.boru(q, .0024, 'kiBag', 6)
        for s in (-1, 1): m.silindir(.0032, .0022, (s * .0255, yuz(s * .0255, z) + .0012, z), (62, 0, -s * 25), 'celik', 10)


# ---------------------------------------------------------------- kollar
def kol(L, r, tohum, ek):
    def f(P):
        z = -P[:, 2]; t = np.clip(z / L, 0, 1); R = np.interp(t, np.linspace(0, 1, len(r)), r); u = np.linalg.norm(P[:, :2], axis=1); d = np.where((z < 0) | (z > L), np.sqrt(u ** 2 + np.maximum(np.maximum(-z, z - L), 0) ** 2) - R, u - R); d = d - .0030 * S.gur(P * A(1, 1, .7), 16, tohum)
        for c, s, g, w in ek: d = d - kirisik(P, (0, 0, -c), (.25, .15, 1), s, g, w)
        return d
    return f


def ust_kol(m, r, tur): m.mafsal = (0, 0, 0); f = kol(UST, r, 3.1, ((.0, 78, .0034, .09), (UST, 95, .0060, .15))); S.yont(m, f, (-.10, -.10, -.36), (.10, .10, .10), .0050, 3000, kumas(tur, 1))


@model('kisi')
def kisi_ust_kazak(m): ust_kol(m, [.0700, .0665, .0620, .0590, .0570], ORGU)


@model('kisi')
def kisi_on_kazak(m):  # bileğe toplanan örgü kol ve lastiği
    m.mafsal = (0, 0, 0); f = kol(.150, [.0580, .0575, .0560, .0535, .0500], 8.4, ((.0, 92, .0054, .13), (.150, 120, .0050, .09)))
    S.yont(m, lambda P: S.smax(f(P), -.160 - P[:, 2], .006), (-.08, -.08, -.20), (.08, .08, .08), .0046, 2800, kumas(ORGU, 1)); S.yont(m, lambda P: S.smax(np.linalg.norm(P[:, :2], axis=1) - .0405 - .0012 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 26), np.abs(P[:, 2] + .184) - .0290, .004), (-.06, -.06, -.23), (.06, .06, -.14), .0030, 1300, kumas(LASTIK, .5))


@model('kisi')
def kisi_ust_ceket(m): ust_kol(m, [.0720, .0680, .0630, .0600, .0590], DOKUMA)


@model('kisi')
def kisi_on_ceket(m):  # düğmeli manşet, içinden kazağın lastiği
    m.mafsal = (0, 0, 0); f = kol(.200, [.0600, .0585, .0550, .0505, .0470], 8.4, ((.0, 95, .0054, .13), (.170, 120, .0044, .09)))
    S.yont(m, lambda P: S.smax(f(P), -.178 - P[:, 2], .003), (-.08, -.08, -.25), (.08, .08, .08), .0046, 2800, kumas(DOKUMA, 1)); S.yont(m, lambda P: S.smax(np.linalg.norm(P[:, :2], axis=1) - .0475 + .0012 * np.exp(-((np.abs(P[:, 2] + .1840) - .0140) / .0012) ** 2), np.abs(P[:, 2] + .1840) - .0185, .003), (-.06, -.06, -.22), (.06, .06, -.15), .0030, 1100, kumas(DOKUMA, 1)); m.silindir(.0062, .0040, (0, .0482, -.184), (90, 0, 0), 'kiDugme', 14)
    S.yont(m, lambda P: np.maximum(np.linalg.norm(P[:, :2], axis=1) - .0405 - .0012 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 26), np.abs(P[:, 2] + .2020) - .0130), (-.06, -.06, -.23), (.06, .06, -.17), .0026, 1000, kumas(LASTIK, .5))


# ---------------------------------------------------------------- gövde
def halka(y, z, r, k, dal=.012, n=17):
    """boyundaki yaka lastiği: önde alçalan halka"""
    return [(r * 1.04 * math.cos(a), y + r * math.sin(a), z - dal * math.sin(a)) for a in np.linspace(-.5 * math.pi, 1.5 * math.pi, n)], [k, k]


def kazak_f(L, kal=.012):
    M = S.ayna(L); x, y, z = M[:, 0], L[:, 1], L[:, 2]; g = giysi(L) - kal - .009 * np.exp(-((z - .035) / .045) ** 2)  # etek lastiğinin üstünde bollaşır
    g = g - .0034 * S.gur(L * A(1, 1, 1.4), 12, 2.2) - kirisik(M, (.150, .030, .385), (.6, .2, 1), 84, .0044, .14) - kirisik(L, (0, .06, .10), (0, 0, 1), 66, .0044, .17) - kirisik(M, (.13, -.02, .16), (.3, 0, 1), 74, .0040, .13)
    g = S.oy(g, S.kapsul(L, (0, -.012, .46), (0, -.004, .64), .0600, .0640), .006); return S.smax(g, -.022 - z, .005)


def kazak_ic(m, slot2=.5):
    """etek ve yaka lastiği"""
    S.yont(m, lambda P: S.smax(giysi(P) - .010 - .0010 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 90), np.abs(P[:, 2] + .038) - .024, .005), (-.24, -.20, -.09), (.24, .20, .02), .0052, 2600, kumas(LASTIK, slot2)); n, r = halka(-.012, .520, .0600, .0092); S.yont(m, lambda P: S.zincir(P, n, r, 3, (1, 1, 1.25)), (-.10, -.10, .47), (.10, .10, .56), .0032, 1600, kumas(LASTIK, slot2))


@model('kisi')
def kisi_govde_kazak(m): m.mafsal = (0, 0, 0); S.yont(m, kazak_f, (-.29, -.22, -.05), (.29, .22, .58), .0052, 9000, kumas(ORGU, 1)); kazak_ic(m)


@model('kisi')
def kisi_govde_yelek(m):
    """gri kazağın üstünde fosforlu yelek: iki yansıtıcı bant, omuz bantları, önde fermuar"""
    m.mafsal = (0, 0, 0); S.yont(m, lambda P: S.smax(kazak_f(P), .16 - P[:, 2] - 4 * np.maximum(np.abs(P[:, 0]) - .10, 0), .01) if False else kazak_f(P), (-.29, -.22, -.05), (.29, .22, .58), .0056, 6500, kumas(ORGU, .5)); kazak_ic(m)
    def y0(P, k):
        M = S.ayna(P); x, y, z = M[:, 0], P[:, 1], P[:, 2]; g = giysi(P) - k - .010 * np.exp(-((z - .03) / .06) ** 2) - .0028 * S.gur(P * A(1, 1, 1.3), 12, 6.) - kirisik(M, (.13, .03, .20), (.4, 0, 1), 70, .0036, .15)
        kes = S.kapsul(M, (.225, -.004, .40), (.205, -.004, .52), .078, .090); yk = np.where(y > -.01, (z - .335) * .62, (z - .47) * 1.1) - x  # kol oyuğu, V yaka
        g = S.smax(g, -kes, .004); g = np.where(z > .30, S.smax(g, np.minimum(yk, .05) if False else yk, .003), g); return S.smax(g, .004 - z, .004)
    def bant(P):
        x, z = np.abs(P[:, 0]), P[:, 2]; return np.minimum(np.minimum(np.abs(z - .100) - .024, np.abs(z - .205) - .024), np.maximum(np.abs(x - .098) - .020, .205 - z))
    S.yont(m, lambda P: np.maximum(y0(P, .0235), -(kazak_f(P) - .001)), (-.29, -.24, -.02), (.29, .24, .60), .0046, 9500, kumas(DOKUMA, 1, .78, 1., .08)); S.yont(m, lambda P: S.smax(np.maximum(y0(P, .0252), -(kazak_f(P) - .001)), bant(P), .0008), (-.29, -.24, -.02), (.29, .24, .60), .0044, 5200, kumas(BANT, 0, .34, .80, .06))
    S.yont(m, lambda P: np.maximum(np.maximum(y0(P, .0268), np.abs(P[:, 0]) - .0045), np.maximum(-P[:, 1], P[:, 2] - .335)), (-.02, .05, -.02), (.02, .24, .36), .0028, 700, lambda P, N: (np.broadcast_to(A(.10, .10, .11), P.shape) * (.7 + .3 * (np.sin(P[:, 2] * 1900) > 0))[:, None], .2, .5, DUZ, 0))


@model('kisi')
def kisi_govde_ceket(m):
    """önü düğmeli ceket, devrik yaka, içinde kazak"""
    m.mafsal = (0, 0, 0)
    def ic(P):
        b = S.smin(giysi(P) - .003, S.kapsul(P, (0, -.002, .440), (0, -.012, .515), .088, .0600), .030); b = S.oy(b, S.kapsul(P, (0, -.012, .47), (0, -.004, .64), .0585, .0630), .005); return S.smax(b - .0012 * S.gur(P, 40, 5) - .0020 * S.gur(P * A(1, 1, 1.8), 22, 2.2), np.maximum(.30 - P[:, 2], -.035 - P[:, 1]), .004)
    vy = lambda z: .56 * (z - .395)  # önü açık yakanın yarı genişliği
    def ceket(P):
        M = S.ayna(P); x, y, z = M[:, 0], P[:, 1], P[:, 2]; g = giysi(P) - .0125 - .0032 * S.gur(P * A(1, 1, 1.6), 13, 2.2) - kirisik(M, (.150, .035, .385), (.6, .2, 1), 90, .0036, .13) - kirisik(P, (0, .06, .12), (0, 0, 1), 72, .0042, .17)
        on = S.gecis(.03, .06, y); g = g - .0022 * S.gecis(.0205, .0185, x) * on; g = g + on * .0014 * S.gecis(.0022, .0004, np.abs(P[:, 0] - .0190)); g = g + .0013 * S.gecis(.0022, .0004, np.abs(z - .405 + .10 * x)) * (y > .02) * (x > .02) + .0013 * S.gecis(.0022, .0004, np.abs(z + .034))  # düğme patı, göğüs ve etek dikişi
        ac = np.where(y > 0, vy(z) - x, -1.); return S.smax(S.smax(S.oy(g, S.kapsul(P, (0, -.012, .46), (0, -.004, .64), .0600, .0650), .006), ac, .004), -.056 + .010 * S.gecis(.02, .09, y) - z, .006)
    def yaka(P):  # devrik gömlek yakası: boynu sarar, önde iki uca iner
        x, y, z = P[:, 0], P[:, 1] + .010, P[:, 2]; on = S.gecis(-.02, .065, y); ust = .588 - .040 * on; t = ust - z; r = np.sqrt((x / 1.06) ** 2 + y ** 2); d = np.abs(r - .0665 - .62 * np.maximum(t, 0)) * .84 - .0042; alt = .040 + .030 * on; d = S.smax(d, np.maximum(z - ust, ust - alt - z), .004); return S.smax(d, np.where(y > 0, .014 + .50 * t - np.abs(x), -1.), .003)
    S.yont(m, ic, (-.12, -.16, .28), (.12, .24, .62), .0050, 1500, kumas(ORGU, .5)); S.yont(m, ceket, (-.29, -.22, -.08), (.29, .24, .62), .0052, 9500, kumas(DOKUMA, 1, .88)); S.yont(m, yaka, (-.14, -.20, .42), (.14, .20, .62), .0034, 2400, kumas(DOKUMA, 1, .88, 1., .10)); n, r = halka(-.012, .545, .0585, .0080); S.yont(m, lambda P: S.zincir(P, n, r, 3), (-.10, -.10, .49), (.10, .10, .59), .0034, 1200, kumas(LASTIK, .5))
    for z in (.372, .300, .228, .156, .084, .012):
        P1 = lambda y: ceket(A(0, y, z)[None])[0]; y0 = next(y for y in np.arange(.24, .0, -.0008) if P1(y) < 0); m.silindir(.0072, .0034, (0, y0 + .0008, z), (90, 0, 0), 'kiDugme', 16)
