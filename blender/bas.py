# Karakterin başı, parça parça: yüzler, saçlar, şapkalar, gözlükler (oynatan ve boyayan: src/kisi.js). Boyun kökü (0, 0, 0), ileri +Y, yukarı +Z.
# Yüzde renk yoktur, maske vardır: kırmızı = allık, yeşil = dudak, mavi = gölge; metal = bıyık, pürüz = çene, dördüncü = yanak (sakalın çıktığı yerler);
# ışıma kanalı parçanın türü: 0 ten, .1 kaş, .2 kirpik, .5 göz. Ten, saç ve göz rengi oyunda seçilir; göz kapağı ve gülümseme köşe gölgelendiricisinde oynar.
from araclar import *
import numpy as np
import sdf as S
from kisi import kumas, DUZ, ORGU, LASTIK, DOKUMA, DERI, BANT

A = lambda *c: np.array(c, dtype=np.float32)
C = A(0, .020, .160)                    # başın ortası, göz hizası
GZ, GR = A(.0325, .0590, .0010), .0158  # göz yuvarının ortası (C'ye göre) ve yarıçapı; kisi.js GOZ_YERI ile aynı
MALZEME['kiGoz'] = ((0, 0, 0), 0, .1, .5, 0)
tepe = lambda s, w: np.exp(-(s / w) ** 2)
uz = lambda P, c, r: np.exp(-(np.linalg.norm((P - A(*c)) / A(*r), axis=1)) ** 2)

# Yüz biçimleri. cene: çene köşesinin eni, uc: çene ucu, yanak: dolgunluk, en: yüzün alt eni, burun: (boy, en, kemer), goz: açıklık (üst, alt), cekik: dış köşe yukarı, kas: (yükseklik, kalınlık), dudak: dolgunluk, boyun: kalınlık, kirpik
YUZ = dict(
    a=dict(cene=.0530, uc=.0190, ucy=0, yanak=0, en=1, burun=(0, 0, .0012), goz=(.0072, .0062), cekik=.05, kas=(0, .0036), dudak=1, boyun=.0440, kemer=1, kirpik=0),
    b=dict(cene=.0455, uc=.0150, ucy=.0035, yanak=.0016, en=.955, burun=(-.0030, -.0022, -.0016), goz=(.0088, .0066), cekik=.11, kas=(.0022, .0024), dudak=1.30, boyun=.0365, kemer=.45, kirpik=1),
    c=dict(cene=.0560, uc=.0200, ucy=.0020, yanak=.0055, en=1.045, burun=(-.0015, .0024, -.0008), goz=(.0074, .0062), cekik=.04, kas=(.0010, .0034), dudak=1.08, boyun=.0465, kemer=.7, kirpik=0),
    d=dict(cene=.0480, uc=.0165, ucy=-.0060, yanak=-.0030, en=.960, burun=(.0030, -.0008, .0026), goz=(.0070, .0060), cekik=.07, kas=(.0005, .0031), dudak=.92, boyun=.0410, kemer=.9, kirpik=0),
)


def kafatasi(Q): return S.smin(S.elips(Q, (0, -.016, .034), (.0750, .0940, .0820)), S.elips(Q, (0, .018, .030), (.0670, .0650, .0560)), .03)


def kulak(M):
    """kulak: dış kıvrım, içindeki çukur, iç kıvrım, meme. (gövde, çukur gölgesi)"""
    e, k = math.sin(.24), math.cos(.24); P = M - A(.0745, -.0130, -.0040); y = P[:, 1] * k + P[:, 2] * e; z = P[:, 2] * k - P[:, 1] * e; x = P[:, 0] - .42 * np.maximum(-y + .006, 0)  # arkaya doğru açılır
    L = np.stack([x, y, z], 1); d = S.elips(L, (0, 0, .004), (.0062, .0172, .0270)); d = S.smin(d, S.elips(L, (-.0010, .0050, -.0235), (.0050, .0088, .0098)), .008)
    a = np.arctan2(z - .004, y); kn = np.sqrt((y / .0150) ** 2 + ((z - .004) / .0245) ** 2); kiv = np.sqrt(((kn - .92) * .0185) ** 2 + (x - .0040) ** 2) - .0029
    d = S.smin(d, np.where((a > -1.15) | (a < -2.2), kiv, 1.), .0030); cuk = S.elips(L, (.0072, .0010, .0015), (.0070, .0098, .0165)); d = S.oy(d, cuk, .003); d = S.smin(d, S.kapsul(L, (.0026, -.0070, -.012), (.0030, -.0050, .015), .0022, .0026), .003); d = S.smin(d, S.elips(L, (.0026, .0120, -.0030), (.0032, .0040, .0052)), .003)
    return d, cuk


