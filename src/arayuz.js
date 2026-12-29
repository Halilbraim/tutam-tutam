// Göstergeler, dükkân, menü, sezon sonu ekranı.
import * as E from './ekonomi.js';
import { BOLGELER, TOPLAM, EN, BOY, K2X, K2Z, IZGARA } from './saha.js';
import { HEDEFLER } from './hedefler.js';
import { ESYALAR } from './modeller.js';
import { TAKIMLAR, MAKINELER } from './stadyum.js';
import { resim } from './resim.js';
import { simge } from './simge.js';
import { DESENLER } from './desen.js';

const $ = s => document.querySelector(s);
const sureYaz = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} sa ${m} dk` : m ? `${m} dk` : `${Math.floor(s)} sn`; };
/** Takım forması: arması ve markası yok, yalnız renkleri ve kumaşın kesimi */
const KESIM = ['parca', 'cubuk', 'cubuk', 'cubuk', 'halka', 'cubuk'];
const forma = i => { const { a, b } = TAKIMLAR[i], k = KESIM[i], g = 'M34 8 14 17 4 40l15 7 5-9v52h52V38l5 9 15-7-10-23-20-9c-3 7-29 7-32 0Z'; return `<svg viewBox="0 0 100 96" aria-hidden="true"><clipPath id="fk${i}"><path d="${g}"/></clipPath><g clip-path="url(#fk${i})"><path fill="${b}" d="M0 0h100v96H0z"/><path fill="${a}" d="${k === 'parca' ? 'M50 0h50v96H50z' : k === 'cubuk' ? 'M31 0h7.600v96H31zM46.200 0h7.600v96h-7.600zM61.400 0H69v96h-7.600zM0 0h16v96H0zM84 0h16v96H84z' : 'M0 14h100v13H0zM0 40h100v13H0zM0 66h100v13H0z'}"/><path fill="#0002" d="M24 38v52h7V20zM76 38v52h-7V20z"/></g><path fill="none" stroke="${k === 'parca' ? a : '#fff'}" stroke-width="3.500" d="M34 8c3 9 29 9 32 0"/><path fill="none" stroke="#0005" stroke-width="1.500" d="${g}"/></svg>`; };
export class Arayuz {
  constructor(G) {
    this.G = G; this.sekme = 'alet'; this.e = {}; for (const i of ['para', 'hedef', 'hedef-ad', 'hedef-dolu', 'hedef-say', 'yuzde', 'say', 'pano-dolu', 'etki', 'alet-resim', 'torba', 'torba-say', 'torba-dolu', 'torba-deger', 'alet-ad', 'ritim', 'ok', 'bildirim', 'icerik', 'sekmeler', 'cuzdan', 'menu', 'son', 'hud', 'basla', 'gorev', 'gorev-ad', 'gorev-dolu', 'gorev-say']) this.e[i] = document.getElementById(i);
    this.hc = $('#harita').getContext('2d'); this.kc = document.createElement('canvas'); this.t = 0; this.gosterPara = 0; $('#ust-sag [data-is=menu]').innerHTML = simge('menu'); $('[data-is=kapat]').innerHTML = simge('kapat');
    addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b) { b.blur(); this.is(b.dataset.is, b.dataset.no, b); } });
    this.e.hedef.addEventListener('click', () => { if (G.kip === 'oyun') G.panelAc('saha'); });
    this.e.menu.addEventListener('input', e => this.ayar(e.target));
  }
  yaz(id, v) { const e = this.e[id]; if (e._v !== v) { e._v = v; e.textContent = v; } }
  olcek(id, v) { const e = this.e[id]; v = Math.round(v * 400) / 400; if (e._s !== v) { e._s = v; e.style.transform = `scaleX(${v})`; } }

  is(ad, no, b) {
    const { G } = this, D = G.D, s = G.ses; s.ac();
    const f = {
      basla: () => G.basla(), zorluk: () => G.yeniBasla(no), takim: () => { G.ayar.takim = +no; G.stad.renk(+no); G.ayarYaz(); s.al(); if (document.body.classList.contains('yeni')) document.body.dataset.adim = 'zorluk'; this.takimYaz(); }, takimDon: () => { document.body.dataset.adim = 'takim'; s.tik(); this.takimYaz(); }, yapi: () => { if (!G.yapiAl(no)) return s.olmaz(); this.panel(); }, gorevBirak: () => { G.gorev.birak(); s.tik(); this.panel(); }, dukkan: () => G.panelAc(), menu: () => G.menuAc(), kapat: () => G.don(), devam: () => G.don(),
      sekme: () => { this.sekme = no; s.tik(); this.panel(true); },
      alet: () => { const i = +no; if (i <= D.sahip) { D.alet = i; s.al(); } else if (!G.aletAl(i)) return s.olmaz(); this.panel(); },
      yuk: () => { if (!G.yukAl(no)) return s.olmaz(); this.panel(); }, kupa: () => { if (!G.kupaAl(no)) return s.olmaz(); this.panel(); },
      sezon: () => { if (b.dataset.emin) G.yeniSezon(); else { b.dataset.emin = 1; b.textContent = 'Emin misin? Saha yeniden uzayacak'; } },
      etki: () => G.etkiYap(), gez: () => G.don(), sezonAc: () => { this.sekme = 'kupa'; G.panelAc('kupa'); },
      disari: () => G.disariVer(), iceri: () => $('#dosya').click(),
      sil: () => { if (b.dataset.emin) G.sil(); else { b.dataset.emin = 1; b.textContent = 'Emin misin? Bütün ilerleme silinir'; } },
      tam: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); },
      burada: () => location.reload(),
    }[ad]; f?.();
  }

  bildir(m, alt = '', onemli = false, sn = 2.6) { const k = this.e.bildirim, d = document.createElement('div'); d.textContent = m; if (alt) { const s = document.createElement('small'); s.textContent = alt; d.append(s); } if (onemli) d.className = 'onemli'; while (k.children.length > 2) k.firstChild.remove(); k.append(d); setTimeout(() => d.remove(), sn * 1000 + (alt ? 1500 : 0)); }
  ucur(m) { const d = document.createElement('div'); d.className = 'uc'; d.textContent = m; this.e.hud.append(d); setTimeout(() => d.remove(), 1150); const p = this.e.para; p.classList.remove('zip'); void p.offsetWidth; p.classList.add('zip'); }

  guncelle(d) {
    const { G } = this, D = G.D, S = G.saha; this.t += d;
    const f = D.para - this.gosterPara; this.gosterPara = Math.abs(f) < 1 ? D.para : this.gosterPara + f * Math.min(1, d * 9); this.yaz('para', E.para(this.gosterPara));
    this.yaz('yuzde', E.yuzde(S.oran)); const boy = G.torbaBoy(), dolu = D.torba >= boy; this.yaz('say', `${E.tamSayi(S.kesilen)} / ${E.tamSayi(TOPLAM)} tutam`); this.olcek('pano-dolu', S.oran);
    this.yaz('alet-ad', dolu ? 'Torba dolu, sat!' : E.ALETLER[D.alet].ad); this.yaz('torba-say', `${E.sayi(D.torba)} / ${E.sayi(boy)}`); this.olcek('torba-dolu', Math.min(1, D.torba / boy)); this.yaz('torba-deger', `Değeri ${E.para(D.torbaDeger * E.carpan(D))}`); this.e.torba.classList.toggle('dolu', dolu);
    const r = G.ritim; this.e.ritim.style.opacity = r > 1.03 ? 1 : 0; if (r > 1.03) this.yaz('ritim', `Ritim ×${r.toFixed(2).replace('.', ',')}`);
    const h = HEDEFLER[D.hedef]; if (h) { const [a, b, ikili] = h.say(D, S); this.yaz('hedef-ad', h.ad); this.olcek('hedef-dolu', Math.min(1, a / b)); this.yaz('hedef-say', ikili ? `Ödül ${E.para(G.hedefOdul(h))}` : `${E.sayi(Math.min(a, b))} / ${E.sayi(b)}`); this.e.hedef.style.display = ''; } else this.e.hedef.style.display = 'none';
    const gk = G.gorev.kart(), ge = this.e.gorev; if (ge.hidden !== !gk) ge.hidden = !gk; if (gk) { this.yaz('gorev-ad', gk.ad); this.olcek('gorev-dolu', Math.min(1, gk.oran)); this.yaz('gorev-say', gk.say); }
    // yakındaki şeyle etkileşim
    this.et = (this.et || 0) - d; if (this.et <= 0) { this.et = 0.08; const q = G.kip === 'oyun' ? G.etkiBul() : null, b = this.e.etki; if (b.hidden !== !q) b.hidden = !q; if (q && this._et !== q.ad) b.lastChild.textContent = this._et = q.ad; }
    // yön oku: torba doluysa alım makinesi, son yüzde birde en yakın çim
    const y = G.yonHedef(); this.e.ok.classList.toggle('acik', !!y); if (y) { const o = G.oyuncu, a = Math.atan2(y.x - o.x, -(y.z - o.z)) + o.yon; this.e.ok.firstChild.style.transform = `rotate(${a}rad)`; const m = `${y.ad} · ${Math.round(Math.hypot(y.x - o.x, y.z - o.z))} m`; if (this._ok !== m) this.e.ok.lastChild.textContent = this._ok = m; }
    if (this.t > 0.35) { this.t = 0; this.harita(); if (this._al !== D.alet && G.basladi && !G.tel) { this._al = D.alet; this.e['alet-resim'].src = resim(G, E.ALETLER[D.alet].id); } $('[data-is=dukkan]').classList.toggle('isik', G.alinabilir().toplam > 0 && G.D.sahip + 1 < E.ALETLER.length && D.para >= E.aletFiyat(D, D.sahip + 1)); if (G.kip === 'panel') this.panelHafif(); }
  }
  harita() {
    const { G } = this, S = G.saha, c = this.hc, MX = 256, MZ = 160; if (this.kc.width !== K2X || !this.him) { this.kc.width = K2X; this.kc.height = K2Z; this.him = this.kc.getContext('2d').createImageData(K2X, K2Z); } const p = this.him.data;
    for (let i = 0; i < S.n2.length; i++) { const u = S.n2[i] / 81, q = i * 4, iz = u > 0 && S.oran > 0.97; p[q] = iz ? 255 : 96 + (38 - 96) * u; p[q + 1] = iz ? 150 : 176 + (66 - 176) * u; p[q + 2] = iz ? 40 : 74 + (32 - 74) * u; p[q + 3] = 255; }
    this.kc.getContext('2d').putImageData(this.him, 0, 0); c.drawImage(this.kc, 0, 0, MX, MZ); const X = x => (x + EN / 2) / EN * MX, Z = z => (z + BOY / 2) / BOY * MZ;
    c.strokeStyle = '#ffffff70'; c.lineWidth = 1.2; c.strokeRect(X(-52.5), Z(-34), X(52.5) - X(-52.5), Z(34) - Z(-34)); c.beginPath(); c.moveTo(X(0), Z(-34)); c.lineTo(X(0), Z(34)); c.moveTo(X(9.15), Z(0)); c.arc(X(0), Z(0), 20.3, 0, 7); c.stroke(); for (const s of [-1, 1]) c.strokeRect(s < 0 ? X(-52.5) : X(36), Z(-20.16), X(52.5) - X(36), Z(20.16) - Z(-20.16));
    c.fillStyle = '#f6c945'; for (let i = 0; i < G.makineSay(); i++) { const [x, z] = MAKINELER[i]; c.fillRect(Math.max(1, Math.min(MX - 9, X(x) - 4)), Math.max(1, Math.min(MZ - 9, Z(z) - 4)), 8, 8); }
    const dg = G.gorev.desen; if (dg) { const w = Math.max(9, dg.e / EN * MX); c.strokeStyle = '#ff8a3c'; c.lineWidth = 2.5; c.strokeRect(X(dg.x) - w / 2, Z(dg.z) - w / 2, w, w); } c.fillStyle = '#ff8a3c'; for (const y of G.gorev.yuva) if (!y.duz) { c.beginPath(); c.arc(X(y.x), Z(y.z), 4, 0, 7); c.fill(); }
    for (const y of G.yardim.l) { c.fillStyle = y.Y.id === 'robot' ? '#ffb27a' : '#fff'; c.fillRect(X(y.x) - 2, Z(y.z) - 2, 4, 4); }
    const o = G.oyuncu; c.save(); c.translate(Math.max(5, Math.min(MX - 5, X(o.x))), Math.max(5, Math.min(MZ - 5, Z(o.z)))); c.rotate(-o.yon); c.beginPath(); c.moveTo(0, -9); c.lineTo(6.5, 7); c.lineTo(0, 3.5); c.lineTo(-6.5, 7); c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = '#c8232c'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore();
  }

  // ---- Dükkân
  fiyat(is, no, m, para) { return m === Infinity ? '<button class="fiyat" disabled>En üst</button>' : `<button type="button" class="fiyat${para < m ? ' pahali' : ''}" data-is="${is}" data-no="${no}" data-m="${m}">${is === 'kupa' ? m + ' kupa' : E.para(m)}</button>`; }
  /** Şimdiki değer, alınca olacağı değer ve basamak çizgileri */
  fark(y, l) { return `<div class="deger"><s>${y.yaz(y.deger(l))}</s>${l < y.enCok ? `<span>→</span><b>${y.yaz(y.deger(l + 1))}</b>` : ''}</div><div class="pip" title="${l}/${y.enCok}">${Array.from({ length: y.enCok }, (_, i) => `<i${i < l ? ' class="var"' : ''}></i>`).join('')}</div>`; }
  yukKart(y) { const D = this.G.D, l = E.seviye(D, y.id), m = E.maliyet(D, y.id); return `<div class="kart">${{ koyun: 1, robot: 1, kurye: 1 }[y.id] ? `<img class="im" src="${resim(this.G, y.id === 'kurye' ? 'dron' : y.id)}" alt="">` : `<div class="im">${simge(y.id)}</div>`}<div><h3>${y.ad}</h3><p>${y.not}</p>${this.fark(y, l)}</div>${this.fiyat('yuk', y.id, m, D.para)}</div>`; }
  panelHafif() { const D = this.G.D; this.yaz('cuzdan', this.sekme === 'kupa' ? `${D.kupa} kupa` : E.para(D.para)); for (const b of this.e.icerik.querySelectorAll('.fiyat[data-m]')) b.classList.toggle('pahali', +b.dataset.m > (b.dataset.is === 'kupa' ? D.kupa : D.para)); this.sekmeYaz(); }
  sekmeYaz() { const a = this.G.alinabilir(), k = this.G.D.kupa || this.G.D.sezon > 1 || this.G.D.bitti; const h = [['alet', 'Aletler', a.alet], ['yuk', 'Geliştirmeler', a.yuk], ['yard', 'Yardımcılar', a.yard], ['stad', 'Stadyum', a.yapi], ['saha', 'Saha', 0], ['esya', 'Kayıp eşyalar', 0], ...(k ? [['kupa', 'Kupalar', a.kupa]] : [])].map(([i, ad, n]) => `<button type="button" data-is="sekme" data-no="${i}" class="${i === this.sekme ? 'secili' : ''}">${simge(i)}${ad}${n ? `<em>${n}</em>` : ''}</button>`).join(''); if (this._s !== h) { this._s = h; this.e.sekmeler.innerHTML = h; } }
  panel(bas) {
    const { G } = this, D = G.D, S = G.saha, i = this.e.icerik; let h = ''; if (this.sekme === 'kupa' && !(D.kupa || D.sezon > 1 || D.bitti)) this.sekme = 'alet'; // başka kayıt yüklenince sekme kalmamış olabilir
    if (this.sekme === 'alet') h = '<div class="vitrin">' + E.ALETLER.slice(0, D.sahip + 3).map((a, n) => { const var_ = n <= D.sahip, sira = n === D.sahip + 1; return `<div class="kart${n === D.alet ? ' elde' : ''}${var_ || sira ? '' : ' kilitli'}">${var_ || sira ? `<img src="${resim(G, a.id)}" alt="">` : `<div class="kapali">${simge('kilit')}</div>`}<div><h3>${a.ad}</h3><p>${a.not}</p>${var_ ? (n === D.alet ? '<button class="fiyat" disabled>Elinde</button>' : `<button type="button" class="fiyat sec" data-is="alet" data-no="${n}">Eline al</button>`) : sira ? this.fiyat('alet', n, E.aletFiyat(D, n), D.para) : `<button class="fiyat" disabled>${E.para(E.aletFiyat(D, n))}</button>`}</div></div>`; }).join('') + '</div>' + (D.sahip + 3 < E.ALETLER.length ? `<p style="margin-top:14px">${E.ALETLER.length - D.sahip - 3} alet daha var. Yenisini aldıkça ortaya çıkarlar.</p>` : '');
    else if (this.sekme === 'yuk') h = '<div class="liste">' + E.YUKSELTMELER.map(y => this.yukKart(y)).join('') + '</div>';
    else if (this.sekme === 'yard') h = `<p>Yardımcılar sen başka işle uğraşırken de, oyun kapalıyken de çim biçer. Kestiklerinin %60'ı sana para olarak gelir.</p><div class="liste">` + E.YARDIMCILAR.map(y => this.yukKart(y)).join('') + '</div>';
    else if (this.sekme === 'stad') h = `<p>Stadyum yıllardır boya görmemiş. Yenilediğin her yer satışlarını kalıcı olarak %${E.YAPI_PAY * 100} artırır ve sezon değişince de kalır.</p><div class="liste">` + E.YAPILAR.map(y => { const v = D.yapi.includes(y.id); return `<div class="kart${v ? ' yapildi' : ''}"><div class="im">${simge(y.id)}</div><div><h3>${y.ad}</h3><p>${y.not}</p></div>${v ? '<button class="fiyat" disabled>Yenilendi</button>' : this.fiyat('yapi', y.id, y.fiyat, D.para)}</div>`; }).join('') + '</div>';
    else if (this.sekme === 'saha') h = (D.gorev ? `<h2>Kulübün siparişi</h2><div class="kart siparis"><div class="im">${simge('gorev')}</div><div><h3>${DESENLER[D.gorev.tur].ad}</h3><p>İplerin içindeki çimi, okların baktığı yöne dönerek kes. Yönlerin yarısından çoğu tutarsa ödülün bir kısmını, onda dokuzu tutarsa tamamını (${E.para(D.gorev.odul)}) alırsın.</p></div><button type="button" class="fiyat sec" data-is="gorevBirak">Vazgeç</button></div>` : '') + `<h2>${D.sezon}. sezon: ${E.sezonBilgi(D.sezon).ad}</h2><p>Bir bölgeyi bitirince para ödülü alırsın ve bu sezon bütün satışların %10 artar.</p>` + BOLGELER.map((b, n) => { const o = 1 - S.bolgeKalan[n] / S.bolgeTop[n]; return `<div class="bolge${o >= 1 ? ' tam' : ''}"><span>${b}</span><span class="cizgi"><i style="transform:scaleX(${o})"></i></span><span>${E.yuzde(o)}</span></div>`; }).join('') + `<h2>Sayılar</h2><div class="sayilar"><div><b>${E.sayi(D.ist.kesilen)}</b>kesilen tutam</div><div><b>${E.para(D.ist.kazanc)}</b>toplam kazanç</div><div><b>${E.sayi(D.ist.altin)}</b>altın tutam</div><div><b>${E.sayi(D.ist.gol || 0)}</b>atılan gol</div><div><b>${E.sayi(D.gorevler.n)}</b>biten saha görevi</div><div><b>${sureYaz(D.ist.sure)}</b>oynama süresi</div></div>`;
    else if (this.sekme === 'esya') h = `<p>Uzun çimin altında ${ESYALAR.length} kayıp eşya var. Üstündeki çimi kesince parlar, yanına gidince alırsın. Her yeni eşya satışlarını kalıcı olarak %2 artırır.</p><div class="esyalar">` + ESYALAR.map((e, n) => D.esya.includes(n) ? `<div class="esya"><b>${e.ad}</b>${e.not}</div>` : '<div class="esya yok"><b>?</b>Henüz bulunmadı</div>').join('') + '</div>';
    else h = (D.bitti ? `<h2>Yeni sezon</h2><p>Çimler yeniden uzar, para ve aletler sıfırlanır. Kupalar, kupayla aldıkların ve bulduğun eşyalar kalır. Sıradaki sezon: <b>${E.sezonBilgi(D.sezon + 1).ad}</b>.</p><div class="dugmeler" style="margin-bottom:18px"><button type="button" class="ana" data-is="sezon">${D.sezon + 1}. sezonu başlat</button></div>` : '') + '<h2>Kalıcı güçler</h2><p>Sahayı her bitirişinde 4 kupa kazanırsın. Buradan aldıkların hiçbir sezonda silinmez.</p><div class="liste">' + E.KUPALAR.map(k => { const l = D.kupaYuk[k.id] || 0; return `<div class="kart"><div class="im">${simge(k.id)}</div><div><h3>${k.ad}</h3><p>${k.not}</p>${this.fark(k, l)}</div>${this.fiyat('kupa', k.id, E.kupaMaliyet(D, k.id), D.kupa)}</div>`; }).join('') + '</div>';
    const y = i.scrollTop; i.innerHTML = h; i.scrollTop = bas ? 0 : y; this.panelHafif(); if (bas) { const s = this.e.sekmeler, q = s.querySelector('.secili'), a = s.getBoundingClientRect(), b = q.getBoundingClientRect(); s.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } // dar ekranda seçili sekme görünür kalsın
  }

  menu() {
    const { G } = this, a = G.ayar, sec = (id, l, v) => `<select id="${id}">${l.map(([d, ad]) => `<option value="${d}"${String(v) === String(d) ? ' selected' : ''}>${ad}</option>`).join('')}</select>`;
    this.e.menu.innerHTML = `<h2>${G.basladi ? 'Mola' : 'Ayarlar'}</h2>
      <label>Ses<input type="range" id="a-ses" min="0" max="1" step="0.05" value="${a.ses}"></label><label>Bakış hızı<input type="range" id="a-duyar" min="0.3" max="2.5" step="0.1" value="${a.duyar}"></label>
      <label>Görüntü${sec('a-gor', [['oto', 'Otomatik'], ['0', 'Ultra'], ['1', 'Yüksek'], ['3', 'Orta'], ['5', 'Düşük']], a.gor)}</label>${G.goruntuH ? `<label>Akıllı ölçekleme${sec('a-olcek', [['oto', 'Otomatik'], ['tam', 'Kapalı'], ['kalite', 'Kalite'], ['denge', 'Dengeli'], ['hiz', 'Performans']], a.olcek || 'oto')}</label>` : ''}${G.tumlesik?.() ? '<p class="not">Oyun şu an işlemcinin içindeki ekran kartını kullanıyor. Bilgisayarında ayrı ekran kartı varsa Windows Ayarlar, Sistem, Ekran, Grafik bölümünde tarayıcını “Yüksek performans” yap, sonra tarayıcıyı yeniden aç.</p>' : ''}<label>Takım rengi${sec('a-takim', TAKIMLAR.map((t, i) => [i, t.ad]), a.takim)}</label>
      <div class="dugmeler"><button type="button" class="ana" data-is="devam">${G.basladi ? 'Oyuna dön' : 'Geri'}</button><button type="button" class="sade" data-is="tam">Tam ekran</button></div>
      <h3 class="tus-baslik">Kontroller</h3><div class="tuslar">${[['Yürü', 'W A S D'], ['Koş', 'Shift'], ['Kes', 'Sol tık'], ['Dükkân', 'E'], ['Otur, şut çek', 'F'], ['Önceki alet', 'Q']].map(([a, t]) => `<div>${a}<kbd>${t}</kbd></div>`).join('')}</div>
      <h3>Kayıt</h3><p class="not">Oyun kendiliğinden bu tarayıcıya kaydedilir. Başka bir cihazda sürdürmek için kaydı indir, orada yükle.</p>
      <div class="dugmeler"><button type="button" class="sade" data-is="disari">Kaydı indir</button><button type="button" class="sade" data-is="iceri">Kayıt yükle</button><button type="button" class="tehlike" data-is="sil">Baştan başla</button></div><input type="file" id="dosya" accept=".tutam,.txt" hidden>`;
    $('#dosya').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; const m = await f.text(); e.target.value = ''; G.iceriAl(m); });
  }
  ayar(e) { const { G } = this, a = G.ayar; if (e.id === 'a-ses') { a.ses = +e.value; G.ses.ac(); G.ses.ayarla(a.ses); } else if (e.id === 'a-duyar') G.girdi.duyar = a.duyar = +e.value; else if (e.id === 'a-gor') { a.gor = e.value; if (a.gor === 'oto') G.otoSec(); G.goruntu(); } else if (e.id === 'a-olcek') { a.olcek = e.value; G.goruntu(); } else if (e.id === 'a-takim') { a.takim = +e.value; G.stad.renk(a.takim); this.takimYaz(); } else return; G.ayarYaz(); }

  son() {
    const { G } = this, D = G.D; this.e.son.innerHTML = `<h2>Son tutam da kesildi.</h2><p>${E.tamSayi(TOPLAM)} tutamın hepsi. Çizgiler bembeyaz, saha maça hazır.</p><dl><dt>Zorluk</dt><dd>${E.Z.ad}</dd><dt>Sezon süresi</dt><dd>${sureYaz(D.ist.sezonSure)}</dd><dt>Toplam kazanç</dt><dd>${E.para(D.ist.kazanc)}</dd><dt>Kayıp eşya</dt><dd>${D.esya.length} / ${ESYALAR.length}</dd><dt>Kazanılan kupa</dt><dd>${E.KUPA_ODUL}</dd></dl><div class="dugmeler"><button type="button" class="ana" data-is="sezonAc">Yeni sezona geç</button><button type="button" class="sade" data-is="gez">Sahada gez</button></div>`;
  }
  baska() { this.e.son.innerHTML = '<h2>Oyun başka bir sekmede açıldı</h2><p>İlerlemen karışmasın diye burası durdu.</p><div class="dugmeler"><button type="button" class="ana" data-is="burada">Burada oyna</button></div>'; }
  /** Başlıktaki formalar: yeni oyuncu önce takımını seçer, dönen oyuncu istediği an değiştirir */
  takimYaz() { const i = this.G.ayar.takim, yeni = document.body.classList.contains('yeni'), z = document.body.dataset.adim === 'zorluk'; $('#takim-baslik').innerHTML = z ? `<button type="button" data-is="takimDon">${forma(i)}${TAKIMLAR[i].ad}<small>Değiştir</small></button>` : yeni ? 'Takımını seç' : 'Takımın'; $('#takimlar').innerHTML = TAKIMLAR.map((t, n) => `<button type="button" data-is="takim" data-no="${n}" aria-label="${t.ad}"${n === i && !yeni ? ' class="secili"' : ''}>${forma(n)}<b>${t.ad}</b></button>`).join(''); }
  baslik(varMi) {
    const { G } = this; document.body.classList.toggle('yeni', !varMi); document.body.dataset.adim = varMi ? '' : 'takim'; this.takimYaz(); this.yaz('basla', varMi ? `Devam et · ${E.yuzde(G.saha.oran)}` : 'Başla');
    $('#zorluk').innerHTML = Object.values(E.ZORLUKLAR).map(z => { const g = IZGARA[z.id], olmaz = g.x > G.r.capabilities.maxTextureSize; return `<button type="button" data-is="zorluk" data-no="${z.id}"${olmaz ? ' disabled' : ''}><b>${z.ad}</b><span>${E.tamSayi(g.x * g.z)} tutam</span><small>${olmaz ? 'Bu cihazın ekran kartı kaldırmıyor.' : z.not}</small></button>`; }).join('');
    if (varMi) $('#slogan').innerHTML = `${G.D.sezon}. sezon, ${E.sezonBilgi(G.D.sezon).ad.toLocaleLowerCase('tr')}. ${E.Z.ad} zorluk. Elinde: ${E.ALETLER[G.D.alet].ad.toLocaleLowerCase('tr')}.`;
  }
}
