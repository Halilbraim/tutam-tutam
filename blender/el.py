# Eldivenli eller ve kol. Şekiller oyunun eksenlerinde yazılır (x sağ, y yukarı, +z oyuncuya doğru), sağ el; sol el oyunda aynalanır.
# Eldiven: ince örgü, avucu ve parmak içleri latekse batırılmış bahçıvan eldiveni.
# Köşe kanalları (okuyan: src/el.js BOYA): renk r = aşınma ve kir, g = eklemde buruşma, b = boş;
# metal = parmak ağırlığı, pürüz = kat derinliği (.5 düz, altı çukur), ısı = örgü alanı (.5 sınır, altı lateks), dördüncü = başparmak ağırlığı.
from araclar import *
import numpy as np
from sdf import *

OYUN = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
N_ = lambda v: v / max(float(np.linalg.norm(v)), 1e-9)
tepe = lambda s, w: np.exp(-(s / w) ** 2)  # w genişliğinde yumuşak bir çizgi

# bilekten dirseğe: [bilekten uzaklık, dar yarıçap, geniş yarıçap]; .0705'te eldiven biter, kazağın lastiği başlar, .118'den sonra kumaş lastiğin üstüne döner
KOL = np.array([[-.03, .0188, .0288], [-.003, .0198, .0270], [.013, .0202, .0263], [.022, .0218, .0274], [.050, .0258, .0312], [.0610, .0286, .0342], [.0650, .0294, .0350], [.0690, .0296, .0352], [.0706, .0282, .0338],
                [.0730, .0288, .0345], [.0780, .0302, .0360], [.108, .0334, .0392], [.1150, .0338, .0396], [.1200, .0392, .0450], [.1280, .0412, .0470], [.17, .0418, .0472], [.33, .0468, .0512], [.66, .0570, .0600]])

EGIK = math.radians(22)  # yumrukta kol, sapa dik değil: serçe parmak yönüne eğik çıkar
MERKEZ = (.022, -.002, .046)


def cerceve(Q, c, aci):
    """kolun kendi ekseni: z' bilekten dirseğe"""
    y, z = Q[:, 1] - c[1], Q[:, 2] - c[2]; e, k = math.sin(aci), math.cos(aci)
    return np.stack([Q[:, 0] - c[0], y * k + z * e, z * k - y * e], 1)


def bilekte(x, y, z):
    """kol eksenindeki nokta -> el ekseni"""
    e, k = math.sin(EGIK), math.cos(EGIK); return (MERKEZ[0] + x, MERKEZ[1] + y * k - z * e, MERKEZ[2] + y * e + z * k)


def kat(L, s):
    """kazağın kumaş katları: tepesi yuvarlak, dibi keskin kıvrımlar. Lastiğin hemen üstünde ve dirsekte sıklaşır."""
    a = np.arctan2(L[:, 1], L[:, 0]); C = np.stack([np.cos(a), np.sin(a), s * 0], 1)
    kay = .010 * gur(C * 1.3 + np.stack([s * 0, s * 0, s * 9], 1), 1.0, 5.5)
    g = lambda en, boy, eg, t: np.abs(gur(np.stack([C[:, 0] * en, C[:, 1] * en, (s + kay + a * eg) * boy], 1), 1.0, t))
    yakin, dirsek = gecis(.175, .118, s), gecis(.20, .29, s) * gecis(.44, .34, s)
    k = .0300 * g(.75, 27, .012, 1.7) * (.62 + .45 * dirsek + .25 * yakin) + .0135 * g(1.2, 62, -.008, 6.1) * (.40 + .8 * yakin + .6 * dirsek)
    return (k - .0055) * gecis(.1165, .130, s)


