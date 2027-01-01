const pothosVorm = c => { c.beginPath(); c.moveTo(0, .075); c.bezierCurveTo(.04, .01, .17, -.01, .29, .09); c.bezierCurveTo(.46, .23, .45, .46, .33, .64); c.bezierCurveTo(.22, .8, .1, .89, .06, 1); c.bezierCurveTo(-.03, .9, -.19, .83, -.33, .64); c.bezierCurveTo(-.47, .44, -.46, .22, -.3, .09); c.bezierCurveTo(-.18, -.01, -.04, .01, 0, .075); };
const pothosHw = v => { const P = [[0, .1], [.03, .27], [.09, .39], [.2, .445], [.32, .455], [.45, .43], [.6, .365], [.75, .25], [.88, .13], [.96, .06], [1, .02]]; for (let i = 1; i < P.length; i++) if (v <= P[i][0]) return mix(P[i - 1][1], P[i][1], (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return .02; };
const pothosTex = () => bladTex([0, 1, 2, 3].map(q => { const n1 = ruis(501 + q * 7), n2 = ruis(733 + q * 5), n3 = ruis(911 + q * 3), veel = [.16, .52, .36, .02][q], K = ['#25591f', '#337026', '#43832d', '#76a437', '#b2c444', '#d9d15f', '#eee49a'].map(hexRgb), m3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], nerfY = x => .3 * x + .55 * x * x;
  return { vorm: pothosVorm, kleur(c) { bontVlak(c, q, 640, (x, y) => { const s = x < 0 ? 0 : 40, ax = Math.abs(x), v = y - nerfY(ax) + .012 * (n3(x * 22 + 9, y * 22) - .5), baan = n1(v * 6.5 + s, ax * 1.6 + 3), streep = n2(v * 34 + s, ax * 5), draad = n3(v * 120 + s, ax * 13), korrel = n1(x * 95 + 50, y * 95 + 7), groot = n2(x * 5 + 20, y * 5);
      const g = m3(m3(K[0], K[1], groot), K[2], .5 * n1(v * 15 + s, ax * 3 + 11) * (.5 + korrel * .5)); let m = (baan - (1 - veel * .85)) * 1.7 + (streep - .5) * 1.25 + (draad - .5) * .85 + (korrel - .5) * .3 + veel * .1; if (veel < .05) m -= .3; const sp = n3(x * 26 + v * 60 + 13, v * 150 + s) * .75 + korrel * .25; if (sp > .87 - veel * .1) m = Math.max(m, (sp - .8) * 1.5);
      const t = (a, b) => klem((m - a) / (b - a)); let k = m3(g, K[3], t(-.06, .04) * .85); k = m3(k, K[4], t(.1, .17)); k = m3(k, K[5], t(.34, .46)); return m3(k, K[6], t(.8, 1.05) * .8); }); },
  nerf(c, b) { lijn(c, [0, .07, 0, .5, .055, .98], b ? .02 : .009, b ? '#2c2c2c' : '#9dbf66', b ? 1 : .8);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = .1 + i * .088, l = pothosHw(y + .1) * .97; lijn(c, [0, y, s * l * .5, y + .15 * l, s * l, y + nerfY(l)], b ? .008 : .003, b ? '#6a6a6a' : '#5f9440', b ? .5 : .22); } if (b) { const r = dobbel(60 + q); vlekken(c, r, 60, '#a8a8a8', .2, .05); } } }; }), 2, 640);
/* ---------- pothos: elke stek wordt één rank die over de rand groeit en gaat hangen ---------- */
/* eerst een kroon van bladeren dicht bij elkaar op lange steeltjes, daarna een lange rank met een knoop om de paar cm */
function rankMaat(tak) { const dichter = mix(1, .7, STIJL.rustig), r = dobbel(zaad(tak)), h = r(), N = 9 + Math.floor(r() * 6), kroon = 4 + Math.floor(r() * 2), ruim = .85 + r() * .35, knopen = [.5]; for (let i = 1; i < N + 2; i++) knopen.push(knopen[i - 1] + (i < kroon ? .7 + r() * .5 : (3.1 + r() * 1.6) * ruim * dichter));
  const x = dobbel(zaad(tak) * 3 + 5), extra = Math.ceil(N * (OUD - 1)) + 1 + (tak.f || 0); for (let i = 0; i < extra; i++) knopen.push(knopen[knopen.length - 1] + (3.1 + x() * 1.6) * ruim * dichter);
  const n = uitF(tak) ? tak.f + tak.g * (N - .9) : 1.35 + tak.g * (N - .9), j = Math.min(knopen.length - 2, Math.floor(n)); return { r, h, knopen, kroon, n, N, len: mix(knopen[j], knopen[j + 1], n - j), vol: knopen[knopen.length - 1], s0: uitF(tak) ? knopen[tak.f - 1] + .6 : 0 }; }
