// Oyun döngüsü ve kurallar. Ortak durum G nesnesindedir (tarayıcıda window.OYUN), kaydedilen kısmı G.D.
import { resim } from './resim.js';
import './yazi/yazi.css';
import './stil.css';
import * as THREE from 'three';
import * as E from './ekonomi.js';
import { Saha, karma, bolgeBul, BOLGELER, EN, BOY, TOPLAM, KAT, boyutKur } from './saha.js';
import { Cim, ortak } from './cim.js';
import { GUN, Stadyum, OTURAK, TUNEL_X } from './stadyum.js';
import { reklamYazilari } from './reklam.js';
import { Girdi } from './girdi.js';
import { Oyuncu } from './oyuncu.js';
import { Alet } from './alet.js';
import { Vitrin } from './vitrin.js';
import { gorunumSec } from './kisi.js';
import { insanAc } from './insan.js';
import { gorunumTemiz } from './gorunum.js';
import { Yardimcilar } from './yardimci.js';
import { Efekt } from './efekt.js';
import { Goruntu } from './goruntu.js';
import { Bulut, detayDoku } from './bulut.js';
import { Toplar } from './top.js';
import { Canli } from './canli.js';
import { Gorev } from './gorev.js';
import { Gece } from './gece.js';
import { Ses, DALLAR } from './ses.js';
import { Arayuz, AYAR_ILK, DIL_DONUS } from './arayuz.js';
import { ESYALAR, esyaModel } from './modeller.js';
import { modelAc, lodGuncelle, dokulu } from './model.js';
import { hedefler, hedefYeri } from './hedefler.js';
import { kayit, ac as kayitAc } from './kayit.js';
import { t as T } from './dil.js';
import { Kol } from './kol.js';
import { Basarimlar } from './basarim.js';
import { Ipucu } from './ipucu.js';
import { Foto } from './foto.js';
import { yoneticiKur } from './yonetici.js';

const G = window.OYUN = { kip: 'yukleniyor', hazir: false, ritim: 1, ritimT: 0, basladi: false, hiz: 1 };
const tel = G.tel = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 1100;
G.ayar = { ...AYAR_ILK, ...kayit.ayarOku() }; if (!G.ayar.kesS) { delete G.ayar.kesimTur; G.ayar.kesS = 1; } /* gerçek kayıtlar geldi: eski seçim ne olursa olsun bir kez Doğal'a geçilir */ if (!(G.ayar.sur >= 2)) G.ayar.gor = { 0: '1', 2: '3', 4: '5' }[G.ayar.gor] || 'oto'; /* 1.4: kalite düzeyleri değişti */ if (G.ayar.sur !== 3) { if (!tel) delete G.ayar.kad; G.ayar.sur = 3; } /* 1.4.3: çizim hafifledi, ekran kartı bir kez daha ölçülsün */ G.ayarYaz = () => kayit.ayarYaz(G.ayar);
const kipYap = G.kipYap = k => { G.kip = k; document.body.dataset.kip = k; G.ui?.tusYaz(); };

