# Eldivenli eller ve kol. Şekiller oyunun eksenlerinde yazılır (x sağ, y yukarı, +z oyuncuya doğru), sağ el; sol el oyunda aynalanır.
# Malzeme kanalları: metal = parmak ağırlığı, ısı = kumaş alanı (0.5 sınır), dördüncü = başparmak ağırlığı. Boya src/el.js'te.
from araclar import *
import numpy as np
from sdf import *

OYUN = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)

# bilekten dirseğe: [bilekten uzaklık, dar yarıçap, geniş yarıçap]; .072'de eldivenin ağzı biter, kazak başlar
KOL = np.array([[-.03, .0190, .0290], [-.003, .0200, .0275], [.017, .0215, .0285], [.047, .0280, .0345], [.062, .0325, .0390], [.066, .0350, .0415], [.0715, .0350, .0415], [.0725, .0300, .0360],
                [.082, .0305, .0365], [.112, .0350, .0410], [.118, .0385, .0440], [.17, .0395, .0450], [.33, .0450, .0495], [.66, .0560, .0590]])


EGIK = math.radians(22)  # yumrukta kol, sapa dik değil: serçe parmak yönüne eğik çıkar
MERKEZ = (.022, -.002, .046)


def cerceve(Q, c, aci):
    """kolun kendi ekseni: z' bilekten dirseğe"""
    y, z = Q[:, 1] - c[1], Q[:, 2] - c[2]; e, k = math.sin(aci), math.cos(aci)
    return np.stack([Q[:, 0] - c[0], y * k + z * e, z * k - y * e], 1)


def bilekte(x, y, z):
    """kol eksenindeki nokta -> el ekseni"""
    e, k = math.sin(EGIK), math.cos(EGIK); return (MERKEZ[0] + x, MERKEZ[1] + y * k - z * e, MERKEZ[2] + y * e + z * k)


def kol(L, z0, yatay=False):
    s = L[:, 2] - z0; a, b = np.interp(s, KOL[:, 0], KOL[:, 1]), np.interp(s, KOL[:, 0], KOL[:, 2])
    x, y = L[:, 0], L[:, 1]; Q = L
    if yatay: x, y = y, x
    k = gecis(.118, .15, s)  # kumaş kıvrımları kola enine dolanır
    kiv = k * (.0042 * gur(Q * V(14, 14, 46), 1.0, 3.1) + .0030 * gur(Q * V(26, 26, 80) + Q[:, :1] * 40, 1.0, 9.4))
    a, b = a + kiv, b + kiv
    r = np.sqrt((x / a) ** 2 + (y / b) ** 2); d = (r - 1) * np.minimum(a, b)
    return np.maximum(np.maximum(d, -.03 - s), s - .655)


def parmak(Q, n, r):
    """boğumları hafif kalın parmak"""
    d = np.full(len(Q), 1e9, dtype=np.float32)
    for i, (a, b) in enumerate(zip(n, n[1:])): d = np.minimum(d, kapsul(Q, a, b, r[i], r[i + 1]))
    for i in range(1, len(n) - 1): d = smin(d, kure(Q, n[i], r[i] * 1.04), .004)
    return d


def avuc(Q, bilek, bogum, r, k=.016):
    d = np.full(len(Q), 1e9, dtype=np.float32)
    for a, b in zip(bilek, bogum): d = smin(d, kapsul(Q, a, b, r, r * .93), k)
    return d


Y4 = [.0335, .0115, -.0105, -.0315]; R4 = [.0112, .0116, .0112, .0100]


def yumruk(Q, sik=1.0, bas=None):
    """dikey sapı (y ekseni) saran yumruk"""
    bog = [(.0350, y, -.004 + .004 * (i == 3)) for i, y in enumerate(Y4)]
    d = avuc(Q, [bilekte(.002, y * .62, .024) for y in Y4], bog, .0150)
    d = smin(d, elips(Q, (.013, .017, .050), (.017, .024, .028)), .012); d = smin(d, elips(Q, (.014, -.021, .046), (.016, .019, .028)), .012)
    for i, y in enumerate(Y4):
        o = .92 if i == 3 else 1.0; g = 1 + .02 * i
        n = [bog[i]] + [(x * sik * o, y + e, z * sik * o) for x, z, e in ((.0125, -.0375, 0), (-.0230, -.0290, -.0005), (-.0305, .0000, -.001))]
        d = smin(d, parmak(Q, n, [R4[i] * 1.06, R4[i] * 1.02, R4[i], R4[i] * .93]), .0030)
    b = bas or [(.014, .026, .056), (-.012, .047, .034), (-.0300, .0560, .004), (-.0235, .0560, -.026)]
    d = smin(d, parmak(Q, b, [.0165, .0150, .0138, .0122]), .0065)
    return smin(d, kol(cerceve(Q, MERKEZ, EGIK), .034), .010)


