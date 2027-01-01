// Oyuncunun bedeni, giysileri ve saçı (üreten: blender/insan.py, MakeHuman'dan): veriyi açar, seçilen bedene ve yüze göre geometri kurar, dokuları birleştirir, ten, kumaş ve kılı boyar.
// Köşeler MakeHuman'ın kolları hafif açık duruşundadır; 18 kemik (KEMIK) kisi.js'teki nesnelerdir, deriyi onlar taşır.
import * as THREE from 'three';
import { KEMIK, ISKELET, YUZLER, LISTE, VERI } from './insan.gen.js';
import { modelMalzeme, ESKI } from './model.js';
import { KABART } from './el.js';

export { KEMIK, ISKELET, YUZLER };
const RESIM = import.meta.glob('./insan/*.webp', { eager: true, query: '?url', import: 'default' }), resim = new Map(), ham = new Map();
function bayt(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const h = atob(s), d = new Uint8Array(h.length); for (let i = 0; i < d.length; i++) d[i] = h.charCodeAt(i); return d; }
export async function insanAc() {
  const res = Promise.all(Object.entries(RESIM).map(async ([y, url]) => { const q = new Image(); q.src = url; await q.decode(); resim.set(y.slice(8, -5), q); }));
  const b = new Uint8Array(await new Response(new Blob([bayt(VERI)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); let o = 0;
  for (const [ad, n, ni, oz, bolum] of LISTE) {
    const a = {}; for (const [k, c, t] of oz) {
      const d = a[k] = t === 'B' ? new Uint8Array(n * c) : t === 'H' ? new Uint16Array(n * c) : new Int16Array(n * c);
      for (let i = 0; i < c; i++) if (t === 'B') for (let j = i, e = 0; j < d.length; j += c) d[j] = e = (e + b[o++]) & 255; else for (let j = i, e = 0, q = 0; q < n; q++, j += c) { const z = (b[o + q] << 8) | b[o + n + q]; e = (e + ((z >>> 1) ^ -(z & 1))) | 0; d[j] = e; if (q === n - 1) o += 2 * n; }
    }
    const ix = new Uint16Array(ni); for (let i = 0, en = 0; i < ni; i++) { const z = (b[o + i] << 8) | b[o + ni + i], x = en - ((z >>> 1) ^ -(z & 1)); ix[i] = x; if (x >= en) en = x + 1; } o += 2 * ni; ham.set(ad, { n, a, ix, bolum });
  }
  await res;
}

// ---- Geometri: seçilen beden ve yüz ana biçime fark olarak eklenir, normaller yeniden hesaplanır
const geo = new Map(), AD = .00005;
/** Aynı yerde duran köşeler (dikiş, doku kenarı) ortak numara alır: normal dikişte kırılmaz */
function kaynak(h) { if (h.kn) return h.kn; const m = new Map(), k = new Uint32Array(h.n), p = h.a.p; for (let i = 0; i < h.n; i++) { const a = (p[i * 3] + 32768) * 4294967296 + (p[i * 3 + 1] + 32768) * 65536 + p[i * 3 + 2] + 32768; let q = m.get(a); if (q === undefined) m.set(a, q = m.size); k[i] = q; } h.kns = m.size; return h.kn = k; }
/** cesit: eklenecek farklar (ör. ['b_ince', 'c']); ilk biçimin adı (a_normal, a) listede yoktur, atlanır. {bölüm adı: geometri}, `hepsi` bütünü */
export function insanGeo(ad, ...cesit) {
  const an = ad + ' ' + cesit, e = geo.get(an); if (e) return e; const h = ham.get(ad); if (!h) throw Error('insan modeli yok: ' + ad); const { n, a, ix } = h, P = new Float32Array(n * 3), t = Float64Array.from(a.p); for (const c of cesit) if (a[c]) for (let i = 0; i < t.length; i++) t[i] += a[c][i]; for (let i = 0; i < t.length; i++) P[i] = t[i] * AD;
  const kn = kaynak(h), N = new Float32Array(h.kns * 3), R = new Float32Array(n * 3); for (let i = 0; i < ix.length; i += 3) { const [x, y, z] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], ax = P[y] - P[x], ay = P[y + 1] - P[x + 1], az = P[y + 2] - P[x + 2], bx = P[z] - P[x], by = P[z + 1] - P[x + 1], bz = P[z + 2] - P[x + 2], cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx; for (const q of [ix[i], ix[i + 1], ix[i + 2]]) { const k = kn[q] * 3; N[k] += cx; N[k + 1] += cy; N[k + 2] += cz; } }
  for (let i = 0; i < n; i++) { const k = kn[i] * 3, u = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; for (let j = 0; j < 3; j++) R[i * 3 + j] = N[k + j] / u; }
  const B = (v, c, norm) => new THREE.BufferAttribute(v, c, norm), O = { position: B(P, 3), normal: B(R, 3), aRenk: B(a.ren, 4, true), aMat: B(a.mat, 4, true), uv: B(a.uv, 2, true) }, met = k => B(Float32Array.from(a[k], x => x * AD), 3);
  if (a.yer) O.aYer = h.yer ||= met('yer'); if (a.si) { O.skinIndex = B(a.si, 4); O.skinWeight = B(a.sw, 4, true); } if (a.kirp) { O.aKirp = h.kirp ||= met('kirp'); O.aGul = h.gul ||= met('gul'); }
  const kur = (b, s) => { const g = new THREE.BufferGeometry(); for (const k in O) g.setAttribute(k, O[k]); g.setIndex(B(b || s < ix.length ? ix.slice(b, b + s) : ix, 1)); g.userData.kalici = true; return g; }, Y = { hepsi: kur(0, ix.length) }; for (const k in h.bolum) if (k !== 'hepsi') Y[k] = kur(...h.bolum[k]); geo.set(an, Y); return Y;
}
/** Yan yana duran bölümleri tek çizimde toplar (bölümler dosyada ada göre dizilidir) */
export function insanBol(Y, ad, ...bolum) { const an = '+' + bolum; if (Y[an]) return Y[an]; const h = ham.get(ad), b = bolum.filter(k => h.bolum[k]).map(k => h.bolum[k]); if (!b.length) return null; const g = Y[an] = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(Y.hepsi.attributes)) g.setAttribute(k, v); const i = new Uint16Array(b.reduce((t, q) => t + q[1], 0)); let o = 0; for (const [s, n] of b) { i.set(h.ix.subarray(s, s + n), o); o += n; } g.setIndex(new THREE.BufferAttribute(i, 1)); g.userData.kalici = true; return g; }

// ---- Dokular: üst üste duran gri resimler (kumaş: normal x, normal y, gölge; kıl: parlaklık, saydamlık) bir dokunun kanalları olur. İlk giyilince bir kez
const doku = new Map(), BOS = new THREE.DataTexture(new Uint8Array([128, 128, 158, 255]), 1, 1); BOS.needsUpdate = true;
export function insanDoku(ad, kat = 3) {
  let d = doku.get(ad); if (d) return d; const q = resim.get(ad); if (!q) return BOS;
  if (kat === 1) { d = new THREE.Texture(q); } else {
    const w = q.naturalWidth, h = q.naturalHeight / kat, t = document.createElement('canvas'); t.width = w; t.height = h * kat; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(q, 0, 0); const s = x.getImageData(0, 0, w, h * kat).data, y = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0, a = (h - 1 - j) * w * 4; i < w; i++, a += 4) { const k = z => s[((j + z * h) * w + i) * 4]; if (kat === 3) { y[a] = k(0); y[a + 1] = k(1); y[a + 2] = k(2); y[a + 3] = 255; } else { y[a] = y[a + 1] = y[a + 2] = k(0); y[a + 3] = k(1); } }
    d = new THREE.DataTexture(y, w, h); d.magFilter = THREE.LinearFilter;
  }
  d.minFilter = THREE.LinearMipmapLinearFilter; d.generateMipmaps = true; d.anisotropy = 8; d.needsUpdate = true; doku.set(ad, d); return d;
}

