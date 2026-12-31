// Blender'da yapılan modeller (blender/*.py) buradan okunur. Köşe başına renk, gömülü gölge ve malzeme taşırlar; doku dosyası yoktur.
import * as THREE from 'three';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { LISTE, VERI, MAFSAL } from './modeller.gen.js';
import { ortak, YAKIN_GOLGE } from './cim.js';

export { MAFSAL };
// Uzakta üçgenler pikselden küçük kalır. Kenar yumuşatma (MSAA) açıkken sıradan bir değişken pikselin ortasında, yani üçgenin dışında okunur:
// renk, metal ve ışıma sınırlarını aşar, model bembeyaz ya da benek benek görünür. centroid, değeri üçgenin kapladığı yerde okutur.
for (const k of ['normal_pars_vertex', 'normal_pars_fragment', 'color_pars_vertex', 'color_pars_fragment', 'uv_pars_vertex', 'uv_pars_fragment']) THREE.ShaderChunk[k] = THREE.ShaderChunk[k].replace(/(^|\n)(\s*)varying /g, '$1$2centroid varying ');
/** Bütün modellerin paylaştığı değerler: takım renkleri ve projektör parlaklığı */
export const renkler = { uTakimA: { value: new THREE.Color('#f2a900') }, uTakimB: { value: new THREE.Color('#a90f1d') }, uLamba: { value: 0 }, uSira: { value: 1 }, uSaglam: { value: 1 }, uAyna: { value: null }, uAynaVar: { value: 0 } };