def yuz(K):
    bl, be, bk = K['burun']; gu, ga = K['goz']; kh, kk = K['kas']; do = K['dudak']; ya = K['yanak']; uc = K['uc']; uy_ = K['ucy']
    def ic(P):
        Q = P - C; x = Q[:, 0] / (1 + (K['en'] - 1) * S.gecis(.030, -.030, Q[:, 2])); return np.stack([x, Q[:, 1], Q[:, 2]], 1)
    def dudaklar(M):
        ust = S.zincir(M, [(0, .0868, -.0545), (.0055, .0872, -.0532), (.0140, .0820, -.0556), (.0222, .0728, -.0580)], [.0040 * do, .0046 * do, .0035 * do, .0010], 4); alt = S.zincir(M, [(0, .0850, -.0640), (.0090, .0832, -.0636), (.0200, .0740, -.0594)], [.0056 * do, .0050 * do, .0012], 4); return ust, alt
    def kapak(M):
        """göz kapakları: yuvarın üstüne oturan iki kabuk; aralarındaki badem biçimli açıklıktan göz görünür"""
        e = M - GZ; r = np.linalg.norm(e, axis=1); w = .0158; u = np.clip((e[:, 0] + .0010) / w, -1.3, 1.3); ez = e[:, 2] - K['cekik'] * e[:, 0]; k = 1 - u * u; zu = gu * k * (1 - .16 * u) - .0004; zl = -ga * k * (1 + .12 * u) - .0004
        ust = S.smax(r - GR - .0019, zu - ez, .0012); alt = S.smax(r - GR - .0013, ez - zl, .0012); return np.minimum(ust, alt), ez - zu, ez - zl, r
    def f(P):
        Q = ic(P); M = S.ayna(Q); x, y, z = M[:, 0], Q[:, 1], Q[:, 2]; d = kafatasi(Q); d = S.smin(d, S.elips(Q, (0, .0230, -.0220), (.0610 + ya * .5, .0570, .0640)), .030)
        d = S.smin(d, S.kapsul(M, (K['cene'], -.0060, -.0480), (.0140, .0560, -.0850 + uy_), .0150 + ya * .3, .0150), .030); d = S.smin(d, S.elips(Q, (0, .0660, -.0865 + uy_), (uc, .0170, .0150)), .018)  # çene köşesi ve ucu
        d = S.smin(d, S.elips(Q, (0, .0560, -.0560), (.0290, .0270, .0270)), .022); d = S.smin(d, S.elips(M, (.0455 + ya * .3, .0455, -.0160), (.0185, .0195, .0120)), .022); d = S.smin(d, S.elips(M, (.0355 + ya * .4, .0440 + ya * .3, -.0400), (.0215, .0235, .0230)), .024)  # ağız kabarıklığı, elmacık, yanak
        d = S.smin(d, S.kapsul(M, (.0110, .0755, .0205), (.0440, .0610, .0215), .0080 + .0016 * K['kemer'], .0078), .016); d = S.oy(d, S.elips(M, (.0325, .0830, .0005), (.0190, .0150, .0125)), .011)  # kaş kemeri, göz çukuru
        uc_ = A(0, .1010 + bl * .4, -.0290 - bl * .5)
        d = S.smin(d, S.zincir(Q, [(0, .0740, .0160), (0, .0815 + bk, .0010), (0, .0910 + bk, -.0140), tuple(uc_ - A(0, .0030, -.0030))], [.0070, .0066 + be * .3, .0074 + be * .5, .0082 + be * .6], 3), .012); d = S.smin(d, S.elips(Q, uc_, (.0096 + be, .0090, .0084)), .006)
        d = S.smin(d, S.elips(M, (.0108 + be, .0890 + bl * .3, -.0320 - bl * .5), (.0062 + be * .3, .0092, .0066)), .005); d = S.oy(d, S.kapsul(M, (.0052 + be * .5, .0985, -.0398 - bl * .5), (.0078 + be * .5, .0880, -.0388 - bl * .5), .0022, .0030), .0025)  # burun kanadı ve deliği
        ust, alt = dudaklar(M); d = S.smin(d, ust, .0042); d = S.smin(d, alt, .0046); d = S.oy(d, S.zincir(M, [(0, .0930, -.0588), (.0095, .0910, -.0586), (.0238, .0745, -.0578)], [.0011, .0011, .0008], 4), .0022)
        d = S.oy(d, S.elips(Q, (0, .0870, -.0735), (.0145, .0060, .0040)), .009); d = S.oy(d, S.kapsul(Q, (0, .0945, -.0440), (0, .0935, -.0500), .0016, .0022), .004)  # alt dudağın altı, burunla dudak arasındaki oluk
        kl, _ = kulak(M); d = S.smin(d, kl, .0045)
        b = K['boyun']; n = S.kapsul(P, (0, .004, -.050), (0, .004, .100), b, b * 1.02); n = S.smin(n, S.kapsul(S.ayna(P), (.050, -.006, .108), (.014, .038, .000), .0105, .0095), .018); n = S.smin(n, S.elips(P, (0, .046, .060), (.0105, .0105 * K['kemer'] + .002, .0130)), .016); d = S.smin(d, n, .022)
        kp, a1, a2, r = kapak(M); d = S.smin(d, kp, .0026); d = d + .0011 * tepe(a1 - .0062, .0014) * S.gecis(.026, .019, r) * (x > .014)  # kapağın katlandığı çizgi
        return d
    def boya(P, N):
        Q = ic(P); M = S.ayna(Q); x, y, z = M[:, 0], Q[:, 1], Q[:, 2]; kl, cuk = kulak(M); kp, a1, a2, r = kapak(M); ust, alt = dudaklar(M)
        allik = .80 * uz(M, (.0440, .0560, -.0260), (.020, .030, .017)) + .55 * uz(Q, (0, .1020, -.0300), (.013, .014, .011)) + .55 * S.gecis(.004, .0, kl) + .22 * uz(Q, (0, .070, -.088 + uy_), (.018, .02, .012)) + .25 * uz(M, (.0325, .0760, .0160), (.018, .01, .006))
        dud = S.gecis(.0016, -.0004, np.minimum(ust, alt) + .0014) * (y > .066); cizgi = tepe(z + .0588 - .5 * np.maximum(x - .010, 0) * .08, .0011) * S.gecis(.0245, .0200, x) * (y > .070)
        golge = .55 * uz(M, (.0290, .0730, -.0125), (.015, .012, .0050)) + .55 * S.gecis(.0012, -.0016, cuk) * (x > .066) + .35 * tepe(a1 - .0062, .0018) * S.gecis(.026, .019, r) + .8 * cizgi + .9 * S.gecis(.0026, .0006, S.kapsul(M, (.0052 + be * .5, .0985, -.0398 - bl * .5), (.0078 + be * .5, .0880, -.0388 - bl * .5), .0022, .0030))
        kir = S.gecis(.0013, .0003, np.abs(a1 - .0002)) * S.gecis(GR * 1.25, GR * 1.16, r) * (x > GZ[0] - .0155); golge = np.clip(np.maximum(np.clip(golge, 0, .7), kir), 0, 1)
        agiz = np.sqrt((x / .0235) ** 2 + ((z + .0592) / .0088) ** 2); disi = S.gecis(.98, 1.14, agiz) * (1 - dud)
        biyik = S.gecis(-.0395, -.0435, z) * S.gecis(.0330, .0270, x) * S.gecis(-.0640 - .0120 * S.gecis(.016, .026, x), -.0585 - .0090 * S.gecis(.016, .026, x), z) * S.gecis(.062, .070, y)
        cene = S.gecis(.0330, .0240, x + .25 * np.maximum(-.085 - z, 0)) * S.gecis(-.0610, -.0670, z) * S.gecis(-.130, -.112, z) * S.gecis(.022, .040, y)
        sinir = np.interp(y, [-.02, .004, .012, .030, .050, .070, .085], [-.008, .012, -.008, -.034, -.046, -.054, -.058]).astype(np.float32); yanak = S.gecis(.004, -.006, z - sinir) * S.gecis(-.016, -.006, y) * S.gecis(.018, .030, x + np.maximum(.03 - y, 0)) * S.gecis(-.122, -.104, z) * S.gecis(.0035, .0060, kl)
        return np.clip(np.stack([allik, dud, golge], 1), 0, 1), np.clip(biyik * disi, 0, 1), np.clip(cene * disi, 0, 1), 0, np.clip(yanak * disi, 0, 1)
    return f, boya, kapak, ic