def kol(L, z0, ince=True):
    s = L[:, 2] - z0; a, b = np.interp(s, KOL[:, 0], KOL[:, 1]), np.interp(s, KOL[:, 0], KOL[:, 2]); x, y = L[:, 0], L[:, 1]; aci = np.arctan2(y, x)
    ek = kat(L, s)
    ek = ek + gecis(-.004, .010, s) * gecis(.0690, .062, s) * (.0003 * np.cos(aci * 34) + .0007 * gur(np.stack([np.cos(aci) * 4, np.sin(aci) * 4, s * 50], 1), 1.0, 2.0)) + .0010 * tepe(s - .0672, .0016)  # eldivenin fitilli bileği ve baskı dikişli ağzı
    ek = ek + .0004 * np.cos(aci * 44) * gecis(.0735, .077, s) * gecis(.1165, .113, s)  # lastiğin fitilleri
    a, b = a + ek, b + ek
    r = np.sqrt((x / a) ** 2 + (y / b) ** 2); d = (r - 1) * np.minimum(a, b)
    return np.maximum(np.maximum(d, -.03 - s), s - .655)


def parmak(Q, n, r, mentese, k=.0030, yassi=.88):
    """boğumlu parmak: eklemler sırtta çıkıntı, içte derin kat yapar; kemik araları incelir, iç tarafta yastıklar vardır, uç yassıdır"""
    n = [V(*q) for q in n]; ms = N_(V(*mentese)); d = np.full(len(Q), 1e9, dtype=np.float32)
    for i, (a, b) in enumerate(zip(n, n[1:])):
        o = (a + b) / 2; t = N_(b - a); L = float(np.linalg.norm(b - a)); rm = (r[i] + r[i + 1]) / 2; d = smin(d, np.minimum(kapsul(Q, a, o, r[i], rm * .955), kapsul(Q, o, b, rm * .955, r[i + 1])), k)
        if i: J = n[i]; ic = N_((n[i - 1] + b) / 2 - J); d = smin(d, elips_yon(Q, o + ic * rm * .16, t, ms, (L * .36, rm * .93, rm * .96)), .0035)  # iç yastık
    for i in range(1, len(n) - 1):
        a, J, b = n[i - 1], n[i], n[i + 1]; t = N_(N_(J - a) + N_(b - J)); ic = N_((a + b) / 2 - J); P = Q - J; s, h, w = P @ t, P @ ic, gecis(2.3 * r[i], 1.35 * r[i], np.linalg.norm(P, axis=1))
        d = smin(d, elips_yon(Q, J - ic * r[i] * .17, t, ms, (r[i] * .98, r[i] * 1.00, r[i] * .92)), .0030)
        d = d + w * (gecis(-.2 * r[i], .5 * r[i], h) * (.0017 * tepe(s, .0011) + .0009 * tepe(np.abs(s) - .0044, .0010)) + gecis(.1 * r[i], -.5 * r[i], h) * (.00042 * tepe(np.abs(s) - .0020, .0008) + .00030 * tepe(np.abs(s) - .0052, .0010)))
    son, uc = n[-1], N_(n[-1] - n[-2]); ic = N_((n[-3] + n[-1]) / 2 - n[-2]) if len(n) > 2 else ms * 0
    return smin(d, elips_yon(Q, son - uc * r[-1] * .20 + ic * r[-1] * .10, uc, ms, (r[-1] * 1.42, r[-1] * 1.05, r[-1] * yassi)), .0030)


