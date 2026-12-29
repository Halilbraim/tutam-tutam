// Aletler, geliştirmeler, fiyatlar. Ekran kodu yok; test/ekonomi.mjs bütün oyunu bununla benzetir.

// Zorluk. alan: bir tutamın kapladığı yer (orta = 1); kes: el aletlerinin çapı; mg, mv: makinelerin eni ve hızı; yard: yardımcıların hızı.
// Tutamın fiyatı ve torba alanla ölçeklenir, yani aynı yer biçilince aynı para kazanılır; fark o yeri biçmenin ne kadar sürdüğündedir.
export const ZORLUKLAR = {
  kolay: { id: 'kolay', ad: 'Kolay', not: 'Kalın tutamlar, geniş aletler. Bir akşamda biter.', alan: 2.56, kes: 1.24, mg: 1.25, mv: 1.15, yard: 1.5, ilk: 20 },
  orta: { id: 'orta', ad: 'Orta', not: 'Oyunun asıl hâli. Birkaç akşam sürer.', alan: 1, kes: 1, mg: 1, mv: 1, yard: 1, ilk: 60 },
  zor: { id: 'zor', ad: 'Zor', not: 'İncecik tutamlar, dar aletler. Sabır ister.', alan: 0.25, kes: 0.7, mg: 0.76, mv: 0.82, yard: 0.44, ilk: 150 },
};
export let Z = ZORLUKLAR.orta; // seçili zorluk
export const zorlukSec = ad => { Z = ZORLUKLAR[ad] || ZORLUKLAR.orta; };

const ond = (v, n = 2) => v.toFixed(n).replace('.', ',');
// tur: 'nokta' nişan alınan yere, 'yay' öndeki yaya, 'misina' basılı tutunca sürekli, 'makine' yürüdükçe, 'arac' sürerek
export const ALETLER = [
  { id: 'tirnak', ad: 'Tırnak makası', not: 'Her büyük iş küçük başlar.', fiyat: 0, tur: 'nokta', r: 0.052, sure: 0.3, goz: 1.12 },
  { id: 'kagit', ad: 'Kâğıt makası', not: 'İlkokuldan kalma, hâlâ keskin.', fiyat: 260, tur: 'nokta', r: 0.088, sure: 0.3, goz: 1.18 },
  { id: 'cim', ad: 'Çim makası', not: 'Sonunda işe uygun bir alet.', fiyat: 2400, tur: 'nokta', r: 0.145, sure: 0.33, goz: 1.3 },
  { id: 'orak', ad: 'Orak', not: 'Bilek işi. Önündeki yayı biçer.', fiyat: 14000, tur: 'yay', r0: 0.85, r1: 1.1, aci: 0.41, sure: 0.6, goz: 1.42 },
  { id: 'tirpan', ad: 'Tırpan', not: 'Dedenin samanlıktan çıkardığı.', fiyat: 55000, tur: 'yay', r0: 1.25, r1: 1.7, aci: 0.5, sure: 1.15, goz: 1.7 },
  { id: 'misina', ad: 'Motorlu tırpan', not: 'Basılı tut, sağa sola gezdir.', fiyat: 180000, tur: 'misina', r: 0.24, hiz: 270, goz: 1.7 },
  { id: 'itmeli', ad: 'İtmeli biçme makinesi', not: 'Motoru sensin. Yürümen yeter.', fiyat: 480000, tur: 'makine', g: 0.2, v: 1.9, on: 1.25, goz: 1.7 },
  { id: 'motorlu', ad: 'Benzinli biçme makinesi', not: 'Arkasında gerçek saha çizgileri bırakır.', fiyat: 1100000, tur: 'makine', g: 0.26, v: 2.1, on: 1.35, goz: 1.7 },
  { id: 'traktor', ad: 'Çim traktörü', not: 'Oturarak çalışma dönemi.', fiyat: 2600000, tur: 'arac', g: 0.4, v: 2.3, on: 0.35, goz: 1.95 },
  { id: 'bicer', ad: 'Biçerdöver', not: 'Tarladan stadyuma transfer.', fiyat: 6500000, tur: 'arac', g: 0.85, v: 2.5, on: 3.2, goz: 3.1 },
];

/** Aletin seçili zorluktaki ölçüleri */
export function aletBilgi(i) {
  const a = ALETLER[i], k = Z.kes; if (Z.id === 'orta') return a; const c = Z._a || (Z._a = []); if (c[i]) return c[i];
  return c[i] = a.tur === 'nokta' ? { ...a, r: a.r * k } : a.tur === 'yay' ? { ...a, aci: a.aci * k, r1: a.r0 + (a.r1 - a.r0) * k } : a.tur === 'misina' ? { ...a, r: a.r * k, hiz: a.hiz * k * k / Z.alan } : { ...a, g: a.g * Z.mg, v: a.v * Z.mv };
}

