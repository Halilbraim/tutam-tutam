# Oyuncunun karakteri: MakeHuman bedeni (insan_veri.py) üstünde ten, göz kapağı, sakal maskeleri, giysiler ve saçlar. Çıktı: src/insan.gen.js (köşeler) ve src/insan/*.webp (dokular).
# blender -b --factory-startup -P blender/insan.py -- [model] [doku]   (boşsa ikisi de). Oynatan ve boyayan: src/kisi.js
# Köşe kanalları: mat = [bölge (0 gövde, .33 kol, .66 bacak), pürüz, kumaşın türü (kisi.js KUMAS), renk sırası (1 ana, .5 ikinci, 0 kendi rengi)], ren = kendi rengi ve sakal/dudak maskeleri; yer = bölgenin kendi ekseninde konum (desen buna göre).
import sys, os, gzip, base64, hashlib, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from insan_veri import *

NE = [q for q in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
SRC = os.path.join(KOK, '..', '..', '..', 'src'); DOKU = os.path.join(SRC, 'insan'); os.makedirs(DOKU, exist_ok=True)
MODEL, DOKULAR = not NE or 'model' in NE, not NE or 'doku' in NE
DUZ, ORGU, PENYE, LASTIK, DOKUMA, DERI, BANT = 0, .2, .33, .4, .6, .8, 1.
gecis = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
CES = list(BEDEN)[1:]; YCES = list(YUZ)[1:]


# ---------------------------------------------------------------- bedenler
def _bedenler():
    b, _, _, _, GR = insan({}); Y = [tuple(p.vertices) for p in b.data.polygons]; U = np.empty(len(b.data.loops) * 2, 'f'); b.data.uv_layers[0].data.foreach_get('uv', U); LB = [p.loop_start for p in b.data.polygons]; B_, Y_ = {}, {}
    for ad, o in BEDEN.items(): P, J, W = insan(o)[1:4]; Q, B, omX, kaX, T = oturt(P, J, W); B_[ad] = dict(P=P, J=J, W=W, Q=Q, B=B, omX=omX, kaX=kaX, T=T)
    gz = lambda P: (P[GR['helper-r-eye']], P[GR['helper-l-eye']]); gm = lambda P: (gz(P)[0].mean(0) + gz(P)[1].mean(0)) / 2; ES = gm(B_['a_normal']['Q'])
    for ad, (o, _) in YUZ.items(): P = insan(o)[1]; k = .958 if o.get('gender', 1) else .985; T = M4(np.eye(3) * k, ES - k * gm(P)); H = P @ T[:3, :3].T + T[:3, 3]; r = gz(H)[0]; c = r.mean(0); Y_[ad] = dict(P=P, T=T, H=H, goz=c, R=np.median(np.linalg.norm(r - c, axis=1)), k=k)
    return GR, Y, U.reshape(-1, 2), LB, B_, Y_


# Bedenlerin hesabı önbellekte durur (insan_veri.py ya da bu işlev değişince yenilenir)
_an = hashlib.md5(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'insan_veri.py'), 'rb').read() + _bedenler.__code__.co_code).hexdigest()[:10]; _yol = os.path.join(KOK, f'onbellek_{_an}.pkl')
if os.path.exists(_yol): GR, YUZLER, UVK, LB, B_, Y_ = pickle.load(open(_yol, 'rb'))
else: GR, YUZLER, UVK, LB, B_, Y_ = _ = _bedenler(); pickle.dump(_, open(_yol, 'wb'))
A0 = B_['a_normal']; W0 = A0['W'] / A0['W'].sum(1, keepdims=True)
print('göz', {k: (v['goz'].round(4).tolist(), round(float(v['R']), 4)) for k, v in Y_.items()})


# ---------------------------------------------------------------- yüz ifadesi
def hedef(*adlar):
    D = np.zeros((len(W0), 3)); d = os.path.join(KOK, 'mpfb', 'data', 'targets', 'expression', 'units', 'caucasian')
    for ad, g in adlar:
        for l in gzip.open(os.path.join(d, ad + '.target.gz'), 'rt', errors='replace'):
            p = l.split()
            if len(p) == 4 and p[0].isdigit(): D[int(p[0])] += np.array([-float(p[1]), float(p[2]), -float(p[3])]) * .1 * g
    return D
KIRP = hedef(('eye-left-closure', 1), ('eye-right-closure', 1)) * .958; GUL = hedef(('mouth-corner-puller', .85), ('mouth-elevation', .15), ('eye-left-slit', .18), ('eye-right-slit', .18), ('eyebrows-left-up', .12), ('eyebrows-right-up', .12)) * .958


# ---------------------------------------------------------------- ağ işlemleri. Ağ: {F: (m,3), ad: (n,k)…}; her köşe alanı kesince ve bölünce kendiliğinden ara değer alır
AL = ['P', 'W', 'uv', 'mat', 'ren']
def ucgen(F, uv, n):
    """çokgenleri üçgene böler; köşeyi (yer, doku) çiftine göre ayırır. F: köşe listeleri, uv: her yüzün doku köşeleri. (üçgenler, yer sırası, doku)"""
    T, e, yer, dk, yuz = [], {}, [], [], []
    for i, (f, u) in enumerate(zip(F, uv)):
        k = []
        for a, q in zip(f, u):
            an = (a, round(float(q[0]), 5), round(float(q[1]), 5)); j = e.get(an)
            if j is None: j = e[an] = len(yer); yer.append(a); dk.append(q)
            k.append(j)
        for j in range(1, len(k) - 1): T.append((k[0], k[j], k[j + 1])); yuz.append(i)
    return np.array(T), np.array(yer), np.array(dk, 'f8'), np.array(yuz)


def topla(M):
    """kullanılmayan köşeleri atar"""
    u, t = np.unique(M['F'], return_inverse=True); Y = {k: v[u] if isinstance(v, np.ndarray) else v for k, v in M.items() if k != 'F'}; Y['F'] = t.reshape(-1, 3); return Y


