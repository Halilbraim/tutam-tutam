// Başarımlar. Cihazda ayrı saklanır (kayıt silinse de kalır); masaüstü sürümünde Steam'e de bildirilir (window.MASA).
// `id` Steam'deki API adıdır, yayımlandıktan sonra değiştirilmez.
import { t } from './dil.js';
import { ESYALAR } from './modeller.js';
import { YAPILAR, ALETLER, NO, seviye, ustalik } from './ekonomi.js';
const YER = 'tutam-tutam:basarim';
/** say: [şimdi, gereken]; sayfada ne kadar kaldığını gösterir */
const B = (id, simge, ad, not, bak, say) => ({ id, simge, ad: t(ad), not: t(not), bak, say });
export const BASARIMLAR = [
  B('ILK_KESIM', 'alet', 'İlk tutam', 'İlk tutamını kes', (D, S) => S.kesilen > 0),
  B('ILK_SATIS', 'sepet', 'Esnaf', 'Çimi ilk kez sat', D => D.ist.satis > 0),
  B('INATCI', 'hiz', 'İnat', 'İlk bir saati yalnız tırnak makasıyla geçir', D => D.sahip === 0 && D.ist.sure >= 3600),
  B('ORAK', 'orak', 'Hasat vakti', 'Orağı al', D => D.sahip >= NO.orak),
  B('MOTOR', 'motor', 'Kontağı çevir', 'Motorlu tırpanı al', D => D.sahip >= NO.misina),
  B('TRAKTOR', 'motor', 'Oturarak çalışma', 'Çim traktörünü al', D => D.sahip >= NO.traktor),
  B('BICERDOVER', 'motor', 'Tarladan stada', 'Biçerdöveri al', D => D.sahip >= NO.bicer),
  B('ALTIN', 'altin', 'Sarraf', 'Altın bir tutam kes', D => D.ist.altin > 0),
  B('ALTIN_YUZ', 'altin', 'Kuyumcu', '100 altın tutam kes', D => D.ist.altin >= 100, D => [D.ist.altin, 100]),
  B('MILYON', 'marka', 'Yedi haneli', 'Toplam 1.000.000 tutam kes', D => D.ist.kesilen >= 1e6, D => [D.ist.kesilen, 1e6]),
  B('ON_MILYON', 'marka', 'Sekiz haneli', 'Toplam 10.000.000 tutam kes', D => D.ist.kesilen >= 1e7, D => [D.ist.kesilen, 1e7]),
  B('BOLGE', 'saha', 'Bir köşe tamam', 'Bir bölgeyi bitir', D => D.bolum.length > 0 || D.bitti),
  B('YARI', 'saha', 'Devre arası', 'Sahanın yarısını biç', (D, S) => S.oran >= 0.5),
  B('SAHA_HAZIR', 'kupa', 'Saha hazır', 'Son tutamı da kes', D => D.bitti || D.sezon > 1),
  B('ZOR', 'kupa', 'Sabır taşı', 'Zor sahayı bitir', D => D.zorluk === 'zor' && (D.bitti || D.sezon > 1)),
  B('EKSIKSIZ', 'kupa', 'Eksiksiz', 'Sahayı bitir, stadyumu yenile, kayıp eşyaların hepsini bul', D => D.bitti && D.yapi.length >= YAPILAR.length && D.esya.length >= ESYALAR.length),
  B('SURU', 'suru', 'Çoban', 'Sekiz koyunun olsun', D => seviye(D, 'koyun') >= 8, D => [seviye(D, 'koyun'), 8]),
  B('ROBOT', 'usta', 'Otomasyon', 'Bir robot biçici al', D => seviye(D, 'robot') >= 1),
  B('SIPARIS', 'gorev', 'Kulüp memnun', 'Bir desen siparişini tamamla', o => o.olay.siparis),
  B('KUSURSUZ', 'gorev', 'Cetvelle çizilmiş', 'Bir deseni kusursuz bitir', o => o.olay.kusursuz),
  B('YETISTI', 'hiz', 'Uzatma dakikaları', 'Sahayı maça yetiştir', o => o.olay.yetisti),
  B('KOSTEBEK', 'nokta', 'Toprak sahibi', 'Bütün köstebek yuvalarını düzelt', o => o.olay.kostebek),
  B('GOL', 'top', 'Boş kaleye', 'Gol at', D => D.ist.gol >= 1),
  B('GOL_OTUZ', 'top', 'Gol kralı', '30 gol at', D => D.ist.gol >= 30, D => [D.ist.gol || 0, 30]),
  B('GECE', 'ay', 'Gece mesaisi', 'Projektörün altında verilen işi süresinde bitir', o => o.olay.isik),
  B('MOLA', 'alt', 'Çay molası', 'Tribünde ya da kulübede otur, sahayı seyret', o => o.olay.otur),
  B('ESYA', 'esya', 'Kim düşürmüş bunu?', 'Kayıp bir eşya bul', D => D.esya.length > 0),
  B('ESYA_HEPSI', 'esya', 'Kayıp eşya bürosu', 'Kayıp eşyaların hepsini bul', D => D.esya.length >= ESYALAR.length, D => [D.esya.length, ESYALAR.length]),
  B('STADYUM', 'stad', 'Anahtar teslim', 'Stadyumun tamamını yenile', D => D.yapi.length >= YAPILAR.length, D => [D.yapi.length, YAPILAR.length]),
  B('USTA', 'usta', 'Elinin uzantısı', 'Bir aletin ustalığını 5 yap', D => ALETLER.some((_, i) => ustalik(D, i) >= 5), D => [Math.max(...ALETLER.map((_, i) => ustalik(D, i))), 5]),
  B('FOTO', 'foto', 'Kulüp fotoğrafçısı', 'Fotoğraf modunda bir kare çek', o => o.olay.foto),
];
export class Basarimlar {
  constructor(G) { this.G = G; this.olay = {}; this.var = new Set(); this.t = 0; try { const k = JSON.parse(localStorage.getItem(YER) || '{}'); this.var = new Set((k.var || []).filter(i => BASARIMLAR.some(b => b.id === i))); /* kaldırılan başarımlar sayıya girmesin */ this.olay = k.olay || {}; for (const i of this.var) window.MASA?.basarim?.(i); } catch { /* erişim kapalı */ } }
  yaz() { if (this.G.test?.kayitsiz) return; try { localStorage.setItem(YER, JSON.stringify({ var: [...this.var], olay: this.olay })); window.MASA?.kaydet(); } catch { /* erişim kapalı */ } }
  /** Sayıyla anlaşılmayan işler: oturmak, sipariş bitirmek… */
  yap(ad) { if (!this.olay[ad]) { this.olay[ad] = 1; this.yaz(); } }
  /** Yeni kazanılanları bulur. İlk denetimde eski kayıttan gelenler tek bildirimde toplanır. */
  denetle(d) {
    if ((this.t -= d) > 0) return; this.t = 0.5; const { G } = this, D = G.D, o = Object.assign(Object.create(D), { olay: this.olay }), yeni = BASARIMLAR.filter(b => !this.var.has(b.id) && b.bak(o, G.saha)); const ilk = !this.basladi; this.basladi = true; if (!yeni.length) return;
    for (const b of yeni) { this.var.add(b.id); window.MASA?.basarim?.(b.id); } this.yaz(); if (ilk && yeni.length > 1) return G.ui.basari({ simge: 'kupa', ad: t('{} başarım kazandın', yeni.length), not: t('Hepsi dükkândaki Başarımlar sayfasında') }); yeni.forEach((b, i) => setTimeout(() => { G.ui.basari(b); G.ses.basarim(); }, i * 1800));
  }
}