// ---- Kumaşlar. Köşe kanalları: vR renk çarpanı, vM.x bölge (0 gövde, .33 kol, .66 bacak), .y pürüz, .z kumaşın türü, .w hangi renk (1 ana, .5 ikinci, .25 ten, 0 kendi rengi).
// vNes bölgenin kendi ekseninde konumdur: desen kola ve bacağa dolanır. uDesen ana rengin üstüne: 1 kareli, 2 çubuklu forma, 3 pantolon şeridi
export const KUMAS_FT = ESKI + 'uniform vec3 uAna, uIki, uBic, uTen; uniform float uDesen;\n', KUMAS = `
  float mMetal = 0., mPuruz = vM.y, elY = 0., tur = vM.z, px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0007, .0022, px); float tenli = step(.12, vM.w) * step(vM.w, .375); vec3 kc = vM.w > .75 ? uAna : vM.w > .375 ? uIki : tenli > .5 ? uTen : vec3(1.);
  float ka = atan(vNes.x / BIC.x, -vNes.z / BIC.y) * BIC.z, sk = px * BIC.z * 2. / (BIC.x + BIC.y), g1 = eg(vNes * 21.), g2 = eg(vNes * 88. + 3.), tuy = eg(vNes * 760.);
  if (uDesen > .5 && vM.w > .75) { float kx = BIC.x < .5 ? vNes.x : atan(vNes.x, -vNes.z) * .052;
    if (uDesen < 1.5) { vec2 k = vec2(kx, vNes.y) / .060, fk = min(fwidth(k), vec2(.3)) + .03, q = abs(fract(k) - .5), bn = smoothstep(.25 - fk, .25 + fk, q), nc = 1. - smoothstep(vec2(.02), .02 + fk, abs(q - .12)); kc = mix(uAna, uIki, .5 * bn.x + .5 * bn.y); kc = mix(kc, uAna * 1.6 + .10, .45 * max(nc.x, nc.y)); }
    else if (uDesen < 2.5) { if (BIC.x < .5) { float k = kx / .088, fk = fwidth(k) + .01; kc = mix(uAna, uIki, smoothstep(.25 - fk, .25 + fk, abs(fract(k) - .5))); } }
    else { float fk = fwidth(vYan.x) + .0004; kc = mix(kc, uIki, (1. - smoothstep(.011 - fk, .011 + fk, abs(vYan.x))) * YAN); } }
  mr *= kc;
  if (tenli > .5) { float kn = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.), g3 = eg(vNes * 1500.); mr *= (.90 + .16 * g1) * (1. + kn * vec3(.34, .12, .08)); mPuruz = .54 + .10 * (g3 - .5); elY = (.00012 * eg(vNes * 620.) + .00006 * g3) * yak; } else
  if (tur > .29 && tur < .36) { // penye: tişört ve forma, ince düz örgü
    float v = abs(fract(ka * 2.) - .5), sr = vNes.y * 900. + v * 1.6, ork = 1. - smoothstep(.25, .7, max(sk * 2., px * 900.)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork); mr *= (.88 + .16 * il) * (.90 + .16 * g1 + .05 * g2); elY = .00016 * il * ork + .0004 * g2 * yak; mPuruz = .88;
  } else if (tur > .1 && tur < .3) { // örgü: her ilmek bir "V"
    float v = abs(fract(ka) - .5), sr = vNes.y * 350. + v * 1.7, ork = 1. - smoothstep(.28, .75, max(sk, px * 350.)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork) * mix(1., 1. - .75 * smoothstep(.30, .5, v), ork); mr *= (.70 + .50 * il) * (.90 + .16 * g1 + .10 * tuy * yak); elY = .00048 * il * ork; mPuruz = .96;
  } else if (tur > .3 && tur < .5) { // lastik
    float ork = 1. - smoothstep(.3, .9, sk * .5), rb = mix(.5, .5 + .5 * cos(ka * 3.14159), ork); mr *= (.50 + .62 * rb) * (.92 + .14 * g1); elY = .0009 * rb * ork; mPuruz = .95;
  } else if (tur > .5 && tur < .7) { // dokuma: çapraz dimi
    float d = (ka * 1.5 + vNes.y * 620.), ork = 1. - smoothstep(.25, .7, max(sk * 1.5, px * 620.)), tw = mix(.5, .5 + .5 * sin(d * 6.2832), ork); mr *= (.84 + .20 * tw) * (.86 + .22 * g1 + .10 * g2); mr += kc * .10 * smoothstep(.62, .9, g2) * yak + .0022 * tuy * yak; elY = .00018 * tw * ork + .0006 * g2 * yak; mPuruz = .90;
  } else if (tur > .7 && tur < .9) { // deri: ince gren, sürtünen yerde açılır
    float gr = eg(vNes * 520.), as = smoothstep(.55, .80, g2 * .55 + g1 * .45); mr = mix(mr * (.82 + .30 * gr), mr * 1.5 + vec3(.020, .015, .010), as * .45); elY = .00030 * gr + .0003 * g2; mPuruz = mix(.40, .72, as) + .10 * (gr - .5);
  } else if (tur > .9) { // yansıtıcı bant: cam boncuklu, balık sırtı baskılı
    float b = .5 + .5 * sin((ka + abs(fract(vNes.y * 90.) - .5) * 3.) * 6.2832); mr *= .80 + .22 * b * yak + .10 * tuy; mPuruz = .28; mMetal = .35;
  }`;
