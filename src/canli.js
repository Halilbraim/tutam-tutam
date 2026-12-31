import { t as cev } from './dil.js';
// Stadyumun canlılığı: günün akışı, yağmur ve kar, saksağanlar, kedi, kelebekler, fıskiyeler. Seyirci yoktur.
import * as THREE from 'three';
import { ortak, ORTAK_KOD } from './cim.js';
import { gunAni, itele, ENGEL } from './stadyum.js';
import { modelGeo, modelMalzeme, modelCok, cokLod, hizla, MAFSAL } from './model.js';
import { Kurk } from './kurk.js';
import { Bacak, YURU, KOS } from './yuru.js';
// Kedinin eklemleri (ileri, yukarı): blender/canli.py K_ON ve K_AR ile aynı
const KEDI_ON = [[0.130, 0.225], [0.098, 0.150], [0.112, 0.034], [0.126, 0]], KEDI_AR = [[-0.135, 0.235], [-0.092, 0.158], [-0.172, 0.082], [-0.150, 0]];
import { ALETLER } from './ekonomi.js';
import { tuval } from './yap.js';

const PI = Math.PI, sar = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a), yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const SON = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`, KISA_F = `precision highp float; in vec4 vRenk; in vec2 vD; out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
void main() { float a = vRenk.a * (1. - smoothstep(.25, 1., abs(vD.x) * 2.)) * smoothstep(0., .35, vD.y) * (1. - smoothstep(.6, 1., vD.y)); if (a < .004) discard; gl_FragColor = vec4(vRenk.rgb, a);${SON}`;
/** Damlalar için tek dörtgen, çok örnek. Hepsinin yeri köşe gölgelendiricisinde zamandan hesaplanır, işlemciye yük binmez. */
function damla(n, kod, uniforms, renderOrder) {
  const g = new THREE.InstancedBufferGeometry(), r = new Float32Array(n * 4); for (let i = 0; i < r.length; i++) r[i] = Math.random();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iR', new THREE.InstancedBufferAttribute(r, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...ortak, ...uniforms }, vertexShader: `${ORTAK_KOD} in vec4 iR; out vec4 vRenk; out vec2 vD; ${kod}`, fragmentShader: KISA_F })); m.frustumCulled = false; m.visible = false; m.renderOrder = renderOrder; return m;
}
const YAGIS_V = `uniform float uYag, uTane; void main() { vD = position.xy;
  vec3 B = vec3(26., 14., 26.), v = mix(vec3(1.2, -9.8, .6), vec3(.55, -1.25, .25), uTane) * (.85 + .3 * iR.w); vec3 p = iR.xyz * B + v * uZaman; p.xz += uTane * vec2(sin(uZaman * 1.1 + iR.w * 40.), cos(uZaman * .9 + iR.x * 40.)) * .35;
  p = mod(p - uGoz, B) - B * .5 + uGoz; float u = distance(p, uGoz), a = step(iR.w, uYag) * smoothstep(.5, 1.6, u) * (1. - smoothstep(9., 13., u)) * step(yuvKutu(p.xz, vec2(73.5, 51.5), 25.5), 0.) * step(0., p.y);
  vec3 d = normalize(mix(v, vec3(0., 1., 0.), uTane)), y = normalize(cross(d, p - uGoz)); float boy = mix(.55, .030, uTane); p += y * position.x * mix(.007 + u * .0014, .030, uTane) + d * position.y * boy;
  vRenk = vec4((uOrtam * 1.15 + uGunesRenk * .25) * mix(1., 1.35, uTane), a * mix(.55, .95, uTane)); gl_Position = a > 0. ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.); }`;
// Fıskiye: damla, atıldığı andaki başlık açısıyla uçar; su perdesi böylece kendiliğinden kıvrılır
const SU_V = `uniform float uAc, uYan; void main() { vD = position.xy;
  float n = floor(iR.x * 4.), yas = fract(uZaman * .62 + iR.y) * 1.62, te = uZaman - yas; vec2 o = vec2(-39. + n * 26., 36.95) * vec2(1., uYan);
  float ko = floor(iR.z * 5.) < 1. ? .55 : 1., a = sin(te * .55 + n * 1.9) * 1.25 - uYan * 1.5708 + (iR.z - .5) * .07 * (1. + yas), hiz = 14.6 * ko * (.93 + .10 * iR.w), yk = .56 - .10 * fract(iR.w * 7.); float s = (1. - exp(-yas * .32)) / .32;
  vec3 v0 = vec3(cos(a) * cos(yk), sin(yk), sin(a) * cos(yk)) * hiz, p = vec3(o.x, .16, o.y) + v0 * s - vec3(0., 4.9 * yas * yas * .92, 0.), v = v0 * exp(-yas * .32) - vec3(0., 9.4 * yas, 0.);
  float u = distance(p, uGoz), ac = step(fract(iR.w * 13.), uAc) * step(0., p.y) * smoothstep(.4, 1.2, u); vec3 d = normalize(v), y = normalize(cross(d, p - uGoz)); p += y * position.x * (.010 + .016 * yas + u * .0016) + d * position.y * (.16 + .16 * yas);
  vec3 r = uOrtam * .9 + uGunesRenk * .75 * golge(p.xz); vRenk = vec4(sisle(r, u), ac * .62 * (1. - .40 * yas)); gl_Position = ac > 0. ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.); }`;
const lekeG = new THREE.CircleGeometry(1, 16).rotateX(-PI / 2), lekeM = new THREE.MeshBasicMaterial({ color: 0x0a1406, transparent: true, opacity: 0.32, depthWrite: false });
// Saksağanın siyahı bakış açısına göre yeşilden mora döner
// Yem yerken gövde kalçadan eğilir, boyun kıvrılır, bacaklar yerde kalır. Eğilme payı (0-1) örnek matrisinin boş duran köşesinde, binde bir olarak taşınır.
const YEM = `float ye = instanceMatrix[0][3] * 1000., yF = -position.z, yB = ye * 1.02 * smoothstep(.035, .125, yF) * step(.1, position.y), yG = ye * .50 * smoothstep(.085, .125, position.y);`, DON = (v, a) => `${v}.yz = vec2(${v}.y * cos(${a}) + ${v}.z * sin(${a}), ${v}.z * cos(${a}) - ${v}.y * sin(${a}));`;
const kusMal = modelMalzeme({ ad: 'kus', n: YEM + DON('objectNormal', 'yB + yG'), v: `if (ye > .001) { vec3 yP = vec3(0., .185, -.060), yK = vec3(0., .135, 0.); transformed -= yP; ${DON('transformed', 'yB')} transformed += yP - yK; ${DON('transformed', 'yG')} transformed += yK; transformed.y -= .020 * ye * smoothstep(0., .12, position.y); }
  mat4 imD = instanceMatrix; imD[0][3] = 0.;
