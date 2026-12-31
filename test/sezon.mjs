// Sezonlar: başta seçilen sayı, sıfırlanmadan geçiş, final ekranı; 2.2 ve öncesinin kaydı; sarı-lacivertin kupası. `node test/sezon.mjs`
import assert from 'node:assert/strict';
import { ac, bekle, kare } from './tarayici.mjs';
import { Saha, boyutKur, TOPLAM } from '../src/saha.js';
import * as E from '../src/ekonomi.js';
import { kayit } from '../src/kayit.js';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = (k, ...a) => p.evaluate(k, ...a);
try {
  await p.click('[data-is=takim][data-no="1"]'); await p.click('[data-is=zorluk][data-no=kolay]'); await p.click('[data-is=sezonSec][data-no="2"]');
  await D(() => { const G = OYUN; G.elle = true; G.ses.c?.suspend(); window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) G.adim(d); }; ilerle(700); });
  assert.deepEqual(await D('[OYUN.D.zorluk, OYUN.D.kat, OYUN.D.sezonHedef, OYUN.D.takim0, OYUN.D.sezon, OYUN.kip]'), ['kolay', 3, 2, 1, 1, 'oyun']);
  // yarım kesilmiş çim kayıttan aynı döner
  const once = await D(() => { const G = OYUN, S = G.saha; for (let i = 0; i < 40; i++) { S.sifirla(1); S.serp(10 + i * 0.3, 5, 0.6, i % 8, 90); } S.sifirla(1); S.gecis([-20, 0, 1, 0], -10, 0, 1, 0, 0.6, 0); G.D.para = 12345; G.D.sahip = G.D.alet = 4; G.D.yuk = { hiz: 9, koyun: 2 }; G.yaz(); return [S.kesilen, S.yaz()]; });
  await p.reload(); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); assert.deepEqual(await D('[OYUN.saha.kesilen, OYUN.saha.yaz()]'), once, 'katlar kayıtta değişti'); await D(() => { OYUN.basla(); OYUN.elle = true; OYUN.ses.c?.suspend(); window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) OYUN.adim(d); }; ilerle(400); });
  // sarı-lacivertle başlayan kupayı bulur
  const bul = takim0 => D(takim0 => { const G = OYUN; G.D.takim0 = takim0; const e = G.esyalar.find(q => q.i === 15); e.alindi = false; G.D.esya = G.D.esya.filter(i => i !== 15); G.D.esyaSezon = []; G.saha.sifirla(); G.saha.daire(e.x, e.z, 1.2, 0); G.oyuncu.x = e.x; G.oyuncu.z = e.z; const kip = G.kip; document.querySelector('#bildirim').textContent = ''; for (let i = 0; i < 90; i++) { G.adim(1 / 60); G.D.torba = 0; } G.ciz(); G.ciz(); return [kip, document.querySelector('#bildirim').textContent, G.D.esya.includes(15)]; }, takim0);
  let s = await bul(1); assert.match(s[1], /13 yıllık kupa, sonunda buldun!/); assert.ok(s[2]); await bekle(400); await kare(p, 'sezon_kupa'); s = await bul(0); assert.doesNotMatch(s[1], /13 yıllık/); assert.match(s[1], /buldun/);
  // saha biter: ekran, sıradaki sezona geçiş; hiçbir şey sıfırlanmaz
  const bitir = () => D(() => { const G = OYUN; ilerle(700); G.D.yuk = { ...G.D.yuk, koyun: 0 }; G.saha.sifirla(); G.saha.daire(0, 0, 200, 0); G.kesildi(G.saha.s, 0, 0, true); ilerle(700); return [G.kip, G.D.bitti, G.D.kupa, document.querySelector('#son h2').textContent, document.querySelector('#son [data-is=sezon]').textContent]; });
  assert.deepEqual(await bitir(), ['son', true, 4, 'Saha hazır', '2. sezonu başlat']); await bekle(300); await kare(p, 'sezon_son1');
  const eski = await D('({ para: OYUN.D.para, deger: OYUN.D.torba, sahip: OYUN.D.sahip, yuk: { ...OYUN.D.yuk }, esya: OYUN.D.esya.length, kesilen: OYUN.D.ist.kesilen })'); await p.click('#son [data-is=sezon]');
  const y = await D('({ para: OYUN.D.para, sahip: OYUN.D.sahip, yuk: OYUN.D.yuk, esya: OYUN.D.esya.length, kesilen: OYUN.D.ist.kesilen, sezon: OYUN.D.sezon, bitti: OYUN.D.bitti, saha: OYUN.saha.kesilen, torba: OYUN.D.torba, kip: OYUN.kip, bolum: OYUN.D.bolum.length })'); assert.ok(y.para >= eski.para, 'para gitti'); assert.deepEqual([y.sahip, y.yuk, y.esya, y.kesilen], [eski.sahip, eski.yuk, eski.esya, eski.kesilen]); assert.deepEqual([y.sezon, y.bitti, y.saha, y.torba, y.kip, y.bolum], [2, false, 0, 0, 'giris', 0]);
  // seçilen son sezon: oyun biter, isteyen sürdürür
  const son = await bitir(); assert.deepEqual([son[0], son[3], son[4]], ['son', 'Oyunu bitirdin', 'Bir sezon daha oyna']); await bekle(300); await kare(p, 'sezon_son2'); await p.click('#son [data-is=sezon]'); assert.deepEqual(await D('[OYUN.D.sezon, OYUN.D.sezonHedef, OYUN.kip]'), [3, 3, 'giris']);
  // 2.2'nin kaydı: eski sıklık, eski fiyatlar, aynı kesik yerler
  boyutKur('orta', 1); E.zorlukSec('orta', 1); const S = new Saha(); S.kur(77); S.sifirla(); S.daire(4, 4, 6, 2); const d = { ...E.yeniOyun(), tohum: 77, para: 4321, sahip: 5, alet: 5, sezon: 2, yuk: { hiz: 3 }, bant: 1 }; for (const k of ['kat', 'sezonHedef', 'takim0', 'surekli']) delete d[k]; const f = [E.aletFiyat(d, 6), E.maliyet(d, 'hiz')], dosya = kayit.disari(d, S);
  await D(m => OYUN.iceriAl(m), dosya); const r = await D(async () => { const E = await import('/src/ekonomi.js'), s = await import('/src/saha.js'), G = OYUN; return { kat: s.KAT, top: s.TUTAM, kes: G.saha.kesilen, para: G.D.para, hedef: G.D.sezonHedef, f: [E.aletFiyat(G.D, 6), E.maliyet(G.D, 'hiz')] }; });
  assert.deepEqual(r, { kat: 1, top: TOPLAM, kes: S.kesilen, para: 4321, hedef: 4, f }, 'eski kayıt ' + JSON.stringify(r)); await D(() => { OYUN.basla(); ilerle(400); }); await p.reload(); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); assert.equal(await D('OYUN.saha.kat'), 1);
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('sezon testi geçti');
} catch (e) { await kare(p, 'sezon_hata'); console.error(e.message, e.stack.split('\n').find(l => /sezon\.mjs/.test(l)), '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
