# Elde tutulan aletler. Noktalar oyunun eksenlerinde yazılır (x sağ, y yukarı, -z ileri), T() Blender'a çevirir.
from araclar import *
from satis import civata

T = lambda x, y, z: Vector((x, -z, y))


def cubuk(m, a, b, kesit, mat, seg=14):
    """a'dan b'ye torna edilmiş çubuk. kesit: [(yol 0-1, yarıçap[, malzeme])]"""
    a, b = T(*a), T(*b); d = (b - a).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); gr = {}
    for (t0, r0, *_), (t1, r1, *e) in zip(kesit, kesit[1:]): gr.setdefault(e[0] if e else mat, []).append((t0, r0, t1, r1))
    for mt, l in gr.items():
        bm = bmesh.new()
        for t0, r0, t1, r1 in l:
            h = [[bm.verts.new(a + (b - a) * t + (u * math.cos(k * 2 * math.pi / seg) + v * math.sin(k * 2 * math.pi / seg)) * max(r, 1e-4)) for k in range(seg)] for t, r in ((t0, r0), (t1, r1))]
            for k in range(seg): j = (k + 1) % seg; bm.faces.new((h[0][k], h[0][j], h[1][j], h[1][k]))
        m.ekle(bm, mt, yumusak=48)


def hat(m, n, r, mat, seg=8): m.boru([T(*p) for p in n], r, mat, seg)


def bicak(m, sirt, agiz, kal, yon=(0, 1, 0), oran=.66, mat='celik', agizmat='krom'):
    """sırtı kalın, ağzı bilenmiş namlu: sirt ve agiz aynı sayıda nokta"""
    u = T(*yon).normalized() * kal / 2; S = [T(*p) for p in sirt]; K = [T(*p) for p in agiz]; B = [s.lerp(k, oran) for s, k in zip(S, K)]
    def yuz(l, mt):
        bm = bmesh.new()
        for a, b in l:
            va, vb = [bm.verts.new(p) for p in a], [bm.verts.new(p) for p in b]
            for i in range(len(a) - 1): bm.faces.new((va[i], va[i + 1], vb[i + 1], vb[i]))
        m.ekle(bm, mt, yumusak=20, cift=True)
    yuz([([p + u for p in S], [p + u for p in B]), ([p - u for p in S], [p - u for p in B]), ([p + u for p in S], [p - u for p in S])], mat)
    yuz([([p + u for p in B], K), ([p - u for p in B], K)], agizmat)


def halkayol(cx, cz, a, b, n=22, y=0): return [(cx + a * math.cos(i / n * 2 * math.pi), y, cz + b * math.sin(i / n * 2 * math.pi)) for i in range(n + 1)]


# ---- tırnak makası: ağız z=-.124, kolun mili z=-.095
@model('alet')
def tirnak_alt(m):
    n = [(-.0095, -.010), (.0095, -.010), (.0125, .070), (.0128, .104), (.0118, .122), (-.0118, .122), (-.0128, .104), (-.0125, .070)]
    m.levha(n, .0026, 'krom', T(0, -.0045, 0), (-2, 0, 0), pah=.0006, duzlem='xy'); m.levha([(-.0118, 0), (.0118, 0), (.0112, .0075), (-.0112, .0075)], .0016, 'celik', T(0, -.0012, -.1235), (64, 0, 0), duzlem='xy')
    m.silindir(.0036, .036, T(0, .008, -.095), (90, 0, 0), 'celik', 12); m.silindir(.0056, .003, T(0, -.0085, -.095), (90, 0, 0), 'krom', 14); m.silindir(.0062, .0125, T(0, -.0005, -.004), (90, 0, 0), 'celik2', 14)
    for i in range(5): m.kutu((.012, .0010, .0006), T(0, -.0026, -.030 - i * .004), mat='celik2')
    m.halka(.0085, .0014, T(0, -.004, .016), (0, 0, 0), 'celik', 18, 6); m.boru([T(0, -.004, .024), T(.002, -.012, .031), T(.001, -.022, .034)], .0016, 'celik', 6); m.levha([(-.007, 0), (.007, 0), (.007, -.012), (0, -.020), (-.007, -.012)], .003, 'takimA', T(.001, -.022, .034), pah=.0006, duzlem='xz'); m.kutu((.014, .0034, .005), T(.001, -.028, .034), mat='takimB')


