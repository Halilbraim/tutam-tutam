import { t } from './dil.js';
// Sahanın kendisi: 115,2 × 72 m, zorluğa göre 1,3 / 3,3 / 13,3 milyon hücre. Her hücrede üst üste KAT tutam çim vardır; makas her geçişte üsttekini alır.
// Bu dosyada ekran kodu yoktur; test/saha.mjs onu tarayıcısız dener.

export const EN = 115.2, BOY = 72;     // metre
// Saha hep aynı büyüklükte; zorluk tutamların sıklığını değiştirir. Eski kayıtlar 'orta'dır.
export const IZGARA = { kolay: { x: 1440, z: 900, parca: 36 }, orta: { x: 2304, z: 1440, parca: 72 }, zor: { x: 4608, z: 2880, parca: 72 } };
// Aşağıdakiler boyutKur ile değişir (ES modülünde dışa verilen `let` canlıdır); hiçbir dosya bunları başta kopyalamamalı.
export let GX, GZ, H, TOPLAM, K1X, K1Z, K2X, K2Z, PARCA, PX, PZ, KAT, TUTAM, YAMA;
/** kat: bir hücrede üst üste kaç tutam var. 2.2 ve öncesinin kayıtlarında 1. TUTAM: sahadaki bütün tutamlar. YAMA: serpme kesimin bir ısırığının kenarı (hücre); kayıt küçük kalsın diye 3'lük öbeklere oturur */
export function boyutKur(ad, kat = 1) {
  const g = IZGARA[ad] || IZGARA.orta; GX = g.x; GZ = g.z; H = EN / GX; TOPLAM = GX * GZ; KAT = kat; TUTAM = TOPLAM * KAT; YAMA = kat > 1 && ad !== 'kolay' ? 3 : 1; // H: hücre kenarı (m)
  K1X = GX / 3; K1Z = GZ / 3; K2X = GX / 9; K2Z = GZ / 9;
  PARCA = g.parca; PX = GX / PARCA; PZ = GZ / PARCA; // ekran kartına PARCA kenarlı parçalar hâlinde gönderilir (9'un katı)
}
boyutKur('orta');

// Hücre baytı: 128 = hâlâ uzun, 64 = altın; uzun hücrede alttaki altı bit = kesilen kat sayısı, bitmiş hücrede 0-7 = biçilme yönü
export const DIK = 128, ALTIN = 64;
/** Kayan nişanın erişimi (m): makas ve misinada kestiği dairenin kenarından, yayda yayın ortasından */
export const YAKIN = 0.15, YAKIN_YAY = 0.3;

// Futbol sahası ölçüleri (m)
export const SAHA = { x: 52.5, z: 34, yuvarlak: 9.15, cezaX: 16.5, cezaZ: 20.16, altiX: 5.5, altiZ: 9.16, nokta: 11 };

export const BOLGELER = [
  t('Orta yuvarlak'), t('Batı ceza sahası'), t('Doğu ceza sahası'),
  t('Kuzeybatı çeyreği'), t('Kuzeydoğu çeyreği'), t('Güneybatı çeyreği'), t('Güneydoğu çeyreği'), t('Saha kenarı'),
];

export function bolgeBul(x, z) {
  const ax = Math.abs(x), az = Math.abs(z);
  if (ax > SAHA.x || az > SAHA.z) return 7;
  if (x * x + z * z < SAHA.yuvarlak * SAHA.yuvarlak) return 0;
  if (ax > SAHA.x - SAHA.cezaX && az < SAHA.cezaZ) return x < 0 ? 1 : 2;
  return 3 + (x < 0 ? 0 : 1) + (z < 0 ? 0 : 2);
}

