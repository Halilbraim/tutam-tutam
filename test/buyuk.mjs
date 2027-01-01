// 2.1 ile gelenler: fotoğraf modu, alet ustalığı, eski kayıt, kare sınırı, kupa çoğulu. `node test/buyuk.mjs`
import assert from 'node:assert/strict';
import { ac, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1100, boy: 620 });
await p.evaluate(() => { OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta'); }); await bekle(500);

// Fotoğraf modu: P açar, oyun durur, kol gizlenir, resim gerçek PNG olur, Esc geri döndürür
const once = await p.evaluate(() => ({ x: OYUN.oyuncu.x, z: OYUN.oyuncu.z, fov: OYUN.kam.fov }));
await p.evaluate(() => { const a = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.download) return a.call(this); window._ad = this.download; window._is = fetch(this.href).then(r => r.blob()).then(async q => { const m = await createImageBitmap(q); return [q.type, q.size, m.width, m.height]; }); }; });
await p.keyboard.press('p'); await bekle(300); assert.equal(await p.evaluate('OYUN.kip'), 'foto'); assert.equal(await p.evaluate('OYUN.kamUzak'), true); assert.equal(await p.evaluate('OYUN.alet.yaya.g.visible'), false, 'fotoğraf kamerası karakterin başının içinde'); await p.evaluate('OYUN.foto.y += 3'); await bekle(300); assert.equal(await p.evaluate('OYUN.alet.yaya.g.visible'), true, 'uzaklaşınca karakter görünmeli'); await p.evaluate('OYUN.foto.y -= 3');
await p.keyboard.down('w'); await bekle(500); await p.keyboard.up('w'); await p.mouse.click(550, 300); await p.waitForFunction('window._is', { timeout: 5000 });
const [tur, boy, en, yuk] = await p.evaluate('window._is'); assert.equal(tur, 'image/png'); assert.ok(boy > 50000 && en >= 1100 && yuk >= 620, `${boy} ${en}x${yuk}`); assert.match(await p.evaluate('window._ad'), /^stadium-snip-simulator-.*\.png$/); await bekle(700); assert.equal(await p.evaluate(`OYUN.basarim.var.has('FOTO')`), false);
await p.keyboard.press('Escape'); await bekle(300); const son = await p.evaluate(() => ({ kip: OYUN.kip, uzak: OYUN.kamUzak, x: OYUN.oyuncu.x, z: OYUN.oyuncu.z, fov: OYUN.kam.fov })); assert.equal(son.kip, 'oyun'); assert.equal(son.uzak, false); assert.ok(Math.hypot(son.x - once.x, son.z - once.z) < 0.01, 'oyuncu yerinde kalmalı'); assert.equal(son.fov, once.fov); await bekle(900); assert.equal(await p.evaluate(`OYUN.basarim.var.has('FOTO')`), true); assert.ok(await p.evaluate(`document.querySelector('#basari').textContent.includes('Kulüp fotoğrafçısı')`)); console.log('foto', en + 'x' + yuk, Math.round(boy / 1024) + ' KB');

// İndirilen kaydın adı oyunun adıyla başlar; adı ne olursa olsun .tutam dosyası geri yüklenir
{ const k = await p.evaluate(async () => { let ad = '', m = null; const a = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { ad = this.download; m = fetch(this.href).then(r => r.text()); }; OYUN.D.para = 777; OYUN.disariVer(); HTMLAnchorElement.prototype.click = a; const t = await m; OYUN.D.para = 1; OYUN.iceriAl(t); return [ad, OYUN.D.para]; }); assert.match(k[0], /^stadium-snip-simulator-.*\.tutam$/); assert.equal(k[1], 777); }

// Ustalık: basamaklar, hız payı, eski kayıtta alanlar yokken çalışma
const u = await p.evaluate(async () => { const E = await import('/src/ekonomi.js'), G = OYUN, D = G.D, h0 = E.kesHizi(D), o = {}; o.bas = E.ustalik(D, 0); D.usta = { 0: E.USTA_ESIK[1] }; o.iki = E.ustalik(D, 0); o.oran = E.kesHizi(D) / h0; D.usta[0] = 1e6; o.son = E.ustalik(D, 0); delete D.usta; o.eski = E.kesHizi(D) / h0; G.elle = true; o.sayfa = []; G.panelAc('alet'); for (const s of ['yuk', 'saha', 'basari', 'alet']) { document.querySelector(`[data-is=sekme][data-no=${s}]`).click(); o.sayfa.push(document.querySelector('#panel-ic, #icerik')?.textContent.length > 20); } G.don(); D.usta = { 0: 400 }; D.kupa = 1; o.kupa = [G.ui.kupaYaz(1), G.ui.kupaYaz(4)]; D.kupa = 0; return o; });
console.log(u); assert.equal(u.bas, 0); assert.equal(u.iki, 2); assert.ok(Math.abs(u.oran - 1.06) < 1e-6); assert.equal(u.son, 5); assert.equal(u.eski, 1); assert.deepEqual(u.sayfa, [true, true, true, true]); assert.notEqual(u.kupa[0], '');

// Kare sınırı: 30 seçilince 30 dolayında kalır, otomatik kalite düşmez
const k = await p.evaluate(async () => { const G = OYUN; G.elle = false; if (G.kip !== 'oyun') G.don(); const say = async () => { let n = 0; const c = G.ciz; G.ciz = (...a) => { n++; return c.apply(G, a); }; const t = performance.now(); await new Promise(r => setTimeout(r, 2000)); G.ciz = c; return n / (performance.now() - t) * 1000; }; const bas = G.bas; G.ayar.sinir = 0; const a = await say(); G.ayar.sinir = 30; const b = await say(); G.ayar.sinir = 0; return { serbest: a, sinirli: b, bas, sonBas: G.bas }; });
console.log(k); assert.ok(k.sinirli < 33, 'sınır tutmuyor'); if (k.serbest > 40) assert.ok(k.sinirli > 26, 'sınır fazla yavaşlatıyor');
assert.deepEqual(hata, []); console.log('tamam'); await b.close();
