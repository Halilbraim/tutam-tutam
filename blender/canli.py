# Sahanın konukları: saksağan, kedi, köstebek; bir de fıskiye başı. İleri = +Y, zemin z = 0.
# Kürk: pürüz .90-1.00 arası kıl boyudur (src/kurk.js okur). .90 ve altı çıplak yüzeydir.
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
SIYAH, PARLAK, BEYAZ, KUZGUN = A(.055, .057, .070), A(.055, .12, .20), A(.93, .93, .90), A(.10, .10, .11)
MALZEME['kus'] = ((.04, .045, .06), .15, .38, 0, 0); MALZEME['kusM'] = ((.045, .125, .235), .18, .40, 0, 0); MALZEME['kusB'] = ((.93, .93, .90), 0, .7, 0, 0); MALZEME['kusG'] = ((.09, .09, .10), 0, .42, 0, 0); MALZEME['kusP'] = ((.16, .15, .15), 0, .6, 0, 0)
MALZEME['goz'] = ((.012, .010, .010), 0, .06, 0, 0); MALZEME['gozI'] = ((1, 1, 1), 0, .2, .32, 0); MALZEME['kediG'] = ((.74, .66, .20), 0, .10, 0, 0); MALZEME['kediG2'] = ((.40, .36, .08), 0, .12, 0, 0); MALZEME['kediB'] = ((.84, .47, .43), 0, .42, 0, 0); MALZEME['kediA'] = ((.30, .13, .09), 0, .7, 0, 0); MALZEME['kediT'] = ((.95, .90, .82), 0, .85, 0, 0); MALZEME['tirnak'] = ((.90, .84, .74), 0, .35, 0, 0)
MALZEME['tasA'] = ((.58, .55, .50), 0, .85, 0, 0); MALZEME['tasB'] = ((.44, .41, .38), 0, .85, 0, 0); MALZEME['kokR'] = ((.62, .50, .34), 0, .9, 0, 0)


def karis(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]


def tuy(m, kok, yon, yan, L, w, mat, matfn=None, kavis=0., bombe=.22, nu=5, nv=2, sivri=.72):
    """tek tüy: kökten uca daralan, ortası kabarık, iki yüzü de görünen ince yaprak. matfn(t, s): boyu ve eni 0..1 / -1..1"""
    kok = Vector(kok); yon = Vector(yon).normalized(); yan = Vector(yan); yan = (yan - yon * yan.dot(yon)).normalized(); n = yan.cross(yon)
    if n.z < 0: n = -n; yan = -yan
    bm = bmesh.new(); g = []
    for i in range(nu + 1):
        t = i / nu; e = w * min(1, .42 + t * 3.2) * (math.sqrt(max(.012, 1 - ((t - sivri) / (1 - sivri)) ** 2)) if t > sivri else 1)
        g.append([bm.verts.new(kok + yon * (L * t) + yan * (e * (2 * j / nv - 1)) + n * (bombe * e * (1 - (2 * j / nv - 1) ** 2) + kavis * L * t * t)) for j in range(nv + 1)])
    for a, b in zip(g, g[1:]):
        for j in range(nv): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bm.normal_update(); f0 = next(iter(bm.faces))
    if f0.normal.dot(n) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    fn = (lambda c, nn: matfn((c - kok).dot(yon) / L, (c - kok).dot(yan) / w)) if matfn else None
    m.duz = True; m.ekle(bm, mat, cift=True, matfn=fn, yumusak=70); m.duz = False


# ---------------------------------------------------------------- saksağan
def kus_boya(P, N, z0, bas=None):
    """sırt ve baş siyah, karın ve omuz beyaz, kuyruk mavi-yeşil parlak; üst üste binen küçük tüylerin sırası da boyanır"""
    x, y, z = P[:, 0], P[:, 1], P[:, 2] - z0; n = S.gur(P, 60) * .5 + S.gur(P, 140) * .5
    karin = S.gecis(.004, -.012, z + .010 * n) * S.gecis(-.105, -.08, y) * S.gecis(.062, .040, y); omuz = S.gecis(.030, .040, np.abs(x) + .008 * n) * S.gecis(-.045, -.02, y) * S.gecis(.050, .035, y) * S.gecis(-.004, .008, z) * S.gecis(.052, .040, z)
    r = karis(SIYAH, PARLAK, S.gecis(-.09, -.14, y) * .9 + .25 * S.gecis(.03, .045, np.abs(x)) * S.gecis(-.02, -.05, y)); b = np.clip(karin + omuz, 0, 1); a = np.arctan2(x, z + .02)
    pul = np.abs(np.sin(y * 290 + np.cos(a * 11) * 1.1)); r = r * (.55 + .95 * pul ** 1.5 + .25 * n)[:, None]
    return karis(r, BEYAZ * 1.0, b) * (1 + .14 * n)[:, None], np.where(b > .5, 0, .04), np.where(b > .5, .8, .50 + .14 * (1 - pul))


