// Simgeleri, paylaşım kapağını ve README karelerini üretir: `node araclar/gorsel.mjs`
import { mkdirSync, readFileSync } from 'node:fs';
import { ac, bekle } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'); mkdirSync(kok + 'belge', { recursive: true });
const { b, p } = await ac({ en: 1280, boy: 720 }); const cek = (ad, k = 86) => p.screenshot({ path: kok + ad, type: 'jpeg', quality: k });
await p.evaluate('OYUN.test = { kayitsiz: 1 }'); await bekle(2600); await cek('belge/baslik.jpg');
await p.evaluate("document.querySelector('#hud').style.visibility = 'hidden'; document.querySelector('#bildirim').style.display = 'none'"); await p.evaluate("for (const s of ['#takim-sec', '#zorluk', '.dugmeler']) { const e = document.querySelector('#baslik ' + s); if (e) e.style.display = 'none'; }"); await bekle(200); await cek('public/kapak.jpg', 80); await p.evaluate("document.querySelector('#hud').style.visibility = ''; OYUN.stad.yapiKur(['kulube', 'bayrak', 'duvar', 'alt', 'fiskiye', 'isik', 'ust', 'led', 'skor', 'cati'])");
// alet, saha hazırlığı, yer, bakış
const sahne = async (ad, alet, oran, x, z, yon, egim, sezon = 1, yrd = 0) => {
  await p.evaluate(`(() => { const G = OYUN, D = G.D, S = G.saha; if (G.kip !== 'oyun') G.basla(); D.sezon = ${sezon}; G.stad.donem(['gunduz', 'aksam', 'gece', 'kis'][${sezon - 1}]); G.stad.yak?.(); D.ist.sezonSure = 60; G.alet.isik(G.stad); D.sahip = D.alet = ${alet}; D.hedef = 12; D.para = 184250; D.yuk = { torba: 6, koyun: ${yrd}, robot: ${yrd ? 2 : 0} };
    for (let q = -36, i = 0; q < -36 + 72 * ${oran}; q += .9, i++) { S.sifirla(); S.serit(-57.6, q, 57.6, q, 0, .5, .4, i % 2 * 4, 1e9); if (S.s.n) S.s.n = 0; } if (${alet} < 4) for (let q = 0; q < 26; q++) { S.sifirla(); S.daire(${x} - .5 + (q % 7) * .1, ${z} - 1.55 - (q / 7 | 0) * .11, .075, q % 8, 1e9); } const o = G.oyuncu; o.x = ${x}; o.z = ${z}; o.yon = o.govde = ${yon}; o.egim = ${egim}; D.torba = 60; })()`);
  await bekle(3500); await p.evaluate(`(() => { const o = OYUN.oyuncu; o.x = ${x}; o.z = ${z}; o.yon = o.govde = ${yon}; o.egim = ${egim}; })()`); await bekle(500); await cek(`belge/${ad}.jpg`);
};
await sahne('satis', 1, 0, 1.6, -34.4, 0.14, 0); await sahne('stadyum', 2, 0, 26, 14, 0.72, 0.1); await sahne('tirnak', 0, 0, 3, 20, 0.12, -0.5); await sahne('tirpan', 4, 0.3, -12, -10, 0.5, -0.3); await sahne('traktor', 8, 0.5, 14, 4, 1.2, -0.3); await sahne('surusu', 7, 0.55, -6, 9, 0.6, -0.25, 1, 5); await sahne('gece', 9, 0.6, 22, 11, 1.1, -0.22, 3);
// stadyumun yenilenmeden önceki hâli ve bir desen siparişi
await p.evaluate("OYUN.stad.yapiKur([])"); await sahne('eski', 0, 0, -14, -33.5, 0.75, 0.05); await p.evaluate("OYUN.stad.yapiKur(['kulube', 'bayrak', 'duvar', 'alt', 'fiskiye', 'isik', 'ust', 'led', 'skor', 'cati'])");
await sahne('siparis', 2, 0, -20, 20, 1.2, -0.35); await p.evaluate("(() => { const G = OYUN, o = G.oyuncu; G.gorev.siparis('dama'); const g = G.D.gorev; window.gx = g.x + g.e / 2 + 0.7; window.gz = g.z + 0.3; o.x = gx; o.z = gz; o.yon = Math.PI / 2; o.egim = -0.42; for (const [i, k] of G.canli.kus.entries()) if (i < 5) Object.assign(k, { hal: 'yer', y: 0 }); })()"); await bekle(5600); await p.evaluate("(() => { const o = OYUN.oyuncu; o.x = gx; o.z = gz; o.yon = Math.PI / 2; o.egim = -0.42; })()"); await bekle(400); await cek('belge/siparis.jpg');
const s = await b.newPage(); for (const n of [192, 512]) { await s.setViewport({ width: n, height: n }); await s.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>` + readFileSync(kok + 'public/simge.svg', 'utf8')); await s.screenshot({ path: `${kok}public/simge-${n}.png` }); }
await b.close(); console.log('görseller hazır');
