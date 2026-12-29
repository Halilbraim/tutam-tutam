# Elde tutulan aletler. Noktalar oyunun eksenlerinde yazılır (x sağ, y yukarı, -z ileri), T() Blender'a çevirir.
from araclar import *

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
