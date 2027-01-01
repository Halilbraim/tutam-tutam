# Tribün parçaları. X: tribün boyunca, +Y: sahadan dışarı, Z: yukarı. Metre.
from araclar import *
from esya import yazi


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


def kabuk2(m, en, boy, yer, egim, kavis, kal, r, kivrim=.035, nu=12, nv=10):
    """yakından görülen kabuk: köşeleri gerçek yuvarlak, üst kenarı arkaya kıvrık, içi hafif çukur"""
    bm = bmesh.new(); A, B = [], []
    for i in range(nu + 1):
        u = math.sin((i / nu - .5) * math.pi) * .5 + (i / nu - .5); A.append([]); B.append([])
        for j in range(nv + 1):
            v = .5 + (math.sin((j / nv - .5) * math.pi) * .5 + (j / nv - .5)) * .5; x, z = u * en / 2, (v - .5) * boy; hx, hz = en / 2 - r, boy / 2 - r
            t = max(abs(x) / (en / 2), abs(z) / (boy / 2)); q = max(0, (t - .55) / .45)  # kenara yaklaştıkça yuvarlak dikdörtgene çek
            if abs(x) > hx and abs(z) > hz:
                dx, dz = abs(x) - hx, abs(z) - hz; l = math.hypot(dx, dz); k = max(dx, dz) / l if l > 0 else 1; x = math.copysign(hx + dx * k, x); z = math.copysign(hz + dz * k, z)
            y = -kavis * (2 * x / en) ** 2 - .30 * kavis * math.sin(v * math.pi) + kivrim * max(0, (v - .82) / .18) ** 2 + .010 * q ** 3; A[-1].append(bm.verts.new((x, y - kal / 2, z + boy / 2))); B[-1].append(bm.verts.new((x, y + kal / 2, z + boy / 2)))
    for i in range(nu):
        for j in range(nv): bm.faces.new((A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1])); bm.faces.new((B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j]))
    c = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    for p, q in zip(c, c[1:] + c[:1]): bm.faces.new((A[p[0]][p[1]], B[p[0]][p[1]], B[q[0]][q[1]], A[q[0]][q[1]]))
    donustur(bm, yer, (egim, 0, 0)); m.ekle(bm, 'ton', yumusak=60)