def kus_ham(Q, dik):
    """gövde ekseni yatay; dik: başın yukarı kalkması (yerdeyken). Kuyruk tüyleri ayrıca takılır."""
    d = S.elips(Q, (0, -.005, 0), (.050, .098, .052)); d = S.smin(d, S.kapsul(Q, (0, .055, .018 + dik * .02), (0, .100, .020 + dik * .055), .040, .034), .035)
    d = S.smin(d, S.elips(Q, (0, .112, .022 + dik * .062), (.032, .040, .031)), .014); M = S.ayna(Q); d = S.smin(d, S.elips(M, (.022, .040, -.014), (.026, .040, .032)), .02)
    kuy = S.zincir(Q, [(0, -.080, .006), (0, -.13, .006), (0, -.185, .002 - dik * .016)], [.034, .026, .012], 4, (1, 1, .42)); d = S.smin(d, kuy, .03)
    a = np.arctan2(Q[:, 0], Q[:, 2] + .02); return d - .0015 * np.sin(Q[:, 1] * 290 + np.cos(a * 11) * 1.1) * S.gecis(.10, .06, Q[:, 1]) * S.gecis(-.115, -.085, Q[:, 1])


def gaga(Q, dik):
    k = dik * .062; ust = S.zincir(Q, [(0, .138, .026 + k), (0, .166, .024 + k * .95), (0, .192, .013 + k * .88)], [.0110, .0078, .0017], 4, (.72, 1, 1)); alt = S.zincir(Q, [(0, .136, .0145 + k), (0, .162, .0135 + k * .95), (0, .182, .0095 + k * .89)], [.0080, .0050, .0014], 3, (.75, 1, 1)); return np.minimum(ust, alt)


def kus_yuz(m, z0, dik):
    """göz, göz halkası, burun kılları"""
    k = z0 + dik * .062
    for s in (-1, 1):
        m.kure(.0062, (s * .0262, .124, .031 + k), 'goz', bol=2); m.halka(.0060, .0010, (s * .0287, .1247, .031 + k), (0, 12 * s, 90), 'kusP', 14, 5); m.kure(.0014, (s * .0318, .1262, .0338 + k), 'gozI', bol=1)
        for i in range(4): m.boru([(s * (.0065 + i * .0012), .134, .0315 + k - i * .003), (s * (.0068 + i * .0010), .150, .0310 + k - i * .003), (s * .0050, .159, .0285 + k - i * .003)], lambda t: .0011 * (1 - .8 * t), 'kus', 4)


def kuyruk(m, z0, egim, aci):
    """on iki kuyruk tüyü: ortadaki çift en uzun, yanlara doğru kısalır"""
    for i in range(5, -1, -1):
        for s in (-1, 1):
            a = math.radians(aci[0] + aci[1] * i) * s; L = .272 - i * .029; m_ = lambda t, q: 'kus' if t > .93 or abs(q) > .62 else 'kusM'
            tuy(m, (s * .0045 * min(i, 3), -.108, z0 + .012 - i * .0016), (math.sin(a), -math.cos(a), egim), (1, 0, 0), L, .0135, 'kusM', m_, -.02, .16, 7, 4, .86)


@model('canli')
def kus_yer(m):
    z0 = .165; c = A(0, 0, z0); ayar = 1.
    def ayak(P):
        M = S.ayna(P); b = S.zincir(M, [(.021, .0, .135), (.024, -.013, .078), (.023, .004, .007)], [.015, .0050, .0044], 4) - .0005 * np.sin(P[:, 2] * 900) * (P[:, 2] < .07)
        for u, w in (((.023, .024, .0062), (.023, .043, .0040)), ((.032, .021, .0062), (.041, .035, .0040)), ((.014, .021, .0062), (.006, .035, .0040)), ((.023, -.014, .0062), (.023, -.028, .0040))): b = np.minimum(b, np.minimum(S.kapsul(M, (.023, .003, .0065), u, .0044, .0038), S.kapsul(M, u, w, .0040, .0026)))
        return b
    def f(P):
        Q = P - c; d = kus_ham(Q, ayar); M = S.ayna(Q); kanat = S.zincir(M, [(.030, .045, .020), (.047, .0, .014), (.041, -.07, .007), (.028, -.115, .004)], [.018, .026, .020, .008], 4, (.42, 1, 1.15)); d = S.smin(d, kanat, .008)
        but = S.elips(M, (.024, -.008, -.036), (.016, .022, .024)); return np.minimum(S.smin(S.smin(d, but, .012), gaga(Q, ayar), .004), ayak(P))
    def boya(P, N):
        Q = P - c; r, mt, pz = kus_boya(P, N, z0); g = (gaga(Q, ayar) < kus_ham(Q, ayar)) | (ayak(P) < .0006) & (P[:, 2] < .115); r = np.where(g[:, None], KUZGUN * (1 + .5 * S.gur(P, 400))[:, None], r); return r, np.where(g, 0, mt), np.where(g, .45, pz), 0, 0
    S.yont(m, f, (-.09, -.22, -.01), (.09, .22, .30), .0026, 5600, boya, False); kus_yuz(m, z0, ayar); kuyruk(m, z0 - .006, -.17, (.8, 1.1))
    for s in (-1, 1):
        for i in range(6):  # kapalı kanadın üst üste duran el ve kol tüyleri
            tuy(m, (s * (.0515 - i * .0012), -.012 - i * .004, z0 + .000 + i * .0062), (-s * (.17 + .012 * i), -1, -.05 - .012 * i), (s * .35, 0, 1), .150 - i * .013, .0085, 'kus' if i < 3 else 'kusM', lambda t, q: 'kusP' if q < -.55 and t > .3 else ('kus' if i < 3 else 'kusM'), .0, .3, 5, 4)
        for i in range(5): tuy(m, (s * (.0505 - .002 * abs(i - 2)), .030 - i * .013, z0 + .029 - i * .001), (-s * .10, -1, -.32), (s * .4, 0, 1), .036, .0085, 'kusM' if i > 1 else 'kusB', None, .0, .3, 4)
        for i, (dx, dy) in enumerate(((0, 1), (.6, .8), (-.6, .8), (0, -1))):  # pençe uçları
            x, y = ((.023, .043), (.041, .035), (.006, .035), (.023, -.028))[i]; m.boru([(s * x, y, .004), (s * (x + dx * .005), y + dy * .005, .0045), (s * (x + dx * .009), y + dy * .009, .0008)], lambda t: .0020 * (1 - .85 * t), 'goz', 4)