def makasel(Q):
    """avuç aşağı: başparmak sol halkada, orta parmak sağ halkada, işaret parmağı sapın üstünde"""
    X = [.0235, .0455, .0665, .0860]; bog = [(X[0], .034, .131), (X[1], .037, .127), (X[2], .034, .132), (X[3], .027, .142)]
    d = avuc(Q, [(.040 + (x - .055) * .62, .029, .196) for x in X], bog, .0148)
    d = smin(d, elips(Q, (.022, .020, .172), (.020, .016, .030)), .012); d = smin(d, elips(Q, (.064, .018, .170), (.018, .014, .030)), .012)
    P = [[bog[0], (.0215, .0300, .086), (.0185, .0190, .060), (.0165, .0165, .036)], [bog[1], (.0425, .0260, .086), (.0390, -.0040, .080), (.0390, -.0200, .100)], [bog[2], (.0650, .0230, .090), (.0640, -.0070, .086), (.0635, -.0180, .109)], [bog[3], (.0850, .0160, .104), (.0835, -.0080, .102), (.0810, -.0150, .122)]]
    for i, n in enumerate(P): d = smin(d, parmak(Q, n, [R4[i] * 1.06, R4[i], R4[i] * .97, R4[i] * .9]), .0030)
    d = smin(d, parmak(Q, [(.012, .021, .168), (-.0160, .0215, .139), (-.0345, .0130, .108), (-.0395, -.0110, .088)], [.0170, .0150, .0132, .0112]), .0065)
    return smin(d, kol(cerceve(Q, (.040, .029, .205), 0), 0, True), .010)


def yap(m, F, lo, hi, yol, alan, wf, wt, ucgen):  # yol(Q): bilekten uzaklık
    def f(P):  # deri buruşukluğu
        Q = OYUN(P); return F(Q) + .00050 * gur(Q, 95, 2.2) * (yol(Q) < .06)
    def boya(P, N):
        Q = OYUN(P); n = len(Q); ton = 1 + .16 * gur(Q, 42, 5.0) + .10 * gur(Q, 130, 1.0); rgb = np.repeat(np.clip(.86 * ton, 0, 1)[:, None], 3, 1)
        leke = np.clip(gecis(.02, .30, gur(Q, 36, 8.0)) * gecis(.02, -.05, yol(Q) + .05), 0, 1)[:, None] * .55  # parmaklarda çim lekesi
        rgb = rgb * (1 - leke) + rgb * np.array([[.52, .80, .38]]) * leke
        return rgb, np.clip(wf(Q), 0, 1), .6, np.clip(np.maximum(alan(Q), .5 + (yol(Q) - .020) / .03), 0, 1), np.clip(wt(Q), 0, 1)
    b = lambda lo, hi: ((lo[0], -hi[2], lo[1]), (hi[0], -lo[2], hi[1]))
    yont(m, f, *b(lo, hi), .0021, ucgen, boya, False)


YOLY = lambda Q: cerceve(Q, MERKEZ, EGIK)[:, 2] - .034
SIFIR = lambda Q: np.zeros(len(Q), dtype=np.float32)


@model('el')
def el_yumruk(m): yap(m, yumruk, (-.060, -.345, -.065), (.095, .085, .735), YOLY, lambda Q: .5 + (Q[:, 0] - .036) / .03, SIFIR, SIFIR, 7600)


@model('el')
def el_tirnak(m):
    bas = [(.014, .028, .058), (.006, .060, .046), (.000, .0920, .024), (-.003, .1010, -.010)]
    yap(m, lambda Q: yumruk(Q, .84, bas), (-.060, -.345, -.065), (.095, .125, .735), YOLY, lambda Q: .5 + (Q[:, 0] - .036) / .03, SIFIR, lambda Q: gecis(.056, .088, Q[:, 1]) * (Q[:, 2] < .075), 7800)


@model('el')
def el_makas(m): yap(m, makasel, (-.062, -.055, .015), (.125, .110, .862), lambda Q: Q[:, 2] - .205, lambda Q: .5 + (Q[:, 1] - .036) / .03, lambda Q: gecis(.0, .018, Q[:, 0]) * gecis(.158, .112, Q[:, 2]), lambda Q: gecis(.004, -.026, Q[:, 0]) * (Q[:, 2] < .19), 8200)