@model('tribun')
def koltuk_yakin(m):  # ön sıralar için: menteşe, cıvata, takviye çıtaları, sıra numarası
    kabuk2(m, .45, .42, (0, .10, .39), -13, .045, .012, .085); kabuk2(m, .41, .335, (0, -.02, .365), -7, .03, .014, .075, .022)
    for x in (-.10, 0, .10): m.kutu((.008, .007, .20), (x, -.046 + abs(x) * .06, .53), (-7, 0, 0), 'ton', .003)
    m.torna([(0, 0), (.026, 0), (.026, .004), (0, .005)], 18, 'beyaz', (0, .178, .755), (-13, 0, 0)); m.kutu((.022, .004, .008), (0, .170, .757), (-13, 0, 0), 'siyah')
    m.silindir(.016, .40, (0, .055, .395), (0, 0, 90), 'celik2', 14)
    for s in (-1, 1):
        m.torna([(0, 0), (.036, 0), (.038, .006), (.034, .016), (.014, .020), (0, .020)], 18, 'koyu', (s * .196, .055, .395), (0, 0, -90 * s)); m.silindir(.008, .008, (s * .220, .055, .395), (0, 0, 90), 'krom', 6)
        m.kutu((.032, .050, .37), (s * .13, .10, .205), mat='koyu', pah=.006); m.kutu((.075, .11, .010), (s * .13, .10, .008), mat='koyu', pah=.003); m.kutu((.040, .075, .050), (s * .13, .078, .392), mat='koyu', pah=.008)
        for y in (.062, .138): m.silindir(.008, .010, (s * .13 + .026 * s, y, .017), (90, 0, 0), 'krom', 6)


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
    # yan duvarlar: boyalı pano, takım şeritleri, tutamak, armatür, kabartma yazı
    for s in (-1, 1):
        X = s * 2.1; dn = (90, 0, -90 * s); ic = lambda k: X - s * k
        m.kutu((.03, d - .5, 1.98), (ic(.015), d / 2 + .02, 1.11), mat='beyaz', pah=.008); m.kutu((.05, d - .46, .12), (ic(.025), d / 2 + .02, .12), mat='koyu', pah=.008); m.kutu((.045, d - .46, .05), (ic(.022), d / 2 + .02, 2.12), mat='celik2', pah=.008)
        for z, a, h in ((.62, 'takimA', .34), (.83, 'takimB', .06), (.41, 'takimB', .06)): m.kutu((.012, d - .5, h), (ic(.034), d / 2 + .02, z), mat=a)
        for y in (1.62, 3.24): m.kutu((.008, .012, 1.98), (ic(.031), y, 1.11), mat='koyu')
        yazi(m, 'STADIUM', .30, (ic(.036), 2.43, 1.82), dn, 'takimB', .008, .011); yazi(m, 'SNIP', .52, (ic(.036), 2.43, 1.43), dn, 'takimB', .008, .019); yazi(m, 'HER TUTAM SAYILIR', .165, (ic(.043), 2.43, .625), dn, 'beyaz', .003, .005)
        m.boru([(ic(.02), .42, .98), (ic(.10), .48, .98), (ic(.10), d - .42, .98), (ic(.02), d - .36, .98)], .021, 'krom', 12)
        for y in (.75, 1.9, 3.0, 4.1): m.boru([(ic(.02), y, .93), (ic(.075), y, .93), (ic(.10), y, .965)], .009, 'celik', 8); m.silindir(.030, .012, (ic(.036), y, .93), (0, 90, 0), 'celik', 16)
        for y in (.85, 4.0):  # kafesli gemici armatürü
            m.kutu((.03, .15, .27), (ic(.045), y, 1.62), mat='koyu', pah=.012); m.kutu((.06, .10, .21), (ic(.080), y, 1.62), mat='isikS', pah=.028)
            for z in (-.07, 0, .07): m.boru([(ic(.05), y - .068, 1.62 + z), (ic(.115), y - .058, 1.62 + z), (ic(.125), y, 1.62 + z), (ic(.115), y + .058, 1.62 + z), (ic(.05), y + .068, 1.62 + z)], .005, 'celik2', 6)
        for y in (3.2, 4.2): # kalıp izleri ve bağ delikleri (üstteki çıplak beton)
            m.kutu((.006, .014, 1.0 if y > 4 else .55), (ic(.002), y, 2.75 if y > 4 else 2.48), mat='beton2'); m.silindir(.022, .006, (ic(.002), y - .35, 2.40), (0, 90, 0), 'koyu', 14); m.silindir(.022, .006, (ic(.002), y + .30, 2.40), (0, 90, 0), 'koyu', 14)
    for s in (-1, 1):
        m.kutu((.08, 4, 2.7), (s * 1.68, d + 2, 1.35), mat='beyaz')
        for z, a in ((1.0, 'takimB'), (1.22, 'takimA')): m.kutu((.03, 4, .16), (s * 1.63, d + 2, z), mat=a)
    m.kutu((3.4, 4, .08), (0, d + 2, 2.68), mat='beyaz'); m.kutu((3.4, .08, 2.7), (0, d + 4, 1.35), mat='koyu')
    for s in (-1, 1): yazi(m, 'STADIUM SNIP', .28, (s * 1.632, d + 2, 1.72), (90, 0, -90 * s), 'takimB', .006, .010); m.kutu((.04, 4, .11), (s * 1.62, d + 2, .10), mat='koyu', pah=.008)
    for y in (.6, 1.7, 2.8): m.kutu((1.7, .22, .05), (0, d + y, 2.63), mat='celik2', pah=.012); m.kutu((1.6, .14, .04), (0, d + y, 2.61), mat='isikS')
    for x in (-.55, .55): m.kutu((1.0, .06, 2.2), (x, d + 3.94, 1.1), mat='celik2', pah=.02); m.kutu((.05, .1, .4), (x * .25, d + 3.88, 1.1), mat='krom')
    # körüklü tente
    def yay(y, en=1.75, h=2.62, r=.7, n=12):
        p = [(-en, y, 0)] + [(-en + r - r * math.cos(a), y, h - r + r * math.sin(a)) for a in [math.pi / 2 * i / n for i in range(n + 1)]]
        return p + [(-x, yy, z) for x, yy, z in reversed(p)]
    yy = [-.12, -.92, -1.72, -2.52, -3.32]
    for y in yy:
        m.boru(yay(y), .045, 'celik', 12)
        for s in (-1, 1): # taban pabucu ve cıvatalar
            m.kutu((.22, .17, .025), (s * 1.75, y, .062), mat='celik2', pah=.006)
            for a in (-1, 1): m.silindir(.016, .02, (s * 1.75 + a * .075, y, .083), mat='krom', seg=6)
    for s in (-1, 1): # iç yanlarda ışık şeridi, tente eteği
        m.kutu((.03, 3.1, .035), (s * 1.53, -1.72, 2.10), mat='isikS'); m.kutu((.04, 3.2, .16), (s * 1.70, -1.72, .13), mat='lastik', pah=.008)
    for i, (a, b) in enumerate(zip(yy, yy[1:])):
        N = 14; bm = bmesh.new(); hal = []
        for k in range(N + 1):
            t = k / N; s = .10 * math.sin(math.pi * t) + .008 * math.sin(math.pi * 6 * t) * math.sin(math.pi * t); hal.append([bm.verts.new(v) for v in yay(a + (b - a) * t, 1.77 - s, 2.64 - s, .7 - s * .4)])
        for p, q in zip(hal, hal[1:]):
            for j in range(len(p) - 1): bm.faces.new((p[j], p[j + 1], q[j + 1], q[j]))
        m.ekle(bm, 'takimA' if i % 2 else 'takimB', yumusak=60, cift=True)


