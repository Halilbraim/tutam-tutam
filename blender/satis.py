# Çim alım makinesi: soldan bantla çim alır, presler, sağdan balya verir. -Y oyuncuya (sahaya) bakar.
from araclar import *
from saha import yigin, dolgu

BANT = ((-2.95, .42), (-1.22, 2.42))  # bant yolu (x, z): alt ve üst tambur ekseni


def civata(m, n, yon='y', mat='celik2', r=.018):
    for p in n: m.silindir(r, .02, p, (0, 0, 0) if yon == 'y' else (90, 0, 0) if yon == 'z' else (0, 0, 90), mat, 6)


def panel(m, boy, yer, mat, n=9):
    """büyük yüzlü kutu: gömülü gölge yalnız kenarda kalsın diye bölünür"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n, use_grid_fill=True)
    for v in bm.verts: v.co = Vector([c * b + y for c, b, y in zip(v.co, boy, yer)])
    m.ekle(bm, mat)


@model('satis')
def satis(m):
    # ---- kızak ve platform
    for y in (-.66, .66):
        m.kutu((4.0, .16, .03), (.1, y, .055), mat='koyu'); m.kutu((4.0, .16, .03), (.1, y, .185), mat='koyu'); m.kutu((4.0, .03, .12), (.1, y, .12), mat='koyu')
    for x in (-1.8, -.6, .6, 2.0): m.kutu((.12, 1.3, .10), (x, 0, .12), mat='koyu', pah=.01); [m.silindir(.09, .05, (x, y, .025), (90, 0, 0), 'lastik', 12) for y in (-.66, .66)]
    m.kutu((4.05, 1.52, .035), (.1, 0, .215), mat='celik2', pah=.006)
    for i in range(27): m.kutu((.075, .02, .07), (-1.86 + i * .15, -.765, .20), (0, 28, 0), 'sari' if i % 2 else 'siyah')
    # ---- pres gövdesi
    panel(m, (2.0, 1.12, 1.26), (-.45, .04, .87), 'yesil', 11); m.kutu((2.06, 1.18, .10), (-.45, .04, .30), mat='yesil2', pah=.02); m.kutu((2.06, 1.18, .07), (-.45, .04, 1.49), mat='yesil2', pah=.018)
    for x in (-1.36, -.62, .46):
        m.kutu((.07, .05, 1.10), (x, -.545, .88), mat='yesil2', pah=.012); m.kutu((.07, .05, 1.10), (x, .625, .88), mat='yesil2', pah=.012); civata(m, [(x, -.575, z) for z in (.42, .72, 1.04, 1.36)])
    m.kutu((1.98, .02, .05), (-.45, -.53, 1.41), mat='sari'); m.kutu((1.98, .02, .02), (-.45, -.53, 1.36), mat='krem')
    # gözetleme camı: içeride dönen çim
    m.torna([(.30, -.03), (.30, .04), (.27, .06), (.225, .055), (.22, -.03)], 28, 'krom', (-1.0, -.555, .92), (180, 0, 0), kapali=True); civata(m, [(-1.0 + .262 * math.cos(a), -.618, .92 + .262 * math.sin(a)) for a in [i * math.pi / 5 for i in range(10)]], r=.013)
    m.silindir(.225, .02, (-1.0, -.535, .92), mat='karanlik', seg=20); yigin(m, (-1.0, -.53, .84), (.17, .05, .16), 90, 9); m.kutu((.30, .015, .035), (-1.0, -.60, .92), (0, 35, 0), 'krom')
    # volan yatağı, koruma çemberi, kayış ve küçük kasnak
    vx, vz = -.08, .92
    m.silindir(.10, .22, (vx, -.60, vz), mat='koyu', seg=16); m.halka(.485, .014, (vx, -.80, vz), mat='sari', seg=32, ks=6); m.halka(.485, .014, (vx, -.62, vz), mat='sari', seg=32, ks=6)
    for i in range(12): a = i * math.pi / 6; m.boru([(vx + .485 * math.cos(a), -.62, vz + .485 * math.sin(a)), (vx + .485 * math.cos(a), -.80, vz + .485 * math.sin(a))], .009, 'sari', 5)
    for k in (0, 60, 120): a = math.radians(k + 15); m.boru([(vx - .485 * math.cos(a), -.81, vz - .485 * math.sin(a)), (vx, -.835, vz), (vx + .485 * math.cos(a), -.81, vz + .485 * math.sin(a))], .008, 'sari', 5)
    # ---- huni
    alt, ust = (.42, .36), (.80, .58); c = (-.78, .04); z0, z1 = 1.52, 2.18; bm = bmesh.new(); K = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    a = [bm.verts.new((c[0] + x * alt[0], c[1] + y * alt[1], z0)) for x, y in K]; b = [bm.verts.new((c[0] + x * ust[0], c[1] + y * ust[1], z1)) for x, y in K]; d = [bm.verts.new((c[0] + x * ust[0], c[1] + y * ust[1], z1 + .16)) for x, y in K]
    for i in range(4): j = (i + 1) % 4; bm.faces.new((a[i], a[j], b[j], b[i])); bm.faces.new((b[i], b[j], d[j], d[i]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.022); m.ekle(bm, 'celik', pah=.006)
    r = [(c[0] + x * ust[0], c[1] + y * ust[1], z1 + .165) for x, y in K]; [m.boru([r[i], r[(i + 1) % 4]], .026, 'sari', 8) for i in range(4)]; [m.kure(.028, p, 'sari', bol=2) for p in r]
    for x in (-.5, 0, .5): m.boru([(c[0] + x * alt[0] * 1.2, c[1] - alt[1] - .02, z0 + .03), (c[0] + x * ust[0] * 1.2, c[1] - ust[1] - .015, z1)], .014, 'celik2', 5)
    m.kutu((.90, .80, .06), (c[0], c[1], 1.55), mat='koyu', pah=.012); civata(m, [(c[0] + x * .41, c[1] - .37, 1.59) for x in (-.9, -.3, .3, .9)], 'z')
    dolgu(m, [(c[0] + x * ust[0] * .985, c[1] + y * ust[1] * .98, z1 + .10) for x, y in K], .24, 420, 3)
    # ---- bant: şase, tamburlar, ayak, alt tekne
    (x0, h0), (x1, h1) = BANT; L = math.hypot(x1 - x0, h1 - h0); e = math.degrees(math.atan2(h1 - h0, x1 - x0)); ox, oz = (x0 + x1) / 2, (h0 + h1) / 2; nx, nz = -math.sin(math.radians(e)), math.cos(math.radians(e))
    for s in (-1, 1):
        m.kutu((L + .22, .035, .20), (ox + nx * .01, .04 + s * .30, oz + nz * .01), (0, -e, 0), 'sari', .008); m.kutu((L + .1, .02, .10), (ox + nx * .16, .04 + s * .30, oz + nz * .16), (0, -e, 0), 'celik', .004)
        civata(m, [(x0 + (x1 - x0) * t, .04 + s * .325, h0 + (h1 - h0) * t) for t in (.12, .31, .5, .69, .88)], 'y', 'koyu', .022)
    for d2, mt in ((.085, 'lastik'), (-.085, 'lastik')): m.kutu((L, .54, .014), (ox + nx * d2, .04, oz + nz * d2), (0, -e, 0), mt)
    for x, h in BANT: m.silindir(.088, .56, (x, .04, h), mat='lastik', seg=16); m.silindir(.03, .74, (x, .04, h), mat='krom', seg=10); [m.kutu((.12, .04, .12), (x, .04 + s * .345, h), mat='koyu', pah=.012) for s in (-1, 1)]
    for s in (-1, 1): m.boru([(-2.15, .04 + s * .3, 1.32), (-2.25, .04 + s * .42, .03)], .026, 'koyu', 7); m.boru([(-2.15, .04 + s * .3, 1.32), (-1.75, .04 + s * .36, .24)], .022, 'koyu', 7)
    m.boru([(-2.21, -.34, .52), (-2.21, .42, .52)], .018, 'koyu', 6)
    m.kutu((.26, .20, .20), (x1 + .02, .54, h1 - .02), mat='mavi', pah=.03); m.silindir(.085, .22, (x1 + .02, .72, h1 - .02), mat='mavi', seg=14); [m.halka(.088, .006, (x1 + .02, .64 + i * .035, h1 - .02), mat='mavi', seg=14, ks=4) for i in range(5)]
    bm = bmesh.new(); A = [(-3.12, -.26), (-2.70, -.26), (-2.70, .34), (-3.12, .34)]; B = [(-3.42, -.46), (-2.62, -.46), (-2.62, .54), (-3.42, .54)]; va = [bm.verts.new((x, y, .22)) for x, y in A]; vb = [bm.verts.new((x, y, .62)) for x, y in B]; bm.faces.new(va[::-1])
    for i in range(4): j = (i + 1) % 4; bm.faces.new((va[i], va[j], vb[j], vb[i]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.02); m.ekle(bm, 'yesil', pah=.005); [m.boru([(*B[i], .62), (*B[(i + 1) % 4], .62)], .02, 'sari', 7) for i in range(4)]
    for x, y in ((-3.05, -.2), (-2.75, -.2), (-2.75, .28), (-3.05, .28)): m.kutu((.05, .05, .24), (x, y, .11), mat='koyu')
    dolgu(m, [(-3.115, -.25, .235), (-2.71, -.25, .235), (-2.71, .33, .235), (-3.115, .33, .235)], .012, 60, 12, boy=(.05, .11), G=5)
    # ---- hidrolik: silindirler, bakır borular, hortum, vana, gösterge
    for y in (-.16, .24):
        m.silindir(.085, .52, (.22, y, 1.68), (0, 0, 90), 'celik', 18); [m.silindir(.10, .05, (x, y, 1.68), (0, 0, 90), 'koyu', 18) for x in (-.02, .47)]; m.kutu((.07, .16, .20), (.53, y, 1.63), mat='yesil2', pah=.015)
        for q in (-.06, .06): m.boru([(-.02, y + q, 1.62), (.47, y + q, 1.62)], .010, 'krom', 5)
    m.kutu((.10, .60, .28), (.56, .04, 1.62), mat='yesil2', pah=.02); m.kutu((.16, .24, .14), (.38, .47, 1.60), mat='celik2', pah=.02)
    def egriboru(n, r, mat): m.boru(yuvarla(n), r, mat, 8)
    egriboru([(.40, -.16, 1.77), (.40, -.16, 1.88), (.40, .24, 1.88), (.40, .24, 1.77)], .014, 'bakir'); egriboru([(.06, .24, 1.77), (.06, .24, 1.92), (.06, .56, 1.92), (.06, .66, 1.5), (.06, .66, .5)], .014, 'bakir'); egriboru([(.40, .04, 1.88), (.40, .04, 1.99), (.62, -.2, 1.99), (.62, -.55, 1.75), (.62, -.58, 1.3), (.58, -.56, .7), (.58, -.54, .45)], .016, 'bakir')
    egriboru([(.40, .5, 1.67), (.44, .58, 1.86), (.60, .62, 1.7), (.62, .60, 1.2), (.58, .58, .6)], .022, 'siyah'); egriboru([(-.02, -.5, 1.53), (-.02, -.56, 1.62), (.10, -.58, 1.62), (.12, -.42, 1.62)], .018, 'siyah')
    m.kutu((.10, .10, .10), (.62, -.57, 1.05), mat='pirinc', pah=.012); m.silindir(.012, .12, (.62, -.66, 1.05), mat='krom', seg=8); m.halka(.062, .010, (.62, -.70, 1.05), mat='kirmizi', seg=18, ks=6); [m.boru([(.62 - .06 * math.cos(a), -.70, 1.05 - .06 * math.sin(a)), (.62 + .06 * math.cos(a), -.70, 1.05 + .06 * math.sin(a))], .007, 'kirmizi', 5) for a in (0, 1.05, 2.1)]
    gosterge(m, (.24 + .0, -.60, 1.32), .085)
    # baca
    egriboru([(-.05, .42, 1.5), (-.05, .42, 1.8), (-.05, .52, 2.0), (-.05, .52, 2.75)], .05, 'celik2'); m.torna([(.075, 0), (.085, .02), (.085, .42), (.075, .44), (.05, .46), (.05, -.02)], 16, 'celik', (-.05, .52, 2.10), (90, 0, 0), kapali=True); m.halka(.054, .008, (-.05, .52, 2.75), (90, 0, 0), 'celik', 14, 5)
    # yan panjurlar, uyarı levhaları, arka kapak
    m.kutu((.40, .02, .44), (.22, -.535, .62), mat='yesil2', pah=.006)
    for i in range(6): m.kutu((.34, .035, .035), (.22, -.55, .46 + i * .062), (35, 0, 0), 'koyu')
    m.levha([(-.09, 0), (.09, 0), (0, .155)], .008, 'sari', (-1.0, -.535, .46), duzlem='xz'); m.kutu((.016, .012, .06), (-1.0, -.541, .525), mat='siyah'); m.kutu((.016, .012, .015), (-1.0, -.541, .478), mat='siyah')
    m.kutu((.9, .03, .8), (-.6, .61, .85), mat='yesil2', pah=.01)
    # ---- balya çıkışı: gövde ağzı, makaralı tabla
    m.kutu((.10, .84, .74), (.60, .16, .86), mat='koyu', pah=.02); m.kutu((.06, .66, .56), (.635, .16, .86), mat='karanlik')
    for i in range(6): m.kutu((.012, .10, .30), (.672, -.10 + i * .105, 1.0), (0, -6, 0), 'lastik')
    for y in (-.20, .52): m.kutu((1.75, .05, .10), (1.52, y, .60), mat='sari', pah=.01); [m.kutu((.06, .05, .40), (x, y, .40), mat='koyu') for x in (.95, 1.6, 2.32)]
    for y in (-.18, .50): m.boru([(.7, y, .92), (2.0, y, .92), (2.35, y, .80)], .014, 'celik', 6); [m.boru([(x, y, .64), (x, y, .92)], .012, 'celik', 5) for x in (.9, 1.45, 2.0)]
    # ---- kiosk
    kx, ky = 1.20, -.52
    panel(m, (.80, .42, 1.02), (kx, ky, .74), 'krem', 7); m.kutu((.84, .46, .10), (kx, ky, .28), mat='yesil2', pah=.015); m.kutu((.86, .40, .62), (kx, ky + .04, 1.52), (-14, 0, 0), 'yesil', .035, seg=2)
    m.kutu((.70, .05, .46), (kx, ky - .165, 1.545), (-14, 0, 0), 'siyah', .015); m.kutu((.74, .10, .04), (kx, ky - .155, 1.80), (-14, 0, 0), 'koyu', .01)  # ekran çukuru; görüntü oyunda (satis_ekran)
    m.kutu((.70, .20, .035), (kx, ky - .27, 1.21), (-24, 0, 0), 'celik', .008)
    for i, mt in enumerate(('isikK', 'isikS', 'isikY')): m.silindir(.034, .03, (kx - .24 + i * .10, ky - .285, 1.245), (66, 0, 0), 'koyu', 14); m.silindir(.026, .045, (kx - .24 + i * .10, ky - .29, 1.25), (66, 0, 0), mt, 14)
    m.kutu((.20, .11, .02), (kx + .20, ky - .285, 1.235), (-24, 0, 0), 'siyah', .004); [m.kutu((.028, .02, .012), (kx + .125 + (i % 4) * .05, ky - .325 + (i // 4) * .035, 1.225 + (i // 4) * .016), (-24, 0, 0), 'beyaz') for i in range(12)]
    m.kutu((.42, .05, .24), (kx - .12, ky - .20, .80), mat='siyah', pah=.012); m.kutu((.46, .13, .03), (kx - .12, ky - .255, .685), mat='krom', pah=.008); m.kutu((.46, .02, .08), (kx - .12, ky - .315, .715), mat='krom', pah=.006); rg = random.Random(2)
    for i in range(16): m.silindir(.021, .006, (kx - .12 + rg.uniform(-.18, .18), ky - .255 + rg.uniform(-.03, .035), .705 + rg.uniform(0, .025)), (90 + rg.uniform(-25, 25), rg.uniform(-25, 25), 0), 'pirinc', 10)
    m.kutu((.16, .02, .03), (kx + .25, ky - .215, .92), mat='koyu', pah=.004); m.levha([(-.055, 0), (.055, 0), (.055, -.20), (.03, -.19), (0, -.205), (-.03, -.19), (-.055, -.20)], .002, 'beyaz', (kx + .25, ky - .235, .92), (-9, 0, 0), duzlem='xz')
    for i in range(5): m.kutu((.07, .004, .006), (kx + .24, ky - .243 - .005 * i, .885 - i * .024), (-9, 0, 0), 'koyu')
    m.kutu((.60, .02, .13), (kx, ky - .215, .46), mat='sari', pah=.006); m.kutu((.44, .012, .03), (kx, ky - .228, .475), mat='yesil2'); m.kutu((.30, .012, .018), (kx, ky - .228, .432), mat='yesil2')
    m.torna([(0, 0), (.075, 0), (.075, .035), (.06, .05), (0, .05)], 18, 'koyu', (kx + .26, ky + .06, 1.835), (90, 0, 0)); m.boru([(kx - .2, ky + .22, .9), (kx - .2, .1, .9)], .03, 'koyu', 7)
    # ---- tabela kemeri: ayaklar, kutu, ampuller
    for x in (-1.32, 1.32): m.boru([(x, .50, .24), (x, .50, 3.62)], .042, 'koyu', 8); m.kutu((.18, .18, .04), (x, .50, .25), mat='koyu', pah=.008)
    m.boru([(-1.32, .50, 2.72), (1.32, .50, 2.72)], .028, 'koyu', 7); [m.boru([(s * 1.32, .50, 2.25), (s * .85, .50, 2.72)], .022, 'koyu', 6) for s in (-1, 1)]
    m.kutu((3.10, .24, .86), (0, .44, 3.24), mat='yesil2', pah=.045, seg=2); m.kutu((2.92, .02, .68), (0, .31, 3.24), mat='sari'); m.kutu((2.92, .02, .68), (0, .57, 3.24), mat='sari')
    for i in range(19): x = -1.44 + i * .16; [m.kure(.026, (x, .305, z), 'isikS', bol=1) for z in (2.865, 3.615)]
    for i in range(4): z = 2.99 + i * .165; [m.kure(.026, (x, .305, z), 'isikS', bol=1) for x in (-1.49, 1.49)]
    m.torna([(0, 0), (.05, 0), (.05, .03), (0, .03)], 12, 'koyu', (1.32, .50, 3.68), (90, 0, 0))
    # kenarda duranlar: süpürge, kürek, çuvallar
    m.boru([(-1.62, .60, .24), (-1.50, .66, 1.62)], .014, 'ahsap', 7); m.kutu((.30, .09, .05), (-1.625, .60, .30), (0, -5, 0), 'kirmizi', .01); m.kutu((.29, .08, .12), (-1.632, .60, .23), (0, -5, 0), 'ot3')
    for x, y, z, a in ((2.05, -.55, .33, 12), (2.42, -.50, .33, -16), (2.22, -.53, .53, 4)): m.kutu((.52, .34, .22), (x, y, z), (0, 0, a), 'krem', .08, seg=3); m.kutu((.24, .345, .10), (x, y, z + .01), (0, 0, a), 'yesil2')


def yuvarla(n, k=.35, p=4):
    """köşeleri kavisli yol"""
    n = [Vector(v) for v in n]; o = [n[0]]
    for a, b, c in zip(n, n[1:], n[2:]):
        u = min((a - b).length, (c - b).length) * k; s, e = b + (a - b).normalized() * u, b + (c - b).normalized() * u
        o += [s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t for t in [i / p for i in range(p + 1)]]
    return o + [n[-1]]


def gosterge(m, yer, r):
    m.torna([(r * 1.18, .02), (r * 1.18, -.03), (r * 1.05, -.05), (r, -.04), (r, -.01), (0, -.01), (0, .02)], 24, 'krom', yer); m.silindir(r, .004, (yer[0], yer[1] - .014, yer[2]), mat='beyaz', seg=24)
    for i in range(9): a = math.radians(225 - i * 33.75); m.kutu((.014, .003, .005), (yer[0] + r * .8 * math.cos(a), yer[1] - .018, yer[2] + r * .8 * math.sin(a)), (0, -math.degrees(a), 0), 'kirmizi' if i > 6 else 'siyah')
    m.silindir(.02, .06, (yer[0], yer[1] + .05, yer[2]), mat='pirinc', seg=10)


@model('satis')
def satis_volan(m):  # kollu dökme volan, ekseni Y
    m.mafsal = (-.08, -.72, .92); o = m.mafsal
    m.torna([(.43, -.035), (.445, -.02), (.445, .02), (.43, .035), (.375, .035), (.365, .02), (.365, -.02), (.375, -.035)], 36, 'kirmizi', o, kapali=True); m.torna([(0, -.055), (.07, -.055), (.085, -.03), (.085, .03), (.07, .06), (0, .06)], 18, 'kirmizi', o); m.silindir(.035, .13, o, mat='krom', seg=12)
    for i in range(6): a = i * math.pi / 3; m.boru([(o[0] + .07 * math.cos(a), o[1], o[2] + .07 * math.sin(a)), (o[0] + .22 * math.cos(a + .10), o[1], o[2] + .22 * math.sin(a + .10)), (o[0] + .37 * math.cos(a), o[1], o[2] + .37 * math.sin(a))], .024, 'kirmizi', 7)
    m.torna([(.446, -.012), (.452, -.012), (.452, .012), (.446, .012)], 36, 'celik', o, kapali=True); m.kutu((.10, .05, .05), (o[0] + .40, o[1] - .02, o[2]), mat='sari', pah=.01)


@model('satis')
def satis_piston(m):  # iki mil ve itici tabla (x boyunca gider gelir)
    m.mafsal = (0, 0, 0)
    for y in (-.16, .24): m.silindir(.038, .46, (-.12, y, 1.68), (0, 0, 90), 'krom', 14); m.silindir(.055, .05, (-.30, y, 1.68), (0, 0, 90), 'koyu', 14)
    m.kutu((.05, .62, .20), (-.35, .04, 1.68), mat='sari', pah=.015)


@model('satis')
def satis_ibre(m): m.mafsal = (.24, -.625, 1.32); m.levha([(-.006, -.02), (.006, -.02), (.0015, .066), (-.0015, .066)], .003, 'kirmizi', m.mafsal, duzlem='xz'); m.silindir(.010, .008, m.mafsal, mat='siyah', seg=10)


@model('satis')
def satis_lamba(m):  # dönen ikaz lambası
    m.mafsal = (0, 0, 0); m.torna([(0, 0), (.055, 0), (.055, .075), (.04, .105), (0, .115)], 16, ['isikT', 'koyu'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'koyu' if c.y > .012 and c.z < .08 else 'isikT')


@model('satis')
def satis_palet(m): m.kutu((.020, .50, .075), (0, 0, .04), mat='koyu', pah=.004)


@model('satis')
def satis_yigin(m):  # tekneye atılan çim: ağız düzleminin ortası başlangıç noktası, oyunda dolup boşalır
    m.mafsal = (-3.02, .04, .575); dolgu(m, [(-3.40, -.44, .575), (-2.64, -.44, .575), (-2.64, .52, .575), (-3.40, .52, .575)], .26, 560, 12)


@model('satis')
def satis_tutam(m): dolgu(m, [(-.085, -.22, .004), (.055, -.22, .004), (.055, .22, .004), (-.085, .22, .004)], .075, 90, 5, boy=(.05, .12), G=5)  # paletin taşıdığı çim


@model('satis')
def satis_rulo(m): m.silindir(.034, .66, (0, 0, 0), mat='celik', seg=12); m.silindir(.014, .72, (0, 0, 0), mat='krom', seg=8); m.kutu((.012, .3, .012), (0, 0, .032), mat='celik2')


@model('satis')
def satis_balya(m):  # iple bağlı balya, ortası başlangıç noktası
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=7, use_grid_fill=True); rg = random.Random(3)
    for v in bm.verts:
        p = v.co; k = 1 - .10 * (abs(2 * p.y) ** 6 + abs(2 * p.z) ** 6) * .5; ip = max(math.exp(-((p.x - q) / .035) ** 2) for q in (-.24, .24)); v.co = Vector((p.x * .82, p.y * .50 * k * (1 - .05 * ip), p.z * .44 * k * (1 - .05 * ip))) + Vector((rg.uniform(-.009, .009), rg.uniform(-.009, .009), rg.uniform(-.009, .009)))
    m.ekle(bm, 'ot', yumusak=80)
    for x in (-.197, .197): m.boru([(x, y, z) for y, z in ((-.24, -.21), (.24, -.21), (.245, 0), (.24, .21), (-.24, .21), (-.245, 0), (-.24, -.21))], .007, 'ip', 5)
    bms = {k: bmesh.new() for k in ('ot', 'ot2', 'ot3')}
    for _ in range(620):
        e = rg.randrange(3); s = rg.choice((-1, 1)); q = [rg.uniform(-.5, .5) * b for b in (.80, .48, .42)]; q[e] = s * (.41, .245, .215)[e]; n = Vector([s if i == e else 0 for i in range(3)]); d = (Vector((rg.gauss(0, 1), rg.gauss(0, 1), rg.gauss(0, 1))) + n * .5).normalized(); y = d.cross(n + Vector((.01, .02, .03))).normalized() * .0045; b = bms[rg.choice(('ot', 'ot2', 'ot3', 'ot3'))]; p = Vector(q); b.faces.new([b.verts.new(v) for v in (p - y, p + y, p + d * rg.uniform(.04, .10) + n * .012)])
    for k, b in bms.items(): m.ekle(b, k)
