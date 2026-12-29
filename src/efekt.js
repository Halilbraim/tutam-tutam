// Uçuşan çim kırpıntıları, konfeti, havai fişek ve kayıp eşyaların parıltısı.
import * as THREE from 'three';
import { ortak } from './cim.js';

export class Efekt {
  constructor(sahne, tel) {
    const N = this.N = tel ? 320 : 900; this.i = 0; this.p = Array.from({ length: N }, () => ({ o: 0 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); this.m.frustumCulled = false; this.m.count = N; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const c = new THREE.Color(); for (let i = 0; i < N; i++) this.m.setColorAt(i, c); this.m.instanceColor.setUsage(THREE.DynamicDrawUsage); this.o = new THREE.Object3D(); this.c = c; this.sifir = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) this.m.setMatrixAt(i, this.sifir); sahne.add(this.m);
    this.sonra = [];
  }
  _ver(x, y, z, vx, vy, vz, omur, boy, en, renk, cek = 0, g = 9.8, surt = 1.2) {
    const i = this.i = (this.i + 1) % this.N, p = this.p[i]; Object.assign(p, { x, y, z, vx, vy, vz, o: omur, T: omur, boy, en, cek, g, surt, rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 14, wy: (Math.random() - 0.5) * 14 }); this.m.setColorAt(i, renk); this.m.instanceColor.needsUpdate = true;
  }
  kirpinti(x, z, n, r, altin, cek = true) {
    const L = ortak.uGunesRenk.value, U = ortak.uUc.value, K = ortak.uKisaB.value; n = Math.min(n, this.N / 24);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * r, t = Math.random(); this.c.copy(U).lerp(K, t).multiplyScalar(0.9 + Math.random() * 0.5); this.c.r *= L.r; this.c.g *= L.g; this.c.b *= L.b; if (altin && i % 2) this.c.setRGB(1.5, 0.95, 0.12);
      this._ver(x + Math.cos(a) * q, 0.05 + Math.random() * 0.25, z + Math.sin(a) * q, Math.cos(a) * (0.3 + Math.random() * 0.8), 1.2 + Math.random() * 1.7, Math.sin(a) * (0.3 + Math.random() * 0.8), 0.55 + Math.random() * 0.3, 0.05 + Math.random() * 0.12, 0.009 + Math.random() * 0.008, this.c, cek ? 1 : 0); }
  }
  /** Torbadan tekneye atılan çim: a noktasından b noktasına kavis çizer */
  at([ax, ay, az], [bx, by, bz], n) {
    const L = ortak.uGunesRenk.value, U = ortak.uUc.value, K = ortak.uKisaB.value, r = (k = 1) => (Math.random() - 0.5) * k; n = Math.min(n, this.N / 3);
    for (let i = 0; i < n; i++) { const T = 0.5 + Math.random() * 0.45, x = ax + r(0.25), y = ay + r(0.2), z = az + r(0.25); this.c.copy(U).lerp(K, Math.random()).multiplyScalar(0.9 + Math.random() * 0.5); this.c.r *= L.r; this.c.g *= L.g; this.c.b *= L.b; this._ver(x, y, z, (bx + r(0.5) - x) / T, (by - y) / T + 4.9 * T, (bz + r(0.6) - z) / T, T, 0.09 + Math.random() * 0.12, 0.012 + Math.random() * 0.012, this.c, 0, 9.8, 0); }
  }
  konfeti(x, y, z, n = 120, guc = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * guc; this.c.setHSL(Math.random(), 0.85, 0.58); this._ver(x, y, z, Math.cos(a) * v, guc * (0.5 + Math.random()), Math.sin(a) * v, 2.6 + Math.random() * 1.6, 0.07, 0.06, this.c, 0, 5, 1.6); } }
  fisek(x, y, z) { const h = Math.random(); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, u = Math.acos(2 * Math.random() - 1), v = 15 + Math.random() * 3; this.c.setHSL((h + Math.random() * 0.08) % 1, 0.95, 0.62).multiplyScalar(1.8); this._ver(x, y, z, Math.sin(u) * Math.cos(a) * v, Math.cos(u) * v, Math.sin(u) * Math.sin(a) * v, 1.3 + Math.random() * 0.6, 0.75, 0.22, this.c, 0, 5, 1.7); } }
  /** Kutlama: sn saniye boyunca sahanın üstünde havai fişek */
  kutla(sn, oyuncu, ses) { for (let t = 0; t < sn; t += 0.45) this.sonra.push([t, () => { const a = Math.random() * 6.28; this.fisek(oyuncu.x * 0.4 + Math.cos(a) * 42, 26 + Math.random() * 14, oyuncu.z * 0.4 + Math.sin(a) * 30); ses.fisek(); }]); }
  guncelle(d, oy) {
    for (let i = this.sonra.length; i--;) if ((this.sonra[i][0] -= d) <= 0) this.sonra.splice(i, 1)[0][1]();
    const o = this.o, [fx, fz] = oy.ileri, hx = oy.x + fx * 0.3, hz = oy.z + fz * 0.3, hy = oy.goz - 0.65;
    for (let i = 0; i < this.N; i++) { const p = this.p[i]; if (p.o <= 0) continue; p.o -= d; if (p.o <= 0) { this.m.setMatrixAt(i, this.sifir); continue; }
      const s = Math.exp(-d * p.surt); p.vx *= s; p.vz *= s; p.vy = p.vy * s - p.g * d; const t = 1 - p.o / p.T;
      if (p.cek && t > 0.4) { const k = Math.min(1, d * (4 + t * 16)); p.x += (hx - p.x) * k; p.y += (hy - p.y) * k; p.z += (hz - p.z) * k; } else { p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; }
      if (p.y < 0.03) { p.y = 0.03; p.vx = p.vz = p.vy = 0; } p.rx += p.wx * d; p.ry += p.wy * d; const b = p.cek ? 1 - Math.max(0, t - 0.6) * 2 : Math.min(1, p.o * 2.5);
      o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx, p.ry, 0); o.scale.set(p.en * b, 1, p.boy * b); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
