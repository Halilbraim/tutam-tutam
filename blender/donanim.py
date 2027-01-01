# Stadyum donanımı: büfe, kedi yolu, yayın platformu, tahliye kapısı, hakem masası, VAR ekranı, çim lambası. X: tribün boyunca, +Y: sahadan dışarı, Z: yukarı. Metre.
from araclar import *
from saha import teker

MALZEME.update({'altinK': ((1.00, 0.60, 0.16), 1.0, 0.13, 0.0, 0), 'altinM': ((0.80, 0.42, 0.09), 1.0, 0.34, 0.0, 0)})


def yarim(m, x0, x1, y, z, n, der, dus, mat=('takimA', 'takimB')):
    """çizgili tente: duvardan (y) sahaya doğru iner, ucunda dalgalı etek"""
    e = (x1 - x0) / n
    for i in range(n):
        a, b = x0 + i * e, x0 + (i + 1) * e; M = mat[i % 2]
        bm = bmesh.new(); hal = []
        for k in range(5):
            t = k / 4; yy = y - der * t; zz = z - dus * (t ** 1.35); hal.append([bm.verts.new((a, yy, zz)), bm.verts.new((b, yy, zz))])
        for p, q in zip(hal, hal[1:]): bm.faces.new((p[0], p[1], q[1], q[0]))
        alt = [bm.verts.new((a + e * k / 6, y - der - .005, z - dus - .14 - .05 * math.sin(math.pi * k / 6))) for k in range(7)]
        bm.faces.new([hal[-1][0], hal[-1][1]] + alt[::-1]); m.ekle(bm, M, yumusak=50, cift=True)


@model('tribun')
def bufe(m):  # üst koridordaki büfe: arkası duvara (+Y, y=0) dayalı; tabela yazısı duvardaki dokudadır
    w = 2.05
    m.kutu((2 * w, .52, .96), (0, -.28, .48), mat='takimB', pah=.02); m.kutu((2 * w + .16, .70, .06), (0, -.32, .99), mat='celik', pah=.012); m.kutu((2 * w, .02, .07), (0, -.55, .10), mat='koyu')
    for i in range(6): m.kutu((.56, .02, .62), (-w + .35 + i * (2 * w - .70) / 5, -.55, .52), mat='takimA' if i in (1, 4) else 'takimB', pah=.012)
    for s in (-1, 1): m.kutu((.12, .60, 2.30), (s * (w + .03), -.28, 1.15), mat='koyu', pah=.012)
    m.kutu((2 * w + .2, .34, .22), (0, -.17, 2.20), mat='koyu', pah=.02); m.kutu((2 * w - .2, .06, .035), (0, -.30, 2.075), mat='isikS')
    yarim(m, -w - .08, w + .08, -.30, 2.22, 9, .72, .26)
    for s in (-1, 1): m.boru([(s * (w - .1), -.32, 1.92), (s * (w - .1), -1.0, 1.94)], .014, 'celik2', 5)
    # içerisi: raf, çaydanlık, bardaklar, menü
    m.kutu((2 * w - .1, .05, 1.1), (0, -.03, 1.55), mat='ahsap2')
    for z in (1.42, 1.72): m.kutu((1.9, .22, .03), (.85, -.14, z), mat='ahsap')
    for i in range(9): m.silindir(.035, .17, (.02 + i * .20, -.15, 1.52), (90, 0, 0), ('kirmizi', 'turuncu', 'yesil', 'mavi')[i % 4], 7)
    for i in range(8): m.silindir(.035, .15, (.05 + i * .22, -.15, 1.81), (90, 0, 0), ('beyaz', 'sari', 'kirmizi')[i % 3], 7)
    for i in range(3): m.kutu((.46, .02, .58), (-1.72 + i * .52, -.07, 1.60), mat='isikS' if i == 1 else 'beyaz', pah=.006); m.kutu((.36, .012, .10), (-1.72 + i * .52, -.085, 1.78), mat='takimB')
    m.torna([(0, 0), (.15, 0), (.17, .06), (.17, .26), (.13, .36), (.05, .40), (.05, .46), (0, .47)], 14, 'krom', (-.30, -.24, 1.02), (90, 0, 0)); m.kutu((.5, .30, .26), (1.45, -.26, 1.15), mat='celik', pah=.02); m.kutu((.42, .01, .16), (1.45, -.415, 1.16), mat='isikT')
    for x in (-1.3, .5): m.kutu((.14, .14, .16), (x, -.42, 1.10), mat='takimA', pah=.01)
    for i in range(4): m.silindir(.03, .09, (.05 + i * .09, -.48, 1.065), (90, 0, 0), 'beyaz', 8)
    for x in (-1.35, -.45, .45, 1.35): m.silindir(.17, .05, (x, -1.05, .74), (90, 0, 0), 'takimA', 12); m.silindir(.022, .72, (x, -1.05, .37), (90, 0, 0), 'celik2', 6); m.silindir(.17, .03, (x, -1.05, .02), (90, 0, 0), 'koyu', 12)


