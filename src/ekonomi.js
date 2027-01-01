// Aletler, geliştirmeler, fiyatlar. Ekran kodu yok; test/ekonomi.mjs bütün oyunu bununla benzetir.

import { t, YER, EN } from './dil.js';

// Zorluk. kat: sahanın her noktasında üst üste kaç tutam var (makas her geçişte birini alır); sik: bir katın metrekaresindeki tutam; alan: bir tutamın para ve torba ağırlığı.
// kes: el aletlerinin çapı; mg: makinelerin eni; yv: makinelerin uzun çimdeki hızı; guc: orak ve tırpanların saniyede kestiği tutam; yard: yardımcıların hızı. Sahanın süresini test/ekonomi.mjs ölçer.
// Aynı yer dibine kadar biçilince her zorlukta aynı para kazanılır; fark o yeri biçmenin ne kadar sürdüğündedir.
export const ZORLUKLAR = {
  kolay: { id: 'kolay', ad: t('Kolay'), not: t('Kalın tutamlar, geniş aletler.'), kat: 3, sik: 156.25, alan: 2.56 / 3, kes: 1.24, mg: 0.8, yv: 1, guc: 0.5, yard: 0.46, ilk: 40 },
  orta: { id: 'orta', ad: t('Orta'), not: t('Oyunun asıl hâli.'), kat: 8, sik: 400, alan: 1 / 8, kes: 1, mg: 0.68, yv: 1, guc: 0.9, yard: 0.9, ilk: 100 },
  zor: { id: 'zor', ad: t('Zor'), not: t('İncecik tutamlar, dar aletler. Sabır ister.'), kat: 15, sik: 1600, alan: 0.25 / 15, kes: 0.7, mg: 0.5, yv: 0.85, guc: 2, yard: 2, ilk: 200 },
};
// 2.2 ve öncesinin kayıtları: tek kat çim, hızlı aletler. O sahalar başladıkları tempoda biter. mv: makinelerin hızı
const ESKI = {
  kolay: { ...ZORLUKLAR.kolay, kat: 1, alan: 2.56, mg: 1.25, mv: 1.15, yard: 1.5, ilk: 20 }, orta: { ...ZORLUKLAR.orta, kat: 1, alan: 1, mg: 1, mv: 1, yard: 1, ilk: 60 }, zor: { ...ZORLUKLAR.zor, kat: 1, alan: 0.25, mg: 0.76, mv: 0.82, yard: 0.44, ilk: 150 },
};
export let Z = ZORLUKLAR.orta; // seçili zorluk
export const zorlukSec = (ad, kat = 2) => { const l = kat > 1 ? ZORLUKLAR : ESKI; Z = l[ad] || l.orta; YUKSELTMELER = kat > 1 ? UZUN : KISA; YARDIMCILAR = kat > 1 ? UZUN_Y : KISA_Y; };