// base64 + gzip çözümü ve akışların geri toplanması (yazan: araclar/paketle.mjs)
function bayt(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const h = atob(s), n = h.length, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = h.charCodeAt(i); return d; }
const geo = new Map();
export async function modelAc() {
  await MeshoptSimplifier.ready;
  const b = new Uint8Array(await new Response(new Blob([bayt(VERI)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), V = LISTE.reduce((t, k) => t + k[1], 0), I = LISTE.reduce((t, k) => t + k[2], 0);
  let ust = 0, alt = V * 3, nr = V * 6, rn = V * 9, ml = V * 13, d0 = V * 17;
  for (const [ad, nv, ni, ek] of LISTE) {
    const p = new Float32Array(nv * 3), nf = new Float32Array(nv * 3), rk = new Uint8Array(nv * 4), mt = new Uint8Array(nv * 4), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), kp = ek / 32767;
    for (let c = 0; c < 3; c++) for (let i = c, e = 0; i < p.length; i += 3) { const z = (b[ust++] << 8) | b[alt++]; e = ((e + ((z >>> 1) ^ -(z & 1))) << 16) >> 16; p[i] = e * kp; }
    for (let c = 0; c < 3; c++) for (let i = c, e = 0; i < nf.length; i += 3) { e = ((e + b[nr++]) << 24) >> 24; nf[i] = e / 127; }
    for (let c = 0; c < 4; c++) for (let i = c, e = 0; i < rk.length; i += 4) rk[i] = e = (e + b[rn++]) & 255;
    for (let c = 0; c < 4; c++) for (let i = c, e = 0; i < mt.length; i += 4) mt[i] = e = (e + b[ml++]) & 255;
    for (let i = 0, en = 0; i < ni; i++, d0++) { const z = b[d0] | (b[d0 + I] << 8) | (b[d0 + 2 * I] << 16), x = en - ((z >>> 1) ^ -(z & 1)); ix[i] = x; if (x >= en) en = x + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nf, 3)); g.setAttribute('aRenk', new THREE.BufferAttribute(rk, 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    g.userData.kalici = true; geo.set(ad, g); // alet değişirken silinmesin, bir daha kullanılacak
  }
}
export const modelGeo = ad => { const g = geo.get(ad); if (!g) throw Error('model yok: ' + ad); return g; };

// ---- Uzaktaki modeller
/** Kameradan bakınca yarım piksele denk gelen sapma (radyan). Ayrıntı düzeyleri birbirine bunu aşmadan geçer: geçiş görünmez. */
const ACI = 0.0007;
/** Modelin hafif hâli: yüzeyi en çok `hata` metre oynatarak üçgenleri birleştirir (meshoptimizer); renk, ışıma ve takım rengi sınırları korunur. Köşeler asıl modelindir, yalnız üçgen listesi yenidir. */
export function seyrelt(g, hata, once = g) {
  const sak = g.userData.seyrek ||= {}, an = hata.toFixed(5); if (sak[an]) return sak[an]; const P = g.attributes.position, n = P.count; let O = g.userData.ozellik;
  if (!O) { O = g.userData.ozellik = new Float32Array(n * 11); const N = g.attributes.normal, R = g.attributes.aRenk.array, M = g.attributes.aMat.array; for (let i = 0; i < n; i++) { O[i * 11] = N.getX(i); O[i * 11 + 1] = N.getY(i); O[i * 11 + 2] = N.getZ(i); for (let j = 0; j < 4; j++) { O[i * 11 + 3 + j] = R[i * 4 + j] / 255; O[i * 11 + 7 + j] = M[i * 4 + j] / 255; } } }
  g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox, en = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z), w = hata / en, A = [1.8, 1.8, 1.8, 7, 7, 7, 1.5, 1.2, 0.8, 5, 8].map(k => k * w); // köşe özelliklerindeki fark da metreye çevrilip sapmaya katılır
  const [ix] = MeshoptSimplifier.simplifyWithAttributes(once.index.array, P.array, 3, O, 11, A, null, 0, hata, ['ErrorAbsolute', 'Prune']); if (ix.length > once.index.count * 0.75 || !ix.length) return sak[an] = once;
  const y = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) y.setAttribute(k, v); y.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere || g.computeBoundingSphere(); y.boundingSphere = g.boundingSphere.clone(); y.boundingBox = b.clone(); y.userData.kalici = true; return sak[an] = y;
}
/** Ayrıntı düzeyleri: [geometri, kaç metreden sonra]. Her adımda uzaklık 2,4 katına çıkar. */
export function duzeyler(g, ilk, n = 4) { const l = [[g, 0]]; for (let i = 0, s = ilk; i < n; i++, s *= 2.4) { const y = seyrelt(g, s * ACI, l.at(-1)[0]); if (y !== l.at(-1)[0]) l.push([y, s]); } delete g.userData.ozellik; return l; }
const LOD = [], _k = new THREE.Vector3(), _q = new THREE.Vector3(), _F = new THREE.Frustum(), _M = new THREE.Matrix4(), _S = new THREE.Sphere();
/** Hareketli örneklerin bir önceki karedeki yeri: görüntü hattı bununla hızlarını bilir, uçan kuş erimez (goruntu.js) */
function hareketli(m) { const g = m.geometry, y = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) y.setAttribute(k, v); y.setIndex(g.index); g.boundingSphere || g.computeBoundingSphere(); y.boundingSphere = g.boundingSphere; y.boundingBox = g.boundingBox; y.userData.kalici = true; const a = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 16), 16); a.setUsage(THREE.DynamicDrawUsage); y.setAttribute('aOnce', a); m.geometry = y; m.userData.hareketli = true; return a; }
/** Ayrıntı düzeyi olmayan hareketli örnekler (kelebekler) */
export function hizla(m) { LOD.push({ hiz: m, once: hareketli(m) }); return m; }
/** Çok kopyalı model: uzaklaşanlar daha hafif geometriyle çizilir. sabit değilse görüş dışında kalan uzaktakiler hiç çizilmez. */
export function cokLod(m, ilk, { sabit = false } = {}) {
  const D = duzeyler(m.geometry, ilk); if (D.length < 2 && sabit) return m; const N = m.count, ana = m.instanceMatrix.array.slice(); m.geometry.computeBoundingSphere(); const r = m.geometry.boundingSphere.radius;
  const L = D.map(([g, s], i) => { let u = m; if (i) { u = new THREE.InstancedMesh(g, m.material, N); u.castShadow = m.castShadow; u.receiveShadow = m.receiveShadow; u.renderOrder = m.renderOrder; u.frustumCulled = m.frustumCulled; if (sabit) u.boundingSphere = m.boundingSphere?.clone() || null; m.add(u); } u.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return { u, s2: s * s, n: 0, once: sabit ? null : hareketli(u) }; });
  m.setMatrixAt = (i, M) => M.toArray(ana, i * 16); m.getMatrixAt = (i, M) => M.fromArray(ana, i * 16); LOD.push({ m, L, N, ana, eski: sabit ? null : ana.slice(), sabit, r, iz: '' }); return m;
}
/** Tek model: uzaklaştıkça hafif geometriye geçer */
export function tekLod(m, ilk) { const D = duzeyler(m.geometry, ilk).map(([g, s]) => [g, s * s]); if (D.length < 2) return m; D[0][0].computeBoundingSphere(); LOD.push({ tek: m, D, S: D[0][0].boundingSphere }); return m; }
export function lodGuncelle(kam) {
  _k.setFromMatrixPosition(kam.matrixWorld); _F.setFromProjectionMatrix(_M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); const yk = (Math.tan(kam.fov * Math.PI / 360) / 0.7) ** 2; // yakınlaştırınca (fotoğraf modu) düzey de yükselir
  for (const l of LOD) {
    if (l.hiz) { l.once.array.set(l.eski || l.hiz.instanceMatrix.array); (l.eski ||= l.hiz.instanceMatrix.array.slice()).set(l.hiz.instanceMatrix.array); l.once.needsUpdate = true; continue; }
    if (l.tek) { if (!l.tek.parent) continue; _q.copy(l.S.center).applyMatrix4(l.tek.matrixWorld); const u = _q.distanceToSquared(_k) * yk; let i = l.D.length - 1; while (i && u < l.D[i][1]) i--; if (l.tek.geometry !== l.D[i][0]) l.tek.geometry = l.D[i][0]; continue; }
    const { L, ana, eski } = l; let iz = ''; for (const e of L) e.n = 0;
    for (let i = 0; i < l.N; i++) {
      const o = i * 16; if (!ana[o] && !ana[o + 2] && !ana[o + 1]) continue; _q.set(ana[o + 12], ana[o + 13], ana[o + 14]); const u = _q.distanceToSquared(_k) * yk; let k = L.length - 1; while (k && u < L[k].s2) k--;
      if (l.sabit) iz += k; else if (k) { _S.center.copy(_q); _S.radius = l.r * 2; if (!_F.intersectsSphere(_S)) continue; } const e = L[k], H = e.u.instanceMatrix.array, t = e.n++ * 16; for (let j = 0; j < 16; j++) H[t + j] = ana[o + j]; if (eski) { const Q = e.once.array; for (let j = 0; j < 16; j++) Q[t + j] = eski[o + j]; }
    }
    if (eski) eski.set(ana); for (const e of L) e.u.count = e.n; if (l.sabit && iz === l.iz) continue; l.iz = iz; for (const e of L) if (e.n) { e.u.instanceMatrix.needsUpdate = true; if (e.once) e.once.needsUpdate = true; }
  }
}