def sec(M, k): return topla({**M, 'F': M['F'][k]})


def kes(M, s):
    """s < 0 olan yanı bırakır; sınırdan geçen üçgenler düzgün bir çizgiyle kesilir"""
    F = M['F']; A = {k: v for k, v in M.items() if k != 'F' and isinstance(v, np.ndarray)}; ad = {k: v for k, v in M.items() if k not in A and k != 'F'}; ic = s < 0; say = ic[F].sum(1); Y = [F[say == 3]]; yeni, e, n = [], {}, len(s)
    def ara(a, b):
        a, b = int(min(a, b)), int(max(a, b))
        if (a, b) not in e: e[a, b] = n + len(yeni); yeni.append((a, b, s[a] / (s[a] - s[b])))
        return e[a, b]
    ek = []
    for f in F[(say > 0) & (say < 3)]:
        k = next(i for i in range(3) if ic[f[i]] != ic[f[i - 1]] and ic[f[i]] != ic[f[(i + 1) % 3]]); a, b, c = int(f[k]), int(f[(k + 1) % 3]), int(f[(k + 2) % 3]); ab, ac = ara(a, b), ara(a, c)
        if ic[a]: ek.append((a, ab, ac))
        else: ek += [(ab, b, c), (ab, c, ac)]
    if ek: Y.append(np.array(ek))
    if yeni: I = np.array([(a, b) for a, b, _ in yeni]); t = np.array([q[2] for q in yeni]); A = {k: np.concatenate([v, (v[I[:, 0]].T * (1 - t) + v[I[:, 1]].T * t).T]) for k, v in A.items()}
    return topla({**A, **ad, 'F': np.concatenate(Y)})


def kaynak(P, k=1e-5):
    """aynı yerde duran köşelerin ortak numarası"""
    return np.unique(np.round(P / k).astype('i8'), axis=0, return_inverse=True)[1].reshape(-1)


def normal(P, F, kn=None):
    kn = kaynak(P) if kn is None else kn; n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros((kn.max() + 1, 3))
    for i in range(3): np.add.at(N, kn[F[:, i]], n)
    N = N[kn]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


def sis(M, d, yum=0):
    """bütün bedenlerde yüzeyi kendi normali boyunca d kadar dışarı iter (d: sayı ya da köşe başına)"""
    M = dict(M); P = M['P'].copy(); kn = kaynak(P[:, :3]); d = np.broadcast_to(d, len(P))
    for c in range(0, P.shape[1], 3): P[:, c:c + 3] += normal(P[:, c:c + 3], M['F'], kn) * d[:, None]
    M['P'] = P; return M


def bol(M):
    """her üçgeni dörde böler, köşeleri Loop kuralıyla yumuşatır (sınırlar kendi içinde yumuşar)"""
    F = M['F']; n = len(M['P']); kn = kaynak(M['P'][:, :3]); E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, t = np.unique(E, axis=0, return_inverse=True); t = t.reshape(3, -1).T + n
    Y = {k: np.concatenate([v, (v[u[:, 0]] + v[u[:, 1]]) / 2]) for k, v in M.items() if k != 'F'}; Y['F'] = np.concatenate([np.stack([F[:, 0], t[:, 0], t[:, 2]], 1), np.stack([t[:, 0], F[:, 1], t[:, 1]], 1), np.stack([t[:, 2], t[:, 1], F[:, 2]], 1), t])
    P = Y['P']; kn = kaynak(P[:, :3]); m = kn.max() + 1; f = kn[Y['F']]; K = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); ku, ks = np.unique(K, axis=0, return_counts=True); ku, ks = ku[ku[:, 0] != ku[:, 1]], ks[ku[:, 0] != ku[:, 1]]
    X = np.zeros((m, P.shape[1])); X[kn] = P; sin = ks == 1; sk = np.zeros(m, bool); sk[ku[sin].ravel()] = True
    for _ in range(2):
        T = np.zeros_like(X); c = np.zeros(m); L = ku[sin] if sin.any() else ku[:0]
        for a, b in ((0, 1), (1, 0)): g = ~sk[ku[:, a]]; np.add.at(T, ku[g, a], X[ku[g, b]]); np.add.at(c, ku[g, a], 1); np.add.at(T, L[:, a], X[L[:, b]]); np.add.at(c, L[:, a], 1)
        X = X * .55 + .45 * T / np.maximum(c, 1)[:, None]
    Y['P'] = X[kn]; return Y


def birles(*L):
    Y = {k: np.concatenate([m[k] for m in L]) for k in AL}; o = np.cumsum([0] + [len(m['P']) for m in L]); Y['F'] = np.concatenate([m['F'] + a for m, a in zip(L, o)]); return Y


def bolge(M):
    """(kol0, kol1, bacak0, bacak1) ağırlığı"""
    W = M['W']; k = lambda *a: sum(W[:, KEMIK.index(q)] for q in a); return [k('ust0', 'on0'), k('ust1', 'on1'), k('uyluk0', 'kaval0', 'bot0'), k('uyluk1', 'kaval1', 'bot1')]


def boyunca(M, i, tur='kol'):
    """kolun ya da bacağın düzeltilmiş uzayında konum: -y boyunca uzar, sıfırı omuz ya da kalça"""
    P = M['P'][:, :3]; h = np.c_[P, np.ones(len(P))]; l = [('ust', 0), ('on', -UST)] if tur == 'kol' else [('uyluk', 0), ('kaval', -UYLUK)]; w, Y = [], []
    for ad, o in l: n = KEMIK.index(f'{ad}{i}'); q = h @ np.linalg.inv(A0['B'][n]).T; q[:, 1] += o; Y.append(q[:, :3]); w.append(M['W'][:, n])
    if tur != 'kol': w[1] = w[1] + M['W'][:, KEMIK.index(f'bot{i}')]
    w = np.stack(w, 1) + 1e-6; w[:, 0] += M['W'][:, KEMIK.index(f'omuz{i}')] if tur == 'kol' else 0; w /= w.sum(1, keepdims=True); return Y[0] * w[:, :1] + Y[1] * w[:, 1:]


