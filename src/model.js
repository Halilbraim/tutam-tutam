// Blender'da yapılan modeller (blender/*.py) buradan okunur. Köşe başına renk, gömülü gölge ve malzeme taşırlar; doku dosyası yoktur.
import * as THREE from 'three';
import { LISTE, VERI, MAFSAL } from './modeller.gen.js';
import { ortak, YAKIN_GOLGE } from './cim.js';

export { MAFSAL };
/** Bütün modellerin paylaştığı değerler: takım renkleri ve projektör parlaklığı */
export const renkler = { uTakimA: { value: new THREE.Color('#f2a900') }, uTakimB: { value: new THREE.Color('#a90f1d') }, uLamba: { value: 0 }, uSira: { value: 1 }, uSaglam: { value: 1 }, uAyna: { value: null }, uAynaVar: { value: 0 } };

// base64 + gzip çözümü ve akışların geri toplanması (yazan: araclar/paketle.mjs)
function bayt(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const h = atob(s), n = h.length, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = h.charCodeAt(i); return d; }
const geo = new Map();
export async function modelAc() {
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
/** Modelin hafif hâli: köşeler h metrelik ızgarada (ve baktığı yöne göre) birleşir, ezilen üçgenler atılır */
export function seyrelt(g, h) {
  const sak = g.userData.seyrek ||= {}; if (sak[h]) return sak[h]; const P = g.attributes.position, N = g.attributes.normal, R = g.attributes.aRenk, M = g.attributes.aMat, I = g.index.array, hucre = new Map(), kim = new Uint32Array(P.count), t = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = N.getX(i), b = N.getY(i), c = N.getZ(i), A = Math.abs(a), B = Math.abs(b), C = Math.abs(c), yon = A > B && A > C ? (a > 0 ? 0 : 1) : B > C ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5, k = Math.round(x / h) + '_' + Math.round(y / h) + '_' + Math.round(z / h) + '_' + yon; let n = hucre.get(k); if (n === undefined) { n = t.length; hucre.set(k, n); t.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, i]); } const q = t[kim[i] = n]; q[0] += x; q[1] += y; q[2] += z; q[3] += a; q[4] += b; q[5] += c; for (let j = 0; j < 4; j++) q[6 + j] += R.array[i * 4 + j]; q[10]++; }
  const ix = [], var_ = new Set(); for (let i = 0; i < I.length; i += 3) { const a = kim[I[i]], b = kim[I[i + 1]], c = kim[I[i + 2]]; if (a === b || b === c || a === c) continue; const [p, q, r] = [a, b, c].sort((u, v) => u - v), k = p + '_' + q + '_' + r; if (var_.has(k)) continue; var_.add(k); ix.push(a, b, c); }
  if (ix.length > I.length * 0.75) return sak[h] = g; const n = t.length, p = new Float32Array(n * 3), nr = new Float32Array(n * 3), rk = new Uint8Array(n * 4), mt = new Uint8Array(n * 4);
  t.forEach((q, i) => { const s = q[10], u = Math.hypot(q[3], q[4], q[5]) || 1; for (let j = 0; j < 3; j++) { p[i * 3 + j] = q[j] / s; nr[i * 3 + j] = q[3 + j] / u; } for (let j = 0; j < 4; j++) { rk[i * 4 + j] = q[6 + j] / s; mt[i * 4 + j] = M.array[q[11] * 4 + j]; } });
  const y = new THREE.BufferGeometry(); y.setAttribute('position', new THREE.BufferAttribute(p, 3)); y.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); y.setAttribute('aRenk', new THREE.BufferAttribute(rk, 4, true)); y.setAttribute('aMat', new THREE.BufferAttribute(mt, 4, true)); y.setIndex(ix); y.userData.kalici = true; return sak[h] = y;
}
/** Topun uzak hâli: yuvarlaklığı bozulmayan küre, renkleri ayrıntılı topun en yakın köşesinden */
export function kureLod(g, ayrinti = 3) {
  if (g.userData.kure) return g.userData.kure; g.computeBoundingSphere(); const P = g.attributes.position, m = g.boundingSphere.center, r = g.boundingSphere.radius * 0.995, y = new THREE.IcosahedronGeometry(1, ayrinti * 2), a = y.attributes.position, n = a.count, rk = new Uint8Array(n * 4), mt = new Uint8Array(n * 4), nr = new Float32Array(n * 3), sak = new Map();
  for (let i = 0; i < n; i++) { const x = a.getX(i), b = a.getY(i), z = a.getZ(i), an = x.toFixed(3) + b.toFixed(3) + z.toFixed(3); let e = sak.get(an); if (e === undefined) { let iyi = -9; for (let j = 0; j < P.count; j++) { const px = P.getX(j) - m.x, py = P.getY(j) - m.y, pz = P.getZ(j) - m.z, c = (px * x + py * b + pz * z) / (Math.hypot(px, py, pz) || 1); if (c > iyi) { iyi = c; e = j; } } sak.set(an, e); } nr.set([x, b, z], i * 3); a.setXYZ(i, m.x + x * r, m.y + b * r, m.z + z * r); for (let k = 0; k < 4; k++) { rk[i * 4 + k] = g.attributes.aRenk.array[e * 4 + k]; mt[i * 4 + k] = g.attributes.aMat.array[e * 4 + k]; } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', a); o.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); o.setAttribute('aRenk', new THREE.BufferAttribute(rk, 4, true)); o.setAttribute('aMat', new THREE.BufferAttribute(mt, 4, true)); o.setIndex([...Array(n).keys()]); o.userData.kalici = true; return g.userData.kure = o;
}
const LOD = [], _k = new THREE.Vector3(), _q = new THREE.Vector3(), _F = new THREE.Frustum(), _M = new THREE.Matrix4(), _S = new THREE.Sphere();
/** Bu uzaklıkta iki piksele denk gelen ızgara: geçiş göze çarpmaz */
const izgara = s => s * 0.0028;
/** Çok kopyalı model: yakındakiler ayrıntılı, uzaktakiler hafif çizilir. sabit değilse görüş dışında kalan uzaktakiler hiç çizilmez. */
export function cokLod(m, sinir, { sabit = false, h = izgara(sinir), hafif = seyrelt(m.geometry, h) } = {}) {
  if (hafif === m.geometry && sabit) return m; const N = m.count, ana = m.instanceMatrix.array.slice(), u = new THREE.InstancedMesh(hafif, m.material, N); m.geometry.computeBoundingSphere(); u.castShadow = m.castShadow; u.receiveShadow = m.receiveShadow; u.instanceMatrix.setUsage(THREE.DynamicDrawUsage); u.renderOrder = m.renderOrder; if (sabit) u.boundingSphere = m.boundingSphere?.clone() || null; u.frustumCulled = m.frustumCulled; m.add(u);
  m.setMatrixAt = (i, M) => M.toArray(ana, i * 16); m.getMatrixAt = (i, M) => M.fromArray(ana, i * 16); LOD.push({ m, u, N, ana, s2: sinir * sinir, sabit, r: m.geometry.boundingSphere.radius, iz: '' }); return m;
}
/** Tek model: uzaklaşınca hafif geometriye geçer */
export function tekLod(m, sinir) { const y = m.geometry, u = seyrelt(y, izgara(sinir)); if (u === y) return m; y.computeBoundingSphere(); LOD.push({ tek: m, y, u, s2: sinir * sinir }); return m; }
export function lodGuncelle(kam) {
  _k.setFromMatrixPosition(kam.matrixWorld); _F.setFromProjectionMatrix(_M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
  for (const l of LOD) {
    if (l.tek) { _q.copy(l.y.boundingSphere.center).applyMatrix4(l.tek.matrixWorld); const g = _q.distanceToSquared(_k) < l.s2 ? l.y : l.u; if (l.tek.geometry !== g) l.tek.geometry = g; continue; }
    const { m, u, ana } = l, A = m.instanceMatrix.array, B = u.instanceMatrix.array; let a = 0, b = 0, iz = '';
    for (let i = 0; i < l.N; i++) { const o = i * 16; if (!ana[o] && !ana[o + 2] && !ana[o + 1]) continue; _q.set(ana[o + 12], ana[o + 13], ana[o + 14]); const yakin = _q.distanceToSquared(_k) < l.s2; if (l.sabit) iz += +yakin; else if (!yakin) { _S.center.copy(_q); _S.radius = l.r * 2; if (!_F.intersectsSphere(_S)) continue; } const H = yakin ? A : B, t = (yakin ? a++ : b++) * 16; for (let j = 0; j < 16; j++) H[t + j] = ana[o + j]; }
    m.count = a; u.count = b; if (l.sabit && iz === l.iz) continue; l.iz = iz; if (a) m.instanceMatrix.needsUpdate = true; if (b) u.instanceMatrix.needsUpdate = true;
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
  if (ek.lamba) ek = { ad: 'lamba', vt: 'varying float vYan; uniform float uSira, uSaglam;\n', ft: 'varying float vYan;\n', v: LAMBA_V, ...ek }; if (ek.eski) ek = { ad: 'eski', ft: ESKI, u: { uEski: ek.eski }, ...ek };
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...ayar });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, renkler, ek.u || {}, GOLGE_U);
    s.vertexShader = 'attribute vec4 aRenk, aMat; varying vec4 vR, vM; varying vec3 vNes, vDun, vNn;\n' + (ek.vt || '') + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n vR = aRenk; vM = aMat; vNes = position; vNn = normal;\n${ek.n || ''}`).replace('#include <project_vertex>', `#include <project_vertex>\n${DUNYA}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${ek.v || ''}`);
    s.fragmentShader = 'varying vec4 vR, vM; varying vec3 vNes, vDun, vNn; uniform vec3 uTakimA, uTakimB; uniform float uLamba, uAynaVar; uniform samplerCube uAyna;\n' + YAKIN_GOLGE + DETAY + (ek.ft || '') + s.fragmentShader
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
    m.computeBoundingSphere(); m.castShadow = golge; m.receiveShadow = true; if (typeof ad !== 'string' || g.index.count < 4200) return m; g.computeBoundingSphere(); const boy = g.boundingSphere.radius * 2; return cokLod(m, lod ?? (boy < 0.6 ? 6 : boy < 3.5 ? 12 : 18), { sabit: true, ...(lod === 0 ? { h: 0.2 } : {}) });
  });
}
