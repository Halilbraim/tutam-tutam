# Stadium Snip Simulator - modelleme araçları (Blender 5.x). Olay Ufku projesindeki araçların bu oyuna uyarlanmış hâli.
# Eksenler Blender'da: ileri = +Y, yukarı = +Z, sağ = +X.  Oyuna aktarırken (x, z, -y).
import bpy, bmesh, math, random, struct, json, os
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

# ad: (renk sRGB, metal, pürüz, ışıma, takım)   takım 1 / 0.5 -> oyunda seçili takımın iki renginden birini alır
MALZEME = {
    'beton':  ((0.64, 0.63, 0.60), 0.0, 0.92, 0.0, 0),
    'beton2': ((0.44, 0.44, 0.43), 0.0, 0.92, 0.0, 0),
    'celik':  ((0.70, 0.73, 0.75), 0.75, 0.38, 0.0, 0),
    'celik2': ((0.40, 0.43, 0.46), 0.65, 0.45, 0.0, 0),
    'krom':   ((0.86, 0.88, 0.90), 1.0, 0.16, 0.0, 0),
    'koyu':   ((0.13, 0.145, 0.16), 0.35, 0.55, 0.0, 0),
    'siyah':  ((0.045, 0.048, 0.055), 0.1, 0.65, 0.0, 0),
    'lastik': ((0.07, 0.07, 0.075), 0.0, 0.88, 0.0, 0),
    'beyaz':  ((0.92, 0.91, 0.88), 0.05, 0.45, 0.0, 0),
    'krem':   ((0.90, 0.86, 0.74), 0.0, 0.6, 0.0, 0),
    'tavan':  ((0.54, 0.41, 0.49), 0.0, 0.95, 0.0, 0),  # kabin tavan kumaşı: çimden yansıyan yeşili dengeleyen gri
    'yesil':  ((0.13, 0.46, 0.26), 0.05, 0.38, 0.0, 0),
    'yesil2': ((0.09, 0.33, 0.19), 0.05, 0.45, 0.0, 0),
    'sari':   ((0.95, 0.70, 0.10), 0.1, 0.45, 0.0, 0),
    'kirmizi': ((0.72, 0.09, 0.10), 0.1, 0.42, 0.0, 0),
    'turuncu': ((0.90, 0.38, 0.08), 0.05, 0.5, 0.0, 0),
    'mavi':   ((0.12, 0.28, 0.52), 0.1, 0.5, 0.0, 0),
    'ahsap':  ((0.62, 0.40, 0.21), 0.0, 0.62, 0.0, 0),
    'ahsap2': ((0.45, 0.27, 0.13), 0.0, 0.66, 0.0, 0),
    'ot':     ((0.63, 0.61, 0.26), 0.0, 0.95, 0.0, 0),
    'ot2':    ((0.48, 0.52, 0.18), 0.0, 0.95, 0.0, 0),
    'ot3':    ((0.76, 0.70, 0.38), 0.0, 0.95, 0.0, 0),
    'cimA':   ((0.42, 0.55, 0.16), 0.0, 0.95, 0.0, 0),   # yeni biçilmiş çim
    'cimB':   ((0.29, 0.43, 0.11), 0.0, 0.95, 0.0, 0),
    'cimC':   ((0.58, 0.63, 0.27), 0.0, 0.95, 0.0, 0),
    'ip':     ((0.90, 0.84, 0.66), 0.0, 0.9, 0.0, 0),
    'bakir':  ((0.75, 0.42, 0.24), 0.9, 0.32, 0.0, 0),
    'pirinc': ((0.82, 0.62, 0.26), 0.9, 0.3, 0.0, 0),
    'ayna':   ((0.97, 0.98, 0.99), 1.0, 0.03, 0.0, 0),
    'cam':    ((0.10, 0.15, 0.18), 0.4, 0.08, 0.0, 0),
    'karanlik': ((0.02, 0.022, 0.026), 0.0, 1.0, 0.0, 0),
    'takimA': ((1.0, 1.0, 1.0), 0.0, 0.55, 0.0, 1),     # oyunda takım renginin açık olanı
    'takimB': ((1.0, 1.0, 1.0), 0.0, 0.55, 0.0, 0.5),   # koyu olanı
    'ton':    ((1.0, 1.0, 1.0), 0.0, 0.5, 0.0, 0),      # rengi örnekten gelir (koltuklar)
    'isik':   ((1.0, 0.97, 0.88), 0.0, 0.5, 1.0, 0),    # projektör: akşam ve gece yanar
    'isikS':  ((1.0, 0.86, 0.55), 0.0, 0.5, 0.5, 0),    # hep yanan küçük lamba
    'isikY':  ((0.30, 0.95, 0.42), 0.0, 0.5, 0.5, 0),
    'isikK':  ((1.0, 0.18, 0.12), 0.0, 0.5, 0.5, 0),
    'isikT':  ((1.0, 0.50, 0.05), 0.0, 0.4, 0.5, 0),
}


