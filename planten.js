/* Tekent de planten in 3D. 1 eenheid = 1 cm. Elke tak heeft een eigen zaadje (id), dus geen twee zijn gelijk.
   Een nieuwe soort toevoegen: maak een textuur (bladTex) en een groeifunctie, en zet die onderaan in PLANT. */
(() => {
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), UP = V(0, 1, 0), D = Math.PI / 180;
const POT = { R: 6.2, H: 10.5, aarde: 9.5, rand: 7.6 };
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const zacht = x => { x = klem(x); return x * x * (3 - 2 * x); };
function dobbel(z) { let s = (z * 7919 + 13) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) r(); return r; }

/* ---------- bladtexturen: kleur, vorm (alpha) en reliëf ---------- */
function doek(s) { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d')]; }
function tex(c, kleur) { const t = new T3.CanvasTexture(c); if (kleur) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; }
/* vakken: lijst van {vorm(x), gaten(x), kleur(x,rnd), nerf(x,wat)}; elk vak krijgt een stukje van de textuur */
function bladTex(vakken, per, s) {
  const n = per, [kc, k] = doek(s * n), [ac, a] = doek(s * n), [bc, b] = doek(s * n), r = dobbel(77);
  a.fillStyle = '#000'; a.fillRect(0, 0, s * n, s * n); b.fillStyle = '#888'; b.fillRect(0, 0, s * n, s * n);
  vakken.forEach((v, i) => {
    const X = i % n * s, Y = Math.floor(i / n) * s;
    for (const c of [k, a, b]) { c.save(); c.beginPath(); c.rect(X, Y, s, s); c.clip(); c.translate(X + s / 2, Y); c.scale(s, s); }
    v.kleur(k, r); if (STIJL.fijn) netwerk(k, b, dobbel(300 + i)); v.nerf(k, 0); v.nerf(b, 1);
    a.fillStyle = '#fff'; v.vorm(a); a.fill(); if (v.gaten) { a.fillStyle = a.strokeStyle = '#000'; v.gaten(a); }
    for (const c of [k, a, b]) c.restore();
  });
  return { map: tex(kc, true), alphaMap: tex(ac), bumpMap: tex(bc) };
}
/* fijn netwerk van kleine nerven, zoals je dat van dichtbij in een blad ziet */
function netwerk(k, b, r) { const N = 26, pt = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) pt.push([(x + (y % 2) * .5 + (r() - .5) * .75) / N - .5, (y + (r() - .5) * .75) / N]); const ln = (p, q) => { for (const [c, kl, al, w] of [[k, '#b9d68c', .2, .0022], [b, '#4a4a4a', .5, .005]]) { c.globalAlpha = al; c.strokeStyle = kl; c.lineWidth = w; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * (N + 1) + x; if (r() < .85) ln(pt[i], pt[i + 1]); ln(pt[i], pt[i + N + 1]); } k.globalAlpha = b.globalAlpha = 1; }
function vlekken(c, r, n, kl, a, g) { for (let i = 0; i < n; i++) { c.globalAlpha = a * r(); c.fillStyle = kl; c.beginPath(); c.ellipse(r() - .5, r(), g * (.4 + r()), g * (.3 + r() * .5), r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
function verloop(c, kern, rand, y) { const g = c.createRadialGradient(0, y, .02, 0, y, .62); g.addColorStop(0, kern); g.addColorStop(1, rand); c.fillStyle = g; c.fillRect(-.5, 0, 1, 1); }
function lijn(c, p, w, kl, a) { c.globalAlpha = a; c.strokeStyle = kl; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); c.globalAlpha = 1; }

const pothosVorm = c => { c.beginPath(); c.moveTo(0, .075); c.bezierCurveTo(.04, .01, .17, -.01, .29, .09); c.bezierCurveTo(.46, .23, .45, .46, .33, .64); c.bezierCurveTo(.22, .8, .1, .89, .06, 1); c.bezierCurveTo(-.03, .9, -.19, .83, -.33, .64); c.bezierCurveTo(-.47, .44, -.46, .22, -.3, .09); c.bezierCurveTo(-.18, -.01, -.04, .01, 0, .075); };
const pothosTex = () => bladTex([0, 1, 2, 3].map(q => ({
  vorm: pothosVorm,
  kleur(c, r) {
    verloop(c, '#4b8c35', '#37762a', .4); vlekken(c, r, 70, '#2f6a20', .22, .05);
    /* variegata: veegjes van lichtgroen naar geel, die met de zijnerven mee naar de punt lopen */
    const kl = ['#9cc548', '#bcd658', '#d8e27a', '#ecec9c'];
    for (let i = 0; i < [4, 10, 7, 2][q]; i++) { const s = r() < .5 ? -1 : 1, y0 = .1 + r() * .55, breed = .02 + r() * r() * .15, a = r() * .1, l = .2 + r() * .26, licht = r();
      for (let j = 0; j < 14 + breed * 260; j++) { const y = y0 + (r() - .5) * breed, b = a + r() * .16, e = Math.min(.47, b + l * (.25 + r() * .75)), n = Math.min(3, Math.floor(licht * 2 + r() * 2.2));
        lijn(c, [s * b, y + b * .22, s * (b + e) / 2, y + (b + e) * .16, s * e, y + e * .55], .002 + r() * r() * .013, kl[n], .3 + r() * .5); } }
  },
  nerf(c, b) { lijn(c, [0, .07, 0, .5, .055, .98], b ? .022 : .012, b ? '#2c2c2c' : '#a4c873', b ? 1 : .85);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = .1 + i * .095, l = .44 - i * .035; lijn(c, [i * .004, y, s * l * .55, y + .03 - (i < 1 ? .05 : 0), s * l, y + .19 - (i < 1 ? .1 : 0)], b ? .01 : .004, b ? '#5f5f5f' : '#6fa04b', b ? .6 : .28); } }
})), 2, STIJL.fijn ? 1024 : 512);

const pileaVorm = c => { c.beginPath(); c.ellipse(0, .5, .475, .49, 0, 0, 7); };
const pileaTex = () => bladTex([{
  vorm: pileaVorm,
  kleur(c, r) { verloop(c, '#5a9a3c', '#3b7a2a', .4); vlekken(c, r, 120, '#336d24', .2, .05); vlekken(c, r, 70, '#74ad50', .16, .05);
    const g = c.createRadialGradient(0, .37, 0, 0, .37, .075); g.addColorStop(0, '#dfe6a8'); g.addColorStop(.45, '#a9c874'); g.addColorStop(1, 'rgba(120,170,80,0)'); c.fillStyle = g; c.fillRect(-.2, .2, .4, .4); },
  nerf(c, b) { for (const [h, l] of [[90, .55], [55, .5], [125, .5], [22, .42], [158, .42], [-18, .36], [198, .36], [-60, .3], [240, .3]]) { const x = Math.cos(h * D), y = Math.sin(h * D); lijn(c, [0, .37, x * l * .5, .37 + y * l * .5 + .015, x * l, .37 + y * l + .04], b ? .012 : .006, b ? '#666' : '#86b45e', b ? .6 : .38); } }
}], 1, STIJL.fijn ? 1024 : 512);

const monsVorm = c => { c.beginPath(); c.moveTo(0, .19); c.bezierCurveTo(.015, .06, .13, -.01, .26, .03); c.bezierCurveTo(.47, .09, .53, .36, .45, .56); c.bezierCurveTo(.37, .76, .12, .88, .01, 1); c.bezierCurveTo(-.1, .89, -.38, .77, -.45, .55); c.bezierCurveTo(-.53, .34, -.46, .08, -.25, .03); c.bezierCurveTo(-.12, -.01, -.015, .07, 0, .19); };
/* insnijdingen lopen vanaf de rand tussen twee nerven in naar het midden, met een ronde binnenkant */
const inkepingen = (lijst, gaten) => c => {
  for (const [s, y, diep] of lijst) { const x0 = s * (.46 - diep), y0 = y, x1 = s * .62, y1 = y + .1 + (y - .3) * .28, w = .011, W = .045;
    c.beginPath(); c.moveTo(x0, y0 - w); c.quadraticCurveTo((x0 + x1) / 2, y0 - w - .012, x1, y1 - W); c.lineTo(x1, y1 + W); c.quadraticCurveTo((x0 + x1) / 2, y0 + .035 + w, x0, y0 + w); c.fill(); c.beginPath(); c.arc(x0, y0, w * 1.5, 0, 7); c.fill(); }
  for (const [x, y, g] of gaten) { c.beginPath(); c.ellipse(x, y, g, g * .55, x > 0 ? .45 : -.45, 0, 7); c.fill(); } };
const monsVak = gaten => ({ vorm: monsVorm, gaten,
  kleur(c, r) { verloop(c, '#478639', '#2f6b2a', .42); vlekken(c, r, 120, '#275c22', .26, .06); vlekken(c, r, 60, '#5f9c48', .18, .05); },
  nerf(c, b) { lijn(c, [0, .18, 0, .5, .008, .98], b ? .026 : .016, b ? '#2a2a2a' : '#56924a', b ? .95 : .7);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const y = .2 + i * .1, l = .47 - Math.max(0, i - 3) * .07; lijn(c, [0, y, s * l * .5, y - .012 - (i < 1 ? .07 : 0), s * l, y + .07 + i * .022 - (i < 1 ? .13 : 0)], b ? .014 : .007, b ? '#444' : '#4b8741', b ? .8 : .5); } } });
const monsTex = () => bladTex([monsVak(null),
  monsVak(inkepingen([[1, .36, .2], [-1, .5, .25], [1, .58, .16]], [])),
  monsVak(inkepingen([[1, .27, .26], [1, .42, .33], [1, .575, .28], [-1, .33, .3], [-1, .48, .33], [-1, .63, .22]], [[.07, .35, .017], [-.07, .41, .015], [.06, .5, .014]])),
  monsVak(inkepingen([[1, .31, .3], [1, .46, .34], [1, .61, .25], [-1, .25, .24], [-1, .385, .33], [-1, .53, .32], [-1, .665, .19]], [[-.068, .32, .018], [.07, .385, .017], [-.065, .46, .016], [.055, .535, .013]]))], 2, 1024);

/* zamioculcas: gladde, dikke blaadjes met een puntje */
const zamioTex = () => bladTex([{
  vorm: c => { c.beginPath(); c.moveTo(0, .0); c.bezierCurveTo(.16, .05, .47, .26, .47, .52); c.bezierCurveTo(.46, .74, .16, .9, .02, 1); c.bezierCurveTo(-.14, .9, -.47, .73, -.47, .5); c.bezierCurveTo(-.47, .25, -.16, .05, 0, 0); },
  kleur(c, r) { verloop(c, '#3c7a33', '#2a5f28', .45); vlekken(c, r, 60, '#234f22', .2, .07); vlekken(c, r, 40, '#569545', .18, .06); },
  nerf(c, b) { lijn(c, [0, 0, 0, .5, .015, .98], b ? .05 : .03, b ? '#3a3a3a' : '#7fae5c', b ? .9 : .75); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) lijn(c, [0, .1 + i * .11, s * .2, .16 + i * .11, s * .44, .3 + i * .11], b ? .012 : .008, b ? '#6a6a6a' : '#4c8a40', b ? .4 : .3); }
}], 1, 512);
/* calathea zebrina: lichtgroen fluweel met brede donkere banen die bij de rand uitwaaieren */
const calaVorm = c => { c.beginPath(); c.moveTo(0, .0); c.bezierCurveTo(.17, .02, .47, .2, .47, .5); c.bezierCurveTo(.47, .76, .2, .92, .02, 1); c.bezierCurveTo(-.18, .93, -.47, .77, -.47, .48); c.bezierCurveTo(-.47, .2, -.17, .02, 0, 0); };
const calaTex = () => bladTex([0, 1].map(q => ({ vorm: calaVorm,
  kleur(c, r) { verloop(c, '#9cc46a', '#7fae55', .5); vlekken(c, r, 60, '#b4d47e', .25, .05);
    const N = 11 + q; for (const s of [-1, 1]) for (let i = -1; i < N; i++) { const y = .035 + (i + (s > 0 ? .25 : 0) + r() * .16) / N * .97, br = .4 / N * (1 + r() * .25), op = .1 + .05 * r();
      /* een baan bestaat uit veel fijne streepjes, daardoor krijgt hij een zachte fluweelrand */
      for (let j = 0; j < 70; j++) { const h = (r() + r() - 1), y0 = y + h * br * .55, uit = .3 + r() * .2, y1 = y0 + op + h * br * (.95 + (Math.abs(h) > .5 ? .5 : 0)); lijn(c, [s * (.028 + Math.abs(h) * .03), y0, s * uit * .5, y0 + op * .22, s * uit, y1], .0075, ['#1f5230', '#265c33', '#1a472b'][j % 3], .5); } } },
  nerf(c, b) { lijn(c, [0, 0, 0, .5, .015, .99], b ? .035 : .026, b ? '#333' : '#c3dc93', b ? 1 : .95); for (let i = 0; i < 24; i++) for (const s of [-1, 1]) lijn(c, [0, .02 + i * .04, s * .22, .05 + i * .04, s * .47, .15 + i * .04], b ? .009 : .004, b ? '#666' : '#a6cb78', b ? .5 : .14); }
})), 2, 640);
/* alocasia polly: donker pijlblad met geschulpte rand en zilverwitte nerven; elke nerf eindigt in een punt van de rand */
const aloN = [.13, .3, .43, .555, .67, .775, .87], aloB = y => y < .27 ? .46 * Math.pow(Math.sin(Math.min(1, (y + .035) / .3) * Math.PI / 2), .75) : .46 * Math.pow(1 - Math.pow((y - .27) / .73, 1.45), 1.05);
const aloRand = y => { let i = aloN.findIndex(q => q > y); const a = i === 0 ? -.02 : i < 0 ? .87 : aloN[i - 1], b = i < 0 ? 1 : aloN[i], f = (y - a) / (b - a); return aloB(y) * (1 - .11 * Math.pow(Math.sin(f * Math.PI), .8) * klem((1 - y) * 6)); };
const aloVorm = c => { c.beginPath(); c.moveTo(0, .235); for (const s of [1, -1]) { if (s < 0) for (let i = 80; i >= 0; i--) c.lineTo(-aloRand(i / 80) - (i < 4 ? .02 : 0), i / 80); if (s > 0) { c.bezierCurveTo(.03, .13, .1, .03, .17, .002); for (let i = 1; i <= 80; i++) { const x = aloRand(i / 80); if (x > .19 || i > 20) c.lineTo(x, i / 80); } } } c.lineTo(-.17, .002); c.bezierCurveTo(-.1, .03, -.03, .13, 0, .235); };
const aloTex = () => bladTex([{ vorm: aloVorm,
  kleur(c, r) { verloop(c, '#24553a', '#163c29', .4); vlekken(c, r, 90, '#10301f', .3, .06);
    for (let i = 0; i < 90; i++) { const s = r() < .5 ? -1 : 1, y = .25 + r() * .7, x = r() * .4; lijn(c, [s * x, y, s * (x + .02), y + .03, s * (x + .05), y + .05 + r() * .04], .003, '#4f8a68', .35); }
    c.globalAlpha = .75; c.strokeStyle = '#a9c9b0'; c.lineWidth = .014; aloVorm(c); c.stroke(); c.globalAlpha = 1; },
  nerf(c, b) { const L = (p, w) => { if (b) return lijn(c, p, w * 1.5, '#333', .9); lijn(c, p, w * 2.4, '#5d9076', .4); lijn(c, p, w, '#dfeadb', .95); };
    L([0, .235, 0, .6, .005, .985], .017); for (const s of [-1, 1]) { L([0, .235, s * .09, .14, s * .175, .03], .014); L([s * .06, .165, s * .16, .13, s * aloRand(.13), .13], .008); aloN.slice(1).forEach((y, i) => L([0, .235 + i * .105, s * aloRand(y) * .5, y - .02 - i * .004, s * aloRand(y) * .985, y], .0105 - i * .0008)); } }
}], 1, 1024);

