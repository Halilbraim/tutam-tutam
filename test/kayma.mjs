// Kayan nişan (saha.js yanas): uzun çime bakınca kıpırdamaz, boşa bakınca en yakın uzun çime kayar, uzağa atlamaz, arkada tutam bırakmaz.
// Titrek elli bir oyuncuyla kaymanın kazancını da ölçer. Tarayıcı gerekmez: node test/kayma.mjs [kolay|orta|zor]
import assert from 'node:assert/strict';
import { Saha, KAT, H, YAKIN, boyutKur } from '../src/saha.js';
import { ALETLER, aletBilgi, zorlukSec } from '../src/ekonomi.js';

for (const [zor, kat] of Object.entries({ kolay: 3, orta: 8, zor: 15 }).filter(([z]) => !process.argv[2] || z === process.argv[2])) {
  boyutKur(zor, kat); zorlukSec(zor, kat); const s = new Saha(); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, tablo = {};
  for (const id of ['tirnak', 'kagit', 'cim', 'cit']) {
    const a = aletBilgi(ALETLER.findIndex(x => x.id === id)), R = a.boy ? Math.hypot(a.r, a.boy) : a.r, menzil = a.r + YAKIN, ic = a.boy ? (x, z) => Math.abs(x) < a.boy && Math.abs(z) < a.r : (x, z) => x * x + z * z < a.r * a.r;
    const kes = (x, z) => { s.sifirla(a.derin); return (a.boy ? s.serit(x, z, x, z, 0, a.r, a.boy, 1) : s.daire(x, z, a.r, 1)).n; };
    s.kur(5);
    // el değmemiş çimde nişan hiç kaymaz; yarım kesilmiş öbek de bitene kadar bırakılmaz
    for (let i = 0; i < 200; i++) { const x = r() * 60 - 30, z = r() * 40 - 20, y = s.yanas(x, z, R, menzil, ic); assert.ok(!y.kaydi && y.x === x && y.z === z, id + ' uzun çimde kaydı'); }
    { let n = 0; while (s.izSay(20, 20, R, ic).n && n < 9) { const y = s.yanas(20, 20, R, menzil, ic); assert.ok(!y.kaydi, id + ' bitmeyen öbeği bıraktı'); kes(y.x, y.z); n++; } assert.ok(n >= 2 && n <= 4, `${id} öbeği ${n} vuruşta bitirdi`); }
    // biçilmiş alanın kenarı: kayar, erişimi aşmaz, kaydığı yerde en yakın tutam izin içindedir
    s.sifirla(); s.daire(0, 0, 3, 0); let kaydi = 0;
    for (let i = 0; i < 400; i++) {
      const w = r() * 6.2832, u = 2.5 + r() * 0.6, x = Math.cos(w) * u, z = Math.sin(w) * u, y = s.yanas(x, z, R, menzil, ic), e = s.enYakin(x, z); if (!y.kaydi) { assert.ok(y.n || e.d > menzil, `${id} ${e.d.toFixed(3)} m ötedeki çimi görmedi`); continue; }
      kaydi++; assert.ok(e.d <= menzil && Math.hypot(y.x - x, y.z - z) <= menzil + 1e-6, id + ' uzağa atladı'); assert.ok(s.izSay(y.x, y.z, R, ic).n > 0, id + ' boşa kaydı');
      const t = []; let yakin = 9; s.izSay(y.x, y.z, R, (a, b) => { const v = ic(a, b); if (v) t.push([y.x + a, y.z + b]); return v; }); for (const [a, b] of t) yakin = Math.min(yakin, Math.hypot(a - x, b - z)); assert.ok(yakin <= e.d + H, id + ' en yakın tutamı atladı');
    } assert.ok(kaydi > 40, id + ' kenarda kaymıyor');
    { const y = s.yanas(0, 0, R, menzil, ic); assert.ok(!y.kaydi && !y.n, id + ' çimsiz yerde kaydı'); }
    { const y = s.yanas(3 + a.r * 0.5, 0, R, menzil, ic, 0); assert.ok(!y.kaydi && y.n, id + ' misina gibi biçerken bitmeyen yeri bıraktı'); }
    // kıpırdamadan basılı tutmak: yakındaki her şey biter, sonra durur
    { let n = 0, v; do { const y = s.yanas(-30, 10, R, menzil, ic); v = y.n && kes(y.x, y.z); } while (v && ++n < 4000); assert.ok(n < 4000); assert.ok(s.enYakin(-30, 10).d > menzil, id + ' yakında çim bıraktı'); }
    // saha kenarındaki betona bakınca içeri kayar
    assert.ok(s.yanas(40, 36 + a.r * 0.9, R, menzil, ic).kaydi, id + ' kenar betonundan çime kaymıyor');
    // titrek el: 2 m'lik sıraları bakışı birkaç santim şaşarak gezer. Vuruş başına kesilen tutam, kaymadan ve kayarak
    const gez = kay => { s.kur(5); q = 11; let n = 0, v = 0; const en = Math.max(a.r * 1.7, H), top = Math.ceil(KAT / a.derin), sap = 0.05; for (let sira = 0; sira < 6; sira++) for (let x = -1; x < 1; x += (a.boy || a.r) * 1.7) for (let k = 0; k < top; k++) { const bx = x + (r() + r() - 1) * sap * 2, bz = sira * en + (r() + r() - 1) * sap * 2, y = kay ? s.yanas(bx, bz, R, menzil, ic) : { x: bx, z: bz }; n += kes(y.x, y.z); v++; } return n / v; };
    const once = gez(false), simdi = gez(true); tablo[id] = `${once.toFixed(1)} → ${simdi.toFixed(1)} tutam/vuruş (+%${Math.round((simdi / once - 1) * 100)})`; assert.ok(simdi >= once, id + ' kayınca daha az kesiyor');
  }
  console.log(zor, tablo);
}
console.log('kayan nişan testi geçti');
