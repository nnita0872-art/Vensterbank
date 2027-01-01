/* zamioculcas: gladde, dikke blaadjes met een puntje */
const zamioTex = () => bladTex([{
  vorm: c => { c.beginPath(); c.moveTo(0, .0); c.bezierCurveTo(.16, .05, .47, .26, .47, .52); c.bezierCurveTo(.46, .74, .16, .9, .02, 1); c.bezierCurveTo(-.14, .9, -.47, .73, -.47, .5); c.bezierCurveTo(-.47, .25, -.16, .05, 0, 0); },
  kleur(c, r) { verloop(c, '#3c7a33', '#2a5f28', .45); vlekken(c, r, 60, '#234f22', .2, .07); vlekken(c, r, 40, '#569545', .18, .06); },
  nerf(c, b) { lijn(c, [0, 0, 0, .5, .015, .98], b ? .05 : .03, b ? '#3a3a3a' : '#7fae5c', b ? .9 : .75); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) lijn(c, [0, .1 + i * .11, s * .2, .16 + i * .11, s * .44, .3 + i * .11], b ? .012 : .008, b ? '#6a6a6a' : '#4c8a40', b ? .4 : .3); }
}], 1, 512);
/* ---------- zamioculcas: één knol waar alle takken uit komen, naar alle kanten. Elke tak is onderaan dik en wordt naar boven steeds dunner,
   met onderaan een kaal stuk en daarboven losse blaadjes. Een nieuwe tak komt als lichtgroene speer op en vouwt van onder naar boven open. ---------- */
const zamioN = g => .9 + g * 9.2;
function zamio(B, S, tak, nr) {
  const r = dobbel(tak.id), [x, z] = plekje(nr, r, 3), sp = r() < .5 ? 1 : -1, dr = r() * 6.28, n = zamioN(tak.g), weg = tak.weg || [], rk = rodeTak(B, tak), groot = .45 + .55 * klem(tak.g);
  const mo = uitF(tak) && (() => { const q = dobbel(zaad(tak)); plekje(0, q, 3); const s = q() < .5 ? 1 : -1, d = q() * 6.28; for (let k = 0; k < tak.f * 6; k++) q(); return { j: [q(), q(), q(), q(), q(), q()], az: d + s * tak.f * 137.5 * D }; })();
  for (let i = 0; i < 16 + weg.length; i++) {
    const j0 = [r(), r(), r(), r(), r(), r()], vanM = mo && !i, j = vanM ? mo.j : j0, a = i ? (tak.glas ? 0 : n - i) : vanM && tak.f ? tak.lf + n - .9 : 9, rt = vanM ? dobbel(zaad(tak) * 31 + tak.f) : dobbel(tak.id * 31 + i); if (a <= .005) break; if (weg.includes(i)) continue; const ii = i || tak.f || tak.v || 0, ig = vanM ? tak.f : i; B.rd = S.rd = !!rk && rk.m === i;
    const op0 = zacht(a / .3), az = tak.glas ? .5 - j[0] : (vanM ? mo.az : dr + sp * i * 137.5 * D) + j[0] * .6, hd = V(Math.sin(az), 0, Math.cos(az)), vol = ii ? 7.5 + Math.min(ii, 7) * 2.35 + Math.min(6, Math.max(0, ii - 7)) * 1.15 : 6, lb = ii ? 0 : Math.max(0, Math.min(5, Math.round(tak.lb || 0))), l0 = vol * (.82 + j[1] * .36) * (lb ? .42 + lb * .1 : 1), l = l0 * (.88 * zacht(a / 1.7) + .12 * klem((a - 1.5) / 5)), jong = ig ? 1 - zacht((a - .9) / 1.5) : 0;
    /* jonge takken staan recht, oudere leunen naar buiten; de ene veel meer dan de andere, en die aan de raamkant wat minder */
    const wijd = (ig ? 10 + j[2] * 46 : 8) * (hd.z < -.3 ? .55 : 1), leun = mix(4, wijd, zacht(a / 3.4)) * D, kaal = ig ? .3 + j[5] * .1 : .42;
    const p = V(x, POT.aarde - .5, z).addScaledVector(hd, i ? (.4 + Math.min(i, 9) * .19) * groot : 0), pts = [p.clone()], K = 16; for (let k = 0; k < K; k++) { const h = leun * (.7 + .75 * Math.pow(k / K, 1.3)) + Math.sin(k * .5 + j[3] * 6) * .03; p.addScaledVector(hd, Math.sin(h) * l / K); p.y += Math.cos(h) * l / K; p.z = Math.max(p.z, -7); pts.push(p.clone()); }
    const opzij = B.weg && B.weg.get(tak.id + '.' + i); if (opzij) pts.forEach((q, k) => q.addScaledVector(V(...opzij.w), buigt(k / K)));
    const op = t => { const f = klem(t) * (K - .001), k = Math.floor(f); return pts[k].clone().lerp(pts[k + 1], f - k); }, gew = t => B.hoogGew(op(t)) * .8, dik = ii ? .5 + .055 * Math.min(ii, 9) : .5; if (S.punten && S.omg && S.omg.snij && a > 1.6 && nodes('zamio', tak) > 2) S.punten.push({ id: tak.id, m: i, p: op(Math.min(.42, (2.6 + i % 3 * 2.1) / l)) });
    S.buis(pts, t => op0 * dik * (.12 + .42 * Math.pow(1 - t, 1.9) + (i ? .72 : .02) * Math.exp(-Math.pow((t * l - .2) / 1.5, 2))), (t, k) => meng(meng(lin('#5d8a45'), lin('#4f7f3a'), t), jong > .02 ? lin('#a8cf5a') : lin('#3f6635'), jong > .02 ? jong : hak(i * 7 + Math.round(t * K * 1.5), k) > .72 ? .45 : 0), 9, gew);
    /* de tak draait om zijn as: van sommige zie je de blaadjes van voren, van andere van opzij */
    const m = ii ? Math.round(l0 / 1.5) + 2 : lb ? lb - 1 : 4, draai = (j[4] - .5) * (tak.glas ? .6 : 2.5), blad = ii ? 2.5 + Math.min(ii, 8) * .24 : 3;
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
