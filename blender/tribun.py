# Tribün parçaları. X: tribün boyunca, +Y: sahadan dışarı, Z: yukarı. Metre.
from araclar import *


def kabuk(m, en, boy, yer, egim, kavis, kal, mat, nu=6, nv=5):
    """koltuk kabuğu: kenarları öne (-Y) kıvrık, üst köşeleri yuvarlak levha"""
    bm = bmesh.new(); yuz = [[], []]
    for i in range(nu + 1):
        u = i / nu * 2 - 1
        for k in (0, 1):
            yuz[k].append([])
        for j in range(nv + 1):
            v = j / nv
            w = en / 2 * (1 - .22 * max(0, (v - .72) / .28) ** 2 - .10 * (1 - v) ** 3)
            z = v * boy * (1 - .07 * abs(u) ** 3 * (1 if v > .8 else 0)); y = -kavis * u * u - .35 * kavis * math.sin(v * math.pi)
            for k in (0, 1):
                yuz[k][-1].append(bm.verts.new((u * w, y + (k - .5) * kal, z)))
    a, b = yuz
    for i in range(nu):
        for j in range(nv):
            bm.faces.new((a[i][j], a[i + 1][j], a[i + 1][j + 1], a[i][j + 1])); bm.faces.new((b[i][j], b[i][j + 1], b[i + 1][j + 1], b[i + 1][j]))
    cev = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    for p, q in zip(cev, cev[1:] + cev[:1]):
        bm.faces.new((a[p[0]][p[1]], b[p[0]][p[1]], b[q[0]][q[1]], a[q[0]][q[1]]))
    donustur(bm, yer, (egim, 0, 0)); m.ekle(bm, mat, yumusak=50)


@model('tribun')
def koltuk(m):  # kalkık stadyum koltuğu
    kabuk(m, .45, .40, (0, .10, .40), -13, .045, .026, 'ton'); kabuk(m, .41, .37, (0, -.02, .37), -7, .03, .03, 'ton', 4, 4)
    m.kutu((.36, .035, .05), (0, .08, .40), mat='koyu')
    for x in (-.13, .13):
        m.kutu((.03, .05, .40), (x, .10, .20), mat='koyu')


def cikis(m, yuk, der):  # tribün çıkış ağzı: zemin y=0'daki sıranın hizası, kapı y=der'de
    k = 1.2
    m.kutu((2 * k, der, .12), (0, der / 2, -.05), mat='beton2')
    for s in (-1, 1):
        m.levha([(0, -.4), (der, -.4), (der, yuk + .95), (der - .5, yuk + .95), (0, .95)], .16, 'beton', (s * (k + .02), 0, 0), pah=.02, duzlem='yz')
        for t in (0, .33, .66, 1):
            y = .1 + (der - .2) * t; z = .95 + (yuk) * min(1, y / (der - .5)); m.kutu((.045, .045, .42), (s * (k + .02), y, z + .19), mat='celik')
        for h in (.22, .40):
            m.boru([(s * (k + .02), .08, .97 + h), (s * (k + .02), der - .5, .97 + yuk + h), (s * (k + .02), der, .97 + yuk + h)], .024, 'celik', 6)
        m.kutu((.42, .22, 2.12), (s * (k - .19), der + .02, 1.02), mat='beton', pah=.015)
    m.kutu((2 * k, .22, yuk + .95 - 2.05), (0, der + .02, (yuk + .95 + 2.05) / 2), mat='beton', pah=.015)
    m.boru([(-k, der, .97 + yuk + .4), (k, der, .97 + yuk + .4)], .024, 'celik', 6)
    # koridor
    for s in (-1, 1): m.kutu((.06, 3.2, 2.1), (s * .82, der + 1.7, 1.02), mat='beton2')
    m.kutu((1.7, 3.2, .06), (0, der + 1.7, 2.08), mat='beton2'); m.kutu((1.7, 3.2, .06), (0, der + 1.7, 0), mat='beton2'); m.kutu((1.7, .05, 2.1), (0, der + 3.25, 1.0), mat='karanlik')
    m.kutu((.14, 1.5, .04), (0, der + 1.4, 2.03), mat='isikS')
    # tabela
    m.kutu((1.1, .05, .26), (0, der - .11, 2.28), mat='takimB', pah=.01); m.kutu((.30, .03, .15), (-.33, der - .145, 2.28), mat='isikY'); m.kutu((.46, .02, .07), (.16, der - .14, 2.28), mat='beyaz')
    m.kutu((.30, .10, .42), (k - .02 - .12, der - .14, 1.35), mat='kirmizi', pah=.012)  # yangın dolabı


