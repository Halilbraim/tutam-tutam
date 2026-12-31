// Saha görevleri: kulübün desen siparişleri (kaydedilir), köstebek yuvaları ve maça geri sayım, süreli gol ve kesme yarışları. Hiçbiri zorunlu değildir, yapılmazsa ceza yoktur.
import * as THREE from 'three';
import { t, kucuk, buyuk, EN } from './dil.js';
import { Yap, tuval } from './yap.js';
import { modelMesh, modelMalzeme, ESKI } from './model.js';
import { KAT, SAHA } from './saha.js';
import { DESENLER, istenen, oklar, olc, tutamHizi, desenKur } from './desen.js';
import * as E from './ekonomi.js';

const rnd = (a, b) => a + Math.random() * (b - a), saat = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SIRA = ['desen', 'gol', 'hiz', 'kostebek', 'desen', 'gol', 'hiz', 'sure'], SIRA_MEVSIM = ['mevsim', 'hiz', 'desen', 'kostebek', 'mevsim', 'gol', 'desen', 'sure']; // sonbahar, gece ve kışın kendi görevi var (mevsim.js)
const DESEN_OMUR = 720; // sn; dokunulmayan sipariş kalkar, öteki görevlere yer açar
/** Süreli yarışların yazıları: kart, süre başlamadan önce, tabela */
const YARIS = {
  gol: { ad: w => t('{} saniyede {} gol at', w.sure, w.n), bekle: () => t('Süre ilk şutla başlar'), kalan: n => t('{} gol kaldı', n), tabela: () => t('GOL YARIŞI') },
  hiz: { ad: w => t('{} saniyede {} tutam kes', w.sure, E.sayi(w.n)), bekle: () => t('Süre ilk kesişle başlar'), kalan: n => t('{} tutam kaldı', E.tamSayi(n)), tabela: () => t('HIZ DENEMESİ') },
  isik: { ad: w => t('Işıkta {} saniyede {} tutam kes', w.sure, E.sayi(w.n)), bekle: () => t('Süre ışıktaki ilk kesişle başlar'), kalan: n => t('{} tutam kaldı', E.tamSayi(n)), tabela: () => t('PROJEKTÖR') },
  yaprak: { ad: w => t('{} saniyede {} yaprak yığını topla', w.sure, w.n), bekle: () => t('Süre ilk yığınla başlar'), kalan: n => t('{} yığın kaldı', n), tabela: () => t('RÜZGÂR ÇIKTI') },
  kar: { ad: w => t('{} saniyede {} parça çizgi aç', w.sure, w.n), bekle: () => t('Süre ilk çizgiyle başlar'), kalan: n => t('{} parça kaldı', n), tabela: () => t('KAR TEMİZLİĞİ') },
};

