// Karakterin seçenekleri: kurulumdaki "Karakter" adımı buradan çizilir, kayıttaki `D.kisi` buradan denetlenir. DOM ve three kullanmaz, Node'da test edilir.
/** Varsayılan görünüş; eski kayıtlar da bununla açılır */
export const GORUNUM = { beden: 'a', kilo: 'normal', yuz: 'a', ten: '#d9a281', goz: '#5b3a1e', sac: 'yana', sacR: '#2a1c14', sakal: 'kirli', sapka: 'yok', gozluk: 'yok', cil: 0, ruj: 0, ust: 'ceket', ustA: '#27446b', ustB: '#a3a3a6', alt: 'uzun', pant: '#39383c', serit: '#39383c', ayak: 'bot', bot: '#6b4a34' };
const KUMAS = [['#25262b', 'Siyah'], ['#39383c', 'Füme'], ['#a3a3a6', 'Gri'], ['#efebe2', 'Kırık beyaz'], ['#c9a97c', 'Bej'], ['#6b4a34', 'Kahverengi'], ['#a3242c', 'Kırmızı'], ['#d9782b', 'Turuncu'], ['#e3b23c', 'Sarı'], ['#6f7a3a', 'Zeytin'], ['#2f6b4a', 'Yeşil'], ['#3f79b5', 'Mavi'], ['#27446b', 'Lacivert'], ['#6e4a86', 'Mor']];
/** Renkler: [değer, adı] */
export const RENKLER = {
  ten: [['#f6d3bd', 'Ten 1'], ['#ecbb9b', 'Ten 2'], ['#d9a281', 'Ten 3'], ['#c48861', 'Ten 4'], ['#a66f4a', 'Ten 5'], ['#875335', 'Ten 6'], ['#663c25', 'Ten 7'], ['#482a1a', 'Ten 8']],
  sacR: [['#14100d', 'Siyah'], ['#2a1c14', 'Koyu kahve'], ['#4d301d', 'Kahverengi'], ['#7d4b26', 'Kestane'], ['#b0451d', 'Kızıl'], ['#b98643', 'Kumral'], ['#dcc08a', 'Sarı'], ['#8d8a86', 'Gri'], ['#e6e3dc', 'Beyaz'], ['#2f5fa8', 'Mavi'], ['#2f7d5a', 'Yeşil'], ['#c2417a', 'Pembe']],
  goz: [['#2d1a0e', 'Koyu kahve'], ['#5b3a1e', 'Kahverengi'], ['#8a5e26', 'Ela'], ['#4d6b34', 'Yeşil'], ['#3c6c95', 'Mavi'], ['#7b8791', 'Gri']],
  ustA: KUMAS, ustB: KUMAS, pant: KUMAS, serit: KUMAS,
  bot: [['#25262b', 'Siyah'], ['#3a322c', 'Koyu kahve'], ['#6b4a34', 'Kahverengi'], ['#a86f3c', 'Taba'], ['#efebe2', 'Kırık beyaz'], ['#a3242c', 'Kırmızı'], ['#e3b23c', 'Sarı'], ['#2f6b4a', 'Yeşil'], ['#27446b', 'Lacivert']],
};
/** Biçimler: [değer, adı, küçük resmin sırası]. Resimler src/gorunum.webp içinde 8 sütun, araclar/gorunum.mjs üretir; sırası olmayan düğme yazıyla durur */
export const BICIMLER = {
  beden: [['a', 'Geniş omuz', 0], ['b', 'Dar omuz', 1]], kilo: [['ince', 'İnce'], ['normal', 'Normal'], ['iri', 'İri']],
  yuz: [['a', 'Yüz 1', 2], ['b', 'Yüz 2', 3], ['c', 'Yüz 3', 4], ['d', 'Yüz 4', 5], ['e', 'Yüz 5', 40]], sakal: [['yok', 'Sakalsız', 6], ['kirli', 'Kirli sakal', 7], ['biyik', 'Bıyık', 8], ['keci', 'Keçi sakalı', 9], ['kisa', 'Kısa sakal', 10], ['gur', 'Gür sakal', 11]],
  sac: [['yok', 'Kel', 12], ['kisa', 'Kısa', 13], ['yana', 'Yana taranmış', 14], ['dalgali', 'Dalgalı', 15], ['kivircik', 'Kıvırcık', 16], ['afro', 'Afro', 17], ['kut', 'Küt', 18], ['atkuyrugu', 'At kuyruğu', 19], ['topuz', 'Topuz', 20]],
  sapka: [['yok', 'Şapkasız', 21], ['kep', 'Kep', 22], ['hasir', 'Hasır şapka', 23], ['bere', 'Bere', 24], ['kulaklik', 'Kulaklık', 25]], gozluk: [['yok', 'Gözlüksüz', 26], ['yuvarlak', 'Yuvarlak gözlük', 27], ['gunes', 'Güneş gözlüğü', 28]],
  ust: [['ceket', 'İş ceketi', 29], ['kazak', 'Kazak', 30], ['yelek', 'Yelek', 31], ['gomlek', 'Kareli gömlek', 32], ['tisort', 'Tişört', 33], ['forma', 'Takım forması', 34], ['tulum', 'Tulum', 35]],
  alt: [['uzun', 'Pantolon', 36], ['sort', 'Şort', 37]], ayak: [['bot', 'Bot', 38], ['spor', 'Spor ayakkabı', 39]], cil: [[0, 'Çilsiz'], [1, 'Çilli']], ruj: [[0, 'Doğal'], [1, 'Ruj']],
};
/** Küçük resim sayfasının sütun ve satır sayısı */
export const RESIM = [8, 6];
/** Sayfalar: her satır bir seçenek ya da yan yana iki seçenek. Adı işlevse o anki giysiye göre değişir; boş dönerse satır çizilmez */
const tulum = o => o.ust === 'tulum', forma = o => o.ust === 'forma';
export const SAYFALAR = {
  beden: { ad: 'Beden', satir: [['beden', 'Beden'], ['kilo', 'Yapı'], ['ten', 'Ten']] },
  yuz: { ad: 'Yüz', yakin: 1, satir: [[['yuz', 'Yüz'], ['gozluk', 'Gözlük']], ['goz', 'Göz rengi'], ['sakal', 'Sakal'], ['cil', 'Çil'], ['ruj', 'Dudak']] },
  sac: { ad: 'Saç', yakin: 1, satir: [['sac', 'Saç'], ['sacR', 'Saç rengi'], ['sapka', 'Şapka']] },
  giysi: { ad: 'Giysi', satir: [['ust', 'Üst'], ['ustA', o => forma(o) ? '' : tulum(o) ? 'Tişört' : 'Renk'], ['ustB', o => ({ ceket: 'İçindeki', gomlek: 'Kareler', tisort: 'Yaka', kazak: 'Lastikler', yelek: 'Yelek' }[o.ust] || '')], [['alt', o => tulum(o) ? '' : 'Alt'], ['ayak', 'Ayakkabı']], ['pant', o => tulum(o) ? 'Tulum' : o.alt === 'sort' ? 'Şort' : 'Pantolon'], ['serit', o => tulum(o) ? '' : 'Şerit'], ['bot', o => o.ayak === 'spor' ? 'Spor ayakkabı' : 'Bot']] },
};
const liste = k => (BICIMLER[k] || RENKLER[k]).map(q => q[0]);
/** Kayıttan gelen görünüş: tanımadığı her değer varsayılana döner (bozuk ya da elle değişmiş kayıt oyunu durdurmasın) */
export function gorunumTemiz(o) { const y = { ...GORUNUM }; if (o && typeof o === 'object') for (const k in GORUNUM) if (liste(k).includes(o[k])) y[k] = o[k]; return y; }
/** Rastgele ama uyumlu bir karakter: doğal saç renkleri, birbirine yakışan iki ya da üç kumaş rengi */
const TAKIMLI = [['#39383c', '#a3a3a6', '#25262b'], ['#27446b', '#efebe2', '#25262b'], ['#2f6b4a', '#efebe2', '#6b4a34'], ['#a3242c', '#25262b', '#39383c'], ['#c9a97c', '#6b4a34', '#27446b'], ['#3f79b5', '#efebe2', '#39383c'], ['#6f7a3a', '#c9a97c', '#6b4a34'], ['#e3b23c', '#25262b', '#27446b'], ['#d9782b', '#25262b', '#39383c'], ['#6e4a86', '#a3a3a6', '#25262b'], ['#efebe2', '#27446b', '#27446b']];
export function gorunumRastgele(r = Math.random) {
  const sec = l => l[Math.floor(r() * l.length)], olasi = (p, a, b) => r() < p ? a : b, [a, b, c] = sec(TAKIMLI), o = { ...GORUNUM, beden: sec(liste('beden')), kilo: sec(['ince', 'normal', 'normal', 'iri']), ten: sec(liste('ten')), goz: sec(liste('goz')), sac: sec(liste('sac')), sacR: olasi(0.9, sec(liste('sacR').slice(0, 9)), sec(liste('sacR').slice(9))) };
  o.yuz = o.beden === 'b' ? sec(['b', 'e']) : sec(['a', 'c', 'd']); /* yüz bedene uysun */ o.sakal = o.beden === 'a' ? sec(liste('sakal')) : 'yok'; o.sapka = olasi(0.35, sec(liste('sapka').slice(1)), 'yok'); o.gozluk = olasi(0.3, sec(liste('gozluk').slice(1)), 'yok'); o.cil = olasi(0.2, 1, 0); o.ruj = o.beden === 'b' ? olasi(0.4, 1, 0) : 0;
  o.ust = sec(liste('ust')); o.ustA = a; o.ustB = b; o.alt = ['tisort', 'forma'].includes(o.ust) ? olasi(0.6, 'sort', 'uzun') : 'uzun'; o.pant = c; o.serit = olasi(0.5, b, c); o.ayak = o.alt === 'sort' ? 'spor' : olasi(0.7, 'bot', 'spor'); o.bot = o.ayak === 'spor' ? sec(['#efebe2', '#25262b', '#a3242c', '#27446b']) : sec(['#3a322c', '#25262b', '#6b4a34', '#a86f3c']); return o;
}
