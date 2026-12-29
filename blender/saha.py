# Saha kenarındaki eşyalar: kulübe, kale iskeleti, çizgi arabası... -Y sahaya bakar.
from araclar import *
from esya import panelli, yazi, yuvarlak


def teker(m, r, g, yer, jant='beyaz', seg=20, don=(0, 0, 90)):
    """lastik + jant; ekseni X"""
    p = [(r * .62, -g / 2), (r * .9, -g / 2), (r * .98, -g * .34), (r, -g * .18), (r, g * .18), (r * .98, g * .34), (r * .9, g / 2), (r * .62, g / 2)]
    m.torna(p, seg, 'lastik', yer, don, kapali=True); m.torna([(0, -g * .28), (r * .3, -g * .34), (r * .62, -g * .16), (r * .64, 0), (r * .62, g * .16), (r * .3, g * .34), (0, g * .28)], seg, jant, yer, don)
    m.silindir(r * .16, g * 1.15, yer, don, 'celik2', 10)
    for i in range(5):
        a = i / 5 * 2 * math.pi; d = r * .42
        for s in (-1, 1): m.silindir(r * .045, .012, (yer[0] + s * g * .27, yer[1] + d * math.cos(a), yer[2] + d * math.sin(a)), don, 'celik2', 6)


def yol(p, n=6):
    """noktalardan geçen yumuşak yol (Catmull-Rom)"""
    p = [Vector(q) for q in p]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    return [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in [k / n for k in range(n)]] + [p[-2]]


KUL = 7.4  # kulübe boyu