/** Tornadan çıkmış boyalı kazık: topuz, bilezikler, kırmızı şeritler, ip yuvası, dibinde sıkıştırılmış toprak */
function kazik(k, x, z, h, r, no) {
  const ah = '#d9c49a', bo = '#e9e2cc', kr = '#c93424', R = r * 1.4, s = (a, b, y0, y1, renk, n = 12) => k.sil(b, a, y1 - y0, renk, x, (y0 + y1) / 2, z, 0, 0, 0, n);
  s(R * 0.92, R, 0, h * 0.30, ah); s(R * 1.04, R * 1.04, h * 0.30, h * 0.42, kr); s(R, R, h * 0.42, h * 0.60, bo); s(R * 1.04, R * 1.04, h * 0.60, h * 0.72, kr); s(R, R * 0.96, h * 0.72, h - 0.075, bo); s(R * 0.80, R * 0.80, h - 0.075, h - 0.03, ah); s(R * 0.96, R * 1.35, h - 0.03, h - 0.016, bo); s(R * 1.35, R * 0.9, h - 0.016, h - 0.004, bo); k.kure(r * 2.1, kr, x, h + r * 1.5, z, [1, 0.92, 1], 14).kure(r * 0.5, bo, x, h + r * 3.4, z, 1, 8);
  for (const y of [0.30, 0.42, 0.60, 0.72]) k.halka(R * 1.02, r * 0.16, '#8e2418', x, h * y, z, Math.PI / 2, 0, 0, undefined, 14);
  for (let i = 0; i < 3; i++) k.halka(R * 0.98, r * 0.30, i % 2 ? '#efe6d2' : '#d8412f', x, h - 0.062 + i * r * 0.55, z, Math.PI / 2 + 0.08 * (i - 1), 0, 0, undefined, 14); // ipin düğümü
  for (let i = 0; i < 4; i++) { const a = no * 1.7 + i * 1.57; k.kutu(r * 0.10, h * 0.2, r * 0.10, '#a98f62', x + Math.cos(a) * R * 0.93, h * 0.14 + 0.02 * i, z + Math.sin(a) * R * 0.93); } // budak çizgileri
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + no, u = R * (1.5 + 0.5 * Math.sin(i * 5.1)); k.kure(r * (0.7 + 0.3 * Math.sin(i * 3.3)), i % 3 ? '#4a3220' : '#6b4a2e', x + Math.cos(a) * u, r * 0.15, z + Math.sin(a) * u, [1, 0.7, 1], 6); }
}
/** İki renkli, bükülmüş, kendi ağırlığıyla sarkan ip */
function ip(k, a, [bx, bz], r, tel) {
  const L = Math.hypot(bx - a[0], bz - a[2]), dx = (bx - a[0]) / L, dz = (bz - a[2]) / L, sark = Math.min(0.13, 0.035 + L * 0.012), q = r * 0.42, tur = Math.max(4, Math.round(L / (r * 9))), n = Math.min(tel ? 60 : 260, tur * 6), yer = (t, f) => { const y = a[1] - sark * 4 * t * (1 - t), c = Math.cos(f) * q, s = Math.sin(f) * q; return [a[0] + dx * L * t - dz * c, y + s, a[2] + dz * L * t + dx * c]; };
  if (tel) { k.boru(Array.from({ length: 13 }, (_, i) => yer(i / 12, 0)), r * 0.6, '#d8412f', 24); return; }
  for (const [f0, renk] of [[0, '#d8412f'], [Math.PI, '#efe6d2']]) k.serit(Array.from({ length: n + 1 }, (_, i) => yer(i / n, f0 + i / n * tur * 6.2832)), r * 0.44, renk);
}

// Toprak: tane tane renk ve pürüz
const toprakMal = modelMalzeme({ ad: 'toprak', ft: ESKI, u: { uEski: { value: 0 } }, renk: 'float tn = eg(vNes * 150.) * .6 + eg(vNes * 420.) * .4; mr *= mix(1., .55 + .95 * tn, step(.94, vM.y));', f: 'vec3 tq = vNes * 210.; normal = normalize(normal + (vec3(eg(tq), eg(tq + 17.), eg(tq + 31.)) - .5) * .9 * step(.94, vM.y));' });

