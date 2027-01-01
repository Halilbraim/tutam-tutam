// Koyunlar, keçiler, kaz sürüsü ve robot biçiciler: en yakın uzun çimi bulur, hızları elverdiğince keser. Satış dronu da burada.
import * as THREE from 'three';
import { YARDIMCILAR, YARDIMCI_PAY, seviye, deger, kupaDeger, carpan, Z } from './ekonomi.js';
import { yonKod, TUTAM, KAT, YAMA, K2X, EN, BOY } from './saha.js';
import * as M from './modeller.js';
import { ortak } from './cim.js';

const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
const golgeG = new THREE.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2), golgeM = new THREE.MeshBasicMaterial({ color: 0x0a1406, transparent: true, opacity: 0.35, depthWrite: false });
/** Gövdenin yerdeki izi: öne doğru dizili daireler [uzaklık, yarıçap] */
export const GOVDE = { koyun: [[0.47, 0.20], [0.12, 0.24], [-0.22, 0.24]], keci: [[0.42, 0.17], [0.12, 0.19], [-0.20, 0.19]], kaz: [[0.13, 0.15], [-0.12, 0.14]], robot: [[0, 0.33]] };
/** Yaya, itilen makine ve araç çarpınca hayvanın kenara çekildiği en yüksek hız (m/sn); gerisi oyuncuyu durdurur */
const CEKIL = { koyun: [0.9, 1.7, 3.4], keci: [1.1, 2.0, 3.6], kaz: [1.2, 2.2, 3.8], robot: [0.5, 1.4, 3.0] };
/** v: yürüyüş (m/sn), don: dönüş (rad/sn), on: ağzın ya da bıçağın gövdenin ortasından uzaklığı */
const HUY = { koyun: { v: 0.55, don: 1.7, on: 0.42 }, keci: { v: 0.8, don: 2.2, on: 0.44 }, kaz: { v: 0.72, don: 2.8, on: 0.40 }, robot: { v: 1.15, don: 2.6, on: 0.12 } };
/** Çim biçen yardımcılar (ekip eğitimi değil) */
const canlilar = () => YARDIMCILAR.filter(y => y.hiz);
const sinirla = y => { y.x = Math.max(-58.6, Math.min(58.6, y.x)); y.z = Math.max(-37, Math.min(37, y.z)); };
export class Yardimcilar {
  constructor(G) { this.G = G; this.l = []; this.t = 0; this.dron = M.dron(); this.dron.g.visible = false; G.sahne.add(this.dron.g); this.dronT = 0; }
  sayi(tur) { return seviye(this.G.D, tur) * (YARDIMCILAR.find(y => y.id === tur)?.adet || 1) + (tur === 'koyun' ? kupaDeger(this.G.D, 'suru') : 0); }
  /** Bir yardımcının saniyede kestiği tutam */
  guc(Y) { return Y.hiz * deger(this.G.D, 'ekip') * Z.yard / (KAT > 1 ? 1 : Z.alan); }
  esitle() {
    for (const Y of canlilar()) {
      let n = this.l.filter(y => y.Y === Y).length; const hedef = this.sayi(Y.id);
      while (n > hedef) { const i = this.l.findIndex(y => y.Y === Y); this.l[i].m.g.removeFromParent(); this.l.splice(i, 1); n--; }
      while (n < hedef) { const m = M[Y.id](this.G.tel), g = new THREE.Mesh(golgeG, golgeM); g.position.y = 0.05; m.g.add(g); this.G.sahne.add(m.g); const o = this.G.oyuncu; this.l.push({ Y, m, x: o.x * 0.6 + (Math.random() - 0.5) * 6, z: Math.max(-34, Math.min(34, o.z * 0.6 + (Math.random() - 0.5) * 6)), yon: Math.random() * 6, but: 0, bek: 0, v: 0, no: this.l.length }); n++; }
    }
  }
  /** Kaz sürüsünün ortak durağı: yakındaki, en az çim kalmış yer. Sürü böylece geride kalan dağınık tutamları toplar. */
  kazYeri(d) {
    const S = this.G.saha, k = this.kaz ||= { x: 0, z: 0, t: 0 }; if ((k.t -= d) > 0) return k; let n = 0, x = 0, z = 0; for (const y of this.l) if (y.Y.id === 'kaz') { n++; x += y.x; z += y.z; } if (!n) return k; x /= n; z /= n; k.t = 5 + Math.random() * 3;
    const O = EN / K2X; let iyi = null, en = Infinity; for (let i = 0; i < 500; i++) { const r = 14 * Math.sqrt(Math.random()), a = Math.random() * 6.283, q = x + Math.cos(a) * r, w = z + Math.sin(a) * r, p = S.n2[Math.floor((w + BOY / 2) / O) * K2X + Math.floor((q + EN / 2) / O)]; if (!p || Math.abs(q) > 57 || Math.abs(w) > 35.4) continue; const u = r * 0.5 + p / 81 * 6; if (u < en) { en = u; iyi = [q, w]; } }
    if (!iyi) { const h = S.enYakin(x, z); iyi = h ? [h.x, h.z] : [x, z]; } [k.x, k.z] = iyi; return k;
  }
  /** Oyuncu ve makinesi hayvanların içinden geçmez: hayvan elinden geldiğince çekilir, kalanı oyuncuyu geri iter. kutu: makinenin izi (oyuncu.js) */
  carp(o, kutu, arac, fx, fz, d) {
    const duruyor = o.hiz < 0.15, uz = kutu ? kutu[kutu.length > 2 ? 1 : kutu.length - 1][1] : 0.3; let gx = 0, gz = 0;
    for (const y of this.l) {
      const X = y.x - o.x, Z_ = y.z - o.z, U = X * X + Z_ * Z_; if (U > 64) continue; const hayvan = y.Y.id !== 'robot', on = X * fx + Z_ * fz, yan = X * fz - Z_ * fx;
      // üstüne makine gelen hayvan önünden kaçar
      if (hayvan && kutu && o.hiz > 0.5 && on > 0 && on < uz + 1.2 + o.hiz * 1.1 && Math.abs(yan) < kutu[kutu.length - 1][2] + 1) { const s = yan < 0 ? -1 : 1; y.kac = 0.7; y.kacY = Math.atan2(-(fz * s + fx * 0.5), -(-fx * s + fz * 0.5)); }
      const c = -Math.sin(y.yon), s = -Math.cos(y.yon); let tx = 0, tz = 0;
      for (let k = 0; k < 2; k++) for (const [q, r] of GOVDE[y.Y.id]) {
        { const dx = X + tx + c * q, dz = Z_ + tz + s * q, u = Math.hypot(dx, dz), R = r + 0.3; if (u < R) { const v = u > 1e-3 ? (R - u) / u : 0; tx += u > 1e-3 ? dx * v : R; tz += dz * v; } }
        if (kutu) for (const [a, b, w] of kutu) { // dairenin merkezini kutunun kendi ekseninde en yakın kenardan dışarı iter
          const dx = X + tx + c * q, dz = Z_ + tz + s * q, m = (a + b) / 2, h = (b - a) / 2, f = dx * fx + dz * fz - m, e = dx * fz - dz * fx, pf = h + r - Math.abs(f), pe = w + r - Math.abs(e); if (pf <= 0 || pe <= 0) continue;
          let af = 0, ae = 0; if (Math.abs(f) > h && Math.abs(e) > w) { const kf = Math.abs(f) - h, ke = Math.abs(e) - w, u = Math.hypot(kf, ke); if (u >= r) continue; af = kf / u * (r - u) * Math.sign(f); ae = ke / u * (r - u) * Math.sign(e); } else if (pf < pe) af = pf * Math.sign(f || 1); else ae = pe * Math.sign(e || 1);
          tx += fx * af + fz * ae; tz += fz * af - fx * ae;
        }
      }
      const T = Math.hypot(tx, tz); if (T < 1e-4) continue; const en = duruyor ? T : Math.min(T, CEKIL[y.Y.id][arac ? 2 : kutu ? 1 : 0] * d), x0 = y.x, z0 = y.z; y.x += tx / T * en; y.z += tz / T * en; sinirla(y); gx += tx - (y.x - x0); gz += tz - (y.z - z0); y.h = null; y.bek = Math.max(y.bek, 0.4);
      if (hayvan) { if (!(y.kac > 0)) { y.kac = 0.5; y.kacY = Math.atan2(-tx, -tz); } } else y.v = Math.min(y.v, 0);
    }
    const u = Math.hypot(gx, gz); if (u < 1e-4) return; o.x -= gx; o.z -= gz; const n = (o.vx * gx + o.vz * gz) / u; if (n > 0) { o.vx -= n * gx / u; o.vz -= n * gz / u; o.hiz = Math.hypot(o.vx, o.vz); }
  }
  guncelle(d) {
    this.esitle(); this.t += d; this.kazYeri(d); golgeM.opacity = ortak.uGV.value ? 0 : 0.35; const { G } = this, S = G.saha, ek = deger(G.D, 'ekip'), uzun = KAT > 1;
    for (const y of this.l) {
      const tur = y.Y.id, robot = tur === 'robot', huy = HUY[tur], hiz = huy.v * (0.7 + 0.3 * ek); const guc = this.guc(y.Y); y.but = Math.min(y.but + guc * d, uzun ? Math.max(YAMA * YAMA * 2, guc) : Math.max(4, Math.min(60 / Z.alan, guc * 4))); y.bek -= d;
      if (y.bek <= 0) { y.bek = 0.5 + Math.random() * 0.4; if (!y.h || S.n2[y.h.j * K2X + y.h.i] === 0 || (!robot && Math.random() < 0.1)) { if (tur === 'kaz') { const k = this.kazYeri(0), a = y.no * 2.4; y.h = S.enYakin(Math.max(-57, Math.min(57, k.x + Math.cos(a) * 0.8)), Math.max(-35, Math.min(35, k.z + Math.sin(a) * 0.8))); } else { const ox = y.x - Math.sin(y.yon) * 0.6, oz = y.z - Math.cos(y.yon) * 0.6, y0 = S.enYakin(ox, oz, 2); y.h = y0 && y0.d < 0.6 ? y0 : S.enYakin(Math.max(-57, Math.min(57, y.x + Math.cos(y.no * 2.4) * 1.6)), Math.max(-35, Math.min(35, y.z + Math.sin(y.no * 2.4) * 1.6))); } } }
      const fx = -Math.sin(y.yon), fz = -Math.cos(y.yon), on = huy.on, R = y.Y.r, bx = y.x + fx * on, bz = y.z + fz * on; let yuru = 0, don = 0, yiyor = false, agizda = false;
      if (y.h) {
        // Yönü gövdenin ortasından hesaplar (ağız gövdenin önündedir: ağızdan hesaplanınca küçük bir tutamın çevresinde dönüp duruyordu). Önce olduğu yerde döner, hizalanınca yürür; fazla yaklaştıysa geri çekilir.
        const ax = y.h.x - y.x, az = y.h.z - y.z, u = Math.hypot(ax, az), f = sar(Math.atan2(-ax, -az) - y.yon), acik = S.acik(bx + fx * R, bz + fz * R); agizda = Math.hypot(y.h.x - bx, y.h.z - bz) < R * 0.85;
        if (uzun && robot && !acik) yuru = 0.32; /* çimi seyrelterek ağır ağır düz gider, dönüp yine geçer */ else if (agizda) yiyor = !robot; else if (!acik && y.but < Math.min(12 / Z.alan, guc)) yiyor = !robot; else if (robot && !acik) yuru = 1; // robot önünde çim varken düz gider, bitince döner
        else { const a = Math.abs(f); don = Math.sign(f) * Math.min(huy.don, a * 4); yuru = u < on - R * 0.5 ? (a < 0.5 ? -0.45 : 0) : a > 0.9 ? 0 : Math.cos(a) * Math.min(1, 0.25 + Math.abs(u - on) * 1.6); }
      }
      if (tur === 'keci' && (y.inat = (y.inat ?? 20 + Math.random() * 30) - d) < 0) { // keçi inatçıdır: arada çimi bırakır, kafasına göre bir yere gider, durup bakınır. Keyfi yerindeyse zıplar
        if (!y.gez) { const a = Math.random() * 6.283, r = 4 + Math.random() * 7; y.gez = { x: Math.max(-54, Math.min(54, y.x + Math.cos(a) * r)), z: Math.max(-33, Math.min(33, y.z + Math.sin(a) * r)), t: 9, bak: 1.5 + Math.random() * 2, zip: Math.random() < 0.6 ? 1 + Math.random() : 0 }; }
        const k = y.gez, ax = k.x - y.x, az = k.z - y.z, f = sar(Math.atan2(-ax, -az) - y.yon), a = Math.abs(f); k.t -= d; yiyor = agizda = false; if (Math.hypot(ax, az) < 0.7 || k.t < 0) { don = yuru = 0; if ((k.bak -= d) < 0) { y.gez = null; y.inat = 25 + Math.random() * 35; y.h = null; } } else { don = Math.sign(f) * Math.min(3, a * 4); yuru = a > 1.2 ? 0.2 : 1.45 / hiz; if (k.zip && (k.zip -= d) <= 0) { k.zip = 0; y.zip = 0; } }
      }
      if (y.kac > 0) { y.kac -= d; const f = sar(y.kacY - y.yon), a = Math.abs(f); don = Math.sign(f) * Math.min(4.5, a * 6); yuru = (a < 1.2 ? 1 : 0.35) * 2.1 / hiz; yiyor = false; } // ürktü: kenara koşar
      if (Math.abs(y.x) > 57.4 || Math.abs(y.z) > 35.8) { don = Math.max(-2.6, Math.min(2.6, sar(Math.atan2(y.x, y.z) - y.yon) * 4)); yuru = Math.max(yuru, 0.4); }
      y.w = (y.w || 0) + (don - (y.w || 0)) * Math.min(1, d * 9); y.yon = sar(y.yon + y.w * d); y.v += (yuru * hiz - y.v) * Math.min(1, d * 6); y.x += fx * y.v * d; y.z += fz * y.v * d;
      for (const q of this.l) if (q !== y) { const X = y.x - q.x, Z_ = y.z - q.z; if (X * X + Z_ * Z_ > 2.2) continue; const c = -Math.sin(q.yon), s = -Math.cos(q.yon); for (const [a, r] of GOVDE[y.Y.id]) for (const [b, p] of GOVDE[q.Y.id]) { const dx = X + fx * a - c * b, dz = Z_ + fz * a - s * b, u = Math.hypot(dx, dz) || 0.01, k = r + p - u; if (k > 0) { const m = Math.min(k, d * 1.2); y.x += dx / u * m; y.z += dz / u * m; } } } // iç içe girmesinler
      y.ac = (y.ac || 0) + d; if (y.but >= YAMA * YAMA && !y.gez) {
        const kes = (x, z, r) => { S.sifirla(uzun ? 1 : undefined); const yn = G.gorev.yon(x, z); S[uzun ? 'serp' : 'daire'](x, z, r, yn < 0 ? yonKod(fx, fz) : yn, Math.floor(y.but)); if (!S.s.n) return false; y.but -= S.s.n; y.ac = 0; yiyor = !robot; G.yardimKesti(S.s, x, z, robot); return true; };
        if (!kes(bx, bz, R) && agizda && y.h) kes(y.h.x, y.h.z, R * 0.5);
      }
      if (y.ac > 12) { y.ac = 0; y.h = S.enYakin(Math.max(-57, Math.min(57, y.x + (Math.random() - 0.5) * 8)), Math.max(-35, Math.min(35, y.z + (Math.random() - 0.5) * 8))); y.bek = 3; } // bir yere ulaşamadıysa başka yere gider
      y.yer = yiyor ? 0.5 : (y.yer || 0) - d; if (y.zip !== undefined && (y.zip += d / 0.42) >= 1) y.zip = undefined; y.m.g.position.set(y.x, y.zip ? Math.sin(y.zip * Math.PI) * 0.24 : 0, y.z); y.m.g.rotation.x = y.zip ? Math.cos(y.zip * Math.PI) * 0.22 : 0; y.m.g.rotation.y = y.yon; y.m.oyna(Math.abs(y.v) > Math.abs(y.w) * 0.12 ? y.v : Math.abs(y.w) * 0.12, this.t + y.no, y.yer > 0);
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
  /** Kameraya uzaklığa göre kürk ve ayrıntı */
  bak(kam) { const yk = Math.tan(kam.fov * Math.PI / 360) / 0.7; for (const { m } of this.l) m.uzaklik?.(m.g.position.distanceTo(kam.position) * yk); }
  /** Oyun kapalıyken geçen süre: yarı hızla, en çok 4 saat ve sahanın %4'ü. Kat kat çimde çeyrek hız, en çok %1 */
  yokken(sn) {
    const { G } = this, S = G.saha, uzun = KAT > 1; let kac = 0; for (const Y of canlilar()) kac += this.sayi(Y.id) * this.guc(Y);
    kac = Math.floor(Math.min(kac * Math.min(sn, 4 * 3600) * (uzun ? 0.25 : 0.5), TUTAM * (uzun ? 0.01 : 0.04), S.kalan * 0.5)); if (kac < (uzun ? 100 : 50 / Z.alan)) return null;
    let n = 0, altin = 0, tur = 0, x = (Math.random() - 0.5) * 80, z = (Math.random() - 0.5) * 50;
    while (n < kac && tur++ < 6000) { const h = S.enYakin(x, z); if (!h) break; S.sifirla(); S.daire(h.x, h.z, 0.75, tur & 7, kac - n); n += S.s.n; altin += S.s.altin; x = h.x + Math.cos(tur) * 0.9; z = h.z + Math.sin(tur * 1.7) * 0.9; }
    const para = (n - altin + altin * deger(G.D, 'altin')) * carpan(G.D) * YARDIMCI_PAY; G.D.para += para; G.D.ist.kazanc += para; G.D.ist.kesilen += n; return { n, para, sn };
  }
}
export { kupaDeger };
