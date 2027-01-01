// Eldivenli eller ve elde tutulan aletler (modeller: blender/el.py, blender/alet.py).
// Kol her karede omza yönelir, bilek köşe gölgelendiricisinde bükülür; başparmak ve parmaklar makasın kollarını izler.
import * as THREE from 'three';
import { modelGeo, modelMalzeme, modelMesh, ESKI } from './model.js';

const V = (...a) => new THREE.Vector3(...a), EGIK = 22 * Math.PI / 180;
const KOLY = V(0, -Math.sin(EGIK), Math.cos(EGIK)), DUZ = V(0, 0, 1);
/** Bileğin yeri ve kolun yönü: blender/el.py üretirken yazar (BILEK satırları, blender/cikti/el.log) */
const BILEK = { el_yumruk: { p: V(0.0058, -0.0119, 0.0891), e: KOLY }, el_tirnak: { p: V(0.01, -0.0094, 0.0926), e: KOLY }, el_makas: { p: V(0.0286, 0.0137, 0.2208), e: DUZ }, el_acik: { p: V(0, 0, 0), e: DUZ } };
/** Eldivenden sonraki kol karakterin giysisidir (kisi.js gorunumSec). uKolT: 0 örgü, 1 dokuma, 2 çıplak kol, 3 kareli */
export const kolU = { uKolT: { value: 1 }, uKolA: { value: new THREE.Color('#39383c') }, uKolB: { value: new THREE.Color('#a3a3a6') }, uTenE: { value: new THREE.Color('#d9a281') } };

