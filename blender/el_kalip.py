# Sağ elin kalıbı: MakeHuman bedeninin (CC0) eli, eklemleri ve parmak ağırlıkları -> blender/el_kalip.npz (depoda durur; eli poza sokup eldiveni giydiren: el.py)
# Çalıştırma: araclar/insan.ps1 el
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from insan_veri import *

b, P, J, W, GR = insan({}); j = lambda n: J[n][0]
k = (UYLUK + KAVAL) / (np.linalg.norm(j('thigh_r') - j('calf_r')) + np.linalg.norm(j('calf_r') - j('foot_r')))
AD = ['hand_r'] + [f'{p}_0{q}_r' for p in ('index', 'middle', 'ring', 'pinky', 'thumb') for q in '123']; G = {g.index: g.name for g in b.vertex_groups}; A = np.zeros((len(P), 17))
for v in b.data.vertices:
    for g in v.groups:
        n = G[g.group]
        if n in AD: A[v.index, AD.index(n)] += g.weight
        elif n == 'lowerarm_r': A[v.index, 16] += g.weight
E, kol = j('hand_r'), birim(j('lowerarm_r') - j('hand_r')); govde = np.zeros(len(P), bool); govde[GR['body']] = True
al = govde & (A.sum(1) > .5) & ((P - E) @ kol < .075 / k); F = [tuple(p.vertices) for p in b.data.polygons if all(al[i] for i in p.vertices)]
u = np.unique([i for f in F for i in f]); es = {int(a): i for i, a in enumerate(u)}; F = [[es[i] for i in f] for f in F]
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); X = [cev(np.array(rig.matrix_world.to_3x3() @ rig.data.bones[n].x_axis)) for n in AD]
np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'el_kalip.npz'), P=((P[u] - E) * k).astype('f4'), F=np.array([f + [-1] * (4 - len(f)) for f in F], 'i2'), A=A[u].astype('f4'), J=np.array([[(J[n][0] - E) * k, (J[n][1] - E) * k] for n in AD], 'f4'), X=np.array([birim(x) for x in X], 'f4'), kol=kol.astype('f4'))
print('YAZ el_kalip', len(u), 'köşe', len(F), 'yüz', 'ölçek', round(k, 3))