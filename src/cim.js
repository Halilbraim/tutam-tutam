// Çimin çizimi. Saha haritası ekran kartında doku olarak durur; her yaprak köşe gölgelendiricisinde
// kendi hücresine bakıp dik mi biçilmiş mi olduğunu öğrenir. Yakında bir küme = bir hücre (sayılan tutam),
// uzakta bir küme 3×3, daha uzakta 9×9 hücreyi temsil eder.
import * as THREE from 'three';
import { KAT, GX, GZ, K1X, K1Z, K2X, K2Z, PARCA, PX, PZ, EN, BOY, H } from './saha.js';

export const ortak = {
  uH: { value: null }, uKat: { value: 1 }, uHc: { value: 0.05 }, uBoyut: { value: new THREE.Vector2(2304, 1440) }, uK1: { value: null }, uK2: { value: null },
  uZaman: { value: 0 }, uGoz: { value: new THREE.Vector3() }, uOyuncu: { value: new THREE.Vector4(0, 0, 0, 0.7) },
  uKul: { value: 0 }, uGunes: { value: new THREE.Vector3(0.45, 0.62, 0.35).normalize() }, uGunesRenk: { value: new THREE.Color(1, 1, 1) }, uOrtam: { value: new THREE.Color(1, 1, 1) },
  uSis: { value: new THREE.Color(0xbfd8e6) }, uSisYog: { value: 0.0022 }, uGolgeK: { value: 0.5 },
  uKok: { value: new THREE.Color() }, uUc: { value: new THREE.Color() }, uKuru: { value: new THREE.Color() }, uKisaA: { value: new THREE.Color() }, uKisaB: { value: new THREE.Color() },
  uBoy: { value: 0.36 }, uKar: { value: 0 }, uIz: { value: 0 }, uBulut: { value: 0 }, uIslak: { value: 0 },
  // yakın gölge haritaları (goruntu.js): A duran eşyalar, B hareket edenler; uGV 0 ise kapalı
  uGA: { value: null }, uGB: { value: null }, uMA: { value: new THREE.Matrix4() }, uMB: { value: new THREE.Matrix4() }, uGV: { value: 0 }, uKare: { value: 0 }, uDetay: { value: null },
  uN: { value: new THREE.Vector4(0, 0, 0, 0) }, uN2: { value: new THREE.Vector4(0, 0, 0, 0) },
};

/** Yakın gölge: gölgeyi yapan şey uzaklaştıkça kenarı yumuşar. d: 0-1 arası gürültü */
export const YAKIN_GOLGE = /* glsl */`
uniform highp sampler2D uGA, uGB; uniform mat4 uMA, uMB; uniform float uGV, uKare;
float gHar(highp sampler2D h, vec3 s, vec2 olc, float uz, float d) {
  float a = d * 6.2832, b = 0., n = 0.; int A = uGV > 1.5 ? 4 : 2, B = uGV > 1.5 ? 8 : 4; for (int i = 0; i < A; i++) { float r = sqrt((float(i) + .5) / float(A)), t = a + float(i) * 2.4; float z = textureLod(h, s.xy + vec2(cos(t), sin(t)) * r * .22 * olc, 0.).r; if (z < s.z) { b += s.z - z; n++; } }
  float en = clamp((n > 0. ? b / n * uz * .035 : 0.) + .012, .012, .22), g = 0.;
  for (int i = 0; i < B; i++) { float r = sqrt((float(i) + .5) / float(B)), t = a + float(i) * 2.4; g += step(s.z, textureLod(h, s.xy + vec2(cos(t), sin(t)) * r * en * olc, 0.).r); } return g / float(B);
}
// Yapraklar için: köşe başına birkaç örnek yeter, komşu yaprakların rastgele kayması kenarı kendiliğinden yumuşatır
float gAz(highp sampler2D h, vec3 s, vec2 olc, float d) { vec2 k = vec2(cos(d * 6.2832), sin(d * 6.2832)) * (.02 + .07 * fract(d * 7.31)) * olc; return .5 * (step(s.z, textureLod(h, s.xy + k, 0.).r) + step(s.z, textureLod(h, s.xy - k.yx * vec2(1., -1.) * .6, 0.).r)); }
float yaprakGolge(vec3 w, float d) {
  float g = 1.; vec3 a = (uMA * vec4(w, 1.)).xyz * .5 + .5; if (all(greaterThan(a.xy, vec2(.002))) && all(lessThan(a.xy, vec2(.998)))) g = gAz(uGA, a - vec3(0., 0., .00022), vec2(1. / 152., 1. / 116.), d);
  vec3 b = (uMB * vec4(w, 1.)).xyz * .5 + .5; vec2 k = abs(b.xy - .5) * 2.; float m = max(k.x, k.y); if (m < 1.) g = min(g, mix(gAz(uGB, b - vec3(0., 0., .00012), vec2(1. / 30.), d), 1., smoothstep(.85, 1., m))); return g;
}
float yakinGolge(vec3 w, float d) {
  if (uGV < .5) return 1.; float g = 1.; vec3 a = (uMA * vec4(w, 1.)).xyz * .5 + .5; if (all(greaterThan(a.xy, vec2(.002))) && all(lessThan(a.xy, vec2(.998)))) g = gHar(uGA, a - vec3(0., 0., .00022), vec2(1. / 152., 1. / 116.), 239., d);
  vec3 b = (uMB * vec4(w, 1.)).xyz * .5 + .5; vec2 k = abs(b.xy - .5) * 2.; float m = max(k.x, k.y); if (m < 1.) g = min(g, mix(gHar(uGB, b - vec3(0., 0., .00012), vec2(1. / 30.), 239., d), 1., smoothstep(.85, 1., m))); return g;
}`;