// Eskimiş yüzey: rengi solmuş, yer yer kir ve pas. uEski 1 = bakımsız, 0 = yeni
export const ESKI = `uniform float uEski; float eh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float eg(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(eh(i), eh(i + e.yxx), f.x), mix(eh(i + e.xyx), eh(i + e.yyx), f.x), f.y), mix(mix(eh(i + e.xxy), eh(i + e.yxy), f.x), mix(eh(i + e.xyy), eh(i + e.yyy), f.x), f.y), f.z); }\n`;
// Projektörler sırayla yanar: her lamba stadyumdaki açısına göre sırasını bekler (uSira 0-1), bozuk olanlar hiç yanmaz (uSaglam)
const LAMBA_V = `vec4 lm = vec4(0., 0., 0., 1.);
#ifdef USE_INSTANCING
  lm = instanceMatrix * lm;
#endif
  lm = modelMatrix * lm; float la = fract(atan(lm.z, lm.x) / 6.2831853 + .75), lh = fract(sin(dot(floor(lm.xz), vec2(12.9898, 78.233))) * 43758.5453); vYan = smoothstep(la, la + .012, uSira * 1.02) * step(lh, uSaglam);`;
export const GOLGE_U = { uGA: ortak.uGA, uGB: ortak.uGB, uMA: ortak.uMA, uMB: ortak.uMB, uGV: ortak.uGV, uKare: ortak.uKare, uDetay: ortak.uDetay };
export const DUNYA = `vec4 dn4 = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  dn4 = instanceMatrix * dn4;
#endif
  vDun = (modelMatrix * dn4).xyz;`;
