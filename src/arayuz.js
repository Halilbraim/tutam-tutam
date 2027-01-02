// Göstergeler, dükkân, defter, ayarlar, başlık ve bitiş ekranı.
import * as E from './ekonomi.js';
import { BOLGELER, SAHA, TUTAM, KAT, EN as EN_M, BOY, K2X, K2Z, IZGARA } from './saha.js';
import { hedefler } from './hedefler.js';
import { ESYALAR } from './modeller.js';
import { TAKIMLAR, MAKINELER } from './stadyum.js';
import { resim, yapiResim } from './resim.js';
import { simge } from './simge.js';
import { DALLAR } from './ses.js';
import { armaResim } from './arma.js';
import { SAYFALAR, BICIMLER, RENKLER, RESIM, gorunumRastgele } from './gorunum.js';
import { DESENLER, tutamHizi } from './desen.js';
import { ISIK_PAY, ISIK_R } from './gece.js';
import { BASARIMLAR } from './basarim.js';
import { tamamlanma } from './tamam.js';
import { ISLER } from './girdi.js';
import { t, EN, DIL, kucuk, YER } from './dil.js';

const $ = s => document.querySelector(s), kis = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sureYaz = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? t('{} sa {} dk', h, m) : m ? t('{} dk', m) : t('{} sn', Math.floor(s)); };
const arma = (i, boy = 256) => `<img class="arma" src="${armaResim(TAKIMLAR[i], boy)}" alt="">`;
/** Yeni oyunun kurulum adımları */
const ADIMLAR = { takim: 'Takım', kisi: 'Karakter', zorluk: 'Zorluk' };
/** Zorluk kartındaki çim resmi: kat sayısı kadar sık ve uzun */
const cimResim = kat => { let o = '', r = 7; const s = () => (r = r * 16807 % 2147483647) / 2147483647, n = 14 + kat * 5, boy = 16 + kat * 4.4; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const x = (i + s()) * 240 / n, h = boy * (0.72 + 0.4 * s()) * (k ? 0.72 : 1), e = (s() - 0.5) * h * 0.5, w = 2.2 + 1.4 * s(); o += `<path class="k${k}${i % 3}" d="M${(x - w).toFixed(1)} 92Q${x.toFixed(1)} ${(92 - h * 0.6).toFixed(1)} ${(x + e).toFixed(1)} ${(92 - h).toFixed(1)}Q${(x + w * 1.1).toFixed(1)} ${(92 - h * 0.5).toFixed(1)} ${(x + w).toFixed(1)} 92Z"/>`; } return `<svg viewBox="0 0 240 92" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`; };
/** Dükkân ve defterin sayfaları */
const SAYFA = { alet: 'Aletler', yuk: 'Geliştirmeler', yard: 'Yardımcılar', stad: 'Stadyum', saha: 'Saha', esya: 'Kayıp eşyalar', basari: 'Başarımlar', kupa: 'Kupalar' };
/** Menülerin vurgu rengi: takımın açık rengi. Koyu rengi (forma) TAKIMLAR'dan gelir */
const VURGU = ['#f8b70a', '#f4cb2b', '#eceae2', '#7cc6ea', '#eceae2', '#eceae2'];
/** Ayarların altında yazan kısa açıklamalar */
const ACIKLA = {
  takim: 'Stadyum, forman ve menüler bu renklere boyanır.', kesAc: 'Bir kez basınca kesmeye başlar, yeniden basınca durur.', sallanma: 'Baş dönmesi yapıyorsa kapat.', arayuz: 'Para, hedef ve torba kartlarının boyu.',
  gor: 'Otomatik, ekran kartını ölçüp uygun olanı seçer.', olcek: 'Oyunu daha düşük çözünürlükte çizip büyütür, kare hızı artar.', fov: 'Büyüdükçe daha geniş bir alan görürsün.', kare: 'Ayrıntılı seçilirse ekran kartının süresini ve çizim çözünürlüğünü de yazar.', kosAc: 'Koşma tuşuna bir kez basınca koşar, durunca yürümeye döner.', ipucu: 'İlk oyunda ne yapacağını söyleyen kısa yazılar.', cimS: 'Çim ne kadar sıksa ekran kartı o kadar yorulur.', golge: 'Gölgelerin keskinliği.', ao: 'Çim diplerine ve köşelere yumuşak gölge koyar.', parlama: 'Güneşin ve ışıkların çevresindeki parıltı.', nisanR: 'Kesilecek çimin üstüne düşen renk.', kesim: 'Makas, orak, tırpan ve biçme hışırtısı.', motor: 'Motorlu tırpan, biçme makineleri, traktör ve biçerdöver.', ortam: 'Rüzgâr, kuşlar, cırcır böcekleri ve tribün uğultusu.', bildirim: 'Tıklama, ödül ve başarım sesleri.', efekt: 'Satış, top, düdük ve havai fişek.', kesimTur: 'Makas, orak ve tırpanın sesi. Değiştirince bir örneği çalar.', kesimKis: 'Durmadan kesince kesme sesi yavaşça yarıya iner, durunca geri gelir.', muzikHep: 'Kapalıyken iki parça arasında yalnız sahanın sesi duyulur.', sesGece: 'Yüksek sesleri bastırır, kısık sesleri öne çıkarır.', mono: 'İki kulağa da aynı sesi verir.', arkaSus: 'Başka bir pencereye geçince ses kesilir.', ters: 'Fareyi yukarı itince aşağı bakarsın.', titre: 'Keserken ve gol atınca kol titrer.',
};
const AYAR_SAYFA = { oyun: 'Oyun', ses: 'Ses', goruntu: 'Görüntü', kontrol: 'Kontroller', kayit: 'Kayıt' };
/** Varsayılana dönünce silinen ayarlar ve boş kalamayanların ilk değeri */
const SIFIR = { goruntu: ['gor', 'olcek', 'cimS', 'golge', 'ao', 'parlama', 'sinir', 'kare', 'fov', 'parlak', 'canli', 'kesk', 'nisanR', 'bas'], ses: ['ses', 'muzik', 'efekt', ...DALLAR, 'kesimTur', 'kesimKis', 'muzikHep', 'sesGece', 'mono', 'arkaSus'] };
const SESLI = ['ses', 'muzik', 'efekt', ...DALLAR];
export const AYAR_ILK = { ses: 0.7, muzik: 0.6, efekt: 1, duyar: 1, kolDuyar: 1, fov: 72, arayuz: 1, gor: 'oto', takim: 0 };
const tamMi = () => !!document.fullscreenElement || (!!window.MASA && innerHeight >= screen.height - 1);
const kadar = (a, b, adim) => Array.from({ length: Math.round((b - a) / adim) + 1 }, (_, i) => +(a + i * adim).toFixed(2));
/** Oyunun ortasında dil değişince sayfa yenilenir; bu işaret oyuncuyu başlığa değil mola menüsüne döndürür */
export const DIL_DONUS = 'tutam-tutam-dil-donus';
export class Arayuz {
  constructor(G) {
    this.G = G; this.sekme = 'alet'; this.ayarS = 'oyun'; this.e = {}; for (const i of ['para', 'hedef', 'hedef-ad', 'hedef-dolu', 'hedef-say', 'yuzde', 'say', 'gun', 'kimlik', 'etki', 'torba', 'torba-say', 'torba-dolu', 'alet-ad', 'ritim', 'ok', 'bildirim', 'icerik', 'sekmeler', 'cuzdan', 'menu', 'son', 'hud', 'basla', 'gorev', 'gorev-ad', 'gorev-dolu', 'gorev-say', 'arti', 'panel-ad', 'basari', 'kare']) this.e[i] = document.getElementById(i);
    this.hc = $('#harita').getContext('2d'); this.kc = document.createElement('canvas'); this.t = 9; /* harita ilk karede çizilsin */ this.gosterPara = 0; $('#ust-sag [data-is=menu]').innerHTML = simge('menu'); $('#ust-sag [data-is=kamera]').innerHTML = simge('goz'); $('[data-is=kapat]').innerHTML = simge('kapat');
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t); for (const e of document.querySelectorAll('[data-ta]')) e.setAttribute('aria-label', t(e.dataset.ta)); $('#cik').hidden = !window.MASA; this.boyla();
    this.tema(); addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b) { if (!G.kol?.var) b.blur(); this.tekTik = e.detail === 1; this.is(b.dataset.is, b.dataset.no, b); } });
    this.e.hedef.addEventListener('click', () => { if (G.kip !== 'oyun') return; if (!G.kol?.var) this.e.hedef.blur(); G.panelAc(hedefler(G.D)[G.D.hedef]?.sekme || 'saha'); });
    this.e.sekmeler.addEventListener('scroll', () => this.sekmeTasma(), { passive: true });
    this.e.menu.addEventListener('input', e => { if (e.target.type === 'range') this.kaydirac(e.target); });
    for (const o of ['resize', 'fullscreenchange']) addEventListener(o, () => { if (G.kip === 'menu' && this.ayarS === 'goruntu') this.menu(); });
  }
  yaz(id, v) { const e = this.e[id]; if (e._v !== v) { e._v = v; e.textContent = v; } }
  olcek(id, v) { const e = this.e[id]; v = Math.round(v * 400) / 400; if (e._s !== v) { e._s = v; e.style.transform = `scaleX(${v})`; } }
  /** Arayüz büyük ekranda (1080p, 4K, televizyon) aynı oranda büyür; oyuncunun seçtiği gösterge boyu üstüne eklenir */
  boyla() { const z = matchMedia('(pointer: coarse)').matches ? 1 : Math.round(Math.max(1, Math.min(3.2, innerWidth / 1440, innerHeight / 810)) * 100) / 100; document.documentElement.style.setProperty('--z', z); this.e.hud.style.zoom = z * (this.G.ayar.arayuz || 1); }
  /** Menüler takımın renklerini alır */
  tema() { const i = TAKIMLAR[this.G.ayar.takim] ? this.G.ayar.takim : 0, k = document.documentElement.style; k.setProperty('--sari', VURGU[i]); k.setProperty('--forma', TAKIMLAR[i].b); }
  /** Ekrandaki tuş işaretleri: klavye ya da kol, hangisi kullanılıyorsa */
  tusYaz() { const g = this.G.girdi; if (!g) return; for (const e of document.querySelectorAll('[data-tus]')) { const v = g.tusAdi(e.dataset.tus); if (e.textContent !== v) e.textContent = v; } }

  is(ad, no, b) {
    const { G } = this, D = G.D, s = G.ses; s.ac(); const emin = (m, f) => { if (b.dataset.emin) f(); else { b.dataset.emin = 1; b.textContent = m; s.tik(); } };
    const f = {
      basla: () => document.body.classList.contains('yeni') ? (s.tik(), this.adim('takim')) : G.basla(), adim: () => { s.tik(); this.adim(no); }, ileri: () => this.ileri(), geriDon: () => this.geri(), zorluk: () => { if (this.zor === no && !this.tekTik) return this.ileri(); this.zor = no; s.tik(); this.kurulum(); }, /* seçili karta çift tık ya da kolla yeniden basmak ilerletir */ takim: () => { if (G.ayar.takim === +no) { if (!this.tekTik) this.ileri(); return; } this.takimSec(+no); this.kurulum(); }, yapi: () => { if (!G.yapiAl(no)) return s.olmaz(); this.panel(); }, gorevBirak: () => { G.gorev.birak(); s.tik(); this.panel(); }, dukkan: () => G.panelAc(), menu: () => G.menuAc(), kamera: () => G.eylem('kamera'), kapat: () => G.don(), devam: () => G.don(),
      kisiSekme: () => { this.kisiS = no; s.tik(); this.kurulum(); }, kisi: () => { const [k, v] = no.split(':'); G.kisiYap({ ...G.D.kisi, [k]: (BICIMLER[k] || RENKLER[k]).find(q => String(q[0]) === v)[0] }); s.tik(); this.kurulum(); }, rastgele: () => { G.kisiYap(gorunumRastgele()); G.vitrin.hiz = 10 * Math.PI; /* yeni hâlini göstermek için bir tur atar */ s.al(); this.kurulum(); },
      kisiAc: () => { this.eskiKisi = G.D.kisi; s.tik(); this.adim('kisi'); }, kisiTamam: () => this.kisiKapat(true),
      sekme: () => { this.sekme = no; s.tik(); this.panel(true); }, ayarSekme: () => { G.girdi.bekleyen = null; this.ayarS = no; s.tik(); this.menu(); },
      bakAlet: () => { this.bakilan = +no; s.tik(); this.panel(); },
      alet: () => { const i = +no; if (i <= D.sahip) { D.alet = i; s.al(); } else if (!G.aletAl(i)) return s.olmaz(); this.bakilan = i; this.panel(); },
      yuk: () => { if (!G.yukAl(no)) return s.olmaz(); this.panel(); }, kupa: () => { if (!G.kupaAl(no)) return s.olmaz(); this.panel(); },
      etki: () => G.etkiYap(), gez: () => G.don(), sahaAc: () => G.panelAc('saha'),
      disari: () => G.disariVer(), iceri: () => $('#dosya').click(), sil: () => emin(t('Emin misin? Bütün ilerleme silinir'), () => G.sil()),
      ayarSifirla: () => { for (const k of SIFIR[no]) delete G.ayar[k]; Object.assign(G.ayar, Object.fromEntries(Object.entries(AYAR_ILK).filter(([k]) => SIFIR[no].includes(k)))); if (no === 'goruntu') { G.kademe = -1; G.otoSec(); } G.goruntu(); G.sesAyar(); G.ayarYaz(); s.tik(); this.menu(); }, 
      fotoAc: () => G.foto.ac(), fotoCek: () => G.foto.cek(), fotoKapat: () => G.foto.kapat(), anaMenu: () => { G.yaz(); G.kapali = true; location.reload(); },
      cik: () => { G.yaz(); window.MASA?.cik(); }, burada: () => location.reload(),
      ayarla: () => this.ayarla(b.closest('[data-ayar]').dataset.ayar, +no), tusAta: () => this.tusAta(no, b), tusSifirla: () => { delete G.ayar.tus; G.ayarYaz(); s.tik(); this.menu(); this.tusYaz(); },
    }[ad]; f?.();
  }
  /** Kurulumda bir adım geri; ilk adımdan kapağa döner */
  geri() { const a = document.body.dataset.adim; if (!a) return; if (this.G.basladi) return this.kisiKapat(false); const l = Object.keys(ADIMLAR); this.G.ses.tik(); this.adim(l[l.indexOf(a) - 1] || ''); }
  ileri() { const l = Object.keys(ADIMLAR), s = l[l.indexOf(document.body.dataset.adim) + 1]; if (!s) return this.G.yeniBasla(this.zor); this.G.ses.tik(); this.adim(s); }
  adim(a) { document.body.dataset.adim = a; this.G.kol.anahtar = null; if (a !== 'kisi') this.G.vitrin?.kapat(); if (a === 'takim') this.G.stad.tifoAc(0); this.kurulum(); }
  /** Oyunun ortasında açılan karakter sayfası kapanır, mola menüsüne dönülür */
  kisiKapat(sakla) { const { G } = this; if (!sakla) G.kisiYap(this.eskiKisi); else { G.ayar.kisi = G.D.kisi; G.ayarYaz(); G.yaz(); } G.ses.tik(); this.adim(''); this.menu(); }
  /** Karakter adımının sayfası: solda seçenekler; sağda canlı karakter (vitrin.js) */
  kisiSayfa() {
    const o = this.G.D.kisi, S = this.kisiS ||= 'beden', satir = ([k, ad]) => {
      const y = typeof ad === 'function' ? ad(o) : ad; if (!y) return ''; const l = BICIMLER[k] || RENKLER[k], sc = l.find(q => q[0] === o[k]) || l[0], tur = !BICIMLER[k] ? 'renk' : sc.length > 2 ? 'resimli' : 'yazili';
      return `<section class="${tur}"><h3>${t(y)}${tur === 'yazili' || k === 'ten' || k === 'yuz' ? '' : `<small>${t(sc[1])}</small>`}</h3><div>${l.map(([v, n, r]) => `<button type="button" class="egik${v === o[k] ? ' secili' : ''}" data-is="kisi" data-no="${k}:${v}"${v === o[k] ? ' aria-pressed="true"' : ''}${tur === 'yazili' ? `>${t(n)}` : ` aria-label="${t(n)}" title="${t(n)}"` + (tur === 'renk' ? ` style="--r:${v}">` : `><i style="background-position:${r % RESIM[0] / (RESIM[0] - 1) * 100}% ${Math.floor(r / RESIM[0]) / (RESIM[1] - 1) * 100}%"></i>`)}</button>`).join('')}</div></section>`;
    };
    return `<div id="kisi-panel"><nav>${Object.entries(SAYFALAR).map(([k, q]) => `<button type="button" class="egik${k === S ? ' secili' : ''}" data-is="kisiSekme" data-no="${k}">${t(q.ad)}</button>`).join('')}</nav><div id="kisi-ic">${SAYFALAR[S].satir.map(q => Array.isArray(q[0]) ? `<div class="yanyana">${q.map(satir).join('')}</div>` : satir(q)).join('')}</div></div><p class="dondur egik">${t('Döndürmek için sürükle')}</p>`;
  }
  /** Yeni oyun kurulumu: takım, karakter, zorluk. Arkada stadyum canlıdır, seçim anında ona işler */
  kurulum() {
    const { G } = this, a = document.body.dataset.adim; if (!a) return; const odak = G.kol?.tut(), i = G.ayar.takim, l = Object.keys(ADIMLAR), su = l.indexOf(a), T = TAKIMLAR[i];
    $('#adimlar').innerHTML = l.map((q, n) => `<button type="button" class="egik${n === su ? ' secili' : ''}" data-is="adim" data-no="${q}"${n > su ? ' disabled' : ''}><b>${n + 1}</b>${t(ADIMLAR[q])}</button>`).join('');
    const sayfa = {
      kisi: () => this.kisiSayfa(),
      takim: () => `<div class="kulup"><div class="kulup-ad egik"><h2>${T.ad}</h2></div>${arma(i, 640)}<p>${t('Koltuklar, bayraklar, forman ve menüler bu takımın renklerine boyanır.')}</p></div><div id="takimlar">${TAKIMLAR.map((q, n) => `<button type="button" class="egik${n === i ? ' secili' : ''}" style="--r1:${q.a};--r2:${q.b}" data-is="takim" data-no="${n}" aria-label="${q.ad}"${n === i ? ' aria-pressed="true"' : ''}>${arma(n)}<b>${q.ad}</b></button>`).join('')}</div>`,
      zorluk: () => `<h2 class="kur-ad">${t('Sahanın çimi ne kadar sık olsun?')}</h2><div id="zorluk">${Object.values(E.ZORLUKLAR).map(z => { const g = IZGARA[z.id], olmaz = g.x > G.r.capabilities.maxTextureSize; return `<button type="button" class="egik${z.id === this.zor ? ' secili' : ''}" data-is="zorluk" data-no="${z.id}"${olmaz ? ' disabled' : ''}${z.id === this.zor ? ' aria-pressed="true"' : ''}>${cimResim(z.kat)}<b>${z.ad}</b><span>${t('{} tutam', E.tamSayi(g.x * g.z * z.kat))}</span><small>${olmaz ? t('Bu cihazın ekran kartı kaldırmıyor.') : z.not}</small></button>`; }).join('')}</div>`,
    };
    const oyunda = G.basladi, ky = a === 'kisi' && this._kys === this.kisiS ? $('#kisi-ic')?.scrollTop || 0 : 0; if (oyunda) $('#adimlar').innerHTML = `<h2>${t('Karakter')}</h2>`; $('#kur-ic').className = a; $('#kur-ic').innerHTML = sayfa[a](); if (a === 'kisi') { this._kys = this.kisiS; $('#kisi-ic').scrollTop = ky; } $('#kurulum footer').innerHTML = `<button type="button" class="sade" data-is="geriDon">${oyunda ? t('Vazgeç') : simge('sol') + t('Geri')}</button>${a === 'kisi' ? `<button type="button" class="sade" data-is="rastgele">${simge('zar')}${t('Rastgele')}</button>` : ''}<button type="button" class="ana" data-is="${oyunda ? 'kisiTamam' : 'ileri'}">${oyunda ? t('Tamam') : t(su < l.length - 1 ? 'Devam' : 'Oyuna başla') + simge('sag')}</button>`; if (a === 'kisi') G.vitrin.ac(SAYFALAR[this.kisiS].yakin || 0); if (odak || G.kol?.var) G.kol.ilk();
  }
  takimSec(i) { const { G } = this; G.ayar.takim = i; G.stad.renk(i); this.tema(); G.ayarYaz(); G.ses.al(); }

  bildir(m, alt = '', onemli = false, sn = 2.6) { const k = this.e.bildirim, an = m + '|' + alt; for (const q of [...k.children]) if (q._an === an) q.remove(); /* aynı kart üst üste binmesin */ const d = document.createElement('div'); d.textContent = m; if (alt) { const s = document.createElement('small'); s.textContent = alt; d.append(s); } if (onemli) d.className = 'onemli'; while (k.children.length > 1) k.firstChild.remove(); /* üçüncüsü nişanın üstüne iniyordu */ d._an = an; k.append(d); setTimeout(() => d.remove(), sn * 1000 + (alt ? 1500 : 0)); }
  /** Artık geçerli olmayan bildirimi süresini beklemeden kaldırır */
  bildirSil(m) { for (const q of [...this.e.bildirim.children]) if (q._an.startsWith(m + '|')) q.remove(); }
  ucur(m) { const d = document.createElement('div'); d.className = 'uc'; d.textContent = m; this.e.hud.append(d); setTimeout(() => d.remove(), 1150); this.zip(); }
  zip() { const p = this.e.para; p.classList.remove('zip'); void p.offsetWidth; p.classList.add('zip'); }
  /** Başarım kartı: sağ altta, oyunu bölmeden */
  basari(b) { const d = document.createElement('div'); d.innerHTML = `<span class="im">${simge(b.simge)}</span><div><b>${kis(b.ad)}</b><small>${kis(b.not)}</small></div>`; this.e.basari.append(d); setTimeout(() => d.remove(), 5200); }
  /** Hedef kartı bir an parlar; sıradaki hedef zaten kartta yazdığı için ayrıca bildirim çıkmaz */
  hedefTamam(o) { this.ucur('+' + E.para(o)); const h = this.e.hedef; h.classList.remove('tamam'); void h.offsetWidth; h.classList.add('tamam'); }
  /** Kesilen tutamlar nişanın yanında birikir */
  arti(n, altin) { this.artiN = (this.artiT > 0 ? this.artiN : 0) + n; this.artiT = 0.95; const e = this.e.arti; e.textContent = '+' + E.sayi(this.artiN); e.classList.toggle('altin', altin > 0 || (this.artiAltin && this.artiN !== n)); this.artiAltin = altin > 0 || (this.artiAltin && this.artiN !== n); this.artiV = 1; }

  guncelle(d) {
    const { G } = this, D = G.D, S = G.saha; this.t += d;
    this.artiT = (this.artiT || 0) - d; this.artiV = Math.max(0, (this.artiV || 0) - d * 7); const as = this.e.arti.style, ao = G.kip === 'oyun' ? Math.max(0, Math.min(1, this.artiT * 4)) : 0; if (this._ao !== ao) as.opacity = this._ao = ao; if (ao) as.transform = `scale(${1 + 0.28 * this.artiV + Math.min(0.5, Math.log10(1 + this.artiN) * 0.09)})`;
    const f = D.para - this.gosterPara; this.gosterPara = Math.abs(f) < 1 ? D.para : this.gosterPara + f * Math.min(1, d * 9); this.yaz('para', E.para(this.gosterPara));
    this.yaz('yuzde', E.yuzdeKisa(S.oran)); const boy = G.torbaBoy(), dolu = D.torba >= boy && !G.gorev.torbasiz; this.yaz('say', t('{} tutam', E.tamSayi(S.kesilen))); const sz = [G.gun(), G.ayar.takim, E.Z.id].join(); if (this._sz !== sz) { this._sz = sz; this.e.gun.innerHTML = this.kimlik(); }
    this.yaz('alet-ad', dolu ? t('Torba dolu, sat!') : E.ALETLER[D.alet].ad); this.yaz('torba-say', `${E.sayi(D.torba)} / ${E.sayi(Math.max(boy, D.torba))}`); this.olcek('torba-dolu', Math.min(1, D.torba / Math.max(boy, D.torba))); this.e.torba.classList.toggle('dolu', dolu);
    const r = G.ritim; const ry = [r > 1.03 && t('Ritim ×{}', E.ond(r)), G.gece.icinde && t('Işık ×{}', E.ond(ISIK_PAY, 1))].filter(Boolean).join(' · '); this.e.ritim.style.opacity = ry ? 1 : 0; if (ry) this.yaz('ritim', ry);
    const h = hedefler(D)[D.hedef]; if (h) { const [a, b, ikili] = h.say(D, S); this.yaz('hedef-ad', h.ad); this.olcek('hedef-dolu', Math.min(1, a / b)); this.yaz('hedef-say', ikili === 1 ? t('Ödül {}', E.para(G.hedefOdul(h))) : ikili ? E.yuzde(a / b) : `${E.sayi(Math.min(a, b))} / ${E.sayi(b)}`); this.e.hedef.style.display = ''; } else this.e.hedef.style.display = 'none';
    const gk = G.gorev.kart(), ge = this.e.gorev; if (ge.hidden !== !gk) ge.hidden = !gk; if (gk) { this.yaz('gorev-ad', gk.ad); this.olcek('gorev-dolu', Math.min(1, gk.oran)); this.yaz('gorev-say', gk.say); }
    this.et = (this.et || 0) - d; if (this.et <= 0) { this.et = 0.08; const q = G.kip === 'oyun' ? G.etkiBul() : null, b = this.e.etki; if (b.hidden !== !q) b.hidden = !q; if (q && this._et !== q.ad) b.lastChild.textContent = this._et = q.ad; }
    // yön oku: torba doluysa alım makinesi, son yüzdelerde en yakın çim
    const y = G.yonHedef(); this.e.ok.classList.toggle('acik', !!y); if (y) { const o = G.oyuncu, a = Math.atan2(y.x - o.x, -(y.z - o.z)) + o.yon; this.e.ok.firstChild.style.transform = `rotate(${a}rad)`; const m = `${y.ad} · ${Math.round(Math.hypot(y.x - o.x, y.z - o.z))} m`; if (this._ok !== m) this.e.ok.lastChild.textContent = this._ok = m; }
    if (G.ayar.kare) { this.ks = (this.ks || 0) + 1; const n = performance.now(); if (n - (this.kt || 0) > 500) { const ss = this.ks * 1000 / (n - (this.kt || 0)), hc = G.goruntuH?.tS && G.fx ? G.goruntuH.tS : G.r.domElement; this.yaz('kare', Math.round(ss) + ' FPS' + (G.ayar.kare === 'ayrinti' ? ` · ${E.ond(1000 / Math.max(1, ss), 1)} ms${G.kartMs ? ` · GPU ${E.ond(G.kartMs, 1)} ms` : ''} · ${hc.width}×${hc.height}` : '')); this.ks = 0; this.kt = n; } } const kg = !G.ayar.kare; if (this.e.kare.hidden !== kg) this.e.kare.hidden = kg;
    if (this.t > 0.35) { this.t = 0; this.harita(); $('#ust-sag [data-is=dukkan]').classList.toggle('isik', D.sahip + 1 < E.ALETLER.length && D.para >= E.aletFiyat(D, D.sahip + 1)); if (G.kip === 'panel') this.panelHafif(); }
  }
  harita() {
    const { G } = this, S = G.saha, c = this.hc, MX = 256, MZ = 160; if (this.kc.width !== K2X || !this.him) { this.kc.width = K2X; this.kc.height = K2Z; this.him = this.kc.getContext('2d').createImageData(K2X, K2Z); } const p = this.him.data;
    for (let i = 0; i < S.n2.length; i++) { const u = S.m2[i] / (81 * KAT), q = i * 4, iz = u > 0 && S.oran > 0.97; p[q] = iz ? 255 : 96 + (38 - 96) * u; p[q + 1] = iz ? 150 : 176 + (66 - 176) * u; p[q + 2] = iz ? 40 : 74 + (32 - 74) * u; p[q + 3] = 255; }
    this.kc.getContext('2d').putImageData(this.him, 0, 0); c.drawImage(this.kc, 0, 0, MX, MZ); const X = x => (x + EN_M / 2) / EN_M * MX, Z = z => (z + BOY / 2) / BOY * MZ;
    c.strokeStyle = '#ffffff70'; c.lineWidth = 1.2; c.strokeRect(X(-52.5), Z(-34), X(52.5) - X(-52.5), Z(34) - Z(-34)); c.beginPath(); c.moveTo(X(0), Z(-34)); c.lineTo(X(0), Z(34)); c.moveTo(X(9.15), Z(0)); c.arc(X(0), Z(0), 20.3, 0, 7); c.stroke(); for (const s of [-1, 1]) c.strokeRect(s < 0 ? X(-52.5) : X(36), Z(-20.16), X(52.5) - X(36), Z(20.16) - Z(-20.16));
    this.bolgeCiz(c, X, Z, 2.4); const M = G.gece; if (M.is.var) { c.beginPath(); c.arc(X(M.is.x), Z(M.is.z), ISIK_R / EN_M * MX, 0, 7); c.fillStyle = '#fff3c455'; c.fill(); c.strokeStyle = '#fff3c4'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#f6c945'; for (let i = 0; i < G.makineSay(); i++) { const [x, z] = MAKINELER[i]; c.fillRect(Math.max(1, Math.min(MX - 9, X(x) - 4)), Math.max(1, Math.min(MZ - 9, Z(z) - 4)), 8, 8); }
    const dg = G.gorev.desen; if (dg) { const w = Math.max(9, dg.e / EN_M * MX); c.strokeStyle = '#ff8a3c'; c.lineWidth = 2.5; c.strokeRect(X(dg.x) - w / 2, Z(dg.z) - w / 2, w, w); } c.fillStyle = '#ff8a3c'; for (const y of G.gorev.yuva) if (!y.duz) { c.beginPath(); c.arc(X(y.x), Z(y.z), 4, 0, 7); c.fill(); }
    for (const y of G.yardim.l) { const k = y.Y.id === 'kaz' ? 3 : 4; c.fillStyle = { robot: '#ffb27a', keci: '#d08a4a' }[y.Y.id] || '#fff'; c.fillRect(X(y.x) - k / 2, Z(y.z) - k / 2, k, k); }
    const o = G.oyuncu; c.save(); c.translate(Math.max(5, Math.min(MX - 5, X(o.x))), Math.max(5, Math.min(MZ - 5, Z(o.z)))); c.rotate(-(G.alet.makine ? o.govde : o.yon)); c.beginPath(); c.moveTo(0, -9); c.lineTo(6.5, 7); c.lineTo(0, 3.5); c.lineTo(-6.5, 7); c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = '#c8232c'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore();
  }

  /** Hedef bir bölgeyse sınırı haritada sarı çizilir */
  bolgeCiz(c, X, Z, en) {
    const b = this.G.hedefBolge(); if (b < 0) return; const { x, z, cezaX: cx, cezaZ: cz, yuvarlak: r } = SAHA, yol = l => { l.forEach(([p, q], i) => c[i ? 'lineTo' : 'moveTo'](X(p), Z(q))); c.closePath(); }; c.beginPath(); if (b === 0) c.arc(X(0), Z(0), X(r) - X(0), 0, 7);
    else if (b < 3) { const s = b === 1 ? -1 : 1; yol([[s * x, -cz], [s * (x - cx), -cz], [s * (x - cx), cz], [s * x, cz]]); } else if (b < 7) { const s = b % 2 ? -1 : 1, k = b < 5 ? -1 : 1; yol([[0, k * z], [s * x, k * z], [s * x, k * cz], [s * (x - cx), k * cz], [s * (x - cx), 0], [s * r, 0], ...[1, 2, 3, 4, 5].map(i => [s * r * Math.cos(i * 0.31416), k * r * Math.sin(i * 0.31416)])]); }
    else { yol([[-x, -z], [x, -z], [x, z], [-x, z]]); const k = en / 2; c.rect(k, k, c.canvas.width - en, c.canvas.height - en); } c.strokeStyle = '#ffd23c'; c.lineWidth = en; c.lineJoin = 'round'; c.stroke();
  }

  // ---- Dükkân ve defter
  kimlik() { const { G } = this; return `${arma(G.ayar.takim)}<div><strong>${t('{}. gün', G.gun())}</strong><small>${E.Z.ad}</small></div>`; }
  fiyat(is, no, m, para) { return m === Infinity ? `<button class="fiyat" disabled>${t('En üst')}</button>` : `<button type="button" class="fiyat${para < m ? ' pahali' : ''}" data-is="${is}" data-no="${no}" data-m="${m}">${is === 'kupa' ? this.kupaYaz(m) : E.para(m)}</button>`; }
  kupaYaz(n) { return n === 1 ? t('1 kupa') : t('{} kupa', n); }
  /** Şimdiki değer, alınca olacağı değer ve basamak çizgileri */
  fark(y, l, n = y.enCok) { return `<div class="deger"><s>${y.yaz(y.deger(l))}</s>${l < n ? `${simge('sag')}<b>${y.yaz(y.deger(l + 1))}</b>` : ''}</div><div class="pip">${n > 20 ? `<i><u style="transform:scaleX(${(l / n).toFixed(3)})"></u></i>` : Array.from({ length: n }, (_, i) => `<i${i < l ? ' class="var"' : ''}></i>`).join('')}</div>`; }
  yukKart(y, kat = 1) { const D = this.G.D, l = E.seviye(D, y.id), m = E.maliyet(D, y.id); return `<div class="kart">${['koyun', 'keci', 'kaz', 'robot', 'kurye'].includes(y.id) ? `<img class="im" src="${resim(this.G, y.id === 'kurye' ? 'dron' : y.id, kat)}" alt="">` : `<div class="im">${simge(y.id)}</div>`}<div><h3>${y.ad}</h3><p>${y.not}</p>${this.fark(y, l, E.enCok(D, y))}</div>${this.fiyat('yuk', y.id, m, D.para)}</div>`; }
  panelHafif() { const D = this.G.D; this.yaz('cuzdan', this.sekme === 'kupa' ? this.kupaYaz(D.kupa) : E.para(D.para)); for (const b of this.e.icerik.querySelectorAll('.fiyat[data-m]')) b.classList.toggle('pahali', +b.dataset.m > (b.dataset.is === 'kupa' ? D.kupa : D.para)); this.sekmeYaz(); }
  /** Kupalar sayfası yalnız sezonlu eski kayıtlarda, harcanacak ya da harcanmış kupa varsa çıkar */
  kupaVar() { const D = this.G.D; return D.kupa || Object.values(D.kupaYuk).some(n => n); }
  sekmeYaz() {
    const a = this.G.alinabilir(), n = { alet: a.alet, yuk: a.yuk, yard: a.yard, stad: a.yapi, kupa: a.kupa }, d = i => `<button type="button" data-is="sekme" data-no="${i}" class="egik${i === this.sekme ? ' secili' : ''}"><span>${t(SAYFA[i])}</span>${n[i] ? `<em>${n[i]}</em>` : ''}</button>`;
    const kim = [this.G.gun(), this.G.ayar.takim, E.Z.id].join(), h = `${['alet', 'yuk', 'yard', 'stad'].map(d).join('')}<i class="ara"></i>${['saha', 'esya', 'basari', ...(this.kupaVar() ? ['kupa'] : [])].map(d).join('')}`; if (this._ki !== kim) { this._ki = kim; this.e.kimlik.innerHTML = this.kimlik(); } if (this._s !== h) { this._s = h; const o = document.activeElement?.closest?.('#sekmeler') ? document.activeElement.dataset.no : null; this.e.sekmeler.innerHTML = h; if (o) this.e.sekmeler.querySelector(`[data-no="${o}"]`)?.focus(); if (this._ss !== this.sekme) { this._ss = this.sekme; this.e.sekmeler.querySelector('.secili')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
    this.sekmeTasma();
  }
  /** Dar ekranda sekmelerin sağda ya da solda devamı varsa o kenar solar */
  sekmeTasma() { const s = this.e.sekmeler, yan = s.scrollWidth > s.clientWidth + 2; s.classList.toggle('sagda', yan && s.scrollLeft + s.clientWidth < s.scrollWidth - 4); s.classList.toggle('solda', yan && s.scrollLeft > 4); }
  /** Alet sayfası: solda raf, sağda seçilenin büyük resmi ve elindekiyle karşılaştırması */
  aletSayfa() {
    const { G } = this, D = G.D, n = Math.min(this.bakilan ?? D.sahip + 1, D.sahip + 2, E.ALETLER.length - 1), a = E.ALETLER[n], acik = i => i <= D.sahip + 1, hiz = i => tutamHizi({ ...D, alet: i }) * 60, boy = i => E.torbaBoy({ ...D, alet: i }), var_ = n <= D.sahip, ayni = n === D.alet;
    const raf = E.ALETLER.map((q, i) => `<button type="button" data-is="bakAlet" data-no="${i}" class="egik${i === n ? ' secili' : ''}${i === D.alet ? ' elde' : ''}${i > D.sahip ? ' uzak' : ''}"${i > D.sahip + 2 ? ` disabled aria-label="${t('Kilitli')}"` : ''}><i>${i + 1}</i><b>${i <= D.sahip + 2 ? q.ad : '?'}</b><small>${i === D.alet ? t('Elinde') : i <= D.sahip ? simge('tik') : i <= D.sahip + 2 ? E.para(E.aletFiyat(D, i)) : simge('kilit')}</small></button>`).join('');
    const olc = (ad, v, o) => { const m = Math.max(v, o); return `<div class="olc">${ayni ? '' : `<s>${E.sayi(o)}</s>`}<span>${ad}</span><b>${E.sayi(v)}</b>${ayni ? '' : `<i class="cift"><u style="transform:scaleX(${(o / m).toFixed(3)})"></u><u style="transform:scaleX(${(v / m).toFixed(3)})"></u></i>`}</div>`; };
    return `<div class="aletler"><div class="raf">${raf}</div><div class="kart vitrin-buyuk"><div class="yazi"><h3>${a.ad}</h3><p>${acik(n) ? a.not : t('Önce {} alman gerek.', kucuk(E.ALETLER[n - 1].ad))}</p></div><div class="sahne">${acik(n) ? `<img src="${resim(G, a.id, 2)}" alt="">` : simge('kilit')}</div><div class="kunye">${acik(n) ? `<div class="olcler${ayni ? ' tek' : ''}">${ayni ? '' : `<div class="kim"><s>${t('Elindeki')}: ${E.ALETLER[D.alet].ad}</s><b>${a.ad}</b></div>`}${olc(t('Dakikada biçtiği'), hiz(n), hiz(D.alet))}${olc(t('Torba'), boy(n), boy(D.alet))}${var_ ? `<div class="olc usta"><span>${t('Ustalık {} / {}', E.ustalik(D, n), E.USTA_ESIK.length)}</span><b>${t('+%{} hız', Math.round(E.ustalik(D, n) * E.USTA_PAY * 100))}</b>${this.ustaPip(D, n)}</div>` : ''}</div>` : '<div></div>'}${var_ ? ayni ? `<button class="fiyat" disabled>${t('Elinde')}</button>` : `<button type="button" class="fiyat sec" data-is="alet" data-no="${n}">${t('Eline al')}</button>` : n === D.sahip + 1 ? this.fiyat('alet', n, E.aletFiyat(D, n), D.para) : `<button class="fiyat" disabled>${E.para(E.aletFiyat(D, n))}</button>`}</div></div></div>`;
  }
  /** Beş basamak; içinde bulunulan basamak dolduğu kadar dolu */
  ustaPip(D, n) { const s = D.usta?.[n] || 0; return `<div class="pip">${E.USTA_ESIK.map((e, i) => { const a = i ? E.USTA_ESIK[i - 1] : 0; return `<i><u style="transform:scaleX(${Math.max(0, Math.min(1, (s - a) / (e - a))).toFixed(3)})"></u></i>`; }).join('')}</div>`; }
  /** Saha sayfasının büyük haritası: kesilen yerler, çizgiler, her bölgenin yüzdesi, alım makineleri ve oyuncu */
  buyukHarita() {
    const { G } = this, S = G.saha, q = $('#buyuk-harita'); if (!q) return; this.harita(); const c = q.getContext('2d'), W = q.width, H2 = q.height, k = W / EN_M, X = x => (x + EN_M / 2) * k, Z = z => (z + BOY / 2) * k; c.imageSmoothingQuality = 'high'; c.drawImage(this.kc, 0, 0, W, H2);
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; const kut = (a, b, d, e) => c.strokeRect(X(a), Z(b), (d - a) * k, (e - b) * k); kut(-52.5, -34, 52.5, 34); c.beginPath(); c.moveTo(X(0), Z(-34)); c.lineTo(X(0), Z(34)); c.moveTo(X(9.15), Z(0)); c.arc(X(0), Z(0), 9.15 * k, 0, 7); c.stroke(); for (const s of [-1, 1]) { kut(Math.min(s * 36, s * 52.5), -20.16, Math.max(s * 36, s * 52.5), 20.16); kut(Math.min(s * 47, s * 52.5), -9.16, Math.max(s * 47, s * 52.5), 9.16); }
    this.bolgeCiz(c, X, Z, 6); c.fillStyle = '#f6c945'; for (let i = 0; i < G.makineSay(); i++) { const [x, z] = MAKINELER[i]; c.fillRect(Math.max(3, Math.min(W - 21, X(x) - 9)), Math.max(3, Math.min(H2 - 21, Z(z) - 9)), 18, 18); }
    const o = G.oyuncu; c.save(); c.translate(Math.max(14, Math.min(W - 14, X(o.x))), Math.max(14, Math.min(H2 - 14, Z(o.z)))); c.rotate(-(G.alet.makine ? o.govde : o.yon)); c.scale(1.9, 1.9); c.beginPath(); c.moveTo(0, -9); c.lineTo(6.5, 7); c.lineTo(0, 3.5); c.lineTo(-6.5, 7); c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = '#c8232c'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore();
    c.font = '800 44px "Yayin Skor", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.lineJoin = 'round'; [[0, 0], [-41.5, 0], [41.5, 0], [-25, -24], [25, -24], [-25, 24], [25, 24]].forEach(([x, z], b) => { const oran = 1 - S.bolgeKalan[b] / S.bolgeTop[b], m = (EN ? '{}%' : '%{}').replace('{}', Math.floor(oran * 100)); c.strokeStyle = '#0c110fd0'; c.strokeText(m, X(x), Z(z)); c.fillStyle = oran >= 1 ? '#ffc21a' : '#fff'; c.fillText(m, X(x), Z(z)); });
  }
  panel(bas) {
    const { G } = this, D = G.D, S = G.saha, i = this.e.icerik; let h = ''; if (this.sekme === 'kupa' && !this.kupaVar()) this.sekme = 'alet'; if (bas) this.bakilan = undefined; this.yaz('panel-ad', t(SAYFA[this.sekme]));
    if (this.sekme === 'alet') h = this.aletSayfa();
    else if (this.sekme === 'yuk') h = '<div class="liste">' + E.YUKSELTMELER.map(y => this.yukKart(y)).join('') + '</div>';
    else if (this.sekme === 'yard') h = `<p>${t('Sen başka işle uğraşırken de, oyun kapalıyken de çim biçerler. Kestiklerinin %60\'ı kasana girer.')}</p><div class="uclu besli">` + E.YARDIMCILAR.map(y => this.yukKart(y, 2)).join('') + '</div>';
    else if (this.sekme === 'stad') h = `<p>${t('Stadyum yıllardır boya görmemiş. Yenilediğin her yer satışlarını kalıcı olarak %{} artırır.', E.YAPI_PAY * 100)}</p><div class="vitrin">` + E.YAPILAR.map(y => { const v = D.yapi.includes(y.id); return `<div class="kart${v ? ' yapildi' : ''}"><img src="${yapiResim(G, y.id)}" alt=""><div><h3>${y.ad}</h3><p>${G.yapilacak?.includes(y.id) ? t('Dükkândan çıkınca gözünün önünde yenilenecek') : y.not}</p>${v ? `<button class="fiyat" disabled>${t('Yenilendi')}</button>` : this.fiyat('yapi', y.id, y.fiyat, D.para)}</div></div>`; }).join('') + '</div>';
    else if (this.sekme === 'saha') h = (D.gorev ? `<h2>${t('Kulübün siparişi')}</h2><div class="kart siparis"><div class="im">${simge('gorev')}</div><div><h3>${DESENLER[D.gorev.tur].ad}</h3><p>${t('İplerin içindeki çimi, okların baktığı yöne dönerek kes. Yönlerin yarısından çoğu tutarsa ödülün bir kısmını, onda dokuzu tutarsa tamamını ({}) alırsın.', E.para(D.gorev.odul))}</p></div><button type="button" class="fiyat sec" data-is="gorevBirak">${t('Vazgeç')}</button></div>` : '') + this.tamamYaz() + `<h2>${t('Bölgeler')}</h2><p>${t('Bir bölgeyi bitirince para ödülü alırsın ve bütün satışların kalıcı olarak %10 artar.')}</p><div class="saha-ust"><canvas id="buyuk-harita" width="1152" height="720"></canvas><div>` + BOLGELER.map((b, n) => { const o = 1 - S.bolgeKalan[n] / S.bolgeTop[n]; return `<div class="bolge${o >= 1 ? ' tam' : ''}"><span>${b}</span><span class="cizgi"><i style="transform:scaleX(${o})"></i></span><span>${o >= 1 ? simge('tik') : E.yuzdeKisa(o)}</span></div>`; }).join('') + `</div></div><div class="sayilar">${[[E.sayi(D.ist.kesilen), 'kesilen tutam'], [E.para(D.ist.kazanc), 'toplam kazanç'], [E.sayi(D.ist.altin), 'altın tutam'], [E.sayi(D.ist.gol || 0), 'atılan gol'], [E.sayi(D.gorevler.n), 'biten saha görevi'], [sureYaz(D.ist.sure), 'oynama süresi']].map(([v, a]) => `<div><b>${v}</b>${t(a)}</div>`).join('')}</div>`;
    else if (this.sekme === 'esya') h = `<p>${t('Uzun çimin altında {} kayıp eşya var. Üstündeki çimi kesince parlar, yanına gidince alırsın. Her yeni eşya satışlarını kalıcı olarak %2 artırır.', ESYALAR.length)}</p>${this.sayac(D.esya.length, ESYALAR.length)}<div class="esyalar">` + ESYALAR.map((e, n) => D.esya.includes(n) ? `<div class="esya"><img src="${resim(G, 'esya' + n)}" alt=""><div><b>${e.ad}</b>${e.not}</div></div>` : `<div class="esya yok"><img src="${resim(G, 'esya' + n)}" alt="${t('Henüz bulunmadı')}"></div>`).join('') + '</div>';
    else if (this.sekme === 'basari') { const B = G.basarim.var; h = this.sayac(B.size, BASARIMLAR.length) + `<div class="liste basarimlar">` + BASARIMLAR.map(b => `<div class="kart${B.has(b.id) ? ' yapildi' : ' yok'}"><div class="im">${simge(b.simge)}</div><div><h3>${b.ad}</h3><p>${b.not}</p>${(q => q ? `<div class="ilerle"><span class="cizgi"><i style="transform:scaleX(${Math.min(1, q[0] / q[1])})"></i></span>${E.tamSayi(Math.min(q[0], q[1]))} / ${E.tamSayi(q[1])}</div>` : '')(!B.has(b.id) && b.say?.(D, S))}</div></div>`).join('') + '</div>'; }
    else h = `<h2>${t('Kupayla alınanlar')}</h2><p>${t('Eski sezonlarından kalan kupaları burada harcayabilirsin. Aldıkların kalıcıdır.')}</p><div class="liste">` + E.KUPALAR.map(k => { const l = D.kupaYuk[k.id] || 0; return `<div class="kart"><div class="im">${simge(k.id)}</div><div><h3>${k.ad}</h3><p>${k.not}</p>${this.fark(k, l)}</div>${this.fiyat('kupa', k.id, E.kupaMaliyet(D, k.id), D.kupa)}</div>`; }).join('') + '</div>';
    const odak = G.kol?.tut(), y = i.scrollTop, ra = i.querySelector('.raf')?.scrollTop; i.innerHTML = h; this.buyukHarita(); i.scrollTop = bas ? 0 : y; { const r = i.querySelector('.raf'); if (r) { if (ra !== undefined && !bas) r.scrollTop = ra; else r.querySelector('.secili')?.scrollIntoView({ block: 'nearest' }); } } this.panelHafif(); if (bas) { const s = this.e.sekmeler, q = s.querySelector('.secili'), a = s.getBoundingClientRect(), b = q.getBoundingClientRect(); s.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } if (odak || G.kol?.var) G.kol.ilk();
  }

  /** Kaçta kaçı tamam: sayı ve çubuk */
  sayac(a, b) { return `<div class="basari-ust"><b>${a} / ${b}</b><span class="cizgi"><i style="transform:scaleX(${a / b})"></i></span></div>`; }

  // ---- Ayarlar
  /** Seçmeli ayarlar: [ad, değerler, şimdiki, uygula] */
  secmeli() {
    const { G } = this, a = G.ayar, ac = [[false, t('Kapalı')], [true, t('Açık')]], yz = n => (EN ? `${Math.round(n * 100)}%` : `%${Math.round(n * 100)}`), don = (k, v) => { a[k] = v; }, oto = ['oto', t('Otomatik')], gr = k => v => { don(k, v); G.goruntu(); }, sv = k => v => { don(k, v); G.ses.ac(); G.sesAyar(); };
    return {
      dil: ['Dil / Language', [['tr', 'Türkçe'], ['en', 'English']], DIL, v => { a.dil = v; G.ayarYaz(); if (G.basladi) { G.yaz(); try { sessionStorage.setItem(DIL_DONUS, '1'); } catch { /* başlık ekranına döner */ } } G.kapali = true; location.reload(); }],
      takim: ['Takım', TAKIMLAR.map((q, i) => [i, q.ad]), a.takim, v => { this.takimSec(v); this.takimYaz(); }],
      kesAc: ['Basılı tutmadan kes', ac, !!a.kesAc, v => { don('kesAc', v); G.girdi.birak(); }], sallanma: ['Yürürken kamera sallansın', ac, a.sallanma !== false, v => don('sallanma', v)],
      aracKam: ['Araç kamerası', [['dis', t('Dışarıdan')], ['ic', t('Sürücü gözünden')]], a.aracKam || 'dis', v => don('aracKam', v)],
      arayuz: ['Gösterge boyu', kadar(0.8, 1.4, 0.1).map(n => [n, yz(n)]), a.arayuz, v => { don('arayuz', v); this.boyla(); }],
      gor: ['Görüntü kalitesi', [['oto', t('Otomatik') + (G.tel || a.gor !== 'oto' ? '' : ` (${t(['Ultra', 'Yüksek', 'Yüksek', 'Orta', 'Orta', 'Düşük', 'Düşük'][G.kademe])})`)], ['0', 'Ultra'], ['1', t('Yüksek')], ['3', t('Orta')], ['5', t('Düşük')]], a.gor, v => { don('gor', v); if (v === 'oto') G.otoSec(); G.goruntu(); }],
      olcek: ['Akıllı ölçekleme', [['oto', t('Otomatik')], ['tam', t('Kapalı')], ['kalite', t('Kalite')], ['denge', t('Dengeli')], ['hiz', t('Performans')]], a.olcek || 'oto', v => { don('olcek', v); G.goruntu(); }],
      fov: ['Görüş açısı', kadar(60, 100, 4).map(n => [n, n + '°']), a.fov, v => don('fov', v)], sinir: ['Kare sınırı', [[0, t('Sınırsız')], ...[30, 60, 90, 120, 144, 165, 240].map(n => [n, '' + n])], a.sinir || 0, v => { don('sinir', v); G._sinirli = false; G._ks = []; }, { ac: G.hz ? t('Dizüstünde ısınmayı azaltır. Ekranın saniyede en çok {} kare gösterir.', G.hz) : t('Dizüstünde ısınmayı azaltır.') }], kare: ['Kare sayacı', [...ac, ['ayrinti', t('Ayrıntılı')]], a.kare || false, v => don('kare', v)],
      pencere: ['Pencere', [[true, t('Tam ekran')], [false, t('Pencerede')]], tamMi(), () => this.tamEkran()],
      cimS: ['Çim sıklığı', [oto, ['az', t('Az')], ['orta', t('Orta')], ['sik', t('Sık')], ['ultra', 'Ultra']], a.cimS || 'oto', gr('cimS')], golge: ['Gölgeler', [oto, ['dusuk', t('Düşük')], ['orta', t('Orta')], ['yuksek', t('Yüksek')]], a.golge || 'oto', gr('golge')],
      ao: ['Ortam gölgesi', ac, a.ao !== false, gr('ao'), { yok: G.fx < 2 }], parlama: ['Işık parlaması', ac, a.parlama !== false, gr('parlama'), { yok: !G.fx }],
      parlak: ['Parlaklık', kadar(0.7, 1.4, 0.1).map(n => [n, yz(n)]), a.parlak ?? 1, gr('parlak')], canli: ['Renk canlılığı', kadar(0.6, 1.4, 0.1).map(n => [n, yz(n)]), a.canli ?? 1, gr('canli'), { yok: !G.fx }], kesk: ['Keskinlik', kadar(0, 1.5, 0.25).map(n => [n, yz(n)]), a.kesk ?? 1, gr('kesk'), { yok: !G.fx }],
      nisanR: ['Kesim işareti', [['sari', t('Sarı')], ['beyaz', t('Beyaz')], ['mavi', t('Mavi')], ['pembe', t('Pembe')]], a.nisanR || 'sari', gr('nisanR')],
      kesimTur: ['Kesme sesi', [['dogal', t('Doğal')], ['yumusak', t('Yumuşak')], ['citir', t('Çıtır')], ['tok', t('Tok')], ['eski', t('Eski')]], a.kesimTur || 'dogal', sv('kesimTur')], kesimKis: ['Uzun kesimde sesi kıs', ac, a.kesimKis !== false, sv('kesimKis')], muzikHep: ['Kesintisiz müzik', ac, !!a.muzikHep, sv('muzikHep')], sesGece: ['Gece modu', ac, !!a.sesGece, sv('sesGece')], mono: ['Tek kanal ses', ac, !!a.mono, sv('mono')], arkaSus: ['Arka planda sustur', ac, !!a.arkaSus, v => don('arkaSus', v)],
      kosAc: ['Basılı tutmadan koş', ac, !!a.kosAc, v => { don('kosAc', v); G.girdi.birak(); }], ipucu: ['İpuçları', ac, a.ipucu !== false, v => don('ipucu', v)],
      ters: ['Dikey bakışı ters çevir', ac, !!a.ters, v => don('ters', v)], titre: ['Oyun kolu titreşimi', ac, a.titre !== false, v => { don('titre', v); G.kol.titre(0.6, 150); }],
    };
  }
  /** Tam ekran: masaüstünde pencereyi kabuk büyütür */
  tamEkran() { if (window.MASA?.tamEkran) return window.MASA.tamEkran(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
  ayarla(ad, yon) { const s = this.secmeli()[ad]; if (!s || s[4]?.yok) return; const l = s[1], i = l.findIndex(([v]) => String(v) === String(s[2])); s[3](l[(Math.max(0, i) + yon + l.length) % l.length][0]); this.G.ayarYaz(); this.G.ses.tik(); this.menu(); }
  kaydirac(e) { const { G } = this, a = G.ayar, k = e.id.slice(2), v = +e.value; a[k] = v; if (SESLI.includes(k)) { G.ses.ac(); G.sesAyar(); if (k !== 'muzik' && performance.now() - (this._ts || 0) > 170) { this._ts = performance.now(); G.ses.ornek(k, E.ALETLER[G.D.alet].id); } } else if (k === 'duyar') G.girdi.duyar = v; e.nextElementSibling.textContent = this.kYaz(k, v); G.ayarYaz(); }
  kYaz(k, v) { return SESLI.includes(k) ? (EN ? `${Math.round(v * 100)}%` : `%${Math.round(v * 100)}`) : '×' + E.ond(v, 1); }
  tusAta(is, b) { const { G } = this; b.classList.add('bekler'); b.lastElementChild.textContent = t('Bir tuşa bas'); G.girdi.bekleyen = kod => { if (kod !== 'Escape') G.girdi.ata(is, kod === 'Backspace' && is === 'kes' ? '' : kod); G.ses.tik(); this.menu(); this.tusYaz(); }; }
  menu() {
    const { G } = this, odak = G.kol?.tut(), a = G.ayar, S = this.secmeli(), sec = ad => { const [y, l, v, , ek] = S[ad], ck = ek?.ac || (ACIKLA[ad] && t(ACIKLA[ad])); return `<div class="satir2${ek?.yok ? ' yok' : ''}" data-ayar="${ad}" tabindex="0" role="group" aria-label="${t(y)}"><span>${t(y)}${ck ? `<small>${ck}</small>` : ''}</span><span class="secim"><button type="button" tabindex="-1" data-is="ayarla" data-no="-1" aria-label="${t('Önceki')}">${simge('sol')}</button><b>${ek?.yok ? t('Bu kalitede yok') : (l.find(([q]) => String(q) === String(v)) || l[0])[1]}</b><button type="button" tabindex="-1" data-is="ayarla" data-no="1" aria-label="${t('Sonraki')}">${simge('sag')}</button></span></div>`; };
    const kay = (id, ad, ust, alt = 0, adim = 0.05) => `<label class="satir2"><span>${t(ad)}${ACIKLA[id] ? `<small>${t(ACIKLA[id])}</small>` : ''}</span><span class="kay"><input type="range" id="a-${id}" min="${alt}" max="${ust}" step="${adim}" value="${a[id]}"><b>${this.kYaz(id, a[id])}</b></span></label>`;
    const sifirla = k => `<div class="dugmeler"><button type="button" class="sade" data-is="ayarSifirla" data-no="${k}">${t('Varsayılana dön')}</button></div>`;
    const sayfa = {
      oyun: () => sec('dil') + sec('takim') + (G.basladi ? `<div class="satir2"><span>${t('Karakter')}<small>${t('Yüzünü, saçını ve giysilerini değiştir.')}</small></span><span class="dugmeler"><button type="button" class="sade" data-is="kisiAc">${t('Değiştir')}</button></span></div>` : '') + sec('kesAc') + sec('kosAc') + sec('aracKam') + sec('sallanma') + sec('arayuz') + sec('ipucu'), ses: () => `<h3>${t('Düzey')}</h3>` + kay('ses', 'Ana ses', 1) + kay('muzik', 'Müzik', 1) + kay('kesim', 'Çim kesme', 1) + kay('motor', 'Motorlar', 1) + kay('adim', 'Adımlar', 1) + kay('ortam', 'Ortam', 1) + kay('efekt', 'Efektler', 1) + kay('bildirim', 'Bildirimler', 1) + `<h3>${t('Dinleme')}</h3>` + sec('kesimTur') + sec('kesimKis') + sec('muzikHep') + sec('sesGece') + sec('mono') + sec('arkaSus') + sifirla('ses'),
      goruntu: () => `<h3>${t('Kalite')}</h3>` + sec('gor') + (G.goruntuH ? sec('olcek') : '') + sec('cimS') + (G.tel ? '' : sec('golge')) + (G.goruntuH ? sec('ao') + sec('parlama') : '') + `<h3>${t('Ekran')}</h3>` + (window.MASA || document.fullscreenEnabled ? sec('pencere') : '') + sec('sinir') + sec('kare') + sec('fov') + `<h3>${t('Renk')}</h3>` + sec('parlak') + (G.goruntuH ? sec('canli') + sec('kesk') : '') + sec('nisanR') + (G.tumlesik?.() && !window.MASA ? `<p class="not">${t('Oyun şu an işlemcinin içindeki ekran kartını kullanıyor. Bilgisayarında ayrı ekran kartı varsa Windows Ayarlar, Sistem, Ekran, Grafik bölümünde tarayıcını “Yüksek performans” yap, sonra tarayıcıyı yeniden aç.')}</p>` : '') + sifirla('goruntu'),
      kontrol: () => kay('duyar', 'Fare hızı', 2.5, 0.3, 0.1) + kay('kolDuyar', 'Oyun kolu bakış hızı', 2.5, 0.3, 0.1) + sec('ters') + sec('titre') + `<div class="tuslar">${Object.keys(ISLER).map(i => `<button type="button" data-is="tusAta" data-no="${i}"><span>${t(ISLER[i][0])}</span><kbd>${kis(G.girdi.atanan(i))}</kbd></button>`).join('')}</div><div class="dugmeler tus-baslik"><button type="button" class="sade" data-is="tusSifirla">${t('Tuşları sıfırla')}</button></div><h3>${t('Oyun kolu')}</h3><div class="kollar">${[['L', 'Yürü'], ['R', 'Bak'], ['RT', 'Kes'], ['LT', 'Koş'], ['A', 'Otur, şut çek, sev'], ['Y', 'Dükkân'], ['LB RB', 'Alet değiştir'], ['R3', 'Araç kamerası'], ['≡', 'Menü']].map(([k, y]) => `<div>${t(y)}<kbd>${k}</kbd></div>`).join('')}</div>`,
      kayit: () => `<p class="not">${t(window.MASA ? 'Oyun kendiliğinden kaydedilir. Kaydın bir kopyasını dosya olarak alabilir ya da dosyadan geri yükleyebilirsin.' : 'Oyun kendiliğinden bu tarayıcıya kaydedilir. Başka bir cihazda sürdürmek için kaydı indir, orada yükle.')}</p><div class="dugmeler"><button type="button" class="sade" data-is="disari">${t('Kaydı indir')}</button><button type="button" class="sade" data-is="iceri">${t('Kayıt yükle')}</button><button type="button" class="tehlike" data-is="sil">${t('Baştan başla')}</button></div><input type="file" id="dosya" accept=".tutam,.txt" hidden>`,
    };
    const ky = this._ays === this.ayarS ? $('#ayar-ic')?.scrollTop || 0 : 0; this._ays = this.ayarS; /* ayar değişince sayfa başa sarmasın */
    this.e.menu.innerHTML = `<h2>${t(G.basladi ? 'Mola' : 'Ayarlar')}</h2><button type="button" class="ana egik" data-is="devam">${t(G.basladi ? 'Oyuna dön' : 'Geri')}</button><nav>${Object.keys(AYAR_SAYFA).map(k => `<button type="button" data-is="ayarSekme" data-no="${k}" class="egik${k === this.ayarS ? ' secili' : ''}">${t(AYAR_SAYFA[k])}</button>`).join('')}${G.basladi ? `<button type="button" class="alta" data-is="fotoAc">${t('Fotoğraf modu')}</button><button type="button" class="alta" data-is="anaMenu">${t('Ana menü')}</button>` : ''}${window.MASA && G.basladi ? `<button type="button" class="alta cik" data-is="cik">${t('Oyundan çık')}</button>` : ''}</nav><div id="ayar-ic">${sayfa[this.ayarS]()}</div>`;
    if (ky) $('#ayar-ic').scrollTop = ky; $('#dosya')?.addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; const m = await f.text(); e.target.value = ''; G.iceriAl(m); }); if (odak || G.kol?.var) G.kol.ilk();
  }

  /** Genel tamamlanma: iri yüzde ve beş parçası */
  tamamYaz() { const q = tamamlanma(this.G); return `<div class="genel"><div class="genel-say"><b>${E.yuzdeKisa(q.oran)}</b><span>${t('Tamamlandı')}</span></div><div>${q.l.map(a => `<div class="bolge${a.oran >= 1 ? ' tam' : ''}"><span>${a.ad}</span><span class="cizgi"><i style="transform:scaleX(${a.oran})"></i></span><span>${a.oran >= 1 ? simge('tik') : a.top > 1 ? `${a.var} / ${a.top}` : E.yuzdeKisa(a.oran)}</span></div>`).join('')}</div></div>`; }

  son() {
    const { G } = this, D = G.D, q = tamamlanma(G); this.e.son.className = 'ekran bitis'; this.e.son.innerHTML = `<header class="egik">${arma(G.ayar.takim)}<div><h2>${t('Saha hazır')}</h2><p>${t('{} tutamın sonuncusu da kesildi. Çizgiler bembeyaz, maç başlayabilir.', E.tamSayi(TUTAM))}</p></div></header><dl class="egik">${[['Tamamlandı', E.yuzdeKisa(q.oran)], ['Zorluk', E.Z.ad], ['Gün', G.gun()], ['Oynama süresi', sureYaz(D.ist.sure)], ['Toplam kazanç', E.para(D.ist.kazanc)], ['Kayıp eşya', `${D.esya.length} / ${ESYALAR.length}`]].map(([a, v]) => `<div><dt>${t(a)}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="dugmeler"><button type="button" class="ana" data-is="gez">${t('Sahada gez')}</button>${q.oran < 1 ? `<button type="button" class="sade" data-is="sahaAc">${t('Eksikleri gör')}</button>` : ''}<button type="button" class="sade" data-is="fotoAc">${t('Fotoğraf çek')}</button><button type="button" class="sade" data-is="anaMenu">${t('Ana menü')}</button></div>`;
  }
  baska() { this.e.son.className = 'ekran kucuk'; this.e.son.innerHTML = `<h2>${t('Oyun başka bir sekmede açıldı')}</h2><p>${t('İlerlemen karışmasın diye burası durdu.')}</p><div class="dugmeler"><button type="button" class="ana" data-is="burada">${t('Burada oyna')}</button></div>`; }
  /** Kapaktaki büyük düğme: dönen oyuncuda arması ve ilerlemesiyle devam, yeni oyuncuda kurulumu açar */
  takimYaz() { const { G } = this, yeni = document.body.classList.contains('yeni'); $('#basla').innerHTML = `<i>${yeni ? simge('alet') : arma(G.ayar.takim)}</i><span><b>${t(yeni ? 'Oyna' : 'Devam et')}</b><small>${yeni ? t('Takımını seç, sahaya çık') : [E.Z.ad, t('{}. gün', G.gun()), E.yuzdeKisa(G.saha.oran)].join(' · ')}</small></span>`; }
  baslik(varMi) { this.zor = 'orta'; document.body.classList.toggle('yeni', !varMi); document.body.dataset.adim = ''; this.G.vitrin?.kapat(); this.takimYaz(); }
}