const nok = s => (EN ? s : s.replace('.', ',')); // ondalık ayırıcı
export const ond = (v, n = 2) => nok(v.toFixed(n));
/** Çarpan: ikiye kadar "+%9", sonrası "×3,4" */
export const kat = v => { if (v >= 1.9995) return '×' + ond(v, v < 10 ? 2 : v < 100 ? 1 : 0); const p = Math.round((v - 1) * 1000) / 10, y = p % 1 ? ond(p, 1) : p; return EN ? `+${y}%` : `+%${y}`; };
// tur: 'nokta' nişan alınan yere, 'yay' nişan alınan yerdeki yaya, 'misina' basılı tutunca sürekli, 'makine' yürüdükçe, 'arac' sürerek
// boy: noktanın yerine ileri doğru uzanan şerit (yarı boyu, r yarı eni). cift: yay bir sağa bir sola, ara vermeden süpürür
export const ALETLER = [
  { id: 'tirnak', ad: t('Tırnak makası'), not: t('Her büyük iş küçük başlar.'), fiyat: 0, tur: 'nokta', r: 0.052, sure: 0.3, goz: 1.12 },
  { id: 'kagit', ad: t('Kâğıt makası'), not: t('İlkokuldan kalma, hâlâ keskin.'), fiyat: 260, tur: 'nokta', r: 0.088, sure: 0.3, goz: 1.18 },
  { id: 'cim', ad: t('Çim makası'), not: t('Sonunda işe uygun bir alet.'), fiyat: 2400, tur: 'nokta', r: 0.145, sure: 0.33, goz: 1.3 },
  { id: 'cit', ad: t('Çit makası'), not: t('İki elle tutulur. Her kapanışta uzun bir şerit keser.'), fiyat: 6000, tur: 'nokta', r: 0.075, boy: 0.36, sure: 0.42, goz: 1.36 },
  { id: 'akulu', ad: t('Akülü çim makası'), not: t('İlk motorun. Basılı tut, tıkır tıkır keser.'), fiyat: 9500, tur: 'misina', r: 0.2, hiz: 118, goz: 1.26 },
  { id: 'orak', ad: t('Orak'), not: t('Bilek işi. Önündeki yayı biçer.'), fiyat: 14000, tur: 'yay', r0: 0.85, r1: 1.1, aci: 0.41, sure: 0.6, goz: 1.42 },
  { id: 'tirpan', ad: t('Tırpan'), not: t('Dedenin samanlıktan çıkardığı.'), fiyat: 55000, tur: 'yay', r0: 1.25, r1: 1.7, aci: 0.5, sure: 1.15, goz: 1.7 },
  { id: 'budayici', ad: t('Motorlu çit budayıcı'), not: t('Basılı tut, uzun bıçağı sağa sola süpürür.'), fiyat: 110000, tur: 'yay', cift: true, r0: 1.25, r1: 1.6, aci: 0.5, sure: 0.8, goz: 1.7 },
  { id: 'misina', ad: t('Motorlu tırpan'), not: t('Basılı tut, sağa sola gezdir.'), fiyat: 180000, tur: 'misina', r: 0.24, hiz: 270, goz: 1.7 },
  { id: 'itmeli', ad: t('İtmeli biçme makinesi'), not: t('Motoru sensin. Yürümen yeter.'), fiyat: 480000, tur: 'makine', g: 0.2, v: 1.9, on: 1.25, goz: 1.7 },
  { id: 'motorlu', ad: t('Benzinli biçme makinesi'), not: t('Arkasında gerçek saha çizgileri bırakır.'), fiyat: 1100000, tur: 'makine', g: 0.26, v: 2.1, on: 1.35, goz: 1.7 },
  { id: 'silindirli', ad: t('Silindirli biçme makinesi'), not: t('Gerçek stadyum makinesi. Çelik silindiri dama deseni basar.'), fiyat: 1500000, tur: 'makine', g: 0.3, v: 2.15, on: 1.35, goz: 1.7 },
  { id: 'sifir', ad: t('Sıfır dönüşlü biçici'), not: t('Direksiyonu yok, iki kolu var. Olduğu yerde döner.'), fiyat: 2000000, tur: 'arac', g: 0.34, v: 2.25, vu: 3, on: 0.3, goz: 1.84 },
  { id: 'traktor', ad: t('Çim traktörü'), not: t('Oturarak çalışma dönemi.'), fiyat: 2600000, tur: 'arac', g: 0.4, v: 2.3, vu: 3, on: 0.35, goz: 1.95 },
  { id: 'kanatli', ad: t('Kanatlı biçici'), not: t('Üç tablası var, yandakiler kanat gibi açılır.'), fiyat: 4200000, tur: 'arac', g: 0.6, v: 2.4, vu: 3, on: 1.2, goz: 2.04 },
  { id: 'bicer', ad: t('Biçerdöver'), not: t('Tarladan stadyuma transfer.'), fiyat: 6500000, tur: 'arac', g: 0.85, v: 2.5, vu: 3, on: 3.2, goz: 3.1 },
];
/** Aletin sıra numarası. Kayıtta bu numara durur: araya alet girerse `DIZI` ve ana.js kayittan eskisini çevirir */
export const NO = Object.fromEntries(ALETLER.map((a, i) => [a.id, i]));
/** 2.4 ve öncesinde on alet vardı: eski numaranın yeni yeri */
export const DIZI = ['tirnak', 'kagit', 'cim', 'orak', 'tirpan', 'misina', 'itmeli', 'motorlu', 'traktor', 'bicer'].map(i => NO[i]);