# ---------------------------------------------------------------- kalıptan ağ
def kalip(yol, yuzde=False):
    """giysi (bütün bedenlere göre) ya da saç (bütün yüzlere göre) ağı"""
    k = Kalip(yol + '/' + os.path.basename(yol) + '.mhclo'); F, yer, uv, yz = ucgen(k.F, [[k.vt[t] for t in f] for f in k.FT], 0)
    if yuzde:
        L = [k.giydir(Y_[q]['P']) @ Y_[q]['T'][:3, :3].T + Y_[q]['T'][:3, 3] - BOYUN for q in YUZ]; a = k.giydir(A0['P']); L += [(k.giydir(A0['P'] + D / .958) - a) * .958 + L[0] for D in (KIRP, GUL)]; w = np.zeros((len(yer), 18)); w[:, 5] = 1
    else: w0 = k.agirlik(W0); L = [bukul(k.giydir(B_[q]['P']), B_[q]['T'], w0) for q in BEDEN]; w = w0[yer]
    return dict(F=F, P=np.concatenate(L, 1)[yer], W=w, uv=uv, mat=np.zeros((len(yer), 4)), ren=np.ones((len(yer), 4))), k.adalar()[yz], k


def boya(M, tur, slot, ren=(1, 1, 1), p=.92, nerede=None):
    k = np.ones(len(M['P']), bool) if nerede is None else nerede; M['mat'][k, 1:] = (p, tur, slot); M['ren'][k, :3] = ren; return M


def ten_ag(yuzler):
    """bedenin seçilen yüzleri: bütün bedenler"""
    F, yer, uv, _ = ucgen([YUZLER[i] for i in yuzler], [UVK[LB[i]:LB[i] + len(YUZLER[i])] for i in yuzler], 0); return dict(F=F, yer=yer, P=np.concatenate([B_[q]['Q'] for q in BEDEN], 1)[yer], W=W0[yer], uv=uv, mat=np.zeros((len(yer), 4)), ren=np.zeros((len(yer), 4)))


# Dokuların kesildiği yerler: [u0, v0, u1, v1] (alttan), boy
KIRPIM = dict(ceket=((.0, .0, 1., 1.), 1152, 1152), gomlek=((.0, .0, 1., 1.), 1280, 1280), tisort=((.0, .58, .94, 1.), 1024, 457), tulum=((.0, .0, 1., 1.), 1152, 1152))
def kirp(M, ad): a, b, c, d = KIRPIM[ad][0]; M['uv'] = (M['uv'] - (a, b)) / (c - a, d - b); return M


def parcala(M, k):
    """kol, bacak ve gövdeyi düzgün bir çizgiden ayırır; desenin koordinatını yazar"""
    Y = []; kol = bolge(M)
    for i in (0, 1):
        q = kes(M, .5 - bolge(M)[i])
        if len(q['F']): q['yer'] = boyunca(q, i); q['mat'][:, 0] = .33; q['bolum'] = f'kol{i}'; Y.append(q)
        M = kes(M, bolge(M)[i] - .5)
    for i in (0, 1):
        q = kes(M, .5 - bolge(M)[2 + i])
        if len(q['F']): q['yer'] = boyunca(q, i, 'bacak'); q['mat'][:, 0] = .66; q['bolum'] = 'bacak'; Y.append(q)
        M = kes(M, bolge(M)[2 + i] - .5)
    if len(M['F']): M['yer'] = M['P'][:, :3].copy(); M['mat'][:, 0] = 0; M['bolum'] = 'govde'; Y.insert(0, M)
    return Y


YAZ = []
def yaz(ad, parcalar, ces=CES):
    """parcalar: bölüm bölüm ağlar. Köşeler .05 mm adımla, çeşitler ana biçimden fark olarak yazılır"""
    F, bolum, o, t = [], {}, 0, 0
    for m in sorted(parcalar, key=lambda m: m.get('bolum', '')): F.append((m['F'] + o, m.get('bolum', 'hepsi'))); o += len(m['P'])
    parcalar = sorted(parcalar, key=lambda m: m.get('bolum', ''))
    for f, b in F: bolum.setdefault(b, [t, 0]); bolum[b][1] += f.size; t += f.size
    F = np.concatenate([f for f, _ in F]); u, ilk_ = np.unique(F.ravel(), return_index=True); s = u[np.argsort(ilk_)]; yn = np.zeros(o, int); yn[s] = np.arange(len(s)); F = yn[F]; b = lambda k: np.concatenate([m[k] for m in parcalar])[s]
    q = np.round(b('P') / .00005).astype('i4'); oz = [('p', 3, 'h', q[:, :3])]
    for i, c in enumerate(ces): oz.append((c, 3, 'h', q[:, 3 * i + 3:3 * i + 6] - q[:, :3]))
    W = b('W'); k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w = np.round(w / w.sum(1, keepdims=True) * 255); w[:, 0] += 255 - w.sum(1); k[w == 0] = 0
    if k.any() and not (k[:, 0] == 5).all(): oz += [('si', 4, 'B', k), ('sw', 4, 'B', w)]
    if all('yer' in m for m in parcalar): oz.append(('yer', 3, 'h', np.round(b('yer') / .00005)))
    oz += [('uv', 2, 'H', np.clip(np.round(b('uv') * 65535), 0, 65535)), ('mat', 4, 'B', np.round(np.clip(b('mat'), 0, 1) * 255)), ('ren', 4, 'B', np.round(np.clip(b('ren'), 0, 1) * 255))]; YAZ.append((ad, len(s), F, oz, bolum)); print(f'YAZ {ad}: {len(s)} köşe, {len(F)} üçgen {bolum}')


