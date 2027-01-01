// Uzun çimin arasında açan kır çiçekleri: papatya, üçgül, hindiba topu, gelincik. Altın tutamla karışmasın diye sarı çiçek yoktur.
// Yerleri sahanın ızgarasından rastgele çıkar, çim biçilince kaybolurlar; kayda yazılmaz, kesime etkisi yoktur.
import * as THREE from 'three';
import { ortak, ORTAK_KOD } from './cim.js'; // cim.js de burayı çağırır: gölgelendirici bu yüzden ilk çiçekle kurulur
import { tuval } from './yap.js';

const KENAR = 0.5, YARI = [0, 18, 24, 30]; // ızgara aralığı (m), kaliteye göre çevremizdeki hücre sayısının yarısı
const V = () => `${ORTAK_KOD} uniform vec4 uAlan; uniform float uYak; in vec2 iH; in float aTur; out vec2 vU; out vec3 vI;
  void main() {
    gl_Position = vec4(2., 2., 2., 1.); vU = vec2(0.); vI = vec3(0.); vec2 c = iH + uAlan.xy; vec4 r = rast(c * 1.31 + 3.1), r2 = rast(c * .77 + 91.3); float oz = gur(c * ${KENAR.toFixed(2)} * .16 + 40.) * .7 + gur(c * ${KENAR.toFixed(2)} * .6 + 9.) * .3;
    if (r.x > smoothstep(.50, .78, oz) * .62 + .018) return; vec2 p = (c + .1 + .8 * r.yz) * ${KENAR.toFixed(2)}, hq = floor((p + vec2(57.6, 36.)) / uHc); if (hq.x < 0. || hq.y < 0. || hq.x >= uBoyut.x || hq.y >= uBoyut.y) return;
    uint v = texelFetch(uH, ivec2(hq), 0).r; if ((v & 192u) != 128u) return; float kal = 1. - float(v & 63u) / uKat; if (kal < .6) return; if (cizgi(p) < .12) return;
    float u = distance(uGoz, vec3(p.x, .3, p.y)) * uYak, ol = (1. - smoothstep(uAlan.z * .7, uAlan.z, u)) * smoothstep(.6, .85, kal); if (ol <= .01) return;
    float tk = gur(c * ${KENAR.toFixed(2)} * .07 + 70.), t = r.w < .12 ? 2. : r.w < .17 ? 3. : tk + (r2.w - .5) * .25 > .5 ? 0. : 1., boy = uBoy * (.80 + .26 * r2.x) * (t == 2. ? 1.12 : t == 3. ? 1.08 : t == 1. ? .92 : 1.), en = (t == 0. ? .050 : t == 1. ? .038 : t == 2. ? .058 : .078) * (.8 + .4 * r2.y) * ol;
    vec2 eg = ruzgar(p, uZaman) * boy * .95 + (r2.yz - .5) * .10; vec2 d = p - uOyuncu.xy; float m = length(d) + 1e-3; eg += d / m * (1. - smoothstep(uOyuncu.w * .35, uOyuncu.w, m)) * boy * .8;
    vec3 bas = vec3(p.x + eg.x, boy * (1. - .25 * dot(eg, eg) / (boy * boy)), p.y + eg.y), w, bk = normalize(uGoz - bas), yuz = normalize(vec3(r2.x - .5, .9, r2.w - .5) + bk * (t == 1. || t == 2. ? 3. : .75)), x = normalize(cross(yuz, vec3(r2.z - .5, .1, r2.y - .5))), y = cross(x, yuz);
    if (aTur < .5) { w = bas + x * position.x * en * 2. + y * position.y * en * 2. + yuz * .006; vU = vec2((t + position.x * .96 + .5) / 5., position.y * .96 + .5); } else { vec3 k = normalize(cross(vec3(0., 1., 0.), bk)); float h = position.y + .5; w = vec3(p.x, 0., p.y) + vec3(eg.x * h * h, bas.y * h, eg.y * h * h) + k * position.x * .006 * ol; vU = vec2((4. + position.x * .9 + .5) / 5., h); }
    float g = golge(p); if (uGV > .5 && u < 40.) g *= mix(.25, 1., yaprakGolge(w, r.w)); vI = uOrtam * .95 + uGunesRenk * g * (.55 + .45 * max(dot(yuz, uGunes), 0.)); vI *= aTur < .5 ? 1. : .35 + .65 * (position.y + .5); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
  }`;
const F = `precision highp float; in vec2 vU; in vec3 vI; out vec4 pc_fragColor; uniform sampler2D uDoku;
#define gl_FragColor pc_fragColor
  void main() { vec4 t = texture(uDoku, vU); if (t.a < .45) discard; gl_FragColor = vec4(t.rgb * vI, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
  }`;

