// Ekran kartında üretilen dokular: hacimli bulut kubbesi ve yüzey ayrıntısı. Dosyadan doku yüklenmez.
import * as THREE from 'three';
import { ortak } from './cim.js';

const V = 'out vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', BAS = 'precision highp float; precision highp sampler3D; in vec2 u; out vec4 cik;\n', D = x => ({ value: x });
const ucgen = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return { s, m, k: new THREE.Camera() }; };
const mal = (f, uniforms = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: BAS + f, uniforms, depthTest: false, depthWrite: false });
/** Kenarları birleşen gürültüler: P hücre sayısı */
const TEKRARLI = `vec3 h3(vec3 p, float P) { p = mod(p, P); p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
float perlin(vec3 p, float P) { vec3 i = floor(p), f = fract(p), k = f * f * f * (f * (f * 6. - 15.) + 10.); float s = 0.; for (int n = 0; n < 8; n++) { vec3 o = vec3(n & 1, (n >> 1) & 1, n >> 2), w = mix(1. - k, k, o); s += dot(h3(i + o, P) * 2. - 1., f - o) * w.x * w.y * w.z; } return s; }
float worley(vec3 p, float P) { vec3 i = floor(p), f = fract(p); float m = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 o = vec3(x, y, z), q = o + h3(i + o, P) - f; m = min(m, dot(q, q)); } return 1. - min(1., sqrt(m)); }
`;
/** Yüzey ayrıntısı: r pütür, g çizik, b leke, a örgü. 1024², kenarları birleşir. */
export function detayDoku(r, tel) {
  const n = tel ? 256 : 1024, t = new THREE.WebGLRenderTarget(n, n, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, depthBuffer: false }), q = ucgen();
  q.m.material = mal(TEKRARLI + `
    float cizik(vec2 p, float P) { float s = 0.; for (int k = 0; k < 4; k++) { vec2 q = p * P + float(k) * 13.; vec2 i = floor(q); for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 o = vec2(x, y); vec3 h = h3(vec3(i + o, float(k)), P * 1.), g = h3(vec3(i + o, float(k) + 40.), P); vec2 d = q - i - o - h.xy; float a = h.z * 6.283, c = cos(a), e = sin(a); d = vec2(d.x * c + d.y * e, d.y * c - d.x * e); d.y += d.x * d.x * (g.x - .5) * .6; s = max(s, step(.35, g.y) * smoothstep(.010, .003, abs(d.y)) * smoothstep(.5 * g.z + .1, 0., abs(d.x)) * (.4 + .6 * g.x)); } } return s; }
    void main() { vec3 p = vec3(u, 0.);
      float r = perlin(p * 64., 64.) * .55 + perlin(p * 128. + vec3(0., 0., 3.5), 128.) * .40 + (worley(p * 96., 96.) - .5) * .7;
      float b = perlin(p * 4. + vec3(0., 0., .5), 4.) + perlin(p * 8. + vec3(0., 0., 1.5), 8.) * .6 + perlin(p * 16. + vec3(0., 0., 2.5), 16.) * .4 + perlin(p * 32. + vec3(0., 0., 7.5), 32.) * .2;
      vec2 o = u * 128. * 3.14159265; float a = max(abs(sin(o.x)) * step(0., sin(o.x) * sin(o.y)), abs(sin(o.y)) * step(sin(o.x) * sin(o.y), 0.));
      cik = vec4(clamp(.5 + r * .75, 0., 1.), cizik(u, 6.), clamp(.5 + b * .8, 0., 1.), a); }`);
  const e = r.getRenderTarget(); r.setRenderTarget(t); r.render(q.s, q.k); r.setRenderTarget(e); q.m.material.dispose(); q.m.geometry.dispose(); return t.texture;
}