const KOSE = 'uniform mat4 uKA, uKB; uniform mat3 uBil; uniform float uUz, uKes; uniform vec3 uBp, uEks; uniform float uKolT;\n';
const DOKU = `uniform vec3 uBp, uEks, uKolA, uKolB, uTenE; uniform float uEl, uKolT, uKes;
float elH(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float elG(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1);
  return mix(mix(mix(elH(i), elH(i + e.yxx), f.x), mix(elH(i + e.xyx), elH(i + e.yyx), f.x), f.y), mix(mix(elH(i + e.xxy), elH(i + e.yxy), f.x), mix(elH(i + e.xyy), elH(i + 1.), f.x), f.y), f.z); }
`;
// Eldiven: sırtı ince melanj örgü; avuç, parmak içleri ve uçlar takım renginde deri, kenarı dikişli; fitilli bilek ve takım renginde ağız. Ardından giysinin kolu.
// Köşe kanalları blender/el.py'de: vR.r aşınma, vR.g deride eklem buruşması, kumaşta elin eni, vR.b bilekten uca uzunluk (/.22 m), vR.a gömülü gölge, vM.y kat derinliği, vM.z kumaş alanı (.5 dikiş, altı deri)
const BOYA = `
  float mMetal = 0., mPuruz = .6, elY = 0.; vec3 kq = vNes - uBp; float kS = dot(kq, uEks); if (kS > uKes) discard; float ka = atan(dot(kq - uEks * kS, cross(uEks, vec3(1., 0., 0.))), kq.x);
  float kat = vM.y - .5, cuk = clamp(-kat * 2., 0., 1.), px = max(length(fwidth(vNes)), 1e-6), yak = 1. - smoothstep(.0005, .0014, px), ao = smoothstep(.08, .85, vR.a);
  vec4 d1 = vec4(.5, 0., .5, .5), d2 = d1, d3 = d1; if (uGV > .5) { d1 = ucEksen(vNes * 11., vNn); d2 = ucEksen(vNes * 4.1 + .2, vNn); d3 = ucEksen(vNes * 1.6 + .6, vNn); }
  if (kS < .0700) {
    float bil = smoothstep(-.004, .006, kS), sa = (vM.z - .5) * .03, k = smoothstep(-px, px, sa), ho = 0., hl = 0., pd = 0.; vec3 orgu = vec3(0.), deri = vec3(0.);
    if (k > 0.) {
    // örgü: her ilmek bir "V"; en: parmağın eni, boyu: parmak boyunca yay uzunluğu
    float boyu = uEl > .5 ? vNes.z : vNes.y > .040 && vNes.z > -.012 ? vNes.y : atan(vNes.z + .008, vNes.x - .006) * .036, en = uEl > .5 ? vNes.x - vNes.y * vNn.x : vNes.y > .040 && vNes.z > -.012 ? vNes.x + vNes.z * .5 : vNes.y;
    float lb = step(0., kS); boyu = mix(boyu, kS, lb); float u1 = mix(en * 760., ka * 11., lb), v = abs(fract(u1) - .5), sr = boyu * 1000. + v * 1.5, ork = (1. - smoothstep(.00025, .0008, px)), il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork) * mix(1., 1. - .8 * smoothstep(.28, .5, v), ork);
    float mel = elG(vec3(floor(u1) * 3.1, floor(sr) * 1.7, 4.)) * ork + .5 * (1. - ork); orgu = mix(vec3(.046, .049, .055), vec3(.125, .129, .137), mel * .6 + .2 + (d3.b - .5) * .25) * (.62 + .55 * il); orgu *= mix(1., .55, cuk) * mix(vec3(.42), vec3(1.), ao); orgu *= 1. - .5 * (1. - smoothstep(.0002, .0007 + px, abs(kS)));
    float sc = min(min(abs(vR.g - .3), abs(vR.g - .5)), abs(vR.g - .7)) * .095, sb = vR.b * .22, si = smoothstep(.040, .046, sb) * (1. - smoothstep(.080, .086, sb)) * smoothstep(.004, .006, sa) * (1. - lb), cz = (1. - smoothstep(.0007, .0007 + max(px, .0003), sc)) * si; // el sırtında takım renginde üç dikiş
    ho = .00022 * il + .0008 * (1. - smoothstep(.0002, .0014, sc)) * si; orgu *= 1. - .40 * (1. - smoothstep(.0008, .0024, sc)) * si; orgu = mix(orgu, uTakimA * (.55 + .25 * il), cz * .9);
    }
    if (k < 1.) {
    // deri: ince gözenek, eklemin içinde enine kırışık, tutan yerlerde hafif parlamış ve tozlanmış; kenarı kıvrılıp dikilmiş
    float g1 = elG(vNes * 620.), g2 = elG(vNes * 1500. + 7.), ky = 1. - abs(elG(vec3(vR.b * 120., vNes.xy * 26.)) * 2. - 1.), kr = vR.g * smoothstep(.72, .98, ky), toz = vR.r * smoothstep(.40, .75, elG(vNes * 70.) * .6 + d2.b * .4); float gz = mix(.5, g1 * .6 + g2 * .4, yak);
    deri = max(mix(uTakimB, vec3(dot(uTakimB, vec3(.33))), .14), vec3(.030, .031, .034)) * (.80 + .22 * gz + (d3.b - .5) * .16); deri *= (1. - .30 * kr) * mix(1., .50, cuk) * mix(vec3(.40, .36, .36), vec3(1.), ao); deri = mix(deri, deri * .72 + vec3(.040, .034, .024), toz * .45);
    float ken = smoothstep(-.0036, -.0030, sa), adim = .5 + .5 * sin(vR.b * .22 / .0034 * 6.2832); pd = (1. - smoothstep(.00022, .00022 + px, abs(sa + .0019))) * smoothstep(.30, .30 + min(.4, px * 700.), adim) * (1. - smoothstep(.0008, .0016, px)) * (1. - bil);
    deri *= 1. - .22 * ken * (1. - smoothstep(-.0030, -.0024, sa)); deri = mix(deri, vec3(.50, .48, .44), pd * .85); hl = .00016 * gz * yak - .00045 * kr + .0005 * ken * (1. - smoothstep(-.0006, .0, sa)) + .00030 * pd;
    }
    vec3 c = mix(deri, orgu, k); elY = mix(hl, ho, k); mPuruz = mix(.66 - .10 * vR.r + .12 * pd, .95, k);
    c *= 1. - .55 * (1. - smoothstep(.0, .0005 + px, abs(sa))) * (1. - bil); // iki parçanın birleştiği çukur    // bilek: fitilli lastik; ağızda takım renginde baskı dikişi
    if (kS > -.004) { float ft = .5 + .5 * cos(ka * 34.); c *= mix(1., .52 + .60 * ft, bil * (1. - smoothstep(.0625, .0632, kS))); elY += bil * .0005 * ft; float ag = smoothstep(.0632, .0632 + px, kS), bd = .5 + .5 * sin(ka * 95. + kS * 1500.); c = mix(c, uTakimA * (.45 + .55 * bd) * .85, ag); elY = mix(elY, .0006 * bd, ag); }
    mr = c;
  } else {
    if (uKolT > 1.5 && uKolT < 2.5) { // çıplak kol
      float g1 = elG(vNes * 46.), g2 = elG(vNes * 620.), g3 = elG(vNes * 1500.), kn = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.), tl = smoothstep(.80, .93, elG(vec3(ka * 90., kS * 240., 2.))) * (1. - smoothstep(.6, 1.6, abs(ka))); mr = uTenE * (.90 + .18 * g1) * (1. + kn * vec3(.34, .12, .08)); mr *= 1. - .22 * tl * yak; mr *= mix(vec3(.62, .50, .46), vec3(1.), smoothstep(.0700, .0860, kS)); mPuruz = .54 + .10 * (g3 - .5); elY = (.00012 * g2 + .00006 * g3) * yak;
    } else if (uKolT > .5) { // dokuma kol: manşet, sonra çapraz dimi; gömlekte kareli
      float ms = 1. - smoothstep(.1140, .1160, kS), g1 = elG(vNes * 21.), g2 = elG(vNes * 88. + 3.), d = ka * 30. + kS * 620., ork = 1. - smoothstep(.25, .7, px * 620.), tw = mix(.5, .5 + .5 * sin(d * 6.2832), ork), dk = (1. - smoothstep(.0004, .0009, abs(kS - .1105))) + (1. - smoothstep(.0004, .0009, abs(kS - .0790))); vec3 kc = uKolA;
      if (uKolT > 2.5) { vec2 k = vec2(ka * .052, kS) / .060, fk = min(fwidth(k), vec2(.3)) + .03, q = abs(fract(k) - .5), bn = smoothstep(.25 - fk, .25 + fk, q), nc = 1. - smoothstep(vec2(.02), .02 + fk, abs(q - .12)); kc = mix(uKolA, uKolB, .5 * bn.x + .5 * bn.y); kc = mix(kc, uKolA * 1.6 + .10, .45 * max(nc.x, nc.y)); }
      mr = kc * (.84 + .20 * tw) * (.86 + .22 * g1 + .10 * g2) * (1. - .35 * dk * (.5 + .5 * sin(ka * 120.))); mr += kc * .10 * smoothstep(.62, .9, g2) * yak; elY = .00018 * tw * ork + .0005 * g2 * yak - .0004 * dk; mPuruz = .90; mr *= mix(1., .34, smoothstep(.0, .85, cuk) * (1. - ms)) * (1. + .32 * max(kat, 0.)); mr *= smoothstep(.0690, .0790, kS) * .55 + .45; mr *= .60 + .40 * smoothstep(.1170, .1230, kS) * (1. - ms) + .40 * ms; mr *= .6 + .4 * smoothstep(.15, .85, vR.a);
    } else {
    // örgü kol: 1x1 lastik, sonra düz örgü; her ilmek bir "V"
    float lst = 1. - smoothstep(.1150, .1162, kS), kb = kS + kat * .004, b1 = smoothstep(.148, .1484, kb) - smoothstep(.168, .1684, kb), b2 = smoothstep(.180, .1804, kb) - smoothstep(.200, .2004, kb);
    float sut = ka * 34., v = abs(fract(sut) - .5), ork = 1. - smoothstep(.25, .75, max(fwidth(kS * 520.), fwidth(ka * 34.) * step(fwidth(ka), 1.))), sr = kS * 520. + v * 1.7, il = mix(.5, .5 + .5 * sin(sr * 6.2832), ork) * mix(1., 1. - .75 * smoothstep(.30, .5, v), ork);
    vec3 ipl = mix(uKolA, uKolB, clamp(b1 + b2, 0., 1.)), lr = mix(uKolB, uKolA, step(.1085, kS) + step(kS, .0765)); float rb = .5 + .5 * cos(ka * 44.);
    mr = mix(ipl * (.70 + .46 * il), lr * (.42 + .62 * rb) * (.88 + .16 * il), lst); mr *= 1. + (d3.b - .5) * .20 + (elG(vNes * 900.) - .5) * .12 * yak; // iplik tüyü
    elY = mix(.00026 * il, .0009 * rb + .0001 * il, lst); mPuruz = .96; mr *= mix(1., .34, smoothstep(.0, .85, cuk) * (1. - lst)) * (1. + .16 * max(kat, 0.) * 2.); mr *= smoothstep(.0690, .0790, kS) * .55 + .45; mr *= .60 + .40 * smoothstep(.1170, .1230, kS) * (1. - lst) + .40 * lst; mr *= .6 + .4 * smoothstep(.15, .85, vR.a);
    }
  }`;