export const ORTAK_KOD = /* glsl */`
precision highp float; precision highp int; precision highp usampler2D;
uniform usampler2D uH; uniform sampler2D uK1, uK2;
${YAKIN_GOLGE}
uniform float uZaman, uSisYog, uGolgeK, uBoy, uKar, uIz, uBulut, uIslak; uniform vec3 uGoz, uGunes, uGunesRenk, uOrtam, uSis, uKok, uUc, uKuru, uKisaA, uKisaB;
uniform vec4 uOyuncu, uN, uN2; uniform float uHc, uKat; uniform vec2 uBoyut;
vec4 rast(vec2 p) { vec4 q = fract(vec4(p.xyxy) * vec4(.1031, .1030, .0973, .1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
float rast1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gur(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rast1(i), rast1(i + vec2(1, 0)), f.x), mix(rast1(i + vec2(0, 1)), rast1(i + vec2(1, 1)), f.x), f.y); }
float yuvKutu(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// Tribün çatısının sahaya düşen gölgesi: güneşe doğru çatı yüksekliğine çıkınca çatının altında mıyız? Üstüne geçen bulutların gölgesi biner.
float golge(vec2 p) { vec2 q = p + uGunes.xz * (23. / uGunes.y); float b = uBulut > .01 ? uBulut * smoothstep(.52, .74, gur(p * .021 + uZaman * vec2(.030, .017)) * .75 + gur(p * .06 + uZaman * vec2(.05, .02)) * .25) : 0.; return (1. - uGolgeK * smoothstep(-1.5, 1.5, yuvKutu(q, vec2(74., 52.), 26.))) * (1. - b); }
float dogru(vec2 p, vec2 a, vec2 b) { vec2 k = b - a, q = p - a; return length(q - k * clamp(dot(q, k) / dot(k, k), 0., 1.)); }
// En yakın saha çizgisine uzaklık
float cizgi(vec2 p) {
  vec2 q = abs(p);
  float d = abs(yuvKutu(q, vec2(52.5, 34.), .001));
  d = min(d, dogru(q, vec2(0.), vec2(0., 34.)));
  d = min(d, abs(length(q) - 9.15)); d = min(d, length(q) - .12);
  d = min(d, dogru(q, vec2(36., 0.), vec2(36., 20.16))); d = min(d, dogru(q, vec2(36., 20.16), vec2(52.5, 20.16)));
  d = min(d, dogru(q, vec2(47., 0.), vec2(47., 9.16))); d = min(d, dogru(q, vec2(47., 9.16), vec2(52.5, 9.16)));
  vec2 n = q - vec2(41.5, 0.); d = min(d, length(n) - .12);
  if (q.x < 36.) d = min(d, abs(length(n) - 9.15));
  if (q.x < 52.5 && q.y < 34.) d = min(d, abs(length(q - vec2(52.5, 34.)) - 1.));
  return d;
}
// Çizginin, noktanın ekranda kapladığı alandaki payı. Her çizgi kendi yönünde ölçülür: uzakta, yatık bakışta bile genişlemez, incelip solar.
float pay(float d, float w) { return clamp((min(d + w * .5, .078) - max(d - w * .5, -.078)) / w, 0., 1.); }
float cizgiPay(vec2 p, vec2 f) {
  vec2 q = abs(p), w = max(f, vec2(.045)); if (q.x > 52.7 + w.x || q.y > 34.2 + w.y) return 0.;
  #define ICTE(v, a, b, e) (smoothstep(-.5, .5, ((v) - (a)) / (e)) * smoothstep(-.5, .5, ((b) - (v)) / (e)))
  #define CEMBER(m, r) pay(length(m) - (r), max(.045, dot(abs(normalize((m) + 1e-5)), f)))
  float k = max(pay(q.x - 52.5, w.x) * ICTE(q.y, -99., 34.075, w.y), pay(q.y - 34., w.y) * ICTE(q.x, -99., 52.575, w.x));
  k = max(k, max(pay(q.x, w.x) * step(q.y, 34.), CEMBER(q, 9.15)));
  k = max(k, max(pay(q.x - 36., w.x) * ICTE(q.y, -99., 20.235, w.y), pay(q.y - 20.16, w.y) * ICTE(q.x, 35.925, 52.5, w.x)));
  k = max(k, max(pay(q.x - 47., w.x) * ICTE(q.y, -99., 9.235, w.y), pay(q.y - 9.16, w.y) * ICTE(q.x, 46.925, 52.5, w.x)));
  vec2 n = q - vec2(41.5, 0.); k = max(k, CEMBER(n, 9.15) * smoothstep(.5, -.5, (q.x - 36.) / w.x)); k = max(k, CEMBER(q - vec2(52.5, 34.), 1.) * step(q.x, 52.5) * step(q.y, 34.));
  float b = length(f), a = min(1., .04 / (b * b + 1e-4)); k = max(k, max(smoothstep(.215 + b, .185 - .1 * b, length(n)), smoothstep(.215 + b, .185 - .1 * b, length(q))) * a);
  return k;
}
// Biçilmiş çim: biçilme yönü bakışla aynıysa açık, karşıysa koyu görünür (gerçek sahalardaki şeritler)
// Farkın çoğu sabit bir ışık yönünden gelir: şeritler sahanın neresinden bakılırsa bakılsın düz ve seçilir kalır.
vec3 kisaRenk(vec2 p, vec2 yon, float g) {
  vec2 b = normalize(p - uGoz.xz + 1e-4) * .22 + vec2(.38, .92) * .78;
  vec3 r = mix(uKisaA, uKisaB, gur(p * .9) * .6 + g * .4);
  return r * (1. + .24 * dot(yon, b));
}
vec3 isik(vec3 r, float golgeli, float guc) { return r * (uOrtam + uGunesRenk * golgeli * guc); }
vec3 sisle(vec3 r, float u) { return mix(uSis, r, exp(-u * uSisYog)); }
bool nisanda(vec2 p) {
  if (uN.w < .5) return false;
  if (uN.w < 1.5) return distance(p, uN.xy) < uN.z;
  vec2 d = p - uN.xy; float m = length(d); if (m < uN2.x || m > uN2.y) return false;
  float a = atan(cos(uN2.z) * d.y - sin(uN2.z) * d.x, dot(d, vec2(cos(uN2.z), sin(uN2.z)))); return abs(a) < uN2.w;
}
`;