/* ---------- mesh-bouwer: alle bladeren en stelen van één pot in twee meshes ---------- */
const STIJL = { licht: 0, fijn: 0, natuur: 0 }, hak = (a, n) => { const x = Math.sin(a * 91.7 + n * 37.1) * 43758.5; return x - Math.floor(x); };
class Bouw {
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; this.w = []; }
  /* hoe ver een punt meebeweegt: niets bij de aarde, meer naarmate het hoger zit (1 = 30 cm hoger) */
  hoogGew(q) { return Math.pow(Math.max(0, q.y - POT.aarde) / 30, 1.35); }
  /* houd een blad uit het hout, de pot en het raam: eerst het hele blad verschuiven, dan de rest er tegenaan laten liggen */
  duw(b, at) {
    if (this.vrij) return V(0, 0, 0);
    const n = this.p.length / 3, P = this.p, H = POT.rand + .25, voor = at.z > POT.rand - 1.6 || at.y < -1.5, w = V(0, 0, 0), dik = 1.9;
    const inHout = (y, z, t) => z < H && y < t + .2 && y > t - dik, planken = this.omg && this.omg.rij === 1 ? [0, 50] : [0];
    for (const t of planken) { let m = 0; const naarVoor = voor || t > 0; for (let i = b; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (inHout(y, z, t)) m = Math.max(m, naarVoor ? H - z : t + .2 - y); } m = Math.min(m, 2.2);
      if (m) { w[naarVoor ? 'z' : 'y'] += m; for (let i = b; i < n; i++) P[i * 3 + (naarVoor ? 2 : 1)] += m; }
      for (let i = b; i < n; i++) if (inHout(P[i * 3 + 1], P[i * 3 + 2], t)) { if (naarVoor) P[i * 3 + 2] = H; else P[i * 3 + 1] = t + .2; } }
    for (let i = b; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z < -8.8) P[i * 3 + 2] = -8.8;
      if (y > 0 && y < POT.H + .1) { const R = (y < 8.1 ? 4.55 + y * .135 : 6.3) + .15, d = Math.hypot(x, z); if (d < R) { if (d > 4.6 || y < 8.5) { P[i * 3] = x * R / (d || 1); P[i * 3 + 2] = z * R / (d || 1); } else P[i * 3 + 1] = Math.max(y, POT.aarde + .3); } } }
    return w;
  }
  /* Eerst een proefronde: alleen onthouden waar elk blad komt. Dan schuiven bladeren die elkaar raken uit elkaar, en pas daarna wordt getekend. */
  schik() {
    const l = this.lijst, n = l.length, weg = l.map(() => V(0, 0, 0)), q = V(0, 0, 0);
    for (let k = 0; k < 16; k++) { const duw = l.map(() => V(0, 0, 0));
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = l[i], b = l[j]; q.copy(a.c).add(weg[i]).sub(b.c).sub(weg[j]); if (Math.abs(q.x) > 9 || Math.abs(q.y) > 9) continue; const d = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z * .6), wil = a.R + b.R; if (d >= wil) continue; if (d < .01) q.set(.01 * (i - j), .02, .01); const f = (wil - d) / (d || .02) * .34, tot = a.R + b.R; duw[i].add(V(q.x, q.y * .8, q.z * .9).multiplyScalar(f * b.R / tot * 1.4)); duw[j].add(V(q.x, q.y * .8, q.z * .9).multiplyScalar(-f * a.R / tot * 1.4)); }
      for (let i = 0; i < n; i++) { weg[i].add(duw[i]).multiplyScalar(.97); const m = l[i].max; if (weg[i].length() > m) weg[i].setLength(m); } }
    this.weg = weg; this.lijst = null; this.tel = 0; return this;
  }
  blad(o) {
    /* blaadjes aan een samengesteld blad zitten vast aan hun tak en schuiven niet los van elkaar */
    if (o.vast) { if (!this.lijst) this.bladen(o); return V(0, 0, 0); }
    if (this.lijst) { const c = o.at.clone().addScaledVector(o.T.clone().normalize(), o.L * (.5 - o.att)); this.lijst.push({ c, R: Math.sqrt(Math.max(.01, o.L * o.W)) * .43, max: Math.min(4.2, o.L * .55) * (1 - .7 * (o.rol || 0)) }); return V(0, 0, 0); }
    const los = this.weg ? this.weg[this.tel++] : null; if (los) { o = { ...o, at: o.at.clone().add(los) }; const w = this.bladen(o); return w.add(los); } return this.bladen(o);
  }
  bladen(o) {
    let { L, W } = o; const { at, att, vak = [0, 0, 1], tint } = o, b = this.p.length / 3, nat = STIJL.natuur, h1 = nat ? hak(o.fase || 0, 1) : 0, h2 = nat ? hak(o.fase || 0, 2) : 0, h3 = nat ? hak(o.fase || 0, 3) : 1, vlek = h3 < .16;
    const nu = o.nu + (STIJL.fijn ? 4 : 0), nv = o.nv + (STIJL.fijn ? 6 : 0); if (nat) { L *= .8 + h1 * .4; W *= .8 + h1 * .4; }
    const T = o.T.clone().normalize(), N = o.N.clone().addScaledVector(T, -o.N.dot(T)).normalize(), X = T.clone().cross(N); if (nat) { const d = (h2 - .5) * 1.1 * (1 - (o.rol || 0)); X.applyAxisAngle(T, d); N.applyAxisAngle(T, d); }
    const k = (o.rol || 0) * 5.8 / W, q = (o.buig || .001) * (nat ? .6 + h1 * 1.1 : 1) / L, f = o.vouw || 0, cup = o.bol || 0, rp = (o.golf || 0) * (nat ? 2.2 : STIJL.fijn ? 1.5 : 1), fase = o.fase || 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu - .5, v = j / nv, x = u * W, t = (v - att) * L; let x1 = x, z = 0;
      if (k > .001) { x1 = Math.sin(x * k) / k; z += (1 - Math.cos(x * k)) / k; }
      const y1 = Math.sin(q * t) / q; z -= (1 - Math.cos(q * t)) / q;
      z += f * Math.abs(x) - cup * (x * x + t * t) / L + rp * Math.sin(v * 13 + fase + (u > 0 ? 1.7 : 0)) * u * u * 4 * W;
      this.p.push(at.x + X.x * x1 + T.x * y1 + N.x * z, at.y + X.y * x1 + T.y * y1 + N.y * z, at.z + X.z * x1 + T.z * y1 + N.z * z);
      const m = .004; this.u.push(vak[0] + vak[2] * mix(m, 1 - m, i / nu), 1 - (vak[1] + vak[2] * mix(m, 1 - m, v))); this.c.push(...(vlek && v > .8 ? meng(tint, [tint[0] * 1.9, tint[1] * .75, tint[2] * .5], zacht((v - .8) * 5)) : tint)); this.w.push(o.gew === undefined ? this.hoogGew(at) : o.gew, Math.hypot(t, x) * .1, fase * 3);
      if (i < nu && j < nv) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.i.push(a, a + 1, d, a + 1, d + 1, d); }
    }
    return o.vast ? V(0, 0, 0) : this.duw(b, at);
  }
  buis(pt, straal, kleur, m = 7, gew) {
    if (this.droog) { if (!this.begin) this.begin = pt[0].clone(); return; }
    if (!this.begin) this.begin = pt[0].clone();
    const b = this.p.length / 3, n = pt.length; let ref = V(1, 0, 0);
    for (let j = 0; j < n; j++) {
      const d = pt[Math.min(n - 1, j + 1)].clone().sub(pt[Math.max(0, j - 1)]).normalize(); if (Math.abs(d.dot(ref)) > .95) ref = V(0, 0, 1);
      const x = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), y = d.clone().cross(x), r = straal(j / (n - 1)), _ = ref = x;
      for (let i = 0; i < m; i++) { const c = kleur(j / (n - 1), i), h = i / m * 2 * Math.PI, cs = Math.cos(h) * r, sn = Math.sin(h) * r;
        this.p.push(pt[j].x + x.x * cs + y.x * sn, pt[j].y + x.y * cs + y.y * sn, pt[j].z + x.z * cs + y.z * sn); this.u.push(0, 0); this.c.push(...c); this.w.push(gew ? gew(j / (n - 1)) : this.hoogGew(pt[j]), 0, 0);
        if (j < n - 1) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; this.i.push(a, e, a + m, e, e + m, a + m); } }
    }
  }
  mesh(mat) { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); g.setAttribute('aW', new T3.Float32BufferAttribute(this.w, 3)); g.setIndex(this.i); g.computeVertexNormals(); const m = new T3.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
