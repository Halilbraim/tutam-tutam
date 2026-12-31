// Kürk: aynı model normali boyunca dışarı itilen ince katmanlarla çizilir, her katmanda yalnız kılların kesiti kalır.
// Kıl boyu modelin pürüz kanalında saklıdır: .90 çıplak, 1.00 en uzun (blender/canli.py). Uzaktan yalnız ilk katman çizilir.
import * as THREE from 'three';
import { modelGeo, modelMalzeme, duzeyler } from './model.js';

const FT = `centroid varying float vK, vKk; uniform float uKeskin, uDag; uniform vec4 uKil; float kh1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }\n`;
// uKil: x kıl boyu (m), y tutam sıklığı (1/m), z kıvrım (m), w yatıklık. Uzaklaşınca kıllar vShader'da kısalır.
const V = `vKk = clamp((uKUz - length(modelMatrix[3].xyz - cameraPosition)) / (uKUz * .4), 0., 1.); float kBoy = clamp((aMat.y - .9) * 10., 0., 1.) * vKk; vK = iK; transformed += (objectNormal + vec3(0., -.45, .55) * iK * uKil.w) * uKil.x * iK * kBoy;`;
const RENK = `float ky = clamp((vM.y - .9) * 10., 0., 1.); vec3 kp = mat3(.36, .48, -.80, -.80, .60, 0., .48, .64, .60) * (vNes + .004 * sin(vNes.yzx * 90.) + uKil.z * vec3(sin(vK * 5. + vNes.y * 40.), cos(vK * 5. + vNes.z * 40.), sin(vK * 4. + vNes.x * 40.))) * uKil.y, ki = floor(kp); float kh = kh1(ki + 7.); vec3 kf = fract(kp) - .5 + (vec3(kh1(ki + 1.), kh1(ki + 2.), kh1(ki + 3.)) - .5) * .8;
  if (vK > 0.) { float w = .66 * (1. - vK / (.35 + .65 * kh)), a = 1. - smoothstep(w - .12, w + .12, length(kf)); if (ky * vKk < .04 || a < (uGV > .5 ? .5 - .5 * uDag + uDag * fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uKare, vec2(.06711056, .00583715)))) : uKeskin)) discard; diffuseColor.a = a; }
  mr *= mix(1., mix(uKil.x > .02 ? .74 : .70, uKil.x > .02 ? 1.62 : 1.12, vK) * (.88 + .24 * kh), min(1., ky * 2.5) * vKk);`;

export class Kurk {
  constructor(tel, msaa, { kil = [0.0088, 560, 0, 1], uz = 6.5, n = 12, dag = 0.88 } = {}) {
    this.n = tel ? 5 : n; this.uz = uz; this.u = { uKil: { value: new THREE.Vector4(...kil) }, uKUz: { value: uz }, uKeskin: { value: msaa ? 0.05 : 0.5 }, uDag: { value: dag } }; this.l = new Map();
    this.mal = modelMalzeme({ ad: 'kurk', vt: 'attribute float iK; centroid varying float vK, vKk; uniform float uKUz; uniform vec4 uKil;\n', ft: FT, v: V, renk: RENK, u: this.u }, { alphaToCoverage: msaa });
  }
  mesh(ad, no = '') {
    let g = this.l.get(ad + no); if (!g) { const a = modelGeo(ad); g = new THREE.InstancedBufferGeometry(); g.setIndex(a.index); for (const [k, v] of Object.entries(a.attributes)) g.setAttribute(k, v); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from({ length: this.n + 1 }, (_, i) => i / this.n), 1)); g.instanceCount = 1; a.computeBoundingSphere(); g.boundingSphere = a.boundingSphere.clone(); g.userData.kalici = true; g.userData.duzey = (this.d ||= {})[ad] ||= duzeyler(a, 7).map(([q, s]) => [q.index, s]); this.l.set(ad + no, g); }
    return new THREE.Mesh(g, this.mal);
  }
  /** Uzaklaştıkça daha az üçgen */
  duzey(l, u) { for (const m of l) { const g = m.geometry, D = g.userData.duzey; let i = D.length - 1; while (i && u < D[i][1]) i--; if (g.index !== D[i][0]) g.setIndex(D[i][0]); } }
  /** Kameraya uzaklığa göre kıl boyu; uzakta katmanlar hiç çizilmez */
  uzaklik(u) { for (const g of this.l.values()) g.instanceCount = u < this.uz ? this.n + 1 : 1; }
}