@model('tribun')
def kediyolu(m):  # çatının içinden geçen bakım yolu, 4,5 m'lik parça; yürünen yüzey z=0
    L = 4.5
    for s in (-1, 1):
        m.kutu((L, .06, .14), (0, s * .42, -.03), mat='celik2')
        for z in (.55, 1.05): m.boru([(-L / 2, s * .42, z), (L / 2, s * .42, z)], .022, 'celik', 5)
        for x in (-1.5, 0, 1.5): m.kutu((.04, .04, 1.05), (x, s * .42, .53), mat='celik')
        m.boru([(0, s * .42, 1.0), (0, s * .30, 1.95)], .022, 'celik2', 4)
    for i in range(9): m.kutu((.05, .84, .03), (-L / 2 + .25 + i * .5, 0, .0), mat='celik2')
    m.kutu((L, .30, .02), (0, 0, .025), mat='koyu')
    m.kutu((L, .22, .05), (0, -.60, .16), mat='celik2')
    for k, r in enumerate(('siyah', 'siyah', 'kirmizi', 'siyah')): m.boru([(-L / 2, -.67 + k * .05, .205), (L / 2, -.67 + k * .05, .205)], .020, r, 4)


@model('tribun')
def yayin(m):  # çatıya asılı yayın platformu, 7 x 2,3 m; zemini z=0, saha -Y'de. Kameralar ayrıca konur
    w, d = 3.5, 1.15
    m.kutu((2 * w, 2 * d, .10), (0, 0, -.05), mat='koyu', pah=.01); m.kutu((2 * w, .14, .26), (0, -d, -.10), mat='celik2', pah=.015); m.kutu((2 * w, .14, .26), (0, d, -.10), mat='celik2', pah=.015)
    m.kutu((2 * w, .04, .78), (0, -d - .02, .42), mat='takimB', pah=.01); m.kutu((2 * w, .045, .09), (0, -d - .025, .74), mat='takimA')
    for x in (-2.35, 0, 2.35): m.kutu((1.5, .03, .30), (x, -d - .045, .40), mat='beyaz', pah=.008); m.kutu((.9, .034, .07), (x, -d - .05, .44), mat='takimB'); m.kutu((.6, .034, .04), (x, -d - .05, .33), mat='koyu')
    for x in (-w, w):
        for z in (.55, 1.05): m.boru([(x, -d, z), (x, d, z)], .024, 'celik', 6)
    for z in (.55, 1.05): m.boru([(-w, d, z), (w, d, z)], .024, 'celik', 6)
    m.boru([(-w, -d, 1.05), (w, -d, 1.05)], .024, 'celik', 6)
    for x in (-w, -w / 2, 0, w / 2, w):
        for y in (-d, d): m.kutu((.05, .05, 1.05), (x, y, .52), mat='celik')
    for x in (-w, w):  # askılar
        for y in (-d, d): m.boru([(x, y, 0), (x, y, 3.3)], .045, 'celik', 7)
        m.boru([(x, -d, .1), (x, d, 3.1)], .030, 'celik2', 5); m.boru([(x, d, .1), (x, -d, 3.1)], .030, 'celik2', 5)
    m.levha([(-d - .5, 2.55), (d + .1, 2.95), (d + .1, 3.02), (-d - .5, 2.62)], 2 * w + .5, 'celik2', duzlem='yz')
    m.kutu((1.5, .55, .04), (1.9, .62, .74), mat='ahsap', pah=.008)  # anlatım masası
    for x in (1.25, 2.55): m.kutu((.05, .5, .74), (x, .62, .37), mat='koyu')
    for x in (1.55, 2.2): m.kutu((.46, .05, .30), (x, .80, .96), (-8, 0, 0), 'siyah', .01); m.kutu((.42, .01, .26), (x, .772, .96), (-8, 0, 0), 'isikS')
    for x in (-2.9, 2.9): m.kutu((.5, .05, .05), (x, -.2, 2.62), mat='isikS')
    m.kutu((.55, .45, .95), (-2.9, .72, .48), mat='siyah', pah=.02)
    for i in range(6): m.kutu((.46, .01, .03), (-2.9, .49, .16 + i * .13), mat='celik2'); m.kutu((.03, .012, .02), (-2.72, .488, .22 + i * .13), mat='isikY')


