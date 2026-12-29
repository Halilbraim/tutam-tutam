// Ekran görüntüleri: her alet ve birkaç saha hâli. `node test/goz.mjs [ad...]`
import { ac, kare, bekle } from './tarayici.mjs';
const istek = process.argv.slice(2), { b, p, hata } = await ac();
const cek = async (ad, kod, sure = 700) => { if (istek.length && !istek.some(i => ad.startsWith(i))) return; await p.evaluate(kod); await bekle(sure); await kare(p, ad); };
if (!hata.length) {
  await cek('00_baslik', '0', 900);
  await p.evaluate(`OYUN.test = { kayitsiz: 1 }; OYUN.basla(); OYUN.ui.e.bildirim.remove = () => {};
    window.sec = i => { OYUN.D.sahip = 9; OYUN.D.alet = i; }; window.yer = (x, z, y, e) => { const o = OYUN.oyuncu; o.x = x; o.z = z; o.yon = o.govde = y; o.egim = e; o.vx = o.vz = 0; OYUN.alet.eski = null; };
    window.bic = (x0, z0, x1, z1) => { for (let z = z0, k = 0; z < z1; z += 2, k++) { const S = OYUN.saha; S.sifirla(); S.serit(k % 2 ? x1 : x0, z + 1, k % 2 ? x0 : x1, z + 1, k % 2 ? Math.PI : 0, 1.01, .1, k % 2 ? 4 : 0); } };`);
  await cek('01_tirnak', 'yer(0, 31, 0, -.7); OYUN.saha.sifirla(); OYUN.saha.daire(.3, 29.6, .35, 2); OYUN.saha.daire(-.4, 29.9, .2, 5); OYUN.girdi.fareD = true', 500);
  await cek('02_kagit', 'sec(1); OYUN.girdi.fareD = false; OYUN.saha.daire(0, 29.4, .7, 2)'); await cek('03_cim', 'sec(2)'); await cek('04_orak', 'sec(3); yer(3, 30, 0, -.6); OYUN.saha.daire(3, 29, 1.2, 1)');
  await cek('05_tirpan', 'sec(4); yer(6, 28, .3, -.45); OYUN.saha.yay(6, 28, -1.87, -.7, .7, .5, 2.4, 1); OYUN.girdi.fareD = true', 450); await cek('06_misina', 'sec(5)', 600);
  await p.evaluate('OYUN.girdi.fareD = false; bic(-52, -34, 52, 4)');
  await cek('07_itmeli', 'sec(6); yer(-3, 5.5, .15, -.32)'); await cek('08_motorlu', 'sec(7); yer(3, 5, .1, -.3)'); await cek('09_traktor', 'sec(8); yer(12, 5.5, .35, -.28)'); await cek('10_bicer', 'sec(9); yer(-14, 6, -.2, -.25)');
  await cek('11_ceza', 'sec(4); yer(30, -4, -1.35, -.12)'); await cek('12_makine', 'yer(1.5, 33.5, 3.1, -.1)'); await cek('13_yardim', 'OYUN.D.yuk.koyun = 4; OYUN.D.yuk.robot = 3; yer(-10, 9, 0, -.35)', 2500);
  await cek('14_panel', "OYUN.D.para = 9e6; OYUN.panelAc('yuk')"); await cek('15_saha', "OYUN.ui.sekme = 'saha'; OYUN.ui.panel()"); await cek('16_menu', 'OYUN.don(); OYUN.menuAc()');
  for (const [i, s] of [['17_aksam', 'aksam'], ['18_gece', 'gece'], ['19_kis', 'kis']]) await cek(i, `OYUN.kip !== 'oyun' && OYUN.don(); sec(7); yer(20, 8, .7, -.12); OYUN.stad.donem('${s}'); OYUN.alet.isik(OYUN.stad)`, 1200);
}
console.log(hata.length ? [...new Set(hata)].slice(0, 6).join('\n') : 'hata yok'); await b.close();