KX = [.006, .012, .022, .032, .042, .050, .058]
def kas_y(K, kh, _s={}):
    """kaşın oturduğu yüzey: yüzün o noktadaki önü"""
    an = id(K)
    if an not in _s:
        f = yuz(K)[0]; l = []
        for x, z in zip(KX, (.0190, .0212, .0244, .0262, .0258, .0222, .0178)):
            Y = np.arange(.02, .11, .0004, dtype=np.float32); v = f(np.stack([Y * 0 + x, Y + C[1], Y * 0 + C[2] + z + kh], 1)); l.append(float(Y[v < 0].max()))
        _s[an] = l
    return _s[an]


def kas_f(K):
    kh, kk = K['kas']
    def f(P): M = S.ayna(P - C); yy = np.interp(M[:, 0], KX, kas_y(K, kh)).astype(np.float32); z0 = np.interp(M[:, 0], KX, [.0190 + kh * .6, .0212 + kh * .8, .0244 + kh, .0262 + kh, .0258 + kh, .0222 + kh, .0178 + kh]).astype(np.float32); kl = np.interp(M[:, 0], [.0085, .0130, .0260, .0400, .0560], [.55 * kk, 1.15 * kk, 1.10 * kk, .80 * kk, .06 * kk]).astype(np.float32); u = np.maximum(.0085 - M[:, 0], M[:, 0] - .0560); d = np.sqrt((M[:, 2] - z0) ** 2 + np.maximum(np.abs(M[:, 1] - yy - .0006) - .0012, 0) ** 2) - kl; return np.maximum(np.maximum(d - .00020 * np.sin(M[:, 0] * 2600 + (M[:, 2] - z0) * 1500), u), np.linalg.norm(M[:, 1:] - np.stack([yy, z0], 1), axis=1) - .0075) * .8
    return f