// Dokudaki kırışıklar: normal, dokunun yüzeydeki yönüne göre yatırılır
const KIRISIK = `vec3 dq0 = dFdx(-vViewPosition), dq1 = dFdy(-vViewPosition); vec2 ds0 = dFdx(vDk), ds1 = dFdy(vDk); vec3 dc1 = cross(dq1, normal), dc0 = cross(normal, dq0), dT = dc1 * ds0.x + dc0 * ds1.x, dB = dc1 * ds0.y + dc0 * ds1.y; float dd = max(dot(dT, dT), dot(dB, dB)); if (uDokuVar > .5 && dd > 0.) { vec2 nt = (dk.xy - .502) * 2. * uKiris; normal = normalize(normal + (dT * nt.x + dB * nt.y) * inversesqrt(dd)); }\n`;
const DERI_V = 'attribute vec3 aYer; centroid varying vec2 vDk; centroid varying vec2 vYan;\n', BOLGE = 'vec3 kBic = vM.x < .17 ? vec3(.17, .12, 330. / 6.2832) : vec3(1., 1., vM.x < .5 ? 128. / 6.2832 : 144. / 6.2832);\n';
/** Deriyle birlikte bükülen giysi. u: [ana, ikinci] renk değişkenleri */
export const giysiMal = (u, ten, desen, dk) => modelMalzeme({ ad: 'giysi', vt: DERI_V, n: 'vNes = aYer; vDk = uv; vYan = vec2(aYer.z, position.x < 0. ? -aYer.x : aYer.x);', ft: KUMAS_FT + 'centroid varying vec2 vDk; centroid varying vec2 vYan; uniform sampler2D uDoku; uniform float uDokuVar, uKiris;\n',
  boya: `vec3 dk = uDokuVar > .5 ? texture2D(uDoku, vDk).rgb : vec3(.502, .502, .62); ${BOLGE} ${KUMAS.replaceAll('BIC', 'kBic').replace('YAN', 'step(.5, vM.x) * step(0., vYan.y)')} mr *= dk.b / .62; if (uDokuVar < .5 && tenli < .5 && tur < .5) { vec3 kq = vNes * vec3(17., vM.x < .17 ? 13. : 24., 17.); float kv = eg(kq + 1.3 * eg(kq * .6 + 5.)); elY += .0075 * kv * kv; mr *= .84 + .30 * kv; } /* dokusuz örgünün kırışıkları */`, f: KIRISIK + KABART, u: { uEski: { value: 0 }, uAna: u[0], uIki: u[1], uBic: { value: new THREE.Vector3(1, 1, 1) }, uTen: ten, uDesen: desen, uDoku: dk.uDoku, uDokuVar: dk.uDokuVar, uKiris: dk.uKiris } }, { side: THREE.DoubleSide });
