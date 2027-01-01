{
/* ===== INSTELLINGEN: hier pas je het spel aan. Geld in centen, tijd in seconden groeitijd. =====
   koop = inkoop jonge plant, node = verkoopprijs per node, stekw = verkoop losse stek zonder wortels (80% van node), groei = tijd tot volgroeid,
   max = hoeveel stekken er in één pot passen, knip = vanaf welke groei je kunt stekken en hoeveel groei dat kost.
   glas = hoeveel stekken er samen in één glas water passen, glasTot = hoe groot ze daar hooguit worden.
   slot = eenmalig ontgrendelen: 10x wat een volgroeide plant waard is. uit = maakt uitlopers uit de grond; die tellen mee als eigen plant. knip.wortels = de stek heeft al wortels.
   Bij een pilea is vol de waarde van een volgroeide plant.
   mak = hoe makkelijk te stekken (1 moeilijk, 3 makkelijk), snel = groeisnelheid (1 langzaam, 3 snel); dit staat in de shop.
   grond = de stek kan ook direct in de aarde wortelen, perNode = stekw geldt per node van de stek, delen = hoe vaak je één plant kunt verdelen, knol = maakt losse knolletjes, 1 tot 10 tegelijk, verschilt per plant. */
const SOORTEN = {
  pothos: { zeld: 'common', naam: 'Epipremnum aureum', koop: 250, node: 11.4, stekw: 9.1, perNode: true, mak: 3, snel: 2, onder: 'Fijne wortels', groei: 2950, max: 5, glas: 3, glasTot: .3, start: [.3, .22, .14], knip: { vanaf: .45, kost: .3 } },
  pilea: { zeld: 'common', naam: 'Pilea', slot: 1750, uit: true, uitVanaf: .35, uitVaak: 1.2, koop: 100, vol: 175, stekw: 70, mak: 3, snel: 2, grond: true, onder: 'Dunne wortels en uitlopers onder de grond', groei: 3000, max: 10, glas: 2, glasTot: .4, bak: 3, start: [.3], klaar: .15, knip: { baby: true, stam: true } },
  monstera: { zeld: 'rare', naam: 'Monstera', slot: 5900, koop: 340, node: 84.3, stekw: 67.4, perNode: true, mak: 2, snel: 2, onder: 'Dikke, sterke wortels', groei: 6000, max: 3, glas: 1, glasTot: .4, start: [.2], knip: { vanaf: .55, kost: .2 } },
  /* lepelplant: delen, net als de calathea, maar dan makkelijk en zo vaak je wilt */
  spat: { zeld: 'common', naam: 'Spathiphyllum', slot: 1600, uit: true, koop: 90, node: 10, stekw: 65, mak: 3, snel: 2, groei: 3000, max: 5, glas: 1, glasTot: .3, start: [.3], klaar: .12, knip: { baby: true, wortels: true } },
  trad: { zeld: 'rare', naam: 'Tradescantia Nanouk', slot: 3000, koop: 200, node: 20, stekw: 16, perNode: true, mak: 3, snel: 3, grond: true, onder: 'Een dichte kluwen fijne wortels', groei: 2100, max: 5, glas: 3, glasTot: .2, start: [.3], knip: { vanaf: .4, kost: .2 } },
  /* calathea kun je niet stekken, alleen delen: het stuk dat je eraf haalt heeft al wortels en mag meteen in een pot */
  calathea: { zeld: 'super', naam: 'Calathea zebrina', slot: 6000, uit: true, koop: 400, node: 76, stekw: 240, mak: 1, snel: 2, delen: 2, groei: 7500, max: 5, glas: 1, glasTot: .3, start: [.3], klaar: .12, knip: { baby: true, wortels: true } },
  /* zamioculcas: een stukje tak maakt in het water eerst een knolletje; daaruit komen later de nieuwe takken */
  zamio: { zeld: 'super', naam: 'Zamioculcas', slot: 13000, koop: 380, node: 130, stekw: 104, mak: 2, snel: 1, grond: true, onder: 'Een dikke knol vol water', groei: 10500, max: 2, glas: 3, glasTot: .1, start: [.3], knip: { vanaf: .4, kost: .11 } },
  zenzi: { zeld: 'mythic', naam: 'Zamioculcas Zenzi', slot: 55000, koop: 1500, node: 786, stekw: 628, mak: 2, snel: 1, grond: true, onder: 'Een dikke knol vol water', groei: 12600, max: 1, glas: 2, glasTot: .1, start: [.3], knip: { vanaf: .4, kost: .15 } },
  /* alocasia: knolletjes in de grond lopen uit; haal ze eruit en laat ze wortelen in het water */
  alocasia: { zeld: 'super', naam: 'Alocasia Polly', slot: 11000, koop: 600, node: 183.3, stekw: 110, mak: 2, snel: 1, knol: 1, bak: 3, onder: 'De hoofdknol met losse knolletjes', groei: 9000, max: 3, glas: 2, glasTot: .2, start: [.28], knip: { baby: true } },
  coleus: { zeld: 'rare', naam: 'Coleus Wizard Rose', slot: 2300, koop: 150, node: 23, stekw: 18.4, perNode: true, mak: 3, snel: 3, grond: true, onder: 'Een dichte kluwen fijne wortels', groei: 1500, max: 2, glas: 2, glasTot: .2, start: [.3], knip: { vanaf: .4, kost: .2 } },
  hoya: { zeld: 'epic', naam: 'Hoya Flamingo Dream', slot: 14000, koop: 700, node: 87.5, stekw: 70, perNode: true, mak: 2, snel: 2, onder: 'Een klein bosje wortels', groei: 6750, max: 3, glas: 2, glasTot: .2, start: [.3], knip: { vanaf: .5, kost: .18 } },
  calli: { zeld: 'epic', naam: 'Hoya Black Cat', slot: 25000, koop: 1250, node: 227.3, stekw: 181.8, perNode: true, mak: 2, snel: 1, grond: true, onder: 'Een klein bosje wortels', groei: 8000, max: 3, glas: 2, glasTot: .2, start: [.3], knip: { vanaf: .5, kost: .18 } },
  /* orbea: je breekt er een hele stengel af, die laat je in de aarde wortelen (nooit in water). tot = zoveel mag je er in totaal in potten hebben */
  orbea: { zeld: 'epic', naam: 'Orbea lutea', slot: 25000, koop: 1250, node: 250, stekw: 200, mak: 2, snel: 1, grond: true, onder: 'Korte, fijne wortels', groei: 9900, max: 2, tot: 12, glas: 0, glasTot: .1, start: [.3], knip: { vanaf: .4, kost: .11 } },
  /* hoya kerrii: klimt om een bamboe boog omhoog */
  kerrii: { zeld: 'epic', naam: 'Hoya kerrii', slot: 30000, koop: 1500, node: 300, stekw: 240, perNode: true, mak: 2, snel: 1, grond: true, onder: 'Een klein bosje wortels', groei: 9600, max: 2, glas: 2, glasTot: .2, start: [.3], knip: { vanaf: .4, kost: .2 } },
  retic: { zeld: 'epic', naam: 'Alocasia Reticulata', slot: 21250, koop: 750, node: 354.2, stekw: 210, mak: 2, snel: 1, knol: 1, bak: 3, onder: 'De hoofdknol met losse knolletjes', groei: 9000, max: 2, glas: 2, glasTot: .2, start: [.28], knip: { baby: true } },
  /* special: groeit altijd door, en elk nieuw blad wordt groter of kleiner. Je koopt hem één keer; slaat hij niet aan, dan mag je het nog eens proberen */
  loco: { zeld: 'special', naam: 'Alocasia Loco', eens: 1, koop: 25000, stekw: 800, mak: 2, snel: 2, knol: 1, bak: 3, onder: 'De hoofdknol met losse knolletjes', groei: 12000, max: 3, glas: 2, glasTot: .2, start: [.28], knip: { baby: true } }
};
const LOCO_BLAD = 1500;       // zoveel seconden growth duurt het tot een Loco een nieuw blad heeft
const LOCO_TOT = Date.parse('2027-01-15T23:59:59+01:00'); // tot dan staat hij in de shop
/* zeldzaamheid: van laag naar hoog, zo staan ze ook in de shop: [naam, kleur, lichte achtergrond, donkere tekst]. Welke plant wat is, staat hierboven bij zeld */
const ZELD = { common: ['Common', '#757b82', '#e3e7e6', '#4d555b'], rare: ['Rare', '#2f8a3c', '#d2ebd0', '#1b682a'], super: ['Super rare', '#2673cc', '#d0e3f7', '#175aa6'], epic: ['Epic', '#8a45cc', '#e4d7f5', '#7033ad'], mythic: ['Mythic', '#cf2f35', '#f8d5d3', '#ab2026'], special: ['Special', '#b8891c', '#f6e7bd', '#7d5a06'] };
const rang = s => Object.keys(ZELD).indexOf(SOORTEN[s].zeld), tint = s => `--licht:${ZELD[SOORTEN[s].zeld][2]};--diep:${ZELD[SOORTEN[s].zeld][3]}`;
const zeldKleur = s => ZELD[SOORTEN[s].zeld][1], zeldTag = s => `<em class="zeld" style="--z:${zeldKleur(s)}">${ZELD[SOORTEN[s].zeld][0]}</em>`;
const HANGT = { pothos: 1, hoya: 1, calli: 1 }; // deze soorten hangen met ranken naar beneden
/* hoe hoog een plant met pot wordt bij groei 0, .2, .4 ... 1,6 (cm). Onder een lage plank stopt hij op tijd met groeien */
const HOOG = { kerrii: [22, 26, 29, 33, 35, 35, 35, 35, 35], orbea: [15, 17, 19, 20, 21, 22, 22, 22, 22], loco: [21, 26, 31, 37, 42, 46, 50, 54, 58], spat: [16, 20, 23, 25, 27, 45, 49, 50, 51], trad: [16, 22, 26, 29, 29, 29, 29, 31, 32], zenzi: [17, 21, 24, 25, 30, 33, 34, 36, 37], pothos: [18, 20, 21, 21, 22, 22, 22, 22, 22], pilea: [14, 16, 19, 22, 24, 30, 31, 33, 36], monstera: [22, 28, 32, 38, 45, 52, 58, 63, 70], calathea: [19, 19, 22, 26, 26, 27, 31, 31, 31], zamio: [18, 25, 29, 37, 43, 51, 55, 58, 63], alocasia: [22, 25, 29, 32, 37, 39, 41, 44, 45], retic: [19, 22, 25, 29, 34, 36, 37, 40, 40], coleus: [15, 17, 20, 23, 27, 30, 40, 44, 48], hoya: [16, 16, 17, 18, 18, 18, 18, 18, 18], calli: [18, 18, 19, 20, 21, 21, 21, 21, 21] };
const hoogBij = (s, g) => { const h = HOOG[s], i = Math.min(7, Math.floor(g * 5)), f = Math.min(1, g * 5 - i); return h[i] + (h[i + 1] - h[i]) * f; };
/* verkopen: een koper komt pas na een tijdje (gewone klok, in minuten: minstens, hooguit) */
const KOPER = { plant: [3, 12], stek: [1, 5] };
/* bij het info-teken: hoe je hem stekt, waar de stek in kan en hoe hij bloeit */
const UITLEG = {
  pothos: ['Knip vlak onder een node', 'Water', 'Niet, ook in het echt binnen niet'],
  pilea: ['Kopstek, node-stek of jong plantje', 'Water of aarde, kale stam in een laag bakje', 'Roze steeltjes met kleine bloempjes'],
  monstera: ['Knip onder een node met luchtwortel', 'Water', 'Crème schutblad, als hij oud is'],
  calathea: ['Delen, hooguit 2 keer per plant', 'Meteen in de aarde', 'Paars, vlak boven de aarde'],
  spat: ['Delen, zo vaak je wilt', 'Meteen in de aarde', 'Witte schutbladen die later groen worden'],
  trad: ['Per node of een topje', 'Water of aarde', 'Witroze bloemetjes in de top'],
  zamio: ['Knip een hele tak', 'Water of aarde', 'Een korte kolf onderaan'],
  zenzi: ['Knip een hele tak', 'Water of aarde', 'Bijna nooit'],
  alocasia: ['Pak rijpe knolletjes met de corm radar', 'Laag bakje water', 'Een lichte kolf met schutblad'],
  retic: ['Pak rijpe knolletjes met de corm radar', 'Laag bakje water', 'Een lichte kolf met schutblad'],
  orbea: ['Breek een hele stengel af', 'Alleen in de aarde', 'Gele sterren, 1 tot 6 per bloemstengel'],
  kerrii: ['Knip een stuk met een node', 'Water of aarde', 'Crème bollen met een rood hartje'],
  loco: ['Pak rijpe knolletjes met de corm radar', 'Laag bakje water', 'Niet'],
  coleus: ['Per node of een topje', 'Water of aarde', 'Dunne blauwpaarse aren'],
  hoya: ['Knip een stuk rank met een node', 'Water', 'Bollen van roze sterretjes, 1 tot 6'],
  calli: ['Knip een stuk rank met een node', 'Water of aarde', 'Crème met rode bollen, 1 tot 6']
};
/* wat je krijgt als je deze soort koopt */
const KRIJG = { orbea: 'Een kleine stengel', kerrii: 'Een stek met 1 node', pothos: 'Een stek met 1 node', pilea: 'Een uitloper met wortels', monstera: 'Een stek met 1 node', calathea: 'Een heel klein plantje', zamio: 'Een bladstek met 2 tot 4 blaadjes', zenzi: 'Een bladstek met 2 tot 4 blaadjes', spat: 'Een heel klein plantje', trad: 'Een stek met 1 node', alocasia: 'Een knolletje', retic: 'Een knolletje', loco: 'Een knolletje', coleus: 'Een stek met 1 node', hoya: 'Een stek met 1 node', calli: 'Een stek met 1 node' };
/* hoe groot de plaatjes in de shop en de keuzelijst zijn: [grote plant, jonge plant, stek] in cm */
const BEELD = { orbea: [27, 20, 15], kerrii: [44, 32, 24], loco: [32, 32, 24], spat: [54, 32, 24], trad: [44, 27, 23], zenzi: [39, 30, 24], pothos: [47, 26, 24], pilea: [34, 26, 21], monstera: [64, 38, 34], calathea: [40, 28, 23], zamio: [58, 36, 25], alocasia: [48, 32, 24], coleus: [40, 26, 22], hoya: [47, 26, 22], calli: [52, 28, 24], retic: [44, 30, 24] };
const MUUR = '#3f5e4a', HOUT = '#553828'; // donkergroene muur, donkerbruin raam
const TOKEN = 300;            // de schuif van de timer gaat in stapjes van 5 minuten
const TAAK = .25;             // 4 minuten taken = 1 minuut growth, dus 1 uur taken = 15 min growth
const START_TIJD = 12 * TOKEN; // 1 uur om mee te beginnen, die krijg je zodra je bent ingelogd
const STEK_START = .08, STAP = 10;
const WATER = 3600;           // zoveel groeitijd doe je met één keer water geven; daarna groeien ze half zo snel, ze gaan niet dood
const AARDE_TRAAG = 1.5;     // direct in de aarde wortelen duurt anderhalf keer zo lang
const MISLUKT = [0, .08, .05, .03]; // kans dat een stek niet aanslaat, bij stekgemak 1, 2 en 3: één keer in het water en één keer in de aarde
const misKans = s => MISLUKT[SOORTEN[s].mak];
const AANSLAAN = 900;        // zoveel seconden growth na het planten weet je of hij het in de aarde redt
const KNOL_PLANT = 450;      // zoveel seconden growth na het rijpen loopt een knolletje uit tot een plantje, als er nog plek is in de pot
const KNOL_UITLOPER = .12;   // zo vaak maakt een alocasia een gewone uitloper in plaats van een knolletje
const KNOL_MAAK = .13, KNOL_RIJP = .3; // hoeveel groei er nodig is voor een nieuw knolletje, en tot het rijp is
const WORTEL = 1800;         // een stek moet zoveel seconden growth hebben om wortels te maken
const GLAS_TRAAG = 5;        // en groeit daar zoveel keer langzamer
const BEGIN_KOLOMMEN = 4;     // 4 kolommen van 2 potten = 8 potten
const MAX_UITBREIDING = 8;    // elke uitbreiding = 1 kolom = 2 potten erbij
const RASTER = 4, KANT = 9; // alles staat op een raster van 4 cm, potten 9 cm van de rand
const HALF = q => q.t ? 4 : 8; // halve breedte: potten staan 16 cm uit elkaar, glazen 8 cm, een pot en een glas 12 cm
const extraPrijs = n => 500 * (n + 1); // extra pot kopen: €5, €10, €15 ...
const BAK_PRIJS = 300;                // een laag bakje voor knolletjes
const GLAS_PRIJS = 300;               // een glas om stekken in te laten wortelen
const uitbreidPrijs = n => n === 0 ? 2000 : 5000 * n; // €20, €50, €100, €150, €200 ...

const $ = i => document.getElementById(i), KEY = 'vensterbank-v1';
const now = () => Date.now(), P = window.PLANT;
/* het raam groeit mee met de hoogste plank. Boven hangplanten mag het wat lager: die komen maar net boven hun pot uit */
const RAAM_MAX = 150, raamMin = () => Math.max(56, ...rijen().map(r => st.h[r] + Math.max(16, ...st.pots.filter(q => q.r === r).map(q => Math.ceil(hoogVan(q) + (q.p && HANGT[q.p.s] ? -2 : 4)))))), raamTop = () => st.sm ? Math.max(raamMin(), vulTop(), ...st.h.map(h => (h || 0) + 46)) : st.raam ? Math.max(st.raam, raamMin()) : Math.max(97, raamMin(), ...st.h.map(h => h + 47)), onderRuim = () => st.pots.some(q => q.r === 1 && q.p && HANGT[q.p.s]) ? 15 : st.sm ? 4.5 : 6, beeldH = () => raamTop() + onderRuim(); // onder het raam blijft alleen ruimte over als daar ranken hangen
let kijk = false; // corm radar aan
let wijs = null;  // de stek die je hebt aangetikt en die rood oplicht
let snij = null;  // knippen: {keus: {id, m}} = welk stuk rood is, k = beeld staat goed
let inricht = false, hand = null; // inrichten: opruimen, neerzetten en wisselen; hand = wat je onderin gekozen hebt, bijvoorbeeld 'pot.2' of 'glas'
let bezoek = null; // {st: je eigen tuin, wie, id, ...} zolang je bij een vriend door het raam kijkt
let st, sel = null, moving = false, undo = null, toastT, kies = 3;
const geld = c => '€' + (c / 100).toFixed(2).replace('.', ',').replace(',00', '');
const min = s => Math.floor(s / 60 + .01) + ' min'; // growth staat overal in minuten
const duur = s => { s = Math.round(s); const u = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return u ? (m ? `${u} u ${m} min` : `${u} uur`) : m ? `${m} min` : `${s} sec`; };
const klok = s => { s = Math.ceil(s); const u = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = String(s % 60).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${q}` : `${m}:${q}`; };

/* Bewaard (v3): elke pot is {c: kleur, r: 0 = plank of 1 = vensterbank, x: plaats in cm, p: null of {s: soort, k: [{id, g: groei 0-1, b: babyplantjes}]}}
   l en r = uitbreidingen links en rechts, t: 'glas' = dit is een glas in plaats van een pot, inv = opgeruimd: {pot: [kleuren], glas: aantal}, los = losse stekken [{id, s, g, w: wortels 0-1}], een pot kan in plaats van p ook glas: {s, k: [{id, g, w}]} hebben, jong = gekochte planten die nog in een pot moeten, nat = water 0-1,
   d = 1: niet aangeslagen, q = 0-1: net uit het water in de aarde gezet, z f ni dk lf kl nk = van welk stuk van welke plant de stek komt (zie planten.js),
   saldo = groeitijd over, run = seconden die de timer nog loopt, sp = welke taken uit Spiritual Pressure al meegeteld zijn, welkom = 1 als je het uur bij het inloggen al hebt gehad,
   raam = zelf gekozen hoogte van het raam, h = hoogte van elke plank [plank, vensterbank, extra plank], r = 2 is de extra plank, inv.vol = opgeborgen potten met plant, p.v en p.m = te koop: wanneer de koper komt en voor hoeveel, markt = losse stekken die te koop staan */
const KLEUREN = 6, leeg = (_, i) => ({ c: (i || 0) % KLEUREN, p: null });
const nieuwePot = () => ({ c: st.n++ % KLEUREN, p: null });
const magSpelen = () => !window.TAKEN || !!TAKEN.wie();
const fresh = () => { const s = { v: 3, geld: 500, t: now(), a: 0, n: 40, welkom: magSpelen() ? 1 : 0, saldo: magSpelen() ? START_TIJD : 0, run: 0, seen: 0, nat: 1, l: 0, r: 0, bont: 1, los: [{ id: 17, s: 'pothos', g: STEK_START, w: 0 }], jong: {}, pots: Array.from({ length: BEGIN_KOLOMMEN * 2 }, leeg) };
  s.pots[2].p = { s: 'pothos', k: [{ id: 11, g: .62 }, { id: 14, g: .4 }] }; s.open = {}; s.h = [50, 0]; opPlek(s); s.inv = { pot: [], glas: 1, bak: 0, vol: [] };
  s.pots.filter(q => q.r === 1).forEach((q, i) => { q.x = [-44, -20, 0, 20][i]; }); s.pots.push({ c: 0, p: null, t: 'glas', r: 1, x: 44 }); return s; };
/* oudere tuinen stonden in vaste kolommen: geef elke pot daar zijn eigen plaats */
const opPlek = s => { if (!s.vrij) { s.vrij = 1; s.extra = 0; s.pots.forEach((q, i) => { q.r = i % 2; q.x = ((i >> 1) - s.l - (BEGIN_KOLOMMEN - 1) / 2) * 26; }); } return s; };
/* tuinen uit eerdere versies blijven bestaan */
function lees(s) {
  if (!s || typeof s !== 'object') return null; s = JSON.parse(JSON.stringify(s));
  if (s.v === 1 && Array.isArray(s.plants) && Array.isArray(s.pots)) s = { v: 2, geld: Math.round(s.geld * 100) || 0, t: now(), a: s.a || 0, n: 40 + (s.n || 0), saldo: START_TIJD, run: 0, seen: 0, stek: s.stek || {},
    pots: s.pots.map((x, i) => ({ p: s.plants[i] ? { s: s.plants[i].s, k: [{ id: 20 + s.plants[i].id, g: s.plants[i].g, b: 0 }] } : null })) };
  if (s.v === 2 && Array.isArray(s.pots)) { const o = s.pots, n = Array.from({ length: BEGIN_KOLOMMEN * 2 }, leeg), over = [];
    o.forEach((q, i) => { if (!q || !q.p) return; const k = i % 5, d = k * 2 + (i < 5 ? 0 : 1); if (k < 4) n[d].p = q.p; else over.push(q.p); });
    s.r = 0; while (over.length) { let q = n.find(x => !x.p); if (!q) { n.push(leeg(), leeg()); s.r++; q = n.find(x => !x.p); } q.p = over.shift(); }
    s = { ...s, v: 3, l: 0, nat: 1, jong: {}, pots: n }; }
  if (s.sp) s.welkom = 1;
  if (s.v === 3 && !s.bont && Array.isArray(s.pots)) { s.bont = 1; s.pots.forEach((q, i) => { if (q) q.c = (i + (i >> 1)) % KLEUREN; }); }
  /* stekken uit een eerdere versie hoefden niet te wortelen: die blijven direct bruikbaar */
  if (s.v === 3 && !Array.isArray(s.los)) { s.los = []; s.n = s.n || 90; for (const [k, n] of Object.entries(s.stek || {})) if (SOORTEN[k]) for (let i = 0; i < n; i++) s.los.push({ id: s.n++, s: k, g: STEK_START, w: 1 }); delete s.stek; }
  if (s.v === 3 && Array.isArray(s.pots) && s.pots.every(Boolean)) { opPlek(s);
    /* glazen waren eerst potten waar water in ging: nu zijn het losse dingen, en de pot die eronder zat krijg je terug */
    if (s.inv && s.inv.bak === undefined) s.inv.bak = 1;
    /* er past nog maar één zamioculcas in een pot: de rest krijg je terug als bewortelde plant in je inventory */
    for (const q of s.pots) if (q.p && SOORTEN[q.p.s] && q.p.k.length > SOORTEN[q.p.s].max) for (const k of q.p.k.splice(SOORTEN[q.p.s].max)) (s.los = s.los || []).push({ id: k.id, s: q.p.s, g: k.g, w: 1 });
    if (s.sm) { s.h = Array.isArray(s.h) && s.h.length > 1 ? s.h.map((h, r) => r !== 1 && h >= 20 ? h : 0) : [50, 0]; for (const q of s.pots) if (q.r !== 1 && !s.h[q.r]) q.r = 1; } else if (!Array.isArray(s.h) || !(s.h[0] >= 20 || s.h[0] === 0 && s.pots.every(q => q.r !== 0))) s.h = [50, 0]; for (const q of s.pots) if (!s.sm && q.r === 2 && !(s.h[2] >= 20)) { q.r = 0; s.h[0] = s.h[0] || 50; } for (const k of s.markt || []) if (!SOORTEN[k.s]) k.s = 'pothos';
    if (!s.inv) { s.inv = { pot: [], glas: 2, bak: 1 }; for (const q of s.pots) if (q.glas) { q.t = 'glas'; s.inv.pot.push(q.c || 0); } }
    /* soorten die je al had blijven ontgrendeld */
    if (!s.open) { s.open = {}; for (const q of s.pots) for (const x of [q.p, q.glas]) if (x) s.open[x.s] = 1; for (const k of s.los) s.open[k.s] = 1; for (const k in s.jong || {}) if (s.jong[k]) s.open[k] = 1; }
    for (const q of s.pots) if (q.p && SOORTEN[q.p.s] && SOORTEN[q.p.s].uit) for (const k of [...q.p.k]) while ((k.b || 0) >= 1) { k.b -= 1; if (q.p.k.length < SOORTEN[q.p.s].max) q.p.k.push({ id: s.n++, g: .1, b: 0, u: 1 }); } }
  if (s.inv) s.inv.vol = (s.inv.vol || []).filter(v => v && v.p && SOORTEN[v.p.s] && Array.isArray(v.p.k));
  return s.v === 3 && Array.isArray(s.pots) && s.pots.every(p => p && Number.isFinite(p.x) && (!p.p || (SOORTEN[p.p.s] && Array.isArray(p.p.k)))) ? { jong: {}, nat: 1, ...s } : null;
}

/* ===== Het raam past zich aan je apparaat aan =====
   Op een telefoon (st.sm = 1) is het raam smal en hoog, met 3 planten naast elkaar, en scrol je naar beneden. Op een laptop is het breed.
   Het is dezelfde tuin. Van elke pot onthouden we ook de plek op het andere soort scherm: q.o = {r, x} en st.o = {h, raam}. */
const SMAL_KOL = 3, plankMax = () => st.sm ? 5000 : 110;
const isSmal = () => innerWidth < 600 || innerWidth < innerHeight * .8 || (innerHeight < 600 && matchMedia('(pointer:coarse)').matches);
/* hoe breed het beeld is in cm, en hoeveel pixels een cm is */
const smBreed = (w = stage.clientWidth - Math.abs(inzet())) => Math.max(rand(1) - rand(-1) + 6, 75 * w / Math.max(1, stage.clientHeight)), smMaat = (w = stage.clientWidth - Math.abs(inzet())) => w / smBreed(w);
/* zo hoog moet het raam minstens zijn om het scherm te vullen, zonder lege muur erboven of eronder */
const vulTop = () => stage.clientWidth ? Math.ceil((stage.clientHeight - boven) / smMaat(stage.clientWidth)) - onderRuim() - 2 : 0;
const vrijBij = (q, r, x) => x >= laag(q) && x <= hoogst(q) && hoogVan(q) <= ruimte(r) + 1 && st.pots.every(o => o === q || o.r !== r || Math.abs(o.x - x) >= af(q, o) - .1);
function zoekPlek(q) { const rs = rijen().sort((a, b) => st.h[b] - st.h[a]); if (st.sm) for (const r of rs) for (const x of [0, -28, 28]) if (st.pots.filter(o => o.r === r).length < SMAL_KOL && vrijBij(q, r, x)) { q.r = r; q.x = x; return true; }
  for (const r of rs) for (let x = laag(q); x <= hoogst(q); x += RASTER) if (vrijBij(q, r, x)) { q.r = r; q.x = x; return true; } return false; }
/* de planken uit elkaar zetten zodat elke plant eronder past; ruim = hoeveel cm er minstens tussen zit */
function stapel(ruim) { const op = rijen().sort((a, b) => st.h[a] - st.h[b]); for (let i = 1; i < op.length; i++) { const o = op[i - 1], n = Math.max(nodig(o), ...(st.sm ? st.pots.filter(q => q.r === o && q.p).map(q => Math.ceil(hoogBij(q.p.s, oudVan(q.p)) + 4)) : []), ruim || 0); st.h[op[i]] = Math.min(plankMax(), Math.max(ruim ? 0 : st.h[op[i]], st.h[o] + n)); } }
function wissel(sm) { const o = st.o, nu = new Map(st.pots.map(q => [q, [st.h[q.r] || 0, q.x]])), rij = [...st.pots].sort((a, b) => nu.get(b)[0] - nu.get(a)[0] || nu.get(a)[1] - nu.get(b)[1]), oudO = new Map(st.pots.map(q => [q, q.o]));
  for (const q of st.pots) { q.o = { r: q.r, x: q.x }; q.r = -9; } st.o = { h: st.h.map(h => h || 0), raam: st.raam || 0 }; if (sm) st.sm = 1; else delete st.sm;
  if (o && Array.isArray(o.h)) { st.h = o.h.slice(); if (o.raam) st.raam = o.raam; else delete st.raam; for (const q of st.pots) { const p = oudO.get(q); if (p && Number.isFinite(p.x) && (p.r === 1 || st.h[p.r])) { q.r = p.r; q.x = p.x; } } stapel(); }
  else if (sm) { delete st.raam; const n = Math.max(3, Math.ceil(rij.length / SMAL_KOL)), breed = q => q.p ? { monstera: 4, spat: 4, calathea: 3, trad: 3, zamio: 2 }[q.p.s] || 1 : 0, nrs = [1, 0, ...Array.from({ length: n }, (_, k) => k + 2)]; st.h = [50, 0]; for (let r = 2; r < n; r++) st.h[r] = r * 50;
    for (let i = 0; i < n; i++) { const r = nrs[n - 1 - i], g = rij.slice(i * SMAL_KOL, (i + 1) * SMAL_KOL); if (g.length === 3) { const m = g.reduce((a, b) => breed(b) > breed(a) ? b : a); if (breed(m) > 1) { g.splice(g.indexOf(m), 1); g.splice(1, 0, m); } } g.forEach((q, k) => { q.r = r; q.x = [[0], [-16, 16], [-28, 0, 28]][g.length - 1][k]; if (q.p && HANGT[q.p.s] && Math.abs(q.x) > 24) q.x = Math.sign(q.x) * 24; }); }
    stapel(Math.max(50, Math.min(60, Math.floor((vulTop() - 50) / (n - 1))))); }
  else { st.h = [50, 0]; delete st.raam; }
  /* potten die op dit scherm nog geen plek hadden; past het echt niet, dan gaan ze naar je inventory */
  let weg = 0; for (const q of rij.filter(q => q.r === -9)) { if (zoekPlek(q)) continue; if (st.sm) { plankErbij(); if (zoekPlek(q)) continue; } else if (!st.h[2]) { st.h[2] = 110; if (zoekPlek(q)) continue; }
    if (q.p) { delete q.p.v; delete q.p.m; st.inv.vol.push({ c: q.c, p: q.p }); } else { if (q.glas) for (const k of q.glas.k) if (!k.d) st.los.push({ ...k, s: q.glas.s }); if (q.t) st.inv[q.t]++; else st.inv.pot.push(q.c); } st.pots.splice(st.pots.indexOf(q), 1); if (q.p || q.glas) weg++; }
  if (!st.sm) { if (st.h[2] === 110 && !st.pots.some(q => q.r === 2) && !(o && o.h && o.h[2])) st.h.length = 2; stapel(); } if (weg) toast('Wat hier niet paste ligt in je inventory'); }
function pasVorm() { const sm = isSmal(); document.body.classList.toggle('smal', sm); if (!!st.sm === sm) return false; wissel(sm); return true; }
/* scrollen: rol = de hoogte in cm die midden in beeld staat */
let rol = 1e6, rolV = 0, rolHand = null, duw = [0, 0];
function rolGrens() { const m = smMaat(), H = stage.clientHeight, ph = kaart === 'shop' || (kaart === 'info' && infoVan === 'shop') ? 0 : kaartHoog(), a = -onderRuim() + (H / 2 - ph) / m; return { m, H, ph, a, b: Math.max(a, raamTop() + 2 - (H / 2 - boven) / m) }; }
function rolNaar(y) { rol = y; kader(); view.x = doel.x; view.y = doel.y; view.w = doel.w; view.h = doel.h; }
/* heb je iets gekozen om neer te zetten, dan schuift een plek waar het past vanzelf in beeld */
function rolPlek(g) { if (!inricht || hand === rolHand || (sleep && sleep.pot) || (trek && trek.aan)) return; rolHand = hand; const x = inHand(); if (!x || !x.plant) return; const nu = Math.max(g.a, Math.min(g.b, rol)), px = y => g.H / 2 - (y - nu) * g.m, l = st.pots.filter(q => past(q, x)).map(q => st.h[q.r]); if (!l.length || l.some(y => px(y) > boven + 50 && px(y) < g.H - g.ph - 8)) return; const y = l.reduce((a, b) => Math.abs(px(b) - g.H / 2) < Math.abs(px(a) - g.H / 2) ? b : a); rol = y + (g.H / 2 - g.ph - 50) / g.m; }

/* ===== Groeien: alleen zolang de timer loopt, ook als het spel dicht is ===== */
/* hoe groot een plant mag worden: 1 = aanbevolen, tot 1,6 = oud. Boven 1 groeit hij half zo snel */
/* st.std = de standaard leeftijd uit de instellingen; die geldt voor elke plant waar je zelf niks hebt ingesteld (p.oud) */
const oudVan = p => p.oud || st.std || 1, grens = p => Math.min(oudVan(p), p.top || 9);
const rijen = () => st.sm ? st.h.map((_, r) => r).filter(r => r === 1 || st.h[r]) : [0, 1, 2].filter(r => r === 1 || st.h[r]), ruimte = r => { const h = st.h[r], b = rijen().map(x => st.h[x]).filter(x => x > h + 1); return b.length ? Math.min(...b) - 1.9 - h : 72; };
/* de grootste maat die onder de plank erboven past */
const topBij = (s, cm) => { for (let g = P.OUD; g > .1; g -= .02) if (hoogBij(s, g) <= cm) return g; return .1; };
/* een geknipte stek heeft meteen grote bladeren en is dus hoger dan een jong plantje van dezelfde groei */
const hoogK = (s, k) => s === 'loco' ? P.locoHoog(k) : k.f === undefined ? hoogBij(s, k.g) : s === 'zamio' ? Math.max(hoogBij(s, k.g), 25 + Math.min(k.f, 8) * 2.8) : s === 'zenzi' ? Math.max(hoogBij(s, k.g), 25 + Math.min(k.f, 7) * 2.2) : hoogBij(s, Math.min(P.OUD, k.g + (s === 'monstera' ? .36 : .1)));
const hoogVan = q => q.p ? Math.max(...q.p.k.map(k => hoogK(q.p.s, k))) : q.glas ? Math.max(19, ...q.glas.k.filter(k => k.f !== undefined && ['monstera', 'zamio', 'zenzi'].includes(q.glas.s)).map(k => hoogK(q.glas.s, k) - 1)) : 11;
/* Elke keer dat er geld bij komt of af gaat staat in st.bank: t = wanneer, m = hoeveel cent, w = waarvoor. De laatste 200 blijven bewaard */
const boek = (m, w, t) => { st.geld += m; st.bank = [{ t: t || now(), m, w }, ...(st.bank || [])].slice(0, 200); };
const dagNaam = t => { const d = new Date(t), v = new Date(now()), g = new Date(now() - 864e5); return d.toDateString() === v.toDateString() ? 'Vandaag' : d.toDateString() === g.toDateString() ? 'Gisteren' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }); }, plusMin = m => `<b class="${m < 0 ? 'af' : 'bij'}">${m < 0 ? '−' : '+'}${geld(Math.abs(m))}</b>`;
function bankPaneel() { const l = [...(Array.isArray(st.bank) ? st.bank : [])].filter(b => b && Number.isFinite(b.m) && Number.isFinite(b.t)).sort((a, b) => b.t - a.t), dagen = []; for (const b of l) { const n = dagNaam(b.t); if (!dagen.length || dagen[dagen.length - 1].n !== n) dagen.push({ n, l: [] }); dagen[dagen.length - 1].l.push(b); }
  return sluit + `<h2>Bankafschrift</h2><p class="saldo">${geld(st.geld)}</p>` + (l.length ? dagen.map(d => { const som = z => d.l.reduce((a, b) => a + (b.m * z > 0 ? b.m : 0), 0), er = som(1), af = som(-1); return `<div class="dag"><h3>${d.n}</h3><span>${er ? plusMin(er) : ''}${af ? plusMin(af) : ''}</span></div><dl class="bank">${d.l.map(b => `<div><dt>${esc(b.w || 'Overig')}<small>${new Date(b.t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</small></dt><dd>${plusMin(b.m)}</dd></div>`).join('')}</dl>`; }).join('') : '<p>Nog niks. Alles wat je vanaf nu koopt en verkoopt komt hier te staan.</p>'); }
/* geld voor alles waar inmiddels een koper voor is */
const wacht = soort => now() + (KOPER[soort][0] + Math.random() * (KOPER[soort][1] - KOPER[soort][0])) * 60000;
function kopers() { let m = 0, n = 0, naam = ''; for (const q of st.pots) if (q.p && q.p.v && q.p.v <= st.t) { m += q.p.m; n++; naam = heet(q.p); boek(q.p.m, naam + ' verkocht', q.p.v); if (st.pots[sel] === q) { sel = null; kijk = false; snij = null; kaart = null; } q.p = null; }
  st.markt = (st.markt || []).filter(k => { if (k.t > st.t) return true; m += k.m; n++; naam = k.naam; boek(k.m, naam + ' verkocht', k.t); return false; }); if (!n) return; st.a = st.t; save(); toast(n > 1 ? `${n} dingen verkocht: +${geld(m)}` : `${naam} verkocht: +${geld(m)}`); if (R) kader(); }
const grensK = (p, k) => grens(p) + (k.weg ? k.weg.length / ({ zenzi: 6.4, orbea: 9.5 }[p.s] || 9.2) : 0) + Math.max(0, k.k2 || 0); // na het knippen van een tak groeit er een nieuwe bij
const vast = k => !k.d && (k.w === undefined || k.w >= 1); // heeft hij al wortels?
/* maakt deze plant nog een uitloper? Een calathea kun je maar een paar keer verdelen */
const maaktUit = (p, k) => { const o = SOORTEN[p.s]; return o.uit && vast(k) && p.k.length < o.max && nogRuimte(p.s) > 0 && (!o.delen || (!k.u && (k.v || 0) < o.delen)); };
/* hoeveel knolletjes er tegelijk aan een alocasia zitten ligt vast per plant; een volwassen plant maakt ze twee keer zo snel */
const knolMax = (k, s) => s === 'loco' ? 2 : 1 + Math.floor(P.dobbel(k.id * 13 + 5)() * 10), knolTempo = k => k.g >= .99 ? 2 : 1;
const maaktKnol = (p, k) => { const o = SOORTEN[p.s]; return o.knol && vast(k) && k.g > .4 && ((k.c || []).length < knolMax(k, p.s) || k.c.some(c => c.r < 1) || p.k.length < o.max); };
const groeit = p => p && !(p.p && p.p.v) && (p.glas ? p.glas.k.some(k => !k.d && (k.w < 1 || !k.kn && k.g < SOORTEN[p.glas.s].glasTot)) : p.p && p.p.k.some(k => !k.d && (k.w < 1 || k.q !== undefined) || vast(k) && ((p.p.s === 'loco' ? !k.wacht : k.g < grensK(p.p, k)) || maaktUit(p.p, k) || maaktKnol(p.p, k))));
/* slaat een stek niet aan, dan wordt hij bruin en blijft hij staan tot je hem weghaalt */
let geworpen = false; // de uitslag wordt meteen bewaard
const mislukt = (k, kans) => { if (bezoek) return false; geworpen = true; if (Math.random() >= kans) return false; k.d = 1; k.w = .5; delete k.q; return true; };
const treur = s => { toast(`Een stek van je ${SOORTEN[s].naam} is niet aangeslagen`); vuil = true; };
/* wortelen gaat alleen door zolang de timer loopt, net als groeien */
function wortel(d) { let nieuws = false; const meld = x => { nieuws = true; toast(x); };
  for (const q of st.pots) if (q.glas) { const g = q.glas, bezig = g.k.filter(k => !k.d && k.w < 1); let af = 0; for (const k of bezig) { k.w += d / WORTEL; if (k.w > 1 - 1e-6) k.w = 1; if (k.w >= 1 && mislukt(k, misKans(g.s))) af++; } if (af) { treur(g.s); nieuws = true; } else if (bezig.length && g.k.every(k => k.d || k.w >= 1)) meld(`Je ${SOORTEN[g.s].naam} heeft wortels`); }
    else if (q.p) for (const k of q.p.k) { if (k.d) continue;
      if (k.w !== undefined) { k.w += d / WORTEL / AARDE_TRAAG; if (k.w >= 1 - 1e-6) { delete k.w; mislukt(k, misKans(q.p.s) * 2) ? (treur(q.p.s), nieuws = true) : meld(`Je ${SOORTEN[q.p.s].naam} heeft wortels`); } }
      else if (k.q !== undefined) { k.q += d / AANSLAAN; if (k.q >= 1 - 1e-6) { delete k.q; if (mislukt(k, misKans(q.p.s))) { treur(q.p.s); nieuws = true; } } } }
  return nieuws; }
/* Een uitloper groeit eerst onder de grond. Per pot is er één tegelijk onderweg; alle planten in de pot helpen mee. b = hoe ver hij is, ui = het nummer van het plantje dat eruit komt */
function onderweg(p, k, f) { const m = p.k.find(x => x.ui !== undefined && maaktUit(p, x)) || k; if (m.ui === undefined) { m.ui = st.n++; m.b = m.b || 0; } m.b += f; if (m.b >= 1) { erbijIn(p, { id: m.ui, g: .005, b: 0, u: 1, mo: m.id }); delete m.ui; m.b = 0; m.v = (m.v || 0) + 1; } }
/* een rijp knolletje dat blijft zitten loopt uit, één tegelijk en alleen als er plek is; een gewone uitloper komt meteen boven */
function knolUit(p, k, d) { if (p.k.length >= SOORTEN[p.s].max || !nogRuimte(p.s) || p.k.some(x => x !== k && (x.c || []).some(c => c.n > 0))) return; const c = k.c.find(c => c.r >= 1 && c.o) || k.c.find(c => c.n > 0) || k.c.find(c => c.r >= 1); if (!c) return; c.n = c.o ? 1 : Math.min(1, (c.n || 0) + d / KNOL_PLANT); if (c.n < 1 - 1e-6) return; k.c.splice(k.c.indexOf(c), 1); erbijIn(p, { id: c.id, g: .005, b: 0, u: 1, mo: k.id }); toast(c.o ? `Je ${heet(p)} heeft een uitloper` : `Een knolletje van je ${heet(p)} is uitgelopen`); return true; }
/* elk knolletje heeft zijn eigen plekje in de aarde en blijft daar liggen als je een ander weghaalt */
const vrijVak = k => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find(v => !k.c.some(c => c.p === v)) ?? 0;
/* Bloeien gaat op de gewone klok, ook als de timer stilstaat: bd telt per plant hoeveel seconden hij al groot genoeg is om te bloeien. Wanneer er een knop, een bloem of een verwelkte bloem is staat in bron/planten/05.
   rt = hoeveel seconden een volgroeide plant al stilstaat: dan vallen de laatste gele bladeren er ook nog af */
function bloeiKlok(dt) { const eerst = !st.bloei; st.bloei = 1; for (const q of st.pots) if (q.p) for (const k of q.p.k) {
    if (!vast(k) || !P.bloeit(q.p.s, k)) delete k.bd; else k.bd = Math.round((k.bd === undefined ? eerst ? P.KNOPTIJD + P.OPENTIJD + k.id * 137 % 3000 : 0 : k.bd + dt) * 10) / 10;
    if (P.GROEITIJD[q.p.s] && vast(k) && k.g >= grensK(q.p, k) - 1e-6) { if ((k.rt || 0) < P.VALTIJD) k.rt = Math.min(P.VALTIJD, Math.round(((k.rt || 0) + dt) * 10) / 10); } } }
function advance() {
  const t = now(); let dt = Math.max(0, (t - st.t) / 1000); st.t = t;
  for (const q of st.pots) if (q.p && q.p.s !== 'loco') { const g = topBij(q.p.s, ruimte(q.r)); g < P.OUD - .01 ? q.p.top = g : delete q.p.top; }
  for (const q of st.pots) if (q.p) for (const k of q.p.k) for (const c of k.c || []) if (c.p === undefined) { const v = c.id % 5; c.p = k.c.some(x => x.p === v) ? vrijVak(k) : v; }
  const rijp = () => { for (const q of st.pots) if (q.p && P.HOY[q.p.s]) for (const k of q.p.k) if (vast(k)) P.hoyRijp(q.p.s, k, grensK(q.p, k)); }; rijp();
  for (const q of st.pots) if (q.p && q.p.s === 'loco') for (const k of q.p.k) if (k.wacht && P.locoHoog(k) < ruimte(q.r) - .5) delete k.wacht;
  bloeiKlok(dt); kopers(); aangeslagen(); if (!st.run) return;
  let nieuws = false; while (dt > 0 && st.run > 0) {
    if (!st.pots.some(groeit)) { st.saldo += st.run; st.run = 0; toast('Alles is volgroeid. De tijd die over was heb je terug.'); break; }
    const d = Math.min(dt, st.run, STAP), nat = st.nat > 0 ? 1 : .5; dt -= d; st.run = Math.max(0, st.run - d); st.nat = Math.max(0, st.nat - d / WATER);
    for (const q of st.pots) if (q.glas) { const o = SOORTEN[q.glas.s]; for (const k of q.glas.k) if (!k.kn && !k.d && k.g < o.glasTot) k.g = Math.min(o.glasTot, k.g + nat * d / o.groei / GLAS_TRAAG); }
    for (const q of st.pots) if (q && q.p && !q.p.v) { const o = SOORTEN[q.p.s], f = nat * d / o.groei;
      for (const k of [...q.p.k]) { if (!vast(k)) continue; if (maaktKnol(q.p, k)) { k.c = k.c || []; for (const c of k.c) c.r = Math.min(1, c.r + f * (q.p.s === 'loco' ? 1 : knolTempo(k)) / KNOL_RIJP); nieuws = knolUit(q.p, k, d) || nieuws; if (k.c.length < knolMax(k, q.p.s)) { k.m = (k.m || 0) + f * (q.p.s === 'loco' ? .18 : knolTempo(k)) * soms(k.id) / KNOL_MAAK; if (k.m >= 1) { k.m = 0; const c = { id: st.n++, r: 0, p: vrijVak(k) }; if (q.p.k.length < o.max && Math.random() < KNOL_UITLOPER) c.o = 1; k.c.push(c); } } } if (q.p.s === 'loco') { groeiLoco(q, k, d, nat); continue; } if (k.g < grensK(q.p, k)) { if (k.rt) { k.rt = Math.round((k.rt - d) * 10) / 10; if (k.rt <= 0) delete k.rt; } } if (k.g < grensK(q.p, k)) k.g = Math.min(grensK(q.p, k), k.g + (k.g < 1 ? f : f / 2)); if (k.g > (o.uitVanaf || .5) && maaktUit(q.p, k)) onderweg(q.p, k, f * soms(k.id) * (o.uitVaak || 1)); } }
    nieuws = wortel(d) || nieuws; aangeslagen(); rijp(); if (st.run <= 0) { st.run = 0; if (!nieuws) toast('Je growth is om'); st.a = t; save(); } else if (geworpen) { st.a = t; save(); } geworpen = false;
  }
}
/* De Loco: n = hoeveel bladeren hij ooit maakte, bl = hoe groot elk blad werd in procenten. Een jong blad volgt meestal groter, een volwassen plant gaat op en neer.
   Zonder water, of net nadat je een knolletje pakte (moe), wordt het volgende blad vaker kleiner. Onder een lage plank blijven de bladeren klein */
function volgendBlad(q, k, droog) { const m = (k.bl[k.bl.length - 1] || 10) / 100, zw = (droog ? .08 : 0) + (k.moe ? .08 : 0), t = Math.random(), groter = .78 - .5 * m - zw, kleiner = .07 + .23 * Math.pow(m, 1.5) + zw; delete k.moe; let n = t < groter ? m + (.05 + .06 * Math.random()) * (1 - .55 * m) : t < groter + kleiner ? m - .05 - .08 * Math.random() : m; n = Math.round(Math.max(.1, Math.min(1, n)) * 100);
  while (n > 6 && P.locoHoog({ id: k.id, g: 0, n: 3, zk: 50, bl: [n, n, n, n] }) > ruimte(q.r) - .5) n -= 2; return n; }
function groeiLoco(q, k, d, nat) { if (k.n === undefined) { k.n = 1.4 + k.g * 8; k.bl = P.locoBegin(k); } const n = k.n + nat * d / LOCO_BLAD; while (k.bl.length < Math.ceil(n + .8)) k.bl.push(volgendBlad(q, k, nat < 1));
  /* wordt hij te hoog voor de plank, dan zakt de stam een stukje de aarde in. Kan dat niet meer, dan wacht hij */
  const t = { ...k, n }, over = P.locoHoog(t) - ruimte(q.r), zak = Math.min(over, Math.max(0, P.locoStam(t))); if (over > 0) { if (over - zak > .3) { k.wacht = 1; return; } k.zk = +((k.zk || 0) + zak).toFixed(3); } k.n = n; k.g = Math.max(k.g, Math.min(1, (n - 1.4) / 8)); }
/* wat een Loco waard is: elk blad telt mee naar hoe groot het is, en de stam per cm */
function locoWaarde(k) { if (k.u && k.g < STEK_START - 1e-6) return 0; const n = k.n === undefined ? 1.4 + k.g * 8 : k.n, bl = k.bl || P.locoBegin(k); let m = 700; for (let i = Math.max(0, Math.floor(n - 7)); i < n + .8; i++) { const a = n - i + .8, v = (bl[Math.min(i, bl.length - 1)] || 5) / 100; m += Math.max(0, Math.min(1, (a - .5) / 1.5, (6.7 - a) / 1.3)) * (40 + 760 * v * v); } return Math.round(m + Math.min(2500, Math.max(0, P.locoStam(k)) * 100)); }
/* De Loco koop je maar één keer. st.eens onthoudt welk knolletje je kocht; ok = hij is aangeslagen in de aarde. Gaat het knolletje daarvoor verloren, dan mag je opnieuw kopen */
const overal = id => st.pots.some(q => ((q.p || q.glas || {}).k || []).some(k => k.id === id && !k.d)) || st.inv.vol.some(v => v.p.k.some(k => k.id === id && !k.d)) || st.los.some(k => k.id === id && !k.d);
const eensStand = s => { const e = (st.eens || {})[s]; return e && e.ok ? 'heb' : e && overal(e.id) ? 'bezig' : !e && now() > LOCO_TOT ? 'weg' : 'koop'; };
function aangeslagen() { for (const s in st.eens || {}) { const e = st.eens[s]; if (!e.ok && st.pots.some(q => q.p && q.p.s === s && q.p.k.some(k => k.id === e.id && vast(k) && k.q === undefined))) { e.ok = 1; toast(`Je ${SOORTEN[s].naam} is aangeslagen`); } } }
/* de ene pilea maakt vaker uitlopers dan de andere */
const soms = id => .4 + 1.6 * P.dobbel(id + 7)();
/* Planten erbij en eruit. Wie blijft staan houdt zijn eigen plekje (pl), dus er verspringt niks als er eentje uit gaat */
function erbijIn(p, k) { const w = k.pv, vrij = v => !p.k.some((x, i) => P.vakVan(x, i) === v), v = w !== undefined && vrij(w) ? w : P.vrijVakje(p.k); delete k.pv; if (v !== p.k.length || p.k.some(x => x.pl !== undefined)) k.pl = v; p.k.push(k); return k; }
/* haalt een plant uit de pot, met alles wat eraan zit, en geeft hem terug zoals hij was */
function haalUit(q, k) { const p = q.p, n = p.k.length, vak = p.k.map(P.vakVan), i = p.k.indexOf(k), uit = P.uitPot(p.s, k, vak[i], n); if (n > 1) p.k.forEach((x, j) => { x.pl = vak[j]; P.houMaat(p.s, x, n); }); p.k.splice(i, 1);
  /* staan er alleen nog uitlopers, dan wordt de grootste de nieuwe hoofdplant */
  if (p.k.length && p.k.every(x => x.u)) { const g = p.k.reduce((a, b) => b.g > a.g ? b : a); p.k[p.k.indexOf(g)] = { ...P.uitPot(p.s, g, g.pl, n), pl: g.pl }; }
  if (!p.k.length) { if (p.nm) uit.nm = p.nm; if (p.oud) uit.oud = p.oud; q.p = null; } return uit; }
/* hele plant voor in de inventory; staat hij nog te wortelen in de aarde, dan is het gewoon weer een stek */
const alsLos = (s, k) => k.w === undefined ? { ...k, s, w: 1, heel: 1 } : { id: k.id, s, g: k.g, w: k.w, ...vorm(k) };
/* per soort mag je hooguit 10 planten in de grond hebben, ook als de pot in je inventory staat. Stekken in water en losse stekken tellen niet mee */
const MAX_SOORT = 10, maxVan = s => SOORTEN[s].tot || MAX_SOORT, inGrond = s => st.pots.concat(st.inv.vol).reduce((n, q) => n + (q.p && q.p.s === s ? q.p.k.filter(k => !k.d).length : 0), 0), nogRuimte = s => Math.max(0, maxVan(s) - inGrond(s));
const volSoort = s => `Je hebt al ${maxVan(s)} keer ${SOORTEN[s].naam} in een pot, meer kan niet`;
const teKlein = k => !!k.d || !!k.u && k.g < STEK_START - 1e-6, eenWaarde = (s, k) => waarde({ s, k: [k] });
/* rijpe knolletjes aan een plant die weggaat houd je zelf */
const knolletjesAf = k => { for (const c of (k.c || []).filter(c => c.r >= 1 && !c.o)) { k.c.splice(k.c.indexOf(c), 1); st.los.push({ id: c.id, s: k.s, g: STEK_START, w: 0, kn: 1 }); } return k; };
const hoogGenoeg = (q, k) => !k.heel || hoogK(k.s, k) <= ruimte(q.r) + 1;
const kanStuk = p => { const o = SOORTEN[p.s].knip; return (o.baby && uitlopers(p) > 0) || ((!o.baby || o.stam) && p.k.some(k => vast(k) && P.plekken(p.s, k) > 0)); };
const kleintjes = p => p.k.filter(k => k.u && k.g >= STEK_START - 1e-6), uitlopers = p => kleintjes(p).length;
const top = k => Math.max(20, Math.round(SOORTEN.pilea.vol * k.g / 5) * 5);
const waarde = d => { const p = { s: d.s, k: d.k.filter(k => !k.d) }, o = SOORTEN[p.s]; return p.s === 'loco' ? p.k.reduce((s, k) => s + locoWaarde(k), 0) : o.node ? Math.round(p.k.reduce((s, k) => s + (k.u && k.g < STEK_START - 1e-6 ? 0 : o.node * Math.max(1, P.nodes(p.s, k))), 0)) : p.k.reduce((s, k) => s + (k.u ? (k.g < STEK_START - 1e-6 ? 0 : Math.max(o.stekw, top(k))) : top(k)), 0); };
/* een losse stek zonder wortels brengt 80% op van wat hij aan de plant waard is (stekw), met wortels de volle prijs. Een pilea telt per node: 6 en 7,5 cent, een kale stam de helft */
const stekWaarde = k => { if (k.heel) return eenWaarde(k.s, k); const o = SOORTEN[k.s], wt = k.w >= 1; return Math.round(k.s === 'pilea' && k.ws ? k.ws * (wt ? 6 : 3) : k.s === 'pilea' && k.f ? P.nodes('pilea', k) * (wt ? 7.5 : 6) : o.perNode ? (wt ? o.node : o.stekw) * Math.max(1, P.nodes(k.s, k)) : (k.s === 'zamio' || k.s === 'zenzi' || k.s === 'orbea') && wt ? o.node : o.stekw); };
/* wat één volgroeide plant op de aanbevolen maat gemiddeld opbrengt: dat staat in de shop */
const volPrijs = s => { if (s === 'loco') return Math.round(locoWaarde({ id: 12, g: 1, n: 40, bl: Array(41).fill(92) }) / 100) * 100; let t = 0; for (let i = 1; i <= 30; i++) t += waarde({ s, k: [{ id: i * 7, g: 1 }] }); return Math.round(t / 30 / 5) * 5; };
const losse = (s, wortels) => st.los.filter(k => k.s === s && (wortels === undefined || (k.w >= 1) === wortels));
const pak = id => { const i = st.los.findIndex(k => k.id === +id); return i < 0 ? null : st.los.splice(i, 1)[0]; };
/* Hoeveel je planten in een uur growth meer waard worden. Alleen planten die nog groeien tellen mee: volgroeid, nog aan het wortelen en knolletjes niet. Een Loco telt mee tot hij ongeveer 14 bladeren maakte */
const perUurS = {}, perUur = () => { let m = 0; for (const q of st.pots) if (q.p && !q.p.v) for (const k of q.p.k) { if (!vast(k)) continue; const s = q.p.s, jong = s === 'loco' ? !k.wacht && (k.n || 0) < 14 : k.g < Math.min(1, grens(q.p)) - .005; if (jong) m += perUurS[s] = perUurS[s] || (s === 'loco' ? 400 : volPrijs(s) * 3600 / SOORTEN[s].groei); } return m * (st.nat > 0 ? 1 : .5); };
/* hoeveel stekken je nu kunt maken */
const rijp = p => p.k.reduce((n, k) => n + (k.c || []).filter(c => c.r >= 1 && !c.o).length, 0);
const knipbaar = p => { const o = SOORTEN[p.s].knip; return (o.baby ? uitlopers(p) + rijp(p) : 0) + (o.baby && !o.stam ? 0 : p.k.reduce((s, k) => s + (vast(k) ? P.plekken(p.s, k) : 0), 0)); };

/* ===== De kamer in 3D ===== */
const stage = $('stage'), KOL = 26, plek = i => ({ x: st.pots[i].x, y: st.h[st.pots[i].r] });
/* Op elke plank passen precies 7 potten. Elke uitbreiding is een veelvoud van 16 cm (een pot), zodat er nooit een halve plek overblijft */
const ZICHT = 124, bijRaam = n => Math.ceil(n * KOL / 16) * 16, rand = z => st.sm ? z * (SMAL_KOL / 2 * KOL + 3) : z * (BEGIN_KOLOMMEN / 2 * KOL + 7 + bijRaam(z < 0 ? st.l : st.r)); // buitenkant van het raam, z = -1 links, 1 rechts
let R, scene, cam, zon, lucht, wereld, boven = 60, view = { i: 0, x: 0, y: 41, h: 112, w: 116, o: 0, s: 0 }, pan = 0, doel = { ...view }, vuil = true, groepen = [], sleep = null;
function doekTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
/* Buiten: een getekende straat met wolken die voorbij drijven, en overdag de zon of 's avonds de maan (volgt licht/donker van je apparaat).
   Dit is een gewone tekening áchter het 3D-beeld; je kijkt er door het raam naar. */
const SCHAAL = 9, RUIM = 420; // tekeneenheden per cm, en extra breedte aan beide kanten
let buitenT = 1000; function tekenBuiten() {
  const w = (rand(1) - rand(-1)) * SCHAAL, a = -RUIM, b = w + RUIM, r = P.dobbel(5), f = n => n.toFixed(0); let ver = '', dicht = '';
  for (let x = a; x < b;) { const v = 70 + r() * 40, h = 130 + r() * 70; ver += `<path d="M${f(x)} 1300V${f(700 - h)}l${f(v / 2)} -46 ${f(v / 2)} 46V1300z"/>`; x += v; }
  for (let x = a, i = 0; x < b; i++) { const v = 96 + r() * 34, y = 700 - r() * 50, q = v / 6; dicht += `<path d="M${f(x)} 1300V${f(y)}h${f(q)}v-26h${f(q)}v-26h${f(q * 2)}v26h${f(q)}v26h${f(q)}V1300z"/>`;
    for (let k = 0; k < 6; k++) dicht += `<rect class="ruit" x="${f(x + v * (k % 2 ? .58 : .2))}" y="${f(y + 18 + (k >> 1) * 48)}" width="${f(v * .22)}" height="30" opacity="${(k + i) % 5 === 0 ? 1 : .45}"/>`; x += v + 4; }
  const wolk = ['M0 80q5-42 50-38 22-44 68-22 48-8 52 34 34 2 30 26z', 'M0 60q5-30 38-26 20-30 52-14 34-4 36 22 22 2 20 18z'], wolken = []; for (let x = a, i = 0; x < b; x += 330, i++) wolken.push([x + r() * 120, 40 + r() * 170, 50 + r() * 40, r() * 60, wolk[i % 2]]);
  const dy = (97 - raamTop()) * SCHAAL, T = buitenT = Math.max(1000, 300 - dy), H = T + 1300, W = (ox, oy) => wolken.map(([x, y, d, v, p]) => `<svg class="wolk" viewBox="-2 -2 176 90" width="176" height="90" aria-hidden="true" style="left:${f(x + ox - a)}px;top:${f(y + oy + T)}px;animation-duration:${f(d)}s;animation-delay:-${f(v)}s"><path d="${p}"/></svg>`).join(''), kop = `viewBox="${a} ${-T} ${b - a} ${H}" width="${b - a}" height="${H}" aria-hidden="true"`; /* de wolken zijn losse plaatjes tussen de lucht en de huizen: zo hoeft de browser niet bij elk beeldje de hele straat opnieuw te tekenen */ $('buiten').innerHTML = `<svg ${kop}><defs><linearGradient id="lucht" x1="0" y1="0" x2="0" y2="1"><stop offset="${((T + 4) / H).toFixed(4)}"/><stop offset="${((T + 796) / H).toFixed(4)}"/></linearGradient></defs><rect x="${a}" y="${-T}" width="${b - a}" height="${H}" fill="url(#lucht)"/><circle class="maan" cx="${f(w - 170)}" cy="${f(135 + dy)}" r="58"/></svg>${W(0, dy)}${dy < -700 ? W(140, dy / 2) : ''}<svg ${kop}><g class="ver">${ver}</g><g class="dicht">${dicht}</g></svg>`;
}
/* houd de tekening op zijn plek achter het raam, ook bij inzoomen en rondkijken */
function plaatsBuiten() { const z = -34, [x0, y0] = scherm(rand(-1), 97, z), [x1, y1] = scherm(rand(1), 0, z), k = (x1 - x0) / ((rand(1) - rand(-1)) * SCHAAL); const s = `translate(${(x0 - RUIM * k).toFixed(2)}px,${((y0 + y1) / 2 - (buitenT + 415) * k).toFixed(2)}px) scale(${k.toFixed(5)})`; if (s !== plaatsBuiten.s) $('buiten').style.transform = plaatsBuiten.s = s; }
function bouwKamer() {
  try { R = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: true, alpha: true, powerPreference: 'default' }); } catch (e) { toast('3D werkt niet in deze browser'); return; }
  R.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(20, 1, 40, 3000);
  zon = new THREE.DirectionalLight(); zon.position.set(-70, 150, 130); zon.target.position.set(0, 40, 0); 
  lucht = new THREE.HemisphereLight(); scene.add(zon, zon.target, lucht);
  const hout = new THREE.MeshStandardMaterial({ color: '#59402f', roughness: .8, envMapIntensity: .35 }), mat = { muur: new THREE.MeshBasicMaterial({ toneMapped: false }), hout, staand: hout };
  wereld = { mat, g: null }; bouwRaam();
  let breedte = innerWidth; new ResizeObserver(() => { if (st && innerWidth !== breedte && !(sleep || til || (trek && trek.aan))) { breedte = innerWidth; if (pasVorm()) { sel = null; kijk = false; snij = null; kaart = null; inricht = false; hand = null; recht(); rol = 1e6; herbouw(); draw(true); } } maat(); kader(); schaduw(); }).observe(stage); maat();
  licht();
  requestAnimationFrame(lus);
}
/* het raam wordt opnieuw opgebouwd als je uitbreidt */
function bouwRaam() {
  const { mat } = wereld; if (wereld.g) { scene.remove(wereld.g); wereld.g.traverse(o => o.geometry && o.geometry.dispose()); } const G = wereld.g = new THREE.Group(); scene.add(G);
  const doos = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); G.add(o); return o; };
  const zA = P.POT.rand, L = rand(-1), Rr = rand(1), b = Rr - L, m = (L + Rr) / 2, top = wereld.top = raamTop(), zK = -12;
  doos(b + 9, 1.7, 21, m, -.85, zA - 10.5, mat.hout); wereld.plank = {}; for (const r of rijen()) if (r !== 1) wereld.plank[r] = doos(b, 1.4, 16.5, m, st.h[r] - .7, zA - 8.25, mat.hout);
  for (const x of [L + 1.2, Rr - 1.2]) doos(2.4, top, 5, x, top / 2, zK, mat.staand); doos(b, 2.4, 5, m, top - .2, zK, mat.hout); doos(b, 2, 5, m, .9, zK, mat.hout);
  if (!st.sm) for (let k = 1, n = Math.round(b / 58); k < n; k++) doos(1.6, top, 3, L + b * k / n, top / 2, zK, mat.staand);
  doos(3000, 700, 6, 0, -350 - 1.7, -12.5, mat.muur); doos(3000, 700, 6, 0, top + .9 + 350, -12.5, mat.muur); doos(1500, 900, 6, L - 750, 0, -12.5, mat.muur); doos(1500, 900, 6, Rr + 750, 0, -12.5, mat.muur);
  tekenBuiten();
  zon.position.x = m - 70; zon.target.position.x = m; zon.target.updateMatrixWorld(); schaduw();
}
function licht() {
  wereld.mat.muur.color.set(MUUR); wereld.mat.hout.color.set(HOUT); zon.color.set('#fff8ec'); zon.intensity = 1.7; lucht.color.set('#ffffff'); lucht.groundColor.set('#c9c2b2'); lucht.intensity = 2.1;
  const e = new THREE.Scene(); e.background = new THREE.Color('#9a948a'); const v = (w, h, k, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), new THREE.MeshBasicMaterial({ color: new THREE.Color(...k) })); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); };
  v(7, 6, [3, 3.1, 3.1], -4, 4, 5); v(5, 4, [3, 3.2, 3.4], 0, 2, -6);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(e, .02).texture; pm.dispose(); schaduw(); }
/* plaatjes voor shop en keuzelijst: de echte 3D-plant, één keer getekend */
const foto = {}; let studio, drukOp = 0;
/* De plaatjes voor de shop zijn van tevoren gemaakt (map fotos, met test/fotos.py). Zo hoeft het spel ze niet te tekenen terwijl je speelt */
const KAST = 'vensterbank-plaatjes'; { const f = n => `fotos/${n}.webp?${P.nr}`; for (const k in SOORTEN) for (const n of ['groot', 'mini', 'jong']) foto[k + n] = f(k + n); foto.locogroot += '-klein'; foto.locomini += '-klein'; for (const k of ['glas', 'bak', ...Array.from({ length: 6 }, (_, c) => 'pot' + c)]) for (const n of ['', 'groot', 'grootmini']) foto[k + n] = f(k + n); }
const kast = (soort, doe) => new Promise((ok, nee) => { const v = indexedDB.open(KAST, 1); v.onupgradeneeded = () => v.result.createObjectStore('p'); v.onerror = v.onblocked = nee; v.onsuccess = () => { const db = v.result, t = db.transaction('p', soort), q = doe(t.objectStore('p')); t.oncomplete = () => { db.close(); ok(q && q.result); }; t.onerror = t.onabort = nee; }; });
/* ook bewaard: hoe de bladeren van elke plant uit elkaar liggen. Dat uitrekenen kost het meeste tijd bij het openen */
const passenHalen = () => Promise.race([kast('readonly', o => o.get('passen')).then(x => { if (x && x.nr === P.nr) for (const [k, v] of x.l) P.PASSEN.set(k, v); }).catch(() => {}), new Promise(ok => setTimeout(ok, 400))]);
let pasKey = ''; const passenBewaren = () => { if (!st || !R) return; const l = st.pots.map(q => winden.get(q)).filter(w => w && w.pas).map(w => [w.pas.nr, w.pas.p]), k = l.map(x => x[0]).join(); if (!l.length || k === pasKey) return; pasKey = k; kast('readwrite', o => o.put({ nr: P.nr, l }, 'passen')).catch(() => {}); };
setInterval(() => { if (!document.hidden && !sleep && !trek && performance.now() - drukOp > 1500) passenBewaren(); }, 15000); document.addEventListener('visibilitychange', () => { if (document.hidden) passenBewaren(); });
/* strak: zonder lege rand eromheen, voor de grote plaatjes in de shop */
function strak(k) { const g = k.width, x = k.getContext('2d'), d = x.getImageData(0, 0, g, g).data; let a = g, b = g, c = 0, e = 0; for (let j = 0; j < g; j += 2) for (let i = 0; i < g; i += 2) if (d[(j * g + i) * 4 + 3] > 5) { a = Math.min(a, i); c = Math.max(c, i); b = Math.min(b, j); e = Math.max(e, j); } if (c <= a || e <= b) return k; const u = document.createElement('canvas'); a = Math.max(0, a - 3); b = Math.max(0, b - 3); u.width = Math.min(g, c + 4) - a; u.height = Math.min(g, e + 4) - b; u.getContext('2d').drawImage(k, -a, -b); return u; }
function maakFoto(sleutel, o, h, y, groot) {
  if (foto[sleutel] || !R) return foto[sleutel] || ''; if (typeof o === 'function') o = o(); // pas tekenen als het plaatje er nog niet is
  if (!studio) { const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff8ec', 1.7); l.position.set(-50, 90, 80); s.add(l, new THREE.HemisphereLight('#ffffff', '#c9c2b2', 2.1)); studio = { s, w: document.createElement('canvas'), c: new THREE.PerspectiveCamera(18, 1, 10, 900) }; }
  /* grote plaatjes worden in vakken van 480 punten getekend: zo zijn ze scherp, ook als het scherm zelf kleiner is */
  const { s, w, c } = studio, n = groot ? 3 : 1, t = groot ? 480 : 240, px = n * t, d = h / 2 / Math.tan(9 * Math.PI / 180), e = R.domElement, kan = e.width >= t && e.height >= t, pr = R.getPixelRatio(); if (kan) { R.setViewport(0, 0, t / pr, t / pr); R.setScissor(0, 0, t / pr, t / pr); R.setScissorTest(true); } else { R.setPixelRatio(1); R.setSize(t, t, false); } s.environment = scene.environment; w.width = w.height = px; R.setClearColor(0, 0); s.add(o); if (groot) P.dikte(o, true); c.position.set(0, y + d * .14, d); c.lookAt(0, y, 0);
  const x = w.getContext('2d'); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (n > 1) c.setViewOffset(px, px, i * t, j * t, t, t); R.render(s, c); x.drawImage(e, 0, e.height - t, t, t, i * t, j * t, t, t); } c.clearViewOffset();
  if (groot) { const k = strak(w); foto[sleutel] = k.toDataURL('image/webp', .93); const m = document.createElement('canvas'), z = 190 / Math.max(k.width, k.height); let b = k; while (b.width * .5 > k.width * z) { const q = document.createElement('canvas'); q.width = Math.round(b.width / 2); q.height = Math.round(b.height / 2); q.getContext('2d').drawImage(b, 0, 0, q.width, q.height); b = q; } m.width = Math.round(k.width * z); m.height = Math.round(k.height * z); const mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(b, 0, 0, m.width, m.height); foto[isPlant(sleutel) ? sleutel.replace('groot', 'mini') : sleutel + 'mini'] = m.toDataURL('image/png'); } else foto[sleutel] = w.toDataURL('image/png');
  s.remove(o); P.weg(o); if (kan) { R.setScissorTest(false); R.setViewport(0, 0, e.width / pr, e.height / pr); } else maat(); vuil = true; return foto[sleutel];
}
const isPlant = k => !/^(pot\d|glas|bak)/.test(k);
const samen = (...d) => { const o = new THREE.Group(); o.add(...d); return o; };
/* de rest van de plaatjes komt één voor één als het spel al draait; wie de shop meteen opent krijgt ze direct */
function fotoVan(k, n) { if (foto[k + n]) return; const o = SOORTEN[k], [h, hj] = BEELD[k];
  if (n === 'groot') maakFoto(k + n, () => samen(P.pot(0), P.plant(k, k === 'loco' ? [{ id: 12, g: .2, n: 3.3, bl: [8, 13, 18, 22, 26] }] : [{ id: 29, g: .85 }, ...(HANGT[k] ? [{ id: 31, g: .6 }, { id: 35, g: .7 }] : [])])), h * 1.25, HANGT[k] ? -.5 : h / 2 - 1.5, true); else maakFoto(k + n, () => samen(P.pot(0), P.plant(k, o.start.map((g, i) => ({ id: 70 + i, g })))), hj, hj / 2 - 1.5); }
function maakFotos() { for (const k in SOORTEN) { fotoVan(k, 'groot'); fotoVan(k, 'jong'); } maakFoto('glas', () => P.glas('pothos', []), 13, 5); maakFoto('bak', () => P.bak([]), 11, 2.5); }
/* van elke losse stek een eigen plaatje: precies de stek zoals je hem hebt geknipt, met de wortels die hij al heeft */
const stekFoto = k => { if (k.heel) { const n = 'heel' + k.id + '.' + k.g.toFixed(3); if (!foto[n] && R) { const t = { ...k, pl: k.pv }, pl = P.plant(k.s, [t]), o = samen(pl, P.onder(k.s, [{ ...t, w: undefined, c: [], ui: undefined }], pl.userData.starts)), d = new THREE.Box3().setFromObject(o), c = d.getCenter(new THREE.Vector3()), m = d.getSize(new THREE.Vector3()); o.children.forEach(x => { x.position.x -= c.x; x.position.z -= c.z; }); maakFoto(n, o, Math.max(m.x, m.y, 7) * 1.06 + m.z * .1, c.y); } return `<img src="${foto[n] || ''}" alt="">`; }
  if (k.kn && k.w < 1) return `<img src="${maakFoto('knol' + Math.floor(k.w * 4) + k.id, () => P.bak([k]), 11, 2.8)}" alt="">`;
  const n = 'stek' + k.id + '.' + Math.floor(k.w * 4) + '.' + k.g.toFixed(2); if (!foto[n] && R) { const o = P.stek(k.s, k), d = new THREE.Box3().setFromObject(o), c = d.getCenter(new THREE.Vector3()), m = d.getSize(new THREE.Vector3()); o.position.x -= c.x; o.position.z -= c.z; maakFoto(n, o, Math.max(m.x, m.y, 7) * 1.12 + m.z * .1, c.y); }
  return `<img src="${foto[n] || ''}" alt="">`; };
const plaat = (k, soort) => foto[k + soort] ? `<img src="${foto[k + soort]}" alt="">` : '';
const schaduw = () => { vuil = true; };
/* de knoppen bovenin zijn precies zo breed als het raam en staan er vlak boven. Past het raam niet in beeld, dan blijven ze binnen het scherm */
function zetKop() { if (!R || (sel != null && !moving)) return; const e = document.querySelector('header'), W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; if (st.sm) { const l = Math.max(8, (W - (rand(1) - rand(-1)) * smMaat(W)) / 2 - 4) + 'px'; e.style.left = e.style.right = l; e.style.top = '8px'; document.body.style.setProperty('--onder', 8 + e.offsetHeight + 'px'); document.body.style.setProperty('--links', l); return; } const h = zichtHoog(doel.h, doel.w, doel.s), m = H / h, I = inzet(), il = 8 + Math.max(0, -I), ir = 8 + Math.max(0, I), l0 = Math.max(il, (W - I) / 2 + (rand(-1) - doel.x) * m), r0 = Math.max(ir, (W + I) / 2 - (rand(1) - doel.x) * m), kort = Math.max(0, (vriendAan() ? 560 : 440) - (W - l0 - r0)) / 2, l = Math.max(il, l0 - kort), r = Math.max(ir, r0 - kort), smal = 0, y = Math.max(8, H / 2 - (raamTop() + 1 - doel.y + (doel.s - boven) / 2 / H * h) * m - e.offsetHeight - 8);
  e.style.left = (smal || l) + 'px'; e.style.right = (smal || r) + 'px'; e.style.top = y + 'px'; document.body.style.setProperty('--onder', y + e.offsetHeight + 'px'); document.body.style.setProperty('--links', (smal || l) + 'px'); }
function maat() { boven = document.querySelector('header').offsetHeight + (st && st.sm ? 14 : 18); const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; vlot.k = 1; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; camera(); }
/* onderste kaart en bovenbalk nemen ruimte in: het beeld schuift mee zodat de planten vrij blijven */
const kaartHoog = () => !$('panel').hidden && !$('panel').classList.contains('cadeau') && !$('panel').classList.contains('zijkant') ? $('panel').offsetHeight + 12 : 0;
function kader() { const lk = [sel, !!snij, kijk].join(); if (lk !== loep.k) { loep.k = lk; if (loep.z > 1) loep.uit = true; } const z = sel != null && !moving; if (z) { const l = plek(sel); if (snij) { snijKader(); return; } if (kijk) { doel = { x: l.x, y: l.y + 6.5, h: 25, w: 21, o: 0, s: 120 }; vuil = true; return; } const q = st.pots[sel].p, ex = q ? Math.max(0, ...q.k.map(k => k.g - 1)) * 34 : 0; const H = q && !HANGT[q.s] ? hoogVan(st.pots[sel]) : 0; /* een hoge plant past er van pot tot top in */ doel = { x: l.x, y: l.y + Math.max(9 + (q && (HANGT[q.s]) ? -ex * .3 : ex * .35), (H - 5) / 2), h: Math.max(54 + ex, H + 11), w: 50 + ex * .5 + (q && q.s === 'monstera' ? 8 : 0), o: 0, s: Math.max(160, kaartHoog() + 14) }; }
  else if (st.sm) { if (!inricht) rolHand = null; const g = rolGrens(); rolPlek(g); rol = Math.max(g.a, Math.min(g.b, rol)); doel = { x: 0, y: rol - boven / 2 / g.m, h: 1, w: smBreed(), o: 0, s: 0 }; }
  else { const half = ZICHT / 2, L = rand(-1), Rr = rand(1); klemPan(); doel = { x: Rr - L <= half * 2 ? (L + Rr) / 2 : pan, y: beeldH() / 2 - onderRuim(), h: beeldH(), w: half * 2, o: 0, s: kaart === 'shop' || (kaart === 'info' && infoVan === 'shop') ? 0 : kaartHoog() }; } zetKop(); vuil = true; }
/* bij het knippen: nog dichterbij, en slepen om langs de plant te schuiven */
function snijKader() { const g = groepen[sel]; if (!snij || snij.k || !g || !g.pt.length) return; const l = plek(sel), xs = g.pt.map(q => l.x + q.p.x), ys = g.pt.map(q => l.y + q.p.y), b = snij.vak = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], h = Math.max(20, Math.min(32, b[3] - b[2] + 15)); snij.k = 1; doel = { x: (b[0] + b[1]) / 2, y: b[3] - b[2] + 12 > h ? b[3] - h / 2 + 5 : (b[2] + b[3]) / 2, h, w: Math.max(16, Math.min(26, b[1] - b[0] + 12)), o: 0, s: 130 }; vuil = true; }
function klemPan() { const zicht = Math.max(ZICHT, zichtHoog(beeldH(), ZICHT) * smalB(inzet())) / 2 - 6, L = rand(-1) + zicht, Rr = rand(1) - zicht; pan = L > Rr ? (L + Rr) / 2 : Math.max(L, Math.min(Rr, pan)); }
const vrij = s => Math.max(.3, 1 - (boven + s) / Math.max(1, stage.clientHeight)), zichtHoog = (h, w, s = 0, i = inzet()) => Math.max(h / vrij(s), w / smalB(i));
/* De inventory is een vlak links of rechts, over de hele hoogte. Het raam schuift en krimpt mee, zodat er nooit iets onder het vlak ligt.
   invKant = -1 links of 1 rechts: de kant waar naast het raam de meeste muur over is. inzet = hoeveel pixels het vlak inneemt, met de kant als teken */
let invKant = 1; const invB = () => { const w = stage.clientWidth; return st.sm && w < 600 ? 124 : w < 900 ? 216 : 330; }, metZij = () => inricht && (!kaart || invB() > 200), inzet = () => st && metZij() ? invKant * (invB() + 14) : 0, smalB = i => cam.aspect * (1 - Math.abs(i) / Math.max(1, stage.clientWidth));
function kiesKant() { if (!R) return; const W = stage.clientWidth, l = scherm(rand(-1), 0, 0)[0], r = W - scherm(rand(1), 0, 0)[0]; invKant = !st.sm && l > r + 30 ? -1 : 1; }
/* de loep: met twee vingers (of het muiswiel) zoom je in op wat je ziet, met één vinger schuif je dan rond */
const loep = { z: 1, x: 0, y: 0, uit: false, k: '' }, vingers = new Map(); const ZOOM_PLANT = 10; // zo ver kun je inzoomen als je op één plant kijkt
let knijp = null;
function zoom(z, fx, fy, x, y) { loep.uit = false; loep.z = Math.max(1, Math.min(sel != null ? ZOOM_PLANT : 4, z)); loep.x = fx - x / loep.z; loep.y = fy - y / loep.z; vuil = true; }
function camera() { const h = zichtHoog(view.h, view.w, view.s, view.i), vx = view.x + view.i / 2 * h / Math.max(1, stage.clientHeight), d = h / 2 / Math.tan(10 * Math.PI / 180), y = view.y - (view.s - boven) / 2 / Math.max(1, stage.clientHeight) * h, k = .13; cam.position.set(vx + Math.sin(view.o) * d, y + d * k, Math.cos(view.o) * d); cam.lookAt(vx, y, 0); const W = stage.clientWidth, H = stage.clientHeight; loep.x = Math.max(0, Math.min(W - W / loep.z, loep.x)); loep.y = Math.max(0, Math.min(H - H / loep.z, loep.y)); document.body.classList.toggle('dichtbij', loep.z > 1.08); if (loep.z > 1.001) cam.setViewOffset(W, H, loep.x, loep.y, W / loep.z, H / loep.z); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const scherm = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; };

/* potten: alleen opnieuw opbouwen als er iets zichtbaars verandert, hooguit één per beeldje */
const omg = i => { const x = plek(i).x; return { planken: rijen().map(r => st.h[r] - st.h[st.pots[i].r]), l: Math.round(x - rand(-1)), r: Math.round(rand(1) - x), ...(st.sm ? { smal: 1 } : {}) }; };
/* potten en glazen in de buurt: daar blijven bladeren ook van af */
const buren = i => { const l = plek(i), o = []; st.pots.forEach((q, j) => { const m = plek(j); if (j !== i && Math.abs(m.x - l.x) < 46) o.push({ x: m.x - l.x, y: m.y - l.y, glas: !!q.t, vol: q.p ? 1 : 0, vlak: groepen[j] ? groepen[j].vlak : null }); }); return o; };
const buurt = i => (sleep && sleep.pot) || til ? (groepen[i] || {}).buurt || '' : buren(i).map(b => [b.x, b.y, +b.glas, b.vol]).join(';') + '|' + st.h;
const sleutel = (q, i) => (q && q.p && sel === i ? 'F' : '') + (q && q.p && (HANGT[q.p.s]) ? [omg(i).l, omg(i).r].join() : '') + ':' + (q && q.p ? buurt(i) : '') + ':' + (q ? (q.t || '') + q.c + (q.p ? q.p.s + q.p.k.map(k => [k.id, Math.round(k.g * (sel === i ? 450 : 240) * (k.g > 1 ? 2 : 1)), k.u || 0, P.levenNr(q.p.s, k), JSON.stringify([k.n && Math.round(k.n * (sel === i ? 150 : 60)), k.bl && k.bl.length, k.zk && k.zk.toFixed(1), k.cut, k.weg, k.v, k.k2, k.cut2, k.d, k.mr, k.tg, k.rg, k.pl, k.dk, k.ni, k.ma]), snij && st.pots[sel] === q ? 'S' + JSON.stringify(snij.keus) : '', wijs === k.id ? 'W' : '', kijk && st.pots[sel] === q ? 'R' + (k.w || '') + (k.c || []).map(c => c.id + c.r.toFixed(3) + (c.n || 0).toFixed(2)) + (k.ui || '') + (k.b || 0).toFixed(2) : '']).join() : q.glas ? 'glas' + q.glas.s + q.glas.k.map(k => [k.id, Math.round(k.g * 900), k.w.toFixed(3), k.d]).join() : '') : '');
/* De rekenaar rekent planten uit in de achtergrond (rekenaar.js), zodat het beeld nooit stilstaat. Lukt dat niet in deze browser, dan rekent het spel zelf */
let rekenaar = null, bezigNr = 0, pauze = 0; const werkt = new Map(); // pot -> {nr, k} waar de rekenaar nu mee bezig is
(() => { try { const src = ([...document.scripts].map(x => x.src).find(x => /planten\.js/.test(x)) || ''); if (!src || !window.Worker) return; const u = new URL('rekenaar.js', src); u.search = new URL(src).search; const w = new Worker(u); w.onerror = () => { rekenaar = null; werkt.clear(); vuil = true; };
  w.onmessage = e => { const d = e.data; if (d.klaar) { rekenaar = w; return; } for (const [q, b] of werkt) if (b.nr === d.nr) { b.uit = d; vuil = true; } }; } catch (e) {} })();
/* ===== Vallen: een geel blad of een verwelkte bloem die er net af is, dwarrelt naar beneden, blijft even liggen en verdwijnt dan ===== */
const valt = []; // {o, v, w, t, l}
function laatVallen(g, nu, q) { if (!g.valt || !g.ms.length || rustig.matches || document.hidden) return; for (const nm in g.valt) { const [b0, b1, s0, s1, ver] = g.valt[nm]; if (ver < .7 || nu && nu[nm] || !q.p.k.some(k => String(k.id) === nm.replace(/^b/, '').split('.')[0]) || valt.length > 11) continue;
    const delen = [[g.ms[0], b0, b1, g.mt[0]], [g.ms[1], s0, s1, g.mt[1]]].filter(d => d[2] > d[1]), c = new THREE.Vector3(); let n = 0; for (const [m, a, b] of delen) { const p = m.attributes.position; if (!p || p.count < b) { n = -1; break; } for (let i = a; i < b; i++, n++) c.add(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i))); } if (n < 3) continue; c.divideScalar(n);
    const o = new THREE.Group(); let laag = 0; for (const [m, a, b, mat] of delen) { const f = new THREE.InstancedBufferGeometry(); for (const x of ['position', 'normal', 'uv', 'color', 'aW']) { const u = m.attributes[x], z = u.itemSize, d = x === 'aW' ? new Float32Array((b - a) * z) : u.array.slice(a * z, b * z); if (x === 'position') for (let i = 0; i < d.length; i += 3) { d[i] -= c.x; d[i + 1] -= c.y; d[i + 2] -= c.z; laag = Math.min(laag, d[i + 1]); } f.setAttribute(x, new THREE.BufferAttribute(d, z)); }
      f.setAttribute('aLaag', new THREE.InstancedBufferAttribute(new Float32Array([0, .25, .5, .75, 1]), 1)); f.instanceCount = 1; const ix = []; for (let i = 0; i < m.index.count; i += 3) { const d = [0, 1, 2].map(j => m.index.getX(i + j)); if (d.every(x => x >= a && x < b)) ix.push(...d.map(x => x - a)); } f.setIndex(ix); const e = new THREE.Mesh(f, mat); e.frustumCulled = false; o.add(e); }
    o.position.copy(c).add(g.o.position); scene.add(o); valt.push({ o, pot: q, v: new THREE.Vector3((Math.random() - .5) * 9, 0, 1 + Math.random() * 3.5), fase: Math.random() * 6, t: 0, l: 0, as: new THREE.Vector3(Math.random() - .5, .3, Math.random() - .5).normalize() }); } }
/* waar een blad landt: de eerste plank onder hem, maar alleen als hij niet voorbij de rand is */
const landt = (x, y, z) => z > P.POT.rand + .4 ? -1e3 : Math.max(0, ...rijen().map(r => st.h[r]).filter(h => h < y + .6));
function val(dt) { if (!valt.length) return false; for (const b of [...valt]) { const p = b.o.position; b.t += dt; if (!b.l) { /* een blad valt niet recht: het zwenkt heen en weer en draait daarbij */
        const s = Math.sin(b.t * 4.2 + b.fase); b.v.y = Math.max(-46, b.v.y - 130 * dt); p.x += (b.v.x + s * 17) * dt; p.z += b.v.z * dt; { const k = plek(st.pots.indexOf(b.pot) < 0 ? 0 : st.pots.indexOf(b.pot)); if (Math.abs(p.x - k.x) < 6.6 && p.y < k.y + 12 && p.z < 7) p.z += (7 - p.z) * Math.min(1, dt * 9); } p.y += b.v.y * (.72 + .28 * Math.abs(s)) * dt; b.o.rotateOnWorldAxis(b.as, dt * (1.6 + s * 1.4)); const g = landt(p.x, p.y, p.z); if (p.y <= g + .5) { p.y = g + .5; b.l = b.t; b.q = b.o.quaternion.clone(); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(b.q); b.r = new THREE.Quaternion().setFromUnitVectors(n, new THREE.Vector3(0, n.y < 0 ? -1 : 1, .12).normalize()).multiply(b.q); } }
      else { const a = Math.min(1, (b.t - b.l) * 4); b.o.quaternion.slerpQuaternions(b.q, b.r, a); const k = Math.max(0, 1 - Math.max(0, b.t - b.l - 7) / 1.5); b.o.scale.setScalar(Math.max(.001, k)); if (k > 0 && k === 1 && a === 1) { b.rust = true; continue; } }
      if (b.o.scale.x < .01 || p.y < -60 || b.t > 30 || !st.pots.includes(b.pot)) { scene.remove(b.o); b.o.traverse(m => m.geometry && m.geometry.dispose()); valt.splice(valt.indexOf(b), 1); } } return true; }
function zetPot(i, k, maak) { const q = st.pots[i], g = groepen[i], o = new THREE.Group(), rad = kijk && sel === i && q.p; let kn = [], pt = [], vlak = null;
  if (q.t === 'bak') o.add(P.bak(q.glas ? q.glas.k : [], windVan(q))); else if (q.t) o.add(q.glas ? P.glas(q.glas.s, q.glas.k, windVan(q)) : P.glas('pothos', [])); else if (rad) o.add(P.kijkpot(q.c)); else o.add(P.pot(q.c));
  const ms = [], mt = []; let valt = null; if (q.p) { const pl = maak(); valt = pl.userData.valt; if (g && g.pot === q && !kijk && !snij) laatVallen(g, valt, q); pt = pl.userData.punten; vlak = pl.userData.vlak; if (rad) { const on = P.onder(q.p.s, q.p.k, pl.userData.starts); kn = on.userData.knollen; o.add(on); } o.add(pl); pl.children.slice(0, 2).forEach(m => { ms.push(m.geometry); mt.push(m.material); }); }
  if (g) { P.weg(g.o); scene.remove(g.o); } P.dikte(o, sel === i); const l = plek(i); if (g) { o.rotation.z = g.o.rotation.z; o.position.copy(g.o.position); } else o.position.set(l.x, l.y, 0); scene.add(o);
  groepen[i] = { o, k, kn, pt, vlak, ms, mt, valt, pot: q, id: q.p ? q.p.k.map(x => x.id).join() : '', kv: g ? g.kv : 0, buurt: buurt(i), doel: g ? g.doel || new THREE.Vector3(l.x, l.y, 0) : null }; schaduw(); }
function bouwPotten(alles) {
  if (!til && wereld.top !== undefined && raamTop() !== wereld.top) { bouwRaam(); kader(); }
  for (const q of werkt.keys()) if (!st.pots.includes(q)) werkt.delete(q);
  /* de pot die je hebt aangetikt gaat voor, anders wacht hij op planten eromheen */
  for (let nr = 0; nr < st.pots.length; nr++) { const i = sel == null || sel >= st.pots.length ? nr : nr === 0 ? sel : nr <= sel ? nr - 1 : nr;
    const q = st.pots[i], k = sleutel(q, i), g = groepen[i]; if (g ? g.k === k : !k) { werkt.delete(q); continue; }
    const sleept = sleep && sleep.pot; /* terwijl er iets beweegt bouwen we niks om, dat kan erna */ if (!alles && g && i !== sel && zwaait) continue;
    const w = windVan(q), zelfde = g && g.pot === q && q.p && g.id === q.p.k.map(x => x.id).join(), omgeving = () => { const u = { ...omg(i), snij: sel === i ? snij : null, wijs: sel === i ? wijs : null, buren: buren(i), kijk: kijk && sel === i, fijn: sel === i, wind: w, vorig: zelfde ? g.ms : null, direct: w.nieuwePlek || /* staat er iets anders naast dan eerst? Dan zoekt ook deze plant één keer een nieuwe plek voor zijn bladeren */ zelfde && g.buurt !== buurt(i) ? 1 : 0 }; return u; };
    if (!q.p || !rekenaar || alles || (sel === i && (snij || wijs || kijk))) { const t0 = performance.now(); if (!alles && g && i !== sel && !sleept && t0 < pauze) continue; zetPot(i, k, () => P.plant(q.p.s, q.p.k, omgeving())); w.nieuwePlek = false; werkt.delete(q); if (g) { const t1 = performance.now(); pauze = t1 + Math.min(700, (t1 - t0) * 5); } if (!alles) return true; continue; }
    const b = werkt.get(q); if (b && b.k === k) { if (!b.uit) continue; werkt.delete(q); if (b.uit.fout) { rekenaar = null; return true; } const u = omgeving(); zetPot(i, k, () => P.uitPak(q.p.s, b.uit.k, u)); return true; }
    if (b && !b.uit || [...werkt.values()].filter(x => !x.uit).length > 1) continue;
    const u = omgeving(), pasnr = P.pasNr(q.p.s, q.p.k, u), pas = w.pas && w.pas.nr === pasnr ? w.pas : P.PASSEN.has(pasnr) ? { nr: pasnr, p: P.PASSEN.get(pasnr) } : null;
    const nr2 = ++bezigNr; werkt.set(q, { nr: nr2, k }); w.nieuwePlek = false; rekenaar.postMessage({ nr: nr2, soort: q.p.s, takken: JSON.parse(JSON.stringify(q.p.k)), omg: { planken: u.planken, l: u.l, r: u.r, smal: u.smal, fijn: u.fijn, direct: u.direct, buren: u.buren.map(x => pas ? { x: x.x, y: x.y, glas: x.glas, vol: x.vol } : x), wind: { pas, plekken: pas ? null : w.plekken } } });
  } return false;
}
const rustig = matchMedia('(prefers-reduced-motion:reduce)'); let vorige = 0;
/* ===== Stekken in water: elke 3 seconden krijgt een andere stek een lichtrode rand, en zijn balkje ook ===== */
const RING = 3000; let ring = null, stil = null; // stil = in dit glas heb je zelf gekozen
function ringen(t) { const q = sel != null && !moving && !inricht && !kaart ? st.pots[sel] : null, k = q && q.glas && q.glas.k.length > 1 && groepen[sel] ? q.glas.k : null;
  if (!k) { if (wijs) P.randMaat.value.set(6.8 / stage.clientWidth, 6.8 / stage.clientHeight); if (ring) { haalRing(); ring = null; return true; } return false; }
  /* heb je zelf een stek aangetikt, dan blijft de rand daar en wisselt hij niet meer */
  const vastNr = k.findIndex(x => x.id === wijs); if (stil === q && vastNr < 0) { if (ring) { haalRing(); ring = null; return true; } return false; }
  if (!ring || ring.pot !== q) { haalRing(); ring = { pot: q, t0: t + 350, nr: -1 }; } if (vastNr < 0 && t < ring.t0) return false;
  const f = (t - ring.t0) % RING, nr = vastNr < 0 ? Math.floor((t - ring.t0) / RING) % k.length : vastNr, z = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, m = rustig.matches || vastNr >= 0 ? 1 : z(f / 380) * z((RING - f) / 380), g = groepen[sel].o;
  const om = ring.nr !== nr || ring.o !== g; if (om) { haalRing(); ring.nr = nr; ring.o = g; g.traverse(o => { if (o.userData.stek === k[nr].id) ring.k = o; }); ring.m = ring.k ? P.omlijn(ring.k) : null; }
  document.querySelectorAll('[data-ring]').forEach(e => e.classList.toggle('aan', +e.dataset.ring === nr && (vastNr >= 0 || f > 60 && f < RING - 260)));
  const px = 3.4 * m, anders = Math.abs(px - (ring.px || 0)) > .02; ring.px = px; P.randMaat.value.set(px * 2 / stage.clientWidth, px * 2 / stage.clientHeight); return anders || om; }
function haalRing() { if (ring && ring.m) { ring.m.forEach(x => { if (x.renderOrder === 5) x.geometry.dispose(); }); if (ring.k) ring.k.remove(...ring.m); } if (ring) ring.m = ring.k = null; document.querySelectorAll('[data-ring].aan').forEach(e => e.classList.remove('aan')); }
/* ===== Wind en nazwaai: elke pot is een veer. De wind duwt er af en toe zacht tegenaan, en als je hem optilt blijven ranken en bladeren achter =====*/
const winden = new WeakMap(), windVan = q => { let w = winden.get(q); if (!w) { w = { ...P.nieuweWind(), v: new THREE.Vector3(), p: null, pv: new THREE.Vector3() }; winden.set(q, w); } return w; };
let vlaag = { begin: 2500, duur: 4500, kracht: .8, kant: 1 }, laatst = 0, zwaait = false; // zwaait = er beweegt iets flink, dan gaan soepele beelden voor
function waai(t, dt) { zwaait = !!(sleep && sleep.pot);
  if (t > vlaag.begin + vlaag.duur) vlaag = { begin: t + 5000 + Math.random() * 9000, duur: 3500 + Math.random() * 4000, kracht: .5 + Math.random() * .6, kant: Math.random() < .7 ? 1 : -1 };
  let druk = false; const T = t / 1000;
  groepen.forEach((g, i) => { const q = st.pots[i]; if (!g || !q || !(q.p || q.glas)) return; const w = windVan(q), u = w.u, o = g.o.position; if (laag2.aan && i !== laag2.i) return;
    if (w.glij === undefined || u.uM.value === 1) w.glij = u.uM.value ? 1 : 0; if (w.glij > 0) { w.glij = Math.max(0, w.glij - dt / (rustig.matches ? .01 : .9)); u.uM.value = w.glij ? Math.min(.9999, w.glij * w.glij * (3 - 2 * w.glij)) : 0; druk = true; } if (snij && sel === i) { u.uZ.value.set(0, 0, 0); u.uZ2.value.set(0, 0, 0); u.uF.value = 0; return; }
    /* de windvlaag trekt van links naar rechts langs de planten */
    const fase = t - (o.x + 60) * 9 * vlaag.kant, x = (fase - vlaag.begin) / vlaag.duur, zacht = rustig.matches || x <= 0 || x >= 1 ? 0 : Math.sin(x * Math.PI) ** 2 * vlaag.kracht, duw = zacht * (.6 + .5 * Math.sin(T * 1.9 + i * 1.3) + .3 * Math.sin(T * 3.7 + i * 2.1));
    if (!w.p) w.p = o.clone(); const snel = o.clone().sub(w.p).divideScalar(dt); w.p.copy(o);
    /* Een hangende rank is een slinger: hij blijft achter, zwaait door en komt in een paar tellen tot rust. De punt volgt de rank met een eigen veer en slaat dus iets later en verder uit.
       Hoe verder hij uitwijkt, hoe harder hij terugtrekt; zo buigt hij zacht af in plaats van ergens tegenaan te lopen. Stevige planten bewegen korter en sneller. */
    const slap = !!(q.p && HANGT[q.p.s]), k = slap ? 58 : 150, c = slap ? 2.7 : 5, uit = slap ? 19 : 8, k2 = slap ? 105 : 260, c2 = slap ? 7.5 : 16, z = u.uZ.value, z2 = u.uZ2.value, wind = new THREE.Vector3(duw * vlaag.kant * 1.5, 0, duw * .55); w.v2 = w.v2 || new THREE.Vector3();
    if (!rustig.matches) { const stoot = snel.clone().sub(w.pv0 || snel).clampLength(0, 260); w.v.addScaledVector(stoot, slap ? -.62 : -.3); } w.pv0 = snel.clone();
    const n = Math.ceil(dt / .012), h = dt / n; for (let a = 0; a < n; a++) { const stijf = 1 + z.lengthSq() / (uit * uit); w.v.addScaledVector(wind, k * h).addScaledVector(z, -k * stijf * h).addScaledVector(w.v, -c * h); z.addScaledVector(w.v, h); w.v2.addScaledVector(z2.clone().sub(z), -k2 * h).addScaledVector(w.v2, -c2 * h); z2.addScaledVector(w.v2, h); }
    z.clampLength(0, uit * 1.5); z2.clampLength(0, uit * 1.7);
    const vaart = w.v.length(), doelF = zacht * .55 + Math.min(slap ? 1.1 : .9, vaart * (slap ? .008 : .014)); u.uF.value += (doelF - u.uF.value) * (1 - Math.exp(-dt * 9)); w.t = (w.t === undefined ? T % 1000 : w.t) + dt * (1 + Math.min(1.6, vaart * .016)); u.uT.value = w.t;
    if (vaart > 7) zwaait = true; if (zacht > .002 || vaart > .12 || z.length() > .04 || u.uF.value > .008) druk = true; });
  return druk;
}
/* potten glijden naar hun plek in plaats van te springen */
function glij(dt) { let b = false; groepen.forEach(g => { if (!g) return;
  /* een pot die los van het raster hangt, helt heel licht mee (hooguit 2 graden); op de plank blijft hij recht */
  const vast = sleep && sleep.pot && sleep.vrij && groepen[sleep.i] === g, h0 = vast && g.doel && !rustig.matches ? Math.max(-.03, Math.min(.03, (g.doel.x - g.o.position.x) * .003)) : 0; if (h0 || g.o.rotation.z || g.kv) { g.kv = ((g.kv || 0) + (h0 - g.o.rotation.z) * 90 * dt) * Math.exp(-dt * 16); g.o.rotation.z += g.kv * dt; if (!h0 && Math.abs(g.kv) < .004 && Math.abs(g.o.rotation.z) < .001) g.kv = g.o.rotation.z = 0; b = true; }
  if (!g.doel) return; const p = g.o.position; if (p.distanceTo(g.doel) < .02) { p.copy(g.doel); if (!(sleep && sleep.pot && groepen[sleep.i] === g)) g.doel = null; return; } rustig.matches ? p.copy(g.doel) : p.lerp(g.doel, 1 - Math.exp(-dt * 16)); b = true; }); return b; }
/* een lichtgroene cirkel op de plank en een streepje op de rand eronder: deze pot of dit glas heb je gekozen */
let gekozen = null;
function toonKeuze() { const g = sel != null && !moving && !kijk ? groepen[sel] : null; if (!g) { if (gekozen && gekozen.visible) { gekozen.visible = false; return true; } return false; }
  if (!gekozen) { const d = document.createElement('canvas'); d.width = d.height = 256; const x = d.getContext('2d'), v = x.createRadialGradient(128, 128, 40, 128, 128, 126); v.addColorStop(0, '#c8f0a4cc'); v.addColorStop(.62, '#c8f0a4aa'); v.addColorStop(1, '#c8f0a400'); x.fillStyle = v; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#e6ffcf'; x.lineWidth = 7; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke();
    const t = new THREE.CanvasTexture(d); t.encoding = THREE.sRGBEncoding; const m = k => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...k }), vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m({ map: t })), streep = new THREE.Mesh(new THREE.BoxGeometry(1, .5, .1), m({ color: '#c8f0a4' })); vlak.rotation.x = -Math.PI / 2; vlak.position.y = .05; vlak.renderOrder = streep.renderOrder = 1; gekozen = new THREE.Group(); gekozen.add(vlak, streep); scene.add(gekozen); }
  const T = st.pots[sel].t, b = T === 'bak' ? 8 : T ? 6.4 : 9, p = g.o.position, [vlak, streep] = gekozen.children; vlak.scale.set(b, Math.min(b, 7.5), 1); streep.scale.x = b * 1.15; streep.position.set(0, -.7, P.POT.rand + .1); const nieuw = !gekozen.visible || gekozen.position.distanceTo(p) > .01; gekozen.visible = true; gekozen.position.copy(p); return nieuw; }
/* Tijdens het slepen staan de andere planten stil. Die tekenen we dan één keer op een tweede doek eronder, en daarna alleen nog de plant in je hand. Dat scheelt heel veel werk */
const laag2 = { aan: false, i: -1, k: '' };
function teken() { const s = sleep && sleep.pot && !rustig.matches ? sleep : null, g = s && groepen[s.i], stil = g && !groepen.some((x, i) => x && i !== s.i && (x.doel || x.kv)), cv = $('cv2');
  const uit = () => { if (!laag2.aan) return; laag2.aan = false; laag2.k = ''; cv.hidden = true; for (const o of scene.children) if (o.userData.weg2) { o.visible = true; o.userData.weg2 = false; } };
  if (!stil) { uit(); R.render(scene, cam); return; }
  const e = R.domElement, k = [s.i, cam.position.x, cam.position.y, cam.position.z, e.width, e.height, loep.z, loep.x, loep.y, wereld.top, groepen.map(x => x ? x.o.id : 0)].join();
  if (laag2.k !== k) { uit(); laag2.rust = laag2.kk === k ? laag2.rust + 1 : 0; laag2.kk = k; if (laag2.rust < 3) { R.render(scene, cam); return; }
    g.o.visible = false; R.render(scene, cam); cv.width = e.width; cv.height = e.height; cv.getContext('2d').drawImage(e, 0, 0); g.o.visible = true; for (const o of scene.children) if (o !== g.o && !o.isLight && o.visible) { o.visible = false; o.userData.weg2 = true; } laag2.aan = true; laag2.i = s.i; laag2.k = k; cv.hidden = false; }
  R.render(scene, cam); }
/* Zwaait of sleept er iets, dan gaan de wolken en het matglas even op pauze en wordt het beeld, als je apparaat het niet bijhoudt, tijdelijk iets grover getekend.
   Zodra alles stilstaat is het weer helemaal scherp. De planten zelf blijven gelijk */
const vlot = { k: 1, ms: 16, t: 0, rust: 0, aan: false };
function soepel(t) { const ms = t - vlot.t; vlot.t = t; if (zwaait !== vlot.aan) { vlot.aan = zwaait; if (zwaait) { vlot.ms = 16; document.body.classList.add('zwaait'); } else vlot.rust = t; }
  const vol = Math.min(2, devicePixelRatio || 1), zet = k => { vlot.k = k; vlot.ms = 16; R.setPixelRatio(vol * k); vuil = true; };
  if (zwaait) { vlot.ms += (Math.min(ms, 60) - vlot.ms) * .12; if (vlot.ms > 24 && vol * vlot.k > 1.01) zet(Math.max(1 / vol, vlot.k * .8)); }
  else if (t - vlot.rust > 250) { if (vlot.k < 1) zet(1); document.body.classList.remove('zwaait'); } }
function lus(t) {
  requestAnimationFrame(lus); if (document.hidden) return; const f = rustig.matches ? 1 : 1 - Math.exp(-Math.min(60, t - vorige) / 130); vorige = t; let bezig = false;
  if (st && st.sm && sel == null) { const dt = Math.min(.05, (t - (lus.t || t)) / 1000), bezet = (sleep && sleep.pot) || (trek && trek.aan); if (!bezet) lus.rand = t;
    if (bezet) { const p = stage.clientHeight, e = duw[1] < boven + 40 ? 1 : duw[1] > p - 24 && duw[1] < p + 4 ? -1 : 0, was = rol; if (!e) lus.rand = t; if (e && t - (lus.rand || 0) > 260) { /* pas schuiven als je even bij de rand blijft hangen */ rolNaar(rol + e * 55 * dt); if (Math.abs(rol - was) > .001) { camera(); if (sleep && sleep.pot && sleep.ny !== undefined) volg(); bezig = true; } } }
    else if (rolV) { const was = rol; rolNaar(rol + rolV * dt); rolV *= Math.exp(-dt * 3.2); if (Math.abs(rolV) < 2 || Math.abs(rol - was) < 1e-4) rolV = 0; bezig = true; } } else rolV = 0; lus.t = t;
  if (sleep && sleep.pot && !st.sm) { const w = stage.clientWidth, e = sleep.nu < 44 ? -1 : sleep.nu > w - 44 ? 1 : 0; if (e) { pan += e * .9; klemPan(); if (Math.abs(doel.x - pan) > .01 && rand(1) - rand(-1) > ZICHT) { doel.x = pan; volg(); bezig = true; } } }
  if (sleep && sleep.uit && !sleep.er) volg();
  for (const k in doel) { const d = doel[k] - view[k]; if (Math.abs(d) > .002) { view[k] += Math.abs(d) < .02 && k !== 'o' ? d : d * f; bezig = true; } }
  { const d = inzet() - view.i; if (Math.abs(d) > .3) { view.i += d * f; bezig = true; } else if (d) { view.i += d; bezig = true; } }
  if (loep.uit) { loep.z += (1 - loep.z) * f; loep.x *= 1 - f; loep.y *= 1 - f; if (loep.z < 1.01) { loep.z = 1; loep.x = loep.y = 0; loep.uit = false; } bezig = true; }
  const dt = Math.min(.1, Math.max(.004, (t - laatst) / 1000)); if (st && bouwPotten()) bezig = true; if (st && ringen(t)) bezig = true; if (st && toonKeuze()) bezig = true; if (snij && !snij.k) snijKader(); if (st && glij(dt)) bezig = true; if (st && val(dt)) bezig = true;
  /* wind op 30 beelden per seconde is genoeg en spaart je batterij */
  if (st && (bezig || zwaait || t - laatst > 30)) { laatst = t; if (waai(t, dt)) bezig = true; }
  soepel(t); if (bezig || vuil) { vuil = false; camera(); teken(); plaatsKnoppen(); }
}

/* ===== Aanraken: tikken = kiezen, slepen = pot verplaatsen; ingezoomd slepen = rondkijken ===== */
const slots = () => { if ($('slots').childElementCount !== st.pots.length) $('slots').innerHTML = st.pots.map((_, i) => `<button id="s${i}" data-i="${i}"><i class="wortel" hidden><b></b></i></button>`).join(''); };
function plaatsKnoppen() {
  plaatsBuiten(); slots(); const zoom = sel != null && !moving;
  for (let i = 0; i < st.pots.length; i++) { const l = plek(i), [x0, y1] = scherm(l.x - (st.pots[i].t ? 4 : 12), l.y, 6), [x1, y0] = scherm(l.x + (st.pots[i].t ? 4 : 12), l.y + 11, 6), b = $('s' + i), e = b.style, q = st.pots[i].p; e.left = x0 + 'px'; e.top = y0 + 'px'; e.width = x1 - x0 + 'px'; e.height = y1 - y0 + 'px'; e.fontSize = Math.max(14, Math.min(34, (y1 - y0) * .5)) + 'px';
    b.className = (q ? '' : 'leeg') + (zoom ? ' dicht' : ''); b.setAttribute('aria-label', `${st.pots[i].t ? 'Glas' : 'Pot'} ${i + 1}: ` + (q ? heet(q) : st.pots[i].glas ? 'stekken' : 'leeg')); }
  const kp = snij && zoom && groepen[sel] ? groepen[sel].pt : [], kpk = kp.map(q => q.id + '.' + q.m).join() + JSON.stringify(snij && snij.keus); if ($('knips').dataset.k !== kpk) { $('knips').dataset.k = kpk; const u = snij && snij.keus; $('knips').innerHTML = kp.map(q => `<button class="knipk${u && u.id === q.id && u.m === q.m ? ' aan' : ''}" data-t="${q.id}" data-m="${q.m}" aria-label="Hier knippen"></button>`).join(''); }
  kp.forEach((q, n) => { const o = groepen[sel].o.position, [x, y] = scherm(o.x + q.p.x, o.y + q.p.y, q.p.z), e = $('knips').children[n].style; e.left = x + 'px'; e.top = y + 'px'; });
  const kn = kijk && zoom && groepen[sel] ? groepen[sel].kn || [] : [], kk = kn.map(c => c.id + (c.rijp ? 'r' : '')).join(); if ($('knollen').dataset.k !== kk) { $('knollen').dataset.k = kk; $('knollen').innerHTML = kn.map(c => `<button class="knolk${c.rijp ? ' rijp' : ''}" data-t="${c.tak}" data-c="${c.id}" ${c.rijp ? '' : 'disabled'} aria-label="${c.rijp ? 'Rijp knolletje eraf halen' : 'Knolletje is nog niet rijp'}"></button>`).join(''); }
  kn.forEach((c, n) => { const o = groepen[sel].o.position, [x, y] = scherm(o.x + c.p.x, o.y + c.p.y, c.p.z), [x2] = scherm(o.x + c.p.x + c.R * 1.5, o.y + c.p.y, c.p.z), e = $('knollen').children[n].style, g = Math.max(c.rijp ? (kn.length > 3 ? 34 : 44) : 16, (x2 - x) * 2); e.left = x + 'px'; e.top = y + 'px'; e.width = e.height = g + 'px'; });
  balken();
  /* raster laten zien zolang je sleept, en plusjes waar nog een pot past */
  const bezigMet = sleep && sleep.pot; st.h.forEach((_, r) => { let e = $('raster' + r); if (!e) { e = $('raster0').cloneNode(); e.id = 'raster' + r; $('raster0').after(e); } const mee = bezigMet && !sleep.vrij && rijen().includes(r); e.hidden = !mee; if (mee) { const y = st.h[r], a = linksMin() - RASTER * 1.5, b = rechtsMax() + RASTER * 1.5, [x0, y0] = scherm(a, y - .4, 8), [x1] = scherm(b, y - .4, 8); e.style.left = x0 + 'px'; e.style.width = x1 - x0 + 'px'; e.style.top = y0 + 'px'; e.style.backgroundSize = (x1 - x0) / ((b - a) / RASTER) + 'px 100%'; } });
  /* streepje onder de stip waar de pot komt te staan */
  $('streep').hidden = !(bezigMet && sleep.past); if (bezigMet && sleep.past) { const l = plek(sleep.i), [x, y] = scherm(l.x, l.y - .4, 8); $('streep').style.left = x + 'px'; $('streep').style.top = y + 'px'; }
  plankKnoppen(inricht && !zoom && !bezigMet); prijsjes(zoom);
}
/* ===== Planken: de hoogte pas je aan met de greep op de rand, de vensterbank zelf blijft liggen ===== */
const PLANK_MIN = 24, nodig = r => Math.max(PLANK_MIN, ...st.pots.filter(q => q.r === r).map(q => Math.ceil(hoogVan(q) + 1.9)));
function plankGrens(r) { const h = st.h[r], onder = rijen().filter(x => x !== r && st.h[x] < h), boven = rijen().filter(x => x !== r && st.h[x] > h); return [Math.max(...onder.map(x => st.h[x] + nodig(x))), Math.min(plankMax(), ...boven.map(x => st.h[x] - nodig(r)))]; }
function zetPlank(r, h) { const [a, b] = plankGrens(r), n = Math.round(Math.max(a, Math.min(b, h))); if (a > b || n === st.h[r]) return false; st.h[r] = n; if (wereld.plank[r]) wereld.plank[r].position.y = n - .7; glijNaar(); vuil = true; return true; }
/* op een telefoon komt een nieuwe plank altijd bovenaan */
function plankErbij() { let r = 0; while (r === 1 || st.h[r]) r++; const b = rijen().reduce((a, x) => st.h[x] > st.h[a] ? x : a, 1); st.h[r] = Math.round(st.h[b] + Math.max(50, nodig(b) + 2)); return r; }
/* de extra plank komt boven de andere (het raam wordt dan hoger), of eronder als dat niet kan */
function extraPlank() { if (st.sm) { plankErbij(); hand = null; rol = 1e6; bouwRaam(); glijNaar(); return true; } const r = st.h[0] ? 2 : 0, o = 2 - r, h = st.h[o]; if (st.h[0] && st.h[2]) return false; if (!h) st.h[r] = Math.min(110, Math.max(50, nodig(1))); else { const b = h + Math.max(nodig(o), 38); if (b <= 110) st.h[r] = b; else { const m = Math.max(nodig(1), Math.round(h / 2)); if (h - m < PLANK_MIN) return false; st.h[r] = m; } } hand = null; bouwRaam(); glijNaar(); return true; }
/* haal een plank weg: hij gaat naar je inventory, met alles wat erop staat. Eén tik op Terugdraaien zet alles weer zoals het was */
function plankWeg(r) { const op = st.pots.filter(q => q.r === r); if (op.some(q => q.glas)) return toast('Haal eerst de stekken uit het water'); if (op.some(q => q.p && q.p.v)) return toast('Er staat nog een plant te koop op deze plank');
  const was = JSON.parse(JSON.stringify([st.h, st.pots, st.inv])); for (const q of op) bergOp(q); if (st.sm) { const onder = Math.max(...rijen().filter(x => st.h[x] < st.h[r]).map(x => st.h[x])), d = st.h[r] - onder, op = rijen().filter(x => st.h[x] > st.h[r]).sort((a, b) => st.h[a] - st.h[b]); let v = rijen().find(x => st.h[x] === onder); st.h[r] = 0; for (const x of op) { st.h[x] = Math.max(st.h[x] - d, st.h[v] + nodig(v)); v = x; } } else if (r === 2) st.h.length = 2; else st.h[0] = 0; hand = null; bouwRaam(); acted(); const a = st.a;
  toast(op.length ? 'De plank en potten liggen in je inventory' : 'De plank ligt in je inventory', () => { if (st.a !== a) return toast('Terugdraaien kan nu niet meer'); [st.h, st.pots, st.inv] = was; herbouw(); }); }
let til = null;
/* zet de plank boven rij r zo hoog dat er cm centimeter onder past; hogere planken en het raam schuiven mee */
function maakRuimte(r, cm) { const op = rijen().filter(x => st.h[x] > st.h[r] + 1).sort((a, b) => st.h[a] - st.h[b]), n = {}; let v = Math.ceil(st.h[r] + cm + 1.9); for (const x of op) { n[x] = Math.max(st.h[x], v); v = n[x] + nodig(x); }
  let top = plankMax(); for (const x of [...op].reverse()) { n[x] = Math.max(st.h[x], Math.min(n[x], top)); top = n[x] - nodig(op[op.indexOf(x) - 1] === undefined ? x : op[op.indexOf(x) - 1]); }
  let anders = false; for (const x of op) if (n[x] !== st.h[x]) { st.h[x] = n[x]; anders = true; } if (anders) { bouwRaam(); glijNaar(); vuil = true; } return anders; }
function zetRaam(h) { const n = Math.round(Math.max(raamMin(), Math.min(RAAM_MAX, h))); if (n === raamTop()) return false; st.raam = n; bouwRaam(); return true; }
function plankKnoppen(aan) { const r0 = aan || til ? [...rijen().filter(r => r !== 1), ...(st.sm ? [] : [99])] : [], k = r0.map(r => r).join(); if ($('planken').dataset.k !== k) { $('planken').dataset.k = k; $('planken').innerHTML = r0.map(r => `<button class="greep" data-r="${r}" aria-label="Hoogte van ${r === 99 ? 'het raam' : 'de plank'}, sleep omhoog of omlaag${r === 99 ? '' : ', of naar de inventory'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/></svg></button>`).join(''); }
  for (const e of $('planken').children) { const r = +e.dataset.r, [x, y] = scherm(Math.min(rand(1) - 5, wereldX(stage.clientWidth - 26)), r === 99 ? raamTop() - .2 : st.h[r] - .8, r === 99 ? -9 : 8); e.style.left = x + 'px'; e.style.top = y + 'px'; } }
$('planken').addEventListener('pointerdown', e => { const b = e.target.closest('.greep'); if (!b || !R) return; e.preventDefault(); advance(); til = { r: +b.dataset.r, y: e.clientY, h: b.dataset.r === '99' ? raamTop() : st.h[b.dataset.r], id: e.pointerId }; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
$('planken').addEventListener('pointermove', e => { if (!til || e.pointerId !== til.id) return; til.op = til.r !== 99 && overInv(e); mag(til.op); if (til.op) return; const y0 = stage.getBoundingClientRect().top; (til.r === 99 ? zetRaam : h => zetPlank(til.r, h))(til.h + wereldY(e.clientY - y0) - wereldY(til.y - y0)); });
const tilKlaar = e => { if (!til || e.pointerId !== til.id) return; const { r, y, op } = til; til = null; mag(false); if (op && e.type === 'pointerup') { if (raamTop() !== wereld.top) bouwRaam(); return plankWeg(r); } if (raamTop() !== wereld.top) bouwRaam(); if (r !== 99 && e.clientY - y > 30 && st.h[r] <= plankGrens(r)[0]) toast('Lager kan niet, daar staan planten onder'); acted(); };
$('planken').addEventListener('pointerup', tilKlaar); $('planken').addEventListener('pointercancel', tilKlaar);
$('planken').addEventListener('keydown', e => { const b = e.target.closest('.greep'), d = { ArrowUp: 2, ArrowDown: -2 }[e.key]; if (b && b.dataset.r && d) { e.preventDefault(); advance(); if (b.dataset.r === '99' ? zetRaam(raamTop() + d) : zetPlank(+b.dataset.r, st.h[b.dataset.r] + d)) acted(); } });
/* prijskaartje bij planten die te koop staan */
function prijsjes(zoom) { const l = zoom ? [] : st.pots.map((q, i) => i).filter(i => st.pots[i].p && st.pots[i].p.v), k = l.map(i => i + ':' + st.pots[i].p.m).join(); if ($('prijzen').dataset.k !== k) { $('prijzen').dataset.k = k; $('prijzen').innerHTML = l.map(i => `<span class="prijs">${geld(st.pots[i].p.m)}</span>`).join(''); } l.forEach((i, n) => { const o = groepen[i] ? groepen[i].o.position : plek(i), [x, y] = scherm(o.x, o.y + 4.4, 0), e = $('prijzen').children[n].style; e.left = x + 'px'; e.top = y + 'px'; }); }
/* balkje onder elk glas: hoe ver de wortels zijn */
function balken() { st.pots.forEach((q, i) => { const b = $('s' + i); if (!b) return; const e = b.firstChild; e.hidden = !q.glas || doden(q) > 0; if (!e.hidden) { const w = Math.min(...q.glas.k.map(k => k.w)); e.firstChild.style.width = w * 100 + '%'; e.classList.toggle('klaar', q.glas.k.some(k => k.w >= 1)); } }); }
function raak(x, y) { let best = null, bd = 1e9; for (let i = 0; i < st.pots.length; i++) { const l = plek(i), br = st.pots[i].t ? 6 : KOL / 2, [a, b] = scherm(l.x - br, l.y - 4, 5), [c, d] = scherm(l.x + br, l.y + Math.min(43, ruimte(st.pots[i].r) - 1), 0); if (x >= a && x <= c && y >= d && y <= b) { const m = Math.abs(x - (a + c) / 2); if (m < bd) { bd = m; best = i; } } } return best; }
/* Welke plant of stek zit er onder je vinger? Een paar punten eromheen tellen mee, want steeltjes zijn dun */
const straal = new THREE.Raycaster();
function prik(x, y) { const g = groepen[sel], q = st.pots[sel], l = q && (q.p || q.glas); if (!g || !l || (q.glas && l.k.length < 2) || kijk || snij) return null;
  const ms = []; g.o.updateMatrixWorld(true); g.o.traverse(m => { if (!m.isMesh || m.renderOrder > 2) return; let s = m; while (s && s.userData.stek === undefined && s !== g.o) s = s.parent; if (m.userData.delen || (s && s.userData.stek !== undefined)) ms.push(m); });
  const stem = {}; for (const [ring, tel] of [[0, 5], [7, 2], [15, 1]]) { for (let i = 0; i < (ring ? 8 : 1); i++) { const a = i * Math.PI / 4, X = x + Math.cos(a) * ring, Y = y + Math.sin(a) * ring; straal.setFromCamera(new THREE.Vector2(X / stage.clientWidth * 2 - 1, 1 - Y / stage.clientHeight * 2), cam); const h = straal.intersectObjects(ms, false)[0]; if (!h) continue; let s = h.object; const d = s.userData.delen; let id; if (d) id = (d.find(e => h.face.a < e[0]) || [])[1]; else { while (s.userData.stek === undefined) s = s.parent; id = s.userData.stek; } if (id !== undefined) stem[id] = (stem[id] || 0) + tel; } if (Object.keys(stem).length) break; }
  const b = Object.entries(stem).sort((a, b) => b[1] - a[1])[0], k = b && l.k.find(k => k.id === +b[0]); return k && !k.d ? k.id : null; }
const isLeeg = q => !q.p && !q.glas;
const punt = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const tweeVingers = () => { const [a, b] = [...vingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !R || til) return; if (e.isPrimary) vingers.clear(); vingers.set(e.pointerId, punt(e)); if (vingers.size !== 2) return; if (sleep) los({ pointerId: sleep.id, clientX: e.clientX, clientY: e.clientY }, true); const m = tweeVingers(); knijp = { d: m.d, z: loep.z, fx: loep.x + m.x / loep.z, fy: loep.y + m.y / loep.z }; e.stopPropagation(); }, true);
stage.addEventListener('pointermove', e => { if (!vingers.has(e.pointerId)) return; vingers.set(e.pointerId, punt(e)); if (!knijp || vingers.size < 2) return; const m = tweeVingers(); zoom(knijp.z * m.d / knijp.d, knijp.fx, knijp.fy, m.x, m.y); }, true);
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { vingers.delete(e.pointerId); if (vingers.size < 2) { if (knijp && loep.z < 1.06) loep.uit = true; knijp = null; } }, true);
/* Safari vergroot bij knijpen op een trackpad de hele pagina, met knoppen en al. Dat houden we tegen: boven het raam zoomt het spel zelf, ergens anders gebeurt er niks */
/* Is de pagina zelf al vergroot, of is het spel al helemaal uitgezoomd? Dan mag de browser uitzoomen, anders zit je vast in een vergrote pagina */
const paginaUit = weg => weg && (loep.z <= 1.001 || (window.visualViewport ? visualViewport.scale : 1) > 1.01);
let gebaar = null, gebaarS = 1, losLaten = false; for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, e => { const weg = e.scale < gebaarS; if (n === 'gesturestart') { gebaarS = 1; losLaten = false; if (paginaUit(true)) losLaten = true; } else if (n === 'gesturechange') { losLaten = paginaUit(weg || losLaten && e.scale === gebaarS); gebaarS = e.scale; } if (losLaten && n !== 'gesturestart') { if (n === 'gestureend') gebaar = null; return; } if (!losLaten) e.preventDefault(); if (vingers.size || !R || !st) return; if (n === 'gesturestart') { const [x, y] = punt(e); gebaar = stage.contains(e.target) ? { z: loep.z, fx: loep.x + x / loep.z, fy: loep.y + y / loep.z, x, y } : null; } else if (gebaar) { zoom(gebaar.z * e.scale, gebaar.fx, gebaar.fy, gebaar.x, gebaar.y); if (n === 'gestureend') { if (loep.z < 1.06) loep.uit = true; gebaar = null; } } }, { passive: false });
stage.addEventListener('wheel', e => { if (!st || !st.sm || e.ctrlKey || sel != null || loep.z > 1.02) return; e.preventDefault(); e.stopImmediatePropagation(); rolV = 0; rolNaar(rol - e.deltaY / smMaat()); }, { passive: false }); addEventListener('pointermove', e => { duw = punt(e); }, true);
document.addEventListener('wheel', e => { if (e.ctrlKey && !paginaUit(e.deltaY > 0)) e.preventDefault(); }, { passive: false });
stage.addEventListener('wheel', e => { if (!R || e.ctrlKey && paginaUit(e.deltaY > 0)) return; e.preventDefault(); const [x, y] = punt(e); zoom(loep.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), loep.x + x / loep.z, loep.y + y / loep.z, x, y); }, { passive: false });
stage.addEventListener('pointerdown', e => { if (knijp || e.target.closest('#uit,#toast,.bij,.min,.knolk,.knipk,#radar,.greep') || !R || sleep) return; const [x, y] = punt(e); const i0 = raak(x, y); /* een lege pot pak je bij de pot zelf vast, niet in de lucht erboven */
  sleep = { x, y, i: i0, opPot: i0 != null && y > scherm(plek(i0).x, plek(i0).y + 14, 0)[1], id: e.pointerId, o: doel.o, p: pan, nu: x, pot: false, weg: false, stopte: Math.abs(rolV) > 12 }; rolV = 0;
  { const s = sleep; if (sel == null && i0 != null && (s.opPot || !isLeeg(st.pots[i0]))) { s.t0 = performance.now(); setTimeout(() => { if (sleep === s && !s.weg) houdVast(s); }, 450); } } try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
stage.addEventListener('pointermove', e => { if (!sleep || e.pointerId !== sleep.id) return; const [x, y] = punt(e); const dx = x - sleep.x, dy = y - sleep.y; if (!sleep.weg && Math.hypot(dx, dy) < 8) return; sleep.weg = true;
  if (loep.z > 1.02 && !sleep.pot && !sleep.lang && !moving) { if (sleep.lx === undefined) { sleep.lx = loep.x; sleep.ly = loep.y; } loep.uit = false; loep.x = sleep.lx - dx / loep.z; loep.y = sleep.ly - dy / loep.z; vuil = true; return; }
  if (snij) { if (snij.vak) { const f = zichtHoog(view.h, view.w, view.s) / stage.clientHeight, b = snij.vak; sleep.dx0 = sleep.dx0 || doel.x; sleep.dy0 = sleep.dy0 === undefined ? doel.y : sleep.dy0; doel.x = Math.max(b[0] - 4, Math.min(b[1] + 4, sleep.dx0 - dx * f)); doel.y = Math.max(b[2] - 2, Math.min(b[3] + 4, sleep.dy0 + dy * f)); } return; }
  if (sel != null && !moving) { doel.o = Math.max(kijk ? -.5 : -.95, Math.min(kijk ? .5 : .95, sleep.o - dx * .006)); return; }
  /* op een telefoon scrol je met je vinger, ook als je op een plant begint. Een pot verplaats je door hem even vast te houden, of direct als de inventory open is */
  if (st.sm && !sleep.pot && (!sleep.lang || sleep.i == null) && !(inricht && sleep.opPot)) { const t = performance.now(), m = smMaat(), v = sleep; if (!v.rolt) { v.rolt = 1; v.ly = y; v.lt = t; v.v = 0; return; } const d = (y - v.ly) / m; v.v = v.v * .6 + d / Math.max(.004, (t - v.lt) / 1000) * .4; v.ly = y; v.lt = t; rolNaar(rol + d); return; }
  sleep.nu = x; sleep.ny = y; if (moving || bezoek || !sleep.pot && !(sleep.i != null && (st.pots[sleep.i].p || st.pots[sleep.i].glas || sleep.opPot))) { pan = sleep.p - dx / stage.clientWidth * zichtHoog(view.h, view.w, view.s) * cam.aspect; klemPan(); if (rand(1) - rand(-1) > ZICHT) doel.x = view.x = pan; vuil = true; return; }
  if (!sleep.pot) { sleep.pot = true; if (kaart) { kaart = null; draw(true); kader(); } } mag(sleep.op = overInv(e)); volg(); });
/* Bij een plank springt de opgepakte pot met blokjes over het raster en schuiven de buren opzij. Til je hem van de plank af,
   dan hangt hij los aan je vinger en mag hij overal heen; laat je hem daar los, dan gaat hij terug naar zijn plek.
   Elke stap rekent vanaf de indeling van vóór het slepen. */
const terugzetten = b => b.forEach(([q, r, x]) => { q.r = r; q.x = x; });
function volg() { const s = sleep, g = groepen[s.i]; if (!g) return; s.begin = s.begin || st.pots.map(q => [q, q.r, q.x]); const q0 = st.pots[s.i], wx = wereldX(s.nu), wy = wereldY(s.ny);
  if (s.ox === undefined) { const l = plek(s.i); s.ox = Math.max(-8, Math.min(8, wereldX(s.x) - l.x)); s.oy = Math.max(0, Math.min(40, wereldY(s.y) - l.y)); }
  const px = wx - s.ox, py = wy - s.oy, r = px < rand(-1) - 4 || px > rand(1) + 4 ? undefined : rijen().filter(r => { const m = s.rij === r ? 4 : 0; /* iets ruimer als hij er al op staat, anders flikkert het op de grens */ return py > st.h[r] - 5 - m && py < st.h[r] + 6 + m; }).sort((a, b) => Math.abs(py - st.h[a]) - Math.abs(py - st.h[b]))[0], x = Math.max(laag(q0), Math.min(hoogst(q0), snap(px))), vak = r === undefined ? 'vrij' : r + ':' + x;
  s.rij = r; if (s.vak !== vak) { s.vak = vak; s.vrij = r === undefined; terugzetten(s.begin); if (s.vrij) s.past = s.hoog = false; else { s.past = hoogVan(q0) <= ruimte(r) + 1 && (s.uit ? (q0.r = r, q0.x = x, schikRij(q0)) : zetNeer(s.i, r, x)) && st.pots.every(q => hoogVan(q) <= ruimte(q.r) + 1 || q.r === s.begin.find(b => b[0] === q)[1]); s.hoog = hoogVan(q0) > ruimte(r) + 1; if (!s.past) terugzetten(s.begin); if (s.past && navigator.vibrate) try { navigator.vibrate(8); } catch (_) {} } }
  glijNaar(); const l = plek(s.i); g.doel = s.vrij ? new THREE.Vector3(px, Math.max(py, -60), 14) : s.past ? new THREE.Vector3(l.x, l.y + 1.2, 4) : new THREE.Vector3(x, st.h[r] + 6, 14); if (s.uit && !s.er) { s.er = 1; g.o.position.copy(g.doel); } schaduw(); }
/* ===== Zelf indelen: potten staan vrij op een raster ===== */
const snap = x => Math.round(x / RASTER) * RASTER, linksMin = () => Math.ceil((rand(-1) + KANT) / RASTER) * RASTER, rechtsMax = () => Math.floor((rand(1) - KANT) / RASTER) * RASTER;
/* zet alle potten precies op het raster, zonder dat ze elkaar raken */
const af = (a, b) => HALF(a) + HALF(b), laag = q => linksMin() - (q.t ? 4 : 0), hoogst = q => rechtsMax() + (q.t ? 4 : 0);
function recht() { for (const r of rijen()) { const rij = opRij(r).map(o => o.q), n = rij.length; rij.forEach((q, i) => { q.x = Math.max(snap(q.x), i ? rij[i - 1].x + af(rij[i - 1], q) : laag(q)); }); for (let i = n - 1; i >= 0; i--) rij[i].x = Math.min(rij[i].x, i < n - 1 ? rij[i + 1].x - af(rij[i], rij[i + 1]) : hoogst(rij[i])); } }
/* houd q op zijn plek en schuif de buren opzij; false als het niet past */
function schikRij(q) { const rij = opRij(q.r).map(o => o.q).sort((a, b) => a.x - b.x || (a === q ? -1 : 1)), k = rij.indexOf(q), n = rij.length; let a = laag(rij[0]), b = hoogst(rij[n - 1]); for (let i = 0; i < k; i++) a += af(rij[i], rij[i + 1]); for (let i = n - 1; i > k; i--) b -= af(rij[i], rij[i - 1]); a = Math.max(a, laag(q)); b = Math.min(b, hoogst(q)); if (a > b + .01) return false;
  q.x = Math.max(a, Math.min(b, q.x)); for (let i = k - 1; i >= 0; i--) rij[i].x = Math.min(rij[i].x, rij[i + 1].x - af(rij[i], rij[i + 1])); for (let i = k + 1; i < n; i++) rij[i].x = Math.max(rij[i].x, rij[i - 1].x + af(rij[i], rij[i - 1])); return true; }
const opRij = (r, zonder) => st.pots.map((q, i) => ({ q, i })).filter(o => o.q.r === r && o.i !== zonder).sort((a, b) => a.q.x - b.q.x);
/* zet pot i op rij r bij x; buren schuiven opzij als dat past */
function zetNeer(i, r, x) {
  const q = st.pots[i]; x = Math.max(laag(q), Math.min(hoogst(q), snap(x))); const raakt = opRij(r, i).find(o => Math.abs(o.q.x - x) < af(q, o.q) * .4);
  if (raakt) { const o = raakt.q, { r: r0, x: x0 } = q; q.r = o.r; q.x = o.x; o.r = r0; o.x = x0; return schikRij(q) && (o.r === q.r || schikRij(o)); }
  q.r = r; q.x = x; return schikRij(q); }
/* sleepblokje: alleen heen en weer, tussen de buren in */
function schuif(i, x) { const q = st.pots[i], rij = opRij(q.r, i), a = Math.max(laag(q), ...rij.filter(o => o.q.x < q.x).map(o => o.q.x + af(q, o.q))), b = Math.min(hoogst(q), ...rij.filter(o => o.q.x > q.x).map(o => o.q.x - af(q, o.q))), n = Math.max(a, Math.min(b, snap(x))); if (Math.abs(n - q.x) < .01) return false; q.x = n; return true; }
const glijNaar = () => groepen.forEach((g, i) => { if (g && st.pots[i]) { const l = plek(i); if (Math.abs(g.o.position.x - l.x) + Math.abs(g.o.position.y - l.y) + Math.abs(g.o.position.z) > .01) g.doel = new THREE.Vector3(l.x, l.y, 0); } });
const wereldX = x => { const v = new THREE.Vector3(x / stage.clientWidth * 2 - 1, 0, .5).unproject(cam).sub(cam.position); return cam.position.x - v.x * (cam.position.z - 3) / v.z; };
const wereldY = y => { const v = new THREE.Vector3(0, 1 - y / stage.clientHeight * 2, .5).unproject(cam).sub(cam.position); return cam.position.y - v.y * cam.position.z / v.z; };
function los(e, stop) { if (!sleep || e.pointerId !== sleep.id) return; if (sleep.uit) return zetUit(stop); const s = sleep; sleep = null; if (s.pot && st.pots[s.i]) windVan(st.pots[s.i]).nieuwePlek = true; const [x, y] = punt(e); if (s.rolt) { if (!stop && !rustig.matches && performance.now() - s.lt < 70) rolV = Math.max(-900, Math.min(900, s.v)); return; } if (s.stopte && !s.lang && !s.pot) return;
  if (s.pot) { mag(false); if (s.op && !stop) { if (s.begin) terugzetten(s.begin); advance(); if (bergOp(st.pots[s.i])) { hand = null; if (!inricht) toast('Opgeborgen in je inventory'); } acted(); glijNaar(); vuil = true; return; } if (stop && s.begin) terugzetten(s.begin); else { advance(); if (s.past) acted(); else if (!s.vrij) toast(s.hoog ? 'Deze plant is te hoog voor die plank' : 'Daar is geen ruimte meer'); } glijNaar(); vuil = true; return; }
  if (s.lang) { glijNaar(); vuil = true; } if (s.weg || s.lang || stop) return; if (s.t0 && performance.now() - s.t0 > 450) return;
  /* een tik zet alleen iets neer als je onderin iets gekozen hebt dat daar past; anders ga je terug */
  if (inricht) { const h = inHand(), i = s.i; if (h && h.plant && i != null && past(st.pots[i], h)) return zetOp(i); dicht(); if (i == null || isLeeg(st.pots[i])) return; }
  if (snij) return;
  /* in een glas kies je een stek door erop te tikken. Nog een keer op dezelfde plant tikken sluit hem weer, net als ernaast */
  if (sel != null && !moving && s.i === sel && st.pots[sel].glas && !kaart) { const id = prik(x, y); if (id != null) { DO.wijs(id); draw(true); return; } }
  /* kijk je al naar een plant, dan ga je met een tik op een andere pot of plant daar direct naartoe */
  s.i == null || (s.i === sel && !moving) ? dicht() : tap(s.i); }
/* berg een pot of glas op in de inventory, ook als er een plant in staat */
function bergOp(q) { if (q.glas) { toast('Haal eerst de stekken uit het water'); return false; } if (q.p && q.p.v) { toast('Deze plant staat te koop'); return false; }
  if (q.p) st.inv.vol.push({ c: q.c, p: q.p }); else q.t ? st.inv[q.t]++ : st.inv.pot.push(q.c); invVak = q.p ? 'planten' : 'potten'; const i = st.pots.indexOf(q); st.pots.splice(i, 1); const g = groepen.splice(i, 1)[0]; if (g) { P.weg(g.o); scene.remove(g.o); } return true; }
/* Houd je een pot vast, dan komt hij een stukje omhoog. Er klapt niks open: opbergen doe je door hem naar de doos te slepen, of naar het vlak als de inventory open is */
function houdVast(s) { if (s.i == null || bezoek) return; s.lang = true; if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {} const l = plek(s.i), g = groepen[s.i]; if (g && !rustig.matches) { g.doel = new THREE.Vector3(l.x, l.y + 1.2, 4); vuil = true; } }
/* hangt je vinger boven de inventory? Open is dat het hele vlak, dicht is dat de doos bovenin */
const overInv = e => { const z = $('panel').classList.contains('zijkant') && !$('panel').hidden, b = (z ? $('panel') : $('stekken')).getBoundingClientRect(), m = z ? 0 : 12; return e.clientX > b.left - m && e.clientX < b.right + m && e.clientY > b.top - m && e.clientY < b.bottom + m; };
const mag = aan => { $('panel').classList.toggle('mag', !!aan && $('panel').classList.contains('zijkant')); $('stekken').classList.toggle('mag', !!aan); };
stage.addEventListener('scroll', () => stage.scrollTo(0, 0));
stage.addEventListener('contextmenu', e => e.preventDefault());
/* Inrichten: aan door iets ingedrukt te houden (een pot, of een leeg stuk raam), uit met het kruisje of een tik ernaast.
   Onderin staat alles wat je hebt. Eén ding is gekozen; een tik op een plusje, pot of glas zet het daar meteen neer. */
/* Alles ligt los: elke stek, elke plant en elke pot heeft een eigen vakje. Planten en spullen (potten, glazen, bakjes, planken) staan elk in hun eigen deel. Wat je het laatst kreeg staat vooraan */
let invVak = 'planten';
function spullen() { const l = []; for (const k of [...st.los].reverse()) if (!k.d) { const o = SOORTEN[k.s]; l.push({ k: 'los.' + k.id, s: k.s, plant: 1, heel: k.heel ? k : undefined, nat: k.w < 1 && !k.heel, kn: !!k.kn && k.w < 1, alle: [k], kies: [k], naam: k.kn && k.w < 1 && !o.knol ? 'Kale stam van ' + o.naam : esc(k.nm || o.naam), bij: k.heel ? (HANGT[k.s] ? 'Hele plant' : Math.round(hoogK(k.s, k) - 10) + ' cm') : k.w >= 1 ? 'Met wortels' : k.kn && o.knol ? 'Knolletje' : 'Zonder wortels', img: stekFoto(k) }); }
  for (const [s, o] of soorten) for (let i = 0; i < (st.jong[s] || 0); i++) l.push({ k: `jong.${s}.${i}`, s, plant: 1, naam: o.naam, bij: 'Jonge plant', img: plaat(s, 'jong') });
  st.inv.vol.forEach((v, i) => l.push({ k: 'vol.' + i, vol: v, naam: esc(heet(v.p)), bij: v.p.k.length > 1 ? v.p.k.length + ' in een pot' : 'In een pot', img: `<img src="${maakFoto('vol' + v.c + v.p.s + v.p.k.map(k => k.id + '-' + k.g.toFixed(2) + (k.n ? Math.round(k.n) : '')).join(), () => samen(P.pot(v.c), P.plant(v.p.s, v.p.k)), Math.max(24, hoogVan(v) + 3), hoogVan(v) / 2)}" alt="">` }));
  st.inv.pot.forEach((c, i) => l.push({ k: 'pot.' + i, c, naam: 'Pot', img: `<img src="${potFoto(c)}" alt="">` }));
  for (let i = 0; i < st.inv.glas; i++) l.push({ k: 'glas.' + i, t: 'glas', naam: 'Glas', img: `<img src="${maakFoto('glas', () => P.glas('pothos', []), 13, 5)}" alt="">` }); for (let i = 0; i < st.inv.bak; i++) l.push({ k: 'bak.' + i, t: 'bak', naam: 'Laag bakje', img: `<img src="${maakFoto('bak', () => P.bak([]), 11, 2.5)}" alt="">` });
  const planken = st.sm ? 2 + st.l + st.r - (rijen().length - 1) : !st.h[0] + !st.h[2]; for (let i = 0; i < planken; i++) l.push({ k: 'plank.' + i, plank: 1, naam: 'Plank', img: '<svg viewBox="0 0 54 54" aria-hidden="true"><path fill="#6b4632" d="M5 24h44v7H5z"/><path fill="#8a5f45" d="M8 20h38l3 4H5z"/></svg>' });
  for (const x of l) x.vak = x.plant || x.vol ? 'planten' : 'potten'; return l; }
/* keuze = wat je hebt aangetikt; dat mogen er meer zijn, om samen te verkopen, geven of ruilen. hand = de ene die je vasthebt of als enige koos */
let keuze = new Set(); const uitgekozen = () => spullen().filter(x => x.alle && keuze.has(x.k)), enige = () => keuze.size === 1 ? [...keuze][0] : null;
const inHand = () => spullen().find(x => x.k === hand);
function richtIn(liefst) { if (!inricht) kiesKant(); sel = null; kijk = false; snij = null; kaart = null; inricht = true; if (R) for (const k in st.jong) if (st.jong[k]) fotoVan(k, 'jong'); hand = liefst || null; keuze = new Set(hand ? [hand] : []); if (hand) invVak = 'planten'; draw(true); kader(); vuil = true; }
/* past dit op die pot of dat glas? */
function past(q, x) { if (x.plank || x.vol) return false; const o = SOORTEN[x.s]; if (!x.plant) return isLeeg(q) && (x.t ? q.t !== x.t : !!q.t || q.c !== x.c);
  if (x.nat && q.t) return q.t === (x.kn ? 'bak' : 'glas') && (isLeeg(q) || (q.glas.s === x.s && q.glas.k.length < (x.kn ? o.bak : o.glas)));
  if (x.heel && !hoogGenoeg(q, x.heel)) return false; if (q.t || (q.p && q.p.v) || (x.nat && (x.kn || !o.grond))) return false; return isLeeg(q) || (x.k[0] !== 'j' && q.p.s === x.s && q.p.k.length < o.max); }
/* zet een losse stek in de aarde; zonder wortels moet hij daar eerst nog wortelen */
const vorm = k => Object.fromEntries(['bo', 'v', 'cut', 'cut2', 'k2', 'rr', 'weg', 'z', 'f', 'ni', 'dk', 'lf', 'lb', 'kl', 'nk', 'mr', 'tg', 'ws', 'ma', 'pv', 'gb', 'n', 'bl', 'zk', 'moe'].filter(x => k[x] !== undefined).map(x => [x, k[x]])); // hoe de stek geknipt is
const zonderLos = ({ s, w, heel, nm, oud, ...k }) => k;
const inAarde = k => k.heel ? zonderLos(k) : ({ id: k.id, g: k.g, b: 0, ...vorm(k), ...(k.w < 1 ? { w: k.w } : { q: 0 }) }), inWater = k => ({ id: k.id, g: k.g, w: k.w, ...vorm(k), ...(k.kn ? { kn: 1 } : {}) });
/* zet stekken of een hele plant in een pot; een hele plant neemt zijn bijnaam en leeftijd mee naar een lege pot */
function plantIn(q, s, l) { for (const k of l) { if (!q.p) q.p = { s, k: [], ...(k.nm ? { nm: k.nm } : {}), ...(k.oud ? { oud: k.oud } : {}) }; erbijIn(q.p, inAarde(k)); } }
function zetOp(i) { advance(); const q = st.pots[i], x = inHand(); if (!x || !past(q, x)) return; if (x.plant && !q.t && !nogRuimte(x.s)) return toast(volSoort(x.s));
  if (x.plant) { if (x.k[0] === 'j') { st.jong[x.s]--; q.p = { s: x.s, k: SOORTEN[x.s].start.map(nieuw) }; } else { const o = SOORTEN[x.s], vrij = (q.t ? (x.kn ? o.bak : o.glas) : o.max) - ((q.glas || q.p || { k: [] }).k.length), l = x.kies.slice(0, q.t ? vrij : Math.min(vrij, nogRuimte(x.s))).map(k => pak(k.id)); if (q.t) { q.glas = q.glas || { s: x.s, k: [] }; q.glas.k.push(...l.map(inWater)); } else plantIn(q, x.s, l); pop(i, '+' + l.length); hand = null; }
    return acted(); }
  else { const was = st.pots.map(p => [p, p.r, p.x]), t0 = q.t, c0 = q.c; if (x.t) q.t = x.t; else { delete q.t; q.c = x.c; }
    if (!schikRij(q)) { terugzetten(was); q.t = t0; q.c = c0; if (!t0) delete q.t; return toast('Een pot is breder, daar is hier geen ruimte voor'); }
    x.t ? st.inv[x.t]-- : st.inv.pot.splice(st.inv.pot.indexOf(x.c), 1); t0 ? st.inv[t0]++ : st.inv.pot.push(c0); glijNaar(); }
  hand = null; acted(); }
/* ===== Uit de inventory slepen =====
   Een pot, glas, bakje of plant in pot komt echt aan je vinger te hangen en valt op de plek waar je loslaat; de buren schuiven opzij.
   Een stek sleep je op een glas of pot waar hij in past, een plank naar de hoogte waar je hem wilt. Past het nergens, dan ligt alles weer in je inventory.
   Zijwaarts vegen over de vakjes blijft gewoon bladeren. Het paneel wordt onderweg niet opnieuw getekend, anders raakt je vinger het vakje kwijt. */
let trek = null, geenKlik = 0;
/* na een tik op een plant komt er een kaart onder je vinger: de klik die de telefoon daarna nog stuurt mag daar geen knop indrukken */
let vanRaam = false; addEventListener('pointerdown', e => { vanRaam = stage.contains(e.target); }, true);
addEventListener('click', e => { if (vanRaam && e.detail > 0 && !stage.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
$('panel').addEventListener('dragstart', e => e.preventDefault());
$('panel').addEventListener('pointerdown', e => { const b = e.target.closest('.inv button'); if (!b || !inricht || kaart || !R || sleep || trek || e.button > 0) return; trek = { id: e.pointerId, x: e.clientX, y: e.clientY, b, muis: e.pointerType === 'mouse' }; const t = trek; if (!t.muis) setTimeout(() => { if (trek === t && !t.aan) { t.vast = true; b.classList.add('vast'); if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} } }, 230); });
/* op een telefoon: op en neer vegen bladert door de lijst, opzij vegen of even vasthouden pakt het ding op en dan mag je alle kanten op */
$('panel').addEventListener('touchmove', e => { const t = trek, v = e.touches[0]; if (t && !t.muis && e.cancelable && (t.aan || t.vast || Math.abs(v.clientY - t.y) * .6 <= Math.abs(v.clientX - t.x))) e.preventDefault(); }, { passive: false });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { for (const b of document.querySelectorAll('.inv .vast')) b.classList.remove('vast'); });
function trekStart(e) { const t = trek, b = t.b, k = b.id.slice(5), x = spullen().find(o => o.k === k); if (!x || !b.isConnected) { trek = null; return false; }
  advance(); t.aan = true; t.ding = x; t.k = k;  try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('mee');
  const im = b.querySelector('img,svg'), g = t.beeld = document.createElement('div'); g.id = 'mee'; g.append(im.cloneNode(true)); document.body.append(g);
  if (x.plant || x.plank) hand = x.plant ? k : null;
  else { const uit = JSON.stringify(st.inv); if (x.vol) st.inv.vol.splice(st.inv.vol.indexOf(x.vol), 1); else x.t ? st.inv[x.t]-- : st.inv.pot.splice(st.inv.pot.indexOf(x.c), 1); hand = null;
    st.pots.push({ c: x.vol ? x.vol.c : x.t ? 0 : x.c, p: x.vol ? x.vol.p : null, ...(x.t ? { t: x.t } : {}), r: 1, x: 1e4 }); sleep = { id: t.id, i: st.pots.length - 1, uit, pot: true, weg: true, x: 0, y: -999, ox: 0, oy: x.t === 'bak' ? 2 : 6, p: pan, o: doel.o, nu: 0, ny: 0 }; }
  vuil = true; return true; }
/* boven welke pot of welk glas hang je met je stek? */
const trekDoel = (x, y) => { const i = raak(x, y); return i !== null && past(st.pots[i], trek.ding) ? i : null; };
addEventListener('pointermove', e => { const t = trek; if (!t || e.pointerId !== t.id) return; const dx = e.clientX - t.x, dy = e.clientY - t.y;
  if (!t.aan) { if (Math.hypot(dx, dy) < 9) return; if (!t.muis && !t.vast && Math.abs(dy) * .6 > Math.abs(dx)) { trek = null; return; } if (!trekStart(e)) return; }
  const op = overInv(e), [x, y] = punt(e); t.op = op; t.beeld.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; t.beeld.hidden = !!sleep && !op; mag(op);
  if (sleep) { sleep.nu = x; sleep.ny = y; sleep.op = op; volg(); vuil = true; } else if (t.ding.plant) { const i = op ? null : trekDoel(x, y); t.beeld.classList.toggle('goed', i !== null); } });
const trekKlaar = () => { const t = trek; trek = null; if (t && t.aan) { t.beeld.remove(); t.b.classList.remove('mee'); geenKlik = performance.now() + 350; mag(false); } return t; };
/* loslaten van iets dat aan je vinger hangt: neerzetten, of terug in de inventory */
function zetUit(stop) { const s = sleep; sleep = null; trekKlaar(); if (s.past && !s.op && !stop) { advance(); if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} glijNaar(); vuil = true; return acted(); }
  terugzetten(s.begin || []); st.pots.splice(s.i, 1); const g = groepen.splice(s.i, 1)[0]; if (g) { P.weg(g.o); scene.remove(g.o); } st.inv = JSON.parse(s.uit); if (!stop && !s.op && !s.vrij) toast(s.hoog ? 'Deze plant is te hoog voor die plank' : 'Daar is geen ruimte meer'); glijNaar(); vuil = true; draw(true); save(); }
function trekLos(e, stop) { if (!trek || e.pointerId !== trek.id) return; if (!trek.aan) { trek = null; return; } if (sleep) return los({ pointerId: sleep.id, clientX: e.clientX, clientY: e.clientY }, stop);
  const t = trek, [x, y] = punt(e), i = t.ding.plant && !t.op && !stop ? trekDoel(x, y) : null, op = raak(x, y); trekKlaar(); advance();
  if (t.ding.plank) { hand = null; if (!t.op && !stop) { const was = [...st.h], cm = wereldY(y); if (!extraPlank()) toast('Zet eerst je hoge planten ergens anders, dan past er een plank bij'); else { const r = rijen().find(r => r !== 1 && st.h[r] && !was[r]); if (r !== undefined) zetPlank(r, cm); glijNaar(); return acted(); } } }
  else if (i !== null) { zetOp(i); keuze.delete(t.k); hand = enige(); vuil = true; return draw(true); }
  else if (!t.op && !stop && op !== null) toast(t.ding.heel && !st.pots[op].t && !hoogGenoeg(st.pots[op], t.ding.heel) ? 'Deze plant is te hoog voor die plank' : `Deze past ${t.ding.kn ? 'in een laag bakje' : t.ding.nat ? 'in een glas water' + (SOORTEN[t.ding.s].grond ? ' of een lege pot' : '') : 'in een pot waar nog plek is'}`);
  hand = enige(); vuil = true; draw(true); }
addEventListener('pointerup', e => trekLos(e)); addEventListener('pointercancel', e => trekLos(e, true));
stage.addEventListener('pointerup', e => los(e)); stage.addEventListener('pointercancel', e => los(e, true));
$('slots').addEventListener('click', e => { if (e.detail === 0) tap(+e.target.dataset.i); });
function tap(i) { if (inricht) return zetOp(i); advance(); kaart = null; kijk = false; snij = null; sel = sel === i ? null : i; draw(true); kader(); }
function dicht() { if (trek && trek.aan) return; if (snij) { snij = null; draw(true); kader(); vuil = true; return; } if (kijk) { kijk = false; draw(true); kader(); vuil = true; return; } sel = null; moving = false; kaart = null; inricht = false; hand = null; draw(true); kader(); }
function open(k) { if (bezoek) return; if (k === 'instel' && wolkKeuze) k = 'kiestuin'; advance(); const zelfde = kaart === k; sel = null; kijk = false; snij = null; inricht = false; hand = null; moving = false; kaart = zelfde ? null : k; draw(true); kader(); }
$('time').addEventListener('click', () => open('tijd')); $('money').addEventListener('click', () => open('bank')); $('shop').addEventListener('click', () => open('shop')); $('vriend').addEventListener('click', () => { open('vrienden'); vriendFout = ''; vriendRonde(); }); $('naarhuis').addEventListener('click', () => naarHuis()); $('post').addEventListener('click', () => { const g = postIn(); if (g.length === 1 && g[0].soort === 'gift' && !vraagIn().length) { cadeauGezien.delete(g[0].id); return toonCadeau(); } open('post'); if (R) maakFotos(true); draw(true); }); $('instel').addEventListener('click', () => open('instel'));
$('water').addEventListener('click', () => { advance(); if (st.nat > .98) return toast('Alles heeft nog genoeg water'); st.nat = 1; toast('Alle planten hebben water'); acted(); });
$('stekken').addEventListener('click', () => { advance(); inricht ? dicht() : richtIn(); });
$('knips').addEventListener('click', e => { const b = e.target.closest('.knipk'); if (!b || !snij) return; advance(); const id = +b.dataset.t, m = +b.dataset.m, u = snij.keus; snij.keus = u && u.id === id && u.m === m ? null : { id, m }; draw(true); vuil = true; });
$('knollen').addEventListener('click', e => { const b = e.target.closest('.rijp'); if (!b) return; advance(); const k = st.pots[sel].p.k.find(k => k.id === +b.dataset.t), i = k ? k.c.findIndex(c => c.id === +b.dataset.c && c.r >= 1) : -1; if (i < 0) return; const c = k.c.splice(i, 1)[0]; if (st.pots[sel].p.s === 'loco') k.moe = 1; st.los.push({ id: c.id, s: st.pots[sel].p.s, g: STEK_START, w: 0, kn: 1 }); pop(sel, '+1 knolletje'); acted(); });
addEventListener('keydown', e => { if (e.key === 'Escape') dicht(); const b = document.activeElement && document.activeElement.closest('#slots button'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (b && k && !bezoek) { e.preventDefault(); advance(); if (schuif(+b.dataset.i, st.pots[+b.dataset.i].x + k * RASTER)) { glijNaar(); acted(); } } });
function pop(i, t) { if (!R) return; const l = plek(i), [x, y] = scherm(l.x, l.y + 16, 0), e = document.createElement('div'); e.className = 'pop'; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; stage.append(e); setTimeout(() => e.remove(), 1500); }

/* ===== Paneel ===== */
const btn = (id, t, uit, go) => `<button id="${id}" ${uit ? 'disabled' : ''} ${go ? 'class="go"' : ''}>${t}</button>`;
const icoon = { oud: '<path d="M12 21v-7M12 14c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-5 3-8 8-8 0 5-3 8-8 8zM8 21h8"/>', water3: '<path d="M6 7h12l-1.500 14h-9zM6.700 12h10.600M12 2v8M9 7.500l3 3 3-3"/>', uitpot: '<path d="M12 13V3M8.500 6.500 12 3l3.500 3.500M5 13h14M6.500 13l1.300 8h8.400l1.300-8"/>', eruit: '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5v2"/>', knip: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8 7.8 20 18M8 16.2 20 6"/>', radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12 18.400 5.600"/><circle cx="8.500" cy="15" r="1.200" class="vol"/>', erbij: '<path d="M12 20v-8M12 13C12 9 9 7 5 7c0 4 3 6 7 6zM19 3v6M16 6h6"/>', move: '<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>', sell: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>' };
const act = (id, uit) => `<button id="${id}" class="act" ${uit ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${icoon[id]}</svg><span id="${id}t"></span>${id === 'knip' ? '<b id="knipn" hidden></b>' : ''}</button>`;
const lijn = (id, t, c, uit) => `<button id="${id}" ${uit ? 'disabled' : ''}>${t}<b>${geld(c)}</b></button>`;
const zet = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; };
const maxTok = () => Math.max(1, Math.ceil(st.saldo / TOKEN - .01)), tijdVan = n => Math.min(st.saldo, n * TOKEN);
const soorten = Object.entries(SOORTEN);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* makkelijkheid en snelheid als drie stipjes */
const stip = (n, wat) => `<span class="stip"><span>${wat}</span><i aria-label="${n} van 3">${[1, 2, 3].map(x => `<u class="${x <= n ? 'aan' : ''}"></u>`).join('')}</i></span>`;
/* bij een Loco: hoe lang nog tot het volgende blad, en wat het laatste blad deed */
const bladTekst = p => { const k = p.k.find(k => k.id === wijs && vast(k)) || p.k.find(vast), n = k.n === undefined ? 1.4 + k.g * 8 : k.n, b = k.bl || [], i = Math.ceil(n + .8) - 1, d = (b[i] || 0) - (b[i - 1] || 0); return k.wacht ? 'De plank erboven zit te laag om verder te groeien' : `Nieuw blad over ${Math.max(1, Math.ceil((1 - (n + .8) % 1) * LOCO_BLAD / 60))} min growth${b.length > 1 && i > 0 ? (d > 0 ? ', het laatste wordt groter' : d < 0 ? ', het laatste wordt kleiner' : ', het laatste blijft gelijk') : ''}`; };
const oudPct = g => (g - .5) / (P.OUD - .5) * 94 + 3;
let infoS = '', infoVan = null; const infoTeken = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/></svg>', infoKnop = s => `<button id="info-${s}" class="inf" aria-label="Info over ${SOORTEN[s].naam}">${infoTeken}</button>`;
/* alles over een soort, achter het info-teken */
const feiten = s => { const o = SOORTEN[s], [, waar, bloei] = UITLEG[s], rij = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, pc = Math.round(misKans(s) * 100), per = o.knip.wortels ? 100 - pc : Math.round((1 - pc / 100) ** 2 * 100);
  return `<dl class="feit">${rij('Zeldzaamheid', zeldTag(s))}${rij('Je koopt', KRIJG[s])}${rij('Stekgemak', stip(o.mak, '') + `<small>${per}% kans dat het lukt</small>`)}${rij('Groeisnelheid', stip(o.snel, '') + `<small>${s === 'loco' ? `Elke ${LOCO_BLAD / 60} min een nieuw blad` : duur((1 - (o.klaar || 0)) * o.groei) + ' tot volgroeid'}</small>`)}${rij('Wortelt in', waar)}${rij('Stek verkopen', geld(o.stekw) + (o.perNode ? ' per node' : ''))}${rij(s === 'loco' ? 'Hooguit' : 'Volgroeid', geld(volPrijs(s)))}${s === 'loco' ? rij('Bijzonder', 'Stopt nooit met groeien. Elk nieuw blad wordt groter of kleiner') : ''}${rij('Hoogte', s_hoog(s))}${rij('In één pot', (o.max > 1 ? `Tot ${o.max} planten` : '1 plant') + `<small>Max ${maxVan(s)} planten</small>`)}${rij('Bloei', bloei + (P.BLOEI[s] ? `<small>1 uur in bloei, na ${P.BLOEI[s].uur.map(u => String(u).replace('.', ',')).join(' tot ')} uur een nieuwe</small>` : ''))}</dl>`; };
let pkey = '', sure = 0, kaart = null, tab = 'planten';
const kruis = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', sluit = `<button id="stop" class="sluit" aria-label="Sluiten">${kruis}</button>`;
let handZicht = null; // de tegel in je inventory die al in beeld is geschoven
let inBeeld = 'pothos', inPot = 'pot', infoK = ''; // welke plant en welk ding je in de shop voor je hebt, en van welke plant je de info leest
/* schuif de shop naar deze plant; het rijtje onderin schuift mee */
const nuVoor = () => tab === 'potten' ? inPot : inBeeld; let naarT = 0;
function naarKaart(s, zacht) { const r = document.querySelector('.reel'), k = $('kaart-' + s); if (r && k) { const l = [...r.children], ver = Math.abs(l.indexOf(k) - l.findIndex(x => x.id === 'kaart-' + nuVoor()));
    /* de buurkaart schuift zacht; verder weg springt hij in één keer, anders flitsen alle kleuren ertussen langs de zijkant */
    const schuif = zacht && ver === 1 && !rustig.matches; naarT = performance.now() + (schuif ? 700 : 120); r.scrollTo({ left: k.offsetLeft + k.offsetWidth / 2 - r.clientWidth / 2, behavior: schuif ? 'smooth' : 'instant' }); if (zacht && ver > 1 && !rustig.matches) k.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }); } duimen(s, zacht); }