/* De weg van de rank. Hij stuurt stap voor stap en kan per stap maar een klein beetje draaien (bocht = kleinste straal in cm),
   dus er komt nooit een knik in. Boven de plank remt hij op tijd af en landt hij vlak, voorbij de rand zakt hij door. */
function rankWeg(r, h0, vol, omg) {
  const st = .5, bocht = 3.6, max = st / bocht, kant = Math.sin(h0) < 0 ? -1 : 1, rand = POT.rand + .3, hoog = .24, r0 = 1 + r() * 1.8;
  const k0 = r(), k1 = r(), PR = omg && omg.glas ? 3.7 : POT.R, kruip0 = (k0 < .35 ? k1 * 3 : k0 < .65 ? 5 + k1 * 8 : 14 + k1 * 16) * mix(1, .12, STIJL.rustig), /* op een telefoon hangen ranken voor de plank langs in plaats van over de zijkant, anders vallen ze buiten beeld */ kruip = omg && omg.smal ? Math.min(kruip0, Math.max(0, (kant < 0 ? omg.l : omg.r) - 15)) : kruip0, lip = POT.rand - .6 - r() * 1.6, w1 = r() * 6, w2 = r() * 6, zw = (.1 + r() * .22) * mix(1, .35, STIJL.rustig), steil = 26 + r() * 22, { l, r: re } = omg || { l: 60, r: 60 };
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
  const { r, h, knopen, kroon, n, len: eind, vol, s0 } = rankMaat(tak), len = Math.max(eind, s0 + .8), rk = rodeTak(B, tak), sm = rk ? knopen[rk.m] + .6 : 1e9, exl = s => (tak.cut || []).reduce((e, c) => e + (s <= knopen[c[0]] + 1 ? c[1] * 3 : 0), 0), h0 = ([-36, 44, 4, -80, 84][nr] + h * 34 - 17) * D * mix(1, .62, STIJL.rustig), { alle, st, kant } = rankWeg(r, h0, vol - s0, B.omg), ru = STIJL.rustig, blader = (.88 + r() * .26) * mix(1, 1.1, ru), bont0 = r(), bont = tak.bo === undefined ? bont0 : tak.bo;
  /* soepelheid: een stuk dat vrij hangt zwaait meer dan een stuk dat op de rand of plank ligt */
  const los = []; let vr = 0; alle.forEach((q, i) => { const steun = q.y > POT.aarde - .6 ? Math.hypot(q.x, q.z) < POT.R + 1.2 : q.y < .8 && q.y > -.4 && q.z < POT.rand + .5; vr = steun ? vr * .8 : vr + st; los.push(Math.pow(vr / 42, 1.25)); });
  const zw = s => los[Math.max(0, Math.min(los.length - 1, Math.round((s - s0) / st)))] || 0;
  const op = s => { const f = klem((s - s0) / st, 0, alle.length - 1.001), j = Math.floor(f); return alle[j].clone().lerp(alle[j + 1], f - j); }, vast = Math.floor((len - s0) / st), pts = [...alle.slice(0, vast + 1), op(len)];
  /* stengel: geelgroen met lichte strepen in de lengte, dikker bij elke knoop */
  const streep = [lin('#a4c750'), lin('#8fb845'), lin('#9bc04b'), lin('#8ab342'), lin('#aecb58'), lin('#93bb47')], bruin = lin('#a8794a'), kurk = lin('#b99a5c'), jongst = lin('#9ccb52'), bij = (s, b) => { let m = 0; for (const x of knopen) { const d = 1 - Math.abs(s - x) / b; if (d > m) m = d; } return m; }, top = t => Math.min(1, t * len / (vast * st || 1));
  let kl = 0; S.buis(pts, t => { const s = Math.min(len, s0 + t * (pts.length - 1) * st), k = bij(s, .55); return mix(.25, .13, klem(1 - (len + exl(s) - s) / 10)) * (1 + .3 * k) * (t > .999 ? .25 : 1); }, (t, i) => { const s = s0 + t * (len - s0), k = i ? kl : (kl = bij(s, .3)); if (s > sm) return ROOD; return meng(meng(streep[i % 6], jongst, klem(1 - (len + exl(s) - s) / 7)), kurk, .55 * k * klem((len - s) / 5)); }, 8, t => zw(s0 + t * (len - s0)));
  knopen.forEach((plekje, i) => { if (i < (tak.f || 0)) { for (let q = 0; q < (i < kroon ? 14 : 17); q++) r(); return; } // zit nog aan de moederplant
    /* Een nieuw blad schuift strak opgerold uit de schede bij het vorige blad (a 0 tot 1), terwijl de stengel daar doorgroeit.
       Daarna rolt het uit (1 tot 1,8), en pas dan krijgt het zijn volle maat en steel. */
    const a = n - i + 1 + ouder(tak, i), s = Math.min(plekje, len); if (n - i + 1 <= .005) return; B.rd = S.rd = !!rk && i > rk.m; if (S.punten && S.omg && S.omg.snij && i >= (uitF(tak) ? tak.f : Math.max(2, kroon - 1)) && i < Math.floor(n)) S.punten.push({ id: tak.id, m: i, p: op(plekje + .6) }); const op0 = zacht(a / .3), P = op(s), dir = op(s + 1).sub(op(Math.max(0, s - 1))).normalize(), inKroon = i < kroon;
    const uit = V(P.x, 0, P.z + 1.2).normalize(), z = i % 2 ? 1 : -1, hang = inKroon ? 0 : klem((.35 - dir.y) / 1), plat = !inKroon && P.y > -.3 && P.y < 1 && P.z < POT.rand + .4 ? 1 : 0;
    let zij = dir.clone().cross(plat ? UP : uit).normalize().multiplyScalar(z); if (inKroon) { const h1 = h0 + (i - 1) * 1.25 * kant + r() * .7 - .35; zij = V(Math.sin(h1), 0, Math.cos(h1)); } else r();
    const groot = bladGroei(a), jong = 1 - zacht((a - 1.2) / 2.2), rol = 1 - zacht((a - 1) / .8), pl = (inKroon ? (5 + r() * 3.6) * mix(1, .8, ru) : (3.2 + r() * 2.4) * mix(1, .6, ru)) * (.1 + .9 * zacht((a - .75) / 1.7)) * op0;
    /* rustig: het blad kijkt naar voren en hangt als een dakpan over het volgende, zodat je weinig stengel ziet. Elk blad houdt wel zijn eigen scheve stand */
    const sch = hak(zaad(tak) + i * 7.3, 11) - .5, sch2 = hak(zaad(tak) + i * 3.1, 12) - .5, sch3 = hak(zaad(tak) + i * 5.7, 13) - .5;
    const pd = inKroon ? zij.clone().multiplyScalar(.5 + r() * .3).add(V(0, 1, 0)).normalize() : zij.clone().multiplyScalar(.85).addScaledVector(dir, .45).addScaledVector(uit, plat ? .1 : .4).add(V(r() * .2, plat ? .6 : .05, 0)).normalize();
    if (ru && !inKroon && !plat) pd.lerp(V(z * .75 + sch * .3, .1, .7).normalize(), ru).normalize();
    const vlak = V(pd.x, 0, pd.z).normalize(), k5 = r() * .5 - .25, T = vlak.clone().multiplyScalar(inKroon ? .8 : mix(.85, .45, hang)).add(V(k5, inKroon ? -.6 : mix(-.4, -.95, hang) * (plat ? .5 : 1), .18)), nn = UP.clone().multiplyScalar(mix(1, .3, hang)).addScaledVector(uit, mix(.35, 1, hang)).add(V(r() * .6 - .3, 0, .35));
    if (ru) { const zx = inKroon ? zij.x : z; T.normalize().lerp(inKroon ? V(zx * .75 + sch * .5, -.75 + sch3 * .3, .5) : V(zx * .3 + sch * .6, -1, .3 + sch3 * .2), ru).normalize(); nn.normalize().lerp(inKroon ? V(zx * .45 + sch2 * .5, .55, .9) : V(zx * .22 + sch2 * .7, .32, 1), ru).normalize(); }
    const spies = inKroon ? UP.clone().addScaledVector(zij, .28) : dir.clone().addScaledVector(pd, .38).add(V(0, .12, 0)); if (rol > 0) T.lerp(spies.clone().normalize(), zacht(rol * 1.3));
    /* de steel buigt eerst omhoog naar het licht en knikt dan bij het blad naar beneden */
    const top0 = P.clone().addScaledVector(pd, pl * .86).add(V(0, pl * (inKroon ? .05 : plat ? .1 : .3), 0)); if (inKroon) top0.addScaledVector(zij, pl * .16); const steelPt = metKnik(boog(P, P.clone().addScaledVector(pd, pl * .5).add(V(0, -pl * (inKroon ? 0 : .08), 0)), top0, 7), T, (.35 + .75 * groot) * mix(1, .3, rol)), E = steelPt[steelPt.length - 1].clone();
    const L = blader * (inKroon ? 5.7 + r() * 1.5 : 5.5 + r() * 1.5 + Math.min(18, i) * .13) * groot, kies = r(), q = bont < .3 ? (kies < .6 ? 3 : 0) : bont > .75 ? (kies < .6 ? 1 : 2) : Math.floor(kies * 4);
    const dun = .5 + .5 * groot, st0 = lin('#8fb845'), st1 = lin('#a5c956');
    const w = B.blad({ nm: tak.id + '.' + i, steel: steelPt, at: E, T, N: nn, L, W: L * (.8 + r() * .08) * mix(1, .3, zacht(rol)), krimp: mix(1, .3, zacht(rol)), hw: pothosHw, nerf: { S, krom: .055, r: .125 * .8 * dun * op0, kl: t => meng(meng(st1, lin('#a9c56a'), t), jongst, jong) }, gew: zw(s) + pl * .02, att: .08, nu: 8, nv: 10, vak: [q % 2 * .5, (q >> 1) * .5, .5], tint: tintje(r, jong * .75), buig: .3 + r() * .7, vouw: .22 + r() * .2, golf: .022, fase: r() * 6, rol });
    /* De steel is bij de voet bijna zo dik als de stengel en heeft een goot met vliezige randen: daar is het volgende blad uit gekomen. Die randen drogen later bruin in. */
    const Rs = mix(.25, .13, klem(1 - (len + exl(s) - s) / 10)) * 1.15, droogS = zacht((a - 2.6) / 2.4); steel(S, meeschuiven(steelPt, w), .125 * dun * op0, Rs * Math.min(1, op0 * (.35 + .65 * zacht(a / 1.6))), dir, t => meng(meng(st0, st1, t), jongst, jong), t => zw(s) + pl * .02 * t, { schede: a > .9 ? (.62 + .1 * hak(i, 8)) * zacht((a - .9) / .5) : 0, droog: droogS, wijd: mix(1.5, 1, zacht((a - 1.2) / 1)), boven: dir.clone().addScaledVector(pd, -.2), id: tak.id + i }); r();
    if (a > 1.2) knoopring(S, P, dir, Rs * 1.16, () => meng(st0, lin('#94683f'), zacht((a - 2) / 2.5) * .85), zw(s));
    /* luchtwortels: stevige bruine stompjes tegenover het blad, op de meeste knopen één, soms een lange */
    if (!inKroon) { const w3 = zacht((a - 1.1) / 1.8), k = r(), k2 = r(), k3 = r(), lang = k2 < .16 && !plat; if (k < .82 && w3 > .02) { const weg = (plat ? V(0, -.5, 0) : uit.clone().multiplyScalar(-.15)).addScaledVector(zij, -1).addScaledVector(dir, .25).normalize(), le = (lang ? 3 + k3 * 2 : 1.15 + k3 * .9) * w3, m = P.clone().addScaledVector(weg, le * .55), e = m.clone().addScaledVector(weg, le * .35).add(V((k2 - .5) * .5 * le, -le * (lang ? .6 : .22), 0)); if (plat) { e.y = Math.max(e.y, .1); m.y = Math.max(m.y, .1); }
      S.buis(boog(P, m, e, 5), t => (lang ? .1 : .125) * (1.25 - .65 * t) * Math.min(1, w3 * 1.5), t => meng(kurk, bruin, klem(t * 1.6)), 6, () => zw(s)); } }
  }); B.rd = S.rd = false;
}
