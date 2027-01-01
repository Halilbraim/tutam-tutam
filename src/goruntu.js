// Görüntü hattı. Sahne düşük çözünürlükte ve her karede yarım pikselden az kaydırılarak çizilir; önceki karelerin bilgisi
// hareket izlenip üst üste toplanır, böylece ekran çözünürlüğünde kırılmasız görüntü çıkar (DLSS ve FSR 2 ile aynı düşünce).
// Üstüne ortam kapanması, ışık taşması, güneş huzmesi, keskinleştirme ve ton eşleme gelir. Eldeki alet ayrı ve tam çözünürlükte çizilir.
import * as THREE from 'three';
import { ortak, RUZGAR } from './cim.js';
import { renkler } from './model.js';
import { Yansima } from './yansima.js';

const V = 'out vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const BAS = `precision highp float; in vec2 u; out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
`;
/** Köşegen gürültü: komşu pikseller birbirinden en uzak değerleri alır, kareler arasında kayar */
const GURULTU = 'float ign(vec2 p, float k) { p += 5.588238 * mod(k, 64.); return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }\n';
const KONUM = `uniform sampler2D tDer; uniform vec4 uKam; uniform vec2 uKay; // uKam: tan yarı açı x, y, yakın, uzak
float ders(float d) { return uKam.z * uKam.w / (uKam.w - d * (uKam.w - uKam.z)); }
vec3 yer(vec2 q, float d) { float z = ders(d); return vec3((q * 2. - 1. - uKay) * uKam.xy * z, -z); }
`;

// ---- Ortam kapanması (GTAO): her pikselin çevresindeki ufuk açılarından ne kadar gökyüzü gördüğü bulunur
const AO = BAS + GURULTU + KONUM + `uniform vec2 uBoy; uniform float uKare, uYar;
vec3 P(vec2 q) { q = (floor(q * uBoy) + .5) / uBoy; return yer(q, textureLod(tDer, q, 0.).r); } // piksel ortası: düz zeminde sahte çukur çıkmasın
void main() {
  vec2 u = (floor(u * uBoy) + .5) / uBoy; /* derinlikte tam bir piksele otur */ float d0 = texture(tDer, u).r; if (d0 >= .99999) { gl_FragColor = vec4(1.); return; }
  vec2 e = 1. / uBoy; vec3 p = yer(u, d0);
  vec3 r = P(u + vec2(e.x, 0.)) - p, l = p - P(u - vec2(e.x, 0.)), t = P(u + vec2(0., e.y)) - p, b = p - P(u - vec2(0., e.y));
  vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b)), g = normalize(-p);
  float R = uYar * (1. + .02 * -p.z), ekr = min(.5 * R / (uKam.y * -p.z), .16); if (ekr * uBoy.y < 1.2) { gl_FragColor = vec4(1.); return; }
  float n1 = ign(gl_FragCoord.xy, uKare), n2 = fract(n1 * 7.31 + uKare * .618), top = 0.;
  for (int i = 0; i < 3; i++) {
    float f = (float(i) + n1) * 1.0471976; vec2 y2 = vec2(cos(f), sin(f)); vec3 y3 = vec3(y2, 0.), o = y3 - dot(y3, g) * g, ek = normalize(cross(o, g)), pn = n - ek * dot(n, ek);
    float L = length(pn) + 1e-5, cn = clamp(dot(pn, g) / L, 0., 1.), na = sign(dot(o, pn)) * acos(cn), a0 = cos(na + 1.5707963), a1 = cos(na - 1.5707963), h0 = a0, h1 = a1; vec2 yy = y2 * vec2(uKam.y / uKam.x, 1.) * ekr;
    for (int k = 0; k < 4; k++) {
      float s = (float(k) + n2) / 4.; s = s * s + .004; vec2 of = yy * s; of *= max(1., 1.6 / length(of * uBoy)); /* aynı piksele düşmesin */ vec3 q0 = P(u + of) - p, q1 = P(u - of) - p; float m0 = length(q0) + 1e-5, m1 = length(q1) + 1e-5;
      h0 = max(h0, mix(a0, dot(q0 / m0, g), clamp(1.6 - 1.6 * m0 / R, 0., 1.))); h1 = max(h1, mix(a1, dot(q1 / m1, g), clamp(1.6 - 1.6 * m1 / R, 0., 1.)));
    }
    float b0 = -acos(clamp(h1, -1., 1.)), b1 = acos(clamp(h0, -1., 1.)), sn = sin(na);
    top += L * (cn + 2. * b0 * sn - cos(2. * b0 - na) + cn + 2. * b1 * sn - cos(2. * b1 - na)) * .25;
  }
  gl_FragColor = vec4(clamp(top / 3., 0., 1.));
}`;
const BIRLES = BAS + KONUM + `uniform sampler2D tRenk, tAo; uniform vec2 uBoy, uAoB; uniform mat4 uDun; uniform float uAo;
void main() {
  vec3 c = texture(tRenk, u).rgb; float d0 = texture(tDer, u).r, z0 = ders(d0), a = 0., w = 0.; vec2 ya = u * uAoB - .5; ivec2 i = ivec2(floor(ya + .5)), s = ivec2(uAoB) - 1; vec2 yf = ya - vec2(i);
  if (d0 < .99999 && uAo > 0.) {
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { ivec2 q = clamp(i + ivec2(x, y), ivec2(0), s); vec2 uz = abs(vec2(x, y) - yf); float k = (1.6 - uz.x) * (1.6 - uz.y) * exp(-abs(ders(texture(tDer, (vec2(q) + .5) / uAoB).r) - z0) / (z0 * .02 + .01)); a += texelFetch(tAo, q, 0).r * k; w += k; }
    a = w > 1e-3 ? a / w : 1.; vec3 p = (uDun * vec4(yer(u, d0), 1.)).xyz;
    float cim = (1. - smoothstep(.30, .55, p.y)) * step(abs(p.x), 57.6) * step(abs(p.z), 36.); // yaprakların kendi gölgesi zaten var, orada az uygula
    a = mix(1., pow(a, 1.15), uAo * mix(1., .02, cim)); vec3 r = clamp(c / (c + .35), 0., 1.); c *= mix(vec3(a), 1. - (1. - a) * (1. - r * .45), .8);                // açık renkli yüzeyde ışık sektiği için daha az karart
  }
  gl_FragColor = vec4(min(c, 60.), 1.);
}`;

// ---- Biriktirme ve büyütme
const BIRIK = BAS + `uniform sampler2D tRenk, tDer, tHiz, tEski; uniform vec2 uBoy, uCik, uKay; uniform mat4 uTers, uOnce; uniform float uSifir, uSimdi, uEskiZ, uCimBoy, uHrk, uSuz;
${RUZGAR}vec2 ruz(vec3 p, float z) { return ruzgar(p.xz, z) * 1.25 * p.y * p.y / uCimBoy; }
vec3 Y(vec3 c) { c /= 1. + max(c.r, max(c.g, c.b)); return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); }
vec3 G(vec3 y) { float t = y.x - y.z; vec3 c = max(vec3(t + y.y, y.x + y.z, t - y.y), 0.); return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
vec4 eski(vec2 q) { // Catmull-Rom: geçmişi okurken bulanıklaşmasın
  vec2 s = q * uCik, t1 = floor(s - .5) + .5, f = s - t1, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = (t1 - 1.) / uCik, b = (t1 + w2 / w12) / uCik, c = (t1 + 2.) / uCik;
  vec4 r = texture(tEski, b) * w12.x * w12.y + texture(tEski, vec2(a.x, b.y)) * w0.x * w12.y + texture(tEski, vec2(c.x, b.y)) * w3.x * w12.y + texture(tEski, vec2(b.x, a.y)) * w12.x * w0.y + texture(tEski, vec2(b.x, c.y)) * w12.x * w3.y;
  return max(r / (w12.x * w12.y + (w0.x + w3.x) * w12.y + w12.x * (w0.y + w3.y)), 0.);
}
void main() {
  vec2 s = u * uBoy + uKay * .5 * uBoy, m = floor(s); ivec2 en = ivec2(uBoy) - 1; float olc = uCik.y / uBoy.y;
  vec3 o1 = vec3(0.), o2 = vec3(0.), top = vec3(0.); float w = 0., yk = 0., dk = 2.; ivec2 dq = ivec2(m);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = clamp(ivec2(m) + ivec2(x, y), ivec2(0), en); vec3 c = Y(texelFetch(tRenk, q, 0).rgb); vec2 d = (m + vec2(x, y) + .5 - s) * min(olc, 1.6); float a = exp(-mix(uSuz, uSuz > 1.8 ? 4.5 : 2.6, uHrk) * dot(d, d));
    top += c * a; w += a; yk = max(yk, a); o1 += c; o2 += c * c; if ((x + y & 1) == 0) { float z = texelFetch(tDer, q, 0).r; if (z < dk) { dk = z; dq = q; } }
  }
  vec3 su = top / w; o1 /= 9.; vec3 sp = sqrt(max(o2 / 9. - o1 * o1, 0.));
  vec4 h = texelFetch(tHiz, dq, 0), dn = uTers * vec4(u * 2. - 1., dk * 2. - 1., 1.), on; vec3 dp = dn.xyz / dn.w; float cim = step(.02, dp.y) * (1. - smoothstep(.5, .7, dp.y)) * step(abs(dp.x), 57.6) * step(abs(dp.z), 36.); if (cim > 0. && h.z < .5) dp.xz += ruz(dp, uEskiZ) - ruz(dp, uSimdi); on = uOnce * vec4(dp, 1.); vec2 e = h.z > .5 ? u - h.xy : on.xy / on.w * .5 + .5;
  if (uSifir > .5 || any(lessThan(e, vec2(0.))) || any(greaterThan(e, vec2(1.))) || on.w <= 0.) { gl_FragColor = vec4(G(su), .6); return; }
  // Geçmişin saydamlığı biriken kare sayısıdır; 16 ve 32 o pikselde hareketli bir nesne olduğunu ve ekranda yer değiştirdiğini söyler.
  // Kolun, direğin ya da dönen karakterin arkasından yeni açılan yerin geçmişi o nesnenin rengidir: kullanılmaz, yoksa kenarda sürülmüş çim ve beyaz iz kalır
  ivec2 ep = ivec2(e * uCik), es = ivec2(uCik) - 1; float im = texelFetch(tEski, clamp(ep, ivec2(0), es), 0).a, ik = max(max(texelFetch(tEski, clamp(ep + ivec2(1, 0), ivec2(0), es), 0).a, texelFetch(tEski, clamp(ep - ivec2(1, 0), ivec2(0), es), 0).a), max(texelFetch(tEski, clamp(ep + ivec2(0, 1), ivec2(0), es), 0).a, texelFetch(tEski, clamp(ep - ivec2(0, 1), ivec2(0), es), 0).a)), hz = step(.5, h.z), hv = hz * step(.7, length(h.xy * uCik)), eh = step(15.5, im), ev = step(31.5, im); im -= 16. * (eh + ev);
  float yeni = max((1. - hz) * max(max(ev, step(31.5, ik)), eh * step(.7, length((e - u) * uCik))), hv * (1. - eh)), isr = 16. * (hz + hv);
  vec4 t = vec4(eski(e).rgb, im); vec3 g = Y(t.rgb), kb = sp * mix(1.9, 1.15, clamp(length((e - u) * uCik) * .12, 0., 1.)) + .002, dl = g - o1; float hrk = length((e - u) * uCik); kb = mix(kb, sp * (uSuz > 1.8 ? 1.6 : 2.1) + .002, cim); vec3 qk = abs(dl / kb); float k = max(qk.x, max(qk.y, qk.z)); if (k > 1.) g = o1 + dl / k;
  float n = min(min(t.a, mix(11., mix(11., olc < 1.05 ? .7 : 1.3, max(uHrk, smoothstep(.2, 3., hrk))), cim)), k > 1. ? mix(7., 2.5, clamp(k - 1., 0., 1.)) : 11.), b; if (cim < .5) n = min(n, mix(11., .35, clamp(k * .8 - 1.2, 0., 1.))); /* önünden hızlı bir şey geçen yer eskiyi tutmaz: kanat çırpan kuş benek benek kalmaz */ b = yk / (n + yk); if (h.z > .5) b = max(b, .65 * smoothstep(1.5, 7., hrk)); /* hızlı giden ince parça (kanat, dolap) birikmeyi beklemez */ b = max(b, yeni); n *= 1. - yeni; su = mix(su, o1, yeni * .7); /* tek karelik piksel noktalanmasın */ gl_FragColor = vec4(G(mix(g, su, b)), min(n + yk, 11.) + isr);
}`;

// ---- Işık taşması ve güneş huzmesi
const KUCUL = BAS + `uniform sampler2D t; uniform vec2 uE; uniform float uIlk, uEsik; vec3 s(float x, float y) { vec3 c = texture(t, u + vec2(x, y) * uE).rgb; if (uIlk > .5) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(uEsik, uEsik * 1.9, m); c /= 1. + max(c.r, max(c.g, c.b)) * .12; } return c; }
void main() { vec3 c = s(0., 0.) * .125 + (s(-2., 2.) + s(2., 2.) + s(-2., -2.) + s(2., -2.)) * .03125 + (s(0., 2.) + s(-2., 0.) + s(2., 0.) + s(0., -2.)) * .0625 + (s(-1., 1.) + s(1., 1.) + s(-1., -1.) + s(1., -1.)) * .125; gl_FragColor = vec4(c, 1.); }`;
const BUYUT = BAS + `uniform sampler2D t; uniform vec2 uE; vec3 s(float x, float y) { return texture(t, u + vec2(x, y) * uE).rgb; }
void main() { gl_FragColor = vec4((s(0., 0.) * 4. + (s(-1., 0.) + s(1., 0.) + s(0., 1.) + s(0., -1.)) * 2. + s(-1., 1.) + s(1., 1.) + s(-1., -1.) + s(1., -1.)) / 16. * .85, 1.); }`;
const HUZME = BAS + GURULTU + `uniform sampler2D tDer, tRenk; uniform vec2 uG; uniform float uKare; void main() { vec2 a = (uG - u) / 28. * .85, q = u + a * ign(gl_FragCoord.xy, uKare); vec3 c = vec3(0.); float k = 1.; for (int i = 0; i < 28; i++) { if (textureLod(tDer, q, 0.).r >= .99999) c += min(textureLod(tRenk, q, 0.).rgb, 3.) * k * exp(-3.2 * distance(q, uG)); q += a; k *= .95; } gl_FragColor = vec4(c / 28., 1.); }`;

const SON = BAS + GURULTU + `uniform sampler2D tRenk, tEl, tTas, tHuz; uniform vec2 uCik; uniform vec4 uElK; uniform float uKes, uTas, uHuz, uElVar, uKare, uDoy;
void main() {
  // keskinleştirme (RCAS): komşuların sınırını aşmaz, hale yapmaz
  vec2 p = 1. / uCik; vec3 e = texture(tRenk, u).rgb, a = texture(tRenk, u + vec2(0., p.y)).rgb, b = texture(tRenk, u - vec2(0., p.y)).rgb, l = texture(tRenk, u - vec2(p.x, 0.)).rgb, r = texture(tRenk, u + vec2(p.x, 0.)).rgb;
  #define T(c) ((c) / (1. + max((c).r, max((c).g, (c).b))))
  e = T(e); a = T(a); b = T(b); l = T(l); r = T(r); vec3 kc = min(min(a, b), min(l, r)), by = max(max(a, b), max(l, r)), q = max(-min(kc, e) / (4. * by + 1e-4), (1. - max(by, e)) / (4. * kc - 4. - 1e-4)); float w = max(-.1875, min(max(q.r, max(q.g, q.b)), 0.)) * uKes;
  vec3 c = clamp((e + w * (a + b + l + r)) / (1. + 4. * w), 0., .9985); c /= 1. - max(c.r, max(c.g, c.b));
  if (uElVar > .5) { vec2 q = (u - uElK.xy) / uElK.zw; if (q.x > 0. && q.x < 1. && q.y < 1.) { vec4 el = textureLod(tEl, q, 0.); c = c * (1. - el.a) + el.rgb; } }
  c += texture(tTas, u).rgb * uTas + texture(tHuz, u).rgb * uHuz; vec2 v = u - .5; c *= 1. - dot(v, v) * .14;
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722))), gl_FragColor.rgb, uDoy); gl_FragColor.rgb += (ign(gl_FragCoord.xy, uKare) - .5) / 255.;
}`;

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const M4 = () => new THREE.Matrix4(), KAT_GOLGE = 3, KAT_SABIT = 4, KAT_HIZ = 5;
const donuk = m => m && !m.transparent && m.visible && !m.isShaderMaterial;
/** Nesnenin gölge haritasına (sabit ya da her kare) girmesini sağlar */
export function golgeYap(g, sabit = false) { g.traverse(m => { if (m.isMesh && donuk(m.material)) { m.layers.enable(sabit ? KAT_SABIT : KAT_GOLGE); if (!sabit && (!m.isInstancedMesh || m.userData.hareketli)) { m.layers.enable(KAT_HIZ); m.onBeforeRender = hizOnce; } } }); g.userData.gy = true; }
function hizOnce(r, s, k, g, mal) { if (!mal.uniforms?.uEskiM) return; const u = this.userData; u.eskiM ||= this.matrixWorld.clone(); mal.uniforms.uEskiM.value.copy(u.eskiM); if (this.isSkinnedMesh) { mal.uniforms.uEskiK.value = eskiKemik(this.skeleton, r.info.render.frame); mal.uniforms.uEskiM.value.identity(); /* kemikler dünya uzayındadır */ } mal.uniformsNeedUpdate = true; u.eskiM.copy(this.matrixWorld); }
/** İskeletin bir önceki karedeki kemikleri (doku): bükülen bedenin hızı da bilinsin */
function eskiKemik(s, kare) { const T = s.boneTexture.image, e = s.eski ||= { simdi: s.boneMatrices.slice(), t: new THREE.DataTexture(s.boneMatrices.slice(), T.width, T.height, THREE.RGBAFormat, THREE.FloatType) }; if (e.kare !== kare) { e.kare = kare; e.t.image.data.set(e.simdi); e.simdi.set(s.boneMatrices); e.t.needsUpdate = true; } return e.t; }

export class Goruntu {
  constructor(G) {
    this.G = G; this.r = G.r; this.kare = 0; this.fx = 0; this.sahne = new THREE.Scene(); this.kam = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.m = new THREE.Mesh(g); this.m.frustumCulled = false; this.sahne.add(this.m);
    const kay = { value: new THREE.Vector2() }, km = { value: new THREE.Vector4() }, boy = { value: new THREE.Vector2() }, cik = { value: new THREE.Vector2() }, kare = { value: 0 }, der = { value: null }, D = x => ({ value: x }), mal = (f, uniforms, ek = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: f, uniforms, depthTest: false, depthWrite: false, ...ek });
    this.o = { kay, km, boy, cik, kare, der };
    this.mAo = mal(AO, { tDer: der, uKam: km, uKay: kay, uBoy: boy, uKare: kare, uYar: D(1.1) }); this.mBir = mal(BIRLES, { tDer: der, uKam: km, uKay: kay, uBoy: boy, tRenk: D(null), tAo: D(null), uDun: D(M4()), uAo: D(1), uAoB: D(new THREE.Vector2()) });
    this.mTop = mal(BIRIK, { tDer: der, uBoy: boy, uCik: cik, uKay: kay, tRenk: D(null), tHiz: D(null), tEski: D(null), uTers: D(M4()), uOnce: D(M4()), uSifir: D(1), uSimdi: ortak.uZaman, uEskiZ: D(0), uCimBoy: ortak.uBoy, uHrk: D(0), uSuz: D(2.1) });
    this.mKuc = mal(KUCUL, { t: D(null), uE: D(new THREE.Vector2()), uIlk: D(0), uEsik: D(1.25) }); this.mBuy = mal(BUYUT, { t: D(null), uE: D(new THREE.Vector2()) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mHuz = mal(HUZME, { tDer: der, tRenk: D(null), uG: D(new THREE.Vector2()), uKare: kare }); this.mSon = mal(SON, { tRenk: D(null), tEl: D(null), tTas: D(null), tHuz: D(null), uCik: cik, uKes: D(0.6), uTas: D(0.16), uDoy: D(1), uHuz: D(0), uElVar: D(0), uElK: D(new THREE.Vector4(0, 0, 1, 1)), uKare: kare });
    // hareket eden nesnelerin ekrandaki hızı
    this.mHiz = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40, uniforms: { uEskiM: D(M4()), uEskiK: D(null), uSim: D(M4()), uOnce: this.mTop.uniforms.uOnce },
      vertexShader: 'uniform mat4 uEskiM, uSim, uOnce; out vec4 a, b;\n#ifdef USE_INSTANCING\n in mat4 aOnce;\n#endif\n#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\n uniform highp sampler2D uEskiK; mat4 eskiK(float i) { int s = textureSize(uEskiK, 0).x, j = int(i) * 4, x = j % s, y = j / s; return mat4(texelFetch(uEskiK, ivec2(x, y), 0), texelFetch(uEskiK, ivec2(x + 1, y), 0), texelFetch(uEskiK, ivec2(x + 2, y), 0), texelFetch(uEskiK, ivec2(x + 3, y), 0)); }\n#endif\n void main() { vec4 p = vec4(position, 1.), q = p;\n#ifdef USE_SKINNING\n vec4 w = skinWeight, sb = bindMatrix * p; p = bindMatrixInverse * (getBoneMatrix(skinIndex.x) * sb * w.x + getBoneMatrix(skinIndex.y) * sb * w.y + getBoneMatrix(skinIndex.z) * sb * w.z + getBoneMatrix(skinIndex.w) * sb * w.w); q = eskiK(skinIndex.x) * sb * w.x + eskiK(skinIndex.y) * sb * w.y + eskiK(skinIndex.z) * sb * w.z + eskiK(skinIndex.w) * sb * w.w;\n#endif\n#ifdef USE_INSTANCING\n mat4 im = instanceMatrix, om = aOnce; im[0][3] = om[0][3] = 0.; p = im * p; q = om * q;\n#endif\n a = uSim * modelMatrix * p; b = uOnce * uEskiM * q; gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'precision highp float; in vec4 a, b; out vec4 pc_fragColor; void main() { pc_fragColor = vec4((a.xy / a.w - b.xy / b.w) * .5, 1., 1.); }' });
    this.mDer = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvoid main() {\n#include <begin_vertex>\n#include <skinbase_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n}', fragmentShader: 'void main() { gl_FragColor = vec4(1.); }' });
    // gölge haritaları: A saha kenarındaki duran eşyalar (güneş değişince çizilir), B oyuncunun çevresinde hareket edenler (her kare)
    const har = n => { const t = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t; }, gk = (x, y, kat) => { const k = new THREE.OrthographicCamera(-x, x, y, -y, 1, 240); k.layers.set(kat); return k; };
    this.har = har; this.kA = gk(76, 58, KAT_SABIT); this.kB = gk(15, 15, KAT_GOLGE); this.golgeKirli = true; this.eskiVP = M4(); this.sim = M4();
  }
  icSil() { for (const t of [this.tS, this.tH, this.tA, this.tB]) t?.dispose(); this.tS = null; }
  sil() { this.icSil(); for (const t of [...(this.tT || []), this.tE, ...(this.tK || []), this.tZ]) t?.dispose(); this.tE = null; }
  /** El ve aletin ekranda kapladığı yer (sekizde birlik adımlarla; hemen büyür, son 240 karede kullanılmayan kısmı geri verir): hedef doku o kadar olur */
  elYeri() {
    const A = this.G.alet, k = A.kam, M = this._me ||= M4(); let x0 = 1, y1 = 0; k.updateMatrixWorld(); A.el.updateMatrixWorld(); if (this._ea !== A.i) { this._ea = A.i; this.elX = this.dX = 8; this.elY = this.dY = this.dN = 0; this.tE?.dispose(); this.tE = null; }
    A.kok.traverseVisible(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, a = p.array, s = Math.max(1, Math.floor(p.count / 260)) * 3; if (p.itemSize !== 3 || p.isInterleavedBufferAttribute) return; M.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse).multiply(o.matrixWorld); const e = M.elements; for (let i = 0; i < a.length; i += s) { const x = a[i], y = a[i + 1], z = a[i + 2], w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w < 0.03) continue; const X = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w * 0.5 + 0.5, Y = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w * 0.5 + 0.5; if (Y < -0.05 || X > 1.05) continue; if (X < x0) x0 = X; if (Y > y1) y1 = Y; } });
    const nx = Math.max(0, Math.min(7, Math.floor(x0 * 8 - 0.25))), ny = Math.max(1, Math.min(8, Math.ceil(y1 * 8 + 0.25))); this.dX = Math.min(this.dX, nx); this.dY = Math.max(this.dY, ny); let X = Math.min(this.elX, nx), Y = Math.max(this.elY, ny); if (++this.dN > 240) { X = this.dX; Y = this.dY; this.dX = 8; this.dY = this.dN = 0; }
    if (this.tE && X === this.elX && Y === this.elY) return; this.elX = X; this.elY = Y; this.tE?.dispose(); const x = Math.floor(this.W * X / 8), y = Math.ceil(this.H * Y / 8);
    this.tE = new THREE.WebGLRenderTarget(this.W - x, y, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true, samples: !this.G.agir && (1 - X / 8) * Y / 8 > 0.45 ? 2 : 4 }); this.elR = [x, y]; this.mSon.uniforms.uElK.value.set(x / this.W, 0, 1 - x / this.W, y / this.H);
  }
  /** fx: 0 düz çizim, 1 biriktirme ve taşma, 2 hepsi. olc: iç çözünürlük / ekran */
  kur(w, h, olc, fx) {
    const an = `${w} ${h} ${olc} ${fx} ${this.G.agir} ${this.G.ornek} ${this.G.ayar.golge}`; if (an === this.an) return; const dis = `${w} ${h} ${fx}`, ayni = fx && this.tS && dis === this.dis; this.an = an; this.dis = dis; ayni ? this.icSil() : this.sil(); this.fx = fx; ortak.uGV.value = 0; if (!fx) { for (const k of ['A', 'B']) { this['g' + k]?.dispose(); this['g' + k]?.depthTexture.dispose(); this['g' + k] = null; } return; }
    const H = THREE.HalfFloatType, L = THREE.LinearFilter, N = THREE.NearestFilter, rt = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { type: H, minFilter: L, magFilter: L, depthBuffer: false, generateMipmaps: false, ...o }), HR = this.G.agir ? {} : { format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' }, /* yarı bellek, yarı trafik */ x = this.w = Math.max(2, Math.round(w * olc)), y = this.h = Math.max(2, Math.round(h * olc)); this.W = w; this.H = h;
    this.tS = rt(x, y, { ...HR, depthBuffer: true, minFilter: N, magFilter: N, samples: this.G.ornek || 0 }); const dt = this.tS.depthTexture = new THREE.DepthTexture(x, y, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = N;
    this.tH = rt(x, y, { depthBuffer: true, minFilter: N, magFilter: N }); this.tH.depthTexture = dt; this.tA = rt((x + 1) >> 1, (y + 1) >> 1, { type: THREE.UnsignedByteType, format: THREE.RedFormat, minFilter: N, magFilter: N }); this.tB = rt(x, y, { ...HR, minFilter: N, magFilter: N }); if (!ayni) { this.tT = [rt(w, h), rt(w, h)]; this.elX = 8; this.elY = 0; this.tZ = rt(w >> 2, h >> 2); this.tK = []; for (let i = 1; i <= 6; i++) this.tK.push(rt(w >> i, h >> i, HR)); } /* yalnız iç çözünürlük değiştiyse biriken görüntü durur: geçiş görünmez */
    const gd = this.G.ayar.golge, gb = gd === 'dusuk' ? 2048 : 4096; if ((fx > 1 || !this.G.tel) && this.gA?.width !== gb) { this.gA?.dispose(); this.gA?.depthTexture.dispose(); this.gA = this.har(gb); this.golgeKirli = true; ortak.uGA.value = this.gA.depthTexture; } const gn = { dusuk: 512, orta: 1024, yuksek: 2048 }[gd] || (this.G.agir ? 2048 : 1024); if (this.gA && this.gB?.width !== gn) { this.gB?.dispose(); this.gB?.depthTexture.dispose(); this.gB = this.har(gn); ortak.uGB.value = this.gB.depthTexture; } if (this.gA) ortak.uGV.value = gn > 1024 ? 2 : 1;
    this.mBir.uniforms.uAoB.value.set(this.tA.width, this.tA.height); const o = this.o; o.boy.value.set(x, y); o.cik.value.set(w, h); o.der.value = dt; this.faz = Math.ceil(8 * (w / x) ** 2); if (!ayni) this.mTop.uniforms.uSifir.value = 1; const orn = this.tS.samples > 0 || this.G.tel; this.mTop.uniforms.uSuz.value = orn ? olc > 0.95 ? 3.4 : 2.1 : this.G.suz ?? 1.3; /* kenar örneklemesi yoksa komşular daha geniş harmanlanır: ince yapraklar noktalanmaz */ this.kes0 = this.G.kes ?? (orn ? olc < 0.99 ? 0.85 : 0.6 : 0.65);
  }
  gecir(mal, hedef, temiz = true) { const r = this.r; r.autoClear = temiz; this.m.material = mal; r.setRenderTarget(hedef); r.render(this.sahne, this.kam); }

  golgele() {
    const { G, r } = this, gu = ortak.uGunes.value, bak = (k, x, z, n) => { // haritanın pikseline oturt: kamera yürürken gölge titremesin
      k.position.set(x, 0, z).addScaledVector(gu, 110); k.up.set(0, 1, 0); k.lookAt(x, 0, z); k.updateMatrixWorld(); if (n) { const a = (k.right - k.left) / n, q = new THREE.Vector3(x, 0, z).applyQuaternion(k.quaternion.clone().invert()), dx = q.x - Math.round(q.x / a) * a, dy = q.y - Math.round(q.y / a) * a; k.position.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(k.quaternion), -dx).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(k.quaternion), -dy); k.updateMatrixWorld(); } },
      ciz = (k, t, u) => { r.setRenderTarget(t); r.autoClear = true; G.sahne.overrideMaterial = this.mDer; const b = G.sahne.background, e = G.sahne.fog; G.sahne.fog = null; r.render(G.sahne, k); G.sahne.overrideMaterial = null; G.sahne.background = b; G.sahne.fog = e; u.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); };
    const ka = G.stad.kale.map(g => Math.round(g.position.y * 20)).join(); if (ka !== this._ka) { this._ka = ka; this.golgeKirli = true; }
    if (this.golgeKirli || this._gu !== gu.x + gu.y) { this._gu = gu.x + gu.y; this.golgeKirli = false; bak(this.kA, 0, 0); ciz(this.kA, this.gA, ortak.uMA); }
    const [ix, iz] = G.oyuncu.ileri;
    const kx = G.kam.position.x + ix * 8, kz = G.kam.position.z + iz * 8; bak(this.kB, kx, kz, this.gB.width); ciz(this.kB, this.gB, ortak.uMB);
  }

  /** Sahanın ortasından gerçek stadyumun yansımasını çeker: metal ve cam gökyüzünü, tribünü, çimi yansıtır */
  cevre() {
    const { G, r } = this, st = G.stad; st.cevreIste = false; const k = { position: new THREE.Vector3() }, gz = ortak.uGoz.value.clone(), gv = ortak.uGV.value; k.position.set(0, 3.2, -8); ortak.uGoz.value.copy(k.position); ortak.uGV.value = 0;
    const gizli = [...G.cim.lod.map(l => l.m), G.alet.m?.g].filter(q => q?.visible); for (const q of gizli) q.visible = false; const y = (st.yansi ||= new Yansima(r)).isik(G.sahne, 0, 3.2, -8); for (const q of gizli) q.visible = true; ortak.uGoz.value.copy(gz); ortak.uGV.value = gv;
    if (!G.tel) { renkler.uAynaVar.value = 0; this.aynaT ||= new Yansima(r, 512, true); renkler.uAyna.value = null; ortak.uGoz.value.copy(k.position); ortak.uGV.value = 0; const mg = G.alet.m?.g, mv = mg?.visible; if (mg) mg.visible = false; const ay = this.aynaT.cek(G.sahne, 0, 3.2, -8); if (mg) mg.visible = mv; ortak.uGoz.value.copy(gz); ortak.uGV.value = gv; renkler.uAyna.value = ay; renkler.uAynaVar.value = 1; }
    st.cevre?.dispose(); st.cevre = y; G.sahne.environment = y.texture; G.sahne.environmentIntensity = 0.85; G.alet.isik(st);
  }

  /** Kamera bir anda başka yere geçince önceki kareler karıştırılmaz */
  kes() { this.mTop.uniforms.uSifir.value = 1; }

  ciz(elVar) {
    const { G, r, o } = this, k = G.kam, P = k.projectionMatrix, y = Math.tan(k.fov * Math.PI / 360), e8 = P.elements[8], e9 = P.elements[9]; const gn = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; this.kare++; o.kare.value = this.kare % 1024; ortak.uKare.value = this.kare % 64; if (G.stad.cevreIste && (this.fx > 1 || !G.tel)) this.cevre(); G.stad.bulut?.guncelle(G.stad);
    // sahneye sonradan giren hareketli nesneler
    const ekle = g => { if (g && !g.userData.gy) golgeYap(g); }; if (G.alet.makine) ekle(G.alet.m?.g); ekle(G.alet.yaya.g); ekle(G.alet.dm?.g); for (const e of G.alet.yaya.k.acik || []) ekle(e.g); for (const q of G.yardim.l) ekle(q.m.g); ekle(G.yardim.dron.g); ekle(G.top.m); for (const q of G.gorev.yuva) ekle(q.g); for (const q of G.canli.golgeli) ekle(q); for (const q of G.esyalar || []) ekle(q.g); if (this._gc !== G.gorev.g.children.length) { this._gc = G.gorev.g.children.length; golgeYap(G.gorev.g); }
    if (this.gA) this.golgele();
    // titreşim: örnek noktası her karede piksel içinde gezer
    const i = this.kare % this.faz + 1, jx = (halton(i, 2) - 0.5) * 2 / this.w, jy = (halton(i, 3) - 0.5) * 2 / this.h; k.updateMatrixWorld(); this.sim.multiplyMatrices(P, k.matrixWorldInverse); P.elements[8] = e8 - jx; P.elements[9] = e9 - jy; k.projectionMatrixInverse.copy(P).invert(); o.kay.value.set(jx, jy); o.km.value.set(y * k.aspect, y, k.near, k.far);
    r.shadowMap.needsUpdate = gn; r.autoClear = true; r.setRenderTarget(this.tS); r.render(G.sahne, k);
    const T = this.mTop.uniforms, kd = this._kd ||= new THREE.Vector3(), yd = k.getWorldDirection(new THREE.Vector3()), kp = this._kp ||= new THREE.Vector3(), dn = Math.min(1, yd.distanceTo(kd) * 220 + kp.distanceTo(k.position) * 45); kd.copy(yd); kp.copy(k.position); T.uHrk.value = Math.max(dn, T.uHrk.value * 0.8); /* kamera dönüşü */ if (T.uSifir.value) this.eskiVP.copy(this.sim); T.uOnce.value.copy(this.eskiVP); this.mHiz.uniforms.uSim.value.copy(this.sim); const kt = k.layers.mask, fg = G.sahne.fog; k.layers.set(KAT_HIZ); G.sahne.overrideMaterial = this.mHiz; G.sahne.fog = null; r.setRenderTarget(this.tH); r.setClearColor(0, 0); r.clear(true, false, false); r.autoClear = false; r.render(G.sahne, k); G.sahne.overrideMaterial = null; G.sahne.fog = fg; k.layers.mask = kt;
    P.elements[8] = e8; P.elements[9] = e9; k.projectionMatrixInverse.copy(P).invert();
    const ao = this.fx > 1 && this.G.aoVar && G.ayar.ao !== false; if (ao) this.gecir(this.mAo, this.tA); const B = this.mBir.uniforms; B.tRenk.value = this.tS.texture; B.tAo.value = this.tA.texture; B.uAo.value = ao ? 1 : 0; B.uDun.value.copy(k.matrixWorld); this.gecir(this.mBir, this.tB);
    const [a, b] = this.tT; T.tRenk.value = this.tB.texture; T.tHiz.value = this.tH.texture; T.tEski.value = a.texture; T.uTers.value.copy(this.sim).invert(); this.gecir(this.mTop, b); this.tT.reverse(); this.eskiVP.copy(this.sim); T.uEskiZ.value = ortak.uZaman.value; T.uSifir.value = 0;
    const K = this.mKuc.uniforms; let kay = b; this.tK.forEach((t, n) => { K.t.value = kay.texture; K.uE.value.set(1 / kay.width, 1 / kay.height); K.uIlk.value = n ? 0 : 1; this.gecir(this.mKuc, t); kay = t; }); for (let n = this.tK.length - 1; n > 0; n--) { const q = this.mBuy.uniforms; q.t.value = this.tK[n].texture; q.uE.value.set(1 / this.tK[n].width, 1 / this.tK[n].height); this.gecir(this.mBuy, this.tK[n - 1], false); }
    const S = this.mSon.uniforms, g = this._g ||= new THREE.Vector4(); g.set(...ortak.uGunes.value.toArray(), 0).applyMatrix4(this.sim); const gk = g.w > 0 ? G.stad.gm.uniforms.gunK.value * Math.max(0, 1 - Math.max(Math.abs(g.x / g.w), Math.abs(g.y / g.w)) / 1.7) : 0; const pr = G.ayar.parlama !== false; S.uTas.value = pr ? 0.16 : 0; S.uDoy.value = G.ayar.canli ?? 1; S.uKes.value = Math.min(1.2, this.kes0 * (G.ayar.kesk ?? 1)); if (gk > 0.01 && this.fx > 1 && pr) { const q = this.mHuz.uniforms; q.uG.value.set(g.x / g.w * 0.5 + 0.5, g.y / g.w * 0.5 + 0.5); q.tRenk.value = this.tB.texture; this.gecir(this.mHuz, this.tZ); S.uHuz.value = 0.34 * gk; } else S.uHuz.value = 0; S.tHuz.value = this.tZ.texture;
    if (elVar) { this.elYeri(); const ek = G.alet.kam, [ex, ey] = this.elR; ek.setViewOffset(this.W, this.H, ex, this.H - ey, this.W - ex, ey); r.setRenderTarget(this.tE); r.setClearColor(0, 0); r.autoClear = true; const bg = G.alet.el.background; G.alet.el.background = null; if (this.fx > 1) r.shadowMap.needsUpdate = true; r.render(G.alet.el, ek); ek.clearViewOffset(); G.alet.el.background = bg; }
    S.uElVar.value = elVar ? 1 : 0; S.tEl.value = this.tE?.texture || null; S.tRenk.value = b.texture; S.tTas.value = this.tK[0].texture; this.gecir(this.mSon, null); r.autoClear = true;
  }
}
