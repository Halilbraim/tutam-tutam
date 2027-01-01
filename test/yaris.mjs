// Süreli yarışlar ve araç kamerası: gol yarışı, hız denemesi, süre dolması, 3. şahıs/sürücü gözü geçişi, düzgün şeritler. `node test/yaris.mjs`
import assert from 'node:assert/strict';
import { ac, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = (k, ...a) => p.evaluate(k, ...a);
try {
  await D(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.ses.c?.suspend(); G.D.torba = 0; window.adim = (n, t = {}) => { G.girdi.tus = t; for (let i = 0; i < n; i++) G.adim(1 / 60); G.girdi.tus = {}; };
    /** Topların arkasına yürüyüp kaleye şut çeken oyuncu; kaç gol ve kaç saniye */
    window.golcu = en => { let sn = 0; const y = G.gorev.yaris, o = G.oyuncu, s = y.s; for (let i = 0; i < en * 60 && G.gorev.yaris; i++) { const l = G.gorev.imler.map(q => q.b).filter(b => !b.golT && Math.hypot(b.vx, b.vz) < 0.4 && b.y < 0.3).sort((a, c) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(c.x - o.x, c.z - o.z)), h = l[0]; if (h) { const yn = Math.atan2(-(s * 53 - h.x), h.z), hx = h.x + Math.sin(yn) * 0.8, hz = h.z + Math.cos(yn) * 0.8, dx = hx - o.x, dz = hz - o.z, u = Math.hypot(dx, dz); if (u > 0.25) { o.yon = Math.atan2(-dx, -dz); G.girdi.tus = { KeyW: 1 }; } else { G.girdi.tus = {}; o.yon = yn; o.egim = -0.45; o.vx = o.vz = 0; G.etkiYap(); } } G.adim(1 / 60); if (y.basla) sn += 1 / 60; } G.girdi.tus = {}; return sn; };
  });
  // gol yarışı: süre ilk şutla başlar, yetişince ödül
  let r = await D(() => { const G = OYUN; Object.assign(G.oyuncu, { x: 30, z: 6, yon: -1.5, egim: -0.4 }); const oldu = G.gorev.golYarisi(); adim(90); return { oldu, y: { ...G.gorev.yaris }, kart: G.gorev.kart(), hedef: G.gorev.hedef(), im: G.gorev.imler.map(q => [+q.b.x.toFixed(1), +q.b.z.toFixed(1), q.m.visible]) }; });
  assert.ok(r.oldu && !r.y.basla && r.y.t === r.y.sure, 'süre şuttan önce işledi ' + JSON.stringify(r)); assert.equal(r.im.length, r.y.n + 1); assert.ok(r.im.every(q => Math.abs(q[0] - 41.5) < 2 && q[2]), JSON.stringify(r.im)); assert.equal(r.hedef.ad, 'Gol yarışı');
  await D(() => { Object.assign(OYUN.oyuncu, { x: 36.5, z: 0, yon: -Math.PI / 2, egim: -0.22 }); adim(3); for (let i = 0; i < 14; i++) OYUN.ciz(); }); await kare(p, 'yaris_gol');
  r = await D(() => { const G = OYUN; G.D.para = 0; const o = G.gorev.yaris.odul, n = G.gorev.yaris.n, g0 = G.D.ist.gol || 0, sn = golcu(40); return { sn, para: G.D.para, o, gol: G.D.ist.gol - g0, n, say: G.D.gorevler.gol, bitti: !G.gorev.yaris, im: G.gorev.imler.length }; }); console.log('gol yarışı', JSON.stringify(r)); assert.ok(r.bitti && r.para >= r.o && r.say === 1 && r.im === 0, 'gol yarışı bitmedi');
  // süre dolar: ceza yok, kart kalkar
  r = await D(() => { const G = OYUN; adim(300); G.D.para = 0; G.gorev.golYarisi(); G.gorev.sut(); adim(60 * (G.gorev.yaris.sure + 1)); return [G.D.para, G.gorev.yaris, G.gorev.kart()]; }); assert.deepEqual(r, [0, null, null]);
  // makineyle gelince inme düğmesi çıkar
  r = await D(() => { const G = OYUN; G.D.sahip = 15; G.D.alet = 10; G.gorev.golYarisi(); const s = G.gorev.yaris.s; Object.assign(G.oyuncu, { x: s * 34, z: 0 }); adim(2); const e = G.etkiBul(); e?.yap(); adim(2); const c = [e?.ad, G.D.alet, G.alet.makine]; G.gorev.yarisSil(); return c; }); assert.deepEqual(r, ['Makineyi bırak', 8, false]);
  // hız denemesi: her aletle durmadan kesen oyuncu yetişir, torba dolu da olsa
  for (const a of [0, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15]) {
    r = await D(a => { const G = OYUN; G.D.sahip = G.D.alet = a; G.D.para = 0; G.gorev.yarisSil(); G.saha.kur(3 + a, null); Object.assign(G.oyuncu, { x: -45, z: -20 + a, yon: -Math.PI / 2, govde: -Math.PI / 2, egim: -0.75, vx: 0, vz: 0 }); G.adim(1 / 60); if (!G.gorev.hizDenemesi()) return null; const y = G.gorev.yaris, boy = G.D.torba = G.torbaBoy(), o = G.oyuncu, mk = G.alet.makine; let sn = 0; G.girdi.fareD = !mk; for (let i = 0; i < 60 * 80 && G.gorev.yaris; i++) { G.girdi.tus = mk ? { KeyW: 1 } : i % 40 < (a > 4 ? 14 : 8) ? { KeyW: 1 } : {}; if (!mk) o.yon = -Math.PI / 2 + 0.7 * Math.sin(i * 0.02); if (mk && o.x > 45) { o.x = -45; o.z += 3; } G.adim(1 / 60); if (y.basla) sn += 1 / 60; } G.girdi.fareD = false; G.girdi.tus = {}; return { a, n: y.n, sure: y.sure, sn: +sn.toFixed(1), boy, odul: y.odul, para: G.D.para, torba: G.D.torba, kesti: y.k }; }, a);
    console.log('hız denemesi', JSON.stringify(r)); assert.ok(r && r.para >= r.odul && r.torba === r.boy, 'yetişmedi');
  }
  // araç kamerası: dışarıdan başlar, V ile sürücü gözüne geçer, başı yalnız dışarıdan görünür
  await D(() => { OYUN.D.sahip = OYUN.D.alet = 13; Object.assign(OYUN.oyuncu, { x: 0, z: 0, yon: 0, govde: 0 }); adim(3); }); const kam = () => D(() => { const G = OYUN, k = G.kam.position, o = G.oyuncu; return [G.dis, G.alet.m.kisi.yuz.layers.isEnabled(0), +Math.hypot(k.x - o.x, k.z - o.z).toFixed(1)]; });
  r = await kam(); assert.ok(r[0] && r[1] && r[2] > 4, 'dış kamera ' + r); await D(() => { OYUN.tusBas('KeyV'); adim(2); }); r = await kam(); assert.ok(!r[0] && !r[1] && r[2] < 0.5, 'iç kamera ' + r); await D(() => { OYUN.tusBas('KeyV'); adim(2); }); assert.ok((await kam())[0]);
  r = await D(() => { let kotu = 0, enAz = 9; const G = OYUN; for (const alet of [12, 13, 14, 15]) { G.D.sahip = 15; G.D.alet = alet; for (let i = 0; i < 260; i++) { const a = i * 2.4; Object.assign(G.oyuncu, { x: Math.cos(i * 0.7) * 62, z: Math.sin(i * 1.3) * 40, yon: a, govde: a, vx: 0, vz: 0 }); G.adim(1 / 60); G.oyuncu.uz = 0; G.adim(1 / 60); const k = G.kam.position; enAz = Math.min(enAz, k.y); if (Math.abs(k.x) > 63.4 || Math.abs(k.z) > 41.4 || !Number.isFinite(k.x)) kotu++; } } return [kotu, enAz]; }); assert.ok(r[0] === 0 && r[1] > 0.4, 'kamera duvardan geçti ' + r);
  await D(() => { OYUN.D.alet = 0; adim(2); }); assert.equal(await D(() => OYUN.dis), false);
  // zemin: çapraz kesilse de şeritler düz
  r = await D(async () => { const { bantYon, GX, H, EN, DIK } = await import('/src/saha.js'), S = OYUN.saha; S.kur(1, null); S.sifirla(); for (let i = 0; i < 300; i++) S.daire(-30 + i * 0.2, -25 + i * 0.16, 1.2, i % 8); let kotu = 0, n = 0; for (let i = 0; i < S.h.length; i++) if (!(S.h[i] & DIK)) { n++; if (S.h[i] !== bantYon((i % GX + 0.5) * H - EN / 2)) kotu++; } return [n > 1000, kotu]; }); assert.deepEqual(r, [true, 0]);
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('yarış testi geçti');
} catch (e) { await kare(p, 'yaris_hata'); console.error(e.message, e.stack.split('\n')[1], '\n', hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
