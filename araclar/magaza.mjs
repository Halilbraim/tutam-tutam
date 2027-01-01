// Steam mağaza görselleri, oyunun kendi sahnesinden. ekran görüntüleri: `node araclar/magaza.mjs tr|en [ad…]` -> magaza/ekran_*/. Kapaklar araclar/kapak.mjs'te. Geliştirme sunucusu açık olmalı.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ac, bekle } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), [dil = 'tr', ...ad] = process.argv.slice(2);
/** Sayfaya sahne yardımcılarını koyar: en iyi görüntü, elle ilerletilen zaman, yarısı biçilmiş saha */
export async function hazirla(p) {
  await p.evaluate(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.ayar.gor = '0'; G.ayar.olcek = 'tam'; if (G.kip === 'baslik') G.yeniBasla('orta'); G.elle = true; if (G.kip === 'giris') G.girisBitir(); G.ayar.bas = {}; G.bas = 0; G.goruntu(); G.D.ipucu = 99; G.D.hedef = 4; for (const q of ['#yukleniyor', '#ok']) document.querySelector(q).style.display = 'none'; const S = G.saha; Object.defineProperty(G.girdi, 'duyar', { get: () => 0, set() {} }); // bilgisayarı kullananın faresi çekime karışmasın
    window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) G.adim(d); G.ciz(); };
    window.yer = (x, z, yon, egim, al) => { if (al !== undefined) { G.D.sahip = Math.max(G.D.sahip, al); G.D.alet = al; } const o = G.oyuncu; o.x = x; o.z = z; o.yon = o.govde = yon; o.egim = egim; o.egimD = Math.min(egim, -0.2); o.vx = o.vz = 0; G.alet.eski = null; ilerle(4); };
    /** Şeritli biçilmiş dikdörtgen (metre) */
    window.bic = (x0, z0, x1, z1, g = 1) => { for (let z = z0, k = 0; z < z1 - 0.01; z += g * 2, k++) { S.sifirla(); S.serit(k % 2 ? x1 : x0, z + g, k % 2 ? x0 : x1, z + g, k % 2 ? Math.PI : 0, g * 1.01, 0.1, k % 2 ? 4 : 0); } S.sifirla(); };
    window.bicDik = (x0, z0, x1, z1, g = 1) => { for (let x = x0, k = 0; x < x1 - 0.01; x += g * 2, k++) { S.sifirla(); S.serit(x + g, k % 2 ? z1 : z0, x + g, k % 2 ? z0 : z1, k % 2 ? Math.PI / 2 : -Math.PI / 2, g * 1.01, 0.1, k % 2 ? 6 : 2); } S.sifirla(); };
    /** Dikdörtgende yalnız son kat kalır: bir geçiş çimin tek katını aldığı için makinenin izi ancak son geçişte belli olur */
    window.sonKat = (x0, z0, x1, z1) => { S.sifirla(S.kat - 1); S._tara(x0, z0, x1, z1, 6, Infinity, () => true); S.sifirla(); };
    window.onar = () => { G.D.yapi = ['kulube', 'bayrak', 'duvar', 'alt', 'pist', 'isik', 'ust', 'led', 'skor', 'cati']; G.stad.yapiKur(G.D.yapi); ilerle(2); };
    /** Günün saati (sn): 60 gündüz, 850 gün batımı, 1000 gece */ window.saat = s => { G.D.ist.sezonSure = s; ilerle(20); }; window.hud = v => { document.querySelector('#hud').style.display = v ? '' : 'none'; };
  });
}
const yaz = (y, d) => { mkdirSync((kok + 'magaza/' + y).replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(kok + 'magaza/' + y, d); console.log(y, (d.length / 1024).toFixed(0) + ' KB'); };
if (/magaza\.mjs$/.test(process.argv[1] || '')) {
  const secili = a => !ad.length || ad.some(q => a.startsWith(q));
  const { b, p, hata } = await ac({ en: 1920, boy: 1080, adres: 'about:blank' }); await p.evaluateOnNewDocument(d => { try { localStorage.setItem('tutam-tutam:ayar', JSON.stringify({ takim: 5, dil: d, gor: '0' })); } catch { /* boş sayfa */ } }, dil); await p.goto(process.env.ADRES || 'http://127.0.0.1:5198/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); await hazirla(p); await p.addStyleTag({ content: '#basari { display: none !important; }' });
  if (await p.evaluate('document.documentElement.lang') !== dil) throw Error('dil tutmadı');
  const cek = async (y, f) => { await p.evaluate(f); if (!secili(y)) return; // sahne bir öncekinin üstüne kurulur, seçilmeyen de çalışır
    await p.evaluate(() => { for (const e of document.querySelectorAll('#bildirim > *, #basari > *, .uc')) e.remove(); OYUN.ciz(); }); await bekle(120); yaz(`ekran_${dil}/${y}.jpg`, await p.screenshot({ type: 'jpeg', quality: 93 })); };
  await cek('1_tirnak_makasi', () => { const G = OYUN; onar(); G.D.para = 38; G.D.hedef = 0; G.gosterPara = 38; G.saha.sifirla(); G.saha.daire(0.35, 17.6, 0.3, 2, 40); G.saha.sifirla(); yer(0, 19.2, 0, -0.62, 0); G.girdi.fareD = true; ilerle(64); G.girdi.fareD = false; });
  await cek('2_tirpan', () => { const G = OYUN; G.D.para = 41200; G.D.hedef = 17; G.D.esya = G.D.esyaSezon = Array.from({ length: 16 }, (_, i) => i); G.D.yuk = { torba: 6, hiz: 4, genislik: 3, fiyat: 4, koyun: 4 }; G.saha.sifirla(); G.saha.daire(4, 27, 5.5, 3); yer(5, 26.5, 0.35, -0.3, 6); G.girdi.fareD = true; ilerle(130); G.girdi.fareD = false; });
  await cek('3_cizgiler', () => { const G = OYUN; G.D.para = 684000; G.D.hedef = 28; G.D.torba = 0; G.D.yuk = { torba: 14, hiz: 12, genislik: 10, fiyat: 4, koyun: 4 }; bicDik(-57, -35.9, 57, 8, 1.3); sonKat(-57, 8, 57, 19); yer(11, 17.5, 0.35, -0.24, 10); G.girdi.fareD = true; G.girdi.tus.KeyW = 1; ilerle(400); G.girdi.birak(); });
  await cek('4_surunun_isi', () => { const G = OYUN; G.D.yuk.koyun = 8; G.D.yuk.robot = 3; ilerle(30); yer(-14, 12, 0.35, -0.16, 10); const l = G.yardim.l || G.yardim.liste || []; l.forEach((k, i) => { k.x = -15 + (i % 4) * 2.6 - 1; k.z = 6.5 - Math.floor(i / 4) * 2.4; }); ilerle(40); });
  await cek('5_traktor', () => { const G = OYUN; G.D.para = 9.4e6; G.D.hedef = 37; G.D.torba = 0; yer(30, 15.5, 0.95, -0.26, 13); G.girdi.fareD = true; G.girdi.tus.KeyW = 1; ilerle(600); G.girdi.birak(); });
  await cek('6_dukkan', () => { const G = OYUN; G.D.para = 264000; G.D.sahip = 6; G.D.alet = 6; G.panelAc('alet'); ilerle(3); });
  await cek('7_gece', () => { const G = OYUN; G.don(); saat(1000); G.D.para = 5.2e6; G.D.hedef = 37; yer(-22, 11, -0.6, -0.1, 10); ilerle(40); });
  await cek('8_gun_batimi', () => { const G = OYUN; saat(840); G.D.hedef = 42; G.D.torba = 0; sonKat(-8, 19.1, 34, 30); yer(18, 23, 0.5, -0.12, 15); G.girdi.fareD = true; G.girdi.tus.KeyW = 1; ilerle(1800); G.girdi.birak(); });
  console.log([...new Set(hata)].slice(0, 4).join('\n') || 'hata yok'); await b.close();
}