const boog = (a, b, c, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push(V(s * s * a.x + 2 * s * t * b.x + t * t * c.x, s * s * a.y + 2 * s * t * b.y + t * t * c.y, s * s * a.z + 2 * s * t * b.z + t * t * c.z)); } return o; };
const lin = h => { const c = new T3.Color(h); return [c.r, c.g, c.b]; }, meng = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
/* jong blad is lichter en geler, oud blad iets donkerder */
const tintje = (r, jong) => { const k = .88 + r() * .24; return meng([k * (.96 + r() * .08), k, k * .95], [2.1, 1.75, 1.25], jong); };

/* het vliesje (schede) waar een nieuw blad uit komt: eerst lichtgroen, daarna droogt het bruin in */
function vlies(S, P, richting, lang, a, gew, dik = .15) { const q = zacht(a / .35), droog = zacht((a - 1.6) / 1.6), l = lang * q * (1 - .55 * droog); if (q < .05) return; const d = richting.clone().normalize(), e = P.clone().addScaledVector(d, l); S.buis([P.clone().addScaledVector(d, -.1), P.clone().addScaledVector(d, l * .35), P.clone().addScaledVector(d, l * .75), e], t => dik * q * [1.25, 1.35, .75, .12][Math.round(t * 3)] * (1 - .35 * droog), () => meng(lin('#b5cf72'), lin('#8a6a44'), droog), 6, gew === undefined ? undefined : () => gew); }
/* ---------- pothos: elke stek wordt één rank die over de rand groeit en gaat hangen ---------- */
/* eerst een kroon van bladeren dicht bij elkaar op lange steeltjes, daarna een lange rank met een knoop om de paar cm */
function rankMaat(tak) { const r = dobbel(tak.id), h = r(), N = 9 + Math.floor(r() * 6), kroon = 4 + Math.floor(r() * 2), ruim = .85 + r() * .35, knopen = [.5]; for (let i = 1; i < N + 2; i++) knopen.push(knopen[i - 1] + (i < kroon ? .7 + r() * .5 : (3.1 + r() * 1.6) * ruim));
  const n = 1.35 + tak.g * (N - .9), j = Math.min(knopen.length - 2, Math.floor(n)); return { r, h, knopen, kroon, n, N, len: mix(knopen[j], knopen[j + 1], n - j), vol: knopen[N + 1] }; }
