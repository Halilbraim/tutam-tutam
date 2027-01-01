# Karakterin ayakkabıları: iş botu ve spor ayakkabı. Sıfırı bilektir, ileri = +Y. Beden, baş, saç ve giysiler insan.py'dedir (MakeHuman).
# Köşe kanalları: renk = kumaşın açığı koyusu; dördüncü malzeme kanalı 1 = ana renk, .5 = ikinci renk, .25 = ten, 0 = rengin kendisi (oyunda seçilir); ışıma kanalı kumaşın türü: 0 düz, .2 örgü, .4 lastik, .6 dokuma, .8 deri, 1 yansıtıcı bant
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
DUZ, ORGU, PENYE, LASTIK, DOKUMA, DERI, BANT = 0, .2, .33, .4, .6, .8, 1.
for _a, _m in dict(kiBag=((.16, .155, .15), 0, .8, 0, 0)).items(): MALZEME[_a] = _m


def kirisik(P, c, eks, s, g, r):
    """eklemde toplanan kumaş: eklemin çevresinde, eksene dik, dalgalı kıvrımlar"""
    Q = P - A(*c); e = A(*eks) / np.linalg.norm(eks); t = Q @ e; u = np.linalg.norm(Q, axis=1); w = np.sin(t * s + 3.4 * S.gur(P, 15, 2.1) + 1.2 * S.gur(P, 34, 5.)); return g * (np.abs(w) ** .7 * np.sign(w)) * S.gecis(r, r * .25, u)


def kumas(tur, slot, p=.92, c=1., g=.16):
    """boya(P, N): açıklı koyulu kumaş. slot: 1 ana renk, .5 ikinci renk, 0 rengin kendisi"""
    return lambda P, N: (np.clip(np.broadcast_to(A(*([c] * 3)) if np.isscalar(c) else A(*c), P.shape) * (.86 + g * S.fbm(P, 30, 3)[:, None] + .06 * S.gur(P, 170)[:, None]), 0, 1), 0, p, tur, slot)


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


@model('kisi')
def kisi_bot_spor(m):
    """alçak bilekli spor ayakkabı: beyaz taban, yanda şerit, bağcık, çorap"""
    m.mafsal = (0, 0, 0); t = -.095
    def f(P):
        d = S.kapsul(P, (0, -.012, -.012), (0, -.016, -.04), .0410, .0420); d = S.smin(d, S.kapsul(P, (0, -.024, t + .040), (.010, .142, t + .030), .0400, .0350), .03); d = S.smin(d, S.elips(P, (.012, .160, t + .030), (.0430, .060, .0330)), .02); d = S.smin(d, S.elips(P, (0, -.036, t + .046), (.0360, .034, .046)), .02)
        return S.smax(S.smax(d - kirisik(P, (0, .060, -.045), (0, .6, -1), 150, .0018, .05), t + .020 - P[:, 2], .003), P[:, 2] - .002 - .25 * np.maximum(-P[:, 1] - .02, 0), .005)
    yan = lambda P: np.maximum(np.abs(np.abs(P[:, 1] - .050 - .55 * (P[:, 2] - t - .05)) - .0135) - .0062, np.maximum(P[:, 2] + .028, .016 - np.abs(P[:, 0] - .005)))
    S.yont(m, f, (-.08, -.10, -.11), (.09, .25, .03), .0036, 4600, lambda P, N: (np.clip(.90 + .10 * S.fbm(P, 30, 3)[:, None] + np.zeros_like(P) - .25 * S.gecis(.032, .022, P[:, 2] - t)[:, None], 0, 1), 0, .50, DERI, 1)); S.yont(m, lambda P: np.maximum(f(P) - .0012, yan(P)), (-.08, -.02, -.10), (.09, .14, -.02), .0026, 1100, kumas(DERI, .5, .5, .95, .04))
    def taban(P): x, y, z = P[:, 0], P[:, 1], P[:, 2]; u = np.maximum(S.kapsul(P * A(1, 1, 0), A(0, -.034, 0), A(.012, .170, 0), .0470, .0490), np.abs(z - t - .0135 - .004 * S.gecis(.12, .22, y)) - .0135); return u + .0030 * ((np.sin(y * 300) > .2) & (z < t + .005)) + .0010 * (np.abs(z - t - .016) < .0012)
    S.yont(m, taban, (-.08, -.10, -.11), (.09, .25, -.055), .0034, 2000, lambda P, N: (np.clip(A(.88, .87, .84) * (1 - .5 * S.gecis(t + .008, t, P[:, 2])[:, None]) + .05 * S.gur(P, 40)[:, None], 0, 1), 0, .6, DUZ, 0)); S.yont(m, lambda P: np.maximum(S.kapsul(P, (0, -.014, -.03), (0, -.010, .075), .0385, .0385) - .0010 * S.gur(P, 40), P[:, 2] - .068), (-.06, -.07, -.06), (.06, .05, .08), .0040, 1100, kumas(LASTIK, 0, .95, (.84, .84, .82), .08))
    P1 = lambda x, y, z: f(A(x, y, z)[None])[0]; ust = lambda x, y: next((z for z in np.arange(.0, -.08, -.0008) if P1(x, y, z) < 0), -.06)
    for i in range(5): y = .040 + .0165 * i; q = [(x, y + (.005 if abs(x - .006) < .01 else 0), ust(x, y) + .0018) for x in (-.018, -.006, .018, .030)]; m.boru(q, .0024, 'kiBag2', 6)


MALZEME['kiBag2'] = ((.90, .89, .86), 0, .8, 0, 0)