KALITE = [1]   # 2: yakından görülen modeller (yuvarlak pah, sık silindir), 1: tribün gibi çok sayıda çizilenler
MODELLER = {}  # ad -> (grup, üretici)
AO_ATLA = {}   # model -> bundan yakın çarpma gömülü gölgeye sayılmaz (yüzeye yapışık ince yazı çevresini karartmasın)
AO_MENZIL = {} # model -> gömülü gölgenin baktığı uzaklık (m)
MAFSAL = {}    # hareketli parça -> dönme noktası ve ekseni (oyun eksenlerinde)


def model(grup):
    def sar(fn):
        MODELLER[fn.__name__] = (grup, fn)
        return fn
    return sar


class Model:
    def __init__(self, ad):
        self.ad = ad
        self.parcalar = []
        self.yon = 1           # -1: bütün parça x'te aynalanır (sol eş)
        self.mafsal = None     # hareketli parçanın dönme noktası (gemi eksenlerinde); dışa aktarırken başlangıç noktası olur
        self.eksen = None
        self.asinma = False    # pah yüzleri çıplak metal görünsün
        self.duz = False       # tek yüzlü yapraklarda yüz yönünü koru
        self.boya = {}         # malzeme değiştirme (aynı kalıptan başka renkte gemi)

    # ---- çekirdek: bmesh -> nesne (pah kırma + ayna)
    def ekle(self, bm, mat, pah=0.0, seg=1, ayna=False, matfn=None, aci=32, yumusak=34, cift=False):
        if cift:  # ince kumaş: iki yüzü de görünsün
            self._yap(bm.copy(), mat, 0, 1, matfn, aci, yumusak, True)
        if ayna:
            kop = bm.copy()
            bmesh.ops.transform(kop, matrix=Matrix.Scale(-1, 4, (1, 0, 0)), verts=kop.verts)
            bmesh.ops.reverse_faces(kop, faces=kop.faces)
            self._yap(kop, mat, pah, seg, matfn, aci, yumusak)
        self._yap(bm, mat, pah, seg, matfn, aci, yumusak)

    def _yap(self, bm, mat, pah, seg, matfn, aci, yumusak, ters=False):
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if len(bm.faces) and not self.duz else None
        if ters: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        adlar = [self.boya.get(a, a) for a in ([mat] if isinstance(mat, str) else mat)]
        bm.normal_update()
        if matfn:
            for f in bm.faces:
                m = matfn(f.calc_center_median(), f.normal); m = self.boya.get(m, m)
                if m not in adlar:
                    adlar.append(m)
                f.material_index = adlar.index(m)
        if pah > 0:
            kenar = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(aci)]
            if kenar:
                yeni = bmesh.ops.bevel(bm, geom=kenar, offset=pah, offset_type='OFFSET', segments=max(seg, KALITE[0]),
                                       profile=0.5, affect='EDGES', clamp_overlap=True, material=-1)['faces']
                if self.asinma and not self.boya:
                    for f in yeni:
                        k = {'beyaz': 'kenar', 'vurgu': 'kenar', 'gri': 'kenar', 'koyu': 'kenar2', 'kizil': 'kenar2', 'siyah': 'kenar2'}.get(adlar[f.material_index])
                        if k:
                            if k not in adlar:
                                adlar.append(k)
                            f.material_index = adlar.index(k)
        if self.yon < 0:
            bmesh.ops.transform(bm, matrix=Matrix.Scale(-1, 4, (1, 0, 0)), verts=bm.verts)
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.normal_update()
        for f in bm.faces:
            f.smooth = True
        for e in bm.edges:
            e.smooth = not (len(e.link_faces) != 2 or e.calc_face_angle(0) > math.radians(yumusak))
        me = bpy.data.meshes.new(self.ad)
        bm.to_mesh(me)
        bm.free()
        for a in adlar:
            me.materials.append(malzeme(a))
        ob = bpy.data.objects.new(self.ad, me)
        bpy.context.scene.collection.objects.link(ob)
        self.parcalar.append(ob)
        return ob

    def bitir(self):
        dep = {'object': self.parcalar[0], 'active_object': self.parcalar[0],
               'selected_objects': self.parcalar, 'selected_editable_objects': self.parcalar}
        with bpy.context.temp_override(**dep):
            bpy.ops.object.join()
        ob = self.parcalar[0]
        if 'o_nrm' not in ob.data.attributes:  # düz yüzler düz kalsın, yalnız pahlar yuvarlansın
            md = ob.modifiers.new('n', 'WEIGHTED_NORMAL'); md.keep_sharp = True; md.weight = 50
            with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob]): bpy.ops.object.modifier_apply(modifier='n')
        ob.name = self.ad
        if self.mafsal:
            m = Vector(self.mafsal); m.x *= self.yon
            ob.data.transform(Matrix.Translation(-m)); ob.data.update()
            MAFSAL[self.ad] = {'p': [round(q, 4) for q in (m.x, m.z, -m.y)]}
            if self.eksen:
                e = Vector(self.eksen).normalized(); e.x *= self.yon
                MAFSAL[self.ad]['e'] = [round(q, 4) for q in (e.x, e.z, -e.y)]
        return ob

    # ---- hazır biçimler
    def kutu(self, boy, yer=(0, 0, 0), don=(0, 0, 0), mat='celik', pah=0.0, on=(1, 1), arka=(1, 1), ust=(1, 1), ayna=False, seg=1):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            k = on if v.co.y > 0 else arka
            v.co.x *= k[0]; v.co.z *= k[1]
            if v.co.z > 0:
                v.co.x *= ust[0]; v.co.y *= ust[1]
            v.co = Vector((v.co.x * boy[0], v.co.y * boy[1], v.co.z * boy[2]))
        donustur(bm, yer, don)
        self.ekle(bm, mat, pah, seg, ayna)

    def govde(self, kesit, n=20, mat='beyaz', matfn=None, pah=0, us=2.6, ayna=False, yer=(0, 0, 0), don=(0, 0, 0), yumusak=40, kapak=(True, True), bicim=None):
        """kesit: [(y, yarıEn, yarıBoy, zMerkez[, üs])] -> süperelips kesitlerden gövde"""
        bm = bmesh.new()
        halkalar = []
        for k in kesit:
            y, w, h, z = k[:4]
            p = k[4] if len(k) > 4 else us
            hal = []
            for i in range(n):
                a = 2 * math.pi * (i + 0.5) / n
                c, s = math.cos(a), math.sin(a)
                x = math.copysign(abs(c) ** (2 / p), c) * w
                zz = math.copysign(abs(s) ** (2 / p), s) * h
                hal.append(bm.verts.new((x, y, z + zz)))
            halkalar.append(hal)
        for a, b in zip(halkalar, halkalar[1:]):
            for i in range(n):
                j = (i + 1) % n
                bm.faces.new((a[i], a[j], b[j], b[i]))
        if kapak[0]: bm.faces.new(halkalar[0])
        if kapak[1]: bm.faces.new(list(reversed(halkalar[-1])))
        if bicim:
            for v in bm.verts: v.co = bicim(v.co)
        donustur(bm, yer, don)
        self.ekle(bm, mat, pah, 1, ayna, matfn, yumusak=yumusak)

    def plaka(self, yz, u, v, kalin=0.028, mat='beyaz', pah=0.011, nu=6, nv=5, alt=0.03, ayna=False):
        """bir yüzeye oturan zırh plakası. yz: Yuzey, u ve v: (başlangıç, son); uçlar öteki eksenin 0..1 işlevi olabilir (eğik kenar)"""
        al = lambda q, t: q(t) if callable(q) else q
        bm = bmesh.new(); ust, dip = [], []
        for i in range(nu + 1):
            a, b = [], []
            for j in range(nv + 1):
                s, t = i / nu, j / nv
                uu = al(u[0], t) + (al(u[1], t) - al(u[0], t)) * s; vv = al(v[0], s) + (al(v[1], s) - al(v[0], s)) * t
                p, n = yz.nokta(uu, vv), yz.normal(uu, vv)
                a.append(bm.verts.new(p + n * kalin)); b.append(bm.verts.new(p - n * alt))
            ust.append(a); dip.append(b)
        for i in range(nu):
            for j in range(nv):
                bm.faces.new((ust[i][j], ust[i + 1][j], ust[i + 1][j + 1], ust[i][j + 1])); bm.faces.new((dip[i][j], dip[i][j + 1], dip[i + 1][j + 1], dip[i + 1][j]))
        for i in range(nu):
            bm.faces.new((ust[i][0], dip[i][0], dip[i + 1][0], ust[i + 1][0])); bm.faces.new((ust[i][nv], ust[i + 1][nv], dip[i + 1][nv], dip[i][nv]))
        for j in range(nv):
            bm.faces.new((ust[0][j], ust[0][j + 1], dip[0][j + 1], dip[0][j])); bm.faces.new((ust[nu][j], dip[nu][j], dip[nu][j + 1], ust[nu][j + 1]))
        self.ekle(bm, mat, pah, 1, ayna, aci=50, yumusak=38)

    def kanat(self, kn, mat='beyaz', matfn=None, ayna=False, pah=0.0):
        """Kanat yüzeyinden kapalı katı"""
        bm = bmesh.new(); hal = [[bm.verts.new(p) for p in kn.cevre(i)] for i in range(len(kn.kesit))]
        for a, b in zip(hal, hal[1:]):
            for i in range(len(a)):
                j = (i + 1) % len(a); bm.faces.new((a[i], a[j], b[j], b[i]))
        bm.faces.new(hal[0]); bm.faces.new(list(reversed(hal[-1])))
        self.ekle(bm, mat, pah, 1, ayna, matfn, yumusak=30)

    def levha(self, nokta, kalin, mat='beyaz', yer=(0, 0, 0), don=(0, 0, 0), pah=0.03, ayna=False, duzlem='xy', uc=None, matfn=None):
        """çokgen levha. uc(x,y)->kalınlık çarpanı (kanat ucu incelsin diye)"""
        bm = bmesh.new()
        us, al = [], []
        for (a, b) in nokta:
            k = kalin * (uc(a, b) if uc else 1) / 2
            if duzlem == 'xy':
                us.append(bm.verts.new((a, b, k))); al.append(bm.verts.new((a, b, -k)))
            elif duzlem == 'yz':
                us.append(bm.verts.new((k, a, b))); al.append(bm.verts.new((-k, a, b)))
            else:
                us.append(bm.verts.new((a, k, b))); al.append(bm.verts.new((a, -k, b)))
        bm.faces.new(us); bm.faces.new(list(reversed(al)))
        n = len(us)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((us[i], al[i], al[j], us[j]))
        donustur(bm, yer, don)
        self.ekle(bm, mat, pah, 1, ayna, matfn)

    def torna(self, profil, seg=20, mat='metal', yer=(0, 0, 0), don=(0, 0, 0), ayna=False, matfn=None, pah=0, kapali=False, yumusak=34):
        """profil: [(r, y)] Y ekseni etrafında döndürülür"""
        if KALITE[0] > 1: seg = seg if seg < 5 else min(64, max(seg + 4, int(seg * 1.7)))
        bm = bmesh.new()
        hal = []
        for r, y in profil:
            if r < 1e-4:
                hal.append([bm.verts.new((0, y, 0))])
            else:
                hal.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), y, r * math.sin(2 * math.pi * i / seg))) for i in range(seg)])
        cift = list(zip(hal, hal[1:])) + ([(hal[-1], hal[0])] if kapali else [])
        for a, b in cift:
            for i in range(seg):
                j = (i + 1) % seg
                if len(a) == 1 and len(b) == 1:
                    continue
                if len(a) == 1:
                    bm.faces.new((a[0], b[j], b[i]))
                elif len(b) == 1:
                    bm.faces.new((a[i], a[j], b[0]))
                else:
                    bm.faces.new((a[i], a[j], b[j], b[i]))
        donustur(bm, yer, don)
        self.ekle(bm, mat, pah, 1, ayna, matfn, yumusak=yumusak)

    def silindir(self, r, boy, yer=(0, 0, 0), don=(0, 0, 0), mat='metal', seg=14, r2=None, pah=0.0, ayna=False):
        r2 = r if r2 is None else r2
        self.torna([(0, -boy / 2), (r, -boy / 2), (r2, boy / 2), (0, boy / 2)], seg, mat, yer, don, ayna, pah=pah)

    def kure(self, r, yer=(0, 0, 0), mat='gri', olcek=(1, 1, 1), bol=3, ayna=False, matfn=None):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=bol, radius=r)
        for v in bm.verts:
            v.co = Vector((v.co.x * olcek[0], v.co.y * olcek[1], v.co.z * olcek[2]))
        donustur(bm, yer, (0, 0, 0))
        self.ekle(bm, mat, 0, 1, ayna, matfn, yumusak=60)

    def halka(self, R, r, yer=(0, 0, 0), don=(0, 0, 0), mat='metal', seg=36, ks=8, ayna=False, kare=None):
        """torus (Y ekseni etrafında). kare=(en, boy) verilirse dikdörtgen kesit"""
        if kare:
            e, b = kare[0] / 2, kare[1] / 2
            pr = [(R - e, -b), (R + e, -b), (R + e, b), (R - e, b)]
        else:
            pr = [(R + r * math.cos(2 * math.pi * i / ks), r * math.sin(2 * math.pi * i / ks)) for i in range(ks)]
        self.torna(pr, seg, mat, yer, don, ayna, kapali=True, pah=0.03 if kare else 0)

    def boru(self, nokta, r, mat='koyu', seg=7, ayna=False):
        if KALITE[0] > 1 and seg > 4: seg = max(seg, 10)
        if KALITE[0] > 1 and len(nokta) > 3 and not callable(r): nokta = kivrim(nokta)
        bm = bmesh.new()
        nokta = [Vector(p) for p in nokta]
        onceki = None
        for i, p in enumerate(nokta):
            t = (nokta[min(i + 1, len(nokta) - 1)] - nokta[max(i - 1, 0)]).normalized()
            q = t.to_track_quat('Y', 'Z')
            rr = r(i / (len(nokta) - 1)) if callable(r) else r
            hal = [bm.verts.new(p + q @ Vector((rr * math.cos(2 * math.pi * k / seg), 0, rr * math.sin(2 * math.pi * k / seg)))) for k in range(seg)]
            if onceki:
                for k in range(seg):
                    j = (k + 1) % seg
                    bm.faces.new((onceki[k], onceki[j], hal[j], hal[k]))
            else:
                bm.faces.new(hal)
            onceki = hal
        bm.faces.new(list(reversed(onceki)))
        self.ekle(bm, mat, 0, 1, ayna, yumusak=60)

    def ayrinti(self, x, y, z, n, tohum=1, boy=(0.12, 0.3), yuk=(0.03, 0.09), mat=('koyu', 'gri', 'metal'), ayna=False, yon='z'):
        """yüzeye serpilmiş küçük makine parçaları. x,y: (min,max) aralık"""
        rg = random.Random(tohum)
        for _ in range(n):
            sx, sy, sz = rg.uniform(*boy), rg.uniform(*boy) * 1.5, rg.uniform(*yuk) * 2
            px, py = rg.uniform(*x), rg.uniform(*y)
            m = rg.choice(mat)
            if yon == 'z':
                self.kutu((sx, sy, sz), (px, py, z), mat=m, pah=0.012, ust=(0.85, 0.9), ayna=ayna)
            else:
                self.kutu((sz, sy, sx), (z, py, px), mat=m, pah=0.012, ayna=ayna)


