import { t as cev } from './dil.js';
// Stadyum. Beton kademeler ve çatı yuvarlatılmış dikdörtgen bir yol boyunca süpürülür; koltuk, makas, loca, kulübe gibi
// parçalar Blender modelidir (blender/tribun.py, saha.py) ve örneklemeyle çoğaltılır. o: tribün duvarından dışarı uzaklık (m).
import * as THREE from 'three';
import { Yap, tuval } from './yap.js';
import { ortak, ORTAK_KOD } from './cim.js';
import { golgeYap } from './goruntu.js';
import { EN, BOY, karma } from './saha.js';
import { dokulu, modelGeo, modelMal, modelMesh, modelCok, modelMalzeme, renkler, seyrelt } from './model.js';
import { SatisMakineleri, HALKA, TEKNE } from './satis.js';
import { YAPILAR } from './ekonomi.js';
import { DAR, GENIS, SUTUN, SATIR, MARKALAR, panoAtlas, duvarCiz, ledCiz } from './reklam.js';

export const IC = { x: 64, z: 42, r: 16 };           // tribün önündeki duvarın iç ölçüsü
export const MAKINELER = [[0, -39.2, 0], [0, 39.2, Math.PI], // ilki oyuncu tünelinin yanında
  [-60.8, 0, Math.PI / 2], [60.8, 0, -Math.PI / 2]];
export const TAKIMLAR = [
  { ad: cev('Sarı-kırmızı'), a: '#f5a800', b: '#a90f1d' }, { ad: cev('Sarı-lacivert'), a: '#f2c313', b: '#16255c' }, { ad: cev('Siyah-beyaz'), a: '#e9e7e0', b: '#1b1b1d' },
  { ad: cev('Bordo-mavi'), a: '#5fb4dc', b: '#6d1230' }, { ad: cev('Yeşil-beyaz'), a: '#efeee6', b: '#0f6a3a' }, { ad: cev('Kırmızı-beyaz'), a: '#efeee6', b: '#c11f2a' },
];

/** Tribün yazıları: uzun kenarlar, iki kale arkası, koreografi yazısı ve resmi */
const TRIBUN = [['SARI KIRMIZI', 'ASLAN', 'ASLAN', 'SARI KIRMIZI AŞK', 'aslan'], ['SARI LACİVERT', 'KANARYA', 'KANARYA', 'SARI LACİVERT AŞK', 'kus'], ['SİYAH BEYAZ', 'KARTAL', '', 'SİYAH BEYAZ AŞK', 'kus'], ['BORDO MAVİ', 'FIRTINA', '', 'BORDO MAVİ AŞK', ''], ['YEŞİL BEYAZ', 'YEŞİL', 'BEYAZ', 'YEŞİL BEYAZ AŞK', ''], ['KIRMIZI BEYAZ', 'KIRMIZI', 'BEYAZ', 'KIRMIZI BEYAZ AŞK', '']].map(l => l.map((y, i) => y && i < 4 ? cev(y) : y));
const R = (a, b = 1, c = 1) => new THREE.Color(a, b, c);
export const DONEM = {
  gunduz: { gunes: [0.45, 0.62, -0.35], isik: R(1.12, 1.03, 0.86), ortam: R(0.5, 0.57, 0.66), sis: 0xc3dbe8, yog: 0.0021, golge: 0.55, tepe: 0x2f7fc4, ufuk: 0xc7e0ec, gun: 0xfff3cf, kok: 0x16290d, uc: 0x8fae3c, kuru: 0xc9b65c, kisaA: 0x38752a, kisaB: 0x4b9035, dir: 2.7, hem: 1.7 },
  aksam: { gunes: [0.72, 0.36, -0.3], isik: R(1.35, 0.84, 0.5), ortam: R(0.46, 0.45, 0.58), sis: 0xe9c3a0, yog: 0.0028, golge: 0.6, tepe: 0x46608f, ufuk: 0xf6bd84, gun: 0xffd08a, kok: 0x2b210c, uc: 0xc99a35, kuru: 0xd46f2a, kisaA: 0x5c8a2a, kisaB: 0x78a336, dir: 2.7, hem: 1.4 },
  gece: { gunes: [0.2, 0.9, -0.25], isik: R(0.95, 1.02, 1.1), ortam: R(0.3, 0.36, 0.5), sis: 0x0e1626, yog: 0.0032, golge: 0.12, tepe: 0x050a18, ufuk: 0x18243d, gun: 0x9fb2d8, kok: 0x0b1a0c, uc: 0x7aa345, kuru: 0xa3ab5c, kisaA: 0x35852f, kisaB: 0x4aa03c, dir: 2.0, hem: 0.9 },
  kis: { gunes: [0.5, 0.42, -0.42], isik: R(1.0, 0.98, 0.98), ortam: R(0.66, 0.72, 0.82), sis: 0xdfe7ee, yog: 0.0045, golge: 0.35, tepe: 0x9fb6c9, ufuk: 0xe6edf2, gun: 0xffffff, kok: 0x26301f, uc: 0x93a56a, kuru: 0xb8b28a, kisaA: 0x47813c, kisaB: 0x5c994c, dir: 1.9, hem: 2.1 },
};

/** Gün akışı: oynama süresine göre 13 dakika gündüz, 3 dakika akşam, 6 dakika gece, 3 dakika şafak. s güneş, l projektör ışığı, x gecenin payı.
 *  Çimin kendi renkleri değişmez, yalnız üstüne düşen ışık değişir. */
export function gunAni(sure, ad) {
  if (ad === 'gece') return { s: 0, l: 1, x: 1, kizil: 0, sira: 1 };
  const t = sure % 1500, x = t < 780 ? 0 : t < 960 ? (t - 780) / 180 : t < 1320 ? 1 : 1 - (t - 1320) / 180;
  return { s: 1 - yum(0.12, 0.7, x), l: yum(0.3, 0.74, x), x, kizil: yum(0, 0.32, x) * (1 - yum(0.62, 0.95, x)), sira: Math.max(0, Math.min(1, (x - 0.24) / 0.42)) }; // projektörler güneş batmadan yanar, arada karanlık boşluk kalmaz
}
const PARLAK = { gunduz: 0, aksam: 0.75, gece: 1, kis: 0.3 }, _a = new THREE.Color(), _b = new THREE.Color();
const karis = (h, a, b, t) => h.set(a).lerp(_b.set(b), t);

// ---- Tribün yolu: s = 0 doğu kenarının ortası, saat yönünün tersine (önce +z)
const KA = IC.x - IC.r, KB = IC.z - IC.r, KR = IC.r, CEY = Math.PI / 2 * KR, PI = Math.PI;
const YOL = [[KB, t => [IC.x, t, 1, 0]], [CEY, KA, KB, 0], [2 * KA, t => [KA - t, IC.z, 0, 1]], [CEY, -KA, KB, 1], [2 * KB, t => [-IC.x, KB - t, -1, 0]], [CEY, -KA, -KB, 2], [2 * KA, t => [-KA + t, -IC.z, 0, -1]], [CEY, KA, -KB, 3], [KB, t => [IC.x, -KB + t, 1, 0]]];
const DUGUM = [0]; for (const y of YOL) DUGUM.push(DUGUM[DUGUM.length - 1] + y[0]);
const UZUN = DUGUM[9], BLOK_N = 44, BLOK = UZUN / BLOK_N;
function yolda(s, o = 0) {
  if (s < 0 || s > UZUN) s = ((s % UZUN) + UZUN) % UZUN; let i = 0; while (i < 8 && s > DUGUM[i + 1]) i++; const y = YOL[i], t = s - DUGUM[i];
  if (y.length === 2) { const [x, z, a, b] = y[1](t); return [x + a * o, z + b * o, a, b]; }
  const a = y[3] * PI / 2 + t / KR, c = Math.cos(a), b = Math.sin(a); return [y[1] + c * (KR + o), y[2] + b * (KR + o), c, b];
}
/** Modelin yeri: önü (Blender'da -Y) sahaya bakar */
const yerlestir = (s, o, y, olcek) => { const [x, z, a, b] = yolda(s, o); return [x, y, z, Math.atan2(-a, -b), ...(olcek ? [olcek] : [])]; };
/** a..b arasında düz yerde seyrek, köşede sık örnekler */
function ornek(a, b, n = 9) { const o = [a]; for (let i = 0; i < 18; i++) { const j = i % 9, k = (i - j) / 9 * UZUN, u = DUGUM[j] + k, L = YOL[j][0]; if (u > a + 1e-3 && u < b - 1e-3) o.push(u); if (j % 2) for (let q = 1; q < n; q++) { const s = u + L * q / n; if (s > a + 1e-3 && s < b - 1e-3) o.push(s); } } o.push(b); return o; }
/** o uzaklığında yolu `boy` metrelik modüllere böler: [s, ölçek] */
function modul(o, boy) { const l = []; YOL.forEach((y, i) => { const L = y.length === 2 ? y[0] : y[0] * (1 + o / KR), n = Math.max(1, Math.round(L / boy)); for (let k = 0; k < n; k++) l.push([DUGUM[i] + y[0] * (k + 0.5) / n, L / n / boy]); }); return l; }
// Gökyüzünü üst kat ve çatı kapatır: derine gidildikçe koyulaşır
const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const acik = (o, y) => y < 10.4 ? 1 - 0.62 * yum(3, 14.5, o) : 1 - 0.55 * yum(12, 30, o);

