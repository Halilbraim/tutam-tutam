// Aracın sürücüsü (modeller: blender/surucu.py): gövde araca oturur; kollar direksiyondaki ele dirsekten bükülerek uzanır, baş dönülen yöne bakar.
import * as THREE from 'three';
import { modelMesh } from './model.js';
const V = (...a) => new THREE.Vector3(...a), UST = 0.285, ON = 0.275, _w = V(), _d = V(), _k = V(), _e = V(), _y = V(), _x = V(), _z = V(), _m = new THREE.Matrix4();
/** Kemiği a'dan b'ye uzatır: yerel -y kemiğin boyu, -z dirseğin baktığı yön */
function uzat(m, a, b, on) { m.position.copy(a); _y.subVectors(a, b).normalize(); _x.crossVectors(on, _y).normalize(); _z.crossVectors(_x, _y); m.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
export class Surucu {
  /** ref: sürücünün oturduğu grup, govde: gövde modeli, omuz ve boyun: o grubun uzayında noktalar, eller: direksiyondaki iki El */
  constructor(ref, govde, omuz, boyun, eller) {
    this.g = new THREE.Group(); this.ref = ref; this.omuz = omuz; this.eller = eller; this.bas = modelMesh('surucu_bas'); this.bas.position.set(...boyun); this.bas.rotation.order = 'YXZ'; this.t = 0; this.by = 0; this.g.visible = false;
    this.kol = eller.map(() => [modelMesh('surucu_ust'), modelMesh('surucu_on')]); this.g.add(modelMesh(govde), this.bas, ...this.kol.flat()); for (const m of this.g.children) { m.receiveShadow = true; m.castShadow = true; } ref.add(this.g);
  }
  goster(v) { this.g.visible = v; for (const e of this.eller) e.kes(v ? 0.062 : 9); }
  /** don: direksiyon (-1..1) */
  guncelle(d, don = 0) {
    this.t += d; const t = this.t; this.ref.updateWorldMatrix(true, false);
    this.eller.forEach((e, i) => {
      const s = e.sol ? -1 : 1, [ust, on] = this.kol[i], O = _e.set(this.omuz[0] * s, this.omuz[1], this.omuz[2]); e.g.updateWorldMatrix(true, false); _w.copy(e.b.p).applyMatrix4(e.g.matrixWorld).applyMatrix4(_m.copy(this.ref.matrixWorld).invert());
      _d.subVectors(_w, O); let u = _d.length(); _d.divideScalar(u); const en = (UST + ON) * 0.995; if (u > en) { O.addScaledVector(_d, u - en); u = en; } // uzak direksiyona omuz da uzanır
      const a = (UST * UST + u * u - ON * ON) / (2 * u), h = Math.sqrt(Math.max(0, UST * UST - a * a)); _k.set(s * 0.62, -1, 0.10); _k.addScaledVector(_d, -_k.dot(_d)).normalize(); const D = _k.clone().multiplyScalar(h).addScaledVector(_d, a).add(O), dis = _k.clone().negate();
      uzat(ust, O, D, dis); uzat(on, D, _w, dis); e.uy([D.x * s, D.y, D.z], this.ref, 1.2);
    });
    const hy = -don * 0.55 + Math.sin(t * 0.31) * Math.max(0, Math.sin(t * 0.13)) * 0.30; this.by += (hy - this.by) * Math.min(1, d * 4); this.bas.rotation.set(-0.06 + Math.sin(t * 0.47) * 0.03, this.by, -this.by * 0.10);
  }
}
