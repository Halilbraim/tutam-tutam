// Dört ayaklıların yürüyüşü: basan ayak yerde sabit kalır, kalkan ayak bir yay çizer, eklemler ona göre bükülür (iki kemikli ters kinematik).
// Düzlem: f ileri, y yukarı (metre). Açı: aşağı bakan kemik 0, ucu öne giderse artı; bu, ağın rotation.x değeriyle aynı yöndür.
const aci = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]), uz = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/** Tek bacak. eklem: duruştaki eklem noktaları (kalça, diz, [topuk,] uç); yon: diz öne mi (+1) arkaya mı (-1) bükülür; faz: adımdaki sırası (0-1); kay: omuzun ayakla birlikte kayması */
export class Bacak {
  constructor(ag, x, eklem, yon, faz, kay = 0) {
    Object.assign(this, { ag, x, e: eklem, yon, faz, kay }); this.a0 = ag.map((_, i) => aci(eklem[i], eklem[i + 1])); this.l = ag.map((_, i) => uz(eklem[i], eklem[i + 1])); this.uc = eklem[eklem.length - 1];
  }
  /** Ucu (f, y) noktasına götürür; pati: son kemiğin fazladan açısı, dy: gövdenin alçalması */
  coz(f, y, pati = 0, dy = 0) {
    const { e, l, a0, ag } = this, uc = ag.length === 3; let bf = f, by = y; if (uc) { const a = a0[2] + pati; bf = f - Math.sin(a) * l[2]; by = y + Math.cos(a) * l[2]; }
    let hf = e[0][0] + (f - this.uc[0]) * this.kay, hy = e[0][1] + dy, D = Math.hypot(bf - hf, by - hy); const en = (l[0] + l[1]) * 0.998, a = Math.atan2(bf - hf, hy - by); if (D > en) { hf = bf - Math.sin(a) * en; hy = by + Math.cos(a) * en; D = en; } D = Math.max(D, Math.abs(l[0] - l[1]) * 1.02);
    const k = Math.acos(Math.max(-1, Math.min(1, (l[0] * l[0] + D * D - l[1] * l[1]) / (2 * l[0] * D)))), a1 = a + this.yon * k, df = hf + Math.sin(a1) * l[0], dyy = hy - Math.cos(a1) * l[0], a2 = Math.atan2(bf - df, dyy - by);
    this.koy(0, hf, hy, a1); this.koy(1, df, dyy, a2); if (uc) this.koy(2, bf, by, a0[2] + pati);
  }
  koy(i, f, y, a) { const m = this.ag[i]; m.position.set(this.x, y, -f); m.rotation.x = a - this.a0[i]; }
  /** p: adım evresi (0-1), bas: ayağın yerde kaldığı pay, L: yerdeyken kat edilen yol, h: kalkış yüksekliği, g: 0 durur, 1 yürür */
  adim(p, bas, L, h, g, dy = 0, bilek = 1) {
    p = (p + this.faz) % 1; let f, y = 0, a; if (p < bas) { const q = p / bas; f = L * (0.5 - q); a = -0.45 * yum((q - 0.62) / 0.38); y = 0; }
    else { const s = (p - bas) / (1 - bas); f = L * (yum(s) - 0.5) * (1 + 0.12 * Math.sin(s * Math.PI)); y = h * Math.sin(Math.PI * Math.min(1, s * 1.04)) ** 1.2; a = -0.45 - 0.55 * Math.sin(Math.min(1, s / 0.7) * Math.PI); a = s < 0.7 ? a : -0.45 * (1 - yum((s - 0.7) / 0.28)); }
    this.coz(this.uc[0] + f * g, this.uc[1] + Math.max(0, y || 0) * g, a * g * bilek, dy);
  }
}
/** Yürürken sıra: sol arka, sol ön, sağ arka, sağ ön. Koşarken önce arkalar iter, sonra önler basar. */
export const YURU = { ar: [0, 0.5], on: [0.25, 0.75] }, KOS = { ar: [0, 0.12], on: [0.5, 0.64] };