class Agac { // köşe toplayıcı: yer, doku, ton
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; }
  /** Yol boyunca bir şerit: A ve B [uzaklık, yükseklik], v0/v1 doku, k ton çarpanı */
  serit(S, A, B, v0, v1, uB = 1, k = 1) { const n = this.p.length / 3; for (const s of S) for (const [P, v] of [[A, v0], [B, v1]]) { const [x, z] = yolda(s, P[0]), t = k * acik(P[0], P[1]); this.p.push(x, P[1], z); this.u.push(s / uB, v); this.c.push(t, t, t); } for (let q = 0; q + 1 < S.length; q++) { const a = n + q * 2; this.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
/** Profili ([uzaklık, yükseklik] noktaları) yol boyunca süpürür. uB: dokunun yatay boyu (m), vB: dikey boyu; vB yoksa her yüz 0-1 */
function supur(profil, { uB = 4, vB = 4, ara = [[0, UZUN]], k = 1, n } = {}) { const g = new Agac(); for (const [a, b] of ara) { const S = ornek(a, b, n); let v = 0; for (let i = 0; i + 1 < profil.length; i++) { const A = profil[i], B = profil[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]); g.serit(S, A, B, vB ? v / vB : 0, vB ? (v + L) / vB : 1, uB, k); v += L; } } return g.geo(); }
const cubuk = (o, y, r) => [[o - r, y - r], [o - r, y + r], [o + r, y + r], [o + r, y - r], [o - r, y - r]];

const ALT = 15, UST = 17, SIRA = []; // koltuk sıraları: basamağın [uzaklığı, yüksekliği, derinliği, sonraki basamağa çıkışı]
for (let i = 0; i < ALT; i++) SIRA.push([0.6 + i * 0.85, 1.35 + i * 0.44, 0.85, i < ALT - 1 ? 0.44 : 0]);
for (let i = 0; i < UST; i++) SIRA.push([13.9 + i * 0.82, 11.4 + i * 0.6, 0.82, 0.6]);
// Basamaklardan oyulan yerler: blok sınırı -> [ilk sıra, son sıra, yarı genişlik]
const TUNEL = 32, CIK_ALT = [1, 7, 9, 13, 15, 21, 23, 29, 31, 35, 37, 43], CIK_UST = [0, 2, 8, 11, 14, 20, 22, 24, 30, 33, 36, 42], OYUK = new Map();
for (const k of CIK_ALT) OYUK.set(k, [6, 9, 1.28]); for (const k of CIK_UST) OYUK.set(k + 100, [ALT + 5, ALT + 8, 1.28]); OYUK.set(TUNEL, [0, 4, 2.3]);
const oyuk = (k, r) => { const q = OYUK.get(((k + BLOK_N) % BLOK_N) + (r < ALT ? 0 : 100)); return q && r >= q[0] && r <= q[1] ? q[2] : 0; };
const TUNEL_S = TUNEL * BLOK, TUNELSIZ = [[TUNEL_S + 2.2, TUNEL_S - 2.2 + UZUN]];

// Oyuncunun içinden geçemediği eşyalar: x, z, dönüş, yarı en, yarı boy
export const ENGEL = [];
const engel = (x, z, y, w, h) => ENGEL.push([x, z, y, w, h]);
/** Kale ağının yan ve arka duvarları (aynı biçim) */
export const KALE_DUVAR = [-1, 1].map(s => [[s * 54.53, 0, 0, 0.05, 3.74], [s * 53.5, 3.72, 0, 1.06, 0.06], [s * 53.5, -3.72, 0, 1.06, 0.06]]);
/** Dönük dikdörtgen engel: `o` içindeyse en yakın kenardan dışarı iter */
export function itele(o, mx, mz, my, w, h, ka = 0, pay = 0.3) {
  const c = Math.cos(my), s = Math.sin(my), dx = o.x - mx, dz = o.z - mz; let a = dx * c - dz * s - ka, b = dx * s + dz * c; w += pay; h += pay; if (Math.abs(a) >= w || Math.abs(b) >= h) return;
  if (w - Math.abs(a) < h - Math.abs(b)) a = a >= 0 ? w : -w; else b = b >= 0 ? h : -h; a += ka; o.x = mx + a * c + b * s; o.z = mz - a * s + b * c;
}
/** Oyuncu tünelinin sahaya açıldığı yer; içi z = -50'ye kadar gerçek bir odadır */
export const TUNEL_X = yolda(TUNEL_S)[0];
/** Açılır tünelin körüğü: makineler için dolu bir kutudur, içine girilmez */
export const TUNEL_BLOK = [...yolda(TUNEL_S, -1.6).slice(0, 2), 0, 1.95, 1.9];
/** Oturulacak yerler: x, z, göz yüksekliği, bakış yönü, erişim */
export const OTURAK = [];

const PANKART = ['HER TUTAM SAYILIR', 'BU ÇİM BİTECEK', 'MAKASINA KUVVET', 'SABRIN SONU BİÇERDÖVER', 'KES · SAT · GELİŞTİR', 'BİZ BU SAHANIN DELİSİYİZ'].map(y => cev(y));
const YAZI = DAR, TEKRAR = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };

export class Stadyum {
  constructor(sahne, tel, r) {
    this.yapi = {}; this.eski = { kulube: { value: 0 }, cati: { value: 0 } }; this.kolt = [new Uint8Array(BLOK_N).fill(1), new Uint8Array(BLOK_N).fill(1)]; this.yapim = []; this.hal = gunAni(0, 'gunduz'); this.yag = 0; this.yakT = 99; this.deneT = 99; this.lambaMal = modelMalzeme({ lamba: true });
    this.sahne = sahne; this.g = new THREE.Group(); sahne.add(this.g); this.tel = tel; this.r = r; this.cosku = { value: 0.15 }; ENGEL.length = OTURAK.length = 0;
    const gu = this.gunes = new THREE.DirectionalLight(0xffffff, 2.6); this.hem = new THREE.HemisphereLight(0xdcecff, 0x9c9a86, 1.6); this.karsi = new THREE.DirectionalLight(0xffffff, 0); sahne.add(gu, gu.target, this.hem, this.karsi); // karşı: geceleri öbür tribünün projektörleri
    // Gölge haritası dönem değişince bir kez çizilir, sonra bedavadır
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; gu.castShadow = true; gu.shadow.mapSize.setScalar(tel ? 2048 : 4096); Object.assign(gu.shadow.camera, { left: -112, right: 112, top: 90, bottom: -90, near: 40, far: 360 }); gu.shadow.normalBias = 0.12; gu.shadow.bias = -0.0004;
    this.dokular(); this.goky(); this.zemin(); this.tribun(); this.koltuklar(); this.parcalar(); this.cati(); this.ekranlar(); const once = this.g.children.length; this.kaleler(); this.kenar(); this.satis = new SatisMakineleri(this.g, MAKINELER); for (const m of this.g.children.slice(once)) golgeYap(m, true); this.bayraklar();
  }
  ek(geo, mal, golge = true) { const m = new THREE.Mesh(geo, mal); m.castShadow = golge; m.receiveShadow = true; this.g.add(m); return m; }
  cok(ad, yerler, ayar) { const l = modelCok(ad, yerler, ayar); this.g.add(...l); return l; }

