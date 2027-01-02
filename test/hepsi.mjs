// Bütün testler. Birbirinden bağımsız parçalar üçerli koşar. Geliştirme sunucusu (npm run dev) açık olmalı.
import { spawn } from 'node:child_process';
import { ADRES } from './tarayici.mjs';
if (!(await fetch(ADRES).catch(() => null))?.ok) { console.error(`Önce sunucuyu aç: npm run dev (${ADRES})`); process.exit(1); }
const is = ['saha.mjs 0', 'saha.mjs 1', 'saha.mjs 2', 'saha.mjs 3', 'saha.mjs 4', 'saha.mjs 5', 'kayma.mjs kolay', 'kayma.mjs orta', 'kayma.mjs zor', 'ekonomi.mjs', 'desen.mjs', 'bitis.mjs', 'duzelt.mjs', 'yenilik.mjs', 'yaris.mjs', 'siparis.mjs 0 2', 'siparis.mjs 3 4', 'siparis.mjs 5 6', 'siparis.mjs 7 7', 'siparis.mjs 8 8', 'siparis.mjs 9 10', 'siparis.mjs 11 12', 'siparis.mjs 13 15', 'akis.mjs', 'hata.mjs 012', 'hata.mjs 34', 'hata.mjs 56', 'kilit.mjs', 'top.mjs', 'carpma.mjs', 'yardim.mjs', 'sikisma.mjs', 'karakter.mjs', 'gorunum.mjs', 'pano.mjs', 'dukkan.mjs', 'yansima.mjs', 'cakisma.mjs', 'etki.mjs', 'egim.mjs', 'gece.mjs', 'denge.mjs', 'yonetici.mjs', 'telefon.mjs', 'dil.mjs', 'bot.mjs 30 0 0 11', 'bot.mjs 40 7 0.17 33', 'bot.mjs 200 9 0.988 44'];
const tek = ['kol.mjs', 'ayar.mjs', 'buyuk.mjs', 'denetim.mjs']; // kısa basış ve sürelere bakar: yük altında yanlış kalır, en sonda tek başına koşar
let kotu = 0; const kos = async (is) => { for (let i; (i = is.shift());) await new Promise(r => {
  const t = Date.now(), c = spawn(process.execPath, i.split(' ').map((a, k) => k ? a : 'test/' + a)); let m = ''; c.stdout.on('data', d => m += d); c.stderr.on('data', d => m += d);
  c.on('close', k => { if (k) kotu++; console.log(`${k ? 'KALDI' : 'geçti'}  ${i}  ${((Date.now() - t) / 1000).toFixed(0)} sn${k ? '\n' + m : ''}`); r(); });
}); };
await Promise.all([kos(is), kos(is), kos(is)]); await kos(tek); console.log(kotu ? `${kotu} test kaldı` : 'bütün testler geçti'); process.exitCode = kotu ? 1 : 0;
