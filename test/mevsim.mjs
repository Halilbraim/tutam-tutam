// Sezonların kendi kuralı (mevsim.js), sipariş süresi, bölge hedefinin oku, torba sınırı, sezon sonu satışı, ustalık kartı. `node test/mevsim.mjs`
import assert from 'node:assert/strict';
import { ac, bekle, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1440, boy: 810 }), D = (k, ...a) => p.evaluate(k, ...a);
await D(async () => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta', 4); G.elle = true; G.ses.c?.suspend(); window.E = await import('/src/ekonomi.js'); window.S0 = await import('/src/saha.js');
  window.ilerle = n => { for (let i = 0; i < n; i++) G.adim(1 / 60); }; window.yer = (x, z, yon = 0, egim = -0.35) => Object.assign(G.oyuncu, { x, z, yon, govde: yon, egim, vx: 0, vz: 0 });
  window.sezon = n => { G.D.sezon = n; G.D.mevsim = 0; G.stad.donem(E.sezonBilgi(n).saat); G.stad.yak(); G.alet.isik(G.stad); G.mevsim.kur(); G.gorev.yarisSil(); G.gorev.birak(); }; window.alet = n => { G.D.sahip = G.D.alet = n; ilerle(2); }; window.bic = (x, z, r) => { G.saha.sifirla(); G.saha.daire(x, z, r, 2); };
});
const cek = async ad => { await D('OYUN.ciz()'); await bekle(60); await D('for (let i = 0; i < 12; i++) OYUN.ciz()'); await kare(p, 'mevsim_' + ad); };

// Torba: biçerdöver, en üst basamak ve kupayla bile sahanın küçük bir payı; eski kaydın fazla basamakları sayılmaz
const to = await D(async () => { const l = []; for (const z of ['kolay', 'orta', 'zor']) { E.zorlukSec(z); const D = { ...E.yeniOyun(), alet: 9, sahip: 9, yuk: { torba: 72 }, sezon: 3 }, T = S0.IZGARA[z].x * S0.IZGARA[z].z * E.Z.kat, sade = E.torbaBoy(D) / T; D.kupaYuk = { derin: 5 }; l.push([z, +sade.toFixed(4), +(E.torbaBoy(D) / T).toFixed(4), E.maliyet(D, 'torba'), E.seviye(D, 'torba')]); } E.zorlukSec('orta'); return l; });
for (const [z, a, c, m, s] of to) { assert.ok(a > 0.02 && a < 0.055, `${z} torba ${a}`); assert.ok(c < 0.1, `${z} kupalı torba ${c}`); assert.equal(m, null); /* Infinity, tarayıcıdan null gelir: alınamaz */ assert.equal(s, 40); } console.log('torba', JSON.stringify(to));

// Sonbahar: yığına girince para, görevde ilerleme
await D('sezon(2); alet(2); bic(0, 6, 16); yer(0, 12); OYUN.D.para = 0; ilerle(60 * 14)'); assert.match(await D("document.querySelector('#bildirim').innerText"), /yaprak/i, 'sezonun kuralı yazılmadı'); assert.ok(await D('OYUN.mevsim.yigin.filter(y => y.var).length') >= 5, 'yığın çıkmadı');
await D("(() => { const M = OYUN.mevsim, y = M.yigin.filter(q => q.var)[0]; yer(y.x, y.z + 2.6, 0, -.5); ilerle(1); })()"); await cek('sonbahar');
await D("(() => { const y = OYUN.mevsim.yigin.filter(q => q.var)[0]; window.p0 = OYUN.D.para; yer(y.x, y.z); ilerle(4); })()"); assert.ok(await D('OYUN.D.para > p0'), 'yaprak para etmedi'); await D('ilerle(4)'); await cek('savur');
assert.equal(await D('yer(0, 12); OYUN.gorev.mevsimlik()'), true, 'yaprak görevi gelmedi'); await D('ilerle(30)'); assert.equal(await D('OYUN.gorev.yaris.basla'), false); assert.match((await D('OYUN.yonHedef()'))?.ad || '', /Yaprak/); await cek('yaprak_gorev');
await D("(() => { for (let i = 0; i < 10; i++) { const y = OYUN.mevsim.yigin.find(q => q.var); if (!y) break; yer(y.x, y.z); ilerle(3); } })()"); assert.equal(await D('OYUN.gorev.yaris'), null, 'yaprak görevi bitmedi'); assert.match(await D("document.querySelector('#bildirim').textContent"), /yetiştin/);

