/* Tekent de planten in 3D. 1 eenheid = 1 cm. Elke tak heeft een eigen zaadje (id), dus geen twee zijn gelijk.
   Een nieuwe soort toevoegen: maak een textuur (bladTex) en een groeifunctie, en zet die onderaan in PLANT. */
(() => {
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), UP = V(0, 1, 0), D = Math.PI / 180;
const POT = { R: 6.2, H: 10.5, aarde: 9.5, rand: 7.6 };
const OUD = 1.6; // zo oud kan een plant hooguit worden (1 = aanbevolen maat)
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

/* pilea: bijna rond, glanzend blad met een licht stipje waar de steel aan de achterkant vastzit; van daaruit lopen een paar vage nerven */
const pileaTex = () => bladTex([0, 1, 2, 3].map(q => { const r0 = dobbel(60 + q), g = [r0(), r0(), r0(), r0()].map(x => x * 6.28), straal = h => 1 + .012 * Math.sin(3 * h + g[0]) + .009 * Math.sin(5 * h + g[1]) + .006 * Math.sin(9 * h + g[2]) + .02 * Math.sin(h) ** 3, P0 = .36,
  nerven = [[90, .6, .0], [38, .5, .10], [142, .5, .10], [-4, .42, .09], [184, .42, .09], [-52, .32, .03], [232, .32, .03]].map(([h, l, b]) => [h + (r0() - .5) * 9, l, b]);
  return { vorm: c => { c.beginPath(); for (let i = 0; i <= 90; i++) { const h = i / 90 * 6.2832, d = straal(h); c[i ? 'lineTo' : 'moveTo'](Math.cos(h) * .458 * d, .5 + Math.sin(h) * .462 * d); } },
  kleur(c, r) { const [a, b] = [['#45802c', '#336a22'], ['#4d8a31', '#3a7327'], ['#3b7527', '#2c601e'], ['#558f35', '#3f782a']][q]; verloop(c, a, b, .42); vlekken(c, r, 90, '#255c1e', .16, .07); vlekken(c, r, 60, '#5a9a42', .13, .06);
    /* iets lichter randje */
    c.globalAlpha = .4; c.strokeStyle = '#7fae55'; c.lineWidth = .008; this.vorm(c); c.stroke(); c.globalAlpha = 1;
    const v = c.createRadialGradient(0, P0, 0, 0, P0, .052); v.addColorStop(0, '#eef0c0'); v.addColorStop(.28, '#d3e09a'); v.addColorStop(.5, 'rgba(140,185,95,.55)'); v.addColorStop(1, 'rgba(110,160,75,0)'); c.fillStyle = v; c.fillRect(-.1, .26, .2, .2); },
  nerf(c, b) { for (const [h, l, bocht] of nerven) { const x = Math.cos(h * D), y = Math.sin(h * D), z = x > 0 ? 1 : -1; const e = [x * l, P0 + y * l + bocht]; lijn(c, [0, P0, x * l * .55, P0 + y * l * .5 - bocht * .25, e[0], e[1]], b ? .013 : .0042, b ? '#5e5e5e' : '#86b45c', b ? .5 : .3);
      /* zijnerfjes, alleen vaag */
      for (const t of [.45, .7]) { const px = x * l * t, py = P0 + y * l * t, k = h + z * (h > 0 && h < 180 ? 34 : -30); lijn(c, [px, py, px + Math.cos(k * D) * .08, py + Math.sin(k * D) * .08, px + Math.cos(k * D) * .17, py + Math.sin(k * D) * .15], b ? .009 : .0035, b ? '#6c6c6c' : '#7dad58', b ? .32 : .16); } }
    /* zachte bobbels tussen de nerven */
    if (b) { const r = dobbel(90 + q); vlekken(c, r, 40, '#b4b4b4', .22, .09); } } }; }), 2, STIJL.fijn ? 1024 : 512);

const monsVorm = c => { c.beginPath(); c.moveTo(0, .19); c.bezierCurveTo(.015, .06, .13, -.01, .26, .03); c.bezierCurveTo(.47, .09, .53, .36, .45, .56); c.bezierCurveTo(.37, .76, .12, .88, .01, 1); c.bezierCurveTo(-.1, .89, -.38, .77, -.45, .55); c.bezierCurveTo(-.53, .34, -.46, .08, -.25, .03); c.bezierCurveTo(-.12, -.01, -.015, .07, 0, .19); };
/* Een insnijding loopt mee met de zijnerven: bij de steel naar achteren, bij de punt naar voren. */
const monsHoek = y => mix(-34, 52, klem((y - .14) / .7)) * D;
function gleuf(c, s, y, diep, w) { const h = monsHoek(y), x0 = s * (.47 - diep), k = .62 / Math.cos(h) - Math.abs(x0), L = [], R = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, q = h + t * .3, x = x0 + s * Math.cos(q) * k * t, y1 = y + Math.abs(x0) * Math.tan(h) * .55 + Math.sin(q) * k * t, b = w * (t < .12 ? Math.sqrt(t / .12) : mix(1.1, .72, klem((t - .1) * 1.8)) + (t > .5 ? Math.pow((t - .5) * 2.3, 2) * 2.4 : 0)); L.push([x - s * Math.sin(q) * b, y1 + Math.cos(q) * b]); R.push([x + s * Math.sin(q) * b, y1 - Math.cos(q) * b]); } c.beginPath(); L.concat(R.reverse()).forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.fill(); }
/* a = aantal insnijdingen per kant, diep = hoe ver ze komen, rijen = rijen gaatjes naast de hoofdnerf */
const monsVak = ({ a, diep, w = .017, rijen = 0, z, smal = 1 }) => { const r0 = dobbel(z), L = []; for (const s of [-1, 1]) { const m = a + (s > 0 && a > 1 && a < 4 ? -1 : 0); for (let i = 0; i < m; i++) L.push([s, a < 4 ? .34 + i * .16 + r0() * .05 : mix(.15, .8, (i + .5 + (r0() - .5) * .35 + (s > 0 ? .18 : 0)) / m), diep * (.9 + r0() * .14) * (a > 3 && i === m - 1 ? .72 : 1), w * (.8 + r0() * .5)]); }
  /* gaatjes dicht langs de hoofdnerf; bij een mega blad nog een rij langwerpige gaten in het verlengde van elke insnijding */
  const gat = []; if (rijen) for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const y = .23 + i * .098 + r0() * .025, x = .055 + r0() * .015; if (r0() < .8) gat.push([s * x, y + x * Math.tan(monsHoek(y)) * .55, .021 * (.75 + r0() * .5), .011 * (.8 + r0() * .4), s * monsHoek(y)]); }
    if (rijen > 1) for (const q of L) if (q[0] === s && r0() < .92) { const x = (.47 - q[2]) * .62, h = monsHoek(q[1]); gat.push([s * x, q[1] + x * Math.tan(h) * .55, .034 * (.8 + r0() * .4), .016 * (.85 + r0() * .4), s * h]); } }
  const aantal = a < 4 ? 6 : a + 1;
  return { vorm: c => { c.save(); c.scale(smal, 1); monsVorm(c); c.restore(); }, gaten: c => { for (const q of L) gleuf(c, ...q); for (const [x, y, g, h, d] of gat) { c.beginPath(); c.ellipse(x, y, g, h, d, 0, 7); c.fill(); } },
  kleur(c, r) { verloop(c, '#3f7d38', '#28602a', .42); vlekken(c, r, 120, '#1f5422', .24, .06); vlekken(c, r, 60, '#559247', .16, .05); },
  nerf(c, b) { lijn(c, [0, .18, 0, .5, .008, .98], b ? .028 : .017, b ? '#2a2a2a' : '#6fa648', b ? .95 : .8);
    for (const s of [-1, 1]) for (let i = 0; i < aantal; i++) { const y = a < 4 ? .2 + i * .115 : mix(.15, .8, clip01((i + (s > 0 ? .18 : 0)) / a)), h = monsHoek(y), l = .47; lijn(c, [0, Math.max(.19, y), s * l * .5, y + l * .5 * Math.tan(h) * .7, s * l, y + l * Math.tan(h) * .9 + .03], b ? .015 : .0075, b ? '#444' : '#5b9545', b ? .8 : .55); } } }; };
const clip01 = x => Math.min(1, Math.max(0, x));
const monsTex = () => bladTex([{ a: 0, diep: 0, z: 1 }, { a: 0, diep: 0, z: 2, smal: .88 }, { a: 1, diep: .26, z: 3 }, { a: 3, diep: .32, z: 4, w: .02 }, { a: 5, diep: .36, z: 5, w: .023 }, { a: 6, diep: .37, z: 6, w: .025, rijen: 1 }, { a: 6, diep: .385, z: 17, w: .027 }, { a: 7, diep: .375, z: 8, w: .025, rijen: 1 }, { a: 7, diep: .285, z: 29, w: .024, rijen: 2 }].map(monsVak), 3, 640);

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
const ROOD = [.6, .07, .055];
/* Snoeien: tak.cut = [[tot en met welk blad, hoeveel ouder die bladeren zijn dan ze lijken]]. Zo houden de bladeren onder de snede hun maat. */
const ouder = (tak, i) => (tak.cut || []).reduce((e, c) => e + (i <= c[0] ? c[1] : 0), 0), laatste = tak => (tak.cut || []).reduce((m, c) => Math.max(m, c[0]), -1);
/* Een geknipte stek onthoudt waar hij vandaan komt en wordt daarom precies zo getekend als hij aan de moederplant zat:
   z = van welke plant, f = eerste node (of welke tak) van die plant, ni = hoeveel nodes er bij het knippen waren, dk = hoeveel planten er toen in de pot stonden,
   lf = leeftijd van de tak (zamioculcas), kl en nk = hoe groot en op welke plek een jong plantje stond (pilea, calathea). d = niet aangeslagen */
const zaad = tak => tak.z || tak.id, uitF = tak => tak.f !== undefined;
const rodeTak = (B, tak) => { const k = B.omg && B.omg.snij && B.omg.snij.keus; return k && k.id === tak.id ? k : null; };
class Bouw {
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; this.w = []; }
  /* hoe ver een punt meebeweegt: niets bij de aarde, meer naarmate het hoger zit (1 = 30 cm hoger) */
  hoogGew(q) { return Math.pow(Math.max(0, q.y - POT.aarde) / 30, 1.35); }
  /* houd een blad uit het hout, de pot en het raam: eerst het hele blad verschuiven, dan de rest er tegenaan laten liggen */
  duw(b, at, nu, nv) {
    if (this.vrij) return V(0, 0, 0); const zicht = i => { const k = i - b, u = k % (nu + 1) / nu * 2 - 1, v = Math.floor(k / (nu + 1)) / nv * 2 - 1; return u * u + v * v < 1.05; };
    const n = this.p.length / 3, P = this.p, H = POT.rand + .25, voor = at.z > POT.rand - 1.6 || at.y < -1.5, w = V(0, 0, 0), dik = 1.9;
    const inHout = (y, z, t) => z < H && y < t + .2 && y > t - dik, planken = this.omg && this.omg.planken ? this.omg.planken.filter(t => t >= 0) : [0];
    for (const t of planken) { let m = 0; const naarVoor = voor || t > 0; for (let i = b; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (zicht(i) && inHout(y, z, t)) m = Math.max(m, naarVoor ? H - z : t + .2 - y); } m = Math.min(m, 2.2);
      if (m) { w[naarVoor ? 'z' : 'y'] += m; for (let i = b; i < n; i++) P[i * 3 + (naarVoor ? 2 : 1)] += m; }
      for (let i = b; i < n; i++) if (inHout(P[i * 3 + 1], P[i * 3 + 2], t)) { if (naarVoor) P[i * 3 + 2] = H; else P[i * 3 + 1] = t + .2; } }
    for (let i = b; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z < -8.8) P[i * 3 + 2] = -8.8;
      if (y > 0 && y < POT.H + .1) { const R = (y < 8.1 ? 4.55 + y * .135 : 6.3) + .15, d = Math.hypot(x, z); if (d < R) { if (d > 4.6 || y < 8.5) { P[i * 3] = x * R / (d || 1); P[i * 3 + 2] = z * R / (d || 1); } else P[i * 3 + 1] = Math.max(y, POT.aarde + .3); } } }
    return w;
  }
  /* Eerst een proefronde: alleen onthouden waar elk blad komt. Dan zoekt schik() voor elk blad een vrije plek, en pas daarna wordt getekend. */
  blad(o) {
    if (this.lijst) { this.lijst.push(o); return V(0, 0, 0); }
    if (o.spook) { const q = this.weg && this.weg.get(o.nm); return q ? V(...q.w) : V(0, 0, 0); }
    const q = !o.vast && this.weg && this.weg.get(o.nm); if (!q) return this.bladen(o);
    const w = V(...q.w), d = new T3.Quaternion(...q.q); return this.bladen({ ...o, L: o.L * q.k, W: o.W * q.k, at: o.at.clone().add(w), T: o.T.clone().applyQuaternion(d), N: o.N.clone().applyQuaternion(d) }).add(w);
  }
  bladen(o) {
    let { L, W } = o; const { at, att, vak = [0, 0, 1] } = o, tint = this.rd ? [17, .1, .16] : this.dd ? meng(o.tint, [3.1, .62, .3], .85) : o.tint, b = this.p.length / 3, nat = STIJL.natuur, h1 = nat ? hak(o.fase || 0, 1) : 0, h2 = nat ? hak(o.fase || 0, 2) : 0, h3 = nat ? hak(o.fase || 0, 3) : 1, vlek = h3 < .16;
    const nu = o.nu + (STIJL.fijn ? 4 : 0), nv = o.nv + (STIJL.fijn ? 6 : 0); if (nat) { L *= .8 + h1 * .4; W *= .8 + h1 * .4; }
    (this.delen = this.delen || []).push(b); const T = this.dd ? o.T.clone().normalize().lerp(V(0, -1, .12), .72).normalize() : o.T.clone().normalize(), N = o.N.clone().addScaledVector(T, -o.N.dot(T)).normalize(), X = T.clone().cross(N); if (nat) { const d = (h2 - .5) * 1.1 * (1 - (o.rol || 0)); X.applyAxisAngle(T, d); N.applyAxisAngle(T, d); }
    const k = (o.rol || 0) * 5.8 / W, q = (o.buig || .001) * (nat ? .6 + h1 * 1.1 : 1) / L, f = o.vouw || 0, cup = o.bol || 0, kr = o.rand || 0, rp = (o.golf || 0) * (nat ? 2.2 : STIJL.fijn ? 1.5 : 1), fase = o.fase || 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu - .5, v = j / nv, x = u * W, t = (v - att) * L; let x1 = x, z = 0;
      if (k > .001) { x1 = Math.sin(x * k) / k; z += (1 - Math.cos(x * k)) / k; }
      const y1 = Math.sin(q * t) / q; z -= (1 - Math.cos(q * t)) / q;
      z += f * Math.abs(x) - cup * (x * x + t * t) / L + rp * Math.sin(v * 13 + fase + (u > 0 ? 1.7 : 0)) * u * u * 4 * W;
      if (kr) { const h = Math.atan2(t, x), d = (x * x + t * t) / (L * L) * 4; z += kr * L * d * (.6 * Math.sin(h * 2 + fase * 2) + .4 * Math.sin(h * 3 + fase * 5) + .25 * Math.sin(h * 7 + fase * 3)) - .02 * L * Math.exp(-d * 14); }
      if (this.rd) (this.rood = this.rood || new Set()).add(this.p.length / 3);
      this.p.push(at.x + X.x * x1 + T.x * y1 + N.x * z, at.y + X.y * x1 + T.y * y1 + N.y * z, at.z + X.z * x1 + T.z * y1 + N.z * z);
      const m = .004; this.u.push(vak[0] + vak[2] * mix(m, 1 - m, i / nu), 1 - (vak[1] + vak[2] * mix(m, 1 - m, v))); this.c.push(...(vlek && v > .8 ? meng(tint, [tint[0] * 1.9, tint[1] * .75, tint[2] * .5], zacht((v - .8) * 5)) : tint)); this.w.push(o.gew === undefined ? this.hoogGew(at) : o.gew, Math.hypot(t, x) * .1, fase * 3);
      if (i < nu && j < nv) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.i.push(a, a + 1, d, a + 1, d + 1, d); }
    }
    return o.vast ? V(0, 0, 0) : this.duw(b, at, nu, nv);
  }
  buis(pt, straal, kleur, m = 7, gew) {
    if (this.droog) { if (!this.begin) this.begin = pt[0].clone(); return; }
    if (!this.begin) this.begin = pt[0].clone(); (this.delen = this.delen || []).push(this.p.length / 3); if (this.starts && pt[0].y < POT.aarde + 1.4 && pt.length > 1) this.starts.push({ p: pt[0].clone(), d: pt[1].clone().sub(pt[0]).normalize(), r: straal(0), c: kleur(0, 0) });
    const b = this.p.length / 3, n = pt.length; let ref = V(1, 0, 0);
    for (let j = 0; j < n; j++) {
      const d = pt[Math.min(n - 1, j + 1)].clone().sub(pt[Math.max(0, j - 1)]).normalize(); if (Math.abs(d.dot(ref)) > .95) ref = V(0, 0, 1);
      const x = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), y = d.clone().cross(x), r = straal(j / (n - 1)), _ = ref = x;
      for (let i = 0; i < m; i++) { const c = this.rd ? ROOD : this.dd ? meng(kleur(j / (n - 1), i), DOOD, .8) : kleur(j / (n - 1), i); if (c === ROOD) (this.rood = this.rood || new Set()).add(this.p.length / 3); const h = i / m * 2 * Math.PI, cs = Math.cos(h) * r, sn = Math.sin(h) * r;
        this.p.push(pt[j].x + x.x * cs + y.x * sn, pt[j].y + x.y * cs + y.y * sn, pt[j].z + x.z * cs + y.z * sn); this.u.push(0, 0); this.c.push(...c); this.w.push(gew ? gew(j / (n - 1)) : this.hoogGew(pt[j]), 0, 0);
        if (j < n - 1) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; this.i.push(a, e, a + m, e, e + m, a + m); } }
    }
  }
  /* een houtige stam met schorstextuur. pt = middelpunten, straal(t, hoek), kleur(t, hoek) = tint over de schors, hoog(t) = cm langs de stam */
  bast(pt, straal, kleur, hoog, m = 20) {
    if (!this.begin) this.begin = pt[0].clone(); if (this.droog) return; (this.delen = this.delen || []).push(this.p.length / 3); if (this.starts && pt[0].y < POT.aarde + 1.4) this.starts.push({ p: pt[0].clone(), d: pt[1].clone().sub(pt[0]).normalize(), r: straal(0, 0), c: lin('#6a4434') });
    const b = this.p.length / 3, n = pt.length, apart = this.rd || this.dd; for (let j = 0; j < n; j++) { const t = j / (n - 1); for (let i = 0; i <= m; i++) { const h = i % m / m * 6.28318, R = straal(t, h), c = this.rd ? ROOD : this.dd ? DOOD : kleur(t, h); if (this.rd) (this.rood = this.rood || new Set()).add(this.p.length / 3); this.p.push(pt[j].x + Math.sin(h) * R, pt[j].y, pt[j].z + Math.cos(h) * R); this.u.push(apart ? 0 : .06 + .93 * i / m, apart ? 0 : hoog(t) / 4.2); this.c.push(...c); this.w.push(this.hoogGew(pt[j]), 0, 0); if (i < m && j < n - 1) { const a = b + j * (m + 1) + i, e = a + m + 1; this.i.push(a, a + 1, e, a + 1, e + 1, e); } } }
  }
  /* een droog vliesje dat om de stam zit: onderaan breed, bovenaan gerafeld en een beetje naar buiten gekruld */
  flard(o, uit, R, b, l, krul, k0, k1, gew, z, punt) {
    if (this.droog || l < .02) return; if (this.rd) k0 = k1 = ROOD; else if (this.dd) k0 = k1 = DOOD; (this.delen = this.delen || []).push(this.p.length / 3); const B = this.p.length / 3, nu = 6, nv = 3, a0 = Math.atan2(uit.x, uit.z);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, top = punt ? Math.pow(1 - Math.abs(u), .75) : .35 + .65 * hak(z + i * 3, 7) * (1 - .45 * u * u), a = a0 + u * b * (punt ? 1 - v * .35 : 1), d = R + .012 + krul * v * v * (.5 + .8 * hak(z + i, 3)); if (this.rd) (this.rood = this.rood || new Set()).add(this.p.length / 3);
      this.p.push(o.x + Math.sin(a) * d, o.y + l * v * top - .03, o.z + Math.cos(a) * d); this.u.push(this.rd || punt ? 0 : .1 + .8 * hak(z, 1) * .8 + u * .04, this.rd || punt ? 0 : hak(z, 2) + v * .1); this.c.push(...meng(k0, k1, v)); this.w.push(gew, 0, 0); if (i < nu && j < nv) { const q = B + j * (nu + 1) + i, e = q + nu + 1; this.i.push(q, q + 1, e, q + 1, e + 1, e); } }
  }
  /* het rood gekozen stuk apart: dat wordt als laatste getekend, dwars door de bladeren ervoor heen */
  roodMesh(m) { if (!this.rood) return null; const R = this.rood, vast = [], rood = []; for (let i = 0; i < this.i.length; i += 3) { const d = this.i.slice(i, i + 3); (d.every(q => R.has(q)) ? rood : vast).push(...d); }
    const a = m.geometry, g = new T3.InstancedBufferGeometry(); for (const k in a.attributes) g.setAttribute(k, a.attributes[k]); g.instanceCount = 1; g.setIndex(rood); a.setIndex(vast); const o = new T3.Mesh(g, m.material); o.frustumCulled = false; o.renderOrder = 6; return o; }
  mesh(mat) { const g = new T3.InstancedBufferGeometry(); g.setAttribute('aLaag', new T3.InstancedBufferAttribute(new Float32Array([0, .5, 1]), 1)); g.instanceCount = 1; g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); g.setAttribute('aW', new T3.Float32BufferAttribute(this.w, 3)); g.setIndex(this.i); g.computeVertexNormals(); const m = new T3.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
const boog = (a, b, c, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push(V(s * s * a.x + 2 * s * t * b.x + t * t * c.x, s * s * a.y + 2 * s * t * b.y + t * t * c.y, s * s * a.z + 2 * s * t * b.z + t * t * c.z)); } return o; };
let DOOD; const lin = h => { const c = new T3.Color(h); return [c.r, c.g, c.b]; }, meng = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
DOOD = lin('#80643f');
/* jong blad is lichter en geler, oud blad iets donkerder */
const tintje = (r, jong) => { const k = .88 + r() * .24; return meng([k * (.96 + r() * .08), k, k * .95], [2.1, 1.75, 1.25], jong); };

/* het vliesje (schede) waar een nieuw blad uit komt: eerst lichtgroen, daarna droogt het bruin in */
function vlies(S, P, richting, lang, a, gew, dik = .15) { const q = zacht(a / .35), droog = zacht((a - 1.6) / 1.6), l = lang * q * (1 - .55 * droog); if (q < .05) return; const d = richting.clone().normalize(), e = P.clone().addScaledVector(d, l); S.buis([P.clone().addScaledVector(d, -.1), P.clone().addScaledVector(d, l * .35), P.clone().addScaledVector(d, l * .75), e], t => dik * q * [1.25, 1.35, .75, .12][Math.round(t * 3)] * (1 - .35 * droog), () => meng(lin('#b5cf72'), lin('#8a6a44'), droog), 6, gew === undefined ? undefined : () => gew); }
/* Bij het begin van een blad buigt de steel met een duidelijke knik (het 'gewrichtje') naar de richting van het blad.
   Geeft de punten van steel + knik; het blad begint op het laatste punt. */
function metKnik(pts, T, l) { const n = 6, d = pts[pts.length - 1].clone().sub(pts[pts.length - 2]).normalize(), t = T.clone().normalize(), p = pts[pts.length - 1].clone(); if (d.dot(t) < -.92) d.add(V(.2, 0, .3)).normalize(); for (let i = 1; i <= n; i++) { p.addScaledVector(d.clone().lerp(t, zacht((i - .3) / n)).normalize(), l / n); pts.push(p.clone()); } return pts; }
/* verschuift de steel vloeiend mee als het blad opzij is geschoven */
const meeschuiven = (pts, w) => { const n = pts.length - 1; pts.forEach((p, i) => p.addScaledVector(w, Math.pow(i / n, 1.5))); return pts; };
/* Hoe groot een blad is: het komt al flink lang (maar opgerold) tevoorschijn, rolt uit, en groeit daarna nog heel lang langzaam door */
const bladGroei = a => .74 * zacht(a / 1.1) + .16 * zacht((a - 1.1) / 2.2) + .1 * klem((a - 1.5) / 5);
/* de oudste blaadjes onderaan worden geel en vallen af als de plant ouder wordt */
const verval = (a, houd) => zacht((a - houd) / 1.3), geel = (t, q) => q > 0 ? meng(t, [t[0] * 2.6, t[1] * 1.5, t[2] * .5], klem(q * 2.2)) : t;

/* ---------- pothos: elke stek wordt één rank die over de rand groeit en gaat hangen ---------- */
/* eerst een kroon van bladeren dicht bij elkaar op lange steeltjes, daarna een lange rank met een knoop om de paar cm */
function rankMaat(tak) { const r = dobbel(zaad(tak)), h = r(), N = 9 + Math.floor(r() * 6), kroon = 4 + Math.floor(r() * 2), ruim = .85 + r() * .35, knopen = [.5]; for (let i = 1; i < N + 2; i++) knopen.push(knopen[i - 1] + (i < kroon ? .7 + r() * .5 : (3.1 + r() * 1.6) * ruim));
  const x = dobbel(zaad(tak) * 3 + 5), extra = Math.ceil(N * (OUD - 1)) + 1 + (tak.f || 0); for (let i = 0; i < extra; i++) knopen.push(knopen[knopen.length - 1] + (3.1 + x() * 1.6) * ruim);
  const n = uitF(tak) ? tak.f + tak.g * (N - .9) : 1.35 + tak.g * (N - .9), j = Math.min(knopen.length - 2, Math.floor(n)); return { r, h, knopen, kroon, n, N, len: mix(knopen[j], knopen[j + 1], n - j), vol: knopen[knopen.length - 1], s0: uitF(tak) ? knopen[tak.f - 1] + .6 : 0 }; }