def bitir():
    """src/insan.gen.js: her alan ayrı akış, her değer bir öncekinden fark (okuyan: src/insan.js)"""
    zz = lambda d: (d << 1) ^ (d >> 31); ham, L = [], []
    for ad, n, F, oz, bolum in YAZ:
        for _, c, t, v in oz:
            v = np.asarray(v).astype('i4').reshape(n, c)
            for i in range(c):
                d = np.diff(v[:, i], prepend=0)
                if t == 'B': ham.append((d & 255).astype('u1').tobytes())
                else: d = ((d + 32768) & 65535) - 32768; z = zz(d); ham += [(z >> 8 & 255).astype('u1').tobytes(), (z & 255).astype('u1').tobytes()]
        f = F.ravel().astype('i4'); en = np.maximum.accumulate(np.concatenate([[0], f + 1]))[:-1]; z = zz(en - f); ham += [(z >> 8 & 255).astype('u1').tobytes(), (z & 255).astype('u1').tobytes()]; L.append([ad, n, int(F.size), [[a, c, t] for a, c, t, _ in oz], {k: [int(q) for q in v] for k, v in bolum.items()}])
    g = gzip.compress(b''.join(ham), 9, mtime=0); yv = lambda a, k=5: [round(float(q), k) for q in np.asarray(a).ravel()]
    isk = {ad: dict(B=[yv(m.T) for m in b['B']], omX=round(float(b['omX']), 5), kaX=round(float(b['kaX']), 5)) for ad, b in B_.items()}; yz = {ad: dict(goz=yv(y['goz'] - BOYUN), R=round(float(y['R']), 5)) for ad, y in Y_.items()}
    open(os.path.join(SRC, 'insan.gen.js'), 'w', encoding='utf8', newline='\n').write(f'// otomatik üretildi: blender/insan.py\nexport const KEMIK={json.dumps(KEMIK)};\nexport const ISKELET={json.dumps(isk)};\nexport const YUZLER={json.dumps(yz)};\nexport const LISTE={json.dumps(L)};\nexport const VERI="{base64.b64encode(g).decode()}";\n'); print(f'YAZ toplam gzip {len(g) / 1e6:.2f} MB')

def ag_ten():
    """(bütün ten: çeşitleri bedenler), (baş, boyun ve göğsün açıkta kalan yeri: bedenler, yüzler, göz kırpma, gülümseme)"""
    g = set(GR['body']); ic = [i for i, f in enumerate(YUZLER) if all(v in g for v in f)]; M = ten_ag(ic); y = M.pop('yer'); kol = bolge(M); x, h, z = M['P'][:, :3].T; on = gecis(.0, -.06, z)
    m = gecis(.05, .92, W0[y][:, 5])[:, None]; bd = lambda q: B_[q]['Q'][y]; H = lambda q: Y_[q]['H'][y]; L = [bd('a_normal') * (1 - m) + H('a') * m] + [bd(q) * (1 - m) + H('a') * m for q in CES] + [bd('a_normal') * (1 - m) + H(q) * m for q in YCES]; L += [L[0] + D[y] for D in (KIRP, GUL)]
    B = {**M, 'P': np.concatenate(L, 1), 'kay': y.astype('f8')}; B = kes(B, np.maximum(np.maximum(.462 - (.462 - np.minimum(.385 + 1.3 * np.maximum(np.abs(x) - .030, 0), .462)) * on - h, kol[0] + kol[1] - .30), np.abs(x) - .155)); B = sis(B, -.004 * (1 - gecis(.480, .535, B['P'][:, 1]))); B.pop('kay'); return M, B

def maske(B):
    """ren: bıyık, çene, yanak, 1; mat: saçlı deri, ince deri (kulak, burun), dudak, yüz dokusunun payı. Uzaklıklar göz hizasından (a yüzü)"""
    d = B['P'][:, :3] - np.array([0, Y_['a']['goz'][1], Y_['a']['goz'][2]]); x, y, z = np.abs(d[:, 0]), d[:, 1], d[:, 2]; H = Y_['a']['H'] - np.array([0, Y_['a']['goz'][1], Y_['a']['goz'][2]])
    def grup(ad, r0, r1): G_ = H[np.array(GR[ad])]; q = np.stack([d[:, 0], y, z], 1); return 1 - gecis(r0, r1, np.array([np.linalg.norm(G_ - p, axis=1).min() for p in q]))
    dud, kul, sacli = grup('lips', .0004, .0030), grup('ears', .001, .006), grup('scalp', .001, .012); on = 1 - gecis(.012, .030, z); ya = y + .45 * np.maximum(x - .013, 0)
    biy = gecis(-.0640, -.0590, ya) * (1 - gecis(-.0505, -.0455, ya)) * (1 - gecis(.026, .036, x)) * on; cen = (1 - gecis(-.089, -.083, y)) * (1 - gecis(.020, .033, x)) * (1 - gecis(.016, .032, z)) * gecis(-.128, -.116, y + .25 * np.maximum(z - .01, 0)); yan_ = np.exp(-((x - .0315) / .0062) ** 2) * (1 - gecis(-.060, -.054, y)) * gecis(-.112, -.098, y) * on; cen = np.maximum(cen, yan_)
    t = np.clip((z + .005) / .055, 0, 1); ust = -.066 + .038 * t ** 1.5; fav = gecis(.036, .044, z) * (1 - gecis(.060, .070, z)) * gecis(-.05, -.03, y) * (1 - gecis(.004, .020, y)); alt = -.124 + .044 * np.clip((z + .005) / .075, 0, 1); yanak = (1 - gecis(ust - .010, ust + .004, y)) * gecis(alt - .006, alt + .010, y) * (1 - gecis(.062, .078, z)) * gecis(.020, .032, x + np.maximum(-.1 - y, 0) * (z < .012)); yanak = np.maximum(yanak, fav)
    for a in (biy, cen, yanak): a *= (1 - dud) * (1 - kul)
    B['ren'] = np.stack([biy, cen, yanak, 0 * x + 1], 1); bur = np.exp(-((x / .016) ** 2 + ((y + .036) / .014) ** 2)) * (1 - gecis(-.030, -.018, z)); B['mat'] = np.stack([sacli * (1 - kul), np.maximum(kul, bur * .7), dud, gecis(.25, .9, B['W'][:, 5])], 1); return B