const YAPRAK_V = /* glsl */`${ORTAK_KOD}
in vec4 aV; in vec2 aO; out vec3 vRenk;
uniform float uMenzil;
void main() {
  vec2 h = aO + vec2(mod(aV.x, 32.), floor(aV.x / 32.)) * ADIM;
  if (h.x >= uBoyut.x || h.y >= uBoyut.y) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec4 r = rast(h + aV.y * 71.7), r2 = rast(h * 1.37 + aV.y * 13.1 + 5.);
  bool dik, altin; vec2 yon; float kal = 1.; // kal: kesilmeden kalan katların payı
#if LOD == 0
  uint v = texelFetch(uH, ivec2(h), 0).r; dik = (v & 128u) != 0u; altin = (v & 64u) != 0u; if (dik) kal = 1. - float(v & 63u) / uKat;
  float y = float(v & 7u) * .7853982; yon = dik ? kal < .995 ? texelFetch(uK1, ivec2(h / 3.), 0).gb * 2. - 1. : vec2(0.) : vec2(cos(y), sin(y));
#else
  vec4 k = texelFetch(DOKU, ivec2(h / ADIM), 0); dik = r.z * .98 + .01 < k.r; altin = LOD == 1 && k.a > .5; kal = min(1., (LOD == 1 && k.a > .5 ? k.a * 255. - 128. : k.a * 255.) / 126.5);
  yon = k.gb * 2. - 1.;
  if (!dik) { gl_Position = vec4(2., 2., 2., 1.); return; }
#endif
  vec2 p = (h + ADIM * r.xy) * uHc - vec2(57.6, 36.);
  float t = aV.w, u = distance(uGoz, vec3(p.x, 0., p.y));
  float n = gur(p * .55), n2 = gur(p * .09 + 7.);
  float boy = dik ? uBoy * (.55 + .6 * r2.x) * (.62 + .7 * n) : (.032 + .014 * r2.x) * (1. - smoothstep(uMenzil * .55, uMenzil * .95, u));
  if (altin) boy = uBoy * (1.05 + .3 * r2.x);
  if (dik && kal < .995) boy *= mix(.26, .90, kal);
  float en = dik ? GENIS : .0085;
  float a = r.w * 6.2832; vec2 yan = vec2(cos(a), sin(a));
  vec2 kam = normalize(uGoz.xz - p + 1e-4);
#if LOD > 0
  yan = normalize(mix(yan, vec2(-kam.y, kam.x), .8));
#endif
  vec2 egim = (r2.yz - .5) * boy * .75;
  // Tepeden bakılan yapraklar: dik dursalar bakış noktasından dışarı açılan bir yıldız gibi görünürdü. Gözün altında kümeler hâlinde yana yatarlar.
  float tepe = dik ? smoothstep(.50, .95, uGoz.y / max(u, .01)) * (1. - smoothstep(2.4, 3.6, u)) : 0.;
  if (dik) {
    float dalga = sin(p.x * .55 + p.y * .35 + uZaman * 1.35) * .5 + sin(p.x * 2.1 - p.y * 1.7 + uZaman * 2.7 + r.x * 2.) * .22;
    egim += vec2(.85, .5) * dalga * boy * .22;
    vec2 d = p - uOyuncu.xy; float m = length(d) + 1e-3, it = 1. - smoothstep(uOyuncu.w * .35, uOyuncu.w, m);
    egim += d / m * it * (1. - tepe) * boy * .8; boy *= 1. - .55 * it * (1. - tepe);
    if (tepe > 0.) { float ya = .7 + (gur(p * .9 + 3.) - .5) * 2.4 + (r2.w - .5) * 3.4; egim = mix(egim, vec2(cos(ya), sin(ya)) * boy * (.45 + .75 * r2.y), tepe); boy *= 1. - (.30 + .3 * r2.z) * tepe; }
  } else egim += yon * .022;
  vec3 w = vec3(p.x, boy * t, p.y); w.xz += egim * t * t + yan * aV.z * en * (1. - t * .15);
  vec3 renk; float gl = golge(p); if (uGV > .5 && u < 60.) gl *= mix(.12, 1., yaprakGolge(w, r.w));
  if (dik) {
    vec3 uc = mix(uUc, uKuru, clamp(n2 * 1.25 - .3 + (r2.w - .5) * .55, 0., 1.));
    renk = mix(uKok, uc, t * (.45 + .55 * t)) * (.82 + .36 * r.w) * (1. - tepe * (.10 + .22 * r2.z));
    renk = mix(renk, uKisaA * (.55 + .6 * t) * (.86 + .28 * r.w), kal < .995 ? .16 + .42 * (1. - kal) : 0.); // taze kesik uçlar açık renktir
    if (kal < .995) renk *= 1. + .20 * dot(yon, normalize(p - uGoz.xz + 1e-4) * .22 + vec2(.38, .92) * .78); // yarım kesilmişte de şerit seçilir
    if (altin) renk = vec3(0.);
    renk = mix(renk, vec3(.86, .92, .98), uKar * smoothstep(.45, 1., t) * (LOD == 0 ? .8 : .5));
    float ters = pow(max(dot(normalize(w - uGoz), uGunes), 0.), 5.) * t;
    renk = isik(renk, gl, .5 + .6 * t + ters * 1.4);
    if (altin) renk = mix(vec3(.5, .2, .0), vec3(1., .67, .02), t) * (.95 + .25 * sin(uZaman * 3.2 + h.x));
#if LOD == 0
    if (nisanda((h + .5) * uHc - vec2(57.6, 36.))) renk = mix(renk, vec3(1., .93, .45), .3 + .4 * t);
#endif
    if (uIz > 0.) renk = mix(renk, vec3(1., .55, .1), uIz * (.55 + .35 * sin(uZaman * 5.)) * t);
  } else {
    renk = kisaRenk(p, yon, r.w) * (.74 + .42 * t);
    renk = mix(renk, vec3(.93), smoothstep(.09, .06, cizgi(p)) * .9);
    renk = isik(renk, gl, 1.);
  }
  vRenk = sisle(renk, u);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;
const RENK_F = /* glsl */`precision highp float; in vec3 vRenk; out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
void main() { gl_FragColor = vec4(vRenk, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const YER_V = /* glsl */`out vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const YER_F = /* glsl */`${ORTAK_KOD}
in vec2 vP; out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
void main() {
  vec2 p = vP; float u = distance(uGoz, vec3(p.x, 0., p.y));
  vec2 uv = (p + vec2(57.6, 36.)) / vec2(115.2, 72.);
  vec4 k1 = texture(uK1, uv), k2 = texture(uK2, uv);
  vec2 hc = clamp((p + vec2(57.6, 36.)) / uHc + (rast(floor(p * 90.)).xy - .5) * .9, vec2(0.), uBoyut - 1.);
  uint v = texelFetch(uH, ivec2(hc), 0).r; float y = float(v & 7u) * .7853982;
  float dik = float(v >> 7); vec2 yon = vec2(cos(y), sin(y));
  float o1 = smoothstep(3.5, 8., u), o2 = smoothstep(20., 38., u);
  dik = mix(mix(dik, k1.r, o1), k2.r, o2); yon = mix(mix(yon, k1.gb * 2. - 1., o1), k2.gb * 2. - 1., o2);
  float ince = 1. - smoothstep(6., 22., u);
  float g = mix(.5, gur(p * 46.) * .6 + rast1(floor(p * 130.)) * .4, ince);
  vec3 kisa = kisaRenk(p, yon, g) * mix(1., .72 + .5 * g, ince);
  kisa = mix(kisa, vec3(.93), cizgiPay(p, fwidth(p)) * .92);
  kisa *= 1. - .4 * k1.r;
  vec3 dip = mix(uKok * .8, mix(uKok, mix(uUc, uKuru, .3), .5), smoothstep(5., 26., u));
  dip = mix(dip, vec3(.7, .76, .82), uKar * .5);
  float gl = golge(p); if (uGV > .5 && u < 60.) gl *= mix(.12, 1., yakinGolge(vec3(p.x, .01, p.y), rast1(gl_FragCoord.xy + uKare * 7.)));
  vec3 renk = isik(mix(kisa, dip, smoothstep(.25, .75, dik)), gl, 1.);
  if (uN.w > .5 && uN.w < 1.5) { float h = abs(distance(p, uN.xy) - uN.z); renk = mix(renk, vec3(1., .95, .6), (1. - smoothstep(.004, .012, h)) * .7); }
  gl_FragColor = vec4(sisle(renk, u), 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

function karoGeo(yaprak, dilim, enCok) {
  // dilim 2: beş köşeli kıvrık yaprak, dilim 1: tek üçgen
  const kose = dilim === 2 ? [[-1, 0], [1, 0], [-0.72, 0.55], [0.72, 0.55], [0, 1]] : [[-1, 0], [1, 0], [0, 1]];
  const uc = dilim === 2 ? [0, 1, 2, 2, 1, 3, 2, 3, 4] : [0, 1, 2];
  const v = new Float32Array(1024 * yaprak * kose.length * 4), ix = new Uint16Array(1024 * yaprak * uc.length);
  let a = 0, b = 0, n = 0;
  for (let t = 0; t < 1024; t++) for (let y = 0; y < yaprak; y++) {
    for (const [s, h] of kose) { v[a++] = t; v[a++] = y; v[a++] = s; v[a++] = h; }
    for (const i of uc) ix[b++] = n + i; n += kose.length;
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('aV', new THREE.BufferAttribute(v, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const o = new THREE.InstancedBufferAttribute(new Float32Array(enCok * 2), 2); o.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aO', o);
  g.instanceCount = 0;
  return g;
}

export class Cim {
  constructor(saha, renderer, sahne, tel) {
    this.r = renderer; this.tel = tel; this.sahne = sahne; this.lod = []; this.dokular = [];
    const yer = new THREE.BufferGeometry(), a = EN / 2, b = BOY / 2;
    yer.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-a, 0, -b, -a, 0, b, a, 0, b, a, 0, -b]), 3)); yer.setIndex([0, 1, 2, 0, 2, 3]);
    const ym = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: ortak, vertexShader: YER_V, fragmentShader: YER_F });
    this.yer = new THREE.Mesh(yer, ym); this.yer.frustumCulled = false; sahne.add(this.yer);
    this.sahaKur(saha, tel ? 0 : 2);
  }
  /** Saha değişince (zorluk seçimi, kayıt yükleme) dokuları ve yaprak kümelerini yeniden kurar */
  sahaKur(saha, n = this.n) {
    this.saha = saha; const renderer = this.r; for (const t of this.dokular) t.dispose();
    ortak.uHc.value = H; ortak.uKat.value = KAT; ortak.uBoyut.value.set(GX, GZ);
    const doku = (veri, x, z, tamsayi) => {
      const t = new THREE.DataTexture(veri, x, z, tamsayi ? THREE.RedIntegerFormat : THREE.RGBAFormat, THREE.UnsignedByteType);
      if (tamsayi) { t.internalFormat = 'R8UI'; t.unpackAlignment = 1; } else { t.minFilter = t.magFilter = THREE.LinearFilter; }
      t.generateMipmaps = false; t.needsUpdate = true; renderer.initTexture(t); return t;
    };
    this.tH = doku(saha.h, GX, GZ, true); this.t1 = doku(saha.k1, K1X, K1Z); this.t2 = doku(saha.k2, K2X, K2Z);
    ortak.uH.value = this.tH; ortak.uK1.value = this.t1; ortak.uK2.value = this.t2; this.dokular = [this.tH, this.t1, this.t2];
    this.nitelik(n);
  }

  /** 0 telefon, 1 orta, 2 yüksek: yaprak sayısı ve yakın çimin menzili. Hücre küçülünce hücre başına yaprak azalır: metrekaredeki yaprak hep aynıdır. */
  nitelik(n) {
    const sahne = this.sahne, q = (H / 0.05) ** 2; this.n = n;
    for (const l of this.lod) { sahne.remove(l.m); l.g.dispose(); l.m.material.dispose(); }
    const Y = [[2, 1, 3, 5], [3, 1, 4, 7], [4, 2, 5, 8], [5, 2, 6, 10]][n];
    this.R0 = [2.6, 3.8, 5.2, 7][n]; this.R1 = [9, 14, 21, 30][n];
    const tanim = [
      { ad: 1, yap: Y[0], dil: Y[1], en: [0.012, 0.0095, 0.0075, 0.0066][n], max: n > 2 ? 340 : 220, doku: 'uK1' },
      { ad: 3, yap: Y[2], dil: 1, en: [0.03, 0.024, 0.019, 0.017][n], max: n > 2 ? 420 : 260, doku: 'uK1' },
      { ad: 9, yap: Y[3], dil: 1, en: [0.085, 0.068, 0.058, 0.050][n], max: 40, doku: 'uK2' },
    ];
    this.lod = tanim.map((t, i) => {
      const y = Math.max(1, Math.round(t.yap * q)); t.en *= Math.max(0.6, Math.min(1.3, t.yap * q / y)); t.yap = y; t.max = Math.ceil(t.max * Math.max(1, 1.15 / q));
      const g = karoGeo(t.yap, t.dil, t.max);
      const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: YAPRAK_V, fragmentShader: RENK_F, uniforms: { ...ortak, uMenzil: { value: this.R0 + 1.2 } },
        defines: { LOD: i, ADIM: t.ad.toFixed(1), GENIS: t.en.toFixed(4), DOKU: t.doku } });
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; sahne.add(mesh);
      return { g, m: mesh, o: g.attributes.aO, max: t.max, n: 0 };
    });
  }

  yukle() {
    const s = this.saha, kr = s.kirli; let var_ = false;
    for (let i = 0; i < kr.length; i++) if (kr[i]) { var_ = true; break; }
    if (!var_) return;
    const gl = this.r.getContext(), st = this.r.state;
    st.activeTexture(gl.TEXTURE0);
    st.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); st.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); st.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const [t, veri, X, b, f] of [[this.tH, s.h, GX, PARCA, gl.RED_INTEGER], [this.t1, s.k1, K1X, PARCA / 3, gl.RGBA], [this.t2, s.k2, K2X, PARCA / 9, gl.RGBA]]) {
      st.bindTexture(gl.TEXTURE_2D, this.r.properties.get(t).__webglTexture);
      st.pixelStorei(gl.UNPACK_ROW_LENGTH, X);
      for (let i = 0; i < kr.length; i++) if (kr[i]) {
        const x = (i % PX) * b, z = ((i / PX) | 0) * b;
        st.pixelStorei(gl.UNPACK_SKIP_PIXELS, x); st.pixelStorei(gl.UNPACK_SKIP_ROWS, z);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x, z, b, b, f, gl.UNSIGNED_BYTE, veri);
      }
    }
    st.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); st.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); st.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    kr.fill(0);
  }

  guncelle(kamera) {
    this.yukle();
    ortak.uGoz.value.setFromMatrixPosition(kamera.matrixWorld);
    const F = this._f || (this._f = new THREE.Frustum()), M = this._m || (this._m = new THREE.Matrix4()), B = this._b || (this._b = new THREE.Box3());
    F.setFromProjectionMatrix(M.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
    const c = ortak.uGoz.value, gor = (x, z, b) => { B.min.set(x - 0.3, 0, z - 0.3); B.max.set(x + b + 0.3, 0.55, z + b + 0.3); return F.intersectsBox(B); };
    const uz = (x, z, b) => Math.hypot(Math.max(x - c.x, 0, c.x - x - b), Math.max(z - c.z, 0, c.z - z - b), c.y * 0.6);
    const L = this.lod; for (const l of L) l.n = 0;
    const ek = (l, hx, hz) => { if (l.n < l.max) { l.o.array[l.n * 2] = hx; l.o.array[l.n * 2 + 1] = hz; l.n++; } };
    const k0 = 32 * H, k1 = 96 * H, k2 = 288 * H; // küme karolarının kenarı (m)
    for (let j = 0; j * 288 < GZ; j++) for (let i = 0; i * 288 < GX; i++) {
      const x = i * k2 - EN / 2, z = j * k2 - BOY / 2;
      if (!gor(x, z, k2)) continue;
      if (uz(x, z, k2) > this.R1) { ek(L[2], i * 288, j * 288); continue; }
      for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) {
        const hx = i * 288 + a * 96, hz = j * 288 + b * 96, x1 = x + a * k1, z1 = z + b * k1;
        if (hx >= GX || hz >= GZ || !gor(x1, z1, k1)) continue;
        if (uz(x1, z1, k1) > this.R0) { ek(L[1], hx, hz); continue; }
        for (let q = 0; q < 3; q++) for (let w = 0; w < 3; w++) if (hx + w * 32 < GX && hz + q * 32 < GZ && gor(x1 + w * k0, z1 + q * k0, k0)) ek(L[0], hx + w * 32, hz + q * 32);
      }
    }
    for (const l of L) { l.g.instanceCount = l.n; l.m.visible = l.n > 0; l.o.clearUpdateRanges(); l.o.addUpdateRange(0, l.n * 2); l.o.needsUpdate = true; }
  }
}