@model('alet')
def tirnak_ust(m):
    n = [(-.0095, -.010), (.0095, -.010), (.0125, .070), (.0040, .078), (.0040, .112), (.0118, .122), (-.0118, .122), (-.0040, .112), (-.0040, .078), (-.0125, .070)]
    m.levha([(-.0095, -.010), (.0095, -.010), (.0125, .070), (.0128, .104), (.0118, .122), (-.0118, .122), (-.0128, .104), (-.0125, .070)], .0024, 'krom', T(0, .0045, 0), (2.2, 0, 0), pah=.0006, duzlem='xy'); m.levha([(-.0118, 0), (.0118, 0), (.0112, .0075), (-.0112, .0075)], .0016, 'celik', T(0, .0090, -.1235), (-64, 0, 0), duzlem='xy')
    m.torna([(.0062, 0), (.0062, .0012), (.0046, .0012), (.0046, 0)], 14, 'celik2', T(0, .0100, -.095), (90, 0, 0), kapali=True)


@model('alet')
def tirnak_kol(m):  # başlangıç noktası mil; kol oyuncuya (+z) uzanır
    n = [(-.0070, .012), (.0070, .012), (.0085, -.030), (.0112, -.066), (.0112, -.104), (.0080, -.111), (-.0080, -.111), (-.0112, -.104), (-.0112, -.066), (-.0085, -.030)]
    m.levha(n, .0032, 'krom', T(0, .002, 0), pah=.0010, duzlem='xy'); m.silindir(.0048, .015, T(0, -.0010, 0), (0, 0, 90), 'celik', 12)
    for i in range(13): m.kutu((.0150, .0011, .0008), T(0, .0038, .066 + i * .0026), (0, 0, 24), 'celik2')
    m.levha([(-.0050, -.020), (.0050, -.020), (.0060, -.054), (-.0060, -.054)], .0006, 'takimB', T(0, .0038, 0), duzlem='xy')


# ---- kâğıt makası: mil (0,0,0), kapalı durum; halka z=+.098
@model('alet')
def makas_a(m):
    N = 12; s, k = [], []
    for i in range(N + 1): t = i / N; z = .012 - .172 * t; s.append((.0095 * (1 - t) ** .75 + .0006, .0016, z)); k.append((-.0080 * (1 - t) ** .6 - .0004, .0016, z))
    bicak(m, s, k, .0026, oran=.62); m.levha([(-.0100, .010), (.0100, .010), (.0125, -.010), (.0165, -.040), (.0090, -.044), (-.0040, -.020)], .0030, 'celik', T(0, .0016, 0), pah=.0007, duzlem='xy')
    # plastik sap ve halka
    hat(m, [(.0060, .0010, .020), (.0100, .0006, .036), (.0140, 0, .052), (.0190, 0, .068)], .0066, 'takimB', 10); hat(m, halkayol(.0270, .098, .0212, .0300), .0055, 'takimB', 10); hat(m, halkayol(.0270, .098, .0168, .0256), .0032, 'takimA', 8)
    m.kutu((.0060, .0100, .0060), T(.0065, 0, .058), mat='koyu', pah=.0014)


@model('alet')
def makas_pim(m):
    m.torna([(0, .0040), (.0050, .0040), (.0072, .0022), (.0072, -.0052), (.0050, -.0066), (0, -.0066)], 20, 'krom', (0, 0, 0), (90, 0, 0)); m.kutu((.0100, .0016, .0012), T(0, .0041, 0), (0, 0, 35), 'siyah'); m.kutu((.0100, .0016, .0012), T(0, -.0040, 0), (0, 0, 35), 'siyah')


