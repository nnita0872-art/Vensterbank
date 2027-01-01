/* calathea zebrina: lichtgroen fluweel met brede donkere banen die bij de rand uitwaaieren */
const calaVorm = c => { c.beginPath(); c.moveTo(0, .0); c.bezierCurveTo(.17, .02, .47, .2, .47, .5); c.bezierCurveTo(.47, .76, .2, .92, .02, 1); c.bezierCurveTo(-.18, .93, -.47, .77, -.47, .48); c.bezierCurveTo(-.47, .2, -.17, .02, 0, 0); };
const calaTex = () => bladTex([0, 1].map(q => ({ vorm: calaVorm,
  kleur(c, r) { verloop(c, '#9cc46a', '#7fae55', .5); vlekken(c, r, 60, '#b4d47e', .25, .05);
    const N = 11 + q; for (const s of [-1, 1]) for (let i = -1; i < N; i++) { const y = .035 + (i + (s > 0 ? .25 : 0) + r() * .16) / N * .97, br = .4 / N * (1 + r() * .25), op = .1 + .05 * r();
      /* een baan bestaat uit veel fijne streepjes, daardoor krijgt hij een zachte fluweelrand */
      for (let j = 0; j < 70; j++) { const h = (r() + r() - 1), y0 = y + h * br * .55, uit = .3 + r() * .2, y1 = y0 + op + h * br * (.95 + (Math.abs(h) > .5 ? .5 : 0)); lijn(c, [s * (.028 + Math.abs(h) * .03), y0, s * uit * .5, y0 + op * .22, s * uit, y1], .0075, ['#1f5230', '#265c33', '#1a472b'][j % 3], .5); } } },
  nerf(c, b) { lijn(c, [0, 0, 0, .5, .015, .99], b ? .035 : .026, b ? '#333' : '#c3dc93', b ? 1 : .95); for (let i = 0; i < 24; i++) for (const s of [-1, 1]) lijn(c, [0, .02 + i * .04, s * .22, .05 + i * .04, s * .47, .15 + i * .04], b ? .009 : .004, b ? '#666' : '#a6cb78', b ? .5 : .14); }
})), 2, 640);
/* calathea zebrina: dichte pol, lange stelen en langwerpige bladeren die wat overhangen */
const CALA = { tijd: 7500, knik: 1.1, dikker: .35, N: 8, n0: 1.4, ver: 3.5, klein: .84, stam: .5, dik: .55, voet: '#8a7350', steel: ['#7f9a4a', '#9dbb62'], streep: '#6d8740', vlek: .4, st: [.2, .14], schede: 1.1, vlies: 2, pl: [3.8, 5.6, 7.6, 9.6, 11.6, 13.2, 14.6, 15.6], L: [6.3, 7.8, 9.4, 11, 12.2, 13.2, 14, 14.4], W: .47, att: .01, el: 60, jong: .55, buig: 1.0, vouw: .16, golf: .03, vak: i => [i % 2 * .5, 0, .5],
  stand: (hd, a, b) => [hd.clone().multiplyScalar(.95).add(V(a * .3 - .15, .12 - b * .4, .1)), UP.clone().addScaledVector(hd, .1).add(V(b * .4 - .2, 0, .95))] };
const calathea = (B, S, t, nr) => rozet(B, S, t, nr, CALA);
