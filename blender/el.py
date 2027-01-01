# Eldivenli eller ve kol. Oyunun eksenlerinde (x sağ, y yukarı, +z oyuncuya doğru), sağ el; sol el oyunda aynalanır.
# El, gerçek insan elinden gelir (eldiven.py: eklem hedeflerine göre poza sokar). Eldiven: sırtı ince örgü, avucu, parmak içleri ve uçları deri; iki kumaş dikişle birleşir, bileği lastiklidir.
# Köşe kanalları (okuyan: src/el.js BOYA): renk r = aşınma, g = deride eklem buruşması, kumaşta elin eni (çizgiler .3, .5 ve .7'de), b = bilekten parmak ucuna uzunluk (dikişin adımı);
# metal = parmak ağırlığı, pürüz = kat derinliği (.5 düz, altı çukur), ısı = kumaş alanı (.5 dikiş, altı deri), dördüncü = başparmak ağırlığı.
from araclar import *
import numpy as np
from sdf import *
from eldiven import Poz

OYUN = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
tepe = lambda s, w: np.exp(-(s / w) ** 2)  # w genişliğinde yumuşak bir çizgi

# bilekten dirseğe: [bilekten uzaklık, dar yarıçap, geniş yarıçap]; .0705'te eldiven biter, kazağın lastiği başlar, .118'den sonra kumaş lastiğin üstüne döner
KOL = np.array([[-.012, .0165, .0245], [.000, .0190, .0268], [.006, .0205, .0278], [.013, .0213, .0280], [.030, .0232, .0284], [.050, .0247, .0294], [.0610, .0254, .0300], [.0690, .0258, .0304], [.0706, .0252, .0298],
                [.0730, .0262, .0310], [.0780, .0284, .0336], [.108, .0330, .0386], [.1150, .0336, .0394], [.1200, .0392, .0450], [.1280, .0412, .0470], [.17, .0418, .0472], [.33, .0468, .0512], [.66, .0570, .0600]])

EGIK = math.radians(22)  # yumrukta kol, sapa dik değil: serçe parmak yönüne eğik çıkar


def cerceve(Q, c, aci, dik=False):
    """kolun kendi ekseni: z' bilekten dirseğe. dik: elin sırtı y'ye bakar (bileğin geniş yanı x olur)"""
    y, z = Q[:, 1] - c[1], Q[:, 2] - c[2]; e, k = math.sin(aci), math.cos(aci); L = np.stack([Q[:, 0] - c[0], y * k + z * e, z * k - y * e], 1); return L[:, [1, 0, 2]] * V(1, -1, 1) if dik else L

def kat(L, s):
    """kazağın kumaş katları: tepesi yuvarlak, dibi keskin kıvrımlar. Lastiğin hemen üstünde ve dirsekte sıklaşır."""
    a = np.arctan2(L[:, 1], L[:, 0]); C = np.stack([np.cos(a), np.sin(a), s * 0], 1)
    kay = .010 * gur(C * 1.3 + np.stack([s * 0, s * 0, s * 9], 1), 1.0, 5.5)
    g = lambda en, boy, eg, t: np.abs(gur(np.stack([C[:, 0] * en, C[:, 1] * en, (s + kay + a * eg) * boy], 1), 1.0, t))
    yakin, dirsek = gecis(.175, .118, s), gecis(.20, .29, s) * gecis(.44, .34, s)
    k = .0300 * g(.75, 27, .012, 1.7) * (.62 + .45 * dirsek + .25 * yakin) + .0135 * g(1.2, 62, -.008, 6.1) * (.40 + .8 * yakin + .6 * dirsek)
    return (k - .0055) * gecis(.1165, .130, s)