// Gece: ışıkta kesilen bir buçuk kat eder, dışındaki etmez; ışık çimi biten yerde durmaz
await D('sezon(3); alet(3); yer(0, 12); OYUN.canli.yagIs = false; ilerle(120)'); const is = await D('({ ...OYUN.mevsim.is })'); assert.ok(is.var, 'ışık yok'); const f = await D(({ x, z }) => { const G = OYUN, d = (a, c) => { G.ritim = 1; const o = G.D.torbaDeger, n = G.D.torba; G.kesildi({ n: 10, altin: 0 }, a, c, true); return (G.D.torbaDeger - o) / (G.D.torba - n); }; return [d(x, z), d(x + 9, z)]; }, is); assert.ok(Math.abs(f[0] - 1.5) < 1e-6 && Math.abs(f[1] - 1) < 1e-6, 'ışık payı ' + f);
await D(({ x, z }) => { yer(x, z + 16, 0, -0.12); ilerle(20); }, is); await cek('gece'); assert.equal(await D('OYUN.gorev.mevsimlik()'), true, 'ışık görevi gelmedi'); await D('ilerle(20)'); assert.match((await D('OYUN.yonHedef()'))?.ad || '', /Işık/); await cek('isik_gorev');
await D("(() => { const G = OYUN, q = G.mevsim.is, y = G.gorev.yaris; yer(q.x, q.z); ilerle(2); G.kesildi({ n: y.n, altin: 0 }, q.x, q.z, true); ilerle(2); })()"); assert.equal(await D('OYUN.gorev.yaris'), null, 'ışık görevi bitmedi'); await D(({ x, z }) => { bic(x, z, 7.2); ilerle(60 * 9); }, await D('({ ...OYUN.mevsim.is })')); assert.ok(await D('OYUN.mevsim.doluluk(OYUN.mevsim.is.x, OYUN.mevsim.is.z)') > 0.4, 'ışık boş yerde kaldı');

// Kış: kar yalnız biçilmiş çizgide görünür, üstünden geçince açılır, yağınca yeniden örter
await D("sezon(4); alet(4); OYUN.saha.kur(5, null); yer(0, 12); ilerle(90)"); assert.equal(await D('OYUN.mevsim.boy.some(v => v > 0)'), false, 'uzun çimde kar göründü');
await D("bic(0, 0, 14); yer(0, 11.4, 0, -.42); ilerle(60 * 4)"); const kr = await D('OYUN.mevsim.boy.filter(v => v > .9).length'); assert.ok(kr > 30, 'kar az ' + kr); await cek('kis');
await D("(() => { const G = OYUN; window.p0 = G.D.para; for (let i = 0; i < 200; i++) { const a = Math.PI / 2 - i / 200 * 2.2; yer(Math.cos(a) * 9.15, Math.sin(a) * 9.15, 1.2, -.5); ilerle(1); } })()"); assert.ok(await D('OYUN.D.para > p0'), 'kar para etmedi'); assert.ok(await D('OYUN.mevsim.boy.filter(v => v > .9).length') < kr - 8); await D('ilerle(3)'); await cek('kis_acildi');
await D('OYUN.canli.yagdir(60); ilerle(60 * 14)'); assert.ok(await D('OYUN.mevsim.kar.filter(v => v).length') > (await D('OYUN.mevsim.cizgi.length')) * 0.9, 'kar yeniden örtmedi'); await D('OYUN.canli.yagIs = false');
await D('bic(0, 0, 30); yer(0, 11.4); ilerle(40)'); assert.equal(await D('OYUN.gorev.mevsimlik()'), true, 'kar görevi gelmedi'); await D('ilerle(30)'); await cek('kar_gorev'); await D("(() => { const G = OYUN, M = G.mevsim; for (let k = 0; k < 30 && G.gorev.yaris; k++) { const i = M.cizgi.findIndex((c, j) => M.boy[j] > .7); if (i < 0) { ilerle(20); continue; } yer(M.cizgi[i][0], M.cizgi[i][1]); ilerle(2); } })()"); assert.equal(await D('OYUN.gorev.yaris'), null, 'kar görevi bitmedi');

