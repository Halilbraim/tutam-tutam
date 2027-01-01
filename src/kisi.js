// Oyuncunun karakteri: iskeletin hareketi (beden, giysi, saç: insan.js; seçenekler: gorunum.js). Tek iskelet: araçta oturur, makinenin arkasında ve elinde aletle yürür, koşar, eğilir, sevinir.
// Kollar tuttuğu aletin ellerine, bacaklar ayağın bastığı yere iki kemikli ters kinematikle uzanır; boş kol adımla sallanır. Birinci şahısta baş çizilmez, gölgesi düşer.
import * as THREE from 'three';
import { modelGeo, renkler } from './model.js';
import { El, kolU } from './el.js';
import { GORUNUM } from './gorunum.js';
import { KEMIK, ISKELET, YUZLER, insanGeo, insanBol, insanDoku, giysiMal, kumas, tenMal, gozMal, gozGeo, sacMal, kilMal, sakalMal, sakalGeo } from './insan.js';
const V = (...a) => new THREE.Vector3(...a), UST = 0.285, ON = 0.275, UYLUK = 0.43, KAVAL = 0.425, BILEK = 0.095, OMUZ = V(0.188, 0.466, -0.002), BOYUN = V(0, 0.530, 0.012), KALCA = V(0.107, -0.005, -0.012);
/** Boyun kökünden göze: [yukarı, öne, eğilince eklenen öne]. Göz boynun önünde kalır ki kendine bakınca yakanın içi görünmesin. */
export const GOZ = [0.155, 0.10, 0.09];
const _w = V(), _d = V(), _k = V(), _o = V(), _y = V(), _x = V(), _z = V(), _p = V(), _m = new THREE.Matrix4(), kis = (x, a, b) => Math.max(a, Math.min(b, x)), yum = x => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };

const TUR = 2 * Math.PI, renk = h => ({ value: new THREE.Color(h) }), _e = new THREE.Euler(), _q = new THREE.Quaternion();
export { GORUNUM };
/** Beden ve yapı çeşitleri: blender/insan_veri.py BEDEN */
export const BEDEN = { a: 1, b: 1 }, KILO = { ince: 1, normal: 1, iri: 1 };
/** Üst giysiler: [model, dokusu, desen, birinci şahıstaki kol: 0 örgü, 1 dokuma, 2 çıplak, 3 kareli] */
export const USTLER = { ceket: ['ceket', 'ceket', 0, 1], kazak: ['kazak', '', 0, 0], yelek: ['yelek', '', 0, 0], tisort: ['tisort', 'tisort', 0, 2], forma: ['tisort', 'tisort', 2, 2], gomlek: ['gomlek', 'gomlek', 1, 3], tulum: ['tulum', 'tulum', 0, 2] };
/** Saçın modeli ve dokusu */
const SAC = { kisa: 'kisa', yana: 'yana', dalgali: 'dalgali', kivircik: 'afro', afro: 'afro', kut: 'kut', atkuyrugu: 'atkuyrugu', topuz: 'atkuyrugu' };
/** Oyuncunun görünüşü: bütün Kisi'ler bunu giyer, değişince kendiliğinden yenilenir */
let SECILI = GORUNUM, surum = 0;
export function gorunumSec(o) { SECILI = { ...GORUNUM, ...o }; surum++; const u = USTLER[SECILI.ust], f = SECILI.ust === 'forma'; kolU.uKolT.value = u[3]; kolU.uKolA.value = f ? renkler.uTakimA.value : new THREE.Color(SECILI.ustA); kolU.uKolB.value = f ? renkler.uTakimB.value : new THREE.Color(SECILI.ustB); kolU.uTenE.value = new THREE.Color(SECILI.ten); return SECILI; }
/** Adımın boyu (iki adım, m): hızlandıkça uzar. Ayak sesi ve kameranın sallanışı da bundan (oyuncu.js) */
export const adimBoy = v => kis(0.75 + 0.5 * v, 0.9, 3.4);
/** Sakal biçimleri: [bıyık, çene, yanak, uzunluk (m)] */
export const SAKAL = { yok: [0, 0, 0, 0], kirli: [0.62, 0.72, 0.60, 0], biyik: [1, 0, 0, 0.0050], keci: [0.9, 1, 0, 0.0070], kisa: [1, 1, 1, 0.0045], gur: [1, 1, 1, 0.0160] };
/** Saçı altına alan şapkalar: [çizginin yüksekliği, eğimi, altında kalan saçın kalınlığı, açık mı] */
const SAPKA = { kep: [0.214, 0.10, 0.03, 1], hasir: [0.218, 0, 0.03, 1], bere: [0.197, 0.16, 0.015, 1] };
/** Şapka ve gözlük eski başın ölçüsündedir (kafatası ortası 0,.192,.006, yarıçapı .075,.082,.094): yeni başa [ölçek, kayma] */
const UYDUR = { sapka: [[1.04, 1.10, 1.09], [0, -0.018, -0.041]], gozluk: [[0.96, 0.98, 1.02], [0, 0.020, -0.043]] };

