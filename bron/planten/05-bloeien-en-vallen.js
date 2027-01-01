/* ---------- bloeien en bladeren laten vallen ----------
   BLOEIEN. Een bloem gaat een vaste ronde door: knop, opengaan, 1 uur in bloei, in 5 minuten verwelken en eraf vallen. Daarna komt er na een paar uur een nieuwe.
   Het spel houdt per plant één klokje bij: bd = hoeveel seconden hij al bloeirijp is. Alles hieronder volgt uit dat getal en uit het nummer van de plant, dus er hoeft verder niks bewaard te worden.
   g = vanaf welke groei hij kan bloeien, kans = hoeveel van de planten ooit bloeien, uur = zo lang duurt het hooguit en minstens tot de volgende bloem (makkelijke soorten kort, moeilijke lang),
   n = hoeveel bloemen er los van elkaar open gaan, na = zoveel minuten komt de volgende bloem na de vorige */
const BLOEI = {
  pilea: { g: .9, kans: .5, uur: [2.5, 4] }, spat: { g: .72, kans: 1, uur: [2, 3], n: 6, na: 24 }, coleus: { g: 1.02, kans: .75, uur: [2, 3.5] }, trad: { g: .95, kans: .75, uur: [2, 3] },
  hoya: { g: .88, kans: 1, uur: [3, 5], n: 6, na: 13 }, calli: { g: .88, kans: 1, uur: [3.5, 5.5], n: 6, na: 13 }, kerrii: { g: .85, kans: 1, uur: [4, 6.5], n: 4, na: 17 }, orbea: { g: .84, kans: 1, uur: [3, 5], n: 18, na: 5 },
  alocasia: { g: .9, kans: .6, uur: [3.5, 6] }, retic: { g: .9, kans: .6, uur: [4, 6.5] }, monstera: { g: 1.18, kans: .7, uur: [4, 7] }, zamio: { g: .95, kans: .6, uur: [5, 8] }, calathea: { g: .88, kans: .6, uur: [5, 8] } };
