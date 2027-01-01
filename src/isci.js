// Ses işçisi: müzik ve efektler oyunu bekletmeden, ayrı bir iş parçacığında üretilir.
import { cal } from './beste.js';
import { sesler, kesimSesleri } from './sentez.js';
onmessage = ({ data: { is, ad, sr, tur } }) => {
  if (is === 'muzik') { const p = cal(ad, sr); postMessage({ is, ad, L: p.L, R: p.R, sr }, [p.L.buffer, p.R.buffer]); } else { const s = is === 'kesim' ? kesimSesleri(sr, tur) : sesler(sr, tur); postMessage({ is, s, sr, tur }, Object.values(s).flat().map(d => d.buffer)); }
};