@model('canli')
def kus_govde(m):  # uçarken: kanatsız gövde
    def f(P):
        M = S.ayna(P); return np.minimum(S.smin(kus_ham(P, .1), gaga(P, .1), .004), S.zincir(M, [(.018, -.055, -.040), (.017, -.085, -.036), (.015, -.108, -.026)], [.006, .0036, .0028], 3))
    def boya(P, N):
        r, mt, pz = kus_boya(P, N, 0); g = (gaga(P, .1) < kus_ham(P, .1)) | (P[:, 1] < -.05) & (kus_ham(P, .1) > .0008) & (P[:, 2] < -.01); r = np.where(g[:, None], KUZGUN, r); return r, np.where(g, 0, mt), np.where(g, .45, pz), 0, 0
    S.yont(m, f, (-.09, -.22, -.09), (.09, .22, .11), .0038, 1300, boya, False); kus_yuz(m, 0, .1); kuyruk(m, -.004, -.02, (2, 4.6))


@model('canli')
def kus_kanat(m):  # sağ kanat, omuz (0,0,0); el tüyleri beyaz, kenarları ve uçları siyah
    kol = lambda P: S.zincir(P, [(-.010, .012, .0), (.05, .038, .004), (.105, .050, .004), (.150, .042, .002), (.172, .024, .0)], [.016, .014, .0105, .008, .004], 4, (1, 1, .62))
    S.yont(m, kol, (-.04, -.02, -.03), (.19, .08, .03), .0036, 260, lambda P, N: (SIYAH * (1 + .5 * np.sin(P[:, 0] * 420))[:, None], .2, .38, 0, 0), False)
    for i in range(9):
        a = math.radians(15 - i * 11.8); tuy(m, (.150 - i * .0040, .036 - i * .0105, .0012 * i - .003), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0), .182 - .0065 * i - (.022 if i == 0 else 0), .0128, 'kusB', lambda t, q: 'kus' if t > .78 or q > .55 or q < -.80 else 'kusB', .05, .18, 7, 4)
    for i in range(9):
        a = math.radians(-82 - i * 2.2); tuy(m, (.128 - i * .0155, -.018 - .001 * i, .001 + .0011 * i), (math.cos(a), math.sin(a), 0), (1, 0, 0), .098 - .002 * i, .0118, 'kusM', lambda t, q: 'kus' if t > .9 or q < -.5 else 'kusM', .02, .2, 5, 4)
    for sira, (y, L, w, z, n, mat) in enumerate(((.012, .056, .0112, .0055, 10, 'kus'), (.030, .040, .0104, .0090, 10, 'kusM'), (.044, .026, .0095, .0110, 9, 'kus'))):  # örtü tüyleri, kiremit gibi üç sıra
        for i in range(n):
            x = .158 - i * .0165 - sira * .004; a = math.radians(-62 - i * 3); tuy(m, (x, y - .00055 * (i - 4) ** 2 * (1 if i < 4 else .6), z), (math.cos(a), math.sin(a), -.04), (1, 0, 0), L, w, 'kusB' if i > n - 3 and sira else mat, None, 0, .25, 3)
    for i in range(3): a = math.radians(-14 - i * 13); tuy(m, (.140, .050 - i * .003, .009 + .0012 * i), (math.cos(a), math.sin(a), 0), (0, 1, 0), .052 - i * .008, .0062, 'kus', None, 0, .3, 4)


# ---------------------------------------------------------------- sarman kedi
TURUNCU, KOYU, KREM, PEMBE = A(.88, .57, .27), A(.60, .29, .095), A(.95, .90, .80), A(.86, .52, .48)


def tekir(P, N, s=62., eksen=1, krem=None, sirt=None, kil=.975):
    """tekir çizgileri: gövde boyunca dalgalanan, kenarı kıl kıl dağılan bantlar; krem: beyaz kalacak yerler; sirt: omurga boyunca koyu şerit"""
    ince = S.gur(P * A(1, .4, 1), 170); n = S.gur(P, 9) * .95 + S.gur(P, 26) * .40; b = np.sin(P[:, eksen] * s + n * 4.4) + ince * .35; t = S.gecis(.22, .50, b) * (.72 + .28 * S.gecis(-.2, .3, S.gur(P, 14, 5)))
    if sirt is not None: t = np.maximum(t, sirt)
    r = karis(TURUNCU, KOYU, t * .9); r = karis(r, A(.95, .68, .36), S.gecis(-.35, -.9, b) * .35)
    if krem is not None: r = karis(r, KREM, np.clip(krem + ince * .3 * (krem > .05) * (krem < .95), 0, 1))
    return r * (1 + .10 * S.gur(P * A(1, .35, 1), 190) + .05 * S.gur(P, 420))[:, None], 0, kil, 0, 0


