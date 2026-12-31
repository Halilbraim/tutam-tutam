# Stadium Snip Simulator - yontma aracı: şekil bir işaretli uzaklık fonksiyonu (SDF) olarak tarif edilir.
#   f(p) < 0 içeride, f(p) > 0 dışarıda, yüzey f(p) = 0.  Yüzey normali ∇f'dir.
# Akış: seyrek ızgarada örnekle -> OpenVDB ile ağa çevir -> sadeleştir -> köşeleri Newton adımıyla yüzeye geri oturt
#       -> normalleri sadeleşmiş ağdan değil ∇f'den al (az üçgenle ince ayrıntı).
import bpy, bmesh, math
import numpy as np
import openvdb

V = lambda *a: np.array(a, dtype=np.float32)


# ---------------------------------------------------------------- temel şekiller (P: Nx3)
def kapsul(P, a, b, ra, rb):
    """iki ucu farklı yarıçaplı kapsül"""
    a, b = V(*a), V(*b)
    ab = b - a
    t = np.clip(((P - a) @ ab) / max(float(ab @ ab), 1e-9), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)


def egri(noktalar, n=5):
    """Catmull-Rom ile yumuşatılmış nokta dizisi"""
    p = [np.array(q, dtype=np.float32) for q in noktalar]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    o = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            o.append(.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    o.append(p[-2])
    return o


def zincir(P, noktalar, yaricap, n=4, yassi=None):
    """eğri boyunca kalınlığı değişen boru. yassi=(sx,sy,sz): uzayı esneterek yassıltır (yaklaşık uzaklık)"""
    q = egri(noktalar, n)
    r = np.interp(np.linspace(0, 1, len(q)), np.linspace(0, 1, len(yaricap)), yaricap)
    if yassi is not None:
        s = V(*yassi)
        P = P / s
        q = [k / s for k in q]
        k = float(min(yassi))
    else:
        k = 1.0
    d = np.full(len(P), 1e9, dtype=np.float32)
    for i in range(len(q) - 1):
        d = np.minimum(d, kapsul(P, q[i], q[i + 1], r[i], r[i + 1]))
    return d * k


def elips(P, c, r):
    r = V(*r)
    q = (P - V(*c)) / r
    k0 = np.linalg.norm(q, axis=1)
    k1 = np.linalg.norm(q / r, axis=1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def kure(P, c, r):
    return np.linalg.norm(P - V(*c), axis=1) - r


def smin(a, b, k):
    """yumuşak birleşim: iki şekil k genişliğinde kaynaşır"""
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def oy(a, b, k=.06):
    """a'dan b'yi yumuşakça oy"""
    return smax(a, -b, k)


def ayna(P):
    Q = P.copy()
    Q[:, 0] = np.abs(Q[:, 0])
    return Q


def gecis(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- gürültü
_rg = np.random.default_rng(1337)
_perm = np.concatenate([_rg.permutation(256)] * 2).astype(np.int32)
_gr = _rg.normal(size=(256, 3)).astype(np.float32)
_gr /= np.linalg.norm(_gr, axis=1)[:, None]


def gur(P, s=1.0, kay=0.0):
    Q = P * s + kay
    i = np.floor(Q).astype(np.int32)
    f = Q - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    o = np.zeros(len(P), dtype=np.float32)
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = _perm[_perm[_perm[(i[:, 0] + dx) & 255] + ((i[:, 1] + dy) & 255)] + ((i[:, 2] + dz) & 255)]
                w = (u[:, 0] if dx else 1 - u[:, 0]) * (u[:, 1] if dy else 1 - u[:, 1]) * (u[:, 2] if dz else 1 - u[:, 2])
                o += w * np.einsum('ij,ij->i', _gr[h], f - V(dx, dy, dz))
    return o


def fbm(P, s=1.0, n=4):
    t = np.zeros(len(P), dtype=np.float32); a = .5
    for k in range(n):
        t += a * gur(P, s, k * 7.3); s *= 2.03; a *= .5
    return t


# ---------------------------------------------------------------- ağ üretimi
def grad(f, P, e):
    g = np.empty_like(P)
    for k in range(3):
        d = np.zeros(3, dtype=np.float32); d[k] = e
        g[:, k] = f(P + d) - f(P - d)
    return g / (2 * e)


def ornekle(f, lo, hi, h, B=8):
    lo = np.array(lo, dtype=np.float32); hi = np.array(hi, dtype=np.float32)
    nb = np.ceil((hi - lo) / (h * B)).astype(int)
    a = np.full(tuple(nb * B), 4 * h, dtype=np.float32)
    ix = np.stack(np.meshgrid(*[np.arange(k) for k in nb], indexing='ij'), -1).reshape(-1, 3)
    d = f((lo + (ix + .5) * B * h).astype(np.float32))
    R = B * h * .8661
    yakin = np.abs(d) < R * 1.9 + 4 * h
    for b in ix[(~yakin) & (d < 0)]:
        a[b[0] * B:b[0] * B + B, b[1] * B:b[1] * B + B, b[2] * B:b[2] * B + B] = -4 * h
    yer = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3)
    ks = ix[yakin]
    for i in range(0, len(ks), 400):
        k = ks[i:i + 400]
        P = (lo + ((k[:, None, :] * B + yer[None]) + .5) * h).reshape(-1, 3).astype(np.float32)
        v = f(P).reshape(len(k), B, B, B)
        for b, w in zip(k, v):
            a[b[0] * B:b[0] * B + B, b[1] * B:b[1] * B + B, b[2] * B:b[2] * B + B] = w
    return a, lo


def yont(m, f, lo, hi, h, ucgen, boya, simetri=True):
    """m: araclar.Model. boya(P, N) -> (rgb Nx3 sRGB, dört malzeme kanalı)"""
    a, lo0 = ornekle(f, lo, hi, h)
    g = openvdb.FloatGrid(4 * h)
    g.copyFromArray(np.clip(a, -4 * h, 4 * h))
    p, t, q = g.convertToPolygons(0.0, 0.0)
    p = p * h + lo0 + .5 * h
    me = bpy.data.meshes.new('yont')
    me.from_pydata(p.tolist(), [], [tuple(int(k) for k in x) for x in np.concatenate([q])] + [tuple(int(k) for k in x) for x in t])
    ob = bpy.data.objects.new('yont', me)
    bpy.context.scene.collection.objects.link(ob)
    n0 = sum(len(x.vertices) - 2 for x in me.polygons)
    if n0 > ucgen:
        md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = ucgen / n0; md.use_collapse_triangulate = True
        if simetri:
            md.use_symmetry = True; md.symmetry_axis = 'X'
        dg = bpy.context.evaluated_depsgraph_get()
        me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        ob.modifiers.clear(); ob.data = me2; bpy.data.meshes.remove(me); me = me2
    P = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)
    for _ in range(3):
        gr = grad(f, P, h * .5); g2 = np.maximum((gr * gr).sum(1), .05)
        P = P - np.clip(f(P) / g2, -h, h)[:, None] * gr
    N = grad(f, P, h * .55)
    N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]
    me.vertices.foreach_set('co', P.ravel())
    rgb, metal, puruz, isi, dort = boya(P, N)
    n = len(P)
    tam = lambda x: np.broadcast_to(np.asarray(x, dtype=np.float32), (n,)).copy()
    ozel(me, N, np.clip(rgb, 0, 1), tam(metal), np.clip(tam(puruz), .04, 1), np.clip(tam(isi), 0, 1), np.clip(tam(dort), 0, 1))
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(ozel_malzeme())
    m.parcalar.append(ob)
    return ob