def bas(m, K):
    m.mafsal = (0, 0, 0); f, boya, kapak, ic = yuz(K); S.yont(m, f, (-.105, -.13, -.075), (.105, .135, .290), .0021, 13500, boya)
    duz = lambda tur: lambda P, N: (np.broadcast_to(A(.5, .5, .5), P.shape), 0, .04, tur, 0)
    S.yont(m, kas_f(K), (-.064, .04, .16), (.064, .13, .205), .0012, 1600, duz(.1))
    for s in (-1, 1): m.kure(GR, tuple(C + GZ * A(s, 1, 1)), 'kiGoz', bol=3)
    if K['kirpik']:
        def kirpik(P):
            M = S.ayna(ic(P)); e = M - GZ; _, a1, _, r = kapak(M); u = (e[:, 0] + .001) / .0158; boy = .0030 + .0042 * S.gecis(-.6, .9, u); d = np.maximum(np.maximum(np.abs(a1 - .0002 - .55 * (r - GR - .0015)) - .0007, r - GR - .0016 - boy * (.72 + .28 * np.sin(u * 46))), GR + .0006 - r); return np.maximum(d, np.abs(u - .02) - .98) * .8
        S.yont(m, kirpik, (-.060, .065, .145), (.060, .115, .190), .0009, 1800, duz(.2))