/* De weg van de rank. Hij stuurt stap voor stap en kan per stap maar een klein beetje draaien (bocht = kleinste straal in cm),
   dus er komt nooit een knik in. Boven de plank remt hij op tijd af en landt hij vlak, voorbij de rand zakt hij door. */
function rankWeg(r, h0, vol, omg) {
  const st = .5, bocht = 3.6, max = st / bocht, kant = Math.sin(h0) < 0 ? -1 : 1, rand = POT.rand + .3, hoog = .24, r0 = 1 + r() * 1.8;
  const k0 = r(), k1 = r(), PR = omg && omg.glas ? 3.7 : POT.R, kruip = k0 < .35 ? k1 * 3 : k0 < .65 ? 5 + k1 * 8 : 14 + k1 * 16, lip = POT.rand - .6 - r() * 1.6, w1 = r() * 6, w2 = r() * 6, zw = .1 + r() * .22, steil = 26 + r() * 22, { l, r: re } = omg || { l: 60, r: 60 };
  if (omg && omg.hang) { /* losse stek: hangt recht naar beneden, zoals aan de plant */ const p = V(0, 40, 0), a = [p.clone()]; for (let s = 0; s < vol + 3; s += st) { p.add(V(Math.sin(s * .19 + w1) * zw * .8, -1, Math.sin(s * .15 + w2) * zw * .4).normalize().multiplyScalar(st)); a.push(p.clone()); } return { alle: a, st, kant }; }
  const p = V(Math.sin(h0) * r0, POT.aarde - .2, Math.cos(h0) * r0), d = V(Math.sin(h0) * Math.cos(steil * D), Math.sin(steil * D), Math.cos(h0) * Math.cos(steil * D)), alle = [p.clone()]; let op1 = 0, los = false, over = false;
  const opPlank = () => !over && p.z < rand && p.x > -l && p.x < re; // over = al voorbij de rand
  for (let s = 0; s < vol + 3; s += st) {
    const rr = Math.hypot(p.x, p.z), g = V(0, 0, 0); if (rr > PR - 1.2) los = true; if (los && p.y < 2.2 && !opPlank()) over = true;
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
    if (los && p.y > .3 && p.y < POT.H + .22) { const q = Math.hypot(p.x, p.z), R = PR + .2; if (q < R && q > 1) { if (q > PR - 1.4) p.y = Math.max(p.y, POT.H + .22); } }
    if (p.y > -.6 && opPlank()) p.y = Math.max(p.y, hoog); p.z = Math.max(p.z, -8); alle.push(p.clone());
  }
  for (let k = 0; k < 5; k++) { const o = alle.map(v => v.clone()); for (let i = 1; i < alle.length - 1; i++) alle[i].multiplyScalar(2).add(o[i - 1]).add(o[i + 1]).multiplyScalar(.25); }
  return { alle, st, kant };
}
function pothos(B, S, tak, nr) {
  const { r, h, knopen, kroon, n, len: eind, vol, s0 } = rankMaat(tak), len = Math.max(eind, s0 + .8), rk = rodeTak(B, tak), sm = rk ? knopen[rk.m] + .6 : 1e9, exl = s => (tak.cut || []).reduce((e, c) => e + (s <= knopen[c[0]] + 1 ? c[1] * 3 : 0), 0), h0 = ([-36, 44, 4, -80, 84][nr] + h * 34 - 17) * D, { alle, st, kant } = rankWeg(r, h0, vol - s0, B.omg), blader = .88 + r() * .26, bont0 = r(), bont = tak.bo === undefined ? bont0 : tak.bo;
  /* soepelheid: een stuk dat vrij hangt zwaait meer dan een stuk dat op de rand of plank ligt */
  const los = []; let vr = 0; alle.forEach((q, i) => { const steun = q.y > POT.aarde - .6 ? Math.hypot(q.x, q.z) < POT.R + 1.2 : q.y < .8 && q.y > -.4 && q.z < POT.rand + .5; vr = steun ? vr * .8 : vr + st; los.push(Math.pow(vr / 42, 1.25)); });
  const zw = s => los[Math.max(0, Math.min(los.length - 1, Math.round((s - s0) / st)))] || 0;
  const op = s => { const f = klem((s - s0) / st, 0, alle.length - 1.001), j = Math.floor(f); return alle[j].clone().lerp(alle[j + 1], f - j); }, vast = Math.floor((len - s0) / st), pts = [...alle.slice(0, vast + 1), op(len)];
  /* stengel: geelgroen met lichte strepen in de lengte, dikker bij elke knoop */
  const streep = [lin('#a4c750'), lin('#8fb845'), lin('#9bc04b'), lin('#8ab342'), lin('#aecb58'), lin('#93bb47')], bruin = lin('#a8794a'), kurk = lin('#b99a5c'), jongst = lin('#9ccb52'), bij = (s, b) => { let m = 0; for (const x of knopen) { const d = 1 - Math.abs(s - x) / b; if (d > m) m = d; } return m; }, top = t => Math.min(1, t * len / (vast * st || 1));
  let kl = 0; S.buis(pts, t => { const s = Math.min(len, s0 + t * (pts.length - 1) * st), k = bij(s, .55); return mix(.25, .13, klem(1 - (len + exl(s) - s) / 10)) * (1 + .4 * k); }, (t, i) => { const s = s0 + t * (len - s0), k = i ? kl : (kl = bij(s, .3)); if (s > sm) return ROOD; return meng(meng(streep[i % 6], jongst, klem(1 - (len + exl(s) - s) / 7)), kurk, .55 * k * klem((len - s) / 5)); }, 8, t => zw(s0 + t * (len - s0)));
  knopen.forEach((plekje, i) => { if (i < (tak.f || 0)) { for (let q = 0; q < (i < kroon ? 14 : 17); q++) r(); return; } // zit nog aan de moederplant
    /* Een nieuw blad schuift strak opgerold uit de schede bij het vorige blad (a 0 tot 1), terwijl de stengel daar doorgroeit.
       Daarna rolt het uit (1 tot 1,8), en pas dan krijgt het zijn volle maat en steel. */
    const a = n - i + 1 + ouder(tak, i), s = Math.min(plekje, len); if (n - i + 1 <= .005) return; B.rd = S.rd = !!rk && i > rk.m; if (S.punten && S.omg && S.omg.snij && i >= (uitF(tak) ? tak.f : Math.max(2, kroon - 1)) && i < Math.floor(n)) S.punten.push({ id: tak.id, m: i, p: op(plekje + .6) }); const op0 = zacht(a / .3), P = op(s), dir = op(s + 1).sub(op(Math.max(0, s - 1))).normalize(), inKroon = i < kroon;
    const uit = V(P.x, 0, P.z + 1.2).normalize(), z = i % 2 ? 1 : -1, hang = inKroon ? 0 : klem((.35 - dir.y) / 1), plat = !inKroon && P.y > -.3 && P.y < 1 && P.z < POT.rand + .4 ? 1 : 0;
    let zij = dir.clone().cross(plat ? UP : uit).normalize().multiplyScalar(z); if (inKroon) { const h1 = h0 + (i - 1) * 1.25 * kant + r() * .7 - .35; zij = V(Math.sin(h1), 0, Math.cos(h1)); } else r();
    const groot = bladGroei(a), jong = 1 - zacht((a - 1.2) / 2.2), rol = 1 - zacht((a - 1) / .8), pl = (inKroon ? 5 + r() * 3.6 : 3.2 + r() * 2.4) * (.1 + .9 * zacht((a - .75) / 1.7)) * op0;
    const pd = inKroon ? zij.clone().multiplyScalar(.5 + r() * .3).add(V(0, 1, 0)).normalize() : zij.clone().multiplyScalar(.85).addScaledVector(dir, .45).addScaledVector(uit, plat ? .1 : .4).add(V(r() * .2, plat ? .6 : .05, 0)).normalize();
    const vlak = V(pd.x, 0, pd.z).normalize(), k5 = r() * .5 - .25, T = vlak.clone().multiplyScalar(inKroon ? .8 : mix(.85, .45, hang)).add(V(k5, inKroon ? -.6 : mix(-.4, -.95, hang) * (plat ? .5 : 1), .18)), nn = UP.clone().multiplyScalar(mix(1, .3, hang)).addScaledVector(uit, mix(.35, 1, hang)).add(V(r() * .6 - .3, 0, .35));
    const spies = inKroon ? UP.clone().addScaledVector(zij, .28) : dir.clone().addScaledVector(pd, .38).add(V(0, .12, 0)); if (rol > 0) T.lerp(spies.clone().normalize(), zacht(rol * 1.3));
    /* de steel buigt eerst omhoog naar het licht en knikt dan bij het blad naar beneden */
    const top0 = P.clone().addScaledVector(pd, pl * .86).add(V(0, pl * (inKroon ? .05 : plat ? .1 : .3), 0)); if (inKroon) top0.addScaledVector(zij, pl * .16); const steelPt = metKnik(boog(P, P.clone().addScaledVector(pd, pl * .5).add(V(0, -pl * (inKroon ? 0 : .08), 0)), top0, 7), T, (.35 + .75 * groot) * mix(1, .3, rol)), E = steelPt[steelPt.length - 1].clone();
    const L = blader * (inKroon ? 5.7 + r() * 1.5 : 5.5 + r() * 1.5 + Math.min(18, i) * .13) * groot, kies = r(), q = bont < .3 ? (kies < .6 ? 3 : 0) : bont > .75 ? (kies < .6 ? 1 : 2) : Math.floor(kies * 4);
    const w = B.blad({ nm: tak.id + '.' + i, steel: steelPt, at: E, T, N: nn, L, W: L * (.8 + r() * .08) * mix(1, .3, zacht(rol)), gew: zw(s) + pl * .02, att: .08, nu: 8, nv: 10, vak: [q % 2 * .5, (q >> 1) * .5, .5], tint: tintje(r, jong * .75), buig: .3 + r() * .7, vouw: .22 + r() * .2, golf: .022, fase: r() * 6, rol });
    const dun = .5 + .5 * groot, st0 = lin('#8fb845'), st1 = lin('#a5c956');
    S.buis(meeschuiven(steelPt, w), t => .125 * (1.55 - .75 * klem(t * 3)) * dun * op0 * (1 + .25 * Math.exp(-Math.pow((t - .9) / .08, 2))), t => meng(meng(st0, st1, t), jongst, jong), 6, t => zw(s) + pl * .02 * t);
    vlies(S, P, spies, .9 + r() * .4, a, zw(s));
    /* luchtwortels: stevige bruine stompjes tegenover het blad, op de meeste knopen één, soms een lange */
    if (!inKroon) { const w3 = zacht((a - 1.1) / 1.8), k = r(), k2 = r(), k3 = r(), lang = k2 < .16 && !plat; if (k < .82 && w3 > .02) { const weg = (plat ? V(0, -.5, 0) : uit.clone().multiplyScalar(-.15)).addScaledVector(zij, -1).addScaledVector(dir, .25).normalize(), le = (lang ? 3 + k3 * 2 : 1.15 + k3 * .9) * w3, m = P.clone().addScaledVector(weg, le * .55), e = m.clone().addScaledVector(weg, le * .35).add(V((k2 - .5) * .5 * le, -le * (lang ? .6 : .22), 0)); if (plat) { e.y = Math.max(e.y, .1); m.y = Math.max(m.y, .1); }
      S.buis(boog(P, m, e, 5), t => (lang ? .1 : .125) * (1.25 - .65 * t) * Math.min(1, w3 * 1.5), t => meng(kurk, bruin, klem(t * 1.6)), 6, () => zw(s)); } }
  }); B.rd = S.rd = false;
}

/* ---------- bladeren uit elkaar houden ----------
   Elk blad is een plat, gebogen schijfje. Raken er twee elkaar, dan zoeken we de kortste weg waarmee ze net los komen, en delen die over allebei.
   Een blad mag een klein stukje schuiven en een beetje draaien op zijn steel, met een maximum, zodat het bij zijn eigen plek blijft.
   Zo gaat het ook met potten, de plank, het raam en planten ernaast. De vorige plek wordt onthouden: tijdens het groeien springt er niks. */
const buigt = t => Math.pow(t, 1.6), LUCHT = .16;
const ROND = [[0, 0]]; for (const [d, n] of [[.5, 6], [.97, 14]]) for (let i = 0; i < n; i++) ROND.push([Math.cos((i + d) / n * 6.2832) * d, Math.sin((i + d) / n * 6.2832) * d]);
function schik(lijst, omg) {
  const oud = omg && omg.wind && omg.wind.plekken, weg = new Map(), B = [], obst = [], planken = omg && omg.planken ? omg.planken : [0], X0 = omg ? -omg.l - 3 : -1e3, X1 = omg ? omg.r + 3 : 1e3;
  /* wie beweegt: een los blad, of bij een samengesteld blad de hele tak */
  for (const o of lijst) {
    let m = weg.get(o.nm); if (!m) { const v = oud && oud.get(o.nm); m = { w: v ? v.w.map(x => x * .985) : [0, 0, 0], q: v ? [v.q[0] * .985, v.q[1] * .985, v.q[2] * .985, v.q[3]] : [0, 0, 0, 1], tak: !!o.vast, max: o.vast ? 3.6 : Math.min(3.4, o.L * .55 + .5) * (1 - .6 * (o.rol || 0)), v: 1, k: v ? Math.min(1, v.k + .004) : 1 }; weg.set(o.nm, m); }
    const T = o.T.clone().normalize(), N = o.N.clone().addScaledVector(T, -o.N.dot(T)).normalize(), X = T.clone().cross(N), { L, W, att } = o, n = ROND.length, p = new Float64Array(n * 3), k = (o.rol || 0) * 5.8 / W, q = (o.buig || .001) / L, f = o.vouw || 0, cup = o.bol || 0; let R = 0;
    for (let i = 0; i < n; i++) { const x = ROND[i][0] * W * .5, t = (.5 + ROND[i][1] * .5 - att) * L; let x1 = x, z = 0; if (k > .001) { x1 = Math.sin(x * k) / k; z += (1 - Math.cos(x * k)) / k; } const y1 = Math.sin(q * t) / q; z -= (1 - Math.cos(q * t)) / q; z += f * Math.abs(x) - cup * (x * x + t * t) / L;
      p[i * 3] = X.x * x1 + T.x * y1 + N.x * z; p[i * 3 + 1] = X.y * x1 + T.y * y1 + N.y * z; p[i * 3 + 2] = X.z * x1 + T.z * y1 + N.z * z; }
    const c0 = [0, 0, 0]; for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) c0[d] += p[i * 3 + d] / n; for (let i = 0; i < n; i++) R = Math.max(R, Math.hypot(p[i * 3] - c0[0], p[i * 3 + 1] - c0[1], p[i * 3 + 2] - c0[2]));
    B.push({ m, s: o.vast ? Math.max(.12, buigt(o.deel)) : 1, at: [o.at.x, o.at.y, o.at.z], p0: p, p: new Float64Array(n * 3), A0: [N.x, N.y, N.z, T.x, T.y, T.z, X.x, X.y, X.z], A: new Float64Array(9), c0, c: [0, 0, 0], R, L, W, att, q, f, cup, rol: o.rol || 0, steel: o.steel && o.L > .8 ? o.steel.map(v => [v.x, v.y, v.z]) : null });
  }
  /* planten ernaast staan stil; hun bladeren en potten zijn obstakels */
  obst.push([0, 0, 0]); for (const b of (omg && omg.buren) || []) { obst.push([b.x, b.y, b.glas ? 1 : 0]); for (const v of b.vlak || []) { const c = [v.c[0] + b.x, v.c[1] + b.y, v.c[2]], p = Float64Array.from(v.p, (x, i) => i % 3 === 0 ? x + b.x : i % 3 === 1 ? x + b.y : x); B.push({ m: null, p, A: v.A, c, R: v.R, L: v.L, W: v.W, rol: v.rol }); } }
  const eigen = B.filter(b => b.m), nP = ROND.length, zet = b => { const { m, p0, p, at, s } = b, [x, y, z, w] = m.q, l = 1 / (Math.hypot(x, y, z, w) || 1), a = x * l, e = y * l, g = z * l, h = w * l, r = m.tak ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1 - 2 * (e * e + g * g), 2 * (a * e - g * h), 2 * (a * g + e * h), 2 * (a * e + g * h), 1 - 2 * (a * a + g * g), 2 * (e * g - a * h), 2 * (a * g - e * h), 2 * (e * g + a * h), 1 - 2 * (a * a + e * e)], ox = at[0] + m.w[0] * s, oy = at[1] + m.w[1] * s, oz = at[2] + m.w[2] * s, dr = (u, i, v, j, o0, o1, o2, K) => { const X = u[i] * K, Y = u[i + 1] * K, Z = u[i + 2] * K; v[j] = o0 + r[0] * X + r[1] * Y + r[2] * Z; v[j + 1] = o1 + r[3] * X + r[4] * Y + r[5] * Z; v[j + 2] = o2 + r[6] * X + r[7] * Y + r[8] * Z; };
    for (let i = 0; i < nP * 3; i += 3) dr(p0, i, p, i, ox, oy, oz, m.k); for (let i = 0; i < 9; i += 3) dr(b.A0, i, b.A, i, 0, 0, 0, 1); dr(b.c0, 0, b.c, 0, ox, oy, oz, m.k); b.v = m.v; };
  const vers = b => { if (b.m && b.v !== b.m.v) zet(b); }, klemW = m => { const l = Math.hypot(...m.w); if (l > m.max) for (let i = 0; i < 3; i++) m.w[i] *= m.max / l; const h = Math.hypot(m.q[0], m.q[1], m.q[2]), g = .3; if (h > g) for (let i = 0; i < 3; i++) m.q[i] *= g / h; m.q[3] = Math.sqrt(1 - m.q[0] ** 2 - m.q[1] ** 2 - m.q[2] ** 2); };
  /* duw blad b over afstand d in richting (x,y,z), aangrijpend in punt P */
  const duw = (b, x, y, z, d, P) => { const m = b.m; if (!m || !d) return; m.v++; if (m.tak) { const e = Math.min(d / b.s, .8); m.w[0] += x * e; m.w[1] += y * e * .5; m.w[2] += z * e; return klemW(m); }
    const rx = P[0] - b.at[0] - m.w[0], ry = P[1] - b.at[1] - m.w[1], rz = P[2] - b.at[2] - m.w[2], tx = ry * z - rz * y, ty = rz * x - rx * z, tz = rx * y - ry * x, I = b.L * b.L * .16, k = (1 - b.rol) * .8 / I, lam = d / (1 + k * (tx * tx + ty * ty + tz * tz)), h = k * lam * .5;
    m.w[0] += x * lam; m.w[1] += y * lam; m.w[2] += z * lam; const [a, e, g, w] = m.q, X = tx * h, Y = ty * h, Z = tz * h; m.q[0] = a + X * w + Y * g - Z * e; m.q[1] = e + Y * w + Z * a - X * g; m.q[2] = g + Z * w + X * e - Y * a; m.q[3] = w - X * a - Y * e - Z * g; const l = Math.hypot(...m.q) * (m.q[3] < 0 ? -1 : 1); for (let i = 0; i < 4; i++) m.q[i] /= l; klemW(m); };
  eigen.forEach(zet);
  const as = new Float64Array(33), Pa = [0, 0, 0], Pb = [0, 0, 0], uit = [0, 0, 0, 0, 0];
  /* langs welke richting zitten ze het minst in elkaar? Is er een richting met lucht ertussen, dan raken ze niet */
  const langs = (a, b, i) => { const x = as[i], y = as[i + 1], z = as[i + 2]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let k = 0; k < a.p.length; k += 3) { const v = a.p[k] * x + a.p[k + 1] * y + a.p[k + 2] * z; if (v < a0) a0 = v; if (v > a1) a1 = v; } for (let k = 0; k < b.p.length; k += 3) { const v = b.p[k] * x + b.p[k + 1] * y + b.p[k + 2] * z; if (v < b0) b0 = v; if (v > b1) b1 = v; } uit[0] = b1 - a0; uit[1] = a1 - b0; uit[2] = a0; uit[3] = a1; uit[4] = b0; uit[5] = b1; return Math.min(uit[0], uit[1]); };
  const punt = (b, x, y, z, grens, P) => { let s = 0; P[0] = P[1] = P[2] = 0; for (let k = 0; k < b.p.length; k += 3) { const v = grens - (b.p[k] * x + b.p[k + 1] * y + b.p[k + 2] * z); if (v > 0) { s += v; P[0] += b.p[k] * v; P[1] += b.p[k + 1] * v; P[2] += b.p[k + 2] * v; } } if (s > 0) { P[0] /= s; P[1] /= s; P[2] /= s; } else { P[0] = b.c[0]; P[1] = b.c[1]; P[2] = b.c[2]; } };
  function paar(q) { const [a, b] = q; vers(a); vers(b); const dx = a.c[0] - b.c[0], dy = a.c[1] - b.c[1], dz = a.c[2] - b.c[2], d = Math.hypot(dx, dy, dz); if (d > a.R + b.R + LUCHT) return 0;
    let n = 0; const erbij = (x, y, z) => { const l = Math.hypot(x, y, z); if (l < .05) return; as[n++] = x / l; as[n++] = y / l; as[n++] = z / l; }, A = a.A, C = b.A; erbij(dx, dy, dz); erbij(A[0], A[1], A[2]); erbij(C[0], C[1], C[2]); const cx = A[1] * C[2] - A[2] * C[1], cy = A[2] * C[0] - A[0] * C[2], cz = A[0] * C[1] - A[1] * C[0]; erbij(cx, cy, cz); erbij(cy * A[2] - cz * A[1], cz * A[0] - cx * A[2], cx * A[1] - cy * A[0]); erbij(cy * C[2] - cz * C[1], cz * C[0] - cx * C[2], cx * C[1] - cy * C[0]); erbij(A[3], A[4], A[5]); erbij(A[6], A[7], A[8]); erbij(C[3], C[4], C[5]); erbij(C[6], C[7], C[8]);
    if (q[2] < n && langs(a, b, q[2]) < -LUCHT) return 0; let best = 1e9, bi = 0, kant = 1, gr = [0, 0]; for (let i = 0; i < n; i += 3) { const v = langs(a, b, i); if (v < -LUCHT) { q[2] = i; return 0; } if (v < best) { best = v; bi = i; kant = uit[0] < uit[1] ? 1 : -1; gr = kant > 0 ? [uit[5], uit[2]] : [-uit[4], -uit[3]]; } }
    const x = as[bi] * kant, y = as[bi + 1] * kant, z = as[bi + 2] * kant, di = best + LUCHT, wa = !a.m ? 0 : !b.m ? 1 : b.R / (a.R + b.R); punt(a, x, y, z, gr[0] + LUCHT, Pa); punt(b, -x, -y, -z, -gr[1] + LUCHT, Pb); if (wa) duw(a, x, y, z, di * wa * .8, Pa); if (wa < 1) duw(b, -x, -y, -z, di * (1 - wa) * .8, Pb); return di; }
  /* potten, glazen, planken en het raam */
  function stil(b) { vers(b); let binnen = 0, buiten = 0; for (let k = 0; k < b.p.length; k += 3) if (b.p[k + 1] < POT.H + .2 && b.p[k + 1] > 8) { const r = Math.hypot(b.p[k], b.p[k + 2]); if (r < 5.4) binnen = 1; if (r > 6.2) buiten = 1; } let mx = 0, vx = 0, vy = 0, vz = 0; for (let k = 0; k < b.p.length; k += 3) { const x = b.p[k], y = b.p[k + 1], z = b.p[k + 2]; let d = 0, X = 0, Y = 0, Z = 0;
      for (const [ox, oy, gl] of obst) { const u = x - ox, h = y - oy, r = Math.hypot(u, z), H = gl ? 9.3 : POT.H + .2, R = (gl ? 3.7 : h < 8.1 ? 4.6 + h * .13 : 6.35) + .2; if (h < 0 || h > H || r > R) continue; const dwars = binnen && buiten && !ox && !oy; if (!gl && r < 5.3 && h > 8.4) { const v = 9.8 - h; if (v > d) { d = v; X = Z = 0; Y = 1; } continue; } const op = H - h, zij = R - r; if (!gl && !dwars && h > 8.6 && r - 5.25 < Math.min(op, zij)) { if (r - 5.25 > d) { d = r - 5.25; X = -u / r; Z = -z / r; Y = 0; } continue; } if (dwars || op < zij * .8) { if (op > d) { d = op; X = Z = 0; Y = 1; } } else if (zij > d) { d = zij; X = u / (r || 1); Z = z / (r || 1); Y = 0; } }
      if (x > X0 && x < X1) for (const t of planken) { const op = t + .25 - y, neer = y - t + 1.95, voor = POT.rand + .3 - z; if (op <= 0 || neer <= 0 || voor <= 0) continue; const v = Math.min(op, neer, voor); if (v > d) { d = v; X = 0; Y = v === op ? 1 : v === neer ? -1 : 0; Z = v === voor ? 1 : 0; } }
      if (-8.6 - z > d) { d = -8.6 - z; X = Y = 0; Z = 1; } if (d > mx) { mx = d; vx = X; vy = Y; vz = Z; Pa[0] = x; Pa[1] = y; Pa[2] = z; } }
    if (mx > .1 && vy > .9 && !b.m.tak) b.m.max = Math.min(4.5, b.m.max + mx * .3); if (mx > .01) duw(b, vx, vy, vz, mx, Pa); return mx; }
  /* een steel mag niet dwars door een ander blad: dan gaat dat blad opzij, over de kortste kant */
  function prik(b, c) { const s = c.steel, w = c.m.w, n = s.length - 1, A = b.A; let vz = 0, v = null; for (let i = 0; i <= n; i++) { const f = Math.pow(i / n, 1.5), x = s[i][0] + w[0] * f - b.at[0] - b.m.w[0], y = s[i][1] + w[1] * f - b.at[1] - b.m.w[1], z = s[i][2] + w[2] * f - b.at[2] - b.m.w[2], X = x * A[6] + y * A[7] + z * A[8], T = x * A[3] + y * A[4] + z * A[5], h = x * A[0] + y * A[1] + z * A[2] + b.q * T * T / 2 - b.f * Math.abs(X) + b.cup * (X * X + T * T) / b.L;
      if (v && h * vz < 0) { const t = vz / (vz - h), px = mix(v[0], X, t) / (b.W * .5), pt = (mix(v[1], T, t) - (.5 - b.att) * b.L) / (b.L * .5), r = Math.hypot(px, pt); if (r < 1) { const top = Math.abs(h) + 1e-3, P = [b.at[0] + b.m.w[0] + X * A[6] + T * A[3], b.at[1] + b.m.w[1] + X * A[7] + T * A[4], b.at[2] + b.m.w[2] + X * A[8] + T * A[5]], zij = (1.04 - r) * b.W * .5; if (i === n && top < zij) { const e = Math.sign(h); duw(b, A[0] * e, A[1] * e, A[2] * e, top + .1, P); } else { const e = r || 1; duw(b, -(px * A[6] + pt * A[3]) / e, -(px * A[7] + pt * A[4]) / e, -(px * A[8] + pt * A[5]) / e, zij * .7, b.c.slice()); } return 1; } } v = [X, T]; vz = h; } return 0; }
  const paren = [], prikken = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if ((!a.m && !b.m) || a.m === b.m) continue; const sp = (a.m ? a.m.max : 0) + (b.m ? b.m.max : 0) + a.L * .4 + b.L * .4; if (Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1], a.c[2] - b.c[2]) < a.R + b.R + sp) paren.push([a, b, 99]); }
  for (const b of eigen) if (!b.m.tak && b.rol < .4) for (const c of eigen) if (c !== b && c.steel && c.rol < .4) { let d = 1e9; for (const s of c.steel) d = Math.min(d, Math.hypot(s[0] - b.c[0], s[1] - b.c[1], s[2] - b.c[2])); if (d < b.R + 3) prikken.push([b, c]); }
  const N = oud ? 26 : 60; for (let k = 0; k < N + 40; k++) { let erg = 0; if (k >= N && (k - N) % 8 === 0) for (const q of paren) if (paar(q) > .12) for (const m of [q[0].m, q[1].m]) if (m && !m.tak) { m.k = Math.max(.7, m.k * .93); m.v++; }
    for (const q of paren) erg = Math.max(erg, paar(q)); if (k % 3 === 0) for (const [b, c] of prikken) { vers(b); if (prik(b, c)) erg = 1; } for (const b of eigen) erg = Math.max(erg, stil(b)); if (erg < .02) break; }
  /* tijdens het groeien glijdt een blad rustig naar zijn nieuwe plek; is het er nog niet, dan vraagt het spel om nog een beeldje */
  let klaar = true; if (oud && !(omg && omg.direct)) for (const [nm, m] of weg) { const v = oud.get(nm); if (!v) continue; const d = m.w.map((x, i) => x - v.w[i]), l = Math.hypot(...d), h = m.q.map((x, i) => x - v.q[i]), g = Math.hypot(...h), f = Math.max(1, l / .09, g / .025); if (f > 1.001) { klaar = false; m.v++; m.w = v.w.map((x, i) => x + d[i] / f); m.q = v.q.map((x, i) => x + h[i] / f); const e = Math.hypot(...m.q); m.q = m.q.map(x => x / e); } }
  eigen.forEach(vers); if (omg && omg.wind) omg.wind.plekken = weg; return { weg, klaar, vlak: eigen.map(({ p, A, c, R, L, W, rol }) => ({ p, A, c, R, L, W, rol })) };
}

