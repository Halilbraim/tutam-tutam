// Birinci şahıs hareket. İtilen makine baktığın yöne döner; araçlar A/D ile döner, bakış serbesttir. Yaya aletlerinde göz alete göre alçalır.
import * as THREE from 'three';
import { aletBilgi, deger, kesHizi } from './ekonomi.js';
import { IC, MAKINELER, ENGEL, KALE_DUVAR, TUNEL_BLOK, itele } from './stadyum.js';
import { SAHA } from './saha.js';
import { adimBoy } from './kisi.js';

/** Araçta 3. şahıs kamera: [uzaklık, bakılan noktanın yerden yüksekliği] */
const DIS = { sifir: [4.4, 1.3], traktor: [4.6, 1.4], kanatli: [6.2, 1.7], bicer: [9.6, 2.6] };
/** Kamera burada durabilir mi: tribün duvarının içinde, kulübe ve kalenin dışında */
/** Tribün duvarının içinde kalan en yakın yer */
function iceri(x, z, m = 1) { const px = IC.x - m, pz = IC.z - m, r = IC.r - m, cx = Math.max(-(px - r), Math.min(px - r, x)), cz = Math.max(-(pz - r), Math.min(pz - r, z)), u = Math.hypot(x - cx, z - cz); return u > r ? [cx + (x - cx) / u * r, cz + (z - cz) / u * r, u - r] : [x, z, 0]; }
function bos(x, y, z) {
  if (iceri(x, z)[2] > 0.01) return false;
  const l = Math.abs(x) - SAHA.x; if (l > -0.5 && l < 2.7 && Math.abs(z) < 4.3 && y < 3) return false;
  if (y < 3.4) for (const [mx, mz, my, w, h] of ENGEL) { const dx = x - mx, dz = z - mz; if (Math.abs(dx) + Math.abs(dz) > w + h + 1.5) continue; const c = Math.cos(my), s = Math.sin(my); if (Math.abs(dx * c - dz * s) < w + 0.5 && Math.abs(dx * s + dz * c) < h + 0.5) return false; } return true;
}