/* De weg van de rank. Hij stuurt stap voor stap en kan per stap maar een klein beetje draaien (bocht = kleinste straal in cm),
   dus er komt nooit een knik in. Boven de plank remt hij op tijd af en landt hij vlak, voorbij de rand zakt hij door. */
function rankWeg(r, h0, vol, omg) {
  const st = .5, bocht = 3.6, max = st / bocht, kant = Math.sin(h0) < 0 ? -1 : 1, rand = POT.rand + .3, hoog = .24, r0 = 1 + r() * 1.8;
  const kruip = r() < .45 ? r() * 3 : 4 + r() * 8, lip = POT.rand - .6 - r() * 1.6, w1 = r() * 6, w2 = r() * 6, zw = .1 + r() * .22, steil = 26 + r() * 22, { l, r: re } = omg || { l: 60, r: 60 };
  const p = V(Math.sin(h0) * r0, POT.aarde - .2, Math.cos(h0) * r0), d = V(Math.sin(h0) * Math.cos(steil * D), Math.sin(steil * D), Math.cos(h0) * Math.cos(steil * D)), alle = [p.clone()]; let op1 = 0, los = false, over = false;
  const opPlank = () => !over && p.z < rand && p.x > -l && p.x < re; // over = al voorbij de rand
  for (let s = 0; s < vol + 3; s += st) {
    const rr = Math.hypot(p.x, p.z), g = V(0, 0, 0); if (rr > POT.R - 1.2) los = true; if (los && p.y < 2.2 && !opPlank()) over = true;
    const az = h0 + Math.sin(s * .2 + w1) * .3;
    if (!los) g.set(Math.sin(az), p.y < POT.H + .5 ? .75 : .05, Math.cos(az));
    else if (p.y > hoog + .02 && opPlank()) g.set(Math.sin(az) * .3, -1, Math.cos(az) * .3 + .1);
    else if (opPlank()) { op1 += st; op1 > kruip ? g.set(kant * .25, -1, 1) : g.set(kant, -1, (lip - p.z) * .16 + Math.sin(op1 * .4 + w1) * .2); }
    else g.set(Math.sin(s * .19 + w1) * zw, -1, (rand + .8 - p.z) * (p.y > -3 ? .12 : .05) + Math.sin(s * .15 + w2) * zw * .4);
    g.normalize();
    /* hoe dichter boven de plank, hoe vlakker: zo landt hij zonder knik */
    if (p.y > -.05 && opPlank()) { const h = Math.max(0, p.y - hoog), dal = Math.sin(Math.acos(Math.max(0, 1 - h / (bocht * 1.15)))); if (g.y < -dal) { const v = Math.hypot(g.x, g.z) || 1, k = Math.sqrt(1 - dal * dal) / v; g.set(g.x * k, -dal, g.z * k); } }
    const hoek = d.angleTo(g); if (hoek > 1e-4) { const as = d.clone().cross(g); if (as.lengthSq() < 1e-8) as.set(1, 0, 0); d.applyAxisAngle(as.normalize(), Math.min(hoek, max)).normalize(); }
    p.addScaledVector(d, st);
    if (los && p.y > .3 && p.y < POT.H + .22) { const q = Math.hypot(p.x, p.z), R = POT.R + .2; if (q < R && q > 1) { if (q > POT.R - 1.4) p.y = Math.max(p.y, POT.H + .22); } }
    if (p.y > -.6 && opPlank()) p.y = Math.max(p.y, hoog); p.z = Math.max(p.z, -8); alle.push(p.clone());
  }
  for (let k = 0; k < 5; k++) { const o = alle.map(v => v.clone()); for (let i = 1; i < alle.length - 1; i++) alle[i].multiplyScalar(2).add(o[i - 1]).add(o[i + 1]).multiplyScalar(.25); }
  return { alle, st, kant };
}
function pothos(B, S, tak, nr) {
  const { r, h, knopen, kroon, n, len, vol } = rankMaat(tak), h0 = ([-36, 44, 4, -80, 84][nr] + h * 34 - 17) * D, { alle, st, kant } = rankWeg(r, h0, vol, B.omg), blader = .88 + r() * .26, bont = r();
  /* soepelheid: een stuk dat vrij hangt zwaait meer dan een stuk dat op de rand of plank ligt */
  const los = []; let vr = 0; alle.forEach((q, i) => { const steun = q.y > POT.aarde - .6 ? Math.hypot(q.x, q.z) < POT.R + 1.2 : q.y < .8 && q.y > -.4 && q.z < POT.rand + .5; vr = steun ? vr * .8 : vr + st; los.push(Math.pow(vr / 42, 1.25)); });
  const zw = s => los[Math.min(los.length - 1, Math.round(s / st))] || 0;
  const op = s => { const f = klem(s / st, 0, alle.length - 1.001), j = Math.floor(f); return alle[j].clone().lerp(alle[j + 1], f - j); }, vast = Math.floor(len / st), pts = [...alle.slice(0, vast + 1), op(len)];
  /* stengel: geelgroen met lichte strepen in de lengte, dikker bij elke knoop */
  const streep = [lin('#c9d45c'), lin('#86ad3f'), lin('#a9c94e'), lin('#7fa83c'), lin('#d3da6c'), lin('#8fb444')], bruin = lin('#7a5a3a'), jongst = lin('#9ccb52'), top = t => Math.min(1, t * len / (vast * st || 1));
  S.buis(pts, t => { const s = Math.min(len, t * (pts.length - 1) * st), k = knopen.reduce((m, x) => Math.max(m, 1 - Math.abs(s - x) / .55), 0); return mix(.2, .1, klem(1 - (len - s) / 9)) * (1 + .45 * k); }, (t, i) => meng(streep[i % 6], jongst, klem(1 - (len - t * len) / 7)), 6, t => zw(t * len));
  knopen.forEach((plekje, i) => {
    /* Een nieuw blad schuift strak opgerold uit de schede bij het vorige blad (a 0 tot 1), terwijl de stengel daar doorgroeit.
       Daarna rolt het uit (1 tot 1,8), en pas dan krijgt het zijn volle maat en steel. */
    const a = n - i + 1, s = Math.min(plekje, len); if (a <= .005) return; const op0 = zacht(a / .3), P = op(s), dir = op(s + 1).sub(op(Math.max(0, s - 1))).normalize(), inKroon = i < kroon;
    const uit = V(P.x, 0, P.z + 1.2).normalize(), z = i % 2 ? 1 : -1, hang = inKroon ? 0 : klem((.35 - dir.y) / 1), plat = !inKroon && P.y > -.3 && P.y < 1 && P.z < POT.rand + .4 ? 1 : 0;
    let zij = dir.clone().cross(plat ? UP : uit).normalize().multiplyScalar(z); if (inKroon) { const h1 = h0 + (i - 1) * 1.25 * kant + r() * .7 - .35; zij = V(Math.sin(h1), 0, Math.cos(h1)); } else r();
    const groot = .68 * zacht(a / 1.05) + .32 * zacht((a - 1.1) / 1.7), jong = 1 - zacht((a - 1.2) / 2.2), rol = 1 - zacht((a - 1) / .8), pl = (inKroon ? 5.5 + r() * 4 : 2.2 + r() * 1.9) * (.08 + .92 * zacht((a - .75) / 1.7)) * op0;
    const pd = inKroon ? zij.clone().multiplyScalar(.62 + r() * .3).add(V(0, .95, 0)).normalize() : zij.clone().multiplyScalar(.9).addScaledVector(dir, .35).addScaledVector(uit, plat ? .1 : .5).add(V(r() * .2, plat ? .75 : .3, 0)).normalize();
    const E = P.clone().addScaledVector(pd, pl); if (inKroon) E.addScaledVector(zij, pl * .14);
    const vlak = V(pd.x, 0, pd.z).normalize(), k5 = r() * .5 - .25, T = vlak.multiplyScalar(inKroon ? .85 : mix(.9, .62, hang)).add(V(k5, inKroon ? -.5 : mix(-.35, -.85, hang) * (plat ? .5 : 1), .15)), nn = UP.clone().multiplyScalar(mix(1, .3, hang)).addScaledVector(uit, mix(.35, 1, hang)).add(V(r() * .6 - .3, 0, .35));
    const spies = inKroon ? UP.clone().addScaledVector(zij, .28) : dir.clone().addScaledVector(pd, .38).add(V(0, .12, 0)); if (rol > 0) T.lerp(spies.normalize(), zacht(rol * 1.3));
    const L = blader * (inKroon ? 5.6 + r() * 1.9 : 5 + r() * 2.1) * groot, kies = r(), q = bont < .3 ? (kies < .6 ? 3 : 0) : bont > .75 ? (kies < .6 ? 1 : 2) : Math.floor(kies * 4);
    const w = B.blad({ at: E, T, N: nn, L, W: L * (.8 + r() * .08) * mix(1, .3, zacht(rol)), gew: zw(s) + pl * .02, att: .08, nu: 8, nv: 10, vak: [q % 2 * .5, (q >> 1) * .5, .5], tint: tintje(r, jong * .75), buig: .3 + r() * .7, vouw: .22 + r() * .2, golf: .022, fase: r() * 6, rol }); E.add(w);
    S.buis(boog(P, P.clone().addScaledVector(pd, pl * .55).add(V(0, pl * (inKroon ? .06 : .14), 0)), E, 6), t => (inKroon ? .1 : .075) * (1.35 - .5 * t) * (.5 + .5 * groot) * op0, () => meng(lin('#8fbb4a'), jongst, jong), 5, t => zw(s) + pl * .02 * t);
    vlies(S, P, spies || dir, .9 + r() * .4, a, zw(s));
    /* luchtwortels: korte bruine vingers aan de kant van het hout, soms één lange */
    if (!inKroon) { const w3 = zacht((a - 1.1) / 1.5), steun = plat ? V(0, -1, 0) : uit.clone().multiplyScalar(-1), aantal = 2 + Math.floor(r() * 2), lang = r() < .22; for (let j = 0; j < 3; j++) { const k = r(), k2 = r(); if (j >= aantal || w3 < .02) continue; const o = P.clone().addScaledVector(dir, (j - 1) * .22), le = (j === 0 && lang && !plat ? 2.5 + k * 2.5 : .4 + k * .35) * w3, e = o.clone().addScaledVector(steun, le * (le > 1 ? .25 : .8)).addScaledVector(zij, -(k2 - .3) * le * .5).add(V(0, le > 1 ? -le * .85 : -.08, 0)); if (plat) e.y = Math.max(e.y, .06); S.buis(boog(o, o.clone().addScaledVector(steun, le * .45), e, 3), t => .065 * (1 - .5 * t) * w3, () => bruin, 4, () => zw(s)); } }
  });
}

