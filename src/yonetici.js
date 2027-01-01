// Yönetici sayfası: para, alet, saha, günün saati ve görev hileleri. Yalnız `node masaustu/paketle.mjs yonetici` paketine girer (vite.config.js, __YONETICI__);
// geliştirme sunucusunda adresin sonuna ?yonetici yazılır. Steam'e çıkan pakette bu dosyanın kodu yoktur. F8 ya da mola menüsündeki "Yönetici" açar.
import * as E from './ekonomi.js';
import { TUTAM } from './saha.js';
import { kayit } from './kayit.js';
import { GUN } from './stadyum.js';

const YEDEK = 'tutam-tutam:yonetici-yedek', BASARIM = 'tutam-tutam:basarim', ENCOK = 1e15;
const STIL = `.yon { padding: 14px 4px 18px; } .yon + .yon { border-top: 1px solid var(--cizik); } .yon h3 { font: 700 22px/1.2 var(--etiket); } .yon p { margin: 3px 0 0; font-size: 16.5px; line-height: 1.35; color: #cdd5cd; }
.yon div { display: flex; flex-wrap: wrap; gap: 9px 12px; margin-top: 12px; padding: 0 6px; } .yon button { --zem: #ffffff1c; min-height: 42px; padding: 0 17px; font: 700 18.5px/1 var(--etiket); white-space: nowrap; } .yon button:hover { --zem: #ffffff38; } .yon button.ana { --zem: var(--sari); color: var(--koyu); } .yon button.ana:hover { --zem: var(--sari2); } .yon button.secili { --zem: var(--kagit); color: var(--koyu); }
.yon input { width: 210px; height: 42px; padding: 0 12px; border: 0; background: #0007; box-shadow: inset 0 0 0 1px #ffffff55; color: #fff; font: 700 19px/1 var(--etiket); user-select: text; -webkit-user-select: text; } #yon-son { margin: 0 4px 6px; padding: 10px 14px; background: #ffffff14; font: 700 19px/1.3 var(--etiket); }`;