/* roodbruine schors van een pilea: vezels en scheurtjes in de lengte, hier en daar een losse schilfer */
function schorsTex() {
  const W = 512, H = 1024, [kc, k] = doek(W), [bc, b] = doek(W); kc.height = bc.height = H; const r = dobbel(818), x0 = W * .06, w = W * .93; k.fillStyle = '#634639'; k.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  const rond = f => { for (const dx of [-w, 0, w]) for (const dy of [-H, 0, H]) { for (const c of [k, b]) { c.save(); c.translate(dx, dy); } f(); for (const c of [k, b]) c.restore(); } };
  const streep = (x, y, l, d, kl, al, gr, ag) => { const s1 = (r() - .5) * 9, s2 = (r() - .5) * 9; rond(() => { for (const [c, q, a] of [[k, kl, al], [b, gr, ag]]) { c.globalAlpha = a; c.strokeStyle = q; c.lineWidth = d; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s1, y + l * .3, x + s2, y + l * .7, x + s1 * .5, y + l); c.stroke(); } }); };
  const px = () => x0 + r() * w, kl = ['#46302a', '#775747', '#8f6f5c', '#54392f', '#a08470', '#68453a'];
  for (let i = 0; i < 60; i++) streep(px(), r() * H, 120 + r() * 260, 14 + r() * 26, kl[Math.floor(r() * 6)], .22, r() < .5 ? '#6a6a6a' : '#989898', .25);
  for (let i = 0; i < 620; i++) { const q = r(); streep(px(), r() * H, 26 + r() * 150, .8 + r() * 3, kl[Math.floor(q * 6)], .3 + r() * .4, q < .5 ? '#585858' : '#b0b0b0', .4); }
  /* schilfers: lichter plaatje met een donkere rand eronder */
  for (let i = 0; i < 46; i++) { const x = px(), y = r() * H, a = 9 + r() * 17, h = 12 + r() * 40, z = Array.from({ length: 9 }, () => .65 + r() * .6), vorm = (c, d) => { c.beginPath(); z.forEach((q, j) => { const g = j / 9 * 6.283; c[j ? 'lineTo' : 'moveTo'](x + Math.cos(g) * a * q, y + d + Math.sin(g) * h * q); }); c.closePath(); c.fill(); }; const t = .25 + r() * .3, lk = r() < .5 ? '#b08a6e' : '#8f6450'; rond(() => { k.globalAlpha = .5; k.fillStyle = '#24140e'; vorm(k, 3.5); b.globalAlpha = .7; b.fillStyle = '#303030'; vorm(b, 3.5); k.globalAlpha = t; k.fillStyle = lk; vorm(k, 0); b.globalAlpha = .75; b.fillStyle = '#c4c4c4'; vorm(b, 0); }); }
  for (let i = 0; i < 95; i++) { const x = px(), y = r() * H, l = 24 + r() * 110; streep(x + 2, y, l, 1.6, '#b98f72', .4, '#d0d0d0', .5); streep(x, y, l, 1.4 + r() * 2.6, '#1d100b', .8, '#101010', .9); }
  /* dwarsrimpels van oude knopen */
  for (let i = 0; i < 15; i++) { const y = r() * H, a = r() * 6.28, o = .5 + r() * .4; rond(() => { for (const [c, q] of [[k, '#2a1811'], [b, '#2c2c2c']]) { c.globalAlpha = o * .55; c.strokeStyle = q; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= 24; x++) c[x ? 'lineTo' : 'moveTo'](x0 + x / 24 * w, y + Math.sin(x / 24 * 6.283 + a) * 5 + Math.sin(x / 24 * 25.13 + a * 3) * 2.5); c.stroke(); } }); }
  k.globalAlpha = b.globalAlpha = 1; k.fillStyle = '#fff'; k.fillRect(0, 0, W * .035, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W * .035, H);
  const uit = [tex(kc, true), tex(bc)]; for (const t of uit) t.wrapT = T3.RepeatWrapping; return { map: uit[0], bumpMap: uit[1], bumpScale: 1.6 };
}
/* ---------- pilea: één houtig stammetje met bladlittekens. De bladeren staan in een spiraal om de stam: bovenin jong en rechtop,
   daaronder steeds verder naar buiten, en de oudste hangen in een boog over de pot heen. Aan de voet komen babyplantjes op ---------- */
const pileaN = g => 4.4 + g * 19, pileaH = i => .5 + .27 * i + .0052 * i * i; // aantal bladeren, en hoe hoog knoop i zit
function pilea(B, S, tak, nr) {
  const r = dobbel(zaad(tak)), q0 = r(), hoek = k => [0, -.75, .8, -1.9, 1.95][k] + (k ? q0 * .3 - .15 : 0), a0 = hoek(nr), ver = nr ? 3.2 : 0, los = tak.kl !== undefined, nk = los ? tak.nk || 0 : nr, x = Math.sin(a0) * ver, z = Math.cos(a0) * ver * .85;
  /* een uitloper duwt zich als klein kopje uit de aarde en groeit dan door tot een eigen plant */
  const maat = (los ? mix(nk ? .94 : 1.04, nr ? .94 : 1.04, zacht((tak.g - tak.kl) / .4)) : nr ? .94 : 1.04) * (tak.u || los ? .15 + .85 * zacht(tak.g / .16) : 1), n = pileaN(tak.g), sx = (r() - .5) * .2 + (nk ? Math.sin(hoek(nk)) * 3.2 : 0) * .075, sz = r() * .1 + (nk ? .08 : 0), dr = r() * 360, kr = r() * 6, houd = 18 + Math.max(0, n - 23) * .55;
  const H = pileaH(n) * maat, stam = h => V(x + sx * h + Math.sin(h * .42 + kr) * .3 * klem(h / 4), POT.aarde - .3 + h, z + sz * h + Math.cos(h * .36 + kr) * .22 * klem(h / 4)), hoogte = i => Math.min(H, pileaH(i) * maat), dik = maat * (.2 + .24 * klem(tak.g * 1.2));
  /* De stam. Onderaan licht en gebarsten hout, naar boven donkerder, en alleen de jonge top is groen met rood.
     Bij elke knoop zit een randje waar ooit een blad zat. */
  const azi = []; { const q = dobbel(zaad(tak)); for (let k = 0; k < 6; k++) q(); for (let i = 0; i < n; i++) { azi.push((dr + i * 137.5 + q() * 22 - 11) * D); for (let k = 0; k < 5; k++) q(); } }
  const Hb = Math.max(.12 * maat, hoogte(Math.max(0, n - 7)) + .12 * maat), straalOp = h => dik * mix(1.1, .66, klem(h / H)), m = Math.max(8, Math.ceil(Hb / .075)); let knoop = 0;
  const bij = h => { while (knoop < n - 1 && hoogte(knoop + 1) <= h) knoop++; while (knoop && hoogte(knoop) > h) knoop--; return knoop; }, hv = (a, b) => { const d = Math.abs(((a - b) % 6.28318 + 9.42478) % 6.28318 - 3.14159); return 3.14159 - Math.abs(3.14159 - d) ; };
  const rib = (h, g) => { const k = bij(h), d0 = (h - hoogte(k)) / maat, d1 = k + 1 < n ? (hoogte(k + 1) - h) / maat : 9, zij = (q, d) => Math.exp(-Math.pow(d / .075, 2)) * (.35 + 1.1 * Math.exp(-Math.pow(hv(g, azi[q]) / .75, 2))); return zij(k, d0) + (k + 1 < n ? zij(k + 1, d1 * .7) : 0); };
  S.bast(Array.from({ length: m + 1 }, (_, i) => stam(Hb * i / m)), (t, g) => { const h = t * Hb; return straalOp(h) * (1 + .15 * rib(h, g) + .035 * Math.sin(g * 5 + h * 1.3) + .03 * Math.sin(g * 9 - h * 2.1 + kr)); }, (t, g) => { const h = t * Hb, jong = klem(1 - (H - h) / (3.4 * maat)), q = mix(1.5, .82, klem(h / Math.max(3, H * .6))) * (1 - .3 * klem(rib(h, g))); return [q * mix(1.02, 1.15, jong), q * mix(1, .8, jong), q * mix(.95, .74, jong)]; }, t => t * Hb / maat, 20);
  /* de jonge top: groen, bij de knopen rood aangelopen */
  const h0 = Math.max(0, Hb - .3 * maat), mt = Math.max(6, Math.ceil((H - h0) / .1)), topgroen = lin('#8c9a55'), toprood = lin('#8f4a38'), hout = lin('#5a382b'); S.buis(Array.from({ length: mt + 1 }, (_, i) => stam(h0 + (H - h0) * i / mt)), t => { const h = h0 + (H - h0) * t, k = bij(h), d = Math.min((h - hoogte(k)) / maat, k + 1 < n ? (hoogte(k + 1) - h) / maat : 9); return straalOp(h) * (.97 + .1 * Math.exp(-Math.pow(d / .08, 2))) * (t > .96 ? .55 : 1); }, t => { const h = h0 + (H - h0) * t, k = bij(h), d = (h - hoogte(k)) / maat; return meng(meng(hout, topgroen, zacht(t * 1.7)), toprood, .55 * Math.exp(-Math.pow(d / .1, 2)) + .15); }, 12);
  for (let i = 0; i < n; i++) {
    const a = n - i, k1 = r(), k2 = r(), k3 = r(), k4 = r(), k5 = r(), k6 = r(), dood = zacht((a - houd - k5 * 2) / 1.8), hk = hoogte(i), Rk = straalOp(hk), hdk = V(Math.sin(azi[i]), 0, Math.cos(azi[i])), Pk = stam(hk), gk = B.hoogGew(Pk);
    /* steunblaadjes: eerst een rood vliesje om de knop, daarna drogen ze bruin in en blijven als rafels aan de stam zitten */
    { const vers = zacht(a / .9), droog = zacht((a - 3) / 3), slijt = zacht((a - 9) / 10), l = maat * vers * mix(mix(.72, .46, droog), .2 + .16 * k4, slijt), d0 = lin('#9a4a3a'), d1 = lin('#b8755a'), b0 = [.62, .55, .52], b1 = [1.5, 1.25, 1.05]; if (a < 5) { S.flard(Pk, hdk, Rk * .98, 1.05, l * 1.05, maat * .05 * droog, meng(d0, lin('#4a2c20'), droog), meng(d1, lin('#8a5c42'), droog), gk, i * 5 + nr * 90, true); } else { S.flard(Pk, hdk, Rk * 1.02, 1.0, l, maat * (.07 + .1 * k3), b0, b1, gk, i * 5 + nr * 90); if (k2 > .35) S.flard(Pk, hdk.clone().applyAxisAngle(UP, 2 + k1 * 2), Rk * 1.03, .55 + k5 * .35, l * (.55 + k6 * .4), maat * (.05 + .1 * k6), b0, b1, gk, i * 5 + 2 + nr * 90); } }
    /* is het blad eraf, dan blijft er een licht ovaal litteken over */
    if (dood > .6) { const q = zacht((dood - .6) / .39) * maat, o = Pk.clone().addScaledVector(hdk, Rk * .93); S.buis([o, o.clone().addScaledVector(hdk, .09 * q), o.clone().addScaledVector(hdk, .13 * q), o.clone().addScaledVector(hdk, .115 * q)], t => q * [.15, .14, .095, .01][Math.round(t * 3)], t => lin(['#4a2e22', '#6b4634', '#c9ab8a', '#a8815f'][Math.round(t * 3)]), 9, () => gk); }
    if (dood >= .99) continue;
    /* elk nieuw blad wordt groter dan het vorige, tot de volle maat; na het openen groeit het nog lang langzaam door */
    const vol = mix(1.8, 5.1, zacht((i + 1.5) / 12)) + Math.min(.5, Math.max(0, i - 13) * .04), groei = .3 * zacht(a / 1.4) + .52 * zacht((a - .4) / 4) + .18 * klem((a - 2) / 8), L = maat * vol * (.88 + k3 * .22) * groei * (1 - dood); if (L < .06) continue;
    const pl = maat * mix(1.9, 10.2, zacht((i + 1.5) / 12)) * (.74 + k2 * .46) * (.12 + .5 * zacht((a - .5) / 4) + .38 * klem((a - 2) / 9)), P = stam(hoogte(i)), az = (dr + i * 137.5 + k1 * 22 - 11) * D, hd = V(Math.sin(az), 0, Math.cos(az));
    /* de stand van de steel: jong staat rechtop, daarna zakt hij langzaam; door het gewicht van het blad loopt hij in een boog */
    const oud = klem(a / 19), el0 = mix(80, -14, Math.pow(oud, .72)) + (k4 - .5) * 16 - dood * 30, zak = mix(8, 38, zacht(a / 9)) * (.75 + k6 * .5), K = 9;
    const loop = e0 => { const p = P.clone().addScaledVector(hd, Rk * .55), pts = [p.clone()]; for (let k = 0; k < K; k++) { const e = (e0 + zak * (.45 - (k + .5) / K)) * D; p.addScaledVector(hd, Math.cos(e) * pl / K); p.y += Math.sin(e) * pl / K; pts.push(p.clone()); } return pts; };
    const op = zacht((a - .4) / 3), T = hd.clone().multiplyScalar(mix(.2, .5, op)).add(V(k4 * .7 - .35, -.9, 0)).normalize();
    /* een steel rust hooguit op de rand van de pot, hij gaat er niet doorheen */
    const blad = pts => { const e = pts[K], q = e.clone().sub(pts[K - 1]).normalize(), zij = V(hd.z, 0, -hd.x); return [e.clone().add(V(hd.x * L * .15, -L * .62, hd.z * L * .15)), e.clone().addScaledVector(T, L * .62), e.clone().addScaledVector(T, L * .3), e.clone().add(V(0, -L * .4, 0)).addScaledVector(zij, L * .4), e.clone().add(V(0, -L * .4, 0)).addScaledVector(zij, -L * .4), e.clone().addScaledVector(q, .2)]; };
    const vrij = pts => pts.concat(blad(pts)).every(p => { const d = Math.hypot(p.x, p.z); return d > 7 || p.y > (d > 4.9 ? POT.H + .35 : POT.aarde + .35); }); let pts = loop(el0); if (!vrij(pts)) { let lo = el0, hi = 82; for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2; vrij(loop(q)) ? hi = q : lo = q; } pts = loop(hi); }
    /* het blad hangt aan het eind van de steel, die in de achterkant zit: het kijkt dus van de plant af, en een beetje naar het licht */
    const E = pts[K].clone(), eind = E.clone().sub(pts[K - 1]).normalize(), N = eind.clone().multiplyScalar(mix(.55, .8, op)).add(V(k5 * .5 - .25, mix(.55, .42, oud) + k6 * .25, mix(.2, .5, op))), jr = 1 - zacht((a - .3) / 2.2), jong = 1 - zacht((a - .8) / 6);
    const gP = B.hoogGew(P), gE = gP + pl * .014, tint = geel(tintje(r, jong * .72), dood), w = B.blad({ nm: tak.id + '.' + i, steel: pts, at: E, T, N, L, W: L * mix(.97, .6, zacht(jr)), rol: .55 * zacht(jr), gew: gE, att: .36, nu: 10, nv: 10, vak: [(i + (k1 > .5 ? 1 : 0)) % 2 * .5, (i >> 1) % 2 * .5, .5], tint, bol: mix(-.12, .2 + k2 * .16, zacht(a / 4)), rand: .028 + k3 * .03, golf: .004, fase: k4 * 6 });
    /* jonge stelen zijn roodbruin, oude lichtgroen; aan de stam wat dikker, en vlak voor het blad een klein verdikt puntje */
    const rood = lin('#a0644a'), licht = lin('#a9c56d'), voet = lin('#93a05a'), kraag = lin('#8a5a42'), dun = maat * (.075 + .035 * klem(pl / 8)) * Math.min(1, groei * 2.2 + .15) * (1 - dood), sp = meeschuiven(pts, w), Nn = N.clone().normalize();
    /* de steel begint in de stam met een brede voet en eindigt net onder het blad, zodat er niets doorheen prikt */
    sp[K].addScaledVector(Nn, -(.022 * L + .035 * maat)); sp[K - 1].addScaledVector(Nn, -.02 * L); sp.splice(1, 0, sp[0].clone().lerp(sp[1], .16), sp[0].clone().lerp(sp[1], .42)); const nS = sp.length - 1, voetR = Math.min(Rk * .62, dun * 2.1);
    S.buis([P.clone().add(V(0, -.05 * maat, 0)), ...sp], t => { const q = t * (nS + 1); return q < .5 ? voetR * .9 : q < 1.5 ? voetR : q < 2.5 ? mix(voetR, dun, .45) : q < 3.5 ? mix(voetR, dun, .82) : q > nS + .5 ? dun * .45 : dun * (q > nS - .5 ? 1.18 : 1); }, t => { const q = t * (nS + 1); return meng(meng(meng(voet, licht, klem((q - 2) / 4)), rood, jong * .8 * (1 - t * .45)), kraag, q < 1.5 ? .7 : q < 2.5 ? .3 : 0); }, 8, t => mix(gP, gE, t));
  }
}

/* ---------- monstera: weinig, grote bladeren; elk nieuw blad komt opgerold op en is groter en meer ingesneden dan het vorige ---------- */
/* De monstera klimt: een echte stam die met elk blad een stukje hoger wordt, bladeren om en om eraan, en luchtwortels die naar de aarde zakken.
   Hoe meer planten in één pot, hoe kleiner de bladeren blijven en hoe minder gaten ze krijgen. */
