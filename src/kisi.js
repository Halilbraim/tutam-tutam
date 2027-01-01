// Oyuncunun karakteri (modeller: blender/kisi.py, baş: blender/bas.py). Tek iskelet: araçta oturur, makinenin arkasında ve elinde aletle yürür, koşar, eğilir, sevinir.
// Kollar tuttuğu aletin ellerine, bacaklar ayağın bastığı yere iki kemikli ters kinematikle uzanır; boş kol adımla sallanır. Birinci şahısta baş çizilmez, gölgesi düşer.
import * as THREE from 'three';
import { modelGeo, modelMalzeme, seyrelt, ESKI, renkler } from './model.js';
import { KABART, El, kolU } from './el.js';
import { GORUNUM } from './gorunum.js';

const V = (...a) => new THREE.Vector3(...a), UST = 0.285, ON = 0.275, UYLUK = 0.43, KAVAL = 0.425, BILEK = 0.095, OMUZ = V(0.180, 0.466, -0.002), BOYUN = V(0, 0.530, 0.012), KALCA = V(0.092, -0.005, -0.012);
/** Boyun kökünden göze: [yukarı, öne, eğilince eklenen öne]. Göz boynun önünde kalır ki kendine bakınca yakanın içi görünmesin. */
export const GOZ = [0.155, 0.10, 0.09];
const _w = V(), _d = V(), _k = V(), _o = V(), _y = V(), _x = V(), _z = V(), _p = V(), _m = new THREE.Matrix4(), kis = (x, a, b) => Math.max(a, Math.min(b, x)), yum = x => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };

// ---- Kumaşlar. Köşe kanalları (blender/kisi.py): vR renk çarpanı, vM.y pürüz, vM.z kumaşın türü, vM.w hangi renk (1 ana, .5 ikinci, .25 ten, 0 kendi rengi). uDesen ana rengin üstüne: 1 kareli, 2 çubuklu forma
const KUMAS_FT = ESKI + 'uniform vec3 uAna, uIki, uBic, uTen; uniform float uDesen;\n', KUMAS = `
  float mMetal = 0., mPuruz = vM.y, elY = 0., tur = vM.z, px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0007, .0022, px); float tenli = step(.12, vM.w) * step(vM.w, .375); vec3 kc = vM.w > .75 ? uAna : vM.w > .375 ? uIki : tenli > .5 ? uTen : vec3(1.);
  float ka = atan(vNes.x / uBic.x, -vNes.z / uBic.y) * uBic.z, sk = px * uBic.z * 2. / (uBic.x + uBic.y), g1 = eg(vNes * 21.), g2 = eg(vNes * 88. + 3.), tuy = eg(vNes * 760.);
  if (uDesen > .5 && vM.w > .75) { float kx = uBic.x < .5 ? vNes.x : atan(vNes.x, -vNes.z) * .052;
    if (uDesen < 1.5) { vec2 k = vec2(kx, vNes.y) / .060, fk = min(fwidth(k), vec2(.3)) + .03, q = abs(fract(k) - .5), bn = smoothstep(.25 - fk, .25 + fk, q), nc = 1. - smoothstep(vec2(.02), .02 + fk, abs(q - .12)); kc = mix(uAna, uIki, .5 * bn.x + .5 * bn.y); kc = mix(kc, uAna * 1.6 + .10, .45 * max(nc.x, nc.y)); }
    else if (uBic.x < .5) { float k = kx / .088, fk = fwidth(k) + .01; kc = mix(uAna, uIki, smoothstep(.25 - fk, .25 + fk, abs(fract(k) - .5))); } }
  mr *= kc;
  if (tenli > .5) { float kn = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.), g3 = eg(vNes * 1500.); mr *= (.90 + .16 * g1) * (1. + kn * vec3(.34, .12, .08)); mPuruz = .54 + .10 * (g3 - .5); elY = (.00012 * eg(vNes * 620.) + .00006 * g3) * yak; } else
  if (tur > .29 && tur < .36) { // penye: tişört ve forma, ince düz örgü
    float v = abs(fract(ka * 2.) - .5), sr = vNes.y * 900. + v * 1.6, ork = 1. - smoothstep(.25, .7, max(sk * 2., px * 900.)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork); mr *= (.88 + .16 * il) * (.90 + .16 * g1 + .05 * g2); elY = .00016 * il * ork + .0004 * g2 * yak; mPuruz = .88;
  } else if (tur > .1 && tur < .3) { // örgü: her ilmek bir "V"
    float v = abs(fract(ka) - .5), sr = vNes.y * 350. + v * 1.7, ork = 1. - smoothstep(.28, .75, max(sk, px * 350.)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork) * mix(1., 1. - .75 * smoothstep(.30, .5, v), ork); mr *= (.70 + .50 * il) * (.90 + .16 * g1 + .10 * tuy * yak); elY = .00048 * il * ork; mPuruz = .96;
  } else if (tur > .3 && tur < .5) { // lastik
    float ork = 1. - smoothstep(.3, .9, sk * .5), rb = mix(.5, .5 + .5 * cos(ka * 3.14159), ork); mr *= (.50 + .62 * rb) * (.92 + .14 * g1); elY = .0009 * rb * ork; mPuruz = .95;
  } else if (tur > .5 && tur < .7) { // dokuma: çapraz dimi
    float d = (ka * 1.5 + vNes.y * 620.), ork = 1. - smoothstep(.25, .7, max(sk * 1.5, px * 620.)), tw = mix(.5, .5 + .5 * sin(d * 6.2832), ork); mr *= (.84 + .20 * tw) * (.86 + .22 * g1 + .10 * g2); mr += kc * .10 * smoothstep(.62, .9, g2) * yak + .0022 * tuy * yak; elY = .00018 * tw * ork + .0006 * g2 * yak; mPuruz = .90;
  } else if (tur > .7 && tur < .9) { // deri: ince gren, sürtünen yerde açılır
    float gr = eg(vNes * 520.), as = smoothstep(.55, .80, g2 * .55 + g1 * .45); mr = mix(mr * (.82 + .30 * gr), mr * 1.5 + vec3(.020, .015, .010), as * .45); elY = .00030 * gr + .0003 * g2; mPuruz = mix(.40, .72, as) + .10 * (gr - .5);
  } else if (tur > .9) { // yansıtıcı bant: cam boncuklu, balık sırtı baskılı
    float b = .5 + .5 * sin((ka + abs(fract(vNes.y * 90.) - .5) * 3.) * 6.2832); mr *= .80 + .22 * b * yak + .10 * tuy; mPuruz = .28; mMetal = .35;
  }`;