def kivrim(l, k=2):
    """noktaların arasını Catmull-Rom ile sıklaştırır; keskin köşeler köşe kalır"""
    p = [Vector(q) for q in l]; c = [p[0]]
    for i in range(len(p) - 1):
        a, b, d, e = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        egri = lambda x, y, z: (y - x).length > 1e-6 and (z - y).length > 1e-6 and (y - x).angle(z - y) < 0.75
        if egri(a, b, d) or egri(b, d, e):
            for j in range(1, k):
                t = j / k; c.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
        c.append(d)
    return c


def matris(yer, don):
    return Matrix.Translation(Vector(yer)) @ (Matrix.Rotation(math.radians(don[2]), 4, 'Z') @ Matrix.Rotation(math.radians(don[1]), 4, 'Y') @ Matrix.Rotation(math.radians(don[0]), 4, 'X'))


def donustur(bm, yer, don):
    bmesh.ops.transform(bm, matrix=matris(yer, don), verts=bm.verts)


def yumusat(xs, ys, x):
    """tekdüze kübik aradeğerleme (Fritsch-Carlson): kesitler arasında taşma yapmadan yumuşak geçer"""
    n = len(xs)
    if n == 2: return ys[0] + (ys[1] - ys[0]) * (x - xs[0]) / (xs[1] - xs[0])
    h = [xs[i + 1] - xs[i] for i in range(n - 1)]; d = [(ys[i + 1] - ys[i]) / h[i] for i in range(n - 1)]
    m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) for i in range(1, n - 1)] + [d[-1]]
    i = 0
    while i < n - 2 and (x - xs[i + 1]) * (xs[1] - xs[0]) > 0: i += 1
    t = (x - xs[i]) / h[i]; t2, t3 = t * t, t * t * t
    return ys[i] * (2 * t3 - 3 * t2 + 1) + h[i] * m[i] * (t3 - 2 * t2 + t) + ys[i + 1] * (3 * t2 - 2 * t3) + h[i] * m[i + 1] * (t3 - t2)


