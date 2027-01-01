/* ---------- mesh-bouwer: alle bladeren en stelen van één pot in twee meshes ---------- */
const STIJL = { licht: 0, fijn: 0, natuur: 0, schoon: 1, rustig: .25, polly: 1, groei: 1, zamio: 1, vel: 1, orbea: 2, kerrii: 1 }, hak = (a, n) => { const x = Math.sin(a * 91.7 + n * 37.1) * 43758.5; return x - Math.floor(x); };
const ROOD = [.6, .07, .055];
/* Snoeien: tak.cut = [[tot en met welk blad, hoeveel ouder die bladeren zijn dan ze lijken]]. Zo houden de bladeren onder de snede hun maat. */
const ouder = (tak, i) => (tak.cut || []).reduce((e, c) => e + (i <= c[0] ? c[1] : 0), 0), laatste = tak => (tak.cut || []).reduce((m, c) => Math.max(m, c[0]), -1);
/* Een geknipte stek onthoudt waar hij vandaan komt en wordt daarom precies zo getekend als hij aan de moederplant zat:
   z = van welke plant, f = eerste node (of welke tak) van die plant, ni = hoeveel nodes er bij het knippen waren, dk = hoeveel planten er toen in de pot stonden,
   lf = leeftijd van de tak (zamioculcas), kl en nk = hoe groot en op welke plek een jong plantje stond (pilea, calathea). d = niet aangeslagen */
/* Uitlopen na het knippen. Een snede is [na welke node, hoeveel ouder, 1]. Die 1 betekent: de top groeit niet recht door, maar er komt een nieuwe scheut uit het oksel van die node.
   De stam zelf houdt op bij een stompje met een ingedroogd snijvlak. Snedes van vroeger hebben geen 1: die planten blijven dus precies zoals ze waren.
   scheut() geeft de weg van de stengel: voorbij de node gaat hij eerst opzij naar buiten (kant) en daarna weer zijn eigen kant op */