function duimen(s, zacht) { if (tab === 'potten') inPot = s; else inBeeld = s; if (infoK && infoK !== s) keerOm(infoK); const d = document.querySelector('.duimen'); if (d) for (const b of d.children) { const aan = b.id === 'duim-' + s; if (b.getAttribute('aria-current') !== '' + aan) b.setAttribute('aria-current', aan); if (aan) d.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - d.clientWidth / 2, behavior: zacht && !rustig.matches ? 'smooth' : 'instant' }); } }
$('panel').addEventListener('scroll', e => { const r = e.target; if (!r.classList || !r.classList.contains('reel') || performance.now() < naarT) return; const m = r.scrollLeft + r.clientWidth / 2; let b = null, d = 1e9; for (const k of r.children) { const a = Math.abs(k.offsetLeft + k.offsetWidth / 2 - m); if (a < d) { d = a; b = k; } } if (b && b.id !== 'kaart-' + nuVoor()) duimen(b.id.slice(6), true); }, true);
/* de info staat op dezelfde kaart: het info-teken wordt een kruisje */
function keerOm(s) { infoK = infoK === s ? '' : s; for (const k of document.querySelectorAll('.zk')) { const om = k.id === 'kaart-' + infoK, b = k.querySelector('.inf'); k.classList.toggle('om', om); if (!b) continue; b.innerHTML = om ? kruis : infoTeken; b.setAttribute('aria-label', om ? 'Info sluiten' : 'Info over ' + SOORTEN[k.id.slice(6)].naam); const f = k.querySelector('.feit'); if (f) f.scrollTop = 0; } }
/* met een muiswiel ga je per plant verder */
let wielT = 0; $('panel').addEventListener('wheel', e => { const r = e.target.closest('.reel'); if (!r || e.ctrlKey || e.target.closest('.feit') || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); if (Math.abs(e.deltaY) < 8 || performance.now() - wielT < 320) return; wielT = performance.now(); const l = [...r.children].map(k => k.id.slice(6)), n = l[l.indexOf(nuVoor()) + Math.sign(e.deltaY)]; if (n) naarKaart(n, true); }, { passive: false });
/* het tweede deel van de shop: grote plaatjes van pot, glas en bakje, en een tekening van het raam */
function dingFotos(kl) { maakFoto('pot' + kl + 'groot', () => P.pot(kl), 15, 5.2, true); maakFoto('glasgroot', () => P.glas('pothos', []), 13, 5, true); maakFoto('bakgroot', () => P.bak([]), 11, 2.5, true); }
const raamPlaat = sm => { const b = sm ? [70, 24, 100, 152] : [24, 46, 152, 108], [x, y, w, h] = b; return `<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#bfe3f2" stroke="#553828" stroke-width="9"/><path d="M${x + 8} ${y + h * .62}q${w * .2} -22 ${w * .36} -6t${w * .3} -10t${w * .34 - 16} 4v${h * .38 - 2}H${x + 8}z" fill="#9ccfc0"/><path d="M${sm ? `${x - 2} ${y + h / 2}h${w + 4}` : `${x + w / 2} ${y}v${h}`}" stroke="#553828" stroke-width="7"/>${(sm ? [[x + 30, y + h / 2 - 3], [x + 70, y + h / 2 - 3], [x + 30, y + h - 4], [x + 70, y + h - 4]] : [[x + 24, y + h - 4], [x + 56, y + h - 4], [x + 98, y + h - 4], [x + 129, y + h - 4]]).map(([a, c], i) => `<path d="M${a} ${c - 18}c-14 -4 -12 -18 -12 -18s12 2 12 18c0 -18 12 -22 12 -22s2 18 -12 22z" fill="#4e9a4a"/><path d="M${a - 9} ${c - 19}h18l-3 19h-12z" fill="${['#f0b7a4', '#a9c8ea', '#f3dc92', '#c9b8ea'][i]}"/>`).join('')}<rect x="${x - 10}" y="${y + h - 3}" width="${w + 20}" height="9" rx="2" fill="#6b4933"/></svg>`; };
const potFoto = c => foto['pot' + c] || maakFoto('pot' + c, P.pot(c), 15, 5.2);
/* bij Leeftijd: per plant hoe groot hij nu is (oranje) en hoe groot hij mag worden (groen); 100% is de aanbevolen maat */
function limieten(p) { if (!$('m0')) return; const pc = g => Math.round(g * 100), br = g => Math.min(100, g / P.OUD * 100) + '%'; p.k.forEach((k, i) => { if (!$('m' + i)) return; const m = grensK(p, k); $('m' + i).style.width = br(m); $('g' + i).style.width = br(k.g); zet('l' + i, k.g > m + .005 ? `${pc(k.g)}%, groeit niet verder` : `${pc(k.g)}% van ${pc(m)}%`); }); const laag = p.top && p.top < oudVan(p) - .01; $('limnog').hidden = !laag; }
const s_hoog = s => HANGT[s] ? 'Hangt naar beneden' : `Ongeveer ${Math.round(hoogBij(s, 1) - 10)} cm`;
const heet = p => p.nm || SOORTEN[p.s].naam; // de bijnaam, of anders de soort
/* past er nog iets bij in dit glas, dan staan je losse stekken van die soort in het paneel: elke tik zet er een bij, tot het vol is */
const bijGlas = q => { const g = q.glas, bk = q.t === 'bak', o = SOORTEN[g.s], vrij = (bk ? o.bak : o.glas) - g.k.length, l = vrij > 0 ? losse(g.s, false).filter(k => !k.d && !!k.kn === bk) : []; return l.length ? `<h3>Erbij uit je inventory (nog ${vrij} plek${vrij > 1 ? 'ken' : ''})</h3><div class="balk">${l.map(k => `<button id="water3-${k.id}" aria-label="Deze stek erbij zetten">${stekFoto(k)}</button>`).join('')}</div>${l.length > 1 && vrij > 1 ? vulKnop(g.s, q) : ''}` : ''; };
const doden = q => ((q.p || q.glas || {}).k || []).filter(k => k.d).length;
/* de gekozen stekken: waar kunnen ze heen, en wat brengen ze op */
const wachtplek = x => x.kn ? 'bak' : x.nat ? 'glas' : 'pot';
function stekRij(g) { const verkoop = `<button id="verkoopstek">Verkoop ${g.length > 1 ? g.length + ' voor ' : ''}${geld(g.reduce((a, x) => a + stekWaarde(x.alle[0]), 0))}</button>`;
  return `<div class="acts weggeef">${verkoop}${postAan() ? '<button id="geef">Geven</button><button id="ruil">Ruilen</button>' : ''}</div>`; }