for _k in YUZ: exec(f"@model('bas')\ndef bas_yuz_{_k}(m): bas(m, YUZ['{_k}'])\n")


# ---------------------------------------------------------------- saç. Kırmızı: parlaklık (.5 orta), yeşil: uçlara doğru, mavi: tel yönü dalgası; dördüncü kanal boş
HL = np.array([[-.12, -.046], [-.055, -.046], [-.040, -.030], [-.034, .012], [-.026, .026], [-.010, .026], [-.003, .004], [.001, -.014], [.011, -.014], [.016, .010], [.026, .034], [.040, .046], [.056, .060], [.090, .067]], dtype=np.float32)
def sinir(Q, dal=.0016):
    """saçın bittiği çizgi: içeride eksi. Alın, şakak, favori, kulağın çevresi, ense"""
    y = Q[:, 1]; t = sum(np.interp(y + k, HL[:, 0], HL[:, 1]) for k in (-.004, -.0015, .0015, .004)) / 4; return (t.astype(np.float32) + dal * S.gur(Q, 95) + .0045 * tepe(Q[:, 0], .014) * (y > .04) * -1 - Q[:, 2]) * .8


def sac_boya(tel, k=.20):
    def b(P, N): t = tel(P); return np.clip(np.stack([.5 + k * t + .10 * S.fbm(P, 38, 2), S.gecis(.10, .30, np.linalg.norm(P - C, axis=1)), .5 + .5 * S.gur(P, 60)], 1), 0, 1), 0, .7, 0, 0
    return b


def tutamlar(P, l, k=.0028):
    """tutamların yumuşak birleşimi"""
    d = np.full(len(P), 1e9, dtype=np.float32)
    for nk, rk in l: d = S.smin(d, S.zincir(P, nk, rk, 3), k)
    return d


dis = lambda Q, k: kafatasi(Q) - k  # kafatasından k kalınlık dışarı
ince = lambda Q, g=.016: S.gecis(-.001, g, -sinir(Q, 0))  # saç çizgisine doğru incelir: kask gibi durmaz


def kabuk(y, t, p=0.):
    """başın yüzeyinde nokta: y önden arkaya açı (0 alın, 90 tepe, 180 ense), t yana açı; p kafatasından uzaklık"""
    a, b = math.radians(y), math.radians(t); n = A(math.sin(b), math.cos(a) * math.cos(b), math.sin(a) * math.cos(b)); o = A(0, -.014, .032); lo, hi = .02, .16
    for _ in range(26):
        u = (lo + hi) / 2
        if kafatasi((o + n * u)[None])[0] < 0: lo = u
        else: hi = u
    return o + n * (lo + p)


def akis(l, r, kal):
    """kabuk noktalarından tutam: l = [(ön-arka açı, yana açı, yükseklik)]"""
    return [tuple(kabuk(*q)) for q in l], [q * kal for q in r]


def sac(m, T, f, tel, lo, hi, ucgen, h=.0026, kr=.20): m.mafsal = (0, 0, 0); S.yont(m, f, lo, hi, h, ucgen, sac_boya(tel, kr))


@model('bas')
def bas_sac_kisa(m):
    """makineyle alınmış kısa saç: yanlar sıfıra yakın, üst birkaç santim, öne taranmış"""
    rg = np.random.default_rng(5); T = []
    for i in range(60):
        t = rg.uniform(-50, 50); y = rg.uniform(34, 125); T.append(akis([(y + 20, t, .001), (y + 6, t * 1.01, .0070), (y - 10 - rg.uniform(0, 5), t * 1.04, .0066)], [.55, 1, .30], rg.uniform(.0050, .0070)))
    tel = lambda P: np.sin((P[:, 0] + .004 * S.gur(P, 40)) * 1500) * .5 + S.gur(P * A(1, .25, .5), 300)
    def f(P):
        Q = P - C; n = ince(Q); u = S.gecis(.015, .070, Q[:, 2]); d = S.smin(dis(Q, .0004 + (.0020 + .0052 * u) * n), tutamlar(Q, T, .0024), .0030); return S.smax(d - .0005 * tel(P) * n, sinir(Q), .0016)
    sac(m, T, f, tel, (-.11, -.14, .09), (.11, .13, .31), 8000, .0025)