  dokular() { const tel = this.tel;
    const M = (ek, a = {}) => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, ...ek, ...a });
    const benek = (c, w, h, n, koyu, acikR) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? koyu : acikR; c.globalAlpha = 0.03 + karma(i, 1) * 0.07; const b = 1 + karma(i, 2) * 5; c.fillRect(karma(i, 3) * w, karma(i, 4) * h, b, b); } c.globalAlpha = 1; };
    // beton: kalıp izleri, akıntı lekeleri, benek
    const beton = tuval(512, 512, (c, w, h) => { c.fillStyle = '#b4b1a7'; c.fillRect(0, 0, w, h); benek(c, w, h, 5000, '#5d5a52', '#fffdf2'); for (let i = 0; i < 26; i++) { const x = karma(i, 9) * w, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6b675e50'); g.addColorStop(0.6, '#6b675e18'); g.addColorStop(1, '#6b675e00'); c.fillStyle = g; c.fillRect(x, 0, 3 + karma(i, 8) * 16, h * (0.4 + karma(i, 7) * 0.6)); } c.strokeStyle = '#7d7a7060'; c.lineWidth = 2.5; for (const q of [1, 257]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, h); c.moveTo(0, q); c.lineTo(w, q); c.stroke(); } }, TEKRAR);
    this.mBeton = dokulu(M({ map: beton })); this.mBeton2 = dokulu(M({ map: beton, color: 0x8b8a86 }));
    const sac = tuval(256, 64, (c, w, h) => { c.fillStyle = '#d9dddf'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0); g.addColorStop(0, '#0004'); g.addColorStop(0.18, '#fff6'); g.addColorStop(0.5, '#fff0'); g.addColorStop(0.82, '#0001'); g.addColorStop(1, '#0005'); c.fillStyle = g; c.fillRect(i * 32, 0, 32, h); } c.fillStyle = '#0002'; c.fillRect(0, 0, w, 2); }, TEKRAR);
    this.mSac = M({ map: sac }); this.mSacAlt = M({ map: sac, color: 0x9aa3a8 });
    this.mCelik = new THREE.MeshStandardMaterial({ color: 0xbfc6ca, roughness: 0.35, metalness: 0.7, side: THREE.DoubleSide }); this.mKoyu = M({ color: 0x3a4146 });
    this.mCam = new THREE.MeshStandardMaterial({ color: 0xbfe0e8, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    this.duvarC = document.createElement('canvas'); this.duvarC.width = tel ? 4096 : 8192; this.duvarC.height = tel ? 160 : 320; this.duvarT = new THREE.CanvasTexture(this.duvarC); Object.assign(this.duvarT, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 8 }); this.mDuvar = dokulu(M({ map: this.duvarT }), 'boya');
    // loca camının ardı: sıcak ışıklı oda
    const oda = tuval(1024, 256, (c, w, h) => { for (let i = 0; i < 2; i++) { const x = i * 512, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6b4a2c'); g.addColorStop(0.55, i ? '#8d6239' : '#7a5a3c'); g.addColorStop(1, '#2a1c12'); c.fillStyle = g; c.fillRect(x, 0, 512, h); c.fillStyle = i ? '#4a1016' : '#3c2a1b'; c.fillRect(x + 300, 60, 130, 90); c.strokeStyle = '#d9a441'; c.lineWidth = 4; c.strokeRect(x + 300, 60, 130, 90); for (let k = 0; k < 3; k++) { const lx = x + 60 + k * 170, q = c.createRadialGradient(lx, 34, 2, lx, 40, 90); q.addColorStop(0, '#fff2c8'); q.addColorStop(0.12, '#ffd78e'); q.addColorStop(1, '#ffb84a00'); c.fillStyle = q; c.fillRect(x, 0, 512, h); } c.fillStyle = '#15100c'; c.fillRect(x + 40, 168, 190, 50); c.fillRect(x + 270, 186, 90, 40); c.fillRect(x + 395, 150, 60, 80); c.fillStyle = '#d8e6ee'; c.fillRect(x + 60, 80, 96, 56); c.fillStyle = '#2f7d3d'; c.fillRect(x + 66, 86, 84, 44); } c.fillStyle = '#ffffff12'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 190, 0); c.lineTo(i * 190 + 60, 0); c.lineTo(i * 190 - 40, h); c.lineTo(i * 190 - 100, h); c.fill(); } }, TEKRAR);
    this.mOda = M({ map: oda, emissiveMap: oda, emissive: 0xffffff, emissiveIntensity: 0.5 });
    // üst koridorun arka duvarı: büfe, kapı, tabela
    const arka = tuval(2048, 512, (c, w, h) => { c.fillStyle = '#c9ccca'; c.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? '#0000000c' : '#ffffff14'; c.fillRect(i * 32, 0, 16, h); } c.fillStyle = '#5b6266'; c.fillRect(0, 440, w, 72); c.fillStyle = '#2c3236'; for (const x of [120, 900]) { c.fillRect(x, 170, 170, 342); c.fillStyle = '#565f65'; c.fillRect(x + 10, 182, 72, 330); c.fillRect(x + 88, 182, 72, 330); c.fillStyle = '#2c3236'; } for (const [x, y, e] of [[380, cev('BÜFE'), 420], [1180, cev('ÇAY · SİMİT'), 520]]) { c.fillStyle = '#1b2023'; c.fillRect(x, 130, e, 250); const g = c.createLinearGradient(0, 200, 0, 380); g.addColorStop(0, '#fff0c0'); g.addColorStop(1, '#c98a3c'); c.fillStyle = g; c.fillRect(x + 16, 200, e - 32, 150); c.fillStyle = '#4a2c16'; for (let k = 0; k < 9; k++) c.fillRect(x + 30 + k * (e - 60) / 9, 250 + (k % 3) * 12, 22, 60); c.fillStyle = '#e9e4d6'; c.fillRect(x - 8, 350, e + 16, 26); c.fillStyle = '#f5c23a'; c.font = `700 56px ${YAZI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(y, x + e / 2, 166); } c.fillStyle = '#1f6a3a'; c.fillRect(1800, 90, 150, 60); c.fillStyle = '#fff'; c.font = `700 44px ${YAZI}`; c.fillText(cev('ÇIKIŞ'), 1875, 122, 136); }, TEKRAR);
    this.mArka = M({ map: arka, emissiveMap: arka, emissive: 0xffffff, emissiveIntensity: 0.12 });
  }

  goky() {
    this.gm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tepe: { value: R(0) }, ufuk: { value: R(0) }, gun: { value: R(0) }, uGunes: ortak.uGunes, uZaman: ortak.uZaman, gece: { value: 0 }, gunK: { value: 1 }, kapali: { value: 0 }, kizil: { value: 0 }, uBul: { value: 0 }, uBk: { value: 0 }, tB0: { value: null }, tB1: { value: null } },
      vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 tepe, ufuk, gun, uGunes; uniform float uZaman, gece, gunK, kapali, kizil, uBul, uBk; uniform sampler2D tB0, tB1;
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float g(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { vec3 n = normalize(d); float y = max(n.y, 0.);
          vec3 c = mix(ufuk, tepe, pow(y, .55)); float s = max(dot(n, uGunes), 0.);
          if (kizil > .01) { float az = dot(normalize(n.xz + 1e-4), normalize(uGunes.xz)) * .5 + .5; az *= az; vec3 u1 = mix(vec3(.30, .17, .27), vec3(1.10, .44, .10), az), u2 = mix(vec3(.13, .13, .30), vec3(.42, .20, .30), az), u3 = vec3(.035, .065, .20); float yy = sqrt(y); c = mix(c, yy < .45 ? mix(u1, u2, smoothstep(.0, .45, yy)) : mix(u2, u3, smoothstep(.45, .95, yy)), kizil * (1. - kapali)); }
          c += gun * (pow(s, 900.) * 3. + pow(s, 24.) * .22) * gunK;
          vec4 bl = vec4(0., 0., 0., 1.); if (uBul > .5 && n.y > 0.) { vec2 bu = n.xz / (1. + n.y) * .5 + .5; bl = mix(texture2D(tB0, bu), texture2D(tB1, bu), uBk); }
          vec2 p = n.xz / (y + .18) * 1.3 + uZaman * .004; float b = g(p) * .5 + g(p * 2.1) * .27 + g(p * 4.3) * .15 + g(p * 9.) * .08;
          float k = smoothstep(.5 - .45 * kapali, .8 - .35 * kapali, b) * smoothstep(.02, .25, y); if (uBul > .5) { float f = smoothstep(.0, .06, n.y); c = mix(c, c * bl.a + bl.rgb * mix(vec3(1.), vec3(1.05, .72, .74), kizil), f); k = 1. - bl.a; } else c = mix(c, mix(ufuk, gun, .55) * mix(1.05, .55 + .5 * b, kapali), k * mix(.85, .12, gece));
          vec2 q = n.xz / (y + .3) * 90.; float yl = step(.9965, h(floor(q))) * (1. - smoothstep(.1, .45, length(fract(q) - .5))); c += yl * gece * y * (1. - kapali) * (uBul > .5 ? bl.a : 1.);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const m = new THREE.Mesh(this.gokG = new THREE.SphereGeometry(1, 32, 18), this.gm); m.frustumCulled = false; m.renderOrder = 5; this.g.add(m);
  }

  zemin() {
    // Çimin çevresindeki tartan pist; ortası oyuk değil, sahanın altında kalır
    const g = new THREE.PlaneGeometry(EN + 40, BOY + 40).rotateX(-Math.PI / 2).translate(0, -0.03, 0);
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: ortak,
      vertexShader: 'out vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: `${ORTAK_KOD} in vec2 vP; out vec4 pc_fragColor; uniform sampler2D uDetay;
#define gl_FragColor pc_fragColor
        void main() { float u = distance(uGoz, vec3(vP.x, 0., vP.y)), yk = exp(-u * .12);
          vec3 r = vec3(.42, .145, .085) * (.86 + .2 * gur(vP * 1.3) + (uGV > .5 ? 0. : (gur(vP * 95.) - .5) * .6 * yk)); vec4 ta = vec4(.5), tb = vec4(.5); vec2 eg = vec2(0.); float ty = 0.;
          if (uGV > .5) { ty = exp(-u * .10); vec2 q = vP * 1.15; ta = texture(uDetay, q); tb = texture(uDetay, vP * .16 + .3); float t2 = texture(uDetay, vP.yx * 2.9).r; eg = vec2(texture(uDetay, q + vec2(.0012, 0.)).r, texture(uDetay, q + vec2(0., .0012)).r) - ta.r; r *= 1. + (tb.b - .5) * .35; r = mix(r, vec3(.60, .27, .19), smoothstep(.60, .80, ta.r) * .55 * ty); r = mix(r, vec3(.17, .055, .04), smoothstep(.42, .22, ta.r) * .60 * ty); r *= 1. + (t2 - .5) * .35 * ty; }
          float k = yuvKutu(vP, vec2(57.6, 36.), .01); r = mix(vec3(.55, .54, .5), r, smoothstep(.24, .26, k));
          r = mix(r, vec3(.8, .78, .72), (1. - smoothstep(.03, .06, abs(yuvKutu(vP, vec2(61.2, 39.6), 13.2)))) * (uGV > .5 ? .62 + .5 * smoothstep(.25, .6, ta.r * .6 + tb.b * .5) : .8)); r *= clamp(1. - dot(eg, uGunes.xz) * 2.6 * ty, .55, 1.6);
          if (uKar > .5) { float kn = gur(vP * .32) * .55 + gur(vP * 1.6) * .30 + gur(vP * 6.5) * .15, ku = smoothstep(.47, .68, kn + .16 * smoothstep(3.2, .3, k) + (ta.r - .5) * .22 * ty); r = mix(r, vec3(.70, .76, .85) * (.80 + .24 * tb.b + .16 * ta.r), ku * .84); } // kışın pistte rüzgârın savurduğu kar
          float su = uIslak * (.55 + .45 * smoothstep(.35, .7, gur(vP * .55))); r *= 1. - .42 * su;
          float gl = golge(vP); if (uGV > .5) gl *= mix(.12, 1., yakinGolge(vec3(vP.x, -.02, vP.y), rast1(gl_FragCoord.xy + uKare * 7.))); r = isik(r, gl, 1.); float bak = normalize(uGoz - vec3(vP.x, 0., vP.y)).y; r = mix(r, uSis * .9, su * .55 * pow(1. - bak, 4.));
          gl_FragColor = vec4(sisle(r, u), 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
        }` });
    const z = new THREE.Mesh(g, m); z.frustumCulled = false; this.g.add(z);
    // sahanın beton kenarlığı
    const k = new Yap(), a = EN / 2 + 0.12, b = BOY / 2 + 0.12;
    for (const s of [-1, 1]) k.kutu(EN + 0.48, 0.07, 0.24, '#b9b5a8', 0, -0.01, s * b).kutu(0.24, 0.07, BOY, '#b9b5a8', s * a, -0.01, 0);
    this.g.add(k.mesh(dokulu(new THREE.MeshLambertMaterial({ vertexColors: true }))));
  }

  /** Koltukların altındaki basamaklar ve katların beton gövdesi */
  tribun() {
    const b = new Agac(), basamak = [], burun = [], korkuluk = [[], []], q = (k, r) => (k * BLOK), g = this;
    for (let k = 0; k < BLOK_N; k++) SIRA.forEach(([o, y, der, dy], r) => {
      const a = k * BLOK + oyuk(k, r), e = (k + 1) * BLOK - oyuk(k + 1, r), S = ornek(a, e, 6);
      b.serit(S, [o, y], [o + der, y], 0, der / 4, 4, 0.86); if (dy) b.serit(S, [o + der, y], [o + der, y + dy], 0, dy / 4, 4, 1.04);
      if (!oyuk(k, r)) { // merdiven: iki sıra arasında yarım basamak, kenarı sarı
        const s = k * BLOK; if (dy) { basamak.push(yerlestir(s, o + der - 0.19, y + dy / 4, [1.16, dy / 2, 0.38])); burun.push(yerlestir(s, o + der - 0.37, y + dy / 2 + 0.006, [1.16, 1, 1]), yerlestir(s, o + der + 0.02, y + dy + 0.006, [1.16, 1, 1])); }
        const u = r < ALT ? 0 : 1, i = u ? r - ALT : r; if (i % 4 === 1 && !oyuk(k, r + 1) && !oyuk(k, r + 2) && i < (u ? UST : ALT) - 2) korkuluk[u].push(yerlestir(s, o, y));
      }
    });
    this.ek(b.geo(), this.mBeton);
    const kutu = (renk) => { const y = new Yap().kutu(1, 1, 1, renk); return y.geo(); }, duz = new THREE.MeshLambertMaterial({ vertexColors: true });
    const cz = this.duz = duz; this.cok(kutu('#8f8d86'), basamak, { mal: cz, golge: false }); this.cok(new Yap().kutu(1, 0.012, 0.05, '#e9b21c').geo(), burun, { mal: cz, golge: false });
    // merdiven ortasındaki korkuluklar: eğime uyan iki kemer
    [[0.85, 0.44], [0.82, 0.6]].forEach(([d, h], u) => { const y = new Yap(), P = i => [0, 0, -d * i - 0.42], H = i => h * i; for (const i of [0, 2]) y.arasi([0, H(i), P(i)[2]], [0, H(i) + 0.92, P(i)[2]], 0.024, 0.024, '#c4cbce', 6); for (const t of [0.5, 0.92]) y.arasi([0, H(0) + t, P(0)[2]], [0, H(2) + t, P(2)[2]], 0.024, 0.024, '#c4cbce', 6); this.cok(y.geo(), korkuluk[u], { mal: cz, golge: false }); });
    const S = (p, m, a, golge) => this.ek(supur(p, a), m, golge), D = [13.35, 7.95];
    // ön duvar ve üstündeki pervaz
    S([[0, 0], [0, 0.84]], this.mBeton2, { ara: TUNELSIZ }); S([[0, 0.84], [0, 1.42]], this.mDuvar, { uB: UZUN / 27, vB: 0, ara: TUNELSIZ }); /* yazılar panoların üstünde kalsın */ S([[-0.04, 1.42], [-0.04, 1.5], [0.42, 1.5], [0.42, 1.35], [0.6, 1.35]], this.mBeton, { ara: TUNELSIZ });
    // loca balkonu, loca camı, tavanı
    S([D, [13.35, 8.78]], this.mDuvar, { uB: UZUN / 16, vB: 0, k: 1.5 }); S([[13.32, 8.78], [13.32, 8.84], [13.52, 8.84], [13.52, 8.15], [15.66, 8.15]], this.mBeton); S([[15.62, 8.15], [15.62, 10.36]], this.mOda, { uB: 9.05, vB: 0, k: 2.2 }, false); S([[15.7, 10.38], [12.95, 10.38]], this.mBeton2, { k: 1.3 });
    // üst kat ön yüzü
    S([[12.95, 11.5], [12.95, 12.12]], this.mDuvar, { uB: UZUN / 16, vB: 0 }); S([[12.92, 12.12], [12.92, 12.18], [13.12, 12.18], [13.12, 11.4], [13.9, 11.4]], this.mBeton);
    // üst koridor, büfeler, dış kabuk
    S([[27.84, 21.6], [31, 21.6]], this.mBeton2); S([[31, 21.6], [31, 25.3]], this.mArka, { uB: 18.02, vB: 0, k: 1.6 }, false); S([[31.05, 25.3], [31.05, 0]], this.mSacAlt, { uB: 2 }); S([[30.9, 25.3], [30.9, 25.5], [31.1, 25.5]], this.mCelik);
    // korkuluklar: boru + cam
    for (const [o, y, ara] of [[0.2, 2.35, TUNELSIZ], [13.42, 9.3], [13.02, 12.62], [27.95, 22.7]]) { S(cubuk(o, y, 0.026), this.mCelik, { ara }); if (o !== 27.95) S([[o, y - 0.78], [o, y - 0.06]], this.mCam, { ara }, false); else for (const h of [0.4, 0.75]) S(cubuk(o, y - h, 0.016), this.mCelik, {}); }
    const dik = []; for (const [o, y, h] of [[0.2, 1.5, 0.85], [13.42, 8.8, 0.5], [13.02, 12.15, 0.47], [27.95, 21.6, 1.1]]) for (const [s] of modul(o, 1.6)) if (o > 1 || Math.abs(s - TUNEL_S) > 2.4) dik.push(yerlestir(s, o, y + h / 2, [1, h, 1])); this.cok(new Yap().kutu(0.045, 1, 0.045, '#c4cbce').geo(), dik, { mal: cz, golge: false });
    // katlar arasında dönen ışıklı yazı
    this.ledC = document.createElement('canvas'); this.ledC.width = this.tel ? 4096 : 8192; this.ledC.height = this.tel ? 96 : 192; this.ledDoku = new THREE.CanvasTexture(this.ledC); Object.assign(this.ledDoku, { ...TEKRAR, colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    this.ek(supur([[12.93, 10.4], [12.93, 11.5]], { uB: UZUN / 8, vB: 0 }), this.mLed = new THREE.MeshBasicMaterial({ map: this.ledDoku, side: THREE.DoubleSide }), false); for (const y of [10.38, 11.51]) S(cubuk(12.93, y, 0.04), this.mKoyu, {});
    // reklam panoları
    // Her pano ayrı bir markadır; 48 panoda 24 marka, aynısı stadyumun ancak öteki yakasında görünür. Uzun kenarların ortasındakiler dijitaldir, birlikte döner.
    const atlas = new THREE.CanvasTexture(panoAtlas(this.tel)); Object.assign(atlas, { ...TEKRAR, colorSpace: THREE.SRGBColorSpace, anisotropy: 16 }); this.dijital = atlas.clone(); this.dijital.needsUpdate = true;
    const ps = [[TUNEL_S + 2.6, TUNEL_S - 2.6 + UZUN]], N = 48, e = (UZUN - 5.2) / N, yap = l => { const g = new Agac(); for (const k of l) { const m = (k * 7) % MARKALAR.length, S0 = ps[0][0] + k * e, S1 = ornek(S0 + 0.03, S0 + e - 0.03, 9), u0 = (m % SUTUN) / SUTUN, v1 = 1 - Math.floor(m / SUTUN) / SATIR, n = g.u.length; g.serit(S1, [-0.62, 0.1], [-0.5, 0.98], v1 - 1 / SATIR + 0.0008, v1 - 0.0008); for (let i = n; i < g.u.length; i += 2) g.u[i] = u0 + (0.0008 + 0.9984 * (g.u[i] - S0 - 0.03) / (e - 0.06)) / SUTUN; } return g.geo(); };
    const orta = k => { const [x, z] = yolda(ps[0][0] + (k + 0.5) * e, 0); return Math.abs(x) < 26 && Math.abs(z) > 30; }, hep = [...Array(N).keys()], mal = (m, g) => dokulu(new (this.tel ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial)({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: g, side: THREE.DoubleSide, ...(this.tel ? {} : { roughness: 0.42, metalness: 0, envMapIntensity: 0.7 }) }), 'boya');
    this.mRek = mal(atlas, 0.25); this.mDij = mal(this.dijital, 0.7); this.ek(yap(hep.filter(k => !orta(k))), this.mRek); this.ek(yap(hep.filter(orta)), this.mDij); this.cok(new Yap().kutu(0.05, 0.95, 0.06, '#15191b').geo(), hep.map(k => yerlestir(ps[0][0] + k * e, -0.55, 0.55)), { mal: cz, golge: false }); S([[-0.5, 0.98], [-0.42, 1.0], [-0.3, 0.98], [-0.3, 0.04], [-0.62, 0.04], [-0.62, 0.1]], this.mKoyu, { ara: ps });
    this.cok('panoayak', modul(0, 2.2).filter(([s]) => Math.abs(s - TUNEL_S) > 3).map(([s]) => yerlestir(s, -0.3, 0, [1, 1, 0.5])), { golge: false });
  }

  koltuklar() {
    // Uzak koltuk: dört yüzlü sırt ve oturak. Yakındaki blokta Blender'daki ayrıntılı koltuk çizilir.
    const p = [], n = [], ix = [], r = [], yuz = (a, b, c, d, nr, k) => { const q = p.length / 3; for (const v of [a, b, c, d]) { p.push(...v); n.push(...nr); r.push(255, 255, 255, Math.round(255 * (typeof k === 'number' ? k : v[1] < 0.5 ? k[0] : k[1]))); } ix.push(q, q + 1, q + 2, q, q + 2, q + 3); };
    yuz([-0.21, 0.37, 0.05], [0.21, 0.37, 0.05], [0.19, 0.74, 0.0], [-0.19, 0.74, 0.0], [0, 0.13, 0.99], [0.55, 1]); yuz([-0.19, 0.74, 0.0], [0.19, 0.74, 0.0], [0.2, 0.8, -0.16], [-0.2, 0.8, -0.16], [0, 0.94, 0.35], 0.8);
    if (!this.tel) { yuz([0.21, 0.37, 0.05], [0.21, 0.4, -0.1], [0.2, 0.8, -0.16], [0.19, 0.74, 0], [1, 0, 0], 0.6); yuz([-0.21, 0.4, -0.1], [-0.21, 0.37, 0.05], [-0.19, 0.74, 0], [-0.2, 0.8, -0.16], [-1, 0, 0], 0.6); }
    const g = this.kUzak = new THREE.BufferGeometry(), nn = p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aRenk', new THREE.BufferAttribute(new Uint8Array(r), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(nn * 4).map((_, i) => i % 4 === 1 ? 140 : 0), 4, true)); g.setIndex(ix);
    const o = new THREE.Object3D(); this.koltuk = [];
    for (let k = 0; k < BLOK_N; k++) {
      const yer = []; const s0 = k * BLOK, s1 = s0 + BLOK, N = 24;
      SIRA.forEach(([ot, y], r) => {
        const kay = ot + 0.5, U = [0]; let onc = yolda(s0, kay); for (let i = 1; i <= N; i++) { const q = yolda(s0 + BLOK * i / N, kay); U.push(U[i - 1] + Math.hypot(q[0] - onc[0], q[1] - onc[1])); onc = q; }
        const bas = 0.72 + (oyuk(k, r) && oyuk(k, r) - 0.35), son = U[N] - 0.72 - (oyuk(k + 1, r) && oyuk(k + 1, r) - 0.35), adet = Math.floor((son - bas) / 0.53), adim = (son - bas) / adet;
        for (let i = 0, j = 0; i < adet; i++) { const u = bas + (i + 0.5) * adim; while (j < N - 1 && U[j + 1] < u) j++; const s = s0 + BLOK * (j + (u - U[j]) / (U[j + 1] - U[j])) / N, [x, z, a, b] = yolda(s, kay); yer.push([x, y, z, Math.atan2(-a, -b), r, s]); }
      });
      const m = new THREE.InstancedMesh(g, modelMal, yer.length); yer.forEach(([x, y, z, d], i) => { o.position.set(x, y, z); o.rotation.y = d; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, R(1)); }); m.computeBoundingSphere(); m.receiveShadow = true; m.userData.yer = yer; this.g.add(m); this.koltuk.push(m);
    }
  }
  /** Koltuk renkleri: bloklar sırayla iki renk, kenar sıraları beyaz; üst katta koltuklardan takımın adı. İki kat da yenilenince karşı tribünde koltuk kartlarıyla koreografi açılır. */
  koltukRenk() {
    const en = 960, boy = UST * 10, ad = TRIBUN[this.takim];
    const yazi = y => { const e = document.createElement('canvas'); e.width = en; e.height = boy; const k = e.getContext('2d', { willReadFrequently: true }); k.font = `700 ${boy * 0.86}px ${YAZI}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.translate(en / 2, boy * 0.53); k.scale(Math.min(1.9, (y.length > 7 ? 860 : 440) / k.measureText(y).width), 1); k.fillText(y, 0, 0); return k.getImageData(0, 0, en, boy).data; };
    // yan tribünler 96 m, kale arkaları 52 m; metin tribünün ortasına göre
    if (this._yt !== this.takim) { const uzun = yazi(ad[0], 1), kisa = ad.slice(1).map(q => yazi(q, 1)); this.koltukYazi = [[DUGUM[2] + KA, uzun], [DUGUM[6] + KA, uzun], [DUGUM[4] + KB, kisa[0]], [UZUN, kisa[1] || kisa[0]]].map(([o, d]) => [o, d, this.yaziKay(o, d)]); this.koreoL = null; if (this.tifo) Object.assign(this.tifo, { k: 0, hedef: 0, no: -1, sonra: -1 }), this.tifo.m.visible = false; this.koreo = { n: -1, t: 4, kol: this.koreo?.kol || new Int8Array(BLOK_N).fill(-1), sira: [] }; this.koreo.kol.fill(-1); }
    this._yt = this.takim; for (let b = 0; b < BLOK_N; b++) this.blokBoya(b);
  }
  /** Bir harfin çoğu merdivene denk gelip kayboluyorsa yazının ne kadar kaydırılacağı (m, en çok 2.5) */
  yaziKay(orta, d) {
    const en = 960, boy = UST * 10, dolu = new Uint8Array(en), sut = new Uint16Array(en), S = []; for (const m of this.koltuk) for (const y of m.userData.yer) { let u = y[5] - orta; if (u < -UZUN / 2) u += UZUN; if (y[4] >= ALT && Math.abs(u) < en / 20) S.push(Math.round(en / 2 + u * 10)); }
    S.sort((a, b) => a - b); for (let i = 1; i < S.length; i++) if (S[i] - S[i - 1] < 8) dolu.fill(1, S[i - 1], S[i]); for (let i = 0; i < en * boy; i++) if (d[i * 4 + 3] > 120) sut[i % en]++;
    const enAz = k => { let kotu = 1, t = 0, v = 0; for (let x = 0; x <= en; x++) if (x < en && sut[x]) { t += sut[x]; if (dolu[x + k]) v += sut[x]; } else if (t) { kotu = Math.min(kotu, v / t); t = v = 0; } return kotu; }; // en çok kaybolan harfin görünen payı
    let iyi = 0, p = enAz(0); if (p < 0.5) for (let k = 1; k <= 25; k++) for (const q of [k, -k]) { const e = enAz(q); if (e > p + 0.02) { p = e; iyi = q; } } return iyi / 10;
  }
  /** Bir tribün bloğunun koltukları. Bakımsız kat: rengi solmuş, lekeli, on beşte biri kırılıp gitmiş */
  blokBoya(b) {
    const t = TAKIMLAR[this.takim], A = new THREE.Color(t.a), B = new THREE.Color(t.b), W = new THREE.Color('#e4e1d8'), c = new THREE.Color(), resim = this.koreo.kol[b] >= 0 ? this.koreoCiz()[this.koreo.kol[b]] : null, solgun = new THREE.Color('#8f8a7c'), en = 960, boy = UST * 10, L = this.koltukYazi, m = this.koltuk[b], o = this._ko || (this._ko = new THREE.Object3D()), hal = this.kolt[0][b] * 2 + this.kolt[1][b], yerles = m.userData.hal !== hal; m.userData.hal = hal;
      m.userData.yer.forEach(([x0, y0, z0, d0, r, s], i) => {
        const h = karma(i * 31 + r, Math.round(s * 7)), yeni = this.kolt[r < ALT ? 0 : 1][b], h2 = yeni ? 1 : karma(i * 17 + 5, r * 41 + b); let sari = b % 2 === 0, beyaz = false;
        if (yerles) { o.position.set(x0, y0, z0); o.rotation.y = d0; o.scale.setScalar(h2 < 0.07 ? 1e-4 : 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
        if (r < ALT) beyaz = r === 0 || r === ALT - 1;
        else {
          const q = r - ALT; beyaz = q === 0 || q === UST - 1; for (const [orta, d, kay] of L) { let u = s - orta; if (u < -UZUN / 2) u += UZUN; const x = Math.round(en / 2 + (u - kay) * 10); if (Math.abs(u) < (orta === UZUN || orta === DUGUM[4] + KB ? 24 : 47)) { sari = d[((boy - 1 - Math.round((q + 0.5) * 10 - 0.5)) * en + Math.max(0, Math.min(en - 1, x))) * 4 + 3] > 120; break; } }
        }
        c.copy(beyaz ? (b % 2 && t.a > '#e' ? A : W) : sari ? A : B); if (!yeni) c.copy(h < 0.12 ? A : B).lerp(solgun, 0.42 + 0.34 * h2 + 0.16 * Math.sin(s * 0.7 + r * 0.6)).multiplyScalar(0.62 + 0.38 * karma(i, r + 7)); c.multiplyScalar(acik(SIRA[r][0], SIRA[r][1]) * (0.93 + 0.1 * h)); if (resim) { const u = Math.round((s - DUGUM[2]) * 10), q = Math.round((ALT + UST - 0.5 - r) * 10); if (u >= 0 && u < en) { const e = (q * en + u) * 4; c.setRGB(resim[e] / 255, resim[e + 1] / 255, resim[e + 2] / 255, THREE.SRGBColorSpace).multiplyScalar(acik(SIRA[r][0], SIRA[r][1]) * (0.95 + 0.08 * h)); } } m.setColorAt(i, c);
      }); m.instanceColor.needsUpdate = true; if (yerles) m.instanceMatrix.needsUpdate = true;
  }

  /** Koreografi resimleri: 96 m x 32 sıra, her koltuk bir kart. Hepsi burada çizilir, arma ve marka yoktur. */
  koreoCiz() {
    if (this.koreoL) return this.koreoL; const t = TAKIMLAR[this.takim], en = 960, boy = (ALT + UST) * 10, W = '#f3f1ea', [ad, , sene, slogan, hayvan] = TRIBUN[this.takim], ac = t.a, koyu = t.b;
    const ciz = f => { const e = document.createElement('canvas'); e.width = en; e.height = boy; const c = e.getContext('2d', { willReadFrequently: true }); c.textAlign = 'center'; c.textBaseline = 'middle'; f(c); return c.getImageData(0, 0, en, boy).data; };
    const yaz = (c, y, x, z, b, g, r, k) => { c.save(); c.font = `800 ${b}px ${YAZI}`; c.translate(x, z); c.scale(Math.min(2.2, g / c.measureText(y).width), 1); if (k) { c.strokeStyle = k; c.lineWidth = b * 0.16; c.lineJoin = 'round'; c.strokeText(y, 0, 0); } c.fillStyle = r; c.fillText(y, 0, 0); c.restore(); };
    const yildiz = (c, x, y, r, n = 5, ic = 0.4, don = -PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * PI / n, q = i % 2 ? r * ic : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
    const zemin = (c, n, a, b) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * en / n, 0, en / n + 1, boy); } };
    const aslan = (c, x, y, r) => { // önden aslan başı: yele, kulak, yüz
      c.fillStyle = W; yildiz(c, x, y, r * 1.1, 15, 0.8); c.fill(); c.fillStyle = ac; yildiz(c, x, y, r, 15, 0.78); c.fill(); for (const s of [-1, 1]) { c.fillStyle = koyu; c.beginPath(); c.arc(x + s * r * 0.44, y - r * 0.46, r * 0.17, 0, 7); c.fill(); } c.fillStyle = W; c.beginPath(); c.ellipse(x, y + r * 0.04, r * 0.5, r * 0.58, 0, 0, 7); c.fill();
      c.fillStyle = koyu; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.1, y - r * 0.12); c.lineTo(x + s * r * 0.38, y - r * 0.27); c.lineTo(x + s * r * 0.32, y - r * 0.06); c.fill(); } c.beginPath(); c.moveTo(x - r * 0.19, y + r * 0.14); c.lineTo(x + r * 0.19, y + r * 0.14); c.lineTo(x, y + r * 0.32); c.fill(); c.fillRect(x - r * 0.04, y + r * 0.3, r * 0.08, r * 0.14); c.lineWidth = r * 0.08; c.strokeStyle = koyu; c.beginPath(); c.arc(x - r * 0.15, y + r * 0.38, r * 0.15, 0, PI); c.arc(x + r * 0.15, y + r * 0.38, r * 0.15, PI, 0, true); c.stroke(); };
    const kus = (c, x, y, r, renk, kenar) => { // kanat açmış kuş (kanarya, kartal)
      const yol = () => { c.beginPath(); c.moveTo(x, y - r * 0.62); c.quadraticCurveTo(x + r * 0.2, y - r * 0.6, x + r * 0.2, y - r * 0.3); c.bezierCurveTo(x + r * 0.9, y - r * 0.75, x + r * 1.7, y - r * 0.8, x + r * 2.4, y - r * 0.55); for (let i = 0; i < 6; i++) { c.lineTo(x + r * (2.1 - i * 0.32), y + r * (0.02 + i * 0.09)); c.lineTo(x + r * (2.05 - i * 0.32), y - r * (0.12 - i * 0.07)); } c.lineTo(x + r * 0.24, y + r * 0.42); c.lineTo(x + r * 0.42, y + r * 0.98); c.lineTo(x, y + r * 0.84); c.lineTo(x - r * 0.42, y + r * 0.98); c.lineTo(x - r * 0.24, y + r * 0.42); for (let i = 5; i >= 0; i--) { c.lineTo(x - r * (2.05 - i * 0.32), y - r * (0.12 - i * 0.07)); c.lineTo(x - r * (2.1 - i * 0.32), y + r * (0.02 + i * 0.09)); } c.lineTo(x - r * 2.4, y - r * 0.55); c.bezierCurveTo(x - r * 1.7, y - r * 0.8, x - r * 0.9, y - r * 0.75, x - r * 0.2, y - r * 0.3); c.quadraticCurveTo(x - r * 0.2, y - r * 0.6, x, y - r * 0.62); c.closePath(); };
      yol(); c.lineWidth = r * 0.16; c.lineJoin = 'round'; c.strokeStyle = kenar; c.stroke(); c.fillStyle = renk; c.fill(); c.fillStyle = kenar; c.beginPath(); c.arc(x + r * 0.06, y - r * 0.42, r * 0.055, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + r * 0.18, y - r * 0.44); c.lineTo(x + r * 0.42, y - r * 0.34); c.lineTo(x + r * 0.17, y - r * 0.28); c.fill(); };
    // Koltuk kartları: üst kat 0-170, alt kat 170-320. Büyük resim iki katın arasındaki bez pankartadır (tifo).
    const l = [], cizgili = (c, y0, y1, a, b, eg = 0) => { c.fillStyle = a; c.fillRect(0, y0, en, y1 - y0); c.fillStyle = b; for (let i = -4; i < 14; i++) { c.beginPath(); c.moveTo(i * 80, y0); c.lineTo(i * 80 + 40, y0); c.lineTo(i * 80 + 40 + eg, y1); c.lineTo(i * 80 + eg, y1); c.fill(); } };
    l.push(ciz(c => { c.fillStyle = koyu; c.fillRect(0, 0, en, 170); yaz(c, slogan, 480, 90, 140, 860, ac); cizgili(c, 170, 320, ac, koyu); }));
    l.push(ciz(c => { c.fillStyle = W; c.fillRect(0, 0, en, 170); yaz(c, ad, 480, 90, 140, 860, koyu); cizgili(c, 170, 320, ac, koyu, 90); }));
    l.push(ciz(c => { c.fillStyle = ac; c.fillRect(0, 0, en, 320); yaz(c, slogan, 480, 90, 140, 860, koyu); c.fillStyle = koyu; c.fillRect(0, 170, en, 150); }));
    l.push(ciz(c => { c.fillStyle = koyu; c.fillRect(0, 0, en, 320); c.fillStyle = W; for (const x of [170, 325, 480, 635, 790]) { yildiz(c, x, 92, 82); c.fill(); } yaz(c, sene || ad, 480, 250, 130, sene ? 420 : 800, ac); }));
    const bez = f => { const e = document.createElement('canvas'); e.width = this.tel ? 1024 : 2048; e.height = e.width * 0.34; const c = e.getContext('2d'); c.scale(e.width / 1000, e.width / 1000); c.textAlign = 'center'; c.textBaseline = 'middle'; f(c); c.fillStyle = '#0001'; for (let i = 1; i < 12; i++) c.fillRect(i * 1000 / 12, 0, 1.2, 340); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    this.tifoT?.forEach(q => q.dispose()); this.tifoT = [
      bez(c => { const g = c.createRadialGradient(500, 170, 20, 500, 170, 560); g.addColorStop(0, ac); g.addColorStop(1, koyu); c.fillStyle = g; c.fillRect(0, 0, 1000, 340); c.save(); c.globalAlpha = 0.28; c.fillStyle = W; for (let i = 0; i < 24; i++) { const q = i / 24 * PI * 2; c.beginPath(); c.moveTo(500, 170); c.lineTo(500 + Math.cos(q) * 900, 170 + Math.sin(q) * 900); c.lineTo(500 + Math.cos(q + 0.12) * 900, 170 + Math.sin(q + 0.12) * 900); c.fill(); } c.restore(); if (hayvan === 'aslan') aslan(c, 500, 170, 150); else if (hayvan === 'kus') kus(c, 500, 158, 150, koyu === '#1b1b1d' ? '#1b1b1d' : ac, W); else { c.fillStyle = W; yildiz(c, 500, 182, 165); c.fill(); c.fillStyle = koyu; yildiz(c, 500, 182, 118); c.fill(); }
        const [sol, sag] = hayvan === 'aslan' ? [cev('ASLAN'), cev('YUVASI')] : ad.includes(' ') ? ad.split(' ') : [ad, ad]; if (hayvan !== 'kus') { yaz(c, sol, 180, 176, 120, 290, W, koyu); yaz(c, sag, 820, 176, 120, 290, W, koyu); } }),
      bez(c => { c.fillStyle = W; c.fillRect(0, 0, 1000, 340); c.fillStyle = koyu; c.fillRect(0, 0, 1000, 26); c.fillRect(0, 314, 1000, 26); c.fillStyle = ac; c.fillRect(0, 26, 1000, 18); c.fillRect(0, 296, 1000, 18); yaz(c, cev('BU ÇİMLER'), 500, 118, 122, 860, koyu); yaz(c, cev('SENİNLE GÜZEL'), 500, 232, 122, 900, ac, koyu); })];
    return this.koreoL = l;
  }
  /** Dev bez pankart: alt tribünün önünden yukarı doğru açılır. no: hangi resim, -1 toplar */
  tifoAc(no) {
    this.koreoCiz(); if (!this.tifo) { if (no < 0) return; const g = new THREE.PlaneGeometry(1, 1, 60, 16), mal = dokulu(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 'bez'); this.tifo = { m: this.ek(g, mal, false), k: 0, hedef: 0, no: -1, sonra: -1 }; }
    const m = this.tifo; if (no < 0) { m.hedef = 0; m.sonra = -1; } else if (!m.k) { m.no = no; m.hedef = 1; } else { m.hedef = 0; m.sonra = no; }
  }
  tifoYay() {
    const { m, k, no } = this.tifo; m.visible = k > 0; if (!k || no < 0) return; const p = m.geometry.attributes.position, en = 46, t = this.tifoT[no]; if (m.material.map !== t) { const ilk = !m.material.map; m.material.map = t; if (ilk) m.material.needsUpdate = true; }
    for (let j = 0; j <= 16; j++) for (let i = 0; i <= 60; i++) { const u = i / 60, v = 1 - j / 16, q = v * k, n = j * 61 + i, kat = 0.16 * Math.sin(u * 38 + q * 3) * (0.35 + 0.65 * q) + 0.1 * Math.sin(u * 11 + q * 7); p.setXYZ(n, (0.5 - u) * en, 1.85 + q * 10.35 - 0.55 * Math.sin(q * PI) + 0.62 + kat * 0.6, IC.z + 0.15 + q * 12.55 - kat * 0.5); m.geometry.attributes.uv.setXY(n, u, q); }
    p.needsUpdate = m.geometry.attributes.uv.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
  }
  /** Koreografi: iki koltuk katı da yenilendiyse açılır, birkaç dakikada bir blok blok dalgayla değişir */
  koreoAdim(d) {
    const k = this.koreo, m = this.tifo; if (!k) return; if (m && m.k !== m.hedef) { m.k = Math.max(0, Math.min(1, m.k + (m.hedef > m.k ? d / 2.6 : -d / 1.4))); if (!m.k && m.sonra >= 0) { m.no = m.sonra; m.sonra = -1; m.hedef = 1; } this.tifoYay(); } const ol = this.yapi.alt && this.yapi.ust && !this.yapim.length; if (!ol) { if (k.n >= 0) { k.n = -1; k.t = 4; k.sira = []; this.tifoAc(-1); for (let b = 0; b < BLOK_N; b++) if (k.kol[b] >= 0) { k.kol[b] = -1; this.blokBoya(b); } } return; }
    if (k.sira.length) { if ((k.bek = (k.bek || 0) - d) <= 0) { k.bek = 0.09; const [b, n] = k.sira.shift(); k.kol[b] = n; this.blokBoya(b); } return; } if ((k.t -= d) > 0) return;
    k.n = (k.n + 1) % 5; k.t = k.n === 4 ? 50 : 100; this.tifoAc(k.n === 0 ? 0 : k.n === 2 ? 1 : -1); const i0 = Math.floor(DUGUM[2] / BLOK), i1 = Math.floor((DUGUM[3] - 0.01) / BLOK); for (let b = i0; b <= i1; b++) k.sira.push([b, k.n === 4 ? -1 : k.n]);
  }

  parcalar() {
    this.cok('cikis1', CIK_ALT.map(k => yerlestir(k * BLOK, SIRA[6][0], SIRA[6][1]))); this.cok('cikis2', CIK_UST.map(k => yerlestir(k * BLOK, SIRA[ALT + 5][0], SIRA[ALT + 5][1])));
    const l = modul(13.5, 4.5).map(([s, k]) => yerlestir(s, 13.5, 8.15, [k, 1, 1])); this.cok('loca', l); if (!this.tel) this.cok('locakoltuk', l, { golge: false, lod: 0 }); /* camın ardında, hiç yaklaşılmaz */
    this.cok('tunel', [yerlestir(TUNEL_S, 0, -0.02)], { bol: 1 }); const [tx, tz] = yolda(TUNEL_S, -1.6); for (const s of [-1, 1]) engel(tx + s * 1.78, tz, 0, 0.16, 1.85);
    // tribünden sarkan bez pankartlar
    const p = tuval(1024, 1024, (c, w, h) => PANKART.forEach((y, i) => { const e = h / PANKART.length, t = i * e; c.fillStyle = ['#f3efe2', '#a90f1d', '#f5b51c'][i % 3]; c.fillRect(0, t, w, e); c.fillStyle = ['#a90f1d', '#f5b51c', '#7c0b16'][i % 3]; c.font = `700 ${e * 0.72}px ${YAZI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(y).width; c.save(); c.translate(w / 2, t + e * 0.54); c.scale(Math.min(1.5, (w - 60) / m), 1); c.fillText(y, 0, 0); c.restore(); c.fillStyle = '#0003'; for (let k = 0; k < 9; k++) c.fillRect(k * w / 8 - 2, t + 4, 5, 9); }));
    const pm = dokulu(new THREE.MeshLambertMaterial({ map: p, side: THREE.DoubleSide }), 'bez');
    [[8, 0], [10.6, 1], [13.6, 2], [28.6, 3], [30.8, 0], [34.6, 5], [37, 4], [0.45, 2], [22.6, 1], [20.8, 5]].forEach(([k, i], q) => { const g = new THREE.PlaneGeometry(7.6, 1.05, 24, 3), a = g.attributes.position, uv = g.attributes.uv; for (let v = 0; v < a.count; v++) { const alt = 0.5 - a.getY(v) / 1.05; a.setZ(v, 0.05 + alt * 0.07 * Math.sin(a.getX(v) * 3 + q) + alt * 0.05); a.setY(v, a.getY(v) - 0.05 * Math.sin((a.getX(v) + 3.8) / 0.95 * PI) ** 2 * (1 - alt)); uv.setY(v, 1 - (i + 1 - uv.getY(v)) / PANKART.length); } g.computeVertexNormals(); const m = this.ek(g, pm, false), [x, y, z, d] = yerlestir(k * BLOK, 13.3, 8.88); m.position.set(x, y, z); m.rotation.y = d; });
  }

  cati() {
    const T = o => 23.25 + (o - 10) * 5 / 21, S = (p, m, a, golge) => this.ek(supur(p, { n: 12, ...a }), m, golge);
    S([[14.5, T(14.5) + 0.42], [31.7, T(31.7) + 0.42]], this.mSac, { uB: 4, vB: 40 }); S([[14.5, T(14.5) + 0.2], [31.7, T(31.7) + 0.2]], this.mSacAlt, { uB: 4, vB: 40, k: 1.7 }, false);
    // uçtaki beş metre ışık geçirir
    this.mPoli = new THREE.MeshLambertMaterial({ color: 0xe6f1f5, transparent: true, opacity: 0.62, side: THREE.DoubleSide, emissive: 0x9fb8c4, emissiveIntensity: 0.25, depthWrite: false }); S([[9.7, T(9.7) + 0.3], [14.5, T(14.5) + 0.3]], this.mPoli, {}).receiveShadow = false;
    this.bantRenk = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }); S([[9.62, 23.12], [9.62, 23.62]], this.bantRenk, {}, false); S([[9.62, 23.62], [9.62, 23.72], [10.05, 23.72], [10.05, 23.05], [9.62, 23.05], [9.62, 23.12]], this.mCelik, {});
    for (const o of [12, 14.5, 17.5, 20.5, 23.5, 26.5, 29.5]) S(cubuk(o, T(o) + 0.1, 0.075), this.mCelik, {}, false);
    const blok = [...Array(BLOK_N).keys()]; this.cok('makas', blok.map(k => yerlestir(k * BLOK, 0, 0)), { mal: modelMalzeme({ eski: this.eski.cati }) });
    const ekranda = k => [0, 43, 21, 22].includes(k); this.cok('isikkume', blok.filter(k => !ekranda(k)).map(k => yerlestir((k + 0.5) * BLOK, 10.5, 22.35)), { golge: false, mal: this.lambaMal }); this.cok('hoparlor', blok.filter(k => k % 4 === 2 && k !== 42 && k !== 2).map(k => yerlestir(k * BLOK, 12.3, 21.7)), { golge: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = modelMesh('direk', this.lambaMal); m.position.set(sx * 84, 0, sz * 62); m.rotation.y = Math.atan2(-sx * 84, -sz * 62); this.g.add(m); }
  }

  ekranlar() {
    this.ekC = document.createElement('canvas'); this.ekC.width = 1024; this.ekC.height = 400; this.ekT = new THREE.CanvasTexture(this.ekC); this.ekT.colorSpace = THREE.SRGBColorSpace; this.ekT.anisotropy = 4; const mal = new THREE.MeshBasicMaterial({ map: this.ekT });
    for (const s of [0, UZUN / 2]) { const [x, , z, d] = yerlestir(s, 10.7, 0), g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(20, 7.8), mal); g.position.set(x, 18.3, z); g.rotation.y = d; m.position.z = 0.02; const c = modelMesh('skor'); c.receiveShadow = true; g.add(m, c); this.g.add(g); }
  }
  ekran(satir1, satir2, satir3) {
    this._ek = [satir1, satir2, satir3]; const c = this.ekC.getContext('2d');
    if (this.yapi.skor === false) { // eski tabela: yer yer sönmüş ampullerden yazı
      c.fillStyle = '#0b0c0a'; c.fillRect(0, 0, 1024, 400); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#d99a2b'; c.font = `700 190px ${DAR}`; c.fillText(satir1, 512, 150, 940); c.font = `700 72px ${DAR}`; c.fillText(satir2, 512, 308, 940);
      c.fillStyle = '#0b0c0a'; for (let i = 0; i < 1024; i += 9) c.fillRect(i, 0, 3, 400); for (let j = 0; j < 400; j += 9) c.fillRect(0, j, 1024, 3); for (let i = 0; i < 46; i++) c.fillRect(Math.floor(karma(i, 3) * 114) * 9, Math.floor(karma(i, 5) * 44) * 9, karma(i, 6) < 0.2 ? 9 * 13 : 9 * 3, 9 * (karma(i, 8) < 0.3 ? 4 : 1)); this.ekT.needsUpdate = true; return;
    } c.fillStyle = '#0a120d'; c.fillRect(0, 0, 1024, 400); c.textAlign = 'center'; c.textBaseline = 'middle';
    const t = TAKIMLAR[this.takim ?? 0]; c.fillStyle = t.b; c.fillRect(0, 0, 1024, 14); c.fillRect(0, 386, 1024, 14); c.fillStyle = t.a; c.fillRect(0, 14, 1024, 5); c.fillRect(0, 381, 1024, 5); c.fillStyle = '#fff'; c.font = `800 168px ${GENIS}`; c.fillText(satir1, 512, 142, 960);
    c.fillStyle = '#eef2e6'; c.font = `700 62px ${DAR}`; c.fillText(satir2, 512, 268);
    c.fillStyle = t.a; c.font = `700 40px ${DAR}`; c.letterSpacing = '4px'; c.fillText(satir3, 512, 336, 980); c.letterSpacing = '0px';
    this.ekT.needsUpdate = true;
  }

  kaleler() {
    const ag = tuval(256, 256, (c, w) => { c.strokeStyle = '#fffffff0'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, w); c.moveTo(0, i * w / 8); c.lineTo(w, i * w / 8); c.stroke(); } c.fillStyle = '#fff'; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) c.fillRect(i * w / 8 - 4, j * w / 8 - 4, 8, 8); }, TEKRAR);
    const am = new THREE.MeshBasicMaterial({ map: ag, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xe8e8e8 }), W = 3.68, H = 2.46;
    // ağ: dört köşe arasında kendi ağırlığıyla sarkan yüzey
    const yuz = (a, b, c, d, u, v, sark, dis = [0, 0, 0]) => { const g = new THREE.PlaneGeometry(1, 1, 20, 10), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.5, y = p.getY(i) + 0.5, q = [0, 1, 2].map(k => (a[k] * (1 - x) + b[k] * x) * (1 - y) + (d[k] * (1 - x) + c[k] * x) * y), s = Math.sin(x * PI) * Math.sin(y * PI) * sark; p.setXYZ(i, q[0] + dis[0] * s, q[1] + dis[1] * s, q[2] + dis[2] * s); t.setXY(i, x * u, y * v); } return new THREE.Mesh(g, mal); }; let mal;
    this.kale = [-1, 1].map(s => {
      const vur = { value: new THREE.Vector3() }, vurT = { value: 9 }; mal = am.clone(); mal.onBeforeCompile = q => { q.uniforms.uVur = vur; q.uniforms.uVurT = vurT; q.vertexShader = 'uniform vec3 uVur; uniform float uVurT;\n' + q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; float ag = distance(position.xy, uVur.xy); transformed.z -= uVur.z * .75 * exp(-ag * ag * .9 - uVurT * 3.2) * cos(uVurT * 13. - ag * 2.) * step(.25, -position.z);'); };
      const g = new THREE.Group(), k = modelMesh('kale'); k.castShadow = true; k.receiveShadow = true; g.add(k);
      g.add(yuz([-W, 0.04, -2.06], [W, 0.04, -2.06], [W, H - 0.12, -1.02], [-W, H - 0.12, -1.02], 7.6, 2.8, 0.22, [0, -0.15, -1]), yuz([-W, H - 0.12, -1.02], [W, H - 0.12, -1.02], [W, H, 0], [-W, H, 0], 7.6, 1.1, 0.14, [0, -1, 0])); for (const x of [-W, W]) g.add(yuz([x, 0.04, -2.06], [x, 0.04, 0], [x, H, 0], [x, H - 0.12, -1.02], 2, 2.6, 0.10, [Math.sign(x), 0, 0]));
      g.position.x = s * 52.5; g.rotation.y = -s * PI / 2; Object.assign(g.userData, { y: 0, vur, vurT }); this.g.add(g); return g;
    });
    this.cok('korner', [-52.5, 52.5].flatMap(x => [-34, 34].map(z => [x, 0, z, 0])), { bol: 1, golge: false });
  }

  /** Saha kenarındaki eşyalar ve altlarındaki yumuşak gölge */
  kenar() {
    const leke = tuval(64, 64, c => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, '#000c'); g.addColorStop(0.6, '#0006'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), lm = this.mLeke = new THREE.MeshBasicMaterial({ map: leke, transparent: true, opacity: 0.55, depthWrite: false }), lg = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2);
    const lekeler = [], koy = (ad, yer, golgeEn = 0, golgeBoy = 0, e = 0, f = e, mal = modelMal) => { this.cok(ad, yer.map(([x, z, d = 0, s = 1]) => [x, -0.03, z, d, s]), { bol: 1, mal }); for (const [x, z, d = 0] of yer) { if (golgeEn) lekeler.push([x, -0.018, z, d, [golgeEn, 1, golgeBoy]]); if (e) engel(x, z, d, e, f); } };
    const zK = -40.72, kul = [[-18.5, zK, 0], [9.6, zK, 0]]; koy('kulube', kul, 9, 3.4, 3.95, 1.05, modelMalzeme({ eski: this.eski.kulube })); this.mCamK = this.mCam.clone(); const cam = modelCok('kulube_cam', kul.map(([x, z, d]) => [x, -0.03, z, d]), { mal: this.mCamK, bol: 1, golge: false }); cam.forEach(m => { m.receiveShadow = false; m.renderOrder = 3; }); this.g.add(...cam);
    koy('kamera', [[-15.5, 39.7, PI + 0.2], [19, 39.7, PI - 0.25], [-58.9, 21.5, PI / 2 + 0.5], [58.9, -21.5, -PI / 2 + 0.5], [30, -39.5, 0.1]], 1.5, 1.5, 0.5);
    koy('cizgiaraba', [[-7.4, 38.4, 2.4]], 1, 1.9, 0.45, 0.75); koy('elarabasi', [[-5.6, 39.9, 0.7], [59.6, 8.4, 2.2]], 1.2, 2.1, 0.45, 0.8); koy('hortum', [[8.2, 39.9, PI + 0.3], [-60.1, -13, PI / 2]], 1.2, 1.1, 0.45);
    koy('manken', [0, 1, 2, 3].map(i => [24.2 + i * 0.62, 38.9 + i * 0.05, PI - 0.1]), 0.6, 0.5); engel(25.1, 38.95, 0, 1.3, 0.25);
    const top = []; for (const [x, z, n] of [[-59.4, 8.2, 7], [59.4, -8.4, 7], [22, 39.4, 5], [-24.5, -39.4, 6], [16.5, -39, 4]]) for (let i = 0; i < n; i++) top.push([x + (karma(i, 40 + n + x) - 0.5) * 1.5, z + (karma(i, 90 + n + x) - 0.5) * 1.3, karma(i, 7) * 6]); for (const s of [-1, 1]) top.push([s * 41.5, 0.4 * s, 1], [s * 58.6, s * 4.9, 2]); this.topYer = top;
    koy('suluk', [[-13.4, -39.7, 0.1], [4.7, -39.7, -0.2], [-35.1, 39.7, 0.4], [60.1, 15.2, 1.5]], 0.6, 0.5); koy('taktik', [[-24.2, 39.6, PI - 0.25]], 1.6, 1.2, 0.6, 0.35); koy('copkutu', [[33.4, 40.5, PI], [-29.5, -40.5, 0]], 1.6, 0.7, 0.7, 0.24); koy('minikale', [[-16.8, 39.8, PI + 0.1], [59.7, 22.5, -PI / 2]], 1.8, 0.9); for (const [x, z, y] of [[-16.8, 40.1, PI + 0.1], [60, 22.5, -PI / 2]]) engel(x, z, y, 0.82, 0.32);
    koy('cantaci', [[-27.5, 39.5, 2.9], [40.6, -39.4, 0.2]], 1.7, 1.1, 0.4, 0.25); koy('engelcik', [0, 1, 2, 3, 4].map(i => [13.2 + i * 0.95, 39.9 - (i % 2) * 0.1, PI / 2 + 0.05 * (i % 3)]), 0.8, 0.3); koy('koni', [...[0, 1, 2, 3, 4, 5].map(i => [28.5 + i * 0.9, 39.6, i]), [-60.3, 10.5, 1], [-60, 10.9, 2], [60.2, -10.6, 0], [-28, -39.2, 1], [-28.8, -39.3, 2], [-29.6, -39.2, 0]], 0.4, 0.4); const bank = [[-59.8, 14, 0], [59.8, 14, 0], [-59.8, -20, 0], [59.8, -14, 0], [-34, 39.9, 0], [36, 39.9, 0], [-38, -39.9, 0], [38, -39.9, 0]]; koy('bank', bank, 0.6, 0.6, 0.2);
    for (const [x, z] of bank) OTURAK.push({ x, z, y: 1.2, yon: Math.atan2(x, z), er: 1.35 }); for (const [x, z] of kul) for (let i = 0; i < 9; i++) OTURAK.push({ x: x - 3.2 + i * 0.8, z: z - 0.2, y: 1.27, yon: PI, er: 2 });
    this.cok(lg, lekeler, { mal: lm, bol: 1, golge: false }).forEach(m => { m.receiveShadow = false; m.renderOrder = 1; });
  }

  bayraklar() {
    const g = new THREE.PlaneGeometry(1, 1, 10, 3).translate(0.5, -0.5, 0), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), cosku = this.cosku;
    m.onBeforeCompile = s => { s.uniforms.uZaman = ortak.uZaman; s.uniforms.uCosku = cosku; s.vertexShader = 'uniform float uZaman, uCosku;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'float bf = uZaman * 5.2 + dot(instanceMatrix[3].xz, vec2(.37, .71)); float bg = position.x * 7.5 - bf + position.y * 1.3; vec3 objectNormal = normalize(vec3(-cos(bg) * .75 * position.x - .1, 0., 1.));').replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.z += sin(bg) * .1 * position.x * (1. + uCosku); transformed.y -= position.x * position.x * .13 + .03 * sin(bg * .7) * position.x;'); };
    const yer = [], direk = []; for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) yer.push([x, 1.5, z, 0.6, 0.45, 0.33]); for (let k = 0; k < BLOK_N; k++) { const [x, y, z] = yerlestir(k * BLOK, 10, 26.9); yer.push([x, y, z, 0.6 + (k % 3) * 0.12, 2.7, 1.8]); direk.push([x, 25.3, z, 0]); }
    const b = this.bayrak = new THREE.InstancedMesh(g, m, yer.length), o = new THREE.Object3D(); yer.forEach(([x, y, z, d, e, h], i) => { o.position.set(x, y, z); o.rotation.y = d; o.scale.set(e, h, 1); o.updateMatrix(); b.setMatrixAt(i, o.matrix); b.setColorAt(i, R(1)); }); b.frustumCulled = false; this.g.add(b); this.cok(new Yap().sil(0.045, 0.06, 3.4, '#d7dcde', 0, 0, 0, 0, 0, 0, 6).kure(0.09, '#f2c23a', 0, 1.72, 0, 1, 6).geo(), direk, { mal: this.duz, golge: false });
  }

  renk(i) {
    const t = TAKIMLAR[i] || TAKIMLAR[0]; this.takim = TAKIMLAR[i] ? i : 0; renkler.uTakimA.value.set(t.a); renkler.uTakimB.value.set(t.b); this.bantRenk.color.set(t.a); this.koltukRenk();
    const koyu = '#' + new THREE.Color(t.b).multiplyScalar(0.55).getHexString(); duvarCiz(this.duvarC.getContext('2d'), this.duvarC.width, this.duvarC.height, t.a, t.b, koyu); ledCiz(this.ledC.getContext('2d'), this.ledC.width, this.ledC.height, t.a, t.b); this.ledDoku.needsUpdate = true; if (this._ek) this.ekran(...this._ek);
    this.duvarT.needsUpdate = true; const A = new THREE.Color(t.a), B = new THREE.Color(t.b); for (let k = 0; k < BLOK_N + 4; k++) this.bayrak.setColorAt(k, k % 2 ? B : A); this.bayrak.instanceColor.needsUpdate = true; this.r.shadowMap.needsUpdate = true;
  }

  /** Satış halkasının merkezi */
  satisYeri(i) { const [x, z, y] = MAKINELER[i], c = Math.cos(y), s = Math.sin(y); return { i, x: x + HALKA.x * c + HALKA.z * s, z: z - HALKA.x * s + HALKA.z * c, r: HALKA.r, tekne: [x + TEKNE[0] * c + TEKNE[2] * s, TEKNE[1], z - TEKNE[0] * s + TEKNE[2] * c] }; }

  // ---- Eskiden yeniye: paran oldukça yenilenen yerler (ekonomi.js, YAPILAR). k: 0 bakımsız, 1 yenilenmiş
  /** Hepsini bir anda kurar: `l` yenilenmiş olanların listesi */
  yapiKur(l) { this.yapim.length = 0; this.kolt[0].fill(+l.includes('alt')); this.kolt[1].fill(+l.includes('ust')); for (const { id } of YAPILAR) { this.yapi[id] = l.includes(id); this.yapiUygula(id, +this.yapi[id]); } this.renk(this.takim ?? 0); this.isikla(); }
  /** Bir yenisi: oyuncunun gözü önünde birkaç saniyede değişir (koltuklar blok blok, bayraklar tek tek) */
  yapiYap(id) { this.yapi[id] = true; this.yapim.push({ id, t: 0, T: { alt: 3.4, ust: 3.4, bayrak: 3 }[id] || 1.6 }); if (id === 'isik') this.deneT = 0; }
  yapiUygula(id, k) {
    const e = 1 - k, c = (m, yeni, eski) => karis(m.color, yeni, eski, e);
    if (id === 'kulube') { this.eski.kulube.value = e; c(this.mCamK, 0xbfe0e8, 0x8d836a); this.mCamK.opacity = 0.16 + 0.4 * e; this.mCamK.roughness = 0.06 + 0.7 * e; }
    else if (id === 'bayrak') this.bayrak.count = 4 + Math.round(BLOK_N * k);
    else if (id === 'duvar') { this.duvarK = k; c(this.mDuvar, 0xffffff, 0x857c6c); c(this.mRek, 0xffffff, 0x9a917f); c(this.mDij, 0xffffff, 0x9a917f); }
    else if (id === 'alt' || id === 'ust') { const kat = this.kolt[id === 'alt' ? 0 : 1], n = Math.round(BLOK_N * k), l = []; for (let i = 0; i < BLOK_N; i++) { const b = (TUNEL + (i % 2 ? -1 : 1) * Math.ceil(i / 2) + BLOK_N) % BLOK_N, v = +(i < n); if (kat[b] !== v) { kat[b] = v; l.push(b); } } if (this.koltukYazi) for (const b of l) this.blokBoya(b); }
    else if (id === 'isik') { this.isikK = k; renkler.uSaglam.value = 0.3 + 0.71 * k; }
    else if (id === 'led') { this.ledK = k; c(this.mLed, 0xffffff, 0x0d0e0f); }
    else if (id === 'skor') { if (this._ek) this.ekran(...this._ek); }
    else if (id === 'cati') { this.eski.cati.value = e; c(this.mSac, 0xffffff, 0xa98f6d); c(this.mSacAlt, 0x9aa3a8, 0x7d6c55); c(this.mPoli, 0xe6f1f5, 0xa8935e); this.mPoli.opacity = 0.62 + 0.25 * e; }
  }

  /** Projektörleri sırayla yakar (sezon açılışı) */
  yak() { this.yakT = 0; }

  donem(ad) {
    const d = DONEM[ad], c = (u, v) => ortak[u].value.set(v); this.ad = ad; this.hal = gunAni(this.sure || 0, ad);
    c('uKok', d.kok); c('uUc', d.uc); c('uKuru', d.kuru); c('uKisaA', d.kisaA); c('uKisaB', d.kisaB); ortak.uKar.value = ad === 'kis' ? 1 : 0; this.isikla(true); this.bulut?.hepsi(this);
  }
  /** Ultra'da büyük gölge haritası iki kat sık çizilir */
  golgeBoy(n) { const g = this.gunes.shadow; n = Math.min(n, this.r.capabilities.maxTextureSize); if (g.mapSize.x === n) return; g.mapSize.setScalar(n); g.map?.dispose(); g.map = null; g.radius = n > 4096 ? 1.8 : 1.3; this.r.shadowMap.needsUpdate = true; }
  /** Dönem, günün saati, yağış ve lambalardan ışığı hesaplar */
  isikla(zorla) {
    if (!this.ad) return; const d = DONEM[this.ad], n = DONEM.gece, { s, l, x, kizil } = this.hal, y = this.yag, q = 0.76 + 0.24 * (this.isikK ?? 1), lamba = l > s || s === 0, yon = lamba ? n : d, U = this.gm.uniforms;
    ortak.uGunes.value.set(...yon.gunes).normalize();
    ortak.uGunesRenk.value.copy(d.isik).lerp(_a.setRGB(1.4, 0.72, 0.4), kizil * 0.75).multiplyScalar(s).add(_a.copy(n.isik).multiplyScalar(l * q)).multiplyScalar(1 - 0.55 * y);
    ortak.uOrtam.value.copy(d.ortam).lerp(n.ortam, x).lerp(_a.setRGB(0.52, 0.47, 0.60), kizil * 0.7).multiplyScalar(1 - 0.08 * y); ortak.uBulut.value = 0.36 * s * (1 - y) * (this.ad === 'kis' ? 0.5 : 1);
    ortak.uGolgeK.value = (lamba ? n.golge : d.golge * (0.35 + 0.65 * s)) * (1 - 0.65 * y); const gri = 1 - 0.8 * x;
    karis(ortak.uSis.value, d.sis, n.sis, x).lerp(_b.set(0xb98c93), kizil * 0.7).lerp(_b.setRGB(0.36 * gri, 0.40 * gri, 0.43 * gri), y * 0.75); ortak.uSisYog.value = d.yog + (n.yog - d.yog) * x + 0.0032 * y;
    this.gunes.position.copy(ortak.uGunes.value).multiplyScalar(180); this.gunes.color.copy(d.isik).lerp(_a.setRGB(1.4, 0.72, 0.4), kizil * 0.75).lerp(n.isik, lamba ? 1 : 0); this.gunes.intensity = (d.dir * s + n.dir * l * q) * (1 - 0.6 * y); this.karsi.position.set(-ortak.uGunes.value.x * 2 - 0.35, 0.55, -ortak.uGunes.value.z * 2 + 0.3); this.karsi.color.copy(n.isik); this.karsi.intensity = n.dir * l * q * 0.55 + d.dir * s * 0.06; this.gunes.shadow.intensity = Math.min(1, ortak.uGolgeK.value * 1.7); this.hem.intensity = (d.hem + (n.hem - d.hem) * x) * (1 - 0.12 * y) * (1 + 0.18 * kizil);
    karis(U.tepe.value, d.tepe, n.tepe, x).lerp(_b.setRGB(0.26 * gri, 0.30 * gri, 0.34 * gri), y * 0.85); karis(U.ufuk.value, d.ufuk, n.ufuk, x).lerp(_b.set(0xf7a463), kizil * 0.7).lerp(_b.setRGB(0.42 * gri, 0.46 * gri, 0.49 * gri), y * 0.8); karis(U.gun.value, d.gun, n.gun, x).lerp(_b.set(0xffb070), kizil * 0.6); U.gece.value = this.ad === 'gece' ? 1 : yum(0.5, 1, x); U.gunK.value = s * (1 - y); U.kapali.value = y; U.kizil.value = kizil * 0.92;
    this.sahne.fog ||= new THREE.FogExp2(0, 0.001); this.sahne.fog.color.copy(ortak.uSis.value); this.sahne.fog.density = ortak.uSisYog.value * 1.1; this.degisti = true; this.lambala();
    const an = `${this.ad}${Math.round(x * 2)}${Math.round(y)}${lamba}`; if (zorla || an !== this._an) { this._an = an; this.cevreKur(); this.r.shadowMap.needsUpdate = true; }
  }
  /** Lambalar ve kendi ışığı olan yüzeyler */
  lambala() {
    const p = PARLAK[this.ad], { sira } = this.hal, dene = this.deneT < 9, ac = dene ? Math.min(1, this.deneT / 5) : Math.min(1, this.yakT / 9); renkler.uLamba.value = dene ? 1 : Math.max(p, sira > 0 ? 1 : 0); renkler.uSira.value = (dene || p ? 1 : sira) * ac;
    const k = Math.max(p * ac, sira), dv = this.duvarK ?? 1; this.mOda.emissiveIntensity = 0.35 + 0.6 * k; this.mArka.emissiveIntensity = 0.1 + 0.5 * k; this.mRek.emissiveIntensity = (0.2 + 0.45 * k) * (0.06 + 0.94 * dv); this.mDij.emissiveIntensity = (0.65 + 0.2 * k) * (0.06 + 0.94 * dv); this.mPoli.emissiveIntensity = 0.28 * (1 - k * 0.8); this.mLeke.opacity = (0.35 + ortak.uGolgeK.value * 0.4) * (ortak.uGV.value ? 0.45 : 1);
  }
  /** Metal ve camda gökyüzü yansısın */
  cevreKur() {
    const s = new THREE.Scene(), g = new THREE.Mesh(this.gokG, this.gm), z = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 5, 24, 1, true).translate(0, -1.1, 0), new THREE.MeshBasicMaterial({ color: ortak.uOrtam.value.clone().multiplyScalar(0.32), side: THREE.BackSide })), y = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-PI / 2).translate(0, -1.6, 0), new THREE.MeshBasicMaterial({ color: ortak.uUc.value.clone().lerp(new THREE.Color(0xb0a898), 0.6).multiplyScalar(0.7 - 0.35 * this.hal.x * (this.ad === 'gece' ? 0 : 1)) })); g.frustumCulled = false; s.add(g, z, y);
    const pm = new THREE.PMREMGenerator(this.r), t = pm.fromScene(s, 0.03); this.cevre?.dispose(); this.cevre = t; this.sahne.environment = t.texture; this.sahne.environmentIntensity = 0.42; this.cevreIste = true; pm.dispose(); for (const m of [z, y]) { m.geometry.dispose(); m.material.dispose(); }
  }

  guncelle(d, oran, coskuHedef, makineSay, kaleYukari, kamera) {
    this.cosku.value += (coskuHedef - this.cosku.value) * Math.min(1, d * 1.5); this.ledDoku.offset.x = (ortak.uZaman.value * 0.012) % 1; const dj = ortak.uZaman.value / 9, dk = Math.floor(dj), dq = yum(0.9, 1, dj - dk); this.dijital.offset.y = -((dk + dq) % SATIR) / SATIR;
    this.kale.forEach((g, i) => { const y = g.userData.y += ((kaleYukari[i] ? 4.6 : 0) - g.userData.y) * Math.min(1, d * 5); g.position.y = y; g.userData.vurT.value += d; });
    if (!this.tel) for (const m of this.koltuk) { const b = m.boundingSphere.center, u = Math.hypot(b.x - kamera.x, b.z - kamera.z) - m.boundingSphere.radius * 0.5, g = ortak.uGV.value && u < (this.ultra ? 10 : 1.5) ? modelGeo('koltuk_yakin') : u < (ortak.uGV.value ? (this.ultra ? 32 : 20) : 16) ? u < (this.ultra ? 13 : 3) ? modelGeo('koltuk') : this.kOrta ||= seyrelt(modelGeo('koltuk'), 0.006) : this.kUzak; if (m.geometry !== g) m.geometry = g; }
    this.satis.guncelle(d, makineSay, kamera); this.koreoAdim(d);
    for (let i = this.yapim.length; i--;) { const y = this.yapim[i]; y.t += d; this.yapiUygula(y.id, Math.min(1, y.t / y.T)); if (y.t >= y.T) this.yapim.splice(i, 1); this.lambala(); }
    if (this.yakT < 9.1 || this.deneT < 9.1) { this.yakT += d; this.deneT += d; this.lambala(); }
  }
}