/** Düğme, tişört, pantolon… hepsi aynı gölgelendirici; renkler parça başına. bic: [yarı en, yarı derinlik, radyan başına ilmek] */
const kumas = (u, bic, ten = { value: new THREE.Color(1, 1, 1) }, desen = { value: 0 }) => modelMalzeme({ ad: 'kisi', ft: KUMAS_FT, boya: KUMAS, f: KABART, u: { uEski: { value: 0 }, uAna: u[0], uIki: u[1], uBic: { value: V(...bic) }, uTen: ten, uDesen: desen } });
const TUR = 2 * Math.PI, renk = h => ({ value: new THREE.Color(h) });
export { GORUNUM };
/** Beden: [omuz, bel, kalça (en farkı, oran), göğüs (m)]; kilo: [omuz, bel, kalça, göbek (m), kol ve bacak kalınlığı] */
export const BEDEN = { a: [0, 0, 0, 0], b: [-0.085, -0.13, 0.05, 0.021] }, KILO = { ince: [-0.03, -0.06, -0.02, 0, 0.92], normal: [0, 0, 0, 0, 1], iri: [0.05, 0.14, 0.09, 0.036, 1.13] };
/** Üst giysiler: [gövde modeli, kol modeli, desen, birinci şahıstaki kol: 0 örgü, 1 dokuma, 2 çıplak, 3 kareli] */
export const USTLER = { ceket: ['ceket', 'ceket', 0, 1], kazak: ['kazak', 'kazak', 0, 0], yelek: ['yelek', 'kazak', 0, 0], tisort: ['tisort', 'tisort', 0, 2], forma: ['tisort', 'tisort', 2, 2], gomlek: ['gomlek', 'ceket', 1, 3], tulum: ['tulum', 'tisort', 0, 2] };
/** Oyuncunun görünüşü: bütün Kisi'ler bunu giyer, değişince kendiliğinden yenilenir */
let SECILI = GORUNUM, surum = 0;
export function gorunumSec(o) { SECILI = { ...GORUNUM, ...o }; surum++; const u = USTLER[SECILI.ust], f = SECILI.ust === 'forma'; kolU.uKolT.value = u[3]; kolU.uKolA.value = f ? renkler.uTakimA.value : new THREE.Color(SECILI.ustA); kolU.uKolB.value = f ? renkler.uTakimB.value : new THREE.Color(SECILI.ustB); kolU.uTenE.value = new THREE.Color(SECILI.ten); return SECILI; }
/** Adımın boyu (iki adım, m): hızlandıkça uzar. Ayak sesi ve kameranın sallanışı da bundan (oyuncu.js) */
export const adimBoy = v => kis(0.75 + 0.5 * v, 0.9, 3.4);
/** Sakal biçimleri: [bıyık, çene, yanak, uzunluk (m)] */
export const SAKAL = { yok: [0, 0, 0, 0], kirli: [0.62, 0.72, 0.60, 0], biyik: [1, 0, 0, 0.0042], keci: [0.9, 1, 0, 0.0050], kisa: [1, 1, 1, 0.0036], gur: [1, 1, 1, 0.0125] };
/** Saçı altına alan şapkalar: [çizginin yüksekliği, eğimi, altında kalan saçın kalınlığı, açık mı] */
const SAPKA = { kep: [0.212, 0.10, 0.035, 1], hasir: [0.216, 0, 0.035, 1], bere: [0.196, 0.16, 0.02, 1] };