@model('bas')
def bas_sac_yana(m):
    """yanları kısa, üstü alından kalkıp yana ve arkaya taranmış dalgalı saç"""
    rg = np.random.default_rng(11); T = []
    for i in range(60):
        s = (i % 12) / 11; k = i // 12; t0 = -40 + 76 * s + rg.uniform(-3, 3); y0 = 25 + 21 * k + rg.uniform(-3, 3) + 8 * abs(s - .45); h = (.027 - .0035 * k) * (1 - .45 * abs(s - .42)) * (1 if k else .86); T.append(akis([(y0, t0, .0005), (y0 + 5, t0 + 4, h * .72), (y0 + 17, t0 + 14, h), (y0 + 36, t0 + 27, h * .50)], [.50, .95, .95, .28], rg.uniform(.0078, .0100)))
    tel = lambda P: np.sin((P[:, 0] * .8 - .55 * P[:, 2] + .35 * P[:, 1] + .006 * S.gur(P, 34)) * 1150) * .6 + S.gur(P, 240) * .6
    def f(P):
        Q = P - C; n = ince(Q); u = S.gecis(.030, .075, Q[:, 2]); d = S.smin(dis(Q, .0004 + (.0034 + .0085 * u) * n), tutamlar(Q, T, .0032), .0050); return S.smax(d - .0007 * tel(P) * n, sinir(Q), .0020)
    sac(m, T, f, tel, (-.12, -.14, .09), (.12, .14, .33), 10000)


@model('bas')
def bas_sac_dalgali(m):
    """orta boy, dağınık dalgalı: kulakların üstünü örter, alna birkaç tutam düşer"""
    rg = np.random.default_rng(23); T = []
    for i in range(96):
        a = rg.uniform(20, 205); s = rg.choice([-1, 1]); t0 = rg.uniform(4, 40) * s; uz_ = rg.uniform(.7, 1.1); dal = rg.uniform(-7, 7); h = rg.uniform(.012, .021)
        if a < 62: q = [(a + 30, t0 * .5 + 4, .004), (a + 10, t0 + 8 * s + dal, h), (a - 2, t0 + 24 * s * uz_, h * .9), (max(a - 12, 12), t0 + 42 * s * uz_ + dal, h * .55)]
        else: q = [(a, t0, .004), (a + rg.uniform(-6, 6), t0 + 26 * s, h), (a + rg.uniform(-8, 8), t0 + 54 * s * uz_ + dal, h * .95), (a + rg.uniform(-4, 10), t0 + 74 * s * uz_, h * .62)]
        T.append(akis([(x, max(-104, min(104, y)), p) for x, y, p in q], [.55, 1, .95, .25], rg.uniform(.0085, .0115)))
    tel = lambda P: np.sin((P[:, 2] * .35 + P[:, 0] * .8 + .012 * S.gur(P, 26)) * 1000) * .6 + S.gur(P, 220) * .6
    def f(P):
        Q = P - C; n = ince(Q, .012); d = S.smin(dis(Q, .0004 + .0090 * n), tutamlar(Q, T, .0034), .0045); alt = np.where(Q[:, 1] > .044, .034 - Q[:, 2], -.052 - Q[:, 2]); return S.smax(d - .0008 * tel(P) * n, alt, .006)
    sac(m, T, f, tel, (-.13, -.15, .08), (.13, .14, .33), 11000)


