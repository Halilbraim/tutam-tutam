// Karakter oluşturma: seçenekler, kayıt denetimi, kurulum adımı, oyunun ortasında değiştirme. node test/gorunum.mjs
import assert from 'node:assert/strict';
import { GORUNUM, BICIMLER, RENKLER, SAYFALAR, RESIM, gorunumTemiz, gorunumRastgele } from '../src/gorunum.js';
import { ac, bekle, kare } from './tarayici.mjs';
// bozuk, eksik ya da yabancı değerler varsayılana döner
for (const o of [null, undefined, 'bozuk', 7, [], {}]) assert.deepEqual(gorunumTemiz(o), GORUNUM); assert.deepEqual(gorunumTemiz({ ust: 'zırh', ten: 'red;}', sac: 'afro', fazla: 1, cil: '1' }), { ...GORUNUM, sac: 'afro' });
for (const k in GORUNUM) { const l = (BICIMLER[k] || RENKLER[k]).map(q => q[0]); assert.ok(l.includes(GORUNUM[k]), 'varsayılan listede yok ' + k); assert.equal(new Set(l).size, l.length, 'yinelenen ' + k); }
{ const no = Object.values(BICIMLER).flat().filter(q => q.length > 2).map(q => q[2]); assert.deepEqual(no, no.map((_, i) => i), 'resim sırası'); assert.ok(no.length <= RESIM[0] * RESIM[1]); const s = Object.values(SAYFALAR).flatMap(q => q.satir).flatMap(q => Array.isArray(q[0]) ? q : [q]).map(q => q[0]); assert.deepEqual([...s].sort(), Object.keys(GORUNUM).sort(), 'sayfalarda eksik seçenek'); }
for (let i = 0; i < 400; i++) { const o = gorunumRastgele(); assert.deepEqual(gorunumTemiz(o), o, 'rastgele geçersiz'); }