/** Bükülmeyen parça (bot, şapka, gözlük): eski modeller. bic: [yarı en, yarı derinlik, radyan başına ilmek] */
export const kumas = (u, bic, ten = { value: new THREE.Color(1, 1, 1) }) => modelMalzeme({ ad: 'kisi', ft: KUMAS_FT, boya: KUMAS.replaceAll('BIC', 'uBic').replaceAll('vYan.x', 'vNes.z').replace('YAN', '0.'), f: KABART, u: { uEski: { value: 0 }, uAna: u[0], uIki: u[1], uBic: { value: new THREE.Vector3(...bic) }, uTen: ten, uDesen: { value: 0 } } });

// ---- Ten. vR: bıyık, çene, yanak (sakalın çıktığı yer); vM: saçlı deri, ince deri (kulak, burun), dudak, yüz dokusunun payı. Doku ten rengine orandır
const YUZ_V = 'transformed += aKirp * uKirp + aGul * uGul;', YUZ_VT = 'attribute vec3 aKirp, aGul; uniform float uKirp, uGul;\n';
const KIL_MASKE = 'float sk = max(max(vR.r * uSakal.x, vR.g * uSakal.y), vR.b * uSakal.z);', FAVORI = 'sk *= max(step(.01, uDip), smoothstep(.722, .672, vNes.y + .006 * eg(vNes * 260.)));'; // kel başta favori kulak hizasında incelerek biter
const TEN = `
  float mMetal = 0., mPuruz = .52, elY = 0., px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0004, .0016, px); vec3 dy = pow(texture2D(uYuz, vDk).rgb, vec3(2.2)) * 2.;
  float g1 = eg(vNes * 46.), g2 = eg(vNes * 620.), g3 = eg(vNes * 1500.), koyu = 1. - smoothstep(.05, .45, dot(uTen, vec3(.33))); vec3 t = uTen * mix(vec3(.90 + .16 * g1), clamp(dy, .12, 1.7) * (.97 + .06 * g1), vM.w); t = mix(t, t * vec3(1.06, .74, .70), vM.y * mix(.5, .25, koyu));
  float cl = smoothstep(.66, .78, eg(vNes * 330.)) * smoothstep(.45, .65, eg(vNes * 90. + 4.)) * vM.w * (1. - vM.x) * smoothstep(-.02, -.06, vNes.z); t = mix(t, t * vec3(.62, .42, .30), cl * uCil);
  vec3 du = mix(mix(t, uTen * vec3(.90, .47, .46), .45), vec3(.46, .045, .065) * (.5 + .6 * dot(dy, vec3(.33))), uRuj * .72); t = mix(t, du * (.86 + .28 * eg(vec3(vNes.x * 900., vNes.y * 130., vNes.z * 130.))), vM.z); mPuruz = mix(.56, .50 - .20 * uRuj, vM.z) + .10 * (g2 - .5); elY = (.00013 * g2 + .00007 * g3) * yak * (1. - vM.z);
  ${KIL_MASKE} ${FAVORI} float uzn = smoothstep(.0008, .0035, uSakal.w), nk = eg(vNes * vec3(1150., 420., 1150.)), n2 = eg(vNes * vec3(300., 110., 300.) + 7.), dip = smoothstep(.02, .6, sk); float ort = mix(dip * (.20 + .42 * smoothstep(.40, .75, eg(vNes * vec3(1900., 800., 1900.)))), smoothstep(.08, .5, sk + (nk - .5) * .25 + (n2 - .5) * .2) * .9, uzn);
  ort = max(ort, smoothstep(.55, 1., vM.x) * uDip * (.5 + .35 * nk)); // kılların dibi
  t = mix(t, uSac * (.55 + .7 * nk) + .003, ort); mPuruz = mix(mPuruz, .84, ort); elY += ort * .0004 * nk * (1. - smoothstep(.0008, .0022, px)); mr = t;
  { float kn = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.); /* ışığın tenin içinde dağılması: kenarlar sıcak */ mr *= 1. + kn * vec3(.34, .12, .08) * (1. - ort); }`;