def pati(P, x, y, w=1.):
    """dört parmaklı pati; parmakların arası oyuk"""
    d = S.elips(P, (x, y - .008, .014), (.0195 * w, .024, .0145))
    for i, (dx, dy) in enumerate(((-.0125, .010), (-.0045, .0165), (.0045, .0165), (.0125, .010))): d = S.smin(d, S.elips(P, (x + dx * w, y + dy, .0088), (.0062, .0105, .0085)), .0022)
    return d


def tirnaklar(m, x, y, w=1.):
    for dx, dy in ((-.0125, .010), (-.0045, .0165), (.0045, .0165), (.0125, .010)): m.boru([(x + dx * w, y + dy + .0085, .0085), (x + dx * w, y + dy + .0118, .0072), (x + dx * w, y + dy + .0132, .0040)], lambda t: .0013 * (1 - .8 * t), 'tirnak', 4)


@model('canli')
def kedi_govde(m):
    def f(P):
        M = S.ayna(P); d = S.elips(P, (0, .070, .232), (.056, .118, .068)); d = S.smin(d, S.kapsul(P, (0, -.01, .243), (0, -.10, .250), .050, .050), .05); d = S.smin(d, S.elips(P, (0, -.140, .243), (.052, .074, .060)), .045)  # göğüs kafesi, içeri çekik bel, sağrı
        d = S.smin(d, S.elips(P, (0, .150, .214), (.038, .046, .054)), .04); d = S.smin(d, S.kapsul(P, (0, .155, .262), (0, .212, .302), .052, .047), .04); d = S.smin(d, S.elips(M, (.034, .118, .255), (.022, .044, .050)), .022)  # döş, ense, kürek kemiği
        d = S.smin(d, S.elips(M, (.034, -.135, .222), (.027, .055, .054)), .022); d = S.smin(d, S.elips(P, (0, -.070, .190), (.026, .070, .018)), .028); d = S.smin(d, S.kapsul(P, (0, -.18, .262), (0, -.235, .272), .034, .022), .03)
        return d - .0016 * S.gur(P * A(1, .3, 1), 95) - .0010 * S.gur(P * A(1, .35, 1), 210)
    krem = lambda P: S.gecis(.186, .166, P[:, 2]) + S.gecis(.150, .190, P[:, 1]) * S.gecis(.290, .245, P[:, 2]); sirt = lambda P: S.gecis(.015, .005, np.abs(P[:, 0]) + .005 * S.gur(P, 40)) * S.gecis(.27, .285, P[:, 2]) * .8
    S.yont(m, f, (-.11, -.30, .10), (.11, .29, .37), .0034, 9000, lambda P, N: tekir(P, N, 150., krem=krem(P), sirt=sirt(P), kil=.972 + .023 * np.clip(krem(P), 0, 1)), False)


@model('canli')
def kedi_otur(m):  # oturan gövde: dik sırt, ön bacaklar, kıvrık kuyruk
    kuy = lambda P: S.zincir(P, [(.02, -.185, .03), (.10, -.17, .026), (.137, -.07, .024), (.120, .035, .022), (.098, .080, .019)], [.024, .024, .023, .020, .010], 6)
    def f(P):
        M = S.ayna(P); d = S.kapsul(P, (0, -.09, .105), (0, .035, .235), .088, .060); d = S.smin(d, S.elips(P, (0, -.095, .085), (.094, .103, .085)), .05); d = S.smin(d, S.kapsul(P, (0, .030, .24), (0, .066, .305), .068, .060), .04)
        d = S.smin(d, S.elips(M, (.074, -.042, .070), (.036, .080, .064)), .018); d = S.smin(d, S.elips(M, (.040, .018, .235), (.028, .040, .058)), .025); d = S.smin(d, S.elips(P, (0, .083, .240), (.042, .032, .062)), .03)
        on = S.zincir(M, [(.034, .058, .22), (.036, .078, .13), (.035, .080, .060), (.034, .084, .020)], [.030, .0215, .0180, .0175], 4); on = S.smin(on, pati(M, .034, .100), .010); d = S.smin(d, on, .014); ar = S.smin(S.kapsul(M, (.076, .000, .022), (.078, .045, .016), .022, .016), pati(M, .078, .060, .95), .010); d = S.smin(d, ar, .010)
        d = np.maximum(d, .001 - P[:, 2]); return S.smin(d, kuy(P), .008) - .0015 * S.gur(P * A(1, 1, .35), 95) - .0009 * S.gur(P * A(1, 1, .4), 210)
    def boya(P, N):
        krem = S.gecis(.055, .090, P[:, 1]) * S.gecis(.31, .26, P[:, 2]) * S.gecis(.062, .045, np.abs(P[:, 0])) + S.gecis(.036, .018, P[:, 2]) * (P[:, 1] > .03) * (np.abs(P[:, 0]) < .105); kq = kuy(P) < .002; r, *_ = tekir(P * A(1, 1, 1), N, 150., 2, np.where(kq, 0, krem), S.gecis(.016, .006, np.abs(P[:, 0])) * (P[:, 1] < -.02) * .85); h = np.sin(np.arctan2(P[:, 0] - .02, P[:, 1] + .06) * 10.) ; rk = karis(TURUNCU, KOYU, S.gecis(-.1, .5, h) * .9); u = S.gecis(.045, .070, P[:, 1]); rk = karis(rk, KOYU, u)
        r = np.where(kq[:, None], rk, r); return r, 0, np.where(P[:, 2] < .028, np.where(kq, .975, .915), .975) + .020 * np.clip(krem, 0, 1) * (P[:, 2] > .15), 0, 0
    S.yont(m, f, (-.15, -.25, -.01), (.18, .16, .37), .0036, 9500, boya, False)
    for s in (-1, 1): tirnaklar(m, s * .034, .100); tirnaklar(m, s * .078, .060, .95)