// ---- Kurallar
G.torbaBoy = () => E.torbaBoy(G.D); G.para = E.para; G.sayi = E.sayi;
G.ritimOran = () => { const e = E.deger(G.D, 'ritim'); return Math.max(0, Math.min(1, (G.ritim - 1) / (e - 1))); };
G.makineSay = () => E.deger(G.D, 'nokta');
G.hedefOdul = h => h.odul * E.sezonDeger(G.D.sezon) * E.sezonMaliyet(G.D.sezon);
const degerle = s => s.n - s.altin + s.altin * E.deger(G.D, 'altin');
G.kesildi = (s, x, z, elle, g = 0.3) => {
  if (!s.n) return; const D = G.D; G.ritimT = 1.3; const v = degerle(s) * G.ritim * G.gece.carpan(x, z); D.torba += s.n; D.torbaDeger += v; D.ist.kesilen += s.n; G.gorev.kesti(s.n, G.gece.isikta(x, z));
  if (G.gorev.torbasiz) { const p = v * E.carpan(D); D.torba -= s.n; D.torbaDeger -= v; D.para += p; D.ist.kazanc += p; } // hız denemesinde çim doğrudan satılır
  { const z = ortak.uZaman.value, i = D.alet, u = D.usta ||= {}, l = E.ustalik(D, i); u[i] = +((u[i] || 0) + Math.max(0, Math.min(1.3, z - (G._uz ?? z)))).toFixed(2); G._uz = z; const y = E.ustalik(D, i); if (y > l) { G.ui.basari({ simge: 'usta', ad: T('{} ustalığın {} oldu', E.ALETLER[i].ad, y), not: T('Bu aletle artık hep %{} daha hızlı kesersin', Math.round(y * E.USTA_PAY * 100)) }); G.ses.buldun(); } }
  if (s.altin) { D.ist.altin += s.altin; D.ist.sezonAltin = (D.ist.sezonAltin || 0) + s.altin; G.ses.altin(); }
  const hc = s.n * E.Z.alan * (KAT > 1 ? KAT / 2 : 1); G.efekt.kirpinti(x, z, elle ? 6 + hc * 0.75 : Math.min(14, 2 + hc * 0.05), Math.max(0.05, elle ? Math.min(0.4, Math.sqrt(hc) * 0.025) : g), s.altin > 0); if (!elle) G.ses.bic(s.n); G.ui.arti(s.n, s.altin);
  if (elle && E.ALETLER[D.alet].cift) G.ses.bic(s.n); else if (elle && E.ALETLER[D.alet].tur !== 'misina') { G.oyuncu.sars = Math.min(1.6, G.oyuncu.sars + (E.ALETLER[D.alet].tur === 'yay' ? 0.35 : 0.75)); G.kol.titre(0.22, 28); }
  const e = Math.floor(Math.log10(Math.max(1, D.ist.kesilen))); if (D.esik === undefined || D.ist.kesilen - s.n < 1) D.esik = e; else if (e > D.esik) { D.esik = e; if (e > 2) { G.ui.bildir(T('{} tutam oldu!', E.tamSayi(10 ** e)), T('İlk günden beri kestiğin her tutam sayılıyor'), true, 3.5); G.ses.buldun(); G.efekt.konfeti(x, 0.5, z, 60, 3.5); } }
};
G.yardimKesti = (s, x, z, robot) => {
  const p = degerle(s) * E.carpan(G.D) * E.YARDIMCI_PAY; G.D.para += p; G.D.ist.kazanc += p; G.D.ist.kesilen += s.n;
  if (Math.hypot(x - G.oyuncu.x, z - G.oyuncu.z) < 18 && Math.random() < 0.5) G.efekt.kirpinti(x, z, robot ? 3 : 1, 0.15, s.altin > 0, false);
};
G.torbaDolu = () => { const t = performance.now(); if (t - (G._td || 0) < 2200) return; G._td = t; G.ses.olmaz(); G.kol.titre(0.5, 90); G.ui.bildir(T('Torba dolu'), T(E.deger(G.D, 'kurye') ? 'Dron yolda, ya da kendin sat.' : 'Çim alımdaki tekneye boşalt.')); };
G.sat = dron => {
  const D = G.D; if (D.torba < 1) return; const p = Math.round(D.torbaDeger * E.carpan(D)); D.para += p; D.ist.kazanc += p; D.ist.satis++; D.ist.sezonSatis = (D.ist.sezonSatis || 0) + 1; D.torba = 0; D.torbaDeger = 0; G.ui.bildirSil(T('Torba dolu'));
  G.ui.ucur('+' + E.para(p)); G.ses.sat(p); if (!dron) { const y = G.yakinMakine(); G.stad.satis.sat(y.i, p); const o = G.oyuncu, [fx, fz] = o.ileri; G.efekt.at([o.x + fx * 0.4, o.goz - 0.5, o.z + fz * 0.4], y.tekne, 90); } G.kirli = true;
};
G.yakinMakine = () => { let iyi = null; const o = G.oyuncu, on = G.alet?.makine ? G.alet.a.on : 0, [fx, fz] = o.govdeIleri; /* makinenin kafası halkaya değince de satılır */ for (let i = 0; i < G.makineSay(); i++) { const y = G.stad.satisYeri(i), u = Math.min(Math.hypot(y.x - o.x, y.z - o.z), on ? Math.hypot(y.x - o.x - fx * on, y.z - o.z - fz * on) : 1e9); if (!iyi || u < iyi.u) iyi = { ...y, u }; } return iyi; };
G.yonHedef = () => {
  if (G.D.torba >= G.torbaBoy() && !G.gorev.torbasiz) { const y = G.yakinMakine(); return y.u > y.r + 0.4 ? { ...y, ad: T('Çim alım') } : null; }
  if (G.saha.oran > 0.97 && G.saha.kalan) { if (!G._yc || performance.now() - G._yc.t > 400) { const y = G.saha.enYakin(G.oyuncu.x, G.oyuncu.z); G._yc = { t: performance.now(), y }; } const y = G._yc.y; return y && y.d > 1.5 ? { x: y.x, z: y.z, ad: T('Kalan çim') } : null; } const q = G.gorev.hedef(); if (q) return q;
  const e = G.esyalar?.find(a => a.acik && !a.alindi && Math.hypot(a.x - G.oyuncu.x, a.z - G.oyuncu.z) < 25); if (e) return { x: e.x, z: e.z, ad: T('Bir şey parlıyor') };
  const b = G.hedefBolge(), m = BOLGE_ORTA[b]; return m && bolgeBul(G.oyuncu.x, G.oyuncu.z) !== b ? { x: m[0], z: m[1], ad: BOLGELER[b] } : null;
};
/** Bölgelerin ortası; saha kenarı dört yanda olduğu için oku yoktur */
const BOLGE_ORTA = [[0, 0], [-44.2, 0], [44.2, 0], [-22, -20], [22, -20], [-22, 20], [22, 20]];
/** Hedef "bir bölgeyi bitir" ise bitmesine en az kalan bölge, değilse -1. Harita da onun sınırını çizer */
G.hedefBolge = () => { const D = G.D, S = G.saha; if (D.bitti || !hedefler(D)[D.hedef]?.bolge) return -1; let iyi = -1; for (let b = 0; b < 8; b++) if (!D.bolum.includes(b) && (iyi < 0 || S.bolgeKalan[b] < S.bolgeKalan[iyi])) iyi = b; return iyi; };
G.aletAl = i => { const D = G.D; if (i !== D.sahip + 1 || !E.ALETLER[i]) return false; const f = E.aletFiyat(D, i); if ( D.para < f) return false; D.para -= f; D.sahip = D.alet = i; G.ses.yeniAlet(); G.ui.bildir(T('{} artık senin', E.ALETLER[i].ad), E.ALETLER[i].not, true); G.kirli = true; return true; };
G.yukAl = id => { const D = G.D, m = E.maliyet(D, id); if (D.para < m) return false; D.para -= m; D.yuk[id] = E.seviye(D, id) + 1; G.ses.al(); G.kirli = true; return true; };
/** Stadyumun eskiyen bir yerini yeniletir; değişim oyuna dönünce gözünün önünde olur */
G.yapiAl = id => { const D = G.D, y = E.YAPILAR.find(a => a.id === id); if (!y || D.yapi.includes(id) || D.para < y.fiyat) return false; D.para -= y.fiyat; D.yapi.push(id); (G.yapilacak = G.yapilacak || []).push(id); G.ses.al(); G.kirli = true; return true; };
function yapiGoster() {
  const l = G.yapilacak; G.yapilacak = null; for (const id of l) G.stad.yapiYap(id); const son = E.YAPILAR.find(a => a.id === l[l.length - 1]), D = G.D; G.ses.yeniAlet();
  if (D.yapi.length === E.YAPILAR.length) { G.ui.bildir(T('Stadyum yepyeni oldu!'), T('Bütün yenilemeler bitti, satışlar kalıcı +%30'), true, 6); G.cosku = 8; G.efekt.kutla(9, G.oyuncu, G.ses); G.efekt.yagdir(12); } else G.ui.bildir(T('Yenilendi: {}', l.length > 1 ? T('{} yer', l.length) : son.ad), T('Çevrene bak. Satışlar kalıcı +%{}', l.length * 3), true, 4);
}
G.kupaAl = id => { const D = G.D, m = E.kupaMaliyet(D, id); if (D.kupa < m) return false; D.kupa -= m; D.kupaYuk[id] = (D.kupaYuk[id] || 0) + 1; G.ses.al(); G.kirli = true; return true; };
G.alinabilir = () => { const D = G.D, s = D.sahip + 1, alet = s < E.ALETLER.length && D.para >= E.aletFiyat(D, s) ? 1 : 0, say = l => l.filter(y => D.para >= E.maliyet(D, y.id)).length, yuk = say(E.YUKSELTMELER), yard = say(E.YARDIMCILAR); return { alet, yuk, yard, kupa: E.KUPALAR.filter(k => D.kupa >= E.kupaMaliyet(D, k.id)).length, yapi: E.YAPILAR.filter(y => !D.yapi.includes(y.id) && D.para >= y.fiyat).length, toplam: alet + yuk + yard }; };

function bolgeleriDenetle() {
  const { saha: S, D } = G;
  for (let b = 0; b < 8; b++) {
    if (D.bolum.includes(b)) continue; const k = S.bolgeKalan[b];
    if (k > S.bolgeTop[b] * 0.002) continue;
    if (k) { S.sifirla(); S.bolgeTemizle(b); const p = degerle(S.s) * E.carpan(D); D.para += p; D.ist.kazanc += p; D.ist.kesilen += k; } // son kırıntılar kendiliğinden toplanır
    D.bolum.push(b); const o = Math.round(S.bolgeTop[b] * 0.25 * E.carpan(D)); D.para += o; D.ist.kazanc += o; G.kirli = true;
    G.ui.bildir(T('{} bitti!', BOLGELER[b]), T('Ödül {}, satışlar kalıcı +%10', E.para(o)), true, 4); G.ses.sevinc(0.7); G.ses.duduk(1); G.cosku = 6; G.efekt.kutla(3, G.oyuncu, G.ses); const o2 = G.oyuncu, [fx, fz] = o2.ileri; G.efekt.konfeti(o2.x + fx * 4, 2, o2.z + fz * 4, 110);
  }
  const dn = donumSay(S.oran); if (dn > G.donum) { G.donum = dn; const [, ad, not] = DONUM[dn - 1]; G.ui.bildir(T(ad), T(not, G.gun()), true, 5); G.tabela(E.yuzdeKisa(S.oran), T(ad), T('{}. GÜN', G.gun()), 6); G.ses.duduk(2); G.ses.sevinc(0.8); G.cosku = Math.max(G.cosku, 8); G.efekt.kutla(5, G.oyuncu, G.ses); G.efekt.yagdir(6); }
  if (!S.kalan && !D.bitti) { if (D.torba >= 1) G.sat(true); D.bitti = true; G.sonA = undefined; G.sonT = 5.5; G.cosku = 30; G.ses.duduk(3); G.ses.sevinc(1.2); G.efekt.kutla(24, G.oyuncu, G.ses); G.efekt.yagdir(32); G.ui.bildir(T('SAHA HAZIR'), T('Son tutam da kesildi! Fıskiyeler senin için açıldı.'), true, 5); G.kirli = true; }
}
/** Sahanın dönüm noktaları: [oran, ad, not]. Bitişe kadar arada kutlanacak bir şey olsun */
const DONUM = [[0.1, 'Onda biri tamam', '{}. gün. Sahanın rengi değişmeye başladı.'], [0.25, 'Çeyreği tamam', '{}. gün. Artık tribünden bakınca belli oluyor.'], [0.5, 'Devre arası', '{}. gün. Sahanın yarısı biçildi, kalan yarısı bitirdiğin kadar.'], [0.75, 'Son çeyrek', '{}. gün. Dörtte üçü bitti, aletlerin hiç bu kadar iyi olmamıştı.'], [0.9, 'Son düzlük', '{}. gün. Onda biri kaldı, sahanın çizgileri görünüyor.']], donumSay = o => DONUM.filter(q => o >= q[0]).length;
/** Sahada kaçıncı gün: bir gün 25 dakika sürer (stadyum.js gunAni) */
G.gun = () => Math.floor(G.D.ist.sezonSure / GUN) + 1;
function hedefDenetle() {
  const h = hedefler(G.D)[G.D.hedef]; if (!h) return; const [a, b] = h.say(G.D, G.saha); if (a < b) return;
  const o = G.hedefOdul(h); G.D.para += o; G.D.ist.kazanc += o; G.D.hedef++; G.ui.hedefTamam(o); G.ses.al(); G.kirli = true;
}

