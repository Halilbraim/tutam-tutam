# Sahanın konukları: saksağan, kedi, köstebek; bir de fıskiye başı. İleri = +Y, zemin z = 0.
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
SIYAH, PARLAK, BEYAZ, KUZGUN = A(.035, .037, .05), A(.05, .13, .26), A(.93, .93, .90), A(.10, .10, .11)
MALZEME['kus'] = ((.04, .045, .06), .1, .38, 0, 0); MALZEME['kusM'] = ((.05, .17, .36), .35, .30, 0, 0); MALZEME['kusB'] = ((.93, .93, .90), 0, .7, 0, 0)


def karis(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]


# ---------------------------------------------------------------- saksağan
def kus_boya(P, N, z0, bas=None):
    """sırt ve baş siyah, karın ve omuz beyaz, kuyruk mavi-yeşil parlak"""
    x, y, z = P[:, 0], P[:, 1], P[:, 2] - z0; n = S.gur(P, 60) * .5 + S.gur(P, 140) * .5
    karin = S.gecis(.004, -.012, z + .010 * n) * S.gecis(-.105, -.08, y) * S.gecis(.062, .040, y); omuz = S.gecis(.030, .040, np.abs(x) + .008 * n) * S.gecis(-.045, -.02, y) * S.gecis(.050, .035, y) * S.gecis(-.004, .008, z) * S.gecis(.052, .040, z)
    r = karis(SIYAH, PARLAK, S.gecis(-.09, -.14, y) * .9 + .25 * S.gecis(.03, .045, np.abs(x)) * S.gecis(-.02, -.05, y)); b = np.clip(karin + omuz, 0, 1)
    return karis(r, BEYAZ * 1.0, b) * (1 + .14 * n)[:, None], np.where(b > .5, 0, .22), np.where(b > .5, .8, .36)


def kus_ham(Q, dik):
    """gövde ekseni yatay; dik: başın yukarı kalkması (yerdeyken)"""
    d = S.elips(Q, (0, -.005, 0), (.050, .098, .052)); d = S.smin(d, S.kapsul(Q, (0, .055, .018 + dik * .02), (0, .100, .020 + dik * .055), .040, .034), .035)
    d = S.smin(d, S.elips(Q, (0, .112, .022 + dik * .062), (.032, .040, .031)), .014)
    kuy = S.zincir(Q, [(0, -.085, .008), (0, -.17, .010), (0, -.28, .004 - dik * .02), (0, -.37, -.004 - dik * .035)], [.030, .028, .032, .016], 4, (1, 1, .28)); return S.smin(d, kuy, .03)


def gaga(Q, dik): return S.zincir(Q, [(0, .140, .022 + dik * .061), (0, .168, .019 + dik * .058), (0, .188, .011 + dik * .054)], [.0125, .0085, .002], 3, (.75, 1, 1))


GOZ = lambda Q, dik: S.kure(S.ayna(Q), (.0265, .124, .031 + dik * .062), .0058)


@model('canli')
def kus_yer(m):
    z0 = .165; c = A(0, 0, z0); ayar = 1.
    def f(P):
        Q = P - c; d = kus_ham(Q, ayar); M = S.ayna(Q); kanat = S.zincir(M, [(.030, .045, .020), (.047, .0, .014), (.040, -.08, .006), (.020, -.150, .004)], [.018, .026, .022, .007], 4, (.42, 1, 1.15)); d = S.smin(d, kanat, .008)
        ayak = S.zincir(S.ayna(P), [(.021, .0, .135), (.023, -.012, .075), (.023, .004, .006)], [.013, .0052, .0048], 3); par = np.minimum.reduce([S.kapsul(S.ayna(P), (.023, .002, .005), u, .0045, .003) for u in ((.023, .040, .004), (.038, .033, .004), (.010, .033, .004), (.023, -.026, .004))])
        return np.minimum(np.minimum(S.smin(d, gaga(Q, ayar), .006), np.minimum(ayak, par)), GOZ(Q, ayar))
    def boya(P, N):
        Q = P - c; r, mt, pz = kus_boya(P, N, z0); g = (gaga(Q, ayar) < kus_ham(Q, ayar)) | (P[:, 2] < .115); r = np.where(g[:, None], KUZGUN, r); gz = GOZ(Q, ayar) < .0012; r = np.where(gz[:, None], A(.02, .015, .01), r); return r, np.where(g | gz, 0, mt), np.where(gz, .08, np.where(g, .5, pz)), 0, 0
    S.yont(m, f, (-.09, -.42, -.01), (.09, .22, .30), .0042, 1500, boya, False)


