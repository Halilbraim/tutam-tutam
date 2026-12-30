# Eldivenli eller ve kol. Şekiller oyunun eksenlerinde yazılır (x sağ, y yukarı, +z oyuncuya doğru), sağ el; sol el oyunda aynalanır.
# Köşe kanalları (okuyan: src/el.js BOYA): renk r = aşınma ve kir, g = parmak dikişi, b = başparmak yaması dikişi (ikisi de .5'te sıfır olan uzaklık);
# metal = parmak ağırlığı, pürüz = kat derinliği (.5 düz, altı çukur), ısı = kumaş alanı (.5 sınır), dördüncü = başparmak ağırlığı.
from araclar import *
import numpy as np
from sdf import *

OYUN = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
N_ = lambda v: v / max(float(np.linalg.norm(v)), 1e-9)
tepe = lambda s, w: np.exp(-(s / w) ** 2)  # w genişliğinde yumuşak bir çizgi

# bilekten dirseğe: [bilekten uzaklık, dar yarıçap, geniş yarıçap]; .0705'te eldiven biter, kazağın lastiği başlar, .118'den sonra kumaş lastiğin üstüne döner
KOL = np.array([[-.03, .0188, .0288], [-.003, .0198, .0270], [.013, .0202, .0263], [.022, .0218, .0274], [.050, .0258, .0312], [.0610, .0302, .0364], [.0650, .0320, .0382], [.0690, .0318, .0380], [.0706, .0290, .0350],
                [.0730, .0288, .0345], [.0780, .0302, .0360], [.108, .0334, .0392], [.1150, .0338, .0396], [.1200, .0392, .0450], [.1280, .0412, .0470], [.17, .0418, .0472], [.33, .0468, .0512], [.66, .0570, .0600]])
BANT = (.0270, .0465)  # cırtlı bilek bandı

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
    buz = tepe(s - .017, .0075) + .8 * tepe(s - .0545, .0060)  # lastikli yerde büzülen kumaş
    ek = ek + buz * (.0009 * np.sin(s * 1500 + 1.1 * np.sin(aci * 3)) + .0011 * gur(np.stack([np.cos(aci) * 5, np.sin(aci) * 5, s * 60], 1), 1.0, 2.0))
    uc = gecis(.0, .10, np.abs(aci - 1.95) - .06)  # bandın ucu: bir yerde biter, altından çıkar
    ek = ek + (.0022 - .0010 * (1 - uc)) * gecis(BANT[0] - .0006, BANT[0] + .0012, s) * gecis(BANT[1] + .0006, BANT[1] - .0012, s)
    ek = ek + .0004 * np.cos(aci * 44) * gecis(.0735, .077, s) * gecis(.1165, .113, s)  # lastiğin fitilleri
    a, b = a + ek, b + ek
    r = np.sqrt((x / a) ** 2 + (y / b) ** 2); d = (r - 1) * np.minimum(a, b)
    return np.maximum(np.maximum(d, -.03 - s), s - .655)