const KNOPTIJD = 1200, OPENTIJD = 480, BLOEITIJD = 3600, VALTIJD = 300;
const bloeit = (soort, t) => { const b = BLOEI[soort]; return !!b && !t.glas && !t.u && !t.gb && !t.d && t.g >= b.g && hak(soort === 'trad' ? zaad(t) : t.id, 71) <= b.kans; };
const bloeiRonde = (soort, t) => { const [a, b] = BLOEI[soort].uur; return KNOPTIJD + OPENTIJD + BLOEITIJD + VALTIJD + mix(a, b, hak(t.id, 101)) * 3600; };
/* hoe ver bloem nr 'deel' is: q = grootte van de knop, open, welk = verwelken (1 = eraf), oud = aan het eind van de bloei, ooit = heeft hier al eens gebloeid. Zonder klokje (los plaatje, oude tuin) staat hij gewoon in bloei */
function bloemStand(soort, t, deel, q0, open0) {
  if (t.bd === undefined || !BLOEI[soort]) return { q: q0, open: open0, welk: 0, oud: 0, ooit: 1 }; const s = t.bd - deel * (BLOEI[soort].na || 0) * 60 * (.7 + .6 * hak(t.id + deel, 102)), ooit = s >= KNOPTIJD ? 1 : 0, weg = { q: 0, open: 0, welk: 0, oud: 0, ooit }; if (s < 0) return weg;
  const c = s % bloeiRonde(soort, t), e = c - KNOPTIJD - OPENTIJD - BLOEITIJD; if (e >= VALTIJD) return weg; return { q: zacht(c / KNOPTIJD), open: zacht((c - KNOPTIJD) / OPENTIJD), welk: klem(e / VALTIJD), oud: zacht((e + 900) / 900), ooit };
}
/* een kort nummer dat verandert zodra er aan de bloemen of de gele bladeren iets te zien valt; het spel tekent de plant dan opnieuw */
const levenNr = (soort, t) => { let n = t.rt ? 'v' + Math.round(t.rt / 15) : ''; if (t.bd !== undefined && bloeit(soort, t)) for (let i = 0; i < (BLOEI[soort].n || 1); i++) { const s = bloemStand(soort, t, i, 1, 1); n += s.q ? ',' + Math.round(s.q * 20) + '.' + Math.round(s.open * 14 + s.oud * 4 + s.welk * 16) : ','; } return n; };
/* VERWELKEN. De punten vanaf b worden bruin, schrompelen naar C toe en knakken om. draai = hoeveel graden hij omknakt, kl = alleen verkleuren */
function verwelk(S, b, w, C, { kleur = '#80603c', krimp = .34, draai = 0, kl = 0 } = {}) {
  if (w <= .005) return; const k = zacht(w * 1.1), br = lin(kleur), n = S.p.length / 3, v = V(0, 0, 0); let R = .01; for (let i = b; i < n; i++) R = Math.max(R, Math.hypot(S.p[i * 3] - C.x, S.p[i * 3 + 1] - C.y, S.p[i * 3 + 2] - C.z));
  for (let i = b; i < n; i++) { v.set(S.p[i * 3] - C.x, S.p[i * 3 + 1] - C.y, S.p[i * 3 + 2] - C.z); const l = v.length() / R, c = [S.c[i * 3], S.c[i * 3 + 1], S.c[i * 3 + 2]], m = meng(meng(c, [c[0] * .95, c[1] * .8, c[2] * .42], zacht(w * 2.2)), br, zacht((w - .15) / .8) * (.62 + .3 * l)); S.c[i * 3] = m[0]; S.c[i * 3 + 1] = m[1]; S.c[i * 3 + 2] = m[2]; if (kl) continue;
    const f = 1 - krimp * k * (.7 + .3 * Math.sin(v.x * 7 / R + v.y * 5 / R + b)); v.multiplyScalar(f); if (draai) v.applyAxisAngle(V(1, 0, .25).normalize(), draai * D * k * Math.min(1, l * 1.4)); S.p[i * 3] = C.x + v.x; S.p[i * 3 + 1] = C.y + v.y - k * l * l * R * .16; S.p[i * 3 + 2] = C.z + v.z; }
}
/* BLADEREN. Een oud blad wordt in 5 minuten groei geel, zakt en valt eraf. x = hoeveel groei (0 tot 1) geleden het begon, G = groeitijd van de soort in seconden (zelfde getal als 'groei' in spel.js).
   rt = hoe lang een volgroeide plant al stilstaat: daarmee vallen ook de laatste gele bladeren er gewoon af. Boven 100% groeit een plant half zo snel, daar wordt hier rekening mee gehouden */
const GROEITIJD = { pilea: 3000, monstera: 6000, calathea: 7500, alocasia: 9000, retic: 9000, spat: 3000 }, tijdBij = g => g < 1 ? g : 2 * g - 1;
const sterf = (t, x, G) => x <= 0 ? 0 : klem(((tijdBij(t.g) - tijdBij(t.g - x)) * G + (t.rt || 0)) / VALTIJD);
/* kleur van een blad dat eraf gaat: eerst geler, dan geel met een bruine waas. Het blauw wordt daarvoor negatief: daaraan ziet het bladmateriaal (82) hoe ver het is */
const vergeel = (t, q) => q <= 0 ? t : !STIJL.groei ? geel(t, q) : [t[0], t[1], -Math.max(.004, q)];
/* onthoudt welke punten bij een bloem of blad horen dat er bijna af gaat. Het spel laat dat stuk echt naar beneden dwarrelen zodra het weg is */
const merk = (B, S) => [B.p.length / 3, S.p.length / 3], laatLos = (B, S, nm, m, d) => { if (d > .3) (S.valt = S.valt || {})[nm] = [m[0], B.p.length / 3, m[1], S.p.length / 3, d]; };