export const YUKSELTMELER = [
  { id: 'hiz', ad: 'El çabukluğu', not: 'Bütün aletler daha hızlı çalışır', enCok: 12, ilk: 18, kat: 2.75, deger: l => 1 + 0.05 * l, yaz: v => `×${ond(v)} hız` },
  { id: 'genislik', ad: 'Bileme', not: 'Her kesim daha geniş alan alır', enCok: 10, ilk: 40, kat: 3.45, deger: l => 1 + 0.035 * l, yaz: v => `×${ond(v)} genişlik` },
  { id: 'torba', ad: 'Çim torbası', not: 'Satmadan önce daha çok çim taşırsın', enCok: 18, ilk: 25, kat: 2.12, deger: l => Math.round(70 * 1.8 ** l / 10) * 10, yaz: v => `${sayi(v / Z.alan)} tutam` },
  { id: 'fiyat', ad: 'Pazarlık', not: 'Her tutam daha pahalıya gider', enCok: 20, ilk: 60, kat: 2.05, deger: l => 1.16 ** l, yaz: v => `×${ond(v)} fiyat` },
  { id: 'ayak', ad: 'Krampon', not: 'Daha hızlı yürür ve koşarsın', enCok: 8, ilk: 50, kat: 3.3, deger: l => 1 + 0.07 * l, yaz: v => `×${ond(v)} yürüyüş` },
  { id: 'altin', ad: 'Sarraf gözü', not: 'Altın tutamlar daha değerli', enCok: 8, ilk: 300, kat: 3.4, deger: l => 25 + 15 * l, yaz: v => `${v} kat değer` },
  { id: 'ritim', ad: 'Ritim', not: 'Durmadan kestikçe artan bonusun üst sınırı', enCok: 8, ilk: 220, kat: 3.6, deger: l => 1.2 + 0.1 * l, yaz: v => `en çok ×${ond(v, 1)}` },
  { id: 'nokta', ad: 'Yeni alım makinesi', not: 'Sahanın öteki kenarlarına da çim alım makinesi', enCok: 3, ilk: 9000, kat: 9, deger: l => 1 + l, yaz: v => `${v} makine` },
  { id: 'kurye', ad: 'Satış dronu', not: 'Torba dolunca kendisi gelip satar', enCok: 5, ilk: 160000, kat: 3.6, deger: l => l ? 16 - 3 * l : 0, yaz: v => v ? `${v} sn'de gelir` : 'yok' },
];

export const YARDIMCILAR = [
  { id: 'koyun', ad: 'Koyun', not: 'Acele etmez ama hiç durmaz', enCok: 8, ilk: 3200, kat: 2.25, deger: l => l, yaz: v => `${v} koyun`, hiz: 11, r: 0.16 },
  { id: 'robot', ad: 'Robot biçici', not: 'Düz çizgi sever', enCok: 8, ilk: 240000, kat: 2.05, deger: l => l, yaz: v => `${v} robot`, hiz: 45, r: 0.2 },
  { id: 'ekip', ad: 'Ekip eğitimi', not: 'Koyunlar ve robotlar hızlanır', enCok: 8, ilk: 12000, kat: 3.1, deger: l => 1 + 0.2 * l, yaz: v => `×${ond(v, 1)} hız` },
];
export const YARDIMCI_PAY = 0.6; // yardımcının kestiği çim aracıya gider, %60'ı sana kalır

// Sezon bitince (saha %100) kazanılan kupalarla alınır, bir daha sıfırlanmaz.
export const KUPALAR = [
  { id: 'miras', ad: 'Miras', not: 'Sezona parayla başlarsın', enCok: 5, deger: l => l ? 100 * 8 ** l : 0, yaz: v => `${para(v)}` },
  { id: 'marka', ad: 'Marka değeri', not: 'Her satış daha kârlı', enCok: 8, deger: l => 1 + 0.4 * l, yaz: v => `×${ond(v, 1)} fiyat` },
  { id: 'usta', ad: 'Usta eli', not: 'Bütün aletler hızlanır', enCok: 5, deger: l => 1 + 0.12 * l, yaz: v => `×${ond(v)} hız` },
  { id: 'derin', ad: 'Derin cep', not: 'Torba baştan büyük', enCok: 5, deger: l => 2 ** l, yaz: v => `×${v} torba` },
  { id: 'suru', ad: 'Sadık sürü', not: 'Koyunlar yeni sezonda da seninle', enCok: 4, deger: l => l, yaz: v => `${v} koyun` },
];
export const KUPA_ODUL = 4;

