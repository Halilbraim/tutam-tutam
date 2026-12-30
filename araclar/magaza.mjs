// Steam mağaza görselleri, oyunun kendi sahnesinden. `node araclar/magaza.mjs kapak|ekran [tr|en] [ad…]` -> magaza/. Geliştirme sunucusu açık olmalı.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac, bekle } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), [is = 'kapak', dil = 'tr', ...ad] = process.argv.slice(2), logo = 'data:image/png;base64,' + readFileSync(kok + 'magaza/logo.png').toString('base64');
/** Sayfaya sahne yardımcılarını koyar: en iyi görüntü, elle ilerletilen zaman, yarısı biçilmiş saha */
export async function hazirla(p) {
  await p.evaluate(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.ayar.gor = '0'; G.ayar.olcek = 'tam'; if (G.kip === 'baslik') G.yeniBasla('orta'); G.elle = true; if (G.kip === 'giris') G.girisBitir(); G.ayar.bas = {}; G.bas = 0; G.goruntu(); G.D.ipucu = 99; G.D.hedef = 4; for (const q of ['#yukleniyor', '#ok']) document.querySelector(q).style.display = 'none'; const S = G.saha; Object.defineProperty(G.girdi, 'duyar', { get: () => 0, set() {} }); // bilgisayarı kullananın faresi çekime karışmasın
    window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) G.adim(d); G.ciz(); };
    window.yer = (x, z, yon, egim, al) => { if (al !== undefined) { G.D.sahip = Math.max(G.D.sahip, al); G.D.alet = al; } const o = G.oyuncu; o.x = x; o.z = z; o.yon = o.govde = yon; o.egim = egim; o.egimD = Math.min(egim, -0.2); o.vx = o.vz = 0; G.alet.eski = null; ilerle(4); };
    /** Şeritli biçilmiş dikdörtgen (metre) */
    window.bic = (x0, z0, x1, z1, g = 1) => { for (let z = z0, k = 0; z < z1 - 0.01; z += g * 2, k++) { S.sifirla(); S.serit(k % 2 ? x1 : x0, z + g, k % 2 ? x0 : x1, z + g, k % 2 ? Math.PI : 0, g * 1.01, 0.1, k % 2 ? 4 : 0); } S.sifirla(); };
    window.bicDik = (x0, z0, x1, z1, g = 1) => { for (let x = x0, k = 0; x < x1 - 0.01; x += g * 2, k++) { S.sifirla(); S.serit(x + g, k % 2 ? z1 : z0, x + g, k % 2 ? z0 : z1, k % 2 ? Math.PI / 2 : -Math.PI / 2, g * 1.01, 0.1, k % 2 ? 6 : 2); } S.sifirla(); };
    window.onar = () => { G.D.yapi = ['kulube', 'bayrak', 'duvar', 'alt', 'fiskiye', 'isik', 'ust', 'led', 'skor', 'cati']; G.stad.yapiKur(G.D.yapi); ilerle(2); };
    window.donem = s => { G.stad.donem(s); G.alet.isik(G.stad); ilerle(3); }; window.hud = v => { document.querySelector('#hud').style.display = v ? '' : 'none'; };
  });
}
const yaz = (y, d) => { mkdirSync((kok + 'magaza/' + y).replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(kok + 'magaza/' + y, d); console.log(y, (d.length / 1024).toFixed(0) + ' KB'); };
if (/magaza\.mjs$/.test(process.argv[1] || '')) {
  const secili = a => !ad.length || ad.some(q => a.startsWith(q));
  if (is === 'kapak') {
    // [dosya, en, boy, logo genişliği (oran), logo merkezi x, y, kamera]
    const KAPAK = [
      ['baslik_920x430.png', 920, 430, 0.52, 0.3, 0.37], ['kucuk_462x174.png', 462, 174, 0.74, 0.5, 0.5], ['ana_1232x706.png', 1232, 706, 0.54, 0.31, 0.3], ['dikey_748x896.png', 748, 896, 0.84, 0.5, 0.24],
      ['kitaplik_600x900.png', 600, 900, 0.88, 0.5, 0.22], ['kitaplik_baslik_920x430.png', 920, 430, 0.52, 0.3, 0.37], ['kitaplik_hero_3840x1240.png', 3840, 1240, 0],
    ].filter(k => secili(k[0]));
    const { b, p, hata } = await ac({ en: 1232, boy: 706 }); await hazirla(p); await p.evaluate(() => { hud(false); onar(); bicDik(-57, -35.9, 57, 6, 1.6); bicDik(-57, 6, -1.4, 36, 1.6); ilerle(260); });
    for (const [y, en, boy, lg, lx, ly] of KAPAK) {
      const k = en < 1300 ? 2 : 1; await p.setViewport({ width: en * k, height: boy * k, deviceScaleFactor: 1 }); await bekle(250);
      await p.evaluate(([dik, hero, kucuk]) => { OYUN.goruntu(); yer(hero ? -4 : 0.6, hero ? 21 : 19, hero ? 0.1 : 0.16, dik ? -0.12 : 0.03, 0); OYUN.girdi.fareD = false; OYUN.ui.kucuk = kucuk; ilerle(20); OYUN.alet.el.visible = !kucuk; OYUN.ciz(); const o = OYUN.oyuncu; console.warn('yer', o.x.toFixed(2), o.z.toFixed(2), o.yon.toFixed(2), OYUN.kam.position.x.toFixed(2)); }, [boy > en, en > 3000, en < 500]);
      await p.evaluate(async (l, lg, lx, ly) => { document.querySelector('#mz')?.remove(); if (!lg) return; const i = new Image(); i.id = 'mz'; i.src = l; await i.decode(); i.style.cssText = `position:fixed;z-index:99;width:${lg * 100}vw;left:${lx * 100}vw;top:${ly * 100}vh;transform:translate(-50%,-50%);filter:drop-shadow(0 1.2vw 2.4vw #000a)`; document.body.append(i); }, logo, lg, lx, ly);
      // Tam boya indirme: iki kat çizip küçültmek küçük kapakta yazıyı net tutar
      const ham = await p.screenshot({ type: 'png' }); let v = ham; if (k > 1) { v = Buffer.from((await p.evaluate(async (d, en, boy) => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = en; c.height = boy; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, en, boy); return c.toDataURL('image/png'); }, 'data:image/png;base64,' + Buffer.from(ham).toString('base64'), en, boy)).split(',')[1], 'base64'); } yaz('kapak/' + y, v);
    }
    console.log([...new Set(hata)].slice(0, 9).join('\n') || 'hata yok'); await b.close();
  } else {
    const { b, p, hata } = await ac({ en: 1920, boy: 1080, adres: 'about:blank' }); await p.evaluateOnNewDocument(d => { try { localStorage.setItem('tutam-tutam:ayar', JSON.stringify({ dil: d, gor: '0' })); } catch { /* boş sayfa */ } }, dil); await p.goto(process.env.ADRES || 'http://127.0.0.1:5198/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); await hazirla(p); await p.addStyleTag({ content: '#basari { display: none !important; }' });
    if (await p.evaluate('document.documentElement.lang') !== dil) throw Error('dil tutmadı');
    const cek = async (y, f) => { await p.evaluate(f); if (!secili(y)) return; // sahne bir öncekinin üstüne kurulur, seçilmeyen de çalışır
      await p.evaluate(() => { for (const e of document.querySelectorAll('#bildirim > *, #basari > *, .uc')) e.remove(); OYUN.ciz(); }); await bekle(120); yaz(`ekran_${dil}/${y}.jpg`, await p.screenshot({ type: 'jpeg', quality: 93 })); };
    await cek('1_tirnak_makasi', () => { const G = OYUN; onar(); G.D.para = 38; G.D.hedef = 0; G.gosterPara = 38; G.saha.sifirla(); G.saha.daire(0.35, 17.6, 0.3, 2, 40); G.saha.sifirla(); yer(0, 19.2, 0, -0.62, 0); G.girdi.fareD = true; ilerle(64); G.girdi.fareD = false; });
    await cek('2_tirpan', () => { const G = OYUN; G.D.para = 41200; G.D.hedef = 12; G.D.esya = G.D.esyaSezon = Array.from({ length: 16 }, (_, i) => i); G.D.yuk = { torba: 6, hiz: 4, genislik: 3, fiyat: 4, koyun: 4 }; G.saha.sifirla(); G.saha.daire(4, 27, 5.5, 3); yer(5, 26.5, 0.35, -0.3, 4); G.girdi.fareD = true; ilerle(130); G.girdi.fareD = false; });
    await cek('3_cizgiler', () => { const G = OYUN; G.D.para = 684000; G.D.hedef = 20; bicDik(-57, -35.9, 57, 8, 1.3); yer(6, 9, 0.35, -0.24, 7); ilerle(420); });
    await cek('4_surunun_isi', () => { const G = OYUN; G.D.yuk.koyun = 8; G.D.yuk.robot = 3; ilerle(30); yer(-14, 12, 0.35, -0.16, 7); const l = G.yardim.l || G.yardim.liste || []; l.forEach((k, i) => { k.x = -15 + (i % 4) * 2.6 - 1; k.z = 6.5 - Math.floor(i / 4) * 2.4; }); ilerle(40); });
    await cek('5_traktor', () => { const G = OYUN; G.D.para = 9.4e6; G.D.hedef = 23; yer(24, 9.4, 0.95, -0.26, 8); ilerle(40); });
    await cek('6_dukkan', () => { const G = OYUN; G.D.para = 264000; G.D.sahip = 4; G.D.alet = 4; G.panelAc('alet'); ilerle(3); });
    await cek('7_gece', () => { const G = OYUN; G.don(); G.D.sezon = 3; donem('gece'); G.D.para = 5.2e6; G.D.hedef = 20; yer(-22, 11, -0.6, -0.1, 7); ilerle(40); });
    await cek('8_kis', () => { const G = OYUN; G.D.sezon = 4; donem('kis'); G.D.hedef = 24; yer(18, 12, 0.6, -0.12, 9); ilerle(60); });
    console.log([...new Set(hata)].slice(0, 4).join('\n') || 'hata yok'); await b.close();
  }
}