// ---- Baş (blender/bas.py). Yüzde maske vardır: vR allık, dudak, gölge; vM.x bıyık, .y çene, .w yanak; vM.z türü: 0 ten, .1 kaş, .2 kirpik, .5 göz
/** Göz yuvarının ortası ve yarıçapı: bas.py C + GZ, GR (oyun eksenlerinde) */
const GOZ_YERI = V(0.0325, 0.161, -0.079), GOZ_R = 0.0158;
const TEN_VT = 'uniform float uKirp, uGul; uniform vec4 uSakal; uniform vec3 uGozY; uniform float uGozR;\n' + 'float kg(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n';
// göz kapağı yuvarın çevresinde aşağı döner; gülünce ağız köşeleri ve yanaklar kalkar; sakal normal boyunca uzar
const TEN_V = `{ vec3 gk = vec3(position.x < 0. ? -uGozY.x : uGozY.x, uGozY.yz), ge = position - gk; float gr = length(ge), gf = atan(ge.y, -ge.z), gt = aMat.z; if (gt < .4) {
    float gu = clamp((ge.x * (position.x < 0. ? -1. : 1.)) / .0165, -1., 1.), gw = gt > .15 ? 1. : (1. - smoothstep(uGozR * 1.16, uGozR * 1.62, gr)) * smoothstep(-.02, .14, gf) * (1. - smoothstep(.55, 1.25, gf)); float ga = -uKirp * gw * (1. - gu * gu) * .92, gc = cos(ga), gs = sin(ga); if (gr < uGozR * 2.2 && ge.z < 0.) transformed = gk + vec3(ge.x, ge.y * gc - ge.z * gs, ge.y * gs + ge.z * gc) * (1. + .03 * uKirp * gw);
    vec3 ag = position - vec3(position.x < 0. ? -.0232 : .0232, .102, -.094), yk = position - vec3(position.x < 0. ? -.040 : .040, .128, -.072); transformed += uGul * (exp(-dot(ag, ag) / .00022) * vec3(position.x < 0. ? -.0030 : .0030, .0058, .0016) + exp(-dot(yk, yk) / .00030) * vec3(0., .0024, -.0024));
    float sk = max(max(aMat.x * uSakal.x, smoothstep(.06, .3, aMat.y) * aMat.y * uSakal.y), aMat.w * uSakal.z); transformed += normal * uSakal.w * smoothstep(.15, 1., sk) * (.75 + .5 * kg(floor(position * 420.))) + vec3(0., -.55, -.10) * uSakal.w * smoothstep(.3, 1., sk) * (aMat.y * .7);
  } }`;
const TEN_FT = ESKI + 'uniform vec3 uTen, uSac, uGozRenk, uGozY; uniform vec2 uBakis; uniform vec4 uSakal; uniform float uCil, uRuj;\n', TEN = `
  float mMetal = 0., mPuruz = .52, elY = 0., tur = vM.z, px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0004, .0016, px); vec3 gkV = normalize(vViewPosition);
  if (tur > .4) { // göz: iris ve göz bebeği bakışın yönünde, merkezden açıyla boyanır
    vec3 e = normalize(vNes - vec3(vNes.x < 0. ? -uGozY.x : uGozY.x, uGozY.yz)), b = normalize(vec3(uBakis.x, uBakis.y, -1.)); float a = acos(clamp(dot(e, b), -1., 1.)), fa = fwidth(a) + .01; vec3 sx = normalize(cross(vec3(0., 1., 0.), b)), sy = cross(b, sx); float ac = atan(dot(e, sy), dot(e, sx));
    float lif = eg(vec3(cos(ac) * 9., sin(ac) * 9., a * 5.)) * .6 + eg(vec3(cos(ac) * 26., sin(ac) * 26., a * 7.)) * .4, ir = 1. - smoothstep(.56 - fa, .56 + fa, a), bb = 1. - smoothstep(.235 - fa, .235 + fa, a), al = .5 - .5 * sin(ac);
    vec3 ak = vec3(.80, .775, .745) * (1. - .30 * smoothstep(.75, 1.35, a)), ri = uGozRenk * (.55 + 1.15 * lif) * (.55 + 1.05 * al) + uGozRenk * vec3(1.1, .8, .4) * .55 * smoothstep(.36, .24, a); ri *= 1. - .78 * smoothstep(.42, .56, a);
    mr = mix(ak, ri, ir); mr = mix(mr, vec3(.004), bb); mr *= mix(.42, 1., smoothstep(.0074, .0015, vNes.y - uGozY.y)); // üst kapağın gölgesi
    float pr = 1. - smoothstep(.10 - fa, .10 + fa, acos(clamp(dot(e, normalize(b + vec3(-.26, .30, 0.))), -1., 1.))); mr = mix(mr, vec3(1.5), pr * .9); mPuruz = .06;
  } else if (tur > .15) { mr = uSac * .25 + .002; mPuruz = .6; }
  else if (tur > .05) { float t = eg(vNes * vec3(900., 500., 500.) + vec3(0., vNes.x * 800., 0.)); mr = mix(uSac, uTen, .14) * (.45 + .9 * t); mPuruz = .8; elY = .0004 * t; }
  else {
    float g1 = eg(vNes * 46.), g2 = eg(vNes * 620.), g3 = eg(vNes * 1500.), koyu = 1. - smoothstep(.05, .45, dot(uTen, vec3(.33))); vec3 t = uTen * (.93 + .14 * g1); t = mix(t, t * vec3(1.06, .66, .60), vR.r * mix(.62, .35, koyu)); // yanak, burun ucu, kulak
    t = mix(t, t * vec3(.66, .50, .47), min(vR.b / .7, 1.) * .62); float cl = smoothstep(.66, .78, eg(vNes * 330.)) * smoothstep(.45, .65, eg(vNes * 90. + 4.)) * smoothstep(.10, .45, vR.r); t = mix(t, t * vec3(.62, .42, .30), cl * uCil);
    vec3 du = mix(uTen * vec3(.90, .47, .46), vec3(.46, .045, .065), uRuj); t = mix(t, du * (.86 + .28 * eg(vec3(vNes.x * 900., vNes.y * 130., vNes.z * 130.))), vR.g); mPuruz = mix(.56 - .08 * vR.r, .50 - .18 * uRuj, vR.g) + .10 * (g2 - .5); elY = (.00013 * g2 + .00007 * g3) * yak * (1. - vR.g);
    t = mix(t, uSac * .12 + .004, smoothstep(.72, .92, vR.b)); // kirpik dibi
    float sk = max(max(vM.x * uSakal.x, smoothstep(.06, .3, vM.y) * vM.y * uSakal.y), vM.w * uSakal.z), uzn = smoothstep(.0008, .0035, uSakal.w), nk = eg(vNes * vec3(1150., 420., 1150.)), n2 = eg(vNes * vec3(300., 110., 300.) + 7.), dip = smoothstep(.02, .55, sk); float ort = mix(dip * (.34 + .34 * smoothstep(.45, .75, nk)), smoothstep(.06, .34, sk + (nk - .5) * .22 + (n2 - .5) * .18), uzn);
    t = mix(t, uSac * mix(vec3(1.), vec3(.55 + .9 * nk + .5 * (n2 - .5)), .4 + .6 * uzn) + .003, ort); mPuruz = mix(mPuruz, .84, ort); elY += ort * (.0004 * nk + uzn * .0011 * n2) * (1. - smoothstep(.0008, .0022, px)); mr = t;
  }
  // ışığın tenin içinde dağılması: kenarlar sıcak
  { float kn = pow(1. - clamp(dot(normalize(vNormal), gkV), 0., 1.), 3.); if (tur < .05) mr *= 1. + kn * vec3(.34, .12, .08); }`;
