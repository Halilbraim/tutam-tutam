# Uzun çimin altında kalan 16 kayıp eşya. Sıra src/modeller.js içindeki ESYALAR ile aynı. Gerçek boyuttan biraz büyükler ki çimde seçilsinler.
from araclar import *
import numpy as np
import sdf as S

R = lambda *c: np.array(c, dtype=np.float32)
MALZEME.update({
    'altin': ((0.96, 0.72, 0.24), 1.0, 0.20, 0.0, 0), 'altin2': ((0.72, 0.48, 0.13), 1.0, 0.38, 0.0, 0), 'elmas': ((0.86, 0.94, 1.0), 0.55, 0.04, 0.0, 0),
    'plaK': ((0.80, 0.10, 0.08), 0.0, 0.22, 0.0, 0), 'lacivert': ((0.11, 0.17, 0.30), 0.05, 0.36, 0.0, 0), 'gri': ((0.70, 0.71, 0.72), 0.0, 0.5, 0.0, 0), 'lcd': ((0.56, 0.68, 0.45), 0.0, 0.18, 0.12, 0),
    'cay': ((0.62, 0.17, 0.045), 0.0, 0.07, 0.0, 0), 'camA': ((0.80, 0.88, 0.88), 0.25, 0.05, 0.0, 0), 'porselen': ((0.94, 0.93, 0.89), 0.0, 0.18, 0.0, 0), 'kagit': ((0.93, 0.90, 0.80), 0.0, 0.85, 0.0, 0),
    'karK': ((0.82, 0.07, 0.10), 0.0, 0.32, 0.0, 0), 'karS': ((0.96, 0.76, 0.06), 0.0, 0.32, 0.0, 0), 'deri': ((0.10, 0.30, 0.18), 0.0, 0.55, 0.0, 0), 'murekkep': ((0.12, 0.13, 0.22), 0.0, 0.8, 0.0, 0), 'seker': ((0.97, 0.96, 0.93), 0.0, 0.7, 0.0, 0),
})


def yazi(m, s, boy, yer, don, mat, kalin=.0005, sis=0):
    """düz kabartma yazı; +Z'ye bakar, +X yönünde okunur"""
    c = bpy.data.curves.new('y', 'FONT'); c.body = s; c.size = boy; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = kalin; c.offset = sis; c.space_character = 1 + sis * 3; c.resolution_u = 2
    ob = bpy.data.objects.new('y', c); bpy.context.scene.collection.objects.link(ob); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); donustur(bm, yer, don); m.ekle(bm, mat)


