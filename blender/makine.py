# Biçme makineleri, robot, dron. İleri = +Y, sağ = +X, zemin z = 0. "_tabla", "_silindir", "_dolap", "_helezon" oyunda bıçak genişliğine göre enine esner.
from araclar import *
from saha import yol, dolgu
from satis import civata, panel, yuvarla
from esya import yazi


def ayna(m, en, boy, yer, don, bombe=.016, nu=10, nv=12):
    """dışbükey dikiz aynası: hafif kubbe, bu yüzden küçük camda geniş bir alan görünür. Yüzü -Y"""
    bm = bmesh.new(); h = [[bm.verts.new((u * en / 2, -bombe * (1 - (u * u + v * v) / 2), v * boy / 2)) for v in (j / nv * 2 - 1 for j in range(nv + 1))] for u in (i / nu * 2 - 1 for i in range(nu + 1))]
    for i in range(nu):
        for j in range(nv): bm.faces.new((h[i][j], h[i + 1][j], h[i + 1][j + 1], h[i][j + 1]))
    donustur(bm, yer, don); m.ekle(bm, 'ayna', yumusak=80, cift=True)

D = lambda a, e: Matrix.Rotation(math.radians(a), 4, e)
T = lambda *p: Matrix.Translation(Vector(p))
XE = (0, 0, 90)   # torna eksenini X'e çevirir
ZE = (90, 0, 0)   # torna eksenini Z'ye çevirir


def kutular(m, L, mat, pah=0):
    """tek seferde çok kutu: [(boy, matris)]"""
    bm = bmesh.new()
    for boy, M in L:
        for v in bmesh.ops.create_cube(bm, size=1)['verts']: v.co = M @ Vector([c * b for c, b in zip(v.co, boy)])
    m.ekle(bm, mat, pah)


def sac(m, prof, x0, x1, mat, kal=.012, nx=10):
    """(y, z) profilini x boyunca süpüren bükülmüş sac"""
    bm = bmesh.new(); H = [[bm.verts.new((x0 + (x1 - x0) * i / nx, y, z)) for y, z in prof] for i in range(nx + 1)]
    for a, b in zip(H, H[1:]):
        for j in range(len(prof) - 1): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=kal); m.ekle(bm, mat, yumusak=50)


def lastik(m, r, g, jant, n=16, dis=.014, seg=26, ic=.6):
    """dişli traktör lastiği ve bombeli jant; ekseni X, merkezi başlangıç noktası"""
    p = [(r * ic, -g * .42), (r * (ic + .06), -g * .5), (r * .86, -g * .5), (r * .95, -g * .44), (r * .985, -g * .3), (r, 0), (r * .985, g * .3), (r * .95, g * .44), (r * .86, g * .5), (r * (ic + .06), g * .5), (r * ic, g * .42)]
    m.torna(p, seg, 'lastik', don=XE, kapali=True); L = []
    for i in range(n):
        for s in (-1, 1):
            a = (i + (.5 if s > 0 else 0)) * 360 / n; L.append(((g * .52, r * .09, dis * 2), D(a, 'X') @ T(s * g * .235, 0, r * .99) @ D(s * 33, 'Z'))); L.append(((dis * 1.4, r * .10, r * .13), D(a + s * 0 + 9, 'X') @ T(s * g * .485, 0, r * .885)))
    kutular(m, L, 'lastik'); jantla(m, r, g, jant, seg, ic)


def jantla(m, r, g, jant, seg, ic, bijon=6):
    y = [(0, .10), (r * .15, .12), (r * .19, .22), (r * .42, .15), (r * .5, .33), (r * (ic - .02), .44), (r * (ic + .02), .42), (r * (ic + .02), .36)]
    m.torna([(a, -b * g) for a, b in y] + [(a, b * g) for a, b in reversed(y)], seg, jant, don=XE)
    for s in (-1, 1):
        m.silindir(r * .10, g * .12, (s * g * .25, 0, 0), XE, 'celik2', 12)
        for i in range(bijon): a = i / bijon * 2 * math.pi; m.silindir(r * .035, g * .06, (s * g * .205, r * .29 * math.cos(a), r * .29 * math.sin(a)), XE, 'krom', 6)