// Saç: tellerin yönü kabaca yukarıdan aşağı; her tel öbeği biraz açık ya da koyu, tepede ışık kuşağı
const SAC_FT = ESKI + 'uniform vec3 uSac, uToka; uniform vec4 uSapka;\n', SAC = `
  float mMetal = 0., mPuruz = .74, elY = 0., px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0006, .0022, px); float tl = eg(vNes * vec3(620., 90., 620.) + vNn * 3.), t2 = eg(vNes * vec3(1700., 200., 1700.)), tn = .52 + .85 * vR.r * (.55 + .9 * mix(.5, tl, yak)) + .22 * (t2 - .5) * yak;
  mr = uSac * tn * (1. + .22 * vR.g); float kus = pow(clamp(1. - abs(dot(normalize(vNn), normalize(vec3(0., .80, -.60))) - .62) * 2.2, 0., 1.), 2.); mr += (uSac * .9 + .010) * kus * (.35 + .9 * tl * yak) * .55; elY = .0005 * tl * yak; if (vM.w > .5) { mr = uToka * (.6 + .5 * tl); mPuruz = .6; }`;
/** Şapkanın altında kalan saç başa yapışır: uSapka = [çizginin yüksekliği, eğimi, kalınlık, açık mı] */
const SAC_V = `if (uSapka.w > .5) { vec3 so = vec3(0., .192, .006), sq = position - so; float cu = position.y - uSapka.x + uSapka.y * position.z, ck = smoothstep(-.050, -.006, cu); vec3 sn = sq / vec3(.0750, .0820, .0940); float sr = length(sn), sl = 1. + uSapka.z; if (sr > sl) transformed = mix(position, so + sq / sr * sl, ck); }`;
const tenMal = u => modelMalzeme({ ad: 'ten', vt: TEN_VT, v: TEN_V, n: 'if (aMat.z < .05) vR.a = mix(vR.a, 1., smoothstep(.172, .182, position.y) * smoothstep(-.040, -.055, position.z));', /* kaşın alna düşen gömülü gölgesi leke gibi duruyordu */ ft: TEN_FT, boya: TEN, f: KABART, u: { uEski: { value: 0 }, ...u } }), sacMal = u => modelMalzeme({ ad: 'sac', vt: 'uniform vec4 uSapka;\n', v: SAC_V, ft: SAC_FT, boya: SAC, f: KABART, u: { uEski: { value: 0 }, ...u } });