// Makinelerin yere izdüşümü: [önden arkaya uzaklık (öne +), yarı genişlik]. Bıçağın genişliği geliştirmeyle büyür (b: tabla)
const GOVDE = { itmeli: { on: 1.6, b: 0.09, l: [[0.9, 0.28]] }, motorlu: { on: 2.0, b: 0.09, l: [[1.45, 0.34], [0.95, 0.3]] }, silindirli: { on: 2.1, b: 0.05, l: [[1.45, 0.34], [0.95, 0.3]] }, sifir: { on: 1.04, w: 0.46, b: 0.10, t: 0.32, l: [[0.7, 0.44], [-0.1, 0.62], [-0.75, 0.66], [-1.18, 0.34]] }, kanatli: { on: 1.82, b: 0.03, t: 0.80, l: [[0.68, 0.70], [-0.05, 0.68], [-0.75, 0.60], [-1.45, 0.52]] }, traktor: { on: 1.55, w: 0.42, b: 0.12, t: 0.35, l: [[1.0, 0.55], [-0.4, 0.77], [-1.0, 0.72], [-1.5, 0.45]] }, bicer: { on: 4.0, b: 0.08, t: 3.2, l: [[1.5, 1.0], [0.5, 1.25], [-0.5, 1.15], [-1.5, 0.95], [-2.4, 0.92], [-3.2, 0.8]] } };
/** Makinenin çevresindeki noktalar (öne, yana): duvar ve engeller hepsine bakar */
function cevre(a, g) {
  const c = GOVDE[a.id], w = a.g * g + c.b, o = [], sira = (z, w) => { const n = Math.max(1, Math.ceil(2 * w / 0.36)); for (let i = 0; i <= n; i++) o.push([z, -w + 2 * w * i / n]); };
  sira(c.on, c.w || w); if (c.t) for (const s of [-1, 1]) o.push([c.t, s * w], [c.t - 0.35, s * w]); for (const [z, y] of c.l) o.push([z, -y], [z, y]); sira(...c.l[c.l.length - 1]); return o;
}
/** Makinenin yere izdüşümü kutular hâlinde: [öne doğru başı, sonu, yarı genişlik]. Hayvanlar buna çarpar (yardimci.js) */
function kutular(a, g) {
  const c = GOVDE[a.id], w = a.g * g + c.b, z = c.l.map(q => q[0]), en = Math.max(...z), k = [[Math.min(...z), en, Math.max(...c.l.map(q => q[1]))]];
  if (!c.t) k.push([en, c.on, w]); else if (c.w) k.push([en, c.on, c.w], [c.t - 0.35, c.t, w]); else k.push([c.t, c.on, w], [en, c.t, 0.55]); return k;
}
/** Gövde (kutular) eşyanın [x, z, açı, yarı en, yarı boy] üstünde mi; üstündeyse her yönün [x, z, kayma]sı: gövdenin ve eşyanın eksenlerinde bütün gövdeyi dışarı alan en kısa yol. Yalnız değiyorsa null. */
function cikis(kut, x, z, fx, fz, [mx, mz, my, w, h], az = 0.1) {
  const c = Math.cos(my), s = Math.sin(my), dx = mx - x, dz = mz - z, eksen = [[fx, fz], [-fz, fx], [c, -s], [s, c]], ol = (q, nx, nz) => { const f = nx * fx + nz * fz, y = nz * fx - nx * fz; return [dx * nx + dz * nz - (q[0] + q[1]) / 2 * f, (q[1] - q[0]) / 2 * Math.abs(f) + q[2] * Math.abs(y) + w * Math.abs(c * nx - s * nz) + h * Math.abs(s * nx + c * nz)]; };
  if (!kut.some(q => eksen.every(n => { const [u, r] = ol(q, ...n); return Math.abs(u) < r; }))) return null;
  const l = []; for (const [nx, nz] of eksen) { let a = 0, b = 0; for (const q of kut) { const [v, p] = ol(q, -nz, nx); if (Math.abs(v) >= p) continue; const [u, r] = ol(q, nx, nz); a = Math.max(a, r + u); b = Math.max(b, r - u); } l.push([nx, nz, a], [-nx, -nz, b]); }
  return l.every(q => q[2] > az) ? l : null;
}
const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Boşta itilen makinenin en çok hızı (koşunun üçte ikisi) ve araçların gaza basınca hızı (m/sn) */
const ITIS = 3.3, GAZ = { sifir: 5.4, traktor: 5.6, kanatli: 5.3, bicer: 4.8 };
export class Oyuncu {
  constructor(G, kamera) {
    this.G = G; this.k = kamera; kamera.rotation.order = 'YXZ'; this.x = 0; this.z = 34.6; this.yon = 0; this.egim = -0.55; this.goz = 1.5; this.vx = this.vz = 0; this.hiz = 0; this.adim = 0; this.govde = 0; this.don = 0; this.sars = 0; this.nisan = new THREE.Vector3(); this.oturan = null; this.egimD = -0.24; this.uz = 0;
  }
  /** Bakış yönü (yatay birim vektör) */
  get ileri() { return [-Math.sin(this.yon), -Math.cos(this.yon)]; }
  /** Bıçağın önünde uzun çim var mı (0-1). Torba doluyken bıçak kalkar, makine çimin üstünden normal hızla geçer. */
  uzunda(a) { const { G } = this, D = G.D; if (D.torba >= G.torbaBoy() && !G.gorev.torbasiz) return 0; const [fx, fz] = this.govdeIleri, w = a.g * deger(D, 'genislik') * 0.8, x = this.x + fx * (a.on + 0.06), z = this.z + fz * (a.on + 0.06); let n = 0; for (const s of [-1, -0.5, 0, 0.5, 1]) if (!G.saha.acik(x - fz * s * w, z + fx * s * w)) n++; return n / 5; }
  get govdeIleri() { return [-Math.sin(this.govde), -Math.cos(this.govde)]; }

  otur(k) { this.G.basarim.yap('otur'); this.oturan = { ...k, t: 0, eski: [this.x, this.z] }; this.vx = this.vz = this.hiz = 0; }
  kalk() { if (!this.oturan) return; [this.x, this.z] = this.oturan.eski; this.oturan = null; }