export const KABART = `vec3 eX = dFdx(-vViewPosition), eYy = dFdy(-vViewPosition); float hX = dFdx(elY), hY = dFdy(elY); vec3 r1 = cross(eYy, normal), r2 = cross(normal, eX); float dt = dot(eX, r1);
  normal = normalize(abs(dt) * normal - sign(dt) * (clamp(hX, -.0006, .0006) * r1 + clamp(hY, -.0006, .0006) * r2));`;

const _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _v = V(), _d = V();
/** Bir el. Sağ el olarak modellenir; `sol` aynalar. */
export class El {
  constructor(ad = 'el_yumruk', sol = false) {
    const b = this.b = BILEK[ad], u = this.u = { uKA: { value: new THREE.Matrix4() }, uKB: { value: new THREE.Matrix4() }, uBil: { value: new THREE.Matrix3() }, uBp: { value: b.p }, uEks: { value: b.e }, uUz: { value: 1 }, uKes: { value: 9 }, uEl: { value: ad === 'el_makas' || ad === 'el_acik' ? 1 : 0 }, ...kolU };
    this.g = new THREE.Mesh(modelGeo(ad), modelMalzeme({ ad: 'el', u, vt: KOSE, ft: DOKU, boya: BOYA, f: KABART,
      n: 'float kolW = smoothstep(-.014, .052, dot(position - uBp, uEks)); if (uKolT > 1.5 && uKolT < 2.5) { vec3 kr = position - uBp; float ks = dot(kr, uEks); objectNormal = normalize(mix(objectNormal, normalize(kr - uEks * ks), smoothstep(.0680, .0760, ks))); } objectNormal = normalize(mix(objectNormal, uBil * objectNormal, kolW));',
      v: 'float kSs = dot(position - uBp, uEks); if (uKolT > 1.5 && uKolT < 2.5) { vec3 kr = position - uBp - uEks * kSs; float kl = length(kr); transformed -= kr / max(kl, 1e-5) * (kl - mix(.0238, .0440, smoothstep(.08, .30, kSs)) * (1. + .10 * abs(kr.x) / max(kl, 1e-5))) * smoothstep(.0660, .0730, kSs); } transformed += aMat.x * ((uKA * vec4(position, 1.)).xyz - position) + aMat.w * ((uKB * vec4(position, 1.)).xyz - position) + uEks * max(dot(position - uBp, uEks) - .22, 0.) * (uUz - 1.); if (kSs > uKes + .006) transformed = uBp + uEks * uKes; transformed = mix(transformed, uBil * (transformed - uBp) + uBp, kolW);' }));
    this.g.frustumCulled = false; this.sol = sol; if (sol) this.g.scale.x = -1;
  }
  /** Sapı kavrar. p: sapın üstünde bir nokta, eksen: sapın başparmak yönü, kol: kolun geldiği yön */
  tut(p, eksen, kol) { const y = V(...eksen).normalize(), z = V(...kol); z.addScaledVector(y, -z.dot(y)).normalize(); this.g.position.set(...p); this.g.quaternion.setFromRotationMatrix(_m.makeBasis(V().crossVectors(y, z), y, z)); return this; }
  /** Eldivenin ağzından (s metre) sonrasını gizler: sürücünün kendi kolu vardır */
  kes(s) { this.u.uKes.value = s; }
  /** Kolu `ref` uzayındaki omuza çevirir */
  uy(omuz, ref, sinir = 0.92) {
    this.g.updateWorldMatrix(true, false); _v.set(omuz[0] * (this.solda ?? this.sol ? -1 : 1), omuz[1], omuz[2]).applyMatrix4(ref.matrixWorld).applyMatrix4(_m.copy(this.g.matrixWorld).invert());
    _d.copy(_v).sub(this.b.p); this.u.uUz.value = Math.max(1, (_d.length() - 0.17) / 0.43); _d.normalize(); // kol kısa kalırsa dirsekten sonrası uzar
    _q.setFromUnitVectors(this.b.e, _d); const a = 2 * Math.acos(Math.min(1, Math.abs(_q.w))); if (a > sinir) _q.slerpQuaternions(_q0, _q.clone(), sinir / a);
    this.u.uBil.value.setFromMatrix4(_m.makeRotationFromQuaternion(_q));
  }
}