def kol(L):
    s = L[:, 2]; a, b = np.interp(s, KOL[:, 0], KOL[:, 1]), np.interp(s, KOL[:, 0], KOL[:, 2]); x, y = L[:, 0], L[:, 1]; aci = np.arctan2(y, x)
    ek = kat(L, s)
    ek = ek + gecis(-.004, .010, s) * gecis(.0690, .062, s) * (.0003 * np.cos(aci * 34) + .0006 * gur(np.stack([np.cos(aci) * 3, np.sin(aci) * 3, s * 40], 1), 1.0, 2.0)) + .0009 * gecis(.0620, .0634, s) * gecis(.0700, .0686, s)  # eldivenin fitilli bileği ve baskı dikişli ağzı
    ek = ek + .0004 * np.cos(aci * 44) * gecis(.0735, .077, s) * gecis(.1165, .113, s)  # lastiğin fitilleri
    a, b = a + ek, b + ek
    r = np.sqrt((x / a) ** 2 + (y / b) ** 2); d = (r - 1) * np.minimum(a, b)
    return np.maximum(np.maximum(d, -.012 - s), s - .655)


Y4 = [.0318, .0110, -.0098, -.0296]; BOY4 = [.97, 1.03, .99, .89]
# parmak eklemlerinin (x, z) yerleri. SAP: silindir kavrar; KAPALI: avuca kapanmış yumruk, işaret parmağı tırnak makasını alttan taşır
SAP = [[(.0122 * o, -.0366 * o), (-.0214 * o, -.0290 * o), (-.0300 * o, -.0030 * o)] for o in BOY4]
KAPALI = [[(.0085, -.0405), (-.0190, -.0315), (-.0300, -.0120)], [(.0035, -.0350), (-.0195, -.0150), (-.0165, .0070)], [(.0000, -.0305), (-.0185, -.0080), (-.0135, .0125)], [(.0035, -.0240), (-.0125, -.0050), (-.0085, .0130)]]
bogum = lambda i: (.0350 - .0010 * (i == 0) - .0025 * (i == 3), Y4[i], -.0040 + .0050 * (i == 3) + .0015 * (i == 2) - .0020 * (i == 1))
# başparmağın kök, orta, uç eklemi ve ucu
BASY = [(.0135, .0235, .056), (-.0105, .0445, .034), (-.0275, .0525, .006), (-.0245, .0525, -.0200)]
BAST = [(.0135, .0260, .0560), (.0115, .0500, .0325), (.0035, .0700, .0145), (-.0030, .0682, -.0065)]
YKOL = (0., -math.sin(EGIK), math.cos(EGIK)); YBIL = (.012, -.0110, .078)  # yumrukta kolun yönü, bileğin aşağı yukarı yeri
yumruk_hedef = lambda P4, bas: [[bogum(i)] + [(x, Y4[i], z) for x, z in P4[i]] for i in range(4)] + [bas]
MAKAS = [[(.0235, .034, .131), (.0215, .0305, .086), (.0185, .0190, .060), (.0165, .0165, .036)], [(.0455, .037, .127), (.0425, .0265, .086), (.0390, -.0040, .080), (.0390, -.0200, .100)], [(.0665, .034, .132), (.0650, .0235, .090), (.0640, -.0070, .086), (.0635, -.0180, .109)], [(.0860, .027, .142), (.0850, .0165, .104), (.0835, -.0080, .102), (.0810, -.0150, .122)], [(.012, .021, .168), (-.0160, .0215, .139), (-.0345, .0130, .108), (-.0395, -.0110, .088)]]


def gevsek():
    """aşağı sarkan gevşek el: avuç -y'ye bakar, parmaklar hafif kıvrık, başparmak yanda (-x)"""
    bog = [(-.0300, .002, -.0830), (-.0102, .005, -.0870), (.0098, .003, -.0830), (.0285, -.003, -.0740)]; H = []
    for i, b in enumerate(bog):
        n = [V(*b)]; a = .24 + .07 * i; yan = (-.05, 0, .03, .08)[i]
        for L, art in ((.0430, .0), (.0265, .42 + .06 * i), (.0200, .34)): a += art; n.append(n[-1] + V(math.sin(yan), -math.sin(a) * math.cos(yan), -math.cos(a) * math.cos(yan)) * L * BOY4[i])
        H.append([tuple(q) for q in n])
    return H + [[(-.0180, -.004, -.0260), (-.0400, -.0140, -.0480), (-.0470, -.0230, -.0760), (-.0455, -.0330, -.0980)]]