const KUBBE = `uniform sampler3D tG; uniform float uT, uOrt, uKoyu; uniform vec3 uGunes, uIsik, uTepe, uUfuk; uniform vec2 uKay; uniform float uSik;
const float R = 420., A = 1.5, B = 3.6;
float yog(vec3 p, float h, bool ince) { p.xz += uT * vec2(.011, .006); p.y *= 1.1; float s = smoothstep(0., .12, h) * smoothstep(1., .30, h), g = textureLod(tG, p * .085, 0.).r, m = textureLod(tG, p * .019 + .3, 0.).r; float k = uOrt + (m - .5) * .75, d = clamp((g * s - (1. - k)) / max(k, .05), 0., 1.); if (d > 0. && ince) { float e = textureLod(tG, p * .47 + vec3(0., uT * .004, 0.), 0.).g; d = clamp(d - e * .34 * (1. - d * .8), 0., 1.); } return d; }
float faz(float c, float g) { float q = 1. + g * g - 2. * g * c; return (1. - g * g) / (12.566 * q * sqrt(q)); }
void main() {
  vec2 v = u * 2. - 1.; float q = dot(v, v); if (q > 1.) { cik = vec4(0., 0., 0., 1.); return; } vec3 d = vec3(2. * v.x, 1. - q, 2. * v.y) / (1. + q); d.y = max(d.y, .012);
  float t0 = -R * d.y + sqrt(R * R * d.y * d.y + 2. * R * A + A * A), t1 = -R * d.y + sqrt(R * R * d.y * d.y + 2. * R * B + B * B); t1 = min(t1, t0 + 14.);
  float n = uSik, dt = (t1 - t0) / n, t = t0 + dt * fract(52.9829189 * fract(dot(gl_FragCoord.xy + uKay, vec2(.06711056, .00583715)))), T = 1.; vec3 S = vec3(0.); float c = dot(d, uGunes), f = min(mix(faz(c, .68), faz(c, -.18), .6) * 12.566, 3.2);
  for (float i = 0.; i < n; i++) { vec3 p = d * t; float h = (length(p + vec3(0., R, 0.)) - R - A) / (B - A), y = yog(p, h, true);
    if (y > .002) { float o = 0., a = .10; for (int k = 0; k < 6; k++) { vec3 l = p + uGunes * a; o += yog(l, clamp((l.y - A + dot(l.xz, l.xz) / (2. * R)) / (B - A), 0., 1.), k < 2) * a * .75; a *= 1.7; }
      float bz = 7.5 * y, g = exp(-o * 7.) * .70 + exp(-o * 1.5) * .30, pd = 1. - exp(-y * 9.); vec3 L = uIsik * g * f * mix(.55, 1., pd) * .95 + mix(uUfuk * .44 + uTepe * .10, uTepe * .45 + uUfuk * .52, h) * mix(1., .55, uKoyu); float e = exp(-bz * dt); S += T * L * (1. - e); T *= e; if (T < .01) break; }
    t += dt; }
  float uz = exp(-max(t0 - 9., 0.) * .030); cik = vec4(S * uz + uUfuk * (1. - T) * (1. - uz), T); // ufka doğru havada kaybolur
}`;
/** Gökyüzü kubbesi: her karede ince bir dilimi hesaplanır, biten kubbeye yavaşça geçilir */
export class Bulut {
  constructor(r) {
    this.r = r; this.q = ucgen(); const n = 64, t = new THREE.WebGL3DRenderTarget(n, n, n, { depthBuffer: false }); Object.assign(t.texture, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping });
    const m = this.q.m.material = mal(TEKRARLI + 'uniform float uZ; void main() { vec3 p = vec3(u, uZ); float w = worley(p * 4., 4.) * .625 + worley(p * 8., 8.) * .25 + worley(p * 16., 16.) * .125, f = perlin(p * 4., 4.) + perlin(p * 8., 8.) * .5 + perlin(p * 16., 16.) * .25; f = clamp(.5 + f * .62, 0., 1.); cik = vec4(clamp(mix(w - .15, 1., f * .72) , 0., 1.), 1. - (worley(p * 8., 8.) * .6 + worley(p * 16., 16.) * .28 + worley(p * 30., 30.) * .12), 0., 1.); }', { uZ: D(0) });
    const e = r.getRenderTarget(); for (let z = 0; z < n; z++) { m.uniforms.uZ.value = (z + 0.5) / n; r.setRenderTarget(t, z); r.render(this.q.s, this.q.k); } r.setRenderTarget(e); m.dispose();
    this.N = 32; this.B = 1280; this.l = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(this.B, this.B, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }));
    this.mal = mal(KUBBE, { tG: D(t.texture), uT: D(0), uOrt: D(0.4), uKoyu: D(0), uGunes: ortak.uGunes, uIsik: D(new THREE.Color()), uTepe: D(new THREE.Color()), uUfuk: D(new THREE.Color()), uKay: D(new THREE.Vector2()), uSik: D(80) }); this.i = 0;
  }
  dilim(hedef, a, b) { const { r } = this, e = r.getRenderTarget(), o = r.autoClear; this.q.m.material = this.mal; r.autoClear = false; hedef.scissorTest = true; hedef.scissor.set(0, a, this.B, b - a); r.setRenderTarget(hedef); r.render(this.q.s, this.q.k); r.setRenderTarget(e); r.autoClear = o; }
  ayar(st) { const U = st.gm.uniforms, u = this.mal.uniforms; u.uT.value = ortak.uZaman.value; u.uOrt.value = (st.ad === 'kis' ? 0.60 : 0.47) + 0.38 * U.kapali.value; u.uKoyu.value = U.kapali.value; u.uIsik.value.copy(ortak.uGunesRenk.value).lerp(U.gun.value, 0.35).multiplyScalar(U.gece.value > 0.5 ? 0.05 : 1.15 * (1 - 0.6 * U.kapali.value)); u.uTepe.value.copy(U.tepe.value); u.uUfuk.value.copy(U.ufuk.value); }
  hepsi(st) { this.hx = st.hal?.x; this.ayar(st); for (const t of this.l) this.dilim(t, 0, this.B); this.i = 0; this.bagla(st, 0); }
  bagla(st, k) { const U = st.gm.uniforms; U.tB0.value = this.l[0].texture; U.tB1.value = this.l[1].texture; U.uBk.value = k; U.uBul.value = 1; }
  /** Kubbe kaç karede yenilensin: az dilim = pahalı kare. Kademe değişince baştan başlar. */
  yogunluk(n, sik) { if (this.N === n) return; this.N = n; this.i = 0; this.mal.uniforms.uSik.value = sik; }
  guncelle(st) { const hx = st.hal?.x; if (Math.abs(hx - this.hx) > .12) return this.hepsi(st); this.hx = hx; /* gece kaydı açılınca bulutlar gündüzden kalmasın */ if (!this.i) this.ayar(st); const b = this.B / this.N; this.dilim(this.l[2], Math.floor(this.i * b), Math.ceil((this.i + 1) * b)); this.bagla(st, ++this.i / this.N); if (this.i >= this.N) { this.l.push(this.l.shift()); this.i = 0; this.bagla(st, 0); } }
}