class Yuzey:
    """süperelips kesitli gövdenin sürekli yüzeyi. u = y (boy), v = açı (derece; 0 sağ, 90 üst, -90 alt)"""
    def __init__(self, kesit, yer=(0, 0, 0), us=2.6):
        self.k = [tuple(k) + ((us,) if len(k) < 5 else ()) for k in kesit]; self.yer = Vector(yer); self.xs = [k[0] for k in self.k]

    def ara(self, y):
        return [yumusat(self.xs, [k[q] for k in self.k], y) for q in range(1, 5)]

    def sik(self, n):  # govde() için sıklaştırılmış kesitler
        a, b = self.xs[0], self.xs[-1]
        return [(a + (b - a) * i / n, *self.ara(a + (b - a) * i / n)) for i in range(n + 1)]

    def nokta(self, y, v):
        w, h, z, p = self.ara(y); a = math.radians(v); c, s = math.cos(a), math.sin(a)
        # açı gerçek yön olsun diye ışın-süperelips kesişimi
        r = (abs(c / w) ** p + abs(s / h) ** p) ** (-1 / p)
        return Vector((c * r, y, z + s * r)) + self.yer

    def normal(self, y, v):
        a, b = self.nokta(y + .01, v) - self.nokta(y - .01, v), self.nokta(y, v + .6) - self.nokta(y, v - .6)
        n = b.cross(a).normalized(); return n if n.dot(self.nokta(y, v) - self.yer - Vector((0, y, self.ara(y)[2]))) > 0 else -n


