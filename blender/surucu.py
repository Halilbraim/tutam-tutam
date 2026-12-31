# Oyuncunun karakteri: traktörü ve biçerdöveri sürerken 3. şahıs kamerada görünür. İleri = +Y.
# Siyah düğmeli ceket, içinde gri kazak, siyah pantolon ve bot; koyu, yana taranmış dalgalı saç, hafif sakal. Her kumaş ayrı yontulur: renk sınırı köşe renginden değil gerçek kenardan gelir.
# Gövde aracın uzayındadır; baş (boyun kökü 0) ve kollar (omuz/dirsek 0, aşağı doğru) ayrı parçadır, src/surucu.js oynatır.
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
TEN, CEKET, PANT, GRI, BOT, TABAN, SAC = A(.80, .600, .480), A(.115, .113, .118), A(.092, .092, .098), A(.60, .60, .61), A(.105, .098, .095), A(.060, .058, .058), A(.098, .070, .052)
for _a, _m in dict(srAk=((.80, .77, .74), 0, .20, 0, 0), srIris=((.150, .082, .042), 0, .10, 0, 0), srBebek=((.010, .009, .009), 0, .05, 0, 0), srIsik=((1, 1, 1), 0, .2, .30, 0), srDugme=((.035, .035, .038), 0, .32, 0, 0), srBag=((.16, .155, .15), 0, .8, 0, 0)).items(): MALZEME[_a] = _m


def karis(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]


def kirisik(P, c, eks, s, g, r):
    """eklemde toplanan kumaş: eklemin çevresinde, eksene dik, dalgalı kıvrımlar"""
    Q = P - c; e = A(*eks) / np.linalg.norm(eks); t = Q @ e; u = np.linalg.norm(Q, axis=1); w = np.sin(t * s + 3.4 * S.gur(P, 15, 2.1) + 1.2 * S.gur(P, 34, 5.)); return g * (np.abs(w) ** .7 * np.sign(w)) * S.gecis(r, r * .25, u)