@model('canli')
def kedi_bas(m):
    m.mafsal = (0, .205, .300); c = A(*m.mafsal); don = np.array([[math.cos(.30), 0, -math.sin(.30)], [0, 1, 0], [math.sin(.30), 0, math.cos(.30)]]); ac = lambda M: S.elips(M @ don.astype(np.float32), tuple(np.array([.0278, .1075, .0394]) @ don), (.0120, .0165, .0061))
    def yuz(Q):
        M = S.ayna(Q); d = S.elips(Q, (0, .042, .040), (.060, .062, .053)); d = S.smin(d, S.elips(M, (.0118, .1000, .0125), (.0165, .0200, .0132)), .010); d = S.smin(d, S.elips(Q, (0, .088, .030), (.0125, .030, .0150)), .012); d = S.smin(d, S.elips(M, (.034, .046, .015), (.0235, .034, .0255)), .018); d = S.smin(d, S.elips(Q, (0, .012, -.006), (.054, .046, .046)), .025)
        d = S.smin(d, S.elips(Q, (0, .0935, -.0030), (.0112, .0130, .0082)), .008); d = S.smin(d, S.elips(M, (.0280, .0890, .0405), (.0185, .0165, .0165)), .007); d = S.smin(d, S.elips(M, (.0200, .0800, .0600), (.0170, .0200, .0090)), .012)
        kulak = S.zincir(M, [(.033, .028, .076), (.042, .025, .102), (.048, .021, .126)], [.030, .0185, .0036], 4, (1, .46, 1)); kulak = S.oy(kulak, S.zincir(M, [(.037, .046, .080), (.0440, .038, .104), (.0475, .030, .117)], [.0190, .0110, .0030], 4, (1, .62, 1)), .004); d = S.smin(d, kulak, .010); d = S.smin(d, S.kapsul(M, (.061, .022, .086), (.060, .020, .098), .0040, .0028), .004)
        d = S.oy(d, ac(M), .003); d = S.oy(d, S.kapsul(M, (.0, .1215, .0125), (.0, .1205, .0045), .0011, .0011), .003); return S.oy(d, S.zincir(M, [(.0, .1200, .0040), (.0078, .1175, .0002), (.0158, .1090, .0046)], [.0012, .0013, .0008], 3), .003) - .0006 * S.gur(Q * A(1, .5, 1), 230)
    f = lambda P: yuz(P - c)
    def boya(P, N):
        Q = P - c; M = S.ayna(Q); krem = S.gecis(.078, .098, Q[:, 1]) * S.gecis(.034, .022, Q[:, 2]) + S.gecis(.010, -.004, Q[:, 2]) * np.maximum(S.gecis(.02, .05, Q[:, 1]), 0) * S.gecis(.048, .032, M[:, 0]) + .4 * S.gecis(.0045, .001, np.abs(ac(M) - .006)) * S.gecis(.04, .03, np.abs(Q[:, 2] - .040) + 0 * Q[:, 2]) * (Q[:, 1] > .05); r, *_ = tekir(P, N, 130., 0, np.clip(krem, 0, 1))
        alin = np.sin(M[:, 0] * 330 + .6 + 26 * (Q[:, 2] - .08)) * S.gecis(.058, .068, Q[:, 2]) * S.gecis(.112, .097, Q[:, 2]) * (Q[:, 1] > -.02); r = karis(r, KOYU, S.gecis(.15, .6, alin) * .75)  # alında M
        yanak = np.exp(-((Q[:, 2] - .036 + (M[:, 0] - .045) * .35) / .0036) ** 2) + np.exp(-((Q[:, 2] - .018 + (M[:, 0] - .045) * .2) / .0036) ** 2); r = karis(r, KOYU, np.clip(yanak, 0, 1) * S.gecis(.040, .046, M[:, 0]) * S.gecis(.015, .03, Q[:, 1]) * .55)
        ic = S.gecis(.080, .092, Q[:, 2]) * S.gecis(.30, .55, N[:, 1]) * S.gecis(.026, .034, M[:, 0]); r = karis(r, PEMBE, ic * .85); ea = ac(M); kap = S.gecis(.0030, .0006, ea) * (Q[:, 1] > .06); r = karis(r, A(.20, .09, .05), kap * .92); agiz = S.gecis(.0030, .0008, S.zincir(M, [(.0, .1200, .0115), (.0, .1200, .0040), (.0078, .1175, .0002), (.0158, .1090, .0046)], [.0004] * 4, 3)); r = karis(r, A(.36, .17, .12), agiz * .85)
        for u in ((.011, .1170, .0160), (.0175, .1125, .0160), (.012, .1175, .0112), (.0190, .1100, .0112)): r = karis(r, A(.45, .26, .16), S.gecis(.0020, .0008, S.kure(M, u, .0006)) * .7)  # bıyık dipleri
        uz = np.sqrt((M[:, 0] - .0) ** 2 + (Q[:, 1] - .118) ** 2 + (Q[:, 2] - .020) ** 2); kil = .915 + .060 * S.gecis(.030, .075, uz) - .03 * np.clip(kap + agiz, 0, 1); return r, 0, np.where(ic > .5, .90, kil), 0, 0
    S.yont(m, f, (-.08, .16, .24), (.08, .345, .45), .0022, 9000, boya, False); y0, z0 = c[1], c[2]
    for s in (-1, 1):
        g = (s * .0278, y0 + .0925, z0 + .0400); m.kure(.0128, g, 'kediG', (1, .92, .98), 3, matfn=lambda q, n, g=g: 'kediG2' if (q.x - g[0]) ** 2 + (q.z - g[2]) ** 2 > .0088 ** 2 else 'kediG'); m.kure(.0100, (g[0] + s * .0006, g[1] + .0036, g[2]), 'goz', (.66, .885, .90), 3); m.kure(.0021, (g[0] - .0034, g[1] + .0114, g[2] + .0038), 'gozI', bol=2); m.kure(.0010, (g[0] + .0036, g[1] + .0118, g[2] - .0030), 'gozI', bol=1)
        m.kure(.0021, (s * .0042, y0 + .1235, z0 + .0185), 'kediA', (1.25, .7, .8), 1)
        for a, x, z, L in ((.30, .0175, .0165, .058), (.06, .0185, .0140, .066), (-.16, .0178, .0115, .062), (-.38, .0160, .0092, .050)): m.boru([(s * x, y0 + .108, z0 + z), (s * (x + L * .35), y0 + .110, z0 + z + L * a * .30 + .003), (s * (x + L * .7), y0 + .104, z0 + z + L * a * .72 + .002), (s * (x + L), y0 + .093, z0 + z + L * a * 1.1 - .003)], lambda t: .0008 * (1 - .75 * t), 'kediT', 4)
        for i, a in enumerate((.35, .9)): m.boru([(s * .024, y0 + .092, z0 + .060), (s * (.028 + i * .006), y0 + .101, z0 + .078), (s * (.034 + i * .010), y0 + .102, z0 + .096 - i * .006)], lambda t: .0006 * (1 - .7 * t), 'kediT', 3)
        for i in range(6): t = i / 5; m.boru([(s * (.022 + .015 * t), y0 + .034 - .002 * t, z0 + .070 + .010 * t), (s * (.029 + .013 * t), y0 + .040 - .002 * t, z0 + .083 + .009 * t), (s * (.036 + .010 * t), y0 + .036 - .003 * t, z0 + .094 + .010 * t)], lambda q: .0012 * (1 - .85 * q), 'kediT', 4)  # kulak içi kılları
    m.kure(.0078, (0, y0 + .1195, z0 + .0205), 'kediB', (1.05, .62, .72), 3); m.kure(.0042, (0, y0 + .1212, z0 + .0160), 'kediB', (.8, .55, .9), 2)