def parmak(Q, n, r, mentese, k=.0035, ped=1.0):
    """boğumlu parmak: eklemlerde kalınlaşır, içte derin kat, dışta ince kırışık; uç yastığı iç tarafa taşar"""
    n = [V(*q) for q in n]; ms = N_(V(*mentese)); d = np.full(len(Q), 1e9, dtype=np.float32)
    for i, (a, b) in enumerate(zip(n, n[1:])):
        d = smin(d, kapsul(Q, a, b, r[i], r[i + 1]), k)
        o = (a + b) / 2; t = N_(b - a); d = smax(d, d, 1e-6) if i == 0 else smin(d, elips_yon(Q, o, t, ms, (float(np.linalg.norm(b - a)) * .40, r[i] * .98, r[i] * 1.06)), .003)
    for i in range(1, len(n) - 1):
        a, J, b = n[i - 1], n[i], n[i + 1]; t = N_(N_(J - a) + N_(b - J)); ic = N_((a + b) / 2 - J); P = Q - J; s, h, w = P @ t, P @ ic, gecis(2.3 * r[i], 1.35 * r[i], np.linalg.norm(P, axis=1))
        d = smin(d, elips_yon(Q, J - ic * r[i] * .10, t, ms, (r[i] * 1.02, r[i] * 1.10, r[i] * 1.03)), .0025)
        d = d + w * (gecis(-.2 * r[i], .5 * r[i], h) * (.0016 * tepe(s, .0013) + .0008 * tepe(np.abs(s) - .0052, .0013)) + gecis(.1 * r[i], -.5 * r[i], h) * (.00050 * tepe(np.abs(s) - .0022, .0010) + .00035 * tepe(np.abs(s) - .0062, .0012)))
    son, once, uc = n[-1], n[-2], N_(n[-1] - n[-2]); ic = N_((n[-3] + n[-1]) / 2 - n[-2]) if len(n) > 2 else ms * 0  # uç yastığı
    return smin(d, elips_yon(Q, son - uc * r[-1] * .35 + ic * r[-1] * .16 * ped, uc, ms, (r[-1] * 1.42, r[-1] * 1.04, r[-1] * .98)), .003)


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


Y4 = [.0338, .0114, -.0108, -.0322]; R4 = [.0106, .0110, .0106, .0094]


def yumruk(Q, sik=1.0, bas=None):
    """dikey sapı (y ekseni) saran yumruk"""
    bog = [(.0355, y, -.004 + .004 * (i == 3) - .002 * (i == 1)) for i, y in enumerate(Y4)]
    d = avuc(Q, [bilekte(.002, y * .60, .024) for y in Y4], bog, .0142)
    d = smin(d, elips(Q, (.012, .017, .050), (.0165, .024, .029)), .010); d = smin(d, elips(Q, (.014, -.021, .046), (.0155, .019, .029)), .010)
    d = d + .0013 * np.cos((Q[:, 1] - .0114) * 2 * math.pi / .0222) * gecis(.030, .042, Q[:, 0]) * gecis(.040, .004, Q[:, 2]) * -1  # el sırtında kirişler
    p = np.full(len(Q), 1e9, dtype=np.float32)
    for i, y in enumerate(Y4):
        o = .92 if i == 3 else 1.0; g = [(x * sik * o, y + e, z * sik * o) for x, z, e in ((.0128, -.0385, 0), (-.0232, -.0300, -.0005), (-.0312, -.0010, -.001))]
        p = smin(p, parmak(Q, [bog[i]] + g, [R4[i] * 1.12, R4[i] * 1.04, R4[i], R4[i] * .92], (0, 1, 0)), .0010)
    d = smin(d, p, .0060)
    b = bas or [(.014, .026, .056), (-.012, .047, .034), (-.0300, .0550, .004), (-.0245, .0550, -.026)]
    d = smin(d, parmak(Q, b, [.0162, .0142, .0128, .0112], (1, .2, 0), .006), .0060)
    d = deri(Q, d, gecis(.055, .020, np.linalg.norm(Q - V(.004, .034, .040), axis=1)) * .9 + .25)
    return smin(d, kol(cerceve(Q, MERKEZ, EGIK), .034), .006)


