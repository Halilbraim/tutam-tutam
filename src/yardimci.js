// Koyunlar ve robot biçiciler: en yakın uzun çimi bulur, hızları elverdiğince keser. Satış dronu da burada.
import * as THREE from 'three';
import { YARDIMCILAR, YARDIMCI_PAY, seviye, deger, kupaDeger, carpan, Z } from './ekonomi.js';
import { yonKod, TOPLAM, K2X } from './saha.js';
import * as M from './modeller.js';
import { ortak } from './cim.js';

const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
const golgeG = new THREE.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2), golgeM = new THREE.MeshBasicMaterial({ color: 0x0a1406, transparent: true, opacity: 0.35, depthWrite: false });
export class Yardimcilar {
  constructor(G) { this.G = G; this.l = []; this.t = 0; this.dron = M.dron(); this.dron.g.visible = false; G.sahne.add(this.dron.g); this.dronT = 0; }
  sayi(tur) { return seviye(this.G.D, tur); }
  esitle() {
    for (const Y of YARDIMCILAR.slice(0, 2)) {
      let n = this.l.filter(y => y.Y === Y).length; const hedef = this.sayi(Y.id);
      while (n > hedef) { const i = this.l.findIndex(y => y.Y === Y); this.l[i].m.g.removeFromParent(); this.l.splice(i, 1); n--; }
      while (n < hedef) { const m = M[Y.id](this.G.tel), g = new THREE.Mesh(golgeG, golgeM); g.position.y = 0.05; m.g.add(g); this.G.sahne.add(m.g); const o = this.G.oyuncu; this.l.push({ Y, m, x: o.x * 0.6 + (Math.random() - 0.5) * 6, z: Math.max(-34, Math.min(34, o.z * 0.6 + (Math.random() - 0.5) * 6)), yon: Math.random() * 6, but: 0, bek: 0, v: 0, no: this.l.length }); n++; }
    }
  }
  guncelle(d) {
    this.esitle(); this.t += d; golgeM.opacity = ortak.uGV.value ? 0 : 0.35; const { G } = this, S = G.saha, ek = deger(G.D, 'ekip');
    for (const y of this.l) {
      const robot = y.Y.id === 'robot', hiz = (robot ? 1.15 : 0.55) * (0.7 + 0.3 * ek); y.but = Math.min(y.but + y.Y.hiz * ek * Z.yard / Z.alan * d, 60 / Z.alan); y.bek -= d;
      if (y.bek <= 0) { y.bek = 0.5 + Math.random() * 0.4; if (!y.h || S.n2[y.h.j * K2X + y.h.i] === 0 || (!robot && Math.random() < 0.1)) y.h = S.enYakin(Math.max(-57, Math.min(57, y.x + Math.cos(y.no * 2.4) * 1.6)), Math.max(-35, Math.min(35, y.z + Math.sin(y.no * 2.4) * 1.6))); }
      const fx = -Math.sin(y.yon), fz = -Math.cos(y.yon), on = robot ? 0.12 : 0.42, bx = y.x + fx * on, bz = y.z + fz * on; let yuru = 0, yiyor = false;
      if (y.h) {
        const ax = y.h.x - bx, az = y.h.z - bz, u = Math.hypot(ax, az), f = sar(Math.atan2(-ax, -az) - y.yon);
        const onAcik = S.acik(bx + fx * y.Y.r, bz + fz * y.Y.r);
        // robot önünde çim varken düz gider, bitince döner
        if (!robot || onAcik || u < 0.4) y.yon += Math.sign(f) * Math.min(Math.abs(f), d * (robot ? 2.6 : 1.9));
        if (!onAcik && y.but < 12 / Z.alan) yiyor = true; else yuru = Math.abs(f) > 1.2 && onAcik ? 0.25 : 1;
      }
      if (Math.abs(y.x) > 57.4 || Math.abs(y.z) > 35.8) y.yon += sar(Math.atan2(y.x, y.z) - y.yon) * Math.min(1, d * 4);
      y.v += (yuru * hiz - y.v) * Math.min(1, d * 6); y.x += fx * y.v * d; y.z += fz * y.v * d;
      if (y.but >= 1) { S.sifirla(); const yn = G.gorev.yon(bx, bz); S.daire(bx, bz, y.Y.r, yn < 0 ? yonKod(fx, fz) : yn, Math.floor(y.but)); if (S.s.n) { y.but -= S.s.n; yiyor = !robot; G.yardimKesti(S.s, bx, bz, robot); } }
      y.yer = yiyor ? 0.5 : (y.yer || 0) - d; y.m.g.position.set(y.x, 0, y.z); y.m.g.rotation.y = y.yon; y.m.uzaklik?.(Math.hypot(y.x - G.kam.position.x, y.z - G.kam.position.z)); y.m.oyna(Math.min(1, y.v / hiz), this.t + y.no, y.yer > 0);
    }
    // satış dronu: torba dolunca gelir, alıp götürür
    const bek = deger(G.D, 'kurye'), D = this.dron.g;
    if (bek && G.D.torba >= G.torbaBoy() * 0.98 && this.dronT <= 0) this.dronT = bek;
    if (this.dronT > 0) {
      this.dronT -= d; const o = G.oyuncu, [ix, iz] = o.ileri, k = Math.max(0, this.dronT - 0.6) / Math.max(1, bek); D.visible = true;
      D.position.set(o.x + ix * (2.4 + k * 40), 2.3 + k * 26 + Math.sin(this.t * 4) * 0.05, o.z + iz * (2.4 + k * 40)); D.rotation.y += d * 0.6;
      if (this.dronT <= 0) { G.sat(true); this.git = 1.6; this.dronT = 0; }
    } else if (this.git > 0) { this.git -= d; D.position.y += d * (3 + (1.6 - this.git) * 14); if (this.git <= 0) D.visible = false; }
  }
  /** Oyun kapalıyken geçen süre: yarı hızla, en çok 4 saat ve sahanın %4'ü */
  yokken(sn) {
    const { G } = this, S = G.saha, ek = deger(G.D, 'ekip'); let kac = 0; for (const Y of YARDIMCILAR.slice(0, 2)) kac += this.sayi(Y.id) * Y.hiz * ek * Z.yard / Z.alan;
    kac = Math.floor(Math.min(kac * Math.min(sn, 4 * 3600) * 0.5, TOPLAM * 0.04, S.kalan * 0.5)); if (kac < 50 / Z.alan) return null;
    let n = 0, altin = 0, tur = 0, x = (Math.random() - 0.5) * 80, z = (Math.random() - 0.5) * 50;
    while (n < kac && tur++ < 6000) { const h = S.enYakin(x, z); if (!h) break; S.sifirla(); S.daire(h.x, h.z, 0.75, tur & 7, kac - n); n += S.s.n; altin += S.s.altin; x = h.x + Math.cos(tur) * 0.9; z = h.z + Math.sin(tur * 1.7) * 0.9; }
    const para = (n - altin + altin * deger(G.D, 'altin')) * carpan(G.D) * YARDIMCI_PAY; G.D.para += para; G.D.ist.kazanc += para; G.D.ist.kesilen += n; return { n, para, sn };
  }
}
export { kupaDeger };
