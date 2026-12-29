// Stadyum: tribün, seyirci, kale, skorbord, alım makineleri, gökyüzü. Seyirci sayısı biçilen orana bağlıdır.
import * as THREE from 'three';
import { Yap, malzeme, tuval } from './yap.js';
import { ortak, ORTAK_KOD } from './cim.js';
import { EN, BOY, karma } from './saha.js';

export const IC = { x: 64, z: 42, r: 16 };           // tribün önündeki duvarın iç ölçüsü
export const MAKINELER = [[0, 39.2, Math.PI], [0, -39.2, 0], [-60.8, 0, Math.PI / 2], [60.8, 0, -Math.PI / 2]];
export const TAKIMLAR = [
  { ad: 'Sarı-kırmızı', a: '#e8a916', b: '#a3151f' }, { ad: 'Sarı-lacivert', a: '#f2c313', b: '#16255c' }, { ad: 'Siyah-beyaz', a: '#e9e7e0', b: '#1b1b1d' },
  { ad: 'Bordo-mavi', a: '#5fb4dc', b: '#6d1230' }, { ad: 'Yeşil-beyaz', a: '#efeee6', b: '#0f6a3a' }, { ad: 'Kırmızı-beyaz', a: '#efeee6', b: '#c11f2a' },
];

const R = (a, b = 1, c = 1) => new THREE.Color(a, b, c);
export const DONEM = {
  gunduz: { gunes: [0.45, 0.62, 0.35], isik: R(1.12, 1.03, 0.86), ortam: R(0.5, 0.57, 0.66), sis: 0xc3dbe8, yog: 0.0021, golge: 0.55, tepe: 0x2f7fc4, ufuk: 0xc7e0ec, gun: 0xfff3cf, kok: 0x16290d, uc: 0x8fae3c, kuru: 0xc9b65c, kisaA: 0x38752a, kisaB: 0x4b9035, dir: 2.7, hem: 1.7 },
  aksam: { gunes: [0.72, 0.36, 0.3], isik: R(1.35, 0.84, 0.5), ortam: R(0.46, 0.45, 0.58), sis: 0xe9c3a0, yog: 0.0028, golge: 0.6, tepe: 0x46608f, ufuk: 0xf6bd84, gun: 0xffd08a, kok: 0x2b210c, uc: 0xc99a35, kuru: 0xd46f2a, kisaA: 0x5c8a2a, kisaB: 0x78a336, dir: 2.7, hem: 1.4 },
  gece: { gunes: [0.2, 0.9, 0.25], isik: R(0.95, 1.02, 1.1), ortam: R(0.3, 0.36, 0.5), sis: 0x0e1626, yog: 0.0032, golge: 0.12, tepe: 0x050a18, ufuk: 0x18243d, gun: 0x9fb2d8, kok: 0x0b1a0c, uc: 0x7aa345, kuru: 0xa3ab5c, kisaA: 0x35852f, kisaB: 0x4aa03c, dir: 2.0, hem: 0.9 },
  kis: { gunes: [0.5, 0.42, 0.42], isik: R(1.0, 0.98, 0.98), ortam: R(0.66, 0.72, 0.82), sis: 0xdfe7ee, yog: 0.0045, golge: 0.35, tepe: 0x9fb6c9, ufuk: 0xe6edf2, gun: 0xffffff, kok: 0x26301f, uc: 0x93a56a, kuru: 0xb8b28a, kisaA: 0x47813c, kisaB: 0x5c994c, dir: 1.9, hem: 2.1 },
};

