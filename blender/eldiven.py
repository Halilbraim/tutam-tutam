# Gerçek elden eldiven: el_kalip.npz'deki insan eli eklem hedeflerine göre poza sokulur, yumuşatılıp kalınlaştırılır; sonuç el.py'nin yontabileceği bir uzaklık alanıdır.
# Yüzeydeki her nokta elin açık duruşundaki yerini de bilir (Poz.bak): dikiş, kumaş ve deri parçaları poz ne olursa olsun aynı yerden geçer.
import os, math, bpy, numpy as np, openvdb
from mathutils.bvhtree import BVHTree

K = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'el_kalip.npz')); J, AG = K['J'].astype('f8'), K['A'] / np.maximum(K['A'].sum(1, keepdims=True), 1e-9)
birim = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
NOK = np.stack([np.concatenate([J[1 + 3 * f:4 + 3 * f, 0], J[3 + 3 * f:4 + 3 * f, 1]]) for f in range(5)])  # parmak x (kök, orta, uç eklem, uç)
SIRT = -birim(np.cross(NOK[1, 0], NOK[3, 0] - NOK[0, 0])); _bas = birim(np.cross(NOK[4, 1] - NOK[4, 0], NOK[4, 2] - NOK[4, 1]))


def R_(v, a):
    """v ekseninde a kadar dönme"""
    x, y, z = v; C = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + math.sin(a) * C + (1 - math.cos(a)) * C @ C


def eksenler(f):
    """(bükülme ekseni, yana açılma ekseni): artı açı parmağı avuca kapatır"""
    d = birim(NOK[f, 1] - NOK[f, 0])
    if f == 4: return _bas, birim(np.cross(_bas, d))
    e = birim(np.cross(SIRT, d)); return e, birim(np.cross(d, e))


def kur(p):
    """27 sayı -> kemiklerin dönüşü ve yeri: 0 el, 1-15 parmaklar, 16 ön kol (kol yönü ayrıca verilir)"""
    a = np.linalg.norm(p[:3]); R0 = R_(p[:3] / a, a) if a > 1e-9 else np.eye(3); T = [(R0, p[3:6])]
    for f in range(5):
        e, y = eksenler(f); q = p[6 + 4 * f:10 + 4 * f]; d = birim(NOK[f, 1] - NOK[f, 0]); R, t = T[0]; don = [R_(y, q[0]) @ R_(e, q[1]) @ (R_(d, p[26]) if f == 4 else np.eye(3)), R_(e, q[2]), R_(e, q[3])]
        for i in range(3): c = NOK[f, i]; b = R @ c + t; R = R @ don[i]; t = b - R @ c; T.append((R, t))
    return T


def eklemler(T): return np.stack([np.stack([T[1 + 3 * f + min(i, 2)][0] @ NOK[f, i] + T[1 + 3 * f + min(i, 2)][1] for i in range(4)]) for f in range(5)])