class Kanat:
    """kanat profili. kesit: [(x, z, ön kenar y, arka kenar y, kalınlık)]; u = açıklık (0..1), v = veter (0 ön .. 1 arka)"""
    def __init__(self, kesit, yer=(0, 0, 0), don=(0, 0, 0), kn=8, arka=0.10, yuz=1):
        self.kesit = kesit; self.M = matris(yer, don); self.kn = kn; self.arka = arka; self.yuz = yuz

    def kal(self, v):  # NACA benzeri kalınlık dağılımı, arka kenar küt biter
        v = max(0, min(1, v)); return (2.969 * math.sqrt(v) - 1.26 * v - 3.516 * v ** 2 + 2.843 * v ** 3 - 1.015 * v ** 4) * (1 - self.arka) + self.arka * min(1, v * 6)

    def cevre(self, i):
        x, z, a, b, t = self.kesit[i]; vs = [(1 - math.cos(math.pi * q / self.kn)) / 2 for q in range(self.kn + 1)]
        ust = [self.M @ Vector((x, a + (b - a) * v, z + self.kal(v) * t / 2)) for v in vs]
        alt = [self.M @ Vector((x, a + (b - a) * v, z - self.kal(v) * t / 2)) for v in reversed(vs[1:])]
        return ust + alt

    def nokta(self, u, v):
        s = max(0, min(.99999, u)) * (len(self.kesit) - 1); i = int(s); f = s - i; k = [p + (q - p) * f for p, q in zip(self.kesit[i], self.kesit[i + 1])]
        return self.M @ Vector((k[0], k[2] + (k[3] - k[2]) * v, k[1] + self.yuz * self.kal(v) * k[4] / 2))

    def normal(self, u, v):
        a, b = self.nokta(u + .01, v) - self.nokta(u - .01, v), self.nokta(u, min(1, v + .02)) - self.nokta(u, max(0, v - .02))
        n = a.cross(b).normalized(); return n if n.dot(self.M.to_3x3() @ Vector((0, 0, self.yuz))) > 0 else -n


