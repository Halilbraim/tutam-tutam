// 2.3 denetiminde bulunan hatalar: tabela sayısı, aynı görünen geliştirmeler, hedef kartının sayfası, bayat bildirim, dil değişince mola menüsü, dar ekran. `node test/denetim.mjs`
import assert from 'node:assert/strict';
import { ac, sayfa, bekle, kare, kurulum } from './tarayici.mjs';
const { b, p: ilk } = await ac({ en: 1536, boy: 776 }); await ilk.close();
const ortam = async (o, f) => { const c = await b.createBrowserContext(), { p, hata } = await sayfa(c, o); await f(p); assert.deepEqual(hata, []); await c.close(); };
const basla = (p, z = 'orta') => p.evaluate(z => { OYUN.test = { kayitsiz: 1 }; window._t = []; const e = OYUN.stad.ekran.bind(OYUN.stad); OYUN.stad.ekran = (...a) => { _t.push(a); return e(...a); }; OYUN.yeniBasla(z); }, z);
const kutu = (p, L) => p.evaluate(L => L.map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }), L), biner = (a, c) => a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3];
const isler = [
  // Tabela, seçilen zorluğun tutam sayısını yazar
  ...[['kolay', '3.888.000'], ['zor', '199.065.600']].map(([z, n]) => () => ortam({ en: 1100, boy: 620 }, async p => { await bekle(1300); await basla(p, z); await p.waitForFunction(n => _t.at(-1)?.[1]?.startsWith(n), { timeout: 10000, polling: 100 }, n).catch(() => {}); const son = await p.evaluate('_t.at(-1)'); assert.equal(son?.[1], `${n} tutam kaldı`); console.log('tabela', z, son[1]); })),
  () => ortam({ en: 1536, boy: 776 }, async p => {
    await basla(p); await bekle(600);
    // Hiçbir geliştirmenin önceki ve sonraki değeri aynı görünmez
    assert.deepEqual(await p.evaluate(async () => { const s = []; for (const L of Object.values(await import('/src/ekonomi.js'))) if (Array.isArray(L)) for (const y of L) if (y?.yaz && y?.deger) for (let l = 0; l < y.enCok; l++) if (y.yaz(y.deger(l)) === y.yaz(y.deger(l + 1))) s.push(`${y.ad} ${l} ${y.yaz(y.deger(l))}`); return s; }), []);
    // Hedef kartı kendi sayfasını açar, dönünce çerçeve kalmaz
    await p.evaluate(() => { const S = OYUN.saha; window._k = S.kesilen; Object.defineProperty(S, 'kesilen', { configurable: true, get: () => 0, set: () => { } }); }); // tıklarken kesilen çim ilk hedefi gerçekten bitirip kartı ilerletmesin
    const H = await p.evaluate(async () => (await import('/src/hedefler.js')).hedefler(OYUN.D).map((h, i) => [i, h.ad, h.sekme])); for (const s of ['alet', 'yuk', 'yard', 'stad', 'esya', undefined]) { const [i, ad] = H.find(h => (h[2] ?? undefined) === s); await p.evaluate(i => { OYUN.D.hedef = i; }, i); await bekle(150); await p.click('#hedef'); await bekle(150); assert.deepEqual(await p.evaluate(() => [OYUN.kip, OYUN.ui.sekme]), ['panel', s || 'saha'], ad); await p.keyboard.press('Escape'); await bekle(250); assert.equal(await p.evaluate(() => document.activeElement === document.body), true); console.log('hedef', ad, '->', s || 'saha'); }
    await p.evaluate(() => Object.defineProperty(OYUN.saha, 'kesilen', { configurable: true, writable: true, enumerable: true, value: _k }));
    // Satınca "Torba dolu" bildirimi hemen kalkar
    const yazi = () => p.$eval('#bildirim', e => e.innerText); await p.evaluate(() => { OYUN.D.torba = OYUN.torbaBoy(); OYUN.D.torbaDeger = 100; OYUN.torbaDolu(); }); assert.match(await yazi(), /Torba dolu/); await p.evaluate(() => OYUN.sat()); assert.doesNotMatch(await yazi(), /Torba dolu/);
    // Fıskiye resmi: alınmamışken de görünür, sahadaki hâli değişmez
    await p.evaluate(() => { OYUN.D.para = 9e9; OYUN.panelAc('stad'); }); await bekle(1500); assert.equal(await p.evaluate(() => OYUN.canli.basliklar.some(m => m.visible)), await p.evaluate(() => OYUN.D.bitti)); await kare(p, 'denetim_stad'); await p.keyboard.press('Escape'); await bekle(300);
    await p.keyboard.press('p'); await bekle(300); assert.equal(await p.$eval('[data-tus=fotoCik]', e => e.textContent), 'Esc / P'); await kare(p, 'denetim_foto'); await p.keyboard.press('Escape'); }),
  // Dar pencerede ve telefonda göstergeler birbirine binmez
  ...[[880, 600, false], [400, 800, false], [390, 844, true]].map(([en, boy, tel]) => () => ortam({ en, boy, tel }, async p => {
    await basla(p); await bekle(400); await p.evaluate(() => { OYUN.D.torba = OYUN.torbaBoy(); OYUN.D.torbaDeger = 100; const u = OYUN.ui.guncelle.bind(OYUN.ui); OYUN.ui.guncelle = d => { OYUN.ritim = 1.2; u(d); }; OYUN.ui.basari({ simge: 'kupa', ad: 'Çay molası', not: 'Tribünde ya da kulübede otur, sahayı seyret' }); }); await bekle(900);
    const [ok, ritim, torba, kart, hedef] = await kutu(p, ['#ok', '#ritim', '#torba', '#basari > div', '#ust-sol']); assert.ok(!biner(ok, ritim), 'yön oku ile ritim'); for (const [ad, k] of Object.entries({ torba, ritim, ok, hedef })) assert.ok(!biner(kart, k), `${en}: başarım kartı ile ${ad}`); await kare(p, 'denetim_' + en);
    if (en > 620) return; await p.evaluate(() => OYUN.panelAc('alet')); await bekle(700); const sek = () => p.evaluate(() => { const s = document.querySelector('#sekmeler'), r = s.querySelector('.secili').getBoundingClientRect(); return [s.className, r.left >= -1 && r.right <= innerWidth + 1]; }); assert.deepEqual(await sek(), ['sagda', true]); await kare(p, 'denetim_sekme_' + en);
    await p.evaluate(() => { OYUN.don(); OYUN.panelAc('basari'); }); await bekle(700); assert.deepEqual(await sek(), ['solda', true]); console.log('dar', en); })),
  // Oyunun ortasında dil değişince mola menüsüne, oradan oyuna dönülür
  () => ortam({ en: 1280, boy: 720 }, async p => {
    await kurulum(p); await bekle(1500); await kare(p, 'denetim_tunel'); await p.mouse.click(640, 360); await p.waitForFunction("OYUN.kip === 'oyun'", { timeout: 8000 });
    await p.evaluate(() => { OYUN.D.para = 777; OYUN.menuAc(); }); await bekle(300); const don = p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }); await p.click('[data-ayar=dil] [data-no="1"]'); await don; await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); await bekle(500);
    assert.deepEqual(await p.evaluate(() => [OYUN.kip, OYUN.D.para, document.querySelector('#menu .ana').textContent]), ['menu', 777, 'Resume']); await kare(p, 'denetim_dil'); await p.click('#menu .ana'); await bekle(500); assert.deepEqual(await p.evaluate(() => [OYUN.kip, OYUN.ses.c?.state]), ['oyun', 'running']);
    await p.evaluate(() => { OYUN.yaz(); }); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); assert.equal(await p.evaluate('OYUN.kip'), 'baslik'); console.log('dil'); }),
];
const kos = async () => { for (let f; (f = isler.shift());) await f(); }; await Promise.all([kos(), kos(), kos()]); await b.close(); console.log('tamam');