const monsH = i => i <= 0 ? .5 + i * .3 : .5 + i * 1.3 + i * i * .115;
const monsN = t => uitF(t) ? t.f + .1 + t.g * 7 : 1.5 + t.g * 5.6;
function monstera(B, S, tak, nr, tot) {
  const r = dobbel(zaad(tak)), sp = r() < .5 ? 1 : -1, F = tak.f || 0, ni = uitF(tak) ? tak.ni : 1e9, n = monsN(tak), nO = n + ouder(tak, 0), lm = laatste(tak), rk = rodeTak(B, tak), vv = tak.v || 0, druk = Math.min(3, tot), [ox, oz] = druk > 1 ? [[-2.7, 0], [2.7, .2], [0, 1.9]][nr % 3] : [0, 0], maatBij = [1.12, .84, .7], druk0 = tak.dk || druk, maat = maatBij[druk0 - 1], sch = (r() - .5) * .16 + ox * .035, dr = r() * 40 - 20, kr = r() * 6;
  const rh = i => i <= ni ? monsH(i) : monsH(ni) + (i - ni) * 1.9, smal = .55 + .45 * maat, h0 = F ? (rh(F - 1) + rh(F)) / 2 * smal : 0; // h0 = waar hij is afgeknipt
  const top = Math.max(h0 + .6, rh(n - 1) * smal, lm >= F && (F || (!tak.glas && !vv)) ? (rh(lm) + .5) * smal : 0), stam = h => V(ox + sch * (h - h0) + (Math.sin(h * .45 + kr) - (F ? Math.sin(h0 * .45 + kr) : 0)) * .22, POT.aarde - .5 + h - h0, oz + (h - h0) * .05), dik = h => maat * mix(.78, .46, klem(h / top)) * (.5 + .5 * klem((nO + vv) / 5));
  const st = 24, ring = i => rh(i) * smal, sm = rk ? (ring(rk.m) + ring(rk.m + 1)) / 2 : 1e9; S.buis(Array.from({ length: st + 1 }, (_, i) => stam(h0 + (top - h0) * i / st)), t => dik(h0 + t * (top - h0)) * (1 + .1 * Math.sin((h0 + t * (top - h0)) * 3.1)), (t, k) => { const h = h0 + t * (top - h0); if (h > sm) return ROOD; const oud = klem((nO - 1 - h * n / top) / 6); return meng(meng(lin('#7c9a48'), lin('#8a7a4a'), oud * .9), lin('#6d5a38'), hak(Math.round(h * 2), k) > .6 ? .35 * oud : 0); }, 10);
  /* littekens van de bladeren om de stam */
  for (let i = F || 1; i < Math.min(12 + F, n - 2); i++) { const h = ring(i), q = stam(h); S.rd = h > sm; S.buis([q.clone().add(V(0, -.07, 0)), q, q.clone().add(V(0, .07, 0))], t => dik(h) * (t === .5 ? 1.16 : 1.02), () => lin('#a58f5c'), 10); } S.rd = false;
  if (S.punten && S.omg && S.omg.snij) for (let m = uitF(tak) ? F : 1; m <= F + nodes('monstera', tak) - 2; m++) S.punten.push({ id: tak.id, m, p: stam((ring(m) + ring(m + 1)) / 2) });
  const steelL = [4.6, 6.6, 8.6, 10.4, 12, 13.2, 14.2, 15, 15.6, 16.2, 16.6, 17], bladL = [4.8, 6, 7.8, 9.6, 11.4, 13, 14.4, 15.8, 17, 18, 18.8, 19.4]; let vorige = null;
  for (let i = 0; i < 12 + F; i++) {
    const nieuwB = i >= ni, druk = nieuwB || !tak.dk ? Math.min(3, tot) : tak.dk, maat = maatBij[druk - 1], a = n - i + .8 + ouder(tak, i), j1 = r(), j2 = r(), j3 = r(), j4 = r(), j5 = r(); if (n - i + .8 <= .005 && i > lm) break; B.rd = S.rd = !!rk && i > rk.m; const iv = nieuwB ? Math.min(11, Math.max(ni - 1, Math.min(i, 8))) : Math.min(11, i + vv); const dood = verval(a, 9.4); if (dood >= 1) { r(); r(); continue; } const op0 = zacht(a / .4);
    /* om en om links en rechts, met een draai, zodat ze alle kanten op wijzen maar vooral naar het licht */
    const az = (90 + sp * (i % 2 ? 1 : -1) * (58 + j1 * 34 + (i % 4 > 1 ? 24 : 0)) + dr * .6) * D, hd = V(Math.cos(az), 0, Math.sin(az) * .9 + .1).normalize(), P = stam(Math.min(ring(i), top)), uitS = zacht((a - .7) / 1.6);
    if (vorige) { P.lerp(vorige.P.clone().lerp(vorige.M, .3), 1 - uitS); hd.lerp(vorige.hd, 1 - uitS).normalize(); }
    const open = zacht((a - 1.05) / .85), vol = .1 + .72 * zacht((a - .5) / 1.9) + .18 * klem((a - 1.4) / 5), pl = maat * steelL[iv] * op0 * vol * (.86 + j2 * .28), el = mix(82, 12 + j4 * 26, zacht((a - 1.1) / 4.5)) * D;
    const E = P.clone().addScaledVector(hd, Math.cos(el) * pl).add(V(0, Math.sin(el) * pl - dood * pl * .5, 0)), M = P.clone().addScaledVector(hd, Math.cos(el) * pl * .34).add(V(0, Math.sin(el) * pl * .66 + pl * .05, 0)), gE = B.hoogGew(P) * .5 + B.hoogGew(E) * .6; vorige = { P: P.clone(), M: M.clone(), hd: hd.clone() }; if (i < F) { r(); r(); continue; } // zit nog aan de moederplant
    const L = maat * bladL[iv] * bladGroei(a) * (1 - dood) * (.9 + j3 * .2), rang = iv - (druk - 1) * 1.3 + j5 * 1.1, soort = rang < 1 ? 0 : rang < 2 ? 1 : rang < 3 ? 2 : rang < 4 ? 3 : rang < 5 ? 4 : rang < 6 ? 5 : rang < 7.3 ? 6 : j4 < .5 ? 7 : 8;
    const hv = V(hd.x, 0, hd.z < 0 ? hd.z * .15 : hd.z), T = UP.clone().addScaledVector(hd, .15).lerp(hv.clone().multiplyScalar(.8).add(V(j2 * .3 - .15, -.5 - j5 * .35, .16)), open), N = V(0, .02, 1).lerp(UP.clone().multiplyScalar(.6).addScaledVector(hv, .25).add(V(j2 * .5 - .25, 0, .72)), open);
    const steelPt = metKnik(boog(P, M, E, 9), T, maat * (.5 + .9 * open)), w = steelPt[steelPt.length - 1].clone(); meeschuiven(steelPt, B.blad({ nm: tak.id + '.' + i, steel: steelPt, at: w, T, N, L, W: L * mix(.2, .92 + j1 * .1, open), gew: gE, att: .19, nu: 14, nv: 14, vak: [soort % 3 / 3, Math.floor(soort / 3) / 3, 1 / 3], tint: geel(tintje(r, (1 - zacht((a - 1.3) / 2)) * .9), dood), buig: .45 + j3 * .5, vouw: .07 + j1 * .13, golf: .012 + i * .0022, fase: j1 * 6, rol: 1 - open }));
    S.buis(steelPt, t => maat * op0 * (1 - dood) * mix(.4, .2, t) * (.55 + .05 * Math.min(9, i)) * (.6 + .4 * vol) * (1 + .4 * Math.exp(-Math.pow((t - .9) / .06, 2))) * (1 + .7 * klem(1 - t / .3)), t => meng(lin('#6b9443'), lin('#83ab52'), t * .7 + (1 - vol) * .3), 8, t => mix(B.hoogGew(P), gE, t));
    vlies(S, P, UP.clone().addScaledVector(hd, .35), 2.6 * maat, a, B.hoogGew(P), .3 * maat);
    /* luchtwortel onder het blad: groeit naar beneden tot in de aarde */
    if (i > 1 && j2 < .62 && !tak.glas) { const lw = zacht((a - 2.6) / 2.6); if (lw > .02) { const o = P.clone(), uit = hd.clone().multiplyScalar(-1).add(V(j3 - .5, 0, .9)).normalize(), voet = V(o.x + uit.x * (1.3 + j4), POT.aarde - .3, o.z + uit.z * (1.3 + j4)), m = o.clone().lerp(voet, .45).addScaledVector(uit, 1 + j5), pt = boog(o, m, voet, 10), k = Math.max(2, Math.ceil(lw * 10)); S.buis(pt.slice(0, k + 1), t => maat * .15 * (1.1 - .45 * t * (lw < 1 ? 1 : .5)), t => meng(lin('#9a8350'), lin('#7b5f3c'), t), 5, () => B.hoogGew(P) * .5); } }
  } B.rd = S.rd = false;
}

/* ---------- rozet uit een wortelstok of knol (calathea, alocasia): elk blad komt met een eigen steel uit de grond,
   strak opgerold uit de schede van het vorige blad, en is groter dan het vorige ---------- */
const plekje = (nr, r, d) => { const a = [0, -.95, 1, -2, 2.05][nr] + (nr ? r() * .3 - .15 : r() * 0); return [Math.sin(a) * (nr ? d : 0), Math.cos(a) * (nr ? d : 0) * .8]; };
const telBlad = (c, g) => c.n0 + g * (c.N + .1 - c.n0);
function rozet(B, S, tak, nr, c) {
  const r = dobbel(zaad(tak)), q0 = r(), [x, z] = plekje(nr, () => q0, c.ver), los = tak.kl !== undefined, nk = los ? tak.nk || 0 : nr, [mx, mz] = plekje(nk, () => q0, c.ver), sp = r() < .5 ? 1 : -1, dr = (r() * 50 - 25) * D, n = telBlad(c, tak.g), maat = (los ? mix(nk ? c.klein : 1, nr ? c.klein : 1, zacht((tak.g - tak.kl) / .4)) : nr ? c.klein : 1) * (tak.u || los ? .1 + .9 * zacht(tak.g / .08) : 1), hs = c.stam * (.4 + tak.g) * maat; let vorige = null;
  const stam = t => V(x, POT.aarde - .4 + (hs + .4) * t, z); S.buis([stam(0), stam(.5), stam(1)], t => c.dik * maat * mix(1, .6, t), t => meng(lin(c.voet), lin(c.steel[0]), t), 8);
  const meer = (l, i) => i < l.length ? l[i] : l[l.length - 1] * (1 + .055 * (i - l.length + 1));
  for (let i = 0; i < Math.ceil(telBlad(c, OUD) + 1); i++) {
    const j1 = r(), j2 = r(), j3 = r(), j4 = r(), a = n - i + .8; if (a <= .005) continue; const dood = verval(a, c.N + 1.2); if (dood >= 1) { r(); r(); continue; } const op0 = zacht(a / .4), az = dr + sp * (i * 137.5 + 30 + j1 * 30 - 15) * D + (nk ? Math.atan2(mx, mz) * .35 : 0);
    const hd = V(Math.sin(az), 0, Math.cos(az) * .8 + .1), P = stam(klem((i + .5) / n)).addScaledVector(hd, c.dik * .5 * maat), uitS = zacht((a - .7) / 1.6);
    if (vorige) { P.lerp(vorige.P.clone().lerp(vorige.M, .28), 1 - uitS); hd.lerp(vorige.hd, 1 - uitS).normalize(); }
    const open = zacht((a - 1.05) / .85), vol = .1 + .72 * zacht((a - .5) / 1.9) + .18 * klem((a - 1.4) / 5), pl = maat * meer(c.pl, i) * op0 * vol * (.88 + j2 * .24), el = mix(84, c.el + j4 * 16 - 8, zacht((a - 1.1) / 4.5)) * D;
    const E = P.clone().addScaledVector(hd, Math.cos(el) * pl).add(V(0, Math.sin(el) * pl, 0)), M = P.clone().addScaledVector(hd, Math.cos(el) * pl * .22).add(V(0, Math.sin(el) * pl * .68, 0)), gE = B.hoogGew(P) * .4 + B.hoogGew(E) * .65; vorige = { P: P.clone(), M: M.clone(), hd: hd.clone() };
    const L = maat * meer(c.L, i) * 1.06 * bladGroei(a) * (1 - dood) * (.93 + j3 * .14), [t1, t2] = c.stand(hd, j2, j4), T = UP.clone().addScaledVector(hd, .12).lerp(t1, open), N = V(hd.x * .4, .05, 1).lerp(t2, open);
    const steelPt = metKnik(boog(P, M, E, 10), T, maat * c.knik * (.4 + .6 * open)); meeschuiven(steelPt, B.blad({ nm: tak.id + '.' + i, steel: steelPt, at: steelPt[steelPt.length - 1].clone(), T, N, L, W: L * mix(.2, c.W, open), gew: gE, att: c.att, nu: 12, nv: 16, vak: c.vak(i), tint: geel(tintje(r, (1 - zacht((a - 1.3) / 2.2)) * c.jong), dood), buig: c.buig * (.7 + j3 * .6), vouw: c.vouw, golf: c.golf, fase: j1 * 6, rol: 1 - open }));
    const ringen = c.zebra ? steelPt.flatMap((p, q) => q < steelPt.length - 1 ? [0, 1, 2, 3, 4, 5].map(x => x / 6).map(f => p.clone().lerp(steelPt[q + 1], f)) : [p]) : steelPt, zR = ringen.length - 1, zebra = (t, k) => { const m = Math.round(t * zR), v = .5 + .5 * Math.sin(m * 1.45 + 1.7 * Math.sin(m * .43 + i) + Math.sin(k * 1.57 + m * .3 + i) * .9); return meng(lin(c.steel[0]), lin(c.streep), v > .5 ? .92 : .05); };
    S.buis(ringen, t => maat * op0 * (1 - dood) * (1 + c.dikker * Math.exp(-Math.pow((t - .92) / .06, 2))) * mix(c.st[0], c.st[1], t) * (.6 + .4 * vol) * (1 + c.schede * klem(1 - t / .38)), c.zebra ? zebra : (t, k) => meng(meng(lin(c.steel[0]), lin(c.steel[1]), t), lin(c.streep), c.vlek * (hak(i * 9 + Math.round(t * 10), k) > .55 ? 1 : 0) * (1 - t * .6)), 8, t => mix(B.hoogGew(P), gE, t));
    vlies(S, P, UP.clone().addScaledVector(hd, .3), c.vlies * maat, a, B.hoogGew(P), .22 * maat);
  }
}
/* calathea zebrina: dichte pol, lange stelen en langwerpige bladeren die wat overhangen */
const CALA = { knik: 1.1, dikker: .35, N: 8, n0: 1.4, ver: 3.5, klein: .84, stam: .5, dik: .55, voet: '#8a7350', steel: ['#7f9a4a', '#9dbb62'], streep: '#6d8740', vlek: .4, st: [.2, .14], schede: 1.1, vlies: 2, pl: [3.8, 5.6, 7.6, 9.6, 11.6, 13.2, 14.6, 15.6], L: [6.3, 7.8, 9.4, 11, 12.2, 13.2, 14, 14.4], W: .47, att: .01, el: 60, jong: .55, buig: 1.0, vouw: .16, golf: .03, vak: i => [i % 2 * .5, 0, .5],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.95).add(V(a * .3 - .15, .12 - b * .4, .1)), UP.clone().addScaledVector(hd, .1).add(V(b * .4 - .2, 0, .95))] };
/* alocasia polly: een paar stevige stelen recht uit de knol, het blad hangt eraan met de punt naar beneden */
const ALO = { knik: 1.3, dikker: .12, N: 6, n0: 1.3, ver: 3.3, klein: .8, stam: 1.8, dik: .95, voet: '#7a5b3c', steel: ['#8fa35c', '#a9bd78'], streep: '#7d6a4c', vlek: .45, st: [.32, .17], schede: 1, vlies: 2.6, pl: [6, 8.6, 11.8, 15, 17.8, 20.2], L: [6.6, 8.2, 10.4, 12.4, 14, 15.2], W: .66, att: .235, el: 62, jong: .5, buig: .5, vouw: .13, golf: .02, vak: () => [0, 0, 1],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.62).add(V(a * .24 - .12, -.8, .16)), UP.clone().multiplyScalar(.5).addScaledVector(hd, .5).add(V(b * .3 - .15, 0, .72))] };
const calathea = (B, S, t, nr) => rozet(B, S, t, nr, CALA), alocasia = (B, S, t, nr) => rozet(B, S, t, nr, ALO);

/* ---------- alocasia zebrina 'reticulata': lang smal pijlblad met een donker netpatroon op lichtgroen, aan een zebra-gestreepte steel ---------- */
const RETV = { grond: ['#86b844', '#5c9434'], donker: .6, W: .68, el: 58, neer: .85 };
const retVorm = c => { c.beginPath(); c.moveTo(0, .335); for (const s of [1, -1]) { const p = [[.05, .24, .11, .1, .19, .025], [.25, -.015, .36, .0, .385, .07], [.41, .15, .385, .24, .375, .33], [.36, .43, .3, .56, .245, .67], [.18, .8, .075, .93, 0, 1]]; if (s > 0) for (const q of p) c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]); else { let e = [0, 1]; for (let i = 4; i >= 0; i--) { const q = p[i], b = i ? p[i - 1].slice(4) : [0, .335]; c.bezierCurveTo(-q[2], q[3], -q[0], q[1], -b[0], b[1]); } } } };
const retTex = () => bladTex([0, 1, 2, 3].map(q => { const dk = RETV.donker * [1, .8, 1.15, .62][q]; return { vorm: retVorm,
  kleur(c, r) { verloop(c, RETV.grond[0], RETV.grond[1], .45); vlekken(c, r, 80, '#cfe68a', .22, .05); vlekken(c, r, 70, '#5b9336', .25, .05);
    const kl = ['#1f4a22', '#28582a', '#183d1d', '#32662f'], baan = (x0, y0, x1, y1, br) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let j = 0; j < 30 * dk; j++) { const h = (r() + r() - 1) * br, a = r() * .55 * Math.abs(h) / br, e = Math.min(1, a + .25 + r() * .7), k = (r() - .5) * .02; lijn(c, [mix(x0, x1, a) + nx * h, mix(y0, y1, a) + ny * h, mix(x0, x1, (a + e) / 2) + nx * (h + k), mix(y0, y1, (a + e) / 2) + ny * (h + k), mix(x0, x1, e) + nx * h * 1.1, mix(y0, y1, e) + ny * h * 1.1], .002 + r() * .0052 * (1 - Math.abs(h) / br), kl[Math.floor(r() * 4)], .45 + r() * .4); } };
    for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) { const y = .27 + i * .06 + r() * .03, e = .26 + r() * .18; baan(0, y, s * e, y + e * (.62 - i * .012), .014 + r() * .02); }
      /* dunne losse tijgerstreepjes tussen de nerven */
      for (let i = 0; i < 190 * dk; i++) { const y = .2 + r() * .7, x = .015 + r() * .33, l = .02 + r() * .08, h = .55 + (r() - .5) * .9; lijn(c, [s * x, y + x * .55, s * (x + l * .5), y + x * .55 + l * h * .6 + (r() - .5) * .02, s * (x + l), y + x * .55 + l * h], .0018 + r() * .0055, kl[i % 4], .4 + r() * .45); }
      baan(0, .33, s * .27, .03, .03); for (let i = 0; i < 9; i++) { const t = .06 + i * .11, x = s * .27 * t, y = .33 - .3 * t, e = .1 + r() * .16; baan(x, y, x + s * e, y + e * (.75 - t * .75), .012 + r() * .012); baan(x, y, x + s * .015, y - .07 - r() * .05, .012); } for (let i = 0; i < 70 * dk; i++) { const x = .08 + r() * .3, y = .03 + r() * .34, l = .02 + r() * .06; lijn(c, [s * x, y, s * (x + l * .5), y + l * .3, s * (x + l), y + l * .55], .002 + r() * .005, kl[i % 4], .45 + r() * .4); } }
    c.globalAlpha = .55; c.strokeStyle = '#d5e79a'; c.lineWidth = .009; retVorm(c); c.stroke(); c.globalAlpha = 1; },
  nerf(c, b) { const L = (p, w) => b ? lijn(c, p, w * 1.6, '#383838', .85) : (lijn(c, p, w * 1.9, '#1d4720', .8), lijn(c, p, w * .5, '#5f8f3e', .75)); L([0, .33, 0, .6, .004, .985], .017); for (const s of [-1, 1]) { L([0, .33, s * .1, .2, s * .25, .045], .011); for (let i = 0; i < 8; i++) { const y = .33 + i * .075; L([0, y, s * .17, y + .075, s * .4, y + .24 - i * .008], .0055 - i * .0003); } } } }; }), 2, 1024);
const RET = { ...ALO, knik: 1.5, N: 6, n0: 1.3, stam: 1.4, dik: .8, voet: '#6d5a3c', zebra: true, steel: ['#c4c98f', '#b9c587'], streep: '#33301f', vlek: 0, st: [.23, .12], pl: [6.8, 9.8, 13.4, 16.8, 19.8, 21.6], L: [6.4, 8.4, 11, 13.6, 15.8, 17.4], W: RETV.W, att: .335, el: RETV.el, buig: .6, vouw: .1, golf: .045, jong: .45, vak: i => [i % 2 * .5, (i >> 1) % 2 * .5, .5],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.85).add(V(a * .3 - .15, -RETV.neer - b * .25, .12)), UP.clone().multiplyScalar(.6).addScaledVector(hd, .45).add(V(b * .3 - .15, 0, .6))] };
const retic = (B, S, t, nr) => rozet(B, S, t, nr, RET);

/* ---------- coleus 'wizard rose': vierkante stengel, bladeren in kruisende paren, en uit de oksels groeien zijtakken ---------- */
const COLV = { hart: ['#dc5a90', '#ea86ad', '#c43d77'], cr: ['#f8f3da', '#f3eec6'], rand: ['#4f9140', '#3f7f38'], f: [.36, .62], tus: 1.8, tak: .85 };
const colB = y => .455 * Math.pow(Math.sin(Math.PI * Math.pow(klem(y, .001, .999), .78)), .82) * (1 - .12 * y), colRand = y => { const f = (y * 15) % 1; return colB(y) * (1 - .1 * Math.pow(1 - f, 1.5) * klem((1 - y) * 8) * klem(y * 8)); };
const colVorm = c => { c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 150; i++) c.lineTo(colRand(i / 150), i / 150); for (let i = 150; i >= 0; i--) c.lineTo(-colRand(i / 150), i / 150); };
const colTex = () => bladTex([0, 1, 2, 3].map(q => { const g = [0, .06, -.08, .12][q], v = [q % 2, .4, .9][q % 3];
  /* strepen langs de zijnerven die elk ergens anders ophouden: zo krijgt het hart zijn rafelige, geveerde rand */
  const veeg = (c, r, n, f0, f1, kl, w) => { for (let i = 0; i < n; i++) { const s = r() < .5 ? -1 : 1, y0 = r() * .86, e = mix(f0, f1, r()) * (1 - Math.pow(y0, 3) * .35) + (Math.sin(y0 * 47 + s + g * 60) * .035 + Math.sin(y0 * 19 + s * 2 + g * 90) * .05), X = colB(Math.min(.98, y0 + .16)) * e; lijn(c, [0, y0, s * X * .5, y0 + X * .28, s * X, y0 + X * .72], w * (.5 + r()), kl[Math.floor(r() * kl.length)], .55 + r() * .4); } };
  return { vorm: colVorm, kleur(c, r) { verloop(c, COLV.rand[1], COLV.rand[0], .45); vlekken(c, r, 90, '#b4d15a', .22, .04); vlekken(c, r, 60, '#3b7426', .2, .04); c.globalAlpha = .8; c.strokeStyle = '#a9c94c'; c.lineWidth = .022; colVorm(c); c.stroke(); c.globalAlpha = 1;
    veeg(c, r, 1100, COLV.f[1] - .1 + g, COLV.f[1] + .1 + g, COLV.cr, .012); veeg(c, r, 1100, COLV.f[0] - .12 + g, COLV.f[0] + .1 + g, COLV.hart, .012); veeg(c, r, 160, .1, .3, [COLV.hart[1]], .014); veeg(c, r, 90, .05, .22, COLV.cr, .01); },
  nerf(c, b) { lijn(c, [0, 0, 0, .5, .004, .97], b ? .028 : .013, b ? '#333' : COLV.hart[2], .9); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = .02 + i * .1, X = colB(Math.min(.97, y + .16)); lijn(c, [0, y, s * X * .5, y + X * .26, s * X * .95, y + X * .7], b ? .016 : .006, b ? '#444' : COLV.hart[2], b ? .8 : .45); }
    if (b) { const r = dobbel(40 + q); for (let i = 0; i < 260; i++) { const x = (r() - .5) * .9, y = r(), l = .02 + r() * .03; lijn(c, [x, y, x + (r() - .5) * l, y + l * .5, x + (r() - .5) * l * 2, y + l], .006, r() < .5 ? '#5a5a5a' : '#b0b0b0', .35); } } } }; }), 2, 640);
const colN = g => 1.9 + g * 9, colM = t => uitF(t) ? t.f + .9 + t.g * 10 : colN(t.g);
function colTak(B, S, r, nm, voet, h0, n, sch, opts) { const tak0 = opts.tak || {}, F = tak0.f || 0;
  /* de jongste paren zitten nog dicht op elkaar in de top; het stengelstuk eronder strekt zich later */
  const lft = i => n - i + (opts.zij ? 0 : ouder(tak0, i)), rk = opts.zij ? null : rodeTak(B, tak0), lid = i => (COLV.tus * .9 + i * .05) * (.1 + .9 * zacht(lft(i) / 6)) * zacht(lft(i) / .9), hg = [opts.zij ? .4 : 1.3]; for (let i = 0; i < n + 1; i++) hg.push(hg[i] + Math.max(0, lid(i))); const hoog = i => hg[klem(Math.round(i), 0, hg.length - 1)] * sch * (opts.zij ? .78 : 1), hb = F ? hoog(F - 1) + .35 * sch : 0, H = Math.max(hb + .25, hoog(hg.length - 1)), kr = r() * 6, sx = (r() - .5) * .12 + (opts.lx || 0), sz = r() * .06 + (opts.lz || 0), uit = opts.uit, gB = B.hoogGew(voet);
  /* een zijtak gaat eerst schuin naar buiten en buigt dan omhoog naar het licht */
  const op = hh => { const h = hh - hb, p = voet.clone(); if (uit) { const b = 2.6 * sch * (1 - Math.exp(-h / 2.6)); p.addScaledVector(uit, b * 1.25 + h * .16); p.y += h * .86 - b * .32; } else p.y += h; p.x += sx * h + Math.sin(h * .3 + kr) * .22 * klem(h / 4); p.z += sz * h; return p; };
  const M = Math.max(4, Math.ceil(H / .8)), groen = lin('#b3c477'), roze = lin('#b78478'); const sm = rk ? hoog(rk.m) + .35 * sch : 1e9; S.buis(Array.from({ length: M + 1 }, (_, i) => op(hb + (H - hb) * i / M)), q => (t => sch * (opts.zij ? .17 : .3) * mix(1.1, .55, t) * (.55 + .45 * klem(lft(0) / 6)))((hb + (H - hb) * q) / H), (q, k) => (t => H * t > sm ? ROOD : meng(meng(lin('#9c8f63'), groen, klem(t * 2.2 + (opts.zij ? .5 : 0))), roze, k % 2 ? .28 : .05))((hb + (H - hb) * q) / H), 4, t => B.hoogGew(op(hb + (H - hb) * t)) * .8);
  if (!opts.zij && S.punten && S.omg && S.omg.snij) for (let m = F || 1; m <= Math.floor(n) - 2; m++) S.punten.push({ id: tak0.id, m, p: op(hoog(m) + .35 * sch) });
  for (let i = 0; i < n; i++) { if (i < F) { for (let q = 0; q < 13; q++) r(); continue; } const a = lft(i), P = op(Math.min(H, hoog(i))), az0 = h0 + i * 90 * D + r() * .25; if (!opts.zij) B.rd = S.rd = !!rk && i > rk.m;
    for (const s of [0, 1]) { const j1 = r(), j2 = r(), j3 = r(), j4 = r(), dood = opts.zij ? 0 : zacht((a - 11.5 - j4 * 2) / 1.6); if (dood >= .99) { r(); r(); continue; }
      const az = az0 + s * Math.PI + j1 * .3 - .15, hd = V(Math.sin(az), 0, Math.cos(az)), groei = .2 * zacht(a / .9) + .55 * zacht((a - .3) / 2.4) + .25 * klem((a - 1.5) / 4), L = sch * mix(4, 7.8, zacht((i + 1 + Math.min(4, tak0.v || 0)) / 4)) * (opts.zij ? .92 : 1) * (.88 + j2 * .24) * groei * (1 - dood); if (L < .12) { r(); r(); continue; }
      const rn = F && tak0.glas ? 0 : 1 - zacht((P.y - POT.aarde - 1.2) / 3.4), open = zacht((a - .3) / 2.6), el = mix(82, 26 - j3 * 22 + rn * 26, zacht((a - .3) / 3.6)) * D, pl = L * .3 * mix(.4, 1.15, open), d = hd.clone().multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)), E = P.clone().addScaledVector(d, pl), zak = mix(.95, mix(-.55 - j4 * .5, .12, rn), zacht((a - .2) / 4.5)), T = hd.clone().add(V(j2 * .2 - .1, zak, .08)).normalize(), N = UP.clone().addScaledVector(hd, zak * -1 + .12).add(V(j4 * .3 - .15, 0, .62));
      const pts = metKnik(boog(P, P.clone().addScaledVector(d, pl * .5).add(V(0, .06 * pl, 0)), E, 6), T, pl * .16 + .05), gE = B.hoogGew(P) * .8 + pl * .02, w = B.blad({ nm: nm + '.' + i + (s ? 'a' : 'b'), steel: pts, at: pts[pts.length - 1].clone(), T, N, L, W: L * mix(.4, .8, open), gew: gE, att: .005, nu: 10, nv: 14, vak: [(i + s) % 2 * .5, (i + (j1 > .5 ? 1 : 0)) % 2 * .5, .5], tint: geel(meng(tintje(r, 0), [1.18, 1.3, 1.05], (1 - zacht(a / 3.5)) * .7), dood), buig: .35 + j3 * .55, vouw: mix(.7, .13, open), golf: .035, rand: .012, fase: j1 * 6 });
      S.buis(meeschuiven(pts, w), t => sch * (opts.zij ? .055 : .075) * (1.3 - .4 * t) * Math.min(1, groei * 1.8 + .1), t => meng(groen, roze, .3 * t), 6, t => mix(gB, gE, t));
    }
  }
  if (!opts.zij) B.rd = S.rd = false;
  /* bloei: een dunne aar met kransjes van kleine blauwpaarse bloempjes boven het blad */
  if (opts.bloei > .03 && !S.droog) { const o = op(H), l = (opts.zij ? 5 : 8) * opts.bloei, g = B.hoogGew(o), e = o.clone().add(V(sx * l + .3, l, .4)); S.buis(boog(o, o.clone().lerp(e, .5).add(V(.1, 0, 0)), e, 8), t => mix(.09, .035, t), () => lin('#9aa86a'), 5, t => g + t * .12); const K = Math.round(l * 1.5); for (let k = 0; k < K; k++) { const t = .15 + .85 * k / K, c = o.clone().lerp(e, t), q = mix(1, .35, t) * opts.bloei; for (let m = 0; m < 5; m++) { const h = m * 1.257 + k * .6, u = V(Math.sin(h), .25, Math.cos(h)), e1 = c.clone().addScaledVector(u, .55 * q); S.buis([c, c.clone().addScaledVector(u, .25 * q), e1.clone().add(V(0, -.05, 0)), e1.addScaledVector(u, .15 * q)], x => q * [.05, .09, .15, .05][Math.round(x * 3)], x => meng(lin('#8d86b8'), lin(x > .6 ? '#7a6fd0' : '#c7c3ea'), klem(x * 1.5)), 5, () => g + t * .12); } } }
  return { op, hoog, H };
}
const colPlek = (nr, tot) => tot > 1 ? [[-2.5, .4], [2.5, .2], [.1, -2]][nr % 3] : [0, 0];
function coleus(B, S, tak, nr, tot) {
  const r = dobbel(zaad(tak)), druk = tak.dk || Math.min(3, tot), F = tak.f || 0, [x, z] = colPlek(nr, tot), n = colM(tak), sch = [1.05, .92, .84][druk - 1], h0 = r() * 3.1, voet = V(x, POT.aarde - .3, z), q = tak.glas || hak(tak.id, 71) > .75 ? 0 : zacht((tak.g - 1.02) / .14);
  const st = colTak(B, S, r, tak.id + '.s', voet, h0, n, sch, { lx: x * .035, lz: 0, bloei: q, tak });
  for (let i = F; i < F + 5; i++) for (const s of [0, 1]) { const r2 = dobbel(zaad(tak) * 13 + i * 2 + s), nb = i >= n ? 0 : Math.min(4.2, ((i < 5 ? n + ouder(tak, i) - i : n - Math.max(i, tak.ni)) - 2.4 - r2() * 1.2) * .85 * COLV.tak); if (nb <= .15 || (druk > 1 && (i + s) % 2)) continue; const az = h0 + i * 90 * D + s * Math.PI + r2() * .5 - .25, hd = V(Math.sin(az), 0, Math.cos(az)), P = st.op(st.hoog(i)), rk = rodeTak(B, tak); B.rd = S.rd = !!rk && i > rk.m; colTak(B, S, r2, tak.id + '.' + i + 'z' + s, P, az + 1.57, nb, sch * mix(.6, .92, klem(nb / 3)), { zij: 1, uit: hd, bloei: q * klem((nb - 3) / 1) }); B.rd = S.rd = false; }
}