/** Hareket eden nesnelerin (makine, hayvan, oyuncu) gölgesi modellerin üstüne de düşer */
export const GOLGE_F = `if (uGV > .5) { vec3 gb = (uMB * vec4(vDun + inverseTransformDirection(normal, viewMatrix) * .02, 1.)).xyz * .5 + .5; vec2 gk = abs(gb.xy - .5) * 2.; float gm = max(gk.x, gk.y); if (gm < 1.) { float gg = mix(gHar(uGB, gb - vec3(0., 0., .00014), vec2(1. / 30.), 239., fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uKare, vec2(.06711056, .00583715))))), 1., smoothstep(.85, 1., gm)); reflectedLight.directDiffuse *= gg; reflectedLight.directSpecular *= gg; } }`;
/** Yüzey ayrıntısı dokusu: r ince pütür, g çizik, b leke, a örgü. Üç eksenden yansıtılır, uzakta kaybolur. */
export const DETAY = `uniform sampler2D uDetay; vec4 ucEksen(vec3 p, vec3 n) { n = pow(abs(n), vec3(5.)); n /= n.x + n.y + n.z + 1e-4; return texture2D(uDetay, p.zy) * n.x + texture2D(uDetay, p.xz) * n.y + texture2D(uDetay, p.xy) * n.z; }
vec3 kabart(vec3 n, vec3 p, float h, float en) { vec3 x = dFdx(p), y = dFdy(p), a = cross(y, n), b = cross(n, x); float d = dot(x, a), hx = clamp(dFdx(h), -en, en), hy = clamp(dFdy(h), -en, en); return normalize(abs(d) * n - sign(d) * (hx * a + hy * b)); }\n`;
const DETAY_RENK = `float dYk = 1. - smoothstep(5., 16., length(vViewPosition)), dPur = 0., dH = 0.; if (dYk > .01 && uGV > .5) {
  vec4 dA = ucEksen(vNes * 1.7, vNn), dB = ucEksen(vNes * 7.3 + .37, vNn); float dMat = smoothstep(.72, .88, vM.y), dMet = vM.x, dPar = 1. - dMat;
  float lk = dA.b - .5, cz = max(dA.g * .8, dB.g * .55) * dPar, pt = dB.r - .5;
  mr *= 1. + (pt * mix(.10 - .07 * dMet, .34, dMat) + lk * mix(.10, .22, dMat)) * dYk; mr = mix(mr, mix(mr * 1.5 + .03, vec3(.45), dMet * .3), cz * .30 * dYk);
  float kv = length(fwidth(vNn)) / max(length(fwidth(vNes)), 1e-5), kn = smoothstep(60., 260., kv) * dPar * smoothstep(.42, .62, dB.b * .6 + dA.b * .5) * smoothstep(.75, .95, vR.a) * (1. - smoothstep(2., 6., length(vViewPosition))); mr = mix(mr, vec3(.42, .42, .43), kn * .35);
  float kr = (1. - vR.a) * smoothstep(.35, .75, dA.b + pt * .4) * .30; mr = mix(mr, mr * .5 + vec3(.030, .025, .017) * min(1., dot(mr, vec3(3.))), kr * dYk * (1. - .5 * dMet));
  dPur = (lk * .30 * dPar + cz * .22 + kr * .25 + pt * .10) * dYk; dH = (pt * mix(.00035, .0024, dMat) - cz * .0004) * dYk * (1. - .88 * dMet); }`;