const sneden = (tak, F = 0) => STIJL.groei ? (tak.cut || []).filter(c => c[2] && c[0] >= F) : [], scheut = (op, sn, plaats, kant, ver, los = 1.6) => !sn.length ? op : (h, tot = 1e9) => { const p = op(h); for (const c of sn) { const e = h - plaats(c[0]); if (e > 0 && c[0] < tot) p.addScaledVector(kant(c[0]), ver * (1 - Math.exp(-e / los))); } return p; };
const stukken2 = (a, b, sn, plaats) => { const g = [a, ...sn.map(c => plaats(c[0])).filter(x => x > a + .02 && x < b).sort((x, y) => x - y), b]; return g.slice(1).map((e, i) => [g[i], e]); };
/* het stompje boven de node: eerst vers en groen, later bruin en ingedroogd */
function stomp(S, P, d, R, kl, oud, gew) { const bruin = lin('#8a6a48'), vers = lin('#d8dcae'); S.buis([0, .35, .7, .93, 1].map(q => P.clone().addScaledVector(d, q * (R * 1.1 + .22))), t => R * [1, .98, mix(.97, .86, oud), mix(.9, .68, oud), .04][Math.round(t * 4)], t => t > .9 ? meng(vers, bruin, .25 + .75 * oud) : meng(kl, bruin, oud * zacht(t * 1.3)), 10, () => gew); }
const zaad = tak => tak.z || tak.id, uitF = tak => tak.f !== undefined;
/* pl = het vaste plekje van een plant in zijn pot. Haal je er een plant uit, dan blijven de andere zo precies staan waar ze stonden */
const vakVan = (t, i) => t.pl === undefined ? i : t.pl, vrijVakje = l => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find(v => !l.some((t, i) => vakVan(t, i) === v)) ?? l.length;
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
    let { L, W } = o; if (o.krimp) W /= o.krimp; if (this.fijn) o = { ...o, nu: Math.max(16, o.nu * 2 & ~1), nv: Math.max(20, Math.round(o.nv * 1.7)) }; const { at, att, vak = [0, 0, 1] } = o, tint = this.rd ? [17, .1, .16] : this.dd ? meng(o.tint, [3.1, .62, .3], .85) : o.tint, b = this.p.length / 3, nat = STIJL.natuur, h1 = nat ? hak(o.fase || 0, 1) : 0, h2 = nat ? hak(o.fase || 0, 2) : 0, h3 = nat ? hak(o.fase || 0, 3) : 1, vlek = h3 < .16;
    const nu = o.nu + (STIJL.fijn ? 4 : 0), nv = o.nv + (STIJL.fijn ? 6 : 0); if (nat) { L *= .8 + h1 * .4; W *= .8 + h1 * .4; }
    (this.delen = this.delen || []).push(b); const T = this.dd ? o.T.clone().normalize().lerp(V(0, -1, .12), .72).normalize() : o.T.clone().normalize(), N = o.N.clone().addScaledVector(T, -o.N.dot(T)).normalize(), X = T.clone().cross(N); if (nat) { const d = (h2 - .5) * 1.1 * (1 - (o.rol || 0)); X.applyAxisAngle(T, d); N.applyAxisAngle(T, d); }
    const k = (o.rol || 0) * 5.8 / W, q = (o.buig || .001) * (nat ? .6 + h1 * 1.1 : 1) / L, f = o.vouw || 0, cup = o.bol || 0, kr = o.rand || 0, rp = (o.golf || 0) * (nat ? 2.2 : STIJL.fijn ? 1.5 : 1), fase = o.fase || 0;
    const spiraal = o.krimp && o.rol > .001 ? this.rolvorm(o, W, nu, nv) : null;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = j / nv, u = (i / nu - .5) * (spiraal && o.snij ? Math.min(1, 1.97 * o.snij(v)) : o.nauw ? Math.min(1, o.nauw(v)) : 1), x = u * W, t = (v - att) * L * (spiraal ? 1 - zacht(o.rol * 1.5) * (1 - zacht((v - att + .02) / .07)) : 1); let x1 = x, z = 0;
      if (spiraal) { const p = spiraal[j][i]; x1 = p[0]; z += p[1]; }
      else if (k > .001) { x1 = Math.sin(x * k) / k; z += (1 - Math.cos(x * k)) / k; }
      let ye = 0; const y0 = Math.sin(q * t) / q; z -= (1 - Math.cos(q * t)) / q;
      z += f * Math.abs(x) - cup * (x * x + t * t) / L + rp * Math.sin(v * 13 + fase + (u > 0 ? 1.7 : 0)) * u * u * 4 * W;
      if (kr) { const h = Math.atan2(t, x), d = (x * x + t * t) / (L * L) * 4; z += kr * L * d * (.6 * Math.sin(h * 2 + fase * 2) + .4 * Math.sin(h * 3 + fase * 5) + .25 * Math.sin(h * 7 + fase * 3)) - .02 * L * Math.exp(-d * 14); }
      if (o.vervorm) { const d = o.vervorm(u, v, L, W); x1 += d[0]; ye += d[1]; z += d[2]; }
      if (this.rd) (this.rood = this.rood || new Set()).add(this.p.length / 3);
      this.p.push(at.x + X.x * x1 + T.x * (y0 + ye) + N.x * z, at.y + X.y * x1 + T.y * (y0 + ye) + N.y * z, at.z + X.z * x1 + T.z * (y0 + ye) + N.z * z);
      const m = .004; this.u.push(vak[0] + vak[2] * mix(m, 1 - m, u + .5), 1 - (vak[1] + vak[2] * mix(m, 1 - m, v))); this.c.push(...(vlek && v > .8 ? meng(tint, [tint[0] * 1.9, tint[1] * .75, tint[2] * .5], zacht((v - .8) * 5)) : tint)); this.w.push(o.gew === undefined ? this.hoogGew(at) : o.gew, Math.hypot(t, x) * .1, fase * 3);
      if (i < nu && j < nv) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.i.push(a, a + 1, d, a + 1, d + 1, d); }
    }
    const duw = o.vast ? V(0, 0, 0) : this.duw(b, at, nu, nv);
    /* de steel loopt onder het blad door als hoofdnerf en wordt naar de punt toe steeds dunner. Zo zit een blad altijd echt vast aan zijn steel */
    if (o.nerf) { const { S, r, kl, tot = .8, krom = 0 } = o.nerf, pt = [], P = this.p, haal = j => { const v = j / nv, c = klem((.5 + krom * v * v) * nu, 0, nu - 1), k = Math.floor(c), q = (b + j * (nu + 1) + k) * 3, f = c - k; return V(mix(P[q], P[q + 3], f), mix(P[q + 1], P[q + 4], f), mix(P[q + 2], P[q + 5], f)); }; for (let j = Math.ceil(att * nv); j <= nv * tot; j++) pt.push(haal(j)); if (pt.length > 2) { const e = at.clone().add(duw); pt.unshift(e); if (pt[1].distanceTo(e) < .02) pt.splice(1, 1); const n = pt.length - 1, j0 = nv * tot + .001 | 0, P = this.p, mid = nu / 2, pak = (j, k) => { const q = (b + j * (nu + 1) + k) * 3; return V(P[q], P[q + 1], P[q + 2]); };
      /* een sterk gekruld blad: de nerf volgt de onderkant op elke plek, en niet de stand van het hele blad */
      const onder = i => { if (!o.vervorm || !i) return N; const j = klem(j0 - n + i, 1, nv - 1), q = pak(j, mid + 1).sub(pak(j, mid - 1)).cross(pak(j + 1, mid).sub(pak(j - 1, mid))); return q.lengthSq() > 1e-9 ? q.normalize().lerp(N, 1 - zacht(i / 4)).normalize() : N; };
      if (o.nerf.glad) { /* de steel gaat in één lijn over in de hoofdnerf: zelfde dikte en kleur aan het begin, en de nerf ligt half in het blad */ const k0 = o.nerf.k0, W0 = o.nerf.dik || 0, rr = t => r * mix(1, .14, Math.pow(t, .75)); S.buis(pt.map((p, i) => p.clone().addScaledVector(onder(i), -(rr(i / n) * .8 + W0) * zacht(i / 2.5))), rr, (t, q) => k0 ? meng(k0, kl(t, q), zacht(t / .22)) : kl(t, q), this.fijn ? 10 : 5, () => o.gew === undefined ? 0 : o.gew); return duw; }
      S.buis(pt.map((p, i) => p.addScaledVector(onder(i), -(r * mix(1, .3, Math.pow(i / n, .6)) + (o.vervorm ? .0015 : .012) * L * Math.min(1, i)))), t => r * mix(1, .16, Math.pow(t, .6)), t => kl(t), this.fijn ? 8 : 5, () => o.gew === undefined ? 0 : o.gew); } }
    return duw;
  }
  /* Een nieuw blad zit als een spiraal om zijn hoofdnerf gerold: de ene helft binnenin, de andere er strak omheen. Bij het openen laat eerst de buitenste rand los,
     daarna pas de binnenste helft. hw(v) = halve breedte van het blad op hoogte v, zodat de rol naar de punt toe vanzelf dun wordt */
  /* snij(v) = zelfde breedte, maar dan volgt ook het rooster de bladrand: dan is de rand van een opgerold blad glad */
  rolvorm(o, W, nu, nv) { const open = 1 - o.rol, hw = o.snij || o.hw || (v => .48 * Math.pow(Math.sin(Math.PI * klem(v, .02, .98)), .6)), uit = [], m = nu / 2, fijn = 6; for (let j = 0; j <= nv; j++) { const v = j / nv, sm = o.snij ? Math.min(1, 1.97 * hw(v)) : 1, H = Math.max(o.snij ? .03 : .1, hw(v)) * W, rij = Array(nu + 1); rij[m] = [0, 0];
      for (const kant of [1, -1]) { let h = 0, px = 0, pz = 0; for (let i = 1; i <= m; i++) { for (let f = 0; f < fijn; f++) { const x = (i - 1 + (f + .5) / fijn) / nu * W * sm, d = x / H, ds = W * sm / nu / fijn, R = H * mix(o.strak || 1, 1, zacht(open * 1.3)) * mix(.1 + .9 * zacht(v / .2), 1, zacht(open * 1.6)) * (kant > 0 ? .165 + .045 * d : .155 - .06 * Math.min(1, d)), los = kant > 0 ? zacht(open * 2.1 - (1 - Math.min(1, d)) * .75) : zacht(open * 1.75 - .28 - Math.min(1, d) * .5), ka = (1 - los) / R; h += ka * ds; px += Math.cos(h) * ds; pz += Math.sin(h) * ds; } rij[m + kant * i] = [kant * px, pz]; } }
      uit.push(rij); } return uit; }
  buis(pt, straal, kleur, m = 7, gew) {
    if (this.droog) { if (!this.begin) this.begin = pt[0].clone(); if (this.lijnen && !this.los) this.lijnen.push(pt.map(p => [p.x, p.y, p.z])); return; }
    if (!this.begin) this.begin = pt[0].clone(); (this.delen = this.delen || []).push(this.p.length / 3); if (this.starts && pt[0].y < POT.aarde + 1.4 && pt.length > 1) this.starts.push({ p: pt[0].clone(), d: pt[1].clone().sub(pt[0]).normalize(), r: straal(0), c: kleur(0, 0) });
    if (this.fijn) { m = Math.max(m, 12); } const b = this.p.length / 3, n = pt.length; let ref = V(1, 0, 0);
    for (let j = 0; j < n; j++) {
      const d = pt[Math.min(n - 1, j + 1)].clone().sub(pt[Math.max(0, j - 1)]).normalize(); if (Math.abs(d.dot(ref)) > .95) ref = V(0, 0, 1);
      const x = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), y = d.clone().cross(x), r = straal(j / (n - 1)), _ = ref = x;
      for (let i = 0; i < m; i++) { const c = this.rd ? ROOD : this.dd ? meng(kleur(j / (n - 1), i), DOOD, .8) : kleur(j / (n - 1), i); if (c === ROOD) (this.rood = this.rood || new Set()).add(this.p.length / 3); const h = i / m * 2 * Math.PI, cs = Math.cos(h) * r, sn = Math.sin(h) * r;
        this.p.push(pt[j].x + x.x * cs + y.x * sn, pt[j].y + x.y * cs + y.y * sn, pt[j].z + x.z * cs + y.z * sn); this.u.push(0, 0); this.c.push(...c); this.w.push(gew ? gew(j / (n - 1)) : this.hoogGew(pt[j]), 0, 0);
        if (j < n - 1) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; this.i.push(a, e, a + m, e, e + m, a + m); } }
      /* van dichtbij is elk uiteinde dicht en een beetje bol */
      if (this.fijn && j === n - 1) { const c0 = this.p.length / 3, e = pt[j].clone().addScaledVector(d, r * .45), k = this.rd ? ROOD : this.dd ? DOOD : kleur(1, 0); if (k === ROOD) (this.rood = this.rood || new Set()).add(c0); this.p.push(e.x, e.y, e.z); this.u.push(0, 0); this.c.push(...k); this.w.push(gew ? gew(1) : this.hoogGew(pt[j]), 0, 0); for (let i = 0; i < m; i++) this.i.push(c0 - m + i, c0 - m + (i + 1) % m, c0); }
    }
  }
  /* Een stengel met een eigen doorsnede: straal(t, hoek) en kleur(t, hoek), waarbij hoek dezelfde richting heeft als de stand van de bladeren (0 = naar voren). Loopt boven dicht in een puntje */
  profiel(pt, straal, kleur, m, gew) { const n = pt.length; if (this.droog) return this.buis(pt, t => straal(t, 0), () => kleur(0, 0), 6, gew); if (!this.begin) this.begin = pt[0].clone(); (this.delen = this.delen || []).push(this.p.length / 3); if (this.starts && pt[0].y < POT.aarde + 1.4) this.starts.push({ p: pt[0].clone(), d: pt[1].clone().sub(pt[0]).normalize(), r: straal(0, 0), c: kleur(0, 0) });
    const b = this.p.length / 3, zet = (q, c, w) => { c = this.rd ? ROOD : c === ROOD ? c : this.dd ? meng(c, DOOD, .8) : c; if (c === ROOD) (this.rood = this.rood || new Set()).add(this.p.length / 3); this.p.push(q.x, q.y, q.z); this.u.push(0, 0); this.c.push(...c); this.w.push(w, 0, 0); }; let ref = V(1, 0, 0), d;
    for (let j = 0; j < n; j++) { const t = j / (n - 1); d = pt[Math.min(n - 1, j + 1)].clone().sub(pt[Math.max(0, j - 1)]).normalize(); const x = ref = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), y = d.clone().cross(x), w = gew(t); for (let i = 0; i < m; i++) { const h = i / m * 6.28318, R = straal(t, h); zet(pt[j].clone().addScaledVector(x, Math.sin(h) * R).addScaledVector(y, -Math.cos(h) * R), kleur(t, h), w); if (j < n - 1) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; this.i.push(a, a + m, e, e, a + m, e + m); } } }
    const c0 = this.p.length / 3; zet(pt[n - 1].clone().addScaledVector(d, straal(1, 0) * .8), kleur(1, 0), gew(1)); for (let i = 0; i < m; i++) this.i.push(c0 - m + i, c0, c0 - m + (i + 1) % m); }
  /* een houtige stam met schorstextuur. pt = middelpunten, straal(t, hoek), kleur(t, hoek) = tint over de schors, hoog(t) = cm langs de stam */
  bast(pt, straal, kleur, hoog, m = 20) {
    if (!this.begin) this.begin = pt[0].clone(); if (this.droog) { if (this.lijnen) this.lijnen.push(pt.map(p => [p.x, p.y, p.z])); return; } (this.delen = this.delen || []).push(this.p.length / 3); if (this.starts && pt[0].y < POT.aarde + 1.4) this.starts.push({ p: pt[0].clone(), d: pt[1].clone().sub(pt[0]).normalize(), r: straal(0, 0), c: lin('#6a4434') });
    const b = this.p.length / 3, n = pt.length, apart = this.rd || this.dd; for (let j = 0; j < n; j++) { const t = j / (n - 1); for (let i = 0; i <= m; i++) { const h = i % m / m * 6.28318, R = straal(t, h), k0 = kleur(t, h), c = this.rd || k0 === ROOD ? ROOD : this.dd ? DOOD : k0, kaal = apart || c === ROOD; if (c === ROOD) (this.rood = this.rood || new Set()).add(this.p.length / 3); this.p.push(pt[j].x + Math.sin(h) * R, pt[j].y, pt[j].z + Math.cos(h) * R); this.u.push(kaal ? 0 : .06 + .93 * i / m, kaal ? 0 : hoog(t) / 4.2); this.c.push(...c); this.w.push(this.hoogGew(pt[j]), 0, 0); if (i < m && j < n - 1) { const a = b + j * (m + 1) + i, e = a + m + 1; this.i.push(a, a + 1, e, a + 1, e + 1, e); } } }
  }
  /* een gladde of kurkige stam met een eigen vorm: straal en kleur hangen af van rij en hoek (0 = naar voren). Boven en onder dicht. */
  huid(pt, straal, kleur, m, dop) {
    if (!this.begin) this.begin = pt[0].clone(); if (this.droog) { if (this.lijnen) this.lijnen.push(pt.map(p => [p.x, p.y, p.z])); return; } (this.delen = this.delen || []).push(this.p.length / 3); const b = this.p.length / 3, n = pt.length;
    const zet = (x, y, z, c, w) => { c = this.rd ? ROOD : c === ROOD ? c : this.dd ? meng(c, DOOD, .8) : c; if (c === ROOD) (this.rood = this.rood || new Set()).add(this.p.length / 3); this.p.push(x, y, z); this.u.push(0, 0); this.c.push(...c); this.w.push(w, 0, 0); };
    for (let j = 0; j < n; j++) { const w = this.hoogGew(pt[j]); for (let i = 0; i < m; i++) { const h = i / m * 6.28318, R = straal(j, h); zet(pt[j].x + Math.sin(h) * R, pt[j].y, pt[j].z + Math.cos(h) * R, kleur(j, h, i), w); if (j < n - 1) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; this.i.push(a, e, a + m, e, e + m, a + m); } } }
    for (const j of [0, n - 1]) { const c = this.p.length / 3, R = straal(j, 0); zet(pt[j].x, pt[j].y + (j ? .12 : -.12) * R, pt[j].z, kleur(j, 0, 0) === ROOD ? ROOD : dop, this.hoogGew(pt[j])); for (let i = 0; i < m; i++) { const a = b + j * m + i, e = b + j * m + (i + 1) % m; j ? this.i.push(a, e, c) : this.i.push(e, a, c); } }
  }
  /* een stam met een eigen stukje textuur uit de bladplaat (vak). S = de mesh van de stelen, die onthoudt alleen waar hij staat. Om de per cm spiegelt de textuur, zodat hij doorloopt */
  schors(S, pt, straal, kleur, m, vak, ys, per) {
    if (S.droog) return S.huid(pt, straal, kleur, m); if (this.lijst) return; if (!S.begin) S.begin = pt[0].clone(); (this.hout = this.hout || new Set()).add(this.p.length / 3); (this.delen = this.delen || []).push(this.p.length / 3); const b = this.p.length / 3, n = pt.length;
    for (let j = 0; j < n; j++) { const w = this.hoogGew(pt[j]), q = ys[j] / per, v = Math.abs(q - 2 * Math.round(q / 2)); for (let i = 0; i <= m; i++) { const h = i % m / m * 6.28318, R = straal(j, h), c = this.rd ? [17, .1, .16] : kleur(j, h); if (this.rd) (this.rood = this.rood || new Set()).add(this.p.length / 3); this.p.push(pt[j].x + Math.sin(h) * R, pt[j].y, pt[j].z + Math.cos(h) * R); this.u.push(vak[0] + vak[2] * mix(.004, .996, i / m), 1 - (vak[1] + vak[2] * mix(.004, .996, v))); this.c.push(...c); this.w.push(w, 0, 0); if (i < m && j < n - 1) { const a = b + j * (m + 1) + i, e = a + m + 1; this.i.push(a, a + 1, e, a + 1, e + 1, e); } } }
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
  mesh(mat) { const g = new T3.InstancedBufferGeometry(); g.setAttribute('aLaag', new T3.InstancedBufferAttribute(new Float32Array([0, .25, .5, .75, 1]), 1)); g.instanceCount = 1; g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); g.setAttribute('aW', new T3.Float32BufferAttribute(this.w, 3)); g.setIndex(this.i); g.computeVertexNormals(); const m = new T3.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
const boog = (a, b, c, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push(V(s * s * a.x + 2 * s * t * b.x + t * t * c.x, s * s * a.y + 2 * s * t * b.y + t * t * c.y, s * s * a.z + 2 * s * t * b.z + t * t * c.z)); } return o; };
let DOOD; const lin = h => { const c = new T3.Color(h); return [c.r, c.g, c.b]; }, meng = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
DOOD = lin('#80643f');
/* jong blad is lichter en geler, oud blad iets donkerder */
const tintje = (r, jong) => { const k = .88 + r() * .24; return meng([k * (.96 + r() * .08), k, k * .95], [2.1, 1.75, 1.25], jong); };