/* ---------- hoya carnosa 'flamingo dream': wasachtige dikke bladeren in paren aan dunne ranken; elke rank stuurt eerst een kale roodbruine spriet vooruit ---------- */
const HOYV = { groen: [.62, .5, .7, .42], roze: [.45, .85, .25, 1], rest: .55 };
const hoyB = y => .47 * Math.pow(Math.sin(Math.PI * Math.pow(klem(y, .001, .999), .92)), .72) * (1 - .1 * Math.pow(y, 4));
const hoyVorm = c => { c.beginPath(); c.moveTo(0, 0); for (const s of [1, -1]) for (let i = 0; i <= 60; i++) { const y = s > 0 ? i / 60 : 1 - i / 60; c.lineTo(s * hoyB(y), y * .985); } };
const hoyTex = () => bladTex([0, 1, 2, 3].map(q => { const G = HOYV.groen[q], z = HOYV.roze[q]; return { vorm: hoyVorm,
  kleur(c, r) { const cr = new T3.Color('#f8f4d8').lerp(new T3.Color('#ef9fb0'), z), cr2 = new T3.Color('#f0edc6').lerp(new T3.Color('#e17f97'), z); verloop(c, '#' + cr.getHexString(), '#' + cr2.getHexString(), .5); vlekken(c, r, 40, '#fbf4dc', .25, .06);
    /* groene kern: lange vlammen van steel naar punt, met lichtere tussentinten langs de rand */
    const a1 = r() * 6, a2 = r() * 6, br = (y, s) => hoyB(y) * klem(G + .09 * Math.sin(y * 9 + a1 + s) + .06 * Math.sin(y * 21 + a2 * s), .1, .95);
    for (const [k, kl, al] of [[1.1, ['#a9c07c', '#bccb90'], .5], [1, ['#6f9a50', '#5f8c45'], .75], [.92, ['#3c7332', '#336829', '#467d3a'], .9]]) for (let i = 0; i < 520; i++) { const s = r() < .5 ? -1 : 1, y = r() * .97, x = r(), l = .05 + r() * .13, X = t => s * x * br(klem(t, .01, .99), s) * k; lijn(c, [X(y), y, X(y + l / 2), y + l / 2, X(y + l), Math.min(.985, y + l)], .008 + r() * .012, kl[Math.floor(r() * kl.length)], al * (.6 + r() * .4)); }
    /* zilveren spikkels */
    for (let i = 0; i < 46; i++) { const y = .08 + r() * .84, x = (r() * 2 - 1) * hoyB(y) * .85; c.globalAlpha = .16 + r() * .22; c.fillStyle = '#c9d6bd'; c.beginPath(); c.ellipse(x, y, .003 + r() * .006, .004 + r() * .012, r() * 2, 0, 7); c.fill(); } c.globalAlpha = 1; },
  nerf(c, b) { lijn(c, [0, 0, .002, .5, 0, .97], b ? .022 : .009, b ? '#555' : '#8fae6c', b ? .8 : .45); if (b) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) lijn(c, [0, .1 + i * .13, s * .2, .16 + i * .13, s * .4, .26 + i * .13], .01, '#767676', .35); } }; }), 2, 640);