export function karma(a, b) { // tohumlu tamsayı karma, 0-1
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x3c6ef372, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const TERS = Object.fromEntries([...ABC].map((c, i) => [c, i]));
const YON = Array.from({ length: 8 }, (_, i) => [Math.round(127.5 + 127.5 * Math.cos(i * Math.PI / 4)), Math.round(127.5 + 127.5 * Math.sin(i * Math.PI / 4))]);

/** Biçilen zeminin düzeni: kale çizgisine paralel, eşit şeritler (ceza sahasında 3, aradaki 72 metrede 12). Kesen nasıl yürürse yürüsün şeritler düz çıkar. */
export function bantYon(x) { const a = Math.abs(x), n = a < 36 ? Math.floor(a / 6) : 6 + Math.floor((a - 36) / 5.5); return (x < 0 ? n + 1 : n) & 1 ? 2 : 6; }
export const yonKod = (dx, dz) => (Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) & 7;

export class Saha {
  constructor() {
    this.h = new Uint8Array(TOPLAM);
    this.k1 = new Uint8Array(K1X * K1Z * 4); this.n1 = new Uint8Array(K1X * K1Z);
    this.k2 = new Uint8Array(K2X * K2Z * 4); this.n2 = new Uint8Array(K2X * K2Z);
    this.m1 = new Uint16Array(K1X * K1Z); this.m2 = new Uint16Array(K2X * K2Z); // öbekte kalan tutamlar (n1, n2 uzun hücre sayısı)
    this.iz = new Uint8Array(K1X * K1Z); // kat kat çimde öbeğin son biçilme yönü + 1; 0 = el değmemiş (siparişler buna bakar)
    this.kat = KAT; this.derin = Infinity; this.bolge = new Uint8Array(TOPLAM);
    this.bolgeTop = new Array(8).fill(0);
    for (let j = 0, i = 0; j < GZ; j++) for (let k = 0; k < GX; k++, i++) {
      const b = bolgeBul((k + 0.5) * H - EN / 2, (j + 0.5) * H - BOY / 2);
      this.bolge[i] = b; this.bolgeTop[b] += KAT;
    }
    this.kirli = new Uint8Array(PX * PZ);
    this.bant = Uint8Array.from({ length: GX }, (_, k) => bantYon((k + 0.5) * H - EN / 2));
    this.dama = null; // silindirli makine: şeritler enine de bölünür (damaKur)
    this.desenYon = null; // sipariş varsa: (x, z) -> istenen yön ya da -1 (gorev.js)
    this.satir = new Array(GZ); this.satirKirli = new Uint8Array(GZ);
    this.kalan = 0; this.bolgeKalan = new Array(8).fill(0);
    // son kesimin sonucu; çağıran okur
    this.s = { n: 0, altin: 0, bolge: new Array(8).fill(0) };
  }

  altinMi(k1, tohum) { return karma(k1, tohum) < 1 / 460; }

  /** Çimi baştan uzatır; `veri` verilirse kayıtlı hâline getirir. duzle: 2.1 ve öncesinin kaydı, şeritler yürünen yöne göre yamuktu */
  kur(tohum, veri, duzle = false) {
    const { h, bolge } = this;
    h.fill(DIK);
    for (let b = 0; b < K1Z; b++) for (let a = 0; a < K1X; a++) if (this.altinMi(b * K1X + a, tohum)) {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) h[(b * 3 + j) * GX + a * 3 + i] = DIK | ALTIN;
    }
    if (veri) this._coz(veri);
    if (veri && duzle) for (let j = 0, i = 0; j < GZ; j++) for (let k = 0; k < GX; k++, i++) if (!(h[i] & DIK) && !(this.desenYon?.((k + 0.5) * H - EN / 2, (j + 0.5) * H - BOY / 2) >= 0)) h[i] = this.bant[k];
    this.kalan = 0; this.bolgeKalan.fill(0);
    this.n1.fill(0); this.n2.fill(0); this.k1.fill(0); this.k2.fill(0); this.m1.fill(0); this.m2.fill(0); this.iz.fill(0);
    for (let j = 0, i = 0; j < GZ; j++) for (let k = 0; k < GX; k++, i++) {
      const v = h[i], a = ((j / 3) | 0) * K1X + ((k / 3) | 0), b = ((j / 9) | 0) * K2X + ((k / 9) | 0);
      if (v & DIK) {
        const r = KAT - (v & 63); this.kalan += r; this.bolgeKalan[bolge[i]] += r; this.n1[a]++; this.n2[b]++; this.m1[a] += r; this.m2[b] += r;
        if (v & ALTIN) this.k1[a * 4 + 3] = 128;
        if (v & 63) this._isaret(a, b, this.bant[k]);
      } else { if (KAT > 1) this.iz[a] = (v & 7) + 1; const y = YON[v & 7]; this.k1[a * 4 + 1] = this.k2[b * 4 + 1] = y[0]; this.k1[a * 4 + 2] = this.k2[b * 4 + 2] = y[1]; }
    }
    for (let a = 0; a < this.n1.length; a++) { this.k1[a * 4] = this.n1[a] * 255 / 9; this._boy(this.k1, a, this.n1[a], this.m1[a]); }
    for (let b = 0; b < this.n2.length; b++) { this.k2[b * 4] = this.n2[b] * 255 / 81; this._boy(this.k2, b, this.n2[b], this.m2[b]); }
    this.kirli.fill(1); this.satirKirli.fill(1);
  }

  get kesilen() { return TUTAM - this.kalan; }
  get oran() { return this.kesilen / TUTAM; }

  /** Her kesimden önce. derin: hücre başına en çok kaç kat alınacağı (verilmezse dibine kadar). Sahanın son parçasında her geçiş dibine iner, dağınık kalan tutamlar uzamasın */
  sifirla(derin = Infinity) { const s = this.s; s.n = s.altin = 0; s.bolge.fill(0); this.dama = null; this.derin = this.oran > 0.985 ? Infinity : derin; return s; }
  /** Silindirli makinenin bastığı dama deseni: boyuna şeritler her altı metrede bir enine yer değiştirir (2 ile 6'nın farkı 4'tür). sifirla'dan sonra çağrılır */
  damaKur() { this.dama = this._dama ||= Uint8Array.from({ length: GZ }, (_, j) => { const z = Math.abs((j + 0.5) * H - BOY / 2); return Math.floor((z + 3) / 6) & 1 ? 4 : 0; }); }
  /** Öbeğin dördüncü baytı: 128 = altın, altındaki yedi bit = uzun kalanların ortalama boyu */
  _boy(k, a, n, m) { const p = a * 4 + 3; k[p] = n ? (k[p] & 128) + Math.round(127 * m / (n * KAT)) : 0; }

  /** Öbeğin görünen yönü: yarım kesilmiş çimde de şerit seçilir */
  _isaret(a, b, yon) { const y = YON[yon]; this.iz[a] = yon + 1; this.k1[a * 4 + 1] = this.k2[b * 4 + 1] = y[0]; this.k1[a * 4 + 2] = this.k2[b * 4 + 2] = y[1]; }
  /** Bu noktadan makas geçti mi: tek kat çimde dibine kadar kesilmiş, kat kat çimde en az bir kat alınmış */
  gecildi(x, z) { if (KAT === 1) return this.acik(x, z); const a = Math.floor((x + EN / 2) / (H * 3)), b = Math.floor((z + BOY / 2) / (H * 3)); return a < 0 || b < 0 || a >= K1X || b >= K1Z || this.iz[b * K1X + a] > 0; }
  /** Siparişin karesindeki izleri okur; `yeni` verilirse onu yazar (dizi ya da sıfırlamak için 0) */
  izler(g, yeni) {
    const O = H * 3, q = [g.x - g.e / 2 + EN / 2, g.x + g.e / 2 + EN / 2, g.z - g.e / 2 + BOY / 2, g.z + g.e / 2 + BOY / 2].map(v => Math.floor(v / O)), l = []; let n = 0;
    for (let j = Math.max(0, q[2]); j <= Math.min(K1Z - 1, q[3]); j++) for (let i = Math.max(0, q[0]); i <= Math.min(K1X - 1, q[1]); i++, n++) {
      const a = j * K1X + i; if (yeni === undefined) { l.push(this.iz[a]); continue; } const v = yeni ? yeni[n] || 0 : 0; this.iz[a] = v; if (!this.n1[a]) continue; const y = v ? YON[v - 1] : [128, 128]; this.k1[a * 4 + 1] = y[0]; this.k1[a * 4 + 2] = y[1]; this.kirli[((j * 3 / PARCA) | 0) * PX + ((i * 3 / PARCA) | 0)] = 1;
    } return l;
  }

  /** Siparişin içinde oyuncunun yönü sayılır (bir adım sapma düzeltilir, desen keskin çıksın); dışında zemin kendi şeridini alır */
  _yon(k, j, yon) { const d = this.desenYon ? this.desenYon((k + 0.5) * H - EN / 2, (j + 0.5) * H - BOY / 2) : -1; if (d < 0) return this.dama ? this.bant[k] ^ this.dama[j] : this.bant[k]; const f = (yon - d) & 7; return f < 2 || f > 6 ? d : yon; }
  _kes(k, j, yon, sinir = Infinity) {
    const i = j * GX + k, v = this.h[i], s = this.s, r = KAT - (v & 63), n = Math.min(r, this.derin, sinir);
    const b = this.bolge[i], a1 = ((j / 3) | 0) * K1X + ((k / 3) | 0), a2 = ((j / 9) | 0) * K2X + ((k / 9) | 0);
    this.kalan -= n; this.bolgeKalan[b] -= n; s.n += n; s.bolge[b] += n; this.m1[a1] -= n; this.m2[a2] -= n;
    if (v & ALTIN) s.altin += n;
    yon = this._yon(k, j, yon); if (KAT > 1) this._isaret(a1, a2, yon);
    if (n < r) this.h[i] = v + n;
    else {
      this.h[i] = yon; const y = YON[yon], p = a1 * 4, q = a2 * 4;
      this.k1[p] = --this.n1[a1] * 255 / 9; this.k1[p + 1] = y[0]; this.k1[p + 2] = y[1];
      this.k2[q] = --this.n2[a2] * 255 / 81; this.k2[q + 1] = y[0]; this.k2[q + 2] = y[1];
    }
    this._boy(this.k1, a1, this.n1[a1], this.m1[a1]); this._boy(this.k2, a2, this.n2[a2], this.m2[a2]);
    this.kirli[((j / PARCA) | 0) * PX + ((k / PARCA) | 0)] = 1; this.satirKirli[j] = 1;
  }

  /** (x0..x1, z0..z1) kutusunda `ic(x, z)` doğru olan dik tutamları keser; en çok `sinir` kadar. */
  _tara(x0, z0, x1, z1, yon, sinir, ic) {
    const k0 = Math.max(0, Math.floor((x0 + EN / 2) / H)), k1 = Math.min(GX - 1, Math.floor((x1 + EN / 2) / H));
    const j0 = Math.max(0, Math.floor((z0 + BOY / 2) / H)), j1 = Math.min(GZ - 1, Math.floor((z1 + BOY / 2) / H));
    const s = this.s, h = this.h;
    for (let j = j0; j <= j1; j++) for (let k = k0, i = j * GX + k0; k <= k1; k++, i++) {
      if (!(h[i] & DIK)) continue;
      if (s.n >= sinir) return s;
      if (ic((k + 0.5) * H - EN / 2, (j + 0.5) * H - BOY / 2)) this._kes(k, j, yon, sinir - s.n);
    }
    return s;
  }

  /** Dairenin içinden rastgele ısırıklarla en çok `n` tutam: misina ve yardımcılar çimi eşit seyreltir, köşeden başlayıp dibine inmez */
  serp(x, z, r, yon, n) {
    const s = this.s, p = n < YAMA * YAMA ? 1 : YAMA; for (let i = n + 12; i > 0 && s.n + p * p <= n; i--) {
      const a = Math.random() * 6.2832, q = r * Math.sqrt(Math.random()), k = Math.floor((x + Math.cos(a) * q + EN / 2) / H), j = Math.floor((z + Math.sin(a) * q + BOY / 2) / H);
      if (k < 0 || j < 0 || k >= GX || j >= GZ || !(this.h[j * GX + k] & DIK)) continue; const k0 = k - k % p, j0 = j - j % p; if (p > 1 && Math.hypot((k0 + p / 2) * H - EN / 2 - x, (j0 + p / 2) * H - BOY / 2 - z) > r + H * 0.5) continue; // ısırık dairenin dışına taşmasın, güç oraya gitmesin
      for (let b = j0; b < j0 + p; b++) for (let c = k0; c < k0 + p; c++) if (this.h[b * GX + c] & DIK) this._kes(c, b, yon, 1);
    }
    return s.n ? s : this.daire(x, z, r, yon, n); // iyice seyrekse tek tek toplar
  }

  /** Bıçağın iki kare arasında üstünden geçtiği hücreler. Her hücre bir geçişte yalnız bir kez kesilir. e: bıçağın önceki yeri ve yönü [x, z, fx, fz] */
  gecis(e, x, z, fx, fz, g, yon, sinir = Infinity) {
    const R = g + 0.1; return this._tara(Math.min(e[0], x) - R, Math.min(e[1], z) - R, Math.max(e[0], x) + R, Math.max(e[1], z) + R, yon, sinir, (a, b) => { const u = a - x, v = b - z; return u * fx + v * fz <= 0 && (a - e[0]) * e[2] + (b - e[1]) * e[3] > 0 && Math.abs(u * fz - v * fx) < g; });
  }

  daire(x, z, r, yon, sinir = Infinity) {
    const rr = r * r;
    return this._tara(x - r, z - r, x + r, z + r, yon, sinir, (a, b) => (a - x) * (a - x) + (b - z) * (b - z) < rr);
  }

  /** Oyuncunun önündeki yay: merkez açı `yon0` (rad, +x'ten), yarım açılar a0..a1, yarıçap r0..r1. */
  yay(x, z, yon0, a0, a1, r0, r1, yon, sinir = Infinity) {
    const cx = Math.cos(yon0), cz = Math.sin(yon0);
    return this._tara(x - r1, z - r1, x + r1, z + r1, yon, sinir, (a, b) => {
      const dx = a - x, dz = b - z, d = dx * dx + dz * dz;
      if (d < r0 * r0 || d > r1 * r1) return false;
      const t = Math.atan2(cx * dz - cz * dx, cx * dx + cz * dz);
      return t >= a0 && t <= a1;
    });
  }

  /** Makinenin iki kare arasında süpürdüğü şerit: a'dan b'ye, yarı genişlik g. Bıçağın doğrultusu `yon0`. */
  serit(ax, az, bx, bz, yon0, g, boy, yon, sinir = Infinity) {
    const fx = Math.cos(yon0), fz = Math.sin(yon0), L = Math.hypot(bx - ax, bz - az), adim = Math.max(1, Math.ceil(L / 0.25));
    const R = Math.hypot(g, boy);
    for (let n = 1; n <= adim; n++) {
      const x = ax + (bx - ax) * n / adim, z = az + (bz - az) * n / adim, yb = boy + L / adim / 2;
      this._tara(x - R - 0.2, z - R - 0.2, x + R + 0.2, z + R + 0.2, yon, sinir, (a, b) => {
        const dx = a - x, dz = b - z;
        return Math.abs(dx * fx + dz * fz) < yb && Math.abs(dx * fz - dz * fx) < g;
      });
      if (this.s.n >= sinir) break;
    }
    return this.s;
  }

  /** Dairenin içinde dik çim var mı? */
  dikVar(x, z, r) {
    const k0 = Math.max(0, Math.floor((x - r + EN / 2) / H)), k1 = Math.min(GX - 1, Math.floor((x + r + EN / 2) / H)), j0 = Math.max(0, Math.floor((z - r + BOY / 2) / H)), j1 = Math.min(GZ - 1, Math.floor((z + r + BOY / 2) / H));
    for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) if (this.h[j * GX + k] & DIK && Math.hypot((k + 0.5) * H - EN / 2 - x, (j + 0.5) * H - BOY / 2 - z) < r) return true;
    return false;
  }

  bolgeTemizle(b) {
    this.derin = Infinity;
    for (let i = 0; i < TOPLAM; i++) if (this.bolge[i] === b && this.h[i] & DIK) this._kes(i % GX, (i / GX) | 0, 0);
    return this.s;
  }

  /** (x, z) çevresindeki 15 cm'lik karede çim kaldı mı? */
  acik(x, z) {
    const a = Math.floor((x + EN / 2) / (H * 3)), b = Math.floor((z + BOY / 2) / (H * 3));
    if (a < 0 || b < 0 || a >= K1X || b >= K1Z) return true;
    return this.n1[b * K1X + a] === 0;
  }

  /** En yakın dik çimin yeri. 45 cm'lik öbekleri halka halka gezer, yalnız daha yakın olabilecek öbeğin içine bakar. */
  enYakin(x, z, enUzak = K2X + K2Z) {
    const O = H * 9, a = Math.max(0, Math.min(K2X - 1, Math.floor((x + EN / 2) / O))), b = Math.max(0, Math.min(K2Z - 1, Math.floor((z + BOY / 2) / O)));
    let iyi = null, u = Infinity;
    for (let r = 0; r <= enUzak; r++) {
      if ((r - 1) * O > u) break;
      for (let j = b - r; j <= b + r; j++) {
        if (j < 0 || j >= K2Z) continue;
        const kenar = j === b - r || j === b + r;
        for (let i = a - r; i <= a + r; i += kenar ? 1 : 2 * r || 1) {
          if (i < 0 || i >= K2X || !this.n2[j * K2X + i]) continue;
          const x0 = i * O - EN / 2, z0 = j * O - BOY / 2; // öbeğe olan en kısa uzaklık
          if (Math.hypot(Math.max(x0 - x, 0, x - x0 - O), Math.max(z0 - z, 0, z - z0 - O)) >= u) continue;
          for (let q = 0; q < 9; q++) for (let p = 0; p < 9; p++) if (this.h[(j * 9 + q) * GX + i * 9 + p] & DIK) {
            const wx = x0 + (p + 0.5) * H, wz = z0 + (q + 0.5) * H, d = Math.hypot(wx - x, wz - z); if (d < u) { u = d; iyi = { x: wx, z: wz, d, i, j }; }
          }
        }
      }
    }
    return iyi;
  }

  /** Aletin (x, z)'ye konan izindeki uzun hücreler. ic(dx, dz): izin merkezine göre o nokta bıçağın altında mı, R: izi içine alan yarıçap. Sonuç `_iz`: n uzun, y yarım kesilmiş, t bütün hücreler (saha dışındakiler de) */
  izSay(x, z, R, ic) {
    const s = this._iz ||= { n: 0, y: 0, t: 0 }, h = this.h; s.n = s.y = s.t = 0;
    for (let j = Math.floor((z - R + BOY / 2) / H), j1 = Math.floor((z + R + BOY / 2) / H); j <= j1; j++) for (let k = Math.floor((x - R + EN / 2) / H), k1 = Math.floor((x + R + EN / 2) / H); k <= k1; k++) {
      if (!ic((k + 0.5) * H - EN / 2 - x, (j + 0.5) * H - BOY / 2 - z)) continue; s.t++; if (k < 0 || j < 0 || k >= GX || j >= GZ) continue;
      const v = h[j * GX + k]; if (v & DIK) { s.n++; if (v & 63) s.y++; }
    } return s;
  }
  /** Elle kesilen aletlerin kayan nişanı. Bakılan yerin `yeter` kadarı uzunsa (0: tek tutam bile varsa) orası kesilir, nişan kıpırdamaz. Değilse `menzil` içindeki en yakın uzun tutam izin içinde kalacak biçimde en dolu yere kayar:
   *  bakılana en yakın çim önce biter, arkada ince şerit kalmaz. Yakında uzun çim yoksa bakılan yer döner. */
  yanas(x, z, R, menzil, ic, yeter = 0.7) {
    const s = this.izSay(x, z, R, ic), n0 = s.n, t0 = s.t || 1; if (n0 && n0 >= yeter * t0) return { x, z, n: n0, kaydi: false };
    const y = this.enYakin(x, z, Math.ceil(menzil / (H * 9))); if (!y || y.d > menzil) return { x, z, n: n0, kaydi: false };
    let iyi = null, p = -1e9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { // merkez, en yakın tutamın çevresinde gezer
      const a = i * R / 4, b = j * R / 4; if (!ic(-a, -b)) continue; const cx = y.x + a, cz = y.z + b, u = Math.hypot(cx - x, cz - z); if (u > menzil) continue; this.izSay(cx, cz, R, ic);
      const q = (s.n + 0.15 * s.y) / t0 - 0.35 * u / menzil; if (q > p) { p = q; iyi = { x: cx, z: cz, n: s.n, kaydi: true }; } // başlanmış öbek önce biter
    } return iyi || { x, z, n: n0, kaydi: false };
  }

  // Kayıt: her satır "değer × uzunluk" dizisi olarak sıkışır (0-7 = biçilme yönü, 8 = el değmemiş, 9 ve üstü = bir, iki… katı alınmış). Üstündekiyle aynı satır boş yazılır.
  yaz() {
    const B = 8 + KAT;
    for (let j = 0; j < GZ; j++) if (this.satirKirli[j]) {
      let t = '', o = -1, n = 0;
      const ekle = () => { let v = n * B + o; while (v > 31) { t += ABC[32 | (v & 31)]; v = Math.floor(v / 32); } t += ABC[v]; };
      for (let i = j * GX, son = i + GX; i < son; i++) {
        const v = this.h[i] & DIK ? 8 + (this.h[i] & 63) : this.h[i] & 7;
        if (v === o) n++; else { if (n) ekle(); o = v; n = 1; }
      }
      ekle();
      this.satir[j] = t; this.satirKirli[j] = 0;
    }
    let o = null; return this.satir.map(t => { const a = KAT > 1 && t === o; o = t; return a ? '' : t; }).join('.');
  }

  _coz(veri) {
    const sat = veri.split('.'), B = 8 + KAT;
    if (sat.length !== GZ) throw Error('saha kaydı bozuk');
    for (let j = 0; j < GZ; j++) {
      if (!sat[j] && j && KAT > 1) sat[j] = sat[j - 1];
      let i = j * GX, v = 0, k = 1; const son = i + GX;
      for (const c of sat[j]) {
        const b = TERS[c]; if (b === undefined) throw Error('saha kaydı bozuk');
        v += (b & 31) * k;
        if (b & 32) { k *= 32; continue; }
        const d = v % B, n = (v - d) / B; v = 0; k = 1;
        if (i + n > son) throw Error('saha kaydı bozuk');
        if (d < 8) this.h.fill(d, i, i + n); else if (d > 8) for (let q = i; q < i + n; q++) this.h[q] += d - 8;
        i += n;
      }
      if (i !== son) throw Error('saha kaydı bozuk');
    }
  }
}