const stekKop = x => { const kan = st.pots.some(q => past(q, x)), naam = { glas: 'glas', bak: 'bakje', pot: 'pot' }[wachtplek(x)]; return kan ? `Sleep naar een ${naam}${x.nat && !x.kn && SOORTEN[x.s].grond ? ' of pot' : ''}` : `Zet eerst een ${{ bak: 'leeg bakje', glas: 'leeg glas', pot: 'lege pot' }[wachtplek(x)]} neer`; };
/* een balkje per plant in de pot: tik erop (of op de plant zelf) om hem te kiezen */
let verk = new Set(); // bij Verkopen: welke planten uit de pot je hebt aangetikt
const staven = (p, aan = k => wijs === k.id) => `<div class="takken" role="group" aria-label="Planten in deze pot">${p.k.map((k, i) => `<button class="staaf${aan(k) ? ' aan' : ''}" id="wijs-${k.id}" aria-pressed="${aan(k)}" aria-label="Plant ${i + 1} kiezen"><span class="bar${k.u ? ' uit' : ''}"><i id="g${i}"></i></span></button>`).join('')}</div>`;
function panel(force) {
  if (trek) return; // je houdt een vakje vast: het mag nu niet onder je vinger vervangen worden
  const p0v = sel != null && st.pots[sel].p ? st.pots[sel].p.v : 0;
  if (sel == null || st.pots[sel] !== stil) stil = null; if (wijs && !(sel != null && !kijk && !snij && (st.pots[sel].p || st.pots[sel].glas || { k: [] }).k.some(k => k.id === wijs))) wijs = null; const p = sel != null ? st.pots[sel].p : null, k = [vriendL.map(v => v.id + v.status + +v.hier + +v.kijkt).join(), vriendFout, cadeau && cadeau.open, bezoek && bezoek.hier, kaart === 'bank' && (st.bank || []).length + '.' + st.geld, post.map(r => r.id.slice(0, 8) + r.status).join(), (st.weg || []).length, ruilWil, ruilMet, geefFout, kaart === 'post' && st.los.map(k => k.id).join('.'), sel, p && p.nm, wijs, [...verk].join('.'), moving, kaart, infoS, p0v, (st.markt || []).length, st.run > 0, st.saldo > 0, p ? p.k.map(k => k.id).join('-') : '', sel != null && st.pots[sel].glas ? 'glas' + st.los.length + '.' + st.pots[sel].glas.k.length + '.' + st.pots[sel].glas.k.filter(k => k.w >= 1).length : '', tab, snij && JSON.stringify([snij.keus, snij.nieuw]), kijk && p ? 'r' + p.k.map(k => Math.floor((k.b || 0) * 100) + (k.c || []).map(c => Math.ceil((c.n || 0) * 15)).join()).join() + rijp(p) + '.' + p.k.reduce((a, k) => a + (k.c || []).length, 0) : '', p ? p.k.map(k => k.d ? 2 : vast(k) ? 1 : 0).join('') : sel != null && st.pots[sel].glas ? st.pots[sel].glas.k.map(k => k.d || 0).join('') : '', inricht && hand + JSON.stringify([invVak, [...keuze], st.geld, st.pots.map(q => (q.t || '') + (q.glas || q.p || { k: [] }).k.length).join(), !!(sleep && sleep.pot), st.h.length, st.inv, st.jong, st.los.map(k => k.id)])].join();
  if (R && (kaart === 'shop' || (sel != null && !st.pots[sel].p))) maakFotos(true);
  if (force || k !== pkey) { const nieuwe = k !== pkey; pkey = k; const f = document.activeElement && document.activeElement.id; let h = '', e = $('panel');
    if (bezoek && sel != null && kaart !== 'info') { const x = p || st.pots[sel].glas; h = x ? `<div class="kop"><h2>${esc(p ? heet(p) : SOORTEN[x.s].naam)}${p && p.nm ? `<small style="display:block">${SOORTEN[x.s].naam}</small>` : ''}</h2>${infoKnop(x.s)}</div><p>${p ? `${x.k.length > 1 ? x.k.length + ' planten' : '1 plant'} in deze pot` : 'Staat te wortelen in het water'}</p>` : '<p>Hier staat nog niks in</p>'; }
    else if (inricht && (kaart === 'geef' || kaart === 'ruil')) h = geefPaneel();
    else if (inricht) { const alles = spullen(), l = alles.filter(o => o.vak === invVak), x = alles.find(o => o.k === hand); for (const k of keuze) if (!alles.some(o => o.k === k)) keuze.delete(k); const g = alles.filter(o => o.alle && keuze.has(o.k)); h = `<button id="klaarinv" class="sluit" aria-label="Inventory sluiten">${kruis}</button><h2 class="invkop">Inventory</h2><div class="vakken" role="tablist">${[['planten', 'Planten'], ['potten', 'Potten']].map(([k, t]) => `<button id="invvak-${k}" role="tab" aria-selected="${invVak === k}">${t}</button>`).join('')}</div><div class="inv">${l.map(o => `<button id="hand-${o.k}" aria-pressed="${keuze.has(o.k) || o.k === hand}" aria-label="${o.naam}${o.bij ? ', ' + o.bij : ''}">${o.img}<span>${o.naam}${o.bij ? `<small>${o.bij}</small>` : ''}</span></button>`).join('')}${l.length ? '' : `<p>${invVak === 'planten' ? 'Nog geen planten of stekken' : 'Nog geen potten'}</p>`}</div><div class="voet">` + (g.length ? `<h3>${g.length > 1 ? g.length + ' gekozen' : g[0].naam}</h3><p>${g.length > 1 ? 'Samen verkopen of weggeven' : stekKop(g[0]) + ', of tik er nog meer aan'}</p>${stekRij(g)}` : '<p class="hint">Sleep dingen naar het raam, of hierheen om ze op te bergen</p>') + (!g.length && (st.markt || []).length ? `<div class="markt"><p>${st.markt.length} te koop, ${geld(st.markt.reduce((a, k) => a + k.m, 0))}</p>${st.markt.some(k => k.k) ? btn('terughalen', 'Terughalen') : ''}</div>` : '') + (!g.length && postUit().length ? `<div class="markt"><p>${postUit().length} onderweg naar iemand</p>${btn('bekijkpost', 'Bekijken')}</div>` : '') + '</div>'; }
    else if (moving) h = `<div class="row"><p>Tik op de pot waar hij heen moet.</p>${btn('stop', 'Annuleren')}</div>`;
    else if (sel != null && !kijk && doden(st.pots[sel])) { const n = doden(st.pots[sel]), o = SOORTEN[(p || st.pots[sel].glas).s]; h = `<div class="row"><div><h2>${o.naam}</h2><p>${n > 1 ? n + ' stekken zijn' : 'Deze stek is'} niet aangeslagen</p></div>${btn('ruim', 'Weghalen', 0, 1)}</div>`; }
    else if (sel != null && (kaart === 'erbij' || kaart === 'water3')) { const s = (p || st.pots[sel].glas).s, bk = st.pots[sel].t === 'bak', l = p ? losse(s, true).filter(k => hoogGenoeg(st.pots[sel], k)) : losse(s, false).filter(k => !!k.kn === bk); h = `<div class="row"><h2>Welke stek?</h2>${btn('terug', 'Terug')}</div><div class="kies" style="margin-top:8px">${l.map(k => `<button id="${kaart}-${k.id}" aria-label="${SOORTEN[s].naam}">${stekFoto(k)}</button>`).join('')}</div>${p ? vulKnop(s, st.pots[sel]) : ''}`; }
    else if (p && snij) { const u = snij.keus, t = u && p.k.find(k => k.id === u.id), o = SOORTEN[p.s]; const nw = (snij.nieuw || []).length; let wat = nw ? `${nw} ${nw > 1 ? 'stekken' : 'stek'} geknipt` : 'Tik op een plek om te knippen'; let deel = 0; if (t) { if (P.knip && !(o.knip.baby && !u.m)) deel = P.stukken(p.s, t, u.m, p.k.length).length; if (p.s === 'pilea' && u.m) { const r = P.knip('pilea', t, u.m); wat = r.stek.ws ? `Kale stam met ${r.n} nodes` : `${r.kop ? 'Kopstek' : 'Node-stek'} met ${r.blad} ${r.blad === 1 ? 'blad' : 'bladeren'}`; } else if (o.knip.baby) wat = o.knip.wortels ? 'Een deel met eigen wortels' : 'Een jong plantje'; else { const n = P.knip(p.s, t, u.m, p.k.length).n; wat = p.s === 'orbea' ? 'Eén stengel' : p.s === 'zamio' || p.s === 'zenzi' ? 'Eén tak' : `Stek met ${n} node${n > 1 ? 's' : ''}`; } }
      const vk = t ? `Verkoop ${geld(stukPrijs(p, t, u.m))}` : '', klaar = nw ? btn('klaarknip', 'Klaar', 0, 1) : btn('snijuit', snij.koop ? 'Klaar' : 'Terug');
      h = !t ? `<div class="row"><h2>${snij.koop ? 'Tik op de stek die je verkoopt' : wat}</h2>${klaar}</div>` : snij.koop ? `<div class="row"><h2>${wat}</h2>${btn('verkoopstuk', vk, 0, 1)}</div>` : `<h2>${wat}</h2><div class="acts knipacts">${btn('verkoopstuk', vk)}${deel > 1 ? btn('snijd', 'In één stuk') + btn('deel', `In ${deel} stekken`, 0, 1) : btn('snijd', 'Knippen', 0, 1)}</div>`; }
    else if (kaart === 'info') h = `<div class="row"><h2>${SOORTEN[infoS].naam}</h2>${btn('infoterug', 'Terug')}</div>${feiten(infoS)}`;
    else if (p && p.v) h = `<div class="row"><div><h2>${esc(heet(p))}</h2><p id="koper"></p></div>${btn('nietkoop', 'Toch houden')}</div>`;
    else if (p && kijk) { const n = rijp(p), al = p.k.reduce((a, k) => a + (k.c || []).length, 0), o = SOORTEN[p.s], bezig = p.k.find(k => k.ui !== undefined), loopt = p.k.flatMap(k => k.c || []).find(c => c.n > 0); h = `<div class="row"><h2>${o.naam}</h2>${n > 1 ? btn('pakknol', `Pak alle ${n}`, 0, 1) : o.knol && st.los.some(k => k.kn && k.w < 1) ? btn('naarknol', 'In een bakje', 0, 1) : btn('kijkuit', 'Terug')}</div>` + (o.knol ? `<p>${n ? `<b>${n} rijp${n > 1 ? 'e' : ''} knolletje${n > 1 ? 's' : ''}, tik erop om te pakken</b>` : al ? 'De knolletjes zijn nog niet rijp' : 'Nog geen losse knolletjes'}</p>${loopt ? `<p>Eén loopt uit: over ${Math.max(1, Math.ceil((1 - loopt.n) * KNOL_PLANT / 60))} min growth is het een plantje</p>` : ''}` : o.uit ? `<p>${p.k.length >= o.max ? 'De pot is vol, er komt geen uitloper bij' : !nogRuimte(p.s) ? volSoort(p.s) : bezig ? `Nieuwe ${p.s === 'pilea' ? 'uitloper' : 'scheut'} onderweg, ${Math.floor((bezig.b || 0) * 100)}%` : 'Nog geen uitloper onderweg'}</p>` : ''); }
    else if (p && kaart === 'verkoop') { const meer = p.k.length > 1, l = p.k.filter(k => verk.has(k.id)), kan = l.length && !l.some(teKlein); h = `<div class="row"><h2>${meer && !l.length ? 'Kies een of meer balkjes' : 'Verkopen'}</h2>${btn('terug', 'Terug')}</div>${meer ? staven(p, k => verk.has(k.id)) : ''}<div class="lijst keus">${meer ? `<button id="deze" ${kan ? 'class="go"' : 'disabled'}>${l.length && !kan ? 'Nog te klein' : l.length > 1 ? `Deze ${l.length} planten` : 'Deze plant'}<b>${kan ? geld(l.reduce((a, k) => a + eenWaarde(p.s, k), 0)) : ''}</b></button>` : ''}${lijn('alles', meer ? 'Hele pot' : 'Hele plant', waarde(p))}${kanStuk(p) ? '<button id="stuk">Alleen een stek</button>' : ''}</div>`; }
    else if (p && kaart === 'uitpot') { const k = p.k.find(k => k.id === wijs); h = `<div class="row"><h2>${k ? 'Deze plant' : 'Kies een balkje'}</h2>${btn('terug', 'Terug')}</div>${staven(p)}<button id="uitpot" class="go vul" ${k && !teKlein(k) ? '' : 'disabled'}>${k && teKlein(k) ? 'Nog te klein' : 'Uit de pot halen'}</button>`; }
    else if (p && kaart === 'leeftijd') h = `<div class="row"><h2>Hoe groot mag hij worden?</h2>${btn('terug', 'Terug')}</div><div class="lims">${p.k.map((k, i) => `<div class="lim${wijs === k.id ? ' aan' : ''}" data-wijs="${k.id}"><div style="--een:${100 / P.OUD}%"><u id="m${i}"></u><i id="g${i}"></i></div><span id="l${i}"></span></div>`).join('')}</div><div class="row" id="limnog" hidden><p>De plank erboven zit te laag om groter te worden</p>${btn('hoger', 'Plank hoger', 0, 1)}</div><div class="row"><input type="range" id="oudte" min="0.5" max="${P.OUD}" step="0.05" value="${oudVan(p)}" style="--v:${oudPct(oudVan(p))}%" aria-label="Hoe groot mag hij worden"></div><div class="schaal"><span>Klein</span><span style="left:${oudPct(1)}%">Aanbevolen</span><span>Oud</span></div>`;
    else if (p && kaart === 'naam') h = `<form id="naamform"><div class="row"><h2>Bijnaam</h2>${btn('terug', 'Terug').replace('<button', '<button type="button"')}</div><div class="row" style="margin-top:8px"><input id="bijnaam" type="text" maxlength="20" autocomplete="off" enterkeyhint="done" placeholder="${SOORTEN[p.s].naam}" aria-label="Bijnaam voor ${SOORTEN[p.s].naam}" value="${esc(p.nm || '')}"><button class="go">Opslaan</button></div></form>`;
    else if (p) { const o = SOORTEN[p.s]; h = `<div class="kop"><button id="naam" class="titel" aria-label="${esc(heet(p))}, bijnaam veranderen"><h2>${esc(heet(p))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg></h2>${p.nm ? `<small>${o.naam}</small>` : ''}</button>${infoKnop(p.s)}<strong id="waardp"></strong>${staven(p)}</div><div class="acts">${act('knip')}${act('erbij', !losse(p.s, true).some(k => hoogGenoeg(st.pots[sel], k)) || p.k.length >= o.max)}${act('sell')}${act('uitpot')}${act('radar')}${p.s === 'loco' ? '' : act('oud')}</div>${p.s === 'loco' && p.k.some(vast) ? '<p id="blad" class="hint"></p>' : ''}${p.k.some(k => !vast(k)) ? '<p id="wortelt" style="margin:4px 4px 0"></p>' : ''}`; }
    else if (sel != null && st.pots[sel].glas) { const g = st.pots[sel].glas, o = SOORTEN[g.s], bk = st.pots[sel].t === 'bak', nk = g.k.filter(k => k.w >= 1).length, gk = g.k.length > 1 && g.k.find(k => k.id === wijs); h = `<div class="kop"><h2>${o.naam}</h2>${infoKnop(g.s)}<div class="takken" role="group" aria-label="Wortels per stek">${g.k.map((k, i) => `<button class="staaf met${wijs === k.id ? ' aan' : ''}" id="wijs-${k.id}" data-ring="${i}" aria-pressed="${wijs === k.id}" aria-label="Stek ${i + 1} kiezen"><span class="bar${k.w >= 1 ? ' uit' : ''}"><i id="g${i}"></i></span><em id="w${i}"></em></button>`).join('')}</div></div>${(gk ? gk.w >= 1 : nk) ? `<div class="row geworteld"><p>${gk ? 'Deze stek heeft wortels' : g.k.length > 1 ? `${nk} van ${g.k.length} met wortels` : 'Klaar om te planten'}</p>${btn('naarinv', 'Eruit halen', 0, 1)}</div>` : ''}${bijGlas(st.pots[sel])}${(gk ? gk.w >= 1 : nk === g.k.length) ? '' : `<button id="eruit" class="vul">${gk ? 'Deze stek eruit halen' : g.k.length > 1 ? `Alle ${g.k.length} eruit halen` : 'Eruit halen'}</button>`}`; }
    else if (sel != null && st.pots[sel].t) { const isBak = st.pots[sel].t === 'bak', zonder = st.los.filter(k => k.w < 1 && !!k.kn === isBak); h = zonder.length ? `<h3 class="eerst">Laten wortelen in water</h3><div class="kies">${zonder.map(k => `<button id="inglas-${k.id}">${stekFoto(k)}<span>${SOORTEN[k.s].naam}</span></button>`).join('')}</div>${soorten.map(([s]) => vulKnop(s, st.pots[sel], true)).join('')}` : `<div class="glasleeg"><img src="${foto[isBak ? 'bak' : 'glas'] || ''}" alt=""><p>${isBak ? 'Voor een knolletje van een alocasia of een kaal stuk stam van een pilea' : 'Knip een stek van een plant en zet hem hier in het water'}</p></div>`; }
    else if (sel != null) { const zonder = st.los.filter(k => k.w < 1).length, met = st.los.filter(k => (k.w >= 1 && hoogGenoeg(st.pots[sel], k)) || (k.w < 1 && SOORTEN[k.s].grond && !k.kn)), jong = soorten.filter(([s]) => st.jong[s]);
      h = met.length || jong.length ? `<h3 class="eerst">In de pot</h3><div class="kies">${met.map(k => `<button id="plant-${k.id}">${stekFoto(k)}<span>${SOORTEN[k.s].naam}</span></button>`).join('')}${jong.map(([s, o]) => `<button id="jong-${s}">${plaat(s, 'jong')}<span>${o.naam}</span><b>${st.jong[s]}</b></button>`).join('')}</div>${soorten.map(([s]) => vulKnop(s, st.pots[sel], true)).join('')}` : `<div class="row"><p>${zonder ? 'Je stekken moeten eerst wortelen in een glas water' : 'Je hebt nog geen plant voor deze pot'}</p>${btn('naar-planten', 'Shop', 0, 1)}</div>`; }
    else if (kaart === 'shop') { const c = uitbreidPrijs(st.l + st.r), vol = st.l + st.r >= MAX_UITBREIDING, pc = extraPrijs(st.extra || 0);
      const koop = (id, c, wat) => `<button id="${id}" class="go" ${st.geld < c ? 'disabled' : ''} aria-label="${wat} voor ${geld(c)}">${geld(c)}</button>`;
      const ding = ([id, naam, wat, img, , knoppen]) => `<article class="zk ding" id="kaart-${id}"><h2>${naam}</h2><i>${wat}</i><div class="pf">${img}</div>${knoppen}</article>`;
      const kaartje = ([s, o]) => { const op = o.slot && !st.open[s], c = op ? o.slot : o.koop, stand = o.eens ? eensStand(s) : 'koop', dagen = LOCO_TOT > now() ? Math.max(1, Math.floor((LOCO_TOT - now()) / 864e5)) : 0; return `<article class="zk" id="kaart-${s}" style="${tint(s)}"><h2>${o.naam}</h2><i>${ZELD[o.zeld][0]}${o.eens && stand === 'koop' && dagen > 0 ? `, nog ${dagen} ${dagen > 1 ? 'dagen' : 'dag'} te koop` : ''}</i>${infoKnop(s)}${feiten(s)}<div class="pf">${plaat(s, 'groot')}</div><span class="waard">max: <em>${geld(volPrijs(s))}</em></span><button id="${(op ? 'slot-' : 'buy-') + s}" class="go" ${st.geld < c || stand !== 'koop' ? 'disabled' : ''} aria-label="${o.naam} ${op ? 'vrijspelen' : 'kopen'} voor ${geld(c)}">${stand === 'heb' ? 'Gekocht' : stand === 'bezig' ? 'Gekocht, laat hem wortelen' : stand === 'weg' ? 'Niet meer te koop' : (op ? '' : 'Koop ') + geld(c)}</button></article>`; };
      h = `<div class="wkop"><span>${geld(st.geld)}</span><div role="tablist">${[['planten', 'Planten'], ['potten', 'Potten']].map(([k, t]) => `<button id="tab-${k}" role="tab" aria-selected="${tab === k}">${t}</button>`).join('')}</div>${sluit}</div>`;
      if (tab === 'potten') { const kl = st.n % KLEUREN, heb = n => n ? `<span class="waard">in je inventory: <em>${n}</em></span>` : '', dingFoto = (k, mini) => `<img src="${foto[k + 'groot' + (mini ? 'mini' : '')] || ''}" alt="">`; dingFotos(kl); const sm = st.sm;
        const d = [['pot', 'Pot', 'Voor je planten', dingFoto('pot' + kl), dingFoto('pot' + kl, 1), heb(st.inv.pot.length) + koop('koop-pot', pc, 'Pot kopen')], ['glas', 'Glas', 'Om stekken te laten wortelen', dingFoto('glas'), dingFoto('glas', 1), heb(st.inv.glas) + koop('koop-glas', GLAS_PRIJS, 'Glas kopen')], ['bak', 'Laag bakje', 'Voor knolletjes en kale stammen', dingFoto('bak'), dingFoto('bak', 1), heb(st.inv.bak) + koop('koop-bak', BAK_PRIJS, 'Laag bakje kopen')],
          ['raam', sm ? 'Extra plank' : 'Breder raam', 'Plek voor 2 potten erbij', raamPlaat(sm), raamPlaat(sm), vol ? `<span class="waard">Je raam is op zijn ${sm ? 'hoogst' : 'breedst'}</span>` : sm ? koop('breder-hoog', c, 'Extra plank kopen') : `<span class="waard">${geld(c)}, aan welke kant?</span><div class="duo">${['links', 'rechts'].map(z => `<button id="breder-${z}" class="go" ${st.geld < c ? 'disabled' : ''} aria-label="Raam ${z} breder voor ${geld(c)}">${z === 'links' ? '← Links' : 'Rechts →'}</button>`).join('')}</div>`]];
        h += `<div class="reel">${d.map(ding).join('')}</div><div class="duimen">${d.map(x => `<button id="duim-${x[0]}" class="ding" aria-label="Naar ${x[1]}">${x[4]}</button>`).join('')}</div>`; }
      else { const rij = [...soorten].sort((a, b) => rang(a[0]) - rang(b[0]) || volPrijs(a[0]) - volPrijs(b[0])); // van gewoon naar zeldzaam, en daarbinnen van goedkoop naar duur
        h += `<div class="reel">${rij.map(kaartje).join('')}</div><div class="duimen">${rij.map(([s, o]) => `<button id="duim-${s}" style="${tint(s)}" aria-label="Naar ${o.naam}">${plaat(s, 'mini')}</button>`).join('')}</div>`; } }
    else if (kaart === 'tijd') {
      h = sluit + (st.run > 0 ? `<span id="klok"></span><p id="uurt" style="margin:-6px 0 12px"></p><div class="acts">${btn('halt', 'Stop, rest terug')}</div>`
        : st.saldo > 0 ? `<h2 id="koptekst"></h2><p id="uurt" style="margin:-6px 0 10px"></p><div class="row"><input type="range" id="tok" min="1" max="${maxTok()}" value="${kies = Math.min(kies, maxTok())}" aria-label="Aantal minuten growth">${btn('start', '', 0, 1)}</div>`
        : magSpelen() ? `<h2>Je growth is op</h2><p>1 uur taken geeft 15 min growth.</p>`
        : `<h2>Log eerst in</h2><p>Je begint met 60 min growth.</p><div class="acts" style="margin-top:10px">${btn('inst', 'Inloggen', 0, 1)}</div>`);
      if (!window.TAKEN) h += `<div class="klein"><span>Taken gedaan</span>${[15, 30, 60].map(m => btn('taak-' + m, `+${m}`)).join('')}<span>min</span></div>`; }
    else if (kaart === 'post') h = postPaneel();
    else if (kaart === 'vrienden') h = vriendenPaneel();
    else if (kaart === 'cadeau' && cadeau) h = cadeauPaneel();
    else if (kaart === 'bank') h = bankPaneel();
    else if (kaart === 'over') h = sluit + `<h2>Tuin overzetten?</h2><p>Deze komt in de plaats van de tuin die hier nu staat.</p><div class="acts" style="margin-top:10px">${btn('over', 'Overzetten', 0, 1)}</div>`;
    else if (kaart === 'kiestuin' && wolkKeuze) h = `<h2>Welke tuin wil je houden?</h2><p>Op dit e-mailadres staat al een tuin.</p><div class="lijst" style="margin-top:10px">${btn('tuin-wolk', 'Van je e-mail<b>' + tuinTekst(wolkKeuze.d) + '</b>')}${btn('tuin-hier', 'Van dit apparaat<b>' + tuinTekst(st) + '</b>')}</div>`;
    else if (kaart === 'instel') { h = sluit + `<h2>Instellingen</h2>`;
      const wie = window.TAKEN && TAKEN.wie(); if (window.TAKEN) h += wie ? `<div class="klein"><span>Taken van ${esc(wie)}</span>${btn('uitlog', 'Uitloggen')}</div>${wolkAan() ? '<p>Je tuin wordt bewaard op dit e-mailadres.</p>' : ''}` : `<p>Log in en begin met 60 min growth. Vanaf dan tellen je taken mee.</p><form id="login" class="row" style="margin-top:10px"><input id="mail" type="email" autocomplete="email" required placeholder="E-mail van Spiritual Pressure" aria-label="E-mail van Spiritual Pressure"><button class="go" id="inlog">Log in</button></form><p id="loginfout" role="alert"></p>`;
      h += `<h3>Standaard leeftijd van je planten</h3><div class="row"><input type="range" id="stdoud" min="0.5" max="${P.OUD}" step="0.05" value="${st.std || 1}" style="--v:${oudPct(st.std || 1)}%" aria-label="Standaard leeftijd van je planten"></div><div class="schaal"><span>Klein</span><span style="left:${oudPct(1)}%">Aanbevolen</span><span>Oud</span></div><p style="font-size:14px;margin-top:6px">Geldt voor alle planten, behalve waar je zelf een leeftijd hebt gekozen.</p><button id="bank" class="vul">Bankafschrift</button>${vriendAan() ? '<button id="vriendenlijst" class="vul">Vrienden</button>' : ''}`;
      h += `<div class="klein"><button id="reset">Opnieuw beginnen</button></div>`; }
    /* heb je een pot of glas gekozen, dan zit het kruisje altijd in de kaart zelf; kaarten met een knop Terug hebben het niet nodig */
    { const x = sel != null && !moving && !/id="(terug|infoterug|kijkuit|snijuit|klaarknip)"/.test(h); if (x) h = sluit.replace('id="stop"', 'id="sluit"') + h; e.classList.toggle('metkruis', x); }
    const typ = $('bijnaam') ? $('bijnaam').value : null, aan = $('aan') ? $('aan').value : null, bs = e.querySelector('.balk'), ks = e.querySelector('.stekken'), kx = ks ? ks.scrollLeft : 0, sx = bs ? bs.scrollLeft : 0; e.hidden = !h; { const w = sel == null && !inricht && (kaart === 'shop' || (kaart === 'info' && infoVan === 'shop')); e.classList.toggle('dekt', w); e.classList.toggle('cadeau', kaart === 'cadeau' && !inricht && sel == null); e.classList.toggle('info', w && kaart === 'info'); document.body.classList.toggle('winkelen', w); } { const z = metZij(); e.classList.toggle('zijkant', z); e.classList.toggle('links', z && invKant < 0); e.style.width = z ? invB() + 'px' : ''; document.body.classList.toggle('inv-open', z); } const iv = e.querySelector('.inv'), iy = iv ? iv.scrollTop : 0; e.innerHTML = h; if (iy && e.querySelector('.inv')) e.querySelector('.inv').scrollTop = iy; if (kaart === 'shop' && e.querySelector('.reel')) naarKaart(nuVoor()); { const v = e.querySelector('.inv'), a = v && v.querySelector('[aria-pressed=true]'); if (a && hand !== handZicht) requestAnimationFrame(() => { const v = document.querySelector('.inv'), a = v && v.querySelector('[aria-pressed=true]'); if (a) a.scrollIntoView({ block: 'nearest' }); }); handZicht = inricht ? hand : null; } if (typ !== null && $('bijnaam')) $('bijnaam').value = typ; if (aan !== null && $('aan')) $('aan').value = aan; if (kx && e.querySelector('.stekken')) e.querySelector('.stekken').scrollLeft = kx; if (sx && e.querySelector('.balk')) e.querySelector('.balk').scrollLeft = sx; if (nieuwe && !rustig.matches && h) { e.classList.remove('op'); void e.offsetWidth; e.classList.add('op'); } if (f && $(f) && e.contains($(f))) $(f).focus({ preventScroll: true }); }
  if (p && kaart === 'leeftijd') limieten(p);
  if ($('koper')) zet('koper', `Te koop voor ${geld(p.m)}, nog ongeveer ${Math.max(1, Math.ceil((p.v - now()) / 60000))} min`);
  if (p && !p.v && !moving && !kijk && !snij && $('knip')) { const lw = p.k.filter(k => !vast(k)); if (lw.length) zet('wortelt', `Wortelt in de aarde: ${lw.map(k => Math.floor(k.w * 100) + '%').join(', ')}`); if ($('oudt')) zet('oudt', 'Leeftijd'); if ($('blad')) zet('blad', bladTekst(p)); zet('uitpott', 'Eruit'); zet('radart', 'Radar'); const o = SOORTEN[p.s]; zet('knipt', 'Stekken'); { const n = knipbaar(p); $('knip').disabled = !n; zet('knipn', n || ''); $('knipn').hidden = !n; $('knip').setAttribute('aria-label', n ? `Stekken, je kunt er ${n} maken` : 'Stekken'); } zet('erbijt', `Erbij ${p.k.length}/${o.max}`); zet('sellt', 'Verkoop'); zet('waardp', geld(waarde(p))); $('sell').setAttribute('aria-label', 'Verkoop ' + geld(waarde(p))); }
  if (p && kaart !== 'leeftijd') p.k.forEach((x, i) => { if ($('g' + i)) $('g' + i).style.width = (p.s === 'loco' ? ((x.n === undefined ? 1.4 + x.g * 8 : x.n) + .8) % 1 : Math.min(1, x.g / grensK(p, x))) * 100 + '%'; });
  if (sel != null && !moving && st.pots[sel].glas && $('w0')) { const g = st.pots[sel].glas, o = SOORTEN[g.s]; g.k.forEach((k, i) => { if ($('g' + i)) $('g' + i).style.width = k.w * 100 + '%'; zet('w' + i, Math.floor(k.w * 100 + 1e-6) + '%'); }); }
  if ($('klok')) zet('klok', klok(st.run));
  if ($('koptekst')) { zet('koptekst', `${min(st.saldo)} growth`); zet('start', `Start ${min(tijdVan(kies))}`); const t = $('tok'); t.style.setProperty('--v', (t.max > 1 ? (kies - 1) / (t.max - 1) * 94 + 3 : 97) + '%'); }
}
function toast(t, u, zeg) { if (bezoek && !zeg) return; undo = u || null; $('toastt').textContent = t; $('undo').hidden = !u; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; undo = null; }, 5000); }
/* wat al je planten en stekken samen waard zijn: in potten, in glazen, in je inventory en wat te koop staat */
const totaal = () => { let m = 0; for (const q of st.pots) if (q.p) m += q.p.v ? q.p.m : waarde(q.p); else if (q.glas) for (const k of q.glas.k) if (!k.d) m += stekWaarde({ ...k, s: q.glas.s }); for (const v of st.inv.vol) m += waarde(v.p); for (const k of st.los) if (!k.d) m += stekWaarde(k); for (const k of st.markt || []) m += k.m; return m; };
function draw(force) {
  zet('geldt', geld(st.geld)); $('money').setAttribute('aria-label', `Je hebt ${geld(st.geld)}, bankafschrift openen`); $('money').classList.toggle('lang', geld(st.geld).length > 7); { const w = totaal(); $('waard').hidden = !w; zet('waardt', geld(w)); { const u = Math.round(perUur() / 10) * 10; $('uur').hidden = !u; zet('uur', `+${geld(u)}/uur`); $('uur').title = 'Zoveel meer worden je planten waard per uur growth'; zet('uurt', u ? `Je planten worden nu ${geld(u)} per uur growth meer waard` : 'Er groeit nu niks dat meer waard wordt'); } $('waard').setAttribute('aria-label', 'Je planten zijn ' + geld(w) + ' waard'); } $('time').classList.toggle('on', st.run > 0); zet('timet', st.run > 0 ? klok(st.run) : min(st.saldo)); $('time').setAttribute('aria-label', st.run > 0 ? 'Planten groeien, timer openen' : 'Growth over: ' + min(st.saldo));
  $('vul').setAttribute('y', 22 - 20 * st.nat); $('water').classList.toggle('dorst', st.nat < .15); $('water').setAttribute('aria-label', `Alles water geven, nog ${Math.round(st.nat * 100)}%`);
  { const n = st.los.filter(k => !k.d).length; $('stekkent').hidden = !n; zet('stekkent', `${n}`); $('stekken').setAttribute('aria-label', n ? `Inventory, ${n} ${n > 1 ? 'stekken' : 'stek'}` : 'Inventory'); document.body.classList.toggle('plant', sel != null && !moving); } { const l = postIn(), v = vraagIn(), n = l.length + v.length, g = l.find(r => r.soort === 'gift'); $('post').hidden = !n || inricht || sel != null || !!kaart || moving || !!bezoek; zet('postt', n > 1 ? `${n} berichten voor jou` : g ? `Cadeau van ${naamVan(g.van)}` : l.length ? `${naamVan(l[0].van)} wil ruilen` : v.length ? `${naamVan(v[0].wie)} wil op bezoek` : ''); $('vriend').hidden = !vriendAan(); } panel(force); balken(); }