const TEN_FT = ESKI + 'centroid varying vec2 vDk; uniform sampler2D uYuz; uniform vec3 uTen, uSac; uniform vec4 uSakal; uniform float uCil, uRuj, uDip;\n';
export const tenMal = u => modelMalzeme({ ad: 'ten', vt: YUZ_VT + 'uniform vec4 uSapka; uniform float uDip; centroid varying vec2 vDk;\n', n: 'vDk = uv;', v: YUZ_V + ' transformed -= normal * .007 * aMat.x * step(.01, uDip); if (uSapka.w > .5) transformed -= normal * .007 * smoothstep(-.005, .02, position.y - .530 - uSapka.x + uSapka.y * (position.z + .03));' /* saçın ve şapkanın içinden kafa çıkmasın */, ft: TEN_FT, boya: TEN, f: KABART, u: { uEski: { value: 0 }, ...u } });
// ---- Göz: birim yuvar; iris ve göz bebeği bakışın yönünde, merkezden açıyla boyanır
const GOZ_BOYA = `float mMetal = 0., mPuruz = .06, elY = 0.; vec3 e = normalize(vNes), b = normalize(vec3(uBakis.x, uBakis.y, -1.)); float a = acos(clamp(dot(e, b), -1., 1.)), fa = fwidth(a) + .01; vec3 sx = normalize(cross(vec3(0., 1., 0.), b)), sy = cross(b, sx); float ac = atan(dot(e, sy), dot(e, sx));
  float lif = eg(vec3(cos(ac) * 9., sin(ac) * 9., a * 5.)) * .6 + eg(vec3(cos(ac) * 26., sin(ac) * 26., a * 7.)) * .4, ir = 1. - smoothstep(.43 - fa, .43 + fa, a), bb = 1. - smoothstep(.17 - fa, .17 + fa, a), al = .5 - .5 * sin(ac);
  vec3 ak = vec3(.70, .665, .63) * (1. - .45 * smoothstep(.45, 1.05, a)), ri = uGozRenk * (.55 + 1.15 * lif) * (.55 + 1.05 * al) + uGozRenk * vec3(1.1, .8, .4) * .55 * smoothstep(.28, .18, a); ri *= 1. - .78 * smoothstep(.33, .43, a);
  mr = mix(ak, ri, ir); mr = mix(mr, vec3(.004), bb); mr *= mix(.38, 1., smoothstep(.36, .05, e.y)); // üst kapağın gölgesi
  float pr = 1. - smoothstep(.07 - fa, .07 + fa, acos(clamp(dot(e, normalize(b + vec3(-.20, .22, 0.))), -1., 1.))); mr = mix(mr, vec3(1.4), pr * .85);`;