@model('tribun')
def tunelkasa(m):  # tünelin ağzındaki kapı çerçevesi; kepenk (tunelkapi) üstteki kutuya sarılır. Açıklık 3,24 x 2,48
    Y = -3.42
    for s in (-1, 1):
        m.kutu((.32, .30, 2.50), (s * 1.78, Y, 1.25), mat='takimB', pah=.018); m.kutu((.05, .12, 2.50), (s * 1.635, Y + .01, 1.25), mat='celik2', pah=.006)  # dikme ve kepenk rayı
        m.kutu((.09, .012, 2.10), (s * 1.80, Y - .152, 1.33), mat='takimA'); m.kutu((.40, .38, .10), (s * 1.78, Y, .05), mat='koyu', pah=.012)
        for a in (-.15, .15): m.silindir(.016, .02, (s * 1.78 + a, Y - .16, .105), mat='krom', seg=6)
        m.levha([(0, 0), (.34, 0), (0, -.34)], .10, 'takimB', (s * 1.64, Y + .05, 2.52), (90, 0, 0 if s < 0 else 180), pah=.006)  # köşe takviyesi
    m.kutu((3.96, .46, .56), (0, Y + .03, 2.78), mat='takimB', pah=.035); m.kutu((3.96, .012, .05), (0, Y - .205, 2.565), mat='takimA'); m.kutu((3.96, .012, .05), (0, Y - .205, 2.995), mat='takimA')
    yazi(m, 'STADIUM SNIP', .27, (0, Y - .206, 2.775), (90, 0, 0), 'beyaz', .006, .009)
    for s in (-1, 1): m.kutu((.20, .07, .12), (s * 1.74, Y - .235, 2.78), mat='koyu', pah=.014); m.kutu((.15, .03, .075), (s * 1.74, Y - .268, 2.78), mat='isikS', pah=.01)
    m.kutu((4.02, .52, .04), (0, Y + .03, 3.08), mat='celik2', pah=.012)