// Desen: orak alınmadan gelmez, dokunulmazsa 12 dakikada sessizce kalkar, üstünde çalışılıyorsa durur
await D("sezon(1); OYUN.saha.kur(6, null); alet(2); yer(-20, 5); OYUN.test.gorev = 1; OYUN.D.ist.sezonSatis = 1"); const gelen = await D("(() => { const G = OYUN, l = []; for (let i = 0; i < 6; i++) { G.gorev.bek = 0; G.gorev.guncelle(.01); l.push(!!G.D.gorev); G.gorev.yarisSil(); G.gorev.sure = null; G.gorev.yuvaSil(); G.D.gorev = null; G.gorev.temizle(); } return l; })()"); assert.ok(gelen.every(v => !v), 'orak yokken desen geldi');
await D("alet(3); OYUN.test.gorev = 0; OYUN.gorev.sira = 0; OYUN.gorev.siparis()"); assert.ok(await D('OYUN.D.gorev.t > 700')); await D("document.querySelector('#bildirim').innerHTML = ''; OYUN.D.gorev.t = 2; ilerle(60)"); assert.ok(await D('!!OYUN.D.gorev')); await D('(() => { const g = OYUN.D.gorev; OYUN.saha.sifirla(1); OYUN.saha.daire(g.x, g.z, g.e / 4, 2); OYUN.gorev.kesti(5); ilerle(40); })()'); assert.ok(await D('OYUN.D.gorev?.t > 300'), 'çalışılan sipariş uzamadı'); await D('OYUN.D.gorev.t = .5; ilerle(60)'); assert.equal(await D('OYUN.D.gorev'), null); assert.equal(await D("document.querySelector('#bildirim').innerText.trim()"), '', 'sipariş sessiz kalkmadı');

// Bölge hedefi: ok ve haritadaki sınır orta yuvarlağı gösterir, içine girince ok kaybolur
await D("(() => { const G = OYUN; G.D.bolum = []; G.D.surekli = false; import('/src/hedefler.js').then(h => { G.D.hedef = h.hedefler(G.D).findIndex(q => q.bolge); }); })()"); await bekle(200); await D('OYUN.esyalar.forEach(e => { e.alindi = true; }); yer(-30, 20, .6, -.3); OYUN.D.torba = 0; ilerle(40)'); assert.equal((await D('OYUN.yonHedef()'))?.ad, 'Orta yuvarlak'); await cek('bolge'); await D("OYUN.panelAc('saha')"); await cek('bolge_buyuk'); await D('OYUN.don(); yer(2, 1); ilerle(2)'); assert.equal(await D('OYUN.yonHedef()'), null);

// Sürerken torba kartı solda; ustalık köşedeki kartta
await D("alet(7); yer(-30, 0, 1.57, -.3); OYUN.D.usta = { 7: E.USTA_ESIK[0] - .1 }; OYUN.ritim = 1.3; OYUN.D.torba = 9000; OYUN.kesildi({ n: 5, altin: 0 }, -30, 0, false); ilerle(1); OYUN.mevsim.icinde = false"); await D("OYUN.D.usta[7] = E.USTA_ESIK[0] - .01; ilerle(4); OYUN.kesildi({ n: 5, altin: 0 }, -30, 0, false); ilerle(1)"); await bekle(700); assert.match(await D("document.querySelector('#basari').innerText"), /ustalığın 1 oldu/); assert.doesNotMatch(await D("document.querySelector('#bildirim').innerText"), /ustal/); await cek('makine');
const kt = await D("(() => { const r = document.querySelector('#torba').getBoundingClientRect(); return [r.left, r.right, innerWidth]; })()"); assert.ok(kt[1] < kt[2] * 0.4, 'torba kartı ortada ' + kt);

// Sezon biterken torbadaki çim, kupadan önceki fiyatla satılır
const sn = await D(() => { const G = OYUN; G.D.torba = 1000; G.D.torbaDeger = 1000; G.D.kupaYuk = {}; const c = E.carpan(G.D), p = G.D.para; for (let i = 0; i < 8; i++) if (!G.D.bolum.includes(i)) G.D.bolum.push(i); const c2 = E.carpan(G.D); G.saha.sifirla(); for (let i = 0; i < 8; i++) G.saha.bolgeTemizle(i); G.D.hedef = 999; ilerle(20); return { t: G.D.torba, art: (G.D.para - p) / (1000 * c2), bitti: G.D.bitti, c }; }); assert.ok(sn.bitti && sn.t === 0, 'torba satılmadı'); assert.ok(sn.art > 0.98 && sn.art < 1.05, 'satış fiyatı ' + JSON.stringify(sn));
const kotu = hata.filter(h => !/icon from the Manifest/.test(h)); assert.deepEqual(kotu, []); console.log('mevsim tamam'); await b.close();
