// Fare kilidi: Esc bir kez açar, dönüşte imleç kalmaz ve bakış tıklamadan çalışır.
// Başsız Chrome'da Esc kilidi kendisi çözmez; tarayıcının yaptığı exitPointerLock + hemen ardından gelen Escape tuşuyla canlandırılır.
import assert from 'node:assert/strict';
import { ac, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1000, boy: 600 }), D = k => p.evaluate(k), kilit = () => D('!!document.pointerLockElement');
const bekleKi = (k, ms = 4000) => p.waitForFunction(k, { timeout: ms, polling: 30 });
const esc = async () => { await D('document.exitPointerLock()'); await p.keyboard.press('Escape'); };
try {
  await D("window.gec = []; new MutationObserver(() => gec.push(document.body.dataset.kip)).observe(document.body, { attributes: true, attributeFilter: ['data-kip'] })");
  await p.click('[data-is=zorluk][data-no=orta]'); await bekleKi('OYUN.girdi.kilit'); assert.equal(await D("getComputedStyle(document.body).cursor"), 'none');
  for (let i = 0; i < 3; i++) {
    // Esc: menü bir kez açılır, kendiliğinden kapanmaz
    await D('gec.length = 0'); await esc(); await bekle(350); assert.deepEqual(await D('gec'), ['menu'], 'Esc menüyü bir kez açmadı'); assert.equal(await kilit(), false); assert.notEqual(await D("getComputedStyle(document.body).cursor"), 'none');
    // dönüş: birinde düğme, birinde Esc
    await D('gec.length = 0'); if (i % 2) { await bekle(250); await p.keyboard.press('Escape'); } else await p.click('[data-is=devam]'); await bekleKi("OYUN.kip === 'oyun'"); assert.equal(await D("getComputedStyle(document.body).cursor"), 'none', 'imleç ekranda kaldı');
    const y = await D('OYUN.oyuncu.yon'); await p.mouse.move(400 + i * 30, 300); await p.mouse.move(520 + i * 30, 300, { steps: 4 }); await bekle(120); assert.notEqual(await D('OYUN.oyuncu.yon'), y, 'dönünce bakış tıklamadan çalışmadı');
    await bekleKi('OYUN.girdi.kilit'); assert.deepEqual(await D('gec'), ['oyun'], 'dönüşte menü yeniden açıldı');
  }
  // tarayıcı kilidi bir süre reddederse (Chrome, Esc'ten sonra ~1,3 sn) istek yinelenir ve menü açılmaz
  await D("(() => { const a = document.getElementById('sahne'), e = a.requestPointerLock.bind(a), t = performance.now() + 1500; window.ret = 0; a.requestPointerLock = o => performance.now() < t ? (ret++, Promise.reject(new DOMException('x', 'SecurityError'))) : e(o); })()");
  await esc(); await bekle(300); await D('gec.length = 0'); await p.click('[data-is=devam]'); const y = await D('OYUN.oyuncu.yon'); await p.mouse.move(300, 200); await p.mouse.move(420, 200, { steps: 4 }); await bekle(100); assert.notEqual(await D('OYUN.oyuncu.yon'), y, 'kilit beklerken bakış çalışmadı'); await bekleKi('OYUN.girdi.kilit', 5000); assert.ok(await D('ret') > 1); assert.deepEqual(await D('gec'), ['oyun']);
  // dükkân: E ile açılıp kapanır, kilit geri gelir, menü araya girmez
  await D('gec.length = 0'); await p.keyboard.press('e'); await bekle(300); assert.equal(await kilit(), false); await p.keyboard.press('e'); await bekleKi('OYUN.girdi.kilit'); assert.deepEqual(await D('gec'), ['panel', 'oyun']);
  assert.deepEqual(hata, []); console.log('fare kilidi testi geçti');
} catch (e) { console.error(e.message, await D('JSON.stringify(gec)'), hata.slice(0, 3).join('\n')); process.exitCode = 1; } finally { await b.close(); }