// Stadyum eski ve bakımsız başlar; bunlar bir kez alınır, sezon değişince de kalır. Her biri satışları %3 artırır.
export const YAPILAR = [
  { id: 'kulube', ad: 'Yedek kulübeleri', not: 'Pası kazınır, camı silinir, boyası yenilenir', fiyat: 900 },
  { id: 'bayrak', ad: 'Çatı bayrakları', not: 'Boş duran 44 direğe takımının bayrağı çekilir', fiyat: 3500 },
  { id: 'duvar', ad: 'Duvar ve panolar', not: 'Solmuş duvar boyanır, reklam panoları ışıklanır', fiyat: 9000 },
  { id: 'alt', ad: 'Alt kat koltukları', not: 'Kırık koltuklar değişir, hepsi takım rengini alır', fiyat: 25000 },
  { id: 'fiskiye', ad: 'Fıskiyeler', not: 'Saha kenarından düzenli aralıklarla sular', fiyat: 40000 },
  { id: 'isik', ad: 'Işıklar', not: 'Akşam olunca bütün projektörler sırayla yanar', fiyat: 90000 },
  { id: 'ust', ad: 'Üst kat koltukları', not: 'Koltuklardan yazılan yazı yeniden okunur', fiyat: 150000 },
  { id: 'led', ad: 'Işıklı şerit', not: 'İki katın arasında dönen yazı', fiyat: 300000 },
  { id: 'skor', ad: 'Skor tabelaları', not: 'Dört satırlık sönük tabela gider, renkli ekran gelir', fiyat: 500000 },
  { id: 'cati', ad: 'Çatı', not: 'Paslı saclar ve sararmış paneller değişir', fiyat: 900000 },
];
export const YAPI_PAY = 0.03;

export const SEZONLAR = [
  { ad: 'Yaz', saat: 'gunduz' }, { ad: 'Sonbahar', saat: 'aksam' }, { ad: 'Gece maçı', saat: 'gece' }, { ad: 'Kış', saat: 'kis' },
];
export const sezonBilgi = n => SEZONLAR[(n - 1) % SEZONLAR.length];
export const sezonDeger = n => 1 + 0.35 * (n - 1);   // çim sezon sezon değerlenir
export const sezonMaliyet = n => 1.6 ** (n - 1);      // aletler de pahalanır

export function yeniOyun() {
  return {
    surum: 1, para: 0, torba: 0, torbaDeger: 0, alet: 0, sahip: 0, yuk: {}, kupa: 0, kupaYuk: {}, sezon: 1,
    zorluk: Z.id, tohum: (Math.random() * 2 ** 31) | 0, bolum: [], esya: [], esyaSezon: [], hedef: 0, yapi: [], gorev: null, gorevler: { n: 0, puan: 0 },
    ist: { kesilen: 0, kazanc: 0, sure: 0, satis: 0, altin: 0, sezonSure: 0 }, yer: null, son: 0, bitti: false,
  };
}

const bul = id => YUKSELTMELER.find(y => y.id === id) || YARDIMCILAR.find(y => y.id === id);
export const seviye = (D, id) => D.yuk[id] || 0;
export const deger = (D, id) => bul(id).deger(seviye(D, id));
export const kupaDeger = (D, id) => KUPALAR.find(k => k.id === id).deger(D.kupaYuk[id] || 0);
export const yuvarla = v => { if (v < 100) return Math.round(v); const b = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / b) * b; };
export function maliyet(D, id) {
  const y = bul(id), l = seviye(D, id);
  return l >= y.enCok ? Infinity : yuvarla(y.ilk * y.kat ** l * sezonMaliyet(D.sezon));
}
export const aletFiyat = (D, i) => yuvarla(ALETLER[i].fiyat * sezonMaliyet(D.sezon));
export const kupaMaliyet = (D, id) => { const k = KUPALAR.find(a => a.id === id), l = D.kupaYuk[id] || 0; return l >= k.enCok ? Infinity : 1 + l; };

export const torbaBoy = D => Math.round(deger(D, 'torba') * kupaDeger(D, 'derin') * [1, 1, 1, 1, 1, 1, 1.5, 2, 3, 5][D.alet] / Z.alan);
export const carpan = D => Z.alan * deger(D, 'fiyat') * kupaDeger(D, 'marka') * sezonDeger(D.sezon) * (1 + 0.02 * D.esya.length) * (1 + 0.1 * D.bolum.length) * (1 + YAPI_PAY * (D.yapi?.length || 0));
export const kesHizi = D => deger(D, 'hiz') * kupaDeger(D, 'usta');

// Türkçe sayı yazımı
const tam = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
export function sayi(v) {
  if (v < 1e6) return tam.format(Math.floor(v));
  const [b, ek] = v < 1e9 ? [1e6, ' Mn'] : v < 1e12 ? [1e9, ' Mr'] : [1e12, ' Tn'];
  const x = v / b; return x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0).replace('.', ',') + ek;
}
export const tamSayi = v => tam.format(Math.floor(v));
export const para = v => '₺' + sayi(v);
export function yuzde(o) {
  const p = o * 100, h = o >= 1 ? 0 : p < 0.1 ? 4 : p < 10 ? 3 : 2, k = 10 ** h;
  return '%' + (Math.floor(p * k + 1e-9) / k).toFixed(h).replace('.', ',');
}