@model('tribun')
def kapi(m):  # ön korkuluktaki tahliye kapısı: iki kanat, orta mandal. Zemini z=0, 1,5 m
    for s in (-1, 1):
        m.kutu((.075, .075, 1.02), (s * .76, 0, .51), mat='celik2', pah=.008); m.kutu((.10, .10, .03), (s * .76, 0, 1.03), mat='koyu')
        a, b = s * .70, s * .03; x0, x1 = min(a, b), max(a, b)
        for z in (.10, .90): m.boru([(x0, 0, z), (x1, 0, z)], .022, 'sari', 6)
        for x in (x0, x1): m.boru([(x, 0, .10), (x, 0, .90)], .022, 'sari', 6)
        for i in range(1, 6): m.boru([(x0 + (x1 - x0) * i / 6, 0, .10), (x0 + (x1 - x0) * i / 6, 0, .90)], .011, 'sari', 4)
        for z in (.25, .75): m.silindir(.026, .08, (s * .715, 0, z), (90, 0, 0), 'celik2', 7)
    m.kutu((.16, .06, .12), (0, -.03, .55), mat='koyu', pah=.012); m.kutu((.20, .02, .035), (.04, -.07, .55), mat='krom')
    m.kutu((.50, .012, .20), (-.36, -.03, .56), mat='yesil', pah=.006); m.levha([(-.05, 0), (.05, .065), (.05, .022), (.15, .022), (.15, -.022), (.05, -.022), (.05, -.065)], .006, 'beyaz', (-.41, -.040, .56), duzlem='xz')


@model('saha')
def hakemmasa(m):  # dördüncü hakemin masası: dizüstü, değişiklik tabelası, iki sandalye; saha -Y'de
    m.kutu((1.9, .66, .035), (0, 0, .74), mat='beyaz', pah=.012); m.kutu((1.86, .02, .56), (0, -.31, .44), mat='takimB', pah=.008); m.kutu((1.86, .024, .09), (0, -.312, .62), mat='takimA')
    for x in (-.88, .88):
        for y in (-.27, .27): m.boru([(x, y, .72), (x, y, .0)], .018, 'celik', 8)
    m.kutu((.34, .24, .016), (-.45, -.02, .768), mat='celik2', pah=.005); m.kutu((.34, .016, .22), (-.45, -.145, .875), (14, 0, 0), 'celik2', .006); m.kutu((.31, .004, .19), (-.45, -.133, .877), (14, 0, 0), 'isikS')
    m.kutu((.24, .05, .10), (.10, -.10, .81), (12, 0, 0), 'siyah', .01); m.boru([(.02, -.08, .85), (.02, -.08, 1.06)], .004, 'krom', 6)
    for i in range(3): m.torna([(0, 0), (.030, 0), (.031, .14), (.018, .17), (.018, .19), (0, .192)], 12, ['cam', 'mavi'], (.42 + i * .09, .12, .758), (90, 0, 0), matfn=lambda c, n: 'mavi' if c.z > .925 else 'cam')
    m.kutu((.30, .21, .012), (.72, -.05, .764), (0, 0, 12), 'krem', .002); m.silindir(.005, .14, (.72, -.05, .775), (0, 0, 70), 'mavi', 8)
    # elektronik değişiklik tabelası masaya dayalı
    m.kutu((.74, .045, .46), (-1.34, -.16, .36), (-14, 0, 0), 'koyu', .03, seg=2); M = matris((-1.34, -.186, .36), (-14, 0, 0))
    R = {'1': 'bc', '7': 'abc', '9': 'abcfgd', '0': 'abcdef'}; G = {'a': (0, .13, 1), 'g': (0, 0, 1), 'd': (0, -.13, 1), 'f': (-.055, .065, 0), 'b': (.055, .065, 0), 'e': (-.055, -.065, 0), 'c': (.055, -.065, 0)}
    for x0, yz, r in ((-.245, '7', 'isikK'), (-.10, '9', 'isikK'), (.10, '1', 'isikY'), (.245, '0', 'isikY')):
        for h in R[yz]:
            a, b, y = G[h]; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
            for v in bm.verts: v.co = M @ Vector((x0 + a + v.co.x * (.085 if y else .022), v.co.y * .008, b + v.co.z * (.022 if y else .10)))
            m.ekle(bm, r)
    m.halka(.05, .010, (-1.34, -.10, .62), (0, 0, 0), 'celik2', 16, 6)
    for x in (-.45, .45):  # sandalyeler
        m.kutu((.44, .42, .035), (x, .62, .45), mat='takimB', pah=.014, seg=2); m.kutu((.42, .035, .34), (x, .82, .74), (-10, 0, 0), 'takimB', .014, seg=2); m.kutu((.20, .038, .10), (x, .818, .80), (-10, 0, 0), 'takimA', .01)
        for a in (-.19, .19): m.boru([(x + a, .44, .0), (x + a, .47, .44)], .013, 'celik2', 8); m.boru([(x + a, .86, .0), (x + a, .78, .44), (x + a, .85, .90)], .013, 'celik2', 8)