  /** Makinenin gövdesi duvara, tünele, alım makinesine ve eşyalara girmez: değen her nokta bütün makineyi geri iter */
  carp(a, d) {
    const { G } = this, gen = deger(G.D, 'genislik'), an = a.id + gen + a.g; if (this._can !== an) { this._can = an; this._cev = cevre(a, gen); this._kut = kutular(a, gen); this._tum = a.tur === 'arac' ? this._kut : [[-0.25, this._kut[0][0], 0.25], ...this._kut]; /* itilen makinede sap ve iten kişi de gövdedendir */ } const [fx, fz] = this.govdeIleri, L = 4.6, say = G.makineSay(), en = ENGEL.filter(e => Math.hypot(e[0] - this.x, e[1] - this.z) < L + Math.hypot(e[3], e[4])), mk = MAKINELER.slice(0, say).filter(m => Math.hypot(m[0] - this.x, m[1] - this.z) < L + 3.6);
    const kutu = [...en.map(e => [e[0], e[1], e[2], e[3] + 0.1, e[4] + 0.1]), ...mk.map(m => [m[0] - 0.2 * Math.cos(m[2]), m[1] + 0.2 * Math.sin(m[2]), m[2], 3.43, 0.8])]; let gx = 0, gz = 0; this.altta = false;
    // Eşya gövdenin altında kaldıysa (yanında alet değiştirince, duvar dibinde dönünce) noktalar onu iki yana birden iter ve araç kilitlenir: gövde en kısa açık yönden bir bütün olarak çıkar
    const yan = new Set(); for (const [i, e] of kutu.entries()) { const l = cikis(this._tum, this.x, this.z, fx, fz, e); if (!l) continue; yan.add(i); this.altta = true; let iyi = null, en = Infinity; for (const [nx, nz, t] of l) { const X = this.x + nx * t, Z = this.z + nz * t; let u = t, dv = 0; for (const [o, y] of this._cev) dv = Math.max(dv, iceri(X + fx * o - fz * y, Z + fz * o + fx * y, 0.72)[2]); u += dv * 6; for (const q of kutu) if (q !== e && cikis(this._tum, X, Z, fx, fz, q)) u += 2; if (u < en) { en = u; iyi = [nx * t, nz * t]; } } gx += iyi[0]; gz += iyi[1]; }
    for (const [o, y] of this._cev) {
      const x = this.x + gx + fx * o - fz * y, z = this.z + gz + fz * o + fx * y, p = { x, z }; const [ix, iz] = iceri(x, z, 0.72); p.x = ix; p.z = iz;
      for (const [i, m] of mk.entries()) if (!yan.has(en.length + i)) itele(p, ...m, 3.35, 0.72, -0.2, 0.08); for (const [i, e] of en.entries()) if (!yan.has(i)) itele(p, ...e, 0, 0.1); itele(p, ...TUNEL_BLOK, 0, 0.05); if (Math.abs(x) > 50 && Math.abs(z) < 6) { const s = x < 0 ? 0 : 1; if (G.stad.kale[s].userData.y < 1.2) for (const e of KALE_DUVAR[s]) itele(p, ...e, 0, 0.1); }
      gx += p.x - x; gz += p.z - z;
    }
    const u = Math.hypot(gx, gz); if (u < 1e-4) return; const k = Math.min(1, 9 * d / u); this.x += gx * k; this.z += gz * k; const n = (this.vx * gx + this.vz * gz) / u; if (n < 0) { this.vx -= n * gx / u; this.vz -= n * gz / u; }
  }

