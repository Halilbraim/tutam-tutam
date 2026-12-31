// Her sezonun kendi kuralı. Sonbahar: rüzgârla gezen yaprak yığınları toplanır. Gece: bir projektör sahayı tarar, ışığında kesilen çim fazla eder. Kış: açılan çizgiler karla örtülür, üstünden geçince temizlenir.
// Hiçbiri zorunlu değildir. Süreli görevleri `gorev()` verir, sayacı gorev.js'deki `yaris` tutar. Çimin görünüşüne dokunmaz.
import * as THREE from 'three';
import { t } from './dil.js';
import { tuval } from './yap.js';
import { SAHA, EN, BOY, H, K1X, K1Z, K2X, K2Z, KAT } from './saha.js';
import { tutamHizi } from './desen.js';
import { deger, aletBilgi } from './ekonomi.js';

const rnd = (a, b) => a + Math.random() * (b - a), YIGIN = 12, PARCA_BOY = 1.5;
export const ISIK_PAY = 1.5, ISIK_R = 7;
/** Bir kez, o sezon ilk oynanırken gösterilir */
const HABER = {
  aksam: () => [t('Sonbahar yaprakları'), t('Yaprak yığınlarının içinden geç, her yığın para eder.')],
  gece: () => [t('Projektör sahayı tarıyor'), t('Işığın altında kestiğin çim yarı yarıya fazla eder.')],
  kis: () => [t('Çizgiler kar altında'), t('Biçtiğin yerlerde çizgilerin üstünden geç, kar açıldıkça para kazan.')],
};
const RENK = ['#c8641c', '#a83a16', '#d99a2b', '#8a4a1e', '#b9791f'];

