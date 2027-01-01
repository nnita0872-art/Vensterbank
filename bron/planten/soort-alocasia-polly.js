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
/* alocasia polly: een paar stevige stelen recht uit de knol, het blad hangt eraan met de punt naar beneden */
const ALO = { knik: 1.3, dikker: .12, N: 6, n0: 1.3, ver: 3.3, klein: .8, stam: 1.8, dik: .95, voet: '#7a5b3c', steel: ['#8fa35c', '#a9bd78'], streep: '#7d6a4c', vlek: .45, st: [.32, .17], schede: 1, vlies: 2.6, pl: [6, 8.6, 11.8, 15, 17.8, 20.2], L: [6.6, 8.2, 10.4, 12.4, 14, 15.2], W: .66, att: .235, el: 62, jong: .5, buig: .5, vouw: .13, golf: .02, vak: () => [0, 0, 1],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.62).add(V(a * .24 - .12, -.8, .16)), UP.clone().multiplyScalar(.5).addScaledVector(hd, .5).add(V(b * .3 - .15, 0, .72))] };
const alocasia = (B, S, t, nr) => rozet(B, S, t, nr, ALO);