@model('canli')
def kus_govde(m):  # uçarken: kanatsız gövde
    def f(P): return np.minimum(S.smin(kus_ham(P, .1), gaga(P, .1), .006), GOZ(P, .1))
    def boya(P, N):
        r, mt, pz = kus_boya(P, N, 0); g = gaga(P, .1) < kus_ham(P, .1); r = np.where(g[:, None], KUZGUN, r); return r, mt, pz, 0, 0
    S.yont(m, f, (-.09, -.42, -.09), (.09, .22, .11), .0045, 620, boya, False)


@model('canli')
def kus_kanat(m):  # sağ kanat, omuz (0,0,0); el tüyleri beyaz, uçları siyah
    u = lambda p, k=.012: [(x, y) for x, y in p]
    m.levha([(0, .045), (.10, .062), (.155, .050), (.150, -.075), (.07, -.095), (0, -.070)], .012, 'kus', pah=0); m.levha([(.010, -.045), (.150, -.052), (.150, -.092), (.07, -.108), (.010, -.085)], .006, 'kusM', (0, 0, -.004), pah=0)
    for i in range(6):  # parmak gibi açılan el tüyleri
        a = math.radians(12 - i * 17); x0, y0, L = .140 - i * .004, .036 - i * .021, .170 - i * .013; dx, dy = math.cos(a), math.sin(a); k = .0155
        p = [(x0, y0 + k), (x0 + dx * L * .62, y0 + dy * L * .62 + k), (x0 + dx * L * .62, y0 + dy * L * .62 - k), (x0, y0 - k)]; m.levha(p, .005, 'kusB', (0, 0, .001 * i), pah=0)
        q = [(x0 + dx * L * .62, y0 + dy * L * .62 + k), (x0 + dx * L, y0 + dy * L + .004), (x0 + dx * L, y0 + dy * L - .006), (x0 + dx * L * .62, y0 + dy * L * .62 - k)]; m.levha(q, .005, 'kus', (0, 0, .001 * i), pah=0)


# ---------------------------------------------------------------- sarman kedi
TURUNCU, KOYU, KREM, PEMBE = A(.86, .53, .22), A(.62, .29, .09), A(.95, .90, .80), A(.86, .52, .48)


def tekir(P, N, s=62., eksen=1, krem=None):
    """tekir çizgileri: gövde boyunca dalgalanan bantlar; krem: beyaz kalacak yerlerin maskesi"""
    n = S.gur(P, 9) * 1.4 + S.gur(P, 26) * .35; b = np.sin(P[:, eksen] * s + n * 3.2); t = S.gecis(.15, .75, b); tuy = 1 + .10 * S.gur(P * A(1, .35, 1), 190)
    r = karis(TURUNCU, KOYU, t * .85); r = r if krem is None else karis(r, KREM, np.clip(krem, 0, 1)); return r * tuy[:, None], 0, .93, 0, 0


@model('canli')
def kedi_govde(m):
    def f(P):
        d = S.elips(P, (0, .10, .235), (.072, .115, .078)); d = S.smin(d, S.elips(P, (0, -.02, .238), (.066, .15, .070)), .06); d = S.smin(d, S.elips(P, (0, -.13, .235), (.072, .10, .080)), .06); d = S.smin(d, S.kapsul(P, (0, .17, .265), (0, .215, .300), .050, .044), .04)
        M = S.ayna(P); d = S.smin(d, S.elips(M, (.048, .12, .200), (.030, .048, .065)), .035); return S.smin(d, S.elips(M, (.046, -.145, .205), (.036, .062, .072)), .035)
    S.yont(m, f, (-.12, -.28, .10), (.12, .29, .37), .006, 1100, lambda P, N: tekir(P, N, krem=S.gecis(.185, .160, P[:, 2]) + S.gecis(.17, .22, P[:, 1]) * S.gecis(.30, .255, P[:, 2])), False)


