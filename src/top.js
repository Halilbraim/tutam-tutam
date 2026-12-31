// Saha kenarındaki toplar: itilir, sürülür, şut çekilir; kale çizgisini geçen gol olur.
import * as THREE from 'three';
import { EN, BOY, SAHA } from './saha.js';
import { IC, ENGEL } from './stadyum.js';
import { modelGeo, modelMal, cokLod, kureLod } from './model.js';

const R = 0.11, KZ = 3.68, KY = 2.46, _q = new THREE.Quaternion(), _e = new THREE.Vector3(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
const icinde = (x, z) => Math.abs(x) < EN / 2 && Math.abs(z) < BOY / 2;
const zemin = (x, z) => icinde(x, z) ? 0 : -0.03;
/** Ağın çizgiden geriye uzaklığı: yerde 2 m, yukarı çıktıkça azalır */
const derin = y => 2.06 - 1.04 * Math.min(1, Math.max(0, y / 2.34));

export class Toplar {
  constructor(G, yerler, leke) {
    this.G = G; const n = yerler.length; this.l = yerler.map(([x, z, d]) => ({ x, z, y: zemin(x, z) + R, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(d, d * 2, 0)), uyan: true, ic: 0, golT: 0 }));
    this.m = new THREE.InstancedMesh(modelGeo('top'), modelMal, n); this.g = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), leke, n); this.g.renderOrder = 1; for (const m of [this.m, this.g]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.sahne.add(m); } cokLod(this.m, G.tel ? 8 : 14, { hafif: kureLod(this.m.geometry) }); this.ciz(true);
  }
  /** Boşta duran `n` topu penaltı noktasının çevresine dizer (gol görevi). s: hangi kale (-1, 1) */
  diz(s, n) { const o = this.G.oyuncu, X = s * (SAHA.x - SAHA.nokta), l = this.l.filter(b => !b.golT && Math.hypot(b.x - o.x, b.z - o.z) > 2).sort((a, b) => Math.hypot(a.x - X, a.z) - Math.hypot(b.x - X, b.z)).slice(0, n); l.forEach((b, i) => { b.x = b.ox = X - s * Math.abs(i - (n - 1) / 2) * 0.5; b.z = (i - (n - 1) / 2) * 1.7; b.y = 0.6; b.vx = b.vy = b.vz = 0; b.ic = 0; b.uyan = true; }); return l; }
  /** Oyuncunun önündeki en yakın top (şut için) */
  onde(uzak = 1.25) {
    const o = this.G.oyuncu, [fx, fz] = o.ileri; let iyi = null, u0 = uzak;
    for (const b of this.l) { const dx = b.x - o.x, dz = b.z - o.z, u = Math.hypot(dx, dz); if (u < u0 && !b.golT && b.y < 0.8 && (dx * fx + dz * fz) > u * 0.45) { u0 = u; iyi = b; } } return iyi;
  }
  sut(b) { const [fx, fz] = this.G.oyuncu.ileri, e = Math.max(-0.3, Math.min(0.5, this.G.oyuncu.egim + 0.45)), v = 15; b.vx = fx * v; b.vz = fz * v; b.vy = 1.6 + e * 6; b.uyan = true; }

  guncelle(d) {
    const { G } = this, o = G.oyuncu, a = G.alet.a, yaya = !G.alet.makine, [fx, fz] = o.govdeIleri;
    // top iten daireler: x, z, yarıçap
    const iten = o.oturan ? [] : yaya ? [[o.x, o.z, 0.32]] : [[o.x, o.z, a.tur === 'arac' ? 0.75 : 0.32], [o.x + fx * a.on, o.z + fz * a.on, Math.max(0.35, a.g * G.alet.gen * 0.8)]];
    let oynadi = false;
    for (const b of this.l) {
      for (const [ix, iz, ir] of iten) {
        const dx = b.x - ix, dz = b.z - iz, u = Math.hypot(dx, dz) || 1e-3; if (u > ir + R || b.y > 1) continue;
        const v = Math.hypot(o.vx, o.vz); let nx = dx / u, nz = dz / u;
        if (yaya && v > 0.5 && nx * o.vx + nz * o.vz > 0) { nx = nx * 0.4 + o.vx / v * 0.6; nz = nz * 0.4 + o.vz / v * 0.6; const k = Math.hypot(nx, nz) || 1; nx /= k; nz /= k; } // sürerken top yürüdüğün yöne gider
        const it = Math.max(0, nx * o.vx + nz * o.vz) * (G.girdi.kos ? 1.75 : 1.35) + 0.15, var_ = b.vx * nx + b.vz * nz; if (var_ < it) { b.vx += nx * (it - var_); b.vz += nz * (it - var_); if (it > 4 && b.y < 0.2) { b.vy = 0.5 + Math.random() * 0.8; } }
        b.x = ix + dx / u * (ir + R); b.z = iz + dz / u * (ir + R); b.uyan = true;
      }
      if (b.golT > 0 && (b.golT -= d) <= 0) { b.golT = 0; const s = Math.sign(b.x); b.x = s * (SAHA.x - SAHA.nokta); b.z = (Math.random() - 0.5) * 2; b.y = 2.2; b.vx = b.vz = b.vy = 0; b.ic = 0; b.ox = b.x; b.uyan = true; } // gol olan top penaltı noktasına döner
      if (!b.uyan) continue; oynadi = true;
      const v0 = Math.hypot(b.vx, b.vz), n = Math.min(8, Math.max(1, Math.ceil(v0 * d / 0.09))); for (let i = 0; i < n; i++) this.adim(b, d / n);
      const v = Math.hypot(b.vx, b.vz); if (v > 0.01) { _q.setFromAxisAngle(_e.set(b.vz / v, 0, -b.vx / v), v * d / R); b.q.premultiply(_q); }
      for (const c of this.l) if (c !== b) { const dx = c.x - b.x, dy = c.y - b.y, dz = c.z - b.z, u = Math.hypot(dx, dy, dz); if (u < 2 * R && u > 1e-4) { const nx = dx / u, nz = dz / u, k = (b.vx - c.vx) * nx + (b.vz - c.vz) * nz, e = (2 * R - u) / 2 + 1e-4; b.x -= nx * e; b.z -= nz * e; c.x += nx * e; c.z += nz * e; if (k > 0) { b.vx -= nx * k * 0.9; b.vz -= nz * k * 0.9; c.vx += nx * k * 0.9; c.vz += nz * k * 0.9; } if (k > 0.02) c.uyan = true; } }
      if (v < 0.04 && Math.abs(b.vy) < 0.05 && b.y <= zemin(b.x, b.z) + R + 0.002) { b.vx = b.vy = b.vz = 0; b.uyan = false; }
    }
    if (oynadi) this.ciz();
  }

  adim(b, d) {
    const { G } = this; b.vy -= 9.8 * d; const x0 = b.ox ?? b.x; /* itilirken de yer değiştirir: çizgi geçişi son denetlenen yere göre */ b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d;
    const y0 = zemin(b.x, b.z) + R; let yer = false; if (b.y <= y0) { b.y = y0; yer = true; if (b.vy < -0.9) b.vy *= -0.52; else b.vy = 0; }
    // uzun çim topu tutar, biçilmiş çimde akar gider
    const v = Math.hypot(b.vx, b.vz), uzun = icinde(b.x, b.z) && b.y < 0.3 && !G.saha.acik(b.x, b.z), f = yer || uzun ? (uzun ? 5.5 : icinde(b.x, b.z) ? 1.2 : 0.9) : 0.12; if (v > 0) { const k = Math.max(0, v - f * d) / v * Math.exp(-0.12 * d); b.vx *= k; b.vz *= k; }
    // reklam panoları
    const px = IC.x - 0.76, pz = IC.z - 0.76, r = IC.r - 0.76, cx = Math.max(-(px - r), Math.min(px - r, b.x)), cz = Math.max(-(pz - r), Math.min(pz - r, b.z)), ux = b.x - cx, uz = b.z - cz, u = Math.hypot(ux, uz); if (u > r) this.sek(b, ux / u, uz / u, u - r, 0.55);
    for (const [mx, mz, my, w, h] of ENGEL) { const dx = b.x - mx, dz = b.z - mz; if (Math.abs(dx) + Math.abs(dz) > w + h + 0.3 || b.y > 1.4) continue; const c = Math.cos(my), s = Math.sin(my), p = dx * c - dz * s, q = dx * s + dz * c, ep = w + R - Math.abs(p), eq = h + R - Math.abs(q); if (ep <= 0 || eq <= 0) continue; const [a, e, l] = ep < eq ? [Math.sign(p), 0, ep] : [0, Math.sign(q), eq]; this.sek(b, -(a * c + e * s), -(-a * s + e * c), l, 0.4); }
    this.kale(b, x0); b.ox = b.x;
  }
  /** Yüzeye çarpma: n duvarın içine doğru bakan yön, l girme payı */
  sek(b, nx, nz, l, e) { b.x -= nx * l; b.z -= nz * l; const k = b.vx * nx + b.vz * nz; if (k > 0) { b.vx -= nx * k * (1 + e); b.vz -= nz * k * (1 + e); } }

  kale(b, x0) {
    const s = Math.sign(b.x) || 1, g = this.G.stad.kale[s < 0 ? 0 : 1], l = s * b.x - SAHA.x; if (l < -0.4 || l > 2.6 || Math.abs(b.z) > 4.2 || g.userData.y > 0.8) { if (l < -0.4) b.ic = 0; return; }
    // direkler ve üst direk
    for (const z of [-3.72, 3.72]) { const dx = b.x - s * SAHA.x, dz = b.z - z, u = Math.hypot(dx, dz); if (u < R + 0.06 && b.y < 2.5) { this.sek(b, -dx / (u || 1), -dz / (u || 1), R + 0.06 - u, 0.65); return; } }
    if (Math.abs(b.z) < 3.72) { const dy = b.y - 2.5, u = Math.hypot(l, dy); if (u < R + 0.06) { const nx = l * s / u, ny = dy / u, k = b.vx * nx + b.vy * ny; b.x += nx * (R + 0.06 - u); b.y += ny * (R + 0.06 - u); if (k < 0) { b.vx -= 1.6 * k * nx; b.vy -= 1.6 * k * ny; } return; } }
    const on = s * x0 - SAHA.x; if (!b.ic && on <= 0.02 && l > 0 && Math.abs(b.z) < KZ && b.y < KY) b.ic = s;
    const D = derin(b.y);
    if (b.ic) {
      if (l < 0) { b.ic = 0; return; } if (l > R && !b.golT) { b.golT = 4; this.G.gol(s, b); }
      if (l > D - R) { this.agVur(g, b); b.x = s * (SAHA.x + D - R); b.vx *= -0.12; b.vz *= 0.5; b.vy *= 0.4; } if (Math.abs(b.z) > KZ - R) { b.z = Math.sign(b.z) * (KZ - R); b.vz *= -0.12; b.vx *= 0.6; } if (b.y > KY - R - 0.1) { b.y = KY - R - 0.1; b.vy = Math.min(0, b.vy) * 0.2; }
    } else if (l > 0 && l < D + R && Math.abs(b.z) < KZ + R && b.y < KY) { // dışarıdan ağa çarpan top içeri giremez
      if (KZ + R - Math.abs(b.z) < D + R - l) { b.z = Math.sign(b.z) * (KZ + R); b.vz *= -0.25; } else { b.x = s * (SAHA.x + D + R); b.vx *= -0.25; }
    }
  }
  agVur(g, b) { const k = Math.min(1, Math.hypot(b.vx, b.vz) / 9); if (k > 0.12) { g.userData.vur.value.set(b.z * -Math.sign(b.x), b.y, k); g.userData.vurT.value = 0; } }

  ciz(hepsi) {
    this.l.forEach((b, i) => { if (!hepsi && !b.uyan) return; const h = b.y - R - zemin(b.x, b.z), k = 0.3 + h * 0.25; this.m.setMatrixAt(i, _m.compose(_p.set(b.x, b.y, b.z), b.q, _s)); _m.makeScale(k, 1, k).setPosition(b.x, zemin(b.x, b.z) + 0.013, b.z); this.g.setMatrixAt(i, _m); });
    this.g.instanceMatrix.needsUpdate = true;
  }
}