/* ---------- pilea: één stammetje, bladeren als een parasol eromheen; onderste vallen af, aan de voet komen babyplantjes ---------- */
function pileaPlant(B, S, r, x, z, g, maat, scheef) {
  const h = (1.2 + g * 10.5) * maat, n = 4.4 + g * 19, houd = 11 + r() * 2.5, dr = r() * 360, st = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; st.push(V(x + scheef.x * h * t * t + Math.sin(t * 5 + dr) * .12, POT.aarde - .3 + (h + .3) * t, z + scheef.z * h * t * t)); }
  const op = t => { const f = klem(t) * 7.999, j = Math.floor(f); return st[j].clone().lerp(st[j + 1], f - j); };
  S.buis(st.flatMap((p, i) => i < 8 ? [p, p.clone().lerp(st[i + 1], .5)] : [p]), t => maat * mix(.42, .26, t) * (1 + .09 * Math.sin(t * h * 7)), t => meng(lin('#7a5f3c'), lin('#7d9a4c'), zacht(t * 1.5 - .4)));
  for (let i = 0; i < n; i++) {
    const a = n - i, k1 = r(), k2 = r(), k3 = r(), k4 = r(), k5 = r(); const lft = zacht(a / .8) * (1 - zacht((a - houd - k5 * 2) / 1.6)); if (lft <= .001) continue;
    const P = op(Math.pow(i / n, .85)), az = (dr + i * 137.5 + k1 * 24 - 12) * D, hd = V(Math.sin(az), 0, Math.cos(az)), rijp = zacht(a / 5.5), oud = klem(a / houd);
    const el = mix(80, -6, Math.pow(oud, .8)) * D + (k2 - .5) * .25, pl = maat * (.4 + 9.3 * zacht(a / 7.5)) * (.55 + .45 * g) * (.82 + k3 * .36);
    const ed = hd.clone().multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)), E = P.clone().addScaledVector(ed, pl); E.y = Math.max(E.y - pl * .06, POT.H + .6 - 3 * zacht((Math.hypot(E.x, E.z) - POT.R - .5) / 2));
    const gP = B.hoogGew(P); if (a < 7) vlies(S, P, hd.clone().multiplyScalar(.5).add(V(0, 1, 0)), .75 * maat, a * .8, gP, .1 * maat);
    const steel = () => S.buis(boog(P, P.clone().addScaledVector(hd, pl * .38 * Math.cos(el)).add(V(0, pl * (.5 * Math.sin(el) + .2), 0)), E, 7), () => maat * .1 + .02, t => meng(lin('#9a7a55'), lin('#a3bd6c'), klem(t * 2)), 5, t => gP + pl * .012 * t);
    const nel = mix(84, 34, Math.pow(oud, .9)) * D, jr = 1 - zacht((a - .15) / 1.5), nn = hd.clone().multiplyScalar(Math.cos(nel)).add(V(k4 * .3 - .15, Math.sin(nel), .32)), L = lft * maat * (.5 + 5.2 * rijp) * (.62 + .38 * g) * (.84 + k3 * .28);
    E.add(B.blad({ at: E, T: hd.clone().multiplyScalar(.7).add(V(0, -.8, 0)), N: nn, L, W: L * mix(.97, .5, zacht(jr)), rol: .5 * zacht(jr), gew: gP + pl * .012, att: .37, nu: 8, nv: 8, tint: tintje(r, (1 - zacht((a - .5) / 3.5)) * .8), bol: mix(-.35, .22, zacht(a / 3)), golf: .012, fase: k4 * 6 })); steel();
  }
}
function pilea(B, S, tak, nr) {
  const r = dobbel(tak.id), a = [0, -.75, .8, -1.9, 1.95][nr] + (nr ? r() * .3 - .15 : r() * 0), d = nr ? 3.7 : 0, x = Math.sin(a) * d, z = Math.cos(a) * d * .85;
  /* een uitloper duwt zich als klein kopje uit de aarde en groeit dan door tot een eigen plant */
  const maat = (nr ? .92 : 1.2) * (tak.u ? .12 + .88 * zacht(tak.g / .14) : 1);
  pileaPlant(B, S, r, x, z, tak.g, maat, { x: (r() - .5) * .22 + x * .07, z: r() * .1 + (nr ? .1 : 0) });
}

/* ---------- monstera: weinig, grote bladeren; elk nieuw blad komt opgerold op en is groter en meer ingesneden dan het vorige ---------- */
function monstera(B, S, tak, nr, tot) {
  const r = dobbel(tak.id), sp = r() < .5 ? 1 : -1, n = 1.5 + tak.g * 5.6, off = tot > 1 ? (nr ? 2.4 : -2.4) : 0, maat = tot > 1 ? 1 : 1.16, hs = 1 + tak.g * 6.5, sch = (r() - .5) * .5 + off * .05;
  const stam = t => V(off + sch * hs * t, POT.aarde - .4 + hs * t, .6 * t);
  S.buis([0, .25, .5, .75, 1].map(stam), t => mix(.72, .5, t) * maat, t => meng(lin('#6b7a40'), lin('#5f8a3c'), t), 9);
  const hoek = [38, 150, 68, 205, 20, 118, 340]; let vorige = null;
  for (let i = 0; i < 7; i++) {
    const a = n - i + .8, j1 = r(), j2 = r(), j3 = r(); if (a <= .005) { r(); r(); r(); continue; } const op0 = zacht(a / .4);
    let az = (hoek[i] + j1 * 30 - 15) * D; if (sp < 0) az = Math.PI - az; const hd = V(Math.cos(az), 0, Math.sin(az)), P = stam(klem((i + .3) / n)), uitS = zacht((a - .7) / 1.6);
    /* het nieuwe blad komt als een speer uit de schede onderaan de vorige bladsteel, en leunt daar eerst tegenaan */
    if (vorige) { P.lerp(vorige.P.clone().lerp(vorige.M, .3), 1 - uitS); hd.lerp(vorige.hd, 1 - uitS).normalize(); }
    const open = zacht((a - 1.05) / .85), vol = .08 + .92 * zacht((a - .55) / 1.7), pl = maat * [5.5, 8, 11.5, 14.5, 17.5, 20, 21.5][i] * op0 * vol * (.9 + j2 * .2), el = mix(82, 36, zacht((a - 1.2) / 5.5)) * D;
    const E = P.clone().addScaledVector(hd, Math.cos(el) * pl).add(V(0, Math.sin(el) * pl, 0)), M = P.clone().addScaledVector(hd, Math.cos(el) * pl * .3).add(V(0, Math.sin(el) * pl * .72, 0));
    const steel = () => S.buis(boog(P, M, E, 9), t => maat * op0 * mix(.36, .2, t) * (.6 + .4 * vol) * (t > .92 ? 1.25 : 1) * (1 + .5 * klem(1 - t / .32)), t => meng(lin('#6d9444'), lin('#86ab55'), t * .7 + (1 - vol) * .3), 8, t => mix(B.hoogGew(P), gE, t));
    const gE = B.hoogGew(P) * .5 + B.hoogGew(E) * .6; vorige = { P: P.clone(), M: M.clone(), hd: hd.clone() };
    const L = maat * [6.8, 8.2, 10.2, 12.4, 14.2, 15.6, 16.6][i] * (.62 * zacht(a / 1.05) + .38 * zacht((a - 1.15) / 1.9)) * (.93 + j3 * .14), soort = i < 3 ? 0 : i < 4 ? 1 : i % 2 ? 2 : 3;
    const T = UP.clone().addScaledVector(hd, .15).lerp(hd.clone().multiplyScalar(.72).add(V(0, -.72, .12)), open), N = V(0, .02, 1).lerp(UP.clone().multiplyScalar(.6).addScaledVector(hd, .35).add(V(j2 * .3 - .15, 0, .62)), open);
    E.add(B.blad({ at: E, T, N, L, W: L * mix(.24, .96, open), gew: gE, att: .19, nu: 14, nv: 14, vak: [soort % 2 * .5, (soort >> 1) * .5, .5], tint: tintje(r, (1 - zacht((a - 1.3) / 2)) * .9), buig: .45 + j3 * .4, vouw: .1 + j1 * .1, golf: .014, fase: j1 * 6, rol: 1 - open })); steel(); vlies(S, P, UP.clone().addScaledVector(hd, .35), 2.6 * maat, a, B.hoogGew(P), .3 * maat);
  }
}