@model('saha')
def varekran(m):  # saha kenarı inceleme ekranı: ağır taban, güneşlikli ekran
    m.kutu((.86, .62, .10), (0, 0, .05), mat='koyu', pah=.025, seg=2); m.kutu((.50, .34, .92), (0, .04, .54), mat='takimB', pah=.03, ust=(.86, .86), seg=2); m.kutu((.36, .012, .12), (0, -.115, .74), (-2, 0, 0), 'takimA', .008)
    m.kutu((.96, .10, .60), (0, .02, 1.32), (-8, 0, 0), 'siyah', .018, seg=2); m.kutu((.88, .012, .51), (0, -.034, 1.315), (-8, 0, 0), 'yesil2'); M = matris((0, -.041, 1.315), (-8, 0, 0)); q = lambda x, z: M @ Vector((x, 0, z))
    for a, b in (((-.40, -.20), (.40, -.20)), ((-.40, .20), (.40, .20)), ((-.40, -.20), (-.40, .20)), ((.40, -.20), (.40, .20)), ((.16, -.20), (.16, .20))): m.boru([q(*a), q(*b)], .005, 'isikY', 4)
    for i, (x, z) in enumerate(((-.22, .08), (-.05, -.06), (.07, .11), (.24, .02), (.29, -.10))): m.silindir(.016, .006, q(x, z), (-8, 0, 0), 'isikK' if i % 2 else 'isikS', 10)
    for s in (-1, 1): m.levha([(0, -.30), (0, .32), (-.34, .30), (-.10, -.24)], .014, 'siyah', (s * .485, -.02, 1.32), (-8, 0, 0), .004, duzlem='yz')
    m.kutu((.985, .36, .014), (0, -.24, 1.655), (-4, 0, 0), 'siyah', .004); m.boru([(.1, .2, .5), (.18, .36, .2), (.3, .45, .02), (.9, .6, .016)], .014, 'siyah', 8)
    m.silindir(.030, .03, (-.12, -.118, .91), (0, 0, 0), 'kirmizi', 14); m.silindir(.030, .03, (.12, -.118, .91), (0, 0, 0), 'yesil', 14)