def saat(m, yer, don, r, ibre=40, kirmizi=6):
    """gösterge saati; -Y'ye bakar, don ile çevrilir"""
    m.torna([(r * 1.16, .02), (r * 1.16, -.012), (r * 1.04, -.022), (r, -.015), (r, 0), (0, 0), (0, .02)], 22, 'krom', yer, don); M = matris(yer, don); m.silindir(r, .003, M @ Vector((0, -.003, 0)), don, 'siyah', 20)
    for i in range(9): a = 225 - i * 33.75; k = math.radians(a); kutular(m, [((r * .22, .003, r * .055), M @ T(r * .78 * math.cos(k), -.006, r * .78 * math.sin(k)) @ D(-a, 'Y'))], 'kirmizi' if i > kirmizi else 'beyaz')
    kutular(m, [((r * .85, .003, r * .06), M @ D(-ibre, 'Y') @ T(r * .3, -.009, 0))], 'turuncu'); m.silindir(r * .12, .012, M @ Vector((0, -.008, 0)), don, 'koyu', 10)


def kol(m, a, b, r=.008, topuz='kirmizi', tr=.02):
    m.boru([a, b], r, 'krom', 6); m.kure(tr, b, topuz, bol=2)


def far(m, yer, r, don=(0, 0, 0), isik='isikS'):
    """+Y'ye bakan yuvarlak far"""
    m.torna([(r * 1.2, -.03), (r * 1.2, .012), (r * 1.08, .022), (r * .98, .012), (r * .98, -.03)], 20, 'krom', yer, don, kapali=True); m.torna([(0, .014), (r * .6, .010), (r, 0), (r, -.02), (0, -.02)], 18, isik, yer, don)


# ================================================================ İTMELİ
@model('makine')
def itmeli_tabla(m):  # w = 0.2
    w = .2
    for s in (-1, 1):
        m.levha([(-.20, .035), (-.16, .02), (-.03, .03), (.05, .075), (.11, .10), (.12, .17), (.06, .235), (-.02, .27), (-.09, .24), (-.12, .15), (-.20, .085)], .018, 'kirmizi', (s * w, 0, 0), pah=.004, duzlem='yz'); m.torna([(.05, -.012), (.05, .012), (.038, .02), (0, .02), (0, -.012)], 16, 'koyu', (s * (w - .012), 0, .14), XE)
        civata(m, [(s * (w + .012), y, z) for y, z in ((-.15, .06), (-.02, .235), (.07, .19))], 'x', 'krom', .011); m.boru(yol([(s * .165, -.02, .235), (s * .15, -.22, .34), (s * .07, -.42, .47), (s * .034, -.56, .585)], 4), .012, 'kirmizi', 8); m.silindir(.02, .03, (s * .166, -.02, .235), XE, 'krom', 10)
    m.silindir(.012, 2 * w, (0, .07, .19), XE, 'celik', 10); m.silindir(.014, 2 * w, (0, -.02, .25), XE, 'kirmizi', 10); m.silindir(.034, 2 * w - .03, (0, -.165, .05), XE, 'ahsap', 16); m.silindir(.012, 2 * w, (0, -.165, .05), XE, 'krom', 8)
    for x in (-.12, 0, .12): m.silindir(.0355, .006, (x, -.165, .05), XE, 'ahsap2', 16)
    m.kutu((2 * w - .02, .06, .010), (0, -.02, .034), (-8, 0, 0), 'celik', .002); m.kutu((2 * w - .02, .03, .03), (0, -.055, .045), mat='kirmizi', pah=.004); civata(m, [(x, -.055, .064) for x in (-.14, -.05, .05, .14)], 'z', 'krom', .008)
    sac(m, [(.10, .17), (.075, .23), (.02, .268), (-.04, .27), (-.09, .235)], -w + .01, w - .01, 'kirmizi', .005, 6); m.levha([(-.075, -.02), (.075, -.02), (.065, .02), (-.065, .02)], .003, 'sari', (0, .008, .276), (0, 0, 0)); m.kutu((.10, .012, .002), (0, .008, .2785), mat='kirmizi')