/* ---------- rozet uit een wortelstok of knol (calathea, alocasia): elk blad komt met een eigen steel uit de grond,
   strak opgerold uit de schede van het vorige blad, en is groter dan het vorige ---------- */
const plekje = (nr, r, d) => { const a = [0, -.95, 1, -2, 2.05][nr] + (nr ? r() * .3 - .15 : r() * 0); return [Math.sin(a) * (nr ? d : 0), Math.cos(a) * (nr ? d : 0) * .8]; };
const telBlad = (c, g) => c.n0 + g * (c.N + .1 - c.n0);
function rozet(B, S, tak, nr, c) {
  const r = dobbel(tak.id), [x, z] = plekje(nr, r, c.ver), sp = r() < .5 ? 1 : -1, dr = (r() * 50 - 25) * D, n = telBlad(c, tak.g), maat = (nr ? c.klein : 1) * (tak.u ? .1 + .9 * zacht(tak.g / .08) : 1), hs = c.stam * (.4 + tak.g) * maat; let vorige = null;
  const stam = t => V(x, POT.aarde - .4 + (hs + .4) * t, z); S.buis([stam(0), stam(.5), stam(1)], t => c.dik * maat * mix(1, .6, t), t => meng(lin(c.voet), lin(c.steel[0]), t), 8);
  for (let i = 0; i < c.N; i++) {
    const j1 = r(), j2 = r(), j3 = r(), j4 = r(), a = n - i + .8; if (a <= .005) continue; const op0 = zacht(a / .4), az = dr + sp * (i * 137.5 + 30 + j1 * 30 - 15) * D + (nr ? Math.atan2(x, z) * .35 : 0);
    const hd = V(Math.sin(az), 0, Math.cos(az) * .8 + .1), P = stam(klem((i + .5) / n)).addScaledVector(hd, c.dik * .5 * maat), uitS = zacht((a - .7) / 1.6);
    if (vorige) { P.lerp(vorige.P.clone().lerp(vorige.M, .28), 1 - uitS); hd.lerp(vorige.hd, 1 - uitS).normalize(); }
    const open = zacht((a - 1.05) / .85), vol = .08 + .92 * zacht((a - .55) / 1.7), pl = maat * c.pl[i] * op0 * vol * (.88 + j2 * .24), el = mix(84, c.el + j4 * 16 - 8, zacht((a - 1.1) / 4.5)) * D;
    const E = P.clone().addScaledVector(hd, Math.cos(el) * pl).add(V(0, Math.sin(el) * pl, 0)), M = P.clone().addScaledVector(hd, Math.cos(el) * pl * .22).add(V(0, Math.sin(el) * pl * .68, 0)), gE = B.hoogGew(P) * .4 + B.hoogGew(E) * .65; vorige = { P: P.clone(), M: M.clone(), hd: hd.clone() };
    const L = maat * c.L[i] * (.62 * zacht(a / 1.05) + .38 * zacht((a - 1.15) / 1.9)) * (.93 + j3 * .14), [t1, t2] = c.stand(hd, j2, j4), T = UP.clone().addScaledVector(hd, .12).lerp(t1, open), N = V(hd.x * .4, .05, 1).lerp(t2, open);
    E.add(B.blad({ at: E, T, N, L, W: L * mix(.2, c.W, open), gew: gE, att: c.att, nu: 12, nv: 16, vak: c.vak(i), tint: tintje(r, (1 - zacht((a - 1.3) / 2.2)) * c.jong), buig: c.buig * (.7 + j3 * .6), vouw: c.vouw, golf: c.golf, fase: j1 * 6, rol: 1 - open }));
    S.buis(boog(P, M, E, 10), t => maat * op0 * mix(c.st[0], c.st[1], t) * (.6 + .4 * vol) * (1 + c.schede * klem(1 - t / .38)), (t, k) => meng(meng(lin(c.steel[0]), lin(c.steel[1]), t), lin(c.streep), c.vlek * (hak(i * 9 + Math.round(t * 10), k) > .55 ? 1 : 0) * (1 - t * .6)), 8, t => mix(B.hoogGew(P), gE, t));
    vlies(S, P, UP.clone().addScaledVector(hd, .3), c.vlies * maat, a, B.hoogGew(P), .22 * maat);
  }
}
/* calathea zebrina: dichte pol, lange stelen en langwerpige bladeren die wat overhangen */
const CALA = { N: 8, n0: 1.4, ver: 3.5, klein: .84, stam: .5, dik: .55, voet: '#8a7350', steel: ['#7f9a4a', '#9dbb62'], streep: '#6d8740', vlek: .4, st: [.2, .14], schede: 1.1, vlies: 2, pl: [3.8, 5.6, 7.6, 9.6, 11.6, 13.2, 14.6, 15.6], L: [6.3, 7.8, 9.4, 11, 12.2, 13.2, 14, 14.4], W: .47, att: .01, el: 60, jong: .55, buig: 1.0, vouw: .16, golf: .03, vak: i => [i % 2 * .5, 0, .5],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.95).add(V(a * .3 - .15, .12 - b * .4, .1)), UP.clone().addScaledVector(hd, .1).add(V(b * .4 - .2, 0, .95))] };
/* alocasia polly: een paar stevige stelen recht uit de knol, het blad hangt eraan met de punt naar beneden */
const ALO = { N: 6, n0: 1.3, ver: 3.3, klein: .8, stam: 1.8, dik: .95, voet: '#7a5b3c', steel: ['#8fa35c', '#a9bd78'], streep: '#7d6a4c', vlek: .45, st: [.32, .17], schede: 1, vlies: 2.6, pl: [6, 8.6, 11.8, 15, 17.8, 20.2], L: [6.6, 8.2, 10.4, 12.4, 14, 15.2], W: .66, att: .235, el: 62, jong: .5, buig: .5, vouw: .13, golf: .02, vak: () => [0, 0, 1],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.62).add(V(a * .24 - .12, -.8, .16)), UP.clone().multiplyScalar(.5).addScaledVector(hd, .5).add(V(b * .3 - .15, 0, .72))] };
const calathea = (B, S, t, nr) => rozet(B, S, t, nr, CALA), alocasia = (B, S, t, nr) => rozet(B, S, t, nr, ALO);

/* ---------- zamioculcas: elke tak is één samengesteld blad dat uit de knol komt. Eerst een lichtgroene speer met de blaadjes
   dichtgevouwen, dan klappen ze van onder naar boven open en worden ze donker en glanzend. De eerste tak is het stekje zelf. ---------- */