/** Kemiği a'dan b'ye uzatır: yerel -y kemiğin boyu, -z eklemin baktığı yön */
function uzat(m, a, b, on) { m.position.copy(a); _y.subVectors(a, b).normalize(); _x.crossVectors(on, _y).normalize(); _z.crossVectors(_x, _y); m.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
/** İki kemik: a'dan b'ye, eklem `yon` tarafına bükülür. Eklemin yerini döndürür; yetişmezse b'yi kısaltır. */
function eklem(a, b, l1, l2, yon, o) { _d.subVectors(b, a); let u = _d.length(); _d.divideScalar(u || 1); const en = (l1 + l2) * 0.997; if (u > en) { u = en; b.copy(a).addScaledVector(_d, u); } u = Math.max(u, Math.abs(l1 - l2) * 1.05); const k = (l1 * l1 + u * u - l2 * l2) / (2 * u), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _k.copy(yon).addScaledVector(_d, -yon.dot(_d)).normalize(); return o.copy(a).addScaledVector(_d, k).addScaledVector(_k, h); }

/** Paçanın ve çorabın içinde kalan konç daralır: dışarı taşmasın */
const botlar = {}; function botGeo(ad) { const g = modelGeo(ad); if (botlar[ad]) return botlar[ad]; const y = botlar[ad] = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) y.setAttribute(k, v); const p = g.attributes.position.array.slice(); for (let i = 0; i < p.length; i += 3) { const k = 1 - 0.38 * yum((p[i + 1] - 0.005) / 0.035); p[i] *= k; p[i + 2] = (p[i + 2] - 0.005) * k + 0.005; } y.setAttribute('position', new THREE.BufferAttribute(p, 3)); y.setIndex(g.index); y.userData.kalici = true; return y; }
export class Kisi {
  /** ref: karakterin içinde durduğu grup (ileri -z), eller: tuttuğu aletin El'leri (sonradan değişebilir); boş kalan kola açık el gelir */
  constructor(ref, eller = [], tel = false) {
    const r = this.r = { ustA: renk(GORUNUM.ustA), ustB: renk(GORUNUM.ustB), pant: renk(GORUNUM.pant), serit: renk(GORUNUM.serit), bot: renk(GORUNUM.bot) }, y = this.yz = { uTen: renk('#d9a281'), uSac: renk('#2a1c14'), uGozRenk: renk('#5b3a1e'), uBakis: { value: new THREE.Vector2() }, uSakal: { value: new THREE.Vector4(0, 0, 0, 0) }, uKirp: { value: 0 }, uGul: { value: 0 }, uCil: { value: 0 }, uRuj: { value: 0 }, uDip: { value: 1 }, uToka: renkler.uTakimB, uYuz: { value: null }, uSapka: { value: new THREE.Vector4(0, 0, 0, 0) } }, dk = () => ({ uDoku: { value: null }, uDokuVar: { value: 0 }, uKiris: { value: 1 } });
    this.ref = ref; this.eller = eller; this.t = Math.random() * 20; this.by = 0; this.faz = 0; this.fe = 0; this.yur = 0; this.kos = 0; this.sev = 0; this.otr = 0; this.zip = 0; this.kirpT = 2; this.bkT = 0; this.bk = [0, 0, 0, 0]; this.yon = V(0, 0, -1); this.kalcaY = 0; this.goz = [1.6, 0];
    const g = this.g = new THREE.Group(), K = this.kemik = {}; for (const k of KEMIK) g.add(K[k] = new THREE.Object3D()); const cift = k => [K[k + 0], K[k + 1]]; this.kalca = K.kalca; this.govde = K.govde; this.bas = K.bas; this.bas.rotation.order = 'YXZ'; this.uyluk = cift('uyluk'); this.kaval = cift('kaval'); this.bot = cift('bot'); this.ust = cift('ust'); this.on = cift('on');
    this.iskelet = new THREE.Skeleton(KEMIK.map(k => K[k]), KEMIK.map(() => new THREE.Matrix4())); const I4 = new THREE.Matrix4(), deri = m => { const q = new THREE.SkinnedMesh(undefined, m); q.bind(this.iskelet, I4); q.receiveShadow = true; q.frustumCulled = false; g.add(q); return q; }, kati = (m, p = this.bas, ge) => { const q = new THREE.Mesh(ge, m); q.receiveShadow = true; q.frustumCulled = false; p.add(q); return q; };
    this.desen = { value: 0 }; this.ud = dk(); this.ad = dk(); const ustM = giysiMal([r.ustA, r.ustB], y.uTen, this.desen, this.ud), altM = giysiMal([r.pant, r.serit], y.uTen, { value: 3 }, this.ad), tenM = giysiMal([r.pant, r.serit], y.uTen, { value: 0 }, dk()), yuzM = tenMal(y);
    this.ustG = deri(ustM); this.altG = deri(altM); this.boyun = deri(yuzM); this.yuz = deri(yuzM); this.bacakT = deri(tenM); this.kol = [0, 1].map(() => [deri(ustM), deri(tenM)]); // kol[i]: giysinin kolu, çıplak kol (0 sağ)
    this.sac = kati(sacMal({ ...y, uDoku: this.sd = { value: null } })); this.kas = kati(kilMal({ uSac: y.uSac, uToka: y.uToka, uKirp: y.uKirp, uGul: y.uGul, uDoku: { value: insanDoku('kas', 2) } }, .9)); this.kirpik = kati(kilMal({ uSac: { value: new THREE.Color(.012, .009, .007) }, uToka: y.uToka, uKirp: y.uKirp, uGul: y.uGul, uDoku: { value: insanDoku('kirpik', 2) } }, 1)); this.sakal = kati(sakalMal(y)); this.sakal.position.copy(BOYUN).negate(); const gm = gozMal(y); this.gozler = [0, 1].map(() => kati(gm, this.bas, gozGeo()));
    this.sapka = kati(kumas([renkler.uTakimB, renkler.uTakimA], [0.0845, 0.1035, 60 / TUR])); this.gozluk = kati(kumas([r.ustA, r.ustB], [0.0845, 0.1035, 60 / TUR])); for (const k in UYDUR) { this[k].scale.set(...UYDUR[k][0]); this[k].position.set(...UYDUR[k][1]); }
    this.basL = [this.yuz, ...this.bas.children]; const bm = kumas([r.bot, r.serit], [1, 1, 60 / TUR], y.uTen); this.botM = this.bot.map((b, i) => { const q = kati(bm, b); q.scale.x = i ? -1 : 1; return q; });
    this.sakal.geometry = sakalGeo('a'); this.sac.geometry = insanGeo('sac_kisa', 'a').hepsi; /* gizli duranın da köşesi olsun: ana.js isit() ona göre derler */ this.giydir(SECILI); this.sr = surum; ref.add(g); for (const e of eller) e.kes(0.062);
  }
  giydir(o) {
    o = this.gor = { ...GORUNUM, ...o }; const y = this.yz, bd = `${o.beden in BEDEN ? o.beden : 'a'}_${o.kilo in KILO ? o.kilo : 'normal'}`, I = ISKELET[bd], Z = YUZLER[o.yuz] || YUZLER.a, U = USTLER[o.ust] || USTLER.ceket, forma = o.ust === 'forma', tulum = o.ust === 'tulum', sort = o.alt === 'sort' && !tulum, tak = (m, g) => { m.visible = !!g; if (g) m.geometry = g; }, dok = (u, ad) => { u.uDoku.value = insanDoku(ad); u.uDokuVar.value = ad ? 1 : 0; };
    this.omX = I.omX * 0.95; this.kaX = I.kaX; I.B.forEach((m, i) => this.iskelet.boneInverses[i].fromArray(m).invert());
    y.uTen.value.set(o.ten); y.uSac.value.set(o.sacR); y.uGozRenk.value.set(o.goz); y.uSakal.value.set(...(SAKAL[o.sakal] || SAKAL.yok)); y.uSapka.value.set(...(SAPKA[o.sapka] || [0, 0, 0, 0])); y.uRuj.value = o.ruj || 0; y.uCil.value = o.cil || 0; y.uDip.value = { yok: 0, kivircik: .8, afro: .7 }[o.sac] ?? .16; y.uYuz.value = insanDoku('yuz_' + (o.yuz in YUZLER ? o.yuz : 'a'), 1);
    const B = insanGeo('ten_bas', bd, o.yuz); tak(this.boyun, B.a_boyun); tak(this.yuz, insanBol(B, 'ten_bas', 'b_yuz', 'sakal')); tak(this.sakal, y.uSakal.value.w > 0 && sakalGeo(o.yuz)); for (const k of ['kas', 'kirpik']) tak(this[k], insanGeo(k, o.yuz).hepsi); this.gozler.forEach((q, i) => { q.position.set(Z.goz[0] * (i ? -1 : 1), Z.goz[1], Z.goz[2]); q.scale.setScalar(Z.R * .985); });
    const sc = SAC[o.sac]; tak(this.sac, sc && insanGeo('sac_' + o.sac, o.yuz).hepsi); if (sc) this.sd.value = insanDoku('sac_' + sc, 2); for (const k of ['sapka', 'gozluk']) tak(this[k], o[k] !== 'yok' && modelGeo(`bas_${k}_${o[k]}`));
    for (const k in this.r) this.r[k].value = new THREE.Color(o[k]); if (forma) { this.r.ustA.value = renkler.uTakimA.value; this.r.ustB.value = renkler.uTakimB.value; } else if (tulum) this.r.ustB.value = this.r.pant.value; this.desen.value = U[2];
    const ciplak = this.ciplak = ['tisort', 'forma', 'tulum'].includes(o.ust), G = insanGeo(U[0], bd), A = tulum ? null : insanGeo(sort ? 'sort' : 'pant', bd), T = insanGeo('ten_kol', bd); dok(this.ud, U[1]); dok(this.ad, 'ceket'); tak(this.ustG, insanBol(G, U[0], 'bacak', 'govde')); tak(this.altG, A && (o.ust === 'gomlek' ? A.hepsi : A.bacak)); tak(this.bacakT, sort && insanGeo('ten_bacak', bd).hepsi);
    this.kol.forEach(([a, b], i) => { tak(a, G['kol' + i]); tak(b, ciplak && T['kol' + i]); }); for (const q of this.botM) tak(q, botGeo(o.ayak === 'spor' ? 'kisi_bot_spor' : 'kisi_bot'));
  }
  /** Birinci şahıs: baş (alet: eldeki alet ve onu tutan kollar da) kameraya görünmez, yalnız gölgesi düşer (gölge haritası katmanı goruntu.js KAT_GOLGE) */
  birinci(v, alet = null) {
    const ayar = (q, g) => { for (const k of [0, 5]) g ? q.layers.disable(k) : q.layers.enable(k); }; for (const q of this.basL) ayar(q, v); if (!alet) return;
    for (const i of [0, 1]) { const g = v && this.eller.some(e => +(e.solda ?? e.sol) === i), k = v && this.oturmus; for (const q of this.kol[i]) ayar(q, g); this.ust[i].scale.set(k ? 0.70 : 1, 1, k ? 0.70 : 1); this.on[i].scale.set(k ? 0.74 : 1, 1, k ? 0.74 : 1); /* araçta kollar göze çok yakındır: olduğu kalınlıkta kütük gibi görünür */ } alet.traverse(q => { if (q.isMesh) ayar(q, v); });
  }
  /** Kolları gizler ya da gösterir (telefonda ekran dar: birinci şahısta kollar yalnız aletle çizilir) */
  kolGoster(v) { for (const k of this.kol) for (const q of k) if (q.geometry.index) q.visible = v && (q === k[0] || this.ciplak); for (const e of this.acik || []) e.g.visible = v; }

