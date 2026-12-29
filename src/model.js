// Blender'da yapılan modeller (blender/*.py) buradan okunur. Köşe başına renk, gömülü gölge ve malzeme taşırlar; doku dosyası yoktur.
import * as THREE from 'three';
import { LISTE, VERI, MAFSAL } from './modeller.gen.js';

export { MAFSAL };
/** Bütün modellerin paylaştığı değerler: takım renkleri ve projektör parlaklığı */
export const renkler = { uTakimA: { value: new THREE.Color('#f2a900') }, uTakimB: { value: new THREE.Color('#a90f1d') }, uLamba: { value: 0 }, uSira: { value: 1 }, uSaglam: { value: 1 } };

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

// Eskimiş yüzey: rengi solmuş, yer yer kir ve pas. uEski 1 = bakımsız, 0 = yeni
export const ESKI = `uniform float uEski; float eh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float eg(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(eh(i), eh(i + e.yxx), f.x), mix(eh(i + e.xyx), eh(i + e.yyx), f.x), f.y), mix(mix(eh(i + e.xxy), eh(i + e.yxy), f.x), mix(eh(i + e.xyy), eh(i + e.yyy), f.x), f.y), f.z); }\n`;
// Projektörler sırayla yanar: her lamba stadyumdaki açısına göre sırasını bekler (uSira 0-1), bozuk olanlar hiç yanmaz (uSaglam)
const LAMBA_V = `vec4 lm = vec4(0., 0., 0., 1.);
#ifdef USE_INSTANCING
  lm = instanceMatrix * lm;
#endif
  lm = modelMatrix * lm; float la = fract(atan(lm.z, lm.x) / 6.2831853 + .75), lh = fract(sin(dot(floor(lm.xz), vec2(12.9898, 78.233))) * 43758.5453); vYan = smoothstep(la, la + .012, uSira * 1.02) * step(lh, uSaglam);`;
/** Köşe verisini okuyan malzeme. `ek.v` ve `ek.f` gölgelendiriciye eklenecek kod, `ek.renk` renge (mr) dokunan kod, `ek.u` değişkenleri. */
export function modelMalzeme(ek = {}, ayar = {}) {
  if (ek.lamba) ek = { ad: 'lamba', vt: 'varying float vYan; uniform float uSira, uSaglam;\n', ft: 'varying float vYan;\n', v: LAMBA_V, ...ek }; if (ek.eski) ek = { ad: 'eski', ft: ESKI, u: { uEski: ek.eski }, ...ek };
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...ayar });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, renkler, ek.u || {});
    s.vertexShader = 'attribute vec4 aRenk, aMat; varying vec4 vR, vM; varying vec3 vNes;\n' + (ek.vt || '') + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n vR = aRenk; vM = aMat; vNes = position;\n${ek.n || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${ek.v || ''}`);
    s.fragmentShader = 'varying vec4 vR, vM; varying vec3 vNes; uniform vec3 uTakimA, uTakimB; uniform float uLamba;\n' + (ek.ft || '') + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 mr = pow(vR.rgb, vec3(2.2)); ${ek.boya ? '' : 'mr *= vM.w > .75 ? uTakimA : vM.w > .25 ? uTakimB : vec3(1.);'} ${ek.boya || ''} ${ek.eski ? 'float kir = smoothstep(.3, .72, eg(vNes * 2.6) * .6 + eg(vNes * 9.) * .4); mr = mix(mr, mix(mix(vec3(dot(mr, vec3(.33))), mr, .25) * .5 + vec3(.05, .04, .028), vec3(.17, .065, .025), kir * .75), uEski * (.55 + .4 * kir));' : ''} ${ek.renk || ''} diffuseColor.rgb *= mr;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = ${ek.boya ? 'mPuruz' : ek.eski ? 'mix(vM.y, .95, uEski * .85)' : 'vM.y'};`).replace('#include <metalnessmap_fragment>', `float metalnessFactor = ${ek.boya ? 'mMetal' : ek.eski ? 'vM.x * (1. - uEski * .85)' : 'vM.x'};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${ek.f || ''}`)
      .replace('#include <emissivemap_fragment>', ek.boya ? '' : `totalEmissiveRadiance += mr * (vM.z > .75 ? uLamba * 5.${ek.lamba ? ' * vYan' : ''} : vM.z * 2.2);`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vR.a; reflectedLight.indirectSpecular *= vR.a; reflectedLight.directDiffuse *= .5 + .5 * vR.a; reflectedLight.directSpecular *= vR.a;`);
  };
  m.customProgramCacheKey = () => 'model' + (ek.ad || ''); return m;
}
export const modelMal = modelMalzeme();
export const modelMesh = (ad, mal = modelMal) => new THREE.Mesh(modelGeo(ad), mal);

/** Aynı modelden çok sayıda. yerler: [x, y, z, dönüş, ölçek?]; görüş dışında kalanlar çizilmesin diye dört yöne bölünür. */
export function modelCok(ad, yerler, { mal = modelMal, bol = 4, golge = true } = {}) {
  const o = new THREE.Object3D(), k = Array.from({ length: bol }, () => []), g = typeof ad === 'string' ? modelGeo(ad) : ad;
  for (const y of yerler) k[bol > 1 ? Math.floor(((Math.atan2(y[2], y[0]) / (2 * Math.PI) + 1.125) % 1) * bol) % bol : 0].push(y);
  return k.filter(l => l.length).map(l => {
    const m = new THREE.InstancedMesh(g, mal, l.length);
    l.forEach(([x, y, z, d, s = 1], i) => { o.position.set(x, y, z); o.rotation.y = d; Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.computeBoundingSphere(); m.castShadow = golge; m.receiveShadow = true; return m;
  });
}