ALT = np.array([-.25, -.35, 0, 0] * 4 + [-.9, -.7, -.35, -.2]); UST = np.array([.25, 1.60, 1.85, 1.25] * 4 + [.9, .8, 1.0, 1.25])
def oturt(hedef, bilek, ag=None, sap=None, tur=60):
    """hedef: 5 x 4 x 3 eklem yeri (başparmak sonda). sap: (yarıçap) y ekseni boyunca duran silindir; parmakların içi ona değer, içine girmez"""
    H = np.array(hedef, 'f8'); g = np.ones((5, 4)) if ag is None else np.array(ag, 'f8'); B = np.array(bilek, 'f8')
    a, b = np.concatenate([[[0, 0, 0]], NOK[:4, 0]]), np.concatenate([[B], H[:4, 0]]); M = (a - a.mean(0)).T @ (b - b.mean(0)); U, _, Vt = np.linalg.svd(M); R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T
    ac = math.acos(np.clip((np.trace(R) - 1) / 2, -1, 1)); v = birim(np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])); p = np.zeros(27); p[:3] = v * ac; p[3:6] = b.mean(0) - R @ a.mean(0); p[6:22] = [0, .5, .6, .3] * 4
    def art(p):
        T = kur(p); E = eklemler(T); q = p[6:26]; r = [((E - H) * g[..., None]).ravel(), (T[0][1] - B) * .6, .0015 * np.where(np.arange(20) % 4 == 0, q, 0), .002 * np.array([(q[4 * f + 3] - .6 * q[4 * f + 2]) for f in range(4)]), .05 * (np.minimum(q - ALT, 0) + np.maximum(q - UST, 0)), [.003 * p[26]]]
        if sap:
            o = np.concatenate([(E[:4, :-1] + E[:4, 1:]) / 2, E[:4, 3:]], 1); u = np.hypot(o[..., 0], o[..., 2]) - sap - np.array([.0095, .0088, .0080, .0076]); r.append((1.2 * np.minimum(u, 0) + .5 * np.maximum(u, 0)).ravel())
        return np.concatenate(r)
    l, r = 1e-3, art(p)
    for _ in range(tur):
        D = np.stack([(art(p + 1e-5 * (np.arange(27) == i)) - r) / 1e-5 for i in range(27)], 1); A = D.T @ D
        for _ in range(8):
            y = p - np.linalg.solve(A + l * np.diag(np.diag(A) + 1e-9), D.T @ r); ry = art(y)
            if ry @ ry < r @ r: p, r, l = y, ry, l * .4; break
            l *= 3
        else: break
    E = eklemler(kur(p)); print('EL hata mm', (np.linalg.norm(E - H, axis=-1) * 1000).round(1).tolist()); return p


def dq(R, t):
    w = math.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 1e-3: q = np.array([w, (R[2, 1] - R[1, 2]) / 4 / w, (R[0, 2] - R[2, 0]) / 4 / w, (R[1, 0] - R[0, 1]) / 4 / w])
    else:
        i = int(np.argmax(np.diag(R))); m, n = (i + 1) % 3, (i + 2) % 3; s = math.sqrt(1 + R[i, i] - R[m, m] - R[n, n]) * 2; q = np.zeros(4); q[0] = (R[n, m] - R[m, n]) / s; q[1 + i] = s / 4; q[1 + m] = (R[m, i] + R[i, m]) / s; q[1 + n] = (R[n, i] + R[i, n]) / s
    return q / np.linalg.norm(q), t


def deriyi_buk(P, T):
    """çift dördeyle bükme: eklemler içe çökmez"""
    Q, D = [], []
    for R, t in T:
        q, t = dq(R, t)
        if Q and q @ Q[0] < 0: q = -q
        Q.append(q); D.append(.5 * np.array([-t @ q[1:], *(t * q[0] + np.cross(t, q[1:]))]))
    Q, D = np.array(Q), np.array(D)
    for f in range(5):  # parmak zinciri kendi içinde en kısa yoldan karışsın
        for i in range(3):
            a, b = 1 + 3 * f + i, 0 if i == 0 else 3 * f + i
            if Q[a] @ Q[b] < 0: Q[a] *= -1; D[a] *= -1
    q, d = AG @ Q, AG @ D; n = np.linalg.norm(q, axis=1, keepdims=True); q, d = q / n, d / n; w, v = q[:, :1], q[:, 1:]; dw, dv = d[:, :1], d[:, 1:]
    return P + 2 * np.cross(v, np.cross(v, P) + w * P) + 2 * (w * dv - dw * v + np.cross(v, dv))