/* ---------- hoya callistophylla 'black cat': brede, harde bladeren met een spitse punt; de bijna zwarte nerven komen langs de rand in bogen samen en lopen uit als inkt ---------- */
const calB = y => { y = klem(y, .001, .999); return .47 * Math.pow(Math.sin(Math.PI * Math.pow(y, .95)), .92) * (y > .76 ? 1 - .38 * Math.pow((y - .76) / .24, 1.2) : 1); };
const calVorm = c => { c.beginPath(); c.moveTo(0, 0); for (const s of [1, -1]) for (let i = 0; i <= 70; i++) { const y = s > 0 ? i / 70 : 1 - i / 70; c.lineTo(s * calB(y) * (1 + .012 * Math.sin(y * 34 + s)), y * .99); } };
const CAL = { groen: ['#5f9433', '#437a2c'], midden: '#2c5a26', inkt: '#0d2016', breed: 1.45, vlek: 2.4 };
const calTex = () => bladTex([0, 1, 2, 3].map(q => { const v = CAL, r0 = dobbel(410 + q), nerven = []; for (const s of [-1, 1]) { let y = .07 + r0() * .05; while (y < .82) { const st = .105 + r0() * .075, b = calB(y + .05); nerven.push({ s, y, x: b * (.7 + r0() * .16), op: .055 + r0() * .05 + y * .03, st, bol: (r0() - .35) * .045, dik: .75 + r0() * .55 }); y += st; } }
  const paden = nerven.map((n, i) => { const v2 = nerven[i + 1] && nerven[i + 1].s === n.s ? nerven[i + 1] : null, e = [n.s * n.x, n.y + n.op]; const y2 = v2 ? v2.y + v2.op * .8 : Math.min(.95, n.y + .14), x2 = v2 ? v2.x * .93 : calB(y2) * .45; return [[0, n.y, n.s * n.x * .55, n.y + n.op * .25 + n.bol, ...e], [...e, n.s * Math.min(calB((e[1] + y2) / 2) * .93, n.x * 1.14), (e[1] + y2) / 2, n.s * x2, y2]]; });
  return { vorm: calVorm,
  kleur(c, r) { verloop(c, v.groen[0], v.groen[1], .5); vlekken(c, r, 90, v.midden, .3, .07); vlekken(c, r, 60, v.groen[0], .3, .05);
    /* elk vlak tussen twee nerven wordt naar de nerf toe donkerder */
    const nerf = (p, w, a, kl) => lijn(c, p, w, kl, a); for (const [a] of paden) for (const [w, al] of [[.06, .16], [.04, .2]]) nerf(a, w * v.breed, al, v.midden); for (const w of [.1, .06]) nerf([0, 0, .002, .5, 0, .97], w * v.breed, .2, v.midden);
    /* inkt: een vlek begint op een nerf of aan de rand en loopt rafelig het groene vlak in */
    const spat = (x, y, g) => { const n = 5 + Math.floor(r() * 4); c.fillStyle = v.inkt; let px = x, py = y; for (let k = 0; k < n; k++) { const R = g * (.35 + r() * .5); c.globalAlpha = .62 + r() * .3; c.beginPath(); for (let i = 0; i <= 14; i++) { const h = i / 14 * 6.28, d = R * (.6 + r() * .65); c[i ? 'lineTo' : 'moveTo'](px + Math.cos(h) * d, py + Math.sin(h) * d * .8); } c.closePath(); c.fill(); px += (r() - .5) * g * 1.5; py += (r() - .5) * g * 1.3; } for (let i = 0; i < 9; i++) { c.globalAlpha = .4 + r() * .4; c.beginPath(); c.ellipse(x + (r() - .5) * g * 4.5, y + (r() - .5) * g * 3.6, g * (.05 + r() * .14), g * (.05 + r() * .1), r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; };
    for (let i = 0; i < 9 * v.vlek; i++) { const n = nerven[Math.floor(r() * nerven.length)], f = r() < .55 ? .8 + r() * .35 : .1 + r() * .7; spat(n.s * n.x * f, n.y + n.op * f * f + (r() - .5) * .03, .013 + r() * r() * .034); }
    if (v.vlek > .6) { const y0 = [.3, .74, .5, .16][q], z = q % 2 ? 1 : -1; for (let i = 0; i < 5 * v.vlek; i++) { const y = klem(y0 + (r() - .5) * .3, .06, .92); spat(z * calB(y) * (.55 + r() * .42), y, .026 + r() * .024); } }
    /* de nerven zelf, met een uitgelopen rand */
    paden.forEach((p, i) => p.forEach((a, k) => { for (const [w, al] of [[.034, .2], [.021, .38], [.0105, .85]]) nerf(a, w * v.breed * nerven[i].dik * (k ? .62 : 1), al * (k ? .75 : 1), v.inkt); })); for (const [w, al] of [[.044, .22], [.03, .4], [.017, .92]]) nerf([0, .0, .002, .5, 0, .97], w * v.breed, al, v.inkt);
    /* korte zijtakjes die in het groene vlak doodlopen */
    for (const n of nerven) for (let i = 0; i < 4; i++) { const f = .2 + r() * .65, x = n.s * n.x * f, y = n.y + n.op * f * f, d = r() < .5 ? -1 : 1, l = .025 + r() * .035; nerf([x, y, x + n.s * .012, y + d * l * .5, x + n.s * (r() * .03), y + d * l], .0065 * v.breed, .6, v.inkt); }
    c.globalAlpha = .8; c.strokeStyle = v.inkt; c.lineWidth = .013 * v.breed; calVorm(c); c.stroke(); c.globalAlpha = 1;
    /* hier en daar een zilveren spikkel */
    for (let i = 0; i < 26; i++) { const y = .08 + r() * .84, x = (r() * 2 - 1) * calB(y) * .85; c.globalAlpha = .12 + r() * .2; c.fillStyle = '#d5e2c4'; c.beginPath(); c.ellipse(x, y, .002 + r() * .004, .003 + r() * .006, r() * 2, 0, 7); c.fill(); } c.globalAlpha = 1; },
  nerf(c, b) { if (!b) return; lijn(c, [0, 0, .002, .5, 0, .97], .024, '#3a3a3a', .9); for (const p of paden) for (const a of p) lijn(c, a, .014, '#4c4c4c', .7); vlekken(c, dobbel(95 + q), 50, '#b8b8b8', .22, .06); } }; }), 2, 768);
/* per hoya: a en b = nodes per groei (gewone rank, stek), kort en lang = afstand tussen de nodes in cm, L = bladlengte, W = breedte t.o.v. lengte */
const HOY = {
  hoya: { a: 7.6, b: 8.7, kort: [1.1, .7], lang: [3, 1.7], L: [5, 6.7], W: [.34, .56, .06], steel: .85, dik: .19, jong: [1.22, .5, .62], jongW: 3.8, kern: ['#8f7a58', '#8ea763', '#8d4a45'], bloem: { om: 2, n: 20, R: 1.95, r: .82, steel: '#d98a9c', k: null } },
  calli: { a: 4.8, b: 5.5, kort: [1.3, .7], lang: [5.2, 2.2], L: [7.8, 10.4], W: [.3, .56, .05], steel: 1.5, dik: .22, jong: [1.32, .95, .62], oud: [.7, .8, .74], jongW: 3, kern: ['#8b7550', '#8d9a55', '#86653f'], bloem: { om: 1, n: 30, R: 2.2, r: .92, steel: '#a8543f', k: [['#f3dc92', '#bd5a4c', '#7d162f'], ['#d9896a', '#fdf6e6', '#fffdf4'], ['#c25a3c', '#eaa777', '#fff4dc']] } } };
const hoyN = (g, h = HOY.hoya) => 1.7 + g * h.a, hoyM = (t, h = HOY.hoya) => uitF(t) ? t.f + .6 + t.g * h.b : hoyN(t.g, h), hoyG2 = (g, t) => (g - .24 - ((t && t.k2) || 0)) * .92, hoyRank = (tak, k) => k ? { g: hoyG2(tak.g, tak), cut: tak.cut2 } : tak, hoyKroon = (tak, k) => { const r = dobbel(tak.id * 3 + k * 7 + 1); r(); return 3 + Math.floor(r() * 2); };
/* een stervormig wasbloempje: vijf bleekroze punten met een donkerrood hart en een wit sterretje erop */
function ster(S, P, d, R, gew, k) { if (S.droog) return; const x = d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(), y = d.clone().cross(x), punt = (h, l, z) => P.clone().addScaledVector(x, Math.cos(h) * l).addScaledVector(y, Math.sin(h) * l).addScaledVector(d, z), laag = (R0, R1, z0, z1, k0, k1, k2, dr) => { const b = S.p.length / 3, zet = (p, k) => { S.p.push(p.x, p.y, p.z); S.u.push(0, 0); S.c.push(...k); S.w.push(gew, 0, 0); }; zet(punt(0, 0, z0), k0); for (let i = 0; i < 20; i++) { const h = i / 20 * 6.2832 + dr, f = [1, .72, .46, .72][i % 4]; zet(punt(h, mix(R0, R1, f), z0 + (z1 - z0) * f * f), i % 4 === 0 ? k2 : k1); S.i.push(b, b + 1 + i, b + 1 + (i + 1) % 20); } };
  k = k || [['#d9708c', '#ec9db1', '#f6c6d1'], ['#7c1130', '#a8294a', '#f7e3e4'], ['#5e0c24', '#8a1636', '#c2405f']]; const calli = k[1][2] === '#fffdf4'; laag(0, R, 0, -R * .14, ...k[0].map(lin), 0); laag(0, R * (calli ? .66 : .5), R * .1, R * .13, ...k[1].map(lin), .6283); laag(0, R * .17, R * .17, R * .19, ...k[2].map(lin), 0); }
function hoya(B, S, tak, nr, tot9, H = HOY.hoya) {
  /* 1 tot 6 bloemen: hoeveel het er worden verschilt per plant, en met de jaren komen ze er één voor één bij */
  const veel = 1 + Math.floor(hak(tak.z || tak.id, 71) * 5.99), eerst = hak(tak.z || tak.id, 72) < .5 ? 0 : 1, bloei = (k, j) => { const n = j * 2 + (k === eerst ? 0 : 1); return n >= veel ? 0 : zacht((tak.g - .88 - n * .62 / veel) / .1); };
  for (const k of [0, 1]) { const rank = hoyRank(tak, k), g = rank.g, los0 = uitF(rank), F = rank.f || 0, rk0 = rodeTak(B, tak), rk = rk0 && Math.floor(rk0.m / 100) === k ? rk0.m % 100 : null; if ((g <= .02 && !los0) || (k && tak.glas)) continue;
    const r = los0 ? dobbel(tak.z * 3 + (tak.rr || 0) * 7 + 1) : dobbel(tak.id * 3 + k * 7 + 1), h0 = ([-40, 48, 6, -84, 88][nr] + (k ? [70, -66, 150, 120, -120][nr] : 0) + r() * 34 - 17) * D, tot0 = Math.ceil(hoyN(OUD, H)) + 5, tot = tot0 + F, n = Math.min(tot - 4, hoyM(rank, H)), kroon = 3 + Math.floor(r() * 2), kn = [.6]; for (let i = 1; i < tot0; i++) kn.push(kn[i - 1] + (i < kroon ? H.kort[0] + r() * H.kort[1] : H.lang[0] + r() * H.lang[1])); if (F) { const x = dobbel(tak.z * 7 + 3); for (let i = tot0; i < tot; i++) kn.push(kn[i - 1] + H.lang[0] + x() * H.lang[1]); } const s0 = F ? kn[F - 1] + .5 : 0;
    const plaatsS = f => { const j = klem(Math.floor(f), 0, tot - 2); return mix(kn[j], kn[j + 1], f - j); }, rv = tak.rg !== undefined ? zacht((tak.g - tak.rg + RIJP) / RIJP) : 0, mr0 = (tak.mr || [])[k] ?? -1, rM = rv ? hoyEind(tak, k, H, tak.rg) : mr0, stil = Math.max(rv, tak.tg !== undefined && mr0 >= 0 ? 1 - zacht((tak.g - tak.tg) / .15) : 0), len = plaatsS(mix(n + (tak.glas && !los0 ? .3 : 1.7), rM + .12, rM >= 0 ? stil : 0)), { alle, st, kant } = rankWeg(r, h0, kn[tot - 1] - s0, B.omg), los = []; let vr = 0; alle.forEach(q => { const steun = q.y > POT.aarde - .6 ? Math.hypot(q.x, q.z) < POT.R + 1.2 : q.y < .8 && q.y > -.4 && q.z < POT.rand + .5; vr = steun ? vr * .8 : vr + st; los.push(Math.pow(vr / 42, 1.25)); });
    const zw = s => los[Math.max(0, Math.min(los.length - 1, Math.round((s - s0) / st)))] || 0, op = s => { const f = klem((s - s0) / st, 0, alle.length - 1.001), j = Math.floor(f); return alle[j].clone().lerp(alle[j + 1], f - j); }, vast = Math.floor((len - s0) / st), sL = plaatsS(n), hout = lin(H.kern[0]), groen = lin(H.kern[1]), rood = lin(H.kern[2]);
    S.buis([...alle.slice(0, vast + 1), op(len)], t => { const s = s0 + t * (len - s0), d = Math.min(9, ...kn.map(q => Math.abs(q - s))); return mix(H.dik, H.dik * .4, klem(s / len)) * (1 + .35 * Math.exp(-d * d * 14)); }, t => { const s = s0 + t * (len - s0); if (rk !== null && s > kn[rk] + .5) return ROOD; return s < sL ? meng(hout, groen, klem(s / sL * 1.6 - .2)) : meng(groen, rood, klem((s - sL) / 3 + .35)); }, 7, t => zw(s0 + t * (len - s0)));
    if (S.punten && S.omg && S.omg.snij) for (let m = F || kroon - 1; m <= Math.floor(n) - 2; m++) S.punten.push({ id: tak.id, m: k * 100 + m, p: op(kn[m] + .5) });
    for (let i = 0; i < Math.min(tot, n + 2); i++) { if (i < F) { for (let q = 0; q < 13; q++) r(); continue; } const a = i <= mr0 ? Math.max(6, n - i + 1) + ouder(rank, i) : (n - i + 1 + (i <= rM ? 6 * rv : 0)) * (i > rM && rM >= 0 ? 1 - stil : 1) + ouder(rank, i), s = kn[i]; B.rd = S.rd = rk !== null && i > rk; if (s > len + .01) break; const P = op(s), dir = op(s + 1).sub(op(Math.max(0, s - 1))).normalize(), uit = V(P.x, 0, P.z + 1.4).normalize(), inK = i < kroon, hang = inK ? 0 : klem((.4 - dir.y)), plat = !inK && P.y > -.3 && P.y < 1 && P.z < POT.rand + .4, u = dir.clone().cross(inK ? V(Math.sin(h0), 0, Math.cos(h0)) : plat ? UP : uit).normalize(), draai = inK ? i * 1.35 + r() * .4 : (i % 2 ? .95 : .12) + r() * .3;
      for (const z of [-1, 1]) { const j1 = r(), j2 = r(), j3 = r(), j4 = r(), groei = .1 * zacht(a / .8) + .3 * zacht((a - .5) / 1.4) + .45 * zacht((a - 1.1) / 2.2) + .15 * klem((a - 2) / 4), L = mix(H.L[0], H.L[1], zacht(i / 5)) * (.86 + j1 * .26) * groei * (tak.glas && !los0 ? .85 : 1); if (L < .15) { r(); r(); continue; }
        let zij; if (inK) { const h = draai + (z > 0 ? Math.PI : 0) + h0; zij = V(Math.sin(h), .35, Math.cos(h)); } else zij = u.clone().multiplyScalar(z * Math.cos(draai)).addScaledVector(plat ? UP : uit, Math.sin(draai) * (z > 0 ? 1 : .55) + .18);
        zij.normalize(); const op1 = zacht((a - .7) / 2), pl = H.steel * (.4 + .6 * op1) * (.85 + j2 * .3), T = zij.clone().multiplyScalar(mix(.5, .95, op1)).addScaledVector(dir, inK ? .1 : mix(.8, .22, op1)).add(V(0, inK ? mix(1, .8 - j3 * .5, op1) : -.42 * hang, .06)).normalize(), N = (inK ? V(0, .75, .85).addScaledVector(zij, -.25) : uit.clone().multiplyScalar(mix(.35, 1, hang)).addScaledVector(UP, mix(1, .4, hang))).add(V(j4 * .5 - .25, 0, .35));
        const pts = boog(P, P.clone().addScaledVector(zij, pl * .6), P.clone().addScaledVector(zij, pl * .7).addScaledVector(T, pl * .4), 6), gE = zw(s) + .012, jong = 1 - zacht((a - 1.2) / H.jongW), roze = Math.max(jong, H === HOY.hoya ? HOYV.rest * j3 * (1 - klem((a - 5) / 8)) : 0);
        const w = B.blad({ nm: tak.id + '.' + k + '.' + i + (z > 0 ? 'a' : 'b'), steel: pts, at: pts[6].clone(), T, N, L, W: L * mix(H.W[0], H.W[1] + j2 * H.W[2], op1), gew: gE, att: .01, nu: 8, nv: 10, vak: [Math.floor(j1 * 3.999) % 2 * .5, (Math.floor(j1 * 3.999) >> 1) * .5, .5], tint: (t => H.oud ? t.map((x, i) => x * mix(1, H.oud[i], klem((a - 4) / 5))) : t)(meng(tintje(r, 0), H.jong, roze * .85)), buig: .25 + j3 * .5, vouw: mix(.45, .1, op1), bol: -.08, golf: .008, fase: j4 * 6 });
        S.buis(meeschuiven(pts, w), t => .15 * Math.min(1, groei * 1.6 + .15) * (1.1 - .15 * t), () => meng(lin('#93a866'), rood, .25 + jong * .6), 6, t => mix(zw(s), gE, t)); }
      /* bloemscherm: een bol van sterretjes aan een steeltje dat jaren blijft zitten en steeds opnieuw bloeit */
      const qb = tak.glas || i < kroon || (i - kroon) % H.bloem.om ? 0 : bloei(k, (i - kroon) / H.bloem.om) * zacht((a - 2.6) / .9); if (qb > .04) { const R = H.bloem.R * mix(.45, 1, qb), c0 = P.clone().addScaledVector(plat ? V(kant * .2, .6, 1) : uit, 2.6 * qb).add(V(0, plat ? 1.4 : -1.7 * qb, .6)), d = c0.clone().sub(P).add(V(0, -1.2, .8)).normalize(), T = V(0, -1, .1), w = B.blad({ spook: true, nm: tak.id + '.' + k + '.' + i + 'f', at: c0.clone(), T, N: V(d.x, .1, 1), L: R * 2.3, W: R * 2.3, att: .5, gew: 0, nu: 2, nv: 2, tint: [1, 1, 1] }), c = c0.add(w), gw = zw(s) + .02; S.buis(boog(P, P.clone().lerp(c, .5).add(V(0, .6, 0)), c, 8), () => .1, () => lin('#8a7a5c'), 6, () => gw);
        for (let f = 0; f < H.bloem.n; f++) { const h = f * 2.39996, yy = 1 - (f + .5) / H.bloem.n * (H === HOY.hoya ? 1.45 : 1.75), rr = Math.sqrt(Math.max(0, 1 - yy * yy)), x1 = d.clone().cross(UP).normalize(), y1 = d.clone().cross(x1), e = d.clone().multiplyScalar(yy).addScaledVector(x1, Math.cos(h) * rr).addScaledVector(y1, Math.sin(h) * rr).normalize(), p = c.clone().addScaledVector(e, R); S.buis([c, c.clone().lerp(p, .6), p], () => .035, () => lin(H.bloem.steel), 4, () => gw); ster(S, p, e, H.bloem.r * mix(.35, 1, zacht(qb * 1.3 - .3)), gw, H.bloem.k); } } }
    B.rd = S.rd = false; }
}

/* Is een hoya zo groot als hij mag worden, dan groeien ook de laatste blaadjes uit en blijft er geen kale spriet over.
   rg = bij welke groei dat zover is, mr = tot welke node per rank alles volgroeid is, tg = bij welke groei de rank is gestopt.
   Mag hij later toch groter worden, dan blijven die bladeren groot en loopt de rank weer uit. */
const RIJP = .12, hoyEind = (t, k, H, g) => { const v = hoyRank(t, k); if (!uitF(v) && v.g <= .02) return -1; return Math.floor(hoyM(v, H) + (g - t.g) * (uitF(v) ? H.b : H.a) * (k ? .92 : 1) + 1e-6); };
function hoyRijp(soort, t, G) { const H = HOY[soort]; if (!H || t.g < G - RIJP) return; if (t.rg === undefined && t.tg !== undefined && t.g <= t.tg + 1e-6 && G <= t.g + 1e-6) return;
  if (t.rg === undefined) t.rg = Math.max(G, t.g); if (t.g >= G - 1e-6 && t.rg > t.g) t.rg = t.g; if (t.g >= t.rg - 1e-6) { t.mr = [0, 1].map(k => Math.max((t.mr || [])[k] ?? -1, hoyEind(t, k, H, t.g))); t.tg = t.g; delete t.rg; } }
/* na het knippen: wat al volgroeid was blijft dat, aan de plant en aan de stek */
function hoyKnip(soort, oud, t, m, stek) { const k = Math.floor(m / 100), b = m % 100, H = HOY[soort], half = oud.rg !== undefined && oud.g > oud.rg - RIJP / 2, mr = half ? [0, 1].map(i => hoyEind(oud, i, H, oud.g)) : oud.mr; delete t.rg; delete t.tg; delete t.mr; if (!mr) return;
  stek.mr = [mr[k] ?? -1]; if (half || (oud.tg !== undefined && oud.g < oud.tg + .05)) stek.tg = stek.g; t.mr = mr.map((x, i) => i === k ? Math.min(x, b) : x); }
const calli = (B, S, tak, nr, tot) => hoya(B, S, tak, nr, tot, HOY.calli);

/* ---------- zamioculcas: één knol waar alle takken uit komen, naar alle kanten. Elke tak is onderaan dik en wordt naar boven steeds dunner,
   met onderaan een kaal stuk en daarboven losse blaadjes. Een nieuwe tak komt als lichtgroene speer op en vouwt van onder naar boven open. ---------- */
const zamioN = g => .9 + g * 9.2;
function zamio(B, S, tak, nr) {
  const r = dobbel(tak.id), [x, z] = plekje(nr, r, 3), sp = r() < .5 ? 1 : -1, dr = r() * 6.28, n = zamioN(tak.g), weg = tak.weg || [], rk = rodeTak(B, tak), groot = .45 + .55 * klem(tak.g);
  const mo = uitF(tak) && (() => { const q = dobbel(zaad(tak)); plekje(0, q, 3); const s = q() < .5 ? 1 : -1, d = q() * 6.28; for (let k = 0; k < tak.f * 6; k++) q(); return { j: [q(), q(), q(), q(), q(), q()], az: d + s * tak.f * 137.5 * D }; })();
  for (let i = 0; i < 16 + weg.length; i++) {
    const j0 = [r(), r(), r(), r(), r(), r()], vanM = mo && !i, j = vanM ? mo.j : j0, a = i ? (tak.glas ? 0 : n - i) : vanM && tak.f ? tak.lf + n - .9 : 9, rt = vanM ? dobbel(zaad(tak) * 31 + tak.f) : dobbel(tak.id * 31 + i); if (a <= .005) break; if (weg.includes(i)) continue; const ii = i || tak.f || tak.v || 0, ig = vanM ? tak.f : i; B.rd = S.rd = !!rk && rk.m === i;
    const op0 = zacht(a / .3), az = tak.glas ? .5 - j[0] : (vanM ? mo.az : dr + sp * i * 137.5 * D) + j[0] * .6, hd = V(Math.sin(az), 0, Math.cos(az)), vol = ii ? 7.5 + Math.min(ii, 7) * 2.35 + Math.min(6, Math.max(0, ii - 7)) * 1.15 : 6, l0 = vol * (.82 + j[1] * .36), l = l0 * (.88 * zacht(a / 1.7) + .12 * klem((a - 1.5) / 5)), jong = ig ? 1 - zacht((a - .9) / 1.5) : 0;
    /* jonge takken staan recht, oudere leunen naar buiten; de ene veel meer dan de andere, en die aan de raamkant wat minder */
    const wijd = (ig ? 10 + j[2] * 46 : 8) * (hd.z < -.3 ? .55 : 1), leun = mix(4, wijd, zacht(a / 3.4)) * D, kaal = ig ? .3 + j[5] * .1 : .42;
    const p = V(x, POT.aarde - .5, z).addScaledVector(hd, i ? (.4 + Math.min(i, 9) * .19) * groot : 0), pts = [p.clone()], K = 16; for (let k = 0; k < K; k++) { const h = leun * (.7 + .75 * Math.pow(k / K, 1.3)) + Math.sin(k * .5 + j[3] * 6) * .03; p.addScaledVector(hd, Math.sin(h) * l / K); p.y += Math.cos(h) * l / K; p.z = Math.max(p.z, -7); pts.push(p.clone()); }
    const opzij = B.weg && B.weg.get(tak.id + '.' + i); if (opzij) pts.forEach((q, k) => q.addScaledVector(V(...opzij.w), buigt(k / K)));
    const op = t => { const f = klem(t) * (K - .001), k = Math.floor(f); return pts[k].clone().lerp(pts[k + 1], f - k); }, gew = t => B.hoogGew(op(t)) * .8, dik = ii ? .5 + .055 * Math.min(ii, 9) : .5; if (S.punten && S.omg && S.omg.snij && a > 1.6 && nodes('zamio', tak) > 2) S.punten.push({ id: tak.id, m: i, p: op(Math.min(.42, (2.6 + i % 3 * 2.1) / l)) });
    S.buis(pts, t => op0 * dik * (.12 + .42 * Math.pow(1 - t, 1.9) + (i ? .72 : .02) * Math.exp(-Math.pow((t * l - .2) / 1.5, 2))), (t, k) => meng(meng(lin('#5d8a45'), lin('#4f7f3a'), t), jong > .02 ? lin('#a8cf5a') : lin('#3f6635'), jong > .02 ? jong : hak(i * 7 + Math.round(t * K * 1.5), k) > .72 ? .45 : 0), 9, gew);
    /* de tak draait om zijn as: van sommige zie je de blaadjes van voren, van andere van opzij */
    const m = ii ? Math.round(l0 / 1.5) + 2 : 4, draai = (j[4] - .5) * (tak.glas ? .6 : 2.5), blad = ii ? 2.5 + Math.min(ii, 8) * .24 : 3;
    for (let k = 0; k <= m; k++) { const eind = k === m, tt = k / m, t = kaal + (1 - kaal) * tt, k1 = rt(), k2 = rt(), k3 = rt(), k4 = rt(), k5 = rt(), P = op(t), d = op(t + .04).sub(op(t - .04)).normalize(), z1 = k % 2 ? 1 : -1;
      const f = V(hd.x * .35 + k1 * .2 - .1, .3, .9); f.addScaledVector(d, -f.dot(d)).normalize().applyAxisAngle(d, draai); const zij = d.clone().cross(f).multiplyScalar(z1), los = eind ? 0 : zacht((a - .62 - tt * .5) / .75);
      const T = d.clone().lerp(zij.clone().multiplyScalar(.85).addScaledVector(d, .42 + k2 * .2 + tt * .35).addScaledVector(f, .22 + k3 * .16), los), N = eind ? f : zij.clone().lerp(f.clone().addScaledVector(zij, -.34).add(V(0, k3 * .16 - .05, 0)).addScaledVector(d, .5), zacht(los * 1.15));
      const L = blad * (.62 + .46 * Math.sin(Math.PI * klem(tt * .82 + .16))) * (.88 + k3 * .24) * (ig ? .3 + .58 * zacht((a - .2) / 1.5) + .12 * klem((a - 1.5) / 5) : 1) * op0; if (L < .05) continue;
      B.blad({ vast: true, nm: tak.id + '.' + i, deel: t, at: P, T, N, L, W: L * .46 * mix(.5, 1, eind ? zacht((a - .9) / .8) : los), gew: gew(t) + .01, att: .015, nu: 6, nv: 7, tint: [k4, k5].reduce((c, q, w) => w ? meng([c * (.96 + q * .08), c, c * .95], [2.1, 1.75, 1.25], jong * .85) : .84 + q * .3, 0), buig: .3 + k2 * .5, vouw: .2 * (1 - los) + .14, golf: 0, fase: k1 * 6 }); }
    if (i) vlies(S, pts[0].clone().add(V(0, .4, 0)), UP.clone().addScaledVector(hd, .3), 1.6, a, 0, .3);
  }
  B.rd = S.rd = false;
  /* de knol zelf, half boven de aarde */
  if (!tak.glas) { const R = 1.3 + 1.9 * klem(tak.g), h = .8 + .7 * klem(tak.g); S.buis(Array.from({ length: 9 }, (_, q) => V(x, POT.aarde - .55 + (h + .35) * q / 8, z)), q => R * Math.sqrt(Math.max(.003, 1 - q * q)), (q, k) => meng(lin('#8d744c'), lin('#5f4a30'), hak(Math.round(q * 8), k) * .8), 14, () => 0); }
}

/* ---------- bloemen: alleen bij volwassen planten, en niet bij elke plant. Epipremnum aureum bloeit in het echt niet, dus die krijgt er geen. ---------- */
const bol = (S, p, R, h, k1, k2, gew = 0, m = 10) => S.buis(Array.from({ length: 9 }, (_, q) => V(p.x, p.y - h / 2 + h * q / 8, p.z)), q => R * Math.sqrt(Math.max(.004, 1 - Math.pow(q * 2 - 1, 2))), (q, k) => meng(lin(k1), lin(k2), hak(Math.round(q * 8) * 3, k)), m, () => gew);
/* schutblad om een bloeikolf: een kapje dat aan de voorkant opengaat en in een punt uitloopt */
function schutblad(S, P, as, L, R, open, k1, k2, gew) {
  const b = S.p.length / 3, nu = 14, nv = 12, d = as.clone().normalize(), z = V(0, 0, 1).addScaledVector(d, -d.z).normalize(), x = d.clone().cross(z), a1 = lin(k1), a2 = lin(k2);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv, u = i / nu * 2 - 1, wijd = Math.PI * (1 - open * .42), h = Math.PI + u * wijd, r = R * Math.pow(Math.sin(Math.PI * Math.min(1, t * .86 + .1)), .75) * (1 + open * .35 * t) * (1 - Math.pow(t, 6) * .9), q = P.clone().addScaledVector(d, L * (t + .1 * t * t)).addScaledVector(z, Math.cos(h) * r - open * L * .1 * t * t).addScaledVector(x, Math.sin(h) * r);
    S.p.push(q.x, q.y, q.z); S.u.push(0, 0); S.c.push(...meng(a1, a2, klem(1 - t * 1.6))); S.w.push(gew, 0, 0); if (i < nu && j < nv) { const e = b + j * (nu + 1) + i, f = e + nu + 1; S.i.push(e, e + 1, f, e + 1, f + 1, f); } }
}
function aronskelk(S, voet, as, steel, L, R, q, open, kl, gew) { const top = voet.clone().addScaledVector(as, steel * q), m = voet.clone().lerp(top, .5).add(V(0, steel * .08, 0)); S.buis(boog(voet, m, top, 8), t => mix(.2, .15, t) * R * .8 * (.4 + .6 * q), () => lin(kl.steel), 7, () => gew); schutblad(S, top, as, L * q, R * q, open, kl.blad, kl.voet, gew);
  const e = top.clone().addScaledVector(as, L * q * .78); S.buis(boog(top, top.clone().lerp(e, .5), e, 14), t => R * .34 * q * Math.sqrt(Math.max(.01, 1 - Math.pow(Math.max(0, t * 1.12 - .12), 5))) * (t > .97 ? .4 : 1), (t, k) => meng(lin(kl.kolf), lin(kl.kolf2), hak(Math.round(t * 28), k) * .7), 9, () => gew); }
const BLOEI = { monstera: [1.18, .7], pilea: [.9, .5], calathea: [.88, .6], zamio: [.95, .6], alocasia: [.9, .6], retic: [.9, .6] };
function bloem(B, S, soort, tak, nr, tot) {
  const b = BLOEI[soort]; if (!b || tak.glas || tak.u || hak(tak.id, 71) > b[1]) return; const q = zacht((tak.g - b[0]) / .1), open = zacht((tak.g - b[0] - .05) / .1); if (q < .03) return; const [x, z] = beginPlek(soort, tak, nr, tot), r = dobbel(tak.id * 17 + 3), kant = r() < .5 ? 1 : -1, aarde = POT.aarde;
  if (soort === 'calathea') { /* een gedrongen aar van groenbruine schutbladen vlak boven de aarde, met kleine paarse bloemen */
    const c = V(x + kant * 1.5, aarde + .9 * q, z + 2.6), R = 1.15 * q; bol(S, c, R, 2.5 * q, '#8f9c5e', '#6d6f48', 0, 12); for (let i = 0; i < 16; i++) { const h = i * 2.4, y = (i / 16 - .35) * 1.9 * q, w = R * Math.sqrt(Math.max(.1, 1 - Math.pow(y / (1.25 * q), 2))), o = c.clone().add(V(Math.sin(h) * w, y, Math.cos(h) * w)), uit = V(Math.sin(h), .55, Math.cos(h)).normalize(), l = .85 * open * (.8 + r() * .4); if (l < .05) continue; for (let k = 0; k < 3; k++) { const zij = V(Math.cos(h) * (k - 1), k === 1 ? .8 : -.2, -Math.sin(h) * (k - 1)).multiplyScalar(.55); S.buis([o, o.clone().addScaledVector(uit, l * .5).addScaledVector(zij, l * .3), o.clone().addScaledVector(uit, l).addScaledVector(zij, l * .9)], t => l * [.12, .26, .05][Math.round(t * 2)], t => meng(lin('#a06cc4'), lin('#d9b8ec'), t * .6), 5, () => 0); } } }
  if (soort === 'zamio') { /* kort en verstopt aan de voet: geelgroen schutblad met een kleine geelbruine kolf */
    const as = V(kant * .55, .8, .75).normalize(); aronskelk(S, V(x + kant * 1.4, aarde - .1, z + 2), as, 1.6, 3.1, .75, q, open, { steel: '#8aa55a', blad: '#b9c878', voet: '#93a95a', kolf: '#e2c766', kolf2: '#a87f3c' }, 0); }
  if (soort === 'alocasia' || soort === 'retic') { const as = V(kant * .28, 1, .3).normalize(); aronskelk(S, V(x + kant * .5, aarde, z + .9), as, 8.5, 5, .62, q, open, { steel: '#94a866', blad: '#e6ecc8', voet: '#8fae6a', kolf: '#f3ecc6', kolf2: '#dccf98' }, .12); }
  if (soort === 'monstera') { const h = monsH(Math.max(3, Math.min(7, 1.5 + tak.g * 5.6 - 4))), as = V(kant * .5, .9, .8).normalize(); aronskelk(S, V(x, aarde + h * .9, z + .5), as, 5.5, 7.4, 2.1, q, open, { steel: '#86a552', blad: '#f7efd2', voet: '#dfe0a8', kolf: '#e6e29a', kolf2: '#b9bd6c' }, B.hoogGew(V(0, aarde + h, 0)) * .7); }
  if (soort === 'pilea') { /* dunne roze steeltjes die boven het blad uitkomen, vol met heel kleine bloempjes */
    const hp = pileaH(pileaN(tak.g)) * .9; for (let i = 0; i < 2; i++) { const a = r() * 6.28, o = V(x, aarde + hp, z), g = B.hoogGew(o), l = (8.5 + r() * 3) * q, e = o.clone().add(V(Math.sin(a) * l * .34, l, Math.abs(Math.cos(a)) * l * .3 + 1)); S.buis(boog(o, o.clone().add(V(Math.sin(a) * l * .3, l * .4, .6)), e, 9), t => .075, () => lin('#c98d93'), 5, t => g + t * .25);
      for (let k = 0; k < 13; k++) { const t = .42 + k / 13 * .6, c = o.clone().lerp(e, Math.min(1, t)), h = k * 2.4 + r(), w = (1.5 - Math.max(0, t - .5) * 1.5) * open, u = c.clone().add(V(Math.sin(h) * w, .35 * w, Math.cos(h) * w)); if (w < .06) continue; S.buis([c, c.clone().lerp(u, .5).add(V(0, .1, 0)), u], () => .035, () => lin('#d59aa0'), 4, () => g + t * .25); for (let n = 0; n < 3; n++) bol(S, u.clone().add(V((r() - .5) * .5, (r() - .5) * .4, (r() - .5) * .5)), .13, .24, '#f3d3d2', '#e2a9ad', g + t * .25, 5); } } }
}
/* waar elke plant in de pot de grond in gaat */
function beginPlek(soort, tak, nr, tot) { const r = dobbel(soort === 'zamio' ? tak.id : zaad(tak)); if (soort === 'monstera') return Math.min(3, tot) > 1 ? [[-2.7, 0], [2.7, .2], [0, 1.9]][nr % 3] : [0, 0]; if (soort === 'coleus') return colPlek(nr, tot); if (soort === 'pothos' || HOY[soort]) { const a = [-36, 44, 4, -80, 84][nr] * D; return [Math.sin(a) * 1.9, Math.cos(a) * 1.9]; } if (soort === 'pilea') { const a = [0, -.75, .8, -1.9, 1.95][nr] + (nr ? r() * .3 - .15 : 0), d = nr ? 3.2 : 0; return [Math.sin(a) * d, Math.cos(a) * d * .85]; } return plekje(nr, r, soort === 'zamio' ? 3 : soort === 'calathea' ? CALA.ver : ALO.ver); }

/* ---------- onder de grond (corm radar): de wortels van elke soort, en knollen, wortelstokken en losse knolletjes ----------
   Naar foto's van uitgepotte planten. n = hoofdwortels, dik = straal in cm, l = lengte, zij = afstand tussen zijwortels,
   zl = lengte van een zijwortel, fijn = hoeveel haarfijne worteltjes daar weer aan zitten, krul = hoe kronkelig, daal = hoe steil,
   k = kleur aan het begin, in het midden en aan de punt, haar = wortelharen, spoel = knolletje dat water bewaart */
const WORTELS = {
  pothos: { n: 6, dik: .15, l: 19, zij: .85, zl: 3.6, fijn: 3, krul: .42, daal: .5, k: ['#8a6a43', '#c6a273', '#efe0bd'] },
  pilea: { n: 7, dik: .13, l: 13, zij: .75, zl: 3, fijn: 3, krul: .5, daal: .75, k: ['#6b4a31', '#a67d57', '#e2c6a2'] },
  monstera: { n: 7, dik: .3, l: 23, zij: 2.1, zl: 2.6, fijn: 1, krul: .26, daal: .42, k: ['#4b3423', '#a87f4f', '#ecd9ae'] },
  calathea: { n: 8, dik: .15, l: 15, zij: 2.4, zl: 2.2, fijn: 1, krul: .24, daal: .8, haar: 1, spoel: 1, k: ['#9c7b4e', '#c9a873', '#f0dfb8'] },
  zamio: { n: 9, dik: .2, l: 16, zij: 3.2, zl: 1.8, fijn: 0, krul: .22, daal: .7, k: ['#a98350', '#d3b382', '#f4e8cb'] },
  alocasia: { n: 13, dik: .13, l: 16, zij: 2, zl: 2.4, fijn: 1, krul: .46, daal: .45, k: ['#d2b98a', '#eadcb8', '#fbf6e6'] },
  retic: { n: 11, dik: .16, l: 17, zij: 2.3, zl: 2.2, fijn: 1, krul: .4, daal: .5, k: ['#c3a273', '#e0cda2', '#f8f0d9'] },
  coleus: { n: 15, dik: .06, l: 14, zij: .8, zl: 2.8, fijn: 3, krul: .36, daal: .95, k: ['#cdb487', '#efe4c8', '#fffaf0'] },
  hoya: { n: 6, dik: .1, l: 11, zij: 1.1, zl: 2, fijn: 1, krul: .55, daal: .6, k: ['#5f452e', '#b58f56', '#ead6a4'] },
  calli: { n: 7, dik: .12, l: 12, zij: 1.3, zl: 2.2, fijn: 1, krul: .5, daal: .6, k: ['#4f3a29', '#a5834f', '#e4d2a2'] } };
const potR = y => (y < 8.1 ? 4.35 + y * .125 : 5.35) - .45;
/* een wortel zoekt zijn weg naar beneden, kronkelt om de aarde heen, en loopt langs de wand en de bodem verder als hij die raakt */
function wortelWeg(r, o, d0, w, len, st = .42) { const p = o.clone(), pts = [p.clone()], d = d0.clone().normalize(), kant = r() < .5 ? 1 : -1; let b1 = 0, b2 = 0; const n = Math.ceil(len / st); for (let i = 0; i < n; i++) { b1 = b1 * .72 + (r() - .5) * w.krul * 1.5; b2 = b2 * .72 + (r() - .5) * w.krul * 1.3; const l = Math.hypot(d.x, d.z) || 1, zx = d.z / l, zz = -d.x / l; d.x += zx * b1; d.z += zz * b1; d.y += b2 - .055 * w.daal; d.normalize(); const stap = Math.min(st, len - i * st); p.addScaledVector(d, stap);
    const q = Math.hypot(p.x, p.z), R = potR(p.y); if (q > R) { const nx = p.x / q, nz = p.z / q, u = d.x * nx + d.z * nz; p.x = nx * R; p.z = nz * R; if (u > 0) { d.x -= nx * u * 1.05; d.z -= nz * u * 1.05; } d.x += -nz * kant * .16; d.z += nx * kant * .16; d.normalize(); }
    if (p.y < .85) { p.y = .85 + r() * .05; d.y = Math.max(0, d.y) * .5 + .02; const k = Math.max(.6, q); d.x += -p.z / k * kant * .3; d.z += p.x / k * kant * .3; d.normalize(); } if (p.y > POT.aarde - .45) { p.y = POT.aarde - .45; d.y = Math.min(d.y, -.1); } pts.push(p.clone()); }
  const g = pts.map(q => q.clone()); for (let i = 1; i < pts.length - 1; i++) pts[i].multiplyScalar(2).add(g[i - 1]).add(g[i + 1]).multiplyScalar(.25); return pts; }
/* waar de losse knolletjes van een alocasia liggen: aan een dun draadje, meestal aan de voorkant zodat je ze ziet */
function knolPlek(tak, nr, tot, c) { const [x, z] = beginPlek('alocasia', tak, nr, tot), vak = c.p === undefined ? c.id % 5 : c.p, a = [-1.25, .75, -.1, 1.35, -.7, .12, -1.1, .8, -.3, 1.3][vak] + (hak(c.id, 5) - .5) * .25, d = 2.9 + hak(c.id, 6) * 1.1, p = V(x * .75 + Math.sin(a) * d, [6.2, 6.5, 2.3, 3.4, 3.7, 4.7, 1.9, 1.6, 5.8, 5.1][vak] + hak(c.id, 7) * .7, z * .5 + Math.cos(a) * d), q = Math.hypot(p.x, p.z), R = potR(p.y) - .35; if (q > R) { p.x *= R / q; p.z *= R / q; } return p; }
/* De weg van een uitloper onder de grond, van de moederplant naar de plek waar hij bovenkomt.
   Pilea: dun en wit, zwerft eerst langs de potwand. Calathea: een kort dik stuk wortelstok. Alocasia: kort en schuin omhoog. */
function uitWeg(soort, M, doel, id) { const r = dobbel(id * 7 + 3), A = POT.aarde, pt = []; if (soort === 'pilea') { const ad = Math.atan2(doel[0], doel[1]), om = (r() < .5 ? -1 : 1) * (3 + r() * 2.6), diep = 2.6 + r() * 1.9, g = r() * 6; for (let i = 0; i <= 60; i++) { const t = i / 60, a = ad + om * (1 - zacht(t * 1.12)), y = A - 1.5 - diep * Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .8) + (t > .78 ? 1.45 * zacht((t - .78) / .22) : 0) + .25 * Math.sin(t * 17 + g), R = (potR(y) - .45) * (.93 + .07 * Math.sin(t * 11 + g)), d0 = Math.hypot(doel[0], doel[1]), rad = mix(R * zacht(t / .2), d0, zacht((t - .7) / .22)), k = 1 - zacht(t / .2); pt.push(V(Math.sin(a) * rad + M[0] * k, y, Math.cos(a) * rad + M[1] * k)); } return pt; }
  const dik = soort === 'calathea', b = V(M[0], A - (dik ? 1.45 : 1.7), M[1]), e = V(doel[0], A - .05, doel[1]), l = V(mix(M[0], doel[0], dik ? .8 : .7), A - (dik ? 1.9 : 2.5) - r() * .5, mix(M[1], doel[1], dik ? .8 : .7)); return boog(b, l, e, 30); }