@model('tribun')
def cikis1(m): cikis(m, 1.76, 3.4)


@model('tribun')
def cikis2(m): cikis(m, 2.4, 3.28)


@model('tribun')
def tunel(m):  # oyuncu tüneli; y=0 tribün duvarı, körük sahaya (-Y) uzar
    d = 4.85
    m.kutu((4.4, d + 3.4, .05), (0, (d - 3.4) / 2, .02), mat='lastik')
    for x in (-1.45, 1.45): m.kutu((.07, d + 3.3, .02), (x, (d - 3.4) / 2, .05), mat='takimA')
    for s in (-1, 1):
        m.levha([(0, 0), (d, 0), (d, 4.45), (.6, 2.25), (0, 2.25)], .2, 'beton', (s * 2.2, 0, 0), pah=.02, duzlem='yz')
        m.boru([(s * 2.2, .1, 2.65), (s * 2.2, .7, 2.65), (s * 2.2, d, 4.85)], .028, 'celik', 6)
        for y in (.1, 1.2, 2.4, 3.6, 4.75): m.kutu((.045, .045, .42), (s * 2.2, y, 2.25 + max(0, y - .6) * .518 + .2), mat='celik')
        m.kutu((.55, .25, 2.7), (s * 1.95, d + .02, 1.35), mat='takimB', pah=.02)
    m.kutu((4.4, .25, 1.85), (0, d + .02, 3.55), mat='takimB', pah=.02); m.kutu((3.2, .06, .5), (0, d - .13, 3.5), mat='takimA', pah=.02); m.kutu((2.4, .03, .12), (0, d - .17, 3.5), mat='beyaz')
    for s in (-1, 1):
        m.kutu((.08, 4, 2.7), (s * 1.68, d + 2, 1.35), mat='beyaz')
        for z, a in ((1.0, 'takimB'), (1.22, 'takimA')): m.kutu((.03, 4, .16), (s * 1.63, d + 2, z), mat=a)
    m.kutu((3.4, 4, .08), (0, d + 2, 2.68), mat='beyaz'); m.kutu((3.4, .08, 2.7), (0, d + 4, 1.35), mat='koyu')
    for y in (.6, 1.7, 2.8): m.kutu((1.6, .14, .04), (0, d + y, 2.62), mat='isikS')
    for x in (-.55, .55): m.kutu((1.0, .06, 2.2), (x, d + 3.94, 1.1), mat='celik2', pah=.02); m.kutu((.05, .1, .4), (x * .25, d + 3.88, 1.1), mat='krom')
    # körüklü tente
    def yay(y, en=1.75, h=2.62, r=.7, n=4):
        p = [(-en, y, 0)] + [(-en + r - r * math.cos(a), y, h - r + r * math.sin(a)) for a in [math.pi / 2 * i / n for i in range(n + 1)]]
        return p + [(-x, yy, z) for x, yy, z in reversed(p)]
    yy = [-.12, -.92, -1.72, -2.52, -3.32]
    for y in yy: m.boru(yay(y), .045, 'celik', 6)
    for i, (a, b) in enumerate(zip(yy, yy[1:])):
        N = 6; bm = bmesh.new(); hal = []
        for k in range(N + 1):
            t = k / N; s = .10 * math.sin(math.pi * t); hal.append([bm.verts.new(v) for v in yay(a + (b - a) * t, 1.77 - s, 2.64 - s, .7 - s * .4)])
        for p, q in zip(hal, hal[1:]):
            for j in range(len(p) - 1): bm.faces.new((p[j], p[j + 1], q[j + 1], q[j]))
        m.ekle(bm, 'takimA' if i % 2 else 'takimB', yumusak=60, cift=True)


