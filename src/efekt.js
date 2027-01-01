// Uçuşan çim kırpıntıları, konfeti, havai fişek ve egzoz dumanı. Kırpıntı dışındakilerin yerini ekran kartı zamandan hesaplar:
// işlemci yalnız patlamanın yerini ve anını yazar.
import * as THREE from 'three';
import { ortak, ORTAK_KOD } from './cim.js';
import { renkler } from './model.js';

const FISEK = 12, KIVILCIM = 230, KAGIT = 8, YAPRAK = 120, DUMAN = 56;
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', YOK = 'gl_Position = vec4(2., 2., 2., 1.); vRenk = vec4(0.);';
/** Aynı dörtgenden n tane; her birinin dört rastgele sayısı vardır */
function parcalar(n, vertexShader, fragmentShader, uniforms, ek = {}) {
  const g = new THREE.InstancedBufferGeometry(), r = new Float32Array(n * 4); for (let i = 0; i < r.length; i++) r[i] = Math.random();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iR', new THREE.InstancedBufferAttribute(r, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...ortak, ...uniforms }, vertexShader: ORTAK_KOD + vertexShader, fragmentShader: 'precision highp float; out vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n' + fragmentShader + SON, ...ek })); m.frustumCulled = false; m.visible = false; return m;
}

// Havai fişek: önce altın kuyruklu roket çıkar, sonra açılır. Her kıvılcım, az önceki yerinden şimdiki yerine uzanan bir çizgidir.
// uP: patladığı yer ve fırlatıldığı an, uR: rengi ve biçimi (0 top, 1 halka, 2 altın söğüt, 3 iki renkli, 4 çıtır)
const FISEK_V = `in vec4 iR; out vec4 vRenk; out vec2 vD; flat out float vTur; uniform vec4 uP[${FISEK}], uR[${FISEK}];
  vec3 git(vec3 v, float t, float s, float g) { float k = (1. - exp(-t * s)) / s; return v * k - vec3(0., g * (t - k) / s, 0.); }
  void main() {
    int id = gl_InstanceID, b = id / ${KIVILCIM}, n = id - b * ${KIVILCIM}; vec4 P = uP[b], R = uR[b]; float t = uZaman - P.w; vD = position.xy; vTur = 0.; const float CIK = .9; vec3 a, c, renk; float en, al;
    if (t < 0. || t > 5.) { ${YOK} return; }
    if (n < 22) { // roketin izi
      float yas = iR.x * .45, ts = t - yas; if (ts < 0. || ts > CIK) { ${YOK} return; } float h = 1. - pow(1. - ts / CIK, 2.); vec3 y = vec3(P.x + sin(ts * 9. + P.w) * .25, P.y * h, P.z); y += (iR.yzw - .5) * yas * 2.2 - vec3(0., yas * yas * 3., 0.);
      a = y; c = y + vec3(0., -.5 - .4 * iR.w, 0.); renk = vec3(1., .62, .22) * 2.4; al = (1. - yas / .45); en = .07;
    } else if (n < 32) { // dağılan duman: gündüz de görünsün
      float s = t - CIK - .05; if (s < 0. || s > 3.6) { ${YOK} return; } float z = iR.x * 2. - 1., q = iR.y * 6.2832; vec3 y = P.xyz + vec3(sqrt(1. - z * z) * vec2(cos(q), sin(q)), z).xzy * (2. + 5. * iR.z) * (1. - exp(-s * 1.6)) + vec3(s * .7, -s * .25, s * .4); float e = 3. + 3.2 * sqrt(s); vec3 bk = normalize(y - uGoz), x = normalize(cross(bk, vec3(0., 1., 0.)));
      a = y; vTur = 1.; vRenk = vec4((uOrtam * .8 + uGunesRenk * .35) + R.rgb * exp(-s * 5.) * 1.5, .13 * (1. - s / 3.6) * smoothstep(0., .15, s)); gl_Position = projectionMatrix * viewMatrix * vec4(y + x * position.x * e + cross(x, bk) * (position.y - .5) * e, 1.); return;
    } else {
      float s = t - CIK; if (s < 0.) { ${YOK} return; } float z = iR.x * 2. - 1., q = iR.y * 6.2832; vec3 yn = vec3(sqrt(1. - z * z) * vec2(cos(q), sin(q)), z).xzy; int tur = int(R.w + .5); float hz = 21. * (.90 + .14 * iR.z), sr = 1.55, g = 3.6, T = 1.5 + .7 * iR.w, iz = .13; renk = R.rgb;
      if (tur == 1) { vec3 k = normalize(vec3(sin(P.w * 7.), 1.1, cos(P.w * 5.))), u = normalize(cross(k, vec3(1., 0., .3))); yn = n < 160 ? normalize(u * cos(q) + cross(k, u) * sin(q) + yn * .05) : yn * .42; renk = n < 160 ? renk : vec3(1., .86, .5); }
      else if (tur == 2) { hz *= .74; sr = 1.05; g = 4.6; T = 2.6 + 1.1 * iR.w; iz = .42; renk = vec3(1., .60, .20); }
      else if (tur == 3) { if (iR.w > .5) { renk = vec3(1., .95, .85); yn *= .55; } }
      else if (tur == 4) { T *= 1.25; }
      if (s > T) { ${YOK} return; } float k = s / T, so = 1. - k; a = P.xyz + git(yn * hz, s, sr, g); c = P.xyz + git(yn * hz, max(s - iz * (1. + k), 0.), sr, g); en = .085 * (.6 + .4 * so);
      float yan = tur == 4 && k > .45 ? step(.45, rast1(vec2(floor(uZaman * 24.), float(n)))) * 1.9 : .82 + .18 * sin(uZaman * 40. + iR.z * 60.); al = smoothstep(0., .25, so) * yan; renk = mix(vec3(1.3), renk, smoothstep(0., .22, k)) * (1.3 + 3.2 * so * so);
    }
    float u = distance(a, uGoz); vec3 d = a - c, y = normalize(cross(length(d) > 1e-4 ? d : vec3(0., 1., 0.), a - uGoz)); en = max(en, u * .0021); vRenk = vec4(renk, al); gl_Position = projectionMatrix * viewMatrix * vec4(mix(c, a, position.y) + y * position.x * en, 1.);
  }`, FISEK_F = `in vec4 vRenk; in vec2 vD; flat in float vTur; void main() {
    float a; if (vTur > .5) { float q = length(vD - vec2(0., .5)) * 2.; a = vRenk.a * (1. - q) * (1. - q) * step(q, 1.); } else a = vRenk.a * (1. - smoothstep(.2, 1., abs(vD.x) * 2.)) * pow(vD.y, 1.6) * (1. - smoothstep(.93, 1., vD.y) * .6);
    if (a < .003) discard; gl_FragColor = vec4(vRenk.rgb * a, vTur > .5 ? a : a * .6);`;

