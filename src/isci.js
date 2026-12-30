// Ses işçisi: müzik ve efektler oyunu bekletmeden, ayrı bir iş parçacığında üretilir.
import { cal } from './beste.js';
import { sesler } from './sentez.js';
onmessage = ({ data: { is, ad, sr } }) => {
  if (is === 'muzik') { const p = cal(ad, sr); postMessage({ is, ad, L: p.L, R: p.R, sr }, [p.L.buffer, p.R.buffer]); } else { const s = sesler(sr); postMessage({ is, s, sr }, Object.values(s).flat().map(d => d.buffer)); }
};