# ---- bacaklar: omuz/kalça, dirsek/diz, bilek/topuk ayrı ayrı döner. Eklemler src/canli.js KEDI_ON ve KEDI_AR ile aynı: (ileri, yukarı)
K_ON = ((.130, .225), (.098, .150), (.112, .034), (.126, 0)); K_AR = ((-.135, .235), (-.092, .158), (-.172, .082), (-.150, 0))


def kedi_parca(m, i, e, r, uc, kabar=None):
    a, b = e[i], e[i + 1]; m.mafsal = (0, *a); a3, b3 = (0, *a), (0, *b); alt = i == 2; y = e[3][0]
    def f(P):
        if alt: d = S.kapsul(P, a3, (0, y - .004, .022), r[0], r[1]); d = np.maximum(S.smin(d, pati(P, 0, y + .012), .010), .001 - P[:, 2])
        else: d = S.zincir(P, [a3, tuple((np.array(a3) + np.array(b3)) / 2 + np.array((0, uc, 0))), b3], r, 5)
        if kabar: d = S.smin(d, S.elips(P, *kabar), .02)
        return d - .0009 * S.gur(P * A(1, 1, .35), 120)
    lo = (-.055, min(a[0], b[0]) - .075, -.01 if alt else min(a[1], b[1]) - .05); hi = (.055, max(a[0], b[0]) + .075, max(a[1], b[1]) + .06)
    S.yont(m, f, lo, hi, .0028, (1500, 1300, 1700)[i], lambda P, N: tekir(P, N, 150., 2, S.gecis(.060, .040, P[:, 2] + .006 * S.gur(P, 60)), kil=.915 + .055 * S.gecis(.03, .13, P[:, 2])), False)
    if alt: tirnaklar(m, 0, y + .012)


@model('canli')
def kedi_on0(m): kedi_parca(m, 0, K_ON, [.0290, .0275, .0205], .0, ((0, .124, .205), (.024, .036, .044)))
@model('canli')
def kedi_on1(m): kedi_parca(m, 1, K_ON, [.0205, .0185, .0138], -.004)
@model('canli')
def kedi_on2(m): kedi_parca(m, 2, K_ON, [.0140, .0150], 0)
@model('canli')
def kedi_ar0(m): kedi_parca(m, 0, K_AR, [.0380, .0400, .0240], -.006, ((0, -.132, .200), (.027, .050, .050)))
@model('canli')
def kedi_ar1(m): kedi_parca(m, 1, K_AR, [.0245, .0205, .0130], -.008)
@model('canli')
def kedi_ar2(m): kedi_parca(m, 2, K_AR, [.0132, .0140], 0)