// ---- Kayıp eşyalar
function esyaKur() {
  G.esyalar?.forEach(e => e.g.removeFromParent()); G.esyalar = ESYALAR.map((_, i) => {
    let x, z, n = 0; do { x = (karma(i * 7 + n, G.D.tohum) - 0.5) * (EN - 5); z = (karma(i * 7 + n + 999, G.D.tohum ^ 0x5bd1) - 0.5) * (BOY - 5); n++; } while (Math.hypot(x + 5, Math.abs(z) - 34) < 7 && n < 9);
    const g = new THREE.Group(), m = esyaModel(i); m.scale.setScalar(1.7); g.add(m); const p = new THREE.Sprite(parilti); p.scale.set(0.55, 0.55, 1); p.position.y = 0.32; g.add(p); g.position.set(x, 0.02, z); g.rotation.y = karma(i, 3) * 6; g.visible = false; G.sahne.add(g);
    return { i, x, z, g, p, acik: false, alindi: G.D.esyaSezon.includes(i) };
  });
}
const parilti = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.25, '#f6c94599'); g.addColorStop(1, '#f6c94500'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); k.fillStyle = '#fffbe0'; k.fillRect(31, 4, 2, 56); k.fillRect(4, 31, 56, 2); return new THREE.CanvasTexture(c); })() });
const KUPA_ESYA = 15; // modeller.js, ESYALAR: Şampiyonluk kupası
function esyaGuncelle() {
  const t = ortak.uZaman.value, menzil = ['arac', 'makine'].includes(E.ALETLER[G.D.alet].tur) ? 3 : 1.5;
  for (const e of G.esyalar) {
    if (e.alindi) { e.g.visible = false; continue; } if (!e.acik) { if (!G.saha.acik(e.x, e.z)) continue; e.acik = true; }
    e.g.visible = true; e.p.material.rotation = t * 0.7; e.p.position.y = 0.34 + Math.sin(t * 2.5 + e.i) * 0.05;
    if (Math.hypot(e.x - G.oyuncu.x, e.z - G.oyuncu.z) < menzil) {
      e.alindi = true; const D = G.D, yeni = !D.esya.includes(e.i), o = Math.round((250 + G.saha.kesilen * 0.02) * E.carpan(D)); D.esyaSezon.push(e.i); if (yeni) D.esya.push(e.i); D.para += o; D.ist.kazanc += o; G.kirli = true;
      if (e.i === KUPA_ESYA && (D.takim0 ?? G.ayar.takim) === 1) { /* sarı-lacivertle başlayana özel */ G.ui.bildir(T('13 yıllık kupa, sonunda buldun!'), T('Meğer hep bu çimin altındaymış. +{}', E.para(o)), true, 8); G.tabela(T('13 YIL SONRA'), T('KUPA BULUNDU'), T('ÇİMİN ALTINDAYMIŞ'), 10); G.cosku = 10; G.ses.buldun(); G.ses.sevinc(1); G.efekt.kutla(8, G.oyuncu, G.ses); G.efekt.konfeti(e.x, 0.4, e.z, 120, 4); continue; }
      G.ses.buldun(); G.efekt.konfeti(e.x, 0.4, e.z, 40, 2.5); G.ui.bildir(T('{} buldun!', ESYALAR[e.i].ad), `${ESYALAR[e.i].not} +${E.para(o)}${yeni ? T(', satışlar kalıcı +%2') : ''}`, true, 4);
    }
  }
}

// ---- Yakındaki şeyle etkileşim (F ya da ekrandaki düğme): kalk, şut çek, otur
G.etkiBul = () => {
  const o = G.oyuncu; if (o.oturan) return { ad: T('Kalk'), yap: () => o.kalk() }; if (G.alet.makine) return G.gorev.golYeri() ? { ad: T('Makineyi bırak'), yap: () => { G.D.alet = Math.min(E.NO.misina, G.D.sahip); G.ses.tik(); } } : null;
  const yv = G.gorev.yuvaBul(); if (yv) return { ad: T('Toprağı düzelt'), yap: () => G.gorev.duzelt(yv) };
  const b = G.top.onde(); if (b) return { ad: T('Şut çek'), yap: () => { G.top.sut(b); G.ses.vur(); G.gorev.sut(); } };
  const [fx, fz] = o.ileri; let iyi = null, u0 = 9; for (const k of OTURAK) { const dx = k.x - o.x, dz = k.z - o.z, u = Math.hypot(dx, dz); if (u < k.er && u < u0 && dx * fx + dz * fz > u * 0.3) { u0 = u; iyi = k; } } return iyi ? { ad: T('Otur'), yap: () => o.otur(iyi) } : null;
};
G.oturak = OTURAK; G.etkiYap = () => { G.etkiBul()?.yap(); };
/** Tabelada kısa süre başka bir şey yazar */
G.tabela = (a, b, c, sn) => { G.golT = sn; G._ey = null; G.stad.ekran(a, b, c); };
/** Gol: torbanın yüzde ikisi kadar harçlık */
G.gol = (s, b) => {
  const D = G.D, p = Math.max(5, Math.round(G.torbaBoy() * 0.02 * E.carpan(D))); D.para += p; D.ist.kazanc += p; D.ist.gol = (D.ist.gol || 0) + 1; G.kirli = true; G.golT = 3.2; G._ey = null; G.stad.ekran(T('GOL!'), T('{}. golün', D.ist.gol), T('TOP PENALTI NOKTASINA DÖNÜYOR')); G.kol.titre(0.8, 160);
  G.ui.bildir(T('GOL!'), `+${E.para(p)}`, true, 1.6); G.gorev.gol(); G.ses.duduk(1); G.efekt.konfeti(b.x, 1.2, b.z, 60, 4);
};

