// Küçük model atölyesi: ilkel biçimleri renkleriyle tek geometride birleştirir. Hazır model dosyası yoktur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();

export class Yap {
  constructor() { this.l = []; this.y = new THREE.Matrix4(); }
  /** Sonraki parçalar bu dönüşümün içine kurulur. */
  yer(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.y.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); return this; }
  ek(g, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const v = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
    g.applyMatrix4(_m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), v)); g.applyMatrix4(this.y);
    _c.set(renk); const n = g.attributes.position.count, r = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { r[i * 3] = _c.r; r[i * 3 + 1] = _c.g; r[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(r, 3)); this.l.push(g); return this;
  }
  kutu(a, b, c, renk, ...k) { return this.ek(new THREE.BoxGeometry(a, b, c), renk, ...k); }
  yumusak(a, b, c, r, renk, ...k) { return this.ek(new RoundedBoxGeometry(a, b, c, 2, r), renk, ...k); }
  sil(r1, r2, h, renk, x, y, z, rx, ry, rz, n = 14) { return this.ek(new THREE.CylinderGeometry(r1, r2, h, n), renk, x, y, z, rx, ry, rz); }
  kure(r, renk, x, y, z, s = 1, n = 12) { return this.ek(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), renk, x, y, z, 0, 0, 0, s); }
  kapsul(r, h, renk, x, y, z, rx, ry, rz, n = 8) { return this.ek(new THREE.CapsuleGeometry(r, h, 3, n), renk, x, y, z, rx, ry, rz); }
  halka(r, k, renk, x, y, z, rx, ry, rz, yay = Math.PI * 2, n = 20) { return this.ek(new THREE.TorusGeometry(r, k, 8, n, yay), renk, x, y, z, rx, ry, rz); }
  /** İki boyutlu nokta dizisinden kalınlıklı levha (bıçaklar için) */
  levha(noktalar, kalin, renk, ...k) {
    const s = new THREE.Shape(noktalar.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false }); g.translate(0, 0, -kalin / 2); return this.ek(g, renk, ...k);
  }
  /** Verilen noktalardan geçen boru */
  boru(noktalar, r, renk, n = 24) { return this.ek(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => new THREE.Vector3(...p))), n, r, 8), renk); }
  /** a noktasından b noktasına silindir */
  arasi(a, b, r1, r2, renk, n = 14) { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r2, r1, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const o = p.add(q).multiplyScalar(0.5); return this.ek(g, renk, o.x, o.y, o.z); }
  geo() { return mergeGeometries(this.l); }
  mesh(mal = malzeme) { const m = new THREE.Mesh(this.geo(), mal); return m; }
}

export const malzeme = new THREE.MeshLambertMaterial({ vertexColors: true });
export const parlak = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.25 });

export function tuval(en, boy, ciz, ayar = {}) {
  const c = document.createElement('canvas'); c.width = en; c.height = boy; ciz(c.getContext('2d'), en, boy);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, ayar); return t;
}