def bukle(P, M, R, r, oy_=.35):
    """bukleler: her biri kendi ekseninde kıvrılan küçük halka"""
    d = np.full(len(P), 1e9, dtype=np.float32); en = np.zeros(len(P), dtype=np.int32)
    for i in range(0, len(M), 24):
        u = np.linalg.norm(P[:, None] - M[None, i:i + 24], axis=2); k = u.argmin(1); v = u[np.arange(len(P)), k]; s = v < d; d = np.where(s, v, d); en = np.where(s, i + k, en)
    rg = np.random.default_rng(3); E = rg.normal(size=(len(M), 3)); E /= np.linalg.norm(E, axis=1)[:, None]; q = P - M[en]; e = E[en].astype(np.float32); h = (q * e).sum(1); ra = np.sqrt(np.maximum((q * q).sum(1) - h * h, 0)); hal = np.sqrt((ra - R * .58) ** 2 + h * h) - r; return S.smin(hal, d - R * oy_, .004), en


def bukleli(m, n, h0, R, ucgen, lo, hi, kabar, tohum):
    rg = np.random.default_rng(tohum); M = []
    while len(M) < n:
        a, t = rg.uniform(20, 222), math.degrees(math.asin(rg.uniform(-1, 1))) * 1.15
        if abs(t) > 104: continue
        p = kabuk(a, t, 0); k = float(ince(p[None], .010)[0])
        if k < .30: continue
        if M and min(np.linalg.norm(np.array(M)[:, :3] - kabuk(a, t, h0 * k * rg.uniform(.75, 1.05)), axis=1)) < R * .95: n -= .02; continue
        M.append(kabuk(a, t, h0 * k * rg.uniform(.75, 1.05)))
    M = np.array(M, dtype=np.float32); tel = lambda P: np.sin(S.gur(P, 70) * 24) * .6 + S.gur(P, 260) * .5
    def f(P):
        Q = P - C; n_ = ince(Q, .012); b, _ = bukle(Q, M, R, R * .42); d = S.smin(dis(Q, .0004 + kabar * n_), b, .0035); return S.smax(d - .0006 * tel(P), sinir(Q) - .0035, .004)
    sac(m, None, f, tel, lo, hi, ucgen, .0027, .16)


@model('bas')
def bas_sac_kivircik(m): bukleli(m, 250, .0185, .0125, 12000, (-.125, -.15, .09), (.125, .14, .33), .0125, 7)


@model('bas')
def bas_sac_afro(m): bukleli(m, 420, .0540, .0150, 13000, (-.17, -.19, .08), (.17, .17, .37), .0450, 9)


def arka_taranmis(P, hedef, n=46, g=.0011):
    """geriye toplanmış düz saç: teller toplandığı noktaya akar"""
    Q = P - C; q = Q - hedef; a = np.arctan2(q[:, 0], q[:, 2] * .8 + q[:, 1] * .6); return Q, g * np.sin(a * n + 1.6 * S.gur(Q, 30))


@model('bas')
def bas_sac_atkuyrugu(m):
    """geriye toplanmış, tepeden sarkan at kuyruğu ve tokası"""
    rg = np.random.default_rng(4); H = A(0, -.104, .066); T = []
    for i in range(26):
        a = 2 * math.pi * i / 26; r = .011 * math.sqrt(rg.uniform(.1, 1)); u = A(r * math.cos(a), 0, r * math.sin(a)); w = rg.uniform(.8, 1.25)
        T.append(([tuple(H + u * .7), tuple(H + A(0, -.030, .012) + u * 1.5), tuple(H + A(0, -.046, -.040) + u * 2.1 * w), tuple(H + A(rg.uniform(-.008, .008), -.036 + rg.uniform(-.006, .006), -.112 - .016 * rg.random()) + u * 1.2)], [.0062, .0082, .0080, .0016]))
    tel = lambda P: np.sin((P[:, 0] + .003 * S.gur(P, 50)) * 1700) * .5 + S.gur(P, 240) * .5
    def f(P):
        Q, g = arka_taranmis(P, H); n = ince(Q, .010); d = dis(Q, .0005 + .0052 * n + g * n); d = S.smin(d, S.kapsul(Q, H + A(0, .010, 0), H + A(0, -.006, .002), .019, .0125), .010); d = S.smax(d, sinir(Q), .0016); return S.smin(d, tutamlar(Q, T, .0030) - .0005 * tel(P), .003)
    sac(m, T, f, tel, (-.11, -.20, .06), (.11, .13, .30), 10500); S.yont(m, lambda P: S.zincir(P - C, [tuple(H + A(.0128 * math.cos(t), -.005 + .003 * math.sin(3 * t), .0128 * math.sin(t))) for t in np.linspace(0, 2 * math.pi, 13)], [.0040, .0040], 3), (-.03, -.14, .19), (.03, -.05, .27), .0018, 700, lambda P, N: (np.stack([P[:, 0] * 0 + .5, P[:, 0] * 0, P[:, 0] * 0], 1), 1, .7, 0, 1))


