# MakeHuman bedeninden oyunun ham verisi: beden ve yüz çeşitleri, kemik ağırlıkları, giysi ve saç kalıpları (kullanan: insan.py). MPFB eklentisi ve varlıklar CC0'dır, depoya girmez:
# blender/indirilen/ içindeki iki zip (makehuman_system_assets_cc0.zip, add-on-mpfb-v2.0.18.zip) blender/indirilen/mh/ altına açılır (araclar/insan.ps1).
# Eksenler: MakeHuman -Y'ye bakar; burada her şey oyunun eksenlerine çevrilir: sağ +x, yukarı +y, ileri -z; sıfır leğen kemiğinde.
import sys, os, types, importlib, json
import bpy, numpy as np

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'indirilen', 'mh')
V = os.path.join(KOK, 'varlik')
# Oyunun iskeleti (src/kisi.js ile aynı): üst kol, ön kol, uyluk, kaval boyu; omuz ve boynun leğenden yüksekliği
UST, ON, UYLUK, KAVAL = .285, .275, .43, .425
OMUZ_Y, OMUZ_Z, BOYUN, KALCA = .466, -.002, np.array([0, .530, .012]), (-.005, -.012)
# Kemikler: leğen, belin üç basamağı, boyun, baş, köprücük, kol, ön kol, uyluk, kaval, ayak (sağ, sol)
KEMIK = ['kalca', 'bel1', 'bel2', 'govde', 'boyun', 'bas', 'omuz0', 'omuz1', 'ust0', 'ust1', 'on0', 'on1', 'uyluk0', 'uyluk1', 'kaval0', 'kaval1', 'bot0', 'bot1']
_K = {n: i for i, n in enumerate(KEMIK)}
ESLE = {'pelvis': 'kalca', 'Root': 'kalca', 'spine_01': 'bel1', 'spine_02': 'bel2', 'spine_03': 'govde', 'neck_01': 'boyun', 'head': 'bas'}
for _s, _i in (('r', 0), ('l', 1)):
    ESLE.update({f'clavicle_{_s}': f'omuz{_i}', f'upperarm_{_s}': f'ust{_i}', f'lowerarm_{_s}': f'on{_i}', f'hand_{_s}': f'on{_i}', f'thigh_{_s}': f'uyluk{_i}', f'calf_{_s}': f'kaval{_i}', f'foot_{_s}': f'bot{_i}', f'ball_{_s}': f'bot{_i}'})
    for _p in ('thumb', 'index', 'middle', 'ring', 'pinky'):
        for _q in '123': ESLE[f'{_p}_0{_q}_{_s}'] = f'on{_i}'

ORTAK = dict(gender=1., age=.56, muscle=.58, weight=.52, height=.56, proportions=.62)
IRK = dict(asian=.08, caucasian=.84, african=.08)
BEDEN = dict(a_normal={}, a_ince=dict(weight=.12, muscle=.40), a_iri=dict(weight=.98, muscle=.62), b_normal=dict(gender=0., age=.5, muscle=.52, weight=.48), b_ince=dict(gender=0., age=.5, muscle=.42, weight=.10), b_iri=dict(gender=0., age=.5, muscle=.52, weight=.96))
YUZ = dict(a=({}, 'middleage_caucasian_male'), b=(dict(gender=0., age=.5, muscle=.5, weight=.48), 'young_caucasian_female'), c=(dict(age=.52, weight=.60, race=dict(asian=.05, caucasian=.15, african=.80)), 'young_african_male'), d=(dict(age=.5, weight=.44, race=dict(asian=.66, caucasian=.28, african=.06)), 'young_asian_male'), e=(dict(gender=0., age=.5, weight=.50, race=dict(asian=.14, caucasian=.16, african=.70)), 'young_african_female'))


def eklenti():
    repo = bpy.context.preferences.extensions.repos; r = next((q for q in repo if q.module == 'ornek'), None) or repo.new(name='ornek', module='ornek', custom_directory=os.path.join(KOK, 'depo'))
    r.use_custom_directory = True; r.custom_directory = os.path.join(KOK, 'depo'); r.enabled = True; bpy.ops.preferences.addon_enable(module='bl_ext.ornek.mpfb'); al = lambda n: importlib.import_module('bl_ext.ornek.mpfb.services.' + n)
    return al('humanservice').HumanService, al('targetservice').TargetService


HS, TS = eklenti()
cev = lambda P: np.stack([-P[..., 0], P[..., 2], P[..., 1]], -1)  # Blender (MakeHuman -Y'ye bakar) -> oyun: kendi sağı +x, ileri -z