def basili(Q, d):
    """tırnak makasının kolu (src/el.js tirnak, açık duruş: mil (-.004, .0694, -.1012), eğim -.155): başparmak kolun üstünde durur, değdiği yerde ezilip düzleşir"""
    s = Q[:, 2] + .1012; ust = .07375 - .1563 * s; y = Q[:, 1]
    k = np.maximum(np.maximum(y - ust, ust - .012 - y), np.maximum(np.abs(Q[:, 0] + .004) - .0116, s - .1102))  # kolun kendisi, altı biraz kalın
    return -smin(-d, k, .0016)


def yap(m, hedef, bilek, aci, lo, hi, ucgen, wf=None, wt=None, ek=None, dik=False, **o):
    """wf, wt: makasla birlikte dönen parmakların ve başparmağın ağırlığı (açık duruş bilgisinden)"""
    ek_ = ek or (lambda Q, d: d); yon = (0., -math.sin(aci), math.cos(aci)); E = Poz(hedef, bilek, yon, **o); c = tuple(float(q) for q in E.bilek); yol = lambda Q: cerceve(Q, c, aci, dik)
    print('EL ' + m.ad + ' BILEK', [round(q, 4) for q in c], 'yön', [round(q, 4) for q in yon])
    def F(Q):
        L = yol(Q); return smin(ek_(Q, smax(E(Q), L[:, 2] - .040, .006)), kol(L), .004)
    def boya(P, N):
        Q = OYUN(P); NQ = OYUN(N); L = yol(Q); s = L[:, 2]; kd = np.where(s > .1165, np.clip(.5 + kat(L, s) / .018, 0, 1), .5); e = .0026; cuk = (F(Q) - F(Q - NQ * e) - e) / e; kd = np.where(s < .02, np.clip(.5 - cuk * 1.6, 0, 1), kd)
        el = s < .03; B = E.bak(Q[el]); sifir = np.zeros(len(Q)); al, boy, bur, asi, f, t = (sifir.copy() for _ in range(6)); al[:] = 1.
        al[el] = np.minimum(.5 + np.minimum(B['yan'] * .012 - .0022 * B['parmak'] + .0008, B['uc'] - .0045) / .03, 1); boy[el] = B['boy']; bur[el] = np.where(al[el] > .5, B['cz'], B['ek'] * gecis(-.05, -.35, B['yan'])); asi[el] = np.maximum(gecis(.022, .004, B['uc']), .6 * gecis(-.5, -.95, B['yan'])) * gecis(.01, -.02, s[el])
        if wf: f[el] = wf(B) * gecis(.0, -.03, s[el])
        if wt: t[el] = wt(B) * gecis(.0, -.03, s[el])
        return np.stack([np.clip(asi, 0, 1), np.clip(bur, 0, 1), np.clip(boy / .22, 0, 1)], 1), np.clip(f, 0, 1), kd, np.clip(np.maximum(al, .5 + (s + .004) / .03), 0, 1), np.clip(t, 0, 1)
    yont(m, lambda P: F(OYUN(P)), (lo[0], -hi[2], lo[1]), (hi[0], -lo[2], hi[1]), .0016, ucgen, boya, False)


@model('el')
def el_yumruk(m): yap(m, yumruk_hedef(SAP, BASY), YBIL, EGIK, (-.060, -.360, -.065), (.100, .085, .770), 21000, sap=.021)


@model('el')
def el_tirnak(m): yap(m, yumruk_hedef(KAPALI, BAST), YBIL, EGIK, (-.060, -.360, -.065), (.100, .125, .770), 22000, wt=lambda B: gecis(.055, .085, B['boy']) * gecis(.3, .7, B['bas']), ek=basili)


@model('el')
def el_makas(m): yap(m, MAKAS, (.040, .029, .215), 0, (-.065, -.055, .000), (.130, .115, .900), 22000, wf=lambda B: gecis(.060, .105, B['boy']) * (1 - gecis(.3, .7, B['bas'])), wt=lambda B: gecis(.040, .080, B['boy']) * gecis(.3, .7, B['bas']), dik=True)


@model('el')
def el_acik(m): yap(m, gevsek(), (0, 0, .010), 0, (-.085, -.100, -.22), (.085, .075, .12), 9000, dik=True, orta=True)