/* tekent zo'n uitloper tot waar hij nu is. f = hoe ver (0-1), oud = hoe oud de rest al is: wit wordt langzaam lichtbruin.
   Op elke knoop zit een droog schubje; achter de punt komen de eerste worteltjes */
function uitloper(S, soort, pt, f, oud, id) { const n = Math.max(2, Math.round((pt.length - 1) * f)), P = pt.slice(0, n + 1), nul = () => 0, D0 = { pilea: .13, calathea: .34, alocasia: .22, knol: .11 }[soort] || .22, wit = lin('#fbf5e6'), bruin = lin({ pilea: '#c9a27c', calathea: '#c2a878' }[soort] || '#b08a5e'), groen = lin('#b9cf83'), roze = lin('#e3b3a4'), kop = f > .97 ? 0 : 1; let l = 0; const L = P.map((p, i) => l += i ? p.distanceTo(P[i - 1]) : 0), dik = i => D0 * (.55 + .45 * klem((l - L[i]) / 1.4)) * (.75 + .25 * klem(f * 4));
  S.buis(P, t => dik(Math.round(t * n)) * (kop || t < .999 ? 1 : .7), t => { const i = Math.round(t * n); return meng(meng(wit, bruin, klem(oud + .45 * zacht((l - L[i] - 5) / 9))), groen, zacht((P[i].y - POT.aarde + .9) / .8) * .8); }, 8, nul);
  if (kop) { const p = P[n], d = p.clone().sub(P[n - 1]).normalize(), R = dik(n) * 1.25, h = R * 5.2, top = zacht((p.y - POT.aarde + 1) / .8); S.buis([0, .18, .45, .75, 1].map(q => p.clone().addScaledVector(d, h * q)), t => R * [1, 1.18, .95, .5, .04][Math.round(t * 4)], t => meng(meng(wit, soort === 'pilea' ? roze : groen, t * .5), groen, top * .7), 8, nul); }
  const af = { pilea: .95, calathea: .5, alocasia: .55 }[soort] || .55, r = dobbel(id * 11 + 5); for (let q = af * .6, j = 0; q < l; q += af * (.8 + r() * .4), j++) { const i = Math.max(1, L.findIndex(x => x >= q)), p = P[i], d = P[i].clone().sub(P[i - 1]).normalize(), R = dik(i), k = lin(['#c79a72', '#a97a55', '#d8b48f'][j % 3]), jong = 1 - klem((l - q) / 3), kl = meng(k, lin('#f0dcc0'), jong * .7);
    /* schubje: een kapje om de stengel dat aan één kant iets openstaat */
    const zij = V(r() - .5, .6, r() - .5).cross(d).normalize(), e = p.clone().addScaledVector(d, R * (soort === 'calathea' ? 2.4 : 3.2)); S.buis([p.clone().addScaledVector(d, -R * .3), p.clone().addScaledVector(d, R * .8), e.clone().addScaledVector(zij, R * .35), e.clone().addScaledVector(d, R * 1.3).addScaledVector(zij, R * .9)], t => R * [1.05, 1.32, .95, .05][Math.round(t * 3)], t => kl.map(x => x * (1.05 - t * .3)), 7, nul);
    if (l - q > 1.8 && r() < .8) for (let z = 0; z < 2; z++) { const h = r() * 6.28, lw = Math.min(1.7, (l - q - 1.4) * .4) * (.6 + r() * .6), u = V(Math.sin(h), -.7 - r() * .6, Math.cos(h)).normalize(), o = p.clone(), m = o.clone().addScaledVector(u, lw * .5).add(V(.12, 0, -.1)), w = o.clone().addScaledVector(u, lw), R2 = Math.hypot(w.x, w.z), mx = potR(w.y) - .1; if (R2 > mx) { w.x *= mx / R2; w.z *= mx / R2; } S.buis(boog(o, m, w, 5), t => .04 * (1.1 - t * .8), () => lin('#efe2c6'), 4, nul); } } }
function onder(soort, takken, starts) {
  const S = new Bouw(), w = WORTELS[soort], G = new T3.Group(), tot = takken.length, kn = [], A = POT.aarde; S.vrij = true; const nul = () => 0, K = w.k.map(lin), punt = lin('#fffaf0');
  /* één wortel met zijwortels, en daar weer haarfijne worteltjes aan; alles begint precies op de wortel waar het uit groeit */
  const kl = (q, i, j) => { const c = q < .3 ? meng(K[0], K[1], q / .3) : q < .82 ? K[1] : meng(K[1], K[2], (q - .82) / .18), h = .82 + .36 * hak(j * 7 + 3, i + 1); return c.map(x => x * h); };
  const wortel = (zaadje, o, d, len, dik, diepte, minder) => { if (len < .3) return null; const r = dobbel(zaadje), W = diepte ? { ...w, krul: w.krul * 1.35, daal: w.daal * .55 } : w, st = diepte === 2 ? .34 : .42, pts = wortelWeg(r, o, d, W, len, st), n = pts.length - 1, f = Math.min(1, len / 5); if (n < 1) return null;
    S.buis(pts, q => Math.max(diepte === 2 ? .022 : .032, dik * (.55 + .45 * f) * mix(1, .3, Math.pow(q, 1.4)) * (1 + (diepte ? 0 : .13) * Math.sin(q * n * 1.7 + zaadje))), (q, i) => kl(diepte ? .3 + q * .7 : q, i, Math.round(q * n)), diepte === 2 ? 3 : diepte ? 4 : 7, nul);
    if (diepte < 2 && (diepte === 0 || w.fijn)) { const af = diepte ? .75 : w.zij * minder, r2 = dobbel(zaadje + 77), max = diepte ? w.fijn : 40; for (let j = 0; j < max; j++) { const s = (j + .55 + r2() * .8) * af + (diepte ? .2 : .5), h = r2() * 6.28, l = .45 + r2() * .9, zk = zaadje * 3 + j * 31 + 5; if (s > len - .35) break; const i = Math.min(n - 1, Math.floor(s / st)), t = klem(s / st - i), b = pts[i].clone().lerp(pts[i + 1], t), v = pts[i + 1].clone().sub(pts[i]).normalize(), z = V(Math.sin(h), Math.cos(h) * .7 - .15, Math.cos(h * 1.7)).cross(v); if (z.lengthSq() < .01) continue; z.normalize().addScaledVector(v, .55);
        wortel(zk, b, z, Math.min(diepte ? .9 : w.zl, (len - s) * .55) * l, diepte ? .026 : Math.max(.04, w.dik * (w.dik > .2 ? .34 : .42)), diepte + 1, 1); } }
    /* wortelharen: korte stoppels rondom, zoals bij een calathea */
    if (w.haar && !diepte) { const r3 = dobbel(zaadje + 9); for (let s = .8; s < len - .4; s += .17 * minder) { const i = Math.min(n - 1, Math.floor(s / st)), b = pts[i].clone().lerp(pts[i + 1], s / st - i), e = V(r3() - .5, r3() - .5, r3() - .5).normalize().multiplyScalar(.3 + r3() * .28); S.buis([b, b.clone().add(e)], q => .02 * (1 - q * .5), () => K[1].map(x => x * .8), 3, nul); } }
    return pts; };
  takken.forEach((t, nr) => {
    const [x, z] = beginPlek(soort, t, nr, tot), r = dobbel(t.id * 13 + 7), g = klem((t.w === undefined ? 1 : t.w) * (.18 + t.g * .82), 0, 1.25), minder = 1 + (tot - 1) * .28, stam = ((starts && starts[nr]) || []).slice(0, 14); let hart = V(x, A - 1.1, z), breed = .3, laag = 1; const dood = !!t.d;
    if (soort === 'zamio') { const R = 1 + 1.9 * klem(t.g); bol(S, V(x, A - R * .72, z), R * 1.14, R * 2, '#b99a68', '#8d7148', 0, 14); for (let i = 0; i < Math.floor(klem(t.g) * 4); i++) { const h = i * 2.1 + r() * 2, q = R * (.75 + r() * .3); bol(S, V(x + Math.sin(h) * q, A - 1 - R * .7 - r() * 1.1, z + Math.cos(h) * q), R * (.42 + r() * .16), R * .95, '#c4a672', '#94784c', 0, 10); } hart = V(x, A - .3 - R * 1.1, z); breed = R * .85; laag = R * .8; }
    if (soort === 'alocasia' || soort === 'retic') { const R = .55 + .55 * klem(t.g), h = 1.5 + 2.2 * klem(t.g); S.buis(Array.from({ length: 12 }, (_, i) => V(x + Math.sin(i * .5) * .08, A - .1 - h * i / 11, z)), q => R * (q > .9 ? .55 : 1) * (1 + .09 * Math.sin(q * 34)), (q, k) => meng(lin('#9a7550'), lin('#6b4c31'), hak(Math.round(q * 11), k)), 11, nul); hart = V(x, A - .5 - h * .3, z); breed = R * .85; laag = h * .45;
      /* Losse knolletjes in fases. Tot .35: een wit uitlopertje groeit. Tot .75: de punt zwelt op tot een groen knolletje. Tot 1: het krijgt een bruin velletje en is rijp.
         Blijft het zitten, dan loopt het uit: worteltjes, en een spruit die naar boven groeit. */
      for (const c of t.c || []) { const uitl = [x, z], vrijNr = tot; if (c.o) { if (tot < 5) uitloper(S, soort, uitWeg(soort, uitl, beginPlek(soort, { id: c.id }, vrijNr, tot + 1), c.id), Math.min(.96, .06 + c.r * .9), .1, c.id); continue; }
        const p = knolPlek(t, nr, tot, c), weg = boog(V(x, A - .3 - h * .7, z), V((x + p.x) / 2, Math.min(p.y, A - h) - .8, (z + p.z) / 2), p, 24), loop = .12 + .88 * zacht(c.r / .35), zw = zacht((c.r - .3) / .45), br = zacht((c.r - .72) / .28), Rk = .08 + .31 * zw; uitloper(S, 'knol', weg, zw > .02 ? 1 : Math.min(.96, loop), .15 + .6 * br, c.id);
        if (zw > .02) { const k1 = meng(meng(lin('#e9e6bd'), lin('#a3bf5c'), klem(zw * 1.4)), lin('#8a5c38'), br), k2 = meng(meng(lin('#d5dba0'), lin('#7d9f43'), klem(zw * 1.4)), lin('#4f3220'), br), pt = Array.from({ length: 13 }, (_, q) => V(p.x + .05 * Math.sin(q), p.y - Rk + Rk * 2.75 * q / 12, p.z)), vorm = q => q < .74 ? Math.sqrt(Math.max(.01, 1 - Math.pow(q / .37 - 1, 2))) : mix(.3, .03, (q - .74) / .26); S.buis(pt, q => Rk * Math.max(.03, Math.max(vorm(q), q > .5 && q < .8 ? .32 : 0)) * (1 + .05 * Math.sin(q * 40)), (q, k) => { const i = Math.round(q * 12); return meng(meng(k1, k2, i % 3 === 0 ? .85 : hak(i * 3 + c.id, k) * .55), lin('#c3d67c'), q > .78 ? .8 * (1 - br * .6) : 0); }, 13, nul);
          /* rafelige bruine velletjes die over het knolletje heen groeien */
          if (br > .15) for (let q = 0; q < 6; q++) { const h1 = q * 1.9 + c.id, y1 = p.y - Rk * .5 + Rk * .24 * q; S.flard(V(p.x, y1, p.z), V(Math.sin(h1), 0, Math.cos(h1)), Rk * Math.sqrt(Math.max(.15, 1 - Math.pow((y1 - p.y) / Rk, 2))) * .98, .8, Rk * .75 * br, Rk * .16, lin('#5d3b25'), lin('#a87a50'), 0, c.id * 7 + q); } }
        if (c.n > 0 && tot < 5) { const q = klem(c.n), d = beginPlek(soort, { id: c.id }, vrijNr, tot + 1), top = V(p.x, p.y + Rk * 1.6, p.z), w2 = boog(top, V(p.x, mix(p.y, A, .7), p.z), V(d[0], A - .1, d[1]), 20), m = Math.max(2, Math.round(20 * zacht(q * 1.05))); for (let v = 0; v < 7; v++) { const h1 = v * .9 + c.id, l = 1.7 * zacht(q * 2 - v * .1) * (.7 + .5 * hak(c.id, v)); if (l < .1) continue; const o = V(p.x + Math.sin(h1) * Rk * .6, p.y - Rk * .6, p.z + Math.cos(h1) * Rk * .6), e = o.clone().add(V(Math.sin(h1) * l * .7, -l * .7, Math.cos(h1) * l * .7)), R2 = Math.hypot(e.x, e.z), mx = potR(e.y) - .1; if (R2 > mx) { e.x *= mx / R2; e.z *= mx / R2; } e.y = Math.max(.8, e.y); S.buis(boog(o, o.clone().lerp(e, .5).add(V(.1, .15, 0)), e, 6), t => .07 * (1.1 - .7 * t), () => lin('#f3ead2'), 5, nul); }
          S.buis(w2.slice(0, m + 1), t => mix(.15, m > 19 ? .13 : .04, t), t => meng(lin('#d9a6a0'), lin('#a9c46c'), klem(t * 1.4)), 8, nul); }
        kn.push({ tak: t.id, id: c.id, rijp: c.r >= 1, p, R: Math.max(.2, Rk) }); } }
    if (soort === 'calathea') { /* korte wortelstok met geledingen */ const h = r() * 6.28, l = 1.2 + 2.2 * klem(t.g), e = V(x + Math.sin(h) * l * .5, A - 1.5, z + Math.cos(h) * l * .5), b = V(x - Math.sin(h) * l * .5, A - 1.1, z - Math.cos(h) * l * .5); S.buis(boog(b, V(x, A - 1.7, z), e, 14), q => .42 * (.6 + .4 * klem(t.g)) * (1 + .14 * Math.sin(q * 40)) * (q < .05 || q > .95 ? .6 : 1), (q, k) => meng(lin('#c2a878'), lin('#97805a'), hak(Math.round(q * 14), k)), 9, nul); hart = V(x, A - 1.45, z); breed = l * .3; laag = .3; }
    /* het stuk stengel onder de aarde: van elke steel die je boven ziet naar de plek waar de wortels beginnen */
    const los = soort === 'zamio' || soort === 'alocasia' || soort === 'retic' || soort === 'calathea', dikst = Math.max(.16, ...stam.map(q => q.r)), top = V(x, A - (los ? .7 : 1.1), z); if (!los && stam.length) { top.x = stam[0].p.x * .8 + x * .2; top.z = stam[0].p.z * .8 + z * .2; hart = V(top.x, A - 1.3, top.z); }
    for (const q of stam) { const m = q.p.clone().addScaledVector(q.d, -.7); m.y = Math.min(m.y, A - .15); const e = soort === 'zamio' ? V(mix(q.p.x, x, .45), A - 1.5, mix(q.p.z, z, .45)) : top; S.buis(boog(q.p.clone().addScaledVector(q.d, .12), m, e, 9), v => q.r * mix(1, .92, v), v => meng(q.c, lin(soort === 'pilea' ? '#7a5638' : '#b29c69'), klem(v * 1.3)), 8, nul); }
    if (!los) { const dk = dikst * 1.02, diep = soort === 'monstera' ? 2.1 : soort === 'pilea' ? 1.7 : 1.5; S.buis([top.clone().add(V(0, .3, 0)), top.clone().add(V(0, -.2, 0)), top.clone().add(V(0, -diep * .5, 0)), top.clone().add(V(0, -diep * .85, 0)), top.clone().add(V(0, -diep, 0))], q => dk * (q > .95 ? .25 : q > .7 ? .8 : 1), (q, k) => meng(lin(soort === 'pilea' ? '#7a5638' : soort === 'monstera' ? '#7d6a41' : '#b29c69'), lin('#6e5334'), hak(Math.round(q * 4), k) * .7), 9, nul); breed = dk * .55; laag = diep * .7; }
    /* de uitloper die nog onderweg is, en die waarmee een jong plantje nog aan de moeder vastzit */
    if (soort === 'pilea' || soort === 'calathea') { if (t.ui !== undefined && tot < 5) uitloper(S, soort, uitWeg(soort, [x, z], beginPlek(soort, { id: t.ui }, tot, tot + 1), t.ui), .05 + .91 * klem(t.b || 0), 0, t.ui); if (t.u && nr) { const mi = Math.max(0, takken.findIndex(q => q.id === t.mo)); if (mi !== nr) uitloper(S, soort, uitWeg(soort, beginPlek(soort, takken[mi], mi, tot), [x, z], t.id), 1, .25 + .75 * zacht(t.g / .5), t.id); } }
    if (dood) return; const n = Math.max(3, Math.round(w.n * (tot > 2 ? .75 : 1)));
    for (let i = 0; i < n; i++) { const r1 = dobbel(t.id * 131 + i * 17 + 3), h = i * 2.4 + r1() * .9, hoog = -r1() * laag, len = w.l * (.62 + r1() * .5) * Math.min(1.1, g * 1.12) - i / n * w.l * .16, o = hart.clone().add(V(Math.sin(h) * breed, hoog, Math.cos(h) * breed)), d = V(Math.sin(h), -.25 - r1() * w.daal, Math.cos(h)), pts = wortel(t.id * 997 + i * 53 + 1, o, d, len, w.dik * (.75 + r1() * .5), 0, minder); if (!pts) continue;
      /* calathea bewaart water in spoelvormige knolletjes aan sommige wortels */
      if (w.spoel && i % 2 === 0 && t.g > .4) { const q = zacht((t.g - .4 - i * .03) / .4), m = pts.length - 1, a = Math.max(1, Math.round(m * .62)), b = Math.min(m, a + 4), c = pts.slice(a, b + 1); if (q > .05 && c.length > 2) S.buis(c, v => w.dik * .6 + .42 * q * Math.pow(Math.sin(Math.PI * klem(v)), 1.2), (v, k) => meng(lin('#d9b983'), lin('#a98352'), hak(Math.round(v * 5), k)), 9, nul); } }
  });
  /* diep in de aarde is het donkerder dan vlak achter het glas */
  for (let i = 0; i < S.p.length; i += 3) { const R = potR(S.p[i + 1]), q = mix(.42, 1.06, zacht((S.p[i + 2] / R + .75) / 1.6)); S.c[i] *= q; S.c[i + 1] *= q; S.c[i + 2] *= q; }
  G.add(S.mesh(materialen().wortel)); G.userData.knollen = kn; G.userData.punten = S.p.length / 3; return G;
}
/* doorzichtige pot met donkere aarde erachter, zodat je de wortels goed ziet */
const aardeTex = () => { const [c, x] = doek(512), r = dobbel(12); x.fillStyle = '#33241b'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const q = r(), a = r() * 512, b = r() * 512, g = .6 + r() * 2.2; x.fillStyle = q < .5 ? 'rgba(18,11,8,.5)' : q < .97 ? 'rgba(92,66,48,.38)' : 'rgba(214,203,186,.42)'; x.beginPath(); x.ellipse(a, b, g, g * (.4 + r() * .6), r() * 3, 0, 7); x.fill(); } const t = tex(c, true); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(4, 1); return t; };
let kijkDelen;
function kijkpot(kleur) { const m = materialen(), g = new T3.Group(); pot(kleur); if (!kijkDelen) { const v = (a, b) => new T3.Vector2(a, b); kijkDelen = { in: new T3.LatheGeometry([v(0, .5), v(4.2, .5), v(5.3, 8.6), v(5.55, 9.4)], 48), mIn: new T3.MeshBasicMaterial({ map: aardeTex(), side: T3.BackSide }), mats: {} }; }
  const k = kleur % m.potten.length, uit = kijkDelen.mats[k] = kijkDelen.mats[k] || Object.assign(m.potten[k].clone(), { transparent: true, opacity: .2, depthWrite: false }), a = new T3.Mesh(kijkDelen.in, kijkDelen.mIn), b = new T3.Mesh(potGeo, uit), z = new T3.Mesh(schaduwGeo, schaduwMat); b.renderOrder = 3; z.rotation.x = -Math.PI / 2; z.position.y = .06; g.add(a, b, z); return g; }

/* ---------- materialen ---------- */
let M;
/* wind: elk punt beweegt mee met zijn gewicht; bladeren wiebelen ook om hun eigen steel */
const windCode = `
attribute vec3 aW; uniform vec3 uZ; uniform vec3 uZ2; uniform float uF; uniform float uT;`, windDoe = `#include <begin_vertex>
float gw = aW.x; vec3 zz = mix(uZ, uZ2, clamp(gw, 0., 1.)) * (1. + .12 * sin(position.x * .11 + position.z * .16 + uT * 1.3)); transformed += vec3(zz.x, zz.y - dot(zz.xz, zz.xz) * gw * .012, zz.z) * gw;
transformed += objectNormal * aW.y * uF * (sin(uT * (5.2 + fract(aW.z) * 2.4) + aW.z * 6.3) + .4 * sin(uT * 9.1 + aW.z * 3.));`;
function metWind(naam, w) { const m = materialen()[naam]; if (!w) return m; if (w.mats[naam]) return w.mats[naam]; const k = w.mats[naam] = m.clone(), basis = m.onBeforeCompile;
  k.onBeforeCompile = s => { if (naam !== 'stengel') basis(s); Object.assign(s.uniforms, w.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + windCode).replace('#include <begin_vertex>', windDoe); }; k.customProgramCacheKey = () => 'wind-' + naam; return k; }