def insan(o):
    """(köşeler (oyun eksenleri, m), eklemler {ad: (baş, kuyruk)}, ağırlıklar (n, 18))"""
    for q in list(bpy.data.objects): bpy.data.objects.remove(q, do_unlink=True)
    o = {**ORTAK, **o}; m = TS.get_default_macro_info_dict(); irk = o.pop('race', IRK); m.update(o); m['race'] = dict(irk); b = HS.create_human(macro_detail_dict=m); rig = HS.add_builtin_rig(b, 'game_engine')
    K = b.data.shape_keys.key_blocks; n = len(b.data.vertices); P = np.empty(n * 3, 'f'); K[0].data.foreach_get('co', P); S = P.astype('f8')
    for q in K[1:]: a = np.empty(n * 3, 'f'); q.data.foreach_get('co', a); S += (a - P).astype('f8') * q.value
    S = S.reshape(-1, 3); ad_ = {g.index: g.name for g in b.vertex_groups}; uc = {v.index for v in b.data.vertices if any('ipple' in ad_[g.group] for g in v.groups)}; kom = {i: set() for i in uc}  # göğüs ucu düzlenir: giysi oradan sivrilmesin
    for p in b.data.polygons:
        for i in p.vertices:
            if i in uc: kom[i].update(j for j in p.vertices if j != i)
    for _ in range(60): S[list(uc)] = [S[list(kom[i])].mean(0) for i in uc]
    J = {q.name: (cev(np.array(rig.matrix_world @ q.head_local)), cev(np.array(rig.matrix_world @ q.tail_local))) for q in rig.data.bones}
    W = np.zeros((n, len(KEMIK))); G = {g.index: g.name for g in b.vertex_groups}; grup = {}
    for v in b.data.vertices:
        for g in v.groups:
            ad = G[g.group]
            if ad in ESLE: W[v.index, _K[ESLE[ad]]] += g.weight
            else: grup.setdefault(ad, []).append(v.index)
    return b, cev(S.reshape(-1, 3)), J, W, grup


birim = lambda v: v / np.linalg.norm(v)


def cerceve(a, b, on):
    """kemiğin çerçevesi: yerel -y a'dan b'ye, -z `on` tarafı (kisi.js uzat ile aynı)"""
    y = birim(a - b); x = birim(np.cross(on, y)); return np.stack([x, y, np.cross(x, y)], 1)


def M4(R, t): m = np.eye(4); m[:3, :3] = R; m[:3, 3] = t; return m


def oturt(P, J, W):
    """Bedeni oyunun iskeletine oturtur: kemik boyları oyunun boyları olur, duruş MakeHuman'ın kolları hafif açık duruşu kalır. (köşeler, bağlanma matrisleri 18x4x4, omuz eni, kalça eni)"""
    j = lambda n: J[n][0]; o = j('pelvis'); k = (UYLUK + KAVAL) / (np.linalg.norm(j('thigh_r') - j('calf_r')) + np.linalg.norm(j('calf_r') - j('foot_r'))); omy = (j('upperarm_r') - o)[1] * k; gy = OMUZ_Y / omy; T, B = [None] * 18, [None] * 18
    def govde(y0=1.):  # gövde yalnız boyuna uzar
        kaz = (j('upperarm_r') - o)[2] * k; return M4(np.diag([k, k * gy, k]), -np.array([k * o[0], k * gy * o[1], k * o[2] + kaz - OMUZ_Z]))
    G = govde(); yer = lambda p: (G @ np.append(p, 1))[:3]
    for n in range(8): T[n] = G; B[n] = np.eye(4)
    for n in (4, 5): B[n] = M4(np.eye(3), BOYUN)
    sag = yer(j('upperarm_r')); kal = yer(j('thigh_r')); omX, kaX = sag[0], kal[0]
    for s, i in (('r', 0), ('l', 1)):
        iş = 1 if i == 0 else -1; A, D, E = j(f'upperarm_{s}'), j(f'lowerarm_{s}'), j(f'hand_{s}'); on = birim((E - D) - np.dot(E - D, birim(D - A)) * birim(D - A)); O = np.array([iş * omX, OMUZ_Y, OMUZ_Z])
        R1, R2 = cerceve(A, D, on), cerceve(D, E, on); D2 = O - R1[:, 1] * UST
        for n, R, p, q, l, L in (('ust', R1, A, O, np.linalg.norm(D - A), UST), ('on', R2, D, D2, np.linalg.norm(E - D), ON)): F = M4(R, q); B[_K[f'{n}{i}']] = F; T[_K[f'{n}{i}']] = F @ np.diag([k, L / l, k, 1]) @ np.linalg.inv(M4(R, p))
        B[_K[f'omuz{i}']] = M4(np.eye(3), np.array([iş * .020, OMUZ_Y + .02, OMUZ_Z]))
        A, D, E = j(f'thigh_{s}'), j(f'calf_{s}'), j(f'foot_{s}'); on = np.array([0, 0, -1.]); H = np.array([iş * kaX, KALCA[0], KALCA[1]]); R1, R2 = cerceve(A, D, on), cerceve(D, E, on); D2 = H - R1[:, 1] * UYLUK; E2 = D2 - R2[:, 1] * KAVAL
        for n, R, p, q, l, L in (('uyluk', R1, A, H, np.linalg.norm(D - A), UYLUK), ('kaval', R2, D, D2, np.linalg.norm(E - D), KAVAL)): F = M4(R, q); B[_K[f'{n}{i}']] = F; T[_K[f'{n}{i}']] = F @ np.diag([k, L / l, k, 1]) @ np.linalg.inv(M4(R, p))
        B[_K[f'bot{i}']] = M4(np.eye(3), E2); T[_K[f'bot{i}']] = M4(np.eye(3) * k, E2 - k * E)
    return bukul(P, T, W), np.stack(B), omX, kaX, T