const zamioN = g => .9 + g * 6.2;
function zamio(B, S, tak, nr) {
  const r = dobbel(tak.id), [x, z] = plekje(nr, r, 3), sp = r() < .5 ? 1 : -1, dr = r() * 6.28, n = zamioN(tak.g), maat = nr ? .88 : 1;
  for (let i = 0; i < 7; i++) {
    const j = [r(), r(), r(), r(), r()], a = i ? (tak.glas ? 0 : n - i) : 9, rt = dobbel(tak.id * 31 + i); if (a <= .005) continue;
    const op0 = zacht(a / .3), az = dr + sp * i * 137.5 * D + j[0] * .5, hd = V(Math.sin(az), 0, Math.cos(az) * .7 + .12), l = maat * (i ? 13 + i * 2.7 : 6.4) * (.88 + j[1] * .24) * zacht(a / 1.7), leun = mix(5, (i ? 13 : 12) + j[2] * 19, zacht(a / 3.2)) * D, jong = i ? 1 - zacht((a - .9) / 1.5) : 0;
    const p = V(x, POT.aarde - .4, z).addScaledVector(hd, i ? .7 + i * .27 : 0), pts = [p.clone()], K = 14; for (let k = 0; k < K; k++) { const h = leun * (.25 + 1.25 * k / K); p.addScaledVector(hd, Math.sin(h) * l / K); p.y += Math.cos(h) * l / K; p.z = Math.max(p.z, -7); pts.push(p.clone()); }
    const op = t => { const f = klem(t) * (K - .001), k = Math.floor(f); return pts[k].clone().lerp(pts[k + 1], f - k); }, gew = t => B.hoogGew(op(t)) * .8;
    /* dikke, waterrijke steelvoet die naar boven snel smal wordt */
    S.buis(pts, t => maat * op0 * (.13 + .3 * Math.pow(1 - t, 1.6) + (i ? .3 : .02) * Math.exp(-Math.pow(t * l / 1.7, 2))) * (i ? .82 + i * .03 : .62), (t, k) => meng(meng(lin('#6f9550'), lin('#5f8f42'), t), jong > .02 ? lin('#a8cf5a') : lin('#4f7440'), jong > .02 ? jong : hak(i * 7 + Math.round(t * K), k) > .7 ? .5 : 0), 8, gew);
    const m = i ? 9 + Math.round(i * 1.35 + j[3] * 2) : 4, van = i ? .27 : .5;
    for (let k = 0; k <= m; k++) { const eind = k === m, tt = k / m, t = van + (1 - van) * tt, k1 = rt(), k2 = rt(), k3 = rt(), P = op(t), d = op(t + .04).sub(op(t - .04)).normalize(), z1 = k % 2 ? 1 : -1;
      const f = hd.clone().multiplyScalar(.3).add(V(k1 * .24 - .12, .4, .85)); f.addScaledVector(d, -f.dot(d)).normalize(); const zij = d.clone().cross(f).multiplyScalar(z1), los = eind ? .0 : zacht((a - .62 - tt * .5) / .75);
      const T = d.clone().lerp(zij.clone().multiplyScalar(.84).addScaledVector(d, .5 + k2 * .16 + tt * .22).addScaledVector(f, .1), los), N = eind ? f : zij.clone().lerp(f.clone().addScaledVector(zij, -.16).add(V(0, k3 * .24 - .12, 0)), zacht(los * 1.15));
      const L = maat * (i ? 4.9 + i * .12 : 4) * (.78 + .34 * Math.sin(Math.PI * klem(tt * .8 + .12))) * (.9 + k3 * .2) * (i ? .3 + .7 * zacht((a - .2) / 1.5) : 1) * op0; if (L < .05) continue;
      B.blad({ vast: true, at: P, T, N, L, W: L * .43 * mix(.55, 1, eind ? zacht((a - .9) / .8) : los), gew: gew(t) + .01, att: .015, nu: 6, nv: 7, tint: tintje(rt, jong * .85), buig: .25 + k2 * .35, vouw: .2 * (1 - los) + .1, golf: 0, fase: k1 * 6 }); }
    if (i) vlies(S, pts[0].clone().add(V(0, .3, 0)), UP.clone().addScaledVector(hd, .3), 1.5 * maat, a, 0, .34 * maat);
  }
}

/* ---------- materialen ---------- */
let M;
/* wind: elk punt beweegt mee met zijn gewicht; bladeren wiebelen ook om hun eigen steel */
const windCode = `
attribute vec3 aW; uniform vec3 uZ; uniform vec3 uZ2; uniform float uF; uniform float uT;`, windDoe = `#include <begin_vertex>
float gw = aW.x; vec3 zz = mix(uZ, uZ2, clamp(gw, 0., 1.)); transformed += vec3(zz.x, zz.y - dot(zz.xz, zz.xz) * gw * .012, zz.z) * gw;
transformed += objectNormal * aW.y * uF * (sin(uT * (5.2 + fract(aW.z) * 2.4) + aW.z * 6.3) + .4 * sin(uT * 9.1 + aW.z * 3.));`;
function metWind(naam, w) { const m = materialen()[naam]; if (!w) return m; if (w.mats[naam]) return w.mats[naam]; const k = w.mats[naam] = m.clone(), basis = m.onBeforeCompile;
  k.onBeforeCompile = s => { if (naam !== 'stengel') basis(s); Object.assign(s.uniforms, w.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + windCode).replace('#include <begin_vertex>', windDoe); }; k.customProgramCacheKey = () => 'wind-' + naam; return k; }