const grup = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };
const yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const yay = x => { x = Math.min(1, x) - 1; return 1 + 2.9 * x * x * x + 1.9 * x * x; };
/** Kırpma: 1 açık, 0 kapalı. Çat diye kapanır, bir an basılı kalır, yaylanarak açılır. */
const kirp = p => p <= 0 || p >= 1 ? 1 : p < 0.13 ? 1 - (p / 0.13) ** 2 : p < 0.3 ? 0 : yay((p - 0.3) / 0.6);
const uzan = p => p <= 0 || p >= 1 ? 0 : p < 0.13 ? 1 - (1 - p / 0.13) ** 2 : 1 - yum((p - 0.13) / 0.72);
/** Kırptığı tutamı kendine çeker: kapanınca küçük bir geri silkinme */
const silk = p => p < 0.13 || p > 0.55 ? 0 : Math.sin((p - 0.13) / 0.42 * Math.PI);

// ---- El aletlerinin çeliği ve ahşabı
/** Ahşap sapın uzandığı doğrultu: ahşap renkli köşelerin dağılımından (x aynalı, çift saplı makaslar için). Damarlar buna paralel gider. */
function damar(g) {
  const P = g.attributes.position, R = g.attributes.aRenk.array, M = g.attributes.aMat.array, l = []; for (let i = 0; i < P.count; i += 3) { const r = R[i * 4], y = R[i * 4 + 1], b = R[i * 4 + 2]; if (M[i * 4] < 100 && r > 90 && y > r * 0.35 && y < r * 0.8 && b < r * 0.55) l.push([Math.abs(P.getX(i)), P.getY(i), P.getZ(i)]); }
  if (l.length < 40) return V(0, 0, 0); const o = [0, 1, 2].map(k => l.reduce((t, q) => t + q[k], 0) / l.length), v = V(0.4, 0.5, 0.6), u = V(); for (let n = 0; n < 24; n++) { u.set(0, 0, 0); for (const q of l) { const a = q[0] - o[0], b = q[1] - o[1], c = q[2] - o[2], k = a * v.x + b * v.y + c * v.z; u.x += a * k; u.y += b * k; u.z += c * k; } v.copy(u).normalize(); } return v;
}
const ALET_FT = ESKI + 'uniform vec3 uDamar;\n', ALET_RENK = `vec3 aP = vec3(abs(vNes.x), vNes.yz); float aL = dot(aP, uDamar), aMt = smoothstep(.4, .7, vM.x), aAh = 0.; vec3 aY = aP - uDamar * aL; if (uGV > .5) {
  if (aMt > .01) { float fc = eg(vec3(vNes.x * 260., vNes.y * 900., vNes.z * 70.)), ln = eg(vNes * 34.) * .6 + eg(vNes * 110.) * .4, cz2 = smoothstep(.80, .93, eg(vec3(vNes.x * 60., vNes.y * 60., vNes.z * 700.))); mr *= mix(vec3(1.), vec3(1.05, 1., .90) * (.66 + .46 * fc), aMt); mr = mix(mr, mr * vec3(.50, .47, .36), aMt * smoothstep(.52, .78, ln) * .42); mr = mix(mr, vec3(.78), aMt * cz2 * .35); }
  aAh = dot(uDamar, uDamar) * (1. - aMt) * step(.35, vR.r) * smoothstep(.30, .40, vR.g / max(vR.r, .01)) * (1. - smoothstep(.80, .9, vR.g / max(vR.r, .01))) * (1. - smoothstep(.5, .6, vR.b / max(vR.r, .01)));
  if (aAh > .01) { float g1 = eg(aY * 330. + aL * 7.), g2 = eg(aY * 950. + aL * 34.), g3 = eg(aY * 90. + aL * 3.), pr = smoothstep(.66, .84, g2); mr = mix(mr, mr * vec3(.92, .98, 1.12) * (.52 + .55 * g1 + .30 * g3 + .16 * g2) * (1. - .38 * pr), aAh); } }`;