function acted() { if (bezoek) { draw(true); kader(); return; }
  if (!st.pots.some(q => q.p || q.glas) && !st.los.length && !st.inv.vol.length && !(st.markt || []).length && !Object.values(st.jong).some(Boolean) && st.geld < Math.min(...Object.values(SOORTEN).map(o => o.koop))) { st.los.push({ ...nieuw(STEK_START), s: 'pothos', w: 1 }); toast('Je krijgt een stekje van de buren'); }
  if (R && !sleep && !til) planksVrij(); st.a = now(); draw(true); kader(); vuil = true; save(); }

/* ===== Knoppen ===== */
const nieuw = g => ({ id: st.n++, g, b: 0 });
/* wat je koopt: een stek van één node zonder wortels. Alocasia: een knolletje. Zamioculcas: een bladstek met 2 tot 4 blaadjes (lb).
   Pilea: een uitloper met wortels en calathea: een heel klein plantje (klaar = zo groot is hij, met wortels) */
const koopStek = s => { const o = SOORTEN[s], id = st.n++; st.los.push({ id, s, w: o.klaar ? 1 : 0, ...(o.klaar ? { g: o.klaar } : o.knol ? { g: STEK_START, kn: 1 } : s === 'zamio' || s === 'zenzi' ? { g: .01, lb: 2 + id % 3 } : s === 'orbea' ? { g: .01 } : eenNode(s, id)) }); };
/* knip één node met een volgroeid blad uit een grote plant, net als een echte stek */
const eenNode = (s, id) => { const t = { id, g: P.HOY[s] ? 1.3 : .9 }, m = P.HOY[s] ? 3 : Math.max(1, Math.floor(P.nodes(s, t) * .55)), a = { ...t, ...P.knip(s, t, m, 1).stek }; return { ...a, ...P.knip(s, a, a.f, 1).rest, id }; };
/* stekken in je hand: de inventory gaat open met dit stapeltje gekozen */
const inInv = n => toast(n > 1 ? `${n} stekken liggen in je inventory` : 'Je stek ligt in je inventory');
const naarHand = k => { richtIn('los.' + k.id); };
/* welke stekken gaan erin als je de hele pot of het hele glas vult? */
const vulbaar = (s, q) => { const o = SOORTEN[s], bk = q.t === 'bak', vrij = (q.t ? (bk ? o.bak : o.glas) || 0 : o.max) - (q.glas || q.p || { k: [] }).k.length; return st.los.filter(k => k.s === s && !k.d && !k.heel && (q.t ? k.w < 1 && !!k.kn === bk : k.w >= 1 || (o.grond && !k.kn && !q.p))).sort((a, b) => (b.w >= 1) - (a.w >= 1)).slice(0, Math.max(0, q.t ? vrij : Math.min(vrij, nogRuimte(s)))); };
const vulKnop = (s, q, naam) => { const n = vulbaar(s, q).length, wat = q.t === 'bak' && SOORTEN[s].knol ? 'knol' : 'stek'; return n > (q.glas ? 0 : 1) ? `<button id="vul-${s}" class="go vul">${q.glas ? `Nog ${n} ${n > 1 ? (wat === 'knol' ? 'knollen' : 'stekken') : wat} erbij` : `${q.t ? (q.t === 'bak' ? 'Bakje' : 'Glas') : 'Hele pot'} vullen: ${n} ×${naam ? ' ' + SOORTEN[s].naam : ' stek'}`}</button>` : ''; };
/* ===== Geven en ruilen (alleen op de website, als je bent ingelogd) =====
   st.weg = wat uit je inventory is maar misschien nog niet is aangekomen in de database; elk pakje heeft een vast nummer, dus nog eens sturen kan geen kwaad.
   st.gehad = pakjes die al verwerkt zijn, zodat je er nooit iets dubbel van krijgt. Er wordt pas gestuurd of afgevinkt als je tuin zelf bewaard is. */