def kut(P, c, b, r):
    q = np.abs(P - S.V(*c)) - (S.V(*b) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r


def tekerSdf(P, c, R0, w, r):  # ekseni X olan yuvarlatılmış silindir
    Q = P - S.V(*c); q = np.stack([np.hypot(Q[:, 1], Q[:, 2]) - R0 + r, np.abs(Q[:, 0]) - w + r], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r


def ustZ(f, x, y, a, b):  # (x, y) üstünde yüzeyin yüksekliği
    z = np.linspace(b, a, 300, dtype=np.float32); d = f(np.stack([np.full(300, x, np.float32), np.full(300, y, np.float32), z], 1)); i = int(np.argmax(d < 0)); return float(z[i])


def yuvarlak(w, h, r, n=5):  # köşeleri yuvarlak dikdörtgen
    return [(sx * (w - r) + r * math.cos(math.radians(a0 + 90 * k / n)), sy * (h - r) + r * math.sin(math.radians(a0 + 90 * k / n))) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for k in range(n + 1)]


def yol(p, n=6):
    p = [Vector(q) for q in p]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    return [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in [k / n for k in range(n)]] + [p[-2]]


def panelli(m, yaricap, bicim=None, koyu='siyah', acik='beyaz', bol=3):
    """32 panelli futbol topu: 12 beşgen, 20 altıgen. Her panel hafif şişkin, dikiş yerleri çukur"""
    ph = (1 + 5 ** .5) / 2; ko = [Vector(v).normalized() for a in (-1, 1) for b in (-ph, ph) for v in ((0, a, b), (a, b, 0), (b, 0, a))]; kn = (ko[0] - sorted(ko, key=lambda q: (q - ko[0]).length)[1]).length
    kose = [a + (b - a) / 3 for a in ko for b in ko if a is not b and (a - b).length < kn * 1.05]
    yuz = [(a, [k for k in kose if (k - a).length < kn * .34], koyu) for a in ko]
    for i, a in enumerate(ko):
        for j in range(i + 1, 12):
            for l in range(j + 1, 12):
                b, c = ko[j], ko[l]
                if max((a - b).length, (b - c).length, (a - c).length) < kn * 1.05: o = (a + b + c) / 3; yuz.append((o, [k for k in kose if (k - o).length < kn * .34 and abs((k - o).dot(o.normalized())) < .01], acik))
    for renk in (koyu, acik):
        bm = bmesh.new()
        for o, kl, r in yuz:
            if r != renk: continue
            n = o.normalized(); e = n.orthogonal().normalized(); f = n.cross(e); kl = sorted(kl, key=lambda k: math.atan2((k - o).dot(f), (k - o).dot(e))); cev = [kl[i].lerp(kl[(i + 1) % len(kl)], k / bol) for i in range(len(kl)) for k in range(bol)]; o = sum(cev, Vector()) / len(cev); hal = []
            for t, d in ((.5, 1.0), (.86, .9985), (.955, .994), (1, .982)):
                hal.append([bm.verts.new((o + (c - o) * t).normalized() * yaricap * d) for c in cev])
            mr = bm.verts.new(n * yaricap * 1.001); N = len(cev)
            for i in range(N): bm.faces.new((mr, hal[0][i], hal[0][(i + 1) % N]))
            for a, b in zip(hal, hal[1:]):
                for i in range(N): bm.faces.new((a[i], b[i], b[(i + 1) % N], a[(i + 1) % N]))
        bm.normal_update()
        if bicim:
            for v in bm.verts: v.co = bicim(v.co)
        eski = m.duz; m.duz = True; m.ekle(bm, renk, yumusak=60); m.duz = eski


@model('esya')
def esya0(m):  # hakem düdüğü
    def f(P):
        d = tekerSdf(P, (0, 0, .045), .042, .019, .005); d = S.smin(d, kut(P, (0, .052, .0735), (.019, .055, .0135), .005), .006); d = S.oy(d, tekerSdf(P, (0, 0, .045), .034, .0135, .002), .002)
        d = S.oy(d, kut(P, (0, .032, .090), (.0125, .0075, .018), .001), .002); d = S.oy(d, kut(P, (0, .085, .0735), (.0135, .06, .0075), .003), .002); d = S.oy(d, S.kapsul(P, (.03, 0, .045), (.0205, 0, .045), .024, .024), .003)
        for y in (.066, .076, .086): d = S.smin(d, S.kapsul(P, (-.014, y, .0868), (.014, y, .0868), .0016, .0016), .0015)
        return d
    S.yont(m, f, (-.03, -.055, -.005), (.03, .115, .10), .0017, 6500, lambda P, N: (np.broadcast_to(R(.80, .09, .07), P.shape).copy(), 0, .20, 0, 0), False)
    m.kure(.0135, (0, .004, .050), 'ahsap', bol=2); m.kutu((.012, .012, .016), (0, -.043, .058), (20, 0, 0), 'plaK', .003); m.halka(.012, .0022, (0, -.054, .062), (0, 0, 90), 'krom', 18, 6)
    ip = yol([(0, -.064, .055), (.004, -.085, .010), (.05, -.12, .006), (.10, -.08, .006), (.075, .0, .006), (.10, .07, .006), (.055, .13, .006), (-.03, .135, .006), (-.085, .06, .006), (-.07, -.04, .006), (-.03, -.10, .009), (-.002, -.082, .018), (-.001, -.066, .052)], 6); m.boru(ip, .0036, 'siyah', 7); m.silindir(.0065, .018, (.002, -.083, .017), (50, 0, 0), 'krom', 10)


@model('esya')
def esya1(m):  # sol krampon
    def govde(P):
        d = S.elips(P, (0, -.085, .066), (.037, .047, .044)); d = S.smin(d, S.kapsul(P, (0, -.06, .076), (0, .045, .058), .037, .034), .03); d = S.smin(d, S.elips(P, (.004, .078, .050), (.044, .064, .027)), .03)
        return S.smin(d, S.kapsul(P, (0, -.078, .085), (0, -.090, .128), .034, .036), .02)
    def ust(P): d = S.oy(govde(P), S.kapsul(P, (0, -.066, .105), (0, -.092, .175), .025, .032), .006); return S.smax(d, .030 - P[:, 2], .004)
    def taban(P): return S.smax(S.smax(govde(P * S.V(1, 1, .4) + S.V(0, 0, .034)) - .004, P[:, 2] - .034, .003), .021 - P[:, 2], .003)
    def f(P): return S.smin(ust(P), taban(P), .002)
    def boya(P, N):
        t = taban(P) < ust(P); r = np.where(t[:, None], R(.90, .89, .85), R(.055, .055, .062)); x, y, z = P.T; ic = (z > .085) & (govde(P) < -.006)
        for k in (0, 1): s = np.abs(y * .88 + z * .75 - .036 - k * .024) < .0062; s &= (~t) & (np.abs(x) > .014) & (z < .088); r = np.where(s[:, None], R(1, 1, 1), r)
        bant = (~t) & (z > .117); r = np.where(ic[:, None], R(.36, .06, .07), np.where(bant[:, None], R(.42, .07, .08), r)); s = sum((np.abs(y * .88 + z * .75 - .036 - k * .024) < .0062) for k in (0, 1)) > 0; return r, 0, np.where(ic, .95, np.where(t, .45, .30)), 0, np.where(s & (~t) & (np.abs(x) > .014) & (z < .088), 1., 0.)
    S.yont(m, f, (-.06, -.145, .012), (.06, .155, .18), .0026, 9000, boya, False)
    for x, y in ((-.024, .098), (.026, .098), (-.032, .058), (.034, .058), (-.022, -.075), (.022, -.075), (0, -.112)): m.torna([(0, 0), (.0058, 0), (.0068, .002), (.0092, .022), (0, .024)], 10, 'beyaz', (x, y, 0), (90, 0, 0)); m.halka(.0085, .0014, (x, y, .019), (90, 0, 0), 'celik2', 12, 5)
    z = lambda x, y: ustZ(govde, x, y, .03, .16) + .0016
    for i in range(5): y = .052 - i * .019; m.boru(yol([(s * .021, y - .004, z(s * .021, y - .004) - .001) for s in (-1,)] + [(-.010, y, z(-.010, y)), (0, y + .002, z(0, y + .002) + .001), (.010, y + .004, z(.010, y + .004))] + [(.021, y + .008, z(.021, y + .008) - .001)], 3), .0026, 'beyaz', 6)
    q = z(0, -.026) + .003; [m.boru(yol([(0, -.028, q), (s * .014, -.040, q + .008), (s * .030, -.034, q), (s * .024, -.022, q - .004), (0, -.028, q + .002)], 5), .0024, 'beyaz', 6) for s in (-1, 1)]; m.kure(.0050, (0, -.028, q + .001), 'beyaz', bol=2)


@model('esya')
def esya2(m):  # patlak top
    def ez(v):
        z = v.z; k = max(0, 1 - ((v.x - .02) ** 2 + (v.y + .01) ** 2) / .0105) if z > 0 else 0; t = Vector((v.x * 1.08, v.y * 1.05, z * .80)); t.z -= .078 * k ** 1.5; t += Vector((0, 0, .006 * noise.noise(v * 22))); return Vector((t.x, t.y, max(t.z + .088, .001 + max(0, t.z + .088) * .4)))
    panelli(m, .125, ez, 'siyah', 'krem', 4)
    m.silindir(.006, .003, (.02, -.01, .114), (90, 0, 0), 'siyah', 10); m.kutu((.040, .0022, .0016), (-.055, .052, .152), (24, -20, 40), 'karanlik')


@model('esya')
def esya3(m):  # kaleci eldiveni
    PR = [(-.0445, .118, .0150), (-.0150, .134, .0156), (.0150, .130, .0156), (.0440, .106, .0145)]
    def et(P):
        d = kut(P, (0, -.002, .023), (.060, .066, .019), .017)
        for x, y, r in PR: d = S.smin(d, S.kapsul(P, (x, .045, .022), (x * 1.22, y, .019 + abs(x) * .05), r, r * .96), .006)
        return S.smin(d, S.zincir(P, [(-.044, -.030, .022), (-.078, .006, .021), (-.098, .046, .024)], [.018, .0165, .0155], 4), .010)
    def f(P):
        d = et(P); y, z = P[:, 1], P[:, 2]; d = d + .0016 * (S.gecis(.05, .07, y)) * (np.abs(np.sin(y * 230)) < .28) * (z > .024); d = S.smin(d, kut(P, (0, -.088, .023), (.051, .034, .020), .014), .006); d = S.oy(d, kut(P, (0, -.128, .023), (.041, .024, .011), .008), .003)
        d = S.smin(d, kut(P, (.0, -.082, .0435), (.044, .013, .003), .002), .0015); return S.smin(d, kut(P, (.0, .008, .0415), (.036, .030, .0035), .003), .003)
    def boya(P, N):
        x, y, z = P.T; r = np.broadcast_to(R(.93, .92, .87), P.shape).copy(); p = np.full(len(P), .72, np.float32); ye = (y < .052) & (z > .012) & (x > -.066); r[ye] = R(.10, .52, .24); av = z < .012; r[av] = R(.80, .79, .74); p[av] = .9
        for q in (-.03, 0, .03): r[(np.abs(x - q) < .003) & (z > .03) & (y > .05) & (y < .07)] = R(.10, .52, .24)
        mn = y < -.056; r[mn] = R(.055, .06, .065); by = mn & (z > .0425) & (np.abs(y + .082) < .0125); r[by] = R(.95, .72, .10); pd = (z > .0428) & (y > -.02) & (y < .037) & (np.abs(x) < .035); r[pd] = R(.06, .34, .16); r[pd & (np.abs((x + y) * 60 % 1 - .5) < .18)] = R(.95, .93, .86); return r, 0, p, 0, 0
    S.yont(m, f, (-.125, -.135, -.005), (.08, .16, .055), .0024, 9500, boya, False)


@model('esya')
def esya4(m):  # kaptanlık bandı
    n, bm = 56, bmesh.new(); hal = []
    for i in range(n):
        a = 2 * math.pi * i / n; r = .068 + .004 * math.sin(2 * a + .6) + .002 * math.sin(5 * a); h = .003 * math.sin(3 * a)
        hal.append([bm.verts.new(((r + dr) * math.cos(a), (r + dr) * math.sin(a), z + h)) for dr, z in ((0, .002), (.0036, .003), (.0042, .012), (.0036, .034), (.0042, .056), (.0036, .065), (0, .066), (-.0008, .034))])
    for i in range(n):
        for j in range(8): bm.faces.new((hal[i][j], hal[(i + 1) % n][j], hal[(i + 1) % n][(j + 1) % 8], hal[i][(j + 1) % 8]))
    m.ekle(bm, ['sari', 'kirmizi', 'krem'], yumusak=50, matfn=lambda c, q: 'krem' if math.hypot(c.x, c.y) < .0665 else 'kirmizi' if c.z < .016 or c.z > .054 else 'sari')
    for s in range(2): m.boru([((.0735 + .0036 * math.sin(2 * a + .6)) * math.cos(a), (.0735 + .0036 * math.sin(2 * a + .6)) * math.sin(a), (.0175, .0525)[s] + .003 * math.sin(3 * a)) for a in [k / 40 * 2 * math.pi for k in range(41)]], .0007, 'beyaz', 5)
    m.levha(yuvarlak(.017, .021, .004), .0016, 'beyaz', (0, -.0735, .035), (90, 0, 0), .0004); yazi(m, 'K', .040, (0, -.0746, .0352), (90, 0, 0), 'siyah', .0004)


def kart(m, mat, isirik):
    p = yuvarlak(.040, .060, .006, 5)
    if isirik: p = [q for q in p if not (q[0] > .02 and q[1] > .042)]; i = next(k for k, q in enumerate(p) if q[0] < .02 and q[1] > .05); p[i:i] = [(.040 - .001, .036), (.033, .040), (.031, .036), (.026, .043), (.022, .041), (.021, .049), (.015, .050), (.014, .060)]
    m.levha(p, .0016, mat, (0, 0, .020), (12, 0, 0) if isirik else (-10, 6, 0), .0004)


@model('esya')
def esya5(m):
    kart(m, 'karK', False); m.levha(yuvarlak(.034, .044, .004), .0012, 'kagit', (.030, -.030, .008), (0, 0, 28), .0003)
    for i in range(5): m.kutu((.044, .0010, .0004), (.030 - (i - 1) * .0052, -.030 + (i - 1) * .0098, .0089), (0, 0, 28), 'murekkep')


@model('esya')
def esya6(m):
    kart(m, 'karS', True); [m.levha([(-.004, -.002), (.003, -.003), (.004, .003), (-.002, .004)], .0014, 'karS', (.045 + i * .012, .055 + (i % 2) * .012, .004), (8, i * 9, i * 50), .0003) for i in range(3)]


@model('esya')
def esya7(m):  # soyunma odası anahtarı
    M = (0, 0, 0); z = .012; m.halka(.026, .0052, (0, -.050, z), (90, 0, 0), 'pirinc', 26, 8); m.torna([(0, 0), (.0085, 0), (.0095, .003), (.0075, .008), (.0095, .012), (.0068, .016), (.0068, .100), (.0050, .106), (0, .106)], 14, 'pirinc', (0, -.026, z))
    m.levha([(0, .048), (.026, .048), (.026, .056), (.020, .056), (.020, .060), (.026, .060), (.026, .068), (.019, .068), (.019, .072), (0, .072)], .0055, 'pirinc', (0, 0, z), pah=.0008)
    m.halka(.020, .0016, (0, -.088, .014), (76, 0, 0), 'krom', 26, 6); m.levha(yuvarlak(.021, .036, .008), .0052, 'plaK', (.014, -.146, .010), (0, 4, -14), .0014); m.levha(yuvarlak(.016, .024, .003), .0012, 'kagit', (.015, -.150, .0136), (0, 4, -14), .0003); yazi(m, 'ODA', .012, (.0165, -.144, .0146), (0, 4, 76), 'murekkep', .0003); yazi(m, '1', .016, (.004, -.153, .0150), (0, 4, 76), 'murekkep', .0003); m.halka(.0052, .0014, (.006, -.113, .0125), (90, 0, 0), 'krom', 14, 6)


@model('esya')
def esya8(m):  # tuşlu telefon
    z = .016; m.levha(yuvarlak(.034, .073, .015, 6), .024, 'lacivert', (0, 0, z), pah=.005); m.levha(yuvarlak(.0305, .069, .012, 6), .002, 'gri', (0, 0, z + .0122), pah=.0006); m.levha(yuvarlak(.0270, .0275, .007, 5), .0020, 'siyah', (0, .032, z + .0136), pah=.0006); m.levha(yuvarlak(.0215, .0185, .002, 3), .0010, 'lcd', (0, .030, z + .0150), pah=.0002)
    yazi(m, '19:05', .0125, (0, .034, z + .0157), (0, 0, 0), 'murekkep', .0002); [m.kutu((.0022, .0022 + i * .0018, .0004), (-.018 + i * .0032, .0445 + i * .0009, z + .0156), mat='murekkep') for i in range(4)]; m.kutu((.0068, .0040, .0004), (.0165, .0455, z + .0156), mat='murekkep'); m.kutu((.0030, .0026, .0006), (.0150, .0455, z + .0157), mat='lcd'); m.kutu((.032, .0008, .0004), (0, .0215, z + .0156), mat='murekkep')
    for i in range(5): m.kutu((.0028, .0014, .001), (-.0084 + i * .0042, .0635, z + .0135), mat='karanlik')
    m.levha(yuvarlak(.0105, .0050, .0045, 5), .0038, 'lacivert', (0, -.0045, z + .0138), pah=.0010); [m.levha(yuvarlak(.0066, .0042, .0035, 4), .0032, 'lacivert', (s * .0195, -.0050, z + .0136), (0, 0, s * 12), .0009) for s in (-1, 1)]; [m.kutu((.0052, .0012, .0006), (s * .0195, -.0050, z + .0156), (0, 0, s * 12), c) for s, c in ((-1, 'isikY'), (1, 'isikK'))]
    for i, t in enumerate('123456789*0#'): x, y = -.0185 + (i % 3) * .0185, -.0205 - (i // 3) * .0128; m.levha(yuvarlak(.0073, .0044, .0034, 4), .0034, 'krem', (x, y, z + .0136), (0, 0, (i % 3 - 1) * 5), .0009); yazi(m, t, .0088, (x, y, z + .0156), (0, 0, 0), 'murekkep', .0002)
    m.torna([(0, 0), (.0068, 0), (.0068, .016), (.0052, .019), (0, .0195)], 12, 'siyah', (.020, .070, z)); m.boru([(-.0345, .02, z), (-.0345, .038, z)], .0022, 'siyah', 7)


@model('esya')
def esya9(m):  # ince belli çay bardağı
    m.torna([(0, .0015), (.034, .0015), (.036, 0), (.038, .0015), (.056, .0098), (.0565, .0115), (.0550, .0120), (.036, .0050), (0, .0045)], 32, ['porselen', 'kirmizi', 'altin'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'altin' if .0533 < math.hypot(c.x, c.y) and n.z > .2 else 'kirmizi' if .040 < math.hypot(c.x, c.y) < .054 and n.z > .2 and int((math.atan2(c.y, c.x) + math.pi) / math.pi * 13) % 2 else 'porselen')
    pr = [(.0235, .005), (.0265, .008), (.0272, .014), (.0245, .026), (.0200, .040), (.0195, .048), (.0225, .060), (.0265, .072)]; m.torna([(0, .005)] + pr, 28, ['camA', 'cay'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'camA' if c.z < .0085 else 'cay'); m.torna([(0, .0720), (.0262, .0720)], 28, 'cay', (0, 0, 0), (90, 0, 0))
    m.torna([(.0265, .072), (.0288, .080), (.0296, .0875), (.0290, .0888), (.0280, .0875), (.0272, .080), (.0252, .072)], 28, ['camA', 'altin'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'altin' if c.z > .084 else 'camA'); m.torna([(.0273, .0140), (.0277, .0148), (.0273, .0156)], 28, 'altin', (0, 0, 0), (90, 0, 0)); m.boru([(.0225 * math.cos(a), .0225 * math.sin(a), .0722) for a in [k / 24 * 2 * math.pi for k in range(25)]], .0007, 'altin', 5)
    m.boru([(-.052, .004, .0135), (-.02, .036, .0125), (.012, .044, .0115)], .0016, 'krom', 7); m.kure(1, (.022, .044, .0118), 'krom', (.0125, .0072, .0024), 3); m.kure(1, (-.055, .001, .0136), 'krom', (.005, .0034, .0014), 2)
    m.kutu((.011, .011, .009), (-.036, -.022, .0118), (3, 0, 24), 'seker', .0012, seg=2); m.kutu((.011, .011, .009), (-.029, -.033, .0116), (0, 4, 58), 'seker', .0012, seg=2)


@model('esya')
def esya10(m):  # antrenör defteri
    d = (0, 0, -17); M = matris((0, 0, 0), d); q = lambda *p: tuple(M @ Vector(p))
    m.levha(yuvarlak(.076, .102, .007), .0024, 'deri', q(0, 0, .0035), d, .0006); m.kutu((.146, .197, .0150), q(.002, 0, .0122), d, 'kagit', .0008); [m.kutu((.1466, .1976, .0005), q(.002, 0, .0068 + i * .0027), d, 'gri') for i in range(5)]; m.levha(yuvarlak(.076, .102, .007), .0024, 'deri', q(0, 0, .0208), d, .0006)
    m.levha(yuvarlak(.040, .017, .003), .0008, 'kagit', q(.006, .058, .0222), d, .0002); yazi(m, 'TAKTİK', .019, q(.006, .058, .0228), d, 'murekkep', .0002); [m.kutu((.004, .206, .0010), q(.060, 0, s), d, 'kirmizi') for s in (.0224, .0018)]; [m.kutu((.004, .0012, .0216), q(.060, s * .1026, .0121), d, 'kirmizi') for s in (-1, 1)]
    for i in range(13): y = -.090 + i * .015; m.boru([q(-.0665 + .0135 * math.cos(a), y + .0012 * math.sin(a), .0121 + .0148 * math.sin(a)) for a in [k / 14 * 2 * math.pi for k in range(15)]], .0011, 'krom', 6); m.silindir(.0024, .0004, q(-.0555, y, .0222), (90, 0, 0), 'karanlik', 8)
    for x, y in ((-.026, -.012), (.030, -.022), (-.004, -.066)): m.halka(.0068, .0009, q(x, y, .0222), (90, 0, 0), 'beyaz', 18, 5)
    for x, y in ((.004, .018), (-.034, -.060), (.036, -.064)): [m.kutu((.0170, .0020, .0008), q(x, y, .0222), (0, 0, s * 45 - 17), 'sari') for s in (-1, 1)]
    m.boru([q(*p) for p in yol([(-.020, -.004, .0222), (-.010, .008, .0222), (.012, -.004, .0222), (.024, -.014, .0222)], 4)], .0009, 'beyaz', 5)
    m.silindir(.0048, .118, q(.088, -.004, .0052), (0, 0, -13), 'sari', 6); m.torna([(.0048, 0), (.0012, .014), (0, .017)], 8, ['ahsap', 'siyah'], q(.0835, .0545, .0052), (0, 0, -13), matfn=lambda c, n: 'siyah' if (M.inverted() @ c).y > .066 else 'ahsap'); m.silindir(.0050, .010, q(.0925, -.066, .0052), (0, 0, -13), 'krom', 12); m.silindir(.0047, .009, q(.0931, -.0755, .0052), (0, 0, -13), 'plaK', 12)


@model('esya')
def esya11(m):  # bilet koçanı
    d = 23; k = math.cos(math.radians(d)), math.sin(math.radians(d)); egz = lambda x, y: .010 + .0055 * math.sin(x * 46 + .5) + .0035 * math.sin(y * 60 + x * 20); q = lambda x, y, z=0: (x * k[0] - y * k[1], x * k[1] + y * k[0], egz(x, y) + z)
    bm = bmesh.new(); X, Y = 34, 8; U = [[None] * (Y + 1) for _ in range(X + 1)]; A = [[None] * (Y + 1) for _ in range(X + 1)]
    for i in range(X + 1):
        for j in range(Y + 1):
            x = -.075 + .15 * i / X; y = -.036 + .072 * j / Y
            if i in (0, X): x += (.0022 if j % 2 else -.0022) * (1 if i else -1)
            U[i][j] = bm.verts.new(q(x, y, .0007)); A[i][j] = bm.verts.new(q(x, y, -.0007))
    for i in range(X):
        for j in range(Y): bm.faces.new((U[i][j], U[i + 1][j], U[i + 1][j + 1], U[i][j + 1])); bm.faces.new((A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i + 1][j]))
        for j in (0, Y): bm.faces.new((U[i][j], A[i][j], A[i + 1][j], U[i + 1][j]))
    for i in (0, X):
        for j in range(Y): bm.faces.new((U[i][j], A[i][j], A[i][j + 1], U[i][j + 1]))
    def renk(c, n): x = c.x * k[0] + c.y * k[1]; y = -c.x * k[1] + c.y * k[0]; return 'kirmizi' if x > .040 else 'sari' if y > .0265 or y < -.0265 else 'kagit'
    m.ekle(bm, ['kagit', 'kirmizi', 'sari'], yumusak=50, matfn=renk)
    for i in range(12): m.kutu((.0010, .0034, .0006), q(.0385, -.033 + i * .006, .0009), (0, 0, d), 'karanlik')
    def sar(s, boy, x, y, mat):  # yazıyı kâğıdın dalgasına oturt
        n = len(m.parcalar); yazi(m, s, boy, (0, 0, 0), (0, 0, 0), mat, .0002)
        for o in m.parcalar[n:]:
            for v in o.data.vertices: v.co = Vector(q(x + v.co.x, y + v.co.y, .0010 + v.co.z))
    sar('AÇIK TRİBÜN', .0145, -.018, .015, 'murekkep'); sar('SIRA 14', .0185, -.034, -.006, 'karK'); sar('14', .030, .057, .002, 'beyaz'); rg = random.Random(3); x = -.066
    while x < .026: w = rg.choice((.0008, .0014, .0022)); [m.kutu((w, .0036, .0005), q(x, -.0225 + j * .0036, .0010), (0, 0, d), 'murekkep') for j in range(2)]; x += w + rg.choice((.0010, .0018))


@model('esya')
def esya12(m):  # atkı
    p = yol([(-.24, .035, 0), (-.15, -.045, 0), (-.04, .030, 0), (.07, -.030, 0), (.17, .045, 0), (.25, -.015, 0)], 16); n = len(p); W = 12; bm = bmesh.new(); hal = []; us = []
    for i in range(n):
        t = (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]).normalized(); y = Vector((-t.y, t.x, 0)); hal.append([]); us.append((t, y))
        for j in range(2 * W):
            a = 2 * math.pi * j / (2 * W); u = math.copysign(abs(math.cos(a)) ** .55, math.cos(a)); v = math.sin(a); ky = .012 * math.sin(i * .33 + u * 1.7) ** 2 + .008 * noise.noise(Vector((i * .16, u * 1.2, 3))) + .006
            hal[-1].append(bm.verts.new(p[i] + y * u * .046 * (1 + .06 * math.sin(i * .9)) + Vector((0, 0, max(.001, ky + v * .0065 + .0012 * (abs((u * 9) % 1 - .5) - .25) * (v > 0))))))
    for i in range(n - 1):
        for j in range(2 * W): k = (j + 1) % (2 * W); bm.faces.new((hal[i][j], hal[i][k], hal[i + 1][k], hal[i + 1][j]))
    bm.faces.new(hal[0]); bm.faces.new(hal[-1][::-1]); bm.verts.index_update(); sira = {f: 0 for f in bm.faces}
    m.ekle(bm, ['takimB', 'takimA'], yumusak=70, matfn=lambda c, q: 'takimA' if min(range(n), key=lambda i: (p[i] - Vector((c.x, c.y, 0))).length_squared) // 8 % 2 else 'takimB')
    rg = random.Random(5)
    for i, s in ((0, -1), (n - 1, 1)):
        t, y = us[i]
        for j in range(15): u = -.043 + j * .0061; a = p[i] + y * u + Vector((0, 0, .009)); L = rg.uniform(.030, .040); m.boru([a, a + t * s * L * .5 + y * rg.uniform(-.004, .004) + Vector((0, 0, .001)), a + t * s * L + y * rg.uniform(-.008, .008) - Vector((0, 0, .006))], .0021, 'takimA' if j % 2 else 'takimB', 5)


@model('esya')
def esya13(m):  # altın diş
    def f(P):
        Q = P.copy(); d = kut(Q, (0, 0, .052), (.027, .025, .020), .014)
        for x in (-1, 1):
            for y in (-1, 1): d = S.smin(d, S.kure(Q, (x * .0135, y * .012, .068), .0095), .007); d = S.smin(d, S.zincir(Q, [(x * .013, y * .011, .042), (x * .016, y * .013, .022), (x * .0135, y * .010, .003)], [.0115, .0085, .0040], 4), .010)
        d = S.oy(d, S.kapsul(Q, (-.018, 0, .0775), (.018, 0, .0775), .0040, .0040), .006); d = S.oy(d, S.kapsul(Q, (0, -.016, .0775), (0, .016, .0775), .0040, .0040), .006); return S.oy(d, S.elips(Q, (0, 0, .014), (.009, .030, .018)), .006)
    S.yont(m, f, (-.04, -.04, -.004), (.04, .04, .09), .0018, 5200, lambda P, N: (np.where(P[:, 2:3] > .036, R(.97, .73, .25), R(.93, .88, .74)), np.where(P[:, 2] > .036, 1., 0.), np.where(P[:, 2] > .036, .16, .42), 0, 0), False)


@model('esya')
def esya14(m):  # nikâh yüzüğü
    m.torna([(.0300 + .0062 * math.cos(a) * (1 if math.cos(a) > 0 else .35), .0058 * math.sin(a)) for a in [2 * math.pi * k / 12 for k in range(12)]], 44, 'altin', (0, 0, .0365), (0, 0, 0), kapali=True, yumusak=60)
    z = .0745; m.torna([(0, -.012), (.0050, -.010), (.0085, -.001), (.0072, -.0005), (0, -.004)], 12, 'altin', (0, 0, z), (90, 0, 0)); kl = KALITE[0]; KALITE[0] = 1; m.torna([(0, -.0085), (.0126, .0035), (.0130, .0046), (.0088, .0088), (0, .0088)], 10, 'elmas', (0, 0, z + .003), (90, 0, 0), yumusak=5); KALITE[0] = kl
    for i in range(6): a = i * math.pi / 3; c, s = math.cos(a), math.sin(a); m.boru([(.004 * c, .004 * s, z - .008), (.0118 * c, .0118 * s, z + .002), (.0138 * c, .0138 * s, z + .0075), (.0120 * c, .0120 * s, z + .0098)], .0013, 'altin', 7)
    for s in (-1, 1):
        for i in range(4): a = math.radians(90 + s * (24 + i * 10)); m.kure(.0021, (.0360 * math.cos(a), 0, .0365 + .0360 * math.sin(a)), 'elmas', bol=1)


@model('esya')
def esya15(m):  # şampiyonluk kupası
    m.torna([(0, 0), (.076, 0), (.078, .003), (.074, .010), (.070, .030), (.062, .034), (0, .034)], 32, ['ahsap2', 'siyah'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'siyah' if c.z < .009 else 'ahsap2', pah=.001); m.levha(yuvarlak(.026, .008, .002), .0014, 'altin2', (0, -.0722, .020), (82, 0, 0), .0003); yazi(m, 'ŞAMPİYON', .0088, (0, -.0732, .0202), (82, 0, 0), 'murekkep', .0002)
    m.torna([(0, .033), (.050, .033), (.052, .036), (.049, .040), (.030, .046), (.019, .056), (.0145, .070), (.0145, .078), (.022, .083), (.0235, .088), (.022, .093), (.0145, .098), (.016, .106), (.030, .118), (.050, .136), (.066, .158), (.077, .186), (.082, .216), (.083, .240), (.086, .250), (.0905, .256), (.0905, .260), (.0855, .260), (.0800, .250), (.0780, .215), (.060, .160), (.030, .128), (0, .122)], 40, ['altin', 'altin2'], (0, 0, 0), (90, 0, 0), matfn=lambda c, n: 'altin2' if n.z > .15 and c.z > .12 and math.hypot(c.x, c.y) < .078 else 'altin', yumusak=40)
    for z, r in ((.170, .0722), (.238, .0838)): m.halka(r, .0022, (0, 0, z), (90, 0, 0), 'altin', 40, 6)
    for i in range(18): a = i * math.pi / 9; c, s = math.cos(a), math.sin(a); m.boru([(.027 * c, .027 * s, .1145), (.047 * c, .047 * s, .1315), (.0635 * c, .0635 * s, .1520), (.0705 * c, .0705 * s, .1650)], lambda t: .0040 * (1 - .75 * t), 'altin', 6)
    for s in (-1, 1): m.boru(yol([(s * .080, 0, .240), (s * .104, 0, .252), (s * .126, 0, .238), (s * .128, 0, .208), (s * .110, 0, .180), (s * .092, 0, .162), (s * .070, 0, .158)], 5), .0056, 'altin', 9); m.kure(.0085, (s * .1285, 0, .222), 'altin', bol=2); m.boru(yol([(s * .108, 0, .178), (s * .118, 0, .164), (s * .108, 0, .154), (s * .102, 0, .162)], 4), .0036, 'altin', 7)
    y = -.0815; [m.kutu((.007, .003, .030), (0, y, .205), (0, a, 0), 'altin2', .001) for a in ()]; p = [((.017 if i % 2 == 0 else .0072) * math.sin(i * math.pi / 5), (.017 if i % 2 == 0 else .0072) * math.cos(i * math.pi / 5)) for i in range(10)]; m.levha(p, .0036, 'altin2', (0, y, .206), (84, 0, 0), .0006); m.kure(1, (0, .004, .2495), 'altin2', (.076, .076, .004), 2)