@model('saha')
def cimlamba(m):  # çim büyütme lambası: tekerlekli köprü, üstünde iki sıra lamba. Boyu 6,4 m (X)
    L, w, h = 3.2, .95, 1.95
    for s in (-1, 1):
        for y in (-w, w): teker(m, .24, .16, (s * (L - .25), y, .24), 'sari'); m.kutu((.16, .14, .10), (s * (L - .25), y, .52), mat='koyu', pah=.01); m.boru([(s * (L - .25), y, .52), (s * (L - .55), y * .55, h)], .035, 'sari', 9)
        m.kutu((.10, 2 * w + .1, .10), (s * (L - .25), 0, .56), mat='sari', pah=.012); m.boru([(s * (L - .25), -w, .56), (s * (L - .55), w * .55, h)], .018, 'celik2', 7)
    for y in (-.52, .52): m.kutu((2 * L, .08, .12), (0, y, h + .03), mat='sari', pah=.012); m.boru([(-L, y, h + .42), (L, y, h + .42)], .022, 'celik', 8)
    N = 10
    for i in range(N + 1):
        x = -L + 2 * L * i / N
        m.kutu((.05, 1.04, .05), (x, 0, h + .03), mat='celik2')
        for y in (-.52, .52):
            m.boru([(x, y, h + .05), (x, y, h + .42)], .013, 'celik', 6)
            if i < N: m.boru([(x, y, h + .06), (x + 2 * L / N, y, h + .42)], .010, 'celik', 5)
    for i in range(7):
        for y in (-.52, .52):
            x = -L + .45 + i * (2 * L - .9) / 6; m.torna([(0, .0), (.05, .0), (.065, -.06), (.17, -.20), (.205, -.24), (.205, -.255), (.185, -.235), (0, -.215)], 16, ['celik', 'isik'], (x, y, h - .05), (90, 0, 0), matfn=lambda c, n: 'isik' if n.z < -.35 and c.z > h - .30 else 'celik'); m.torna([(0, -.10), (.030, -.11), (.036, -.16), (.020, -.20), (0, -.205)], 10, 'isik', (x, y, h - .05), (90, 0, 0)); m.kutu((.16, .11, .09), (x, y, h + .12), mat='koyu', pah=.01)
    m.kutu((.62, .30, .70), (L - .9, 0, h - .52), mat='takimB', pah=.03, seg=2); m.kutu((.40, .012, .24), (L - .9, -.156, h - .42), mat='koyu', pah=.006); [m.silindir(.016, .016, (L - 1.04 + i * .09, -.166, h - .36), (0, 0, 0), ('isikY', 'kirmizi', 'sari', 'gri')[i] if i < 3 else 'celik', 10) for i in range(4)]
    m.boru([(L - .9, .1, h - .85), (L - .6, .5, .6), (L - .2, 1.2, .04), (L + .5, 1.35, .03)], .016, 'siyah', 9); m.boru([(-L - .02, 0, .56), (-L - .55, 0, .34), (-L - .75, 0, .30)], .026, 'sari', 8); m.halka(.05, .014, (-L - .80, 0, .30), (90, 0, 0), 'celik2', 14, 6)


@model('saha')
def mikrofon(m):  # saha kenarı mikrofonu: tüylü rüzgârlık, alçak ayak
    for a in range(3): k = math.radians(90 + a * 120); m.boru([(0, 0, .16), (.17 * math.cos(k), .17 * math.sin(k), .012)], .007, 'koyu', 7); m.kure(.012, (.17 * math.cos(k), .17 * math.sin(k), .012), 'lastik', bol=1)
    m.boru([(0, 0, .14), (0, 0, .30)], .008, 'celik2', 8); m.boru([(0, .02, .30), (0, -.02, .33)], .011, 'koyu', 8)
    rg = random.Random(3); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
    for v in bm.verts: k = 1 + .10 * rg.random(); v.co = Vector((v.co.x * .050 * k, v.co.y * .165 * k, v.co.z * .050 * k + .37))
    m.ekle(bm, 'koyu', yumusak=20); m.boru([(0, .15, .35), (.02, .24, .20), (.05, .32, .02), (.2, .60, .012)], .006, 'siyah', 7)