export const gozMal = u => modelMalzeme({ ad: 'goz', ft: ESKI + 'uniform vec3 uGozRenk; uniform vec2 uBakis;\n', boya: GOZ_BOYA, u: { uEski: { value: 0 }, ...u } });
let yuvar; /** İki gözün ortak yuvarı */
export function gozGeo() { if (yuvar) return yuvar; const g = yuvar = new THREE.SphereGeometry(1, 28, 20), n = g.attributes.position.count; g.setAttribute('aRenk', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); g.userData.kalici = true; return g; }

// ---- Kıl: saç, kaş, kirpik. Doku telleri ve saydamlığı taşır, rengi uSac verir. Saydam kenar kareden kareye gezen bir eşikle elenir, biriktirince yumuşar
const KIL_FT = ESKI + 'centroid varying vec2 vDk; uniform sampler2D uDoku; uniform vec3 uSac, uToka; uniform float uKoyu;\n', KIL = `
  float mMetal = 0., mPuruz = .62, elY = 0.; vec4 dk = texture2D(uDoku, vDk); float es = uGV > .5 ? .22 + .5 * fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uKare, vec2(.06711056, .00583715)))) : .45; if (dk.a < es) discard;
  vec3 kv = normalize(vViewPosition); float kn = clamp(dot(normalize(vNormal), kv), 0., 1.); float tl = dk.r; mr = uSac * uKoyu * (.24 + 2.6 * tl * tl) * (.50 + .50 * kn); mr += (uSac * .7 + .004) * smoothstep(.58, .95, tl) * .6; mPuruz = .80 - .18 * tl; elY = .0003 * tl;`;
