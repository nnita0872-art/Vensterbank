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
/* zachte ruis tussen 0 en 1, voor patronen die op echte bladeren lijken */
const ruis = z => { const T = new Float32Array(4096), r = dobbel(z); for (let i = 0; i < 4096; i++) T[i] = r(); const h = (x, y) => T[(x * 57 + y * 131 + (x * y & 63) * 7) & 4095]; return (x, y) => { const a = Math.floor(x), b = Math.floor(y); let f = x - a, g = y - b; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const p = h(a, b), q = h(a + 1, b), u = h(a, b + 1), v = h(a + 1, b + 1); return p + (q - p) * f + (u - p) * g + (p - q - u + v) * f * g; }; };
/* Bont blad, punt voor punt berekend. De vlekken volgen de zijnerven van de hoofdnerf naar de rand: brede banen, met rafelige korrelige randen en losse spetters.
   kleur(m, d) = kleur bij hoeveelheid bont m */
function bontVlak(c, z, S, fn) { const [k, x] = doek(S), d = x.createImageData(S, S), D = d.data; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = fn((i + .5) / S - .5, (j + .5) / S), a = (j * S + i) * 4; D[a] = q[0]; D[a + 1] = q[1]; D[a + 2] = q[2]; D[a + 3] = 255; } x.putImageData(d, 0, 0); c.drawImage(k, -.5, 0, 1, 1); }
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