// Kâğıt konfeti: ilk bölümü patlamalar (uP: yer ve an, uG: güç), gerisi bütün sahaya yağan konfeti
const KAGIT_V = `in vec4 iR; out vec4 vRenk; uniform vec4 uP[${KAGIT}]; uniform float uG[${KAGIT}], uYag; uniform vec3 uTakimA, uTakimB;
  void main() {
    int id = gl_InstanceID, b = id / ${YAPRAK}; vec4 q = rast(vec2(float(id) * .731, 3.7)); vec3 p; float boy = 1., don = uZaman;
    if (b < ${KAGIT}) { float t = uZaman - uP[b].w, T = 4.2 + 2. * iR.w; if (t < 0. || t > T) { ${YOK} return; } float a = iR.x * 6.2832, s = 2.6, k = (1. - exp(-t * s)) / s, g = uG[b]; vec3 v = vec3(cos(a) * iR.y * .8, 1. + .9 * iR.z, sin(a) * iR.y * .8) * g * 2.1; p = uP[b].xyz + v * k - vec3(0., (1.0 + .6 * q.x) * (t - k), 0.); boy = smoothstep(0., .5, T - t); don = t; if (p.y < .05) { p.y = .05; don = 0.; } }
    else { if (iR.w > uYag) { ${YOK} return; } vec3 B = vec3(32., 16., 32.), v = vec3(.35, -1.25 - .7 * q.x, .2); p = mod(iR.xyz * B + v * uZaman - uGoz, B) - B * .5 + uGoz; if (p.y < .05 || yuvKutu(p.xz, vec2(73., 51.), 25.) > 0.) { ${YOK} return; } boy = smoothstep(16., 12.5, length(p.xz - uGoz.xz)) * smoothstep(.5, 1., distance(p, uGoz)); }
    float h = don * (1.6 + 2.2 * q.y); if (don > 0.) p.xz += vec2(sin(h + iR.x * 40.), cos(h * .8 + iR.y * 40.)) * .16;
    vec3 ek = normalize(vec3(q.zw - .5, .35).xzy), yn; float ac = don > 0. ? don * (4. + 7. * iR.z) + iR.y * 30. : 0.; vec3 e1 = normalize(cross(ek, vec3(.31, .2, .93))), e2 = cross(ek, e1); vec3 x = e1, y = e2 * cos(ac) + ek * sin(ac); if (don == 0.) { x = vec3(cos(q.w * 6.), 0., sin(q.w * 6.)); y = vec3(-x.z, 0., x.x); } yn = cross(x, y);
    float en = max(.036, distance(p, uGoz) * .0016); int r = int(q.z * 6.); vec3 renk = r < 2 ? uTakimA : r < 4 ? uTakimB : r < 5 ? vec3(.92) : vec3(1., .68, .16);
    vec3 bk = normalize(uGoz - p); if (dot(yn, bk) < 0.) yn = -yn; float par = pow(max(dot(yn, normalize(uGunes + bk)), 0.), 24.); p += (x * position.x * en + y * (position.y - .5) * en * 1.6) * boy;
    vRenk = vec4(sisle(renk * (uOrtam * (.85 + .25 * yn.y) + uGunesRenk * golge(p.xz) * (.25 + .75 * abs(dot(yn, uGunes)))) + uGunesRenk * par * .5 * golge(p.xz), distance(p, uGoz)), 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }`, KAGIT_F = 'in vec4 vRenk; void main() { gl_FragColor = vRenk;';