def surucu(m, kalca, egim, diz, bilek):
    """kalca: (y, z); egim: gövdenin öne yatması (derece); diz, bilek: sağ bacağın noktaları (sol aynalanır), bilek tabanın üstündedir"""
    hy, hz = kalca; e, k = math.sin(math.radians(egim)), math.cos(math.radians(egim))
    yerel = lambda P: np.stack([P[:, 0], (P[:, 1] - hy) * k - (P[:, 2] - hz) * e, (P[:, 2] - hz) * k + (P[:, 1] - hy) * e], 1)
    dunya = lambda x, y, z: (x, hy + y * k + z * e, hz + z * k - y * e)
    D, B = A(*diz), A(*bilek); H = A(.092, hy + .015, hz + .005); kaval = B + A(0, 0, .02)

    def ten(L):  # ceketin altındaki beden
        M = S.ayna(L); g = S.elips(L, (0, .006, .04), (.168, .130, .110)); g = S.smin(g, S.elips(L, (0, .026, .175), (.153, .126, .145)), .06); g = S.smin(g, S.elips(L, (0, .006, .355), (.169, .118, .150)), .07); g = S.smin(g, S.elips(M, (.070, .068, .385), (.074, .046, .058)), .05)
        g = S.smin(g, S.kapsul(M, (.0, -.012, .540), (.135, -.006, .487), .040, .044), .05); return S.smin(g, S.kure(M, (.180, .002, .468), .062), .045)

    def kazak(P):  # yakadan görünen gri kazak
        L = yerel(P); b = S.smin(ten(L) - .003, S.kapsul(L, (0, -.002, .440), (0, -.012, .515), .088, .0600), .030); b = S.smax(b, L[:, 2] - .546 + .20 * (L[:, 1] + .012), .003); b = np.where(L[:, 1] < .0, np.maximum(b, ten(L) - .006), b); return S.smax(b - .0012 * S.gur(L, 40, 5) - .0020 * S.gur(L * A(1, 1, 1.8), 22, 2.2), .30 - L[:, 2], .004)

    vy = lambda z: .56 * (z - .395)  # önü açık yakanın yarı genişliği
    def ceket(P):
        L = yerel(P); M = S.ayna(L); x, y, z = M[:, 0], L[:, 1], L[:, 2]; g = ten(L) - .0125 - .010 * S.gecis(.16, .02, z) - .0032 * S.gur(L * A(1, 1, 1.6), 13, 2.2) - kirisik(M, A(.150, .035, .385), (.6, .2, 1), 90, .0036, .13) - kirisik(L, A(0, .06, .12), (0, 0, 1), 72, .0042, .17)
        on = S.gecis(.03, .06, y); g = g - .0022 * S.gecis(.0205, .0185, x) * on; g = g + on * .0014 * S.gecis(.0022, .0004, np.abs(L[:, 0] - .0190))  # düğme patı ve kenarı
        g = g + .0013 * S.gecis(.0022, .0004, np.abs(z - .405 + .10 * x)) * (y > .02) * (x > .02)  # göğüsteki dikiş
        ac = np.where(y > 0, vy(z) - x, -1.); return S.smax(S.smax(g, ac, .004), .022 + .020 * S.gecis(.02, .09, y) - z, .006)

    def yaka(P):  # devrik gömlek yakası: boynu sarar, önde iki uca iner
        L = yerel(P); x, y, z = L[:, 0], L[:, 1] + .010, L[:, 2]; on = S.gecis(-.02, .065, y); ust = .588 - .040 * on; t = ust - z; r = np.sqrt((x / 1.06) ** 2 + y ** 2); d = np.abs(r - .0665 - .62 * np.maximum(t, 0)) * .84 - .0042
        alt = .040 + .030 * on; d = S.smax(d, np.maximum(z - ust, ust - alt - z), .004); return S.smax(d, np.where(y > 0, .014 + .50 * t - np.abs(x), -1.), .003)

    def pantolon(P):
        W = S.ayna(P); d = S.kapsul(W, H, D, .094, .070); d = S.smin(d, S.kapsul(W, D, kaval, .068, .061), .035); d = S.smin(d, S.elips(W, D + A(0, .004, .006), (.061, .063, .061)), .05); d = S.smin(d, S.elips(P, (0, hy - .010, hz + .005), (.170, .132, .095)), .05)
        d = d - kirisik(W, D, D - H, 80, .0040, .17) - kirisik(W, kaval + A(0, 0, .03), D - kaval, 105, .0042, .13) - kirisik(W, H + A(0, .06, .02), D - H, 85, .0048, .13) - .0030 * S.gur(W, 13, 4.)
        return S.smax(d, B[2] + .018 - P[:, 2], .006) - .0008 * S.gur(P, 60)

    def bot(P):
        M = S.ayna(P); t = B[2] - .095; d = S.kapsul(M, B + A(0, 0, .060), B + A(0, -.004, -.03), .040, .045); d = S.smin(d, S.kapsul(M, (B[0], B[1] - .022, t + .042), (B[0] + .012, B[1] + .140, t + .036), .041, .038), .03); d = S.smin(d, S.elips(M, (B[0] + .013, B[1] + .158, t + .036), (.045, .056, .040)), .02)
        d = d + .0016 * np.exp(-((M[:, 1] - B[1] - .118) / .003) ** 2) - kirisik(M, B + A(0, .045, -.02), (0, .6, -1), 150, .0022, .06); return S.smax(d, t + .020 - M[:, 2], .003)

    def taban(P):
        M = S.ayna(P); t = B[2] - .095; u = np.maximum(S.kapsul(M * A(1, 1, 0), A(B[0], B[1] - .030, 0), A(B[0] + .013, B[1] + .165, 0), .0475, .0515), np.abs(M[:, 2] - t - .012) - .012); dis = (np.sin(M[:, 1] * 330) > .1) & (M[:, 2] < t + .007); return u + .004 * dis

    n = lambda P, s=34: S.fbm(P, s, 3)[:, None]; en = max(.30, B[0] + .09); lo, hi = (-en, hy - .22, B[2] - .11), (en, max(D[1], B[1] + .24) + .10, hz + .62); glo, ghi = (-.27, hy - .20, hz - .10), (.27, hy + .24, hz + .62)
    kumas = lambda c, p=.93: lambda P, N: (c * (1 + .30 * n(P) + .10 * S.gur(P, 170)[:, None]), 0, p, 0, 0)
    S.yont(m, kazak, (-.12, hy - .16, hz + .28), (.12, hy + .24, hz + .62), .0050, 1300, kumas(GRI)); S.yont(m, ceket, glo, ghi, .0052, 8200, kumas(CEKET, .88)); S.yont(m, yaka, (-.14, hy - .20, hz + .42), (.14, hy + .20, hz + .62), .0034, 2400, kumas(CEKET * 1.12, .88)); S.yont(m, pantolon, lo, hi, .0062, 9500, kumas(PANT))
    S.yont(m, bot, (-en, B[1] - .10, B[2] - .11), (en, B[1] + .26, B[2] + .13), .0042, 4200, lambda P, N: (BOT * (1 + .7 * n(P, 26)) * (1 - .35 * S.gecis(.06, .0, P[:, 2] - B[2] + .095))[:, None], 0, .50 + .2 * S.gur(P, 40), 0, 0)); S.yont(m, taban, (-en, B[1] - .10, B[2] - .11), (en, B[1] + .26, B[2] - .06), .0042, 1600, lambda P, N: (np.broadcast_to(TABAN, P.shape), 0, .85, 0, 0))
    bant = lambda P: S.zincir(yerel(P), [(.062 * math.cos(a), -.012 + .058 * math.sin(a), .548 - .012 * math.sin(a)) for a in np.linspace(-.5, 2 * math.pi - .4, 13)], [.0085, .0085], 3)
    S.yont(m, bant, (-.10, hy - .16, hz + .44), (.10, hy + .20, hz + .62), .0038, 900, lambda P, N: (GRI * (.88 + .12 * np.sin(np.arctan2(P[:, 0], P[:, 1] - hy) * 60))[:, None], 0, .95, 0, 0))
    for z in (.372, .300, .228, .156):  # düğmeler
        P1 = lambda y: ceket(A(*dunya(0, y, z))[None])[0]; y0 = next(y for y in np.arange(.24, .0, -.0008) if P1(y) < 0); m.silindir(.0072, .0034, dunya(0, y0 + .0008, z), (90 - egim, 0, 0), 'srDugme', 16)
    for s in (-1, 1):  # bot bağcıkları
        for i in range(5):
            t = i / 4; y, z = B[1] + .050 + .058 * t, B[2] + .018 - .052 * t; m.boru([(s * (B[0] + .004) - .024, y - .006, z - .004), (s * (B[0] + .004) - .010, y + .004, z + .0055), (s * (B[0] + .004) + .010, y + .006, z + .0055), (s * (B[0] + .004) + .024, y - .003, z - .004)], .0026, 'srBag', 6)