  /** Oturur. kalca: [y, z]; egim: öne yatma (derece); diz, bilek: sağ bacağın noktaları (sol aynalanır) */
  otur({ kalca, egim, diz, bilek, ayak = 0 }) {
    this.kalca.position.set(0, kalca[0], kalca[1]); this.kalca.rotation.set(0.10, 0, 0); this.egim = egim * Math.PI / 180; this.yur = this.kos = this.zip = 0;
    for (const i of [0, 1]) { const s = i ? -1 : 1; this.bacak(i, _w.set(bilek[0] * s, bilek[1], bilek[2]), _z.set((diz[0] - KALCA.x) * s, diz[1] - kalca[0], diz[2] - kalca[1]).clone(), ayak, -s * 0.16); }
  }
  /** Ayakta durur, yürür ya da koşar. vx, vz: gövdenin kendi uzayında hız (ileri -z); z: kalçanın yeri; egim: öne yatma (derece); faz: adımın payı (0-1, iki adım); boy: çömelince kalçanın yüksekliği; on: ayakların kalçadan ne kadar önde bastığı; don: olduğu yerde dönüyor (0-1) */
  yuru(d, vx, vz, z, egim, faz = null, boy = 9, on = 0, don = 0) {
    const v = Math.hypot(vx, vz), a1 = Math.min(1, d * 8), hz = this.yur += ((v > 0.10 ? 1 : 0) - this.yur) * a1, ks = this.kos += (yum((v - 3.5) / 1.3) - this.kos) * a1, dn = this.don_ = (this.don_ || 0) + (don - (this.don_ || 0)) * a1, C = adimBoy(v), pay = kis(0.66 - 0.05 * v, 0.44, 0.62) - 0.07 * ks, L = Math.min(pay * C, 1.02); this.fe = (this.fe + d * 1.5 * dn * (1 - hz)) % 1; this.faz = faz === null ? (this.faz + v * d / C) % 1 : (faz + this.fe) % 1; if (v > 0.10) this.yon.set(vx / v, 0, vz / v); const il = -this.yon.z; let en = Math.min(0.940, boy) - 0.025 * ks;
    const t = this.t, sv = this.sev, zp = sv * Math.sin(t * 7.2), hop = this.zip = Math.max(0, zp) * 0.15; en -= Math.max(0, -zp) * 0.055; // sevinince zıplar, inince dizini kırar
    const A = [0, 1].map(i => {
      const s = i ? -1 : 1, p = (this.faz + i * 0.5) % 1; let f, y = 0, a = 0; // a: topuk kalkışı (+) ya da burun kalkışı (-)
      if (p < pay) { const q = p / pay; f = L * (0.5 - q); a = q > 0.6 ? 0.62 * yum((q - 0.6) / 0.4) : -0.26 * (1 - yum(q / 0.16)); } else { const q = (p - pay) / (1 - pay); f = L * (yum(q) - 0.5); y = (0.055 + 0.03 * Math.min(v, 4)) * Math.sin(Math.PI * q) ** 1.1 + ks * 0.20 * Math.sin(Math.PI * Math.min(1, q * 1.25)) ** 1.3; a = (0.62 + 0.75 * ks) * (1 - yum(q / (0.45 + 0.35 * ks))) + 0.30 * Math.sin(Math.min(1, q / 0.5) * Math.PI) - 0.26 * yum((q - 0.6) / 0.4); }
      const yh = Math.max(hz, dn * 0.55); y *= kis(boy / 0.94, 0.45, 1); a = a * yh * il + hop * 2.6; f *= hz; const k = a > 0 ? 0.13 : -0.05, by = BILEK * Math.cos(a) + k * Math.sin(a), bz = k * (1 - Math.cos(a)) + BILEK * Math.sin(a); // topuk kalkarken ayak burnunun üstünde döner
      return [_w.set(s * (0.098 - 0.02 * hz - 0.03 * ks) + this.yon.x * f, by + y * yh + hop, z - on - 0.02 + (i ? 0.05 : -0.05) * (1 - hz) + this.yon.z * f - bz).clone(), a, s, p < pay || hz < 0.5];
    });
    for (const [b, , s, bas] of A) if (bas) { const u = Math.hypot(b.x - s * this.kaX, b.z - z - KALCA.z), l = (UYLUK + KAVAL) * 0.992; en = Math.min(en, b.y + Math.sqrt(Math.max(0.2, l * l - u * u))); }
    en += ks * 0.030 * Math.cos(this.faz * 2 * TUR - 1.9); this.kalcaY += (en - this.kalcaY) * (this.kalcaY ? Math.min(1, d * 22) : 1); const sal = Math.sin(this.faz * TUR), ag = Math.sin(t * 0.37) * (1 - hz) * (1 - sv); // dururken ağırlığını bir o bacağına bir öbürüne verir
    this.kalca.position.set(sal * 0.014 * hz + ag * 0.022, this.kalcaY - Math.abs(ag) * 0.008, z); this.kalca.rotation.set(-0.05 - egim * 0.006, sal * (0.07 + 0.08 * ks) * hz * il, -sal * 0.03 * hz + ag * 0.045); this.egim = (egim + 9 * ks + 2.5 * hz * Math.max(0, il)) * Math.PI / 180;
    A.forEach(([b, a, s], i) => this.bacak(i, b, _z.set(s * (0.10 + (boy < 0.8 ? 0.35 : 0)), 0, -1).clone(), a, -s * (0.10 + (boy < 0.8 ? 0.14 : 0))));
  }
  bacak(i, bilek, yon, a, yaw) { const s = i ? -1 : 1, H = _o.set(this.kaX * s, KALCA.y, KALCA.z).applyEuler(this.kalca.rotation).add(this.kalca.position).clone(), B = bilek.clone(), D = eklem(H, B, UYLUK, KAVAL, yon, V()), on = _k.clone(); uzat(this.uyluk[i], H, D, on); uzat(this.kaval[i], D, B, on); const b = this.bot[i]; b.position.copy(B); b.rotation.set(-a, yaw, 0, 'YXZ'); }