YUZ = [[int(i) for i in f if i >= 0] for f in K['F']]
def bol(P):
    """kapağı kapatılmış elin iki kez yumuşakça bölünmüş ağı"""
    me = bpy.data.meshes.new('k'); ob = bpy.data.objects.new('k', me); bpy.context.scene.collection.objects.link(ob); say = {}
    for f in YUZ:
        for a, b in zip(f, f[1:] + f[:1]): say[(a, b)] = 1
    ac = {a: b for a, b in say if (b, a) not in say}; kap = []
    while ac:
        h = [next(iter(ac))]
        while h[-1] in ac: h.append(ac.pop(h[-1]))
        kap.append(h[:-1][::-1])
    me.from_pydata([tuple(map(float, p)) for p in P], [], YUZ + kap); m = ob.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2; me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    me2.calc_loop_triangles(); V = np.empty(len(me2.vertices) * 3, 'f4'); me2.vertices.foreach_get('co', V); T = np.empty(len(me2.loop_triangles) * 3, 'i4'); me2.loop_triangles.foreach_get('vertices', T); N = np.empty(len(V), 'f4'); me2.vertices.foreach_get('normal', N)
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); bpy.data.meshes.remove(me2); return V.reshape(-1, 3), T.reshape(-1, 3), N.reshape(-1, 3)


def yumusat(a, s):
    n = int(math.ceil(s * 2.6)); w = np.exp(-.5 * (np.arange(-n, n + 1) / s) ** 2); w = (w / w.sum()).astype('f4')
    for x in range(3): a = sum(c * np.roll(a, k, x) for c, k in zip(w, range(-n, n + 1)))
    return a


_ac = {}
def acik():
    """açık duruşun yüzey bilgisi: yer, sırt payı, dikişin boyu, uca uzaklık, eklem yakınlığı"""
    if _ac: return _ac
    P = K['P']; V, T, N = bol(P); n = len(V); W = np.concatenate([bol(np.pad(AG[:, i:i + 3], ((0, 0), (0, 3 - AG[:, i:i + 3].shape[1]))))[0] for i in range(0, 17, 3)], 1)[:, :17]; W = np.clip(W, 0, 1); W /= W.sum(1, keepdims=True)
    yon, tab, kok = [birim(NOK[1, 0])], [0.], [np.zeros(3)]; sirt = [SIRT]
    for f in range(5):
        b = float(np.linalg.norm(NOK[f, 0]))
        for i in range(3): d = birim(NOK[f, i + 1] - NOK[f, i]); yon.append(d); tab.append(b); kok.append(NOK[f, i]); b += float(np.linalg.norm(NOK[f, i + 1] - NOK[f, i])); sirt.append(birim(np.cross(d, eksenler(f)[0])) if f < 4 else -birim(np.cross(_bas, d)))
    yon.append(-K['kol']); tab.append(0.); kok.append(np.zeros(3)); sirt.append(birim(SIRT - K['kol'] * (SIRT @ K['kol'])))
    yon, tab, kok, sirt = map(np.array, (yon, tab, kok, sirt)); pay = np.einsum('nk,nkj->nj', W, V[:, None] - kok[None]); boy = (W * (np.einsum('nkj,kj->nk', V[:, None] - kok[None], yon) + tab)).sum(1)
    uc = np.min(np.stack([np.where(W[:, 1 + 3 * f:4 + 3 * f].sum(1) > .5, np.linalg.norm(NOK[f, 3] - NOK[f, 2]) - (V - NOK[f, 2]) @ yon[3 + 3 * f], 1.) for f in range(5)], 1), 1)
    ek = np.max(np.stack([np.exp(-(((V - NOK[f, i]) @ yon[1 + 3 * f + i]) / .0065) ** 2) * (W[:, 1 + 3 * f:4 + 3 * f].sum(1) > .3) for f in range(5) for i in ((0, 1, 2) if f < 4 else (1, 2))], 1), 1)
    on = yon[0] - SIRT * (yon[0] @ SIRT); on = birim(on); en = np.cross(SIRT, on); acz = lambda p: (p @ en) / np.maximum(p @ on + .05, .01); q = [float(acz((NOK[f, 0] + NOK[f + 1, 0]) / 2)) for f in range(3)]; o = np.argsort(q); q = np.array(q)[o]; dz = q[1] - q[0], q[2] - q[1]; cz = np.interp(acz(V), [q[0] - 1.5 * dz[0], *q, q[2] + 1.5 * dz[1]], [0, .3, .5, .7, 1])  # elin eni: tarak kemiklerinin arası .3, .5 ve .7
    _ac.update(cz=cz, V=V, N=N, W=W, T=T, yan=np.einsum('nj,nj->n', N, birim(W @ sirt)), boy=boy, uc=uc, ek=ek, parmak=W[:, 1:16].sum(1), bas=W[:, 13:16].sum(1)); return _ac