# ---------------------------------------------------------------- resimler
def oku(yol):
    im = bpy.data.images.load(os.path.join(V, yol)); w, h = im.size; a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1]


def kucult(A, w, h):
    """alan ortalamasıyla küçültür"""
    for eks, n in ((0, h), (1, w)):
        m = A.shape[eks]; S_ = np.concatenate([np.zeros_like(np.take(A, [0], eks), 'f8'), np.cumsum(A, eks, dtype='f8')], eks); s = np.linspace(0, m, n + 1); i = np.minimum(s.astype(int), m - 1); f = (s - i).reshape((-1, 1, 1) if eks == 0 else (1, -1, 1)); C = np.take(S_, i, eks) * (1 - f) + np.take(S_, i + 1, eks) * f; A = np.diff(C, axis=eks) * n / m
    return A


def bula(A, r):
    for eks in (0, 1):
        for _ in range(2): B = np.concatenate([np.repeat(np.take(A, [0], eks), r + 1, eks), A, np.repeat(np.take(A, [-1], eks), r, eks)], eks).cumsum(eks, dtype='f8'); A = (np.take(B, range(2 * r + 1, B.shape[eks]), eks) - np.take(B, range(0, B.shape[eks] - 2 * r - 1), eks)) / (2 * r + 1)
    return A


def kirp_r(A, ad): u0, v0, u1, v1 = KIRPIM[ad][0]; h, w = A.shape[:2]; return A[round((1 - v1) * h):round((1 - v0) * h), round(u0 * w):round(u1 * w)]