@model('canli')
def kedi_otur(m):  # oturan gövde: dik sırt, ön bacaklar, kıvrık kuyruk
    def f(P):
        d = S.kapsul(P, (0, -.09, .105), (0, .035, .235), .090, .062); d = S.smin(d, S.elips(P, (0, -.095, .085), (.098, .105, .085)), .05); d = S.smin(d, S.kapsul(P, (0, .035, .24), (0, .070, .300), .054, .045), .04); M = S.ayna(P)
        d = S.smin(d, S.elips(M, (.075, -.045, .068), (.036, .078, .062)), .025); d = S.smin(d, S.kapsul(M, (.078, .01, .022), (.074, .055, .018), .022, .021), .015); d = S.smin(d, S.zincir(M, [(.034, .062, .22), (.034, .078, .12), (.033, .084, .025)], [.030, .021, .019], 3), .022); d = S.smin(d, S.elips(M, (.034, .098, .015), (.021, .030, .015)), .012)
        d = np.maximum(d, .001 - P[:, 2]); return S.smin(d, S.zincir(P, [(.02, -.185, .03), (.10, -.17, .024), (.135, -.07, .021), (.115, .04, .020)], [.024, .023, .022, .014], 5), .012)
    S.yont(m, f, (-.15, -.25, -.01), (.18, .16, .37), .006, 1500, lambda P, N: tekir(P, N, 55., 2, S.gecis(.055, .095, P[:, 1]) * S.gecis(.31, .26, P[:, 2]) + S.gecis(.030, .015, P[:, 2]) * (P[:, 1] > .02) * (np.abs(P[:, 0]) < .10)), False)


@model('canli')
def kedi_bas(m):
    m.mafsal = (0, .205, .300); c = A(*m.mafsal); goz = lambda Q: S.elips(S.ayna(Q), (.0275, .093, .040), (.0125, .0105, .0118)); burun = lambda Q: S.elips(Q, (0, .1150, .0225), (.0075, .006, .0055))
    def yuz(Q):
        M = S.ayna(Q); d = S.elips(Q, (0, .045, .040), (.062, .064, .054)); d = S.smin(d, S.elips(M, (.017, .098, .012), (.021, .022, .017)), .014); d = S.smin(d, S.elips(Q, (0, .085, .028), (.014, .030, .016)), .014); d = S.smin(d, S.elips(M, (.040, .060, .015), (.026, .032, .026)), .02)
        kulak = S.zincir(M, [(.034, .030, .078), (.042, .026, .105), (.049, .022, .132)], [.028, .018, .004], 3, (1, .52, 1)); kulak = S.oy(kulak, S.zincir(M, [(.037, .046, .084), (.045, .040, .118)], [.016, .005], 3, (1, .7, 1)), .006); d = S.smin(d, kulak, .012)
        d = S.oy(d, S.elips(M, (.0275, .104, .040), (.0118, .011, .0108)), .005); return S.oy(d, S.kapsul(M, (0, .121, .008), (.014, .113, .001), .002, .0015), .004)
    f = lambda P: np.minimum(np.minimum(yuz(P - c), goz(P - c)), burun(P - c))
    def boya(P, N):
        Q = P - c; M = S.ayna(Q); r, *_ = tekir(P, N, 95., 0, S.gecis(.075, .100, Q[:, 1]) * S.gecis(.042, .026, Q[:, 2]) + S.gecis(.012, .0, Q[:, 2])); alin = np.sin(M[:, 0] * 330 + .6) * S.gecis(.056, .07, Q[:, 2]) * S.gecis(.110, .095, Q[:, 2]); r = karis(r, KOYU, np.clip(alin, 0, 1) * .8)
        ic = S.gecis(.082, .095, Q[:, 2]) * (N[:, 1] > .45) * S.gecis(.028, .034, M[:, 0]); r = karis(r, PEMBE, ic * .75); g = goz(Q) < np.minimum(yuz(Q), 1) + .0004; q = M - A(.0275, .093, .040); bebek = (np.abs(q[:, 0]) < .0031) & (np.abs(q[:, 2]) < .0095)
        r = np.where(g[:, None], np.where(bebek[:, None], A(.015, .015, .015), A(.62, .72, .18)), r); b = burun(Q) < yuz(Q) + .0008; r = np.where(b[:, None], PEMBE, r); return r, 0, np.where(g, .08, np.where(b, .45, .93)), 0, 0
    S.yont(m, f, (-.08, .17, .24), (.08, .345, .45), .0040, 1700, boya, False)
    for s in (-1, 1):  # bıyık
        for a in (-.25, .0, .28): m.boru([(s * .028, .305, .312), (s * .060, .306, .312 + a * .035), (s * .092, .296, .308 + a * .10)], .0009, 'kusB', 3)