def elips_yon(Q, c, t, m, r):
    """eksenleri (t, m, t×m) olan elipsoit"""
    P = Q - c; m = N_(m - t * float(m @ t)); u = np.cross(t, m); q = np.stack([P @ t, P @ m, P @ u], 1); R = V(*r)
    k0 = np.linalg.norm(q / R, axis=1); k1 = np.linalg.norm(q / R / R, axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def avuc(Q, bilek, bogum, r, k=.016):
    d = np.full(len(Q), 1e9, dtype=np.float32)
    for a, b in zip(bilek, bogum): d = smin(d, kapsul(Q, a, b, r, r * .93), k)
    return d


def cizgi2(A, nokta):
    """düzlemde kırık çizgiye uzaklık"""
    d = np.full(len(A), 1e9, dtype=np.float32)
    for a, b in zip(nokta, nokta[1:]):
        a, b = V(*a), V(*b); ab = b - a; t = np.clip(((A - a) @ ab) / float(ab @ ab), 0, 1); d = np.minimum(d, np.linalg.norm(A - a - t[:, None] * ab, axis=1))
    return d


def deri(Q, d, kirisik):
    """derinin genel dokusu: yumuşak dalga ve esneyen yerlerde keskin kırışıklar"""
    n = np.abs(gur(Q * V(.55, 1, 1.25) + .005 * gur(Q, 60, 3.3)[:, None], 74, 4.4))
    return d + .00035 * gur(Q, 60, 2.2) + kirisik * .0008 * gecis(.24, .0, n)


Y4 = [.0318, .0110, -.0098, -.0296]; R4 = [.0099, .0103, .0098, .0087]; BOY4 = [.97, 1.03, .99, .89]
# parmak eklemlerinin (x, z) yerleri. SAP: silindir kavrar; KAPALI: avuca kapanmış yumruk, işaret parmağı tırnak makasını alttan taşır
SAP = [[(.0122 * o, -.0366 * o), (-.0214 * o, -.0290 * o), (-.0300 * o, -.0030 * o)] for o in BOY4]
KAPALI = [[(.0085, -.0405), (-.0190, -.0315), (-.0300, -.0120)], [(.0035, -.0350), (-.0195, -.0150), (-.0165, .0070)], [(.0000, -.0305), (-.0185, -.0080), (-.0135, .0125)], [(.0035, -.0240), (-.0125, -.0050), (-.0085, .0130)]]
bogum = lambda i: (.0350 - .0010 * (i == 0) - .0025 * (i == 3), Y4[i], -.0040 + .0050 * (i == 3) + .0015 * (i == 2) - .0020 * (i == 1))


def yumruk(Q, P4, bas, rb=(.0155, .0128, .0114, .0102), et=None):
    """dikey sapı (y ekseni) saran ya da kapanmış yumruk"""
    bog = [bogum(i) for i in range(4)]; d = avuc(Q, [bilekte(.002, y * .62, .024) for y in Y4], bog, .0132, .013)
    d = smin(d, elips(Q, (.0115, .015, .049), (.0155, .0215, .028)), .010); d = smin(d, elips(Q, (.013, -.019, .046), (.0145, .0180, .028)), .010)  # başparmak ve serçe yastıkları
    for i, b in enumerate(bog): d = smin(d, elips(Q, (b[0] + .0022, b[1], b[2] + .0005), (.0128, .0106, .0124)), .0055)  # yumruk kemikleri
    d = d + .0011 * tepe(np.min(np.stack([np.abs(Q[:, 1] - (a + b) / 2) for a, b in zip(Y4, Y4[1:])], 1), 1), .0030) * gecis(.030, .040, Q[:, 0]) * gecis(.030, .000, Q[:, 2])  # kemiklerin arası
    p = np.full(len(Q), 1e9, dtype=np.float32)
    for i, y in enumerate(Y4): p = smin(p, parmak(Q, [bog[i]] + [(x, y + e, z) for (x, z), e in zip(P4[i], (0, (.0018, .0005, -.0004, -.0012)[i] * -1, (.0030, .0008, -.0008, -.0022)[i] * -1))], [R4[i] * 1.12, R4[i] * 1.03, R4[i] * .94, R4[i] * .84], (0, 1, 0)), .0009)
    d = smin(d, p, .0050)
    if et: d = smin(d, et(Q), .010)
    d = smin(d, parmak(Q, bas, list(rb), (1, .2, 0), .006, .80), .0060 if et is None else .0090)
    d = deri(Q, d, gecis(.050, .020, np.linalg.norm(Q - V(.004, .032, .040), axis=1)) * .8 + .22)
    return smin(d, kol(cerceve(Q, MERKEZ, EGIK), .034), .006)


def makasel(Q):
    """avuç aşağı: başparmak sol halkada, orta parmak sağ halkada, işaret parmağı sapın üstünde"""
    X = [.0235, .0455, .0665, .0860]; bog = [(X[0], .034, .131), (X[1], .037, .127), (X[2], .034, .132), (X[3], .027, .142)]
    d = avuc(Q, [(.040 + (x - .055) * .62, .029, .196) for x in X], bog, .0132, .013)
    for b in bog: d = smin(d, elips(Q, (b[0], b[1] + .0020, b[2]), (.0104, .0124, .0128)), .0055)
    d = smin(d, elips(Q, (.022, .020, .172), (.0195, .016, .030)), .010); d = smin(d, elips(Q, (.064, .018, .170), (.018, .014, .030)), .010)
    d = d - .0012 * np.cos((Q[:, 0] - .0455) * 2 * math.pi / .0212) * gecis(.030, .042, Q[:, 1]) * gecis(.185, .145, Q[:, 2])
    P = [[bog[0], (.0215, .0305, .086), (.0185, .0190, .060), (.0165, .0165, .036)], [bog[1], (.0425, .0265, .086), (.0390, -.0040, .080), (.0390, -.0200, .100)], [bog[2], (.0650, .0235, .090), (.0640, -.0070, .086), (.0635, -.0180, .109)], [bog[3], (.0850, .0165, .104), (.0835, -.0080, .102), (.0810, -.0150, .122)]]
    p = np.full(len(Q), 1e9, dtype=np.float32)
    for i, n in enumerate(P): p = smin(p, parmak(Q, n, [R4[i] * 1.12, R4[i] * 1.03, R4[i] * .95, R4[i] * .86], (1, 0, 0)), .0009)
    d = smin(d, p, .0060)
    d = smin(d, parmak(Q, [(.012, .021, .168), (-.0160, .0215, .139), (-.0345, .0130, .108), (-.0395, -.0110, .088)], [.0150, .0124, .0112, .0095], (.3, 1, .2), .006, .84), .0060)
    d = deri(Q, d, gecis(.060, .020, np.linalg.norm(Q - V(.004, .026, .150), axis=1)) * .9 + .25)
    return smin(d, kol(cerceve(Q, (.040, .029, .205), 0), 0), .006)


def yap(m, F, lo, hi, yol, alan, wf, wt, ucgen, eklem, uclar):
    """yol(Q): kol çerçevesi (z' bilekten uzaklık); alan(Q, N): örgü (> .5) mü lateks mi; eklem: buruşan yerler; uclar: aşınan ve kirlenen yerler (0-1)"""
    f = lambda P: F(OYUN(P))
    def boya(P, N):
        Q = OYUN(P); NQ = OYUN(N); L = yol(Q); s = L[:, 2]; kd = np.where(s > .1165, np.clip(.5 + kat(L, s) / .018, 0, 1), .5); e = .0026
        cuk = (F(Q) - F(Q - NQ * e) - e) / e  # düz yüzeyde 0; çukurda ve katta azalır
        kd = np.where(s < .02, np.clip(.5 - cuk * 1.6, 0, 1), kd); rgb = np.stack([np.clip(uclar(Q) * gecis(.02, -.01, s), 0, 1), np.clip(eklem(Q), 0, 1), s * 0 + .5], 1)
        return rgb, np.clip(wf(Q), 0, 1), kd, np.clip(np.maximum(alan(Q, NQ), .5 + (s + .006) / .03), 0, 1), np.clip(wt(Q), 0, 1)
    b = lambda lo, hi: ((lo[0], -hi[2], lo[1]), (hi[0], -lo[2], hi[1]))
    yont(m, f, *b(lo, hi), .0016, ucgen, boya, False)


def koloy(Q):  # yumrukta kol çerçevesi, z' bilekten başlar
    L = cerceve(Q, MERKEZ, EGIK); L[:, 2] -= .034; return L


SIFIR = lambda Q: np.zeros(len(Q), dtype=np.float32)
def yakini(Q, l, ic, dis):  # noktalara yakınlık (0-1)
    o = np.zeros(len(Q), dtype=np.float32)
    for p in l: o = np.maximum(o, gecis(dis, ic, np.linalg.norm(Q - V(*p), axis=1)))
    return o
def yumruk_alan(bas):  # el sırtı ve parmak sırtları örgü; avuç, parmak içleri ve bütün uçlar lateks
    def f(Q, N):
        r = Q[:, [0, 2]] - V(.006, -.008); r = r / np.maximum(np.linalg.norm(r, axis=1), 1e-5)[:, None]; dis = N[:, 0] * r[:, 0] + N[:, 2] * r[:, 1]; sirt = np.minimum((Q[:, 0] - .034) / .03, (Q[:, 2] + .004) / .03)
        prm = np.minimum((dis - .62) * .5, np.minimum((Q[:, 0] + .002) / .03, (.004 - Q[:, 2]) / .03)); b = [V(*q) for q in bas]; bp = gecis(.030, .012, cizgi3(Q, bas)) * (Q[:, 1] > .040); bpd = np.minimum((N @ N_(V(.45, .55, .70)) - .55) * .5, (np.linalg.norm(Q - b[3], axis=1) - .026) / .03)
        return .5 + np.where(bp > .5, bpd, np.maximum(sirt, prm))
    return f
def cizgi3(Q, l): return np.min(np.stack([kapsul(Q, a, b, 0, 0) for a, b in zip(l, l[1:])], 1), 1)
def yumruk_uc(P4, bas): return lambda Q: np.maximum(np.maximum(yakini(Q, [(p[2][0], y, p[2][1]) for p, y in zip(P4, Y4)], .008, .024), yakini(Q, [bas[-1]], .008, .030)), .5 * gecis(-.020, -.044, Q[:, 2]))
def yumruk_eklem(P4, bas): return lambda Q: np.maximum(yakini(Q, [(p[k][0], y, p[k][1]) for p, y in zip(P4, Y4) for k in (0, 1)], .008, .018), yakini(Q, [bas[1], bas[2], (.020, .012, .030)], .010, .026))


BASY = [(.0135, .0235, .056), (-.0105, .0445, .034), (-.0275, .0525, .006), (-.0245, .0525, -.0200)]
# gerçek ölçüler: tarak kemiği avucun içinde kalır, dışarıda yalnız ilk boğum (28 mm) ve uç boğum (22 mm + uç) görünür
BAST = [(.0135, .0260, .0560), (.0115, .0500, .0325), (.0035, .0700, .0145), (-.0030, .0682, -.0065)]
BASTR = [.0165, .0142, .0126, .0114]


def perde(Q):
    """başparmağın etli kökü ve işaret parmağına giden perde: parmak bilekten değil, avuçtan çıkar"""
    d = elips(Q, (.0135, .0330, .0430), (.0165, .0220, .0250)); d = smin(d, kapsul(Q, (.0130, .0440, .0330), (.0290, .0300, .0080), .0115, .0085), .012)
    return smin(d, kapsul(Q, (.0130, .0420, .0400), (.0230, .0200, .0560), .0130, .0120), .012)


def basili(Q, d):
    """tırnak makasının kolu (src/el.js tirnak, açık duruş: mil (-.004, .0694, -.1012), eğim -.155): başparmak kolun üstünde durur, değdiği yerde ezilip düzleşir"""
    s = Q[:, 2] + .1012; ust = .07375 - .1563 * s; y = Q[:, 1]
    k = np.maximum(np.maximum(y - ust, ust - .012 - y), np.maximum(np.abs(Q[:, 0] + .004) - .0116, s - .1102))  # kolun kendisi, altı biraz kalın
    return -smin(-d, k, .0016)


@model('el')
def el_yumruk(m): yap(m, lambda Q: yumruk(Q, SAP, BASY), (-.060, -.345, -.065), (.100, .085, .735), koloy, yumruk_alan(BASY), SIFIR, SIFIR, 21000, yumruk_eklem(SAP, BASY), yumruk_uc(SAP, BASY))


@model('el')
def el_tirnak(m): yap(m, lambda Q: basili(Q, yumruk(Q, KAPALI, BAST, BASTR, perde)), (-.060, -.345, -.065), (.100, .125, .735), koloy, yumruk_alan(BAST), SIFIR, lambda Q: gecis(.043, .061, Q[:, 1]) * (Q[:, 2] < .066), 22000, yumruk_eklem(KAPALI, BAST), yumruk_uc(KAPALI, BAST))


def makas_kol(Q): return cerceve(Q, (.040, .029, .205), 0)
def makas_uc(Q): return np.maximum(gecis(.090, .040, Q[:, 2]) * .9, np.maximum(yakini(Q, [(-.0395, -.011, .088)], .008, .030), gecis(.0, -.016, Q[:, 1]) * .8))
def makas_alan(Q, N): d = N @ N_(V(.0, .9, -.35)); return .5 + np.minimum((d - .45) * .5, np.minimum((Q[:, 2] - .066) / .03, (Q[:, 0] - .004) / .03))
def makas_eklem(Q): return yakini(Q, [(.0215, .0305, .086), (.0425, .0265, .086), (.0650, .0235, .090), (.0850, .0165, .104), (-.0160, .0215, .139), (-.0345, .0130, .108), (.012, .026, .158)], .009, .022)


@model('el')
def el_makas(m): yap(m, makasel, (-.062, -.055, .015), (.130, .115, .862), makas_kol, makas_alan, lambda Q: gecis(.0, .018, Q[:, 0]) * gecis(.158, .112, Q[:, 2]), lambda Q: gecis(.004, -.026, Q[:, 0]) * (Q[:, 2] < .19), 22000, makas_eklem, makas_uc)


def serbest(Q):
    """aşağı sarkan gevşek el: avuç -y'ye bakar, parmaklar hafif kıvrık, başparmak yanda (-x)"""
    X = [-.0300, -.0102, .0098, .0285]; bog = [(X[0], .002, -.0830), (X[1], .005, -.0870), (X[2], .003, -.0830), (X[3], -.003, -.0740)]; d = avuc(Q, [(x * .62, .0, -.018) for x in X], bog, .0130, .013)
    for b in bog: d = smin(d, elips(Q, (b[0], b[1] + .0020, b[2]), (.0104, .0120, .0126)), .0055)
    d = smin(d, elips(Q, (-.0240, -.006, -.040), (.0170, .0155, .030)), .010); d = smin(d, elips(Q, (.0230, -.008, -.042), (.0150, .0135, .030)), .010); p = np.full(len(Q), 1e9, dtype=np.float32)
    for i, b in enumerate(bog):
        n = [V(*b)]; a = .24 + .07 * i; yan = (-.05, 0, .03, .08)[i]
        for L, art in ((.0430, .0), (.0265, .42 + .06 * i), (.0200, .34)): a += art; n.append(n[-1] + V(math.sin(yan), -math.sin(a) * math.cos(yan), -math.cos(a) * math.cos(yan)) * L * BOY4[i])
        p = smin(p, parmak(Q, [tuple(q) for q in n], [R4[i] * 1.12, R4[i] * 1.03, R4[i] * .95, R4[i] * .86], (1, 0, 0)), .0009)
    d = smin(d, p, .0060); d = smin(d, parmak(Q, BASS, [.0152, .0126, .0114, .0098], (.3, 1, .2), .006, .84), .0070); return smin(deri(Q, d, .5), kol(cerceve(Q, (0, 0, 0), 0), 0), .006)


BASS = [(-.0180, -.004, -.0260), (-.0400, -.0140, -.0480), (-.0470, -.0230, -.0760), (-.0455, -.0330, -.0980)]
def serbest_alan(Q, N): d = N @ N_(V(.0, .9, -.15)); return .5 + np.minimum((d - .35) * .5, (Q[:, 2] + .124) / .03)


@model('el')
def el_acik(m): yap(m, serbest, (-.085, -.085, -.19), (.085, .075, .12), lambda Q: cerceve(Q, (0, 0, 0), 0), serbest_alan, SIFIR, SIFIR, 9000, lambda Q: yakini(Q, [(-.030, .002, -.083), (-.010, .005, -.087), (.010, .003, -.083), (.0285, -.003, -.074), (-.040, -.014, -.048)], .009, .022), lambda Q: gecis(-.115, -.145, Q[:, 2]))
