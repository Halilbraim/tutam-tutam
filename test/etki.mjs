// Etkileşim düğmesi ve oturma: masaüstü ve telefon görüntüsü, dokunarak otur-kalk
import assert from 'node:assert/strict';
import { ac, kare, bekle } from './tarayici.mjs';
const bir = async (ad, a) => { const { b, p, hata } = await ac(a), D = k => p.evaluate(k); try {
  await D("OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta')"); if (a.tel) await D('OYUN.girdi.dokunAc()');
  // dükkân düğmesi: yeni alete para yetince durağan işaret çıkar, düğme kıpırdamaz
  await D('OYUN.D.para = 1e4'); await p.waitForFunction("document.querySelector('#ust-sag [data-is=dukkan]').classList.contains('isik')", { timeout: 4000 }); await kare(p, 'e_' + ad + '_isaret');
  assert.equal(await D("document.querySelector('#ust-sag').getAnimations({ subtree: true }).length"), 0, 'dükkân düğmesi kıpırdıyor');
  if (!a.tel) { // boşluk kesmez, sol tık keser
    await D('OYUN.oyuncu.egim = -.7'); const n = () => D('OYUN.saha.kesilen'), n0 = await n(); await p.keyboard.down('Space'); await bekle(900); await p.keyboard.up('Space'); assert.equal(await n(), n0, 'boşluk tuşu kesti');
    await p.mouse.move(640, 360); await p.mouse.down(); await bekle(900); await p.mouse.up(); assert.ok(await n() > n0, 'sol tık kesmedi');
    // küçük torbalı alete geçince satılmamış çim kaybolmaz
    assert.deepEqual(await D("(() => { const G = OYUN, D = G.D, e = [D.sahip, D.alet, D.torba, D.torbaDeger]; D.sahip = D.alet = 9; const n = D.torba = D.torbaDeger = G.torbaBoy(); G.tusBas('KeyQ'); const s = [D.alet, D.torba === n, D.torbaDeger === n, D.torba > G.torbaBoy()]; [D.sahip, D.alet, D.torba, D.torbaDeger] = e; return s; })()"), [8, true, true, true], 'alet değişince torbadaki çim kayboldu'); }
  await D("(() => { const G = OYUN, t = G.top.l[0], o = G.oyuncu; o.x = 10; o.z = 38.6; o.yon = 2.2; o.egim = -.5; Object.assign(t, { x: 10 - Math.sin(2.2) * .95, z: 38.6 - Math.cos(2.2) * .95, uyan: true }); })()"); await bekle(500); await kare(p, 'e_' + ad + '_sut'); assert.equal(await D("document.querySelector('#etki span').textContent"), 'Şut çek');
  await D("(() => { const G = OYUN, k = G.oturak[G.oturak.length - 5], o = G.oyuncu; o.x = k.x - Math.sin(k.yon) * 1.1; o.z = k.z - Math.cos(k.yon) * 1.1; o.yon = k.yon + Math.PI; o.egim = -.35; })()"); await bekle(500); await kare(p, 'e_' + ad + '_otur');
  if (a.tel) { const c = await D("(() => { const r = document.querySelector('#etki').getBoundingClientRect(); return [...document.querySelectorAll('#kes, #ust-sag, #torba, #ust-sol, #pano')].filter(e => { const q = e.getBoundingClientRect(); return q.width && r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom; }).map(e => e.id); })()"); assert.deepEqual(c, [], 'düğme çakışıyor'); await p.tap('#etki'); } else await p.keyboard.press('f');
  await bekle(1200); assert.ok(await D('!!OYUN.oyuncu.oturan'), 'oturmadı'); await kare(p, 'e_' + ad + '_oturdu'); if (a.tel) await p.tap('#etki'); else await p.keyboard.press('f'); await bekle(300); assert.ok(await D('!OYUN.oyuncu.oturan'), 'kalkmadı'); assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log(ad, 'iyi');
} catch (e) { console.error(ad, e.message, hata.slice(0, 2).join(' ')); process.exitCode = 1; } finally { await b.close(); } };
await Promise.all([bir('masa', { en: 1280, boy: 720 }), bir('tel', { en: 844, boy: 390, tel: true })]);
