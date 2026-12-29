// Dört telefon boyunda gerçek dokunuşla oynar; göstergeler üst üste biniyor mu, düğmeler yeterince büyük mü bakar.
import assert from 'node:assert/strict';
import { ac, sayfa, bekle, kare, oyunaGir } from './tarayici.mjs';
const BOY = { yatay: [844, 390], dikey: [390, 844], kucuk: [667, 375], tablet: [1024, 768] }, { b, p: ilk } = await ac({ en: 400, boy: 300, adres: 'about:blank' }).catch(() => ({})), sorun = [];
await ilk.close().catch(() => {});
for (const [ad, [en, boy]] of Object.entries(BOY)) {
  const ctx = await b.createBrowserContext(), { p, hata } = await sayfa(ctx, { en, boy, tel: true }), D = k => p.evaluate(k), son = [];
  try {
    await bekle(900); await kare(p, `tel_${ad}_0`); assert.ok(await D("(() => { const r = document.querySelector('#baslik').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()"), 'başlık ekrana sığmıyor'); await p.tap('[data-is=takim][data-no="1"]'); await bekle(150); await kare(p, `tel_${ad}_0b`); assert.ok(await D("(() => { const r = document.querySelector('#baslik').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()"), 'zorluk adımı ekrana sığmıyor'); await p.tap('[data-is=takimDon]'); await oyunaGir(p, true); await bekle(400); assert.ok(await D('OYUN.girdi.dokun'), 'dokunmatik açılmadı');
    const c = await p.createCDPSession(), dok = (type, ...n) => c.send('Input.dispatchTouchEvent', { type, touchPoints: n.map(([x, y, id]) => ({ x, y, id })) });
    // KES düğmesi basılıyken aynı parmakla bak
    const k = await D("(() => { const r = document.querySelector('#kes').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
    await dok('touchStart', [...k, 1]); const y0 = await D('OYUN.oyuncu.yon'); for (let i = 1; i < 16; i++) { await dok('touchMove', [k[0] - i * 2, k[1] - (i % 3), 1]); await bekle(70); } await dok('touchEnd'); assert.ok(await D('OYUN.saha.kesilen') > 8, 'dokunarak kesilmedi'); assert.notEqual(await D('OYUN.oyuncu.yon'), y0, 'KES parmağı bakışı çevirmedi');
    // iki parmak: sol çubuk ile yürürken sağ parmakla bak
    const z0 = await D('[OYUN.oyuncu.x, OYUN.oyuncu.z, OYUN.oyuncu.yon]'); await dok('touchStart', [en * 0.2, boy * 0.7, 1]); await dok('touchMove', [en * 0.2, boy * 0.7 - 45, 1]); await dok('touchStart', [en * 0.2, boy * 0.7 - 45, 1], [en * 0.7, boy * 0.45, 2]); for (let i = 1; i < 8; i++) { await dok('touchMove', [en * 0.2, boy * 0.7 - 45, 1], [en * 0.7 + i * 6, boy * 0.45, 2]); await bekle(60); } await kare(p, `tel_${ad}_1`); await dok('touchEnd');
    const z1 = await D('[OYUN.oyuncu.x, OYUN.oyuncu.z, OYUN.oyuncu.yon]'); assert.ok(Math.hypot(z1[0] - z0[0], z1[1] - z0[1]) > 0.5, 'çubukla yürümedi'); assert.ok(Math.abs(z1[2] - z0[2]) > 0.1, 'yürürken bakılamadı'); await bekle(200); assert.equal(await D('OYUN.girdi.x + OYUN.girdi.y'), 0, 'çubuk takılı kaldı');
    // çakışma denetimi: en kalabalık an
    await D("OYUN.D.torba = OYUN.torbaBoy(); OYUN.oyuncu.x = -20; OYUN.oyuncu.z = 5; OYUN.D.para = 123456; OYUN.ritim = 1.2; OYUN.gorev.siparis('capraz'); OYUN.ui.bildir('Orta yuvarlak bitti!', 'Ödül ₺1.234.567, bu sezon satışlar +%10', true, 9)"); await bekle(500); await kare(p, `tel_${ad}_2`);
    const cak = await D(`(() => { const e = ['#pano', '#ust-sol', '#ust-sag', '#torba', '#kes', '#ok'].map(s => [s, document.querySelector(s).getBoundingClientRect()]).filter(([, r]) => r.width); const o = []; for (let i = 0; i < e.length; i++) { const r = e[i][1]; if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) o.push(e[i][0] + ' taşıyor'); for (let j = i + 1; j < e.length; j++) { const q = e[j][1]; if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) o.push(e[i][0] + ' × ' + e[j][0]); } } for (const d of document.querySelectorAll('#hud button')) { const r = d.getBoundingClientRect(); if (r.width && (r.height < 40 || r.width < 40)) o.push('küçük düğme ' + (d.id || d.dataset.is)); } return o; })()`); son.push(...cak);
    await p.tap('[data-is=dukkan]'); await bekle(300); await kare(p, `tel_${ad}_3`); assert.equal(await D('OYUN.kip'), 'panel'); assert.ok(await D("document.querySelector('#icerik').scrollWidth <= document.querySelector('#icerik').clientWidth + 1"), 'panel yana taşıyor'); await p.tap('[data-is=kapat]'); await p.tap('#ust-sag [data-is=menu]'); await bekle(200); await kare(p, `tel_${ad}_4`); assert.equal(await D('OYUN.kip'), 'menu');
    son.push(...hata.filter(h => !/icon from the Manifest/.test(h)));
  } catch (e) { son.push(e.message); await kare(p, `tel_${ad}_hata`).catch(() => {}); }
  console.log(ad, son.length ? son.join(' | ') : 'iyi'); sorun.push(...son); await ctx.close();
}
await b.close(); process.exitCode = sorun.length ? 1 : 0;
