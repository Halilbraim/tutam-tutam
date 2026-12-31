// Oyuncunun karakteri (modeller: blender/kisi.py). Tek iskelet: araçta oturur, itilen makinenin arkasında yürür.
// Kollar makineyi tutan ellere, bacaklar ayağın bastığı yere iki kemikli ters kinematikle uzanır. Birinci şahısta baş çizilmez, gölgesi düşer.
import * as THREE from 'three';
import { modelGeo, modelMalzeme, modelMesh, seyrelt, ESKI } from './model.js';
import { KABART } from './el.js';

const V = (...a) => new THREE.Vector3(...a), UST = 0.285, ON = 0.275, UYLUK = 0.43, KAVAL = 0.425, BILEK = 0.095, OMUZ = V(0.180, 0.466, -0.002), BOYUN = V(0, 0.530, 0.012), KALCA = V(0.092, -0.005, -0.012);
/** Boyun kökünden göze: [yukarı, öne, eğilince eklenen öne]. Göz boynun önünde kalır ki kendine bakınca yakanın içi görünmesin. */
export const GOZ = [0.155, 0.10, 0.09];
const _w = V(), _d = V(), _k = V(), _o = V(), _y = V(), _x = V(), _z = V(), _p = V(), _m = new THREE.Matrix4(), kis = (x, a, b) => Math.max(a, Math.min(b, x)), yum = x => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };

// ---- Kumaşlar. Köşe kanalları (blender/kisi.py): vR renk çarpanı, vM.y pürüz, vM.z kumaşın türü, vM.w hangi renk (1 ana, .5 ikinci, 0 kendi rengi)
const KUMAS_FT = ESKI + 'uniform vec3 uAna, uIki, uBic;\n', KUMAS = `
  float mMetal = 0., mPuruz = vM.y, elY = 0., tur = vM.z, px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0007, .0022, px); vec3 kc = vM.w > .75 ? uAna : vM.w > .25 ? uIki : vec3(1.);
  float ka = atan(vNes.x / uBic.x, -vNes.z / uBic.y) * uBic.z, sk = px * uBic.z * 2. / (uBic.x + uBic.y), g1 = eg(vNes * 21.), g2 = eg(vNes * 88. + 3.), tuy = eg(vNes * 760.); mr *= kc;
  if (tur > .1 && tur < .3) { // örgü: her ilmek bir "V"
    float v = abs(fract(ka) - .5), sr = vNes.y * 350. + v * 1.7, ork = 1. - smoothstep(.28, .75, max(sk, px * 350.)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork) * mix(1., 1. - .75 * smoothstep(.30, .5, v), ork); mr *= (.70 + .50 * il) * (.90 + .16 * g1 + .10 * tuy * yak); elY = .00048 * il * ork; mPuruz = .96;
  } else if (tur > .3 && tur < .5) { // lastik
    float ork = 1. - smoothstep(.3, .9, sk * .5), rb = mix(.5, .5 + .5 * cos(ka * 3.14159), ork); mr *= (.50 + .62 * rb) * (.92 + .14 * g1); elY = .0009 * rb * ork; mPuruz = .95;
  } else if (tur > .5 && tur < .7) { // dokuma: çapraz dimi
    float d = (ka * 1.5 + vNes.y * 620.), ork = 1. - smoothstep(.25, .7, max(sk * 1.5, px * 620.)), tw = mix(.5, .5 + .5 * sin(d * 6.2832), ork); mr *= (.84 + .20 * tw) * (.86 + .22 * g1 + .10 * g2); mr += kc * .10 * smoothstep(.62, .9, g2) * yak + .0022 * tuy * yak; elY = .00018 * tw * ork + .0006 * g2 * yak; mPuruz = .90;
  } else if (tur > .7 && tur < .9) { // deri: ince gren, sürtünen yerde açılır
    float gr = eg(vNes * 520.), as = smoothstep(.55, .80, g2 * .55 + g1 * .45); mr = mix(mr * (.82 + .30 * gr), mr * 1.5 + vec3(.020, .015, .010), as * .45); elY = .00030 * gr + .0003 * g2; mPuruz = mix(.40, .72, as) + .10 * (gr - .5);
  } else if (tur > .9) { // yansıtıcı bant: cam boncuklu, balık sırtı baskılı
    float b = .5 + .5 * sin((ka + abs(fract(vNes.y * 90.) - .5) * 3.) * 6.2832); mr *= .80 + .22 * b * yak + .10 * tuy; mPuruz = .28; mMetal = .35;
  }`;