@model('tribun')
def loca(m):  # cam cepheli loca: balkon y=0..2.1, cam y=2.15
    m.kutu((4.5, .10, .30), (0, 2.15, .10), mat='koyu')
    for x in (-2.25, -.75, .75): m.kutu((.09, .14, 2.4), (x, 2.15, 1.2), mat='koyu')
    m.kutu((4.5, .12, .10), (0, 2.15, 2.05), mat='koyu'); m.kutu((4.5, .3, .22), (0, 2.05, 2.42), mat='celik2'); m.kutu((2.6, .08, .03), (0, 1.86, 2.33), mat='isikS')
    m.levha([(.1, 0), (2.1, 0), (2.1, 1.7), (1.5, 1.7), (.1, 1.0)], .07, 'beyaz', (-2.25, 0, 0), pah=.015, duzlem='yz')
    m.kutu((.8, .05, .42), (-1.75, 2.08, 1.55), mat='takimB', pah=.01); m.kutu((.3, .02, .2), (-1.75, 2.04, 1.55), mat='takimA')
    m.kutu((4.4, 1.1, .22), (0, 1.55, .11), mat='beton2')


@model('tribun')
def locakoltuk(m):  # locanın balkon koltukları (telefonda çizilmez)
    for r, (y, z) in enumerate(((.62, 0), (1.42, .22))):
        for i in range(6):
            x = -1.85 + i * .68 + (.12 if r else 0); mat = 'takimB'
            m.kutu((.50, .46, .13), (x, y, z + .43), (-4, 0, 0), mat, .03); m.kutu((.50, .12, .55), (x, y + .27, z + .72), (-14, 0, 0), mat, .035, ust=(.8, .8)); m.kutu((.40, .02, .07), (x, y + .235, z + .90), (-14, 0, 0), 'takimA')
            m.kutu((.10, .20, .36), (x, y + .05, z + .18), mat='koyu')
            for s in (-1, 1): m.kutu((.06, .42, .05), (x + s * .29, y, z + .62), mat='koyu')


@model('tribun')
def makas(m):  # çatı makası: üç kirişli uzay kafes. y: tribün duvarından uzaklık, z: gerçek yükseklik
    T = lambda o: 23.25 + (o - 10) * 5 / 21
    B = lambda o: T(o) - (.35 + 2.7 * min(1, (o - 10) / 18) ** .85)
    N = 9; ust = [10 + 21 * i / N for i in range(N + 1)]; alt = [10.4] + [(a + b) / 2 for a, b in zip(ust, ust[1:])][1:] + [30.6]
    for s in (-1, 1): m.boru([(s * .85, o, T(o)) for o in (10, 20.5, 31)], .085, 'beyaz', 6)
    m.boru([(0, o, B(o)) for o in alt], .11, 'beyaz', 6)
    for i, o in enumerate(ust):
        m.boru([(-.85, o, T(o)), (.85, o, T(o))], .05, 'beyaz', 4)
        for k in (i - 1, i):
            if 0 <= k < len(alt):
                for s in (-1, 1): m.boru([(s * .85, o, T(o)), (0, alt[k], B(alt[k]))], .05, 'beyaz', 4)
    # ayaklar
    c = 28.7
    m.boru([(0, c, 21.6), (0, c, 23.2)], .20, 'celik2', 8); m.kutu((.9, .9, .12), (0, c, 21.66), mat='koyu', pah=.02)
    for o in (25.9, 30.4): m.boru([(0, c, 23.0), (0, o, B(o))], .13, 'celik2', 7)
    for s in (-1, 1): m.boru([(0, c, 23.1), (s * .85, 28.6, T(28.6))], .08, 'celik2', 6)
    m.silindir(.3, .5, (0, c, 23.1), (90, 0, 0), 'koyu', 10)
    m.boru([(0, 31, T(31)), (0, 31.8, 19)], .09, 'celik2', 6); m.kutu((2.0, .3, .5), (0, 9.95, 23.15), mat='celik', pah=.03)


