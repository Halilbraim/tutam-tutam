// Arayüz ekranları: başlık, oyun, dükkân sekmeleri, mola, sezon sonu ve ürün resimleri
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1440, boy: 810 }); const e = k => p.evaluate(k);
await bekle(900); await kare(p, 'u_baslik'); await e("OYUN.ui.baslik(true)"); await bekle(150); await kare(p, 'u_baslik2');
await e("OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta'); Object.assign(OYUN.D, { para: 18420, sahip: 6, alet: 6, hedef: 6, torba: 210, torbaDeger: 640, esya: [0, 3, 5] }); OYUN.D.yuk = { hiz: 3, torba: 4, koyun: 2, fiyat: 5 }; OYUN.D.ist.gol = 7; OYUN.oyuncu.x = -9; OYUN.oyuncu.z = 34.2; OYUN.oyuncu.yon = 2.6; OYUN.oyuncu.egim = -.05"); await bekle(1500); await kare(p, 'u_oyun');
for (const s of ['alet', 'yuk', 'yard', 'stad', 'saha', 'esya', 'basari']) { await e(`OYUN.kip === 'oyun' && OYUN.panelAc(); OYUN.ui.sekme = '${s}'; OYUN.ui.panel(true)`); await bekle(250); await kare(p, 'u_' + s); }
await e("OYUN.D.bitti = true; OYUN.ui.sekme = 'kupa'; OYUN.ui.panel(true)"); await bekle(200); await kare(p, 'u_kupa'); await e('OYUN.don(); OYUN.menuAc()'); await bekle(200); await kare(p, 'u_menu');
await e("OYUN.don(); (() => { const o = OYUN.oyuncu; o.x = -9; o.z = 34.2; })(); document.body.dataset.kip = 'son'; OYUN.kip = 'son'; OYUN.ui.son()"); await bekle(900); await kare(p, 'u_son');
// bütün ürün resimleri yan yana
await p.evaluate(async () => { const { resim } = await import('/src/resim.js'), d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:9;background:#161c19;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px'; for (const a of ['tirnak', 'kagit', 'cim', 'cit', 'akulu', 'orak', 'tirpan', 'budayici', 'misina', 'itmeli', 'motorlu', 'silindirli', 'sifir', 'traktor', 'kanatli', 'bicer', 'koyun', 'robot', 'dron']) { const i = new Image(); i.src = resim(OYUN, a); i.style.width = '100%'; d.append(i); } document.body.append(d); }); await bekle(300); await kare(p, 'u_resim');
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