@model('surucu')
def surucu_traktor(m): surucu(m, (-.36, .945), -2, (.225, .035, .985), (.315, .095, .525))


@model('surucu')
def surucu_bicer(m): surucu(m, (.27, 2.165), 5, (.205, .690, 2.155), (.215, .870, 1.600))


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


# ---------------------------------------------------------------- kollar: eklem (0,0,0), aşağı uzanır; ön = +Y
def kol(m, L, r, tohum, ek, serit=()):
    def f(P):
        z = -P[:, 2]; t = np.clip(z / L, 0, 1); R = np.interp(t, np.linspace(0, 1, len(r)), r); d = np.maximum(np.linalg.norm(P[:, :2], axis=1) - R, 0) ** 2 + np.maximum(np.maximum(-z, z - L), 0) ** 2; ic = np.linalg.norm(P[:, :2], axis=1) - R
        d = np.where((z < 0) | (z > L), np.sqrt(np.maximum(np.linalg.norm(P[:, :2], axis=1), 0) ** 2 + np.maximum(np.maximum(-z, z - L), 0) ** 2) - R, ic); d = d - .0030 * S.gur(P * A(1, 1, .8), 17, tohum)
        for c, s, g, u in ek: d = d - kirisik(P, A(0, 0, -c), (.25, .15, 1), s, g, u)
        return d
    return f


@model('surucu')
def surucu_ust(m):
    m.mafsal = (0, 0, 0); f = kol(m, .285, [.070, .066, .060, .057, .056], 3.1, ((.0, 78, .0032, .09), (.285, 95, .0060, .15)))
    S.yont(m, f, (-.09, -.09, -.36), (.09, .09, .09), .0052, 2600, lambda P, N: (CEKET * (1 + .30 * S.fbm(P, 34, 3))[:, None], 0, .88, 0, 0))


@model('surucu')
def surucu_on(m):  # ceket kolu, düğmeli manşet, içinden gri kazağın lastiği
    m.mafsal = (0, 0, 0); f = kol(m, .200, [.0575, .0565, .0530, .0485, .0450], 8.4, ((.0, 95, .0054, .13), (.185, 120, .0044, .09))); c = lambda P, N: (CEKET * (1 + .30 * S.fbm(P, 34, 3))[:, None], 0, .88, 0, 0)
    S.yont(m, lambda P: S.smax(f(P), -.206 - P[:, 2], .003), (-.08, -.08, -.28), (.08, .08, .08), .0046, 2800, c)
    S.yont(m, lambda P: S.smax(np.linalg.norm(P[:, :2], axis=1) - .0455 + .0012 * np.exp(-((np.abs(P[:, 2] + .2140) - .0150) / .0012) ** 2), np.abs(P[:, 2] + .2140) - .0190, .003), (-.06, -.06, -.25), (.06, .06, -.18), .0030, 1100, c); m.silindir(.0062, .0040, (0, .0462, -.214), (90, 0, 0), 'srDugme', 14)
    man = lambda P: np.maximum(np.linalg.norm(P[:, :2], axis=1) - .0385 - .0016 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 26), np.abs(P[:, 2] + .2330) - .0150); S.yont(m, man, (-.06, -.06, -.26), (.06, .06, -.20), .0026, 1100, lambda P, N: (GRI * (.86 + .14 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 26))[:, None], 0, .95, 0, 0))