@model('canli')
def kedi_bacak(m):
    m.mafsal = (0, 0, .205)
    def f(P):
        d = S.zincir(P, [(0, 0, .225), (0, .002, .15), (0, -.004, .08), (0, .002, .025)], [.032, .024, .0175, .0185], 4); return np.maximum(S.smin(d, S.elips(P, (0, .014, .014), (.020, .031, .0145)), .012), .001 - P[:, 2])
    S.yont(m, f, (-.05, -.05, -.01), (.05, .06, .27), .005, 260, lambda P, N: tekir(P, N, 85., 2, S.gecis(.050, .030, P[:, 2])), False)


@model('canli')
def kedi_kuyruk(m):  # kökte döner; dik duran S
    m.mafsal = (0, -.215, .265)
    f = lambda P: S.zincir(P, [(0, -.19, .262), (0, -.27, .285), (0, -.315, .36), (0, -.30, .45), (0, -.315, .52)], [.021, .020, .019, .018, .012], 5)
    S.yont(m, f, (-.04, -.36, .22), (.04, -.15, .56), .005, 420, lambda P, N: tekir(P, N, 80., 2), False)


# ---------------------------------------------------------------- köstebek ve yuvası
TOPRAK, TOPRAK2 = A(.36, .235, .135), A(.20, .125, .07)


@model('canli')
def tepecik(m):
    def f(P):
        r = np.linalg.norm(P[:, :2], axis=1); h = .165 * np.exp(-(r / .20) ** 2) + .012; d = (P[:, 2] - h - .030 * S.gur(P, 11) - .016 * S.gur(P, 27, 3) - .008 * S.gur(P, 60, 9)) * .7
        d = np.maximum(d, r - .40 - .05 * S.gur(P, 9, 5)); d = S.oy(d, S.kapsul(P, (0, 0, .10), (0, 0, .30), .050, .085), .03); return np.maximum(d, -.02 - P[:, 2])
    S.yont(m, f, (-.48, -.48, -.03), (.48, .48, .25), .013, 1100, lambda P, N: (karis(TOPRAK2, TOPRAK, np.clip(.5 + 1.1 * S.gur(P, 40) + .5 * N[:, 2] - .3, 0, 1)) * (1 - .75 * S.gecis(.085, .03, np.linalg.norm(P[:, :2], axis=1)))[:, None], 0, .98, 0, 0), False)


@model('canli')
def kostebek(m):  # yuvadan çıkan yarısı; z = 0 toprağın altında
    c = A(0, .035, .20); pence = lambda P: S.zincir(S.ayna(P), [(.055, .030, .115), (.078, .062, .125), (.082, .088, .118)], [.017, .020, .010], 3, (1, 1, .7)); burun = lambda P: S.elips(P, (0, .128, .188), (.0125, .012, .0105))
    def ham(P):
        d = S.kapsul(P, (0, 0, .0), (0, .015, .155), .068, .064); d = S.smin(d, S.kapsul(P, (0, .03, .185), (0, .112, .188), .050, .016), .04); return d
    f = lambda P: np.minimum(S.smin(np.minimum(ham(P), pence(P)), burun(P), .004), S.kure(S.ayna(P), (.026, .070, .213), .0055))
    def boya(P, N):
        r = karis(A(.085, .07, .065), A(.19, .16, .145), np.clip(.35 + S.gur(P * A(1, 1, .4), 90) * .8 + .25 * N[:, 2], 0, 1)); pn = np.minimum(pence(P), burun(P)) < ham(P) - .001; r = np.where(pn[:, None], A(.88, .56, .50), r); g = S.kure(S.ayna(P), (.026, .070, .213), .0055) < .001; return np.where(g[:, None], A(.01, .01, .01), r), 0, np.where(g, .08, np.where(pn, .5, .82)), 0, 0
    S.yont(m, f, (-.12, -.09, -.02), (.12, .16, .27), .005, 1000, boya, False)


# ---------------------------------------------------------------- fıskiye
@model('canli')
def fiskiye(m):
    dn = (90, 0, 0)
    m.torna([(0, 0), (.075, 0), (.075, .018), (.060, .030), (.045, .032), (0, .032)], 18, 'koyu', don=dn); m.torna([(0, .03), (.030, .03), (.030, .115), (.024, .122), (0, .122)], 14, 'celik2', don=dn); m.torna([(0, .12), (.036, .12), (.038, .160), (.030, .172), (0, .172)], 16, 'yesil2', don=dn)
    m.boru([(0, .02, .145), (0, .052, .163)], .010, 'pirinc', 8); m.boru([(0, -.02, .145), (0, -.044, .156)], .007, 'pirinc', 8)
