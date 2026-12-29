// Saha kenarı: top sürme, şut, gol ve parası, fileden geçememe, oturma, satış makinesinin yalnız çim atılınca çalışması.
import assert from 'node:assert/strict';
import { ac, bekle, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 }), D = (k, ...a) => p.evaluate(k, ...a);
try {
  await D(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.saha.sifirla(); G.saha.serit(30, 0, 57.6, 0, 0, 6, 0.4, 0, 1e9); G.D.torba = 0; for (const e of G.esyalar) e.alindi = true; // yola denk gelen kayıp eşyanın parası gole karışmasın
    window.git = (x, z, yon) => { const o = G.oyuncu; o.kalk(); o.x = x; o.z = z; o.yon = o.govde = yon; o.vx = o.vz = 0; o.egim = -0.3; }; window.yuru = (n, t = {}) => { G.girdi.tus = t; for (let i = 0; i < n; i++) G.adim(1 / 60); G.girdi.tus = {}; };
    window.koy = (x, z) => { const t = G.top.l[0]; G.top.l.forEach((q, i) => { if (i) Object.assign(q, { x: -20 + i, z: 38, vx: 0, vz: 0 }); }); /* ötekiler yoldan çekilsin */ Object.assign(t, { x, z, y: 0.11, vx: 0, vy: 0, vz: 0, ic: 0, golT: 0, ox: x, uyan: true }); return t; };
  });
  // yürüyerek sürme: doğuya (+x) bakınca yon = -90°
  let s = await D(() => { const t = koy(42, 0); git(41, 0, -Math.PI / 2); const p0 = OYUN.D.para; yuru(150, { KeyW: 1 }); return { tx: t.x, tz: t.z, ox: OYUN.oyuncu.x, p0 }; }); assert.ok(s.tx > 46 && Math.abs(s.tz) < 1.5, 'top sürülmedi ' + JSON.stringify(s));
  // sürerek gol: para bir kez gelir
  s = await D(() => { const G = OYUN, t = koy(49, 0.3), p0 = G.D.para; git(48, 0.3, -Math.PI / 2); yuru(200, { KeyW: 1 }); return { gol: G.D.ist.gol, para: G.D.para - p0, ox: G.oyuncu.x, tx: t.x }; }); assert.equal(s.gol, 1, 'gol sayılmadı ' + JSON.stringify(s)); assert.ok(s.para >= 5 && s.para < 100, 'gol parası ' + s.para); assert.ok(s.tx < 54.7, 'top ağdan geçti'); assert.ok(s.ox < 54.7, 'oyuncu ağdan geçti ' + s.ox);
  // gol olan top penaltı noktasına döner
  s = await D(() => { yuru(260); const t = OYUN.top.l[0]; return [t.x, t.z, t.golT]; }); assert.ok(Math.abs(s[0] - 41.5) < 1.2, 'top penaltı noktasına dönmedi ' + s);
  // uzaktan şut (F)
  s = await D(() => { const G = OYUN, t = koy(43, -1); git(42.2, -1, -Math.PI / 2); yuru(2); const ad = G.etkiBul()?.ad; G.etkiYap(); let en = 0; for (let i = 0; i < 150; i++) { yuru(1); en = Math.max(en, t.x); } return { ad, gol: G.D.ist.gol, en }; }); assert.equal(s.ad, 'Şut çek'); assert.equal(s.gol, 2, 'şut gol olmadı ' + JSON.stringify(s)); assert.ok(s.en < 54.8, 'şut ağı deldi ' + s.en);
  // file: arkadan, yandan ve önden yürüyen içinden geçemez
  s = await D(() => { const G = OYUN, o = G.oyuncu, r = []; git(58, 0, Math.PI / 2); yuru(240, { KeyW: 1, ShiftLeft: 1 }); r.push(o.x); git(53.5, 7, 0); yuru(240, { KeyW: 1 }); r.push(o.z); git(50, 1, -Math.PI / 2); yuru(240, { KeyW: 1, ShiftLeft: 1 }); r.push(o.x); git(-58, 0, -Math.PI / 2); yuru(240, { KeyW: 1 }); r.push(o.x); return r; });
  assert.ok(s[0] > 54.4, 'arkadan geçildi ' + s[0]); assert.ok(s[1] > 3.7, 'yandan geçildi ' + s[1]); assert.ok(s[2] > 52.5 && s[2] < 54.6, 'kaleye girilemiyor ya da ağdan geçildi ' + s[2]); assert.ok(s[3] < -54.4, 'batı kalesi ' + s[3]);
  // bütün toplar bir süre rastgele itilse de saha içinde kalır
  s = await D(() => { const G = OYUN; let kotu = 0; G.top.l.forEach((t, i) => { t.vx = Math.cos(i * 2.1) * 16; t.vz = Math.sin(i * 2.1) * 16; t.vy = 3; t.uyan = true; }); for (let i = 0; i < 600; i++) { yuru(1); } for (const t of G.top.l) if (!(Math.abs(t.x) < 64 && Math.abs(t.z) < 42 && t.y > 0 && t.y < 3)) kotu++; return [kotu, G.top.l.filter(t => t.uyan).length]; }); assert.equal(s[0], 0, 'top sahadan çıktı'); assert.ok(s[1] <= 1, 'toplar durmadı');
  // oturma: F ile otur, bakış serbest, kesme yok, yürüyünce kalk
  s = await D(() => { const G = OYUN, OTURAK = G.oturak, o = G.oyuncu, k = OTURAK[OTURAK.length >> 1], [fx, fz] = [-Math.sin(k.yon), -Math.cos(k.yon)]; git(k.x + fx * 1.1, k.z + fz * 1.1, k.yon + Math.PI); yuru(2); const ad = G.etkiBul()?.ad; G.etkiYap(); yuru(60); const y = o.k.position.y, yon = o.yon; G.girdi.bx = 0.3; yuru(1); const r = { n: OTURAK.length, ad, oturdu: !!o.oturan, y, ky: k.y, dondu: Math.abs(o.yon - yon) > 0.2, ad2: G.etkiBul()?.ad, uz: Math.hypot(o.x - k.x, o.z - k.z) }; yuru(3, { KeyW: 1 }); r.kalkti = !o.oturan; return r; });
  assert.ok(s.n >= 18); assert.equal(s.ad, 'Otur'); assert.ok(s.oturdu && s.uz < 0.05 && Math.abs(s.y - s.ky) < 0.05 && s.dondu && s.ad2 === 'Kalk' && s.kalkti, 'oturma ' + JSON.stringify(s));
  // satış makinesi: boşta durur, çim atılınca çalışır, bitince yine durur
  s = await D(() => { const G = OYUN, m = G.stad.satis.l[0], y = G.stad.satisYeri(0), don = () => m.volan.rotation.z; git(y.x + 6, y.z - 6, 0); G.kam.position.set(y.x, 1.7, y.z - 3); yuru(120); const a = don(); yuru(120); const bos = don() - a, bek = G.yakinMakine().u; git(y.x, y.z, 0); G.D.torba = 50; G.D.torbaDeger = 70; const p0 = G.D.para; yuru(2); const satti = G.D.torba === 0 && G.D.para > p0; const c = don(); yuru(180); const cal = don() - c, yigin = m.yigin.visible || m.yuk < 1; yuru(900); const e = don(); yuru(120); return { bos, bek, satti, cal, yigin, dur: don() - e, is: m.is }; });
  assert.equal(s.bos, 0, 'makine boşta çalışıyor'); assert.ok(s.satti, 'halkada satılmadı'); assert.ok(Math.abs(s.cal) > 3, 'çim atılınca çalışmadı ' + s.cal); assert.ok(s.dur === 0 && !s.is, 'çim bitince durmadı ' + JSON.stringify(s));
  assert.deepEqual(hata, []); console.log('top, oturma ve satış testi geçti');
} catch (e) { await kare(p, 'top_hata'); console.error(e.message, hata.slice(0, 3).join('\n')); process.exitCode = 1; } finally { await b.close(); }