class Poz:
    """hedef eklemlerden uzaklık alanı. f(Q): oyun eksenlerinde nokta -> eldivenin yüzeyine uzaklık (yakında doğru, uzakta kırpık)"""
    def __init__(s, hedef, bilek, kol, h=.0008, kalin=.0013, yum=1.5, orta=False, **o):
        p = oturt(hedef, bilek, **o); p[3:6] *= not orta; T = kur(p);  # orta: bilek sıfır noktasına gelir
        R, t = T[0]; a, b = R @ K['kol'], birim(np.array(kol, 'f8')); e = np.cross(a, b); c = R_(birim(e), math.asin(min(1, np.linalg.norm(e)))) if np.linalg.norm(e) > 1e-6 else np.eye(3); T.append((c @ R, t)); print('EL bilek büküm', round(math.degrees(math.acos(np.clip(a @ b, -1, 1)))), 'bilek', t.round(4).tolist())
        s.T = T; s.E = eklemler(T); s.bilek = t; V, F, N = bol(deriyi_buk(K['P'], T)); s.V = V; s.agac = BVHTree.FromPolygons(V.tolist(), F.tolist()); s.F = F; s.h = h; s.bant = 11 * h; g = openvdb.FloatGrid.createLevelSetFromPolygons((V / h).astype('f4'), triangles=F.astype('u4'), halfWidth=11.)
        s.lo = np.floor(V.min(0) / h).astype(int) - 16; n = np.ceil(V.max(0) / h).astype(int) + 16 - s.lo; d = np.zeros(tuple(int(q) for q in n), 'f4'); g.copyToArray(d, ijk=tuple(int(q) for q in s.lo)); s.d = yumusat(d, yum) * h - kalin
    def __call__(s, Q):
        q = np.asarray(Q, 'f4') / s.h - s.lo; n = np.array(s.d.shape); dis = np.linalg.norm(np.maximum(np.maximum(-q, q - (n - 1.001)), 0), axis=1) * s.h; q = np.clip(q, 0, n - 1.001); i = q.astype('i4'); f = (q - i).astype('f4'); D = s.d; o = np.zeros(len(q), 'f4')
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): o += D[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
        return o + dis
    def bak(s, Q):
        """yüzey noktaları -> açık duruştaki bilgiler (acik()'ın alanları)"""
        A = acik(); F, w = np.zeros((len(Q), 3), int), np.zeros((len(Q), 3))
        for k, q in enumerate(np.asarray(Q, 'f8')):
            p, _, i, _ = s.agac.find_nearest(q.tolist()); t = s.F[i]; a, b, c = s.V[t].astype('f8'); u, v, r = b - a, c - a, np.array(p) - a; uu, uv, vv, ru, rv = u @ u, u @ v, v @ v, r @ u, r @ v; z = max(uu * vv - uv * uv, 1e-20); y, x = (vv * ru - uv * rv) / z, (uu * rv - uv * ru) / z; F[k] = t; w[k] = 1 - y - x, y, x
        return {k: np.einsum('nk,nk...->n...', w, A[k][F]) for k in ('V', 'N', 'yan', 'boy', 'uc', 'ek', 'parmak', 'bas', 'cz')}