export class Gorev {
  constructor(G) {
    this.G = G; this.g = new THREE.Group(); G.sahne.add(this.g); this.yuva = []; this.bek = 45; this.sira = 0; this.t = 0;
    const ok = tuval(128, 128, c => { c.lineCap = c.lineJoin = 'round'; for (const [r, k] of [['#0b1a0c', 26], ['#ffffff', 15]]) { c.strokeStyle = r; c.lineWidth = k; for (const x of [28, 62]) { c.beginPath(); c.moveTo(x, 26); c.lineTo(x + 36, 64); c.lineTo(x, 102); c.stroke(); } } });
    this.okM = new THREE.MeshBasicMaterial({ map: ok, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.78 }); this.okG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.okG.userData.kalici = true;
    const im = tuval(64, 64, c => { c.lineJoin = 'round'; c.beginPath(); c.moveTo(12, 16); c.lineTo(52, 16); c.lineTo(32, 50); c.closePath(); c.strokeStyle = '#0c110f'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#ffc21a'; c.fill(); }); this.topM = new THREE.SpriteMaterial({ map: im, transparent: true, depthWrite: false }); this.imler = []; // gol yarışında topların üstündeki işaretler
  }
  get desen() { return this.G.D.gorev; }
  /** Dünya kurulunca: kayıttaki siparişi geri getirir */
  kur() { this.temizle(); this.yuvaSil(); this.yarisSil(); this.sure = null; this.bek = 45; const g = this.desen; if (g) { if (KAT > 1) this.G.saha.izler(g, g.iz ? [...g.iz].map(Number) : 0); this.ciz(); } }
  /** Kayda siparişin izlerini de koyar */
  sakla() { const g = this.desen; if (g && KAT > 1) g.iz = this.G.saha.izler(g).join(''); }
  temizle() { this.g.traverse(m => { if (m.geometry && !m.geometry.userData.kalici) m.geometry.dispose(); }); this.g.clear(); this.oklarM = null; this.son = null; }

  // ---- Desen siparişi
  /** Tutam sayısını paraya çevirir: `n` tutamın bugünkü satış değeri */
  deger(n) { return E.yuvarla(Math.max(10, n * E.carpan(this.G.D))); }
  siparis(tur) { const { G } = this, g = desenKur(G.D, G.saha, G.oyuncu, tur); if (!g) return false; G.D.gorev = g; if (KAT > 1) G.saha.izler(g, 0); this.ciz(); this.son = olc(g, G.saha); g.odul = this.deger(this.son.top * (KAT > 1 ? 2 : 1.2)); g.t = DESEN_OMUR; G.kirli = true; G.ui.bildir(t('Kulüpten sipariş: {}', kucuk(DESENLER[g.tur].ad)), t('Okların baktığı yöne dönüp kes. Ödül {}', E.para(g.odul)), true, 5); G.ses.duduk(1); return true; }
  ciz() {
    const g = this.desen, y = g.e / 2, k = new Yap(), h = 0.62, n = g.tur === 'halka' ? 10 : 4, kose = Array.from({ length: n }, (_, i) => n === 4 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]][i].map(v => v * (y + 0.04)) : [Math.cos(i / n * 6.2832) * (y + 0.04), Math.sin(i / n * 6.2832) * (y + 0.04)]), r = Math.max(0.007, Math.min(0.02, g.e * 0.003)); this.temizle();
    kose.forEach(([x, z], i) => { kazik(k, x, z, h, r, i); ip(k, [x, h - 0.05, z], kose[(i + 1) % n], r, this.G.tel); }); const m = k.mesh(); m.position.set(g.x, 0, g.z); this.g.add(m);
    this.okL = oklar(g); const w = g.tur === 'halka' ? y / g.n : g.e / g.n, q = this.oklarM = new THREE.InstancedMesh(this.okG, this.okM, this.okL.length); q.frustumCulled = false; q.renderOrder = 3; this.g.add(q); this.okBoy = Math.min(0.95, w * 0.5); this.okCiz();
  }
  okCiz() { const o = this.o || (this.o = new THREE.Object3D()), S = this.G.saha; this.okL.forEach(([x, z, , a], i) => { o.position.set(x, 0.47, z); o.rotation.y = -a; o.scale.setScalar(S.gecildi(x, z) ? 1e-4 : this.okBoy); o.updateMatrix(); this.oklarM.setMatrixAt(i, o.matrix); }); this.oklarM.instanceMatrix.needsUpdate = true; }
  /** Bu noktada istenen yön; sipariş yoksa ya da dışındaysa -1. Yardımcılar da buna uyar. */
  yon(x, z) { const g = this.desen; return g && Math.abs(x - g.x) < g.e / 2 && Math.abs(z - g.z) < g.e / 2 ? istenen(g, x, z) : -1; }
  birak() { if (!this.desen) return; this.G.D.gorev = null; this.temizle(); this.bek = rnd(60, 100); this.G.kirli = true; }
  desenBak() {
    const { G } = this, D = G.D, g = this.desen, once = this.son?.kes ?? 0, s = this.son = olc(g, G.saha); if (s.kes > once) g.t = Math.max(g.t ?? DESEN_OMUR, DESEN_OMUR / 2); /* üstünde çalışılan sipariş kalkmaz */ this.okCiz(); if (s.kes < s.top * 0.96) return;
    const p = s.iyi / s.kes, [k, ad, y] = p >= (KAT > 1 ? 0.8 : 0.9) ? /* yön 3 × 3 hücrede bir tutulur, kenarlar kabadır */ [1, t('Kusursuz desen!'), 3] : p >= 0.75 ? [0.6, t('Güzel desen'), 2] : p >= 0.55 ? [0.3, t('Desen seçiliyor'), 1] : [0, t('Desen tutmadı'), 0], o = Math.round(g.odul * k);
    if (k) G.basarim.yap('siparis'); if (k === 1) G.basarim.yap('kusursuz'); D.para += o; D.ist.kazanc += o; D.gorevler.n += k ? 1 : 0; D.gorevler.puan += y; D.gorev = null; this.temizle(); this.bek = rnd(110, 170); G.kirli = true; const yz = EN ? `${Math.round(p * 100)}%` : `%${Math.round(p * 100)}`; G.tabela?.(yz, DESENLER[g.tur].ad, buyuk(ad), 6);
    G.ui.bildir(ad, k ? t('Yönlerin {} kadarı tuttu. +{}', yz, E.para(o)) : t('Yönlerin yalnız {} kadarı tuttu. Okların baktığı yöne dönerek kes.', yz), k > 0, 4.5); if (k) { G.ses.buldun(); G.efekt.konfeti(g.x, 0.5, g.z, 70, 4); } else G.ses.olmaz();
  }