/** Kemiği a'dan b'ye uzatır: yerel -y kemiğin boyu, -z eklemin baktığı yön */
function uzat(m, a, b, on) { m.position.copy(a); _y.subVectors(a, b).normalize(); _x.crossVectors(on, _y).normalize(); _z.crossVectors(_x, _y); m.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
/** İki kemik: a'dan b'ye, eklem `yon` tarafına bükülür. Eklemin yerini döndürür; yetişmezse b'yi kısaltır. */
function eklem(a, b, l1, l2, yon, o) { _d.subVectors(b, a); let u = _d.length(); _d.divideScalar(u || 1); const en = (l1 + l2) * 0.997; if (u > en) { u = en; b.copy(a).addScaledVector(_d, u); } u = Math.max(u, Math.abs(l1 - l2) * 1.05); const k = (l1 * l1 + u * u - l2 * l2) / (2 * u), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _k.copy(yon).addScaledVector(_d, -yon.dot(_d)).normalize(); return o.copy(a).addScaledVector(_d, k).addScaledVector(_k, h); }

// ---- Beden: modellerin köşeleri bir kez yeniden yerleştirilir (gölge de aynı biçimden düşer)
const bedenler = new Map(), ss = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function bedenGeo(g, ad, parca, o) {
  const B = BEDEN[o.beden] || BEDEN.a, K = KILO[o.kilo] || KILO.normal, om = B[0] + K[0], be = B[1] + K[1], ka = B[2] + K[2], go = B[3], gb = K[3], kl = K[4]; if (!om && !be && !ka && !go && !gb && kl === 1) return g; const an = `${ad} ${g.index.count} ${o.beden} ${o.kilo}`; if (bedenler.has(an)) return bedenler.get(an);
  const P = g.attributes.position, p = P.array.slice(); for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    if (parca === 'govde') { const bo = 1 - ss(0.485, 0.525, y), bl = Math.exp(-(((y - 0.14) / 0.11) ** 2)), f = (om * ss(0.20, 0.42, y) + be * bl + ka * (1 - ss(-0.02, 0.12, y))) * bo; p[i] = x * (1 + f); p[i + 2] = z * (1 + (be * bl * 0.7 + ka * 0.6 * (1 - ss(-0.02, 0.12, y))) * bo); if (z < 0.02) { const on = ss(0.02, -0.06, z); p[i + 2] -= on * (gb * Math.exp(-(((y - 0.07) / 0.12) ** 2) - (x / 0.15) ** 2) + go * (Math.exp(-(((x - 0.076) / 0.056) ** 2) - ((y - 0.318) / 0.062) ** 2) + Math.exp(-(((x + 0.076) / 0.056) ** 2) - ((y - 0.318) / 0.062) ** 2))); } }
    else { const bit = { uyluk: [-9, -8], kaval: [-0.36, -0.20], ust: [-9, -8], on: [-0.23, -0.10] }[parca], k = 1 + (kl - 1) * ss(bit[0], bit[1], y); p[i] = x * k; p[i + 2] = z * k; }
  }
  const y = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) y.setAttribute(k, v); y.setAttribute('position', new THREE.BufferAttribute(p, 3)); y.setIndex(g.index); y.userData.kalici = true; bedenler.set(an, y); return y;
}

export class Kisi {
  /** ref: karakterin içinde durduğu grup (ileri -z), eller: tuttuğu aletin El'leri (sonradan değişebilir); boş kalan kola açık el gelir */
  constructor(ref, eller = [], tel = false) {
    const G = ad => tel && !ad.startsWith('bas_yuz') ? seyrelt(modelGeo(ad), 0.0016) : modelGeo(ad), /* yüz sadeleşince gülerken ağzı çarpılıyor */ r = this.r = { ustA: renk(GORUNUM.ustA), ustB: renk(GORUNUM.ustB), pant: renk(GORUNUM.pant), serit: renk(GORUNUM.serit), bot: renk(GORUNUM.bot) }, ustR = [r.ustA, r.ustB], altR = [r.pant, r.serit];
    const y = this.yz = { uTen: renk('#d9a281'), uSac: renk('#2a1c14'), uGozRenk: renk('#5b3a1e'), uGozY: { value: GOZ_YERI }, uGozR: { value: GOZ_R }, uBakis: { value: new THREE.Vector2() }, uSakal: { value: new THREE.Vector4(0, 0, 0, 0) }, uKirp: { value: 0 }, uGul: { value: 0 }, uCil: { value: 0 }, uRuj: { value: 0 }, uToka: renkler.uTakimB, uSapka: { value: new THREE.Vector4(0, 0, 0, 0) } }, ds = this.desen = { value: 0 }, bacakM = kumas(altR, [1, 1, 144 / TUR], y.uTen), kolM = kumas(ustR, [1, 1, 128 / TUR], y.uTen, ds);
    this.G = G; this.ref = ref; this.eller = eller; this.t = Math.random() * 20; this.by = 0; this.faz = 0; this.fe = 0; this.yur = 0; this.kos = 0; this.sev = 0; this.otr = 0; this.zip = 0; this.kirpT = 2; this.bkT = 0; this.bk = [0, 0, 0, 0]; this.yon = V(0, 0, -1); this.kalcaY = 0; this.goz = [1.6, 0];
    const g = this.g = new THREE.Group(), mesh = (ad, m) => { const q = ad ? new THREE.Mesh(G(ad), m) : new THREE.Mesh(undefined, m); q.receiveShadow = true; q.frustumCulled = false; g.add(q); return q; }, cift = m => [1, -1].map(s => { const q = mesh(null, m); q.scale.x = s; return q; });
    this.kalca = mesh(null, kumas(altR, [0.17, 0.12, 330 / TUR], y.uTen)); this.uyluk = cift(bacakM); this.kaval = cift(bacakM); this.bot = cift(kumas([r.bot, r.serit], [1, 1, 60 / TUR], y.uTen)); this.govde = mesh(null, kumas(ustR, [0.17, 0.12, 330 / TUR], y.uTen, ds)); this.ust = cift(kolM); this.on = cift(kolM);
    const b = this.bas = new THREE.Group(); b.rotation.order = 'YXZ'; b.scale.setScalar(1.07); this.yuz = new THREE.Mesh(undefined, tenMal(y)); this.sac = new THREE.Mesh(undefined, sacMal(y)); this.sapka = new THREE.Mesh(undefined, kumas([renkler.uTakimB, renkler.uTakimA], [0.0845, 0.1035, 60 / TUR])); this.gozluk = new THREE.Mesh(undefined, kumas(ustR, [0.0845, 0.1035, 60 / TUR])); b.add(this.yuz, this.sac, this.sapka, this.gozluk); for (const q of b.children) { q.receiveShadow = true; q.frustumCulled = false; }
    g.add(b); this.giydir(SECILI); this.sr = surum; ref.add(g); for (const e of eller) e.kes(0.062);
  }
  giydir(o) {
    o = this.gor = { ...GORUNUM, ...o }; const y = this.yz, B = BEDEN[o.beden] || BEDEN.a, K = KILO[o.kilo] || KILO.normal, geo = (ad, p) => bedenGeo(this.G(ad), ad, p, o), U = USTLER[o.ust] || USTLER.ceket, forma = o.ust === 'forma', tulum = o.ust === 'tulum'; this.omX = OMUZ.x * (1 + (B[0] + K[0]) * 0.9); this.kaX = KALCA.x * (1 + B[2] + K[2]);
    y.uTen.value.set(o.ten); y.uSac.value.set(o.sacR); y.uGozRenk.value.set(o.goz); y.uSakal.value.set(...(SAKAL[o.sakal] || SAKAL.yok)); y.uSapka.value.set(...(SAPKA[o.sapka] || [0, 0, 0, 0])); y.uRuj.value = o.ruj || 0; y.uCil.value = o.cil || 0; this.yuz.geometry = this.G('bas_yuz_' + o.yuz);
    for (const k of ['sac', 'sapka', 'gozluk']) { const v = o[k] !== 'yok'; this[k].visible = v; if (v) this[k].geometry = this.G(`bas_${k}_${o[k]}`); }
    for (const k in this.r) this.r[k].value = new THREE.Color(o[k]); if (forma) { this.r.ustA.value = renkler.uTakimA.value; this.r.ustB.value = renkler.uTakimB.value; } else if (tulum) this.r.ustB.value = this.r.pant.value; this.desen.value = U[2];
    this.govde.geometry = geo('kisi_govde_' + U[0], 'govde'); this.kalca.geometry = geo('kisi_kalca', 'govde'); const a = o.alt === 'sort' && !tulum ? '_sort' : '', tak = (l, ad, p) => { const q = p ? geo(ad, p) : this.G(ad); for (const m of l) m.geometry = q; }; tak(this.uyluk, 'kisi_uyluk' + a, 'uyluk'); tak(this.kaval, 'kisi_kaval' + a, 'kaval'); tak(this.ust, 'kisi_ust_' + U[1], 'ust'); tak(this.on, 'kisi_on_' + U[1], 'on'); tak(this.bot, o.ayak === 'spor' ? 'kisi_bot_spor' : 'kisi_bot');
  }
  /** Birinci şahıs: baş (alet: eldeki alet ve onu tutan kollar da) kameraya görünmez, yalnız gölgesi düşer (gölge haritası katmanı goruntu.js KAT_GOLGE) */
  birinci(v, alet = null) {
    const ayar = (q, g) => { for (const k of [0, 5]) g ? q.layers.disable(k) : q.layers.enable(k); }; for (const q of this.bas.children) ayar(q, v); if (!alet) return;
    for (const i of [0, 1]) { const g = v && this.eller.some(e => +(e.solda ?? e.sol) === i); ayar(this.ust[i], g); ayar(this.on[i], g); const k = v && this.oturmus; this.ust[i].scale.set(k ? 0.74 : 1, 1, k ? 0.74 : 1); this.on[i].scale.set(k ? 0.80 : 1, 1, k ? 0.80 : 1); /* araçta kollar göze çok yakındır: olduğu kalınlıkta kütük gibi görünür */ } alet.traverse(q => { if (q.isMesh) ayar(q, v); });
  }

