// Çevre ışığı: sahnenin küp fotoğrafı çekilir, ayıklanır, bulanıklaştırılıp bütün eşyaya ışık olarak verilir.
// Ayıklama şart: fotoğrafta tek bir bozuk (sonsuz ya da tanımsız) piksel kalsa bulanıklaşırken her yere yayılır, stadyum bembeyaz olur.
import * as THREE from 'three';

/** Fotoğrafta izin verilen en parlak değer: güneşin kendisi sığar, metalden sıçrayan iğne ucu parıltı büyümez */
export const TAVAN = 64;
const V = 'void main() { gl_Position = vec4(position.xy, 0., 1.); }';
const F = `precision highp float; uniform samplerCube tK; uniform int uYuz; uniform float uN, uTav; out vec4 cik;
void main() { vec2 p = gl_FragCoord.xy / uN * 2. - 1.; vec3 y = uYuz == 0 ? vec3(1., -p.y, -p.x) : uYuz == 1 ? vec3(-1., -p.y, p.x) : uYuz == 2 ? vec3(p.x, 1., p.y) : uYuz == 3 ? vec3(p.x, -1., -p.y) : uYuz == 4 ? vec3(p.x, -p.y, 1.) : vec3(-p.x, -p.y, -1.);
  vec3 c = textureLod(tK, y, 0.).rgb; bool iyi = c.r >= 0. && c.r < 6e4 && c.g >= 0. && c.g < 6e4 && c.b >= 0. && c.b < 6e4; if (!iyi) c = vec3(.3); // tanımsız sayı her karşılaştırmada yanlış çıkar
  cik = vec4(c * min(1., uTav / max(max(c.r, max(c.g, c.b)), 1e-4)), 1.); }`;

export class Yansima {
  /** ayna: keskin yansıma için, küçülen kopyalarıyla birlikte */
  constructor(r, n = 256, ayna = false) {
    this.r = r; const ht = f => new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: f, magFilter: f }); this.ham = ht(THREE.NearestFilter); this.temiz = ht(ayna ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter); this.temiz.texture.magFilter = THREE.LinearFilter; this.ayna = ayna; this.kam = new THREE.CubeCamera(0.5, 400, this.ham);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: F, depthTest: false, depthWrite: false, uniforms: { tK: { value: this.ham.texture }, uYuz: { value: 0 }, uN: { value: n }, uTav: { value: TAVAN } } })); this.m.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.m); this.k = new THREE.Camera();
  }
  /** Sahneyi verilen noktadan çekip ayıklar, küp dokuyu döndürür */
  cek(sahne, x = 0, y = 0, z = 0) {
    const { r } = this, e = r.getRenderTarget(), o = r.autoClear, U = this.m.material.uniforms; this.kam.position.set(x, y, z); r.autoClear = true; this.kam.update(r, sahne);
    for (let i = 0; i < 6; i++) { U.uYuz.value = i; this.temiz.texture.generateMipmaps = this.ayna && i === 5; r.setRenderTarget(this.temiz, i); r.render(this.s, this.k); } r.setRenderTarget(e); r.autoClear = o; return this.temiz.texture;
  }
  /** Aynı fotoğraftan eşyayı aydınlatan ışık (bırakan `dispose` eder) */
  isik(...a) {
    const pm = new THREE.PMREMGenerator(this.r), t = pm.fromCubemap(this.cek(...a)); pm.dispose(); return t;
  }
}