/** Dik çim kaç vuruşta (makinede kaç geçişte) dibine iner. Gerçeğe göre: makas 3, sağlam vurulan orak ve tırpan 2, motorlu makineler tek geçiş. Zor oyunda elle kesilen bir vuruş fazla ister */
const VURUS = { tirnak: 3, kagit: 3, cim: 3, cit: 3, orak: 2, tirpan: 2, budayici: 2, itmeli: 2, motorlu: 1, silindirli: 1, sifir: 1, traktor: 1, kanatli: 1, bicer: 1 };
export const vurus = id => VURUS[id] + (Z.id === 'zor' && VURUS[id] > 1 && id !== 'budayici' ? 1 : 0);
/** Kat kat çimde el aletlerinin geliştirmesiz gücü (saniyede üstünden geçtiği tutam, orta zorluk): yayın genişliği buradan çıkar. Makaslarınki çaplarından gelir. */
const GUC = { orak: 110, tirpan: 190, budayici: 205 };
/** Akülü çim makası ve motorlu tırpan: dairesinin yarıçapı (m) ve onu dibine indirdiği süre (sn); zor: zor oyunda sürenin çarpanı */
const MISINA = { akulu: { r: 0.2, sure: 1.2, zor: 1.35 }, misina: { r: 0.36, sure: 1.55, zor: 1 } };
/** Kat kat çimde itilen makinelerin yarı eni (m); tek kat çimli eski kayıtlarda ALETLER'deki durur */
const UZUN_G = { itmeli: 0.33, motorlu: 0.34, silindirli: 0.37, sifir: 0.41, traktor: 0.48, kanatli: 0.9, bicer: 1.25 };
/** Kat kat çimde makineler: uzun çimin içindeki geliştirmesiz hızı (m/sn) */
const UZUN_V = { itmeli: 1.5, motorlu: 1.75, silindirli: 1.85, sifir: 2.1, traktor: 2, kanatli: 1.85, bicer: 1.75 };
/** Uzun oyunun fiyatları: makineler oyuna yayılır, biçerdöver sahanın yarısına doğru gelir */
const FIYAT = {
  kolay: { kagit: 450, cim: 1700, cit: 5000, akulu: 10000, orak: 23000, tirpan: 39000, budayici: 72000, misina: 110000, itmeli: 160000, motorlu: 245000, silindirli: 390000, sifir: 520000, traktor: 700000, kanatli: 900000, bicer: 1100000 },
  orta: { kagit: 450, cim: 1700, cit: 5000, akulu: 10000, orak: 23000, tirpan: 39000, budayici: 72000, misina: 110000, itmeli: 155000, motorlu: 245000, silindirli: 390000, sifir: 520000, traktor: 700000, kanatli: 920000, bicer: 1100000 },
  zor: { kagit: 130, cim: 630, cit: 2100, akulu: 5900, orak: 11000, tirpan: 28000, budayici: 50000, misina: 87000, itmeli: 130000, motorlu: 190000, silindirli: 380000, sifir: 520000, traktor: 690000, kanatli: 920000, bicer: 1100000 },
};
/** Aletin seçili zorluktaki ölçüleri. yv: makinenin uzun çimin içindeki hızı (biçilmiş yerde kendi hızıyla gider), derin: bir vuruşta ya da geçişte aldığı kat */
export function aletBilgi(i) {
  const a = ALETLER[i], k = Z.kes, c = Z._a || (Z._a = []); if (c[i]) return c[i];
  if (Z.kat > 1) {
    const p = GUC[a.id] * Z.guc, derin = Math.ceil(Z.kat / (vurus(a.id) || Z.kat)); if (a.tur === 'nokta') return c[i] = { ...a, r: a.r * k, boy: a.boy * k, derin, sure: a.id === 'kagit' ? 0.38 : a.sure };
    if (a.tur === 'yay') { const r0 = { tirpan: 1.35, budayici: 1.3 }[a.id] || a.r0, r1 = r0 + 0.25 * k; return c[i] = { ...a, r0, r1, derin, aci: p * a.sure / ((r1 * r1 - r0 * r0) * Z.sik) }; }
    const M = MISINA[a.id]; if (M) return c[i] = { ...a, r: M.r * k, hiz: Math.PI * (M.r * k) ** 2 * Z.sik * Z.kat / (M.sure * (Z.id === 'zor' ? M.zor : 1)) }; return c[i] = { ...a, g: (UZUN_G[a.id] || a.g) * Z.mg, v: a.vu || a.v, yv: UZUN_V[a.id] * Z.yv, derin };
  }
  if (Z.id === 'orta') return a;
  return c[i] = a.tur === 'nokta' ? { ...a, r: a.r * k, boy: a.boy * k } : a.tur === 'yay' ? { ...a, aci: a.aci * k, r1: a.r0 + (a.r1 - a.r0) * k } : a.tur === 'misina' ? { ...a, r: a.r * k, hiz: a.hiz * k * k / Z.alan } : { ...a, g: a.g * Z.mg, v: a.v * Z.mv };
}