// ---- Kip geçişleri
/** Kaydı olmayan oyuncu zorluğu seçince: saha o sıklıkta baştan kurulur */
/** Karakterin görünüşü: kayıtta `D.kisi` */
G.kisiYap = o => { G.D.kisi = gorunumTemiz(o); gorunumSec(G.D.kisi); };
G.yeniBasla = z => { if (G.kip !== 'baslik') return; if (G.D.zorluk !== z || KAT !== E.ZORLUKLAR[z].kat) { zorlukKur(z); const g = G.D.kisi; G.D = E.yeniOyun(); G.D.kisi = g; dunyaKur(null); } G.D.takim0 = G.ayar.takim; G.ayar.kisi = G.D.kisi; G.ayarYaz(); G.stad.yapiKur(G.D.yapi); if (G.test) G.basla(); else G.girisYap(); };
/** Oyuncu tünelinden sahaya yürüyüş (yeni oyun). Herhangi bir tuş ya da dokunuş atlar. */
const GIRIS = [[0, -49.6, 0.02], [0, -47.2, 0.03], [0, -43.5, 0.05], [0, -39.6, 0.14], [0.6, -37.2, 0.17], [3.1, -34.7, -0.12]].map(([x, z, e]) => [TUNEL_X + x, z, e]), GIRIS_T = 7.4;
G.sesAyar = () => { const a = G.ayar, v = { ses: a.ses, muzik: a.muzik, efekt: a.efekt, gece: !!a.sesGece, mono: !!a.mono, surekli: !!a.muzikHep, kis: a.kesimKis !== false, tur: a.kesimTur || 'dogal' }; for (const k of DALLAR) v[k] = a[k] ??= a.efekt; /* eski ayarlarda yalnız Efektler vardı: yeni dallar onun düzeyinden başlar */ G.ses.ayarla(v); };
G.girisYap = () => { G.ses.ac(); G.sesAyar(); G.girdi.kilitle(); G.giris = { t: 0 }; ortak.uN.value.set(0, 0, 0, 0); G.D.yer = null; const o = G.oyuncu; o.yon = o.govde = Math.PI; kipYap('giris'); };
G.girisBitir = () => { if (!G.giris) return; G.giris = null; const o = G.oyuncu, s = GIRIS[GIRIS.length - 1]; o.x = s[0]; o.z = s[1]; o.yon = o.govde = Math.PI - 0.25; o.egim = -0.62; G.girdi.birak(); G.girdi.bx = G.girdi.by = 0; G.basla(); };
function girisAdim(d) {
  const g = G.giris; g.t += d; const t = Math.min(1, g.t / GIRIS_T), e = t * (1.12 - 0.12 * t * t), n = GIRIS.length - 1, u = Math.min(n - 1e-4, e * n), i = Math.floor(u), f = u - i, P = k => GIRIS[Math.max(0, Math.min(n, k))], cr = k => { const [a, b, c, h] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - h) * f * f + (3 * b - a - 3 * c + h) * f * f * f); };
  const son = Math.max(0, (t - 0.8) / 0.2), ad = g.t * 5.6, o = G.oyuncu; o.x = cr(0); o.z = cr(1); G.kam.position.set(o.x, 1.62 - 0.14 * son + Math.sin(ad * 2) * 0.026, o.z); G.kam.rotation.set(cr(2) - 0.5 * son * son, Math.PI - 0.25 * son + Math.sin(g.t * 0.9) * 0.05 * (1 - son), Math.cos(ad) * 0.004);
  if (g.t >= GIRIS_T) G.girisBitir();
}
G.basla = () => { G.ses.ac(); G.sesAyar(); kipYap('oyun'); G.girdi.kilitle(); if (!G.basladi && G.eskiKayit && !G.D.yapi.length) { G.eskiKayit = false; setTimeout(() => G.ui.bildir(T('Stadyum eskimiş'), T('Dükkândaki Stadyum sayfasından yenileyebilirsin.'), true, 6), 1200); } if (!G.basladi) { G.basladi = true; const y = G.yokken; if (y) { G.ui.bildir(T('Sen yokken {} tutam biçildi', E.sayi(y.n)), T('Kazancın {}', E.para(y.para)), true, 5); G.yokken = null; } if (G.D.bitti) G.ui.bildir(T('Bu saha senin eserin'), T('Eksik kalanlar dükkândaki Saha sayfasında yazıyor.'), true, 6); } };
G.panelAc = s => { if (!['oyun', 'son'].includes(G.kip)) return; if (s) G.ui.sekme = s; kipYap('panel'); G.girdi.coz(); G.dukkanAcildi = true; G.ui.panel(true); G.ses.tik(); };
G.menuAc = () => { if (!['oyun', 'baslik'].includes(G.kip)) return; G.menuT = performance.now(); kipYap('menu'); G.girdi.coz(); G.ui.menu(); G.yaz(); };
G.don = () => { G.girdi.bekleyen = null; if (!['panel', 'menu', 'son'].includes(G.kip)) return; if (G.dilDonus) { G.dilDonus = false; G.ses.ac(); G.sesAyar(); } if (!G.basladi) return kipYap('baslik'); kipYap('oyun'); G.girdi.don(); };
G.tusBas = k => {
  if (G.kapali) return;
  if (G.kip === 'giris') return G.girisBitir();
  const is = G.girdi.isi(k); if (is === 'dukkan' || is === 'etki' || is === 'alet' || is === 'aletIleri' || is === 'foto' || is === 'kamera') G.eylem(is);
  else if (k === 'Escape') G.eylem('geri'); else if (k === 'Enter' && G.kip === 'baslik' && !document.activeElement?.matches?.('button, input')) G.ui.is(document.body.dataset.adim ? 'ileri' : 'basla'); // odaktaki düğmeyi tarayıcı kendisi basar
};
/** Tuş, kol düğmesi ya da ekrandaki düğme aynı işi yapar */
G.eylem = is => {
  if (G.kip === 'foto') return ['geri', 'menu', 'foto'].includes(is) ? G.foto.kapat() : undefined;
  const oyun = G.kip === 'oyun'; if (is === 'dukkan') oyun ? G.panelAc() : G.kip === 'panel' && G.don(); else if (is === 'menu') G.menuAc(); else if (is === 'geri') oyun ? G.menuAc() : G.kip === 'baslik' || G.vitrin.acik ? G.ui.geri() : G.don(); else if (!oyun) return;
  else if (is === 'foto') G.foto.ac(); else if (is === 'kamera') { if (E.ALETLER[G.D.alet].tur === 'arac') { G.ayar.aracKam = G.ayar.aracKam === 'ic' ? 'dis' : 'ic'; G.ayarYaz(); G.ses.tik(); } } else if (is === 'etki') G.etkiYap(); else if (G.D.sahip) { const n = G.D.sahip + 1; G.D.alet = (G.D.alet + (is === 'alet' ? n - 1 : 1)) % n; G.ses.tik(); G.ui.bildir(E.ALETLER[G.D.alet].ad, '', false, 1.2); }
};

// ---- Kayıt
G.yaz = () => { if (G.kapali || !G.hazir) return; const o = G.oyuncu, [yx, yz] = o.oturan ? o.oturan.eski : [o.x, o.z]; G.D.yer = G.giris ? null : [+yx.toFixed(2), +yz.toFixed(2), +o.yon.toFixed(3)]; if (G.test?.kayitsiz) return; G.gorev?.sakla(); const oldu = kayit.yaz(G.D, G.saha); G.kirli = false; if (!oldu && !G._ky) { G._ky = 1; G.ui.bildir(T('Tarayıcı kayda izin vermiyor'), T('Gizli pencere olabilir. Menüden kaydı indirebilirsin.'), false, 6); } };
G.disariVer = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([kayit.disari(G.D, G.saha)], { type: 'text/plain' })); a.download = `stadium-snip-simulator-${new Date().toISOString().slice(0, 10)}.tutam`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
G.iceriAl = metin => { try { const k = kayitAc(metin.trim()), z = k.D.zorluk || 'orta', kat = k.D.kat || 1; boyutKur(z, kat); try { new Saha().kur(k.D.tohum, k.saha); } catch (e) { boyutKur(G.D.zorluk, G.D.kat); throw e; } zorlukKur(z, kat); G.D = kayittan(k.D); G.kisiYap(G.D.kisi); dunyaKur(k.saha); G.stad.yapiKur(G.D.yapi); G.yaz(); G.ui.menu(); G.don(); G.ui.baslik(true); G.ui.bildir(T('Kayıt yüklendi'), T('Saha {}', E.yuzde(G.saha.oran)), true); } catch (e) { G.ui.bildir(T('Kayıt yüklenemedi'), T(e.message)); G.ses.olmaz(); } };
G.sil = () => { G.kapali = true; kayit.sil(); location.reload(); };