@model('tribun')
def tunelkapi(m):  # inip kalkan kepenk: bombeli çelik lameller, altta lastikli çıta
    Y, N, h = -3.42, 21, .118
    for i in range(N):
        z = .10 + h * (i + .5); a = 'takimA' if i in (3, 4, 15, 16) else 'takimB'
        bm = bmesh.new(); kes = [(-.018, -h / 2 + .004), (-.030, -h / 2 + .022), (-.036, 0), (-.030, h / 2 - .022), (-.018, h / 2 - .004), (.012, h / 2 - .004), (.012, -h / 2 + .004)]
        u = [[bm.verts.new((x, Y + y, z + b)) for y, b in kes] for x in (-1.63, 1.63)]
        for j in range(len(kes)): k = (j + 1) % len(kes); bm.faces.new((u[0][j], u[1][j], u[1][k], u[0][k]))
        m.ekle(bm, a, yumusak=35, cift=True); m.kutu((3.26, .016, .012), (0, Y, z + h / 2), mat='koyu')
    m.kutu((3.26, .075, .085), (0, Y - .005, .052), mat='celik2', pah=.010); m.kutu((3.26, .05, .022), (0, Y - .005, .005), mat='lastik')
    for s in (-1, 1): m.boru([(s * .95 - .11, Y - .035, .062), (s * .95 - .10, Y - .085, .062), (s * .95 + .10, Y - .085, .062), (s * .95 + .11, Y - .035, .062)], .010, 'krom', 8)
    m.kutu((.16, .03, .09), (0, Y - .05, .135), mat='celik', pah=.008); m.silindir(.016, .012, (0, Y - .068, .135), (90, 0, 0), 'pirinc', 14)
    yazi(m, 'SNIP', .74, (0, Y - .036, 1.335), (90, 0, 0), 'beyaz', .004, .022)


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
    KALITE[0] = 2; ZE = (90, 0, 0); XE = (0, 0, 90)
    # üç ayak: iki parçalı bacak, kelebek vida, lastik pabuç, orta örümcek
    m.silindir(.075, .05, (0, 0, 1.03), ZE, 'siyah', 20); m.silindir(.022, .30, (0, 0, .92), ZE, 'celik2', 12)
    for g in (30, 150, 270):
        c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); p = lambda r, z, k=0: (r * c - k * s, r * s + k * c, z)
        m.kutu((.09, .05, .07), p(.075, 1.02), (0, 0, g), 'koyu', .010)
        for k in (-.022, .022): m.boru([p(.085, 1.02, k), p(.29, .50, k)], .013, 'siyah', 10)
        m.boru([p(.20, .73), p(.475, .05)], .015, 'celik2', 10); m.kutu((.055, .075, .06), p(.29, .50), (0, 0, g), 'koyu', .010); m.silindir(.016, .055, p(.29, .50, .045), (0, 0, g), 'kirmizi', 10)
        m.torna([(0, 0), (.040, 0), (.044, .012), (.026, .040), (0, .042)], 16, 'lastik', p(.485, .0), ZE); m.boru([(0, 0, .78), p(.262, .58)], .008, 'celik2', 8)
    # yatay kafa ve kızak
    m.torna([(0, 0), (.080, 0), (.085, .012), (.078, .035), (.060, .050), (.060, .075), (0, .075)], 24, 'koyu', (0, 0, 1.055), ZE); m.kutu((.15, .13, .10), (0, 0, 1.165), mat='koyu', pah=.02)
    for s in (-1, 1): m.torna([(0, 0), (.044, 0), (.046, .010), (.040, .022), (0, .024)], 20, 'siyah', (s * .072, 0, 1.165), (0, 0, -90 * s)); m.silindir(.020, .012, (s * .098, 0, 1.165), XE, 'kirmizi', 12)
    m.kutu((.13, .42, .026), (0, .0, 1.226), mat='celik2', pah=.006); m.kutu((.10, .30, .020), (0, .0, 1.246), mat='siyah', pah=.004)
    # gövde: panelli, bağlantı ve düğmeli
    m.kutu((.20, .44, .27), (0, .08, 1.392), mat='koyu', pah=.026); m.kutu((.208, .30, .17), (0, .10, 1.405), mat='siyah', pah=.012)
    for s in (-1, 1):
        for i in range(3): m.kutu((.006, .042, .022), (s * .107, .0 + i * .06, 1.450), mat='celik2', pah=.003)
        for i in range(5): m.silindir(.0065, .008, (s * .107, -.02 + i * .036, 1.405), XE, ('kirmizi', 'gri', 'gri', 'gri', 'sari')[i], 10)
        m.torna([(0, 0), (.020, 0), (.020, .010), (.014, .013), (0, .013)], 16, 'krom', (s * .103, .20, 1.36), (0, 0, -90 * s)); m.kutu((.004, .13, .045), (s * .107, .05, 1.345), mat='beyaz', pah=.002)
        for y in (-.115, .275):
            for z in (1.285, 1.500): m.silindir(.006, .006, (s * .101, y, z), XE, 'krom', 6)
    m.boru([(0, -.08, 1.53), (0, -.06, 1.585), (0, .18, 1.585), (0, .22, 1.53)], .014, 'lastik', 12)
    m.kutu((.17, .12, .19), (0, .355, 1.395), mat='siyah', pah=.014); m.kutu((.12, .004, .05), (0, .417, 1.43), mat='celik2', pah=.002); [m.silindir(.004, .004, (-.03 + i * .02, .419, 1.36), mat='isikY', seg=8) for i in range(4)]
    # kutu mercek: beyaz gövde, siyah bant, güneşlik, bombeli cam
    m.kutu((.235, .50, .235), (0, -.40, 1.405), mat='beyaz', pah=.030); m.kutu((.243, .045, .243), (0, -.235, 1.405), mat='koyu', pah=.028); m.kutu((.243, .018, .243), (0, -.56, 1.405), mat='kirmizi', pah=.028)
    for s in (-1, 1): m.kutu((.004, .20, .030), (s * .1185, -.40, 1.425), mat='koyu', pah=.001); [m.silindir(.006, .006, (s * .118, y, z), XE, 'krom', 6) for y in (-.62, -.30) for z in (1.32, 1.49)]
    m.torna([(.085, -.62), (.125, -.66), (.135, -.70), (.135, -.735), (.122, -.735), (.112, -.70), (.100, -.67)], 36, 'siyah', (0, 0, 1.405))
    m.torna([(0, -.690), (.035, -.6875), (.068, -.680), (.094, -.668), (.100, -.655), (0, -.650)], 32, 'cam', (0, 0, 1.405)); m.halka(.104, .006, (0, -.672, 1.405), mat='celik2', seg=36, ks=8)
    w, h = .168, .132  # dikdörtgen güneşlik
    for s in (-1, 1): m.kutu((.008, .20, h * 2), (s * w, -.83, 1.405), (0, 0, s * 5), 'siyah', .003); m.kutu((w * 2, .20, .008), (0, -.83, 1.405 + s * h), (-s * 5, 0, 0), 'siyah', .003)
    m.kutu((.30, .02, .235), (0, -.735, 1.405), mat='siyah', pah=.008)
    # vizör, tepe lambası, mikrofon
    m.kutu((.10, .05, .05), (0, .02, 1.60), mat='koyu', pah=.008); m.kutu((.20, .10, .14), (0, .06, 1.685), (-6, 0, 0), 'siyah', .016); m.kutu((.165, .004, .105), (0, .114, 1.680), (-6, 0, 0), 'isikS', .002); m.kutu((.20, .09, .006), (0, .155, 1.755), (-14, 0, 0), 'siyah', .002)
    m.kutu((.045, .028, .022), (0, -.12, 1.542), mat='isikK', pah=.006); m.boru([(.115, .02, 1.56), (.150, -.02, 1.60)], .006, 'celik2', 8); m.boru([(.150, .08, 1.60), (.150, -.30, 1.60)], .022, 'lastik', 14); m.boru([(.150, .08, 1.60), (.150, .13, 1.60)], .012, 'krom', 10)
    # kumanda kolları ve kablo
    for s in (-1, 1): m.boru([(s * .055, .10, 1.19), (s * .17, .36, 1.12), (s * .20, .56, 1.15)], .010, 'celik2', 10); m.boru([(s * .198, .54, 1.148), (s * .206, .68, 1.170)], .018, 'lastik', 12)
    m.kutu((.035, .05, .035), (.200, .60, 1.185), mat='koyu', pah=.006); m.silindir(.007, .012, (.200, .60, 1.207), ZE, 'kirmizi', 10)
    m.boru([(.03, .41, 1.34), (.06, .50, 1.20), (.10, .46, .80), (.16, .42, .30), (.30, .52, .03), (.80, .86, .018), (1.4, .80, .018)], .010, 'siyah', 10); m.boru([(-.03, .41, 1.34), (-.05, .48, 1.16), (.06, .47, .78), (.14, .45, .26), (.34, .60, .02), (.84, .98, .014), (1.4, .92, .014)], .007, 'mavi', 8)
    KALITE[0] = 1

