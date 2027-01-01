# Çim traktörü ve biçerdöver. İleri = +Y, sağ = +X, zemin z = 0. "_tabla", "_dolap", "_helezon" oyunda bıçak genişliğine göre enine esner.
# Kaput, çamurluk ve kapaklar gerçek sac gibi yapılır: kaba kafes -> alt bölme (Catmull-Clark, kıvrım çizgileriyle) -> et kalınlığı -> delikler.
from araclar import *
from saha import yol, dolgu
from satis import civata, yuvarla
from esya import yazi, kut
from makine import kutular, saat, kol, ayna, sac, D, T, XE, ZE
import numpy as np
import sdf as S

MALZEME.update({
    'boyaA': ((1, 1, 1), 0, .30, 0, 1), 'boyaB': ((1, 1, 1), 0, .27, 0, .5),        # parlak araç boyası, takımın iki rengi
    'boyaA2': ((.80, .80, .80), 0, .42, 0, 1), 'boyaB2': ((.72, .72, .72), 0, .42, 0, .5),
    'plastik': ((.095, .098, .105), 0, .52, 0, 0), 'dokum': ((.17, .175, .185), .25, .58, 0, 0), 'jant': ((.80, .81, .82), .30, .34, 0, 0),
    'camS': ((.035, .040, .048), .1, .05, 0, 0), 'led': ((1, .97, .90), 0, .25, .5, 0), 'ledK': ((1, .06, .05), 0, .25, .5, 0), 'ledT': ((1, .42, .03), 0, .25, .5, 0), 'reflK': ((.75, .04, .04), 0, .18, 0, 0),
})


# ---------------------------------------------------------------- sac işleri
def nesne(bm, mat):
    me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free(); [me.materials.append(malzeme(a)) for a in ([mat] if isinstance(mat, str) else mat)]
    ob = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(ob); return ob


def uygula(ob, *L):
    """[(tür, ayarlar)] değiştiricilerini sırayla uygular"""
    for tur, k in L:
        md = ob.modifiers.new('d', tur)
        for a, v in k.items(): setattr(md, a, v)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob.modifiers.clear(); ob.data = me; return ob


def sil(*L):
    for o in L: bpy.data.objects.remove(o)


def kopya(ob):
    y = ob.copy(); y.data = ob.data.copy(); bpy.context.scene.collection.objects.link(y); return y


def koy(m, ob, yumusak=34, ayna=False, pah=0.0, aci=40):
    bm = bmesh.new(); bm.from_mesh(ob.data); ad = [q.name.split('.')[0] for q in ob.data.materials]; sil(ob); m.ekle(bm, ad, pah, 2, ayna, aci=aci, yumusak=yumusak)


