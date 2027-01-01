// Tek sahalı oyunun sonu: dönüm noktaları, bitiş ekranı, tamamlanma yüzdesi; sezonlu eski kayıtlar (3.1 ve öncesi), 2.2'nin tek kat çimi; sarı-lacivertin kupası. `node test/bitis.mjs`
import assert from 'node:assert/strict';
import { ac, bekle, kare } from './tarayici.mjs';
import { Saha, boyutKur, TOPLAM } from '../src/saha.js';
import * as E from '../src/ekonomi.js';
import { kayit } from '../src/kayit.js';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = (k, ...a) => p.evaluate(k, ...a), hazir = () => p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 });
const kur = () => D(() => { const G = OYUN; if (G.kip === 'baslik') G.basla(); G.elle = true; G.ses.c?.suspend(); window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) G.adim(d); }; ilerle(400); });
try {
  // iki adımda başlar: takım, zorluk
  await p.click('[data-is=takim][data-no="1"]'); assert.equal(await D("document.querySelectorAll('[data-is=sezonSec]').length"), 0); assert.doesNotMatch(await D('document.body.innerText'), /sezon/i); await p.click('[data-is=zorluk][data-no=kolay]'); await kur(); await D('ilerle(400)');
  assert.deepEqual(await D('[OYUN.D.zorluk, OYUN.D.kat, OYUN.D.takim0, OYUN.D.sezon, OYUN.kip, OYUN.gun()]'), ['kolay', 3, 1, 1, 'oyun', 1]);
  // yarım kesilmiş çim kayıttan aynı döner
  const once = await D(() => { const G = OYUN, S = G.saha; for (let i = 0; i < 40; i++) { S.sifirla(1); S.serp(10 + i * 0.3, 5, 0.6, i % 8, 90); } S.sifirla(1); S.gecis([-20, 0, 1, 0], -10, 0, 1, 0, 0.6, 0); G.D.para = 12345; G.D.sahip = G.D.alet = 4; G.D.yuk = { hiz: 9, koyun: 2 }; G.yaz(); return [S.kesilen, S.yaz()]; });
  await p.reload(); await hazir(); assert.deepEqual(await D('[OYUN.saha.kesilen, OYUN.saha.yaz()]'), once, 'katlar kayıtta değişti'); await kur();
  // sarı-lacivertle başlayan kupayı bulur
  const bul = takim0 => D(takim0 => { const G = OYUN; G.D.takim0 = takim0; const e = G.esyalar.find(q => q.i === 15); e.alindi = false; G.D.esya = G.D.esya.filter(i => i !== 15); G.D.esyaSezon = []; G.saha.sifirla(); G.saha.daire(e.x, e.z, 1.2, 0); G.oyuncu.x = e.x; G.oyuncu.z = e.z; const kip = G.kip; document.querySelector('#bildirim').textContent = ''; for (let i = 0; i < 90; i++) { G.adim(1 / 60); G.D.torba = 0; } G.ciz(); G.ciz(); return [kip, document.querySelector('#bildirim').textContent, G.D.esya.includes(15)]; }, takim0);
  let s = await bul(1); assert.match(s[1], /13 yıllık kupa, sonunda buldun!/); assert.ok(s[2]); await bekle(400); await kare(p, 'bitis_kupa'); s = await bul(0); assert.doesNotMatch(s[1], /13 yıllık/); assert.match(s[1], /buldun/);
  // dönüm noktası bir kez kutlanır, yeniden açınca bir daha gelmez
  const yarim = () => D(() => { const G = OYUN, S = G.saha; document.querySelector('#bildirim').textContent = ''; G.D.yuk = {}; const n = Math.round((S.kalan + S.kesilen) * 0.5) - S.kesilen; if (n > 0) { S.sifirla(); S.derin = Infinity; S._tara(-1e3, -1e3, 1e3, 1e3, 0, n, () => true); S.sifirla(); } ilerle(40); return document.querySelector('#bildirim').textContent; });
  assert.match(await yarim(), /Devre arası/i); await D('OYUN.ciz()'); await bekle(300); await kare(p, 'bitis_yari'); assert.doesNotMatch(await yarim(), /Devre arası/i); await D('OYUN.yaz()'); await p.reload(); await hazir(); await kur(); assert.doesNotMatch(await yarim(), /Devre arası/i, 'dönüm noktası yeniden geldi');
  // saha biter: ekran, tamamlanma; oyun kapanıp açılınca bitmiş saha yerinde durur, para ve aletler kalır
  const son = await D(() => { const G = OYUN; ilerle(700); G.saha.sifirla(); G.saha.daire(0, 0, 200, 0); G.kesildi(G.saha.s, 0, 0, true); ilerle(700); return [G.kip, G.D.bitti, document.querySelector('#son h2').textContent, document.querySelector('#son').textContent]; });
  assert.deepEqual(son.slice(0, 3), ['son', true, 'Saha hazır']); assert.doesNotMatch(son[3], /sezon|kupa/i); assert.match(son[3], /Tamamlandı/i); await D('OYUN.ciz()'); await bekle(500); await kare(p, 'bitis_son');
  await p.click('#son [data-is=sahaAc]'); await bekle(200); assert.equal(await D('OYUN.kip'), 'panel'); assert.match(await D("document.querySelector('#panel .genel').textContent"), /Stadyum/); assert.equal(await D("!!document.querySelector('[data-is=sekme][data-no=kupa]')"), false, 'yeni oyunda kupalar sayfası var'); await kare(p, 'bitis_saha'); await D('OYUN.don()');
  const eski = await D('OYUN.yaz(), { para: OYUN.D.para, sahip: OYUN.D.sahip }'); await p.reload(); await hazir(); await kur(); assert.deepEqual(await D('[OYUN.kip, OYUN.D.bitti, OYUN.saha.kalan, OYUN.D.sahip]'), ['oyun', true, 0, eski.sahip]); assert.ok(await D('OYUN.D.para') >= eski.para);
  // 3.1'in ikinci sezondaki kaydı: para, kupa, fiyatlar ve hedefler olduğu gibi, kupalar harcanabilir
  boyutKur('kolay', 3); E.zorlukSec('kolay'); const S3 = new Saha(); S3.kur(55); S3.sifirla(); S3.daire(4, 4, 6, 2); const d3 = { ...E.yeniOyun(), tohum: 55, para: 9876, sahip: 9, alet: 9, sezon: 3, sezonHedef: 4, surekli: true, mevsim: 2, kupa: 3, kupaYuk: { miras: 2, marka: 1 }, yuk: { hiz: 30, torba: 12 }, gecmis: [{ s: 1, z: 'kolay', t: 3600 }], hedef: 2 }, f3 = [E.carpan(d3), E.torbaBoy(d3), E.maliyet(d3, 'hiz')];
  await D(m => OYUN.iceriAl(m), kayit.disari(d3, S3)); await kur(); const r3 = await D(async () => { const E = await import('/src/ekonomi.js'), G = OYUN; return { kes: G.saha.kesilen, para: G.D.para, sezon: G.D.sezon, hedef: G.D.hedef, kupa: G.D.kupa, f: [E.carpan(G.D), E.torbaBoy(G.D), E.maliyet(G.D, 'hiz')] }; }); assert.deepEqual([r3.kes, r3.sezon, r3.kupa, r3.f], [S3.kesilen, 3, 3, f3], 'sezonlu eski kayıt ' + JSON.stringify(r3)); assert.ok(r3.para >= 9876);
  await D("OYUN.panelAc('kupa')"); await p.click('[data-is=kupa][data-no=marka]'); assert.deepEqual(await D('[OYUN.D.kupa, OYUN.D.kupaYuk.marka]'), [1, 2]); await kare(p, 'bitis_eski_kupa'); await D('OYUN.don()');
  // 2.2'nin kaydı: eski sıklık, eski fiyatlar, aynı kesik yerler
  boyutKur('orta', 1); E.zorlukSec('orta', 1); const S = new Saha(); S.kur(77); S.sifirla(); S.daire(4, 4, 6, 2); const d = { ...E.yeniOyun(), tohum: 77, para: 4321, sahip: 5, alet: 5, sezon: 2, yuk: { hiz: 3 }, bant: 1 }; for (const k of ['kat', 'gece', 'takim0']) delete d[k]; const f = [E.aletFiyat(d, 6), E.maliyet(d, 'hiz')], dosya = kayit.disari(d, S);
  await D(m => OYUN.iceriAl(m), dosya); const r = await D(async () => { const E = await import('/src/ekonomi.js'), s = await import('/src/saha.js'), G = OYUN; return { kat: s.KAT, top: s.TUTAM, kes: G.saha.kesilen, para: G.D.para, f: [E.aletFiyat(G.D, 6), E.maliyet(G.D, 'hiz')] }; });
  assert.deepEqual(r, { kat: 1, top: TOPLAM, kes: S.kesilen, para: 4321, f }, 'eski kayıt ' + JSON.stringify(r)); await kur(); await p.reload(); await hazir(); assert.equal(await D('OYUN.saha.kat'), 1);
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('bitiş testi geçti');
} catch (e) { await kare(p, 'bitis_hata'); console.error(e.message, e.stack.split('\n').find(l => /bitis\.mjs/.test(l)), '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