/** Tutam sıklığını değiştirir: harita, dokular ve ekonomi birlikte */
function zorlukKur(z, kat = E.ZORLUKLAR[z].kat) { boyutKur(z, kat); E.zorlukSec(z, kat); if (G.saha?.h.length === TOPLAM && G.saha.kat === KAT) return; G.saha = new Saha(); G.cim?.sahaKur(G.saha); }
/** 2.4 ve öncesinde on alet vardı: numaralar yeni sıraya çevrilir, arada kalan yeni aletler de onun olur. Hedef kaldığı yerden sürer */
function diziCevir(D) { const y = i => E.DIZI[i] ?? 0; D.alet = y(D.alet); D.sahip = y(D.sahip); D.usta = Object.fromEntries(Object.entries(D.usta || {}).map(([i, s]) => [y(i), s])); if (D.kat > 1 && !D.surekli) D.hedef = hedefYeri(D.hedef); D.dizi = 2; }
/** Kayıttaki oyun. Eski kayıtlarda eksik olanlar tamamlanır; 2.2 ve öncesi tek kat çimle sürer */
const kayittan = d => { const D = { ...E.yeniOyun(), bant: 0, dizi: 1, ...d, yapi: (d.yapi || []).map(i => i === 'fiskiye' ? 'pist' : i) }; if (D.dizi < 2) diziCevir(D); return D; }; // 2.3 ve öncesinde fıskiye satın alınırdı; yerine pist geldi, parası boşa gitmez
function dunyaKur(veri) {
  G.sonT = 0; G.cosku = 0; G._ey = null; /* tabeladaki sayı yeni sahanınki olsun: yüzde ikisinde de 0 olabilir */ // önceki sahanın bekleyen "Saha hazır" ekranı içeri alınan kayıtta açılmasın
  G.saha.desenYon = (x, z) => G.gorev.yon(x, z); G.saha.kur(G.D.tohum, veri, !G.D.bant); G.D.bant = 1; G.donum = donumSay(G.saha.oran); G.cim.yukle(); esyaKur(); G.stad.sure = G.D.ist.sezonSure; G.stad.donem('gunduz'); G.stad.yak(); G.alet.isik(G.stad); G.gorev.kur(); G.gece.kur(); G.yapilacak = null; const y = G.D.yer, o = G.oyuncu; if (y) { [o.x, o.z, o.yon] = y; if (Math.abs(o.z) > 41) o.z = Math.sign(o.z) * 36.5; /* 1.4.1 ve öncesi: otururken yazılmış kayıt */ if (Math.abs(o.x - TUNEL_X) < 2.4 && o.z < -36) o.z = -35; /* eskiden içine girilebilen tünelde yazılmış */ } else { [o.x, o.z] = GIRIS[GIRIS.length - 1]; o.yon = Math.PI - 0.25; o.egim = -0.62; } o.oturan = null; o.govde = o.yon; o.vx = o.vz = 0; G.ui.gosterPara = G.D.para;
}

// ---- Görüntü kalitesi: [çim düzeyi, çözünürlük çarpanı, efekt düzeyi (goruntu.js), iç çözünürlük oranı]
const KADEME = tel ? [[1, 2, 1, 0.77], [1, 1.75, 0, 1], [0, 1.6, 0, 1], [0, 1.3, 0, 1], [0, 1.05, 0, 1], [0, 0.85, 0, 1], [0, 0.65, 0, 1]] : [[3, 2, 2, 1], [2, 1.5, 2, 0.77], [2, 1, 2, 0.67], [1, 1, 1, 0.67], [1, 0.8, 0, 1], [0, 0.8, 0, 1], [0, 0.62, 0, 1]];
/** Akıllı ölçekleme seçimi: iç çözünürlüğün ekrana oranı */
export const OLCEK = { tam: 1, kalite: 0.77, denge: 0.67, hiz: 0.5 };
/** Kesilecek çimin işaret rengi (doğrusal) */
const NISAN = { sari: [1, 0.93, 0.45], beyaz: [1, 1, 1], mavi: [0.3, 0.78, 1], pembe: [1, 0.32, 0.72] }, CIM_SIK = { az: 0, orta: 1, sik: 2, ultra: 3 }, GOLGE_BOY = { dusuk: 2048, orta: 4096, yuksek: 8192 };
/** Uyarlanan çözünürlük: ekran kartı yetişemezse önce kenar örneklemesi, sonra iç çözünürlük basamak basamak iner; ekranın kendi çözünürlüğü değişmez */
const BASAMAK = [1, 0.87, 0.77, 0.67, 0.58]; // en altta ekran çözünürlüğü de beşte bir iner, ortam kapanması kapanır
G.goruntu = () => { const a = G.ayar, k = a.gor === 'oto' ? a.kad ?? (tel ? 2 : 1) : +a.gor; const [n, c, fx, oc] = KADEME[k], taban = OLCEK[a.olcek] || oc; if (k !== G.kademe || G._tb !== taban) { G.bas = OLCEK[a.olcek] ? 0 : a.bas?.[k] ?? 0; G._tb = taban; } G.kademe = k; G.fx = !G.goruntuH || G.duzCiz ? 0 : fx; const m = [[k || tel ? 0 : 4, taban, 1, true]]; if (!k && !tel) m.push([0, taban, 1, true]); if (!OLCEK[a.olcek]) { for (const b of BASAMAK) if (b < taban) m.push([0, b, 1, true]); m.push([0, 0.67, 0.8, true], [0, 0.58, 0.8, false]); } G.basamak = G.fx ? m.length - 1 : 0; let cik; [G.ornek, G.olcek, cik, G.aoVar] = m[G.bas = Math.min(G.bas, G.basamak)]; G.agir = !k && !tel && G.bas < 2; /* Ultra'nın sık çimi ve ince gölgeleri: kart yetişmezse Yüksek'inkilere iner */ const cn = CIM_SIK[a.cimS] ?? (k || G.agir || tel ? n : KADEME[1][0]); if (G.cim.n !== cn) G.cim.nitelik(cn); G.r.setPixelRatio(Math.min(devicePixelRatio || 1, Math.max(1, c)) * Math.min(1, c) * cik); boyut(); G._ks = []; };
/** Bir karenin ekran kartında kaç ms sürdüğü (n denemenin en iyisi) */
function cizSure(n) { const gl = G.r.getContext(), p = new Uint8Array(4), bit = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); let ms = 1e3; G.ciz(); bit(); for (let i = 0; i < n; i++) { const t = performance.now(); G.ciz(); bit(); ms = Math.min(ms, performance.now() - t); } return ms; }
/** Çizimin ekran kartındaki süresi (ms), kareyi bekletmeden ölçülür; tarayıcı izin vermiyorsa 0 kalır */
let sayac = null, soru = null, soruK = 0; G.kartMs = 0;
function kartOlc(ciz) {
  const gl = G.r.getContext(); if (sayac === null) sayac = gl.getExtension('EXT_disjoint_timer_query_webgl2') || false; if (!sayac) return ciz(); if (soru && gl.getQueryParameter(soru, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(sayac.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(soru, gl.QUERY_RESULT) / 1e6; if (ms > 0.2 && ms < 400) (G._km ||= []).push(ms); } gl.deleteQuery(soru); soru = null; }
  if (soru || ++soruK % 5) return ciz(); soru = gl.createQuery(); gl.beginQuery(sayac.TIME_ELAPSED_EXT, soru); ciz(); gl.endQuery(sayac.TIME_ELAPSED_EXT);
}
G.kartOlc = kartOlc;
/** Windows'ta tarayıcı oyunu işlemcinin içindeki ekran kartına mı verdi? */
G.tumlesik = () => { if (tel || !/Windows/.test(navigator.userAgent)) return false; const gl = G.r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), ad = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; return /Intel|Radeon(\(TM\))?( Vega \d+| \d+M)? Graphics/.test(ad) && !/Arc/.test(ad); };
/** Bir karenin ekran kartındaki payı (ms): istenen kare hızına tarayıcının kendi işi de sığsın. Sınır seçilmediyse hedef 60 karedir. */
const hedefMs = () => 750 / Math.max(30, G.ayar.sinir ? Math.min(G.ayar.sinir, G.hz || 60) : 60);
function uyarla(d) {
  if (!G.fx || !G.basamak || document.hidden) return; const u = G._uy ||= { l: [], bekle: 0, cik: 0 }; u.l.push(d); if (u.l.length < 24) return; const orta = u.l.sort((a, b) => a - b)[12] * 1000, km = G._km?.length ? G._km.sort((a, b) => a - b)[G._km.length >> 1] : 0; const HEDEF = hedefMs(); u.l = []; G._km = []; if (km) G.kartMs = km; if (u.bekle-- > 0) return;
  const git = b => { b = Math.max(0, Math.min(G.basamak, b)); if (b === G.bas) return; G.bas = b; if (!G.test) { G.ayar.bas = { ...G.ayar.bas, [G.kademe]: b }; G.ayarYaz(); } G.goruntu(); u.bekle = 2; };
  if (km ? km > HEDEF * 1.12 : orta > 18.5 && !G._sinirli && !G.ayar.sinir) { u.cik = 0; if (!km && cizSure(3) < orta * 0.6) { G._sinirli = true; return; } /* 50 Hz ekran veya pil tasarrufu: yavaşlık karttan değil */ u.yasak = { b: G.bas, t: performance.now() }; git(G.bas + (km > HEDEF * 2.5 ? 4 : km > HEDEF * 1.9 ? 2 : 1)); }
  else if (G.bas > 0 && (km ? km < HEDEF * 0.72 : orta < 17.2)) { if (++u.cik > (km ? 5 : 40) && !(u.yasak && u.yasak.b >= G.bas - 1 && performance.now() - u.yasak.t < (km ? 45e3 : 3e5))) { u.cik = 0; git(G.bas - 1); } } else u.cik = 0;
}
function kaliteIzle(d) { if (!G.test || G.test.uyar) uyarla(d); if (G.fx && G.bas < G.basamak) return; if (G.ayar.gor !== 'oto' || document.hidden || G.test || G._sinirli || G.ayar.sinir === 30) return; const k = G._ks; k.push(d); if (k.length < 100) return; k.sort((a, b) => a - b); const orta = k[50]; G._ks = []; if (orta > 0.0225 && G.kademe < KADEME.length - 1) { if (++G._yavas > 1) { /* çizim hızlı bitiyorsa kareyi tarayıcı sınırlıyordur (pil tasarrufu): kaliteyi düşürmek işe yaramaz */ if (cizSure(4) < orta * 600) { G._sinirli = true; return; } G.ayar.kad = G.kademe + 1; G._yavas = 0; G.ayarYaz(); G.goruntu(); } } else G._yavas = 0; }
function boyut() { const w = innerWidth, h = innerHeight; G.r.setSize(w, h, false); G.goruntuH?.kur(G.r.domElement.width, G.r.domElement.height, G.olcek, G.fx); G.r.toneMappingExposure = G.ayar.parlak ?? 1; ortak.uNisR.value.setRGB(...(NISAN[G.ayar.nisanR] || NISAN.sari)); G.alet.golge(G.fx > 1 && G.ayar.golge !== 'dusuk', G.agir ? 2048 : 1024); G.stad.ultra = G.agir; if (!tel) G.stad.golgeBoy(GOLGE_BOY[G.ayar.golge] || (G.stad.ultra ? 8192 : 4096)); const ince = G.fx > 1 || (G.fx && !tel); /* hacimli bulut ve yakın gölge Orta'da da var */ if (ince && !G.stad.bulut) { G.stad.bulut = new Bulut(G.r); G.stad.bulut.hepsi(G.stad); G.stad.cevreIste = true; } G.stad.gm.uniforms.uBul.value = +ince; G.stad.bulut?.yogunluk(G.agir ? 32 : 96, G.agir ? 80 : 56); const a = w / h; G.kam.aspect = a; G.kam.fov = a > 1 ? (G.basladi ? G.ayar.fov : 72) : Math.min(88, 72 / Math.sqrt(a)); G.kam.updateProjectionMatrix(); const e = G.alet.kam; e.aspect = a; e.fov = a > 1 ? 58 : 58 / Math.pow(a, 0.75); e.updateProjectionMatrix(); }