# ---- iki elle tutulan çim makası; sağ yarı, sap ekseni (.045,0,.12) -> (.078,0,.315)
@model('alet')
def cim_a(m):
    N = 14; s, k = [], []
    for i in range(N + 1): t = i / N; z = .020 - .330 * t; s.append((.0190 * (1 - t) ** .7 + .0010, .003, z)); k.append((-.0190 * (1 - t) ** .5 - .0006, .003, z))
    bicak(m, s, k, .0052, oran=.64); m.levha([(-.018, .020), (.019, .020), (.026, -.022), (.036, -.062), (.022, -.066), (.002, -.034)], .0066, 'celik2', T(0, .003, 0), pah=.0014, duzlem='xy')
    for i in range(9): m.levha([(-.0040, 0), (.0040, 0), (.0040, .004), (-.0040, .004)], .0004, 'celik2', T(.004, .0060, -.03 - i * .022), duzlem='xy')
    hat(m, [(.0250, .002, .052), (.0330, .001, .078), (.0420, 0, .105)], .0078, 'koyu', 10); m.torna([(0, .016), (.0110, .016), (.0110, 0), (0, 0)], 12, 'lastik', T(.0105, 0, .070), (0, 0, 90))
    cubuk(m, (.0405, 0, .100), (.0810, 0, .332), [(0, 0), (0, .0140), (.02, .0152), (.10, .0152), (.115, .0140), (.12, .0160, 'ahsap'), (.22, .0172, 'ahsap'), (.45, .0188, 'ahsap'), (.70, .0174, 'ahsap'), (.86, .0190, 'ahsap'), (.94, .0205, 'takimB'), (.99, .0175, 'takimB'), (1.0, 0, 'takimB')], 'celik', 16)
    for t in (.30, .36): cubuk(m, (.0405 + .0405 * t, 0, .100 + .232 * t), (.0405 + .0405 * (t + .012), 0, .100 + .232 * (t + .012)), [(0, 0), (0, .0189), (1, .0189), (1, 0)], 'ahsap2', 16)


@model('alet')
def cim_pim(m):
    m.torna([(0, .0095), (.0070, .0095), (.0118, .0068), (.0118, -.0068), (.0070, -.0095), (0, -.0095)], 6, 'krom', (0, 0, 0), (90, 0, 0)); m.torna([(0, .0074), (.0165, .0074), (.0165, .0058), (0, .0058)], 22, 'celik2', (0, 0, 0), (90, 0, 0)); m.silindir(.0045, .024, (0, 0, 0), (90, 0, 0), 'celik', 10)


# ---- orak: sap y ekseninde, merkez (0,0,0); hilal -x'e doğru açılır
@model('alet')
def orak(m):
    N = 22; s, k = [], []
    for i in range(N + 1):
        t = i / N; a = -.42 + t * 3.15; r = 1 - .20 * math.sin(min(1, t * 1.02) * math.pi) ** .8 - .012 * (1 - t); X, Y = math.cos(a), math.sin(a); s.append((.172 * X - .152, .205 * Y + .225, 0)); k.append((.172 * r * X - .152, .205 * r * Y + .225, 0))
    bicak(m, s, k, .0052, (0, 0, 1), .58); hat(m, [(.0, .070, 0), (.0, .108, 0), (.004, .132, 0), (.006, .150, 0)], .0062, 'koyu', 10)
    cubuk(m, (0, -.098, 0), (0, .092, 0), [(0, 0), (0, .0170), (.04, .0225), (.12, .0215), (.24, .0168), (.45, .0190), (.66, .0172), (.80, .0165), (.81, .0182, 'celik'), (.97, .0165, 'celik'), (1, .010, 'celik'), (1, 0, 'celik')], 'ahsap', 18)
    for t in (.17, .74): cubuk(m, (0, -.098 + .19 * t, 0), (0, -.098 + .19 * (t + .016), 0), [(0, 0), (0, .0206 if t < .5 else .0176), (1, .0202 if t < .5 else .0176), (1, 0)], 'ahsap2', 18)
    m.silindir(.0035, .038, T(0, .072, 0), (0, 0, 0), 'pirinc', 8); m.boru([T(0, -.096, 0), T(.012, -.120, .004), T(.004, -.150, .010), T(-.010, -.128, .004), T(0, -.098, 0)], .0022, 'takimB', 6)


