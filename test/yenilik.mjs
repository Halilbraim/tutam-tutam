// Takım seçimi, tünelden çıkış, stadyum yenileme, saha görevleri, hava ve hayvanlar (1.3)
import assert from 'node:assert/strict';
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = k => p.evaluate(k), bekleKi = (k, ms = 15000) => p.waitForFunction(k, { timeout: ms, polling: 60 });
try {
  // takım: seçince renk değişir, geri dönülebilir, zorluk ancak ikinci adımda görünür
  assert.equal(await D("getComputedStyle(document.querySelector('#zorluk')).display"), 'none'); await p.keyboard.press('Enter'); assert.equal(await D('OYUN.kip'), 'baslik', 'Enter takım seçmeden başlattı');
  await p.click('[data-is=takim][data-no="3"]'); assert.equal(await D('OYUN.ayar.takim'), 3); assert.equal(await D("getComputedStyle(document.querySelector('#zorluk')).display"), 'grid'); await p.click('[data-is=takimDon]'); await p.click('[data-is=takim][data-no="1"]'); assert.equal(await D('OYUN.ayar.takim'), 1);
  // tünel: atlanmazsa kendiliğinden sahaya çıkar; içerideyken başlar, çimin yanında biter
  await p.click('[data-is=zorluk][data-no=orta]'); assert.equal(await D('OYUN.kip'), 'giris'); await bekle(250); assert.ok(await D('OYUN.oyuncu.z') < -46); assert.deepEqual(await D('OYUN.stad.yapi.kulube'), false, 'yeni oyunda stadyum eski değil');
  await bekleKi("OYUN.kip === 'oyun'"); const o = await D('[OYUN.oyuncu.x, OYUN.oyuncu.z, OYUN.girdi.kilit ? 1 : 0]'); assert.ok(Math.abs(o[1] + 34.7) < 0.6 && Math.abs(o[0] + 6) < 1.5, 'tünelden yanlış yere çıktı ' + o);
  // yenileme: parasız olmaz, bir kez alınır, satış çarpanı artar, yenileyince ve sezon değişince kalır
  await D('OYUN.D.para = 1000'); const c0 = await D('OYUN.D.yapi.length'); assert.equal(await D("OYUN.yapiAl('cati')"), false); assert.equal(await D("OYUN.yapiAl('yok')"), false); await p.keyboard.press('e'); await bekleKi("OYUN.kip === 'panel'"); await p.click('[data-is=sekme][data-no=stad]'); await p.click('[data-is=yapi][data-no=kulube]'); assert.deepEqual(await D('[OYUN.D.para, OYUN.D.yapi]'), [100, ['kulube']]); assert.equal(await D("OYUN.yapiAl('kulube')"), false);
  await p.keyboard.press('e'); await bekleKi("OYUN.kip === 'oyun'"); await bekleKi('OYUN.stad.yapi.kulube !== false'); await bekle(500); await kare(p, 'yenilik_kulube');
  await D('OYUN.saha.sifirla(); OYUN.saha.daire(10, 5, 2, 0); OYUN.D.ist.sezonSatis = 1; OYUN.oyuncu.x = -20; OYUN.oyuncu.z = 0; OYUN.gorev.siparis("dama"); OYUN.yaz()'); const g = await D('OYUN.D.gorev'); assert.equal(g.tur, 'dama'); await p.reload({ waitUntil: 'domcontentloaded' }); await bekleKi('window.OYUN?.hazir', 40000);
  assert.deepEqual(await D('[OYUN.D.yapi, OYUN.D.gorev, OYUN.ayar.takim]'), [['kulube'], g, 1], 'yenileyince kayboldu'); assert.equal(await D('OYUN.stad.yapi.kulube !== false && OYUN.stad.yapi.cati === false'), true); await p.click('#basla'); await bekleKi("OYUN.kip === 'oyun'");
  await D('OYUN.test = { kayitsiz: 1 }; OYUN.elle = true'); const ad = n => D(`(() => { for (let i = 0; i < ${n}; i++) OYUN.adim(1 / 60); })()`);
  // sipariş: istenen yönde biçilince ödül gelir; yanlış yönde gelmez
  const bic = dogru => p.evaluate(async dogru => { const G = OYUN, g = G.D.gorev, S = G.saha, k = 0.05, once = G.D.para; for (let x = g.x - g.e / 2; x < g.x + g.e / 2; x += k) for (let z = g.z - g.e / 2; z < g.z + g.e / 2; z += k) { const d = G.gorev.yon(x, z); if (d >= 0) S.daire(x, z, 0.05, dogru ? d : (d + 4) & 7); } for (let i = 0; i < 130; i++) G.adim(1 / 60); return { fark: G.D.para - once, odul: g.odul, bitti: !G.D.gorev, puan: G.D.gorevler }; }, dogru);
  let r = await bic(true); assert.ok(r.bitti && r.fark >= r.odul && r.puan.puan === 3, 'doğru desen ödüllenmedi ' + JSON.stringify(r)); assert.equal(await D('OYUN.gorev.g.children.length'), 0);
  await D('OYUN.D.para = 0; OYUN.oyuncu.x = 20; OYUN.oyuncu.z = 20; OYUN.gorev.siparis("halka")'); r = await bic(false); assert.ok(r.bitti && r.fark < r.odul * 0.2, 'yanlış desen ödüllendi ' + JSON.stringify(r)); await D('OYUN.gorev.siparis("capraz"); OYUN.gorev.birak()'); assert.equal(await D('OYUN.D.gorev'), null);
  // köstebek: yuvalar biçilmiş yerde çıkar, F ile düzelir
  await D('OYUN.saha.daire(0, 0, 14, 2); Object.assign(OYUN.oyuncu, { x: 0, z: 0 })'); await ad(120); await D('OYUN.D.para = 0'); assert.equal(await D('OYUN.gorev.kostebek()'), true); await ad(120); const n = await D('OYUN.gorev.yuva.length'); assert.ok(n >= 2);
  for (let i = 0; i < n; i++) { await D('(() => { const G = OYUN, y = G.gorev.yuva.find(q => !q.duz); if (!y) return; Object.assign(G.oyuncu, { x: y.x + 0.9, z: y.z }); G.adim(1 / 60); })()'); await p.keyboard.press('f'); } assert.equal(await D('OYUN.D.para === OYUN.gorev.yuvaOdul * ' + n), true, 'köstebek ödülü ' + await D('OYUN.D.para')); await ad(90); assert.equal(await D('OYUN.gorev.yuva.length'), 0);
  // geri sayım: yetişirse ödül, süre bitince ceza yok
  await D('OYUN.D.para = 0'); assert.equal(await D('OYUN.gorev.geriSayim()'), true); await D('OYUN.gorev.kesti(OYUN.gorev.sure.n)'); await ad(2); assert.ok(await D('OYUN.D.para > 0 && !OYUN.gorev.sure')); await D('OYUN.D.para = 0; OYUN.gorev.geriSayim(); OYUN.gorev.sure.t = 0.01'); await ad(2); assert.deepEqual(await D('[OYUN.D.para, OYUN.gorev.sure]'), [0, null]);
  // kendiliğinden görev gelir
  await D('OYUN.test.gorev = 1; OYUN.gorev.bek = 0.1; Object.assign(OYUN.oyuncu, { x: -30, z: -20 })'); await ad(30); assert.ok(await D('!!(OYUN.D.gorev || OYUN.gorev.yuva.length || OYUN.gorev.sure)'), 'görev gelmedi'); await D('OYUN.test.gorev = 0; OYUN.gorev.birak(); OYUN.gorev.yuvaSil(); OYUN.gorev.sure = null');
  // kuşlar yaklaşınca kaçar; kedi sevilir
  await D('(() => { const G = OYUN, k = G.canli.kus[0]; for (const q of G.canli.suru) q.t = 999; Object.assign(k, { hal: "yer", x: 0, y: 0, z: 0 }); Object.assign(G.oyuncu, { x: 2, z: 0 }); })()'); await ad(60); assert.notEqual(await D('OYUN.canli.kus[0].hal'), 'yer', 'kuş kaçmadı');
  await D('(() => { const G = OYUN; Object.assign(G.canli.kedi, { x: 0, z: -1.2, hal: "otur", t: 50 }); Object.assign(G.oyuncu, { x: 0, z: 0, yon: 0 }); G.adim(1 / 60); })()'); await p.keyboard.press('f'); assert.equal(await D('OYUN.canli.kedi.hal'), 'sev');
  // hava ve gün: yağmur açılıp kapanır, gece ışıklar yanar, hiçbir değer bozulmaz
  await D('OYUN.canli.yagdir(4)'); await ad(230); assert.ok(await D('OYUN.canli.yag') > 0.3); await D('OYUN.canli.yagIs = false; OYUN.canli.yagT = 9999'); await ad(900); assert.equal(await D('OYUN.canli.yag'), 0); for (const s of [0, 700, 850, 900, 1200, 1400, 1490]) { await D(`OYUN.D.ist.sezonSure = ${s}`); await ad(20); assert.ok(await D('Object.values(OYUN.stad.hal).flat().every(v => typeof v !== "number" || Number.isFinite(v))')); }
  // yeni sezon: yenilenen yerler ve görev sayısı kalır
  const e = await D('[OYUN.D.yapi, OYUN.D.gorevler]'); await D('OYUN.yeniSezon()'); assert.deepEqual(await D('[OYUN.D.yapi, OYUN.D.gorevler]'), e); assert.equal(await D('OYUN.D.sezon'), 2); assert.equal(await D('OYUN.D.gorev'), null); assert.ok(c0 === 0);
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('yenilik testi geçti');
} catch (e) { await kare(p, 'yenilik_hata'); console.error(e.message, e.stack.split('\n')[1], '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