let post = [], ruilWil = '', ruilMet = 0, geefFout = '', postBezig = false, postWeer = false; const VRIENDEN = 'vensterbank-vrienden';
const postAan = () => wolkAan() && !!WOLK.post, postIn = () => postAan() ? post.filter(r => !r.mij && r.status === 'open' && !(st.weg || []).some(w => w.id === r.id)) : [], postUit = () => postAan() ? post.filter(r => r.mij && r.status === 'open') : [];
const vrienden = () => { try { return JSON.parse(localStorage.getItem(VRIENDEN)) || []; } catch (e) { return []; } }, onthoud = m => { try { localStorage.setItem(VRIENDEN, JSON.stringify([m, ...vrienden().filter(x => x !== m)].slice(0, 4))); } catch (e) {} };
const nummer = () => ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
/* wat van iemand anders komt vertrouwen we niet: alleen bekende soorten en gewone getallen, en de plant moet getekend kunnen worden */
const getallen = (x, z) => typeof x === 'number' ? (Number.isFinite(x) ? Math.max(-(z ? 1e12 : 400), Math.min(z ? 1e12 : 400, x)) : 0) : Array.isArray(x) ? x.slice(0, 60).map(y => getallen(y, z)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => /^\w{1,12}$/.test(k)).slice(0, 40).map(([k, y]) => [k, k === 'bl' ? (Array.isArray(y) ? y.slice(0, 400).map(v => Math.max(0, Math.min(100, Math.round(+v) || 0))) : 0) : getallen(y, k === 'z')])) : x === true;
const schoneStek = (x, id) => { if (!x || typeof x !== 'object' || !Object.hasOwn(SOORTEN, x.s)) return null; const tus = (a, b, c, d) => Number.isFinite(a) ? Math.max(b, Math.min(c, a)) : d, basis = { id, s: x.s, g: tus(x.g, .001, P.OUD, STEK_START), w: tus(x.w, 0, 1, 0), ...(x.heel === 1 ? { heel: 1, w: 1 } : x.kn && SOORTEN[x.s].bak ? { kn: 1 } : {}) }, zaad = Number.isFinite(x.z) && x.z ? x.z : Number.isFinite(x.id) ? x.id : id;
  const k = { ...basis, ...(JSON.stringify(x).length < 4000 ? vorm(getallen(x)) : {}), z: Math.round(tus(zaad, 1, 1e12, id)) }; try { P.nodes(k.s, k); P.weg(P.plant(k.s, [k])); return k; } catch (e) { return { ...basis, z: k.z }; } };