const nieuweWind = () => ({ mats: {}, u: { uZ: { value: V(0, 0, 0) }, uZ2: { value: V(0, 0, 0) }, uF: { value: 0 }, uT: { value: 0 } } });
function materialen() {
  if (M) return M;
  const blad = (t, ruw, kl = [.56, .66, .56], onder = ['.17,.27,.10', .55], dik = .08) => { const m = new T3[STIJL.fijn ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ ...t, ...(STIJL.fijn ? { clearcoat: .45, clearcoatRoughness: .32 } : {}), vertexColors: true, side: T3.DoubleSide, alphaTest: .45, alphaToCoverage: true, color: new T3.Color(...kl), roughness: ruw, bumpScale: STIJL.fijn ? 1.8 : 1, envMapIntensity: STIJL.fijn ? .5 : .35 });
    /* onderkant van een blad is lichter en doffer; een beetje licht schijnt door het blad heen */
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLaag; varying float vLaag;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLaag = aLaag; transformed -= objectNormal * aLaag * ' + dik.toFixed(3) + ';'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLaag;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vLaag > .1 && vLaag < .9) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.42,.13) * min(vColor.rgb, vec3(1.6)), .6);\nif(!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(' + onder[0] + ') * min(vColor.rgb * vColor.rgb, vec3(3.2)), ' + onder[1] + ');').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.10,.12,.03);' + (STIJL.licht ? '\nvec3 zonAchter = normalize((viewMatrix * vec4(.35, .6, -1., 0.)).xyz); float door = clamp(dot(-normal, zonAchter), 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.55, 1.7, .35) * pow(door, 1.15) * 1.15;' : '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(!gl_FrontFacing) roughnessFactor = .8;'); }; m.customProgramCacheKey = () => 'blad' + onder + dik; return m; };
  const potMat = (k, ruw, t) => new T3.MeshStandardMaterial({ color: k, roughness: ruw, map: t || null, envMapIntensity: .7 });
  M = { stengel: new T3.MeshStandardMaterial({ ...schorsTex(), vertexColors: true, side: T3.DoubleSide, roughness: .55, envMapIntensity: .6 }), wortel: new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: .92, envMapIntensity: .45 }),
    /* bladeren pas tekenen als een soort voor het eerst in beeld komt */
    pothos: () => blad(pothosTex(), .42, [.68, .72, .6], undefined, .075), pilea: () => blad(pileaTex(), .44, [.66, .72, .6], undefined, .11), monstera: () => blad(monsTex(), .46, [.52, .62, .54], undefined, .11),
    calathea: () => blad(calaTex(), .82, [.72, .76, .68], ['.20,.055,.10', .82], .055), zamio: () => blad(zamioTex(), .3, [.5, .6, .5], undefined, .13), alocasia: () => blad(aloTex(), .3, [.8, .86, .82], ['.17,.05,.09', .8], .1), retic: () => blad(retTex(), .34, [.66, .72, .6], undefined, .08), coleus: () => blad(colTex(), .68, [.82, .82, .84], ['.36,.20,.20', .5], .05), hoya: () => blad(hoyTex(), .27, [.86, .87, .8], ['.30,.44,.22', .5], .16), calli: () => blad(calTex(), .6, [.8, .84, .76], ['.36,.50,.20', .55], .15),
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
/* doorzichtige versie van een blad- of stengelmateriaal, en de lichtrode rand om een stek aan te wijzen */
const IJL = new WeakMap(), RAND = new WeakMap(), zusje = (m, W, f) => { if (W.has(m)) return W.get(m); const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; f(k, m); W.set(m, k); return k; };
const ijlMat = m => zusje(m, IJL, k => { k.transparent = true; k.opacity = .36; k.depthWrite = false; k.alphaToCoverage = false; if (k.alphaTest) k.alphaTest = .16; });
const randMaat = { value: new T3.Vector2(0, 0) }, HOEK = new Float32Array(Array.from({ length: 12 }, (_, i) => i / 12 * 6.2832));
/* wijst een stek aan: een gladde rand eromheen, en de stek zelf komt even voor de andere stekken langs */
function omlijn(k) { const ms = k.children.filter(m => m.isMesh && m.geometry.attributes.aLaag), n = []; ms.forEach((m, i) => { const a = m.geometry, q = new T3.InstancedBufferGeometry(); for (const x in a.attributes) if (x !== 'aLaag') q.setAttribute(x, a.attributes[x]); q.setIndex(a.index); q.setAttribute('aLaag', new T3.InstancedBufferAttribute(new Float32Array(12), 1)); q.setAttribute('aHoek', new T3.InstancedBufferAttribute(HOEK, 1)); q.instanceCount = 12;
    const rand = new T3.Mesh(q, zusje(m.material, RAND, (x, bron) => { x.depthTest = x.depthWrite = false; x.alphaToCoverage = false; x.onBeforeCompile = s => { bron.onBeforeCompile(s); s.uniforms.uRand = randMaat; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHoek; uniform vec2 uRand;').replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.xy += vec2(cos(aHoek), sin(aHoek)) * uRand * gl_Position.w;'); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor = vec4(1., .47, .44, 1.);'); }; x.customProgramCacheKey = () => 'rand-' + bron.customProgramCacheKey(); })); rand.frustumCulled = false; rand.renderOrder = 5;
    const op = new T3.Mesh(a, m.material); op.frustumCulled = false; op.renderOrder = 6; if (!i) op.onBeforeRender = r => { r.state.buffers.depth.setMask(true); r.clearDepth(); }; n.push(rand, op); }); k.add(...n); return n; }
const POLVORM = { zamio: 1, alocasia: 1, retic: 1, calathea: 1 };
const TEKEN = { pothos, pilea, monstera, calathea, zamio, alocasia, retic, coleus, hoya, calli };
function plant(soort, takken, omg) {
  const B = new Bouw(), S = new Bouw(), m = materialen(), g = new T3.Group(); g.userData.starts = [];
  const proef = new Bouw(), niets = new Bouw(); niets.droog = true; proef.lijst = []; proef.omg = B.omg = S.omg = omg; S.punten = []; takken.forEach((t, i) => TEKEN[soort](proef, niets, t, i, takken.length));
  const plekken = schik(proef.lijst, omg); B.weg = plekken.weg; g.userData.vlak = plekken.vlak; g.userData.klaar = plekken.klaar;
  const heel = t => t.u && t.g >= .0799 && omg && omg.snij; takken.forEach((t, i) => { if (heel(t)) { const [x, z] = beginPlek(soort, t, i, takken.length); S.punten.push({ id: t.id, m: 0, p: V(x, POT.aarde + 1, z + .4) }); B.rd = S.rd = !!rodeTak(B, t); } B.dd = S.dd = !!t.d; const b0 = B.p.length, s0 = S.p.length; S.starts = []; TEKEN[soort](B, S, t, i, takken.length); B.rd = S.rd = B.dd = S.dd = false; const [bx, bz] = beginPlek(soort, t, i, takken.length); g.userData.starts.push(S.starts.filter((q, n) => (n === 0 || POLVORM[soort] || (HOY[soort] && q.r > .09)) && Math.hypot(q.p.x - bx, q.p.z - bz) < 3.4 && q.p.y > POT.aarde - 1.5 && q.p.y < POT.aarde + (n ? .8 : 1.4))); S.starts = null; if (omg && omg.wijs === t.id) for (const [b, a, c] of [[B, b0, [17, .1, .16]], [S, s0, ROOD]]) { b.rood = b.rood || new Set(); for (let v = a; v < b.p.length; v += 3) { b.rood.add(v / 3); b.c[v] = c[0]; b.c[v + 1] = c[1]; b.c[v + 2] = c[2]; } } }); takken.forEach((t, i) => bloem(B, S, soort, t, i, takken.length));
  /* binnenin de plant valt minder licht */
  if (STIJL.licht) for (const b of [B, S]) for (let i = 0; i < b.p.length; i += 3) { const d = Math.hypot(b.p[i], b.p[i + 2] * .8), y = b.p[i + 1], q = y > POT.aarde - 1 ? mix(.5, 1, zacht((d - 1) / 7 + (y - POT.aarde) / 26)) : mix(.72, 1, zacht((b.p[i + 2] - 6) / 4)); b.c[i] *= q; b.c[i + 1] *= q; b.c[i + 2] *= q; }
  /* in de corm radar: wat voor de pot hangt wordt doorzichtig, een heel blad tegelijk, zodat je de wortels erachter ziet */
  const ijl = [B, S].map(b => { if (!omg || !omg.kijk || !b.delen) return null; const voor = i => b.p[i * 3 + 1] < POT.H - .5 && b.p[i * 3 + 1] > -.3 && b.p[i * 3 + 2] > 0 && Math.abs(b.p[i * 3]) < 5.9, vol = [], dun = [], D = [...b.delen, b.p.length / 3], van = new Uint8Array(b.p.length / 3); for (let n = 0; n < D.length - 1; n++) { let ja = false, onder = 0; for (let i = D[n]; i < D[n + 1]; i++) if (voor(i)) onder++; ja = onder > (D[n + 1] - D[n]) * .1; for (let i = D[n]; i < D[n + 1]; i++) van[i] = b === S && D[n + 1] - D[n] > 160 ? voor(i) : ja; } for (let i = 0; i < b.i.length; i += 3) (van[b.i[i]] ? dun : vol).push(b.i[i], b.i[i + 1], b.i[i + 2]); return { dun, vol }; });
  g.userData.punten = S.punten; const wind = omg && omg.wind; const ms = [B.mesh(metWind(soort, wind)), S.mesh(metWind('stengel', wind))]; g.add(...ms);
  ijl.forEach((ix, i) => { if (!ix || !ix.dun.length) return; const a = ms[i].geometry; a.setIndex(ix.vol); const q = new T3.InstancedBufferGeometry(); for (const k in a.attributes) q.setAttribute(k, a.attributes[k]); q.instanceCount = 1; q.setIndex(ix.dun); const o = new T3.Mesh(q, ijlMat(ms[i].material)); o.renderOrder = 4; g.add(o); });
  const rood = [B, S].map((b, i) => b.roodMesh(ms[i])).filter(Boolean); if (rood.length) { rood[0].renderOrder = 5; rood[0].onBeforeRender = r => { r.state.buffers.depth.setMask(true); r.clearDepth(); }; g.add(...rood); } return g;
}
/* ---------- glas water met stekken: dezelfde stek als later in de pot, met wortels die groeien (w = 0 tot 1) ---------- */
let glasDelen;
function glas(soort, stekken, wind, bloot) {
  const m = materialen(), G = new T3.Group();
  if (!glasDelen) { const v = (a, b) => new T3.Vector2(a, b); glasDelen = {
    wand: new T3.LatheGeometry([v(0, .1), v(3.05, .1), v(3.2, .3), v(3.6, 9), v(3.5, 9.1), v(3.38, 9), v(3, .8), v(0, .8)], 40), water: new T3.LatheGeometry([v(0, .85), v(2.98, .85), v(3.26, 6.7), v(0, 6.7)], 36), rand: new T3.TorusGeometry(3.5, .075, 6, 44),
    mWand: new T3.MeshStandardMaterial({ color: '#dff3f8', transparent: true, opacity: .13, roughness: .08, side: T3.DoubleSide, depthWrite: false, envMapIntensity: 1 }), mWater: new T3.MeshBasicMaterial({ color: '#4fb0d8', transparent: true, opacity: .3, depthWrite: false }), mRand: new T3.MeshStandardMaterial({ color: '#f4fcff', transparent: true, opacity: .75, roughness: .15 }) }; }
  const g = glasDelen, S0 = new Bouw(), wit = meng(lin('#fffbe9'), lin(WORTELS[soort].k[2]), .5), wd = klem(WORTELS[soort].dik * .7, .06, .17), kleur = { pothos: lin('#a9c94e'), pilea: lin('#8f9c5c'), monstera: lin('#7f9d4c'), calathea: lin('#8a9a55'), zamio: lin('#6f9550'), alocasia: lin('#8fa35c'), retic: lin('#c4c98f'), coleus: lin('#b3c477'), hoya: lin('#8f7a58'), calli: lin('#8b7550') }[soort], dik = { retic: .25, coleus: .2, hoya: .16, calli: .2, pothos: .19, pilea: .22, monstera: .5, calathea: .3, zamio: .3, alocasia: .3 }[soort];
  /* onderaan zit een knolletje: bij de alocasia is dat de stek zelf, bij de zamioculcas groeit het terwijl hij wortelt */
  const knol = { zamio: { y: 5.2, r: w => .32 + .5 * zacht(w), k: ['#c9b184', '#a98c5e'] }, alocasia: { y: 7.3, r: () => 1.05, k: ['#8a6443', '#5f4129'] }, retic: { y: 7.3, r: () => 1.05, k: ['#8a6443', '#5f4129'] } }[soort], diep = { pothos: 5.3, pilea: 5.6, monstera: 4.7, coleus: 4.8, hoya: 5.2, calli: 5.2 }[soort] || 5;
  stekken.forEach((t, i) => {
    const B = new Bouw(), S = new Bouw(), r = dobbel(t.id + 500), n = stekken.length, h = (i / n) * 2 * Math.PI + .5, d = n > 1 ? 1.5 : 0, x = Math.sin(h) * d, z = Math.cos(h) * d, k = new T3.Group(); B.vrij = S.vrij = true; B.omg = S.omg = { l: 60, r: 60, glas: 1, hang: bloot && (soort === 'pothos' || HOY[soort]) }; B.dd = S.dd = !!t.d;
    TEKEN[soort](B, S, { ...t, u: 0, glas: 1 }, soort === 'pothos' || HOY[soort] ? i * 2 % 5 : 0, 1); k.add(B.mesh(metWind(soort, wind)), S.mesh(metWind('stengel', wind))); k.position.set(x, -.7, z); k.userData.stek = t.id; G.add(k);
    if (bloot) { /* los in je hand: de stek zoals je hem hebt geknipt, met de wortels die hij al heeft */
      const b = S.begin.clone().add(V(x, -.7, z)), op = soort === 'pothos' || HOY[soort] ? 1 : -1, w = klem(t.w || 0), l = knol ? 0 : soort === 'pothos' || HOY[soort] ? .4 : .7; if (l) S0.buis([b.clone().add(V(0, -op * .15, 0)), b.clone().add(V(0, op * l * .5, 0)), b.clone().add(V(0, op * l, 0))], () => dik, () => kleur, 7);
      if (knol && (soort !== 'zamio' || w > .02)) { const R = knol.r(w); bol(S0, b.clone().add(V(0, -R * .7, 0)), R, R * 1.9, knol.k[0], knol.k[1], 0, 12); }
      for (let j = 0; j < 9 && w > .05; j++) { const a = j * 2.4 + r(), le = (1.6 + r() * 2.6) * w, o = b.clone().add(V(0, -op * .1 - (knol ? .5 : 0), 0)), e = o.clone().add(V(Math.sin(a) * le * .7, -le * .8, Math.cos(a) * le * .7)); S0.buis(boog(o, o.clone().lerp(e, .5).add(V(Math.sin(a) * .4, .3, Math.cos(a) * .4)), e, 7), u => wd * (1.1 - .7 * u), () => wit, 5); } return; }
    /* begin van de stengel in de pottekening, zodat het stuk in het water er precies op aansluit */
    const start = S.p.length ? V(S.begin.x + x, S.begin.y - .7, S.begin.z + z) : V(x, 8.6, z), onder = knol ? V(x * (soort === 'zamio' ? -.6 : 1), knol.y, z * (soort === 'zamio' ? -.6 : 1)) : V(x * .35, diep, z * .35);
    if (knol) { const R = knol.r(t.w || 0); S0.buis(Array.from({ length: 10 }, (_, q) => V(onder.x, onder.y - R * .95 + R * 1.9 * q / 9, onder.z)), q => R * Math.sqrt(Math.max(.004, 1 - Math.pow(q * 2 - 1, 2))), (q, k) => meng(lin(knol.k[0]), lin(knol.k[1]), Math.round(q * 9) % 3 ? hak(q * 10, k) * .5 : 1), 12); }
    S0.buis(boog(start.clone().add(V(0, .15, 0)), start.clone().lerp(onder, .5).add(V(x * .15, .3, z * .15)), onder, 8), () => dik, () => kleur, 7);
    const w = klem(t.w || 0), aantal = 7; for (let j = 0; j < aantal; j++) { const a = r() * 6.28, le = (1.3 + r() * 2.6), q = zacht((w * 1.5 - j / aantal * .5)), y0 = onder.y + r() * (knol ? .6 : 1.3), c = r(), tt = (start.y - y0) / (start.y - onder.y); if (q < .02) continue;
      const o = start.clone().lerp(onder, klem(tt)), e = o.clone().add(V(Math.sin(a) * le * q * .75, -le * q * (.7 + c * .5), Math.cos(a) * le * q * .75)), rr = Math.hypot(e.x, e.z); if (rr > 2.75) { e.x *= 2.75 / rr; e.z *= 2.75 / rr; } e.y = Math.max(1, e.y);
      const mid = o.clone().lerp(e, .5).add(V(Math.sin(a) * .5 * q, .35 * q, Math.cos(a) * .5 * q)); S0.buis(boog(o, mid, e, 7), u => wd * (1.1 - .7 * u), () => wit, 5);
      if (w > .45) { const q2 = zacht((w - .45) / .5), a2 = a + (c > .5 ? 1 : -1); S0.buis(boog(mid, mid.clone().add(V(Math.sin(a2) * .5 * q2, -.2 * q2, Math.cos(a2) * .5 * q2)), V(mid.x + Math.sin(a2) * .8 * q2, Math.max(1, mid.y - 1 * q2), mid.z + Math.cos(a2) * .8 * q2), 4), () => wd * .5, () => wit, 4); } }
  });
  if (stekken.length && S0.p.length) G.add(S0.mesh(m.stengel)); if (bloot) return G;
  const wa = new T3.Mesh(g.water, g.mWater), w2 = new T3.Mesh(g.wand, g.mWand), ra = new T3.Mesh(g.rand, g.mRand); ra.rotation.x = Math.PI / 2; ra.position.y = 9.05; wa.renderOrder = 1; w2.renderOrder = 2; ra.renderOrder = 3; pot(0); const z = new T3.Mesh(schaduwGeo, schaduwMat); z.rotation.x = -Math.PI / 2; z.position.y = .06; z.scale.set(.72, .72, 1); G.add(z, wa, w2, ra); return G;
}
/* ---------- laag bakje met een klein laagje water voor alocasia-knolletjes: eerst worteltjes, dan een puntje, dan het eerste blaadje ---------- */
let bakDelen;
function bak(stekken, wind, bloot) {
  const m = materialen(), G = new T3.Group(); glas('pothos', []); const gd = glasDelen; if (!bakDelen) { const v = (a, b) => new T3.Vector2(a, b); bakDelen = { wand: new T3.LatheGeometry([v(0, .1), v(3.2, .1), v(3.4, .3), v(3.75, 2.7), v(3.65, 2.8), v(3.55, 2.7), v(3.2, .5), v(0, .5)], 40), water: new T3.LatheGeometry([v(0, .52), v(3.2, .52), v(3.32, 1.25), v(0, 1.25)], 36), rand: new T3.TorusGeometry(3.65, .08, 6, 44) }; }
  const wit = lin('#fffbe9'), n = stekken.length;
  stekken.forEach((t, i) => { const S = new Bouw(), B = new Bouw(), B2 = new Bouw(), sg = new T3.Group(); S.vrij = B.vrij = B2.vrij = true; const h = i / Math.max(1, n) * 6.28 + .6, d = n > 1 ? 1.75 : 0, x = Math.sin(h) * d, z = Math.cos(h) * d, r = dobbel(t.id + 31), w = klem(t.w || 0), R = .37, y = .88; bol(S, V(x, y, z), R, R * 2.05, '#a5794c', '#744d2e', 0, 12);
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + r(), q = zacht((w * 2.4 - j * .12)), l = (.9 + r() * 1.1) * q; if (q < .04) continue; const o = V(x, y - .18, z), e = V(x + Math.sin(a) * (R + l), .62, z + Math.cos(a) * (R + l)), rr = Math.hypot(e.x, e.z); if (rr > 2.95) { e.x *= 2.95 / rr; e.z *= 2.95 / rr; } S.buis(boog(o, V((o.x + e.x) / 2, .8, (o.z + e.z) / 2), e, 6), u => .085 * (1.1 - .6 * u), () => wit, 5, () => 0); }
    const sp = zacht((w - .35) / .4), bl = zacht((w - .68) / .3); if (sp > .02) { const top = V(x + .25 * bl, y + R * .8 + 2.6 * sp + 1.2 * bl, z + .3 * bl); S.buis(boog(V(x, y + R * .75, z), V(x, y + R + 1.4 * sp, z), top, 8), u => mix(.15, bl > .1 ? .1 : .04, u), u => meng(lin('#c9a3a0'), lin('#a9c46c'), klem(u * 2)), 7, u => u * .05);
      const rt = t.s === 'retic'; if (bl > .02) (rt ? B2 : B).bladen({ at: top, T: UP.clone().lerp(V(.35, -.8, .5), zacht(bl * 1.1)), N: V(0, .5, .9), L: 3.1 * bl, W: 3.1 * bl * mix(.25, .64, bl), att: rt ? .335 : .235, nu: 10, nv: 12, vak: rt ? [0, 0, .5] : [0, 0, 1], tint: [1.35, 1.3, 1.1], buig: .4, vouw: .13, golf: .02, fase: r() * 6, rol: 1 - bl, gew: .06 }); }
    sg.add(S.mesh(metWind('stengel', wind))); if (B.p.length) sg.add(B.mesh(metWind('alocasia', wind))); if (B2.p.length) sg.add(B2.mesh(metWind('retic', wind))); sg.userData.stek = t.id; G.add(sg); }); if (bloot) return G;
  const wa = new T3.Mesh(bakDelen.water, gd.mWater), wd = new T3.Mesh(bakDelen.wand, gd.mWand), ra = new T3.Mesh(bakDelen.rand, gd.mRand), z = new T3.Mesh(schaduwGeo, schaduwMat); ra.rotation.x = Math.PI / 2; ra.position.y = 2.75; wa.renderOrder = 1; wd.renderOrder = 2; ra.renderOrder = 3; z.rotation.x = -Math.PI / 2; z.position.y = .06; z.scale.set(.74, .74, 1); G.add(z, wa, wd, ra); return G;
}
/* wat een stek meekrijgt van de moederplant: het bonte patroon van de epipremnum */
const eigen = (s, t) => { if (s === 'pothos') { const { r, vol } = rankMaat(t); rankWeg(r, 0, vol); r(); const b = r(); return { bo: t.bo === undefined ? b : t.bo }; } return {}; };
/* aantal nodes (knopen met een blad): daar hangt de verkoopprijs van af */
const nodes = (s, t) => s === 'pothos' ? (uitF(t) ? Math.max(1, Math.floor(rankMaat(t).n + 1e-6) - t.f + 1) : Math.floor(rankMaat(t).n)) : s === 'monstera' ? (uitF(t) ? Math.max(1, Math.max(Math.floor(monsN(t) + 1e-6), laatste(t) + 1) - t.f) : Math.max(Math.floor(1.5 + t.g * 5.6), laatste(t) + 1)) : s === 'coleus' ? Math.max(1, Math.floor(colM(t) + 1e-6) - (t.f || 0)) : HOY[s] ? Math.max(1, Math.floor(hoyM(t, HOY[s]) + 1e-6) - (t.f || 0)) + Math.max(0, Math.floor(!t.glas && hoyG2(t.g, t) > .02 ? hoyN(hoyG2(t.g, t), HOY[s]) : 0)) : s === 'zamio' ? Math.floor(zamioN(t.g)) - (t.weg || []).length : s === 'calathea' || s === 'alocasia' || s === 'retic' ? (c => Math.floor(telBlad(c, t.g)))(s === 'calathea' ? CALA : s === 'retic' ? RET : ALO) : Math.floor(pileaN(t.g));
/* op hoeveel plekken je kunt knippen */
const plekken = (s, t) => { if (s === 'coleus') return Math.max(0, Math.floor(colM(t)) - 2 - (uitF(t) ? t.f - 1 : 0)); if (HOY[s]) return [0, 1].reduce((c, k) => { const v = hoyRank(t, k); return c + (v.g > .02 || uitF(v) ? Math.max(0, Math.floor(hoyM(v, HOY[s])) - (uitF(v) ? v.f + 1 : hoyKroon(t, k))) : 0); }, 0); if (s === 'pothos') { const m = rankMaat(t); return Math.max(0, Math.floor(m.n) - (uitF(t) ? t.f : Math.max(2, m.kroon - 1))); } if (s === 'monstera') return Math.max(0, nodes(s, t) - (uitF(t) ? 1 : 2)); if (s === 'zamio') { let c = 0; if (nodes(s, t) > 2) for (let i = 0; i < zamioN(t.g) - 1.6; i++) if (!(t.weg || []).includes(i)) c++; return c; } return 0; };
/* Knip boven blad m (of tak m bij een zamioculcas). Geeft terug hoe de plant verdergaat, hoe de stek eruitziet en hoeveel nodes hij heeft. */
function knip(s, t, m, tot = 1) {
  if (s === 'zamio') { const f0 = m === 0 && uitF(t); return { rest: { weg: [...(t.weg || []), m] }, stek: { g: .005, z: f0 ? t.z : t.id, f: f0 ? t.f : m, ...(!f0 && !m && t.v ? { v: t.v } : {}), lf: +((f0 ? t.lf + zamioN(t.g) - .9 : m ? zamioN(t.g) - m : 9) - .046).toFixed(3) }, n: 1 }; }
  if (s === 'coleus' || HOY[s]) { const ho = HOY[s], k = ho ? Math.floor(m / 100) : 0, b = m % 100, v = ho ? hoyRank(t, k) : t, eig = uitF(t) && !k, n0 = ho ? hoyM(v, ho) : colM(t), aantal = Math.floor(n0 + 1e-6) - b - 1, na = b + 1.05, cut = (v.cut || []).map(c => [Math.min(c[0], b), c[1]]), dg = (n0 - na) / (ho ? (eig ? ho.b : ho.a) : eig ? 10 : 9); cut.push([b, +(n0 - na).toFixed(3)]);
    const g0 = Math.max(.002, ho ? (n0 - b - 1.6) / ho.b : (n0 - b - 1.9) / 10), stek = { g: g0, z: k ? t.id : zaad(t), f: b + 1, ...(v.cut ? { cut: v.cut } : {}), ...(!ho ? { ni: +n0.toFixed(3), dk: t.dk || Math.min(3, tot), ...(t.v ? { v: t.v } : {}) } : { rr: k || t.rr || 0, k2: +Math.max(0, g0 - .24).toFixed(5) }) };
    if (!ho) return { rest: { g: t.g - dg, cut }, stek, n: aantal }; return k ? { rest: { k2: +((t.k2 || 0) + dg / .92).toFixed(5), cut2: cut }, stek, n: aantal } : { rest: { g: t.g - dg, k2: +((t.k2 || 0) - dg).toFixed(5), cut }, stek, n: aantal }; }
  const F = t.f || 0, po = s === 'pothos', n0 = po ? rankMaat(t).n : monsN(t), k = po ? Math.max(1, Math.floor(n0 + 1e-6) - m) : F + nodes(s, t) - (m + 1), nieuw = m + (po ? .05 : .25), oud = (t.cut || []).map(c => [Math.min(c[0], m), c[1]]), cut = []; for (const c of [...oud, [m, n0 - nieuw]]) { const x = cut.find(q => q[0] === c[0]); x ? x[1] = +(x[1] + c[1]).toFixed(3) : cut.push([c[0], +c[1].toFixed(3)]); }
  const N = po ? rankMaat(t).N - .9 : 0, bij = (n, f) => po ? (n - f) / N : (n - f - .1) / 7, g = uitF(t) ? bij(nieuw, F) : po ? (nieuw - 1.35) / N : (nieuw - 1.5) / 5.6;
  return { rest: { g, cut }, stek: { g: Math.max(.002, bij(n0, m + 1)), z: zaad(t), f: m + 1, ...(t.cut ? { cut: t.cut } : {}), ...(t.v ? { v: t.v } : {}), ...(po ? {} : { ni: Math.max(F + nodes(s, t), Math.ceil(n0 + .8)), dk: t.dk && m + 1 < t.ni ? t.dk : Math.min(3, tot) }) }, n: k };
}
/* van dichtbij krijgen bladeren hun dikte, van ver weg is dat niet te zien en kost het alleen batterij */
const dikte = (o, aan) => o.traverse(m => { if (m.geometry && m.geometry.attributes.aLaag && m.material.alphaMap) m.geometry.instanceCount = aan ? 3 : 1; });
const weg = g => g.traverse(o => { const vast = [glasDelen, bakDelen].flatMap(d => d ? [d.wand, d.water, d.rand] : []).concat(kijkDelen ? kijkDelen.in : []); if (o.geometry && !vast.includes(o.geometry) && o.geometry !== potGeo && o.geometry !== aardeGeo && o.geometry !== schaduwGeo) o.geometry.dispose(); });
const stek = (soort, k) => glas(soort, [k], null, true);
window.PLANT = { HOY, hoyRijp, hoyKnip, omlijn, randMaat, stek, plekken, knip, dikte, onder, kijkpot, bak, OUD, STIJL, nieuweWind, glas, rankMaat, rankWeg, nodes, Bouw, plant, pot, weg, POT, dobbel, eigen };
})();
