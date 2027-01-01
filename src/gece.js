// Gecenin kuralı: güneş batınca bir projektör sahayı tarar, ışığının altında kesilen çim fazla eder. Zorunlu değildir, gün doğunca söner.
// Süreli görevini `gorev()` verir, sayacı gorev.js'deki `yaris` tutar. Çimin görünüşüne dokunmaz.
import * as THREE from 'three';
import { t } from './dil.js';
import { EN, BOY, H, K2X, K2Z, KAT } from './saha.js';
import { tutamHizi } from './desen.js';

const rnd = (a, b) => a + Math.random() * (b - a);
export const ISIK_PAY = 1.5, ISIK_R = 7;

export class Gece {
  constructor(G) {
    this.G = G; this.t = 0; this.is = { x: 0, z: 0, t: 0, b: 0, var: false }; this.icinde = false;
    // Huzme: çatıya doğru daralan ışık konisi. Yandan bakılan kenarı ve tepesi söner, keskin bir kesik görünmez
    this.isik = new THREE.Group(); this.huzme = new THREE.Mesh(new THREE.CylinderGeometry(ISIK_R * 0.3, ISIK_R, 26, 64, 1, true).translate(0, 13, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uGuc: { value: 0 } },
      vertexShader: 'varying vec3 vN, vB; varying float vY; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vB = -q.xyz; vY = position.y / 26.; gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform float uGuc; varying vec3 vN, vB; varying float vY; void main() { float k = abs(dot(normalize(vN), normalize(vB))), a = uGuc * smoothstep(.02, .75, k) * pow(1. - vY, 1.6) * smoothstep(.4, 3., length(vB)); gl_FragColor = vec4(vec3(1., .93, .76) * a, a); }' }));
    this.halka = new THREE.Mesh(new THREE.RingGeometry(ISIK_R - 0.07, ISIK_R + 0.04, 72).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: 0xfff0c8 })); this.huzme.renderOrder = this.halka.renderOrder = 5; this.isik.add(this.huzme, this.halka); this.isik.visible = false; G.sahne.add(this.isik);
  }
  /** Karanlık tam çöktü mü */
  get oldu() { return this.G.stad.hal.x > 0.85; }
  /** Dünya kurulunca */
  kur() { this.haberT = 9; Object.assign(this.is, { t: 0, b: 0, ara: 0, var: false }); this.isik.visible = false; }
  /** Dairenin içinde kalan çimin payı */
  doluluk(x, z) { const S = this.G.saha, O = H * 9; let m = 0, n = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const u = a / 4 * ISIK_R, v = b / 4 * ISIK_R; if (u * u + v * v > ISIK_R * ISIK_R) continue; const i = Math.floor((x + u + EN / 2) / O), j = Math.floor((z + v + BOY / 2) / O); n++; if (i >= 0 && j >= 0 && i < K2X && j < K2Z) m += S.m2[j * K2X + i] / (81 * KAT); } return m / n; }
  sec() { const o = this.G.oyuncu; let iyi = null; for (let i = 0; i < 70; i++) { const a = rnd(0, 6.28), u = rnd(9, i < 40 ? 28 : 80), x = Math.max(-51, Math.min(51, o.x + Math.cos(a) * u)), z = Math.max(-29.5, Math.min(29.5, o.z + Math.sin(a) * u)), d = this.doluluk(x, z); if (!iyi || d > iyi.d + 0.02) iyi = { x, z, d }; if (d > 0.93) break; } return iyi?.d > 0.12 ? iyi : null; }
  isikta(x, z) { const q = this.is; return q.var && Math.hypot(x - q.x, z - q.z) < ISIK_R; }
  carpan(x, z) { return this.isikta(x, z) ? ISIK_PAY : 1; }

  /** Süreli görev (gorev.js çağırır): { tur, n, sure, odul, ad, not } ya da yer yoksa null */
  gorev() {
    const { G } = this, q = this.is; if (!this.oldu || G.D.bitti) return null; if (!q.var || this.doluluk(q.x, q.z) < 0.5) { const y = this.sec(); if (!y || y.d < 0.35) return null; Object.assign(q, { x: y.x, z: y.z, t: 240, var: true }); }
    const sure = 90, ham = tutamHizi(G.D) * sure * (G.alet.makine ? 0.7 : 0.9), b = 10 ** Math.max(0, Math.floor(Math.log10(ham)) - 1), n = Math.max(5, Math.round(ham / b) * b); if (n > G.saha.kalan * 0.2) return null; const odul = G.gorev.deger(n * 1.2);
    return { tur: 'isik', n, sure, odul, ad: t('Işık seni bekliyor!'), not: t('Projektörün altında {} saniyede {} tutam kes, torban dolmaz. Ödül {}', sure, G.sayi(n), G.para(odul)) };
  }
  /** Görevde yön okunun göstereceği yer */
  hedef() { const o = this.G.oyuncu, q = this.is; return q.var && Math.hypot(q.x - o.x, q.z - o.z) > ISIK_R ? { x: q.x, z: q.z, ad: t('Işık') } : null; }

  guncelle(d) {
    const { G } = this, q = this.is, w = G.gorev.yaris?.tur === 'isik', ol = this.oldu && !G.D.bitti; this.t += d;
    if ((q.bak = (q.bak || 0) - d) <= 0) { q.bak = 1; if (q.var && ((this.doluluk(q.x, q.z) < 0.25 && G.saha.oran < 0.97) || (!w && (q.t <= 0 || !ol)))) q.var = false; }
    q.t -= d; q.b += ((q.var ? 1 : 0) - q.b) * Math.min(1, d * 2.5); if (!q.var && q.b < 0.03 && ol && (q.ara = (q.ara || 0) - d) <= 0) { const y = this.sec(); q.ara = 4; if (y) Object.assign(q, { x: y.x, z: y.z, t: 240, var: true }); }
    this.icinde = this.isikta(G.oyuncu.x, G.oyuncu.z); this.isik.visible = q.b > 0.02;
    if (this.isik.visible) { this.isik.position.set(q.x, 0, q.z); const n = q.b * (0.94 + 0.06 * Math.sin(this.t * 1.7)); this.huzme.material.uniforms.uGuc.value = 0.6 * n * (0.05 + 0.95 * Math.max(0, Math.min(1, (Math.hypot(G.kam.position.x - q.x, G.kam.position.z - q.z) - ISIK_R) / 6))) /* içindeyken sahayı beyazlatmasın */; this.halka.material.opacity = 0.75 * n; }
    if (G.kip === 'oyun' && q.var && !G.D.gece && (this.haberT -= d) <= 0) { G.D.gece = 1; G.ui.bildir(t('Projektör sahayı tarıyor'), t('Işığın altında kestiğin çim yarı yarıya fazla eder.'), true, 5.5); } // ilk gece bir kez
  }
}