@model('bas')
def bas_sac_topuz(m):
    """tepede topuz"""
    H = A(0, -.066, .112); B = H + A(0, -.014, .026); tel = lambda P: S.gur(P, 240) * .8
    def f(P):
        Q, g = arka_taranmis(P, H); n = ince(Q, .010); d = dis(Q, .0005 + .0052 * n + g * n); d = S.smin(d, S.kure(Q, H, .020), .012); d = S.smax(d, sinir(Q), .0016)
        q = Q - B; e = A(0, -.47, .88); h = q @ e; ya = q - h[:, None] * e; ra = np.linalg.norm(ya, axis=1); a = np.arctan2(ya[:, 0], ya @ A(0, .88, .47)); sar = np.sin(a * 2 + ra * 190 + h * 60); b = S.elips(Q, tuple(B), (.0350, .0340, .0300)) - .0026 * sar * S.gecis(.002, .012, ra) - .0007 * np.sin(a * 9 + ra * 900 + h * 300)
        return np.minimum(d, b)
    sac(m, None, f, tel, (-.11, -.15, .09), (.11, .13, .35), 9500); S.yont(m, lambda P: S.zincir(P - C, [tuple(H + A(0, -.47, .88) * .006 + A(1, 0, 0) * .0205 * math.cos(t) + A(0, .88, .47) * .0205 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 15)], [.0042, .0042], 3), (-.03, -.13, .24), (.03, -.02, .32), .0018, 700, lambda P, N: (np.stack([P[:, 0] * 0 + .5, P[:, 0] * 0, P[:, 0] * 0], 1), 1, .7, 0, 1))


@model('bas')
def bas_sac_kut(m):
    """çene hizasında küt kesim, düz kâkül"""
    tel = lambda P: np.sin((np.arctan2(P[:, 0], -P[:, 1] + .01) * .075 + .0028 * S.gur(P * A(1, 1, .4), 30)) * 1500) * .6 + S.gur(P * A(1, 1, .18), 260) * .7; oluk = lambda Q: .0020 * np.sin(np.arctan2(Q[:, 0], -Q[:, 1] + .006) * 22 + 1.5 * S.gur(Q * A(1, 1, .35), 24))
    def f(P):
        Q = P - C; x, y, z = np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]; tepe_d = dis(Q, .0165); a = S.gecis(.020, -.030, z); kiv = .0075 * S.gecis(-.020, -.060, z) - .0140 * S.gecis(-.056, -.078, z)  # dipte hafif dolgun, uçları içe kıvrık
        r = np.sqrt((Q[:, 0] / .0925) ** 2 + ((y + .016) / .1085) ** 2); et = (r - 1) * .0950 - kiv; d = tepe_d * (1 - a) + et * a; d = d - oluk(Q) - .0006 * tel(P) + .0030 * tepe(Q[:, 0] - .004, .0030) * (z > .085)  # ayrık
        ic_ = np.minimum(et + .0125, 1.); d = np.where(z < .020, np.maximum(d, -ic_), d); d = np.maximum(d, -.0800 - z + .0016 * S.gur(Q, 120));
        kakul = np.where(y > .030, (.0330 - .9 * np.maximum(x - .047, 0) + .0011 * np.sin(Q[:, 0] * 900) - z) * .9, -1.); yan = np.where((y > .030) & (x > .052), np.maximum(y - .052, -1.) * .9, kakul); return S.smax(d, np.where(z > .0330, -1., np.where(x > .0545, yan, kakul)), .0025)
    sac(m, None, f, tel, (-.125, -.150, .06), (.125, .135, .31), 11500)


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