@model('makine')
def itmeli_gidon(m):
    for s in (-1, 1): m.boru([(s * .034, -.545, .57), (s * .026, -.80, .80), (s * .022, -1.0, .985)], .012, 'kirmizi', 8)
    for y, z in ((-.56, .583), (-.78, .782)): m.kutu((.10, .035, .035), (0, y, z), (-42, 0, 0), 'celik2', .006); civata(m, [(s * .03, y + .018, z + .018) for s in (-1, 1)], 'y', 'krom', .010)
    m.silindir(.0185, .60, (0, -1.02, 1.02), XE, 'ahsap', 14); m.kutu((.075, .055, .05), (0, -1.012, 1.005), (-42, 0, 0), 'celik2', .008)
    for s in (-1, 1): m.torna([(.0185, -.055), (.0225, -.05), (.024, 0), (.0225, .075), (.0185, .08)], 14, 'lastik', (s * .22, -1.02, 1.02), XE); m.torna([(0, 0), (.02, 0), (.021, .012), (.012, .02), (0, .02)], 12, 'kirmizi', (s * .30, -1.02, 1.02), (0, 0, -90 * s))


@model('makine')
def itmeli_teker(m):  # dökme jantlı, r = 0.15
    r = .15; p = [(r * .88, -.024), (r * .97, -.022), (r, -.012), (r * .985, 0), (r, .012), (r * .97, .022), (r * .88, .024)]; m.torna(p, 30, 'lastik', don=XE, kapali=True); m.torna([(r * .80, -.016), (r * .885, -.020), (r * .885, .020), (r * .80, .016)], 30, 'kirmizi', don=XE, kapali=True); m.torna([(0, -.028), (.022, -.028), (.032, -.018), (.032, .018), (.022, .028), (0, .028)], 16, 'kirmizi', don=XE); m.silindir(.012, .066, don=XE, mat='krom', seg=8)
    for i in range(6): a = i * math.pi / 3; m.boru([(0, .028 * math.cos(a), .028 * math.sin(a)), (0, .078 * math.cos(a + .16), .078 * math.sin(a + .16)), (0, .125 * math.cos(a), .125 * math.sin(a))], lambda t: .011 - .003 * t, 'kirmizi', 6)
    kutular(m, [((.046, .012, .006), D(i * 15, 'X') @ T(0, 0, r)) for i in range(24)], 'lastik')


@model('makine')
def itmeli_silindir(m):  # burgulu bıçaklar; ekseni X
    w = .19; m.silindir(.014, 2 * w, don=XE, mat='celik2', seg=10)
    for x in (-w * .92, -w * .3, w * .3, w * .92):
        m.torna([(.014, -.004), (.05, -.004), (.05, .004), (.014, .004)], 16, 'koyu', (x, 0, 0), XE, kapali=True)
    for b in range(5):
        bm = bmesh.new(); N = 14; H = []
        for i in range(N + 1):
            a = b * 2 * math.pi / 5 + i / N * 1.25; x = -w + 2 * w * i / N; H.append([bm.verts.new((x, r * math.cos(a + k), r * math.sin(a + k))) for r, k in ((.048, -.12), (.105, 0), (.107, .06), (.05, -.04))])
        for p, q in zip(H, H[1:]):
            for j in range(4): bm.faces.new((p[j], p[(j + 1) % 4], q[(j + 1) % 4], q[j]))
        bm.faces.new(H[0][::-1]); bm.faces.new(H[-1]); m.ekle(bm, ['celik', 'krom'], matfn=lambda c, n: 'krom' if math.hypot(c.y, c.z) > .1 else 'celik')