@model('tribun')
def isikkume(m):  # çatı ucundaki projektör sırası; saha -Y ve aşağıda
    m.boru([(-1.9, 0, .55), (1.9, 0, .55)], .06, 'celik', 6); m.boru([(-1.9, 0, -.55), (1.9, 0, -.55)], .06, 'celik', 6)
    for x in (-1.9, 0, 1.9): m.boru([(x, 0, -.6), (x, 0, 1.2)], .05, 'celik', 6)
    for i in range(4):
        for z in (.55, -.35):
            x = -1.42 + i * .95; m.kutu((.78, .30, .62), (x, -.28, z), (42, 0, 0), 'koyu', .03, arka=(.7, .7)); m.kutu((.68, .03, .52), (x, -.42, z - .13), (42, 0, 0), 'isik')
            for k in range(3): m.kutu((.60, .10, .02), (x, -.13 + .03 * k, z + .12 + .09 * k), (42, 0, 0), 'celik2')
            m.kutu((.05, .3, .05), (x, -.1, z), mat='celik')


@model('tribun')
def hoparlor(m):
    for i in range(7):
        a = 6 * i - 4; z = -i * .40; y = -.022 * i * i
        m.kutu((1.15, .55, .37), (0, y * -1, z), (a, 0, 0), 'koyu', .03, arka=(.75, .8)); m.kutu((1.02, .02, .29), (0, -y - .285, z - .02 - .003 * a), (a, 0, 0), 'siyah'); m.kutu((.04, .025, .29), (0, -y - .29, z - .02), (a, 0, 0), 'celik2')
    m.kutu((1.1, .5, .08), (0, 0, .28), mat='celik'); m.boru([(-.4, 0, .3), (0, 0, 1.4)], .02, 'celik', 4); m.boru([(.4, 0, .3), (0, 0, 1.4)], .02, 'celik', 4)


@model('tribun')
def skor(m):  # skorbord çerçevesi; ekran düzlemi 20 × 7,8, y=0'da, ortası başlangıç noktası
    w, h = 10.0, 3.9
    m.kutu((20.9, 1.0, 8.6), (0, .62, 0), mat='koyu', pah=.08)
    for z in (h + .22, -h - .22): m.kutu((20.9, .5, .42), (0, .0, z), mat='celik2', pah=.05)
    for x in (w + .22, -w - .22): m.kutu((.42, .5, 8.2), (x, .0, 0), mat='celik2', pah=.05)
    m.kutu((19.6, .06, .10), (0, -.26, h + .22), mat='takimA'); m.kutu((19.6, .06, .10), (0, -.26, -h - .22), mat='takimB')
    for s in (-1, 1):  # yan hoparlör ve reklam sütunları
        m.kutu((1.7, .7, 7.6), (s * 11.6, .3, 0), mat='takimB', pah=.06); m.kutu((1.3, .06, 5.0), (s * 11.6, -.08, .9), mat='siyah')
        for i in range(9): m.kutu((1.25, .04, .05), (s * 11.6, -.12, -1.3 + i * .55), mat='celik2')
        m.kutu((1.2, .05, 1.2), (s * 11.6, -.08, -2.6), mat='takimA', pah=.03)
    # alt kedi yolu
    m.kutu((22, 1.0, .08), (0, .1, -4.75), mat='celik2')
    for z in (-4.2, -3.75 - .6): m.boru([(-11, -.42, z), (11, -.42, z)], .03, 'celik', 6)
    for i in range(12): m.kutu((.05, .05, .62), (-11 + i * 2, -.42, -4.45), mat='celik')
    # askı kafesleri
    for x in (-8, -2.7, 2.7, 8):
        for s in (-.35, .35): m.boru([(x + s, .6, 4.2), (x + s, .6, 5.0)], .07, 'celik', 6)
        m.boru([(x - .35, .6, 4.3), (x + .35, .6, 4.9)], .04, 'celik', 4); m.boru([(x, .9, 4.2), (x, 6.5, 5.2)], .07, 'celik', 6)
    for x in (-9.6, 9.6): m.kutu((.2, .3, .2), (x, -.1, 4.6), mat='isikK')