const pakStek = {}, pakFoto = (r, l) => l.slice(0, 4).map((x, i) => { const n = r.id + i, k = pakStek[n] = pakStek[n] || schoneStek(x, parseInt(r.id.slice(0, 8), 16) + i); return k ? `<span class="pakje" style="--z:${zeldKleur(k.s)}">${stekFoto(k)}</span>` : ''; }).join('') + (l.length > 4 ? `<b>+${l.length - 4}</b>` : '');
const watIn = l => { const n = {}; for (const x of l) if (Object.hasOwn(SOORTEN, x.s)) n[x.s] = (n[x.s] || 0) + 1; return Object.entries(n).map(([s, a]) => `${a > 1 ? a + ' × ' : ''}${SOORTEN[s].naam}`).join(', '); };
function geefPaneel() { const g = uitgekozen(), x = g[0], r = kaart === 'ruil', zelfde = g.every(y => y.s === (x || {}).s); if (!x) { kaart = null; return ''; }
  return `<form id="geefform"><div class="row"><h2>${r ? 'Ruilen' : 'Geven'}: ${g.length > 1 ? g.length + (zelfde ? ' × ' + SOORTEN[x.s].naam : ' planten en stekken') : x.naam}</h2>${btn('terug', 'Terug').replace('<button', '<button type="button"')}</div>${r ? `<h3>Wat wil je terug?</h3><div class="balk wil">${soorten.filter(([s]) => !zelfde || s !== x.s).map(([s, o]) => `<button type="button" id="wil-${s}" class="zs" style="--z:${zeldKleur(s)}" aria-pressed="${ruilWil === s}" aria-label="${o.naam}">${plaat(s, 'jong')}</button>`).join('')}</div><p class="wilnaam">${ruilWil ? `1 stek ${SOORTEN[ruilWil].naam}` : 'Kies een plant'}</p>` : ''}<div class="row geefrij"><input id="aan" type="email" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send" required maxlength="120" placeholder="E-mail van je vriend" aria-label="E-mail van je vriend"><button class="go" ${r && !ruilWil ? 'disabled' : ''}>${r ? 'Voorstellen' : 'Geven'}</button></div>${vrienden().length ? `<div class="klein">${vrienden().map((m, i) => `<button type="button" id="vriend-${i}">${esc(m)}</button>`).join('')}</div>` : ''}<p id="geeffout" role="alert">${esc(geefFout)}</p></form>`; }