def dogrusal(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def malzeme(ad):
    m = bpy.data.materials.get(ad)
    if m:
        return m
    m = bpy.data.materials.new(ad)
    renk, metal, puruz, isima, _ = MALZEME[ad]
    try:
        m.use_nodes = True
    except Exception:
        pass
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    lin = tuple(dogrusal(c) for c in renk) + (1,)
    b.inputs['Base Color'].default_value = lin
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = puruz
    if isima:
        b.inputs['Emission Color'].default_value = (1.0, 0.35, 0.12, 1)
        b.inputs['Emission Strength'].default_value = 6 * isima
    return m


# ---------------------------------------------------------------- dışa aktarma
def titreme_ayir(me, kos, pay=.0008, it=.0013):
    """Ayrı malzemeli iki yüzey aynı düzlemde üst üste binerse oyunda titrer: küçük parçanın o yüzü bir milimetre öne çıkar. Yalnız `kos` değişir, gölgelemenin normalleri eskisi gibi kalır."""
    ana = list(range(len(kos)))
    def bul(a):
        while ana[a] != a: ana[a] = ana[ana[a]]; a = ana[a]
        return a
    for e in me.edges:
        a, b = bul(e.vertices[0]), bul(e.vertices[1])
        if a != b: ana[a] = b
    ada = [bul(i) for i in range(len(kos))]; alan = {}
    for p in me.polygons: a = ada[p.vertices[0]]; alan[a] = alan.get(a, 0) + p.area
    def kesisim(A, B):  # iki üçgenin ortak alanı
        s = A
        for i in range(3):
            (ax, ay), (bx, by) = B[i], B[(i + 1) % 3]; y = []; t = [(bx - ax) * (q[1] - ay) - (by - ay) * (q[0] - ax) for q in s]
            for j in range(len(s)):
                k = (j + 1) % len(s); u, v = t[j], t[k]
                if u >= 0: y.append(s[j])
                if u * v < 0: r = u / (u - v); y.append((s[j][0] + (s[k][0] - s[j][0]) * r, s[j][1] + (s[k][1] - s[j][1]) * r))
            s = y
            if len(s) < 3: return 0
        return abs(sum(s[i][0] * s[(i + 1) % len(s)][1] - s[(i + 1) % len(s)][0] * s[i][1] for i in range(len(s)))) / 2
    adlar = [m.name.split('.')[0] for m in me.materials]; say = 0
    for tur in range(8):  # kova sınırına düşen çiftler öbür turda yakalansın diye sınır kayar
        kova = {}
        for t in me.loop_triangles:
            if adlar[t.material_index] == 'ozel': continue
            a, b, c = (kos[v] for v in t.vertices); n = (b - a).cross(c - a); L = n.length
            if L < 1e-5: continue
            n = n / L; e = max(range(3), key=lambda i: abs(n[i])); x, y = (e + 1) % 3, (e + 2) % 3; s = [(a[x], a[y]), (b[x], b[y]), (c[x], c[y])]
            if (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]) < 0: s.reverse()
            xs = [q[0] for q in s]; ys = [q[1] for q in s]
            kova.setdefault((round(n.x * 40 + tur % 2 * .5), round(n.y * 40 + tur % 2 * .5), round(n.z * 40 + tur % 2 * .5)), []).append((n.dot(a), min(xs), max(xs), min(ys), max(ys), t.material_index, ada[t.vertices[0]], s, n, abs(n[e]), t.vertices))
        it_ = {}
        for l in kova.values():
            l.sort(key=lambda q: q[0])
            for i, A in enumerate(l):
                for j in range(i + 1, len(l)):
                    B = l[j]
                    if B[0] - A[0] > pay: break
                    if A[5] == B[5] or A[6] == B[6] or A[2] <= B[1] or B[2] <= A[1] or A[4] <= B[3] or B[4] <= A[3] or A[8].dot(B[8]) < .9999 or kesisim(A[7], B[7]) / A[9] < 2e-5: continue
                    K = A if (alan[A[6]], A[6]) < (alan[B[6]], B[6]) else B
                    for v in K[10]: it_.setdefault(v, []).append(K[8])
        if not it_:
            if tur % 2: break
            continue
        for v, l in it_.items():
            y = Vector((0, 0, 0))
            for n in l:
                if y.dot(n) < .99: y += n * (1 - y.dot(n))  # köşede iki yüz birden çıkar
            kos[v] = kos[v] + y * it
        say += len(it_)
    return say