/* het vliesje (schede) waar een nieuw blad uit komt: eerst lichtgroen, daarna droogt het bruin in */
function vlies(S, P, richting, lang, a, gew, dik = .15) { const q = zacht(a / .35), droog = zacht((a - 1.6) / 1.6), l = lang * q * (1 - .55 * droog); if (q < .05) return; const d = richting.clone().normalize(), e = P.clone().addScaledVector(d, l); S.buis([P.clone().addScaledVector(d, -.1), P.clone().addScaledVector(d, l * .35), P.clone().addScaledVector(d, l * .75), e], t => dik * q * [1.25, 1.35, .75, .12][Math.round(t * 3)] * (1 - .35 * droog), () => meng(lin('#b5cf72'), lin('#8a6a44'), droog), 6, gew === undefined ? undefined : () => gew); }
/* Het velletje van een alocasia: een puntig schutblad waar een nieuw blad uit komt. Het slaat half om de stam, is eerst bleekgroen met roze streepjes en wordt daarna bruin papier met een gerafelde rand.
   R = straal waar het tegenaan zit, droog = 0 vers, 1 papier, wijk = hoe ver het is opengeduwd, los = oud: het wijkt verder uit en rafelt af */
function velletje(S, o, uit, R, l, z, droog, wijk, los, gew) {
  if (S.droog || l < .15) return; (S.delen = S.delen || []).push(S.p.length / 3); const b = S.p.length / 3, nu = S.fijn ? 18 : 8, nv = S.fijn ? 16 : 8, h = n => hak(z, n), a0 = Math.atan2(uit.x, uit.z), bw = mix(.8 + .35 * h(1), 1.15 + .5 * h(1), los), bocht = (.04 + .1 * wijk + droog * (.04 + .22 * h(2) * h(2))) * (1 - .2 * los), scheef = (h(3) - .5) * .5, K = 8;
  const vers = [lin('#e6cdb4'), lin('#b4bf78'), lin('#a98a63')], oud = [lin('#6f543c'), lin('#a98d68'), lin('#7d6246')];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, kol = (u + 1) / 2 * K, ki = Math.floor(kol), kf = zacht(kol - ki), kn = n => mix(hak(z + ki, n), hak(z + ki + 1, n), kf), scheur = 1 - droog * (.12 + .45 * los) * kn(5) - los * .25 * Math.pow(Math.abs(u), 2), v = j / nv * scheur, pr = Math.pow(Math.max(0, 1 - Math.pow(v, 1.7)), .85) * (1 + .12 * Math.sin(v * 3)), rafel = 1 + droog * .1 * (hak(z + j * 3 + (u > 0 ? 50 : 0), 6) - .5) * Math.pow(Math.abs(u), 4), a = a0 + u * bw * pr * rafel + scheef * v * v;
    const d = R + .03 + .03 * kn(7) + bocht * l * v * v + droog * (.1 + .25 * h(8)) * R * Math.pow(Math.abs(u), 3) * (.4 + v) + droog * .05 * Math.sin(u * 8 + v * 5 + z) * (.3 + v) - .1 * R * v * (1 - droog), y = l * v * (1 - .5 * bocht * v) - .12;
    S.p.push(o.x + Math.sin(a) * d, o.y + y, o.z + Math.cos(a) * d); S.u.push(0, 0); const st = hak(z + Math.round(u * 9), 9), rnd = Math.pow(Math.abs(u), 3); let c = v < .25 ? meng(vers[0], vers[1], v * 4) : meng(vers[1], vers[2], zacht((v - .6) / .4) * .8); c = meng(c, lin('#a8645c'), .35 * st); let e = meng(oud[0], oud[1], klem(.25 + .6 * v * .8 + .45 * (st - .5))); e = meng(e, oud[2], zacht((v - .7) / .3) * .6); e = meng(e, lin('#cdb994'), rnd * .5); e = meng(e, lin('#4e3523'), .5 * (1 - zacht(v / .12)) + .25 * (hak(z + i, 10 + j) > .8 ? 1 : 0)); S.c.push(...(S.rd ? ROOD : S.dd ? DOOD : meng(c, meng(e, lin('#5a4836'), .4 * los), droog))); if (S.rd) (S.rood = S.rood || new Set()).add(S.p.length / 3 - 1); S.w.push(gew, 0, 0); if (i < nu && j < nv) { const q = b + j * (nu + 1) + i, w = q + nu + 1; S.i.push(q, q + 1, w, q + 1, w + 1, w); } }
}
/* Bij het begin van een blad buigt de steel met een duidelijke knik (het 'gewrichtje') naar de richting van het blad.
   Geeft de punten van steel + knik; het blad begint op het laatste punt. */