def makasel(Q):
    """avuç aşağı: başparmak sol halkada, orta parmak sağ halkada, işaret parmağı sapın üstünde"""
    X = [.0235, .0455, .0665, .0860]; bog = [(X[0], .034, .131), (X[1], .037, .127), (X[2], .034, .132), (X[3], .027, .142)]
    d = avuc(Q, [(.040 + (x - .055) * .62, .029, .196) for x in X], bog, .0142)
    d = smin(d, elips(Q, (.022, .020, .172), (.0195, .016, .030)), .010); d = smin(d, elips(Q, (.064, .018, .170), (.018, .014, .030)), .010)
    d = d - .0012 * np.cos((Q[:, 0] - .0455) * 2 * math.pi / .0212) * gecis(.030, .042, Q[:, 1]) * gecis(.185, .145, Q[:, 2])
    P = [[bog[0], (.0215, .0305, .086), (.0185, .0190, .060), (.0165, .0165, .036)], [bog[1], (.0425, .0265, .086), (.0390, -.0040, .080), (.0390, -.0200, .100)], [bog[2], (.0650, .0235, .090), (.0640, -.0070, .086), (.0635, -.0180, .109)], [bog[3], (.0850, .0165, .104), (.0835, -.0080, .102), (.0810, -.0150, .122)]]
    p = np.full(len(Q), 1e9, dtype=np.float32)
    for i, n in enumerate(P): p = smin(p, parmak(Q, n, [R4[i] * 1.12, R4[i] * 1.03, R4[i] * .98, R4[i] * .90], (1, 0, 0)), .0010)
    d = smin(d, p, .0060)
    d = smin(d, parmak(Q, [(.012, .021, .168), (-.0160, .0215, .139), (-.0345, .0130, .108), (-.0395, -.0110, .088)], [.0165, .0142, .0126, .0106], (.3, 1, .2), .006), .0060)
    d = deri(Q, d, gecis(.060, .020, np.linalg.norm(Q - V(.004, .026, .150), axis=1)) * .9 + .25)
    return smin(d, kol(cerceve(Q, (.040, .029, .205), 0), 0), .006)


def yap(m, F, lo, hi, yol, alan, wf, wt, ucgen, dikis, yama, uclar):
    """yol(Q, eksen): kol çerçevesi (z' bilekten uzaklık); dikis, yama: işaretli uzaklık; uclar: aşınan ve kirlenen yerler (0-1)"""
    def f(P):
        Q = OYUN(P); s = yol(Q)[:, 2]; el = gecis(.012, .0, s); d = F(Q)
        return d + el * .00055 * (tepe(dikis(Q), .0009) + tepe(yama(Q), .0010))  # dikiş, deriyi biraz içeri çeker
    def boya(P, N):
        Q = OYUN(P); L = yol(Q); s = L[:, 2]; kd = np.where(s > .1165, np.clip(.5 + kat(L, s) / .018, 0, 1), .5); e = .0026
        cuk = (F(Q + N * 0) - F(Q - N * e) - e) / e  # düz yüzeyde 0; çukurda ve katta azalır
        kd = np.where(s < .02, np.clip(.5 - cuk * 1.6, 0, 1), kd); uz = lambda v: np.clip(.5 + v / .012, 0, 1)
        rgb = np.stack([np.clip(uclar(Q) * gecis(.02, -.01, s), 0, 1), uz(np.where(s < .0, dikis(Q), 1)), uz(np.where(s < .0, yama(Q), 1))], 1)
        return rgb, np.clip(wf(Q), 0, 1), kd, np.clip(np.maximum(alan(Q), .5 + (s - .004) / .03), 0, 1), np.clip(wt(Q), 0, 1)
    b = lambda lo, hi: ((lo[0], -hi[2], lo[1]), (hi[0], -lo[2], hi[1]))
    yont(m, f, *b(lo, hi), .0016, ucgen, boya, False)


def koloy(Q):  # yumrukta kol çerçevesi, z' bilekten başlar
    L = cerceve(Q, MERKEZ, EGIK); L[:, 2] -= .034; return L


SIFIR = lambda Q: np.zeros(len(Q), dtype=np.float32)
def parmak_dikis(Q):  # her parmağın sırtında iki sıra dikiş, boğumda U çizerek birleşir
    y = np.min(np.stack([np.abs(Q[:, 1] - k) for k in Y4], 1), 1); return y - .0056 + gecis(-.012, .010, Q[:, 2]) * .012
def yumruk_alan(Q):  # el sırtı kumaş; parmaklar ve avuç deri, sınır boğumlarda dalgalı
    y = np.min(np.stack([np.abs(Q[:, 1] - k) for k in Y4], 1), 1); return .5 + np.minimum((Q[:, 0] - .036) / .03, (Q[:, 2] - .010 - y * .5) / .03)