  guncelle(d) {
    const { G } = this, g = G.girdi, D = G.D, a = aletBilgi(D.alet);
    if (this.oturan) { // oturuyor: baş serbest, yürüyünce kalkar
      const k = this.oturan; k.t += d; this.yon = sar(this.yon - g.bx); this.egim = Math.max(-1.2, Math.min(1.2, this.egim - g.by)); g.bx = g.by = 0; const y = Math.min(1, d * 6); this.x += (k.x - this.x) * y; this.z += (k.z - this.z) * y; this.goz += (k.y - this.goz) * y; this.hiz = 0;
      if (k.t < 0.6) this.yon = sar(this.yon + sar(k.yon - this.yon) * y); this.govde = this.yon; this.k.position.set(this.x, this.goz + Math.sin(performance.now() * 0.0013) * 0.004, this.z); this.k.rotation.set(this.egim, this.yon, 0); this.nisan.set(this.x, 0.04, this.z);
      if (k.t > 0.5 && Math.hypot(g.x, g.y) > 0.4 || G.alet.makine) this.kalk(); return;
    }
    const makine = a.tur === 'makine', arac = a.tur === 'arac';
    // Araçta bakış serbesttir: fare yalnız kamerayı, A/D (ya da çubuk) aracı çevirir. Kamera dönüşü araçla birlikte alır; bir süre fareye dokunmadan ilerlersen aracın arkasına süzülür.
    this.bakT = Math.abs(g.bx) + Math.abs(g.by) > 2e-4 ? 0 : (this.bakT || 0) + d; this.dum = arac ? (this.dum || 0) + (g.x - (this.dum || 0)) * Math.min(1, d * 7) : 0;
    const dis = arac && G.ayar.aracKam !== 'ic'; if (dis !== !!G.dis) { G.dis = dis; this.uz = 0; G.goruntuH?.kes(); document.body.classList.toggle('dis', dis); }
    this.yon = sar(this.yon - g.bx); if (dis) this.egimD = Math.max(-1.25, Math.min(0.10, this.egimD - g.by)); else this.egim = Math.max(-1.45, Math.min(1.2, this.egim - g.by)); g.bx = g.by = 0;
    const gore = (makine || arac) && a.yv ? this.uzunda(a) : 1; // kat kat çimde: bıçağın önünün ne kadarı uzun
    let v = makine || arac ? (a.yv ? 1 / (gore / a.yv + (1 - gore) / (a.v * 1.15)) : a.v) * kesHizi(D) : (g.kos ? 5.0 : 3.3) * deger(D, 'ayak');
    if (!makine && !arac && g.kes) v *= 0.62;
    this.bosta = false; // Çimin dışında (ya da dolu torbayla): makineyi iten hızlı yürür ama koşamaz, araç gaza basınca koşandan hızlıdır
    const bos_ = (makine || arac) && (D.torba >= G.torbaBoy() && !G.gorev.torbasiz || a.yv && !gore); if (makine) { const it = ITIS * deger(D, 'ayak'); v = Math.min(v, it); if (bos_ && g.kos) v = it; } else if (arac && bos_ && g.kos) this.bosta = true, v = Math.max(v, GAZ[a.id] * (0.5 + 0.5 * kesHizi(D)));
    const [fx, fz] = arac ? this.govdeIleri : this.ileri, sx = -fz, sz = fx, yan = arac ? 0 : g.x;
    let hx = (fx * g.y + sx * yan) * v, hz = (fz * g.y + sz * yan) * v; if (g.y < 0 && (makine || arac)) { hx *= 0.55; hz *= 0.55; }
    const k = 1 - Math.exp(-d * (arac ? 2.6 : makine ? 6 : 11)); this.vx += (hx - this.vx) * k; this.vz += (hz - this.vz) * k;
    this.x += this.vx * d; this.z += this.vz * d; this.hiz = Math.hypot(this.vx, this.vz);
    const fark = sar(this.yon - this.govde), dn = arac ? -this.dum * d * (a.id === 'sifir' ? 2.3 - 0.2 * Math.min(4, this.hiz) /* iki tekeri ters döner: dururken de olduğu yerde çevrilir */ : 0.75 + 0.45 * Math.min(2, this.hiz)) : Math.sign(fark) * Math.min(Math.abs(fark), d * 5); if (arac) { this.yon = sar(this.yon + dn); if (this.bakT > 2 && g.y > 0.3 && this.hiz > 0.12) this.yon = sar(this.yon - fark * Math.min(1, d * Math.min(2, this.bakT - 2))); } this.govde = sar(this.govde + dn); this.don += ((d ? dn / d : 0) - this.don) * Math.min(1, d * 8);
    if (d) { const [ix, iz] = this.govdeIleri; G.yardim.carp(this, makine || arac ? this._kut : null, arac, ix, iz, d); } // hayvanlar ve robot: içlerinden geçilmez
    // tribün duvarı ve alım makineleri
    const px = IC.x - 0.9, pz = IC.z - 0.9, r = IC.r - 0.9, cx = Math.max(-(px - r), Math.min(px - r, this.x)), cz = Math.max(-(pz - r), Math.min(pz - r, this.z)), ux = this.x - cx, uz = this.z - cz, u = Math.hypot(ux, uz); if (u > r) { this.x = cx + ux / u * r; this.z = cz + uz / u * r; }
    this.altta = false; if (makine || arac) this.carp(a, d); if (!this.altta) for (let i = 0; i < G.makineSay(); i++) itele(this, ...MAKINELER[i], 3.1, 0.75, -0.35); if (!this.altta) for (const e of ENGEL) if (Math.abs(e[0] - this.x) + Math.abs(e[1] - this.z) < 8) itele(this, ...e);
    if (Math.abs(this.x) > 50 && Math.abs(this.z) < 6) { const s = this.x < 0 ? 0 : 1; if (G.stad.kale[s].userData.y < 1.2) for (const e of KALE_DUVAR[s]) itele(this, ...e); }
    // kamera
    this.goz += (a.goz - this.goz) * Math.min(1, d * 6); this.adim += this.hiz * d * (arac ? 0.4 : 2 * Math.PI / adimBoy(this.hiz)); /* karakterin ayağı yere değdiği an π'nin katıdır */ this.sars *= Math.exp(-d * 9); if (!makine && !arac || makine) { const ay = Math.floor(this.adim / Math.PI); if (ay !== this._ay && this.hiz > 0.6) G.ses.adim(Math.abs(this.x) < 57 && Math.abs(this.z) < 36, Math.min(1.3, this.hiz / 3.3)); this._ay = ay; }
    const sl = G.ayar.sallanma === false ? 0 : 1, b = (arac ? 0.006 : 0.028) * sl, az = Math.min(1, this.hiz / 3), y = this.goz - Math.cos(this.adim * 2) * b * az + Math.sin(performance.now() * 0.06) * this.sars * 0.012 * sl;
    const gz = makine || arac ? G.alet.goz(this.yon, this.egim) : null; if (gz) this.k.position.set(gz[0], gz[1] + y - this.goz, gz[2]); else this.k.position.set(this.x, y, this.z); this.k.rotation.set(this.egim - this.sars * 0.006 * sl, this.yon, Math.cos(this.adim) * 0.004 * az * sl);
    if (dis) { // bakış noktası aracın üstündedir, kamera çevresinde serbestçe döner. Duvara, kaleye ya da kulübeye gelince yaklaşır.
      const [U, H] = DIS[a.id], c = Math.cos(this.egimD), e = -Math.sin(this.egimD), [bx, bz] = this.ileri; let u = U; while (u > 2.2 && !bos(this.x - bx * c * u, H + e * u, this.z - bz * c * u)) u -= 0.2;
      this.uz = !this.uz || u < this.uz ? u : this.uz + (u - this.uz) * Math.min(1, d * 2.5); const kisa = 1 - this.uz / U, [wx, wz] = iceri(this.x - bx * c * this.uz, this.z - bz * c * this.uz); this.k.position.set(wx, Math.max(0.45, H + e * this.uz + kisa * U * 0.24 + Math.sin(this.adim * 2) * b * az), wz); this.k.rotation.set(this.egimD - kisa * 0.55, this.yon, 0);
    }
    // nişan: bakışın yere değdiği nokta, kol boyuyla sınırlı
    const uc = Math.cos(this.egim), asagi = -Math.sin(this.egim), menzil = 2.35; let m = asagi > 0.02 ? (y - 0.08) / asagi * uc : 99; m = Math.max(0.35, Math.min(menzil, m)); const [ix, iz] = this.ileri; this.nisan.set(this.x + ix * m, 0.04, this.z + iz * m);
  }
}