// ---- Döngü
/** Biten sahada kupanın çevresinde ağır ağır dönen kamera: kupa geniş ekranda yazıların sağında, dik ekranda üstünde durur. Havai fişek ekran açık kaldıkça sürer */
function sonAdim(d) { if ((G._hf = (G._hf ?? 4) - d) <= 0) { G._hf = 5 + Math.random() * 5; G.efekt.kutla(1.4, { x: 0, z: 0 }, G.ses); } const a = G.sonA = (G.sonA ?? 0.5) + d * 0.05; G.kamUzak = true; ortak.uN.value.set(0, 0, 0, 0); const en = innerWidth / innerHeight, yatay = en > 1.2; G.kam.position.set(Math.sin(a) * 15, 4.6 + Math.sin(a * 0.7) * 1.2, Math.cos(a) * 12); const x = -G.kam.position.x, y = 2.1 - G.kam.position.y, z = -G.kam.position.z, e = Math.atan2(y, Math.hypot(x, z)), yy = Math.tan(G.kam.fov * Math.PI / 360); G.kam.rotation.set(yatay ? e - 0.13 : e - Math.atan(yy * 0.52), Math.atan2(-x, -z) + (yatay ? Math.atan(yy * en * 0.66) : 0), 0); }
G.boyut = boyut;
/** Ortadaki nokta çıkmayan aletler: keseceği tutamlar zaten parlıyor */
const NOKTASIZ = ['tirnak', 'kagit', 'cim', 'cit', 'akulu', 'misina'];
G.adim = d => {
  { const f = G.vitrin.acik ? G.vitrin.fov : G.kip === 'foto' ? G.foto.f : G.kam.aspect > 1 ? (G.basladi ? G.ayar.fov : 72) : Math.min(88, 72 / Math.sqrt(G.kam.aspect)); if (f !== G.kam.fov) { G.kam.fov = f; G.kam.updateProjectionMatrix(); } }
  G.kol.guncelle(d); G.ipucu.guncelle(d); if (G.basladi && G.kip !== 'foto') G.basarim.denetle(d); // kartı fotoğraf modunda görünmezdi
  ortak.uZaman.value += d; if (G.kip === 'giris') girisAdim(d); else if (G.kip === 'foto') G.foto.guncelle(d); const D = G.D, S = G.saha, oy = G.kip === 'oyun', canli = oy || G.kip === 'panel' || (G.kip === 'son' && !G.kapali);
  if (G.kip === 'son' && !G.kapali) sonAdim(d); if (oy) { G.kamUzak = false; G.girdi.oku(); G.oyuncu.guncelle(d); G.alet.guncelle(d); G.top.guncelle(d); D.ist.sure += d; if (!D.bitti) D.ist.sezonSure += d; const y = G.yakinMakine(); if (y.u < y.r + 0.15 && D.torba >= 1 && (G._sb = (G._sb || 0) - d) <= 0) { G.sat(); G._sb = 0.8; } else if (y.u >= y.r + 0.15) G._sb = 0; }
  if (oy && G.yapilacak) yapiGoster(); if (canli) { G.gorev.guncelle(d); G.gece.guncelle(d); G.yardim.guncelle(d); esyaGuncelle(); G._dt = (G._dt || 0) + d; if (G._dt > 0.25) { G._dt = 0; bolgeleriDenetle(); hedefDenetle(); } }
  G.ritimT -= d; const enc = E.deger(D, 'ritim'); G.ritim = Math.max(1, Math.min(enc, G.ritim + (G.ritimT > 0 ? 0.035 * enc : -0.55) * d));
  if (G.sonT > 0 && canli && (G.sonT -= d) <= 0) { if (oy) { kipYap('son'); G.girdi.coz(); G.ui.son(); } else G.sonT = 0.5; }
  G.cosku = Math.max(0, (G.cosku || 0) - d); ortak.uIz.value += ((S.oran > 0.97 ? 0.85 : 0) - ortak.uIz.value) * Math.min(1, d); const o = G.oyuncu; ortak.uOyuncu.value.set(o.x, o.z, 0, ['makine', 'arac'].includes(E.ALETLER[D.alet].tur) ? 0.5 : 0.62);
  if (!oy) G.alet.kisiGoster(G.kip === 'foto' ? 0 : d); else G.alet.yaya.sev = false; G.canli.guncelle(d); if (G.stad.degisti) { G.stad.degisti = false; G.alet.isik(G.stad); } G.efekt.guncelle(d, o); const mk = ['makine', 'arac'].includes(E.ALETLER[D.alet].tur), f = D.alet >= E.NO.kanatli ? 6.5 : 4; G.stad.guncelle(d, S.oran, G.cosku > 0 ? 0.42 : 0.03 + S.oran * 0.05, G.makineSay(), [-1, 1].map(s => mk && Math.abs(o.x - s * 53.5) < f && Math.abs(o.z) < 4 + f), G.kam.position); G.ses.tribun(S.oran); { const x = G.stad.hal.x; G.ses.sahne(!G.basladi && G.kip !== 'giris' ? 'baslik' : x > 0.5 ? 'gece' : 'gunduz'); G.ses.ortamGuncelle(d, x); }
  if (G.kip === 'baslik' || G.kip === 'yukleniyor' || (G.kip === 'menu' && !G.basladi)) { if (G.vitrin.acik) G.vitrin.kamera(d); else baslikKam(d); ortak.uN.value.set(0, 0, 0, 0); if (G.alet.m) G.alet.m.g.visible = false; } else if (G.vitrin.acik) { G.vitrin.kamera(d); ortak.uN.value.set(0, 0, 0, 0); } else if (G.alet.m) G.alet.m.g.visible = G.kip !== 'giris';
  G.ui.guncelle(d); G.stad.satis.ekran(D.torbaDeger * E.carpan(D), D.torba, G.torbaBoy()); G._et = (G._et || 0) - d; if (G.golT > 0) G.golT -= d; else if (G._et <= 0) { G._et = 1; const y = E.yuzde(S.oran), gn = G.gun(); if (G._ey !== y || G._eg !== gn) { G._ey = y; G._eg = gn; G.stad.ekran(y, D.bitti ? T('SAHA HAZIR') : T('{} tutam kaldı', E.tamSayi(S.kalan)), T('{}. GÜN', gn)); } }
  G.kt = (G.kt || 0) + d; if (G.basladi && (G.kt > (KAT > 1 ? 25 : 12) || (G.kirli && G.kt > 1.5))) { G.kt = 0; G.yaz(); }
};
/** Başlık ve kurulum kamerası: kapakta sahanın içinde dolaşır, her adımın kendi bakışı vardır (yer, hedef) */
const BAKIS = { dik: [[3, 4.6, -12], [1, 13, 40]], takim: [[17, 5.6, -3], [29, 5.4, 40]], zorluk: [[-34, 1.3, -14], [30, 1.6, 22]] }, _by = new THREE.Vector3(), _bh = new THREE.Vector3(), _bq = new THREE.Quaternion(), _bm = new THREE.Matrix4(), _be = new THREE.Euler();
function baslikKam(d) {
  const t = ortak.uZaman.value * 0.05, k = G.kam, adim = document.body.dataset.adim, a = adim && BAKIS[k.aspect < 0.9 ? 'dik' : adim]; if (a) { _by.set(a[0][0] + Math.sin(t * 2) * 1.6, a[0][1] + Math.sin(t * 3.1) * 0.25, a[0][2] + Math.cos(t * 2) * 1.2); _bm.lookAt(_by, _bh.set(...a[1]), k.up); _bq.setFromRotationMatrix(_bm); } else { _by.set(6 - Math.sin(t) * 30, 1.5 + Math.sin(t * 1.7) * 0.4, -20 - Math.cos(t) * 9); _bq.setFromEuler(_be.set(0.07, Math.PI + 0.5 + Math.sin(t * 0.8) * 0.5, 0)); }
  const s = a && G._bakis && G.kip === 'baslik' ? Math.min(1, d * 2.2) : 1; G._bakis = !!a; k.position.lerp(_by, s); k.quaternion.slerp(_bq, s);
}
G.ciz = () => {
  G.kam.updateMatrixWorld(); G.cim.guncelle(G.kam); lodGuncelle(G.kam); G.yardim.bak(G.kam); const r = G.r, elVar = !G.alet.makine && !G.kamUzak && ['oyun', 'panel', 'menu', 'son'].includes(G.kip) && G.basladi && G.alet.el.visible; if (G.fx) return G.goruntuH.ciz(elVar); r.autoClear = true; r.render(G.sahne, G.kam);
  if (elVar) { r.autoClear = false; r.clearDepth(); r.render(G.alet.el, G.alet.kam); }
};
/** Ekranın yenileme hızı: kareler arasındaki en kısa sürelerden bulunur, bilinen hızların en yakınına oturtulur */
G.hz = 0; const HIZLAR = [60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360], hzl = []; let hzT = 0;
function hzOlc(t) { const q = t - hzT; hzT = t; if (q > 2 && q < 60) hzl.push(q); if (hzl.length < 90) return; hzl.sort((a, b) => a - b); const h = 1000 / hzl[30]; hzl.length = 0; G.hz = HIZLAR.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a)); }
/** Sonradan görünecek gölgelendiriciler (karakter, elin ve aletin) kapak ekranı dururken arka planda derlenir; yoksa ilk göründükleri an oyun bir iki saniye donar */
/** Sahnede hazır durmayan birleşimler: gölge ve hareket çizimlerinin iskeletli ve katı biçimi, karakter adımında açılan dev bayrağın bezi */
function isitEk() {
  if (G.isitS) return G.isitS; const H = G.goruntuH, k = G.alet.yaya.k, s = new THREE.Scene(), s2 = new THREE.Scene(); G.isitS = [s, s2]; /* ilki o çizimler gibi ışıksız ve sissiz derlenir */ for (const m of [H?.mDer, H?.mHiz]) if (m) { const q = new THREE.SkinnedMesh(k.yuz.geometry, m); q.bind(k.iskelet, new THREE.Matrix4()); s.add(q, new THREE.Mesh(k.botM[0].geometry, m), new THREE.Mesh(k.sac.geometry, m), new THREE.Mesh(k.gozler[0].geometry, m)); }
  const d = new THREE.DataTexture(new Uint8Array(4), 1, 1); d.colorSpace = THREE.SRGBColorSpace; s2.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dokulu(new THREE.MeshLambertMaterial({ map: d, side: THREE.DoubleSide }), 'bez'))); return G.isitS;
}
function isit() { const r = G.r, H = G.goruntuH, t = r.getRenderTarget(), b = []; try { r.setRenderTarget(G.fx ? H.tS : null); b.push(r.compileAsync(G.sahne, G.kam), r.compileAsync(G.alet.el, G.alet.kam), r.compileAsync(isitEk()[0], G.kam), r.compileAsync(G.isitS[1], G.kam, G.sahne)); } catch (e) { console.info('ısıtma:', e.message); } r.setRenderTarget(t); return Promise.race([Promise.allSettled(b), new Promise(s => setTimeout(s, 8000))]); }
let once = 0, sira = 0; function dongu(t) { requestAnimationFrame(dongu); hzOlc(t); if (G.ayar.sinir) { const a = 1000 / G.ayar.sinir; if (t < sira - 1) return; sira = Math.max(sira + a, t); } const d = Math.min(0.05, (t - once) / 1000 || 0.016), ham = (t - once) / 1000; once = t; if (G.elle || G.kapali) return; for (let i = 0; i < G.hiz; i++) G.adim(d); kartOlc(G.ciz); if (G.kip === 'oyun') kaliteIzle(ham); }