def kaydet(ad, A, kal=80):
    """A: (h, w) gri ya da (h, w, 3)"""
    A = np.clip(A, 0, 1); A = np.repeat(A[..., None], 3, 2) if A.ndim == 2 else A; h, w = A.shape[:2]; im = bpy.data.images.new(ad, w, h); im.pixels.foreach_set(np.concatenate([A, np.ones((h, w, 1))], 2)[::-1].astype('f4').ravel()); s = bpy.context.scene; s.view_settings.view_transform = 'Raw' if 'Raw' in [q.identifier for q in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'; r = s.render.image_settings; r.file_format = 'WEBP'; r.color_mode = 'RGB'; r.quality = kal; y = os.path.join(DOKU, ad + '.webp'); im.save_render(y, scene=s); bpy.data.images.remove(im); print(f'YAZ {ad}.webp {w}x{h} {os.path.getsize(y) / 1024:.0f} KB')


def yuz_rengi(M, A):
    """her üçgenin altındaki ortalama doku rengi"""
    h, w = A.shape[:2]; k = np.array([(i, j, 9 - i - j) for i in range(1, 8) for j in range(1, 9 - i)]) / 9; u = np.einsum('ka,fac->fkc', k, M['uv'][M['F']]); return A[np.clip(((1 - u[..., 1]) * h).astype(int), 0, h - 1), np.clip((u[..., 0] * w).astype(int), 0, w - 1), :3].mean(1)

def doku_ada(M, c):
    """her üçgene dokudaki adasının ortalama rengini verir"""
    a = np.arange(len(M['P']))
    for _ in range(400):
        m = a[M['F']].min(1); b = a.copy(); [np.minimum.at(b, M['F'][:, i], m) for i in range(3)]; b = b[b]
        if (b == a).all(): break
        a = b
    _, t = np.unique(a[M['F'][:, 0]], return_inverse=True); return (np.stack([np.bincount(t, c[:, i]) for i in range(3)], 1) / np.bincount(t)[:, None])[t]


def giysi_dokusu(ad, yol, zemin, payi, r):
    """üst üste üç gri resim: normal x, normal y, gömülü gölge x kumaşın kendi solukluğu"""
    (w, h) = KIRPIM[ad][1:]; n = os.path.basename(yol); N = kucult(kirp_r(oku(f'{yol}/{n}_normal.png'), ad), w, h); ao = f'{yol}/{n}_ao.png'; L = kucult(kirp_r(oku(ao), ad), w, h)[..., 0] if os.path.exists(os.path.join(V, ao)) else np.ones((h, w))
    if ad == 'ceket': k = L[int(h * .55):, :int(w * .6)]; k[:] = .72 + .28 * k  # pantolonun beline çizilmiş ceket gölgesi
    if payi:
        D = kucult(kirp_r(oku(f'{yol}/{n}_diffuse.png'), ad), w, h)[..., :3] @ [.3, .6, .1]; m = (D > zemin).astype('f8'); o = bula(D * m, r) / np.maximum(bula(m, r), .02); L = L * np.where(m > .5, np.clip(D / np.maximum(o, .02), .35, 1.7) ** payi, 1)
    kaydet(ad, np.concatenate([N[..., 0], N[..., 1], L * .62]), 78)


def ten_dokusu(ad, yol):
    """yüzün dokusu ten rengine oran olarak (x .5): kendi rengi oyunda verilir. Saçlı derideki çizilmiş kıl silinir"""
    d = os.path.join(V, 'skins', yol); A = oku(os.path.join(d, next(f for f in os.listdir(d) if 'diffuse' in f and f.endswith('.png')))); H_, W_ = A.shape[:2]; u0, v0, u1, v1 = YUZ_UV; A = A[round((1 - v1) * H_):round((1 - v0) * H_), round(u0 * W_):round(u1 * W_), :3] ** 2.2; h, w = A.shape[:2]
    def boya_uv(kosul):  # seçilen yüzlerin dokudaki izi
        m = np.zeros((h, w))
        for i in kosul:
            q = UVK[LB[i]:LB[i] + len(YUZLER[i])]; q = np.stack([(q[:, 0] - u0) / (u1 - u0) * w, (v1 - q[:, 1]) / (v1 - v0) * h], 1)
            for j in range(1, len(q) - 1):
                a, b, c = q[0], q[j], q[j + 1]; x0, y0 = np.maximum(np.floor(np.min([a, b, c], 0)), 0).astype(int); x1, y1 = np.ceil(np.max([a, b, c], 0)).astype(int) + 1; X, Y = np.meshgrid(np.arange(x0, min(x1, w)) + .5, np.arange(y0, min(y1, h)) + .5); e = lambda p, r: (r[0] - p[0]) * (Y - p[1]) - (r[1] - p[1]) * (X - p[0]); k = np.stack([e(a, b), e(b, c), e(c, a)]); m[y0:y0 + X.shape[0], x0:x0 + X.shape[1]] = np.maximum(m[y0:y0 + X.shape[0], x0:x0 + X.shape[1]], (k >= -.5).all(0) | (k <= .5).all(0))
        return m
    sc, ku, yz = set(GR['scalp']), set(GR['ears']), W0[:, 5] > .9; fs = [i for i, f in enumerate(YUZLER) if sum(v in sc for v in f) > 1 and not any(v in ku for v in f)]; y = Y_['a']['H']; fy = [i for i, f in enumerate(YUZLER) if all(yz[v] and v not in sc and v not in ku and v < 13380 for v in f) and y[list(f), 2].mean() < -.09]; ms = np.clip(bula(boya_uv(fs), 14) * 1.9, 0, 1)[..., None]; my = boya_uv(fy) > .5
    ten = np.median(A[my], 0); R = A / ten; B_s = bula(R * (1 - ms), 30) / np.maximum(bula(1 - ms, 30), .02); R = R * (1 - ms) + (1 + .12 * (np.clip(B_s, .8, 1.2) - 1)) * ms; kaydet('yuz_' + ad, np.clip(kucult(R, 640, 1184) * .5, 0, 1) ** (1 / 2.2), 92); print('ten', ad, ten.round(3))


YUZ_UV = (.632, .135, 1., .825)
def sac_dokusu(ad, yol, w, h=None):
    """üst üste iki gri resim: parlaklık (ortalaması .5), saydamlık"""
    h = h or w; A = kucult(oku(yol), w, h); m = A[..., 3]; L = A[..., :3] @ [.3, .6, .1]; o = (L * m).sum() / max(m.sum(), 1); ob = np.maximum(bula(m, 14), .02); yr = bula(L * m, 14) / ob; sp = np.sqrt(np.maximum(bula((L - yr) ** 2 * m, 30) / np.maximum(bula(m, 30), .02), 1e-6)); L = np.clip(.46 + (L - yr) / sp * .17 + .16 * (np.clip(yr / o, .3, 1.7) - 1), 0, 1); kaydet(ad, np.concatenate([np.where(m > .03, L, .45), m]), 76)


# ---------------------------------------------------------------- giysiler
def ayir(M, s, b): """s < 0 ve s > 0 yanları; ikinci yana b uygulanır"""; x, y = kes(M, s), kes(M, -s); [q.update(bolum=M['bolum']) for q in (x, y) if 'bolum' in M]; b(y); return [q for q in (x, y) if len(q['F'])]


def sinir(M, kosul=lambda P: P[:, 0] < 9):
    """her köşenin ağın açık kenarına uzaklığı"""
    kn = kaynak(M['P'][:, :3]); F = kn[M['F']]; E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, s = np.unique(E, axis=0, return_counts=True); k = np.unique(u[s == 1]); _, i = np.unique(kn, return_index=True); P = M['P'][:, :3]; Q = P[i[k]]; Q = Q[kosul(Q)]; return np.array([np.linalg.norm(Q - p, axis=1).min() for p in P])


def govde_kol(M): return [q for q in parcala(M, 0)]


def kazak_ag(ikinci=.5):
    M, a, _ = kalip('clothes/male_casualsuit02'); M = sec(M, a == 1); boya(M, ORGU, 1, p=.96); yk = sinir(M, lambda P: P[:, 1] > .45); M['yk'] = yk; Y = []
    for q in govde_kol(M):
        l = lambda m: boya(m, LASTIK, ikinci, p=.95)
        if q['bolum'] == 'govde':
            for r in ayir(q, .026 - q['yk'], lambda m: None): Y += ayir(r, .018 - r['yer'][:, 1], l) if r['yk'].mean() > .03 else [l(r) or r]
        elif q['bolum'] == 'bacak': Y.append(l(q) or q)
        else: Y += ayir(q, -.505 - q['yer'][:, 1], l)
    for q in Y: q.pop('yk', None)
    return Y


def yelek_ag():
    M, a, _ = kalip('clothes/male_casualsuit02'); M = sec(M, a == 1); kol = np.maximum(bolge(M)[0], bolge(M)[1]); P = M['P'][:, :3]; M = sis(M, .010); boya(M, DOKUMA, .5, p=.9); M['k'] = kol; M = kes(M, M['k'] - .30); M['k'] = sinir(M, lambda P: (P[:, 1] > .50) & (np.abs(P[:, 0]) < .12)); M = kes(M, .030 - M['k']); x, y, z = M['P'][:, :3].T; M = kes(M, np.where(z < 0, .010 + .40 * np.maximum(y - .34, 0) - np.abs(x), -1)); M.pop('k'); Y = []
    g = lambda m: boya(m, BANT, 0, (.86, .87, .84), .28)
    for q in govde_kol(M):
        q['bolum'] = 'govde' if q['bolum'] != 'bacak' else 'bacak'; L = [q]
        for a_, b_ in ((.075, .125), (.225, .275)):
            T = []
            for r in L:
                for s in ayir(r, a_ - r['P'][:, 1], lambda m: None): T += ayir(s, b_ - s['P'][:, 1], lambda m: None) if s['P'][:, 1].mean() > a_ else [s]
            L = T
        for r in L:
            h = r['P'][:, 1].mean()
            if .075 < h < .125 or .225 < h < .275: g(r)
        Y += L
    return Y


def ag_giysiler():
    M, a, _ = kalip('clothes/male_casualsuit05'); D = oku('clothes/male_casualsuit05/male_casualsuit05_diffuse.png'); P_ = sec(M, a == 3); C = sec(M, a != 3)
    c = doku_ada(C, yuz_rengi(C, D)); ic = c[:, 0] > c[:, 1] * 1.12; J, G_ = sec(C, ~ic), sec(C, ic); boya(J, DOKUMA, 1); boya(G_, PENYE, .5, p=.88); yaz('ceket', govde_kol(kirp(J, 'ceket')) + govde_kol(kirp(G_, 'ceket')))
    boya(P_, DOKUMA, 1); kirp(P_, 'ceket'); P_['P'] = P_['P']; Y = []
    for q in parcala(P_, 0): Y += ayir(q, q['P'][:, 1] - .004, lambda m: None)
    for q in Y: q['bolum'] = 'kusak' if q['P'][:, 1].mean() > .004 else 'bacak'
    yaz('pant', Y); S_ = []
    for q in Y:
        if q['bolum'] == 'bacak':
            if abs(q['yer'][:, 1].min()) > .5: q = kes(q, -.375 - q['yer'][:, 1]); q['bolum'] = 'bacak'
            e = gecis(-.10, -.375, q['yer'][:, 1]) if q['mat'][0, 0] > .5 else np.zeros(len(q['P'])); r = np.array(q['yer']); r[:, 1] = 0
            n = normal(q['P'][:, :3], q['F']); q['P'] = q['P'] + np.tile(n * (.016 * e)[:, None], 6)
        S_.append(q)
    yaz('sort', S_)
    M, a, _ = kalip('clothes/male_casualsuit01'); u = M['uv'][M['F']].mean(1); G_ = sec(M, ((u[:, 0] < .34) & (u[:, 1] < .68)) | ((u[:, 0] > .72) & (u[:, 1] < .80))); x, y, z = G_['P'][:, :3].T; b = 1 - gecis(.075, .13, y); G_ = sis(G_, -.013 * b); G_['P'][:, 1::3] -= (.045 * b)[:, None]; boya(G_, DOKUMA, 1); yaz('gomlek', govde_kol(kirp(G_, 'gomlek')))
    yaz('kazak', kazak_ag()); yaz('yelek', kazak_ag(1) + yelek_ag())
    M, a, _ = kalip('clothes/male_casualsuit06'); T_ = sec(M, a == 0); T_['k'] = sinir(T_, lambda P: (P[:, 1] > .48) & (np.abs(P[:, 0]) < .13)); boya(T_, PENYE, 1, p=.88); kirp(T_, 'tisort'); Y = []
    for q in govde_kol(T_): Y += ayir(q, .017 - q['k'], lambda m: None) if q['bolum'] == 'govde' else [q]
    for q in Y:
        if q['bolum'] == 'govde' and q['k'].mean() < .017: boya(q, LASTIK, .5, p=.95)
        q.pop('k')
    yaz('tisort', Y)
    M, a, _ = kalip('clothes/male_worksuit01'); D = oku('clothes/male_worksuit01/male_worksuit01_diffuse.png'); c = doku_ada(M, yuz_rengi(M, D)); ak = (c.min(1) > .8) | (a == 0); mavi = ~ak & (c[:, 2] > c[:, 0] * 1.15) & (c[:, 2] > .3); diger = ~ak & ~mavi; A_, B2, C2 = sec(M, ak), sec(M, mavi), sec(M, diger); boya(A_, PENYE, 1, p=.88); boya(B2, DOKUMA, .5); boya(C2, DERI, 0, (.30, .30, .32), .45); yaz('tulum', sum([govde_kol(kirp(q, 'tulum')) for q in (A_, B2, C2)], []))


def ag_deri(M):
    """giysinin açıkta bıraktığı kol ve bacak; çorap"""
    M['ren'] = np.ones((len(M['P']), 4)); boya(M, DUZ, .25, p=.55); M['uv'] *= 0; K_ = [q for q in parcala(M, 0) if q['bolum'] != 'govde']; Y = []
    for q in K_:
        if q['bolum'] != 'bacak': q = kes(q, q['yer'][:, 1] + .09); q = kes(q, -.522 - q['yer'][:, 1]); Y.append(sis(q, -.0085 * gecis(-.455, -.500, q['yer'][:, 1])))
    yaz('ten_kol', Y); Y = []
    for q in K_:
        if q['bolum'] != 'bacak': continue
        q = kes(q, q['yer'][:, 1] + .27); q = kes(q, -.865 - q['yer'][:, 1]); q = sis(q, -.007 * gecis(-.75, -.80, q['yer'][:, 1])); Y += [kes(q, -.70 - q['yer'][:, 1])]; c = sis(kes(q, q['yer'][:, 1] + .695), .0026); boya(c, LASTIK, .5, p=.95); Y.append(c)
    for q in Y: q['bolum'] = 'bacak'
    yaz('ten_bacak', Y)


def ag_bas(B):
    u0, v0, u1, v1 = YUZ_UV; B['uv'] = (B['uv'] - (u0, v0)) / (u1 - u0, v1 - v0); B = maske(B); k = B['ren'][:, :3].max(1)[B['F']].max(1) > .03; a, b = sec(B, ~k), sec(B, k); b['bolum'] = 'sakal'; s = .560 - .35 * (a['P'][:, 2] + .01) - a['P'][:, 1]; n, a = kes(a, -s), kes(a, s); n['bolum'], a['bolum'] = 'a_boyun', 'b_yuz'; yaz('ten_bas', [n, a, b], CES + YCES + ['kirp', 'gul'])
    for ad, yol in (('kas', 'eyebrows/eyebrow012'), ('kirpik', 'eyelashes/eyelashes02')): M, _, _ = kalip(yol, True); yaz(ad, [M], YCES + ['kirp', 'gul'])


def ag_sac():
    n6 = 3 * len(YUZ); onK = {}
    for ad, yol in (('kisa', 'short04'), ('yana', 'short02'), ('dalgali', 'short01'), ('kivircik', 'afro01'), ('kut', 'bob02'), ('atkuyrugu', 'ponytail01')):
        M, a, _ = kalip('hair/' + yol, True); M['P'] = M['P'][:, :n6]; print('SAC', ad, [(int(i), int((a == i).sum())) for i in np.unique(a)][:12], M['P'][:, :3].min(0).round(3), M['P'][:, :3].max(0).round(3))
        if ad == 'kivircik':  # kafatasının ortasından büyütülüp küçültülür; alna sarkan tek tük kartlar atılır
            P = M['P'][:, :3]; f = P[M['F']].mean(1); M = sec(M, ~((a > 1) & (f[:, 2] < -.07) & (f[:, 1] < .262))); o = np.tile([0, .195, -.036], len(YUZ)); buyut = lambda k: {**M, 'P': (M['P'] - o) * np.tile(k, len(YUZ)) + o}; yaz('sac_afro', [buyut([1.13, 1.16, 1.13])], YCES); M = buyut([.90, .915, .925])
        if ad == 'yana': o = np.tile([0, .195, -.036], len(YUZ)); M['P'] = (M['P'] - o) * np.tile([.965, .95, .96], len(YUZ)) + o
        if ad in ('kisa', 'yana'):  # perçem alna tas gibi inmez: ön kenarı kısa saçın alın çizgisine çekilir, bir yana doğru alçalır
            kx = np.linspace(-.075, .075, 11)
            for k in range(len(YUZ)):
                x, y, z = M['P'][:, 3 * k], M['P'][:, 3 * k + 1].copy(), M['P'][:, 3 * k + 2].copy(); on = z < -.085; ky, kz = [], []
                for c in kx:
                    i = np.flatnonzero(on & (np.abs(x - c) < .012)); i = i[np.argsort(y[i])[:4]] if len(i) else i; ky.append(y[i].mean() if len(i) else np.nan); kz.append(z[i].mean() if len(i) else np.nan)
                ky, kz = np.array(ky), np.array(kz); g = np.isfinite(ky); ky, kz = np.interp(kx, kx[g], ky[g]), np.interp(kx, kx[g], kz[g])
                if k == 0: print('SAC ön', ad, ky.round(3), kz.round(3), y.max().round(3))
                if ad == 'kisa': onK[k] = ky, kz; continue
                hy = onK[k][0] - .002 - .013 * gecis(-.05, .06, kx); hy = np.maximum(hy, ky); tp = y.max() - .012; yb, yh, zb, zh = (np.interp(x, kx, q) for q in (ky, hy, kz, onK[k][1]))
                w = gecis(.050, .085, -z) * (1 - gecis(.072, .088, np.abs(x))); t = np.clip((y - yb) / np.maximum(tp - yb, .01), 0, 1); M['P'][:, 3 * k + 1] = y + w * (1 - t) * (yh - yb); M['P'][:, 3 * k + 2] = z + w * (1 - t) ** 1.5 * np.maximum(zh - .006 - zb, 0)
        if ad == 'atkuyrugu':
            P0 = M['P'][:, :3]; gen = [np.ptp(P0[np.unique(M['F'][a == i])], 0)[0] if P0[np.unique(M['F'][a == i])][:, 2].min() < -.05 else 0 for i in range(a.max() + 1)]; T = sec(M, a == int(np.argmax(gen))); print('SAC başlık', int(np.argmax(gen)), len(T['F'])); P = T['P'][:, :3]; i = P[:, 2].argmax(); c = P[i] * [0, 1, 1] + np.array([0, .012, .010]); print('SAC topuz', c); u, v = np.meshgrid(np.linspace(0, 1, 41), np.linspace(0, 1, 25)); u, v = u.ravel(), v.ravel(); th, ph = v * np.pi, u * 2 * np.pi; r = .040 * (1 + .05 * np.sin(ph * 2 + th * 5)); dn = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], 1); rot = np.array([[1, 0, 0], [0, .34, -.94], [0, .94, .34]]); Q = (dn * r[:, None] * [1, .78, 1]) @ rot.T + c; f = np.array([[q, q + 1, q + 41, q + 1, q + 42, q + 41] for j in range(24) for q in range(j * 41, j * 41 + 40)]).reshape(-1, 3)
            N = dict(F=f, P=np.tile(Q, len(YUZ)), W=np.tile(T['W'][:1], (len(Q), 1)), uv=np.stack([.22 + .10 * np.abs(2 * v - 1), .58 + .16 * np.abs(2 * ((u * 1 + v * .7) % 1) - 1)], 1), mat=np.zeros((len(Q), 4)), ren=np.ones((len(Q), 4))); N['ren'][:, 0] = 0; yaz('sac_topuz', [bol(T), N], YCES)
        yaz('sac_' + ad, [bol(M) if len(M['F']) < 3500 else M], YCES)