  /** Oturur. kalca: [y, z]; egim: öne yatma (derece); diz, bilek: sağ bacağın noktaları (sol aynalanır) */
  otur({ kalca, egim, diz, bilek, ayak = 0 }) {
    this.kalca.position.set(0, kalca[0], kalca[1]); this.kalca.rotation.set(0.10, 0, 0); this.egim = egim * Math.PI / 180; this.yur = this.kos = this.zip = 0;
    for (const i of [0, 1]) { const s = i ? -1 : 1; this.bacak(i, _w.set(bilek[0] * s, bilek[1], bilek[2]), _z.set((diz[0] - KALCA.x) * s, diz[1] - kalca[0], diz[2] - kalca[1]).clone(), ayak, -s * 0.16); }
  }
  /** Ayakta durur, yürür ya da koşar. vx, vz: gövdenin kendi uzayında hız (ileri -z); z: kalçanın yeri; egim: öne yatma (derece); faz: adımın payı (0-1, iki adım); boy: çömelince kalçanın yüksekliği; on: ayakların kalçadan ne kadar önde bastığı; don: olduğu yerde dönüyor (0-1) */
  yuru(d, vx, vz, z, egim, faz = null, boy = 9, on = 0, don = 0) {
    const v = Math.hypot(vx, vz), a1 = Math.min(1, d * 8), hz = this.yur += ((v > 0.10 ? 1 : 0) - this.yur) * a1, ks = this.kos += (yum((v - 3.5) / 1.3) - this.kos) * a1, dn = this.don_ = (this.don_ || 0) + (don - (this.don_ || 0)) * a1, C = adimBoy(v), pay = kis(0.66 - 0.05 * v, 0.44, 0.62) - 0.07 * ks, L = Math.min(pay * C, 1.02); this.fe = (this.fe + d * 1.5 * dn * (1 - hz)) % 1; this.faz = faz === null ? (this.faz + v * d / C) % 1 : (faz + this.fe) % 1; if (v > 0.10) this.yon.set(vx / v, 0, vz / v); const il = -this.yon.z; let en = Math.min(0.940, boy) - 0.025 * ks;
    const t = this.t, sv = this.sev, zp = sv * Math.sin(t * 7.2), hop = this.zip = Math.max(0, zp) * 0.15; en -= Math.max(0, -zp) * 0.055; // sevinince zıplar, inince dizini kırar
    const A = [0, 1].map(i => {
      const s = i ? -1 : 1, p = (this.faz + i * 0.5) % 1; let f, y = 0, a = 0; // a: topuk kalkışı (+) ya da burun kalkışı (-)
      if (p < pay) { const q = p / pay; f = L * (0.5 - q); a = q > 0.6 ? 0.62 * yum((q - 0.6) / 0.4) : -0.26 * (1 - yum(q / 0.16)); } else { const q = (p - pay) / (1 - pay); f = L * (yum(q) - 0.5); y = (0.055 + 0.03 * Math.min(v, 4)) * Math.sin(Math.PI * q) ** 1.1 + ks * 0.20 * Math.sin(Math.PI * Math.min(1, q * 1.25)) ** 1.3; a = (0.62 + 0.75 * ks) * (1 - yum(q / (0.45 + 0.35 * ks))) + 0.30 * Math.sin(Math.min(1, q / 0.5) * Math.PI) - 0.26 * yum((q - 0.6) / 0.4); }
      const yh = Math.max(hz, dn * 0.55); y *= kis(boy / 0.94, 0.45, 1); a = a * yh * il + hop * 2.6; f *= hz; const k = a > 0 ? 0.13 : -0.05, by = BILEK * Math.cos(a) + k * Math.sin(a), bz = k * (1 - Math.cos(a)) + BILEK * Math.sin(a); // topuk kalkarken ayak burnunun üstünde döner
      return [_w.set(s * (0.098 - 0.02 * hz - 0.03 * ks) + this.yon.x * f, by + y * yh + hop, z - on - 0.02 + (i ? 0.05 : -0.05) * (1 - hz) + this.yon.z * f - bz).clone(), a, s, p < pay || hz < 0.5];
    });
    for (const [b, , s, bas] of A) if (bas) { const u = Math.hypot(b.x - s * this.kaX, b.z - z - KALCA.z), l = (UYLUK + KAVAL) * 0.992; en = Math.min(en, b.y + Math.sqrt(Math.max(0.2, l * l - u * u))); }
    en += ks * 0.030 * Math.cos(this.faz * 2 * TUR - 1.9); this.kalcaY += (en - this.kalcaY) * (this.kalcaY ? Math.min(1, d * 22) : 1); const sal = Math.sin(this.faz * TUR), ag = Math.sin(t * 0.37) * (1 - hz) * (1 - sv); // dururken ağırlığını bir o bacağına bir öbürüne verir
    this.kalca.position.set(sal * 0.014 * hz + ag * 0.022, this.kalcaY - Math.abs(ag) * 0.008, z); this.kalca.rotation.set(-0.05 - egim * 0.006, sal * (0.07 + 0.08 * ks) * hz * il, -sal * 0.03 * hz + ag * 0.045); this.egim = (egim + 9 * ks + 2.5 * hz * Math.max(0, il)) * Math.PI / 180;
    A.forEach(([b, a, s], i) => this.bacak(i, b, _z.set(s * (0.10 + (boy < 0.8 ? 0.35 : 0)), 0, -1).clone(), a, -s * (0.10 + (boy < 0.8 ? 0.14 : 0))));
  }
  bacak(i, bilek, yon, a, yaw) { const s = i ? -1 : 1, H = _o.set(this.kaX * s, KALCA.y, KALCA.z).applyEuler(this.kalca.rotation).add(this.kalca.position).clone(), B = bilek.clone(), D = eklem(H, B, UYLUK, KAVAL, yon, V()), on = _k.clone(); uzat(this.uyluk[i], H, D, on); uzat(this.kaval[i], D, B, on); const b = this.bot[i]; b.position.copy(B); b.rotation.set(-a, yaw, 0, 'YXZ'); }