// Egzoz dumanı: çıktığı yer ve an örnekte durur, büyüyüp dağılması zamandan
const DUMAN_V = `in vec4 iR, iP, iV; out vec4 vRenk; out vec2 vD;
  void main() { float t = uZaman - iP.w, T = 1.3 + .8 * iR.w, k = t / T; vD = position.xy; if (t < 0. || k > 1.) { ${YOK} return; } float s = (1. - exp(-t * 2.2)) / 2.2; vec3 p = iP.xyz + iV.xyz * s + vec3(.5, .55, .3) * t * t * .35 + (iR.xyz - .5) * .18 * t; float e = iV.w * (.35 + 2.6 * sqrt(k)), u = distance(p, uGoz); vec3 b = normalize(p - uGoz), x = normalize(cross(b, vec3(0., 1., 0.))); float ac = iR.x * 6.28 + t; vec2 q = mat2(cos(ac), sin(ac), -sin(ac), cos(ac)) * (position.xy - vec2(0., .5));
    vRenk = vec4((uOrtam * .55 + uGunesRenk * .30 * golge(p.xz)) * .70, .36 * (1. - k) * (1. - k) * smoothstep(0., .06, t) * smoothstep(.25, 1., u)); gl_Position = projectionMatrix * viewMatrix * vec4(p + (x * q.x + cross(x, b) * q.y) * e, 1.); }`,
  DUMAN_F = 'in vec4 vRenk; in vec2 vD; void main() { float q = length(vD - vec2(0., .5)) * 2.; if (q > 1.) discard; gl_FragColor = vec4(vRenk.rgb, vRenk.a * (1. - q * q) * (1. - q * q));';