export function yoneticiKur(G) {
  let acik = false, son = ''; const stil = document.createElement('style'); stil.textContent = STIL; document.head.append(stil);
  const menu = document.getElementById('menu'), ciz0 = G.ui.menu.bind(G.ui), don0 = G.don;
  const yedekOku = () => { try { return JSON.parse(localStorage.getItem(YEDEK)); } catch { return null; } };
  /** Kayda ilk dokunuştan önce gerçek hâli saklanır. D.yonetici: hangi yedeğe bağlı olduğu */
  const yedekle = () => { const D = G.D; if (D.yonetici && yedekOku()?.an === D.yonetici) return true; const an = Date.now(); G.gorev.sakla(); try { localStorage.setItem(YEDEK, JSON.stringify({ an, metin: kayit.disari(D, G.saha), basarim: localStorage.getItem(BASARIM), ozet: `${E.para(D.para)}, ${E.yuzde(G.saha.oran)}` })); } catch { return false; } D.yonetici = an; return true; };
  const gorevSil = () => { const g = G.gorev; g.birak(); g.yuvaSil(); g.yarisSil(); g.sure = null; };
  const gorevAc = f => { G.don(); gorevSil(); if (!f(G.gorev)) G.ui.bildir('Bu görev şimdi açılamadı', 'Çevrende uygun yer olmalı.', false, 4); };

  const saatYap = n => { const i = G.D.ist; i.sezonSure = Math.floor(i.sezonSure / GUN) * GUN + n; G.canli._ht = 0; G.canli.hava(0); };

  const isler = {
    para(n) { G.D.para = Math.min(ENCOK, G.D.para + +n); son = `Kasaya ${E.para(+n)} girdi`; },
    paraYaz() { const n = +menu.querySelector('#yon-para').value.replace(/\D/g, ''); G.D.para = Math.min(ENCOK, n); son = `Kasa artık ${E.para(G.D.para)}`; },
    alet(i) { const D = G.D; D.alet = +i; D.sahip = Math.max(D.sahip, +i); son = `${E.ALETLER[i].ad} elinde`; },
    aletSil() { G.D.alet = G.D.sahip = 0; son = 'Yalnız tırnak makası kaldı'; },
    yuk(ad) { const D = G.D, L = ad === 'yard' ? E.YARDIMCILAR : E.YUKSELTMELER; for (const y of L) D.yuk[y.id] = E.enCok(D, y); son = ad === 'yard' ? 'Bütün hayvanlar ve robotlar geldi' : 'Bütün geliştirmeler en üstte'; },
    yukSil() { G.D.yuk = {}; son = 'Geliştirmeler ve yardımcılar sıfırlandı'; },
    yapi() { const D = G.D, l = E.YAPILAR.map(y => y.id).filter(y => !D.yapi.includes(y)); if (l.length) { D.yapi.push(...l); G.yapilacak = [...(G.yapilacak || []), ...l]; } son = 'Oyuna dönünce stadyum yenilenecek'; },
    yapiSil() { G.D.yapi = []; G.yapilacak = null; G.stad.yapiKur([]); son = 'Stadyum eski hâline döndü'; },
    bic(o) { const S = G.saha, n = Math.round(TUTAM * o) - S.kesilen; if (n <= 0) { son = `Sahanın ${E.yuzde(S.oran)} kadarı zaten biçilmiş`; return; } S.sifirla(); S.derin = Infinity; S._tara(-1e3, -1e3, 1e3, 1e3, 0, n, () => true); son = `Sahanın ${E.yuzde(S.oran)} kadarı biçildi`; },
    uzat() { const D = G.D; gorevSil(); D.bolum = []; D.bitti = false; G.sonT = 0; G.saha.kur(D.tohum, null); G.cim.yukle(); G.gece.kur(); G.donum = 0; for (const e of G.esyalar) if (!e.alindi) { e.acik = false; e.g.visible = false; } son = 'Bütün çim yeniden uzadı'; },
    saat(n) { saatYap(+n); son = 'Günün saati değişti'; },
    hiz(n) { G.hiz = +n; son = `Oyun ${n} kat hızda`; },
    gorev(ad) { gorevAc({ desen: g => g.siparis(), gol: g => g.golYarisi(), hiz: g => g.hizDenemesi(), kostebek: g => g.kostebek(), sure: g => g.geriSayim(), isik: g => { saatYap(1000); return g.isikGorevi(); } }[ad]); return true; },
    yedek() {
      const y = yedekOku(), once = G.D; if (!y) return; const h = G.hiz; G.hiz = 1; acik = false; G.iceriAl(y.metin); if (G.D === once) { G.hiz = h; return true; }
      const b = G.basarim; try { const k = JSON.parse(y.basarim || '{}'); b.var = new Set(k.var || []); b.olay = k.olay || {}; } catch { /* başarımlar olduğu gibi kalır */ } b.yaz(); return true;
    },
  };

  const dg = (is, no, ad, sinif = '') => `<button type="button" class="egik ${sinif}" data-y="${is}" data-no="${no}">${ad}</button>`, bolum = (ad, not, ...l) => `<section class="yon"><h3>${ad}</h3>${not ? `<p>${not}</p>` : ''}<div>${l.join('')}</div></section>`;
  const sayfa = () => {
    const D = G.D, y = yedekOku(), bagli = y && D.yonetici === y.an;
    return `<p id="yon-son">${son || `Kasa ${E.para(D.para)}`}</p>`
      + bolum('Para', `Kasada ${E.para(D.para)} var.`, dg('para', 1e5, '+100 bin'), dg('para', 1e6, '+1 milyon', 'ana'), dg('para', 1e7, '+10 milyon'), dg('para', 1e8, '+100 milyon'), dg('para', 1e9, '+1 milyar'), '<input id="yon-para" type="text" inputmode="numeric" maxlength="19" placeholder="İstediğin tutar" aria-label="İstediğin tutar">', dg('paraYaz', '', 'Kasayı buna eşitle'))
      + bolum('Aletler', 'Bastığın alet eline gelir, ondan öncekiler de senin olur.', ...E.ALETLER.map((a, i) => dg('alet', i, a.ad, i === D.alet ? 'secili' : '')), dg('aletSil', '', 'Aletleri sıfırla'))
      + bolum('Geliştirmeler ve yardımcılar', '', dg('yuk', 'yuk', 'Hepsini en üste çıkar'), dg('yuk', 'yard', 'Bütün hayvan ve robotlar'), dg('yukSil', '', 'Sıfırla'))
      + bolum('Stadyum', '', dg('yapi', '', 'Hepsini yenile'), dg('yapiSil', '', 'Eskiye döndür'))
      + bolum('Saha', `Şimdi ${E.yuzde(G.saha.oran)} biçilmiş. %100 oyunu bitirir.`, ...[0.25, 0.5, 0.75, 0.97, 1].map(o => dg('bic', o, `%${o * 100}`)), dg('uzat', '', 'Çimi yeniden uzat'))
      + bolum('Günün saati', 'Bir gün 25 dakika sürer.', dg('saat', 60, 'Gündüz'), dg('saat', 850, 'Gün batımı'), dg('saat', 1000, 'Gece'), dg('saat', 1400, 'Şafak'))
      + bolum('Görev çağır', '', dg('gorev', 'desen', 'Desen siparişi'), dg('gorev', 'gol', 'Gol yarışı'), dg('gorev', 'hiz', 'Hız denemesi'), dg('gorev', 'kostebek', 'Köstebek'), dg('gorev', 'sure', 'Maça 5 dakika'), dg('gorev', 'isik', 'Gece ışığı'))
      + bolum('Oyun hızı', 'Oyunu kapatınca normale döner.', ...[1, 2, 4, 8].map(n => dg('hiz', n, `${n}×`, n === G.hiz ? 'secili' : '')))
      + bolum('Gerçek kaydın', bagli ? `İlk hileden önce yedeklendi (${y.ozet}, ${new Date(y.an).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}). Dönersen o andan sonrası silinir.` : 'Bu sayfada ilk düğmeye bastığında kaydın kendiliğinden yedeklenir.', bagli ? dg('yedek', '', 'Yedeğe dön') : '');
  };
  G.ui.menu = () => {
    ciz0(); if (!G.basladi) return; const nav = menu.querySelector('nav'), b = document.createElement('button'); b.type = 'button'; b.dataset.y = 'ac'; b.className = 'egik'; b.textContent = 'Yönetici'; nav.insertBefore(b, nav.querySelector('.alta'));
    if (!acik) return; nav.querySelector('.secili')?.classList.remove('secili'); b.classList.add('secili'); menu.querySelector('h2').textContent = 'Yönetici'; menu.querySelector('#ayar-ic').innerHTML = sayfa();
  };
  G.don = () => { acik = false; son = ''; don0(); };
  /** Sayfa zaten açıksa yalnız içi yenilenir: menü titremez, kaydırma ve kolun odağı yerinde kalır */
  const goster = b => { const q = menu.querySelector('#ayar-ic'), d = b && q?.contains(b); acik = true; if (!d) return G.ui.menu(); const y = q.scrollTop; q.innerHTML = sayfa(); q.scrollTop = y; if (G.kol?.var) q.querySelector(`[data-y="${b.dataset.y}"][data-no="${b.dataset.no}"]`)?.focus({ preventScroll: true }); };
  menu.addEventListener('click', e => { // yakalama evresi: ayar sekmesine geçiş önce yönetici sayfasını kapatsın
    if (e.target.closest('[data-is=ayarSekme]')) { acik = false; son = ''; return; } const b = e.target.closest('[data-y]'); if (!b) return; if (!G.kol?.var) b.blur(); G.ses.tik(); if (b.dataset.y === 'ac') return goster();
    if (!['hiz', 'yedek'].includes(b.dataset.y) && !yedekle()) { son = 'Kaydın yedeklenemedi, o yüzden bir şey değiştirmedim'; return goster(b); }
    if (isler[b.dataset.y](b.dataset.no)) return; G.kirli = true; G.yaz(); goster(b);
  }, true);
  addEventListener('keydown', e => { if (e.code !== 'F8' || e.repeat || G.kapali) return; e.preventDefault(); if (G.kip === 'oyun') { acik = true; G.menuAc(); } else if (G.kip === 'menu' && G.basladi) { if (acik) G.don(); else goster(); } });
}