@model('canli')
def kedi_kuyruk(m):  # kökte döner; dik duran S, halka halka
    m.mafsal = (0, -.215, .265)
    f = lambda P: S.zincir(P, [(0, -.19, .262), (0, -.27, .285), (0, -.315, .36), (0, -.30, .45), (0, -.315, .52)], [.021, .0215, .021, .020, .011], 7) - .0014 * S.gur(P * A(1, 1, .4), 110)
    S.yont(m, f, (-.04, -.36, .22), (.04, -.15, .56), .0036, 1800, lambda P, N: tekir(P, N, 130., 2, None, S.gecis(.485, .505, P[:, 2]) * 1.0, .99), False)


# ---------------------------------------------------------------- köstebek ve yuvası
TOPRAK, TOPRAK2 = A(.36, .235, .135), A(.20, .125, .07)


@model('canli')
def tepecik(m):
    rg = np.random.default_rng(5); tp = []
    for i in range(46):  # kazılmış toprak topakları: tepede iri, eteklerde ufak
        a = rg.uniform(0, 6.28); r = .11 + .34 * rg.random() ** .8; k = .165 * math.exp(-(r / .20) ** 2) + .010; s = rg.uniform(.011, .030) * (1.15 - r); tp.append(((math.cos(a) * r, math.sin(a) * r, k + s * .25), (s * rg.uniform(.9, 1.4), s * rg.uniform(.9, 1.4), s * rg.uniform(.7, 1.0))))
    def f(P):
        r = np.linalg.norm(P[:, :2], axis=1); h = .165 * np.exp(-(r / .20) ** 2) + .012; d = (P[:, 2] - h - .030 * S.gur(P, 11) - .016 * S.gur(P, 27, 3) - .008 * S.gur(P, 60, 9)) * .7
        d = np.maximum(d, r - .40 - .05 * S.gur(P, 9, 5))
        for c, q in tp: d = S.smin(d, S.elips(P, c, q) - .003 * S.gur(P, 90), .004)
        d = S.oy(d, S.kapsul(P, (0, 0, .10), (0, 0, .30), .050, .085), .022); return np.maximum(d, -.02 - P[:, 2])
    def boya(P, N):
        r = np.linalg.norm(P[:, :2], axis=1); q = np.clip(.5 + 1.1 * S.gur(P, 40) + .7 * S.gur(P, 95) + .5 * N[:, 2] - .3, 0, 1); k = karis(TOPRAK2, TOPRAK, q); k = karis(k, A(.47, .33, .20), S.gecis(.25, .5, S.gur(P, 22, 4)) * .5); return k * (1 - .80 * S.gecis(.085, .03, r))[:, None], 0, .98, 0, 0
    S.yont(m, f, (-.50, -.50, -.03), (.50, .50, .26), .0095, 3600, boya, False)
    rd = random.Random(8)
    for i in range(16): a = rd.uniform(0, 6.28); r = rd.uniform(.14, .42); k = .165 * math.exp(-(r / .20) ** 2) + .014; m.kure(rd.uniform(.006, .014), (math.cos(a) * r, math.sin(a) * r, k + .004), 'tasA' if i % 3 else 'tasB', (rd.uniform(.9, 1.4), 1, rd.uniform(.6, .8)), 1)
    for i in range(7): a = rd.uniform(0, 6.28); u = Vector((math.cos(a), math.sin(a), 0)); y = Vector((-u.y, u.x, 0)) * rd.uniform(-.03, .03); m.boru([u * .070 + Vector((0, 0, .150)), u * .088 + y + Vector((0, 0, .166)), u * .118 + y * 2 + Vector((0, 0, .150)), u * .135 + y * 3 + Vector((0, 0, .125))], lambda t: .0030 * (1 - .8 * t), 'kokR', 4)  # kopmuş çim kökleri
    for i in range(26):  # toprağın altından sarkan çim yaprakları
        a = i * 2.4 + rd.uniform(-.2, .2); r = rd.uniform(.33, .43); u = Vector((math.cos(a), math.sin(a), 0)); L = rd.uniform(.05, .10); tuy(m, u * r + Vector((0, 0, .006)), u * rd.uniform(.5, 1.1) + Vector((rd.uniform(-.4, .4), rd.uniform(-.4, .4), rd.uniform(.35, 1.0))), (-u.y, u.x, 0), L, .0042, rd.choice(('cimA', 'cimB', 'cimC')), None, -.25, .3, 3, 2, .3)