  /** Boş kol: yürürken karşı bacakla, koşarken dirsek bükülü sallanır; otururken dizde durur, sevinince havaya kalkar */
  bosKol(i, O, M) {
    const s = i ? -1 : 1, t = this.t, hz = this.yur, ks = this.kos, sv = this.sev, ot = this.otr, r = (a, b, k) => a + (b - a) * k, sal = -s * Math.cos(this.faz * TUR + 0.25) * hz * (0.38 + 0.42 * ks); // 0: aşağı, +: öne
    let a = r(0.03 + 0.015 * Math.sin(t * 1.6 + i) + sal + 0.05 * ks, 0.42, ot), b = r(0.20 + 0.03 * Math.sin(t * 0.9 + i * 2) + 0.24 * Math.max(0, sal) + ks * (1.25 + 0.25 * sal), 1.02, ot), ac = r(0.13 - 0.03 * hz + 0.07 * ks, 0.10, ot), ic = r(0.02, 0.26, ks); const y = Math.sin(t * 7.2 + i * 0.9); a = r(a, 2.55 + 0.18 * y, sv); b = r(b, 0.55 - 0.35 * y, sv); ac = r(ac, 0.34, sv); ic = r(ic, 0, sv);
    const yn = (x, aci) => V(s * Math.sin(x), -Math.cos(aci) * Math.cos(x), -Math.sin(aci) * Math.cos(x)).transformDirection(M), u = yn(ac, a), w = yn(ac * 0.35 - ic, a + b), D = u.clone().multiplyScalar(UST).add(O), B = w.clone().multiplyScalar(ON).add(D);
    uzat(this.ust[i], O, D, V(0, Math.sin(a), -Math.cos(a)).transformDirection(M)); uzat(this.on[i], D, B, V(0, Math.sin(a + b), -Math.cos(a + b)).transformDirection(M));
    const e = (this.acik ||= [new El('el_acik'), new El('el_acik', true)].map(q => { q.kes(0.062); this.g.add(q.g); return q; }))[i], yy = w.negate(), zz = V(s * (0.93 - 0.9 * ot), ot, -0.36 + 1.2 * sv).transformDirection(M); /* elin sırtı */ zz.addScaledVector(yy, -zz.dot(yy)).normalize(); e.g.position.copy(B); e.g.quaternion.setFromRotationMatrix(_m.makeBasis(_x.crossVectors(zz, yy), zz, yy)); e.g.visible = true;
  }
  /** Göz kırpma, bakışın gezinmesi, gülümseme */
  yuzOyna(d) {
    const y = this.yz; this.kirpT -= d; if (this.kirpT < -0.17) this.kirpT = 1.6 + Math.random() * 4.2; const k = -this.kirpT / 0.17; y.uKirp.value = d && k > 0 ? Math.sin(Math.min(1, k) * Math.PI) ** 0.7 : 0; if ((this.bkT -= d) < 0) { this.bkT = 0.7 + Math.random() * 2.6; const r = Math.random(); this.bk[2] = r < 0.45 ? 0 : (Math.random() - 0.5) * 0.42; this.bk[3] = r < 0.45 ? 0 : (Math.random() - 0.6) * 0.20; }
    const a = Math.min(1, d * 22); this.bk[0] += (this.bk[2] - this.bk[0]) * a; this.bk[1] += (this.bk[3] - this.bk[1]) * a; y.uBakis.value.set(this.bk[0], this.bk[1]); const g = Math.max(this.sev, this.gul ?? 0.14); y.uGul.value += (g - y.uGul.value) * Math.min(1, d * 5);
  }