// Yuvarlatılmış dikdörtgen boyunca örnekler: yer, dışa bakan yön, yay uzunluğu
function yolKur(n = 176) {
  const a = IC.x - IC.r, b = IC.z - IC.r, r = IC.r, q = Math.PI / 2 * r, L = 4 * (a + b) + 4 * q, o = [];
  const parca = [[2 * b, 1, 0], [q], [2 * a, 0, 1], [q], [2 * b, -1, 0], [q], [2 * a, 0, -1], [q]];
  const kose = [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]]; let s = 0;
  parca.forEach((p, i) => {
    const say = Math.max(2, Math.round(p[0] / L * n));
    for (let k = 0; k < say; k++) {
      const t = k / say; let x, z, nx, nz;
      if (i % 2 === 0) { [, nx, nz] = p; x = nx ? nx * IC.x : nz * (a - 2 * a * t); z = nz ? nz * IC.z : nx * (-b + 2 * b * t); }
      else { const [cx, cz, d] = kose[(i - 1) / 2], y = (d + t) * Math.PI / 2; nx = Math.cos(y); nz = Math.sin(y); x = cx + nx * r; z = cz + nz * r; }
      o.push([x, z, nx, nz, s + t * p[0]]);
    }
    s += p[0];
  });
  o.push([...o[0].slice(0, 4), L]); return o;
}
const YOL = yolKur();
const UZUN = YOL[YOL.length - 1][4];
function yolda(s) { // yay uzunluğundan yer
  s = ((s % UZUN) + UZUN) % UZUN; let a = 0, b = YOL.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (YOL[m][4] <= s) a = m; else b = m; }
  const p = YOL[a], q = YOL[b], t = (s - p[4]) / (q[4] - p[4]); return [0, 1, 2, 3].map(i => p[i] + (q[i] - p[i]) * t);
}
// Profili ([dışarı kayma, yükseklik, v]) yol boyunca süpürür; her profil parçası kendi yüzüdür.
function supur(profil, uBol = 1) {
  const v = [], u = [], ix = [];
  for (let i = 0; i + 1 < profil.length; i++) {
    const A = profil[i], B = profil[i + 1]; if (A.kes) continue; const ilk = v.length / 3;
    for (const [x, z, nx, nz, s] of YOL) for (const [P, w] of [[A, A[2]], [B, A[3] ?? B[2]]]) { v.push(x + nx * P[0], P[1], z + nz * P[0]); u.push(s / uBol, w); }
    for (let k = 0; k + 1 < YOL.length; k++) { const a = ilk + k * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

const SIRA = []; // koltuk sıraları: [kayma, yükseklik]
for (let i = 0; i < 15; i++) SIRA.push([0.6 + i * 0.85, 1.35 + i * 0.44]);
for (let i = 0; i < 17; i++) SIRA.push([14.5 + i * 0.82, 10.9 + i * 0.6]);
const BLOK = 17.6;

const REKLAM = [
  ['MAKAS A.Ş.', '#c8232c', '#fff'], ['TUTAM GÜBRE', '#14532d', '#f4e27a'], ['ÇAYCI NURİ · TAM DEMLİ', '#f0b429', '#231a05'], ['OFSAYT BERBER', '#16255c', '#fff'],
  ['KOYUN YÜN', '#f3efe2', '#22301f'], ['90+4 KURUYEMİŞ', '#5b1a63', '#ffe9b0'], ['VAR ODASI TV', '#101418', '#6fe08a'], ['KORNER FIRIN', '#d9642a', '#fff7e6'],
];

export class Stadyum {
  constructor(sahne, tel) {
    this.sahne = sahne; this.g = new THREE.Group(); sahne.add(this.g); this.tel = tel; this.cosku = { value: 0.15 };
    this.gunes = new THREE.DirectionalLight(0xffffff, 2.6); this.hem = new THREE.HemisphereLight(0xdcecff, 0x55643a, 1.6); sahne.add(this.gunes, this.hem);
    this.goky(); this.zemin(); this.tribun(); this.seyirciKur(); this.kaleler(); this.ekranlar(); this.makineler(); this.isiklar(); this.kenar();
  }

  goky() {
    this.gm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tepe: { value: R(0) }, ufuk: { value: R(0) }, gun: { value: R(0) }, uGunes: ortak.uGunes, uZaman: ortak.uZaman, gece: { value: 0 } },
      vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 tepe, ufuk, gun, uGunes; uniform float uZaman, gece;
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float g(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { vec3 n = normalize(d); float y = max(n.y, 0.);
          vec3 c = mix(ufuk, tepe, pow(y, .55)); float s = max(dot(n, uGunes), 0.);
          c += gun * (pow(s, 900.) * 3. + pow(s, 24.) * .22) * (1. - gece);
          vec2 p = n.xz / (y + .18) * 1.3 + uZaman * .004; float b = g(p) * .5 + g(p * 2.1) * .27 + g(p * 4.3) * .15 + g(p * 9.) * .08;
          float k = smoothstep(.5, .8, b) * smoothstep(.02, .25, y); c = mix(c, mix(ufuk, gun, .55) * 1.05, k * mix(.85, .12, gece));
          vec2 q = n.xz / (y + .3) * 90.; float yl = step(.9965, h(floor(q))) * (1. - smoothstep(.1, .45, length(fract(q) - .5))); c += yl * gece * y;
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), this.gm); m.frustumCulled = false; m.renderOrder = 5; this.g.add(m);
  }

  zemin() {
    // Çimin çevresindeki tartan pist; ortası oyuk değil, sahanın altında kalır
    const g = new THREE.PlaneGeometry(EN + 40, BOY + 40).rotateX(-Math.PI / 2).translate(0, -0.03, 0);
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: ortak,
      vertexShader: 'out vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: `${ORTAK_KOD} in vec2 vP; out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
        void main() { float u = distance(uGoz, vec3(vP.x, 0., vP.y)), yk = exp(-u * .12);
          vec3 r = vec3(.42, .145, .085) * (.86 + .2 * gur(vP * 1.3) + (rast1(floor(vP * 60.)) - .5) * .35 * yk);
          float k = yuvKutu(vP, vec2(57.6, 36.), .01); r = mix(vec3(.55, .54, .5), r, smoothstep(.24, .26, k));
          r = mix(r, vec3(.8, .78, .72), (1. - smoothstep(.03, .06, abs(yuvKutu(vP, vec2(61.2, 39.6), 13.2)))) * .8);
          gl_FragColor = vec4(sisle(isik(r, golge(vP), 1.), u), 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
        }` });
    const z = new THREE.Mesh(g, m); z.frustumCulled = false; this.g.add(z);
    // sahanın beton kenarlığı
    const k = new Yap(), a = EN / 2 + 0.12, b = BOY / 2 + 0.12;
    for (const s of [-1, 1]) k.kutu(EN + 0.48, 0.07, 0.24, '#b9b5a8', 0, -0.01, s * b).kutu(0.24, 0.07, BOY, '#b9b5a8', s * a, -0.01, 0);
    this.g.add(k.mesh());
  }

  tribun() {
    const beton = new THREE.MeshLambertMaterial({ color: 0xa9a69c, side: THREE.DoubleSide }), koyu = new THREE.MeshLambertMaterial({ color: 0x565b60, side: THREE.DoubleSide });
    this.koltukTuval = document.createElement('canvas'); this.koltukTuval.width = 2048; this.koltukTuval.height = 64;
    this.koltukDoku = new THREE.CanvasTexture(this.koltukTuval); Object.assign(this.koltukDoku, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 8 });
    const kat = (sira, dy, der) => { const p = []; sira.forEach(([o, y]) => { p.push([o, y - 0.05, 0.02, 0.02], [o + der - 0.32, y, 0.02], [o + der - 0.32, y, 0.05, 0.98], [o + der - 0.25, y + dy + 0.02, 0.98, 0.02], [o + der, y + dy, 0.02, 0.02]); }); return p; };
    const koltuk = new THREE.MeshLambertMaterial({ map: this.koltukDoku, side: THREE.DoubleSide });
    for (const [s, dy, d] of [[SIRA.slice(0, 15), 0.42, 0.85], [SIRA.slice(15), 0.58, 0.82]]) this.g.add(new THREE.Mesh(supur(kat(s, dy, d), BLOK), koltuk));
    // ön duvar, kat arası, arka duvar
    this.g.add(new THREE.Mesh(supur([[0, 0, 0], [0, 1.5, 0], [0.2, 1.5, 0], [0.6, 1.3, 0]]), beton));
    this.g.add(new THREE.Mesh(supur([[13.35, 7.9, 0], [13.4, 8.2, 0], [13.9, 8.2, 0]]), koyu));
    this.g.add(new THREE.Mesh(supur([[13.9, 10.5, 0], [14.5, 10.85, 0]]), beton));
    this.g.add(new THREE.Mesh(supur([[28.4, 21, 0], [29.5, 21, 0], [29.5, 28.5, 0]]), koyu));
    // çatı: uçta parlak ince bant
    const cati = new THREE.MeshLambertMaterial({ color: 0xdfe3e4, side: THREE.DoubleSide }), alt = new THREE.MeshLambertMaterial({ color: 0x8b9296, side: THREE.DoubleSide });
    this.g.add(new THREE.Mesh(supur([[10, 23.6, 0], [31, 28.6, 0]]), cati), new THREE.Mesh(supur([[10, 23, 0], [31, 28, 0]]), alt));
    this.bantRenk = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }); this.g.add(new THREE.Mesh(supur([[9.95, 22.9, 0], [9.95, 23.75, 0]]), this.bantRenk));
    // çatı makasları
    const k = new Yap(); for (let s = 0; s < UZUN; s += 13.2) { const [x, z, nx, nz] = yolda(s); k.kutu(20.6, 0.6, 0.3, '#5d666a', x + nx * 20.4, 24.95, z + nz * 20.4, 0, -Math.atan2(nz, nx), 0.232); }
    this.g.add(k.mesh());
    // katlar arasında dönen ışıklı yazı
    this.ledDoku = tuval(2048, 64, (c, w, h) => { c.fillStyle = '#0b1410'; c.fillRect(0, 0, w, h); c.font = '700 46px "Barlow Condensed", sans-serif'; c.textBaseline = 'middle'; ['TUTAM TUTAM', 'HER TUTAM SAYILIR', 'STADYUM SENİNLE GÜZEL', 'KES · SAT · GELİŞTİR'].forEach((y, i) => { c.fillStyle = i % 2 ? '#f6c945' : '#eef2e6'; c.fillText(y, 30 + i * 512, 34); }); }, { wrapS: THREE.RepeatWrapping });
    this.g.add(new THREE.Mesh(supur([[13.85, 8.3, 0], [13.85, 10.45, 1]], 48), new THREE.MeshBasicMaterial({ map: this.ledDoku, side: THREE.DoubleSide })));
    // reklam panoları
    const rek = tuval(4096, 128, (c, w, h) => REKLAM.forEach(([y, a, b], i) => { const e = w / 8; c.fillStyle = a; c.fillRect(i * e, 0, e, h); c.fillStyle = b; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 84px "Barlow Condensed", sans-serif'; const m = c.measureText(y).width; c.save(); c.translate(i * e + e / 2, h / 2 + 6); c.scale(Math.min(1, (e - 50) / m), 1); c.fillText(y, 0, 0); c.restore(); c.fillStyle = '#0006'; c.fillRect(i * e, 0, 4, h); }), { wrapS: THREE.RepeatWrapping });
    this.g.add(new THREE.Mesh(supur([[-0.55, 0.02, 0], [-0.4, 0.98, 1]], UZUN / 6), new THREE.MeshLambertMaterial({ map: rek, side: THREE.DoubleSide })));
  }

  renk(i) {
    const t = TAKIMLAR[i] || TAKIMLAR[0]; this.takim = i; const c = this.koltukTuval.getContext('2d'), w = 2048 / 32;
    c.fillStyle = '#8f8c83'; c.fillRect(0, 0, 2048, 64);
    for (let k = 0; k < 32; k++) { if (k % 16 === 15) continue; c.fillStyle = k < 16 ? t.a : t.b; c.beginPath(); c.roundRect(k * w + 5, 4, w - 10, 54, 12); c.fill(); c.fillStyle = '#0002'; c.fillRect(k * w + 5, 44, w - 10, 14); }
    this.koltukDoku.needsUpdate = true; this.bantRenk.color.set(t.a); this.seyirciRenk();
  }

  seyirciKur() {
    const N = this.enCok = this.tel ? 2600 : 8000;
    const k = new Yap().sil(0.17, 0.23, 0.5, '#fff', 0, 0.3, 0, 0, 0, 0, 6).kutu(0.4, 0.14, 0.42, '#444', 0, 0.02, 0.16).kure(0.125, '#fff', 0, 0.71, 0, 1, 6); const g = k.geo();
    const kafa = new Float32Array(g.attributes.position.count); for (let i = 0; i < kafa.length; i++) kafa[i] = g.attributes.position.getY(i) > 0.56 ? 1 : 0; g.setAttribute('aKafa', new THREE.BufferAttribute(kafa, 1));
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), cosku = this.cosku;
    m.onBeforeCompile = s => {
      s.uniforms.uZaman = ortak.uZaman; s.uniforms.uCosku = cosku;
      s.vertexShader = 'attribute float aKafa; uniform float uZaman, uCosku;\n' + s.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 ip = instanceMatrix[3].xyz; float ih = fract(sin(dot(ip.xz, vec2(12.98, 78.23))) * 43758.5); transformed.y += abs(sin(uZaman * (4. + ih * 3.) + ih * 40.)) * uCosku * (.4 + ih); transformed.x += sin(uZaman * 1.3 + ih * 50.) * .04;')
        .replace('#include <color_vertex>', '#include <color_vertex>\n float iq = fract(sin(dot(instanceMatrix[3].xz, vec2(39.3, 11.1))) * 24634.6); vColor.rgb = mix(vColor.rgb, mix(vec3(.62, .38, .25), vec3(.2, .1, .06), step(.55, iq) * .75), aKafa);');
    };
    const s = this.seyirci = new THREE.InstancedMesh(g, m, N); s.frustumCulled = false; s.count = 0;
    const o = new THREE.Object3D(); const yer = [];
    const koltuk = Math.floor(UZUN / 0.55);
    for (let r = 0; r < SIRA.length; r++) for (let i = 0; i < koltuk; i++) if (i % 16 !== 15) yer.push(r * 100000 + i);
    // karıştır: tribün her yerden seyrek seyrek dolar
    for (let i = 0; i < N; i++) { const j = i + Math.floor(karma(i, 77) * (yer.length - i)); [yer[i], yer[j]] = [yer[j], yer[i]]; }
    for (let i = 0; i < N; i++) {
      const r = Math.floor(yer[i] / 100000), q = yer[i] % 100000, [x, z, nx, nz] = yolda((q + 0.5) * 0.55), [ot, y] = SIRA[r];
      o.position.set(x + nx * (ot + 0.32), y + 0.12, z + nz * (ot + 0.32)); o.rotation.y = Math.atan2(-nx, -nz); const b = 0.92 + karma(i, 5) * 0.2; o.scale.set(b, b, b); o.updateMatrix(); s.setMatrixAt(i, o.matrix);
    }
    this.g.add(s);
  }
  seyirciRenk() {
    const t = TAKIMLAR[this.takim], c = new THREE.Color();
    for (let i = 0; i < this.enCok; i++) { const h = karma(i, 21); c.set(h < 0.4 ? t.a : h < 0.78 ? t.b : ['#e9e4d6', '#3a4654', '#7d8b91', '#b34b36', '#2d5c4a'][i % 5]); this.seyirci.setColorAt(i, c); }
    this.seyirci.instanceColor.needsUpdate = true;
  }

  kaleler() {
    const ag = tuval(256, 256, (c, w) => { c.strokeStyle = '#ffffffd0'; c.lineWidth = 5; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, w); c.moveTo(0, i * w / 8); c.lineTo(w, i * w / 8); c.stroke(); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    const am = new THREE.MeshBasicMaterial({ map: ag, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xe8e8e8 });
    this.kale = [-1, 1].map(s => {
      const g = new THREE.Group(), k = new Yap(), w = 3.72, h = 2.5;
      for (const z of [-w, w]) k.sil(0.06, 0.06, h, '#f4f4f0', 0, h / 2, z).sil(0.03, 0.03, 2.9, '#d9d9d4', s * 1.0, 1.23, z, 0, 0, s * 0.78);
      k.sil(0.06, 0.06, w * 2, '#f4f4f0', 0, h, 0, Math.PI / 2).sil(0.03, 0.03, w * 2, '#d9d9d4', s * 2.0, 0.2, 0, Math.PI / 2);
      g.add(k.mesh());
      const quad = (p, u, v) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); return new THREE.Mesh(q, am); };
      const X = s * 2, D = s * 0.8; g.add(quad([[X, 0, -w], [X, 0, w], [D, h, w], [D, h, -w]], 7.4, 2.8), quad([[0, h, -w], [0, h, w], [D, h, w], [D, h, -w]], 7.4, 0.8));
      for (const z of [-w, w]) g.add(quad([[0, 0, z], [X, 0, z], [D, h, z], [0, h, z]], 2, 2.5));
      g.position.x = s * 52.5; g.userData.y = 0; this.g.add(g); return g;
    });
    const f = new Yap(); for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) f.sil(0.02, 0.02, 1.5, '#f2efe2', x, 0.75, z, 0, 0, 0, 6);
    this.g.add(f.mesh());
    this.bayrakM = new THREE.MeshLambertMaterial({ color: 0xe8a916, side: THREE.DoubleSide });
    this.bayrak = []; for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3, 6, 1).translate(0.21, 0, 0), this.bayrakM); b.position.set(x, 1.33, z); b.rotation.y = -0.5; this.bayrak.push(b); this.g.add(b); }
  }

  ekranlar() {
    this.ekC = document.createElement('canvas'); this.ekC.width = 1024; this.ekC.height = 400; this.ekT = new THREE.CanvasTexture(this.ekC); this.ekT.colorSpace = THREE.SRGBColorSpace;
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 7.8), new THREE.MeshBasicMaterial({ map: this.ekT })); m.position.set(s * 73.2, 19.6, 0); m.rotation.set(0, -s * Math.PI / 2, 0); this.g.add(m);
      this.g.add(new Yap().kutu(0.6, 8.6, 20.8, '#23282b', s * 73.6, 19.6, 0).mesh());
    }
  }
  ekran(satir1, satir2, satir3) {
    const c = this.ekC.getContext('2d'); c.fillStyle = '#0a120d'; c.fillRect(0, 0, 1024, 400); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#f6c945'; c.font = '700 210px "Barlow Condensed", sans-serif'; c.fillText(satir1, 512, 150);
    c.fillStyle = '#eef2e6'; c.font = '600 66px "Barlow Condensed", sans-serif'; c.fillText(satir2, 512, 285);
    c.fillStyle = '#8fb59a'; c.font = '600 46px "Barlow Condensed", sans-serif'; c.fillText(satir3, 512, 350);
    this.ekT.needsUpdate = true;
  }

  makineler() {
    const yazi = tuval(512, 128, (c, w, h) => { c.fillStyle = '#f6c945'; c.fillRect(0, 0, w, h); c.fillStyle = '#17301f'; c.font = '700 96px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ÇİM ALIM', w / 2, h / 2 + 6); });
    this.makine = MAKINELER.map(([x, z, y], i) => {
      const g = new THREE.Group(), k = new Yap();
      k.yumusak(3.2, 1.5, 1.5, 0.08, '#2f6b45', 0, 0.85, 0).kutu(3.3, 0.16, 1.6, '#23282b', 0, 0.1, 0).kutu(3.24, 0.12, 1.54, '#f6c945', 0, 1.36, 0);
      k.ek(new THREE.CylinderGeometry(0.95, 0.5, 0.75, 4, 1, true).rotateY(Math.PI / 4), '#c9ced0', -0.5, 1.98, 0).ek(new THREE.CylinderGeometry(0.93, 0.48, 0.74, 4, 1, true).rotateY(Math.PI / 4).scale(-1, 1, 1), '#6d7579', -0.5, 1.98, 0);
      k.sil(0.12, 0.12, 1.3, '#6d7579', 1.2, 2.1, -0.3).sil(0.17, 0.12, 0.2, '#6d7579', 1.2, 2.8, -0.3);
      k.kutu(0.9, 0.55, 0.06, '#0a120d', 0.95, 0.9, 0.76).sil(0.07, 0.07, 0.05, '#d8412f', 0.2, 0.95, 0.77, Math.PI / 2).sil(0.07, 0.07, 0.05, '#7ed957', 0, 0.95, 0.77, Math.PI / 2);
      for (const [a, b, c] of [[2.5, 0.35, 0.1], [2.5, 1.02, 0.05], [3.35, 0.35, -0.1]]) k.yumusak(0.78, 0.62, 1.1, 0.08, '#b7a545', a, b, c).kutu(0.8, 0.64, 0.05, '#e9e2c4', a, b, c + 0.25).kutu(0.8, 0.64, 0.05, '#e9e2c4', a, b, c - 0.25);
      g.add(k.mesh());
      const lv = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: yazi, side: THREE.DoubleSide })); lv.position.set(0, 3.35, 0); g.add(lv); g.userData.lv = lv;
      const h = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6c945, transparent: true, opacity: 0.85, depthWrite: false })); h.position.set(0, 0.06, 1.6); h.renderOrder = 2; g.add(h); g.userData.h = h;
      g.position.set(x, 0, z); g.rotation.y = y; g.visible = i === 0; this.g.add(g); return g;
    });
  }
  /** Satış halkasının merkezi */
  satisYeri(i) { const [x, z, y] = MAKINELER[i]; return { x: x + Math.sin(y) * 1.6, z: z + Math.cos(y) * 1.6 }; }

  isiklar() {
    this.lambaM = new THREE.MeshBasicMaterial({ color: 0x9aa4a8 }); const k = new Yap(), l = new Yap();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 80, z = sz * 58, y = Math.atan2(-x, -z);
      k.yer(x, 0, z, 0, y, 0).sil(0.5, 0.9, 34, '#9ba3a6', 0, 17, 0, 0, 0, 0, 8).kutu(9, 5.4, 0.5, '#5c6468', 0, 36, 0, 0.25);
      l.yer(x, 0, z, 0, y, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) l.sil(0.52, 0.52, 0.12, '#fff', -3.6 + i * 1.44, 34.1 + j * 1.28, 0.34 - (j - 1.5) * -0.32, Math.PI / 2 + 0.25, 0, 0, 10);
    }
    this.g.add(k.mesh(), l.mesh(this.lambaM));
  }

  kenar() { // yedek kulübeleri, tünel ağzı
    const k = new Yap(), cam = new Yap();
    for (const s of [-1, 1]) {
      k.yer(s * 11, 0, 40.2, 0, Math.PI, 0).kutu(7, 0.12, 1.6, '#3b4246', 0, 0.06, 0).kutu(7, 0.1, 0.5, '#e7e3d5', 0, 0.55, -0.35);
      for (let i = 0; i < 9; i++) k.yumusak(0.55, 0.6, 0.12, 0.05, '#a3151f', -3 + i * 0.75, 0.9, -0.62, -0.15);
      for (const x of [-3.5, 3.5]) k.kutu(0.08, 2.1, 1.6, '#c9ced0', x, 1.05, 0);
      cam.yer(s * 11, 0, 40.2, 0, Math.PI, 0).kutu(7, 0.05, 1.7, '#cfe4ea', 0, 2.1, 0, 0.12).kutu(7, 2.1, 0.05, '#cfe4ea', 0, 1.05, -0.8);
    }
    this.g.add(k.mesh(), cam.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })));
  }

  donem(ad) {
    const d = DONEM[ad], c = (u, v) => ortak[u].value.set(v); this.ad = ad;
    ortak.uGunes.value.set(...d.gunes).normalize(); ortak.uGunesRenk.value.copy(d.isik); ortak.uOrtam.value.copy(d.ortam);
    c('uSis', d.sis); ortak.uSisYog.value = d.yog; ortak.uGolgeK.value = d.golge; c('uKok', d.kok); c('uUc', d.uc); c('uKuru', d.kuru); c('uKisaA', d.kisaA); c('uKisaB', d.kisaB); ortak.uKar.value = ad === 'kis' ? 1 : 0;
    this.gunes.position.copy(ortak.uGunes.value).multiplyScalar(100); this.gunes.color.copy(d.isik); this.gunes.intensity = d.dir; this.hem.intensity = d.hem;
    this.gm.uniforms.tepe.value.set(d.tepe); this.gm.uniforms.ufuk.value.set(d.ufuk); this.gm.uniforms.gun.value.set(d.gun); this.gm.uniforms.gece.value = ad === 'gece' ? 1 : 0;
    this.sahne.fog = new THREE.FogExp2(d.sis, d.yog * 1.1);
  }

  guncelle(d, oran, coskuHedef, makineSay, kaleYukari, kamera) {
    const t = ortak.uZaman.value;
    this.cosku.value += (coskuHedef - this.cosku.value) * Math.min(1, d * 1.5);
    const hedef = Math.floor(this.enCok * Math.min(1, 0.004 + 0.996 * oran ** 0.62)); this.seyirci.count += Math.sign(hedef - this.seyirci.count) * Math.min(Math.abs(hedef - this.seyirci.count), Math.ceil(this.enCok * d * 0.12));
    this.ledDoku.offset.x = (t * 0.03) % 1;
    const yanik = this.ad === 'gece' || this.ad === 'aksam' || oran > 0.5; this.lambaM.color.setHex(yanik ? 0xfffbe8 : 0x8d979b);
    this.kale.forEach((g, i) => { const y = g.userData.y += ((kaleYukari[i] ? 4.6 : 0) - g.userData.y) * Math.min(1, d * 5); g.position.y = y; });
    this.bayrak.forEach((b, i) => { const p = b.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(t * 5 + p.getX(k) * 9 + i) * 0.12 * p.getX(k)); p.needsUpdate = true; });
    this.makine.forEach((g, i) => { g.visible = i < makineSay; g.userData.lv.position.y = 3.35 + Math.sin(t * 1.6 + i) * 0.08; g.userData.lv.rotation.y = Math.atan2(kamera.x - g.position.x, kamera.z - g.position.z) - g.rotation.y; g.userData.h.material.opacity = 0.55 + 0.3 * Math.sin(t * 3); });
  }
}