# ================================================================ BENZİNLİ
@model('makine')
def motorlu_tabla(m):  # w = 0.26: gövde sacı ve toplama torbası
    w = .26; ust = [(-w, -.36), (-w, .26), (-w * .86, .38), (-w * .45, .455), (w * .45, .455), (w * .86, .38), (w, .26), (w, -.36)]
    m.levha(ust, .13, 'yesil', (0, 0, .175), pah=.028); m.levha([(x * 1.03, y * 1.02) for x, y in ust], .028, 'yesil2', (0, 0, .112), pah=.008); m.torna([(0, 0), (w * .80, 0), (w * .76, .035), (w * .60, .052), (0, .052)], 30, 'yesil2', (0, .05, .238), ZE)
    for s in (-1, 1): m.kutu((.04, .46, .02), (s * w * .82, .02, .248), mat='sari', pah=.006); civata(m, [(s * w * .82, y, .262) for y in (-.16, .0, .18)], 'z', 'krom', .010); m.kutu((.03, .15, .09), (s * (w + .008), -.32, .19), mat='koyu', pah=.01); m.kutu((.03, .13, .09), (s * (w + .008), .33, .18), mat='koyu', pah=.01)
    m.kutu((w * .9, .012, .045), (0, .463, .19), mat='sari', pah=.004); m.kutu((w * .7, .014, .010), (0, .466, .19), mat='yesil2')
    for i in range(7): m.kutu((.010, .05, .022), (-.09 + i * .03, .40, .245), mat='koyu')
    # torba: gergin kumaş, dikişler, ızgaralı kapak
    K = [(-.40, w * .60, .115, .32), (-.46, w * .66, .15, .345), (-.62, w * .72, .175, .355), (-.80, w * .70, .165, .35), (-.90, w * .62, .13, .335), (-.93, w * .5, .09, .33)]; Y = Yuzey(K, us=4.2); m.govde(Y.sik(12), 28, 'siyah', us=4.2, yumusak=60)
    for y in (-.50, -.66, -.82): m.boru([Y.nokta(y, a) + Y.normal(y, a) * .001 for a in range(-60, 241, 15)], .0045, 'koyu', 5)
    m.kutu((w * 1.36, .50, .022), (0, -.655, .528), mat='yesil', pah=.009); m.kutu((w * .9, .30, .012), (0, -.67, .542), mat='siyah', pah=.004)
    for i in range(9): m.kutu((w * .88, .010, .012), (0, -.79 + i * .03, .549), (30, 0, 0), 'koyu')
    m.boru(yol([(-.07, -.50, .54), (-.06, -.50, .585), (.06, -.50, .585), (.07, -.50, .54)], 4), .010, 'sari', 7); m.boru([(-w * .7, -.42, .515), (-w * .7, -.90, .515), (w * .7, -.90, .515), (w * .7, -.42, .515)], .009, 'celik', 7); m.kutu((w * 1.2, .06, .20), (0, -.385, .33), (12, 0, 0), 'yesil2', .012)