const KISA = [
  { id: 'hiz', ad: t('El çabukluğu'), not: t('Bütün aletler daha hızlı çalışır'), enCok: 12, ilk: 18, kat: 2.75, deger: l => 1 + 0.05 * l, yaz: v => t('{} hız', kat(v)) },
  { id: 'genislik', ad: t('Bileme'), not: t('Her kesim daha geniş alan alır'), enCok: 10, ilk: 40, kat: 3.45, deger: l => 1 + 0.035 * l, yaz: v => t('{} genişlik', kat(v)) },
  { id: 'torba', ad: t('Çim torbası'), not: t('Satmadan önce daha çok çim taşırsın'), enCok: 18, ilk: 25, kat: 2.12, deger: l => Math.round(70 * 1.8 ** l / 10) * 10, yaz: v => t('{} tutam', sayi(v / Z.alan)) },
  { id: 'fiyat', ad: t('Pazarlık'), not: t('Her tutam daha pahalıya gider'), enCok: 20, ilk: 60, kat: 2.05, deger: l => 1.16 ** l, yaz: v => t('{} fiyat', kat(v)) },
  { id: 'ayak', ad: t('Krampon'), not: t('Daha hızlı yürür ve koşarsın'), enCok: 8, ilk: 50, kat: 3.3, deger: l => 1 + 0.07 * l, yaz: v => t('{} yürüyüş', kat(v)) },
  { id: 'altin', ad: t('Sarraf gözü'), not: t('Altın tutamlar daha değerli'), enCok: 8, ilk: 300, kat: 3.4, deger: l => 25 + 15 * l, yaz: v => t('{} kat değer', v % 1 ? ond(v, 1) : v) },
  { id: 'ritim', ad: t('Ritim'), not: t('Durmadan kestikçe artan bonusun üst sınırı'), enCok: 8, ilk: 220, kat: 3.6, deger: l => 1.2 + 0.1 * l, yaz: v => t('en çok {}', kat(v)) },
  { id: 'nokta', ad: t('Yeni alım makinesi'), not: t('Sahanın öteki kenarlarına da çim alımı kurulur'), enCok: 3, ilk: 9000, kat: 9, deger: l => 1 + l, yaz: v => t('{} makine', v) },
  { id: 'kurye', ad: t('Satış dronu'), not: t('Torba dolunca kendisi gelip satar'), enCok: 5, ilk: 160000, kat: 3.6, deger: l => l ? 16 - 3 * l : 0, yaz: v => v ? t('{} saniyede gelir', v) : t('yok') },
];