  /** Boş kol: yürürken karşı bacakla, koşarken dirsek bükülü sallanır; otururken dizde durur, sevinince havaya kalkar */
  bosKol(i, O, M) {
    const s = i ? -1 : 1, t = this.t, hz = this.yur, ks = this.kos, sv = this.sev, ot = this.otr, r = (a, b, k) => a + (b - a) * k, sal = -s * Math.cos(this.faz * TUR + 0.25) * hz * (0.38 + 0.42 * ks); // 0: aşağı, +: öne
    let a = r(0.03 + 0.015 * Math.sin(t * 1.6 + i) + sal + 0.05 * ks, 0.42, ot), b = r(0.20 + 0.03 * Math.sin(t * 0.9 + i * 2) + 0.24 * Math.max(0, sal) + ks * (1.25 + 0.25 * sal), 1.02, ot), ac = r(0.13 - 0.03 * hz + 0.07 * ks, 0.10, ot), ic = r(0.02, 0.26, ks); const y = Math.sin(t * 7.2 + i * 0.9); a = r(a, 2.55 + 0.18 * y, sv); b = r(b, 0.55 - 0.35 * y, sv); ac = r(ac, 0.34, sv); ic = r(ic, 0, sv);
    const yn = (x, aci) => V(s * Math.sin(x), -Math.cos(aci) * Math.cos(x), -Math.sin(aci) * Math.cos(x)).transformDirection(M), u = yn(ac, a), w = yn(ac * 0.35 - ic, a + b), D = u.clone().multiplyScalar(UST).add(O), B = w.clone().multiplyScalar(ON).add(D);
    uzat(this.ust[i], O, D, V(0, Math.sin(a), -Math.cos(a)).transformDirection(M)); uzat(this.on[i], D, B, V(0, Math.sin(a + b), -Math.cos(a + b)).transformDirection(M));
    const e = (this.acik ||= [new El('el_acik'), new El('el_acik', true)].map(q => { q.kes(0.062); this.g.add(q.g); return q; }))[i], yy = w.negate(), zz = V(s * (0.93 - 0.9 * ot), ot, -0.36 + 1.2 * sv).transformDirection(M); /* elin sırtı */ zz.addScaledVector(yy, -zz.dot(yy)).normalize(); e.g.position.copy(B); e.g.quaternion.setFromRotationMatrix(_m.makeBasis(_x.crossVectors(zz, yy), zz, yy)); e.g.visible = true;
  }
  /** Göz kırpma, bakışın gezinmesi, gülümseme */
  yuzOyna(d) {
    const y = this.yz; this.kirpT -= d; if (this.kirpT < -0.17) this.kirpT = 1.6 + Math.random() * 4.2; const k = -this.kirpT / 0.17; y.uKirp.value = d && k > 0 ? Math.sin(Math.min(1, k) * Math.PI) ** 0.7 : 0; if ((this.bkT -= d) < 0) { this.bkT = 0.7 + Math.random() * 2.6; const r = Math.random(); this.bk[2] = r < 0.45 ? 0 : (Math.random() - 0.5) * 0.42; this.bk[3] = r < 0.45 ? 0 : (Math.random() - 0.6) * 0.20; }
    const a = Math.min(1, d * 22); this.bk[0] += (this.bk[2] - this.bk[0]) * a; this.bk[1] += (this.bk[3] - this.bk[1]) * a; y.uBakis.value.set(this.bk[0], this.bk[1]); const g = Math.max(this.sev, this.gul ?? 0.14); y.uGul.value += (g - y.uGul.value) * Math.min(1, d * 5);
  }