function metKnik(pts, T, l) { const n = 6, d = pts[pts.length - 1].clone().sub(pts[pts.length - 2]).normalize(), t = T.clone().normalize(), p = pts[pts.length - 1].clone(); if (d.dot(t) < -.92) d.add(V(.2, 0, .3)).normalize(); for (let i = 1; i <= n; i++) { p.addScaledVector(d.clone().lerp(t, zacht((i - .3) / n)).normalize(), l / n); pts.push(p.clone()); } return pts; }
/* Een bladsteel in één vloeiende bocht: hij vertrekt in richting d uit de stengel en komt aan in de richting T van het blad */
const zwaaiboog = (P, d, E, T, n = 9) => { const l = P.distanceTo(E), a = P.clone().addScaledVector(d.clone().normalize(), l * .42), b = E.clone().addScaledVector(T.clone().normalize(), -l * .3), o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push(P.clone().multiplyScalar(s * s * s).addScaledVector(a, 3 * s * s * t).addScaledVector(b, 3 * s * t * t).addScaledVector(E, t * t * t)); } return o; };
/* Vloeiende lijn door een rij punten, zodat een steel ook van dichtbij rond is */
const glad = (p, k) => k < 2 || p.length < 3 ? p : new T3.CatmullRomCurve3(p, false, 'centripetal').getPoints((p.length - 1) * k);
/* DE STEEL VOOR ELKE PLANT. Gebruik deze altijd, ook voor nieuwe soorten: zo kan een blad nooit los hangen.
   pts = punten van stengel naar blad, r0 = straal, Rs = straal van de stengel eronder, d = richting van de stengel, kl(t) = kleur.
   De steel begint in de stengel, loopt uit in een brede voet, en eindigt met een klein gewrichtje waar de hoofdnerf (o.nerf bij blad) precies op aansluit.
   schede = tot hoever de vliezige randen langs de goot lopen (0 = geen), droog = 0 groen, 1 bruin en papierachtig */