/** Şapkanın altında kalan saç başa yapışır: uSapka = [çizginin yüksekliği, eğimi, kalınlık, açık mı] */
const SAC_V = `if (uSapka.w > .5) { vec3 so = vec3(0., .200, -.036), sq = position - so; float cu = position.y - uSapka.x + uSapka.y * (position.z + .04), ck = smoothstep(-.050, -.006, cu); vec3 sn = sq / vec3(.0710, .0830, .0960); float sr = length(sn), sl = 1. + uSapka.z; if (sr > sl) transformed = mix(position, so + sq / sr * sl, ck); }`;
export const sacMal = u => modelMalzeme({ ad: 'sac', vt: 'uniform vec4 uSapka; centroid varying vec2 vDk;\n', n: 'vDk = uv;', v: SAC_V, ft: KIL_FT, boya: KIL, f: KABART, u: { uEski: { value: 0 }, uKoyu: { value: 1 }, ...u } }, { side: THREE.DoubleSide });
export const kilMal = (u, koyu) => modelMalzeme({ ad: 'kil', vt: YUZ_VT + 'centroid varying vec2 vDk;\n', n: 'vDk = uv;', v: YUZ_V, ft: KIL_FT, boya: KIL, u: { uEski: { value: 0 }, ...u, uKoyu: { value: koyu } } }, { side: THREE.DoubleSide });

// ---- Uzun sakal: yüzün sakallı yeri dışarı itilen ince katmanlarla yeniden çizilir, her katmanda yalnız kılların kesiti kalır (kurk.js ile aynı yöntem)
const KAT = 16;
export const sakalMal = u => modelMalzeme({ ad: 'sakal', vt: YUZ_VT + 'attribute float iK; centroid varying float vK; uniform vec4 uSakal;\n', v: `${YUZ_V} { ${KIL_MASKE} vK = iK; transformed += (normal * (1. - .35 * iK) + vec3(0., -.75, -.10) * iK * (.35 + 45. * uSakal.w)) * uSakal.w * iK * smoothstep(.10, .85, sk); }`,
  ft: ESKI + 'centroid varying float vK; uniform vec4 uSakal; uniform vec3 uSac; uniform float uDip;\n', boya: `float mMetal = 0., mPuruz = .80, elY = 0.; ${KIL_MASKE} ${FAVORI}
  vec3 kp = (vNes + .0022 * sin(vNes.yzx * 190.) + vK * uSakal.w * .25 * vec3(sin(vNes.y * 300.), 0., cos(vNes.x * 300.))) * vec3(1150., 800., 1150.), ki = floor(kp), kf = fract(kp) - .5 + (vec3(eh(ki + 1.), eh(ki + 2.), eh(ki + 3.)) - .5) * .7; float kh = eh(ki + 7.), w = .72 * (1. - vK / (.30 + .70 * kh)) * smoothstep(.06, .40, sk + (kh - .5) * .25), a = 1. - smoothstep(w - .14, w + .14, length(kf.xz)); if (a < (uGV > .5 ? .25 + .5 * fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uKare, vec2(.06711056, .00583715)))) : .5)) discard;
  mr = uSac * mix(.38, 1.25, vK) * (.72 + .56 * kh) + .002;`, u: { uEski: { value: 0 }, ...u } }, { side: THREE.DoubleSide });
export function sakalGeo(yuz) { const Y = insanGeo('ten_bas', 'a_normal', yuz); if (Y.kabuk) return Y.kabuk; const g = Y.kabuk = new THREE.InstancedBufferGeometry(); for (const [k, v] of Object.entries(Y.sakal.attributes)) if (!k.startsWith('skin')) g.setAttribute(k, v); g.setIndex(Y.sakal.index); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from({ length: KAT }, (_, i) => (i + 1) / KAT), 1)); g.instanceCount = KAT; g.userData.kalici = true; return g; }