@model('makine')
def motorlu_govde(m):  # motor ve gidon
    m.kutu((.24, .28, .10), (0, .05, .335), mat='celik2', pah=.012); m.kutu((.20, .20, .10), (0, .04, .42), mat='koyu', pah=.02)
    for i in range(6): m.kutu((.145, .010, .11), (0, .20 + i * .018, .36), mat='celik')
    m.kutu((.06, .05, .05), (0, .315, .37), mat='koyu', pah=.008); m.boru(yol([(0, .34, .38), (.03, .37, .44), (.10, .30, .47), (.11, .16, .45)], 5), .006, 'kirmizi', 6)
    m.torna([(0, .085), (.03, .083), (.09, .075), (.125, .05), (.135, .0), (.135, -.03), (0, -.03)], 30, 'siyah', (0, .04, .50), ZE); m.torna([(.05, .0), (.05, .012), (.03, .016), (0, .016)], 20, 'sari', (0, .04, .583), ZE)
    kutular(m, [((.045, .008, .012), T(0, .04, .572) @ D(i * 22.5, 'Z') @ T(.082, 0, 0) @ D(16, 'Y')) for i in range(16)], 'karanlik'); m.kutu((.05, .035, .03), (-.115, -.06, .50), mat='koyu', pah=.006); m.boru([(-.13, -.07, .50), (-.17, -.10, .51)], .004, 'beyaz', 5); m.kutu((.022, .06, .02), (-.178, -.105, .512), mat='koyu', pah=.007)
    m.kutu((.12, .17, .085), (.155, .02, .44), mat='beyaz', pah=.022, seg=2); m.torna([(0, 0), (.028, 0), (.028, .02), (.02, .026), (0, .026)], 14, 'kirmizi', (.165, .06, .482), ZE); m.kutu((.09, .12, .07), (-.165, .06, .41), mat='siyah', pah=.014); [m.kutu((.004, .10, .006), (-.212, .06, .39 + i * .012), mat='koyu') for i in range(4)]
    m.silindir(.045, .15, (.13, .22, .37), (0, 0, 60), 'celik', 16); [m.kutu((.16, .006, .012), (.142, .245, .345 + i * .018), (0, 0, -30), 'koyu') for i in range(4)]; m.torna([(0, 0), (.018, 0), (.018, .016), (0, .018)], 10, 'sari', (-.08, -.10, .39), ZE); m.boru([(-.08, -.10, .33), (-.08, -.10, .40)], .012, 'koyu', 8)
    for s in (-1, 1):  # katlanır gidon
        m.boru(yol([(s * .185, -.28, .24), (s * .195, -.42, .40), (s * .215, -.66, .66), (s * .235, -.80, .79)], 4), .013, 'koyu', 9); m.boru(yol([(s * .235, -.76, .755), (s * .245, -.95, .93), (s * .245, -1.08, 1.015), (s * .20, -1.13, 1.03), (0, -1.13, 1.03)], 5), .0135, 'celik2', 9)
        m.silindir(.024, .03, (s * .25, -.775, .77), XE, 'koyu', 10); m.kutu((.012, .02, .06), (s * .272, -.775, .775), (30, 0, 0), 'sari', .004); m.torna([(.0135, -.05), (.0185, -.045), (.0195, 0), (.0185, .05), (.0135, .055)], 14, 'lastik', (s * .175, -1.13, 1.03), XE); m.kutu((.03, .10, .05), (s * .19, -.29, .245), mat='koyu', pah=.008)
    m.boru([(-.225, -.70, .70), (.225, -.70, .70)], .009, 'koyu', 7); m.boru(yol([(-.235, -1.02, 1.0), (-.20, -1.075, 1.075), (.20, -1.075, 1.075), (.235, -1.02, 1.0)], 5), .007, 'kirmizi', 7)
    m.kutu((.05, .06, .055), (.10, -1.115, 1.045), (-20, 0, 0), 'siyah', .010); kol(m, (.10, -1.11, 1.06), (.105, -1.08, 1.12), .005, 'sari', .012); m.kutu((.09, .035, .045), (-.04, -1.12, 1.045), (-20, 0, 0), 'siyah', .008); m.kutu((.06, .004, .02), (-.04, -1.138, 1.052), (-20, 0, 0), 'isikY')
    m.boru(yol([(.10, -1.09, 1.03), (.16, -.98, .95), (.225, -.70, .71), (.20, -.30, .40), (.13, -.06, .42)], 6), .005, 'siyah', 5); m.boru(yol([(-.20, -1.06, 1.05), (-.235, -.9, .86), (-.215, -.62, .60), (-.16, -.22, .36), (-.08, -.04, .36)], 6), .005, 'siyah', 5)