function steel(S, pts, r0, Rs, d, kl, gew, { schede = 0, droog = 0, wijd = 1, boven = UP, id = 1, taps = 1, fijner = 3, omvat = 2, lang = 3.2, diep = .9, vol = .92, knie = .22 } = {}) {
  if (S.droog) { S.los = true; S.buis(pts, () => r0, () => kl(0), 6, gew); S.los = false; return; } const f = S.fijn ? fijner : 1, p = glad(pts, f), rt = q => r0 * mix(taps, 1, q), n = p.length - 1, l = pts.reduce((s, q, i) => i ? s + q.distanceTo(pts[i - 1]) : 0, 0) || 1, voet = Math.min(.45, Rs * lang / l), eR = Math.max(rt(0), Math.min(Rs * vol, r0 * omvat)), eerste = p[1].clone().sub(p[0]).normalize();
  S.buis([p[0].clone().addScaledVector(d, -Rs * diep).addScaledVector(eerste, -Rs * .25), ...p], t => { const q = Math.max(0, (t * (n + 1) - 1) / n); return mix(eR, rt(q), zacht(q / voet)) * (1 + knie * Math.exp(-Math.pow((q - .93) / .05, 2))) * (q > .99 && knie ? .92 : 1); }, (t, k) => kl(Math.max(0, (t * (n + 1) - 1) / n), k), S.fijn ? 14 : 7, t => gew(Math.max(0, (t * (n + 1) - 1) / n)));
  if (schede > .02) { const e = Math.max(2, Math.round(n * schede)), B0 = S.p.length / 3, jongK = lin('#b9cf7c'), bruin = lin('#8d6440'), pap = lin('#c9a878'), rij = 3; if (e < 2) return;
    for (const z of [-1, 1]) { const b = S.p.length / 3; (S.delen = S.delen || []).push(b); for (let i = 0; i <= e; i++) { const t = i / e, q = p[i], v = p[Math.min(n, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(), op = boven.clone().addScaledVector(v, -boven.dot(v)).normalize(), zij = v.clone().cross(op).normalize().multiplyScalar(z), rr = mix(eR, rt(i / n), zacht(i / n / voet)), h = rr * .62 * wijd * (1 - .35 * droog) * Math.pow(Math.max(0, 1 - t), .45) * Math.min(1, t * 9 + .35) * (1 + droog * .5 * (hak(id * 3 + i, z + 4) - .5)); for (let k = 0; k <= rij; k++) { const w = k / rij, a = q.clone().addScaledVector(zij, rr * (.86 - .3 * w * (1 - droog * .8))).addScaledVector(op, rr * .42 + h * w), kk = meng(meng(kl(t * schede), jongK, .35 + .4 * w), meng(bruin, pap, w * .7 * hak(id + i, k)), droog * (.25 + .75 * w)); S.p.push(a.x, a.y, a.z); S.u.push(0, 0); S.c.push(...(S.rd ? ROOD : S.dd ? DOOD : kk)); S.w.push(gew(t * schede), 0, 0); if (S.rd) (S.rood = S.rood || new Set()).add(S.p.length / 3 - 1); if (i < e && k < rij) { const x = b + i * (rij + 1) + k, y = x + rij + 1; S.i.push(x, x + 1, y, x + 1, y + 1, y); } } } } }
}
/* het randje om een knoop waar ooit een schede zat */
const knoopring = (S, P, d, R, kl, gew) => S.buis([-1, -.45, 0, .45, 1].map(q => P.clone().addScaledVector(d, q * R * .3)), t => R * [1, 1.07, 1.1, 1.06, 1][Math.round(t * 4)], kl, 10, () => gew);
/* verschuift de steel vloeiend mee als het blad opzij is geschoven */
const meeschuiven = (pts, w) => { const n = pts.length - 1; pts.forEach((p, i) => p.addScaledVector(w, Math.pow(i / n, 1.5))); return pts; };
/* Hoe groot een blad is: het komt al flink lang (maar opgerold) tevoorschijn, rolt uit, en groeit daarna nog heel lang langzaam door */
const bladGroei = a => .74 * zacht(a / 1.1) + .16 * zacht((a - 1.1) / 2.2) + .1 * klem((a - 1.5) / 5);
/* de oudste blaadjes onderaan worden geel en vallen af als de plant ouder wordt */
const verval = (a, houd) => zacht((a - houd) / 1.3), geel = (t, q) => q > 0 ? meng(t, [t[0] * 2.6, t[1] * 1.5, t[2] * .5], klem(q * 2.2)) : t;
