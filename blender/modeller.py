# Stadium Snip Simulator - bütün modeller. Çalıştırma: blender -b -P modeller.py -- <grup ya da model adı> [--onizle]
import sys, os, math, random, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
from araclar import *
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CIKTI = os.path.join(KOK, 'blender', 'cikti'); ACI = (28, 205)
import importlib
for _m in ('tribun', 'saha', 'donanim', 'satis', 'alet', 'el', 'makine', 'arac', 'bicme', 'koyun', 'keci', 'canli', 'esya', 'kisi', 'bas'):
    if os.path.exists(os.path.join(KOK, 'blender', _m + '.py')): importlib.import_module(_m)


# ================================================================ ÇALIŞTIR
def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def onizle(adlar, dosya):
    """modelleri yan yana dizip Cycles/EEVEE ile kontrol görüntüsü al"""
    sc = bpy.context.scene
    N = len(adlar); sutun = 1 if N == 1 else min(3, N); satir = math.ceil(N / sutun)
    for i, ad in enumerate(adlar):  # her model iki açıdan, kutusunun ortasına göre
        ob = bpy.data.objects[ad]
        s = 3.9 / max(ob.dimensions)
        orta = sum((Vector(k) for k in ob.bound_box), Vector()) / 8
        for k, aci in enumerate((ACI)):
            kp = ob if k == 0 else ob.copy()
            if k: sc.collection.objects.link(kp)
            R = Matrix.Rotation(math.radians(20), 4, 'X') @ Matrix.Rotation(math.radians(aci), 4, 'Z')
            kp.matrix_world = Matrix.Translation(Vector(((i % sutun) * 7.6 + k * 3.7, 0, -(i // sutun) * 3.7))) @ R @ Matrix.Scale(s, 4) @ Matrix.Translation(-orta)
    cam = bpy.data.cameras.new('k'); co = bpy.data.objects.new('k', cam); sc.collection.objects.link(co); sc.camera = co
    cam.type = 'ORTHO'; w = sutun * 7.6; h = satir * 3.7
    cam.ortho_scale = max(w, h * 1.0)
    co.location = (w / 2 - 1.95, -30, -(h / 2) + 1.85); co.rotation_euler = (math.radians(90), 0, 0)
    for rot, en, renk in (((50, 10, 30), 3.5, (1, .93, .85)), ((70, 0, -120), 2.2, (.5, .7, 1)), ((-60, 0, 20), .7, (1, .5, .3))):
        l = bpy.data.lights.new('g', 'SUN'); l.energy = en; l.color = renk
        lo = bpy.data.objects.new('g', l); lo.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(lo)
    wd = bpy.data.worlds.new('d'); sc.world = wd
    try:
        wd.use_nodes = True
        bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.10, .12, .16, 1)
    except Exception:
        pass
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = d.type == 'OPTIX'
        sc.cycles.device = 'GPU'
    except Exception as e:
        print('GPU yok:', e)
    sc.view_settings.view_transform = 'AgX'
    sc.render.resolution_x = 1600; sc.render.resolution_y = int(1600 * h / w) if w >= h else 1600
    sc.render.filepath = dosya
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    onz = '--onizle' in arg
    secim = [a for a in arg if not a.startswith('--')]
    temizle()
    adlar = [a for a, (g, _) in MODELLER.items() if not secim or g in secim or a in secim]
    for ad in adlar:
        t = time.time()
        m = Model(ad); KALITE[0] = 1 if MODELLER[ad][0] == 'tribun' or ad in ('satis_palet', 'satis_tutam', 'satis_rulo') else 2
        MODELLER[ad][1](m)
        ob = m.bitir()
        v, u = disa_aktar(ob, os.path.join(CIKTI, ad + '.bin'))
        print(f'MODEL {ad:16s} kose={v:6d} ucgen={u:6d} boy={tuple(round(d, 2) for d in ob.dimensions)} {time.time() - t:.1f}s')
    if MAFSAL:
        with open(os.path.join(CIKTI, 'mafsal_' + '_'.join(secim or ['hepsi']) + '.json'), 'w', encoding='utf8') as f:
            json.dump(MAFSAL, f)
    etiket = '_'.join(secim) or 'hepsi'
    if onz:
        onizle(adlar, os.path.join(CIKTI, f'onizleme_{etiket}.png'))