def disa_aktar(ob, yol, ao_isin=40):
    me = ob.data
    me.calc_loop_triangles()
    kn = me.corner_normals
    kos = [v.co.copy() for v in me.vertices]
    agac = BVHTree.FromPolygons(kos, [tuple(p.vertices) for p in me.polygons])
    boyut = max(ob.dimensions)
    menzil = AO_MENZIL.get(ob.name, max(0.02, min(1.6, boyut * 0.2)))
    atla = AO_ATLA.get(ob.name, 0)
    yonler = []
    for i in range(ao_isin):  # kosinüs dağılımlı yarım küre
        u, w = (i + 0.5) / ao_isin, (i * 0.61803398875) % 1
        r, a = math.sqrt(u), 2 * math.pi * w
        yonler.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - u)))
    ao_on = {}

    def ao(vi, n):
        k = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if k in ao_on:
            return ao_on[k]
        t = n.orthogonal().normalized(); b = n.cross(t)
        o = kos[vi] + n * min(0.004, boyut * 0.0015)
        acik = 0.0
        for dx, dy, dz in yonler:
            h = agac.ray_cast(o, t * dx + b * dy + n * dz, menzil)
            acik += 1.0 if h[0] is None or h[3] < atla else min(1.0, (h[3] / menzil) ** 0.8)
        v = acik / len(yonler)
        ao_on[k] = v
        return v

    # yontulmuş yüzeylerde renk, malzeme ve normal köşede durur (bkz. sdf.py)
    oz = None
    if 'o_mat' in me.attributes:
        oz = [[tuple(d.color) for d in me.attributes['o_mat'].data], [tuple(d.color) for d in me.attributes['o_renk'].data], [d.vector.copy() for d in me.attributes['o_nrm'].data]]
    adlar = [m.name.split('.')[0] for m in me.materials]
    tekil, vert, idx = {}, [], []
    lo = [1e9] * 3; hi = [-1e9] * 3
    titreme_ayir(me, kos)
    for t in me.loop_triangles:
        ad = adlar[t.material_index]
        if ad != 'ozel':
            renk, metal, puruz, isima, vurgu = MALZEME[ad]
        for li, vi in zip(t.loops, t.vertices):
            n = Vector(kn[li].vector)
            c = kos[vi]
            if ad == 'ozel':
                n = oz[2][vi].normalized(); renk = oz[1][vi][:3]; metal, puruz, isima, vurgu = oz[0][vi]
            anah = (vi, round(n.x, 2), round(n.y, 2), round(n.z, 2), ad)
            j = tekil.get(anah)
            if j is None:
                j = len(vert); tekil[anah] = j
                a = 1.0 if isima > .3 else ao(vi, n)
                p = (c.x, c.z, -c.y)
                for q in range(3):
                    lo[q] = min(lo[q], p[q]); hi[q] = max(hi[q], p[q])
                vert.append((p, (n.x, n.z, -n.y), renk, a, metal, puruz, isima, vurgu))
            idx.append(j)
    ek = max(max(abs(v) for v in lo), max(abs(v) for v in hi))
    d = bytearray()
    d += struct.pack('<IIf', len(vert), len(idx), ek)
    for p, *_ in vert:
        d += struct.pack('<3h', *[int(round(max(-1, min(1, q / ek)) * 32767)) for q in p])
    for v in vert:
        d += struct.pack('<3b', *[int(round(max(-1, min(1, q)) * 127)) for q in v[1]])
    for v in vert:
        d += struct.pack('<4B', *[int(round(q * 255)) for q in v[2]], int(round(v[3] * 255)))
    for v in vert:
        d += struct.pack('<4B', *[int(round(max(0, min(1, q)) * 255)) for q in v[4:8]])
    genis = len(vert) > 65535
    for i in idx:
        d += struct.pack('<I' if genis else '<H', i)
    with open(yol, 'wb') as f:
        f.write(d)
    return len(vert), len(idx) // 3