const ALET_F = `if (uGV > .5 && aMt > .01) { vec3 aq = vec3(vNes.x * 260., vNes.y * 900., vNes.z * 70.); normal = normalize(normal + (vec3(eg(aq), eg(aq + 19.), eg(aq + 37.)) - .5) * .13 * aMt); }`;
const sakli = new Map();
/** Elde tutulan alet: fırçalanmış, yer yer çim lekeli çelik ve damarlı ahşap sap */
function aletMesh(ad) { if (!sakli.has(ad)) sakli.set(ad, modelMalzeme({ ad: 'alet', ft: ALET_FT, u: { uEski: { value: 0 }, uDamar: { value: damar(modelGeo(ad)) } }, renk: ALET_RENK, f: ALET_F })); return modelMesh(ad, sakli.get(ad)); }

// Kamera uzayı: -z ileri. oyna(p, t, calis): p kesme anından beri geçen pay (0-1, 0 = bekliyor)
export const EL_ALETI = {
  tirnak() {
    const el = new El('el_tirnak'), alt = aletMesh('tirnak_alt'), ust = aletMesh('tirnak_ust'), kol = aletMesh('tirnak_kol'), alet = grup(alt, ust, kol); alet.position.set(-0.004, 0.0402, -0.0102); alet.rotation.x = 0.2; kol.position.set(0, 0.0105, -0.095); // makasın arkası avuca doğru yatık durur: başparmak kısa ve doğal kalır
    const mil = V(-0.004, 0.0694, -0.1012), T = new THREE.Matrix4().makeTranslation(mil), G = new THREE.Matrix4().makeTranslation(mil.clone().negate()), g = grup(alet, el.g);
    return { g, eller: [el], oyna(p) { const k = kirp(p), r = uzan(p), s = silk(p), a = 0.02 - 0.065 * k; kol.rotation.x = a; /* açık duruş -0.045: başparmak ona göre modellendi (blender/el.py basili) */ ust.rotation.x = 0.03 * (1 - k); alt.rotation.x = -0.02 * (1 - k); el.u.uKB.value.copy(T).multiply(_m.makeRotationX(a + 0.045)).multiply(G); g.position.set(0.118 - 0.05 * r, -0.142 - 0.03 * r + 0.012 * s, -0.385 - 0.115 * r + 0.03 * s); g.rotation.set(-0.30 - 0.16 * r + 0.10 * s, 0.34 + 0.05 * r, 0.58 + 0.05 * s); } };
  },
  kagit() {
    const el = new El('el_makas'), a = aletMesh('makas_a'), b = aletMesh('makas_a'), g = grup(a, b, aletMesh('makas_pim'), el.g); b.scale.set(-1, -1, 1);
    return { g, eller: [el], oyna(p) { const k = kirp(p), r = uzan(p), s = silk(p), ac = 0.015 + 0.25 * k; a.rotation.y = ac; b.rotation.y = -ac; el.u.uKA.value.makeRotationY(ac - 0.15); el.u.uKB.value.makeRotationY(0.15 - ac); g.position.set(0.085 - 0.035 * r, -0.128 - 0.035 * r + 0.012 * s, -0.40 - 0.12 * r + 0.035 * s); g.rotation.set(-0.02 - 0.14 * r + 0.10 * s, 0.24 + 0.05 * r, -0.10 + 0.07 * s); } };
  },
  cim() {
    const yari = s => { const el = new El().tut([0.0615, 0, 0.222], [-0.172, 0, -0.985], [0.62, 0.78, 0.1]), m = aletMesh('cim_a'), h = grup(m, el.g); if (s < 0) { h.scale.x = -1; m.scale.y = -1; el.solda = true; } return [h, el]; };
    const [a, e1] = yari(1), [b, e2] = yari(-1), g = grup(a, b, aletMesh('cim_pim'));
    return { g, eller: [e1, e2], oyna(p) { const k = kirp(p), r = uzan(p), s = silk(p), ac = 0.02 + 0.27 * k; a.rotation.y = ac; b.rotation.y = -ac; g.position.set(0.02, -0.195 - 0.035 * r + 0.015 * s, -0.60 - 0.13 * r + 0.04 * s); g.rotation.set(0.22 - 0.12 * r + 0.08 * s, 0.05, 0.03 * s); } };
  },
  cit() { // çim makasının uzunu: kapanınca bütün ağzı boyunca keser
    const yari = s => { const el = new El().tut([0.0615, 0, 0.222], [-0.172, 0, -0.985], [0.62, 0.78, 0.1]), m = aletMesh('cit_a'), h = grup(m, el.g); if (s < 0) { h.scale.x = -1; m.scale.y = -1; el.solda = true; } return [h, el]; };
    const [a, e1] = yari(1), [b, e2] = yari(-1), g = grup(a, b, aletMesh('cim_pim'));
    return { g, eller: [e1, e2], oyna(p) { const k = kirp(p), r = uzan(p), s = silk(p), ac = 0.01 + 0.19 * k; a.rotation.y = ac; b.rotation.y = -ac; g.position.set(0.02, -0.20 - 0.03 * r + 0.015 * s, -0.56 - 0.10 * r + 0.04 * s); g.rotation.set(0.16 - 0.10 * r + 0.08 * s, 0.05, 0.03 * s); } };
  },
  akulu() { // bıçağı durmadan gidip gelir
    const el = new El().tut([0, 0.081, 0.030], [0, 0.34, -1], [0.22, 0.7, 1]), g0 = modelMesh('akulu'), b = modelMesh('akulu_bicak'), g = grup(g0, b, el.g); let hiz = 0, son = 0;
    return { g, eller: [el], oyna(p, t, calis) { const dt = Math.min(0.05, Math.max(0, t - son)); son = t; hiz += ((calis ? 1 : 0) - hiz) * Math.min(1, dt * (calis ? 12 : 6)); b.position.x = Math.sin(t * 150) * 0.008 * hiz; const s = 0.0016 * hiz; g.position.set(0.14 + Math.sin(t * 97) * s, -0.215 - 0.030 * hiz + Math.cos(t * 83) * s, -0.52 - 0.07 * hiz); g.rotation.set(0.40 - 0.14 * hiz, 0.22, -0.10 + Math.sin(t * 71) * s); } };
  },
  budayici() { // uzun bıçak bir sağa bir sola süpürür: dir 1 sağdan sola, -1 soldan sağa
    const e1 = new El().tut([0.0655, 0.030, 0.178], [0, 0.10, -1], [0.35, 1, 0.55]), e2 = new El('el_yumruk', true).tut([0.030, 0.0305, -0.226], [1, 0, 0], [-0.2, 0.45, 1]), b = modelMesh('budayici_bicak'), g = grup(modelMesh('budayici'), b, e1.g, e2.g), yon = V(-0.065, -0.375, -0.915).normalize(); let hiz = 0, son = 0, ac = 0;
    return { g, eller: [e1, e2], oyna(p, t, calis, dir = 1) {
      const dt = Math.min(0.05, Math.max(0, t - son)), q = p > 0 && p < 1; son = t; hiz += ((calis || q ? 1 : 0.05) - hiz) * Math.min(1, dt * (calis ? 9 : 3)); ac += ((q ? dir * (1 - 2 * yum(p)) * 0.46 : 0) - ac) * Math.min(1, dt * (q ? 22 : 4)); b.position.copy(yon).multiplyScalar(Math.sin(t * 130) * 0.012 * hiz);
      const s = 0.0008 + 0.0022 * hiz; g.position.set(0.10 + Math.sin(t * 91) * s + ac * 0.10, -0.26 + Math.cos(t * 79) * s, -0.66 - 0.03 * hiz); g.rotation.set(0.22 - 0.05 * hiz, -ac, ac * 0.18 + Math.sin(t * 85) * s * 0.7); } };
  },
  orak() {
    const el = new El().tut([0, -0.012, 0], [0, 1, 0], [0.12, 0, 1]), m = grup(aletMesh('orak'), el.g), g = grup(m); m.rotation.set(-1.15, 0, 0.15);
    return { g, eller: [el], oyna(p) { // savur, sonunda bileği çevir, kaldırarak geri gel
      const q = p > 0 && p < 1 ? p : 0, ileri = q < 0.62, s = ileri ? q / 0.62 : 1 - yum((q - 0.62) / 0.38), e = ileri ? yum(s) : s, i = Math.sin(Math.min(1, s) * Math.PI), don = q ? (ileri ? 0 : Math.sin((q - 0.62) / 0.38 * Math.PI)) : 0;
      g.position.set(0.26 - 0.62 * e, -0.27 - 0.09 * i + 0.10 * don, -0.52 - 0.17 * i); g.rotation.set(0.10 * i + 0.22 * don, -0.10 + 1.02 * e, 0.10 + 0.30 * i - 0.35 * don); } };
  },
  tirpan() {
    const e1 = new El().tut([0.3946, -0.0291, -0.3452], [-0.018, 0.078, -0.027], [0.1, 0, 1]), e2 = new El('el_yumruk', true).tut([0.223, -0.217, -0.8545], [-0.051, 0.0825, -0.017], [-0.25, 0, 1]), g = grup(aletMesh('tirpan'), e1.g, e2.g);
    return { g, eller: [e1, e2], oyna(p, t) { const q = p > 0 && p < 1 ? p : 0, ileri = q < 0.62, s = ileri ? q / 0.62 : 1 - yum((q - 0.62) / 0.38), e = ileri ? yum(s) : s, i = Math.sin(Math.min(1, s) * Math.PI), kal = q ? (ileri ? 0 : Math.sin((q - 0.62) / 0.38 * Math.PI)) : 0;
      g.position.set(-0.03 + 0.03 * e, 0.01 - 0.05 * i * (ileri ? 1 : 0) + 0.05 * kal, 0.02 * i); g.rotation.set(0.02 * i + 0.045 * kal, -0.40 + 0.98 * e, (ileri ? 0.07 * i : 0) - 0.10 * kal); } };
  },
  misina() {
    const e1 = new El().tut([0.1315, 0.020, 0.130], [-0.09, -0.335, -0.94], [0.45, 1, 0.3]), e2 = new El('el_yumruk', true).tut([0.063, -0.026, -0.3565], [0.98, 0.17, 0.03], [-0.2, 0.25, 1]), kafa = modelMesh('misina_kafa'), g0 = modelMesh('misina'); kafa.position.set(0, -0.560, -1.062); kafa.rotation.x = 0.12;
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.225, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6e9a0, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); d.position.set(0, -0.566, -1.062);
    const g = grup(g0, kafa, d, e1.g, e2.g); let hiz = 0, son = 0;
    return { g, eller: [e1, e2], oyna(p, t, calis) { const dt = Math.min(0.05, Math.max(0, t - son)); son = t; hiz += ((calis ? 1 : 0.06) - hiz) * Math.min(1, dt * (calis ? 9 : 3)); kafa.rotation.y -= hiz * dt * 95; d.visible = hiz > 0.25; d.material.opacity = 0.24 * hiz; const s = 0.0008 + 0.0026 * hiz; g.position.set(0.17 + Math.sin(t * 90) * s, -0.17 + Math.cos(t * 77) * s - 0.012 * hiz, -0.5 - 0.02 * hiz); g.rotation.set(-0.02 * hiz, 0, Math.sin(t * 83) * s * 0.7); } };
  },
};
/** Kamera uzayında omuz: sağ için; sol aynalanır */
export const OMUZ = [0.27, -0.37, 0.12];
