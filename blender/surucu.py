# Traktörün ve biçerdöverin sürücüsü (3. şahıs kamerada görünür). İleri = +Y, zemin z = 0; ölçüler aracın kendi uzayındadır.
# Gövde, bacaklar ve baş burada; kollar eldeki eldiven modelidir (el.py), oyunda OMUZ noktasına uzanır (src/modeller.js SURUCU).
from araclar import *
import numpy as np
import sdf as S

A = lambda *c: np.array(c, dtype=np.float32)
TEN, PANT, BOT, TABAN, SAC, GOZLUK, KEMER, KULAK, SUNGER = A(.80, .585, .46), A(.135, .155, .215), A(.36, .235, .135), A(.09, .085, .08), A(.13, .095, .07), A(.03, .03, .035), A(.11, .085, .065), A(.92, .92, .90), A(.06, .06, .065)


def surucu(m, kalca, egim, diz, bilek):
    """kalca: (y, z); egim: gövdenin öne yatması (derece); diz, bilek: sağ bacağın noktaları (sol aynalanır), bilek tabanın üstündedir"""
    hy, hz = kalca; e, k = math.sin(math.radians(egim)), math.cos(math.radians(egim))
    yerel = lambda P: np.stack([P[:, 0], (P[:, 1] - hy) * k - (P[:, 2] - hz) * e, (P[:, 2] - hz) * k + (P[:, 1] - hy) * e], 1)
    D, B = A(*diz), A(*bilek); H = A(.088, hy + .01, hz)

    def govde(P):
        L = yerel(P); M = S.ayna(L); g = S.elips(L, (0, .0, .03), (.168, .128, .115)); g = S.smin(g, S.elips(L, (0, .018, .17), (.152, .122, .15)), .06); g = S.smin(g, S.elips(L, (0, .006, .345), (.176, .122, .165)), .07)
        g = S.smin(g, S.elips(M, (.075, .070, .375), (.080, .055, .070)), .05); g = S.smin(g, S.kapsul(M, (.02, -.012, .505), (.150, -.006, .462), .050, .046), .05); g = S.smin(g, S.kapsul(M, (.150, -.004, .445), (.205, .012, .425), .064, .064), .05); g = S.smin(g, S.kapsul(M, (.205, .012, .425), (.212, .110, .385), .064, .066), .035)
        kv = S.gur(L * A(1, 1, 1.9) + .02 * S.gur(L, 9)[:, None], 13, 2.2); alt = S.gecis(.30, .06, L[:, 2]); g = g - .010 * np.maximum(np.abs(kv) - .04, 0) * (1 + 1.6 * alt) - .0035 * S.gur(L, 26, 5) * (1 + alt) # forma: belde toplanan bol kumaş
        return S.smin(g, S.elips(L, (0, .012, .075), (.187, .150, .050)), .03)

    def bacak(P):
        M = S.ayna(P); d = S.kapsul(M, H, D, .094, .070); d = S.smin(d, S.kapsul(M, D, B + A(0, 0, .02), .066, .054), .035); d = S.smin(d, S.elips(M, D + A(0, .008, .008), (.066, .066, .066)), .03); d = S.smin(d, S.elips(P, (0, hy - .015, hz + .005), (.170, .135, .095)), .05)
        u = np.linalg.norm(M - D, axis=1); kv = np.abs(S.gur(M * A(1.2, .8, 1.5), 17, 7.1)); return d - .013 * np.maximum(kv - .05, 0) * (S.gecis(.22, .04, u) + .35) - .003 * S.gur(M, 34, 3) + .004 * S.gecis(.02, .0, np.abs(M[:, 2] - B[2] - .035))

    def bot(P):
        M = S.ayna(P); t = B[2] - .095; d = S.kapsul(M, B + A(0, 0, .045), B + A(0, -.004, -.03), .056, .050); d = S.smin(d, S.kapsul(M, (B[0], B[1] - .022, t + .042), (B[0] + .012, B[1] + .150, t + .038), .044, .042), .03); d = S.smin(d, S.elips(M, (B[0] + .013, B[1] + .165, t + .036), (.047, .058, .042)), .02)
        tb = S.kapsul(M * A(1, 1, 3), A(B[0], B[1] - .030, (t + .010) * 3), A(B[0] + .013, B[1] + .172, (t + .010) * 3), .052, .056) / 2.2; d = np.minimum(d, tb); return S.smax(d, t - M[:, 2], .004) - .002 * (np.abs(M[:, 2] - t - .024) < .003)

    kemer = lambda P: np.maximum(np.abs(S.elips(yerel(P), (0, .005, .02), (.178, .140, .16))) - .004, np.abs(yerel(P)[:, 2] - .030) - .019)

    def boya(P, N):
        L = yerel(P); d = np.stack([govde(P), bacak(P), bot(P)], 1); w = np.argmin(d, 1); n = S.fbm(P, 30, 3); z, x = L[:, 2], np.abs(L[:, 0]); bant = ((z > .285) & (z < .315)) | ((z > .335) & (z < .365)); yaka = (x < .085) & (z > .50)
        t = np.where(w == 0, np.where(bant | yaka, 1., .5), 0.); al = B[2] - .095; bt = np.where(P[:, 2:3] < al + .026, TABAN, BOT * (1 + .5 * n[:, None])); bt = np.where(((P[:, 2] > al + .10) & (np.abs(np.sin(P[:, 2] * 260)) > .75) & (P[:, 1] > B[1] + .02))[:, None], A(.62, .52, .34), bt)
        r = np.where((w == 0)[:, None], A(.96, .96, .96) * (1 + .18 * n[:, None]), np.where((w == 1)[:, None], PANT * (1 + .5 * n[:, None]), bt)); yipran = S.gecis(.10, .02, np.linalg.norm(S.ayna(P) - D - A(0, .03, .05), axis=1)); r = np.where((w == 1)[:, None], r * (1 + .55 * yipran[:, None]), r)
        return r, 0, np.where(w == 2, .62, .95), 0, t
    f = lambda P: np.minimum(np.minimum(govde(P), bacak(P)), bot(P)); en = max(.30, B[0] + .09)
    S.yont(m, f, (-en, hy - .22, B[2] - .11), (en, max(D[1], B[1] + .24) + .10, hz + .60), .0065, 9500, boya)

    # ---- baş: şapka, gözlük, kulaklık
    def parca(P):
        L = yerel(P); M = S.ayna(L); y, z = L[:, 1], L[:, 2]
        yuz = S.elips(L, (0, .022, .712), (.0745, .096, .092)); yuz = S.smin(yuz, S.elips(L, (0, .060, .655), (.055, .060, .070)), .035); yuz = S.smin(yuz, S.elips(L, (0, .092, .606), (.026, .024, .020)), .025); yuz = S.smin(yuz, S.kapsul(M, (.052, .020, .650), (.022, .088, .608), .018, .016), .025)
        yuz = S.smin(yuz, S.elips(M, (.040, .088, .668), (.022, .022, .020)), .018); yuz = S.smin(yuz, S.kapsul(M, (.008, .117, .722), (.040, .106, .727), .010, .009), .012); yuz = S.smin(yuz, S.kapsul(L, (0, .117, .712), (0, .137, .674), .0075, .0115), .012); yuz = S.smin(yuz, S.elips(M, (.0105, .128, .669), (.0075, .009, .0065)), .006)
        yuz = S.smin(yuz, S.elips(L, (0, .114, .6435), (.021, .0095, .0055)), .005); yuz = S.smin(yuz, S.elips(L, (0, .111, .6335), (.018, .0095, .0060)), .005); yuz = yuz + .0022 * np.exp(-((z - .6385) / .0016) ** 2) * S.gecis(.024, .018, M[:, 0]) * (y > .09); yuz = yuz + .003 * np.exp(-((z - .619) / .005) ** 2) * S.gecis(.02, .01, M[:, 0]) * (y > .08)
        boyun = S.kapsul(L, (0, -.004, .47), (0, .020, .62), .058, .053); yuz = S.smin(yuz, boyun, .02); kul = np.minimum(S.elips(M, (.076, .016, .690), (.010, .019, .030)), 9); yuz = S.smin(yuz, kul, .008)
        sac = np.maximum(S.elips(L, (0, .012, .710), (.0795, .096, .098)) - .0018 * np.sin(M[:, 0] * 900 + z * 120), np.maximum(y - .030 + .9 * (M[:, 0] < .06) * 0, .640 - z + .3 * np.maximum(y, 0)))
        sin = z - .744 - .10 * (y - .02); kup = np.maximum(S.elips(L, (0, .016, .728), (.0850, .1060, .096)), -sin); sip = L.copy(); sip[:, 2] = (z - .752 + .06 * (y - .10) + 5.2 * L[:, 0] ** 2) * 3.0; spr = np.maximum(S.elips(sip, (0, .118, 0), (.078, .090, .014)) * .55, .070 - y); dug = S.elips(L, (0, .014, .826), (.009, .009, .006)); sapka = np.minimum(S.smin(kup, spr, .006), dug); sapka = sapka + .0010 * (np.abs(np.sin(np.arctan2(L[:, 0], y - .016) * 3)) < .05) * (sin > .01)
        gz = S.elips(M, (.033, .1125, .7010), (.0270, .0125, .0185)); gz = np.minimum(gz, S.kapsul(L, (-.010, .130, .705), (.010, .130, .705), .0032, .0032)); gz = np.minimum(gz, S.kapsul(M, (.056, .108, .708), (.080, .012, .706), .0030, .0030))
        kl = S.elips(M, (.0900, .016, .690), (.0230, .0345, .0430)); sung = S.elips(M, (.0800, .016, .690), (.0130, .0370, .0460)); r = np.sqrt(L[:, 0] ** 2 + ((z - .700) * .84) ** 2); bnt = np.maximum(np.maximum(np.abs(r - .1030) - .0042, np.abs(y - .012) - .0110), .715 - z)
        return [yuz, sac, sapka, gz, kl, sung, bnt]

    def boyaB(P, N):
        d = np.stack(parca(P), 1); w = np.argmin(d, 1); L = yerel(P); M = S.ayna(L); n = S.fbm(L, 40, 3); y, z = L[:, 1], L[:, 2]
        kiz = np.maximum(np.exp(-(np.linalg.norm(M - A(.040, .098, .665), axis=1) / .024) ** 2), .8 * np.exp(-(np.linalg.norm(L - A(0, .145, .674), axis=1) / .016) ** 2)); ten = TEN * (1 + .10 * n[:, None]); ten = ten * (1 - kiz[:, None] * A(.0, .16, .17)); dud = S.gecis(.0085, .005, np.abs(z - .6385)) * S.gecis(.023, .017, M[:, 0]) * (y > .10); ten = ten * (1 - dud[:, None] * A(.10, .34, .30))
        sakal = S.gecis(.660, .640, z) * S.gecis(.575, .60, z) * (y > .03) * (1 - dud) * .20 * (1 + 2 * S.gur(L, 160)); ten = ten * (1 - np.clip(sakal, 0, .5)[:, None]); kas = np.exp(-((z - .7265 + .12 * np.abs(M[:, 0] - .03)) / .0042) ** 2) * (M[:, 0] > .012) * (M[:, 0] < .052) * (y > .09); ten = ten * (1 - .75 * kas[:, None])
        r = np.zeros((len(P), 3), dtype=np.float32); tk = np.zeros(len(P)); pr = np.full(len(P), .6); mt = np.zeros(len(P))
        for i, (c, p, t, me) in enumerate(((None, .56, 0, 0), (SAC, .8, 0, 0), (A(.96, .96, .96), .93, .5, 0), (GOZLUK, .10, 0, 0), (KULAK * 1.0, .38, 1., 0), (SUNGER, .7, 0, 0), (SUNGER, .45, 0, 0))):
            q = w == i; r[q] = ten[q] if c is None else c * (1 + .12 * n[q][:, None]); pr[q] = p; tk[q] = t; mt[q] = me
        sip = (w == 2) & (y > .112); tk[sip] = 1.; return r, mt, pr, 0, tk
    fb = lambda P: np.min(np.stack(parca(P), 1), 1); T = Vector((0, hy + .72 * e, hz + .72 * k))
    S.yont(m, fb, (-.14, T.y - .17, hz + .48 * k), (.14, T.y + .27, hz + .86), .0030, 9000, boyaB)


@model('surucu')
def surucu_traktor(m): surucu(m, (-.36, .945), -6, (.225, .035, .985), (.315, .095, .525))


@model('surucu')
def surucu_bicer(m): surucu(m, (.27, 2.165), 6, (.205, .690, 2.155), (.215, .870, 1.600))