/* hele planten staan achteraan, zodat je er niet per ongeluk een weggeeft */
const ruilbaar = s => st.los.filter(k => k.s === s && !k.d).sort((a, b) => (a.heel || 0) - (b.heel || 0));
function postPaneel() { const kort = r => r.id.slice(0, 8), iN = postIn(), uit = postUit(), vr = vraagBlok(); return sluit + (vr ? '<h2>Iemand wil op bezoek</h2>' + vr : '') + (iN.length || uit.length || vr ? '' : '<h2>Post</h2><p>Er is niets onderweg.</p>') + (iN.length ? '<h2>Voor jou</h2>' : '') + iN.map(r => { const m = r.soort === 'ruil' && Object.hasOwn(SOORTEN, r.wil) ? ruilbaar(r.wil) : [], gekozen = m.find(k => k.id === ruilMet) || m[0];
    return `<div class="pak"><div class="row"><div class="fotos">${pakFoto(r, r.data)}</div><p><b>${watIn(r.data)}</b>${r.soort === 'gift' ? 'Cadeau van' : 'Ruilen met'} ${esc(r.van)}</p></div>${r.soort === 'ruil' ? `<p class="wilnaam">${m.length ? 'Jij geeft' : 'Jij hebt geen stek'}: ${SOORTEN[r.wil] ? SOORTEN[r.wil].naam : ''}</p>${m.length ? `<div class="balk los">${m.map(k => `<button id="met-${k.id}" aria-pressed="${k === gekozen}" aria-label="Deze stek geven">${stekFoto(k)}</button>`).join('')}</div>` : ''}` : ''}<div class="acts">${btn('weiger-' + kort(r), 'Nee, bedankt')}${r.soort === 'gift' ? btn('neem-' + kort(r), 'Aannemen', 0, 1) : btn('doeruil-' + kort(r), 'Ruilen', !m.length, 1)}</div></div>`; }).join('')
  + (uit.length ? '<h3>Onderweg</h3>' : '') + uit.map(r => `<div class="pak"><div class="row"><div class="fotos">${pakFoto(r, r.data)}</div><p><b>${watIn(r.data)}</b>${r.soort === 'ruil' && SOORTEN[r.wil] ? `Voor ${SOORTEN[r.wil].naam}, ` : 'Naar '}${esc(r.naar)}</p>${btn('trekin-' + kort(r), 'Terughalen')}</div></div>`).join(''); }
/* pakjes in je inventory leggen, één keer */
const krijg = (r, l) => { for (const x of l) { const k = schoneStek(x, st.n++); if (k) st.los.push(k); } };
const gelijk = () => { const l = wolkLaatst(); return !wolkKeuze && !!st.welkom && !!l && l.id === TAKEN.nr() && l.a === st.a; };
async function postRonde() { if (bezoek) return; if (postBezig) { postWeer = true; return; } if (!postAan() || document.hidden) return; postBezig = true; postWeer = false; const nr = TAKEN.nr(), mail = TAKEN.wie(), nog = () => TAKEN.nr() === nr && gelijk();
  try { for (let beurt = 0; beurt < 4; beurt++) { if (!gelijk()) { clearTimeout(wolkT); await wolkSync(); } if (!nog()) break; let anders = false;
      for (const w of [...(st.weg || [])]) { const u = w.t === 'ruil' ? await WOLK.post('ruil', nr, { p_mail: mail, p_id: w.id, p_terug: w.k }) : await WOLK.post('stuur', nr, { p_id: w.id, p_soort: w.t === 'bod' ? 'ruil' : 'gift', p_van: mail, p_naar: w.naar, p_data: w.k, p_wil: w.wil || null }); if (TAKEN.nr() !== nr) return; const i = (st.weg || []).findIndex(x => x.id === w.id && x.t === w.t); if (i < 0) continue; advance(); st.weg.splice(i, 1); anders = true;
        if (u !== 'ok') { st.los.push(...w.k); toast(u === 'vol' ? 'Er staat al te veel post klaar. Je stek is terug' : w.t === 'ruil' ? 'Deze ruil is al weg. Je stek is terug' : 'Dat lukte niet. Je stek is terug'); } }
      if (anders) { acted(); continue; }
      const l = await WOLK.post('lijst', nr, { p_mail: mail }); if (!nog()) continue; post = Array.isArray(l) ? l.filter(r => r && typeof r.id === 'string' && Array.isArray(r.data)) : [];
      for (const r of post.filter(r => r.status !== 'open')) { const gehad = st.gehad = st.gehad || []; if (gehad.includes(r.id)) { await WOLK.post('klaar', nr, { p_id: r.id }); if (TAKEN.nr() !== nr) return; post = post.filter(x => x !== r); continue; }
        advance(); const wie = r.mij ? r.naar : r.van; if (r.status === 'terug') { krijg(r, r.data); toast('Je stek is terug in je inventory'); } else if (r.status === 'geruild') { krijg(r, r.mij ? r.terug || [] : r.data); toast(`Geruild met ${wie}`); } else if (!r.mij) { krijg(r, r.data); toast('Je cadeau ligt in je inventory'); } else toast(`${wie} heeft je cadeau aangenomen`);
        gehad.push(r.id); st.gehad = gehad.slice(-150); anders = true; }
      if (anders) { acted(); continue; } break; } } catch (e) { if (e.status === 404 && window.WOLK) WOLK.post = null; } finally { postBezig = false; if (st) draw(); if (postWeer) setTimeout(postRonde); } }
/* ===== Vrienden: bij elkaar door het raam kijken (alleen op de website, als je bent ingelogd) =====
   De een vraagt, de ander zegt ja, daarna mogen ze allebei kijken. De database geeft alleen wat je door het raam ziet (database/vrienden.sql).
   Tijdens een bezoek staat de tuin van je vriend in st en wacht je eigen tuin in bezoek.st. Niks wordt dan bewaard en je kunt niks veranderen.
   Om de paar seconden halen we op wat er veranderd is. Wat daar groeit rekent het spel hier zelf uit, want de timer staat erbij */
let vriendL = [], vriendFout = '', vriendBezig = false, naarBezig = false, kijkers = new Set(); const KIJK = 4000, vriendAan = () => wolkAan() && !!WOLK.vriend, naamVan = m => String(m || '').split('@')[0].slice(0, 30), vraagIn = () => vriendAan() ? vriendL.filter(v => !v.mij && v.status === 'open') : [];
async function vriendRonde() { if (vriendBezig || !vriendAan() || document.hidden) return; vriendBezig = true; const nr = TAKEN.nr(); try { const l = await WOLK.vriend('lijst', nr, { p_mail: TAKEN.wie() }); if (TAKEN.nr() !== nr) return; vriendL = Array.isArray(l) ? l.filter(v => v && typeof v.id === 'string') : [];
    for (const v of vriendL) if (v.kijkt && !kijkers.has(v.id)) toast(`${naamVan(v.wie)} kijkt nu door je raam`, null, 1); kijkers = new Set(vriendL.filter(v => v.kijkt).map(v => v.id)); } catch (e) { if (e.status === 404 && window.WOLK) WOLK.vriend = null; } finally { vriendBezig = false; if (st) draw(); } }
setInterval(() => { if (st) vriendRonde(); }, 20000);
async function vriendDoe(wat, id, klaar) { const v = vriendL.find(v => v.id.startsWith(id)); if (!v) return; try { const u = await WOLK.vriend(wat, TAKEN.nr(), { p_mail: TAKEN.wie(), p_id: v.id }); toast(u === 'ok' ? klaar(naamVan(v.wie)) : 'Deze vraag is al weg'); } catch (e) { toast('Geen verbinding. Probeer het zo nog eens'); } await vriendRonde(); draw(true); }
async function vriendVraag(mail) { mail = mail.trim().toLowerCase(); vriendFout = ''; if (!/^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$/.test(mail)) vriendFout = 'Dit e-mailadres klopt niet'; else if (mail === TAKEN.wie().trim().toLowerCase()) vriendFout = 'Dit is je eigen e-mailadres'; if (vriendFout) return draw(true);
  try { const u = await WOLK.vriend('vraag', TAKEN.nr(), { p_mail: TAKEN.wie(), p_id: nummer(), p_naar: mail }); if (u === 'ok' || u === 'ja') { onthoud(mail); if ($('vriendmail')) $('vriendmail').value = ''; toast(u === 'ja' ? `Jullie zijn nu vrienden, je kunt meteen kijken` : `Gevraagd aan ${naamVan(mail)}`); } else vriendFout = u === 'al' ? 'Dit heb je al gevraagd, of jullie zijn al vrienden' : u === 'vol' ? 'Er staan al te veel vragen open' : 'Dat lukte niet'; } catch (e) { vriendFout = 'Geen verbinding. Probeer het zo nog eens'; } await vriendRonde(); draw(true); }
const vraagBlok = () => vraagIn().map(v => `<div class="pak"><p><b>${esc(v.wie)}</b>wil door je raam kijken. Zeg je ja, dan kun jij ook bij ${esc(naamVan(v.wie))} kijken.</p><div class="acts">${btn('vriendnee-' + v.id.slice(0, 8), 'Nee, liever niet')}${btn('vriendja-' + v.id.slice(0, 8), 'Ja, leuk', 0, 1)}</div></div>`).join('');
function vriendenPaneel() { const l = vriendL.filter(v => v.status === 'ja').sort((a, b) => b.hier - a.hier), w = vriendL.filter(v => v.mij && v.status === 'open'), kort = v => v.id.slice(0, 8);
  return sluit + `<h2>Vrienden</h2>${vraagBlok()}${l.map(v => `<div class="pak vriend"><i class="stipje${v.hier ? ' aan' : ''}"></i><p><b>${esc(naamVan(v.wie))}</b>${v.kijkt ? 'Kijkt nu bij jou' : v.hier ? 'Is nu in het spel' : esc(v.wie)}</p>${btn('vriendweg-' + kort(v), 'Stop')}${btn('naarvriend-' + kort(v), 'Kijken', 0, 1)}</div>`).join('')}${w.map(v => `<div class="pak vriend"><p><b>${esc(naamVan(v.wie))}</b>Heeft nog niet geantwoord</p>${btn('vriendweg-' + kort(v), 'Intrekken')}</div>`).join('')}<h3>${l.length || w.length ? 'Nog iemand vragen' : 'Kijk door het raam van een vriend'}</h3><form id="vriendform" class="row"><input id="vriendmail" type="email" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send" required maxlength="120" placeholder="E-mail van je vriend" aria-label="E-mail van je vriend"><button class="go">Vraag</button></form><p id="geeffout" role="alert">${esc(vriendFout)}</p><p class="klein">Zegt je vriend ja, dan zien jullie elkaars raam live. Je geld en inventory ziet niemand, en een ander kan niks aanraken.</p>`; }
/* wat van een vriend komt vertrouwen we niet: alleen bekende soorten en gewone getallen, en elke plant moet getekend kunnen worden */
const kaal = (x, groot) => typeof x === 'number' ? (Number.isFinite(x) ? Math.max(groot ? -1e12 : -400, Math.min(groot ? 1e12 : 400, x)) : 0) : Array.isArray(x) ? x.slice(0, 400).map(y => kaal(y, groot)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => /^\w{1,12}$/.test(k)).slice(0, 40).map(([k, y]) => [k, kaal(y, /^(z|id|mo|ui|bd)$/.test(k))])) : x === true;
function vanVriend(d) { if (!d || typeof d !== 'object' || !Array.isArray(d.pots)) return null; const tus = (x, a, b, c) => Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : c, heel = (x, a, b, c) => Math.round(tus(x, a, b, c)), lijst = (s, k, max) => (Array.isArray(k) ? k : []).slice(0, max).filter(x => x && typeof x === 'object').map(x => { const y = kaal(x); y.g = tus(y.g, .001, 3, .1); if (y.bd !== undefined) y.bd = tus(y.bd, 0, 1e9, 0); if (y.rt !== undefined) y.rt = tus(y.rt, 0, 300, 0); if (y.bl && !Array.isArray(y.bl)) delete y.bl; if (Array.isArray(y.bl)) y.bl = y.bl.map(v => heel(v, 1, 100, 10)); if (Array.isArray(y.c)) y.c = y.c.slice(0, 12); else delete y.c; if (y.cut && !Array.isArray(y.cut)) delete y.cut; if (y.weg && !Array.isArray(y.weg)) delete y.weg; try { P.nodes(s, y); return y; } catch (e) { return { id: y.id || 1, g: y.g, b: 0 }; } });
  const pots = d.pots.slice(0, 90).map(q => { if (!q || typeof q !== 'object') return null; const p = q.p && Object.hasOwn(SOORTEN, q.p.s) ? { s: q.p.s, k: lijst(q.p.s, q.p.k, 12), ...(typeof q.p.nm === 'string' ? { nm: q.p.nm.slice(0, 20) } : {}), ...(q.p.oud ? { oud: tus(q.p.oud, .5, P.OUD, 1) } : {}), ...(Number.isFinite(q.p.v) ? { v: q.p.v, m: heel(q.p.m, 0, 1e8, 0) } : {}) } : null, g = q.glas && Object.hasOwn(SOORTEN, q.glas.s) ? { s: q.glas.s, k: lijst(q.glas.s, q.glas.k, 6).map(k => ({ ...k, w: tus(k.w, 0, 1, 0) })) } : null, o = q.o && Number.isFinite(q.o.x) ? { o: { r: heel(q.o.r, 0, 60, 1), x: tus(q.o.x, -2000, 2000, 0) } } : {}, t = ['glas', 'bak'].includes(q.t) ? { t: q.t } : {};
    return { c: heel(q.c, 0, 99, 0), r: heel(q.r, 0, 60, 1), x: tus(q.x, -2000, 2000, 0), p: !t.t && p && p.k.length ? p : null, ...t, ...(t.t && g && g.k.length ? { glas: g } : {}), ...o }; }).filter(Boolean), planken = h => (Array.isArray(h) ? h : []).slice(0, 60).map(x => tus(x, 0, 5000, 0));
  return lees({ v: 3, geld: 0, a: 1, welkom: 1, saldo: 0, seen: 0, bont: 1, vrij: 1, extra: 0, los: [], jong: {}, open: {}, markt: [], inv: { pot: [], glas: 0, bak: 0, vol: [] }, n: heel(d.n, 100, 1e9, 1e6), l: heel(d.l, 0, MAX_UITBREIDING, 0), r: heel(d.r, 0, MAX_UITBREIDING, 0), nat: tus(d.nat, 0, 1, 1), run: tus(d.run, 0, 1e6, 0), t: tus(d.t, now() - 3e9, now(), now()), h: planken(d.h), ...(d.sm ? { sm: 1 } : {}), ...(d.raam ? { raam: tus(d.raam, 56, RAAM_MAX, 97) } : {}), ...(d.std ? { std: tus(d.std, .5, P.OUD, 1) } : {}), ...(d.o && Array.isArray(d.o.h) ? { o: { h: planken(d.o.h), raam: tus(d.o.raam, 0, RAAM_MAX, 0) } } : {}), pots }); }
async function naarVriend(id) { const v = vriendL.find(v => v.id.startsWith(id) && v.status === 'ja'); if (!v || bezoek || naarBezig) return; naarBezig = true; toast(`Even aankloppen bij ${naamVan(v.wie)}...`);
  /* eerst alles van je eigen tuin afmaken en bewaren, dan pas wisselen */
  try { save(); clearTimeout(wolkT); await wolkSync(); const r = await WOLK.vriend('kijk', TAKEN.nr(), { p_id: v.id, p_a: 0 }); for (let i = 0; i < 100 && (postBezig || ophalen); i++) await new Promise(ok => setTimeout(ok, 100)); if (postBezig || ophalen || wolkKeuze || (sleep && sleep.pot) || (trek && trek.aan)) return toast('Probeer het zo nog eens');
    const d = r && vanVriend(r.data); if (!d) { toast(r ? 'Dit raam kan ik nog niet laten zien' : 'Jullie zijn geen vrienden meer'); return vriendRonde(); }
    advance(); save(); clearTimeout(wolkT); $('toast').hidden = true; bezoek = { st, id: v.id, wie: v.wie, a: r.a, hier: !!r.hier, pan, rol }; pan = 0; rol = 1e6; document.body.classList.add('bezoek'); neem(d); Object.assign(view, doel); bezoekBalk(); bezoek.klok = setInterval(kijkRonde, KIJK); }
  catch (e) { toast('Geen verbinding. Probeer het zo nog eens'); } finally { naarBezig = false; } }
function bezoekBalk() { if (!bezoek) return; zet('bijwie', `Raam van ${naamVan(bezoek.wie)}`); zet('bijhier', bezoek.hier ? 'Is nu in het spel' : 'Niet in het spel'); $('bijstip').classList.toggle('aan', bezoek.hier); }
function naarHuis(waarom) { const b = bezoek; if (!b) return; clearInterval(b.klok); bezoek = null; document.body.classList.remove('bezoek'); neem(b.st); pan = b.pan; rol = b.rol; kader(); Object.assign(view, doel); if (waarom) toast(waarom); wolkSync().then(haalTaken); vriendRonde(); }
let kijkBezig = false; async function kijkRonde() { const b = bezoek; if (!b || kijkBezig || document.hidden) return; kijkBezig = true; try { const r = await WOLK.vriend('kijk', TAKEN.nr(), { p_id: b.id, p_a: b.a }); if (bezoek !== b) return; if (!r) return naarHuis(`Je kunt niet meer bij ${naamVan(b.wie)} kijken`); b.hier = !!r.hier; if (r.data && !sleep) { const d = vanVriend(r.data); if (d) { b.a = r.a; ververs(d); } } bezoekBalk(); } catch (e) {} finally { kijkBezig = false; } }
/* De nieuwe stand over de oude heen leggen: wat hetzelfde bleef blijft gewoon staan, een verplaatste pot glijdt naar zijn nieuwe plek */
function ververs(d) { const oud = st, kamer = t => JSON.stringify([t.l, t.r, t.h, t.raam, t.sm]), was = kamer(oud), keus = sel == null ? null : oud.pots[sel], gOud = new Map(oud.pots.map((q, i) => [q, groepen[i]])), ids = q => ((q.p || q.glas || {}).k || []).map(k => k.id); st = d; pasVorm(); recht(); const over = new Set(oud.pots), zoek = f => { const q = [...over].find(f); if (q) over.delete(q); return q; }, paar = new Map();
  for (const n of st.pots) { const i = ids(n); if (i.length) paar.set(n, zoek(q => ids(q).some(x => i.includes(x)))); } for (const n of st.pots) if (!paar.get(n)) paar.set(n, zoek(q => !ids(q).length && (q.t || '') === (n.t || '') && q.c === n.c));
  st.pots = st.pots.map(n => { const q = paar.get(n); if (!q) return n; for (const k of Object.keys(q)) delete q[k]; return Object.assign(q, n); }); for (const q of over) { const g = gOud.get(q); if (g) { P.weg(g.o); scene.remove(g.o); } } groepen = st.pots.map(q => gOud.get(q)); sel = keus && st.pots.includes(keus) ? st.pots.indexOf(keus) : null; if (sel == null && kaart === 'info') kaart = null;
  if (R && was !== kamer(st)) bouwRaam(); if (R) planksVrij(); advance(); glijNaar(); draw(true); kader(); vuil = true; }