def bukul(P, T, W):
    Q = np.einsum('nk,kij->nij', W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.stack(T)); return np.einsum('nij,nj->ni', Q[:, :3, :3], P) + Q[:, :3, 3]


class Kalip:
    """.mhclo giysi ya da saç kalıbı: her köşe bedenin üç köşesine bağlıdır, beden değişince giysi de değişir"""
    def __init__(self, yol):
        yol = os.path.join(V, yol); d = os.path.dirname(yol); self.ad = os.path.basename(yol)[:-6]; L = open(yol, encoding='utf8', errors='replace').read().split('\n'); self.ol = {}; I, A, D = [], [], []; oku = False
        for l in L:
            p = l.split()
            if not p or p[0][0] == '#': continue
            if p[0] in ('x_scale', 'y_scale', 'z_scale'): self.ol[p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
            elif p[0] == 'obj_file': obj = p[1]
            elif p[0] == 'verts': oku = True
            elif oku and p[0].lstrip('-').isdigit():
                if len(p) >= 9: I.append([int(q) for q in p[:3]]); A.append([float(q) for q in p[3:6]]); D.append([float(q) for q in p[6:9]])
                elif len(p) == 1: I.append([int(p[0])] * 3); A.append([1, 0, 0]); D.append([0, 0, 0])
            elif p[0] == 'delete_verts': oku = False
        self.I, self.A, self.D = np.array(I), np.array(A), np.array(D); vt, F, FT = [], [], []
        for l in open(os.path.join(d, obj), encoding='utf8', errors='replace'):
            p = l.split()
            if not p: continue
            if p[0] == 'vt': vt.append([float(p[1]), float(p[2])])
            elif p[0] == 'f':
                q = [t.split('/') for t in p[1:]]; f = [int(t[0]) - 1 for t in q]; u = [int(t[1]) - 1 for t in q]
                if len(f) == 4 and f[3] == f[0]: f, u = f[:3], u[:3]
                F.append(f); FT.append(u)
        self.vt = np.array(vt); self.F, self.FT = F, FT; self.d = d

    def giydir(self, P):
        """beden köşelerinden (oyun eksenleri) giysinin köşeleri. Kalıptaki uzaklıklar MakeHuman eksenindedir: x kendi soluna, y yukarı, z öne; birimi dm"""
        e = {}
        for c, i in (('x', 0), ('y', 1), ('z', 2)): a, b, t = self.ol.get(c, (0, 0, 1)); e[c] = abs(P[a, i] - P[b, i]) * 10 / t if a != b else 1
        D = self.D * np.array([e['x'], e['y'], e['z']]) * .1; D = np.stack([-D[:, 0], D[:, 1], -D[:, 2]], 1); return np.einsum('nk,nkj->nj', self.A, P[self.I]) + D

    def agirlik(self, W): w = np.einsum('nk,nkj->nj', np.abs(self.A) + 1e-6, W[self.I]); return w / np.maximum(w.sum(1, keepdims=True), 1e-9)

    def adalar(self):
        """kopuk parçalar: her yüzün ada numarası"""
        n = len(self.I); a = np.arange(n)
        def bul(x):
            while a[x] != x: a[x] = a[a[x]]; x = a[x]
            return x
        for f in self.F:
            r = bul(f[0])
            for q in f[1:]: a[bul(q)] = r
        k = [bul(f[0]) for f in self.F]; u, t = np.unique(k, return_inverse=True); return t