def kafes(H, mat, krk={}, krs={}, sev=2, kapali=False, kapak=False):
    """nokta ızgarasından alt bölmeli yüzey. H: [[nokta]]; krk: sütun -> kıvrım sertliği (boyuna çizgi), krs: satır -> kıvrım"""
    bm = bmesh.new(); kl = bm.edges.layers.float.new('crease_edge'); G = [[bm.verts.new(p) for p in s] for s in H]; n = len(H[0])
    for a, b in zip(G, G[1:]):
        for j in range(n if kapali else n - 1): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    if kapak: bm.faces.new(G[0][::-1]); bm.faces.new(G[-1])
    for i, s in enumerate(G):
        for j, v in enumerate(s):
            if i + 1 < len(G) and j in krk: bm.edges.get((v, G[i + 1][j]))[kl] = krk[j]
            if i in krs and (j + 1 < n or kapali): bm.edges.get((v, s[(j + 1) % n]))[kl] = krs[i]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); o = sum((v.co for v in bm.verts), Vector()) / len(bm.verts)
    if sum(f.normal.dot(f.calc_center_median() - o) * f.calc_area() for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return uygula(nesne(bm, mat), ('SUBSURF', dict(levels=sev, render_levels=sev, boundary_smooth='PRESERVE_CORNERS')))


def yarim(K):
    """yarım kesitlerden (dış alttan üst ortaya) bakışımlı ızgara: [(y, [(x, z)...])]"""
    return [[(x, y, z) for x, z in p] + [(-x, y, z) for x, z in p[-2::-1]] for y, p in K]


def ayna_kr(k, n): return {**k, **{2 * n - 2 - j: v for j, v in k.items()}}


def yum(P, r, n=4):
    """çokgenin köşelerini r yarıçapında yuvarlatır"""
    P = [Vector((*p, 0)) for p in P]; o = []
    for i, b in enumerate(P):
        a, c = P[i - 1], P[(i + 1) % len(P)]; u = min(r, (a - b).length * .48, (c - b).length * .48); s, e = b + (a - b).normalized() * u, b + (c - b).normalized() * u
        o += [(q.x, q.y) for q in (s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t for t in [k / n for k in range(n + 1)])]
    return o


def cember(x, y, r, n=20): return [(x + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def prizma(P, eksen, a, b, mat='karanlik'):
    """(u, v) çokgeni eksen boyunca a'dan b'ye uzar. x: (y, z), y: (x, z), z: (x, y)"""
    k = {'x': lambda u, v, w: (w, u, v), 'y': lambda u, v, w: (u, w, v), 'z': lambda u, v, w: (u, v, w)}[eksen]; bm = bmesh.new(); A_, B_ = [[bm.verts.new(k(*p, w)) for p in P] for w in (a, b)]; n = len(P)
    bm.faces.new(A_); bm.faces.new(B_[::-1]); [bm.faces.new((A_[i], B_[i], B_[(i + 1) % n], A_[(i + 1) % n])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return nesne(bm, mat)


def bol(ob, L, tur='DIFFERENCE'): uygula(ob, *[('BOOLEAN', dict(object=o, operation=tur, solver='EXACT')) for o in L]); return ob


def cikartma(m, yuz, P, eksen, a, b, mat, kal=.0025, ic=None, icKay=0.0):
    """yüzeye oturan ince parça (şerit, çerçeve, mercek): yüzeyin kopyası P prizmasıyla kesişir, ic varsa ortası boşalır"""
    y = kopya(yuz); y.data.materials.clear(); y.data.materials.append(malzeme(mat)); uygula(y, ('SOLIDIFY', dict(thickness=kal + icKay, offset=1.0)))
    k = [prizma(P, eksen, a, b, mat)]; bol(y, k, 'INTERSECT')
    if ic: k.append(prizma(ic, eksen, a - .01, b + .01, mat)); bol(y, k[1:])
    sil(*k); koy(m, y)


def dikis(m, P, r=.0022, mat='koyu'): m.boru(P, r, mat, 5)


# ---------------------------------------------------------------- lastik ve jant
def lastik2(m, *a, **k):
    q, KALITE[0] = KALITE[0], 1; _lastik(m, *a, **k); KALITE[0] = q


def _lastik(m, r, g, n, boy=.05, ic=.60, seg=44, acisi=26, yazili=None, tur='tarla'):
    """radyal lastik: yanağı kabarık karkas, ortadan omza süpürülen dişler. ekseni X"""
    p = [(r * ic, -g * .40), (r * (ic + .015), -g * .45), (r * (ic + .05), -g * .455), (r * (ic + .11), -g * .485), (r * (ic + .20), -g * .50), (r * .885, -g * .475), (r * .945, -g * .425)]; ta = r - boy * .62
    p = [(q, x) for q, x in p[:-2]] + [(min(ta, r * .90), -g * .475), (ta, -g * .40), (ta + .004, 0)]; p += [(q, -x) for q, x in p[-2::-1]]; m.torna(p, seg, 'lastik', don=XE, kapali=True, yumusak=50)
    for s in (-1, 1): m.halka(r * (ic + .13), r * .006, (s * g * .492, 0, 0), XE, 'lastik', seg, 6); m.halka(r * (ic + .235), r * .005, (s * g * .499, 0, 0), XE, 'lastik', seg, 6)
    if tur == 'tarla':
        bm = bmesh.new(); N = 7; gen = 2 * math.pi * r / n
        for i in range(n):
            for s in (-1, 1):
                H = []
                for k in range(N + 1):
                    t = k / N; x = s * g * (-.04 + .55 * min(1, t / .80)); a = (i + (.5 if s > 0 else 0)) * 2 * math.pi / n - math.radians(acisi) * .62 * min(1, t / .80) ** 1.15; dus = max(0, (t - .80) / .20)
                    R1 = r - boy * .10 * abs(x / g * 2) ** 2 - dus * r * .105; R0 = R1 - boy * (.75 - .1 * dus); w1, w0 = gen * (.105 + .035 * t), gen * (.155 + .05 * t); x2 = x + s * dus * g * .012
                    f = lambda R, da, xx: (xx, R * math.sin(a + da / R), R * math.cos(a + da / R)); H.append([bm.verts.new(f(R0, -w0, x)), bm.verts.new(f(R1, -w1, x2)), bm.verts.new(f(R1, w1, x2)), bm.verts.new(f(R0, w0, x))])
                for c, d in zip(H, H[1:]): [bm.faces.new((c[j], c[j + 1], d[j + 1], d[j])) for j in range(3)]
                bm.faces.new(H[0]); bm.faces.new(H[-1][::-1])
        m.ekle(bm, 'lastik', boy * .07, 1, aci=40)
    else:  # çim lastiği: kaydırmaz bloklar
        L = []; sira = (-.36, -.12, .12, .36)
        for i in range(n):
            for q, x in enumerate(sira): L.append(((g * .19, 2 * math.pi * r / n * .72, boy), D((i + (.5 if q % 2 else 0)) * 360 / n, 'X') @ T(x * g, 0, r - boy * (.62 if abs(x) > .3 else .5)) @ D(-x * 26, 'Y') @ D((12 if x > 0 else -12), 'Z')))
        kutular(m, L, 'lastik', boy * .12)
    if yazili:  # yanakta kabartma yazı
        for s in (-1, 1):
            for k in (0, 1):
                c = bpy.data.curves.new('y', 'FONT'); c.body = yazili; c.size = r * .115; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .0012; c.space_character = 1.25; c.resolution_u = 1; ob = bpy.data.objects.new('y', c); bpy.context.scene.collection.objects.link(ob)
                me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(me); sil(ob); bpy.data.meshes.remove(me); R = r * (ic + .183)
                for v in bm.verts: a = v.co.x / R * s + k * math.pi; q = R + v.co.y; v.co = Vector((s * (g * .497 + v.co.z), q * math.sin(a), q * math.cos(a)))
                m.ekle(bm, 'dokum')


def jant2(m, r, g, ic, mat, gobek='dokum', bijon=5, delik=8, seg=40, dis=1):
    """preslenmiş sac jant: dış yüzde derin tas, delikli tabla, bijonlar, hava supabı. dis: tasın baktığı yan (+X)"""
    R = r * (ic + .012); bm = bmesh.new(); G = []; pr = [(R, .455), (R * 1.035, .470), (R * 1.035, .440), (R * .965, .430), (R * .93, .36), (R * .915, .20), (R * .90, .09), (R * .86, .05), (R * .74, .035), (R * .56, .07), (R * .44, .115), (R * .30, .12)]; sg = seg
    for q, x in pr: G.append([bm.verts.new((dis * x * g, q * math.sin(2 * math.pi * i / sg), q * math.cos(2 * math.pi * i / sg))) for i in range(sg)])
    for a, b in zip(G, G[1:]): [bm.faces.new((a[i], a[(i + 1) % sg], b[(i + 1) % sg], b[i])) for i in range(sg)]
    bm.faces.new(G[-1]); ob = uygula(nesne(bm, mat), ('SOLIDIFY', dict(thickness=r * .016, offset=-1.0 if dis > 0 else 1.0)))
    if delik:
        k = []
        for i in range(delik):
            a = (i + .5) * 2 * math.pi / delik; c = R * .72; P = [(c * math.sin(a) + u * math.cos(a) * R * .115 + v * math.sin(a) * R * .075, c * math.cos(a) - u * math.sin(a) * R * .115 + v * math.cos(a) * R * .075) for u, v in cember(0, 0, 1, 14)]; k.append(prizma(P, 'x', -g, g, mat))
        bol(ob, k); sil(*k)
    koy(m, ob, 40); m.silindir(R * .92, g * .02, (-dis * g * .02, 0, 0), XE, 'karanlik', 24)
    m.torna([(0, .30 * g), (R * .13, .295 * g), (R * .155, .27 * g), (R * .165, .16 * g), (R * .20, .13 * g), (R * .20, .10 * g)], 24, gobek, don=(0, 0, -90 * dis))
    for i in range(bijon): a = i / bijon * 2 * math.pi; y, z = R * .325 * math.sin(a), R * .325 * math.cos(a); m.silindir(R * .058, .022 * g, (dis * g * .130, y, z), XE, 'celik2', 12); m.silindir(R * .044, .10 * g, (dis * g * .17, y, z), XE, 'krom', 6)
    m.boru([(dis * g * .10, 0, R * .84), (dis * g * .24, 0, R * .81)], r * .012, 'pirinc', 6)
    # arka yüz: düz göbek
    m.torna([(R * 1.03, 0), (R * 1.03, .02 * g), (R * .9, .04 * g), (R * .9, .30 * g), (R * .3, .34 * g), (0, .34 * g)], seg, mat, don=(0, 0, 90 * dis))


# ================================================================ ÇİM TRAKTÖRÜ
KAPUT = [(.462, [(.286, .550), (.299, .700), (.280, .868), (.226, .930), (.120, .976), (0, .988)]),
         (.70, [(.281, .552), (.296, .690), (.272, .848), (.217, .910), (.115, .957), (0, .969)]),
         (.94, [(.268, .558), (.283, .680), (.254, .814), (.198, .874), (.105, .921), (0, .933)]),
         (1.09, [(.248, .562), (.263, .668), (.232, .780), (.176, .836), (.094, .881), (0, .893)]),
         (1.175, [(.218, .566), (.232, .656), (.203, .750), (.150, .799), (.080, .842), (0, .853)]),
         (1.215, [(.186, .570), (.198, .650), (.172, .728), (.124, .768), (.066, .804), (0, .813)])]


def dik(L, a, b, n):  # yastık dikişi: enine oluklar
    return sum(np.exp(-((L - q) / .0045) ** 2) for q in np.linspace(a, b, n))


def koltuk(m, y0, z0, w=.25, sirt=.50, renk=(.058, .060, .066)):
    """yontulmuş sürücü koltuğu: yan destekli minder ve sırtlık, takım renginde orta kumaş. (y0, z0): minderin arka alt köşesi"""
    c, s = math.cos(math.radians(12)), math.sin(math.radians(12)); yr = lambda P: np.stack([P[:, 0], (P[:, 1] - y0) * c + (P[:, 2] - z0) * s, -(P[:, 1] - y0) * s + (P[:, 2] - z0) * c], 1); sy = S.V(0, y0, z0)
    def minder(P):
        M = S.ayna(P); d = kut(P, (0, y0 + .245, z0 + .055), (w - .015, .245, .052), .042); d = S.smin(d, S.kapsul(M, (w - .025, y0 + .06, z0 + .105), (w - .03, y0 + .42, z0 + .092), .045, .036), .035); return d + .018 * S.gecis(y0 + .38, y0 + .50, P[:, 1]) * (P[:, 2] > z0 + .04) - .0018 * S.gur(P, 26)
    def sirtlik(P):
        L = yr(P); M = S.ayna(L); d = kut(L, (0, -.035, sirt / 2 + .06), (w - .018 , .050, sirt / 2), .046); d = S.smin(d, S.kapsul(M, (w - .040, .012, .13), (w - .055, .004, sirt - .02), .046, .036), .035); return S.smax(d, np.abs(L[:, 0]) + .42 * np.maximum(L[:, 2] - sirt * .72, 0) ** 1.35 - w * .985 + .30 * S.gecis(sirt * .80, sirt + .14, L[:, 2]) * .22, .03) - .0018 * S.gur(P, 26)
    def orta1(P): return S.smax(minder(P) - .0050 + .0055 * dik(P[:, 1], y0 + .10, y0 + .42, 6), kut(P, (0, y0 + .25, z0 + .10), (w * .56, .205, .08), .03), .006)
    def orta2(P):
        L = yr(P); return S.smax(sirtlik(P) - .0050 + .0055 * dik(L[:, 2], .14, sirt - .06, 7), kut(L, (0, .045, sirt / 2 + .055), (w * .56, .06, sirt / 2 - .055), .03), .006)
    deri = lambda P, N: (np.array(renk) * (1 + .25 * S.fbm(P, 60, 3))[:, None], 0, .50 + .10 * S.gur(P, 90), 0, 0); kum = lambda P, N: (np.full((len(P), 3), .86) * (1 + .10 * S.gur(P, 220))[:, None], 0, .78, 0, .5)
    lo, hi = (-w - .06, y0 - .22, z0 - .02), (w + .06, y0 + .54, z0 + .20); a, b = (-w - .06, y0 - .28, z0 + .02), (w + .06, y0 + .14, z0 + sirt + .16)
    S.yont(m, minder, lo, hi, .0075, 3400, deri); S.yont(m, sirtlik, a, b, .0075, 3800, deri); S.yont(m, orta1, lo, hi, .0060, 2600, kum); S.yont(m, orta2, a, b, .0060, 2800, kum)
    # sırtın arkasındaki parlak kabuk
    kab = lambda P: S.smax(sirtlik(P) - .010, yr(P)[:, 1] + .048, .008); S.yont(m, kab, a, b, .0075, 2200, lambda P, N: (np.full((len(P), 3), .10), 0, .30, 0, 0))


@model('arac')
def traktor(m):
    # ---- kaput: tek parça preslenmiş sac
    kr = ayna_kr({2: .55, 3: .75}, 6); yuz = kafes(yarim(KAPUT), 'boyaB', kr, {0: 1, 5: 1}, 2)
    kab = kopya(yuz); uygula(kab, ('SOLIDIFY', dict(thickness=.007, offset=-1.0)))
    vent = yum([(.545, .612), (.865, .612), (.985, .742), (.620, .776)], .022); vic = yum([(.560, .624), (.858, .624), (.962, .734), (.628, .763)], .016)
    far_ = lambda s: yum([(s * .082, .722), (s * .182, .722), (s * .236, .752), (s * .232, .800), (s * .150, .776)], .010)
    k = [prizma(vent, 'x', -.5, .5, 'boyaB')]; bol(kab, k); sil(*k); koy(m, kab, 38); cikartma(m, yuz, vent, 'x', -.5, .5, 'plastik', .005, vic)
    for s in (-1, 1):
        cikartma(m, yuz, far_(s), 'y', .98, 1.30, 'camS', .0030)
        cikartma(m, yuz, [(s * .094, .727), (s * .180, .727), (s * .229, .755), (s * .2285, .764), (s * .178, .736), (s * .098, .736)], 'y', .98, 1.30, 'led', .0042)
        for x, z, q in ((.150, .7545, .0125), (.192, .7680, .0125)): cikartma(m, yuz, cember(s * x, z, q, 18), 'y', .98, 1.30, 'krom', .0040, cember(s * x, z, q * .74, 16)); cikartma(m, yuz, cember(s * x, z, q * .70, 16), 'y', .98, 1.30, 'led', .0042)
        cikartma(m, yuz, [(s * a, b) for a, b in ((.052, .47), (.078, .47), (.050, 1.20), (.034, 1.20))], 'z', .75, 1.1, 'boyaA', .0016); cikartma(m, yuz, [(s * a, b) for a, b in ((.086, .47), (.092, .47), (.060, 1.20), (.055, 1.20))], 'z', .75, 1.1, 'boyaA', .0016)
    cikartma(m, yuz, [(.47, .822), (1.02, .752), (1.02, .764), (.47, .846)], 'x', -.5, .5, 'boyaA', .0016)
    sil(yuz)
    for s in (-1, 1):  # yan ızgara: arkada karanlık, önde kanatçıklar
        m.levha(vent, .004, 'karanlik', (s * .252, 0, 0), pah=0, duzlem='yz')
        for i in range(6): y = .592 + i * .056; x = s * (.281 - .06 * max(0, y - .70)); m.kutu((.004, .034, .150), (x, y + .024, .690), (-24, 0, s * 26), 'plastik', .0015)
    m.kutu((.46, .62, .16), (0, .80, .66), mat='karanlik')
    # ---- ön ızgara
    on = yum([(-.180, .578), (.180, .578), (.190, .655), (.168, .722), (.120, .760), (.066, .792), (-.066, .792), (-.120, .760), (-.168, .722), (-.190, .655)], .02); m.levha(on, .012, 'karanlik', (0, 1.186, 0), pah=0, duzlem='xz')
    ic = yum([(-.150, .590), (.150, .590), (.158, .652), (.140, .706), (-.140, .706), (-.158, .652)], .016); a_ = prizma(on, 'y', 1.190, 1.212, 'plastik'); b_ = prizma(ic, 'y', 1.1, 1.3, 'plastik'); bol(a_, [b_]); sil(b_); koy(m, a_, 30, pah=.003)
    for i in range(6): z = .604 + i * .0182; e = .150 + .007 * math.sin((z - .59) / .116 * math.pi) - max(0, z - .68) * .5; m.kutu((2 * e, .014, .0052), (0, 1.203, z), (-22, 0, 0), 'dokum', .001)
    for i in range(9): m.kutu((.0045, .010, .118), (-.128 + i * .032, 1.197, .648), mat='plastik')
    m.torna([(0, .010), (.026, .010), (.030, .006), (.030, -.012), (0, -.012)], 28, 'krom', (0, 1.214, .650)); m.torna([(0, .012), (.0235, .0115), (.0245, .009), (0, .009)], 26, 'boyaA', (0, 1.214, .650)); m.levha([(-.012, -.010), (-.004, -.010), (.012, .010), (.004, .010)], .002, 'boyaB', (0, 1.227, .650), duzlem='xz', pah=0)
    # ---- şasi, dökme ön dingil, motor, susturucu
    for s in (-1, 1):
        m.levha([(-.95, .36), (-.95, .43), (.30, .45), (1.10, .45), (1.17, .43), (1.17, .36), (.95, .335), (.30, .36)], .045, 'plastik', (s * .165, 0, 0), pah=.006, duzlem='yz'); civata(m, [(s * .192, y, .405) for y in (.44, .60, 1.02, 1.12)], 'x', 'krom', .010)
        m.silindir(.034, .17, (s * .345, .85, .255), ZE, 'dokum', 18, pah=.006); m.torna([(0, 0), (.026, 0), (.026, .012), (.012, .018), (0, .018)], 16, 'celik2', (s * .345, .85, .340), ZE); m.silindir(.020, .13, (s * .375, .85, .22), XE, 'celik', 14); m.boru([(s * .345, .85, .300), (s * .315, .745, .290)], .013, 'dokum', 8); m.kure(.016, (s * .312, .742, .290), 'celik', bol=2)
    m.levha([(-.350, .185), (-.350, .305), (-.300, .325), (-.170, .385), (.170, .385), (.300, .325), (.350, .305), (.350, .185), (.312, .185), (.290, .250), (.150, .305), (-.150, .305), (-.290, .250), (-.312, .185)], .075, 'dokum', (0, .85, 0), pah=.012, duzlem='xz'); m.silindir(.032, .12, (0, .86, .355), mat='celik2', seg=16, pah=.004); m.boru([(-.312, .742, .290), (.312, .742, .290)], .0095, 'krom', 10)
    m.kutu((.30, .46, .11), (0, .80, .505), mat='dokum', pah=.018, seg=2); kutular(m, [((.335, .007, .085), T(0, .655 + i * .021, .512)) for i in range(15)], 'celik2', .0015)
    m.torna([(0, -.17), (.044, -.168), (.056, -.150), (.058, -.12), (.058, .12), (.056, .150), (.044, .168), (0, .17)], 24, 'celik2', (.318, .800, .488), yumusak=50); m.torna([(.066, -.115), (.070, -.110), (.070, .110), (.066, .115), (.063, .11), (.063, -.11)], 24, 'plastik', (.318, .800, .488), kapali=True)
    kutular(m, [((.004, .026, .0075), T(.318, .800, .488) @ D(a, 'Y') @ T(.0702, -.08 + i * .040, 0)) for a in (-50, -25, 0, 25, 50) for i in range(5)], 'karanlik'); m.boru(yol([(.318, .965, .488), (.322, 1.010, .478), (.350, 1.045, .440), (.392, 1.060, .420)], 5), .0165, 'celik', 12); m.torna([(.0165, 0), (.020, .002), (.020, .022), (.0165, .024)], 14, 'krom', (.382, 1.057, .424), (0, 0, -80), kapali=True)
    m.silindir(.034, .085, (-.300, .70, .500), XE, 'boyaA', 18, pah=.005); m.silindir(.0345, .020, (-.330, .70, .500), XE, 'plastik', 18); m.boru(yol([(-.20, .62, .52), (-.27, .60, .47), (-.31, .52, .46), (-.29, .46, .52)], 5), .010, 'siyah', 9)
    # ---- ön tampon
    m.boru(yuvarla([(-.215, 1.06, .400), (-.215, 1.285, .400), (-.200, 1.300, .560), (.200, 1.300, .560), (.215, 1.285, .400), (.215, 1.06, .400)], .32, 6), .0190, 'plastik', 14); m.boru([(-.212, 1.287, .425), (.212, 1.287, .425)], .0150, 'plastik', 12)
    for x in (-.075, .075): m.boru([(x, 1.291, .425), (x, 1.300, .560)], .0110, 'plastik', 10)
    t_ = prizma(yum([(-.200, 1.06), (.200, 1.06), (.190, 1.272), (-.190, 1.272)], .03), 'z', .384, .392, 'dokum'); k = [prizma(yum([(x - .038, 1.10), (x + .038, 1.10), (x + .038, 1.235), (x - .038, 1.235)], .02), 'z', .3, .5, 'dokum') for x in (-.115, 0, .115)]; bol(t_, k); sil(*k); koy(m, t_, 30); m.torna([(.022, -.006), (.030, 0), (.022, .006), (.014, 0)], 18, 'boyaA', (0, 1.312, .492), kapali=True)
    # ---- gösterge konsolu
    GK = [(.455, [(.282, .43), (.292, .70), (.276, .872), (.226, .955), (.12, 1.012), (0, 1.024)]), (.405, [(.284, .43), (.296, .70), (.286, .930), (.246, 1.040), (.13, 1.098), (0, 1.110)]), (.335, [(.276, .43), (.290, .70), (.282, .960), (.244, 1.066), (.13, 1.106), (0, 1.114)]), (.298, [(.244, .43), (.258, .70), (.252, .940), (.215, 1.020), (.12, 1.050), (0, 1.056)])]
    koy(m, kafes(yarim(GK), 'boyaB', ayna_kr({2: .3, 3: .7}, 6), {0: 1, 2: .75, 3: .5}, 2, kapak=True), 40); m.kutu((.40, .03, .36), (0, .296, .80), mat='plastik', pah=.014, seg=2); kutular(m, [((.30, .008, .006), T(0, .280, .68 + i * .022)) for i in range(9)], 'siyah')
    m.kutu((.452, .160, .036), (0, .338, 1.113), (30, 0, 0), 'plastik', .015, seg=3); m.kutu((.452, .024, .046), (0, .408, 1.152), (24, 0, 0), 'siyah', .011, seg=2)
    g = lambda x, u, h=.026: Matrix.Translation(Vector((x, .338, 1.108))) @ D(30, 'X') @ Vector((0, u, h)); m.kutu((.250, .112, .008), g(0, .010, .022), (30, 0, 0), 'camS', .004); saat(m, g(-.075, .012, .029), (-60, 0, 0), .040, 100); saat(m, g(.075, .012, .029), (-60, 0, 0), .040, 20); m.kutu((.054, .026, .004), g(0, .030, .027), (30, 0, 0), 'isikY', .001)
    for i, c in enumerate(('isikK', 'isikT', 'isikY')): m.silindir(.0055, .006, g(-.018 + i * .018, -.004, .027), (120, 0, 0), c, 10)
    m.torna([(.018, 0), (.018, .008), (.012, .010), (0, .010)], 16, 'krom', g(.188, -.028, .023), (120, 0, 0)); m.kutu((.006, .026, .034), g(.188, -.028, .045), (30, 0, 20), 'krom', .003); m.kutu((.022, .012, .03), g(.188, -.028, .073), (30, 0, 20), 'siyah', .006); m.boru([g(.188, -.028, .075), g(.193, -.063, .055), g(.195, -.078, .025)], .003, 'boyaA', 6)
    for x, c in ((-.192, 'boyaA'), (-.158, 'siyah')): m.kutu((.010, .085, .004), g(x, -.010, .023), (30, 0, 0), 'karanlik'); kol(m, g(x, .005, .02), g(x, .015, .082), .005, c, .013)
    m.boru([(0, .46, .96), (0, .22, 1.20)], .021, 'plastik', 14); m.torna([(.056, 0), (.054, .012), (.046, .016), (.046, .026), (.038, .030), (.038, .040), (.030, .044), (.029, .056), (.022, .060)], 20, 'lastik', (0, .318, 1.108), (-47, 0, 0), yumusak=50)
    # ---- ayaklıklar, pedallar, orta tünel
    for s in (-1, 1):
        m.levha(yum([(.150, -.115), (.440, -.115), (.462, .02), (.462, .22), (.425, .350), (.150, .350)], .035) if s > 0 else [(-x, y) for x, y in yum([(.150, -.115), (.440, -.115), (.462, .02), (.462, .22), (.425, .350), (.150, .350)], .035)], .022, 'boyaB', (0, 0, .408), pah=.005); m.kutu((.245, .395, .010), (s * .300, .115, .423), mat='lastik', pah=.003); kutular(m, [((.225, .011, .008), T(s * .300, -.065 + i * .030, .430)) for i in range(13)], 'siyah', .002)
        m.kutu((.262, .012, .150), (s * .295, .372, .478), (-34, 0, 0), 'boyaB', .004); m.kutu((.225, .008, .110), (s * .295, .362, .484), (-34, 0, 0), 'lastik', .003); m.boru(yuvarla([(s * .330, -.115, .392), (s * .452, -.110, .392), (s * .476, .02, .392), (s * .476, .22, .392), (s * .430, .365, .392), (s * .290, .372, .392)], .4), .012, 'plastik', 10)
    for x, y, c in ((.255, .285, 'siyah'), (.365, .245, 'siyah'), (-.310, .285, 'plastik')):
        m.boru([(x, y + .085, .415), (x, y + .02, .485)], .009, 'celik2', 8); m.kutu((.082, .112, .014), (x, y, .497), (30, 0, 0), c, .006, seg=2); kutular(m, [((.066, .007, .006), T(x, y, .497) @ D(30, 'X') @ T(0, -.038 + i * .019, .009)) for i in range(5)], 'lastik', .001)
    TN = [(.36, [(.150, .41), (.150, .50), (.118, .565), (0, .580)]), (.10, [(.150, .41), (.150, .50), (.112, .560), (0, .572)]), (-.12, [(.170, .41), (.170, .53), (.135, .610), (0, .625)])]; koy(m, kafes(yarim(TN), 'boyaB', ayna_kr({1: .5, 2: .5}, 4), {0: 1, 2: 1}, 2), 40); m.kutu((.090, .200, .010), (0, .120, .574), mat='plastik', pah=.004); m.torna([(.030, 0), (.026, .014), (.014, .028), (.010, .030)], 16, 'lastik', (0, .10, .576), ZE); m.boru([(0, .10, .59), (.012, .135, .705)], .007, 'krom', 10); m.kure(.021, (.012, .137, .712), 'siyah', (1, 1, 1.25), 3)
    # ---- çamurlukla bir bütün koltuk altı sacı
    yay = lambda ra, dz=0: [(-.50 + ra * 1.03 * math.cos(math.radians(a)), .345 + dz + ra * math.sin(math.radians(a))) for a in (6, 34, 62, 90, 118, 146, 168)]
    ort = [(-.075, .425), (-.082, .580), (-.120, .668), (-.35, .684), (-.70, .684), (-.880, .660), (-.925, .455)]; kar = lambda a, b, t: [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for p, q in zip(a, b)]
    X = [(0, ort), (.20, ort), (.315, ort), (.355, kar(ort, yay(.425), .55)), (.395, yay(.428)), (.52, yay(.434, .004)), (.640, yay(.430)), (.668, yay(.418)), (.672, yay(.390, -.004))]; H = [[(x, y, z) for y, z in p] for x, p in X]; H = [[(-x, y, z) for x, y, z in s] for s in H[:0:-1]] + H; n = len(X) - 1
    cam = kafes(H, 'boyaB', {0: 1, 6: 1}, {n - 7: .8, n + 7: .8, n - 3: .35, n + 3: .35}, 2); yz = kopya(cam); koy(m, uygula(cam, ('SOLIDIFY', dict(thickness=.010, offset=-1.0))), 42)
    for s in (-1, 1):
        cikartma(m, yz, [(s * .452, -.70), (s * .590, -.70), (s * .590, -.30), (s * .452, -.30)], 'z', .70, .90, 'plastik', .004); kutular(m, [((.110, .007, .005), T(s * .521, -.665 + i * .030, .7885 - .0016 * abs(i - 5.5) ** 1.6)) for i in range(12)], 'siyah', .001)
        m.boru([(s * .678, y, z) for y, z in yol(yay(.404, -.002), 4)], .0085, 'plastik', 9)
    sil(yz)
    m.torna([(.045, 0), (.049, .004), (.049, .050), (.042, .050), (.040, .006), (0, .006)], 22, 'siyah', (-.425, -.205, .700), ZE); m.torna([(0, 0), (.033, 0), (.034, .10), (.030, .125), (.016, .14), (.016, .16), (0, .16)], 18, ['boyaA', 'beyaz'], (-.425, -.205, .708), ZE, matfn=lambda c, n: 'beyaz' if c.z > .845 or .765 < c.z < .79 else 'boyaA')
    m.kutu((.052, .230, .010), (.425, -.215, .716), (18, 0, 0), 'plastik', .004); kol(m, (.425, -.205, .72), (.432, -.140, .905), .0085, 'boyaA', .023)
    # ---- koltuk
    m.levha([(-.05, .68), (-.05, .73), (-.10, .775), (-.60, .775), (-.60, .68)], .30, 'plastik', (0, 0, 0), pah=.012, duzlem='yz'); m.kutu((.40, .44, .022), (0, -.335, .782), mat='siyah', pah=.008); koltuk(m, -.585, .782)
    m.torna([(0, .010), (.036, .010), (.041, .006), (.041, -.006), (0, -.006)], 28, 'krom', (0, -.752, 1.12), (-12, 0, 180)); m.torna([(0, .0125), (.032, .0120), (.034, .009), (0, .009)], 28, 'boyaB', (0, -.752, 1.12), (-12, 0, 180)); m.torna([(0, .0145), (.015, .0140), (.017, .011), (0, .011)], 24, 'boyaA', (0, -.752, 1.12), (-12, 0, 180))
    for s in (-1, 1): m.boru(yuvarla([(s * .262, -.640, .960), (s * .300, -.640, 1.055), (s * .300, -.300, 1.075)], .35), .0125, 'plastik', 10); m.kutu((.058, .285, .036), (s * .300, -.425, 1.088), (3, 0, 0), 'siyah', .015, seg=3)
    # ---- toplayıcı: iki bez torba, sac kapak, körüklü hortum
    def torba(P):
        M = S.ayna(P); z = (P[:, 2] - .36) / .54; d = kut(M, (.208, -1.225, .640), (.180, .205, .282), .055) - .012 * np.sin(np.clip(z, 0, 1) * 3.1); q = np.sin(P[:, 2] * 62 + 2.2 * S.gur(P, 9)) * S.gecis(.50, .38, P[:, 2]); return d - .0050 * S.gur(P * S.V(1, 1, .45), 15, 3.) - .0022 * q - .0030 * np.exp(-((P[:, 2] - .775) / .006) ** 2) + .0040 * np.exp(-((P[:, 2] - .755) / .005) ** 2)
    def bez(P, N):
        x = np.abs(np.abs(P[:, 0]) - .208); ag = (x < .115) & (P[:, 2] > .47) & (P[:, 2] < .72) & (P[:, 1] < -1.3); n = 1 + .30 * S.fbm(P, 70, 3) + .10 * S.gur(P, 260); c = np.where(ag[:, None], .070, .165) * n[:, None]; return c * np.ones((1, 3)), 0, .93, 0, 0
    S.yont(m, torba, (-.44, -1.50, .33), (.44, -.98, .95), .0085, 9000, bez)
    for s in (-1, 1): m.boru(yuvarla([(s * .208 - .055, -1.452, .845), (s * .208 - .055, -1.492, .868), (s * .208 + .055, -1.492, .868), (s * .208 + .055, -1.452, .845)], .4), .0085, 'siyah', 10); [dikis(m, [(s * .208 + q, -1.4495, z) for z in np.linspace(.46, .73, 7)], .0030, 'siyah') for q in (-.118, .118)]
    KP = [(-.965, [(.405, .905), (.412, .935), (.388, .962), (.20, .975), (0, .978)]), (-1.02, [(.428, .900), (.436, .940), (.408, .985), (.21, 1.006), (0, 1.011)]), (-1.24, [(.434, .898), (.442, .940), (.413, .992), (.21, 1.018), (0, 1.024)]), (-1.43, [(.430, .894), (.438, .936), (.408, .984), (.21, 1.004), (0, 1.009)]), (-1.500, [(.408, .890), (.415, .926), (.388, .960), (.20, .974), (0, .977)])]
    kp = kafes(yarim(KP), 'boyaB', ayna_kr({0: 1, 2: .65}, 5), {0: .7, 1: .3, 3: .5, 4: .8}, 2, kapak=True); ky = kopya(kp); koy(m, kp, 42); cikartma(m, ky, yum([(-.265, -1.36), (.265, -1.36), (.265, -1.10), (-.265, -1.10)], .03), 'z', .98, 1.1, 'plastik', .005); kutular(m, [((.500, .013, .010), T(0, -1.335 + i * .0262, 1.0275 - .0045 * abs(i - 4) * .4) @ D(28, 'X')) for i in range(9)], 'siyah', .002)
    for s in (-1, 1): cikartma(m, ky, [(s * .30, -1.52), (s * .335, -1.52), (s * .335, -.94), (s * .30, -.94)], 'z', .95, 1.1, 'boyaA', .0016)
    sil(ky); m.kutu((.880, .520, .020), (0, -1.232, .892), mat='plastik', pah=.007)
    yazi(m, 'TUTAM', .066, (-.105, -1.5075, .930), (97, 0, 0), 'boyaA', .0030, .0012); yazi(m, '400', .066, (.150, -1.5075, .930), (97, 0, 0), 'beyaz', .0030, .0012)
    for s in (-1, 1):  # arka lambalar, çerçeve
        m.kutu((.062, .022, .150), (s * .474, -1.452, .845), mat='plastik', pah=.010, seg=2); m.kutu((.044, .010, .088), (s * .474, -1.464, .868), mat='ledK', pah=.004); m.kutu((.044, .010, .030), (s * .474, -1.464, .796), mat='ledT', pah=.004); m.kutu((.060, .10, .020), (s * .455, -1.41, .800), mat='plastik', pah=.005)
        m.boru(yuvarla([(s * .20, -.90, .52), (s * .425, -.98, .52), (s * .425, -1.475, .400), (s * .30, -1.490, .372), (0, -1.490, .372)], .25), .0145, 'plastik', 10); m.boru([(s * .425, -1.0, .52), (s * .425, -1.0, .895)], .0125, 'plastik', 10); m.boru([(s * .425, -1.468, .402), (s * .452, -1.462, .885)], .0125, 'plastik', 10); m.kutu((.040, .008, .050), (s * .335, -1.505, .374), mat='reflK', pah=.004)
    m.kutu((.60, .016, .17), (0, -.934, .575), mat='plastik', pah=.006); m.kutu((.170, .008, .060), (0, -1.504, .374), mat='beyaz', pah=.004); yazi(m, 'TT 400', .036, (0, -1.5095, .374), (90, 0, 0), 'siyah', .0012)
    # hortum: tabladan torbaya
    h_ = [Vector(p) for p in yol([(.505, .130, .275), (.605, .010, .370), (.722, -.230, .620), (.735, -.530, .870), (.640, -.830, 1.035), (.450, -1.050, 1.085), (.300, -1.150, 1.010)], 16)]; N = len(h_); bm = bmesh.new(); on_ = None
    for i, q in enumerate(h_):
        t = (h_[min(i + 1, N - 1)] - h_[max(i - 1, 0)]).normalized(); R = t.to_track_quat('Y', 'Z'); rr = (.0545 if i % 2 else .0615) if 5 < i < N - 5 else .0625; h1 = [bm.verts.new(q + R @ Vector((rr * math.cos(2 * math.pi * k / 20), 0, rr * math.sin(2 * math.pi * k / 20)))) for k in range(20)]
        if on_: [bm.faces.new((on_[k], on_[(k + 1) % 20], h1[(k + 1) % 20], h1[k])) for k in range(20)]
        on_ = h1
    m.ekle(bm, 'siyah', yumusak=75)
    for i in (4, N - 6): t = (h_[i + 1] - h_[i - 1]).normalized().to_track_quat('Y', 'Z').to_euler(); m.halka(.0640, .0045, h_[i], [math.degrees(a) for a in t], 'celik', 22, 6)
    m.boru(yuvarla([(.36, -.62, .745), (.62, -.62, .79), (.700, -.60, .845)], .4), .011, 'plastik', 9)


@model('arac')
def traktor_tabla(m):  # biçme tablası, w = 0.4
    w = .4
    def f(P):
        M = S.ayna(P); z = P[:, 2]; r = np.minimum(np.hypot(M[:, 0] - .195, P[:, 1] - .205) - .262, 9); d = S.smin(np.hypot(M[:, 0] - .195, P[:, 1] - .205) - .205, kut(P * S.V(1, 1, 0), (0, .15, 0), (.385, .235, 1), .10), .05); et = np.where(z < .135, .012, 0) - .018 * S.gecis(.215, .250, z)
        g = S.smax(d - et, np.abs(z - .178) - .072, .016); kub = np.hypot(np.hypot(M[:, 0] - .195, P[:, 1] - .205) - 0, 0) - .150; g = S.smin(g, S.smax(kub, np.abs(z - .200) - .064, .010), .018); return g
    S.yont(m, f, (-.46, -.15, .09), (.46, .47, .29), .0065, 9000, lambda P, N: (np.where(P[:, 2:3] < .131, .10, 1.) * np.ones((len(P), 3)), 0, .32, 0, np.where(P[:, 2] < .131, 0, 1)))
    for s in (-1, 1):
        m.torna([(0, 0), (.128, 0), (.132, .006), (.126, .024), (.108, .032), (0, .034)], 32, 'plastik', (s * .195, .205, .258), ZE, yumusak=40); kutular(m, [((.060, .010, .008), T(s * .195, .205, .290) @ D(i * 30, 'Z') @ T(.066, 0, 0)) for i in range(12)], 'siyah', .002)
        m.torna([(0, 0), (.044, 0), (.047, .008), (.038, .013), (.038, .024), (.047, .029), (.044, .037), (.017, .040), (.017, .056), (0, .058)], 24, 'celik', (s * .195, .205, .290), ZE); civata(m, [(s * .195 + .112 * math.cos(a), .205 + .112 * math.sin(a), .288) for a in (.8, 2.36, 3.93, 5.5)], 'z', 'krom', .008)
        for y in (.455, -.085): m.kutu((.020, .085, .070), (s * (w - .062), y, .150), mat='dokum', pah=.006); m.torna([(0, -.024), (.012, -.024), (.034, -.022), (.043, -.014), (.045, 0), (.043, .014), (.034, .022), (.012, .024), (0, .024)], 22, 'lastik', (s * (w - .030), y + (.025 if y > 0 else -.02), .055), XE, yumusak=50); m.silindir(.0085, .075, (s * (w - .038), y + (.025 if y > 0 else -.02), .055), XE, 'krom', 10); m.kutu((.010, .040, .095), (s * (w - .062), y + (.018 if y > 0 else -.013), .095), mat='dokum', pah=.004)
        m.kutu((.024, .230, .014), (s * .140, -.02, .315), (24, 0, 0), 'dokum', .004); m.silindir(.014, .034, (s * .140, .080, .268), XE, 'celik', 12)
    for a, b in (((-.195, .245), (.195, .245)), ((-.195, .165), (0, .085)), ((0, .085), (.195, .165))): m.boru([(*a, .311), (*b, .311)], .0065, 'siyah', 7)
    m.torna([(0, 0), (.034, 0), (.036, .006), (.029, .010), (.029, .020), (.036, .024), (.034, .030), (0, .032)], 20, 'celik2', (0, .098, .295), ZE)
    m.levha(yum([(-.070, -.026), (.070, -.026), (.070, .026), (-.070, .026)], .008), .002, 'beyaz', (0, .405, .2515), pah=0); m.levha([(-.020, -.017), (.020, -.017), (0, .018)], .002, 'turuncu', (-.040, .405, .2535), pah=0); [m.kutu((.060, .005, .002), (.025, .390 + i * .013, .2532), mat='siyah') for i in range(3)]
    def oluk(P):  # yandan atış ağzı
        c = S.V(w + .055, .135, .235); Q = P - c; k = math.radians(24); L = np.stack([Q[:, 0] * math.cos(k) + Q[:, 2] * math.sin(k), Q[:, 1], -Q[:, 0] * math.sin(k) + Q[:, 2] * math.cos(k)], 1); return kut(L, (0, 0, 0), (.110, .112 - .15 * 0, .062), .035)
    S.yont(m, oluk, (.32, -.01, .11), (.60, .28, .36), .008, 1100, lambda P, N: (np.full((len(P), 3), .085), 0, .5, 0, 0), False)


@model('arac')
def traktor_tekerA(m):  # ön, r = 0.22
    lastik2(m, .22, .165, 26, .016, .52, 44, tur='cim', yazili='TT  TT'); jant2(m, .22, .165, .52, 'jant', bijon=5, delik=0, seg=40)


@model('arac')
def traktor_tekerB(m):  # arka, r = 0.345
    lastik2(m, .345, .27, 21, .030, .53, 52, 30, 'TT  TT'); jant2(m, .345, .27, .53, 'jant', bijon=5, delik=8, seg=48)


@model('arac')
def direksiyon(m):  # r = 0.195; -Y sürücüye bakar
    r = .195
    def simit(P):
        a = np.arctan2(P[:, 0], P[:, 2]); q = np.hypot(P[:, 0], P[:, 2]); d = np.hypot(q - r, P[:, 1]) - .0160; ks = np.minimum(np.abs(np.angle(np.exp(1j * (a - math.pi / 2)))), np.abs(np.angle(np.exp(1j * (a + math.pi / 2))))); d = d - .0022 * S.gecis(.42, .30, ks); return d + .0011 * (np.cos(a * 44) * .5 + .5) * (P[:, 1] > .002)
    S.yont(m, simit, (-.225, -.03, -.225), (.225, .03, .225), .0048, 6400, lambda P, N: (np.full((len(P), 3), .052), 0, .56, 0, 0))
    for a in (90, 210, 330): bm = bmesh.new(); H = [[bm.verts.new(D(a + 90, 'Y') @ Vector((x * k, y, z))) for x, y in ((-1, .004), (1, .004), (1, .014), (-1, .014))] for z, k, _ in ((.035, .030, 0), (.085, .019, 0), (.140, .015, 0), (.188, .021, 0))]; [bm.faces.new((p[j], p[(j + 1) % 4], q[(j + 1) % 4], q[j])) for p, q in zip(H, H[1:]) for j in range(4)]; bm.faces.new(H[0]); bm.faces.new(H[-1][::-1]); m.ekle(bm, 'celik', .0025, 2)
    m.torna([(0, -.014), (.030, -.013), (.050, -.007), (.058, .006), (.054, .024), (.030, .040), (0, .042)], 32, 'plastik', yumusak=50); m.torna([(0, -.0195), (.026, -.0185), (.031, -.014), (.031, -.008), (0, -.008)], 28, 'takimB', yumusak=50); m.torna([(0, -.0215), (.013, -.021), (.0155, -.018), (0, -.018)], 22, 'takimA')


# ================================================================ BİÇERDÖVER
MALZEME['camK'] = ((.62, .74, .76), 0, .04, 0, 0)  # kabin camı: ayrı model, oyunda saydam çizilir (src/modeller.js)
GV = [(-.34, [(.700, 1.140), (.800, 1.300), (.838, 1.420), (.838, 2.060), (.792, 2.200), (.700, 2.262), (0, 2.280)]), (-1.20, [(.700, 1.140), (.804, 1.300), (.846, 1.420), (.846, 2.060), (.798, 2.200), (.704, 2.262), (0, 2.280)]), (-2.00, [(.694, 1.140), (.798, 1.300), (.838, 1.420), (.836, 2.060), (.788, 2.198), (.694, 2.258), (0, 2.276)]),
      (-2.55, [(.660, 1.150), (.768, 1.306), (.806, 1.422), (.794, 2.030), (.746, 2.160), (.654, 2.214), (0, 2.230)]), (-2.92, [(.590, 1.200), (.690, 1.336), (.724, 1.438), (.700, 1.920), (.650, 2.030), (.560, 2.076), (0, 2.090)]), (-3.08, [(.540, 1.250), (.624, 1.366), (.652, 1.452), (.622, 1.820), (.572, 1.906), (.480, 1.944), (0, 1.955)])]
KZ = [(1.420, .690, 1.440), (1.660, .722, 1.560), (2.200, .752, 1.650), (2.800, .752, 1.640), (3.350, .728, 1.530), (3.690, .700, 1.390)]  # kabin: (z, yarı en, ön cam y)


def kabin_yuz(mat):
    H = []
    for z, w, yf in KZ:
        p = [(w, -.37), (w, .40), (w, yf - .42), (w * .955, yf - .165), (w * .70, yf - .035), (0, yf)]; H.append([(x, y, z) for x, y in p] + [(-x, y, z) for x, y in p[-2::-1]])
    return kafes(H, mat, {}, {0: 1, 5: 1}, 3)


kab_y = lambda z: float(np.interp(z, [q[0] for q in KZ], [q[2] for q in KZ]))
def serit_yz(z0, z1, a, b, n=9):  # ön cam kenarına paralel dikey şerit: y = cam - a .. cam - b
    Z = [z0 + (z1 - z0) * i / n for i in range(n + 1)]; return [(kab_y(z) - a, z) for z in Z] + [(kab_y(z) - b, z) for z in reversed(Z)]


@model('arac')
def bicer_cam(m):
    y = kabin_yuz('camK'); cikartma(m, y, serit_yz(1.690, 3.640, .185, -.40), 'x', -1.2, 1.2, 'camK', .004)
    for s in (-1, 1): cikartma(m, y, [(-.270, 1.690), (-.270, 3.600)] + serit_yz(3.600, 1.690, .285, .285, 8)[:9], 'x', s * .4, s * 1.2, 'camK', .004)
    sil(y); m.kutu((1.24, .006, .60), (0, -.372, 3.290), mat='camK')


AO_ATLA['bicer'] = .012
@model('arac')
def bicer(m):
    # ---- boğaz: tablayı gövdeye bağlayan elevatör
    m.levha([(1.10, .86), (1.10, 1.38), (1.50, 1.40), (2.66, .82), (2.70, .74), (2.70, .20), (2.40, .17)], .62, 'boyaA', pah=.022, duzlem='yz'); B = lambda t, h=0: (1.50 + 1.16 * t + h * .447, 1.40 - .58 * t + h * .894)
    m.levha([(1.42, 1.335), (1.56, 1.300), (2.52, .815), (2.52, .43), (2.36, .33), (1.42, .895)], .650, 'boyaA', pah=.014, duzlem='yz'); m.levha([(1.50, 1.225), (2.42, .765), (2.42, .695), (1.50, 1.150)], .656, 'boyaB', pah=.003, duzlem='yz')
    for i in range(4): y, z = B(.16 + i * .22, .012); m.kutu((.54, .050, .026), (0, y, z), (-26.6, 0, 0), 'boyaA', .009, seg=2)
    m.boru([(-.40, 2.52, .47), (.40, 2.52, .47)], .032, 'celik', 14); [m.torna([(0, -.035), (.075, -.035), (.085, -.02), (.085, .02), (.075, .035), (0, .035)], 24, 'dokum', (s * .375, 2.52, .47), XE) for s in (-1, 1)]
    m.levha(yum([(1.36, 1.10), (1.36, 1.28), (2.50, .60), (2.62, .47), (2.54, .36), (2.42, .40)], .06), .060, 'plastik', (-.350, 0, 0), pah=.012, duzlem='yz')
    for s in (-1, 1): m.boru([(s * .245, .70, .60), (s * .245, 1.62, .395)], .046, 'boyaB', 16); m.boru([(s * .245, 1.60, .400), (s * .245, 2.20, .262)], .026, 'krom', 14); m.torna([(.046, -.02), (.054, -.015), (.054, .015), (.046, .02)], 18, 'dokum', (s * .245, 1.61, .398), (-12.6, 0, 0)); m.kutu((.10, .11, .11), (s * .245, 2.22, .262), mat='dokum', pah=.016)
    for i, x in enumerate((.225, .262, .299)): m.boru(yol([(x, 1.36, 1.42 + .01 * i), (x + .01, 1.72, 1.345), (x + .02, 2.20, 1.10 + .008 * i), (x + .015, 2.62, .87), (x, 2.70, .78)], 5), .0125, 'siyah', 9)
    for t in (.18, .52, .86): y, z = B(t, .030); m.kutu((.135, .040, .026), (.274, y, z), (-26.6, 0, 0), 'dokum', .006)
    # ---- şase, ön dingil, arka dingil
    for s in (-1, 1): m.kutu((.12, 3.70, .22), (s * .44, -.86, .98), mat='plastik', pah=.018); m.torna([(0, -.17), (.15, -.17), (.215, -.13), (.225, -.03), (.225, .05), (.19, .10), (.12, .12), (0, .12)], 28, 'dokum', (s * .52, .50, .74), (0, 0, 90 * s), yumusak=40); m.kutu((.20, .34, .42), (s * .50, .42, 1.02), mat='dokum', pah=.04, seg=2); m.boru([(s * .74, -1.78, .56), (s * .30, -1.72, .60)], .020, 'krom', 12)
    m.kutu((1.10, .26, .24), (0, .50, .76), mat='dokum', pah=.03, seg=2); m.kutu((1.30, 2.60, .06), (0, -1.10, 1.115), mat='plastik', pah=.01); m.levha([(-.62, .39), (-.62, .53), (-.46, .57), (-.16, .70), (.16, .70), (.46, .57), (.62, .53), (.62, .39), (.44, .42), (.14, .53), (-.14, .53), (-.44, .42)], .15, 'dokum', (0, -1.90, 0), pah=.018, duzlem='xz'); m.kutu((.26, .22, .34), (0, -1.90, .80), mat='dokum', pah=.025); m.silindir(.05, .30, (0, -1.90, .62), (0, 0, 0), 'celik2', 18)
    # ---- gövde: siyah çekirdek, üstünde sac kapaklar
    gv = kafes(yarim(GV), 'plastik', ayna_kr({2: .75, 3: .55, 5: .4}, 7), {0: 1, 5: 1}, 2, kapak=True); gy = kopya(gv); koy(m, gv, 40)
    KP = [[(-1.000, 1.440), (-1.000, 2.60), (-.360, 2.60), (-.360, 1.440)], [(-1.755, 1.440), (-1.755, 2.60), (-1.018, 2.60), (-1.018, 1.440)], [(-2.440, 1.440), (-2.440, 2.60), (-1.773, 2.60), (-1.773, 1.440)], [(-3.20, 1.10), (-3.20, 2.60), (-2.458, 2.60), (-2.458, 1.10)]]
    for s in (-1, 1):
        for P in KP: cikartma(m, gy, yum(P, .030), 'x', s * .25, s * 1.2, 'boyaA', .013)
        cikartma(m, gy, [(-2.440, 1.10), (-2.440, 1.422), (-.360, 1.422), (-.360, 1.10)], 'x', s * .25, s * 1.2, 'boyaB', .013); cikartma(m, gy, [(-2.440, 1.392), (-2.440, 1.422), (-.360, 1.422), (-.360, 1.392)], 'x', s * .25, s * 1.2, 'beyaz', .0145)
        cikartma(m, gy, [(-3.10, 1.62), (-3.10, 1.70), (-2.44, 1.545), (-2.44, 1.44), (-2.60, 1.44)], 'x', s * .25, s * 1.2, 'boyaB', .0146)
        v = yum([(-2.360, 1.62), (-2.300, 2.00), (-1.850, 2.00), (-1.910, 1.62)], .03); cikartma(m, gy, v, 'x', s * .25, s * 1.2, 'siyah', .016); kutular(m, [((.014, .030, .345), T(s * .858, -2.285 + i * .052, 1.81) @ D(9, 'X') @ D(s * 32, 'Z')) for i in range(9)], 'plastik', .002)
        for y in (-.44, -1.10, -1.86): m.kutu((.020, .100, .036), (s * .868, y, 1.545), mat='siyah', pah=.007, seg=2); m.kutu((.010, .060, .012), (s * .879, y, 1.548), mat='krom', pah=.004)
        for y in (-.94, -1.69): [m.silindir(.011, .07, (s * .864, y, z), ZE, 'dokum', 10) for z in (1.60, 2.03)]
        for y in (-.44, -2.36): m.kutu((.012, .110, .045), (s * .832, y, 1.262), (0, s * 19, 0), 'ledT', .005)
        kalip = Model('y'); yazi(kalip, 'TUTAM', .172, (s * .8605, -1.09 + s * -.31, 1.865), (90, 0, 90 * s), 'boyaB', .0030, .003); yazi(kalip, '9000', .172, (s * .8605, -1.09 + s * .31, 1.865), (90, 0, 90 * s), 'plastik', .0030, .003); m.parcalar += kalip.parcalar
    sil(gy)
    # ---- sağ yan: açıktaki kasnaklar ve kayış
    for y, z, r in ((-.55, .98, .17), (-1.20, .96, .10), (-1.72, 1.00, .14)): m.torna([(0, -.028), (r * .30, -.034), (r * .35, -.012), (r * .78, -.010), (r * .84, -.028), (r, -.030), (r * .94, 0), (r, .030), (r * .84, .028), (r * .78, .010), (0, .02)], 32, 'boyaB', (.640, y, z), (0, 0, -90)); m.silindir(.020, .10, (.660, y, z), XE, 'krom', 12)
    m.boru([(.640, -.55, 1.150), (.640, -1.72, 1.140)], .012, 'siyah', 8); m.boru([(.640, -.55, .810), (.640, -1.20, .860), (.640, -1.72, .860)], .012, 'siyah', 8)
    # ---- tahıl deposu yerine çim deposu
    hal = lambda x, y0, y1, r, z: [(x, y1 - r, z), (x - r, y1, z), (0, y1, z), (-x + r, y1, z), (-x, y1 - r, z), (-x, (y0 + y1) / 2, z), (-x, y0 + r, z), (-x + r, y0, z), (0, y0, z), (x - r, y0, z), (x, y0 + r, z), (x, (y0 + y1) / 2, z)]
    dp = kafes([hal(.735, -1.545, -.455, .07, 2.22), hal(.745, -1.550, -.450, .07, 2.50), hal(.760, -1.560, -.445, .07, 2.56), hal(.925, -1.690, -.430, .10, 2.90), hal(.945, -1.705, -.428, .10, 2.955)], ['boyaA'], {}, {0: 1, 1: .9, 2: .9, 4: 1}, 2, kapali=True); dy = kopya(dp); koy(m, uygula(dp, ('SOLIDIFY', dict(thickness=.022, offset=-1.0))), 36)
    cikartma(m, dy, [(-1.80, 2.60), (-1.80, 2.665), (-.40, 2.665), (-.40, 2.60)], 'x', -1.2, 1.2, 'boyaB', .002); sil(dy); ag = [Vector(p) for p in hal(.938, -1.698, -.426, .10, 2.962)]; m.boru(yuvarla([*ag, ag[0]], .4), .019, 'plastik', 10); dolgu(m, [(-.90, -1.665, 2.87), (.90, -1.665, 2.87), (.90, -.47, 2.87), (-.90, -.47, 2.87)], .30, 330, 31, boy=(.08, .19)); m.duz = False
    for s in (-1, 1): [m.boru([(s * .752, y, 2.30), (s * .775, y, 2.55), (s * .930, y - .01, 2.90)], .013, 'boyaA', 8) for y in (-.75, -1.25)]
    # ---- motor bölmesi
    MK = [(-1.72, [(.700, 2.20), (.735, 2.42), (.705, 2.640), (.590, 2.745), (0, 2.770)]), (-2.10, [(.700, 2.20), (.738, 2.42), (.708, 2.640), (.592, 2.745), (0, 2.770)]), (-2.55, [(.664, 2.16), (.705, 2.38), (.680, 2.590), (.570, 2.690), (0, 2.712)]), (-2.80, [(.600, 2.08), (.640, 2.26), (.612, 2.430), (.505, 2.520), (0, 2.540)]), (-2.90, [(.575, 2.05), (.606, 2.18), (.575, 2.300), (.470, 2.380), (0, 2.398)])]
    mt = kafes(yarim(MK), 'boyaA', ayna_kr({2: .5, 3: .5}, 5), {0: 1, 3: .3, 4: .8}, 2, kapak=True); my = kopya(mt); koy(m, mt, 40)
    cikartma(m, my, yum([(-.40, -2.42), (.40, -2.42), (.40, -1.84), (-.40, -1.84)], .04), 'z', 2.6, 2.9, 'siyah', .006); kutular(m, [((.74, .020, .012), T(0, -2.375 + i * .054, 2.775 - max(0, -2.10 + 2.375 - i * .054) * .125) @ D(30, 'X')) for i in range(10)], 'plastik', .002); cikartma(m, my, yum([(-2.62, 2.26), (-2.58, 2.55), (-1.86, 2.60), (-1.86, 2.28)], .03), 'x', -1.2, -.3, 'siyah', .005); kutular(m, [((.012, .70, .016), T(-.735 + .010 * i, -2.22, 2.315 + i * .046) @ D(-28, 'Y')) for i in range(6)], 'plastik', .002); sil(my)
    M = T(.742, -2.13, 2.47); m.torna([(.255, -.03), (.285, -.015), (.290, .015), (.275, .035), (.250, .040), (.240, .020), (.240, -.03)], 40, 'plastik', (.735, -2.13, 2.47), (0, 0, -90), kapali=True, yumusak=50); m.silindir(.245, .012, (.742, -2.13, 2.47), XE, 'karanlik', 36); kutular(m, [((.008, .480, .0065), M @ T(.012, 0, 0) @ D(i * 11.25, 'X')) for i in range(16)], 'celik2'); [m.halka(q, .0045, (.757, -2.13, 2.47), XE, 'celik', 36, 5) for q in (.06, .12, .18, .225)]; m.kutu((.020, .50, .048), (.772, -2.13, 2.47), (32, 0, 0), 'plastik', .008); m.torna([(0, .02), (.040, .018), (.046, .006), (.046, -.02), (0, -.02)], 20, 'boyaB', (.776, -2.13, 2.47), (0, 0, -90))
    m.boru(yuvarla([(-.50, -1.98, 2.62), (-.50, -1.98, 3.18), (-.50, -2.16, 3.30)], .5, 6), .040, 'celik', 18); m.torna([(.050, 0), (.060, .008), (.060, .330), (.050, .338)], 22, 'krom', (-.50, -1.98, 2.76), ZE); kutular(m, [((.018, .004, .060), T(-.50, -1.98, 2.82 + j * .10) @ D(a, 'Z') @ T(0, .0595, 0)) for a in range(0, 360, 36) for j in range(3)], 'karanlik')
    m.boru([(.44, -1.90, 2.70), (.44, -1.90, 2.93)], .045, 'plastik', 18); m.torna([(0, 0), (.085, 0), (.098, .012), (.098, .055), (.085, .075), (.045, .085), (.045, .110), (.030, .125), (0, .128)], 28, ['plastik', 'boyaB'], (.44, -1.90, 2.92), ZE, matfn=lambda c, n: 'boyaB' if c.z > 3.0 else 'plastik', yumusak=45)
    m.boru(yuvarla([(.690, -1.80, 2.66), (.690, -1.80, 3.02), (.690, -2.52, 3.02), (-.690, -2.52, 3.02), (-.690, -1.80, 3.02), (-.690, -1.80, 2.66)], .15), .0155, 'plastik', 10); [m.boru([(x, -2.52, 2.62), (x, -2.52, 3.02)], .013, 'plastik', 10) for x in (-.45, 0, .45)]; m.boru([(.690, -2.52, 2.86), (-.690, -2.52, 2.86)], .010, 'plastik', 8)
    # ---- boşaltma borusu: sol yanda arkaya katlı
    m.torna([(0, 0), (.150, 0), (.155, .03), (.135, .05), (.118, .06), (.118, .30), (0, .30)], 28, 'dokum', (-.880, -.62, 2.50), ZE); m.boru(yol([(-.88, -.62, 2.78), (-.885, -.63, 2.98), (-.915, -.74, 3.12), (-.955, -.98, 3.155), (-.985, -1.60, 3.150), (-1.00, -3.22, 3.140)], 7), .102, 'boyaB', 24); [m.torna([(.102, -.016), (.124, -.016), (.124, .016), (.102, .016)], 28, 'dokum', (-.955 - .012 * i, q, 3.154 - .005 * i), kapali=True) for i, q in enumerate((-1.00, -1.10))]; [m.halka(.105, .006, (x, q, 3.147), mat='boyaA', seg=28, ks=6) for x, q in ((-.985, -1.72), (-.991, -2.35), (-.996, -2.95))]
    m.torna([(.104, 0), (.118, .008), (.122, .04), (.114, .12), (.122, .22), (.132, .34), (.124, .34), (.104, .20)], 26, 'siyah', (-1.00, -3.18, 3.140), (22, 0, 180), kapali=True, yumusak=60); m.boru([(-.700, -2.30, 2.62), (-.80, -2.30, 2.90), (-.96, -2.30, 3.02)], .022, 'plastik', 10); m.boru(yol([(-1.10, -2.30, 3.12), (-1.06, -2.30, 3.04), (-.99, -2.30, 3.02), (-.90, -2.30, 3.05), (-.88, -2.30, 3.13)], 4), .017, 'plastik', 10)
    # ---- arka: sap parçalayıcı ve saçıcı diskler
    m.levha([(-2.46, 1.19), (-3.05, 1.26), (-3.20, 1.10), (-3.24, .92), (-3.12, .80), (-2.72, .84), (-2.46, 1.00)], 1.06, 'plastik', pah=.030, duzlem='yz'); m.levha([(-2.60, 1.13), (-3.03, 1.18), (-3.13, 1.07), (-3.16, .93), (-3.08, .86), (-2.74, .90), (-2.60, 1.00)], 1.090, 'boyaB', pah=.012, duzlem='yz')
    for s in (-1, 1): m.torna([(0, 0), (.240, 0), (.246, .008), (.10, .030), (.05, .07), (0, .07)], 32, 'dokum', (s * .27, -3.03, .705), ZE); kutular(m, [((.150, .010, .055), T(s * .27, -3.03, .735) @ D(a * 60 + 12 * s, 'Z') @ T(.150, 0, 0)) for a in range(6)], 'boyaA', .002); m.boru([(s * .27, -3.03, .76), (s * .27, -3.03, .86)], .026, 'celik2', 14)
    kutular(m, [((.012, .30, .14), T(-.45 + i * .15, -3.17, .875) @ D(-12, 'X')) for i in range(7)], 'plastik', .003)
    # ---- arka yüz: ızgara, lambalar, üçgen, plaka, merdiven
    G = lambda x, z, h=0: (x, -3.093 - h, z); m.kutu((.66, .020, .30), G(.10, 1.745), mat='siyah', pah=.012); kutular(m, [((.62, .016, .012), T(*G(.10, 1.620 + i * .028, .014)) @ D(-30, 'X')) for i in range(10)], 'plastik', .002)
    m.levha([(-.185, 0), (.185, 0), (0, .320)], .010, 'reflK', G(.10, 1.285, .006), pah=.003, duzlem='xz'); m.levha([(-.120, .038), (.120, .038), (0, .246)], .014, 'turuncu', G(.10, 1.285, .008), pah=.002, duzlem='xz')
    for s in (-1, 1): m.kutu((.105, .034, .400), G(s * .525, 1.655), (0, s * 3, 0), 'plastik', .016, seg=2); m.kutu((.074, .012, .185), G(s * .528, 1.735, .019), (0, s * 3, 0), 'ledK', .006); m.kutu((.074, .012, .080), G(s * .523, 1.590, .019), (0, s * 3, 0), 'ledT', .006); m.kutu((.074, .012, .050), G(s * .519, 1.512, .019), (0, s * 3, 0), 'beyaz', .006); m.kutu((.24, .010, .075), G(s * .40, 1.215 + .10, .004), mat='beyaz', pah=.003); kutular(m, [((.032, .006, .098), T(*G(s * (.31 + i * .062), 1.315, .010)) @ D(s * 38, 'Y')) for i in range(4)], 'reflK')
    m.kutu((.36, .012, .092), (0, -3.262, .985), (-8, 0, 0), 'beyaz', .006); yazi(m, 'TT 9000', .056, (0, -3.2695, .985), (82, 0, 0), 'siyah', .0015)
    for x in (-.40, -.16): m.boru(yuvarla([(x, -2.70, 2.60), (x, -3.02, 2.42), (x, -3.20, 1.98), (x, -3.24, 1.30), (x, -3.14, 1.26)], .35), .0145, 'plastik', 10)
    for z, y in ((1.36, -3.236), (1.58, -3.222), (1.80, -3.210), (2.02, -3.185), (2.24, -3.095)): m.boru([(-.40, y, z), (-.16, y, z)], .0125, 'boyaA', 9)
    # ---- kabin: taban, yüzeyden kesilen direkler, döşeme
    ky = kabin_yuz('plastik'); Q = -1.2, 1.2
    cikartma(m, ky, serit_yz(1.42, 3.70, .285, .185), 'x', *Q, 'plastik', .034); cikartma(m, ky, [(-.40, 1.42), (-.40, 3.70), (-.270, 3.70), (-.270, 1.42)], 'x', *Q, 'plastik', .036); cikartma(m, ky, [(-.40, 1.40), (-.40, 1.660), (2.0, 1.660), (2.0, 1.40)], 'x', *Q, 'boyaA', .040); cikartma(m, ky, [(-.40, 1.655), (-.40, 1.700), (2.0, 1.700), (2.0, 1.655)], 'x', *Q, 'siyah', .043); cikartma(m, ky, [(-.40, 3.590), (-.40, 3.72), (2.0, 3.72), (2.0, 3.640), (1.2, 3.625)], 'x', *Q, 'plastik', .036); cikartma(m, ky, [(-.40, 1.500), (-.40, 1.545), (1.05, 1.545), (1.15, 1.500)], 'x', *Q, 'boyaB', .0425); sil(ky)
    m.kutu((1.36, 1.76, .09), (0, .50, 1.440), mat='plastik', pah=.02); m.kutu((1.34, 1.90, .016), (0, .56, 1.491), mat='lastik'); kutular(m, [((1.16, .012, .006), T(0, .74 + i * .06, 1.501)) for i in range(10)], 'siyah')
    m.kutu((1.36, .060, 1.52), (0, -.385, 2.220), mat='plastik', pah=.02); m.kutu((1.22, .020, 1.36), (0, -.346, 2.230), mat='krem', pah=.012); m.kutu((1.36, .060, .070), (0, -.385, 3.620), mat='plastik', pah=.02); [m.kutu((.074, .060, .72), (s * .650, -.385, 3.300), mat='plastik', pah=.02) for s in (-1, 1)]
    for s in (-1, 1): m.kutu((.018, .19, .045), (s * .795, .02, 2.20), mat='siyah', pah=.008, seg=2); m.kutu((.012, .11, .018), (s * .808, .02, 2.20), mat='krom', pah=.005); [m.kutu((.040, .052, .11), (s * .782, -.335, z), mat='dokum', pah=.008) for z in (1.95, 3.25)]
    # ---- çatı: tek parça kalıp, ışık yatağı, tepe lambaları
    def cati(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]; d = kut(P, (0, .610, 3.790), (.845, 1.215, .105), .085); d = S.smax(d, z - (3.905 - .055 * (x / .845) ** 2 - .060 * ((y - .5) / 1.2) ** 2), .03); d = S.smax(d, np.abs(x) - (.850 - .13 * S.gecis(1.2, 1.85, y) - .05 * S.gecis(0, -.62, y)), .03); d = S.smax(d, y + .55 * np.maximum(z - 3.80, 0) - (1.835 - .22 * (x / .8) ** 2), .025)
        d = S.smin(d, kut(P, (0, -.18, 3.885), (.42, .30, .055), .040), .035); return S.oy(d, kut(np.stack([x, y + .22 * (x / .8) ** 2, z], 1), (0, 1.88, 3.768), (.565, .125, .044), .02), .010) + .0050 * np.exp(-((np.abs(x) - .56) / .010) ** 2) * (z > 3.80) * (y > .18)
    S.yont(m, cati, (-.90, -.66, 3.64), (.90, 1.90, 4.00), .0125, 9000, lambda P, N: (np.ones((len(P), 3)), 0, .30, 0, 1.))
    m.levha(yum([(-.755, -.545), (.755, -.545), (.775, .60), (.715, 1.36), (.52, 1.625), (0, 1.690), (-.52, 1.625), (-.715, 1.36), (-.775, .60)], .10), .030, 'plastik', (0, 0, 3.684), pah=.006); m.kutu((1.30, 1.72, .022), (0, .54, 3.668), mat='tavan', pah=.008)
    for i in range(6): x = (-.450 + i * .18); y = 1.810 - .22 * (x / .8) ** 2; a = -math.degrees(math.atan(.44 * x / .64)); m.kutu((.158, .050, .070), (x, y - .030, 3.768), (0, 0, a), 'plastik', .012, seg=2); m.kutu((.134, .012, .046), (x - .0001 * a, y - .004, 3.768), (0, 0, a), 'led', .005)
    for s in (-1, 1): m.torna([(0, 0), (.060, 0), (.064, .010), (.054, .026), (0, .028)], 22, 'plastik', (s * .60, -.34, 3.850), ZE); m.torna([(0, .026), (.046, .026), (.048, .034), (.044, .115), (.030, .130), (0, .133)], 22, 'isikT', (s * .60, -.34, 3.850), ZE, yumusak=60); m.kutu((.150, .045, .072), (s * .46, -.632, 3.780), mat='plastik', pah=.012, seg=2); m.kutu((.124, .010, .048), (s * .46, -.657, 3.780), mat='led', pah=.005)
    kutular(m, [((.70, .012, .014), T(0, -.35 + i * .042, 3.9395) @ D(28, 'X')) for i in range(9)], 'plastik', .002); m.boru([(.40, .10, 3.90), (.42, .04, 4.62)], .0050, 'siyah', 7); m.kure(.010, (.42, .04, 4.62), 'siyah', bol=2)
    # klima ağızları, güneşlik, dikiz aynası, sarkan flama
    for s in (-1, 1): m.kutu((.22, .12, .025), (s * .38, 1.02, 3.668), mat='plastik', pah=.006); kutular(m, [((.19, .010, .014), T(s * .38, .985 + i * .023, 3.656) @ D(30, 'X')) for i in range(4)], 'siyah')
    m.kutu((.62, .012, .17), (0, 1.300, 3.575), (-20, 0, 0), 'plastik', .006); m.kutu((.26, .02, .075), (.30, 1.24, 3.42), (-10, 0, 14), 'siyah', .012); m.boru([(.30, 1.255, 3.45), (.30, 1.31, 3.62)], .006, 'siyah', 7); ayna(m, .24, .062, (.297, 1.229, 3.42), (-10, 0, 14), .010, 14, 5); m.boru([(-.42, 1.27, 3.66), (-.42, 1.27, 3.44)], .003, 'beyaz', 4); m.levha([(-.055, 0), (.055, 0), (0, -.17)], .004, 'takimB', (-.42, 1.27, 3.44), (0, 0, 12), 0, duzlem='xz'); m.levha([(-.036, -.012), (.036, -.012), (0, -.12)], .007, 'takimA', (-.42, 1.27, 3.44), (0, 0, 12), 0, duzlem='xz')
    # dış aynalar, silecek, alt farlar
    for s in (-1, 1):
        m.boru(yol([(s * .740, 1.34, 3.02), (s * .92, 1.60, 3.00), (s * 1.02, 1.66, 2.92)], 4), .0125, 'siyah', 9); m.boru(yol([(s * .750, 1.36, 2.50), (s * .92, 1.60, 2.56), (s * 1.02, 1.66, 2.62)], 4), .0125, 'siyah', 9); m.kutu((.205, .052, .36), (s * 1.02, 1.655, 2.76), (0, 0, s * 14), 'siyah', .024, seg=3); ayna(m, .165, .30, (s * 1.014, 1.628, 2.76), (0, 0, s * 14)); m.kutu((.200, .030, .10), (s * 1.022, 1.655, 2.545), (0, 0, s * 14), 'siyah', .012, seg=2)
        y = 1.505; m.kutu((.190, .060, .105), (s * .430, y + .020, 1.552), (0, 0, -s * 13), 'plastik', .018, seg=2); m.kutu((.158, .012, .074), (s * .437, y + .050, 1.552), (0, 0, -s * 13), 'led', .008)
    m.kutu((.10, .05, .06), (.20, 1.625, 1.72), mat='siyah', pah=.012); m.boru([(.20, 1.66, 1.74), (.10, 1.705, 2.05), (-.04, 1.712, 2.42)], .0065, 'siyah', 8); m.boru([(-.13, 1.700, 2.20), (.03, 1.712, 2.62)], .0085, 'lastik', 7)
    for s in (-1, 1): m.boru([(s * .700, 1.375, 2.52), (s * .655, 1.330, 2.56), (s * .655, 1.330, 2.96), (s * .700, 1.375, 3.00)], .012, 'plastik', 8)
    kabin_ic(m)
    # ---- sol platform, merdiven, korkuluk; sağ çamurluk
    m.kutu((.42, 1.34, .040), (-.935, .46, 1.500), mat='dokum', pah=.010); kutular(m, [((.36, .020, .010), T(-.935, -.13 + i * .062, 1.523)) for i in range(20)], 'plastik', .002); m.kutu((.42, 1.34, .040), (.935, .46, 1.500), mat='plastik', pah=.010); m.kutu((.030, 1.34, .090), (1.140, .46, 1.480), mat='boyaA', pah=.008); m.kutu((.030, 1.34, .090), (-1.140, .46, 1.480), mat='boyaA', pah=.008)
    for y in (.00, .50): m.levha([(-1.150, 1.47), (-1.105, 1.47), (-1.185, .34), (-1.330, .34), (-1.330, .42)], .018, 'plastik', (0, y, 0), pah=.004, duzlem='xz')
    for i in range(4): z = .42 + i * .27; x = -1.255 + (z - .42) * .125; m.kutu((.150, .49, .026), (x, .25, z), mat='dokum', pah=.006); kutular(m, [((.012, .44, .010), T(x - .055 + q * .027, .25, z + .015)) for q in range(5)], 'celik', .001)
    m.boru(yuvarla([(-1.125, -.18, 1.50), (-1.125, -.18, 2.34), (-1.125, -.03, 2.40), (-1.150, -.03, 1.90), (-1.235, -.03, 1.20)], .3), .0155, 'boyaA', 11); m.boru(yuvarla([(-1.235, .53, 1.20), (-1.150, .53, 1.90), (-1.125, .53, 2.40), (-1.125, 1.10, 2.40), (-1.125, 1.10, 1.50)], .22), .0155, 'boyaA', 11); m.boru([(-1.125, .55, 1.96), (-1.125, 1.10, 1.96)], .0120, 'boyaA', 10)
    m.torna([(0, 0), (.062, 0), (.066, .02), (.066, .30), (.045, .35), (.018, .365), (.018, .40), (0, .40)], 24, 'kirmizi', (.950, -.08, 1.525), ZE); [m.halka(.068, .006, (.950, -.08, z), ZE, 'plastik', 24, 6) for z in (1.60, 1.78)]; m.boru(yol([(.950, -.08, 1.925), (1.01, -.04, 1.92), (1.025, -.05, 1.75), (1.02, -.06, 1.63)], 4), .008, 'siyah', 8); m.kutu((.30, .36, .24), (.945, .94, 1.640), mat='boyaA', pah=.022, seg=2); m.kutu((.31, .37, .030), (.945, .94, 1.757), mat='plastik', pah=.010); m.kutu((.012, .07, .05), (1.100, .94, 1.700), mat='krom', pah=.004)


def kabin_ic(m):
    # direksiyon kolonu ve gösterge başlığı
    m.kutu((.20, .20, .50), (0, 1.27, 1.74), mat='plastik', pah=.035, ust=(.6, .6), seg=2); m.boru([(0, 1.27, 1.95), (0, 1.24, 2.20), (0, 1.06, 2.35)], .026, 'siyah', 14); m.torna([(.052, 0), (.050, .012), (.042, .018), (.042, .030), (.034, .036), (.033, .05), (.026, .055)], 18, 'lastik', (0, 1.27, 1.965), (80, 0, 0)); m.kutu((.46, .07, .19), (0, 1.36, 2.30), (-30, 0, 0), 'plastik', .030, seg=3); M = Matrix.Translation(Vector((0, 1.36, 2.30))) @ D(-30, 'X'); h = lambda u, v: M @ Vector((u, -.044, v))
    m.kutu((.42, .012, .150), M @ Vector((0, -.034, 0)), (-30, 0, 0), 'camS', .010); saat(m, h(-.13, .005), (-30, 0, 0), .054, 70); saat(m, h(.13, .005), (-30, 0, 0), .054, 140); kutular(m, [((.014, .004, .008 + .008 * i), M @ T(-.035 + i * .018, -.043, .0 + .004 * i)) for i in range(5)], 'isikY'); [m.silindir(.006, .008, h(-.045 + i * .03, -.045), (-30, 0, 0), c, 8) for i, c in enumerate(('isikK', 'isikT', 'isikY', 'isikS'))]
    kol(m, (-.03, 1.13, 2.29), (-.19, 1.10, 2.36), .006, 'siyah', .014); kol(m, (.03, 1.13, 2.29), (.19, 1.10, 2.36), .006, 'siyah', .014)
    for xx in (-.20, .20): m.kutu((.12, .16, .018), (xx, 1.12, 1.60), (32, 0, 0), 'dokum', .008, seg=2); m.boru([(xx, 1.22, 1.50), (xx, 1.15, 1.60)], .012, 'celik2', 8); kutular(m, [((.10, .008, .006), T(xx, 1.12, 1.60) @ D(32, 'X') @ T(0, -.055 + i * .022, .011)) for i in range(6)], 'lastik', .001)
    # sağ konsol: kumanda kolu, düğmeler, ekran
    m.kutu((.25, .82, .46), (.50, .34, 1.75), mat='plastik', pah=.035, seg=2); m.kutu((.26, .84, .07), (.50, .36, 2.02), (4, 0, 0), 'siyah', .030, seg=3); m.torna([(.05, 0), (.045, .02), (.022, .05), (.016, .055)], 18, 'lastik', (.46, .66, 2.07), ZE); m.boru([(.46, .66, 2.09), (.455, .69, 2.20)], .012, 'krom', 10); m.kutu((.058, .062, .15), (.452, .70, 2.27), (-12, 6, 0), 'siyah', .024, seg=3)
    [m.silindir(.0085, .012, (.434 + (i % 2) * .026, .672, 2.29 + (i // 2) * .028), (-12, 0, 0), c, 10) for i, c in enumerate(('isikY', 'isikT', 'sari', 'kirmizi'))]
    for i, c in enumerate(('sari', 'kirmizi', 'dokum')): m.kutu((.012, .14, .006), (.545 + i * .032, .62, 2.075), (4, 0, 0), 'karanlik'); kol(m, (.545 + i * .032, .62 + i * .03, 2.07), (.545 + i * .032, .63 + i * .03, 2.16), .005, c, .014)
    for i in range(12): m.kutu((.032, .032, .014), (.44 + (i % 3) * .045, .28 + (i // 3) * .048, 2.062 + (i // 3) * .0033), (4, 0, 0), ('beyaz', 'dokum', 'turuncu', 'dokum', 'yesil', 'dokum')[i % 6], .004)
    m.boru(yol([(.60, .76, 2.0), (.61, .92, 2.2), (.58, 1.02, 2.42)], 4), .013, 'plastik', 9); m.kutu((.34, .035, .24), (.50, 1.03, 2.50), (-14, 0, -22), 'siyah', .016, seg=2); Sm = matris((.50, 1.03, 2.50), (-14, 0, -22)); kutular(m, [((.31, .004, .21), Sm @ T(0, -.019, 0))], 'karanlik')
    kutular(m, [((.17, .004, .15), Sm @ T(-.055, -.022, -.018))], 'yesil2'); kutular(m, [((.022, .004, .15), Sm @ T(-.12 + i * .044, -.0245, -.018)) for i in range(2)] + [((.085, .004, .010), Sm @ T(.095, -.022, .07 - i * .03)) for i in range(3)], 'isikY'); kutular(m, [((.016, .005, .026), Sm @ T(-.052, -.0255, .0))], 'isikT'); kutular(m, [((.29, .004, .022), Sm @ T(0, -.022, .086))], 'mavi'); kutular(m, [((.05, .004, .05), Sm @ T(.095, -.022, -.055))], 'isikT')
    # solda termos, bardak, telsiz
    m.kutu((.20, .46, .05), (-.56, .86, 1.96), mat='plastik', pah=.018, seg=2); m.boru([(-.56, .86, 1.50), (-.56, .86, 1.95)], .022, 'plastik', 12); m.torna([(0, 0), (.042, 0), (.044, .19), (.036, .21), (.036, .26), (0, .265)], 20, ['celik', 'boyaB'], (-.56, .98, 1.985), ZE, matfn=lambda c, n: 'boyaB' if c.z > 2.19 else 'celik'); m.torna([(0, 0), (.026, 0), (.021, .03), (.031, .085), (.029, .085), (.017, .03), (0, .008)], 16, ['cam', 'kirmizi'], (-.55, .84, 1.985), ZE); m.torna([(0, 0), (.040, 0), (.045, .006), (0, .006)], 16, 'beyaz', (-.55, .84, 1.985), ZE)
    m.kutu((.08, .15, .05), (-.57, .70, 2.01), mat='siyah', pah=.012, seg=2); m.boru([(-.57, .76, 2.03), (-.57, .79, 2.16)], .004, 'siyah', 6)
    # koltuk: körüklü havalı ayak
    m.kutu((.40, .42, .06), (0, .28, 1.530), mat='plastik', pah=.014); m.torna([(.165, 0), (.185, .035), (.160, .07), (.185, .105), (.160, .14), (.185, .175), (.160, .21), (.185, .245), (.160, .28), (.180, .315), (.165, .345)], 24, 'lastik', (0, .28, 1.565), ZE, yumusak=70); m.kutu((.42, .44, .085), (0, .285, 1.950), mat='plastik', pah=.022, seg=2); koltuk(m, .045, 2.002, sirt=.62)


@model('arac')
def bicer_tabla(m):  # w = 0.85
    w = .85; sac(m, [(3.52, .075), (3.30, .070), (3.08, .085), (2.94, .105), (2.82, .155), (2.750, .250), (2.720, .380), (2.705, .560), (2.705, .800), (2.730, .835), (2.790, .835)], -w, w, 'boyaB', .014, 12)
    m.kutu((2 * w, .110, .110), (0, 2.655, .850), mat='boyaA', pah=.016); m.kutu((2 * w, .100, .070), (0, 2.660, .165), mat='boyaA', pah=.014); [m.kutu((.040, .070, .640), (x, 2.665, .500), mat='boyaA', pah=.008) for x in (-.80, -.42, .42, .80)]; kutular(m, [((.012, .040, .60), T(x, 2.690, .50)) for x in (-.61, .61)], 'boyaB', .003)
    for s in (-1, 1):  # yan sac: kabartmalı, bükük kenarlı
        P = yum([(2.62, .070), (3.60, .055), (3.98, .110), (3.90, .230), (3.62, .430), (3.24, .690), (2.98, .905), (2.62, .905)], .07); m.levha(P, .030, 'boyaB', (s * w, 0, 0), pah=.007, duzlem='yz'); m.boru([(s * w, y, z) for y, z in P + P[:1]], .0165, 'boyaB', 8)
        m.levha(yum([(2.72, .20), (3.50, .16), (3.62, .24), (3.36, .47), (3.02, .72), (2.72, .74)], .05), .040, 'boyaB', (s * (w + .006), 0, 0), pah=.010, duzlem='yz'); m.levha([(2.74, .655), (3.05, .575), (3.46, .285), (3.46, .235), (3.03, .505), (2.74, .580)], .046, 'boyaA', (s * (w + .007), 0, 0), pah=.003, duzlem='yz'); m.kutu((.012, .060, .100), (s * (w + .030), 2.70, .820), mat='ledT', pah=.004)
        # sivri ayırıcı burun
        K = [(3.52, .060, .040, .300, .060), (3.74, .058, .040, .262, .062), (3.90, .046, .046, .196, .058), (4.03, .026, .056, .142, .045), (4.12, .005, .074, .096, .012)]; H = [[(e, y, a + .02), (e, y, (a + b) / 2), (e * .55, y, b), (0, y, b + t * .22), (-e * .55, y, b), (-e, y, (a + b) / 2), (-e, y, a + .02), (-e * .4, y, a), (e * .4, y, a)] for y, e, a, b, t in K]; H = [[(x + s * w, y, z) for x, y, z in p] for p in H]; koy(m, kafes(H, 'boyaA', {3: .6}, {0: 1}, 2, kapali=True, kapak=True), 50)
        # dolap kolu, silindiri, yatağı
        x = s * (w - .055); m.boru([(x, 2.70, .90), (x, 3.00, 1.00), (x, 3.40, .68)], .026, 'boyaA', 12); m.boru([(x, 2.74, .60), (x, 3.03, .92)], .0145, 'krom', 12); m.boru([(x, 2.74, .60), (x, 2.90, .775)], .0245, 'plastik', 14); m.torna([(0, -.035), (.050, -.035), (.060, -.024), (.060, .024), (.050, .035), (0, .035)], 24, 'dokum', (x, 3.40, .68), XE, yumusak=40)
    # makas bıçağı ve parmaklar
    n = 24; dis = [(-w + .02, 3.50)]
    for i in range(n): a = -w + .02 + (2 * w - .04) * i / n; b = (2 * w - .04) / n; dis += [(a + b * .12, 3.52), (a + b * .5, 3.60), (a + b * .88, 3.52)]
    dis += [(w - .02, 3.50)]; m.levha(dis, .006, 'krom', (0, 0, .088), pah=0); bm = bmesh.new()
    for i in range(n + 1):
        x = -w + .02 + (2 * w - .04) * i / n; H = [[bm.verts.new((x + u * e, y, z + v * k)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y, e, k, z in ((3.49, .013, .017, .080), (3.58, .011, .017, .084), (3.665, .0065, .010, .092), (3.705, .0015, .0025, .100))]
        for p, q in zip(H, H[1:]): [bm.faces.new((p[j], p[(j + 1) % 4], q[(j + 1) % 4], q[j])) for j in range(4)]
        bm.faces.new(H[0]); bm.faces.new(H[-1][::-1])
    m.ekle(bm, 'dokum', yumusak=30); civata(m, [(-w + .06 + i * .14, 3.46, .088) for i in range(12)], 'z', 'celik', .012); m.kutu((2 * w, .05, .03), (0, 3.44, .055), mat='celik2', pah=.005)
    for s in (-1, 1): m.kutu((.075, .55, .018), (s * .55, 3.12, .048), (1, 0, 0), 'dokum', .006)


@model('arac')
def bicer_helezon(m):  # ekseni X, w = 0.8
    w = .80; m.silindir(.085, 2 * w, don=XE, mat='boyaA2', seg=16)
    for s in (-1, 1):
        bm = bmesh.new(); N = 84; H = []
        for i in range(N + 1): a = s * i / N * 7 * math.pi; x = s * (w - (w - .20) * i / N); H.append((bm.verts.new((x, .08 * math.cos(a), .08 * math.sin(a))), bm.verts.new((x, .165 * math.cos(a), .165 * math.sin(a)))))
        for p, q in zip(H, H[1:]): bm.faces.new((p[0], p[1], q[1], q[0]))
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.007); m.ekle(bm, 'celik', yumusak=60)
    for i in range(16): Q = T(-.15 + (i % 4) * .10, 0, 0) @ D(i * 67, 'X'); m.boru([Q @ Vector((0, 0, .08)), Q @ Vector((0, 0, .180))], .0065, 'krom', 6)


@model('arac')
def bicer_dolap(m):  # yatırıcı dolap: ekseni X, w = 0.77
    w = .77; R_ = .42; q, KALITE[0] = KALITE[0], 1; m.silindir(.044, 2 * w, don=XE, mat='boyaA', seg=20)
    for x in (-w + .02, 0, w - .02):  # yıldız kollu disk
        P = [];
        for i in range(6): a = i * math.pi / 3; P += [((R_ + .012) * math.cos(a - .045), (R_ + .012) * math.sin(a - .045)), ((R_ + .012) * math.cos(a + .045), (R_ + .012) * math.sin(a + .045)), (.150 * math.cos(a + .26), .150 * math.sin(a + .26)), (.135 * math.cos(a + math.pi / 6), .135 * math.sin(a + math.pi / 6)), (.150 * math.cos(a + math.pi / 3 - .26), .150 * math.sin(a + math.pi / 3 - .26))]
        d_ = prizma([(-u, v) for u, v in P], 'x', x - .006, x + .006, 'plastik'); k = [prizma(cember(-.098 * math.sin(a), .098 * math.cos(a), .020, 10), 'x', x - .02, x + .02, 'plastik') for a in [i * math.pi / 3 + math.pi / 6 for i in range(6)]]; bol(d_, k); sil(*k); koy(m, d_, 30); m.torna([(.044, -.022), (.066, -.020), (.066, .020), (.044, .022)], 20, 'dokum', (x, 0, 0), XE, kapali=True)
        m.halka(.275, .0075, (x, 0, 0), XE, 'plastik', 36, 6)
    for i in range(6):
        a = math.radians(i * 60 + 90); c = (0, -(R_ - .012) * math.cos(a), (R_ - .012) * math.sin(a)); m.silindir(.0175, 2 * w, c, XE, 'boyaB', 12); r = math.degrees(math.atan2(-c[1], c[2])); bm = bmesh.new()
        for k in range(20):  # kıvrık plastik parmaklar
            Q = D(r, 'X') @ T(-w + .045 + k * (2 * w - .09) / 19, 0, R_ - .012); H = [[bm.verts.new(Q @ Vector((u * e, y + v * e, z))) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y, z, e in ((0, .012, .0062), (-.012, .060, .0050), (-.034, .110, .0040), (-.064, .152, .0022))]
            for p, t in zip(H, H[1:]): [bm.faces.new((p[j], p[(j + 1) % 4], t[(j + 1) % 4], t[j])) for j in range(4)]
            bm.faces.new(H[-1][::-1])
        m.ekle(bm, 'siyah', yumusak=60)
    KALITE[0] = q


@model('arac')
def bicer_tekerA(m):  # ön çekiş, r = 0.74
    lastik2(m, .74, .46, 20, .058, .52, 56, 30, 'TT  TT'); jant2(m, .74, .46, .52, 'boyaB', bijon=8, delik=8, seg=48)


@model('arac')
def bicer_tekerB(m):  # arka, r = 0.46
    lastik2(m, .46, .30, 18, .036, .53, 48, 28, 'TT  TT'); jant2(m, .46, .30, .53, 'boyaB', bijon=6, delik=6, seg=40)
