// Karakterin bedeni: birinci şahısta baş gizli ama gölgede, eller alette, ayaklar yerde, bütün seçenekler sağlam. node test/karakter.mjs
import { ac } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 800, boy: 500 });
const s = await p.evaluate(async () => {
  const { GORUNUM, BEDEN, KILO, USTLER, SAKAL, gorunumSec } = await import('/src/kisi.js'), G = OYUN, D = [], o = G.oyuncu, tam = (k, ad) => { if (!k) D.push(ad); };
  G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.saha.sifirla(); G.saha.daire(0, 0, 20, 2); const Y = G.alet.yaya, K = Y.k, V = K.g.position.constructor, git = (i, v, n) => { G.D.sahip = 15; G.D.alet = i; o.x = 0; o.z = 8; o.yon = o.govde = 0; o.vx = o.vz = 0; G.girdi.oku = () => {}; G.girdi.x = 0; G.girdi.y = v ? 1 : 0; G.girdi.kos = v > 1; for (let k = 0; k < n; k++) G.adim(1 / 60); };
  for (let i = 0; i < 6; i++) {
    git(i, 0, 60); G.ciz(); G.adim(1 / 60); tam(Y.g.visible, 'beden yok ' + i); tam(!K.yuz.layers.isEnabled(0) && K.yuz.layers.isEnabled(3), 'baş göze giriyor ya da gölgesi yok ' + i); tam(K.ustG.layers.isEnabled(0), 'gövde görünmüyor ' + i);
    G.kamUzak = true; G.alet.kisiGoster(0); tam(K.yuz.layers.isEnabled(0), 'dışarıdan baş yok ' + i); G.sahne.updateMatrixWorld(true);
    for (const e of K.eller) { const el = e.b.p.clone().applyMatrix4(e.g.matrixWorld), n = e.solda ?? e.sol ? 1 : 0, om = new V(0, 0, 0).applyMatrix4(K.ust[n].matrixWorld), ayri = om.distanceTo(new V(K.omX * (n ? -1 : 1), 0.466, -0.002).applyMatrix4(K.govde.matrixWorld)), kol = new V(0, -0.275, 0).applyMatrix4(K.on[n].matrixWorld); tam(kol.distanceTo(el) < 0.03, `el koldan kopuk ${i} ${kol.distanceTo(el).toFixed(2)}`); tam(ayri < 0.09, `kol omuzdan kopuk ${i} ${ayri.toFixed(2)}`); }
    const ay = K.bot.map(q => q.position.y); tam(Math.min(...ay) > 0.08 && Math.max(...ay) < 0.12, `ayak yerde değil ${i} ${ay.map(x => x.toFixed(2))}`); G.kamUzak = false;
  }
  // koşarken dizler ve kollar oynar, hiçbir sayı bozulmaz
  git(5, 2, 30); let en = 0, az = 9; for (let k = 0; k < 60; k++) { G.adim(1 / 60); en = Math.max(en, K.bot[0].position.y); az = Math.min(az, K.bot[0].position.y); K.g.traverse(q => { if (!Number.isFinite(q.matrix.elements[12] + q.position.x + q.quaternion.x)) D.push('bozuk sayı ' + q.type); }); } tam(en - az > 0.10, `koşarken ayak kalkmıyor ${(en - az).toFixed(2)}`);
  // oturma
  git(0, 0, 5); const ot = G.oturak[0]; o.otur(ot); for (let k = 0; k < 90; k++) G.adim(1 / 60); tam(K.otr > 0.9 && K.acik?.every(e => e.g.visible), 'otururken eller dizde değil'); tam(Math.abs(K.kalcaY) >= 0 && K.kalca.position.y < 0.7, 'otururken kalça yukarıda'); o.kalk();
  // deri: hiçbir köşe kemiklerinden kopup uzağa gitmez (otururken ve koşarken)
  for (const v of [0, 2]) { git(0, v, 40); G.sahne.updateMatrixWorld(true); K.iskelet.update(); const q = new V(), orta = K.govde.getWorldPosition(new V()); for (const m of [K.ustG, K.altG, K.yuz, K.boyun, ...K.kol.map(k => k[0])]) { const n = m.geometry.attributes.position.count, ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 41) { m.getVertexPosition(ix[i], q).applyMatrix4(m.matrixWorld); if (!(q.distanceTo(orta) < 1.5)) { D.push('deri koptu ' + v); break; } } } }
  // göz kırpma
  let kirp = 0; for (let k = 0; k < 600; k++) { G.adim(1 / 60); kirp = Math.max(kirp, K.yz.uKirp.value); } tam(kirp > 0.8, 'göz kırpmıyor');
  // makinede sürücü, yaya bedeni gizli
  git(13, 0, 30); tam(!Y.g.visible && G.alet.m.kisi.g.visible, 'traktörde iki beden'); tam(G.goruntuH.govde === undefined, 'eski gölge bedeni duruyor');
  // bütün giysi, beden ve baş seçenekleri
  git(0, 0, 5); let say = 0; const dene = g => { gorunumSec(g); K.guncelle(1 / 60, 0, 0); K.g.traverse(q => { if (q.isMesh && q.visible && !q.geometry?.index) D.push('model yok ' + JSON.stringify(g)); }); for (const q of [K.ustG, K.altG, K.yuz, K.kol[0][0], K.kol[1][0]]) { if (!q.visible) continue; const a = q.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 97) if (!(Math.abs(a[i]) < 1.1)) { D.push('bozuk köşe ' + JSON.stringify(g)); break; } } say++; };
  for (const ust in USTLER) for (const beden in BEDEN) for (const kilo in KILO) for (const alt of ['uzun', 'sort']) dene({ ust, beden, kilo, alt, ayak: alt === 'sort' ? 'spor' : 'bot' });
  for (const yuz of 'abcde') for (const sac of ['yok', 'kisa', 'yana', 'dalgali', 'kivircik', 'afro', 'atkuyrugu', 'topuz', 'kut']) dene({ yuz, sac }); for (const sakal in SAKAL) dene({ sakal }); for (const sapka of ['yok', 'kep', 'hasir', 'bere', 'kulaklik']) for (const gozluk of ['yok', 'yuvarlak', 'gunes']) dene({ sapka, gozluk }); gorunumSec(GORUNUM); G.ciz();
  return { D: [...new Set(D)], say };
});
const h = [...new Set([...s.D, ...hata.filter(x => !/icon from/.test(x))])]; console.log(h.length ? h.slice(0, 12).join('\n') : `hata yok, ${s.say} görünüş denendi`); await b.close(); process.exit(h.length ? 1 : 0);