# ---- tırpan
@model('alet')
def tirpan(m):
    yol = [(.52, .06, .20), (.46, -.05, -.12), (.37, -.17, -.50), (.24, -.38, -1.0), (.12, -.54, -1.42)]; hat(m, yol, .0165, 'ahsap', 12)
    for p, q in (((.120, -.540, -1.42), (.140, -.514, -1.35)), ((.250, -.364, -.962), (.262, -.345, -.918)), ((.385, -.149, -.436), (.394, -.136, -.394))): cubuk(m, p, q, [(0, 0), (0, .0205), (1, .0205), (1, 0)], 'celik', 14); m.silindir(.0045, .052, T(*[(a + b) / 2 for a, b in zip(p, q)]), (0, 90, 0), 'krom', 6)
    N = 22; s, k, r = [], [], []
    for i in range(N + 1):
        t = i / N; x = .130 - .86 * t; z = -1.42 - .235 * math.sin(t * 2.25); y = -.560 + .012 * math.sin(t * 3); g = .098 * (1 - t) ** .55 + .003; s.append((x, y + .006, z)); k.append((x + .015 * t, y - .012, z + g)); r.append((x, y + .008, z - .001))
    bicak(m, s, k, .0050, (0, 1, .2), .74); hat(m, r, .0050, 'celik2', 8); hat(m, [(.128, -.545, -1.36), (.132, -.556, -1.40), (.120, -.556, -1.425), (.080, -.553, -1.445)], .0095, 'koyu', 8)
    tut(m, (.4130, -.108, -.318), (.395, -.030, -.345)); tut(m, (.2830, -.3125, -.835), (.232, -.230, -.852))


def tut(m, a, b):
    """tırpan tutamağı: kelepçe + torna tahta sap"""
    d = [q - p for p, q in zip(a, b)]; u = math.sqrt(sum(x * x for x in d)); d = [x / u for x in d]; p = lambda t: tuple(q + x * t for q, x in zip(a, d))
    m.kure(.024, T(*a), 'celik2', bol=2); cubuk(m, a, p(.150), [(0, .010), (.14, .010), (.15, .0150, 'ahsap2'), (.24, .0175, 'ahsap2'), (.55, .0182, 'ahsap2'), (.86, .0172, 'ahsap2'), (.93, .0205, 'ahsap2'), (.99, .0170, 'ahsap2'), (1, 0, 'ahsap2')], 'celik', 14)