@model('tribun')
def direk(m):  # köşe ışık direği; tribünün üstünden görünen kısmı ayrıntılı
    Zt = [0, 12, 20, 23, 26, 29, 32, 34.5]; w = lambda z: 1.7 - z / 34.5 * .95
    for sx in (-1, 1):
        for sy in (-1, 1): m.boru([(sx * w(z), sy * w(z), z) for z in (0, 34.5)], .13, 'celik', 6)
    for a, b in zip(Zt, Zt[1:]):
        for k in range(4):
            c = lambda q, z: [(-1, -1), (1, -1), (1, 1), (-1, 1)][q % 4][0] * w(z),
            K = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; p, q = K[k], K[(k + 1) % 4]; P = lambda v, z: (v[0] * w(z), v[1] * w(z), z)
            m.boru([P(p, a), P(q, b)], .05, 'celik', 4); m.boru([P(q, a), P(p, b)], .05, 'celik', 4); m.boru([P(p, b), P(q, b)], .05, 'celik', 4)
    m.kutu((9.4, 1.5, .10), (0, .4, 33.2), mat='celik2')
    for z in (33.7, 34.2): m.boru([(-4.7, 1.1, z), (4.7, 1.1, z)], .03, 'celik', 5)
    for i in range(6): m.kutu((9.2, .12, .10), (0, -.25 + i * .17, 33.7 + i * .96), mat='celik2')
    for x in (-4.5, -1.5, 1.5, 4.5): m.boru([(x, -.1, 33.3), (x, .95, 38.8)], .08, 'celik2', 6); m.boru([(x, .95, 38.8), (x * .4, 1.6, 33.3)], .06, 'celik2', 5)
    for i in range(7):
        for j in range(5):
            x = -3.96 + i * 1.32; z = 33.95 + j * .98; y = -.38 + j * .17
            m.torna([(0, .34), (.20, .32), (.42, .02), (.46, 0), (.46, -.05), (0, -.05)], 10, ['koyu', 'isik'], (x, y, z), (24, 0, 0), matfn=lambda c, n: 'isik' if n.y < -.5 else 'koyu')
    m.boru([(0, 1, 38.8), (0, 1, 41.5)], .035, 'celik', 5); m.kutu((.22, .22, .3), (0, 1, 41.5), mat='isikK')


@model('tribun')
def kamera(m):  # yayın kamerası; -Y'ye bakar
    for a in (30, 150, 270): m.boru([(0, 0, 1.05), (.48 * math.cos(math.radians(a)), .48 * math.sin(math.radians(a)), .04)], .025, 'koyu', 6); m.boru([(.24 * math.cos(math.radians(a)), .24 * math.sin(math.radians(a)), .54), (0, 0, .5)], .014, 'celik2', 5)
    m.silindir(.08, .14, (0, 0, 1.1), (90, 0, 0), 'koyu', 12); m.kutu((.20, .34, .07), (0, 0, 1.2), mat='koyu', pah=.01)
    m.kutu((.22, .46, .30), (0, .06, 1.40), mat='celik2', pah=.025); m.kutu((.26, .62, .28), (0, -.46, 1.41), mat='beyaz', pah=.03); m.kutu((.32, .16, .32), (0, -.82, 1.41), mat='siyah', pah=.02, on=(.75, .75))
    m.silindir(.10, .03, (0, -.91, 1.41), mat='cam', seg=16); m.kutu((.16, .20, .13), (.0, .10, 1.63), mat='koyu', pah=.015); m.kutu((.13, .02, .09), (0, .21, 1.63), (12, 0, 0), 'isikS')
    for s in (-1, 1): m.boru([(s * .06, .1, 1.2), (s * .20, .42, 1.12), (s * .22, .58, 1.18)], .012, 'koyu', 6); m.boru([(s * .22, .56, 1.17), (s * .22, .68, 1.20)], .02, 'lastik', 7)
    m.kutu((.05, .05, .04), (0, -.6, 1.57), mat='isikK'); m.boru([(0, .28, 1.35), (.12, .5, .9), (.3, .55, .1), (.8, .9, .03), (1.4, .8, .03)], .012, 'siyah', 5)
