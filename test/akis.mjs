// Gerçek fare ve klavyeyle: başla, kes, sat, al, kaydet, sayfayı yenile, kaldığın yerden sür; ikinci sekme; kayıt dosyası.
import assert from 'node:assert/strict';
import { ac, sayfa, oyunaGir, bekle, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = k => p.evaluate(k);
const bekleKi = (k, ms = 15000) => p.waitForFunction(k, { timeout: ms, polling: 100 });
try {
  await oyunaGir(p); await bekle(300);
  // kesme: çime bakıp basılı tut, fareyi gezdir
  await p.mouse.move(640, 360); await p.mouse.down(); for (let i = 0; i < 25; i++) { await p.mouse.move(640 + (i % 2 ? 1 : -1) * 12 * (i % 7), 360 + (i % 5) * 4); await bekle(130); } await p.mouse.up();
  const kes = await D('OYUN.saha.kesilen'), once0 = await D('OYUN.D.para'); assert.ok(kes > 25, 'fareyle kesilmedi: ' + kes); assert.equal(await D('OYUN.D.torba'), kes);
  // torba dolunca kesmek durur, çim boşa gitmez
  await D('OYUN.D.torba = OYUN.torbaBoy() - 1'); await p.mouse.down(); for (let i = 0; i < 12 && await D('OYUN.D.torba < OYUN.torbaBoy()'); i++) { await p.mouse.move(640 + i * 9, 420); await bekle(250); } assert.ok(await D('OYUN.D.torba >= OYUN.torbaBoy()'), 'torba dolmadı'); const dolu = await D('OYUN.saha.kesilen'); await bekle(900); assert.equal(await D('OYUN.saha.kesilen'), dolu, 'dolu torbayla kesildi'); await p.mouse.up();
  await kare(p, 'akis_dolu');
  // geri geri yürüyüp sat
  await D('(() => { const y = OYUN.yakinMakine(), o = OYUN.oyuncu; o.yon = Math.atan2(y.x - o.x, y.z - o.z); })()'); const deg = await D("import('/src/ekonomi.js').then(E => Math.floor(OYUN.D.torbaDeger * E.carpan(OYUN.D)), () => 1)"); await p.keyboard.down('s'); await bekleKi('OYUN.D.torba === 0', 8000); await p.keyboard.up('s'); assert.ok(await D('OYUN.D.para') >= once0 + deg && deg > 0, 'satış parası eksik');
  // dükkân: klavyeyle aç, tıklayarak al
  await bekleKi('OYUN.D.hedef >= 2'); const hedef = await D('(() => { const h = OYUN.D.hedef; OYUN.D.hedef = 999; return h; })()'); /* alışverişte hedefler bekler: ilk geliştirmenin ödülü araya düşerse para hesabını şaşırtır */ await p.keyboard.press('e'); await bekleKi("OYUN.kip === 'panel'"); const af = await D("import('/src/ekonomi.js').then(E => E.aletFiyat(OYUN.D, 1), () => 0)"); /* yayındaki sürümde kaynak dosya yoktur: fiyat bilinmez, yalnız alındığına bakılır */ await D(`OYUN.D.para = ${af ? af + 140 : 1e6}; OYUN.ui.panel()`); await p.click('[data-is=alet][data-no="1"]'); assert.equal(await D('OYUN.D.alet'), 1); if (af) assert.equal(await D('OYUN.D.para'), 140); else { assert.ok(await D('OYUN.D.para') < 1e6); await D('OYUN.D.para = 140; OYUN.ui.panel()'); hata.length = 0; }
  await p.click('[data-is=sekme][data-no=yuk]'); const f = await D("+document.querySelector('[data-no=hiz][data-m]').dataset.m"); await p.click('[data-no=hiz][data-m]'); assert.equal(await D('OYUN.D.para'), 140 - f); assert.equal(await D('OYUN.D.yuk.hiz'), 1);
  await p.click('[data-is=alet]').catch(() => {}); await D('OYUN.D.para = 0; OYUN.ui.panel()'); await p.click('[data-no=torba][data-m]'); assert.equal(await D('OYUN.D.para'), 0, 'parasız alındı');
  for (const s of ['yard', 'stad', 'saha', 'esya', 'alet']) { await p.click(`[data-is=sekme][data-no=${s}]`); assert.ok(await D("document.querySelector('#icerik').textContent.length") > 60); }
  await p.keyboard.press('e'); await bekleKi("OYUN.kip === 'oyun'"); await D(`OYUN.D.hedef = ${hedef}`); await bekleKi('OYUN.D.hedef > 3'); /* iki hedef birden tamam: ödülleri şimdi gelir */
  // yenile: aynı yerden devam
  await D('OYUN.saha.sifirla(); OYUN.kesildi(OYUN.saha.daire(5, 5, 3, 2, 60), 5, 5, true)'); await bekle(1200); /* bekleyen hedef ödülü verilsin */ await D('OYUN.D.para = 777'); const once = await D('({ k: OYUN.saha.kesilen, p: OYUN.D.para, a: OYUN.D.alet, t: OYUN.D.torba, d: OYUN.D.torbaDeger, h: OYUN.saha.yaz() })');
  await p.reload({ waitUntil: 'domcontentloaded' }); await bekleKi('window.OYUN?.hazir', 40000);
  const sonra = await D('({ k: OYUN.saha.kesilen, p: OYUN.D.para, a: OYUN.D.alet, t: OYUN.D.torba, d: OYUN.D.torbaDeger, h: OYUN.saha.yaz() })'); assert.deepEqual(sonra, once, 'yenileyince ilerleme değişti'); assert.match(await D("document.querySelector('#basla').textContent"), /Devam et/);
  // bozuk yuva: öteki sağlam yuvadan açılır
  await p.click('#basla'); await bekle(700); await D('OYUN.D.para = 777; OYUN.yaz(); OYUN.yaz()'); await D("(() => { OYUN.kapali = true; const a = localStorage.getItem('tutam-tutam:a'); localStorage.setItem('tutam-tutam:a', a.slice(0, a.length >> 1)); })()"); await p.reload({ waitUntil: 'domcontentloaded' }); await bekleKi('window.OYUN?.hazir', 40000); assert.equal(await D('OYUN.D.para'), 777, 'bozuk yuvadan kurtulamadı');
  // kaydı dışarı ver, baştan başla, geri yükle
  await p.click('#basla'); await bekleKi("OYUN.kip === 'oyun'"); const metin = await D("(() => { let m; const e = URL.createObjectURL; URL.createObjectURL = b => { m = b; return e.call(URL, b); }; HTMLAnchorElement.prototype.click = () => {}; OYUN.disariVer(); return m.text(); })()");
  await D('OYUN.menuAc()'); await p.click('[data-is=ayarSekme][data-no=kayit]'); await p.click('#menu [data-is=sil]'); await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded' }), p.click('#menu [data-is=sil]')]); await bekleKi('window.OYUN?.hazir', 40000); assert.equal(await D('OYUN.saha.kesilen'), 0, 'silinmedi');
  await D(`OYUN.menuAc(); OYUN.iceriAl('bozuk')`); assert.equal(await D('OYUN.saha.kesilen'), 0); await p.evaluate(m => OYUN.iceriAl(m), metin); assert.equal(await D('OYUN.saha.kesilen'), once.k, 'dosyadan yüklenmedi'); assert.equal(await D('OYUN.D.para'), 777);
  // yokken: yardımcılar çalışır, sınır aşılmaz
  await D("(() => { OYUN.D.yuk.koyun = 3; OYUN.yaz(); const y = ['a', 'b'].map(i => 'tutam-tutam:' + i); OYUN.kapali = true; })()"); await p.evaluateOnNewDocument('const s = Date.now; Date.now = () => s() + 3600e3'); await p.reload({ waitUntil: 'domcontentloaded' }); await bekleKi('window.OYUN?.hazir', 40000);
  const y = await D('OYUN.yokken'); assert.ok(y && y.n > 1000 && y.para > 0, 'yokken çalışmadı ' + JSON.stringify(y)); assert.equal(await D('OYUN.saha.kesilen'), once.k + y.n); await p.click('#basla'); await bekle(500); await kare(p, 'akis_yokken');
  // ikinci sekme açılınca eskisi durur ve bir daha kaydetmez
  const iki = await sayfa(b, { en: 900, boy: 600 }); hata.push(...iki.hata); await bekleKi('OYUN.kapali === true'); await kare(p, 'akis_sekme'); assert.equal(await iki.p.evaluate('OYUN.kip'), 'baslik'); await iki.p.close();
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('akış testi geçti');
} catch (e) { await kare(p, 'akis_hata'); console.error(e.message, '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