const nieuweWind = () => ({ mats: {}, u: { uZ: { value: V(0, 0, 0) }, uZ2: { value: V(0, 0, 0) }, uF: { value: 0 }, uT: { value: 0 } } });
function materialen() {
  if (M) return M;
  const blad = (t, ruw, kl = [.56, .66, .56], onder = ['.17,.27,.10', .55]) => { const m = new T3[STIJL.fijn ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ ...t, ...(STIJL.fijn ? { clearcoat: .45, clearcoatRoughness: .32 } : {}), vertexColors: true, side: T3.DoubleSide, alphaTest: .45, alphaToCoverage: true, color: new T3.Color(...kl), roughness: ruw, bumpScale: STIJL.fijn ? 1.8 : 1, envMapIntensity: STIJL.fijn ? .5 : .35 });
    /* onderkant van een blad is lichter en doffer; een beetje licht schijnt door het blad heen */
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(' + onder[0] + ') * min(vColor.rgb * vColor.rgb, vec3(3.2)), ' + onder[1] + ');').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.10,.12,.03);' + (STIJL.licht ? '\nvec3 zonAchter = normalize((viewMatrix * vec4(.35, .6, -1., 0.)).xyz); float door = clamp(dot(-normal, zonAchter), 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.55, 1.7, .35) * pow(door, 1.15) * 1.15;' : '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(!gl_FrontFacing) roughnessFactor = .8;'); }; m.customProgramCacheKey = () => 'blad' + onder; return m; };
  const potMat = (k, ruw, t) => new T3.MeshStandardMaterial({ color: k, roughness: ruw, map: t || null, envMapIntensity: .7 });
  M = { stengel: new T3.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .6 }),
    /* bladeren pas tekenen als een soort voor het eerst in beeld komt */
    pothos: () => blad(pothosTex(), .42, [.68, .72, .6]), pilea: () => blad(pileaTex(), .5), monstera: () => blad(monsTex(), .5),
    calathea: () => blad(calaTex(), .82, [.72, .76, .68], ['.20,.055,.10', .82]), zamio: () => blad(zamioTex(), .26, [.62, .74, .58]), alocasia: () => blad(aloTex(), .3, [.8, .86, .82], ['.17,.05,.09', .8]),
    potten: ['#e9a9ab', '#efd07c', '#a3c79b', '#efa877', '#9fc3d9', '#c5aedb'].map(k => potMat(k, .85)),
    aarde: new T3.MeshStandardMaterial({ color: '#4a382b', roughness: 1, envMapIntensity: .3 }) };
  for (const k in M) if (typeof M[k] === 'function') { const maak = M[k]; delete M[k]; Object.defineProperty(M, k, { configurable: true, get() { const m = maak(); Object.defineProperty(M, k, { value: m }); return m; } }); }
  return M;
}
let potGeo, aardeGeo, schaduwMat, schaduwGeo;
function pot(kleur, leeg) {
  const m = materialen(), g = new T3.Group();
  if (!potGeo) {
    const p = [[0, 0], [4.35, 0], [4.55, .2], [5.55, 8.1], [5.62, 8.2], [6.15, 8.25], [6.25, 8.45], [6.3, 10.25], [6.15, 10.5], [5.85, 10.5], [5.7, 10.3], [5.5, 8.6], [0, 8.6]].map(a => new T3.Vector2(a[0], a[1]));
    potGeo = new T3.LatheGeometry(p.flatMap((a, i) => i ? [p[i - 1].clone().lerp(a, .03), p[i - 1].clone().lerp(a, .5), p[i - 1].clone().lerp(a, .97)] : []), 56);
    aardeGeo = new T3.CircleGeometry(5.72, 40, 0, Math.PI * 2); const ring = new T3.RingGeometry(0, 5.72, 40, 9), r = dobbel(3), q = ring.attributes.position;
    for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)); q.setZ(i, (r() - .5) * .42 * (d < 5.4 ? 1 : 0) + (1 - d / 5.7) * .3); } ring.computeVertexNormals(); aardeGeo = ring;
  }
  const a = new T3.Mesh(potGeo, m.potten[kleur % m.potten.length]), b = new T3.Mesh(aardeGeo, m.aarde); b.rotation.x = -Math.PI / 2; b.position.y = POT.aarde; 
  if (!schaduwMat) { const [c, x] = doek(128), v = x.createRadialGradient(64, 64, 20, 64, 64, 64); v.addColorStop(0, 'rgba(40,28,20,.34)'); v.addColorStop(1, 'rgba(40,28,20,0)'); x.fillStyle = v; x.fillRect(0, 0, 128, 128); schaduwMat = new T3.MeshBasicMaterial({ map: tex(c, true), transparent: true, depthWrite: false }); schaduwGeo = new T3.PlaneGeometry(15, 13); }
  const z = new T3.Mesh(schaduwGeo, schaduwMat); z.rotation.x = -Math.PI / 2; z.position.y = .06; g.add(a, b, z); return g;
}
const TEKEN = { pothos, pilea, monstera, calathea, zamio, alocasia };
function plant(soort, takken, omg) {
  const B = new Bouw(), S = new Bouw(), m = materialen(), g = new T3.Group();
  const proef = new Bouw(), niets = new Bouw(); niets.droog = true; proef.lijst = []; proef.omg = B.omg = omg; takken.forEach((t, i) => TEKEN[soort](proef, niets, t, i, takken.length)); B.weg = proef.schik().weg; B.tel = 0;
  takken.forEach((t, i) => TEKEN[soort](B, S, t, i, takken.length));
  /* binnenin de plant valt minder licht */
  if (STIJL.licht) for (const b of [B, S]) for (let i = 0; i < b.p.length; i += 3) { const d = Math.hypot(b.p[i], b.p[i + 2] * .8), y = b.p[i + 1], q = y > POT.aarde - 1 ? mix(.5, 1, zacht((d - 1) / 7 + (y - POT.aarde) / 26)) : mix(.72, 1, zacht((b.p[i + 2] - 6) / 4)); b.c[i] *= q; b.c[i + 1] *= q; b.c[i + 2] *= q; }
  const wind = omg && omg.wind; g.add(B.mesh(metWind(soort, wind)), S.mesh(metWind('stengel', wind))); return g;
}
/* ---------- glas water met stekken: dezelfde stek als later in de pot, met wortels die groeien (w = 0 tot 1) ---------- */
let glasDelen;
function glas(soort, stekken, wind) {
  const m = materialen(), G = new T3.Group();
  if (!glasDelen) { const v = (a, b) => new T3.Vector2(a, b); glasDelen = {
    wand: new T3.LatheGeometry([v(0, .1), v(3.05, .1), v(3.2, .3), v(3.6, 9), v(3.5, 9.1), v(3.38, 9), v(3, .8), v(0, .8)], 40), water: new T3.LatheGeometry([v(0, .85), v(2.98, .85), v(3.26, 6.7), v(0, 6.7)], 36), rand: new T3.TorusGeometry(3.5, .075, 6, 44),
    mWand: new T3.MeshStandardMaterial({ color: '#dff3f8', transparent: true, opacity: .13, roughness: .08, side: T3.DoubleSide, depthWrite: false, envMapIntensity: 1 }), mWater: new T3.MeshBasicMaterial({ color: '#4fb0d8', transparent: true, opacity: .3, depthWrite: false }), mRand: new T3.MeshStandardMaterial({ color: '#f4fcff', transparent: true, opacity: .75, roughness: .15 }) }; }
  const g = glasDelen, S0 = new Bouw(), wit = lin('#fffbe9'), kleur = { pothos: lin('#a9c94e'), pilea: lin('#8f9c5c'), monstera: lin('#7f9d4c'), calathea: lin('#8a9a55'), zamio: lin('#6f9550'), alocasia: lin('#8fa35c') }[soort], dik = { pothos: .19, pilea: .22, monstera: .5, calathea: .3, zamio: .3, alocasia: .3 }[soort];
  /* onderaan zit een knolletje: bij de alocasia is dat de stek zelf, bij de zamioculcas groeit het terwijl hij wortelt */
  const knol = { zamio: { y: 2.3, r: w => .32 + .5 * zacht(w), k: ['#c9b184', '#a98c5e'] }, alocasia: { y: 7.3, r: () => 1.05, k: ['#8a6443', '#5f4129'] } }[soort];
  stekken.forEach((t, i) => {
    const B = new Bouw(), S = new Bouw(), r = dobbel(t.id + 500), n = stekken.length, h = (i / n) * 2 * Math.PI + .5, d = n > 1 ? 1.5 : 0, x = Math.sin(h) * d, z = Math.cos(h) * d, k = new T3.Group(); B.vrij = S.vrij = true;
    TEKEN[soort](B, S, { ...t, u: 0, glas: 1 }, soort === 'pothos' ? i * 2 % 5 : 0, 1); k.add(B.mesh(metWind(soort, wind)), S.mesh(metWind('stengel', wind))); k.position.set(x, -.7, z); G.add(k);
    /* begin van de stengel in de pottekening, zodat het stuk in het water er precies op aansluit */
    const start = S.p.length ? V(S.begin.x + x, S.begin.y - .7, S.begin.z + z) : V(x, 8.6, z), onder = knol ? V(x * (soort === 'zamio' ? -.6 : 1), knol.y, z * (soort === 'zamio' ? -.6 : 1)) : V(-x * .7, 2.1, -z * .7);
    if (knol) { const R = knol.r(t.w || 0); S0.buis(Array.from({ length: 10 }, (_, q) => V(onder.x, onder.y - R * .95 + R * 1.9 * q / 9, onder.z)), q => R * Math.sqrt(Math.max(.004, 1 - Math.pow(q * 2 - 1, 2))), (q, k) => meng(lin(knol.k[0]), lin(knol.k[1]), Math.round(q * 9) % 3 ? hak(q * 10, k) * .5 : 1), 12); }
    S0.buis(boog(start.clone().add(V(0, .15, 0)), start.clone().lerp(onder, .5).add(V(x * .15, .3, z * .15)), onder, 8), () => dik, () => kleur, 7);
    const w = klem(t.w || 0), aantal = 7; for (let j = 0; j < aantal; j++) { const a = r() * 6.28, le = (1.3 + r() * 2.6), q = zacht((w * 1.5 - j / aantal * .5)), y0 = 2.2 + r() * 2.2, c = r(), tt = (start.y - y0) / (start.y - onder.y); if (q < .02) continue;
      const o = start.clone().lerp(onder, klem(tt)), e = o.clone().add(V(Math.sin(a) * le * q * .75, -le * q * (.35 + c * .3), Math.cos(a) * le * q * .75)), rr = Math.hypot(e.x, e.z); if (rr > 2.75) { e.x *= 2.75 / rr; e.z *= 2.75 / rr; } e.y = Math.max(1, e.y);
      const mid = o.clone().lerp(e, .5).add(V(Math.sin(a) * .5 * q, .35 * q, Math.cos(a) * .5 * q)); S0.buis(boog(o, mid, e, 7), u => .1 * (1.1 - .7 * u), () => wit, 5);
      if (w > .45) { const q2 = zacht((w - .45) / .5), a2 = a + (c > .5 ? 1 : -1); S0.buis(boog(mid, mid.clone().add(V(Math.sin(a2) * .5 * q2, -.2 * q2, Math.cos(a2) * .5 * q2)), V(mid.x + Math.sin(a2) * .8 * q2, Math.max(1, mid.y - 1 * q2), mid.z + Math.cos(a2) * .8 * q2), 4), () => .055, () => wit, 4); } }
  });
  if (stekken.length) G.add(S0.mesh(m.stengel));
  const wa = new T3.Mesh(g.water, g.mWater), w2 = new T3.Mesh(g.wand, g.mWand), ra = new T3.Mesh(g.rand, g.mRand); ra.rotation.x = Math.PI / 2; ra.position.y = 9.05; wa.renderOrder = 1; w2.renderOrder = 2; ra.renderOrder = 3; pot(0); const z = new T3.Mesh(schaduwGeo, schaduwMat); z.rotation.x = -Math.PI / 2; z.position.y = .06; z.scale.set(.72, .72, 1); G.add(z, wa, w2, ra); return G;
}
/* aantal nodes (knopen met een blad): daar hangt de verkoopprijs van af */
const nodes = (s, t) => s === 'pothos' ? Math.floor(rankMaat(t).n) : s === 'monstera' ? Math.min(7, Math.floor(1.5 + t.g * 5.6)) : s === 'zamio' ? Math.min(7, Math.floor(zamioN(t.g))) : s === 'calathea' || s === 'alocasia' ? (c => Math.min(c.N, Math.floor(telBlad(c, t.g))))(s === 'calathea' ? CALA : ALO) : Math.floor(4.4 + t.g * 19);
const weg = g => g.traverse(o => { if (o.geometry && !(glasDelen && [glasDelen.wand, glasDelen.water, glasDelen.rand].includes(o.geometry)) && o.geometry !== potGeo && o.geometry !== aardeGeo && o.geometry !== schaduwGeo) o.geometry.dispose(); });
window.PLANT = { STIJL, nieuweWind, glas, rankMaat, rankWeg, nodes, Bouw, plant, pot, weg, POT, dobbel };
})();