# ---- misinalı tırpan (motorlu)
@model('alet')
def misina(m):
    hat(m, [(.128, .010, .10), (.105, -.075, -.14), (.055, -.270, -.56), (.030, -.370, -.76), (.012, -.450, -.93), (.004, -.500, -1.02)], .0125, 'celik', 12); cubuk(m, (.145, .070, .270), (.118, -.030, -.010), [(0, 0), (0, .0215), (.04, .0230), (.10, .0205), (.9, .0200), (.96, .0230), (1, .0215), (1, 0)], 'lastik', 16)
    for i in range(9): t = .2 + i * .075; cubuk(m, (.145 - .027 * t, .070 - .100 * t, .270 - .280 * t), (.145 - .027 * (t + .03), .070 - .100 * (t + .03), .270 - .280 * (t + .03)), [(0, 0), (0, .0215), (1, .0215), (1, 0)], 'koyu', 16)
    m.kutu((.020, .075, .012), T(.131, -.012, .165), (-18, 0, 0), 'kirmizi', .004)
    # motor
    m.kutu((.165, .150, .150), T(.148, .125, .385), mat='turuncu', pah=.030, seg=3); m.kutu((.135, .060, .160), T(.148, .125, .480), mat='koyu', pah=.02, seg=2); m.kutu((.120, .110, .055), T(.148, .035, .400), mat='beyaz', pah=.018, seg=2); m.silindir(.017, .02, T(.095, .040, .345), (0, 0, 0), 'siyah', 14)
    for i in range(7): m.kutu((.085, .100, .0045), T(.148, .208 + i * .0095, .385), mat='celik2', pah=.001)
    m.silindir(.020, .075, T(.148, .245, .385), (90, 0, 0), 'celik', 14); m.boru([T(.148, .285, .385), T(.165, .300, .370), T(.190, .285, .350)], .005, 'siyah', 7); m.silindir(.055, .02, T(.148, .125, .565), mat='turuncu', seg=20)
    for i in range(6): a = i * math.pi / 3; m.kutu((.060, .006, .008), T(.148 + .022 * math.cos(a), .125 + .022 * math.sin(a), .577), (0, -math.degrees(a), 0), 'koyu')
    m.kutu((.036, .014, .012), T(.148, .165, .582), mat='siyah', pah=.004); m.kutu((.070, .040, .060), T(.238, .125, .390), mat='celik', pah=.012); [m.kutu((.005, .046, .008), T(.274, .125, .368 + i * .015), mat='siyah') for i in range(4)]; m.kutu((.110, .004, .030), T(.148, .201, .330), mat='beyaz')
    # yarım ay tutamak, kablo, siper
    hat(m, [(.074, -.190, -.385), (.010, -.140, -.375), (-.002, -.075, -.365), (.030, -.030, -.358), (.095, -.018, -.355), (.150, -.045, -.360), (.158, -.110, -.370), (.110, -.175, -.383), (.074, -.190, -.385)], .0100, 'koyu', 10); cubuk(m, (.018, -.034, -.358), (.108, -.018, -.355), [(0, 0), (0, .0165), (.05, .0178), (.95, .0178), (1, .0165), (1, 0)], 'lastik', 14); m.kutu((.040, .050, .040), T(.078, -.182, -.385), (24, 0, 0), 'koyu', .008)
    hat(m, [(.150, .030, .30), (.150, -.030, .12), (.120, -.085, -.10), (.075, -.262, -.50)], .0035, 'siyah', 6)
    bm = bmesh.new(); h = []
    for i in range(15):
        a = math.radians(-12 + i * 204 / 14); c, s = math.cos(a), math.sin(a); h.append([bm.verts.new(T(r * c, y, -1.05 + r * s)) for r, y in ((.030, -.492), (.110, -.488), (.158, -.505), (.166, -.560))])
    for p, q in zip(h, h[1:]): [bm.faces.new((p[j], p[j + 1], q[j + 1], q[j])) for j in range(3)]
    m.ekle(bm, 'turuncu', yumusak=50, cift=True); cubuk(m, (.004, -.480, -1.030), (0, -.535, -1.055), [(0, 0), (0, .024), (.3, .034), (1, .034), (1, 0)], 'celik2', 14); m.kutu((.050, .004, .024), T(0, -.484, -.955), mat='sari')