export class Efekt {
  constructor(sahne, tel) {
    const N = this.N = tel ? 320 : 900; this.i = 0; this.p = Array.from({ length: N }, () => ({ o: 0 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); this.m.frustumCulled = false; this.m.count = N; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const c = new THREE.Color(); for (let i = 0; i < N; i++) this.m.setColorAt(i, c); this.m.instanceColor.setUsage(THREE.DynamicDrawUsage); this.o = new THREE.Object3D(); this.c = c; this.sifir = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) this.m.setMatrixAt(i, this.sifir); sahne.add(this.m);
    const V4 = n => ({ value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, -99)) }); this.sonra = []; this.fi = this.ki = this.di = 0; this.konT = 0; this.fisT = this.kagT = this.dumT = -99;
    this.fis = parcalar(FISEK * KIVILCIM, FISEK_V, FISEK_F, { uP: this.fP = V4(FISEK), uR: this.fR = V4(FISEK) }, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true }); this.fis.renderOrder = 7;
    this.kag = parcalar(KAGIT * YAPRAK + (tel ? 420 : 3600), KAGIT_V, KAGIT_F, { uP: this.kP = V4(KAGIT), uG: this.kG = { value: Array(KAGIT).fill(4) }, uYag: this.uYag = { value: 0 }, uTakimA: renkler.uTakimA, uTakimB: renkler.uTakimB });
    this.dum = parcalar(DUMAN, DUMAN_V, DUMAN_F, {}, { transparent: true, depthWrite: false }); this.dum.renderOrder = 4; for (const k of ['iP', 'iV']) { const a = this[k] = new THREE.InstancedBufferAttribute(new Float32Array(DUMAN * 4).fill(-99), 4); a.setUsage(THREE.DynamicDrawUsage); this.dum.geometry.setAttribute(k, a); }
    sahne.add(this.fis, this.kag, this.dum);
  }
  _ver(x, y, z, vx, vy, vz, omur, boy, en, renk, cek = 0, g = 9.8, surt = 1.2) {
    const i = this.i = (this.i + 1) % this.N, p = this.p[i]; Object.assign(p, { x, y, z, vx, vy, vz, o: omur, T: omur, boy, en, cek, g, surt, rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 14, wy: (Math.random() - 0.5) * 14 }); this.m.setColorAt(i, renk); this.m.instanceColor.needsUpdate = true;
  }
  kirpinti(x, z, n, r, altin, cek = true) {
    const L = ortak.uGunesRenk.value, U = ortak.uUc.value, K = ortak.uKisaB.value; n = Math.min(n, this.N / 24);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * r, t = Math.random(); this.c.copy(U).lerp(K, t).multiplyScalar(0.9 + Math.random() * 0.5); this.c.r *= L.r; this.c.g *= L.g; this.c.b *= L.b; if (altin && i % 2) this.c.setRGB(1.5, 0.95, 0.12);
      this._ver(x + Math.cos(a) * q, 0.05 + Math.random() * 0.25, z + Math.sin(a) * q, Math.cos(a) * (0.3 + Math.random() * 0.8), 1.2 + Math.random() * 1.7, Math.sin(a) * (0.3 + Math.random() * 0.8), 0.55 + Math.random() * 0.3, 0.05 + Math.random() * 0.12, 0.009 + Math.random() * 0.008, this.c, cek ? 1 : 0); }
  }
  /** Torbadan tekneye atılan çim: a noktasından b noktasına kavis çizer */
  at([ax, ay, az], [bx, by, bz], n) {
    const L = ortak.uGunesRenk.value, U = ortak.uUc.value, K = ortak.uKisaB.value, r = (k = 1) => (Math.random() - 0.5) * k; n = Math.min(n, this.N / 3);
    for (let i = 0; i < n; i++) { const T = 0.5 + Math.random() * 0.45, x = ax + r(0.25), y = ay + r(0.2), z = az + r(0.25); this.c.copy(U).lerp(K, Math.random()).multiplyScalar(0.9 + Math.random() * 0.5); this.c.r *= L.r; this.c.g *= L.g; this.c.b *= L.b; this._ver(x, y, z, (bx + r(0.5) - x) / T, (by - y) / T + 4.9 * T, (bz + r(0.6) - z) / T, T, 0.09 + Math.random() * 0.12, 0.012 + Math.random() * 0.012, this.c, 0, 9.8, 0); }
  }
  /** Takım renklerinde kâğıt patlaması; n yaprak sayısı */
  konfeti(x, y, z, n = 120, guc = 6) { const t = ortak.uZaman.value; for (let k = Math.max(1, Math.round(n / YAPRAK)); k--;) { const i = this.ki = (this.ki + 1) % KAGIT; this.kP.value[i].set(x, y, z, t); this.kG.value[i] = guc; } this.kagT = t; }
  /** Bütün sahaya sn saniye konfeti yağar */
  yagdir(sn) { this.konT = Math.max(this.konT, sn); }
  /** Bir havai fişek fırlatır, (x, y, z)'de açılır */
  fisek(x, y, z) {
    const t = ortak.uZaman.value, i = this.fi = (this.fi + 1) % FISEK, r = Math.random(), tur = r < 0.34 ? 0 : r < 0.5 ? 1 : r < 0.68 ? 2 : r < 0.86 ? 3 : 4, q = Math.random(), c = this.c; if (q < 0.3) c.copy(renkler.uTakimA.value); else if (q < 0.55) c.copy(renkler.uTakimB.value).lerp(new THREE.Color(1, 1, 1), 0.12); else c.setHSL(Math.random(), 0.95, 0.55);
    const e = Math.max(c.r, c.g, c.b, 0.05); this.fP.value[i].set(x, y, z, t); this.fR.value[i].set(c.r / e, c.g / e, c.b / e, tur); this.fisT = t;
  }
  /** Egzozdan çıkan tek nefes */
  duman(x, y, z, vx, vy, vz, boy) { const i = this.di = (this.di + 1) % DUMAN, t = ortak.uZaman.value; this.iP.setXYZW(i, x, y, z, t); this.iV.setXYZW(i, vx, vy, vz, boy); this.iP.needsUpdate = this.iV.needsUpdate = true; this.dumT = t; }
  /** Kutlama: sn saniye boyunca sahanın üstünde havai fişek */
  kutla(sn, oyuncu, ses) { for (let t = 0; t < sn; t += 0.45) this.sonra.push([t, () => { const a = Math.random() * 6.28; this.fisek(oyuncu.x * 0.4 + Math.cos(a) * 44, 34 + Math.random() * 18, oyuncu.z * 0.4 + Math.sin(a) * 32); this.sonra.push([0.9, () => ses.fisek()]); }]); }
  guncelle(d, oy) {
    for (let i = this.sonra.length; i--;) if ((this.sonra[i][0] -= d) <= 0) this.sonra.splice(i, 1)[0][1]();
    const z = ortak.uZaman.value, y = this.uYag; this.konT = Math.max(0, this.konT - d); y.value += ((this.konT > 0 ? 1 : 0) - y.value) * Math.min(1, d * 0.7); if (y.value < 0.004) y.value = 0; this.fis.visible = z - this.fisT < 5; this.kag.visible = y.value > 0 || z - this.kagT < 6.3; this.dum.visible = z - this.dumT < 2.2;
    const o = this.o, [fx, fz] = oy.ileri, hx = oy.x + fx * 0.3, hz = oy.z + fz * 0.3, hy = oy.goz - 0.65;
    for (let i = 0; i < this.N; i++) { const p = this.p[i]; if (p.o <= 0) continue; p.o -= d; if (p.o <= 0) { this.m.setMatrixAt(i, this.sifir); continue; }
      const s = Math.exp(-d * p.surt); p.vx *= s; p.vz *= s; p.vy = p.vy * s - p.g * d; const t = 1 - p.o / p.T;
      if (p.cek && t > 0.4) { const k = Math.min(1, d * (4 + t * 16)); p.x += (hx - p.x) * k; p.y += (hy - p.y) * k; p.z += (hz - p.z) * k; } else { p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; }
      if (p.y < 0.03) { p.y = 0.03; p.vx = p.vz = p.vy = 0; } p.rx += p.wx * d; p.ry += p.wy * d; const b = p.cek ? 1 - Math.max(0, t - 0.6) * 2 : Math.min(1, p.o * 2.5);
      o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx, p.ry, 0); o.scale.set(p.en * b, 1, p.boy * b); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