@model('saha')
def kulube(m):  # yedek kulübesi: arkası duvara (+Y) dayalı
    m.kutu((KUL + .3, 2.0, .14), (0, .1, .07), mat='beton', pah=.02); m.kutu((KUL + .3, .06, .05), (0, -.9, .14), mat='sari')
    pr = lambda t: ((1.02 - 1.9 * t ** 1.5 - .05), (.15 + 2.15 * min(1, 1.55 * t) - .16 * max(0, t - .64) * 2))  # yan kesit eğrisi
    egri = [(1.0, .14), (1.03, .9), (.98, 1.55), (.78, 2.02), (.38, 2.27), (-.15, 2.33), (-.75, 2.24)]
    for i in range(6):
        x = -KUL / 2 + KUL / 5 * i; m.boru([(x, y, z) for y, z in egri], .045, 'celik', 8)
        m.kutu((.16, .16, .05), (x, .98, .16), mat='celik2')
    for y, z in (egri[0], egri[2], egri[4], egri[6]): m.boru([(-KUL / 2, y, z), (KUL / 2, y, z)], .035, 'celik', 7)
    m.kutu((KUL, .10, .30), (0, -.78, 2.20), (8, 0, 0), 'takimB', .02); m.kutu((KUL - .6, .02, .06), (0, -.845, 2.20), (8, 0, 0), 'takimA')
    m.kutu((KUL - .2, .62, .16), (0, .45, .32), mat='koyu', pah=.02)
    for i in range(9):  # yarış tipi koltuklar
        x = -3.2 + i * .8
        m.kutu((.52, .50, .14), (x, .28, .50), (-6, 0, 0), 'takimB', .04, seg=2); m.kutu((.50, .13, .78), (x, .60, .90), (-14, 0, 0), 'takimB', .04, ust=(.72, .9), seg=2)
        for s in (-1, 1): m.kutu((.09, .20, .56), (x + s * .24, .50, .84), (-14, 0, s * 12), 'koyu', .03, ust=(.8, .7)); m.kutu((.10, .46, .13), (x + s * .27, .27, .57), (-6, 0, 0), 'koyu', .03)
        m.kutu((.30, .10, .19), (x, .73, 1.33), (-14, 0, 0), 'takimA', .035, seg=2); m.kutu((.16, .015, .20), (x, .525, .92), (-14, 0, 0), 'takimA')
        m.kutu((.12, .24, .18), (x, .4, .38), mat='celik2')
    m.kutu((.62, .40, .34), (3.35, -.55, .31), mat='turuncu', pah=.03); m.kutu((.66, .44, .07), (3.35, -.55, .51), mat='beyaz', pah=.02)
    for i in range(6): m.silindir(.036, .22, (3.13 + (i % 3) * .2, -.65 + (i // 3) * .18, .62), (90, 0, 0), 'mavi', 8, r2=.03); m.silindir(.018, .05, (3.13 + (i % 3) * .2, -.65 + (i // 3) * .18, .75), (90, 0, 0), 'beyaz', 7)
    m.kutu((.42, .20, .30), (-3.3, -.5, .30), mat='kirmizi', pah=.03); m.kutu((.16, .21, .05), (-3.3, -.5, .33), mat='beyaz'); m.kutu((.05, .21, .16), (-3.3, -.5, .33), mat='beyaz'); m.boru([(-3.4, -.5, .45), (-3.3, -.5, .52), (-3.2, -.5, .45)], .015, 'koyu', 5)


@model('saha')
def kulube_cam(m):
    e = [(1.0, .2), (1.03, .9), (.98, 1.55), (.78, 2.02), (.38, 2.27), (-.15, 2.33), (-.75, 2.24)]; bm = bmesh.new(); hal = [[bm.verts.new((x, y - .03, z - .02)) for y, z in e] for x in (-KUL / 2, KUL / 2)]
    for j in range(len(e) - 1): bm.faces.new((hal[0][j], hal[0][j + 1], hal[1][j + 1], hal[1][j]))
    m.ekle(bm, 'cam', yumusak=60)
    for x in (-KUL / 2, KUL / 2):
        bm = bmesh.new(); bm.faces.new([bm.verts.new((x, y - .03, z)) for y, z in e + [(-.55, 1.7), (-.35, .9), (-.35, .2)]]); m.ekle(bm, 'cam')


@model('saha')
def kale(m):  # kale çizgisi y=0, ağ +Y'ye; iç ölçü 7,32 × 2,44
    w, h = 3.72, 2.50; r = .06
    m.boru([(-w, 0, 0), (-w, 0, h)], r, 'beyaz', 12); m.boru([(w, 0, 0), (w, 0, h)], r, 'beyaz', 12); m.boru([(-w - .06, 0, h), (w + .06, 0, h)], r, 'beyaz', 12)
    for s in (-1, 1):
        m.kure(.062, (s * w, 0, h), 'beyaz', bol=2); m.silindir(.085, .05, (s * w, 0, .025), (90, 0, 0), 'koyu', 12)
        m.boru([(s * w, .02, h - .03), (s * w, .85, h - .02), (s * w, 1.05, h - .16), (s * w, 2.05, .10)], .028, 'celik', 8)
        m.boru([(s * w, .05, .05), (s * w, 2.08, .05)], .028, 'celik', 8); m.kutu((.10, .5, .12), (s * w, 1.85, .06), mat='sari', pah=.015)
        m.boru([(s * w, 0, 1.2), (s * w, .9, .06)], .016, 'celik', 6)
        for i in range(12): m.kutu((.03, .04, .015), (s * (w - .055), .04, .18 + i * .2), mat='beyaz')
    m.boru([(-w, 2.08, .05), (w, 2.08, .05)], .028, 'celik', 8)
    for i in range(24): m.kutu((.015, .04, .03), (-3.45 + i * .3, .045, h - .055), mat='beyaz')


@model('saha')
def korner(m):
    m.silindir(.05, .02, (0, 0, .01), (90, 0, 0), 'koyu', 10); m.torna([(0, 0), (.018, .0), (.017, .7), (.015, 1.5), (.02, 1.505), (.012, 1.53), (0, 1.535)], 8, 'beyaz', (0, 0, 0), (90, 0, 0))
    for z in (.35, .8): m.silindir(.0195, .12, (0, 0, z), (90, 0, 0), 'takimB', 8)
    m.torna([(0, 0), (.028, 0), (.028, .012), (.021, .020), (.021, .085), (.026, .088), (.026, .096), (.019, .10), (0, .10)], 14, 'siyah', (0, 0, .012), (90, 0, 0)); m.kure(.021, (0, 0, 1.532), 'takimA', bol=2)


@model('saha')
def cizgiaraba(m):  # saha çizgi arabası
    for x, y in ((-.20, .30), (.20, .30), (-.20, -.34), (.20, -.34)): teker(m, .13, .055, (x, y, .13), 'sari', 14)
    m.kutu((.32, .84, .05), (0, 0, .20), mat='kirmizi', pah=.012); m.torna([(0, 0), (.17, 0), (.185, .03), (.185, .30), (.16, .34), (.07, .36), (.07, .39), (0, .39)], 18, 'beyaz', (0, -.05, .23), (90, 0, 0)); m.silindir(.08, .04, (0, -.05, .62), (90, 0, 0), 'mavi', 14)
    m.kutu((.10, .16, .15), (0, .30, .30), mat='koyu', pah=.015); m.silindir(.05, .11, (0, .30, .42), (90, 0, 0), 'celik', 12)
    for s in (-1, 1): m.boru([(s * .15, .36, .22), (s * .17, .62, .70), (s * .19, .80, .98), (s * .19, .92, 1.0)], .015, 'koyu', 7); m.boru([(s * .19, .86, .995), (s * .19, .99, 1.0)], .021, 'lastik', 8)
    m.boru([(-.18, .72, .84), (.18, .72, .84)], .012, 'koyu', 6); m.boru([(.05, -.2, .5), (.12, -.4, .42), (.02, -.44, .10)], .012, 'siyah', 6); m.kutu((.14, .05, .07), (0, -.45, .07), mat='celik2')
    m.kutu((.10, .012, .06), (0, -.24, .42), mat='kirmizi'); m.kutu((.12, .75, .012), (0, -.95, .008), mat='beyaz')


@model('saha')
def elarabasi(m):  # içi biçilmiş ot dolu el arabası
    teker(m, .19, .08, (0, -.62, .19), 'kirmizi', 16)
    bm = bmesh.new(); A = [(-.20, -.36, .36), (.20, -.36, .36), (.24, .30, .34), (-.24, .30, .34)]; B = [(-.33, -.56, .66), (.33, -.56, .66), (.37, .46, .62), (-.37, .46, .62)]
    va, vb = [bm.verts.new(v) for v in A], [bm.verts.new(v) for v in B]; bm.faces.new(va[::-1])
    for i in range(4): bm.faces.new((va[i], va[(i + 1) % 4], vb[(i + 1) % 4], vb[i]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.012); m.ekle(bm, 'yesil', pah=.004)
    m.boru([(-.33, -.56, .66), (.33, -.56, .66), (.37, .46, .62), (-.37, .46, .62), (-.33, -.56, .66)], .014, 'yesil2', 6)
    for s in (-1, 1): m.boru([(s * .06, -.64, .19), (s * .16, -.2, .33), (s * .26, .45, .42), (s * .29, 1.05, .62)], .017, 'celik2', 7); m.boru([(s * .287, .92, .575), (s * .29, 1.08, .63)], .023, 'lastik', 8); m.boru([(s * .24, .30, .38), (s * .27, .40, .02), (s * .27, .20, .02), (s * .2, .1, .34)], .014, 'celik2', 6)
    dolgu(m, [(-.322, -.55, .632), (.322, -.55, .632), (.362, .45, .592), (-.362, .45, .592)], .20, 520, 4)


def dolgu(m, K, h, n, tohum, us=2.6, boy=(.05, .13), G=22):
    """teknenin içini kenardan kenara dolduran biçilmiş çim. K: ağzın dört köşesi, h: ortadaki yığılma"""
    rg = random.Random(tohum); K = [Vector(k) for k in K]; ek = max((K[1] - K[0]).length, (K[2] - K[1]).length)
    def nokta(u, v):
        t = max(0, 1 - abs(2 * u - 1) ** us) * max(0, 1 - abs(2 * v - 1) ** us); p = (K[0] * (1 - u) + K[1] * u) * (1 - v) + (K[3] * (1 - u) + K[2] * u) * v; q = Vector((p.x * 7 / ek, p.y * 7 / ek, tohum * 3.1))
        return p + Vector((0, 0, h * t ** .6 * (.86 + .38 * noise.noise(q)) + h * .12 * noise.noise(q * 2.7) * min(1, t * 4)))
    bm = bmesh.new(); H = [[bm.verts.new(nokta(i / G, j / G)) for j in range(G + 1)] for i in range(G + 1)]
    for i in range(G):
        for j in range(G): bm.faces.new((H[i][j], H[i + 1][j], H[i + 1][j + 1], H[i][j + 1]))
    m.ekle(bm, ['cimB'], yumusak=80); n = int(n * 2.4)
    yap = {k: bmesh.new() for k in ('cimA', 'cimB', 'cimC')}
    for _ in range(n):
        u, v = rg.uniform(.02, .98), rg.uniform(.02, .98); p = nokta(u, v); d = Vector((rg.gauss(0, 1), rg.gauss(0, 1), rg.uniform(.05, .75))).normalized(); L = rg.uniform(*boy); y = d.cross(Vector((0, 0, 1))).normalized() * L * rg.uniform(.032, .058); b = yap[rg.choice(('cimA', 'cimA', 'cimB', 'cimC'))]
        q = [p - y, p + y, p + d * L * .6 + y * .7 + Vector((0, 0, .004)), p + d * L - Vector((0, 0, L * .25))]
        if (q[1] - q[0]).cross(q[3] - q[0]).z < 0: q = [q[1], q[0], p + d * L * .6 - y * .7 + Vector((0, 0, .004)), q[3]]
        b.faces.new([b.verts.new(k) for k in q])
    m.duz = True
    for k, b in yap.items(): m.ekle(b, k)
    m.duz = False


def yigin(m, yer, r, n, tohum, taban=True):
    """biçilmiş çim yığını: kubbe + dışına serpilmiş yapraklar"""
    rg = random.Random(tohum)
    if taban: m.kure(1, yer, 'ot2', (r[0] * .92, r[1] * .92, r[2] * .85), 2)
    bm = {k: bmesh.new() for k in ('ot', 'ot2', 'ot3')}
    for _ in range(n):
        a, u = rg.uniform(0, 6.283), rg.uniform(-.1, 1); c = math.sqrt(max(0, 1 - max(0, u) ** 2)); p = Vector((math.cos(a) * c * r[0], math.sin(a) * c * r[1], u * r[2])) * rg.uniform(.86, 1.03) + Vector(yer)
        d = Vector((rg.gauss(0, 1), rg.gauss(0, 1), rg.gauss(0, .55))).normalized(); y = d.cross(Vector((rg.random(), rg.random(), rg.random()))).normalized() * rg.uniform(.004, .008); L = rg.uniform(.05, .13); b = bm[rg.choice(('ot', 'ot2', 'ot3'))]
        b.faces.new([b.verts.new(q) for q in (p - y, p + y, p + d * L + Vector((0, 0, -.2 * L)))])
    for k, b in bm.items(): m.ekle(b, k)


@model('saha')
def top(m):  # klasik 32 parçalı top: beşgenler koyu
    panelli(m, .1105, bol=2)


@model('saha')
def koni(m):
    m.levha(yuvarlak(.120, .120, .022), .016, 'turuncu', (0, 0, .012), pah=.004); [m.kutu((.03, .03, .008), (x, y, .004), mat='siyah', pah=.002) for x in (-.095, .095) for y in (-.095, .095)]
    m.torna([(.098, 0), (.094, .008), (.088, .012), (.0655, .098), (.0672, .100), (.0672, .102), (.0475, .178), (.0455, .180), (.0245, .272), (.0245, .282), (.0215, .290), (.0160, .290), (.0160, .270), (.030, .20), (0, .19)], 26, ['turuncu', 'beyaz', 'karanlik'], (0, 0, .020), (90, 0, 0), matfn=lambda c, n: 'karanlik' if math.hypot(c.x, c.y) < .0235 and c.z > .2 and n.z > -.2 and math.hypot(c.x, c.y) < .016 else 'beyaz' if .121 < c.z < .199 else 'turuncu')


@model('saha')
def manken(m):  # baraj mankeni
    m.kutu((.42, .30, .03), (0, 0, .015), mat='koyu', pah=.01); m.boru([(0, 0, .02), (0, 0, .7)], .018, 'celik', 7)
    n = [(-.16, .45), (.16, .45), (.18, .95), (.25, 1.05), (.27, 1.42), (.18, 1.53), (.09, 1.57), (.11, 1.70), (.07, 1.82), (-.07, 1.82), (-.11, 1.70), (-.09, 1.57), (-.18, 1.53), (-.27, 1.42), (-.25, 1.05), (-.18, .95)]
    m.govde([(.44, .150, .020, 0), (.47, .165, .030, 0), (.70, .160, .034, 0), (.95, .172, .038, 0), (1.10, .225, .046, 0), (1.34, .262, .052, 0), (1.45, .250, .050, 0), (1.52, .165, .044, 0), (1.555, .085, .036, 0), (1.585, .080, .036, 0), (1.62, .096, .048, 0), (1.70, .110, .056, 0), (1.77, .100, .052, 0), (1.815, .062, .036, 0), (1.83, .02, .016, 0)], 30, ['takimA', 'takimB'], us=2.5, don=(90, 0, 0), matfn=lambda c, n: 'takimB' if c.z < .72 or 1.00 < c.z < 1.10 or 1.24 < c.z < 1.34 else 'takimA')
    for x in (-.045, .045): m.kutu((.004, .10, .24), (x * 2.2, 0, .58), mat='koyu')
    yazi(m, '4', .20, (0, -.0535, 1.20), (90, 0, 0), 'siyah', .003); m.kutu((.30, .20, .018), (0, 0, .034), mat='celik2', pah=.004); [m.silindir(.010, .012, (x, y, .046), (90, 0, 0), 'celik', 6) for x in (-.12, .12) for y in (-.07, .07)]; m.boru([(-.10, 0, .03), (0, 0, .22), (.10, 0, .03)], .010, 'celik2', 6); m.silindir(.030, .06, (0, 0, .45), (90, 0, 0), 'koyu', 12)


@model('saha')
def hortum(m):  # hortum makarası
    for s in (-1, 1):
        m.halka(.34, .016, (s * .22, 0, .48), (0, 0, 90), 'kirmizi', 22, 6); m.boru([(s * .27, -.30, .02), (s * .27, 0, .48), (s * .27, .30, .02), (s * .27, -.30, .02)], .018, 'celik2', 6)
        for a in range(3): k = math.radians(a * 60); m.boru([(s * .22, -.33 * math.cos(k), .48 - .33 * math.sin(k)), (s * .22, .33 * math.cos(k), .48 + .33 * math.sin(k))], .010, 'kirmizi', 5)
    m.boru([(-.27, -.30, .02), (.27, -.30, .02)], .018, 'celik2', 6); m.boru([(-.27, .30, .02), (.27, .30, .02)], .018, 'celik2', 6); m.silindir(.03, .62, (0, 0, .48), (0, 0, 90), 'celik', 8)
    for k in range(3):
        for i in range(8 - k): m.halka(.13 + k * .042, .020, (-.16 + k * .02 + i * .042, 0, .48), (0, 0, 90), 'yesil', 18, 6)
    m.boru(yol([(.1, -.24, .48), (.12, -.30, .20), (.3, -.45, .03), (.9, -.5, .025), (1.3, -.1, .025), (1.0, .35, .025), (1.9, .5, .025)]), .019, 'yesil', 6); m.boru([(1.88, .5, .025), (2.06, .53, .03)], .024, 'pirinc', 8)
    m.boru([(.31, 0, .48), (.36, 0, .48), (.36, .15, .60), (.46, .15, .60)], .012, 'koyu', 6)


@model('saha')
def panoayak(m):  # reklam panosunun arka desteği
    m.kutu((.05, .5, .05), (0, .25, .03), mat='celik2'); m.boru([(0, .02, .92), (0, .45, .05)], .02, 'celik2', 5); m.kutu((.05, .05, .92), (0, .02, .48), mat='celik2')


@model('saha')
def bank(m):  # top toplayıcı oturağı ve yedek top filesi
    m.torna([(0, 0), (.150, 0), (.158, .004), (.158, .018), (.150, .020), (0, .020)], 26, 'koyu', (0, 0, .385), (90, 0, 0)); m.torna([(.150, 0), (.166, .004), (.174, .016), (.174, .034), (.166, .046), (.145, .052), (.06, .048), (.012, .043), (0, .042)], 28, ['takimB', 'takimA'], (0, 0, .404), (90, 0, 0), matfn=lambda c, n: 'takimA' if .020 < c.z - .404 < .031 and math.hypot(c.x, c.y) > .16 else 'takimB', yumusak=50); m.halka(.166, .0028, (0, 0, .449), (90, 0, 0), 'takimA', 28, 6); m.silindir(.012, .006, (0, 0, .449), (90, 0, 0), 'koyu', 12)
    for a in range(4): k = math.radians(45 + a * 90); m.boru([(.10 * math.cos(k), .10 * math.sin(k), .39), (.19 * math.cos(k), .19 * math.sin(k), .02)], .0125, 'celik', 9); m.torna([(0, 0), (.018, 0), (.018, .006), (.0145, .030), (0, .030)], 10, 'lastik', (.191 * math.cos(k), .191 * math.sin(k), 0), (90, 0, 0)); m.kure(.0165, (.1475 * math.cos(k), .1475 * math.sin(k), .2), 'celik', bol=2)
    m.halka(.14, .008, (0, 0, .2), (90, 0, 0), 'celik', 14, 5)


# ---- saha kenarını dolduran küçük eşyalar
@model('saha')
def suluk(m):  # şişelik
    m.kutu((.40, .26, .02), (0, 0, .05), mat='koyu', pah=.005); m.boru([(-.20, 0, .06), (-.20, 0, .30), (.20, 0, .30), (.20, 0, .06)], .010, 'celik2', 7)
    for z in (.12, .17): m.boru([(-.20, -.13, z), (.20, -.13, z), (.20, .13, z), (-.20, .13, z), (-.20, -.13, z)], .006, 'celik2', 5)
    for i in range(6): m.torna([(0, 0), (.036, 0), (.038, .02), (.036, .15), (.026, .175), (.026, .19), (.012, .20), (.012, .225), (0, .228)], 14, ['takimA', 'beyaz', 'takimB'], (-.13 + (i % 3) * .13, -.06 + (i // 3) * .12, .06), (90, 0, 0), matfn=lambda c, n: 'beyaz' if c.z > .25 else 'takimB' if .12 < c.z < .16 else 'takimA')


@model('saha')
def engelcik(m):  # antrenman engeli
    for s in (-1, 1): m.boru([(s * .34, -.12, .012), (s * .34, .12, .012)], .012, 'koyu', 7); m.boru([(s * .34, 0, .012), (s * .34, 0, .32)], .013, 'turuncu', 8)
    m.boru([(-.355, 0, .32), (.355, 0, .32)], .016, 'turuncu', 9); [m.silindir(.0172, .07, (x, 0, .32), (0, 0, 90), 'beyaz', 9) for x in (-.18, 0, .18)]


@model('saha')
def copkutu(m):  # geri dönüşüm kutuları
    for i, r in enumerate(('yesil', 'mavi', 'sari')):
        x = -.46 + i * .46; m.kutu((.40, .38, .74), (x, 0, .42), mat='koyu', pah=.03, ust=(1.06, 1.06), seg=2); m.kutu((.45, .43, .10), (x, 0, .83), mat=r, pah=.035, seg=2, ust=(.9, .9)); m.kutu((.24, .02, .07), (x, -.214, .82), mat='karanlik', pah=.01); m.kutu((.20, .012, .20), (x, -.200, .55), (-1.5, 0, 0), r, .008); m.kutu((.12, .014, .035), (x, -.203, .56), (-1.5, 0, 0), 'beyaz')
    m.boru([(-.66, .1, .05), (.66, .1, .05)], .02, 'celik2', 6)


@model('saha')
def taktik(m):  # taktik tahtası
    m.kutu((1.16, .04, .80), (0, 0, 1.32), (8, 0, 0), 'celik', .012); m.kutu((1.08, .012, .72), (0, -.021, 1.32), (8, 0, 0), 'yesil'); M = matris((0, -.029, 1.32), (8, 0, 0))
    q = lambda *p: M @ Vector(p); L = [((-.5, 0, -.32), (.5, 0, -.32)), ((.5, 0, -.32), (.5, 0, .32)), ((.5, 0, .32), (-.5, 0, .32)), ((-.5, 0, .32), (-.5, 0, -.32)), ((0, 0, -.32), (0, 0, .32))] + [((s * .5, 0, -.18), (s * .34, 0, -.18)) for s in (-1, 1)] + [((s * .34, 0, -.18), (s * .34, 0, .18)) for s in (-1, 1)] + [((s * .34, 0, .18), (s * .5, 0, .18)) for s in (-1, 1)]
    for a, b in L: m.boru([q(*a), q(*b)], .004, 'beyaz', 4)
    m.halka(.09, .004, q(0, 0, 0), (8, 0, 0), 'beyaz', 24, 4)
    for i, (x, z) in enumerate(((-.45, 0), (-.33, .2), (-.33, .07), (-.33, -.07), (-.33, -.2), (-.18, .12), (-.18, -.12), (-.08, 0), (.10, .2), (.10, -.2), (.16, 0))): m.silindir(.024, .014, q(x, -.006, z), (8, 0, 0), 'takimA' if i % 2 else 'takimB', 12)
    m.boru([q(.16, -.01, 0), q(.28, -.01, .06), q(.40, -.01, .03)], .005, 'kirmizi', 5)
    for s in (-1, 1): m.boru([(s * .50, 0, .92), (s * .56, -.30, .03)], .016, 'celik2', 7); m.boru([(s * .50, .05, 1.6), (s * .54, .42, .03)], .016, 'celik2', 7)
    m.kutu((.6, .07, .02), (0, -.075, .93), mat='celik2', pah=.004); [m.silindir(.009, .11, (-.1 + i * .13, -.075, .95), (0, 0, 80), c, 8) for i, c in enumerate(('kirmizi', 'mavi', 'siyah'))]


@model('saha')
def minikale(m):  # antrenman kalesi 1,6 x 1,0
    w, h = .8, 1.0; m.boru([(-w, 0, 0), (-w, 0, h), (w, 0, h), (w, 0, 0)], .028, 'beyaz', 9); m.boru([(-w, 0, .02), (-w, .7, .02), (w, .7, .02), (w, 0, .02)], .020, 'celik2', 8); [m.boru([(s * w, 0, h), (s * w, .7, .02)], .018, 'celik2', 7) for s in (-1, 1)]
    for i in range(1, 12): x = -w + i * 2 * w / 12; m.boru([(x, .01, h), (x, .35, h * .47), (x, .7, .03)], .0045, 'beyaz', 4)
    for i in range(1, 8): t = i / 8; m.boru([(-w, .7 * t, h - (h - .02) * t), (0, .7 * t + .02, h - (h - .02) * t - .02), (w, .7 * t, h - (h - .02) * t)], .0045, 'beyaz', 4)
    for s in (-1, 1): [m.boru([(s * w, .7 * k, .02), (s * w, .7 * k, h * (1 - k))], .0045, 'beyaz', 4) for k in (.2, .4, .6, .8)]


@model('saha')
def cantaci(m):  # antrenman çantası, yelekler, slalom çubukları
    m.govde([(-.36, .10, .09, .14), (-.33, .15, .14, .16), (0, .165, .155, .17), (.33, .15, .14, .16), (.36, .10, .09, .14)], 20, 'takimB', us=3, don=(0, 0, 90)); m.boru(yol([(-.16, -.15, .18), (-.14, -.16, .38), (.14, -.16, .38), (.16, -.15, .18)], 4), .012, 'siyah', 6); [m.kutu((.03, .345, .31), (x, 0, .165), mat='takimA', pah=.01) for x in (-.16, .16)]
    for i, r in enumerate(('sari', 'turuncu', 'sari')): m.kutu((.30, .24, .03), (.62, 0, .02 + i * .032), (0, 0, i * 6 - 5), r, .012, seg=2)
    for i in range(5): m.boru([(-.75 + i * .035, -.55, .02 + (i % 2) * .03), (-.62 + i * .05, .85, .02 + (i % 2) * .03)], .013, ('sari', 'kirmizi')[i % 2], 7)
