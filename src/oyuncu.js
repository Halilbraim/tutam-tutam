// Birinci şahıs hareket. Makine ve araçlar baktığın yöne döner; yaya aletlerinde göz alete göre alçalır.
import * as THREE from 'three';
import { aletBilgi, deger, kesHizi } from './ekonomi.js';
import { IC, MAKINELER, ENGEL, KALE_DUVAR } from './stadyum.js';

const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Oyuncu {
  constructor(G, kamera) {
    this.G = G; this.k = kamera; kamera.rotation.order = 'YXZ'; this.x = 0; this.z = 34.6; this.yon = 0; this.egim = -0.55; this.goz = 1.5; this.vx = this.vz = 0; this.hiz = 0; this.adim = 0; this.govde = 0; this.don = 0; this.sars = 0; this.nisan = new THREE.Vector3(); this.oturan = null;
  }
  /** Bakış yönü (yatay birim vektör) */
  get ileri() { return [-Math.sin(this.yon), -Math.cos(this.yon)]; }
  get govdeIleri() { return [-Math.sin(this.govde), -Math.cos(this.govde)]; }

  otur(k) { this.oturan = { ...k, t: 0, eski: [this.x, this.z] }; this.vx = this.vz = this.hiz = 0; }
  kalk() { if (!this.oturan) return; [this.x, this.z] = this.oturan.eski; this.oturan = null; }

  guncelle(d) {
    const { G } = this, g = G.girdi, D = G.D, a = aletBilgi(D.alet);
    if (this.oturan) { // oturuyor: baş serbest, yürüyünce kalkar
      const k = this.oturan; k.t += d; this.yon = sar(this.yon - g.bx); this.egim = Math.max(-1.2, Math.min(1.2, this.egim - g.by)); g.bx = g.by = 0; const y = Math.min(1, d * 6); this.x += (k.x - this.x) * y; this.z += (k.z - this.z) * y; this.goz += (k.y - this.goz) * y; this.hiz = 0;
      if (k.t < 0.6) this.yon = sar(this.yon + sar(k.yon - this.yon) * y); this.govde = this.yon; this.k.position.set(this.x, this.goz + Math.sin(performance.now() * 0.0013) * 0.004, this.z); this.k.rotation.set(this.egim, this.yon, 0); this.nisan.set(this.x, 0.04, this.z);
      if (k.t > 0.5 && Math.hypot(g.x, g.y) > 0.4 || G.alet.makine) this.kalk(); return;
    }
    const makine = a.tur === 'makine', arac = a.tur === 'arac';
    if (arac) g.bx += g.x * d * 1.5; // A/D aracı çevirir
    this.yon = sar(this.yon - g.bx); this.egim = Math.max(-1.45, Math.min(1.2, this.egim - g.by)); g.bx = g.by = 0;
    let v = makine || arac ? a.v * kesHizi(D) : (g.kos ? 5.0 : 3.3) * deger(D, 'ayak');
    if (!makine && !arac && g.kes) v *= 0.62;
    if ((makine || arac) && g.kos && D.torba >= G.torbaBoy()) v = Math.max(v, 4.4 * deger(D, 'ayak')); // dolu torbayla satışa koşulur
    const [fx, fz] = arac ? this.govdeIleri : this.ileri, sx = -fz, sz = fx, yan = arac ? 0 : g.x;
    let hx = (fx * g.y + sx * yan) * v, hz = (fz * g.y + sz * yan) * v; if (g.y < 0 && (makine || arac)) { hx *= 0.55; hz *= 0.55; }
    const k = 1 - Math.exp(-d * (arac ? 2.6 : makine ? 6 : 11)); this.vx += (hx - this.vx) * k; this.vz += (hz - this.vz) * k;
    this.x += this.vx * d; this.z += this.vz * d; this.hiz = Math.hypot(this.vx, this.vz);
    const fark = sar(this.yon - this.govde), dn = Math.sign(fark) * Math.min(Math.abs(fark), d * (arac ? 1.1 + 0.5 * Math.min(2, this.hiz) : 5)); this.govde = sar(this.govde + dn); this.don += ((d ? dn / d : 0) - this.don) * Math.min(1, d * 8);
    // tribün duvarı ve alım makineleri
    const px = IC.x - 0.9, pz = IC.z - 0.9, r = IC.r - 0.9, cx = Math.max(-(px - r), Math.min(px - r, this.x)), cz = Math.max(-(pz - r), Math.min(pz - r, this.z)), ux = this.x - cx, uz = this.z - cz, u = Math.hypot(ux, uz); if (u > r) { this.x = cx + ux / u * r; this.z = cz + uz / u * r; }
    const it = (mx, mz, my, w, h, ka) => { // dönük dikdörtgen: en yakın kenardan dışarı iter
      const c = Math.cos(my), s = Math.sin(my), dx = this.x - mx, dz = this.z - mz; let a = dx * c - dz * s - ka, b = dx * s + dz * c; w += 0.3; h += 0.3; if (Math.abs(a) >= w || Math.abs(b) >= h) return;
      if (w - Math.abs(a) < h - Math.abs(b)) a = a >= 0 ? w : -w; else b = b >= 0 ? h : -h; a += ka; this.x = mx + a * c + b * s; this.z = mz - a * s + b * c;
    };
    for (let i = 0; i < G.makineSay(); i++) it(...MAKINELER[i], 3.1, 0.75, -0.35); for (const e of ENGEL) if (Math.abs(e[0] - this.x) + Math.abs(e[1] - this.z) < 8) it(...e, 0);
    if (Math.abs(this.x) > 50 && Math.abs(this.z) < 6) { const s = this.x < 0 ? 0 : 1; if (G.stad.kale[s].userData.y < 1.2) for (const e of KALE_DUVAR[s]) it(...e, 0); }
    // kamera
    this.goz += (a.goz - this.goz) * Math.min(1, d * 6); this.adim += this.hiz * d * (arac ? 0.4 : 2.1); this.sars *= Math.exp(-d * 9);
    const b = arac ? 0.006 : 0.028, az = Math.min(1, this.hiz / 3), y = this.goz + Math.sin(this.adim * 2) * b * az + Math.sin(performance.now() * 0.06) * this.sars * 0.012;
    let kx = this.x, kz = this.z; if (a.id === 'traktor') { const [ax, az2] = this.govdeIleri; kx -= ax * 0.32; kz -= az2 * 0.32; }
    this.k.position.set(kx, y, kz); this.k.rotation.set(this.egim, this.yon, Math.cos(this.adim) * 0.004 * az);
    // nişan: bakışın yere değdiği nokta, kol boyuyla sınırlı
    const uc = Math.cos(this.egim), asagi = -Math.sin(this.egim), menzil = 2.35; let m = asagi > 0.02 ? (y - 0.08) / asagi * uc : 99; m = Math.max(0.35, Math.min(menzil, m)); const [ix, iz] = this.ileri; this.nisan.set(this.x + ix * m, 0.04, this.z + iz * m);
  }
}