  /** Gövde, kollar ve baş. don: direksiyon (-1..1); bak: bakışın gövdeye göre açısı (null: baş kendi bakınır) */
  guncelle(d, don = 0, bak = null) {
    if (this.sr !== surum) { this.sr = surum; this.giydir(SECILI); } this.t += d; const t = this.t, nf = Math.sin(t * 1.6), k = this.kalca, g = this.govde, bk = bak === null ? this.by : kis(bak, -1.3, 1.3), ot = !!this.oturmus; this.don = (this.don || 0) + (bk * 0.30 - (this.don || 0)) * Math.min(1, d * 7); this.otr += (+ot - this.otr) * (d ? Math.min(1, d * 6) : 0); this.yuzOyna(d); this.yat = (this.yat || 0) + (kis(don, -1, 1) * 0.07 - (this.yat || 0)) * Math.min(1, d * 5);
    g.position.copy(k.position); g.rotation.set(-this.egim + nf * 0.006, this.don - k.rotation.y * 0.8 + (this.burk || 0), this.yat - k.rotation.z * 0.7); g.scale.set(1 + nf * 0.003, 1, 1 + nf * 0.007); g.updateMatrix(); this.ref.updateWorldMatrix(true, false); const T = _m.copy(this.ref.matrixWorld).invert().clone(), dolu = [0, 0];
    for (const e of this.eller) {
      const i = e.solda ?? e.sol ? 1 : 0, s = i ? -1 : 1, O = _p.set(this.omX * s, OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).clone(); dolu[i] = 1; e.g.updateWorldMatrix(true, false); const B = e.b.p.clone().applyMatrix4(e.g.matrixWorld).applyMatrix4(T); _w.subVectors(B, O); const u = _w.length(), en = (UST + ON) * 0.985; if (u > en) O.addScaledVector(_w, (u - en) / u); // uzağa omuz da uzanır
      const D = eklem(O, B, UST, ON, _z.set(s * 0.55, -1, 0.30).clone(), V()), dis = _k.clone().negate(); uzat(this.ust[i], O, D, dis); uzat(this.on[i], D, B, dis); e.uy([D.x * s, D.y, D.z], this.ref, 1.2);
    }
    if (!(dolu[0] && dolu[1])) { const M = _kolM.makeRotationFromEuler(_kolE.set(g.rotation.x * 0.35, g.rotation.y, 0, 'YXZ')); for (const i of [0, 1]) if (!dolu[i]) this.bosKol(i, _p.set(this.omX * (i ? -1 : 1), OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).clone(), M); } if (this.acik) for (const i of [0, 1]) if (dolu[i]) this.acik[i].g.visible = false;
    const N = _p.copy(BOYUN).applyMatrix4(g.matrix), hy = bak === null ? -don * 0.55 + Math.sin(t * 0.31) * Math.max(0, Math.sin(t * 0.13)) * 0.30 : bk; this.by += (hy - this.by) * Math.min(1, d * 4); this.bas.position.copy(N); this.bas.rotation.set(-0.06 - Math.max(0, this.egim - 0.1) * 0.45 + this.sev * 0.22 + Math.sin(t * 0.47) * 0.03 + (this.basE || 0), this.by, -this.by * 0.10 - this.yat * 0.6); this.goz[0] = N.y + GOZ[0]; this.goz[1] = N.z; this.araKemik();
  }
  /** Bel, boyun ve köprücük: iki yanındaki kemiğin arasında kalır, deri tek yerden kırılmaz */
  araKemik() {
    const K = this.kemik, a = K.kalca, g = K.govde, b = K.bas; for (const [k, p] of [['bel1', 0.33], ['bel2', 0.67]]) { K[k].position.copy(a.position); K[k].quaternion.slerpQuaternions(a.quaternion, g.quaternion, p); } K.boyun.position.copy(b.position); K.boyun.quaternion.slerpQuaternions(g.quaternion, b.quaternion, 0.5);
    for (const i of [0, 1]) { const s = i ? -1 : 1, o = K['omuz' + i]; _d.set(0, -1, 0).applyQuaternion(K['ust' + i].quaternion).applyQuaternion(_q.copy(g.quaternion).invert()); const yk = Math.asin(kis(_d.y, -1, 1)) + 0.80, kal = yk * (yk > 0 ? 0.40 : 0.16), one = kis(-_d.z, -0.6, 1) * 0.16; o.quaternion.setFromEuler(_e.set(0, s * one, s * kal)).premultiply(g.quaternion); o.position.set(s * 0.020, OMUZ.y + 0.020, OMUZ.z).applyMatrix4(g.matrix); _w.set(s * this.omX, OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).sub(K['ust' + i].position); o.position.addScaledVector(_w, -0.5); }
  }
}
const _kolM = new THREE.Matrix4(), _kolE = new THREE.Euler();