/** İlk açılışta ekran kartını ölçer: birkaç kare çizer, süresine göre kaliteyi seçer */
function otoSec() {
  if (tel || !G.goruntuH || G.ayar.gor !== 'oto' || G.ayar.kad !== undefined) return; const gl = G.r.getContext(), p = new Uint8Array(4), bit = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
  for (let i = 0; i < 4; i++) { G.ciz(); bit(); } const bas = performance.now(); let ms = 1e3; for (let n = 0; n < 8 && (n < 2 || performance.now() - bas < 500); n++) { const t = performance.now(); for (let i = 0; i < 3; i++) G.ciz(); bit(); ms = Math.min(ms, (performance.now() - t) / 3); } // en iyi grup: açılıştaki başka yükler sonucu bozmasın
  G.olcum = +ms.toFixed(2); G.ayar.kad = ms < 8 ? 0 : ms < 15 ? 1 : ms < 19 ? 2 : ms < 32 ? 3 : 5; G.ayarYaz(); G.goruntu();
}

G.otoSec = () => { G.ayar.kad = undefined; G.goruntu(); otoSec(); };

/** Yükleme çubuğu: her büyük adımdan sonra ilerler. Genişliği tarayıcının çizim iş parçacığı canlandırır, oyun hesap yaparken de akar. Arka plandaki sekmede kare çizilmez, o yüzden süre sınırı var. */
const yukle = o => { document.getElementById('yukleniyor').style.setProperty('--y', o); return new Promise(r => { const t = setTimeout(r, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); }); };
/** Çubuk gözle görülür biçimde dolana kadar bekler */
const dolsun = () => new Promise(r => { const e = document.querySelector('#yukleniyor i'), t0 = performance.now(), bak = () => { const g = getComputedStyle(e, '::before').transform, m = /matrix\(([^,]+)/.exec(g); if (document.hidden || performance.now() - t0 > 1500 || !m || +m[1] > 0.995) return setTimeout(r, 120); setTimeout(bak, 30); }; bak(); });
async function kur() {
  await yukle(0.06);
  const r = G.r = new THREE.WebGLRenderer({ canvas: document.getElementById('sahne'), antialias: !tel || devicePixelRatio < 2, powerPreference: 'high-performance' }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.debug.checkShaderErrors = !import.meta.env?.PROD;
  await Promise.all([modelAc(), insanAc(), ...[...['500 20px Yayin', '600 20px Yayin', '700 20px Yayin', '600 20px "Yayin Etiket"', '700 20px "Yayin Etiket"', '800 20px "Yayin Skor"', '600 20px "Tutam Dar"', '900 20px "Tutam Genis"'].map(f => [f, 'ÇİMşğ']), ...reklamYazilari()].map(([f, m]) => document.fonts.load(f, m).catch(() => {}))]);
  await yukle(0.16); const k = kayit.oku(); G.eskiKayit = !!k && !k.D.yapi; if (k) zorlukKur(k.D.zorluk || 'orta', k.D.kat || 1); else zorlukKur('orta'); G.D = k ? kayittan(k.D) : E.yeniOyun(); G.kisiYap(k ? G.D.kisi : G.ayar.kisi); /* yeni oyun, en son yapılan karakterle başlar */
  G.sahne = new THREE.Scene(); G.kam = new THREE.PerspectiveCamera(72, 1, 0.05, 420); G.saha.kur(G.D.tohum, null); await yukle(0.22);
  G.stad = new Stadyum(G.sahne, tel, r); await yukle(0.32); G.cim = new Cim(G.saha, r, G.sahne, tel); G.efekt = new Efekt(G.sahne, tel); G.top = new Toplar(G, G.stad.topYer, G.stad.mLeke); G.ses = new Ses(); G.sesAyar(); G.oyuncu = new Oyuncu(G, G.kam); G.alet = new Alet(G); G.vitrin = new Vitrin(G); G.girdi = new Girdi(document.getElementById('sahne'), G); G.girdi.duyar = G.ayar.duyar; G.yardim = new Yardimcilar(G); G.canli = new Canli(G); G.gorev = new Gorev(G); G.gece = new Gece(G); G.basarim = new Basarimlar(G); G.kol = new Kol(G); G.ui = new Arayuz(G); G.ipucu = new Ipucu(G); G.foto = new Foto(G); if (tel) G.girdi.dokunAc();
  await yukle(0.4); G.stad.renk(G.ayar.takim); try { dunyaKur(k?.saha); } catch (e) { console.info(e.message); const g = G.D.kisi; G.D = E.yeniOyun(); G.D.kisi = g; dunyaKur(null); }
  await yukle(0.46); let dilDonus = false; try { dilDonus = !!k && !!sessionStorage.getItem(DIL_DONUS); sessionStorage.removeItem(DIL_DONUS); } catch { /* depolama kapalı */ } const kayitli = !!k && (dilDonus || G.saha.kesilen > 0 || G.D.sezon > 1); if (kayitli) G.stad.yapiKur(G.D.yapi); // yeni oyuncu başlıkta stadyumun yenilenmiş hâlini görür. sezon > 1: 2.3 ve öncesinde yeni sezona geçip hiç kesmeden kapatan eski oyuncu
  const surus = () => { document.body.classList.toggle('surus', G.alet.makine === true); document.body.classList.toggle('arac', G.alet.a.tur === 'arac'); document.body.classList.toggle('noktasiz', NOKTASIZ.includes(G.alet.a.id)); }; const ek = G.alet.kur.bind(G.alet); G.alet.kur = () => { const i = G.alet.i; ek(); if (i !== G.alet.i) surus(); }; G.alet.kur();
  if (k) { const sn = (Date.now() - k.D.son) / 1000; if (sn > 120) G.yokken = G.yardim.yokken(sn); }
  G._yavas = 0; if (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')) { ortak.uDetay.value = detayDoku(r, tel); G.goruntuH = new Goruntu(G); } G.goruntu(); addEventListener('resize', () => { G.goruntu(); G.ui.boyla(); }); r.domElement.addEventListener('webglcontextlost', () => { G.yaz(); G.kapali = true; setTimeout(() => location.reload(), 5000); }); r.domElement.addEventListener('webglcontextrestored', () => location.reload()); /* pişmiş yansıma, bulut ve gölgeler ekran kartıyla birlikte silinir */ G.ui.baslik(kayitli); document.addEventListener('pointerdown', () => { if (G.kip === 'giris' && G.giris.t > 0.4) G.girisBitir(); });
  addEventListener('visibilitychange', () => { if (document.hidden) { G.yaz(); G.ses.sustur(true); G.girdi.birak(); if (G.kip === 'oyun') G.menuAc(); } else G.ses.sustur(false); }); addEventListener('pagehide', () => G.yaz()); addEventListener('blur', () => { if (G.ayar.arkaSus) G.ses.sustur(true); }); addEventListener('focus', () => { if (!document.hidden) G.ses.sustur(false); });
  // Aynı anda iki sekme aynı kaydı yazmasın: yeni açılan sürer, eskisi durur
  if (window.BroadcastChannel) { const b = new BroadcastChannel('tutam-tutam'), ben = Math.random(); b.onmessage = e => { if (e.data !== ben && !G.kapali) { G.kapali = true; kipYap('son'); G.girdi.coz(); G.ses.sustur(true); G.ui.baska(); } }; b.postMessage(ben); }
  navigator.storage?.persist?.().catch(() => {}); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
  document.addEventListener('gesturestart', e => e.preventDefault());
  await yukle(0.6); const sicak = isit(); /* ekran kartı hepsini aynı anda derlesin, ilk kare tek tek beklemesin */ for (const a of ['tirnak', 'akulu', 'misina', 'bicer']) resim(G, a, 2); resim(G, 'koyun'); /* resimlerin gölgelendiricileri burada derlenir, yoksa dükkân ilk açılışta yarım saniye donar */ if (__YONETICI__ && (import.meta.env.PROD || /[?&]yonetici/.test(location.search))) yoneticiKur(G); /* yalnız Halil'in paketinde */ await yukle(0.85); await sicak; G.vitrin.ac(1); G.adim(0.016); G.ciz(); G.vitrin.kapat(); /* karakter bir kez gerçekten çizilir: dokuları ekran kartına şimdi çıkar, menüsü takılmadan açılır */ G.adim(0.016); G.ciz(); await yukle(0.94); otoSec(); await yukle(1); await dolsun(); G.hazir = true; kipYap('baslik'); if (dilDonus) { G.basladi = G.dilDonus = true; G.menuAc(); addEventListener('pointerdown', () => { G.ses.ac(); G.sesAyar(); }, { once: true }); } /* oyunun ortasında dil değişti: sayfa yenilense de oyuncu mola menüsünde kalır */ requestAnimationFrame(dongu); setTimeout(isit, 250);
}
kur().catch(e => { console.error(e); document.getElementById('yukleniyor').textContent = T('Bu tarayıcı oyunu açamadı. Güncel bir Chrome, Edge, Firefox ya da Safari dene.'); });