if __name__ == '__main__':
    if MODEL: M, B = ag_ten(); ag_bas(B); ag_deri(M); ag_giysiler(); ag_sac(); bitir()
    if DOKULAR:
        for ad, yol, z, p, r in (('ceket', 'male_casualsuit05', .03, .55, 60), ('gomlek', 'male_casualsuit01', .03, .45, 40), ('tisort', 'male_casualsuit06', 0, 0, 1), ('tulum', 'male_worksuit01', .03, .6, 50)): giysi_dokusu(ad, 'clothes/' + yol, z, p, r)
        for ad, (_, yol) in YUZ.items(): ten_dokusu(ad, yol)
        for ad, yol, w in (('sac_kisa', 'short04/short04', 768), ('sac_yana', 'short02/short02', 896), ('sac_dalgali', 'short01/short01', 768), ('sac_afro', 'afro01/afro', 640), ('sac_kut', 'bob02/bob02', 768), ('sac_atkuyrugu', 'ponytail01/ponytail01', 896)): sac_dokusu(ad, f'hair/{yol}_diffuse.png', w)
        sac_dokusu('kas', 'eyebrows/eyebrow012/eyebrow012.png', 384); sac_dokusu('kirpik', 'eyelashes/eyelashes02/eyelashes02.png', 256)