  /** Gövde, kollar ve baş. don: direksiyon (-1..1); bak: bakışın gövdeye göre açısı (null: baş kendi bakınır) */
  guncelle(d, don = 0, bak = null) {
    if (this.sr !== surum) { this.sr = surum; this.giydir(SECILI); } this.t += d; const t = this.t, nf = Math.sin(t * 1.6), k = this.kalca, g = this.govde, bk = bak === null ? this.by : kis(bak, -1.3, 1.3), ot = !!this.oturmus; this.don = (this.don || 0) + (bk * 0.30 - (this.don || 0)) * Math.min(1, d * 7); this.otr += (+ot - this.otr) * (d ? Math.min(1, d * 6) : 0); this.yuzOyna(d); this.yat = (this.yat || 0) + (kis(don, -1, 1) * 0.07 - (this.yat || 0)) * Math.min(1, d * 5);
    g.position.copy(k.position); g.rotation.set(-this.egim + nf * 0.006, this.don - k.rotation.y * 0.8 + (this.burk || 0), this.yat - k.rotation.z * 0.7); g.scale.set(1 + nf * 0.003, 1, 1 + nf * 0.007); g.updateMatrix(); this.ref.updateWorldMatrix(true, false); const T = _m.copy(this.ref.matrixWorld).invert().clone(), dolu = [0, 0];
    for (const e of this.eller) {
      const i = e.solda ?? e.sol ? 1 : 0, s = i ? -1 : 1, O = _p.set(this.omX * s, OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).clone(); dolu[i] = 1; e.g.updateWorldMatrix(true, false); const B = e.b.p.clone().applyMatrix4(e.g.matrixWorld).applyMatrix4(T); _w.subVectors(B, O); const u = _w.length(), en = (UST + ON) * 0.985; if (u > en) O.addScaledVector(_w, (u - en) / u); // uzağa omuz da uzanır
      const D = eklem(O, B, UST, ON, _z.set(s * 0.55, -1, 0.30).clone(), V()), dis = _k.clone().negate(); uzat(this.ust[i], O, D, dis); uzat(this.on[i], D, B, dis); e.uy([D.x * s, D.y, D.z], this.ref, 1.2);
    }
    if (!(dolu[0] && dolu[1])) { const M = _kolM.makeRotationFromEuler(_kolE.set(g.rotation.x * 0.35, g.rotation.y, 0, 'YXZ')); for (const i of [0, 1]) if (!dolu[i]) this.bosKol(i, _p.set(this.omX * (i ? -1 : 1), OMUZ.y, OMUZ.z).applyMatrix4(g.matrix).clone(), M); } if (this.acik) for (const i of [0, 1]) if (dolu[i]) this.acik[i].g.visible = false;
    const N = _p.copy(BOYUN).applyMatrix4(g.matrix), hy = bak === null ? -don * 0.55 + Math.sin(t * 0.31) * Math.max(0, Math.sin(t * 0.13)) * 0.30 : bk; this.by += (hy - this.by) * Math.min(1, d * 4); this.bas.position.copy(N); this.bas.rotation.set(-0.06 - Math.max(0, this.egim - 0.1) * 0.45 + this.sev * 0.22 + Math.sin(t * 0.47) * 0.03 + (this.basE || 0), this.by, -this.by * 0.10 - this.yat * 0.6); this.goz[0] = N.y + GOZ[0]; this.goz[1] = N.z;
  }
}
const _kolM = new THREE.Matrix4(), _kolE = new THREE.Euler();