const { b, p, hata } = await ac({ en: 1280, boy: 720 });
const D = f => p.evaluate(f), adim = () => D(() => document.body.dataset.adim), sayi = () => D(() => { for (let i = 0; i < 6; i++) OYUN.adim(1 / 60); OYUN.ciz(); });
try {
  // kurulum: takım, karakter, zorluk; her düğme basılabilir ve karaktere işler
  await p.click('#basla'); assert.equal(await adim(), 'takim'); await p.click('[data-is=ileri]'); assert.equal(await adim(), 'kisi'); await D(() => { OYUN.elle = true; });
  const kotu = await D(() => { const G = OYUN, l = []; for (const s of document.querySelectorAll('[data-is=kisiSekme]')) { const sn = s.dataset.no; document.querySelector(`[data-is=kisiSekme][data-no=${sn}]`).click(); for (const no of [...document.querySelectorAll('[data-is=kisi]')].map(q => q.dataset.no)) { const e = document.querySelector(`[data-is=kisi][data-no="${no}"]`); if (!e) continue; e.click(); for (let i = 0; i < 2; i++) G.adim(1 / 60); const [k, v] = no.split(':'); if (String(G.D.kisi[k]) !== v || String(G.alet.yaya.k.gor[k]) !== v) l.push('işlemedi ' + no); if (!document.querySelector(`[data-is=kisi][data-no="${no}"].secili`)) l.push('seçili görünmüyor ' + no); } } G.ciz(); return l; });
  assert.deepEqual(kotu, []); assert.ok(await D(() => OYUN.alet.yaya.g.visible && OYUN.alet.yaya.k.yuz.layers.isEnabled(0)), 'karakter görünmüyor');
  // sürükleyince döner, panelin üstünde dönmez
  await D(() => { OYUN.vitrin.hiz = 0; }); let y0 = await D(() => OYUN.vitrin.yon); await p.mouse.move(1000, 300); await p.mouse.down(); await p.mouse.move(1100, 300, { steps: 4 }); await p.mouse.up(); assert.ok(Math.abs(await D(() => OYUN.vitrin.yon) - y0) > 0.3, 'dönmedi');
  await D(() => { OYUN.vitrin.hiz = 0; }); y0 = await D(() => OYUN.vitrin.yon); await p.mouse.move(60, 560); await p.mouse.down(); await p.mouse.move(200, 560, { steps: 4 }); await p.mouse.up(); assert.equal(await D(() => OYUN.vitrin.yon), y0, 'panelde döndü');
  // kol: LB RB sayfa değiştirir, yön tuşu düğmeler arasında gezer
  await p.click('[data-is=kisiSekme][data-no=beden]'); assert.deepEqual(await D(() => { const k = OYUN.kol; k.sekme(1); const a = OYUN.ui.kisiS; k.ilk(); const o = document.activeElement.dataset.no; k.git(1, 0); return [a, o !== document.activeElement.dataset.no]; }), ['yuz', true]);
  // rastgele, geri, ileri: seçim korunur; zorluk değişince de
  await p.click('[data-is=rastgele]'); await sayi(); const g = await D(() => JSON.stringify(OYUN.D.kisi)); await p.keyboard.press('Escape'); assert.equal(await adim(), 'takim'); assert.equal(await D(() => OYUN.vitrin.acik || OYUN.alet.yaya.g.visible), false, 'vitrin kapanmadı'); await p.click('[data-is=ileri]'); await p.click('[data-is=ileri]'); assert.equal(await adim(), 'zorluk'); await p.click('[data-is=zorluk][data-no=kolay]'); await p.click('[data-is=ileri]');
  assert.equal(await D(() => JSON.stringify(OYUN.D.kisi)), g); assert.equal(await D(() => OYUN.D.zorluk), 'kolay'); await D(() => { OYUN.girisBitir(); for (let i = 0; i < 90; i++) OYUN.adim(1 / 60); OYUN.yaz(); });
  // oyunun ortasında: vazgeçince eskisi, tamam deyince yenisi kalır; kamera yerine döner
  const kam = () => D(() => [...OYUN.kam.position.toArray(), OYUN.kam.fov].map(x => +x.toFixed(3))); await D(() => OYUN.menuAc()); await sayi(); const k0 = await kam(); await p.click('[data-is=kisiAc]'); await sayi(); assert.notDeepEqual(await kam(), k0); await p.click('[data-is=rastgele]'); await sayi(); await p.keyboard.press('Escape'); await sayi(); assert.equal(await D(() => JSON.stringify(OYUN.D.kisi)), g, 'vazgeç eskisini getirmedi'); assert.deepEqual(await kam(), k0, 'kamera dönmedi'); assert.equal(await D(() => OYUN.kip + [...document.querySelectorAll('.ekran')].filter(q => q.offsetParent || getComputedStyle(q).display !== 'none').map(q => q.id)), 'menumenu');
  await p.click('[data-is=kisiAc]'); await p.click('[data-is=kisiSekme][data-no=giysi]'); await p.click('[data-no="ust:tulum"]'); assert.equal(await D(() => !!document.querySelector('[data-no="alt:sort"]')), false, 'tulumda şort seçilebiliyor'); await p.click('[data-is=kisiTamam]'); assert.equal(await D(() => OYUN.D.kisi.ust), 'tulum'); await D(() => { OYUN.don(); for (let i = 0; i < 20; i++) OYUN.adim(1 / 60); OYUN.yaz(); }); assert.equal(await D(() => OYUN.kip), 'oyun');
  // sayfa yenilenince kayıttan gelir; bozuk görünüş oyunu durdurmaz
  const son = await D(() => JSON.stringify(OYUN.D.kisi)); await p.reload(); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); assert.equal(await D(() => JSON.stringify(OYUN.D.kisi)), son, 'kayıttan gelmedi'); assert.equal(await D(() => OYUN.alet.yaya.k.gor.ust), 'tulum');
  await D(async () => { const { kayit } = await import('/src/kayit.js'); OYUN.D.kisi = { ust: 'zırh', ten: 5 }; OYUN.iceriAl(kayit.disari(OYUN.D, OYUN.saha)); }); await bekle(300); assert.deepEqual(await D(() => OYUN.D.kisi), GORUNUM, 'bozuk görünüş düzelmedi'); await sayi();
  assert.deepEqual(hata.filter(h => !/icon from the Manifest|willReadFrequently/.test(h)), []); console.log('karakter oluşturma testi geçti');
} catch (e) { await kare(p, 'gorunum_hata'); console.error(e.message, e.stack.split('\n').find(s => /gorunum\.mjs/.test(s)), '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