def yumruk_uc(bas):
    def u(Q):
        o = np.zeros(len(Q), dtype=np.float32)
        for i, y in enumerate(Y4): o = np.maximum(o, gecis(.026, .008, np.linalg.norm(Q - V(-.028, y, -.006), axis=1)))
        o = np.maximum(o, gecis(.030, .008, np.linalg.norm(Q - V(*bas[-1]), axis=1))); return np.maximum(o, .55 * gecis(-.020, -.044, Q[:, 2]))
    return u
def bas_dikis(bas):
    return lambda Q: np.minimum(parmak_dikis(Q) + gecis(.036, .050, Q[:, 1]) * .02, cizgi2(Q[:, :2], [b[:2] for b in bas]) - .0046 + gecis(.052, .036, Q[:, 1]) * .02)


BASY = [(.014, .026, .056), (-.012, .047, .034), (-.0300, .0550, .004), (-.0245, .0550, -.026)]
BAST = [(.014, .028, .058), (.0055, .060, .046), (-.001, .0900, .024), (-.004, .1000, -.010)]
YAMA = lambda c, r: (lambda Q: np.linalg.norm(Q - V(*c), axis=1) - r)


@model('el')
def el_yumruk(m): yap(m, lambda Q: yumruk(Q, 1.0, BASY), (-.060, -.345, -.065), (.100, .085, .735), koloy, yumruk_alan, SIFIR, SIFIR, 19000, parmak_dikis, YAMA((.016, .020, .058), .0290), yumruk_uc(BASY))


@model('el')
def el_tirnak(m): yap(m, lambda Q: yumruk(Q, .84, BAST), (-.060, -.345, -.065), (.100, .125, .735), koloy, yumruk_alan, SIFIR, lambda Q: gecis(.056, .088, Q[:, 1]) * (Q[:, 2] < .075), 20000, bas_dikis(BAST), YAMA((.014, .022, .060), .0290), yumruk_uc(BAST))


MX = [([.0235, .0215, .0185, .0165], [.131, .086, .060, .036]), ([.0455, .0425, .0390, .0390], [.127, .086, .080, .060]), ([.0665, .0650, .0640, .0635], [.132, .090, .086, .060]), ([.0860, .0850, .0835, .0810], [.142, .104, .102, .080])]
MB = [(.012, .168), (-.0160, .139), (-.0345, .108), (-.0395, .088)]
def makas_x(Q): return np.min(np.stack([np.abs(Q[:, 0] - np.interp(-Q[:, 2], [-z for z in zz], xx)) for xx, zz in MX], 1), 1)
def makas_dikis(Q): return np.minimum(makas_x(Q) - .0056 + gecis(.112, .136, Q[:, 2]) * .012 + gecis(.004, -.006, Q[:, 0]) * .02, cizgi2(Q[:, [0, 2]], MB) - .0046 + gecis(.138, .156, Q[:, 2]) * .02)
def makas_uc(Q): return np.maximum(gecis(.090, .040, Q[:, 2]) * .9, np.maximum(gecis(.030, .008, np.linalg.norm(Q - V(-.0395, -.011, .088), axis=1)), gecis(.0, -.016, Q[:, 1]) * .8))
def makas_kol(Q): return cerceve(Q, (.040, .029, .205), 0)


@model('el')
def el_makas(m): yap(m, makasel, (-.062, -.055, .015), (.130, .115, .862), makas_kol, lambda Q: .5 + np.minimum((Q[:, 1] - .035) / .03, (Q[:, 2] - .134 - makas_x(Q) * .5) / .03), lambda Q: gecis(.0, .018, Q[:, 0]) * gecis(.158, .112, Q[:, 2]), lambda Q: gecis(.004, -.026, Q[:, 0]) * (Q[:, 2] < .19), 20000, makas_dikis, lambda Q: SIFIR(Q) + 1, makas_uc)