const DETAY_NORMAL = 'if (dYk > .01 && uGV > .5) normal = kabart(normal, -vViewPosition, dH, .0012);';
/** Köşe verisini okuyan malzeme. `ek.v` ve `ek.f` gölgelendiriciye eklenecek kod, `ek.renk` renge (mr) dokunan kod, `ek.u` değişkenleri. */
export function modelMalzeme(ek = {}, ayar = {}) {
  if (ek.lamba) ek = { ad: 'lamba', vt: 'centroid varying float vYan; uniform float uSira, uSaglam;\n', ft: 'centroid varying float vYan;\n', v: LAMBA_V, ...ek }; if (ek.eski) ek = { ad: 'eski', ft: ESKI, u: { uEski: ek.eski }, ...ek };
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...ayar });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, renkler, ek.u || {}, GOLGE_U);
    s.vertexShader = 'attribute vec4 aRenk, aMat; centroid varying vec4 vR, vM; centroid varying vec3 vNes, vNn; varying vec3 vDun;\n' + (ek.vt || '') + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n vR = aRenk; vM = aMat; vNes = position; vNn = normal;\n${ek.n || ''}`).replace('#include <project_vertex>', `#include <project_vertex>\n${DUNYA}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${ek.v || ''}`);
    s.fragmentShader = 'centroid varying vec4 vR, vM; centroid varying vec3 vNes, vNn; varying vec3 vDun; uniform vec3 uTakimA, uTakimB; uniform float uLamba, uAynaVar; uniform samplerCube uAyna;\n' + YAKIN_GOLGE + DETAY + (ek.ft || '') + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 mr = pow(vR.rgb, vec3(2.2)); ${ek.boya ? '' : 'mr *= vM.w > .75 ? uTakimA : vM.w > .25 ? uTakimB : vec3(1.);'} ${ek.boya || ''} ${ek.eski ? 'float kir = smoothstep(.3, .72, eg(vNes * 2.6) * .6 + eg(vNes * 9.) * .4); mr = mix(mr, mix(mix(vec3(dot(mr, vec3(.33))), mr, .25) * .5 + vec3(.05, .04, .028), mix(vec3(.075, .066, .054), vec3(.17, .065, .025), smoothstep(.07, .16, dot(mr, vec3(.33)))), kir * .75), uEski * (.55 + .4 * kir));' : ''} ${ek.renk || ''} ${ek.boya || ek.ad === 'kurk' ? '' : DETAY_RENK} diffuseColor.rgb *= mr;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = ${ek.boya ? 'mPuruz' : ek.eski ? 'mix(vM.y, .95, uEski * .85)' : 'vM.y'}; ${ek.boya || ek.ad === 'kurk' ? '' : 'roughnessFactor = clamp(roughnessFactor + dPur, .05, 1.);'}`).replace('#include <metalnessmap_fragment>', `float metalnessFactor = ${ek.boya ? 'mMetal' : ek.eski ? 'vM.x * (1. - uEski * .85)' : 'vM.x'};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${ek.f || ''} ${ek.boya || ek.ad === 'kurk' ? '' : DETAY_NORMAL}`)
      .replace('#include <emissivemap_fragment>', ek.boya ? '' : `totalEmissiveRadiance += mr * (vM.z > .75 ? uLamba * 5.${ek.lamba ? ' * vYan' : ''} : vM.z * 2.2);
 if (uAynaVar > .5 && vM.x > .97 && vM.y < .06) { totalEmissiveRadiance += textureCube(uAyna, reflect(normalize(vDun - cameraPosition), inverseTransformDirection(normal, viewMatrix))).rgb * .9; diffuseColor.rgb = vec3(0.); metalnessFactor = 0.; roughnessFactor = 1.; } // dikiz aynası: stadyumun keskin görüntüsü`)
      .replace('#include <aomap_fragment>', `${GOLGE_F} reflectedLight.indirectDiffuse *= vR.a; reflectedLight.indirectSpecular *= vR.a; reflectedLight.directDiffuse *= .5 + .5 * vR.a; reflectedLight.directSpecular *= vR.a;`);
  };
  m.customProgramCacheKey = () => 'model' + (ek.ad || ''); return m;
}
/** Düz dokulu malzemelere (beton, duvar, pano, bez) yakından görülen pütür, leke ve hareketli gölge ekler. tur: 'beton' | 'boya' | 'bez' */
export function dokulu(m, tur = 'beton') {
  const renk = { beton: 'k = 1. + ((dA.b - .5) * .50 + (dB.b - .5) * .30) + (dC.r - .5) * .42 * yk; float ck = smoothstep(.70, .86, dB.r) * yk; k *= 1. - ck * .45; k *= 1. - .30 * dB.g * yk; hh = (dC.r - .5) * .0045 - ck * .004 + (dB.b - .5) * .006;', boya: 'k = 1. + (dA.b - .5) * .20 + (dB.b - .5) * .12; k *= 1. - dB.g * .16 * yk; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .29, .22), clamp(smoothstep(.55, .0, vDun.y) * .30 * (.4 + dA.b), 0., 1.)); hh = (dB.b - .5) * .003 + (dC.r - .5) * .0007;', bez: 'k = 1. + (dA.b - .5) * .16 + (dD.a - .5) * .18 * yk; hh = dD.a * .0006;' }[tur];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, GOLGE_U); s.vertexShader = 'varying vec3 vDun;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${DUNYA}`);
    s.fragmentShader = 'varying vec3 vDun;\n' + YAKIN_GOLGE + DETAY + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float hh = 0., yu = length(vViewPosition), yk = 1. - smoothstep(6., 24., yu); vec3 nD = normalize(cross(dFdx(vDun), dFdy(vDun))); if (uGV > .5 && yu < (uGV > 1.5 ? 90. : 60.)) { float k = 1.; vec4 dA = ucEksen(vDun * .19, nD), dB = ucEksen(vDun * 1.1 + .3, nD), dC = yk > .01 ? ucEksen(vDun * 3.1 + .6, nD) : vec4(.5), dD = ${tur === 'bez' ? 'ucEksen(vDun * 1.9, nD)' : 'vec4(0.)'}; ${renk} diffuseColor.rgb *= max(k, .2); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (uGV > .5 && yk > .01) normal = kabart(normal, -vViewPosition, hh * yk, .003);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n if (uGV > .5 && yu < (uGV > 1.5 ? 60. : 36.) && vDun.y < 9.) { float ygl = yakinGolge(vDun + nD * .03, fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uKare, vec2(.06711056, .00583715))))); reflectedLight.directDiffuse *= ygl; }');
  };
  m.customProgramCacheKey = () => 'dokulu' + tur; return m;
}
export const modelMal = modelMalzeme();
export const modelMesh = (ad, mal = modelMal) => new THREE.Mesh(modelGeo(ad), mal);

/** Aynı modelden çok sayıda. yerler: [x, y, z, dönüş, ölçek?]; görüş dışında kalanlar çizilmesin diye dört yöne bölünür. */
export function modelCok(ad, yerler, { mal = modelMal, bol = 4, golge = true, lod } = {}) {
  const o = new THREE.Object3D(), k = Array.from({ length: bol }, () => []), g = typeof ad === 'string' ? modelGeo(ad) : ad;
  for (const y of yerler) k[bol > 1 ? Math.floor(((Math.atan2(y[2], y[0]) / (2 * Math.PI) + 1.125) % 1) * bol) % bol : 0].push(y);
  return k.filter(l => l.length).map(l => {
    const m = new THREE.InstancedMesh(g, mal, l.length);
    l.forEach(([x, y, z, d, s = 1], i) => { o.position.set(x, y, z); o.rotation.y = d; Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.computeBoundingSphere(); m.castShadow = golge; m.receiveShadow = true; if (typeof ad !== 'string' || g.index.count < 900) return m; g.computeBoundingSphere(); const boy = g.boundingSphere.radius * 2; return cokLod(m, lod ?? (boy < 0.6 ? 4 : boy < 3.5 ? 8 : 14), { sabit: true });
  });
}