@model('makine')
def motorlu_teker(m):  # r = 0.12
    r, g = .12, .055; p = [(r * .70, -g / 2), (r * .93, -g / 2), (r, -g * .3), (r, g * .3), (r * .93, g / 2), (r * .70, g / 2)]; m.torna(p, 26, 'lastik', don=XE, kapali=True); kutular(m, [((g * .4, .008, .008), D(i * 15 + (7.5 if s > 0 else 0), 'X') @ T(s * g * .25, 0, r) @ D(s * 25, 'Z')) for i in range(24) for s in (-1, 1)], 'lastik')
    m.torna([(0, -.018), (.03, -.02), (.05, -.008), (r * .66, -.012), (r * .72, -.024), (r * .72, .024), (r * .66, .012), (.05, .008), (.03, .02), (0, .018)], 26, 'beyaz', don=XE); m.torna([(0, -.028), (.022, -.026), (.028, -.018), (.028, .018), (.022, .026), (0, .028)], 14, 'sari', don=XE)
    kutular(m, [((.032, .010, .034), D(i * 45, 'X') @ T(0, 0, .063)) for i in range(8)], 'beyaz')


# ================================================================ ÇİM TRAKTÖRÜ
# ================================================================ BİÇERDÖVER
# ================================================================ ROBOT VE DRON
def yumus(P, n):  # köşeleri Chaikin ile yuvarlat
    for _ in range(n): P = [q for a, b in zip(P, P[1:] + P[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]
    return P


@model('makine')
def robot(m):
    P = [(-.19, -.26), (-.205, -.05), (-.20, .16), (-.15, .27), (-.06, .305), (.06, .305), (.15, .27), (.20, .16), (.205, -.05), (.19, -.26), (.12, -.295), (-.12, -.295)]; P = yumus(P, 3); o = lambda k, d=0: [(x * k, y * k + d) for x, y in P]
    m.levha(o(1.04), .055, 'koyu', (0, 0, .085), pah=.014); m.levha(o(1.0), .10, 'beyaz', (0, 0, .160), pah=.032); m.levha(o(1.012), .006, 'koyu', (0, 0, .150), pah=.002); m.levha(o(.80, -.01), .045, 'beyaz', (0, 0, .222), pah=.018); m.levha(o(.69, -.02), .006, 'turuncu', (0, 0, .246), pah=.002); m.levha(o(.62, -.03), .03, 'siyah', (0, 0, .246), pah=.010)
    m.levha([(-.165, .262), (-.06, .312), (.06, .312), (.165, .262), (.172, .245), (.06, .295), (-.06, .295), (-.172, .245)], .05, 'turuncu', (0, .008, .105), pah=.006)
    for s in (-1, 1): m.kutu((.052, .012, .016), (s * .085, .285, .178), (18, 0, -s * 22), 'isikY', .003); m.kutu((.012, .30, .014), (s * .198, -.02, .176), mat='turuncu', pah=.003); kutular(m, [((.008, .022, .03), T(s * .186, -.20 + i * .032, .20) @ D(s * 20, 'Y')) for i in range(4)], 'koyu')
    m.torna([(0, 0), (.040, 0), (.040, .010), (.030, .012), (.028, .024), (0, .026)], 20, ['koyu', 'kirmizi'], (0, -.12, .260), ZE, matfn=lambda c, n: 'koyu' if c.z < .2715 else 'kirmizi'); m.kutu((.11, .055, .006), (0, .055, .262), mat='karanlik', pah=.002); kutular(m, [((.008, .004 + .006 * i, .003), T(-.035 + i * .016, .055, .2665)) for i in range(5)], 'isikY'); [m.silindir(.008, .006, (-.03 + i * .03, .005, .263), ZE, 'beyaz', 8) for i in range(3)]
    for s in (-1, 1):  # tekerlekler
        r = .115; c = (s * .215, -.16, r); m.torna([(r * .7, -.032), (r * .95, -.032), (r, -.02), (r, .02), (r * .95, .032), (r * .7, .032)], 22, 'lastik', c, XE, kapali=True); m.torna([(0, -.02), (.05, -.022), (r * .72, -.012), (r * .72, .012), (.05, .022), (0, .02)], 18, 'turuncu', c, XE); kutular(m, [((.062, .012, .012), T(*c) @ D(i * 22.5, 'X') @ T(0, 0, r) @ D(20 * s, 'Z')) for i in range(16)], 'lastik'); m.silindir(.022, .055, c, XE, 'koyu', 10)
        m.kutu((.03, .05, .06), (s * .11, .20, .075), mat='celik2', pah=.006); m.silindir(.038, .026, (s * .11, .20, .038), XE, 'lastik', 14)
    m.boru([(.13, -.23, .235), (.13, -.24, .52)], .004, 'siyah', 5); m.levha([(0, 0), (.10, -.03), (0, -.065)], .003, 'takimB', (.13, -.24, .52), duzlem='xz', pah=0); m.levha([(0, -.02), (.055, -.031), (0, -.045)], .005, 'takimA', (.13, -.24, .52), duzlem='xz', pah=0)


@model('makine')
def dron(m):
    m.kutu((.24, .34, .10), (0, 0, .02), mat='beyaz', pah=.035, seg=2); m.kutu((.16, .24, .035), (0, -.01, .080), mat='koyu', pah=.012); m.kutu((.10, .02, .03), (0, .17, .03), mat='siyah', pah=.006); m.kutu((.07, .10, .008), (0, -.03, .10), mat='turuncu', pah=.002)
    for x in (-1, 1):
        for y in (-1, 1):
            m.boru([(x * .10, y * .10, .02), (x * .40, y * .40, .04)], .015, 'koyu', 8); m.torna([(0, 0), (.032, 0), (.034, .01), (.034, .05), (.026, .06), (.010, .062), (.010, .08), (0, .08)], 16, ['koyu', 'krom'], (x * .4, y * .4, .025), ZE, matfn=lambda c, n: 'krom' if .04 < c.z < .06 else 'koyu'); m.kure(.010, (x * .4, y * .4, .012), 'isikK' if y < 0 else 'isikY', bol=1); m.halka(.215, .006, (x * .4, y * .4, .075), ZE, 'turuncu', 24, 5); kutular(m, [((.205, .008, .008), T(x * .4, y * .4, .07) @ D(k, 'Z') @ T(.11, 0, 0)) for k in (45, 135, 225, 315)], 'koyu')
    for s in (-1, 1): m.boru(yol([(s * .09, .12, -.02), (s * .20, .14, -.16), (s * .21, .14, -.60)], 4), .008, 'koyu', 6); m.boru(yol([(s * .09, -.12, -.02), (s * .20, -.14, -.16), (s * .21, -.14, -.60)], 4), .008, 'koyu', 6); m.boru([(s * .21, -.26, -.62), (s * .21, .26, -.62)], .011, 'lastik', 7)
    m.boru([(0, 0, -.02), (0, 0, -.16)], .02, 'krom', 8); m.kutu((.12, .12, .03), (0, 0, -.165), mat='koyu', pah=.006); [m.boru([(x * .04, y * .04, -.17), (x * .15, y * .15, -.27)], .004, 'ip', 5) for x in (-1, 1) for y in (-1, 1)]
    A = [(-.13, -.13), (.13, -.13), (.13, .13), (-.13, .13)]; bm = bmesh.new(); a = [bm.verts.new((x, y, -.56)) for x, y in A]; b = [bm.verts.new((x * 1.25, y * 1.25, -.27)) for x, y in A]; bm.faces.new(a[::-1])
    for i in range(4): bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.012); m.ekle(bm, 'sari', pah=.004); dolgu(m, [(x * 1.2, y * 1.2, -.29) for x, y in A], .11, 120, 8)