/** Çınar yaprağı: beş loplu, damarlı */
const yaprakDoku = () => tuval(128, 128, c => {
  const uc = [[64, 6], [76, 34], [104, 22], [98, 50], [124, 64], [92, 74], [96, 100], [72, 90], [66, 96]], yol = [...uc, [64, 124], ...uc.slice(1).reverse().map(([x, y]) => [128 - x, y])]; c.beginPath(); yol.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = '#e8e8e8'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#9a9a9a'; c.stroke();
  c.strokeStyle = '#8a8a8a'; c.lineCap = 'round'; for (const [x, y, k] of [[64, 14, 3], [102, 26, 2.4], [26, 26, 2.4], [118, 64, 2.2], [10, 64, 2.2]]) { c.lineWidth = k; c.beginPath(); c.moveTo(64, 92); c.lineTo(x, y); c.stroke(); } c.lineWidth = 4; c.beginPath(); c.moveTo(64, 90); c.lineTo(64, 125); c.stroke();
});
/** Yığın: toprak renginde bir kubbenin üstüne her yöne serpilmiş yapraklar */
function yiginGeo(n) {
  const P = [], C = [], U = [], c = new THREE.Color(), v = new THREE.Vector3(), e = new THREE.Euler(), m = new THREE.Vector3(), ucgen = (l, r) => { for (const [x, y, z, a, b] of l) { P.push(x, Math.max(0.004, y), z); C.push(r.r, r.g, r.b); U.push(a, b); } };
  const tepe = (a, u) => [Math.cos(a) * u * 0.55, 0.215 * (1 - u * u) - 0.02, Math.sin(a) * u * 0.55, 0.5, 0.45]; c.set('#5a2f14'); for (let k = 0; k < 3; k++) for (let q = 0; q < 14; q++) { const a = q / 14 * 6.2832, b = (q + 1) / 14 * 6.2832, x = k / 3, y = (k + 1) / 3; ucgen([tepe(a, x), tepe(b, y), tepe(a, y), tepe(a, x), tepe(b, x), tepe(b, y)], c); }
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, u = Math.sqrt((i + 0.5) / n) * 1.12, r = 0.6 * u + rnd(-0.03, 0.03), b = rnd(0.045, 0.078); m.set(Math.cos(a) * r, Math.max(0, 0.225 * (1 - u * u)) + rnd(0.008, 0.035), Math.sin(a) * r); e.set(rnd(-0.55, 0.55) + Math.sin(a) * u * 0.55, rnd(0, 6.28), rnd(-0.55, 0.55) - Math.cos(a) * u * 0.55); c.set(RENK[Math.floor(rnd(0, 5))]).multiplyScalar(rnd(0.75, 1.2));
    const kv = rnd(0.1, 0.4), l = [[-1, -1], [0, -1], [0, 1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => { v.set(x * b, Math.abs(x) * kv * b, z * b).applyEuler(e).add(m); return [v.x, v.y, v.z, (x + 1) / 2, (1 - z) / 2]; }); ucgen([l[0], l[2], l[1], l[0], l[3], l[2], l[1], l[2], l[5], l[1], l[5], l[4]], c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
/** Çizginin üstündeki kar: kenarları yumuşak, engebeli alçak bir sırt */
function karGeo() {
  const N = 12, M = 6, P = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M * 2 - 1, uc = Math.min(1, Math.min(u, 1 - u) * 7), en = 0.17 * (0.75 + 0.25 * uc) * (1 + 0.13 * Math.sin(i * 2.3 + (v > 0 ? 1 : 0) * 2)); P.push((u - 0.5) * (PARCA_BOY + 0.12), 0.052 * Math.sqrt(uc) * (1 - v * v) * (1 + 0.22 * Math.sin(i * 1.7)) + 0.004, v * en); if (i < N && j < M) { const a = i * (M + 1) + j; I.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Saha çizgileri, 1,5 metrelik parçalar hâlinde: [x, z, açı] */
export function cizgiler() {
  const l = [], duz = (a, b, c, d) => { const L = Math.hypot(c - a, d - b), n = Math.round(L / PARCA_BOY); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; l.push([a + (c - a) * u, b + (d - b) * u, -Math.atan2(d - b, c - a)]); } }, { x, z } = SAHA;
  for (const s of [-1, 1]) { duz(-x, s * z, x, s * z); duz(s * x, -z, s * x, z); for (const [e, b] of [[SAHA.cezaX, SAHA.cezaZ], [SAHA.altiX, SAHA.altiZ]]) { duz(s * (x - e), -b, s * (x - e), b); for (const q of [-1, 1]) duz(s * (x - e), q * b, s * x, q * b); } }
  duz(0, -z, 0, z); const n = Math.round(2 * Math.PI * SAHA.yuvarlak / PARCA_BOY); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; l.push([Math.cos(a) * SAHA.yuvarlak, Math.sin(a) * SAHA.yuvarlak, -a - Math.PI / 2]); } return l;
}

export class Mevsim {
  constructor(G) {
    this.G = G; this.t = 0; this.o = new THREE.Object3D(); this.sifir = new THREE.Matrix4().makeScale(0, 0, 0); this.birik = 0; this.ruzgar = rnd(0, 6.28);
    const cok = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.receiveShadow = true; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) q.setMatrixAt(i, this.sifir); q.visible = false; G.sahne.add(q); return q; };
    this.yapM = cok(yiginGeo(G.tel ? 110 : 260), new THREE.MeshLambertMaterial({ map: yaprakDoku(), alphaTest: 0.5, vertexColors: true, side: THREE.DoubleSide }), YIGIN); this.yigin = Array.from({ length: YIGIN }, () => ({ x: 0, z: 0, b: 0, t: rnd(0, 6), var: false, a: rnd(0, 6.28), s: rnd(0.85, 1.25) }));
    this.cizgi = cizgiler(); this.karM = cok(karGeo(), new THREE.MeshLambertMaterial({ color: 0xf2f7ff }), this.cizgi.length); this.kar = new Uint8Array(this.cizgi.length).fill(1); this.acik = new Uint8Array(this.cizgi.length); this.boy = new Float32Array(this.cizgi.length);
    // Huzme: çatıya doğru daralan ışık konisi. Yandan bakılan kenarı ve tepesi söner, keskin bir kesik görünmez
    this.isik = new THREE.Group(); this.huzme = new THREE.Mesh(new THREE.CylinderGeometry(ISIK_R * 0.3, ISIK_R, 26, 64, 1, true).translate(0, 13, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uGuc: { value: 0 } },
      vertexShader: 'varying vec3 vN, vB; varying float vY; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vB = -q.xyz; vY = position.y / 26.; gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform float uGuc; varying vec3 vN, vB; varying float vY; void main() { float k = abs(dot(normalize(vN), normalize(vB))), a = uGuc * smoothstep(.02, .75, k) * pow(1. - vY, 1.6) * smoothstep(.4, 3., length(vB)); gl_FragColor = vec4(vec3(1., .93, .76) * a, a); }' }));
    this.halka = new THREE.Mesh(new THREE.RingGeometry(ISIK_R - 0.07, ISIK_R + 0.04, 72).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: 0xfff0c8 })); this.huzme.renderOrder = this.halka.renderOrder = 5; this.isik.add(this.huzme, this.halka); this.isik.visible = false; G.sahne.add(this.isik); this.is = { x: 0, z: 0, t: 0, b: 0 };
  }
  get ad() { return this.G.stad.ad; }
  /** Dünya kurulunca */
  kur() { this.haberT = 9; this.birik = 0; for (const y of this.yigin) { y.var = false; y.b = 0; y.t = rnd(0, 8); } this.kar.fill(1); this.boy.fill(0); for (let i = 0; i < this.cizgi.length; i++) this.karM.setMatrixAt(i, this.sifir); this.karM.instanceMatrix.needsUpdate = true; this.is.t = 0; this.is.b = 0; this.is.var = false; }
  /** Oyuncunun (makinede bıçağın da) değdiği yer mi */
  degdi(x, z, r) { const { G } = this, o = G.oyuncu, a = G.alet; if (Math.hypot(x - o.x, z - o.z) < r) return true; if (!a.makine) return false; const [fx, fz] = o.govdeIleri; return Math.hypot(x - o.x - fx * a.a.on, z - o.z - fz * a.a.on) < Math.max(r, (aletBilgi(G.D.alet).g || 0) * deger(G.D, 'genislik') + 0.4); }
  kazan(n) { const { G } = this, p = G.gorev.deger(tutamHizi(G.D) * n); G.D.para += p; G.D.ist.kazanc += p; this.birik += p; this.birikT = 0.7; G.kirli = true; }
  /** Bu noktadaki çimin boyu (0-1); yaprak uzun çimin üstünde durur */
  cimBoy(x, z) { const a = Math.floor((x + EN / 2) / (H * 3)), b = Math.floor((z + BOY / 2) / (H * 3)); return a < 0 || b < 0 || a >= K1X || b >= K1Z ? 0 : this.G.saha.m1[b * K1X + a] / (9 * KAT); }

  // ---- Sonbahar
  yer(uz) { const { G } = this, o = G.oyuncu, S = G.saha; let son = null; for (let i = 0; i < 60; i++) { const a = rnd(0, 6.28), u = rnd(5, uz), x = o.x + Math.cos(a) * u, z = o.z + Math.sin(a) * u; if (Math.abs(x) > 56 || Math.abs(z) > 34.5 || this.yigin.some(y => y.var && Math.hypot(y.x - x, y.z - z) < 2.5)) continue; son = [x, z]; if (S.acik(x, z)) return son; } return G.alet.makine ? null : son; } // makine uzun çimde ağır gider: ona yalnız biçilmiş yere yığın konur
  yaprak(d) {
    const { G, o } = this, w = G.gorev.yaris?.tur === 'yaprak', hiz = (w ? 0.55 : 0.12) * (0.6 + 0.4 * Math.sin(this.t * 0.7)), D = G.D; this.ruzgar += Math.sin(this.t * 0.13) * 0.1 * d; const rx = Math.cos(this.ruzgar), rz = Math.sin(this.ruzgar), oyun = G.kip === 'oyun';
    this.yigin.forEach((y, i) => {
      if (!y.var) { if (oyun && !w && !D.bitti && i < 8 && (y.t -= d) <= 0) { const q = this.yer(26); if (q) Object.assign(y, { x: q[0], z: q[1], var: true }); else y.t = 5; } }
      else {
        y.x += rx * hiz * d; y.z += rz * hiz * d; if (Math.abs(y.x) > 57) y.x = Math.sign(y.x) * 57; if (Math.abs(y.z) > 35.4) y.z = Math.sign(y.z) * 35.4; y.a += hiz * 0.5 * d;
        if (oyun && this.degdi(y.x, y.z, 1.15)) { y.var = false; y.t = rnd(25, 50); this.kazan(2); this.savur(y); G.ses.vur(); G.gorev.ilerle('yaprak'); }
        else if (!w && Math.hypot(y.x - G.oyuncu.x, y.z - G.oyuncu.z) > 42) { y.var = false; y.t = rnd(1, 6); }
      }
      y.b += ((y.var ? 1 : 0) - y.b) * Math.min(1, d * (y.var ? 3 : 14)); if (y.b < 0.01) { this.yapM.setMatrixAt(i, this.sifir); return; }
      o.position.set(y.x, 0.36 * this.cimBoy(y.x, y.z), y.z); o.rotation.set(0, y.a, 0); o.scale.setScalar(y.b * y.s); o.updateMatrix(); this.yapM.setMatrixAt(i, o.matrix);
    }); this.yapM.instanceMatrix.needsUpdate = true;
    if ((this.ucT = (this.ucT || 0) - d) <= 0) { this.ucT = w ? 0.12 : 0.4; const p = G.oyuncu, u = rnd(2, 11), a = this.ruzgar + Math.PI + rnd(-1.3, 1.3), v = w ? 3.4 : 1.8; this.tek(p.x + Math.cos(a) * u, rnd(1.4, 4.2), p.z + Math.sin(a) * u, rx * v, -0.15, rz * v, 4.5, 0.55); }
  }
  tek(x, y, z, vx, vy, vz, omur, g) { const L = this.G.stad.hal.x > 0.5 ? 0.45 : 0.9; this.G.efekt._ver(x, y, z, vx, vy, vz, omur, rnd(0.07, 0.11), 0.07, (this.c ||= new THREE.Color()).set(RENK[Math.floor(rnd(0, 5))]).multiplyScalar(L), 0, g, 0.12); }
  savur(y) { for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(0.4, 2); this.tek(y.x + Math.cos(a) * 0.3, rnd(0.1, 0.4), y.z + Math.sin(a) * 0.3, Math.cos(a) * v, rnd(1.4, 3), Math.sin(a) * v, rnd(1.2, 2.2), 3.4); } }

  // ---- Gece
  /** Dairenin içinde kalan çimin payı */
  doluluk(x, z) { const S = this.G.saha, O = H * 9; let m = 0, n = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const u = a / 4 * ISIK_R, v = b / 4 * ISIK_R; if (u * u + v * v > ISIK_R * ISIK_R) continue; const i = Math.floor((x + u + EN / 2) / O), j = Math.floor((z + v + BOY / 2) / O); n++; if (i >= 0 && j >= 0 && i < K2X && j < K2Z) m += S.m2[j * K2X + i] / (81 * KAT); } return m / n; }
  isikSec() { const { G } = this, o = G.oyuncu; let iyi = null; for (let i = 0; i < 70; i++) { const a = rnd(0, 6.28), u = rnd(9, i < 40 ? 28 : 80), x = Math.max(-51, Math.min(51, o.x + Math.cos(a) * u)), z = Math.max(-29.5, Math.min(29.5, o.z + Math.sin(a) * u)), d = this.doluluk(x, z); if (!iyi || d > iyi.d + 0.02) iyi = { x, z, d }; if (d > 0.93) break; } return iyi?.d > 0.12 ? iyi : null; }
  isikTa(x, z) { const q = this.is; return this.ad === 'gece' && q.var && Math.hypot(x - q.x, z - q.z) < ISIK_R; }
  carpan(x, z) { return this.isikTa(x, z) ? ISIK_PAY : 1; }
  projektor(d) {
    const { G } = this, q = this.is, w = G.gorev.yaris?.tur === 'isik'; if ((q.bak = (q.bak || 0) - d) <= 0) { q.bak = 1; if (q.var && ((this.doluluk(q.x, q.z) < 0.25 && G.saha.oran < 0.97) || (!w && q.t <= 0) || G.D.bitti)) q.var = false; }
    q.t -= d; q.b += ((q.var ? 1 : 0) - q.b) * Math.min(1, d * 2.5); if (!q.var && q.b < 0.03 && !G.D.bitti && (q.ara = (q.ara || 0) - d) <= 0) { const y = this.isikSec(); q.ara = 4; if (y) Object.assign(q, { x: y.x, z: y.z, t: 240, var: true }); }
    this.isik.visible = q.b > 0.02; if (!this.isik.visible) return; this.isik.position.set(q.x, 0, q.z); const n = q.b * (0.94 + 0.06 * Math.sin(this.t * 1.7)); this.huzme.material.uniforms.uGuc.value = 0.6 * n * (0.05 + 0.95 * Math.max(0, Math.min(1, (Math.hypot(G.kam.position.x - q.x, G.kam.position.z - q.z) - ISIK_R) / 6))) /* içindeyken sahayı beyazlatmasın */; this.halka.material.opacity = 0.75 * n;
  }

  // ---- Kış
  karla(d) {
    const { G, o } = this, S = G.saha, yag = G.canli.yag, bitti = G.D.bitti; if (yag > 0.6 && !this.yagdi) { this.yagdi = true; for (let i = 0; i < this.kar.length; i++) if (Math.random() < 0.7) this.kar[i] = 1; } else if (yag < 0.2) this.yagdi = false;
    if ((this.karT = (this.karT || 0) - d) <= 0) { this.karT = 0.3; this.cizgi.forEach(([x, z, a], i) => { const c = Math.cos(a) * 0.5, s = -Math.sin(a) * 0.5; this.acik[i] = +(S.acik(x, z) && S.acik(x + c, z + s) && S.acik(x - c, z - s)); }); }
    let degisti = false; const oyun = G.kip === 'oyun'; for (let i = 0; i < this.cizgi.length; i++) {
      const [x, z, a] = this.cizgi[i], var_ = this.kar[i] && this.acik[i] && !bitti; if (var_ && oyun && this.boy[i] > 0.6 && this.degdi(x, z, 0.95)) { this.kar[i] = 0; this.kazan(0.5); this.karPuf(x, z); G.gorev.ilerle('kar'); }
      const h = this.kar[i] && this.acik[i] && !bitti ? 1 : 0, f = h - this.boy[i]; if (!f) continue; degisti = true; this.boy[i] = Math.abs(f) < 0.02 ? h : this.boy[i] + f * Math.min(1, d * (h ? 0.9 : 16)); const b = this.boy[i]; if (b < 0.03) { this.karM.setMatrixAt(i, this.sifir); continue; } o.position.set(x, 0, z); o.rotation.set(0, a, 0); o.scale.set(1, b, 0.4 + 0.6 * b); o.updateMatrix(); this.karM.setMatrixAt(i, o.matrix);
    } if (degisti) this.karM.instanceMatrix.needsUpdate = true;
  }
  karPuf(x, z) { const L = this.G.stad.hal.x > 0.5 ? 0.6 : 1; (this.c ||= new THREE.Color()).setRGB(0.93 * L, 0.97 * L, 1.02 * L); for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), v = rnd(0.3, 1.5); this.G.efekt._ver(x + rnd(-0.6, 0.6), 0.08, z + rnd(-0.6, 0.6), Math.cos(a) * v, rnd(0.8, 2.1), Math.sin(a) * v, rnd(0.5, 0.9), rnd(0.03, 0.07), 0.04, this.c, 0, 7); } if (this.t - (this.ses || 0) > 0.22) { this.ses = this.t; this.G.ses.tik(0.1); } }

  // ---- Süreli görevler (gorev.js çağırır): { tur, n, sure, odul, ad, not } ya da yer yoksa null
  gorev() {
    const { G } = this, D = G.D, mk = !!G.alet.makine, h = tutamHizi(D), odul = G.gorev.deger(h * 75);
    if (this.ad === 'aksam') { const n = 10; for (const y of this.yigin) y.var = false; let k = 0; for (const y of this.yigin) { if (k === n) break; const q = this.yer(24); if (!q) break; Object.assign(y, { x: q[0], z: q[1], var: true }); k++; } if (k < n) return null; const sure = mk ? 80 : 55; return { tur: 'yaprak', n, sure, odul, ad: t('Rüzgâr çıktı!'), not: t('Yapraklar dağılmadan {} yığının içinden geç, süren {} saniye. Ödül {}', n, sure, G.para(odul)) }; }
    if (this.ad === 'gece') { if (!this.is.var || this.doluluk(this.is.x, this.is.z) < 0.5) { const y = this.isikSec(); if (!y || y.d < 0.35) return null; Object.assign(this.is, { x: y.x, z: y.z, t: 240, var: true }); } const sure = 90, ham = h * sure * (mk ? 0.7 : 0.9), b = 10 ** Math.max(0, Math.floor(Math.log10(ham)) - 1), n = Math.max(5, Math.round(ham / b) * b); if (n > G.saha.kalan * 0.2) return null; return { tur: 'isik', n, sure, odul: G.gorev.deger(n * 1.2), ad: t('Işık seni bekliyor!'), not: t('Projektörün altında {} saniyede {} tutam kes, torban dolmaz. Ödül {}', sure, G.sayi(n), G.para(G.gorev.deger(n * 1.2))) }; }
    if (this.ad === 'kis') { const o = G.oyuncu, n = 20, l = this.cizgi.map(([x, z], i) => [Math.hypot(x - o.x, z - o.z), i]).filter(([u, i]) => this.acik[i] && u < 45 && u > 3).sort((a, b) => a[0] - b[0]).slice(0, n + 10); if (l.length < n + 5) return null; for (const [, i] of l) this.kar[i] = 1; const sure = mk ? 75 : 50; return { tur: 'kar', n, sure, odul, ad: t('Çizgiler görünmüyor!'), not: t('{} saniyede {} parça çizginin üstünden geçip karını temizle. Ödül {}', sure, n, G.para(odul)) }; }
    return null;
  }
  /** Süreli görevde yön okunun göstereceği yer */
  hedef(tur) {
    const o = this.G.oyuncu; if (tur === 'isik') { const q = this.is; return q.var && Math.hypot(q.x - o.x, q.z - o.z) > ISIK_R ? { x: q.x, z: q.z, ad: t('Işık') } : null; }
    let iyi = null; const bak = (x, z) => { const u = Math.hypot(x - o.x, z - o.z); if (!iyi || u < iyi.u) iyi = { x, z, u }; }; if (tur === 'yaprak') { for (const y of this.yigin) if (y.var) bak(y.x, y.z); } else this.cizgi.forEach(([x, z], i) => { if (this.kar[i] && this.acik[i]) bak(x, z); }); return iyi && iyi.u > 2 ? { ...iyi, ad: tur === 'yaprak' ? t('Yaprak yığını') : t('Karlı çizgi') } : null;
  }

  guncelle(d) {
    const { G } = this, ad = this.ad; this.t += d; this.yapM.visible = ad === 'aksam'; this.karM.visible = ad === 'kis'; if (ad !== 'gece') this.isik.visible = false;
    if (ad === 'aksam') this.yaprak(d); else if (ad === 'gece') this.projektor(d); else if (ad === 'kis') this.karla(d); this.icinde = this.isikTa(G.oyuncu.x, G.oyuncu.z);
    if (this.birik && (this.birikT -= d) <= 0) { G.ui.ucur('+' + G.para(this.birik)); this.birik = 0; } // peş peşe toplananlar tek yazıda
    if (G.kip === 'oyun' && HABER[ad] && G.D.mevsim !== G.D.sezon && !G.D.bitti && (this.haberT -= d) <= 0) { G.D.mevsim = G.D.sezon; const [a, b] = HABER[ad](); G.ui.bildir(a, b, true, 5.5); }
  }
}