/** Düğme, tişört, pantolon… hepsi aynı gölgelendirici; renkler parça başına. bic: [yarı en, yarı derinlik, radyan başına ilmek] */
const kumas = (u, bic) => modelMalzeme({ ad: 'kisi', ft: KUMAS_FT, boya: KUMAS, f: KABART, u: { uEski: { value: 0 }, uAna: u[0], uIki: u[1], uBic: { value: V(...bic) } } });
const TUR = 2 * Math.PI, renk = h => ({ value: new THREE.Color(h) });
/** Varsayılan görünüş */
export const GORUNUM = { ust: 'ceket', ustA: '#39383c', ustB: '#a3a3a6', pant: '#303138', serit: '#303138', bot: '#3a322c' };

/** Kemiği a'dan b'ye uzatır: yerel -y kemiğin boyu, -z eklemin baktığı yön */
function uzat(m, a, b, on) { m.position.copy(a); _y.subVectors(a, b).normalize(); _x.crossVectors(on, _y).normalize(); _z.crossVectors(_x, _y); m.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
/** İki kemik: a'dan b'ye, eklem `yon` tarafına bükülür. Eklemin yerini döndürür; yetişmezse b'yi kısaltır. */
function eklem(a, b, l1, l2, yon, o) { _d.subVectors(b, a); let u = _d.length(); _d.divideScalar(u || 1); const en = (l1 + l2) * 0.997; if (u > en) { u = en; b.copy(a).addScaledVector(_d, u); } u = Math.max(u, Math.abs(l1 - l2) * 1.05); const k = (l1 * l1 + u * u - l2 * l2) / (2 * u), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _k.copy(yon).addScaledVector(_d, -yon.dot(_d)).normalize(); return o.copy(a).addScaledVector(_d, k).addScaledVector(_k, h); }

export class Kisi {
  /** ref: karakterin içinde durduğu grup (ileri -z), eller: makineyi tutan El'ler */
  constructor(ref, eller = [], tel = false) {
    const G = ad => tel ? seyrelt(modelGeo(ad), 0.0016) : modelGeo(ad), r = this.r = { ustA: renk(GORUNUM.ustA), ustB: renk(GORUNUM.ustB), pant: renk(GORUNUM.pant), serit: renk(GORUNUM.serit), bot: renk(GORUNUM.bot) }, ustR = [r.ustA, r.ustB], altR = [r.pant, r.serit], bacakM = kumas(altR, [1, 1, 144 / TUR]), kolM = kumas(ustR, [1, 1, 128 / TUR]);
    this.G = G; this.ref = ref; this.eller = eller; this.t = 0; this.by = 0; this.faz = 0; this.yur = 0; this.yon = V(0, 0, -1); this.kalcaY = 0; this.goz = [1.6, 0]; const g = this.g = new THREE.Group(), mesh = (ad, m) => { const q = ad ? new THREE.Mesh(G(ad), m) : new THREE.Mesh(undefined, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; g.add(q); return q; }, cift = (ad, m) => [1, -1].map(s => { const q = mesh(ad, m); q.scale.x = s; return q; });
    this.kalca = mesh('kisi_kalca', kumas(altR, [0.17, 0.12, 330 / TUR])); this.uyluk = cift('kisi_uyluk', bacakM); this.kaval = cift('kisi_kaval', bacakM); this.bot = cift('kisi_bot', kumas([r.bot, r.bot], [1, 1, 60 / TUR]));
    this.govde = mesh(null, kumas(ustR, [0.17, 0.12, 330 / TUR])); this.ust = cift(null, kolM); this.on = cift(null, kolM); this.bas = modelMesh('surucu_bas'); this.bas.castShadow = this.bas.receiveShadow = true; this.bas.rotation.order = 'YXZ'; g.add(this.bas); this.giydir(GORUNUM); ref.add(g); for (const e of eller) e.kes(0.062);
  }
  giydir(o) { this.gor = o; for (const k in this.r) this.r[k].value.set(o[k]); const kol = o.ust === 'ceket' ? 'ceket' : 'kazak'; this.govde.geometry = this.G('kisi_govde_' + o.ust); for (const q of this.ust) q.geometry = this.G('kisi_ust_' + kol); for (const q of this.on) q.geometry = this.G('kisi_on_' + kol); }
  /** Birinci şahıs: baş kameraya görünmez, yalnız gölgesi düşer (gölge haritası katmanı goruntu.js KAT_GOLGE) */
  birinci(v) { for (const k of [0, 5]) v ? this.bas.layers.disable(k) : this.bas.layers.enable(k); }

  /** Oturur. kalca: [y, z]; egim: öne yatma (derece); diz, bilek: sağ bacağın noktaları (sol aynalanır) */
  otur({ kalca, egim, diz, bilek, ayak = 0 }) {
    this.kalca.position.set(0, kalca[0], kalca[1]); this.kalca.rotation.x = 0.10; this.egim = egim * Math.PI / 180;
    for (const i of [0, 1]) { const s = i ? -1 : 1; this.bacak(i, _w.set(bilek[0] * s, bilek[1], bilek[2]), _z.set((diz[0] - KALCA.x) * s, diz[1] - kalca[0], diz[2] - kalca[1]).clone(), ayak, -s * 0.16); }
  }
  /** Ayakta durur ya da yürür. vx, vz: gövdenin kendi uzayında hız (ileri -z); z: kalçanın yeri; egim: öne yatma (derece) */
  yuru(d, vx, vz, z, egim) {
    const v = Math.hypot(vx, vz), hz = this.yur += ((v > 0.10 ? 1 : 0) - this.yur) * Math.min(1, d * 8), C = kis(0.80 + 0.40 * v, 0.9, 2.1), pay = kis(0.66 - 0.05 * v, 0.44, 0.62), L = pay * C; this.faz = (this.faz + v * d / C) % 1; if (v > 0.10) this.yon.set(vx / v, 0, vz / v); const il = -this.yon.z; let en = 0.940;
    const A = [0, 1].map(i => {
      const s = i ? -1 : 1, p = (this.faz + i * 0.5) % 1; let f, y = 0, a = 0; // a: topuk kalkışı (+) ya da burun kalkışı (-)
      if (p < pay) { const q = p / pay; f = L * (0.5 - q); a = q > 0.6 ? 0.62 * yum((q - 0.6) / 0.4) : -0.26 * (1 - yum(q / 0.16)); } else { const q = (p - pay) / (1 - pay); f = L * (yum(q) - 0.5); y = (0.055 + 0.03 * Math.min(v, 4)) * Math.sin(Math.PI * q) ** 1.1; a = 0.62 * (1 - yum(q / 0.45)) + 0.30 * Math.sin(Math.min(1, q / 0.5) * Math.PI) - 0.26 * yum((q - 0.6) / 0.4); }
      a *= hz * il; f *= hz; const k = a > 0 ? 0.13 : -0.05, by = BILEK * Math.cos(a) + k * Math.sin(a), bz = k * (1 - Math.cos(a)) + BILEK * Math.sin(a); // topuk kalkarken ayak burnunun üstünde döner
      return [_w.set(s * (0.098 - 0.02 * hz) + this.yon.x * f, by + y * hz, z - 0.02 + (i ? 0.05 : -0.05) * (1 - hz) + this.yon.z * f - bz).clone(), a, s, p < pay];
    });
    for (const [b, , s, bas] of A) if (bas) { const u = Math.hypot(b.x - s * KALCA.x, b.z - z - KALCA.z), l = (UYLUK + KAVAL) * 0.992; en = Math.min(en, b.y + Math.sqrt(Math.max(0.2, l * l - u * u))); }
    this.kalcaY += (en - this.kalcaY) * (this.kalcaY ? Math.min(1, d * 22) : 1); const sal = Math.sin(this.faz * TUR); this.kalca.position.set(sal * 0.014 * hz, this.kalcaY, z); this.kalca.rotation.set(-0.05, sal * 0.07 * hz * il, -sal * 0.03 * hz); this.egim = egim * Math.PI / 180;
    A.forEach(([b, a, s], i) => this.bacak(i, b, _z.set(s * 0.10, 0, -1).clone(), a, -s * 0.10));
  }
  bacak(i, bilek, yon, a, yaw) { const s = i ? -1 : 1, H = _o.set(KALCA.x * s, KALCA.y, KALCA.z).applyEuler(this.kalca.rotation).add(this.kalca.position).clone(), B = bilek.clone(), D = eklem(H, B, UYLUK, KAVAL, yon, V()), on = _k.clone(); uzat(this.uyluk[i], H, D, on); uzat(this.kaval[i], D, B, on); const b = this.bot[i]; b.position.copy(B); b.rotation.set(-a, yaw, 0, 'YXZ'); }

  /** Gövde, kollar ve baş. don: direksiyon (-1..1); bak: birinci şahısta bakışın gövdeye göre açısı (null: baş kendi bakınır) */
  guncelle(d, don = 0, bak = null) {
    this.t += d; const t = this.t, nf = Math.sin(t * 1.6), k = this.kalca, g = this.govde, bk = bak === null ? this.by : kis(bak, -1.3, 1.3); this.don = (this.don || 0) + (bk * 0.30 - (this.don || 0)) * Math.min(1, d * 7);
    g.position.copy(k.position); g.rotation.set(-this.egim + nf * 0.006, this.don - k.rotation.y * 0.8, 0); g.scale.set(1 + nf * 0.003, 1, 1 + nf * 0.007); g.updateMatrix(); this.ref.updateWorldMatrix(true, false); const T = _m.copy(this.ref.matrixWorld).invert().clone();
    this.eller.forEach((e, n) => {
      const i = e.sol ? 1 : 0, s = i ? -1 : 1, O = _p.set(OMUZ.x * s, OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).clone(); e.g.updateWorldMatrix(true, false); const B = e.b.p.clone().applyMatrix4(e.g.matrixWorld).applyMatrix4(T); _w.subVectors(B, O); const u = _w.length(), en = (UST + ON) * 0.985; if (u > en) O.addScaledVector(_w, (u - en) / u); // uzağa omuz da uzanır
      const D = eklem(O, B, UST, ON, _z.set(s * 0.55, -1, 0.30).clone(), V()), dis = _k.clone().negate(); uzat(this.ust[i], O, D, dis); uzat(this.on[i], D, B, dis); e.uy([D.x * s, D.y, D.z], this.ref, 1.2);
    });
    const N = _p.copy(BOYUN).applyMatrix4(g.matrix), hy = bak === null ? -don * 0.55 + Math.sin(t * 0.31) * Math.max(0, Math.sin(t * 0.13)) * 0.30 : bk; this.by += (hy - this.by) * Math.min(1, d * 4); this.bas.position.copy(N); this.bas.rotation.set(-0.06 + Math.sin(t * 0.47) * 0.03, this.by, -this.by * 0.10); this.goz[0] = N.y + GOZ[0]; this.goz[1] = N.z;
  }
}