@model('saha')
def anit(m):  # saha bitince orta yuvarlakta yükselen kupa: üç basamaklı kaide, iki kulplu kupa, içinde açık makas. Yüksekliği 4,1 m
    D = (90, 0, 0)
    m.torna([(0, 0), (1.50, 0), (1.52, .02), (1.52, .20), (1.50, .22), (0, .22)], 64, ['takimB', 'celik2'], (0, 0, 0), D, matfn=lambda c, n: 'celik2' if c.z < .03 else 'takimB')
    m.torna([(1.515, .205), (1.530, .215), (1.530, .235), (1.50, .240), (1.46, .235)], 64, 'altinK', (0, 0, 0), D)
    m.torna([(0, .22), (1.06, .22), (1.07, .24), (1.07, .44), (1.05, .46), (0, .46)], 56, 'takimA', (0, 0, 0), D)
    m.torna([(1.065, .445), (1.080, .455), (1.080, .475), (1.05, .480), (1.01, .475)], 56, 'altinK', (0, 0, 0), D)
    m.torna([(0, .46), (.70, .46), (.72, .48), (.66, .56), (.60, .62), (.58, .92), (.62, .97), (.68, 1.00), (.68, 1.05), (.64, 1.07), (0, 1.07)], 48, ['beyaz', 'altinK'], (0, 0, 0), D, matfn=lambda c, n: 'altinK' if c.z < .50 or c.z > 1.0 else 'beyaz', yumusak=40)
    for i in range(24):  # kaidenin yivleri
        a = i * math.pi / 12; m.boru([(.592 * math.cos(a), .592 * math.sin(a), .64), (.577 * math.cos(a), .577 * math.sin(a), .91)], .020, 'beyaz', 6)
    for k in range(4):  # kalkan ve defne
        a = k * math.pi / 2; c, s = math.sin(a), -math.cos(a); don = (0, 0, math.degrees(a))
        m.levha([(-.16, .15), (0, .18), (.16, .15), (.15, -.04), (0, -.19), (-.15, -.04)], .05, 'altinK', (.60 * c, .60 * s, .78), don, .010, duzlem='xz'); m.levha([(-.125, .118), (0, .142), (.125, .118), (.118, -.030), (0, -.150), (-.118, -.030)], .012, 'takimB', (.632 * c, .632 * s, .78), don, duzlem='xz')
        p = [((.066 if i % 2 == 0 else .028) * math.sin(i * math.pi / 5), (.066 if i % 2 == 0 else .028) * math.cos(i * math.pi / 5)) for i in range(10)]; m.levha(p, .014, 'altinK', (.643 * c, .643 * s, .785), don, duzlem='xz')
    q, z0 = 6.0, 1.07 - .033 * 6.0
    m.torna([(r * q, z0 + z * q) for r, z in [(0, .033), (.050, .033), (.052, .036), (.049, .040), (.030, .046), (.019, .056), (.0145, .070), (.0145, .078), (.022, .083), (.0235, .088), (.022, .093), (.0145, .098), (.016, .106), (.030, .118), (.050, .136), (.066, .158), (.077, .186), (.082, .216), (.083, .240), (.086, .250), (.0905, .256), (.0905, .260), (.0855, .260), (.0800, .250), (.0780, .215), (.060, .160), (.030, .128), (0, .122)]], 64, ['altinK', 'altinM'], (0, 0, 0), D, matfn=lambda c, n: 'altinM' if n.z > .15 and c.z > z0 + .12 * q and math.hypot(c.x, c.y) < .078 * q else 'altinK', yumusak=40)
    for z, r in ((.170, .0722), (.238, .0838)): m.halka(r * q, .013, (0, 0, z0 + z * q), D, 'altinK', 64, 8)
    for i in range(18):
        a = i * math.pi / 9; c, s = math.cos(a), math.sin(a); m.boru([(r * q * c, r * q * s, z0 + z * q) for r, z in ((.027, .1145), (.047, .1315), (.0635, .1520), (.0705, .1650))], lambda t: .024 * (1 - .75 * t), 'altinK', 7)
    for s in (-1, 1):
        kl = kivrim([(s * r * q, 0, z0 + z * q) for r, z in ((.080, .240), (.104, .252), (.126, .238), (.128, .208), (.110, .180), (.092, .162), (.070, .158))], 3); m.boru(kl, .034, 'altinK', 12); m.kure(.050, (s * .1285 * q, 0, z0 + .222 * q), 'altinK', bol=3)
        m.boru([((s * (.112 + .013 * (1 - k / 14 * .6) * math.sin(k * .42))) * q, 0, z0 + (.166 + .013 * (1 - k / 14 * .6) * math.cos(k * .42)) * q) for k in range(15)], .019, 'altinK', 9)
    zt = z0 + .206 * q
    for s in (-1, 1):  # kupanın iki yüzündeki yıldız
        p = [((.105 if i % 2 == 0 else .044) * math.sin(i * math.pi / 5), (.105 if i % 2 == 0 else .044) * math.cos(i * math.pi / 5)) for i in range(10)]; m.levha(p, .03, 'altinM', (0, s * .492, zt), (-6 * s, 0, 0), .005, duzlem='xz')
    zp = 2.98  # açık makas: iki bıçak perçinde çapraz
    for s in (-1, 1):
        a = s * 17; y = s * .020; don = (0, a, 0); M = lambda x, z: (x * math.cos(math.radians(a)) + z * math.sin(math.radians(a)), y, zp - x * math.sin(math.radians(a)) + z * math.cos(math.radians(a)))
        m.levha([(-.055 * s, -.12), (.050 * s, -.12), (.062 * s, .06), (.052 * s, .60), (.018 * s, 1.06), (-.004 * s, 1.12), (-.040 * s, .55), (-.060 * s, .06)][::s], .032, 'krom', (0, y, zp), don, .006, duzlem='xz')
        m.boru([M(0, -.08), M(-.02 * s, -.22), M(-.05 * s, -.34)], .040, 'altinK', 10)
        x, _, z = M(-.075 * s, -.50); m.halka(.165, .038, (x, y, z), (0, 0, 0), 'altinK', 36, 10)
    m.silindir(.052, .12, (0, 0, zp), (0, 0, 0), 'altinM', 20, pah=.01)