/** Beş kare yan yana: papatya, üçgül, hindiba topu, gelincik, sap */
function doku(ciz = (c, i) => { c.save(); c.translate(128 * i + 64, 64); }) {
  const r = Math.random, yap = (c, n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 6.2832 + (r() - 0.5) * 0.12); f(i); c.restore(); } };
  const d = tuval(640, 128, c => {
    ciz(c, 0); yap(c, 17, i => { const g = c.createLinearGradient(0, 10, 0, 60); g.addColorStop(0, '#d9dccb'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#eceff2'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 36, 7.2, 24 + r() * 2, 0, 0, 7); c.fill(); c.strokeStyle = '#a9b0a8'; c.lineWidth = 0.8; c.stroke(); }); { const g = c.createRadialGradient(-4, -4, 2, 0, 0, 17); g.addColorStop(0, '#ffe27a'); g.addColorStop(0.7, '#f0b21c'); g.addColorStop(1, '#a86a08'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.fillStyle = '#b9780c'; for (let i = 0; i < 70; i++) { const a = r() * 7, q = Math.sqrt(r()) * 15; c.fillRect(Math.cos(a) * q, Math.sin(a) * q, 1.6, 1.6); } } c.restore();
    ciz(c, 1); for (let k = 0; k < 4; k++) yap(c, [22, 17, 11, 6][k], () => { const q = [43, 31, 19, 8][k]; c.fillStyle = [`hsl(${318 + r() * 14} 42% ${34 + r() * 8}%)`, `hsl(${318 + r() * 14} 48% ${46 + r() * 8}%)`, `hsl(${320 + r() * 14} 55% ${60 + r() * 8}%)`, '#f3c6e4'][k]; c.beginPath(); c.ellipse(0, q, 4.6, 14, 0, 0, 7); c.fill(); }); c.restore();
    ciz(c, 2); { const g = c.createRadialGradient(0, 0, 4, 0, 0, 58); g.addColorStop(0, '#9c8f7a'); g.addColorStop(0.25, '#c9cbc4'); g.addColorStop(1, '#eef1f0'); c.strokeStyle = g; yap(c, 44, () => { const q = 34 + r() * 20; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, q); c.stroke(); c.lineWidth = 1.5; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, q - 4); c.lineTo(k * 3.2, q + 5); c.stroke(); } }); c.fillStyle = '#7a6b52'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); } c.restore();
    ciz(c, 3); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * 1.5708 + 0.3 + (i % 2) * 0.1); const g = c.createRadialGradient(0, 6, 4, 0, 24, 44); g.addColorStop(0, '#5c0a08'); g.addColorStop(0.45, '#d3200f'); g.addColorStop(1, '#f0432a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-46, 10, -46, 52, -16, 57); c.bezierCurveTo(-4, 50, 6, 60, 18, 56); c.bezierCurveTo(46, 50, 44, 10, 0, 0); c.fill(); c.strokeStyle = '#8f1208aa'; c.lineWidth = 1; for (let k = -3; k < 4; k++) { c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(k * 5, 28, k * 9, 52); c.stroke(); } c.restore(); } c.fillStyle = '#16120f'; yap(c, 20, () => c.fillRect(-1, 9 + r() * 7, 2.6, 4)); c.fillStyle = '#5e6b35'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#5f7d33'; c.fillRect(512, 0, 128, 128);
  }); d.generateMipmaps = true; return d;
}

export class Cicek {
  constructor(sahne) {
    const P = [], A = [], g = this.g = new THREE.InstancedBufferGeometry(); for (const t of [0, 1]) for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { P.push(x, y, 0); A.push(t); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aTur', new THREE.Float32BufferAttribute(A, 1)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.instanceCount = 0;
    this.u = { value: new THREE.Vector4() }; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...ortak, uAlan: this.u, uDoku: { value: doku() } }, vertexShader: V(), fragmentShader: F })); this.m.frustumCulled = false; sahne.add(this.m);
  }
  /** n: çimin ayrıntı düzeyi (cim.js nitelik); en düşükte çiçek çizilmez */
  nitelik(n) { const y = YARI[n], l = []; for (let b = -y; b < y; b++) for (let a = -y; a < y; a++) if (a * a + b * b < y * y) l.push(a, b); this.y = y; this.g.setAttribute('iH', new THREE.InstancedBufferAttribute(new Float32Array(l.length ? l : [0, 0]), 2)); this.g.instanceCount = l.length / 2; this.m.visible = y > 0; }
  guncelle() { const c = ortak.uGoz.value, y = ortak.uYak.value; this.u.value.set(Math.round(c.x / KENAR), Math.round(c.z / KENAR), this.y * KENAR * Math.min(1, y * 1.4), 0); }
}