#define instanceMatrix imD
`, f: 'float kfr = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); diffuseColor.rgb += smoothstep(.08, .2, vM.x) * mix(vec3(0., .028, .040), vec3(.018, .008, .040), smoothstep(.3, .9, kfr));' });
const KUS = 1.3, FISKIYE = [-1, 1].flatMap(s => [0, 1, 2, 3].map(n => [-39 + n * 26, -0.02, s * 36.95, 0]));

export class Canli {
  constructor(G) {
    this.G = G; const tel = G.tel, s = G.sahne; this.t = 0; this.yag = 0; this.yagIs = false; this.yagT = rnd(260, 380); this._ht = 0;
    this.yagisM = damla(tel ? 420 : 1300, YAGIS_V, { uYag: this.uYag = { value: 0 }, uTane: this.uTane = { value: 0 } }, 6); this.su = damla(tel ? 700 : 2200, SU_V, { uAc: this.uAc = { value: 0 }, uYan: this.uYan = { value: 1 } }, 4); s.add(this.yagisM, this.su); this.suT = rnd(15, 30); this.suIs = false;
    this.basliklar = modelCok('fiskiye', FISKIYE.map(([x, y, z]) => [x, y, z, z < 0 ? PI : 0, 1]), { bol: 1, golge: false }); s.add(...this.basliklar);
    // saksağanlar: iki sürü
    const N = this.kusN = tel ? 7 : 11, cok = (g, m = kusMal) => { const q = new THREE.InstancedMesh(g, m, N); q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); s.add(q); return q; };
    const sag = modelGeo('kus_kanat'), sol = new THREE.BufferGeometry(); for (const [ad, a] of Object.entries(sag.attributes)) { const b = a.clone(); if (ad === 'position' || ad === 'normal') for (let i = 0; i < b.count; i++) b.setX(i, -b.getX(i)); sol.setAttribute(ad, b); } const ix = sag.index.clone(); for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } sol.setIndex(ix);
    this.kusM = { yer: cok(modelGeo('kus_yer')), govde: cok(modelGeo('kus_govde')), sag: cok(sag), sol: cok(sol), leke: cok(lekeG, lekeM) }; for (const k of ['yer', 'govde', 'sag', 'sol']) cokLod(this.kusM[k], tel ? 4 : 8); this.suru = [0, 1].map(i => ({ i, t: rnd(8, 30), x: 0, z: 0 }));
    this.kus = Array.from({ length: N }, (_, i) => ({ i, s: this.suru[i % 5 < 3 ? 0 : 1], x: rnd(-40, 40), y: 0, z: i % 2 ? 38 : -38, yon: rnd(0, 6), egim: 0, hal: 'yer', t: rnd(0, 3), is: 'bak' })); for (const q of this.suru) { q.x = q.i ? 24 : -22; q.z = 38; } for (const b of this.kus) { b.x = b.s.x + rnd(-3, 3); b.z = b.s.z + rnd(-1, 1); }
    this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.k = new THREE.Matrix4(); this.k2 = new THREE.Matrix4(); this.sifir = new THREE.Matrix4().makeScale(0, 0, 0);
    // kelebekler: kanatları gölgelendiricide çırpar
    const kanat = tuval(256, 256, c => { c.scale(2, 2); // sağ kanat çifti: gövde sol kenarda, ön taraf üstte
      const ciz = (yol, r1) => { const p = new Path2D(yol); c.fillStyle = '#1b1310'; c.fill(p); c.save(); c.clip(p); c.translate(4, 62); c.scale(0.86, 0.86); c.translate(-4, -62); const g = c.createRadialGradient(6, 62, 4, 6, 62, 112); g.addColorStop(0, '#b9b9b9'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, r1); c.fillStyle = g; c.fill(p); c.strokeStyle = '#1b1310aa'; c.lineWidth = 2; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(4, 62); c.quadraticCurveTo(50, 62 + i * 8, 118, 62 + i * 21); c.stroke(); } c.lineWidth = 0.9; for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(62, 62 + i * 5.2); c.quadraticCurveTo(86, 62 + i * 8, 120, 62 + i * 12.5); c.stroke(); } c.beginPath(); c.ellipse(46, 62, 20, 15, 0, 0, 7); c.stroke(); for (let i = 0; i < 260; i++) { const a = Math.random() * 6.3, r = 70 + Math.random() * 50; c.fillStyle = i % 2 ? '#1b131033' : '#ffffff44'; c.fillRect(6 + Math.cos(a) * r, 62 + Math.sin(a) * r, 1.4, 0.7); } c.restore(); };
      ciz('M4 62C10 30 60 2 112 6C126 10 116 48 88 64C60 74 24 72 4 62Z', '#d8d8d8'); ciz('M4 62C34 60 78 64 92 82C100 104 76 124 56 120C34 114 14 88 4 62Z', '#e6e6e6'); c.fillStyle = '#fff'; for (const [x, y, r] of [[106, 11, 1.5], [109, 17, 2.1], [109, 25, 2.4], [105, 34, 2.2], [98, 43, 1.8], [90, 91, 1.7], [87, 98, 2.1], [80, 106, 2.2], [71, 112, 1.8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#1b1310'; for (const [x, y] of [[60, 34], [66, 95]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    });
    const kg = new THREE.BufferGeometry(), KP = [], KU = [], KI = []; for (const s of [1, -1]) { const n = KP.length / 3; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const u = i / 5, v = j / 4; KP.push(s * (0.002 + u * 0.074), 0.004 * Math.sin(u * PI) - 0.005 * u * v * v, -0.038 + v * 0.074); KU.push(u, 1 - v); if (i < 5 && j < 4) { const a = n + j * 6 + i; KI.push(a, a + 1, a + 7, a, a + 7, a + 6); } } }
    const boru = (l, ks) => { const n = KP.length / 3; l.forEach(([x, y, z, r], j) => { for (let i = 0; i < ks; i++) { const a = i / ks * 2 * PI; KP.push(x + Math.cos(a) * r, y + Math.sin(a) * r, z); KU.push(0.469, 0.734); if (j) { const p = n + (j - 1) * ks, i2 = (i + 1) % ks; KI.push(p + i, p + i2, p + ks + i2, p + i, p + ks + i2, p + ks + i); } } }); };
    boru([[0, 0, -0.0395, 0.0004], [0, 0.0005, -0.038, 0.0021], [0, 0.0005, -0.034, 0.0024], [0, 0, -0.0315, 0.0013], [0, 0, -0.028, 0.0030], [0, 0, -0.018, 0.0034], [0, 0, -0.0125, 0.0017], [0, -0.0005, -0.004, 0.0026], [0, -0.0015, 0.010, 0.0021], [0, -0.003, 0.024, 0.0005]], 7); // baş, göğüs, karın
    for (const s of [1, -1]) { boru([[s * 0.001, 0.001, -0.0398, 0.00035], [s * 0.006, 0.006, -0.050, 0.0003], [s * 0.0105, 0.008, -0.060, 0.0003], [s * 0.0115, 0.0083, -0.0625, 0.0009], [s * 0.0122, 0.0083, -0.0645, 0.0002]], 3); for (const z of [-0.027, -0.022, -0.017]) boru([[s * 0.002, -0.002, z, 0.0003], [s * 0.0038, -0.007, z + 0.001, 0.0003], [s * 0.0036, -0.013, z + 0.004, 0.0002]], 3); } // duyargalar, bacaklar
    kg.setAttribute('position', new THREE.Float32BufferAttribute(KP, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(KU, 2)); kg.setIndex(KI);
    const km = this.kelMal = new THREE.MeshBasicMaterial({ map: kanat, alphaTest: 0.5, side: THREE.DoubleSide }); km.onBeforeCompile = q => { q.uniforms.uZaman = ortak.uZaman; q.vertexShader = 'uniform float uZaman;\n' + q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; float kx = max(abs(position.x) - .0036, 0.) * step(-.0385, position.z) * step(.02, distance(uv, vec2(.469, .734))), ca = sin(uZaman * 19. - kx * 14. + float(gl_InstanceID) * 2.1) * .95 + .35; transformed.x -= sign(position.x) * kx * (1. - cos(ca)); transformed.y += kx * sin(ca);'); };
    const K = this.kelN = tel ? 5 : 9; this.kelM = new THREE.InstancedMesh(kg, km, K); this.kelM.frustumCulled = false; s.add(this.kelM); hizla(this.kelM); const renk = ['#ff9a2a', '#fffaf0', '#ffe04a', '#7fb4ff', '#ff6a35']; this.kel = Array.from({ length: K }, (_, i) => { this.kelM.setColorAt(i, new THREE.Color(renk[i % 5])); return { x: 0, y: 0.6, z: 0, ax: 99, az: 99, f: i * 1.7, t: 0 }; });
    this.kediKur(); this.golgeli = [this.kusM.yer, this.kusM.govde, this.kusM.sag, this.kusM.sol, this.kedi.g, this.kelM, ...this.basliklar];
  }

  // ---- Gün ve hava
  /** Elle yağdırır (sn saniye); vaktinde kendiliğinden de yağar */
  yagdir(sn) { this.yagIs = true; this.yagT = sn; }
  hava(d) {
    const { G } = this, st = G.stad, kis = st.ad === 'kis'; this.yagT -= d; if (this.yagT <= 0) { this.yagIs = !this.yagIs; this.yagT = this.yagIs ? rnd(65, 100) : rnd(420, 760); }
    this.yag = Math.max(0, Math.min(1, this.yag + (this.yagIs ? d / 9 : -d / 12))); this.uTane.value = kis ? 1 : 0; this.uYag.value = Math.max(0, this.yag * 1.35 - 0.35); this.yagisM.visible = this.uYag.value > 0; ortak.uIslak.value = kis ? 0 : Math.max(this.yag, ortak.uIslak.value - d / 70);
    st.sure = G.D.ist.sezonSure; if ((this._ht -= d) > 0) return; this._ht = 0.2; const h = gunAni(st.sure, st.ad), y = this.yag * (kis ? 0.55 : 0.9); if (Math.abs(h.x - st.hal.x) > 4e-4 || Math.abs(y - st.yag) > 0.004) { st.hal = h; st.yag = y; st.isikla(); }
  }
  /** Dükkândaki resim için: alınmamış fıskiyeler de görünür. Dönen işlev eski hâle getirir. */
  poz() { const l = this.basliklar, v = l.map(m => m.visible); for (const m of l) m.visible = true; return () => l.forEach((m, i) => { m.visible = v[i]; }); }
  fiskiye(d) {
    const st = this.G.stad, var_ = st.yapi.fiskiye !== false, ol = var_ && st.ad !== 'kis' && this.yag < 0.1; for (const m of this.basliklar) m.visible = var_;
    this.suT -= d; if (!ol) { this.suIs = false; if (this.suT < 5) this.suT = 5; } else if (this.suT <= 0) { this.suIs = !this.suIs; if (this.suIs) this.uYan.value *= -1; this.suT = this.suIs ? 30 : rnd(50, 80); }
    this.uAc.value = Math.max(0, Math.min(1, this.uAc.value + (this.suIs ? d / 2 : -d / 1.5))); this.su.visible = this.uAc.value > 0;
  }

  // ---- Saksağanlar
  /** Konacak yer: biçilmiş, oyuncudan uzak. Biçilmiş yer yoksa saha kenarı. */
  konak() {
    const { G } = this, o = G.oyuncu, S = G.saha; for (let i = 0; i < 40; i++) { const a = o.yon + rnd(-1.1, 1.1) * (i < 20 ? 1 : 3), u = rnd(13, 36), x = o.x - Math.sin(a) * u, z = o.z - Math.cos(a) * u; if (Math.abs(x) < 55 && Math.abs(z) < 34 && S.acik(x, z) && S.acik(x + 1, z + 0.6) && S.acik(x - 0.9, z - 0.8)) return [x, z]; }
    for (let i = 0; i < 20; i++) { const x = rnd(-46, 46), z = (Math.random() < 0.5 ? -1 : 1) * 37.6; if (Math.hypot(x - o.x, z - o.z) > 15) return [x, z]; } return [40, 37.6];
  }
  kaldir(q, telas) { [q.x, q.z] = this.konak(); q.t = rnd(25, 60); for (const b of this.kus) if (b.s === q && b.hal === 'yer') { b.hal = 'bekle'; b.t = rnd(0, telas ? 0.4 : 1.6); } }
  uc(b) {
    const S = this.G.saha, q = b.s; let x = q.x, z = q.z; for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), r = rnd(0.6, 3.4), k = q.x + Math.cos(a) * r, l = q.z + Math.sin(a) * r * 0.8; if (Math.abs(l) > 40 || !S.acik(k, l)) continue; x = k; z = l; break; }
    const u = Math.hypot(x - b.x, z - b.z); Object.assign(b, { hal: 'uc', t: 0, T: u / 8.5 + 1, a: [b.x, b.z], h: [x, z], tepe: 1.6 + Math.min(8, u * 0.17) + rnd(0, 1.4), kay: rnd(-1, 1) * u * 0.16, yas: rnd(0, 6) });
  }
  kuslar(d) {
    const { G, o, kusM: M } = this, p = G.oyuncu, makine = ['arac', 'makine'].includes(ALETLER[G.D.alet].tur), kork = G.kip === 'oyun' ? makine ? 9 : p.hiz > 4 ? 7.5 : p.hiz > 0.5 ? 5.5 : 3.2 : 0;
    for (const q of this.suru) { q.t -= d; if (q.t <= 0) this.kaldir(q, false); }
    for (const b of this.kus) {
      if (b.hal === 'yer' && Math.hypot(b.x - p.x, b.z - p.z) < kork) this.kaldir(b.s, true);
      if (b.hal === 'bekle' && (b.t -= d) <= 0) this.uc(b);
      if (b.hal === 'uc') {
        b.t += d; const t = Math.min(1, b.t / b.T), e = yum(t) * 0.55 + t * 0.45, [ax, az] = b.a, [hx, hz] = b.h, L = Math.hypot(hx - ax, hz - az) || 1, y = Math.sin(PI * e) * b.kay, nx = ax + (hx - ax) * e - (hz - az) / L * y, nz = az + (hz - az) * e + (hx - ax) / L * y, ny = b.tepe * Math.sin(PI * Math.pow(t, 0.8)) ** 0.9;
        const f = sar(Math.atan2(b.x - nx, b.z - nz) - b.yon); if (d) { b.yon += f * Math.min(1, d * 9); b.yat = (b.yat || 0) + (Math.max(-0.7, Math.min(0.7, f * 2.2)) - (b.yat || 0)) * Math.min(1, d * 5); b.egim = Math.max(-0.6, Math.min(0.9, (ny - b.y) / d * 0.10 + yum((t - 0.86) / 0.12) * 0.7)); }
        b.x = nx; b.y = Math.max(0, ny); b.z = nz; if (t >= 1) { b.hal = 'yer'; b.y = 0; b.egim = 0; b.t = rnd(0.2, 1); b.is = 'bak'; b.yem = 0; }
        const cirp = b.t * 21 + b.yas, guc = 0.35 + 0.65 * (Math.sin(b.t * 1.7 + b.yas) > -0.2 || t < 0.2 || t > 0.8 ? 1 : 0.1); b.cg = (b.cg ?? 1) + (guc - (b.cg ?? 1)) * Math.min(1, d * 6); const kan = Math.sin(cirp) * 0.95 * b.cg + 0.18;
        o.position.set(b.x, b.y + 0.2, b.z); o.rotation.set(b.egim, b.yon, b.yat || 0); o.scale.setScalar(KUS); o.updateMatrix(); M.govde.setMatrixAt(b.i, o.matrix); for (const [m, s] of [[M.sag, 1], [M.sol, -1]]) m.setMatrixAt(b.i, this.k.multiplyMatrices(o.matrix, this.k2.makeRotationZ(s * kan).setPosition(s * 0.032, 0.026, -0.02))); M.yer.setMatrixAt(b.i, this.sifir); M.leke.setMatrixAt(b.i, this.sifir); continue;
      }
      // yerde: sekerek yürür, yemlenir, çevreye bakar
      b.t -= d; if (b.hal === 'yer' && b.t <= 0) { const r = Math.random(); if (b.is === 'sek' || r < 0.42) { b.is = 'yem'; b.t = rnd(0.5, 1.6); } else if (r < 0.72) { b.is = 'sek'; b.t = 0.22; b.hy = b.yon + rnd(-1.2, 1.2); if (Math.hypot(b.x - b.s.x, b.z - b.s.z) > 4) b.hy = Math.atan2(b.x - b.s.x, b.z - b.s.z); } else { b.is = 'bak'; b.t = rnd(0.5, 1.8); b.hy = b.yon + rnd(-0.9, 0.9); } }
      let y = 0, eg = 0; if (b.is === 'sek') { b.yon += sar(b.hy - b.yon) * Math.min(1, d * 14); const nx = b.x - Math.sin(b.yon) * d * 1.25, nz = b.z - Math.cos(b.yon) * d * 1.25; if (G.saha.acik(nx, nz)) { b.x = nx; b.z = nz; } y = Math.sin(PI * Math.max(0, b.t) / 0.22) * 0.05; } else if (b.is === 'yem') eg = 0.72 + 0.28 * Math.max(0, Math.sin(b.t * 15)); else if (b.hy !== undefined) b.yon += sar(b.hy - b.yon) * Math.min(1, d * 7);
      b.yem = (b.yem || 0) + (eg - (b.yem || 0)) * Math.min(1, d * (eg > 0.9 ? 22 : 11)); o.position.set(b.x, y, b.z); o.rotation.set(0, b.yon, 0); o.scale.setScalar(KUS); o.updateMatrix(); o.matrix.elements[3] = b.yem / 1000; M.yer.setMatrixAt(b.i, o.matrix); o.position.y = 0.05; o.rotation.set(0, b.yon, 0); o.scale.set(0.07 * KUS, 1, 0.17 * KUS); o.updateMatrix(); M.leke.setMatrixAt(b.i, o.matrix); for (const m of [M.govde, M.sag, M.sol]) m.setMatrixAt(b.i, this.sifir);
    }
    M.leke.instanceMatrix.needsUpdate = true;
  }

  // ---- Kelebekler: uzun çimin üstünde dolanırlar, çim bitince giderler. Gece, yağmurda ve kışın yoktur.
  kelebekler(d) {
    const { G, o } = this, S = G.saha, p = G.oyuncu, ol = G.stad.ad !== 'kis' && G.stad.hal.x < 0.4 && this.yag < 0.2; this.kelK = (this.kelK || 0) + ((ol ? 1 : 0) - (this.kelK || 0)) * Math.min(1, d * 1.5); this.kelM.visible = this.kelK > 0.02; if (!this.kelM.visible) return;
    this.kel.forEach((k, i) => {
      k.t -= d; if (k.t <= 0 || Math.hypot(k.ax - p.x, k.az - p.z) > 17) { k.t = rnd(3, 8); const a = p.yon + rnd(-1.3, 1.3), u = rnd(2.5, 11), y = S.enYakin(p.x - Math.sin(a) * u, p.z - Math.cos(a) * u, 12); if (y) { k.ax = y.x; k.az = y.z; if (Math.hypot(k.x - p.x, k.z - p.z) > 22) { k.x = y.x; k.z = y.z; } } else { k.ax = p.x + 60; k.az = p.z; } }
      const t = this.t * 0.9 + k.f, hx = k.ax + Math.sin(t * 1.3) * 0.9 + Math.sin(t * 3.1) * 0.3, hz = k.az + Math.cos(t * 1.1) * 0.9 + Math.sin(t * 2.7) * 0.3, dx = hx - k.x, dz = hz - k.z, u = Math.hypot(dx, dz) || 1, v = Math.min(u * 1.6, 2.2) * d; k.x += dx / u * v; k.z += dz / u * v; const y = 0.62 + Math.sin(t * 2.3) * 0.16 + Math.sin(t * 7.1) * 0.05;
      o.position.set(k.x, y, k.z); o.rotation.set(0.25, Math.atan2(-dx, -dz), 0); o.scale.setScalar(1.15 * this.kelK); o.updateMatrix(); this.kelM.setMatrixAt(i, o.matrix);
    }); this.kelM.instanceMatrix.needsUpdate = true;
  }

  // ---- Kedi
  kediKur() {
    this.kurk = new Kurk(this.G.tel, this.G.r.getContextAttributes().antialias); const P = (ad, x = 0, y = 0, z = 0) => { const m = this.kurk.mesh(ad), p = MAFSAL[ad]?.p; m.position.set(x + (p?.[0] || 0), y + (p?.[1] || 0), z + (p?.[2] || 0)); return m; }, g = new THREE.Group(), k = this.kedi = { g, x: 5, z: -38, yon: 2, hal: 'otur', t: 9, v: 0, hedef: null, bx: 0, by: 0, ot: 1 };
    k.govde = P('kedi_govde'); k.otur = P('kedi_otur'); k.bas = P('kedi_bas'); k.kuyruk = P('kedi_kuyruk'); k.bacak = [[KEDI_ON, 'kedi_on', -1, 0.5], [KEDI_AR, 'kedi_ar', 1, 0.1]].flatMap(([e, ad, yon, kay]) => [-1, 1].map(s => new Bacak([0, 1, 2].map(i => P(ad + i)), s * 0.037, e, yon, 0, kay))); k.ayak = k.bacak.flatMap(b => b.ag); k.evre = 0; k.kos = 0; k.kx = 0; const l = new THREE.Mesh(lekeG, lekeM); l.position.y = 0.012; l.renderOrder = -1; l.scale.set(0.13, 1, 0.27); g.add(k.govde, k.otur, k.bas, k.kuyruk, ...k.ayak, l); g.traverse(m => { m.receiveShadow = true; }); g.scale.setScalar(1.35); this.G.sahne.add(g);
  }
  sev() { const k = this.kedi; k.hal = 'sev'; k.t = 4; k.v = 0; this.G.basarim.yap('kedi'); this.G.ui.bildir(cev('Kedi başını eline sürtüyor'), '', false, 2); }
  /** Oyuncu kediye yakın mı? */
  kediYakin() { const k = this.kedi, o = this.G.oyuncu, dx = k.x - o.x, dz = k.z - o.z, u = Math.hypot(dx, dz), [fx, fz] = o.ileri; return u < 1.9 && k.hal !== 'sev' && dx * fx + dz * fz > u * 0.5; }
  kediAdim(d) {
    const { G, kedi: k } = this, p = G.oyuncu, S = G.saha, u = Math.hypot(p.x - k.x, p.z - k.z) || 1e-3, makine = ['arac', 'makine'].includes(ALETLER[G.D.alet].tur); k.t -= d; let hiz = 0;
    const git = (x, z, hal) => { k.hedef = [Math.max(-59.5, Math.min(59.5, x)), Math.max(-39, Math.min(39, z))]; k.hal = hal; k.t = 14; };
    if (makine && u < 4.5 && k.hal !== 'kac') git(k.x + (k.x - p.x) / u * 9, k.z + (k.z - p.z) / u * 9, 'kac');
    if (k.hal === 'otur' && k.t <= 0) {
      const av = this.kus.find(b => b.hal === 'yer' && Math.hypot(b.x - k.x, b.z - k.z) < 26); if (av && Math.random() < 0.45) { k.av = av; git(av.x, av.z, 'av'); }
      else { let x, z; for (let i = 0; i < 30; i++) { const a = rnd(0, 6.28), r = rnd(3.5, 13); x = p.x + Math.cos(a) * r; z = p.z + Math.sin(a) * r; if (Math.abs(x) < 59 && Math.abs(z) < 38.6 && S.acik(x, z)) break; } git(x, z, 'yuru'); }
    } else if (k.hal === 'sev' && k.t <= 0) { k.hal = 'otur'; k.t = rnd(8, 16); }
    if (['yuru', 'av', 'kac'].includes(k.hal)) {
      if (k.hal === 'av') { if (k.av.hal !== 'yer') { k.hal = 'otur'; k.t = rnd(4, 9); } else k.hedef = [k.av.x, k.av.z]; }
      const [hx, hz] = k.hedef, dx = hx - k.x, dz = hz - k.z, m = Math.hypot(dx, dz), f = sar(Math.atan2(-dx, -dz) - k.yon); k.yon += Math.sign(f) * Math.min(Math.abs(f), d * 3.4); hiz = k.hal === 'kac' ? 4.2 : k.hal === 'av' ? m < 5.5 ? 4.4 : 0.55 : 0.95; if (Math.abs(f) > 1) hiz *= 0.4;
      if (k.hal === 'av' && m < 1.6) for (const q of this.suru) if (q === k.av.s) this.kaldir(q, true); if (m < 0.35 || k.t <= 0) { k.hal = 'otur'; k.t = rnd(9, 22); }
    }
    k.v += (hiz - k.v) * Math.min(1, d * 6); k.x -= Math.sin(k.yon) * k.v * d; k.z -= Math.cos(k.yon) * k.v * d; for (const e of ENGEL) if (Math.abs(e[0] - k.x) + Math.abs(e[1] - k.z) < 7) itele(k, ...e, 0, 0.22);
    // duruş: otururken ayrı gövde; baş oyuncuyu ya da kuşu izler
    const ot = (k.hal === 'otur' || k.hal === 'sev') && k.v < 0.12; k.ot += ((ot ? 1 : 0) - k.ot) * Math.min(1, d * 9); const o = k.ot > 0.5; k.otur.visible = o; k.govde.visible = k.kuyruk.visible = !o; for (const b of k.ayak) b.visible = !o; const kp = G.kam.position; this.kurk.uzaklik(Math.hypot(kp.x - k.x, kp.y - 0.4, kp.z - k.z)); k.g.position.set(k.x, -0.012 * Math.sin(PI * k.ot), k.z); k.g.rotation.y = k.yon;
    // yürüyüş: ayaklar bastığı yerde kalır (src/yuru.js); hızlanınca dört ayaklı koşuya geçer, gövde öne arkaya esner
    k.kos += ((k.v > 2 ? 1 : 0) - k.kos) * Math.min(1, d * 5); const sal = Math.min(1, k.v / 0.5), ks = k.kos, sinsi = k.hal === 'av' && k.v < 2 ? 1 : 0; k.sin = (k.sin || 0) + (sinsi - (k.sin || 0)) * Math.min(1, d * 4); const boy = 0.27 + 0.07 * Math.min(1, k.v) + 0.44 * ks; k.evre = (k.evre + k.v * d / 1.35 / boy) % 1;
    const w = k.evre * 4 * PI, dy = Math.sin(w) * 0.0035 * sal * (1 - ks) + (Math.sin(k.evre * 2 * PI + 0.8) * 0.018 + 0.004) * ks * sal - 0.034 * k.sin, eg = Math.sin(k.evre * 2 * PI - 0.6) * 0.10 * ks * sal, bas = 0.62 - 0.30 * ks;
    k.bacak.forEach((b, i) => { const on = i < 2, j = i & 1; b.faz = (on ? YURU.on : YURU.ar)[j] * (1 - ks) + (on ? KOS.on : KOS.ar)[j] * ks; b.adim(k.evre, bas, boy * bas, 0.034 + 0.030 * ks, sal, dy + eg * (on ? 0.13 : -0.13)); });
    k.govde.position.y = dy; k.govde.rotation.set(eg, Math.sin(k.evre * 2 * PI) * 0.035 * sal * (1 - ks), Math.sin(k.evre * 2 * PI + 1) * 0.03 * sal * (1 - ks)); k.kx += ((sinsi ? 1 : ks * 0.95) - k.kx) * Math.min(1, d * 4); k.kuyruk.rotation.set(k.kx + 0.05 * Math.sin(this.t * 1.3), 0, Math.sin(this.t * 1.9) * 0.2 * (1 - 0.7 * ks)); k.kuyruk.position.y = 0.265 + dy - eg * 0.2;
    let by = 0, bx = 0; const bak = k.hal === 'av' ? k.av : u < 9 ? p : null; if (bak) { by = Math.max(-1.1, Math.min(1.1, sar(Math.atan2(-(bak.x - k.x), -(bak.z - k.z)) - k.yon))); bx = bak === p ? Math.min(0.55, 0.75 / Math.max(1, u)) : -0.1; } else if (ot) by = Math.sin(this.t * 0.4) * 0.6; if (k.hal === 'sev') { by += Math.sin(this.t * 5) * 0.35; bx = 0.35 + Math.sin(this.t * 2.5) * 0.15; } if (k.hal === 'av') bx = -0.25;
    k.by += (by - k.by) * Math.min(1, d * 5); k.bx += (bx - k.bx) * Math.min(1, d * 5); if (o) k.bas.position.set(0, 0.335, -0.085); else k.bas.position.set(0, 0.300 + dy * 0.6 + eg * 0.2 - 0.03 * k.sin, -0.205); k.bas.rotation.set(k.bx, k.by, k.hal === 'sev' ? Math.sin(this.t * 2.5) * 0.3 : 0, 'YXZ');
  }

  guncelle(d) { this.t += d; this.hava(d); this.fiskiye(d); this.kuslar(d); this.kelebekler(d); this.kediAdim(d); }
}