const KISA_Y = [
  { id: 'koyun', ad: t('Koyun'), not: t('Acele etmez ama hiç durmaz'), enCok: 8, ilk: 3200, kat: 2.25, deger: l => l, yaz: v => t('{} koyun', v), hiz: 11, r: 0.16 },
  { id: 'keci', ad: t('Keçi'), not: t('Koyundan hızlı yer ama inatçıdır, arada kafasına göre gezer'), enCok: 6, ilk: 26000, kat: 2.2, deger: l => l, yaz: v => t('{} keçi', v), hiz: 24, r: 0.17 },
  { id: 'kaz', ad: t('Kaz sürüsü'), not: t('Hep birlikte gezer, geride kalan dağınık tutamları toplar'), enCok: 3, adet: 3, ilk: 90000, kat: 3.4, deger: l => l * 3, yaz: v => t('{} kaz', v), hiz: 12, r: 0.12 },
  { id: 'robot', ad: t('Robot biçici'), not: t('Düz çizgi sever'), enCok: 8, ilk: 240000, kat: 2.05, deger: l => l, yaz: v => t('{} robot', v), hiz: 45, r: 0.2 },
  { id: 'ekip', ad: t('Ekip eğitimi'), not: t('Hayvanlar ve robotlar hızlanır'), enCok: 8, ilk: 12000, kat: 3.1, deger: l => 1 + 0.2 * l, yaz: v => t('{} hız', kat(v)) },
];
// Uzun oyunda aynı yol daha çok basamağa bölünür, alacak bir şey hep yakındadır. YAVAS: basamakların ilk fiyatı ve artışı kaç kat; oyunun süresini en çok bu belirler, çünkü makineler ancak geliştikçe sahayı hızla bitirir
const YAVAS = { ilk: 3, artis: 1.65 };
const bol = (y, m) => ({ ...y, ek: Math.round(m * 3), enCok: Math.round(y.enCok * m), ilk: y.ilk * YAVAS.ilk / m, kat: y.kat ** (YAVAS.artis / m), deger: l => { const v = y.deger(l / m); return y.id === 'altin' ? Math.round(v * 10) / 10 : v; } });
/** Uzun oyunda torba, biçerdöverle bile sahanın yirmide birinde durur: satış ve dron sona kadar işe yarasın. 2.3'ün kayıtlarındaki fazla basamaklar sayılmaz */
const TORBA = { ...bol({ ...KISA.find(y => y.id === 'torba'), enCok: 10, kat: 2.4 }, 4), ek: 0, tavan: 40 };
const ALTIN = { ...KISA.find(y => y.id === 'altin'), kat: 3, deger: l => 4 + 0.5 * l + 0.28 * l ** 3 };
const UZUN = KISA.map(y => y.id === 'torba' ? TORBA : y.id === 'altin' ? bol(ALTIN, 4) : ['nokta', 'kurye'].includes(y.id) ? y : bol(y, 4)), UZUN_Y = KISA_Y.map(y => y.id === 'ekip' ? bol(y, 4) : { ...y, ...{ koyun: { hiz: 7 }, keci: { hiz: 13, ilk: 22000 }, kaz: { hiz: 7, ilk: 75000 }, robot: { hiz: 20, ilk: 140000 } }[y.id] });
export let YUKSELTMELER = UZUN, YARDIMCILAR = UZUN_Y;
export const YARDIMCI_PAY = 0.6; // yardımcının kestiği çim aracıya gider, %60'ı sana kalır

// Yalnız 2.3 ve öncesinin sezonlu kayıtlarında kazanılmış kupalarla alınır; yeni oyunda kupa kazanılmaz.
export const KUPALAR = [
  { id: 'marka', ad: t('Marka değeri'), not: t('Her satış daha kârlı'), enCok: 8, deger: l => 1 + 0.4 * l, yaz: v => t('{} fiyat', kat(v)) },
  { id: 'usta', ad: t('Usta eli'), not: t('Bütün aletler hızlanır'), enCok: 5, deger: l => 1 + 0.12 * l, yaz: v => t('{} hız', kat(v)) },
  { id: 'derin', ad: t('Derin cep'), not: t('Torba baştan büyük'), enCok: 5, deger: l => Z.kat > 1 ? 1 + 0.2 * l : 2 ** l, yaz: v => t('×{} torba', Z.kat > 1 ? ond(v, 1) : v) },
  { id: 'suru', ad: t('Sadık sürü'), not: t('Sınırın üstüne, bedava gelen koyunlar'), enCok: 4, deger: l => l, yaz: v => t('{} koyun', v) },
];