  // ---- Köstebek
  yuvaSil() { for (const y of this.yuva) y.g.removeFromParent(); this.yuva = []; this.yuvaTop = 0; }
  kostebek() {
    const { G } = this, o = G.oyuncu, S = G.saha, l = []; for (let i = 0; i < 400 && l.length < 4; i++) { const a = rnd(0, 6.28), u = rnd(4, 24), x = o.x + Math.cos(a) * u, z = o.z + Math.sin(a) * u; if (Math.abs(x) > 56 || Math.abs(z) > 34.5 || this.yon(x, z) >= 0 || l.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.2) || G.esyalar.some(e => Math.hypot(e.x - x, e.z - z) < 1)) continue; if ([[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].every(([p, q]) => S.acik(x + p, z + q))) l.push([x, z]); }
    if (l.length < 2) return false; this.yuva = l.map(([x, z], i) => { const g = new THREE.Group(), t = modelMesh('tepecik', toprakMal), k = modelMesh('kostebek'); t.receiveShadow = k.receiveShadow = true; g.add(t, k); g.position.set(x, 0, z); t.rotation.y = i * 2; k.position.y = -0.3; g.scale.setScalar(0.01); this.G.sahne.add(g); return { x, z, g, t, k, b: 0, c: 0, f: i * 2.3, son: 1 }; });
    this.yuvaTop = l.length; this.yuvaT = 240; this.yuvaOdul = this.deger(tutamHizi(G.D) * 14); G.ui.bildir(t('Sahada köstebek var!'), t('{} yuvayı düzelt, her biri {}', l.length, E.para(this.yuvaOdul)), true, 4.5); G.ses.olmaz(); return true;
  }
  /** Oyuncunun düzeltebileceği yuva */
  yuvaBul(r = 1.7) { const o = this.G.oyuncu; let iyi = null; for (const y of this.yuva) { const u = Math.hypot(y.x - o.x, y.z - o.z); if (!y.duz && u < r && (!iyi || u < iyi.u)) iyi = { y, u }; } return iyi?.y; }
  duzelt(y) {
    const { G } = this, D = G.D; y.duz = true; D.para += this.yuvaOdul; D.ist.kazanc += this.yuvaOdul; G.kirli = true; G.ses.vur(); const c = new THREE.Color(0x5a3a20), L = G.stad.hal.x > 0.5 ? 0.55 : 1; for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(0.4, 1.7); G.efekt._ver(y.x + Math.cos(a) * 0.15, 0.1, y.z + Math.sin(a) * 0.15, Math.cos(a) * v, rnd(1, 2.4), Math.sin(a) * v, 0.8, 0.05, 0.035, c.setRGB(0.12 * L, 0.06 * L, 0.03 * L)); }
    const kalan = this.yuva.filter(q => !q.duz).length; if (kalan) G.ui.bildir(`+${E.para(this.yuvaOdul)}`, t('{} yuva kaldı', kalan), false, 1.4); else { G.basarim.yap('kostebek'); G.ui.bildir(t('Köstebek pes etti'), t('Saha yeniden dümdüz. Son yuva +{}', E.para(this.yuvaOdul)), true, 3.5); G.ses.buldun(); D.gorevler.n++; this.bek = rnd(100, 160); }
  }
  yuvalar(d) {
    if (!this.yuva.length) return; const { G } = this, o = G.oyuncu; this.yuvaT -= d; const makine = G.alet.makine && this.yuvaBul(1.3); if (makine) this.duzelt(makine);
    for (const y of this.yuva) {
      const git = y.duz || this.yuvaT <= 0; y.b = Math.max(0, Math.min(1, y.b + (git ? -d * 2.2 : d * 0.7))); const e = y.b * y.b * (3 - 2 * y.b); y.g.scale.set(0.5 + 0.5 * e, Math.max(0.001, e), 0.5 + 0.5 * e); y.g.visible = y.b > 0;
      const u = Math.hypot(y.x - o.x, y.z - o.z), t = this.t * 0.5 + y.f, cik = !git && u > 3.2 && Math.sin(t) > 0.1 ? 1 : 0; y.c += (cik - y.c) * Math.min(1, d * (cik ? 4 : 11)); y.k.position.y = -0.32 + 0.355 * y.c; y.k.visible = y.c > 0.03; y.k.rotation.y = Math.sin(t * 2.7) * 1.1 + y.f; y.k.rotation.x = Math.sin(t * 5) * 0.06;
    }
    if (this.yuva.every(y => y.b <= 0 && (y.duz || this.yuvaT <= 0))) this.yuvaSil();
  }

  // ---- Maça geri sayım
  geriSayim() { const { G } = this, n = Math.round(tutamHizi(G.D) * 300 * 0.4 / 10) * 10; if (n > G.saha.kalan * 0.5) return false; this.sure = { t: 300, n, k: 0, odul: this.deger(n * 0.9), an: 0 }; G.ui.bildir(t('Maça 5 dakika kaldı!'), t('Düdük çalmadan {} tutam kes. Ödül {}', E.sayi(n), E.para(this.sure.odul)), true, 5); G.ses.duduk(2); return true; }
  // ---- Süreli yarışlar: süre ilk şutla ya da ilk kesişle başlar, yetişmezse ceza yok
  yarisSil() { for (const q of this.imler) q.m.removeFromParent(); this.imler = []; this.yaris = null; }
  /** Üç top penaltı noktasına dizilir; bitirdikçe gol sayısı artar */
  golYarisi() {
    const { G } = this, o = G.oyuncu, n = Math.min(5, 3 + Math.floor((G.D.gorevler.gol || 0) / 2)), sure = 6 + n * 3, s = o.x < 0 ? -1 : 1; if (G.stad.kale[s < 0 ? 0 : 1].userData.y > 0.8) return false; const l = G.top.diz(s, n + 1); if (l.length < n) return false;
    this.yarisSil(); this.imler = l.map(b => { const m = new THREE.Sprite(this.topM); m.scale.setScalar(0.26); G.sahne.add(m); return { b, m }; }); this.yaris = { tur: 'gol', n, k: 0, sure, t: sure, basla: false, omur: 180, s, odul: this.deger(tutamHizi(G.D) * 60) };
    G.ui.bildir(t('Gol yarışı!'), t('Topları kulüp dizdi: ilk şuttan sonra {} saniyede {} gol at. Ödül {}', sure, n, E.para(this.yaris.odul)), true, 5.5); G.ses.duduk(1); return true;
  }
  /** Şu kadar saniyede şu kadar tutam: sayı eldeki alete göre. Deneme boyunca kesilen doğrudan satılır, torba dolup yarım bırakmasın. */
  get torbasiz() { return this.yaris?.tur === 'hiz' || (this.yaris?.tur === 'isik' && this.G.mevsim.icinde); }
  hizDenemesi() {
    const { G } = this, hiz = tutamHizi(G.D) * (G.alet.a.tur === 'misina' ? 0.7 : KAT > 1 && G.alet.makine ? 1 : 1.5), z = (G.D.gorevler.hiz || 0) % 3, sure = [45, 30, 60][z], ham = hiz * sure, b = 10 ** Math.max(0, Math.floor(Math.log10(ham)) - 1), n = Math.max(5, Math.round(ham / b) * b); if (n > G.saha.kalan * 0.3) return false;
    this.yarisSil(); this.yaris = { tur: 'hiz', n, k: 0, sure, t: sure, basla: false, omur: 180, odul: this.deger(n * 1.1) }; G.ui.bildir(t('Hız denemesi!'), t('İlk kesişten sonra {} saniyede {} tutam kes, torban dolmaz. Ödül {}', sure, E.sayi(n), E.para(this.yaris.odul)), true, 5.5); G.ses.duduk(1); return true;
  }
  /** Sezonun kendi görevi */
  mevsimlik() { const { G } = this, m = G.mevsim.gorev(); if (!m) return false; this.yarisSil(); this.yaris = { tur: m.tur, n: m.n, k: 0, sure: m.sure, t: m.sure, basla: false, omur: 150, odul: m.odul }; G.ui.bildir(m.ad, m.not, true, 5.5); G.ses.duduk(1); return true; }
  ilerle(tur) { const y = this.yaris; if (y?.tur !== tur) return; this.baslat(); y.k++; }
  baslat() { const y = this.yaris; if (y && !y.basla) { y.basla = true; this.G.ses.duduk(2); } }
  sut() { if (this.yaris?.tur === 'gol') this.baslat(); }
  gol() { const y = this.yaris; if (y?.tur !== 'gol') return; this.baslat(); y.k++; }
  /** Oyuncu gol yarışında kalenin önünde mi (makineden inme düğmesi) */
  golYeri() { const y = this.yaris, o = this.G.oyuncu; return y?.tur === 'gol' && Math.hypot(o.x - y.s * (SAHA.x - SAHA.nokta), o.z) < 14; }
  yarisSay(d) {
    const y = this.yaris, { G } = this, D = G.D; if (!y) return;
    for (const q of this.imler) { const b = q.b; q.m.visible = !b.golT && Math.hypot(b.vx, b.vz) < 1.5; q.m.position.set(b.x, b.y + 0.62 + Math.sin(this.t * 4 + b.z) * 0.05, b.z); }
    if (!y.basla) { if ((y.omur -= d) <= 0) { this.yarisSil(); this.bek = rnd(30, 60); } return; } y.t -= d;
    if (y.k >= y.n) { D.para += y.odul; D.ist.kazanc += y.odul; D.gorevler.n++; D.gorevler[y.tur] = (D.gorevler[y.tur] || 0) + 1; G.kirli = true; this.yarisSil(); this.bek = rnd(80, 130); G.ui.bildir(t('Süreye yetiştin!'), t('{} saniye kala bitirdin. +{}', Math.max(0, Math.floor(y.t)), E.para(y.odul)), true, 4.5); G.ses.duduk(3); G.ses.buldun(); G.efekt.konfeti(G.oyuncu.x, 2, G.oyuncu.z, 80); return; }
    if (y.t <= 0) { this.yarisSil(); this.bek = rnd(50, 90); G.ui.bildir(t('Süre doldu'), t('Olsun, yenisi gelir.'), false, 3); G.ses.duduk(1); return; }
    const q = Math.ceil(y.t); if (q !== y.an) { y.an = q; if (q <= 5) G.ses.tik(0.2); const Y = YARIS[y.tur]; G.tabela?.(saat(q), Y.kalan(Math.max(0, y.n - y.k)), Y.tabela(), 1.5); }
  }

  /** Oyuncunun kendi kestikleri (ana.js, kesildi) */
  kesti(n, isikta) { this.bakT = Math.min(this.bakT ?? 1, 0.3); if (this.sure) this.sure.k += n; const y = this.yaris; if (y?.tur === 'hiz' || (isikta && y?.tur === 'isik')) { this.baslat(); y.k += n; } }
  sayim(d) {
    const s = this.sure, { G } = this, D = G.D; if (!s) return; s.t -= d;
    if (s.k >= s.n) { D.para += s.odul; D.ist.kazanc += s.odul; D.gorevler.n++; G.kirli = true; this.sure = null; this.bek = rnd(110, 170); G.basarim.yap('yetisti'); G.ui.bildir(t('Saha maça yetişti!'), t('{} kala bitirdin. +{}', saat(s.t), E.para(s.odul)), true, 4.5); G.ses.duduk(3); G.ses.buldun(); G.efekt.konfeti(G.oyuncu.x, 2, G.oyuncu.z, 80); return; }
    if (s.t <= 0) { this.sure = null; this.bek = rnd(80, 130); G.ui.bildir(t('Maç başladı'), t('{} tutam kaldı, bir dahaki maça.', E.sayi(s.n - s.k)), false, 3.5); G.ses.duduk(1); return; }
    const q = Math.ceil(s.t); if (q !== s.an) { s.an = q; G.tabela?.(saat(q), t('{} tutam kaldı', E.tamSayi(Math.max(0, s.n - s.k))), t('MAÇA KALAN SÜRE'), 1.5); }
  }

  /** Göstergedeki kart: { ad, oran, say } ya da null */
  kart() {
    const w = this.yaris; if (w) return { ad: YARIS[w.tur].ad(w), oran: w.k / w.n, say: w.basla ? `${saat(Math.max(0, Math.ceil(w.t)))} · ${E.sayi(w.k)} / ${E.sayi(w.n)}` : YARIS[w.tur].bekle() };
    if (this.sure) return { ad: t('Maça yetiştir'), oran: this.sure.k / this.sure.n, say: `${saat(Math.max(0, this.sure.t))} · ${E.sayi(this.sure.k)} / ${E.sayi(this.sure.n)}` };
    if (this.desen) { const s = this.son || (this.son = olc(this.desen, this.G.saha)); return { ad: t('Sipariş: {}', kucuk(DESENLER[this.desen.tur].ad)), oran: s.kes / s.top, say: s.kes ? t('%{} biçildi · yön %{}', Math.floor(s.kes / s.top * 100), Math.round(s.iyi / s.kes * 100)) : t('Ödül {}', E.para(this.desen.odul)) }; }
    if (this.yuva.some(y => !y.duz) && this.yuvaT > 0) { const n = this.yuva.filter(y => y.duz).length; return { ad: t('Köstebek yuvalarını düzelt'), oran: n / this.yuvaTop, say: `${n} / ${this.yuvaTop}` }; } return null;
  }
  /** Yön okunun göstereceği yer */
  hedef() { const o = this.G.oyuncu, g = this.desen, w = this.yaris; if (w?.tur === 'gol') { const x = w.s * (SAHA.x - SAHA.nokta); if (Math.hypot(x - o.x, o.z) > 7) return { x, z: 0, ad: t('Gol yarışı') }; } else if (w && w.tur !== 'hiz') { const h = this.G.mevsim.hedef(w.tur); if (h) return h; } if (g && Math.hypot(g.x - o.x, g.z - o.z) > g.e / 2 + 2.2) return { x: g.x, z: g.z, ad: t('Sipariş') }; let iyi = null; if (this.yuvaT > 0) for (const y of this.yuva) { const u = Math.hypot(y.x - o.x, y.z - o.z); if (!y.duz && u > 2.2 && (!iyi || u < iyi.u)) iyi = { x: y.x, z: y.z, u, ad: t('Köstebek yuvası') }; } return iyi; }

  guncelle(d) {
    const { G } = this; this.t += d; this.yuvalar(d); if (G.kip === 'oyun') { this.sayim(d); this.yarisSay(d); const g = this.desen; if (g && (g.t = (g.t ?? DESEN_OMUR) - d) <= 0) this.birak(); } /* dükkân açıkken süre durur */ if (this.desen && (this.bakT = (this.bakT ?? 1) - d) <= 0) { this.bakT = 1.5; this.desenBak(); }
    if (this.desen || this.yuva.length || this.sure || this.yaris || G.D.bitti || (G.test && !G.test.gorev) || !G.D.ist.sezonSatis) return; if ((this.bek -= d) > 0) return;
    const L = G.stad.ad === 'gunduz' ? SIRA : SIRA_MEVSIM; for (let i = 0; i < L.length; i++) { const s = L[this.sira++ % L.length]; if (s === 'desen' ? G.D.sahip >= 3 && this.siparis() /* oraktan önce, küçücük makasla desen uzun sürerdi */ : s === 'mevsim' ? this.mevsimlik() : s === 'kostebek' ? this.kostebek() : s === 'gol' ? this.golYarisi() : s === 'hiz' ? this.hizDenemesi() : this.geriSayim()) return; } this.bek = 40;
  }
}
