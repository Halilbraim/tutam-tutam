// Kürk: aynı model normali boyunca dışarı itilen ince katmanlarla çizilir, her katmanda yalnız kılların kesiti kalır.
// Kıl boyu modelin pürüz kanalında saklıdır: .90 çıplak, 1.00 en uzun (blender/canli.py). Uzaktan yalnız ilk katman çizilir.
import * as THREE from 'three';
import { modelGeo, modelMalzeme } from './model.js';

const FT = `varying float vK; uniform float uKurk, uKeskin; float kh1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }\n`;
const V = `float kBoy = clamp((aMat.y - .9) * 10., 0., 1.) * uKurk; vK = iK; transformed += (objectNormal * .0088 + vec3(0., -.0040, .0048) * iK) * iK * kBoy;`;
const RENK = `float ky = clamp((vM.y - .9) * 10., 0., 1.); vec3 kp = mat3(.36, .48, -.80, -.80, .60, 0., .48, .64, .60) * (vNes + .004 * sin(vNes.yzx * 90.)) * 560., ki = floor(kp); float kh = kh1(ki + 7.); vec3 kf = fract(kp) - .5 + (vec3(kh1(ki + 1.), kh1(ki + 2.), kh1(ki + 3.)) - .5) * .8;
  if (vK > 0.) { float w = .66 * (1. - vK / (.35 + .65 * kh)), a = 1. - smoothstep(w - .12, w + .12, length(kf)); if (ky * uKurk < .04 || a < uKeskin) discard; diffuseColor.a = a; }
  mr *= mix(1., mix(.70, 1.12, vK) * (.88 + .24 * kh), min(1., ky * 2.5) * uKurk);`;

export class Kurk {
  constructor(tel, msaa) {
    this.n = tel ? 5 : 12; this.u = { uKurk: { value: 0 }, uKeskin: { value: msaa ? 0.05 : 0.5 } }; this.l = new Map();
    this.mal = modelMalzeme({ ad: 'kurk', vt: 'attribute float iK; varying float vK; uniform float uKurk;\n', ft: FT, v: V, renk: RENK, u: this.u }, { alphaToCoverage: msaa });
  }
  mesh(ad) {
    let g = this.l.get(ad); if (!g) { const a = modelGeo(ad); g = new THREE.InstancedBufferGeometry(); g.setIndex(a.index); for (const [k, v] of Object.entries(a.attributes)) g.setAttribute(k, v); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from({ length: this.n + 1 }, (_, i) => i / this.n), 1)); g.instanceCount = 1; a.computeBoundingSphere(); g.boundingSphere = a.boundingSphere.clone(); g.userData.kalici = true; this.l.set(ad, g); }
    return new THREE.Mesh(g, this.mal);
  }
  /** Kameraya uzaklığa göre kıl boyu; uzakta katmanlar hiç çizilmez */
  uzaklik(u) { const k = Math.max(0, Math.min(1, (6.5 - u) / 2.5)); this.u.uKurk.value = k; for (const g of this.l.values()) g.instanceCount = k > 0 ? this.n + 1 : 1; }
}