// Stadyum eski ve bakımsız başlar; bunlar bir kez alınır. Her biri satışları %3 artırır.
export const YAPILAR = [
  { id: 'kulube', ad: t('Yedek kulübeleri'), not: t('Pası kazınır, camı silinir, boyası yenilenir'), fiyat: 900 },
  { id: 'bayrak', ad: t('Çatı bayrakları'), not: t('Boş duran 44 direğe takımının bayrağı çekilir'), fiyat: 3500 },
  { id: 'duvar', ad: t('Duvar ve panolar'), not: t('Solmuş duvar boyanır, reklam panoları ışıklanır'), fiyat: 9000 },
  { id: 'alt', ad: t('Alt kat koltukları'), not: t('Kırık koltuklar değişir, hepsi takım rengini alır'), fiyat: 25000 },
  { id: 'pist', ad: t('Koşu pisti'), not: t('Solan kauçuk yenilenir, silinen çizgiler yeniden çekilir'), fiyat: 40000 },
  { id: 'isik', ad: t('Işıklar'), not: t('Akşam olunca bütün projektörler sırayla yanar'), fiyat: 90000 },
  { id: 'ust', ad: t('Üst kat koltukları'), not: t('Koltuklardan yazılan yazı yeniden okunur'), fiyat: 150000 },
  { id: 'led', ad: t('Işıklı şerit'), not: t('İki katın arasında dönen yazı'), fiyat: 400000 },
  { id: 'skor', ad: t('Skor tabelaları'), not: t('Dört satırlık sönük tabela gider, renkli ekran gelir'), fiyat: 680000 },
  { id: 'cati', ad: t('Çatı'), not: t('Paslı saclar ve sararmış paneller değişir'), fiyat: 950000 },
];
export const YAPI_PAY = 0.03;

// Sezonlar kalktı: her oyunun tek sahası var. 2.3 ve öncesinin ileri sezondaki kayıtları (sezon > 1) başladıkları fiyatlarla sürsün diye çarpanları durur.
export const sezonDeger = n => 1 + 0.35 * (n - 1);
export const sezonMaliyet = n => 1.6 ** (n - 1);

export function yeniOyun() {
  return {
    surum: 1, dizi: 2, kat: Z.kat, para: 0, torba: 0, torbaDeger: 0, alet: 0, sahip: 0, yuk: {}, kupa: 0, kupaYuk: {}, sezon: 1, gece: 0,
    zorluk: Z.id, tohum: (Math.random() * 2 ** 31) | 0, bolum: [], esya: [], esyaSezon: [], hedef: 0, ipucu: 0, yapi: [], gorev: null, gorevler: { n: 0, puan: 0 }, usta: {}, bant: 1, kisi: null,
    ist: { kesilen: 0, kazanc: 0, sure: 0, satis: 0, altin: 0, sezonSure: 0 }, yer: null, son: 0, bitti: false,
  };
}

const bul = id => YUKSELTMELER.find(y => y.id === id) || YARDIMCILAR.find(y => y.id === id);
export const seviye = (D, id) => Math.min(D.yuk[id] || 0, bul(id)?.tavan ?? Infinity);
/** Uzun oyunda geliştirmelerin ek basamakları vardır; asıl basamaklar bitince sahanın son yarısına kalırlar */
export const enCok = (D, y) => y.enCok + (y.ek || 0) * D.sezon;
export const deger = (D, id) => bul(id).deger(seviye(D, id));
export const kupaDeger = (D, id) => KUPALAR.find(k => k.id === id).deger(D.kupaYuk[id] || 0);
export const yuvarla = v => { if (v < 100) return Math.round(v); const b = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / b) * b; };
export function maliyet(D, id) {
  const y = bul(id), l = seviye(D, id);
  return l >= enCok(D, y) ? Infinity : yuvarla(y.ilk * y.kat ** Math.min(l, y.enCok) * 1.07 ** Math.max(0, l - y.enCok) * (Z.kat > 1 ? 1 : sezonMaliyet(D.sezon)));
}
export const aletFiyat = (D, i) => { const id = ALETLER[i].id; return yuvarla((Z.kat > 1 && FIYAT[Z.id][id]) || ALETLER[i].fiyat * sezonMaliyet(D.sezon)); };
export const kupaMaliyet = (D, id) => { const k = KUPALAR.find(a => a.id === id), l = D.kupaYuk[id] || 0; return l >= k.enCok ? Infinity : 1 + l; };