def ozel(me, N, rgb, metal, puruz, isi, dort=None):
    """köşe başına renk/malzeme/normal: dışa aktarıcı bunları malzeme tablosunun yerine kullanır"""
    n = len(rgb)
    a = me.attributes.new('o_nrm', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(N, dtype=np.float32).ravel())
    c = me.attributes.new('o_renk', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([rgb, np.ones((n, 1))], 1).astype(np.float32).ravel())
    k = me.attributes.new('o_mat', 'FLOAT_COLOR', 'POINT'); k.data.foreach_set('color', np.stack([metal, puruz, isi, np.ones(n) if dort is None else dort], 1).astype(np.float32).ravel())


def ozel_malzeme():
    m = bpy.data.materials.get('ozel')
    if m:
        return m
    m = bpy.data.materials.new('ozel')
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'o_renk'
    g = nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value = 2.2
    nt.links.new(a.outputs['Color'], g.inputs[0]); nt.links.new(g.outputs[0], b.inputs['Base Color'])
    k = nt.nodes.new('ShaderNodeAttribute'); k.attribute_name = 'o_mat'
    s = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(k.outputs['Color'], s.inputs[0])
    nt.links.new(s.outputs[0], b.inputs['Metallic']); nt.links.new(s.outputs[1], b.inputs['Roughness'])
    b.inputs['Emission Color'].default_value = (.15, .7, 1, 1)
    x = nt.nodes.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = 6
    nt.links.new(s.outputs[2], x.inputs[0]); nt.links.new(x.outputs[0], b.inputs['Emission Strength'])
    return m