@model('alet')
def misina_kafa(m):  # dönen başlık, ekseni y
    m.torna([(0, .030), (.034, .030), (.046, .018), (.046, -.012), (.036, -.026), (.014, -.034), (0, -.034)], 20, ['siyah', 'turuncu'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'turuncu' if c.z < -.022 else 'siyah')
    for i in range(8): a = i * math.pi / 4; m.kutu((.008, .012, .024), (.044 * math.cos(a), .044 * math.sin(a), 0), (0, 0, math.degrees(a)), 'koyu', .002)
    for s in (-1, 1): m.boru([(s * .044, 0, 0), (s * .12, s * .012, -.004), (s * .215, s * .040, -.012)], .0016, 'sari', 5)

# ================================================================ çit makası: cim ile aynı sap ekseni, uzun ve ince dalgalı ağız
from makine import kutular
DN = lambda a, e: Matrix.Rotation(math.radians(a), 4, e)


@model('alet')
def cit_a(m):
    N = 44; s, k = [], []
    for i in range(N + 1):
        t = i / N; z = .016 - .452 * t; s.append((.0165 * (1 - t) ** .55 + .0012, .003, z)); k.append((-.0155 * (1 - t) ** .42 - .0008 + .0016 * math.sin(t * 62) * min(1, t * 9) * (1 - t) ** .3, .003, z))
    bicak(m, s, k, .0050, oran=.60); m.levha([(-.017, .018), (.018, .018), (.025, -.022), (.036, -.060), (.022, -.066), (.002, -.034)], .0068, 'koyu', T(0, .003, 0), pah=.0016, duzlem='xy')
    hat(m, [(.0120, .0062, -.02), (.0100, .0062, -.16), (.0062, .0062, -.30)], .0014, 'celik2', 6)  # sırt boyunca sertleştirme oluğu
    hat(m, [(.0250, .002, .050), (.0330, .001, .078), (.0420, 0, .105)], .0074, 'celik', 10); m.torna([(0, .017), (.0125, .017), (.0140, .010), (.0125, .002), (.0090, 0), (0, 0)], 16, 'lastik', T(.0095, 0, .070), (0, 0, 90))
    cubuk(m, (.0405, 0, .098), (.0835, 0, .345), [(0, 0), (0, .0125), (.03, .0150, 'takimB'), (.10, .0160, 'takimB'), (.13, .0150, 'takimB'), (.14, .0165, 'lastik'), (.24, .0182, 'lastik'), (.50, .0194, 'lastik'), (.74, .0180, 'lastik'), (.88, .0200, 'lastik'), (.92, .0215, 'takimB'), (.975, .0200, 'takimB'), (1.0, .010, 'takimB'), (1.0, 0, 'takimB')], 'celik', 18)
    for i in range(9): t = .27 + i * .066; cubuk(m, (.0405 + .043 * t, 0, .098 + .247 * t), (.0405 + .043 * (t + .012), 0, .098 + .247 * (t + .012)), [(0, 0), (0, .0200), (1, .0200), (1, 0)], 'takimA' if i in (0, 8) else 'siyah', 16)


# ================================================================ akülü çim makası: tek elle tutulan gövde, önde geniş dişli bıçak
def disler(n, en, boy, kok):
    """düz kenarlı tarak: (x, z) çokgeni; z ileri"""
    P = [(-en, 0), (-en, kok)]; w = 2 * en / n
    for i in range(n): x = -en + i * w; P += [(x + w * .12, kok), (x + w * .36, kok + boy), (x + w * .64, kok + boy), (x + w * .88, kok)]
    return P + [(en, kok), (en, 0)]


@model('alet')
def akulu(m):
    G = [(-.118, .020, .020, .004), (-.108, .030, .030, .003), (-.060, .034, .034, -.002), (.010, .034, .032, -.006), (.060, .032, .028, -.012), (.100, .034, .020, -.021), (.122, .040, .012, -.028), (.130, .038, .008, -.030)]; Y = Yuzey(G, us=3.2); m.govde(Y.sik(30), 32, 'takimB', us=3.2, yumusak=60)
    # üstteki tutamak: önde ve arkada gövdeye iner
    hat(m, [(0, .020, .104), (0, .048, .108), (0, .074, .092), (0, .083, .060), (0, .084, .010), (0, .080, -.036), (0, .060, -.064), (0, .020, -.070)], .0125, 'takimB', 14); cubuk(m, (0, .0835, .070), (0, .0815, -.030), [(0, .010), (0, .0150), (.06, .0165), (.5, .0172), (.94, .0165), (1, .0150), (1, .010)], 'lastik', 18)
    m.kutu((.014, .040, .014), T(0, .066, -.004), (3, 0, 0), 'takimA', .005, seg=2); m.silindir(.0052, .036, T(0, .083, -.046), (0, 0, 90), 'takimA', 12)
    # akü, göstergesi, havalandırma, bıçak yuvası
    m.kutu((.052, .066, .040), T(0, -.004, .098), mat='siyah', pah=.008, seg=3); m.kutu((.030, .010, .008), T(0, .018, .116), mat='koyu', pah=.002)
    for i in range(3): m.kutu((.0045, .0022, .0045), T(-.008 + i * .008, .0035, .1318), mat='isikY', pah=0)
    for s in (-1, 1): [m.kutu((.003, .0035, .022), T(s * .0338, -.002, .046 - i * .008), mat='siyah') for i in range(5)]; m.levha([(-.050, -.006), (.050, .002), (.050, .006), (-.050, 0)], .0014, 'takimA', T(s * .0343, 0, -.02), pah=0, duzlem='yz')
    m.levha([(-.040, .100), (.040, .100), (.064, .138), (.066, .158), (-.066, .158), (-.064, .138)], .016, 'koyu', T(0, -.030, 0), pah=.004, duzlem='xy'); m.levha(disler(7, .070, .034, .164), .0026, 'celik', T(0, -.0365, 0), pah=.0006, duzlem='xy')
    for s in (-1, 1): m.silindir(.0042, .004, T(s * .040, -.0215, -.146), (90, 0, 0), 'krom', 8)


@model('alet')
def akulu_bicak(m): m.levha(disler(6, .062, .032, .164), .0024, 'krom', T(0, -.0338, 0), pah=.0006, duzlem='xy')


# ================================================================ motorlu çit budayıcı: arkada motor ve tetik, önde halka tutamak, iki yanı dişli uzun lama
BK, BU = (.045, -.125, -.215), (-.020, -.500, -1.130)  # lamanın kökü ve ucu


def lama(m, kal, en, kay, mat, dis, yuk):
    a, b = T(*BK), T(*BU); L = (b - a).length; f = (b - a).normalized(); x = Vector((1, 0, 0)); x = (x - f * x.dot(f)).normalized(); R = Matrix((x, f, x.cross(f))).transposed().to_4x4(); M = Matrix.Translation(a) @ R
    n = 24; P, Q = [(en, 0)], [(-en, L * .985)]
    for i in range(n): y = .05 + kay + i * (L - .07) / n; P += [(en, y), (en + dis, y + .006), (en + dis, y + .016), (en, y + .022)]; Q += [(-en, L + .05 - .07 - y + .022), (-en - dis, L + .05 - .07 - y + .016), (-en - dis, L + .05 - .07 - y + .006), (-en, L + .05 - .07 - y)]
    bm = bmesh.new(); C = P + [(en, L * .985), (en * .4, L)] + [(-en * .4, L)] + [q for q in Q if q[1] > .03] + [(-en, 0)]; us, al = [[bm.verts.new(M @ Vector((u, v, yuk + s * kal / 2))) for u, v in C] for s in (1, -1)]
    bm.faces.new(us); bm.faces.new(al[::-1]); k = len(C); [bm.faces.new((us[i], al[i], al[(i + 1) % k], us[(i + 1) % k])) for i in range(k)]; m.ekle(bm, mat, .0006); return M, L


@model('alet')
def budayici(m):
    M, L = lama(m, .0042, .0165, 0, 'celik2', .016, -.0035); kutular(m, [((.020, L * .90, .0050), M @ Matrix.Translation((0, L * .47, .0055)))], 'celik', .0012); kutular(m, [((.010, .010, .004), M @ Matrix.Translation((0, .10 + i * .15, .0092)) @ DN(45, 'Z')) for i in range(6)], 'krom', .001)
    kutular(m, [((.064, .020, .018), M @ Matrix.Translation((0, L + .004, 0)))], 'siyah', .005)
    # dişli kutusu, motor, fan kapağı, depo
    kutular(m, [((.088, .125, .046), M @ Matrix.Translation((0, -.018, .006)))], 'celik', .014); civata(m, [M @ Vector((s * .032, y, .030)) for s in (-1, 1) for y in (-.060, .030)], 'z', 'krom', .009)
    m.kutu((.150, .170, .125), T(.055, -.070, -.045), mat='turuncu', pah=.030, seg=4); m.kutu((.128, .120, .070), T(.055, .012, -.040), mat='koyu', pah=.022, seg=3); m.kutu((.120, .085, .070), T(.055, -.115, .060), mat='beyaz', pah=.020, seg=3); m.torna([(0, .010), (.014, .010), (.016, .002), (.016, 0), (0, 0)], 16, 'siyah', T(-.008, -.110, .062), (0, 0, 90))
    for i in range(7): m.kutu((.100, .0045, .078), T(.055, .010, -.088 + i * .0105), mat='celik2', pah=.001)
    m.torna([(0, .012), (.030, .012), (.056, .006), (.062, -.004), (0, -.004)], 30, 'turuncu', T(.131, -.070, -.045), (0, 0, -90)); kutular(m, [((.006, .034, .006), Matrix.Translation(T(.1425, -.070, -.045)) @ DN(i * 36, 'X') @ Matrix.Translation((0, .034, 0))) for i in range(10)], 'siyah', .001); m.kutu((.012, .030, .012), T(.143, -.030, -.005), mat='siyah', pah=.004)
    m.kutu((.042, .070, .050), T(-.030, -.040, -.060), mat='celik', pah=.010, seg=2); [m.kutu((.004, .010, .040), T(-.052, -.040, -.082 + i * .014), mat='karanlik') for i in range(4)]
    # arka tutamak (tetikli) ve öndeki halka
    hat(m, [(.060, -.060, .075), (.062, .000, .098), (.064, .034, .130), (.066, .030, .215), (.066, -.010, .262), (.064, -.080, .262), (.060, -.118, .215), (.058, -.125, .100)], .0150, 'koyu', 14); cubuk(m, (.0645, .0345, .125), (.066, .0265, .225), [(0, .012), (0, .0180), (.08, .0195), (.5, .0200), (.92, .0195), (1, .0180), (1, .012)], 'lastik', 18); m.kutu((.013, .050, .020), T(.065, .008, .165), (4, 0, 0), 'kirmizi', .005, seg=2)
    hat(m, [(-.055, -.135, -.190), (-.066, -.060, -.205), (-.050, .006, -.220), (.000, .030, -.226), (.090, .030, -.226), (.145, .006, -.220), (.160, -.060, -.205), (.150, -.135, -.190)], .0105, 'koyu', 12); cubuk(m, (-.012, .0305, -.226), (.100, .0305, -.226), [(0, .010), (0, .0165), (.05, .0178), (.95, .0178), (1, .0165), (1, .010)], 'lastik', 16)
    bm = bmesh.new(); H = [[bm.verts.new(T(x, y, -.262 - .018 * math.cos((x - .05) * 9) + (y + .05) * .10)) for x in (-.085 + i * .027 for i in range(11))] for y in (-.110, -.060, -.005, .030)]
    for a, b in zip(H, H[1:]): [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for i in range(10)]
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.004); m.ekle(bm, 'siyah', yumusak=60); m.kutu((.060, .002, .020), T(.050, -.030, -.283), mat='sari')


@model('alet')
def budayici_bicak(m): lama(m, .0036, .0150, .012, 'krom', .0165, .0010)