/** Makinelerin kendi haznesi: torbayı büyütür */
const HAZNE = { itmeli: 1.5, motorlu: 2, silindirli: 2.4, sifir: 2.7, traktor: 3.2, kanatli: 4, bicer: 5 }, HAZNE1 = { ...HAZNE, traktor: 3 };
export const torbaBoy = D => Math.round(deger(D, 'torba') * kupaDeger(D, 'derin') * ((Z.kat > 1 ? HAZNE : HAZNE1)[ALETLER[D.alet].id] || 1) / Z.alan);
export const carpan = D => Z.alan * deger(D, 'fiyat') * kupaDeger(D, 'marka') * sezonDeger(D.sezon) * (1 + 0.02 * D.esya.length) * (1 + 0.1 * D.bolum.length) * (1 + YAPI_PAY * (D.yapi?.length || 0));
/** Ustalık: bir aletle kesmeye ayrılan süre (sn) arttıkça yalnız o alet hızlanır. */
export const USTA_ESIK = [60, 300, 900, 2100, 4200], USTA_PAY = 0.03;
export const ustalik = (D, i) => { const s = D.usta?.[i] || 0; return USTA_ESIK.filter(e => s >= e).length; };
export const kesHizi = D => deger(D, 'hiz') * kupaDeger(D, 'usta') * (1 + USTA_PAY * ustalik(D, D.alet));

/** Nokta aletinin bir vuruşta kestiği alan (m²) */
export const noktaAlan = (a, g) => a.boy ? 4 * a.r * a.boy * g * g : Math.PI * (a.r * g) ** 2;
/** Eldeki aletin saniyede en çok kaç tutam keseceği */
export function guc(D, i = D.alet) {
  const a = aletBilgi(i), g = deger(D, 'genislik'), h = kesHizi({ ...D, alet: i }), s = 400 / (Z.alan * Z.kat);
  if (a.tur === 'nokta') return noktaAlan(a, g) * s * (a.derin || 1) / a.sure * h; if (a.tur === 'yay') return a.aci * g * ((a.r0 + (a.r1 - a.r0) * g) ** 2 - a.r0 ** 2) * s * (a.derin || 1) / a.sure * h;
  if (a.tur === 'misina') return a.hiz * h * (Z.kat > 1 ? g * g : g); return 2 * a.g * g * (a.yv || a.v) * (a.derin || 1) * h * s;
}

// Türkçe sayı yazımı
const tam = new Intl.NumberFormat(YER, { maximumFractionDigits: 0 });
export function sayi(v) {
  if (v < 1e6) return tam.format(Math.floor(v));
  const [b, ek] = v < 1e9 ? [1e6, EN ? 'M' : ' Mn'] : v < 1e12 ? [1e9, EN ? 'B' : ' Mr'] : [1e12, EN ? 'T' : ' Tn'];
  const x = v / b; return nok(x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0)) + ek;
}
export const tamSayi = v => tam.format(Math.floor(v));
export const para = v => '₺' + sayi(v);
/** Skor tabelasındaki kısa yüzde: baştaki yavaş ilerleme görünsün diye basamağı kendi ayarlar */
export function yuzdeKisa(o) { const p = o * 100, h = o >= 1 || !o ? 0 : p < 1 ? 3 : p < 10 ? 2 : 1, k = 10 ** h, y = nok((Math.floor(p * k + 1e-9) / k).toFixed(h)); return EN ? y + '%' : '%' + y; }
export function yuzde(o) {
  const p = o * 100, h = o >= 1 ? 0 : p < 0.1 ? 4 : p < 10 ? 3 : 2, k = 10 ** h;
  const y = nok((Math.floor(p * k + 1e-9) / k).toFixed(h)); return EN ? y + '%' : '%' + y;
}