@model('canli')
def kostebek(m):  # yuvadan çıkan yarısı; z = 0 toprağın altında
    parmak = [((.066 + i * .0072, .080 - abs(i - 1.8) * .0025, .124), (.062 + i * .0105, .106 - abs(i - 1.8) * .0040, .114)) for i in range(5)]
    def el(P):
        M = S.ayna(P); d = S.smin(S.zincir(M, [(.055, .030, .115), (.076, .054, .128)], [.018, .017], 3), S.elips(M, (.080, .070, .124), (.0215, .0200, .0110)), .010)
        for a, b in parmak: d = S.smin(d, S.kapsul(M, a, b, .0052, .0040), .0025)
        return d
    burun = lambda P: S.oy(S.smin(S.elips(P, (0, .128, .188), (.0135, .0120, .0110)), S.elips(P, (0, .118, .188), (.0160, .0100, .0140)), .004), S.kapsul(S.ayna(P), (.0050, .1385, .1890), (.0055, .1430, .1895), .0023, .0023), .0015)
    def ham(P):
        d = S.kapsul(P, (0, 0, .0), (0, .015, .155), .068, .064); d = S.smin(d, S.kapsul(P, (0, .03, .185), (0, .112, .188), .050, .016), .04); d = S.smin(d, S.elips(S.ayna(P), (.020, .092, .178), (.016, .022, .014)), .012); d = S.smin(d, S.elips(P, (0, .100, .166), (.013, .018, .009)), .008); return d - .0022 * S.gur(P * A(1, 1, .3), 75) - .0012 * S.gur(P * A(1, 1, .35), 190)
    f = lambda P: np.minimum(S.smin(np.minimum(ham(P), el(P)), burun(P), .003), 9.)
    def boya(P, N):
        r = karis(A(.085, .07, .065), A(.21, .175, .16), np.clip(.35 + S.gur(P * A(1, 1, .4), 90) * .8 + S.gur(P * A(1, 1, .3), 210) * .5 + .25 * N[:, 2], 0, 1)); pn = np.minimum(el(P), burun(P)) < ham(P) - .0005; p = A(.88, .56, .50) * (1 + .18 * np.sin(P[:, 1] * 700))[:, None] * (1 - .25 * S.gecis(.3, -.3, S.gur(P, 120)))[:, None]; r = np.where(pn[:, None], p, r); return r, 0, np.where(pn, .5, .82), 0, 0
    S.yont(m, f, (-.13, -.09, -.02), (.13, .16, .27), .0036, 3200, boya, False)
    for s in (-1, 1):
        m.kure(.0052, (s * .0262, .0725, .2130), 'goz', bol=2); m.kure(.0013, (s * .0270, .0770, .2150), 'gozI', bol=1)
        for (a, b) in parmak: d = (Vector(b) - Vector(a)).normalized(); q = Vector(b); m.boru([(s * q.x, q.y, q.z), (s * (q.x + d.x * .010), q.y + d.y * .010, q.z + d.z * .006), (s * (q.x + d.x * .019), q.y + d.y * .019, q.z - .009)], lambda t: .0034 * (1 - .85 * t), 'tirnak', 6)
        for i, z in enumerate((.196, .190, .184)): m.boru([(s * .012, .112, z), (s * .030, .120, z + .006 - i * .005), (s * .046, .114, z + .008 - i * .010)], lambda t: .0007 * (1 - .7 * t), 'tasA', 3)


# ---------------------------------------------------------------- fıskiye
@model('canli')
def fiskiye(m):
    dn = (90, 0, 0)
    m.torna([(0, 0), (.075, 0), (.077, .004), (.077, .014), (.073, .019), (.062, .024), (.058, .030), (.045, .033), (0, .033)], 28, 'koyu', don=dn); m.halka(.066, .0022, (0, 0, .0225), dn, 'celik', 28, 6)
    for i in range(6):  # taban cıvataları
        a = i * math.pi / 3; x, y = math.cos(a) * .067, math.sin(a) * .067; m.silindir(.0062, .0045, (x, y, .0215), dn, 'celik', 6, pah=.0008); m.silindir(.0030, .0030, (x, y, .0250), dn, 'celik2', 8)
    m.torna([(0, .03), (.034, .03), (.034, .040), (.030, .043), (.030, .062), (.0315, .064), (.0315, .068), (.030, .070), (.030, .088), (.0315, .090), (.0315, .094), (.030, .096), (.030, .114), (.026, .119), (0, .120)], 22, 'celik2', don=dn)
    m.torna([(0, .119), (.0275, .119), (.0365, .123), (.0385, .130), (.0385, .156), (.036, .163), (.030, .168), (.012, .170), (0, .170)], 24, 'yesil2', don=dn)
    for i in range(18): a = i * math.pi / 9; m.kutu((.0035, .0040, .022), (math.cos(a) * .0385, math.sin(a) * .0385, .143), (0, 0, math.degrees(a)), 'yesil2', .0008)  # tutma tırtıkları
    m.silindir(.0085, .0035, (0, 0, .1712), dn, 'celik', 6, pah=.0008); m.kutu((.012, .0020, .0012), (0, 0, .1732), mat='koyu')
    m.torna([(.0050, -.004), (.0118, -.004), (.0118, .010), (.0095, .012), (.0095, .026), (.0108, .028), (.0108, .033), (.0062, .034), (.0055, .020)], 16, 'pirinc', (0, .026, .150), (27, 0, 0)); m.silindir(.0058, .002, (0, .046, .1602), (27, 0, 0), 'karanlik', 12)  # ana meme, içi oyuk
    m.torna([(.0036, -.003), (.0084, -.003), (.0084, .008), (.0066, .010), (.0066, .019), (.0040, .020), (.0036, .012)], 12, 'pirinc', (0, -.027, .148), (153, 0, 0)); m.silindir(.0040, .002, (0, -.0425, .1558), (153, 0, 0), 'karanlik', 10)
    m.boru([(.012, .040, .160), (.016, .052, .172), (.008, .062, .176), (-.004, .064, .172)], .0022, 'celik', 6); m.kutu((.010, .003, .012), (-.004, .065, .168), (18, 0, 0), 'celik', .0008)  # damla kıran kol
    m.boru([(.031 * math.cos(t * .45), .031 * math.sin(t * .45), .100 + t * .00042) for t in range(42)], .0014, 'celik', 5)  # geri çeken yay
    m.boru([(-.030, 0, .052), (-.050, 0, .052), (-.062, 0, .046), (-.066, 0, .034), (-.066, 0, .015)], .0085, 'koyu', 10); m.halka(.0092, .0016, (-.044, 0, .052), (0, 0, 90), 'celik', 14, 6)