/* ===== Een cadeau krijgen: dat komt groot in beeld, zodra je niks anders aan het doen bent ===== */
let cadeau = null; const cadeauGezien = new Set(), DOOSJE = '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M18 52h84v54a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#e8793f"/><path d="M53 52h14v60H53z" fill="#ffe3a3"/><g class="deksel"><path d="M12 36h96a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4z" fill="#f08f58"/><path d="M52 36h16v20H52z" fill="#ffe3a3"/><path d="M60 36C44 36 30 28 32 18s20-6 28 18c8-24 26-28 28-18s-12 18-28 18z" fill="none" stroke="#ffe3a3" stroke-width="7" stroke-linejoin="round"/></g></svg>';
const snippers = () => `<div class="snippers" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i * 0.17 % 1.1).toFixed(2)}s;--k:${['#c8f0a4', '#ffe3a3', '#f08f58', '#74cdf7', '#e4a7d8'][i % 5]}"></i>`).join('')}</div>`;
function cadeauPaneel() { const c = cadeau, wie = esc(naamVan(c.van)); return c.open ? sluit + snippers() + `<div class="uitgepakt">${pakFoto(c, c.data)}</div><h2>${watIn(c.data)}</h2><p>Van ${wie}. Het ligt in je inventory.</p><button id="cadeauklaar" class="go vul">Leuk!</button>` : sluit + `<div class="doosje">${DOOSJE}</div><h2>Je hebt een cadeau!</h2><p>Van <b>${esc(c.van)}</b></p><button id="pakuit" class="go vul">Uitpakken</button><button id="cadeaunee" class="vul">Nee, bedankt</button>`; }
function toonCadeau() { const r = postIn().find(r => r.soort === 'gift' && !cadeauGezien.has(r.id)); if (!r || bezoek || sel != null || kaart || inricht || snij || moving || sleep || trek || til || naarBezig) return; cadeauGezien.add(r.id); cadeau = { id: r.id, van: r.van, data: r.data }; kaart = 'cadeau'; if (navigator.vibrate) try { navigator.vibrate([20, 60, 20]); } catch (_) {} draw(true); kader(); }
setInterval(() => { if (st && !document.hidden) toonCadeau(); }, 1500);
const pakje = id => post.find(r => r.id.startsWith(id) && r.status === 'open');
async function postDoe(wat, id) { const r = pakje(id); if (!r) return; try { const u = await WOLK.post(wat, TAKEN.nr(), { p_mail: TAKEN.wie(), p_id: r.id }); if (u !== 'ok') toast('Dit pakje is al weg'); else if (wat === 'neem' && cadeau && cadeau.id === r.id) cadeau.open = 1; if (u !== 'ok' && kaart === 'cadeau') kaart = null; post = post.filter(x => x !== r); if (!postIn().length && !postUit().length && kaart === 'post') kaart = null; draw(true); } catch (e) { toast('Geen verbinding. Probeer het zo nog eens'); } postRonde(); }
function verstuur(mail) { const g = uitgekozen(), t = kaart === 'ruil' ? 'ruil' : 'gift'; mail = mail.trim().toLowerCase(); if (!g.length || (t === 'ruil' && !ruilWil)) return; if (g.length > 12 || JSON.stringify(g.map(x => x.alle[0])).length > 11000) { geefFout = 'Dit is te veel in één keer. Kies er minder'; return draw(true); } if (!/^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$/.test(mail)) { geefFout = 'Dit e-mailadres klopt niet'; return draw(true); } if (mail === TAKEN.wie().trim().toLowerCase()) { geefFout = 'Dit is je eigen e-mailadres'; return draw(true); }
  advance(); const k = g.map(x => knolletjesAf(pak(x.alle[0].id))); (st.weg = st.weg || []).push({ id: nummer(), t: t === 'ruil' ? 'bod' : 'gift', naar: mail, k, ...(t === 'ruil' ? { wil: ruilWil } : {}) }); onthoud(mail); kaart = null; geefFout = ''; ruilWil = ''; hand = null; keuze.clear(); toast(t === 'ruil' ? 'Je voorstel is onderweg' : `${k.length > 1 ? 'Je stekken zijn' : 'Je stek is'} onderweg`); acted(); postRonde(); }
/* knipt een stuk van de plant en geeft de stek terug */
function knipAf(q, t, m) { const p = q.p, o = SOORTEN[p.s].knip, plaats = P.vakVan(t, p.k.indexOf(t)); if (o.baby && !m) { const k = { id: t.id, s: p.s, g: t.g, ...vorm(t), kl: t.g, nk: plaats, w: o.wortels || SOORTEN[p.s].knol ? 1 : 0 }; haalUit(q, t); return k; }
  const id = st.n++, r = P.knip(p.s, t, m, p.k.length), e = P.eigen(p.s, t), oud = { ...t }; Object.assign(t, r.rest); if (P.HOY[p.s]) P.hoyKnip(p.s, oud, t, m, r.stek); const k = { id, s: p.s, w: 0, ...e, ...JSON.parse(JSON.stringify(r.stek)) }; if (p.s === 'pilea' && k.f) { k.kl = k.g; k.nk = plaats; } if (p.s === 'orbea' && (m || oud.f === undefined)) k.nk = plaats; return k; }
const naKnip = p => { const o = SOORTEN[p.s].knip; if (!knipbaar(p) || (o.baby && !o.stam && !uitlopers(p))) DO.klaarknip(); };
const stukPrijs = (p, t, m) => !m && SOORTEN[p.s].knip.baby ? eenWaarde(p.s, t) : stekWaarde({ id: t.id, s: p.s, ...P.knip(p.s, t, m, p.k.length).stek, w: 1 });
const DO = {
  klaarinv() { inricht = false; hand = null; },
  duim(s) { naarKaart(s, true); return 1; },
  geef() { kaart = 'geef'; geefFout = ''; },
  ruil() { kaart = 'ruil'; geefFout = ''; ruilWil = ''; maakFotos(true); },
  wil(s) { ruilWil = ruilWil === s ? '' : s; },
  vriend(i) { const m = vrienden()[i]; if (m && $('aan')) $('aan').value = m; return 1; },
  bekijkpost() { inricht = false; hand = null; kaart = 'post'; },
  met(id) { ruilMet = +id; },
  neem(id) { postDoe('neem', id); return 1; },
  weiger(id) { postDoe('terug', id); return 1; },
  trekin(id) { postDoe('terug', id); return 1; },
  /* jouw stek gaat eerst uit je inventory; pas als de database de ruil goedkeurt krijg je de andere */
  doeruil(id) { const r = pakje(id); if (!r) return; const m = ruilbaar(r.wil), k = m.find(k => k.id === ruilMet) || m[0]; if (!k) return; pak(k.id); knolletjesAf(k); (st.weg = st.weg || []).push({ id: r.id, t: 'ruil', k: [k] }); ruilMet = 0; if (!postIn().length) kaart = null; setTimeout(postRonde); },
  start() { if (!st.pots.some(groeit)) return toast('Zet eerst een plant neer'); const s = tijdVan(kies); st.saldo = Math.max(0, st.saldo - s); st.run = s; },
  halt() { st.saldo += st.run; st.run = 0; },
  taak(m) { bij(+m); },
  knip() { const p = st.pots[sel].p, o = SOORTEN[p.s].knip; if (!knipbaar(p)) return; kaart = null; if (o.baby && !uitlopers(p) && !(o.stam && p.k.some(k => vast(k) && P.plekken(p.s, k)))) kijk = true; else snij = { keus: null }; },
  hoger() { const q = st.pots[sel]; if (!maakRuimte(q.r, hoogBij(q.p.s, oudVan(q.p)) + .2)) toast('Hoger kan de plank niet'); advance(); },
  snijuit() { snij = null; },
  /* tik op een balkje: die stek kleurt rood. Nog een tik en hij is weer gewoon */
  wijs(id) { if (kaart === 'verkoop' && sel != null && st.pots[sel].p) { verk.has(+id) ? verk.delete(+id) : verk.add(+id); wijs = verk.has(+id) ? +id : [...verk].pop() ?? null; return; } wijs = wijs === +id ? null : +id; if (sel != null && st.pots[sel].glas) stil = st.pots[sel]; },
  /* knip het rode stuk eraf: dat wordt een stek, de rest van de plant groeit vanaf daar verder */
  /* wat je hebt gekozen in één keer in losse stekken: coleus per node, pilea per 8 nodes */
  deel() { const p = st.pots[sel].p, u = snij && snij.keus, t = u && p.k.find(k => k.id === u.id); if (!t) return; const l = P.stukken(p.s, t, u.m, p.k.length), i = p.k.indexOf(t); const eigenK = p.s === 'orbea' && (u.m || t.f === undefined); Object.assign(t, P.knip(p.s, t, u.m, p.k.length).rest); for (const x of l) { const k = { id: st.n++, s: p.s, w: 0, ...JSON.parse(JSON.stringify(x)) }; if (k.f && p.s === 'pilea') { k.kl = k.g; k.nk = P.vakVan(t, i); } if (eigenK) k.nk = P.vakVan(t, i); st.los.push(k); (snij.nieuw = snij.nieuw || []).push(k.id); } pop(sel, `+${l.length} stekken`); snij.keus = null; if (!knipbaar(p)) DO.klaarknip(); },
  snijd() { const p = st.pots[sel].p, u = snij && snij.keus, t = u && p.k.find(k => k.id === u.id); if (!t) return; const k = knipAf(st.pots[sel], t, u.m);
    st.los.push(k); pop(sel, '+1 stek'); snij.keus = null; (snij.nieuw = snij.nieuw || []).push(k.id); naKnip(p); },
  /* een stek verkopen die nog aan de plant zit: die brengt net zoveel op als een stek met wortels */
  verkoopstuk() { const p = st.pots[sel].p, u = snij && snij.keus, t = u && p.k.find(k => k.id === u.id); if (!t) return; const m = stukPrijs(p, t, u.m), k = knipAf(st.pots[sel], t, u.m); naarMarkt(p.s, SOORTEN[p.s].naam + ' stek', m, k); snij.keus = null; toast(`De stek staat te koop voor ${geld(m)}`); naKnip(p); },
  stuk() { kaart = null; snij = { keus: null, koop: 1 }; },
  /* wat je knipte ligt in je inventory, en je blijft gewoon bij je plant */
  klaarknip() { const n = snij ? (snij.nieuw || []).length : 0; snij = null; if (n) inInv(n); },
  pakknol() { const p = st.pots[sel].p; let n = 0; for (const k of p.k) for (const c of (k.c || []).filter(c => c.r >= 1 && !c.o)) { k.c.splice(k.c.indexOf(c), 1); if (p.s === 'loco') k.moe = 1; st.los.push({ id: c.id, s: p.s, g: STEK_START, w: 0, kn: 1 }); n++; } pop(sel, `+${n} knolletjes`); },
  naarknol() { const k = st.los.find(k => k.kn && k.w < 1); kijk = false; if (k) naarHand(k); },
  invvak(v) { invVak = v; hand = null; keuze.clear(); },
  verkoopstek() { const g = uitgekozen(); if (!g.length) return; const l = g.map(x => pak(x.alle[0].id)), m = l.reduce((a, k) => a + stekWaarde(k), 0); for (const k of l) naarMarkt(k.s, k.heel ? k.nm || SOORTEN[k.s].naam : SOORTEN[k.s].naam + ' stek', stekWaarde(k), knolletjesAf(k), k.heel ? 'plant' : 'stek'); hand = null; keuze.clear(); toast(`${l.length > 1 ? l.length + ' dingen staan' : l[0].heel ? 'De plant staat' : 'De stek staat'} te koop voor ${geld(m)}`); },
  terughalen() { const l = st.markt.filter(k => k.k); st.markt = st.markt.filter(k => !k.k); st.los.push(...l.map(k => k.k)); },
  /* je kiest altijd zelf welke, ook als je er maar één hebt */
  erbij(id) { if (!nogRuimte(st.pots[sel].p.s)) { toast(volSoort(st.pots[sel].p.s)); return 1; } const p = st.pots[sel].p, l = losse(p.s, true).filter(k => hoogGenoeg(st.pots[sel], k)), k = id ? l.find(k => k.id === +id) : l[0]; if (!id && l.length) { kaart = 'erbij'; return; } kaart = null; if (!k || p.k.length >= SOORTEN[p.s].max) return; pak(k.id); plantIn(st.pots[sel], p.s, [k]); },
  inglas(id) { const k = pak(id); if (k) st.pots[sel].glas = { s: k.s, k: [inWater(k)] }; },
  water3(id) { const bk = st.pots[sel].t === 'bak', g = st.pots[sel].glas, l = losse(g.s, false).filter(k => !!k.kn === bk), k = id ? l.find(k => k.id === +id) : l[0]; if (!id && l.length) { kaart = 'water3'; return; } kaart = null; if (!k || g.k.length >= SOORTEN[g.s][bk ? 'bak' : 'glas']) return; pak(k.id); g.k.push(inWater(k)); pop(sel, '+1'); },
  /* gewortelde stekken uit het water naar de inventory */
  naarinv() { const q = st.pots[sel], g = q.glas, s = g.s, een = g.k.length > 1 && g.k.find(k => k.id === wijs), l = een ? [een] : g.k.filter(k => k.w >= 1); st.los.push(...l.map(k => ({ ...k, s }))); g.k = g.k.filter(k => !l.includes(k)); wijs = null; if (!g.k.length) { q.glas = null; sel = null; } inInv(l.length); },
  /* heb je een stek gekozen, dan komt alleen die eruit */
  eruit() { const q = st.pots[sel], g = q.glas, een = g.k.length > 1 && g.k.find(k => k.id === wijs), l = een ? [een] : [...g.k]; st.los.push(...l.map(k => ({ ...k, s: g.s }))); g.k = g.k.filter(k => !l.includes(k)); wijs = null; if (!g.k.length) { q.glas = null; sel = null; } inInv(l.length); },
  /* een plant met wortels en al uit de pot: hij gaat naar je inventory */
  uitpot() { const q = st.pots[sel], p = q.p, k = p.k.length > 1 ? p.k.find(k => k.id === wijs) : p.k[0]; if (!k) { kaart = 'uitpot'; return; } if (teKlein(k)) return toast('Deze is nog te klein'); const x = alsLos(p.s, haalUit(q, k)); st.los.push(x); wijs = null; kaart = null; if (!q.p) sel = null; toast('Je plant ligt in je inventory'); },
  /* één plant uit de pot verkopen; de rest blijft staan */
  deze() { const q = st.pots[sel], p = q.p, l = p.k.filter(k => verk.has(k.id)); if (!l.length || l.some(teKlein)) return; if (l.length === p.k.length) return DO.alles(); let m = 0; const naam = heet(p); for (const k of l) { const w = eenWaarde(p.s, k), x = knolletjesAf(alsLos(p.s, haalUit(q, k))); m += w; naarMarkt(p.s, naam, w, x, 'plant'); } verk.clear(); kaart = null; wijs = null; toast(l.length > 1 ? `${l.length} planten staan te koop voor ${geld(m)}` : `De plant staat te koop voor ${geld(m)}`); },
  ruim() { const q = st.pots[sel], x = q.p || q.glas; if (q.p) { for (const k of [...x.k]) if (k.d) haalUit(q, k); } else { x.k = x.k.filter(k => !k.d); if (!x.k.length) q.glas = null; } },
  stop() { moving = false; sel = null; kaart = null; },
  sell() { const p = st.pots[sel].p; if (p.k.length < 2 && !kanStuk(p)) return DO.alles(); verk = new Set(wijs ? [wijs] : []); kaart = 'verkoop'; },
  /* te koop zetten: de plant blijft staan tot er een koper is */
  alles() { const i = sel, p = st.pots[i].p; p.m = waarde(p); p.v = wacht('plant'); kaart = null; },
  nietkoop() { const p = st.pots[sel].p; delete p.v; delete p.m; },
  naar(t) { sel = null; inricht = false; hand = null; kaart = 'shop'; tab = t; },
  tab(t) { tab = t; },
  koop(w) { const c = w === 'pot' ? extraPrijs(st.extra || 0) : w === 'bak' ? BAK_PRIJS : GLAS_PRIJS; if (st.geld < c) return; boek(-c, w === 'pot' ? 'Pot' : w === 'bak' ? 'Laag bakje' : 'Glas'); if (w === 'pot') { st.extra = (st.extra || 0) + 1; st.inv.pot.push(st.n++ % KLEUREN); } else st.inv[w]++; toast(`${w === 'pot' ? 'De pot' : w === 'bak' ? 'Het bakje' : 'Het glas'} ligt in je inventory`); },
  hand(k) { const x = spullen().find(x => x.k === k); if (x && x.alle) { keuze.has(k) ? keuze.delete(k) : keuze.add(k); hand = enige(); return; } if (x && x.plant) { keuze.clear(); hand = hand === k ? null : k; return; } hand = null; toast('Sleep hem naar het raam'); return 1; },
  terug() { kaart = null; },
  bank() { kaart = 'bank'; },
  vriendenlijst() { kaart = 'vrienden'; vriendFout = ''; vriendRonde(); },
  vriendja(id) { vriendDoe('ja', id, n => `Jullie kunnen nu bij elkaar kijken. Zoek ${n} bij Vrienden`); return 1; },
  vriendnee(id) { vriendDoe('weg', id, () => 'Je hebt nee gezegd'); return 1; },
  vriendweg(id) { const b = $('vriendweg-' + id); if (b && now() - sure > 4000 && b.textContent === 'Stop') { sure = now(); b.textContent = 'Zeker?'; return 1; } sure = 0; vriendDoe('weg', id, n => `${n} kan niet meer bij je kijken`); return 1; },
  naarvriend(id) { naarVriend(id); return 1; },
  pakuit() { if (!cadeau) return 1; $('pakuit').disabled = true; postDoe('neem', cadeau.id).then(() => { if ($('pakuit')) $('pakuit').disabled = false; }); return 1; },
  cadeaunee() { const c = cadeau; kaart = null; cadeau = null; if (c) postDoe('terug', c.id); },
  cadeauklaar() { kaart = null; cadeau = null; },
  naam() { kaart = 'naam'; },
  info(s) { if (kaart === 'shop') { keerOm(s); return 1; } infoS = s; infoVan = kaart; kaart = 'info'; },
  infoterug() { kaart = infoVan; },
  inst() { kaart = 'instel'; },
  tuin(w) { const z = wolkKeuze; wolkKeuze = null; kaart = null; if (!z) return; if (w === 'wolk') { wolkNeem(z.id, z.d, z.a); return 1; } try { localStorage.setItem(VORIGE, JSON.stringify(z.d)); } catch (e) {} wolkZet(z.id, z.a); },
  over() { const oud = kopie(), d = nieuweTuin; nieuweTuin = null; if (!d) return; try { localStorage.setItem(VORIGE, JSON.stringify(oud)); } catch (e) {} d.t = now(); d.welkom = 1; if (oud.sp) d.sp = oud.sp; else delete d.sp; neem(d); toast('Je tuin is overgezet', () => neem(oud)); },
  kijkuit() { kijk = false; },
  radar() { kijk = true; kaart = null; },
  sluit() { dicht(); return 1; },
  oud() { kaart = 'leeftijd'; },
  /* in één tik: zoveel stekken als er passen, de stekken met wortels eerst */
  vul(s) { const q = st.pots[sel], l = vulbaar(s, q); if (!l.length) return; kaart = null; for (const k of l) pak(k.id); if (q.t) { q.glas = q.glas || { s, k: [] }; q.glas.k.push(...l.map(inWater)); } else plantIn(q, s, l); },
  plant(id) { const z = st.los.find(k => k.id === +id); if (z && !nogRuimte(z.s)) { toast(volSoort(z.s)); return 1; } const k = pak(id); if (k) plantIn(st.pots[sel], k.s, [k]); },
  jong(s) { if (!st.jong[s]) return; if (!nogRuimte(s)) { toast(volSoort(s)); return 1; } st.jong[s]--; st.pots[sel].p = { s, k: SOORTEN[s].start.map(nieuw) }; },
  slot(s) { const o = SOORTEN[s]; if (st.geld < o.slot || st.open[s]) return; boek(-o.slot, o.naam); st.open[s] = 1; koopStek(s); if (o.knol && !st.inv.bak && !st.pots.some(q => q.t === 'bak')) st.inv.bak++; toast(`Je eerste ${o.naam}-${o.knol ? 'knolletje' : o.klaar ? 'plantje' : 'stek'} ligt in je inventory.`); },
  buy(s) { const o = SOORTEN[s]; if (st.geld < o.koop || (o.slot && !st.open[s]) || (o.eens && eensStand(s) !== 'koop')) return; boek(-o.koop, o.naam); koopStek(s); if (o.eens) { (st.eens = st.eens || {})[s] = { id: st.los[st.los.length - 1].id }; if (!st.inv.bak && !st.pots.some(q => q.t === 'bak')) st.inv.bak++; } toast(o.klaar ? 'Zet je plantje in een pot' : `Zet je ${o.knol ? 'knolletje in een laag bakje' : 'stek in een glas water'}`); },
  breder(z) { const c = uitbreidPrijs(st.l + st.r); if (st.geld < c || st.l + st.r >= MAX_UITBREIDING) return; boek(-c, st.sm ? 'Extra plank' : 'Breder raam');
    if (st.sm) { st.r++; const r = plankErbij(); for (const x of [-16, 16]) st.pots.push({ ...nieuwePot(), r, x }); kaart = null; rol = 1e6; bouwRaam(); return; }
    const nieuwX = z === 'links' ? rand(-1) - KOL / 2 : rand(1) + KOL / 2; z === 'links' ? st.l++ : st.r++; for (const r of [0, 1]) st.pots.push({ ...nieuwePot(), r, x: nieuwX }); pan = z === 'links' ? -1e4 : 1e4; kaart = null; recht(); bouwRaam(); },
};
const naarMarkt = (s, naam, m, k, soort) => { (st.markt = st.markt || []).push({ s, naam, m, t: wacht(soort || 'stek'), ...(k ? { k } : {}) }); };
function bij(min) { st.saldo += min * 60 * TAAK; toast(`+${Math.floor(min * TAAK + .01)} min growth voor ${duur(min * 60)} taken`); kies = Math.min(maxTok(), Math.max(kies, 3)); }
$('panel').addEventListener('click', e => { if (performance.now() < geenKlik) return; const l = e.target.closest('[data-wijs]'); if (l) { DO.wijs(l.dataset.wijs); draw(); return; } const b = e.target.closest('button'); if (!b || !b.id) return; if (b.id.startsWith('wijs-')) { DO.wijs(b.id.slice(5)); draw(); return; }
  if (b.id === 'reset') { if (now() - sure < 4000) { const sp = st.sp; st = fresh(); if (sp) st.sp = sp; sel = null; kaart = null; inricht = false; hand = null; herbouw(); acted(); } else { sure = now(); b.textContent = 'Zeker weten? Tik nog eens'; } return; }
  advance(); const [a, s] = b.id.split('-'); if (bezoek && !['sluit', 'stop', 'info', 'infoterug'].includes(a)) return; if (a === 'inlog') return; if (a === 'uitlog') { TAKEN.uit(); wolkKeuze = null; post = []; return draw(true); } if (DO[a](s) === 1) return; acted(); if (a === 'info') $('panel').scrollTop = 0; if (a === 'naam' && $('bijnaam')) $('bijnaam').select(); });
$('panel').addEventListener('submit', async e => { e.preventDefault(); if (e.target.id === 'geefform') return verstuur($('aan').value); if (e.target.id === 'vriendform') return vriendVraag($('vriendmail').value); if (e.target.id === 'naamform') { const p = sel != null && st.pots[sel].p, n = $('bijnaam').value.replace(/\s+/g, ' ').trim().slice(0, 20); kaart = null; if (p) { if (n && n !== SOORTEN[p.s].naam) p.nm = n; else delete p.nm; } $('bijnaam').blur(); return acted(); } const m = $('mail').value.trim(); $('inlog').disabled = true; $('inlog').textContent = '...'; const f = await TAKEN.in(m); if (f) { if ($('loginfout')) { $('loginfout').textContent = f; $('inlog').disabled = false; $('inlog').textContent = 'Log in'; } } else { await wolkSync(); if (wolkKeuze) { kaart = null; open('kiestuin'); return; } advance(); if (!st.welkom) { st.welkom = 1; st.saldo += START_TIJD; toast('Je begint met 60 min growth'); } kaart = 'tijd'; acted(); kader(); haalTaken(); } });
$('panel').addEventListener('input', e => { if (e.target.id === 'stdoud') { advance(); const g = +e.target.value; Math.abs(g - 1) < .03 ? delete st.std : st.std = g; e.target.style.setProperty('--v', oudPct(g) + '%'); st.a = now(); save(); return; } if (e.target.id === 'oudte' && sel != null && st.pots[sel].p) { advance(); const g = +e.target.value, q = st.pots[sel].p; Math.abs(g - (st.std || 1)) < .03 ? delete q.oud : q.oud = g; e.target.style.setProperty('--v', oudPct(g) + '%'); limieten(q); st.a = now(); save(); return; } if (e.target.id === 'tok') { kies = +e.target.value; panel(); } });
$('undo').addEventListener('click', () => { const u = undo; $('toast').hidden = true; undo = null; if (u) { u(); acted(); } });

/* ===== Opslaan. In Spiritual Pressure zit de tuin in je profiel daar; los staat hij in je Claude-account en deze browser ===== */
let ref = null, synced = false, busy = false, again = false, timer;
const kopie = () => { if (bezoek) return JSON.parse(JSON.stringify(bezoek.st)); const d = JSON.parse(JSON.stringify(st)), u = sleep && sleep.uit; if (u && d.pots.length > sleep.i) { d.pots.splice(sleep.i, 1); for (const [q, r, x] of sleep.begin || []) { const i = st.pots.indexOf(q); if (d.pots[i] && i !== sleep.i) { d.pots[i].r = r; d.pots[i].x = x; } } d.inv = JSON.parse(u); } return d; };
function save() { if (bezoek) return;
  try { localStorage.setItem(KEY, JSON.stringify(kopie())); } catch (e) {} if (synced) { clearTimeout(timer); timer = setTimeout(push, 1200); } if (window.WOLK) { clearTimeout(wolkT); wolkT = setTimeout(wolkSync, 2500); } }
async function push() { if (busy) { again = true; return; } busy = true; try { await ref.set(kopie()); } catch (e) {} busy = false; if (again) { again = false; push(); } }
/* is een plant door een update hoger geworden dan de ruimte onder de plank, dan schuift de plank vanzelf omhoog */
function planksVrij() { for (const r of rijen().sort((a, b) => st.h[a] - st.h[b])) { const h = Math.max(0, ...st.pots.filter(q => q.r === r).map(hoogVan)); if (h > ruimte(r)) maakRuimte(r, h); } }
function herbouw() { groepen.forEach(g => { if (g) { P.weg(g.o); scene.remove(g.o); } }); groepen = []; if (R) bouwRaam(); }
function neem(d) { if (trek && trek.aan) trekLos({ pointerId: trek.id, clientX: 0, clientY: 0 }, true); kijk = false; snij = null; st = d; pasVorm(); inricht = false; hand = null; recht(); sel = null; moving = false; kaart = null; herbouw(); if (R) planksVrij(); advance(); draw(true); kader(); vuil = true; }
async function pull(since) { if (bezoek) return; try { const s = await ref.get(); if (s.metadata && s.metadata.fromCache) return; const ruw = s.exists && s.data(), d = lees(ruw);
  if (d && d.a > since) { neem(d); synced = true; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} } else { synced = true; if (st.a && (!d || st.a > d.a)) push(); } } catch (e) {} }
async function cloud(since) { try { const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id(); if (!db || !id) return;
  ref = db.collection('data/users/' + id).doc('vensterbank'); await pull(since); let hid = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = (bezoek ? bezoek.st : st).a; if (synced) { clearTimeout(timer); push(); } } else pull(hid); }); } catch (e) {} }
async function begin(s) { await passenHalen(); st = s; pasVorm(); recht(); advance(); bouwKamer(); if (R) planksVrij(); if (R) { addEventListener('pointerdown', () => { drukOp = performance.now(); }, true); setTimeout(() => kast('readwrite', o => o.delete('alle')).catch(() => {}), 9000); } draw(true); kader(); Object.assign(view, doel); setInterval(() => { advance(); draw(); }, 500); }
/* Bewaren op je e-mailadres (alleen op de losse website): na het inloggen staat je tuin in de wolk en heb je hem op elk apparaat.
   'vensterbank-wolk' onthoudt welk account hier hoort en welke versie het laatst gelijk was. De tuin die wijkt, blijft bewaard onder VORIGE. */
const WOLKKEY = 'vensterbank-wolk'; let wolkT, wolkUit = false, wolkKeuze = null;
const wolkLaatst = () => { try { return JSON.parse(localStorage.getItem(WOLKKEY)); } catch (e) { return null; } }, wolkZet = (id, a) => { try { localStorage.setItem(WOLKKEY, JSON.stringify({ id, a })); } catch (e) {} };
const naarVorige = () => { try { localStorage.setItem(VORIGE, JSON.stringify(st)); } catch (e) {} };
const wolkAan = () => !!(window.WOLK && window.TAKEN && TAKEN.nr && TAKEN.nr() && !wolkUit);
function wolkNeem(id, d, a) { if (st.a) naarVorige(); neem(d); st.a = a; wolkZet(id, a); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
async function wolkStuur(id, basis) { if (!st.a) st.a = now(); const a = st.a; if (await WOLK.zet(id, kopie(), a, basis)) wolkZet(id, a); }
/* altijd één tegelijk, en wie erbij komt wacht op zijn beurt */
let wolkRij = Promise.resolve(); const wolkSync = () => wolkRij = wolkRij.then(wolkBeurt);
async function wolkBeurt() { if (bezoek || !wolkAan() || wolkKeuze || (sleep && sleep.pot)) return;
  try { const id = TAKEN.nr(), m = wolkLaatst(), mijn = m && m.id === id, r = await WOLK.haal(id, mijn ? m.a : 0), d = r && r.data ? lees(r.data) : null; if (r && r.data && !d) throw new Error('nieuwere versie');
    if (TAKEN.nr() === id) {
      if (!mijn) { if (!r) { if (m) { naarVorige(); neem(fresh()); st.a = now(); } await wolkStuur(id, 0); } else if (m || !st.a || !st.welkom) wolkNeem(id, d, r.a); else { wolkKeuze = { id, d, a: r.a }; kaart = null; open('kiestuin'); } }
      else if (r && r.a !== m.a) { if (st.a === m.a || r.a > st.a) wolkNeem(id, d, r.a); else { try { localStorage.setItem(VORIGE, JSON.stringify(d)); } catch (e) {} await wolkStuur(id, r.a); } }
      else if (st.a !== m.a) await wolkStuur(id, r ? r.a : 0); }
  } catch (e) { if (e.status === 404) wolkUit = true; } }
const tuinTekst = s => { const n = s.pots.filter(q => q.p).length + ((s.inv && s.inv.vol) || []).length; return `${n} ${n === 1 ? 'plant' : 'planten'}, ${geld(s.geld)}`; };
/* een tuin overzetten met een link (#tuin=...): alleen getallen en simpele woorden komen erdoor, en je oude tuin blijft bewaard onder VORIGE */
let nieuweTuin = null; const VORIGE = 'vensterbank-vorige';
const schoon = x => typeof x === 'number' || typeof x === 'boolean' || x === null ? x : typeof x === 'string' ? (/^[\w.-]{0,40}$/.test(x) ? x : '') : Array.isArray(x) ? x.map(schoon) : Object.fromEntries(Object.entries(x || {}).filter(([k]) => /^\w{1,40}$/.test(k)).map(([k, v]) => [k, schoon(v)]));
function uitLink() { if (bezoek) return; const m = /^#tuin=([\w-]+)$/.exec(location.hash); if (!m) return; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} try { nieuweTuin = lees(schoon(JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) {} if (nieuweTuin) { if (kaart !== 'over') open('over'); } else toast('Deze link werkt niet'); }
addEventListener('hashchange', () => st && uitLink());
/* afgeronde taken uit Spiritual Pressure ophalen (alleen lezen); elke taak telt één keer */
let ophalen = false;
/* cadeautjes: wie inlogt met dit adres (hier onleesbaar gemaakt) krijgt één keer de plant, alsof hij hem net gekocht heeft. Pas als zijn eigen tuin geladen is.
   Dat hij het gehad heeft staat bij sp, zodat het ook na opnieuw beginnen bij één keer blijft */
const KADO = { '416d0b373dc39b5eac135a0301ba2db06c3f95c9435d094b7b34a5e0c28b5828': 'pilea' };
async function kado() { if (bezoek) return; try { const nr = TAKEN.nr(), l = wolkLaatst(); if (wolkKeuze || !st.welkom || !l || l.id !== nr) return; const c = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vensterbank-kado:' + TAKEN.wie().trim().toLowerCase())))).map(b => b.toString(16).padStart(2, '0')).join(''), s = KADO[c]; if (!s || TAKEN.nr() !== nr || wolkKeuze || (st.sp || {})['kado_' + s]) return;
  advance(); (st.sp = st.sp || {})['kado_' + s] = 1; st.open[s] = 1; koopStek(s); toast(`Cadeautje: je krijgt een gratis ${SOORTEN[s].naam}!`); acted(); } catch (e) {} }
async function haalTaken() { if (bezoek) return; if (window.TAKEN && TAKEN.wie() && !document.hidden) { await kado(); await postRonde(); } if (bezoek) return; if (!window.TAKEN || !TAKEN.wie() || ophalen || document.hidden) return; ophalen = true; try { const save = await TAKEN.haal(); if (save) { const uit = TAKEN.tel(save, st.sp); if (uit) { advance(); st.sp = uit.sp; if (uit.minuten > 0) bij(uit.minuten); acted(); } } } catch (e) {} ophalen = false; }
{
  const start = async hot => { let l = null; try { l = lees(JSON.parse(localStorage.getItem(KEY))); } catch (e) {} const h = lees(hot); if (h && (!l || h.a >= l.a)) l = h; const since = l ? l.a : 0; await begin(l || fresh()); if (window.claude && claude.use) cloud(since); wolkSync().then(haalTaken).then(vriendRonde); if (window.TAKEN && !TAKEN.wie()) open('instel'); uitLink(); setInterval(haalTaken, 30000); document.addEventListener('visibilitychange', () => { clearTimeout(wolkT); wolkSync().then(haalTaken); }); };
  const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => bezoek ? bezoek.st : st); hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
}
}
