// Kürkün yükü: kedinin dibinde kürklü ve kürksüz bir kare kaç ms sürer (masaüstü ve telefon görüntüsü)
import { ac } from './tarayici.mjs';
for (const tel of [false, true]) {
  const { b, p, hata } = await ac(tel ? { en: 844, boy: 390, tel: true } : { en: 1920, boy: 1080 }); const s = await p.evaluate(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.saha.sifirla(); G.saha.daire(0, 0, 15, 2); const k = G.canli.kedi, o = G.oyuncu, gl = G.r.getContext(), px = new Uint8Array(4), S = {};
    Object.assign(k, { x: 0, z: 0, hal: 'otur', t: 999, v: 0, yon: Math.PI }); o.x = 0; o.z = 1; o.yon = o.govde = 0; o.egim = -0.75; for (let i = 0; i < 30; i++) G.adim(1 / 60);
    const olc = () => { const t = performance.now(); for (let i = 0; i < 60; i++) { G.kam.updateMatrixWorld(); G.cim.guncelle(G.kam); G.r.render(G.sahne, G.kam); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / 60; }, orta = l => l.sort((a, b) => a - b)[l.length >> 1], A = [], B = []; olc();
    for (let i = 0; i < 7; i++) { G.canli.kurk.uzaklik(1); A.push(olc()); G.canli.kurk.uzaklik(99); B.push(olc()); } G.canli.kurk.uzaklik(1); G.r.info.autoReset = false; G.r.info.reset(); G.r.render(G.sahne, G.kam); S.ucgen = Math.round(G.r.info.render.triangles / 1000) + 'k'; return { kurklu: +orta(A).toFixed(2), kurksuz: +orta(B).toFixed(2), ...S };
  }); console.log(tel ? 'telefon ' : 'masaustu', JSON.stringify(s), hata.filter(h => !/icon from/.test(h))[0] || ''); await b.close();
}
