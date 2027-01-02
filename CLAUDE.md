# Vensterbank: zo werk je hier snel

## Waar staat wat
- `bron/planten/`: het tekenwerk. Elke soort heeft een eigen bestand (`soort-...js`). `planten.js` in de hoofdmap wordt daarvan gemaakt: **pas `planten.js` nooit zelf aan**.
- `spel.js`: spelregels, prijzen (bovenaan bij INSTELLINGEN), kamer, knoppen, opslaan. Wel direct aanpassen. Zoek op `=====` voor de hoofdstukken.
- `koppeling.js`: inloggen en taken lezen. In het spel in Claude is dit bestand expres leeg; laat het daar met rust.

Lees alleen wat je nodig hebt: voor één plant zijn `01-gereedschap.js`, `02-bladeren-en-stelen.js` en het bestand van een soort die erop lijkt genoeg.

## Wat test je wanneer
Test alleen wat je hebt veranderd. De hele speltest draait één keer, vlak voor live, en niet tussendoor.

| Wat heb je veranderd | Tijdens het werk | Vlak voor live |
|---|---|---|
| Alleen tekst, prijs of kleur | het deel waar het staat, zoals `python3 test/spel.py 375 shop` | niks extra |
| Een knop, scherm of handeling | `python3 test/spel.py 375 <deel>`: 5 tot 60 seconden | één keer `python3 test/spel.py` (ongeveer 6 minuten) |
| Opslaan, groei of iets wat overal wordt gebruikt | de delen die het raakt, altijd met `opslaan` | één keer `python3 test/spel.py` |
| Eén soort in `bron/planten` | `node bouw.mjs`, `python3 test/plaat.py <soort>` en `python3 test/planten.py origin/main <soort>` | één keer `python3 test/planten.py` en `python3 test/spel.py 375 soorten nieuw` |
| Gedeeld tekenwerk (01 tot 05, 80 en hoger) of een nieuwe soort | `plaat.py` van de soorten die het raakt | `python3 test/planten.py` en één keer `python3 test/spel.py` |
| Vrienden, geven of ruilen | `python3 test/vrienden.py` | niks extra |
| Alleen uitleg of tests | niks, of de test zelf | niks |

- Delen van `test/spel.py`: `plant`, `inventory`, `radar`, `kopen`, `soorten`, `shop`, `bloei`, `nieuw`, `instellingen`, `opslaan`. Meer tegelijk mag.
- Geeft een test een fout die je niet verwacht: draai eerst alleen dat deel nog een keer. De testcomputer is traag en mist soms een sleepbeweging. Gaat het twee keer fout, dan is het echt. Draai niet de hele test opnieuw.
- Is er na een volledige test nog iets kleins veranderd, test dan alleen dat deel.
- `test/planten.py` vergelijkt elke soort punt voor punt met `origin/main`. Alleen de soort die je expres verandert mag ANDERS zijn.
- `test/plaat.py` maakt één plaat met 10 stadia van 6 planten, en een plaat van dichtbij. De volledige controle staat in het projectdocument `claude/planten-maken.md` (hoofdstuk 3) en is voor nieuwe planten; bij een kleine verandering alleen de punten die ermee te maken hebben.
- `test/spel.py` speelt de belangrijkste handelingen na. Komt er een handeling bij, zet die er dan ook in.
- De testcomputer heeft geen grafische kaart: het spel openen en beelden maken is traag. Gebruik dus eerst `plaat.py`, en maak geen losse beelden als een plaat genoeg is.

## Nieuwe soort: hier moet hij in
1. `bron/planten/soort-<naam>.js`: bladtekening, vorm en groeifunctie. Zet de naam in `bron/planten/volgorde.txt`.
2. `82-materialen-en-wind.js` (materiaal), `83-pot-en-plant.js` (`TEKEN`, en `POLVORM` als hij uit de grond komt), `81-onder-de-grond.js` (`WORTELS`, `beginPlek`), `80-bloemen.js` (`BLOEI`), `84-glas-en-bakje.js` (`kleur`, `dik`, `diep`), `85-knippen-en-verplaatsen.js` (`nodes`, `plekken`, `knip`).
3. `spel.js`: `SOORTEN`, `BEELD`, en `HANGT` als hij hangt.

## Inventory en Loco
- De inventory is een vlak links of rechts (`metZij`, `invB`, `invKant`, `inzet`). Het raam schuift en krimpt mee. Alles staat los, in twee delen: planten en potten (`spullen`). Neerzetten en opbergen gaat door te slepen, ook naar de doos bovenin. Geen plusjes of minnetjes in het raam.
- De Alocasia Loco heeft geen leeftijd maar `n` (aantal bladeren ooit) en `bl` (maat per blad in %). `groeiLoco`, `volgendBlad` en `locoWaarde` staan in `spel.js`, het tekenen in `soort-loco.js`. `st.eens` onthoudt dat hij gekocht is, `LOCO_TOT` is de laatste dag in de shop.
- Elke plank heeft een veelvoud van 16 cm ruimte (`bijRaam`): er past altijd precies een heel aantal potten.

## Snelheid en bladeren uit elkaar
- `schik()` (03) houdt bladeren los van elkaar, van stengels (`STIJL.schoon`) en van buren. Dat is het zwaarste rekenwerk. Het spel bewaart de uitkomst (`PASSEN`) in de browser, zodat openen snel gaat.
- `python3 test/door.py <soort>` telt hoe vaak een blad nog door een steel of blad gaat. Maak dat getal nooit hoger.
- Bij slepen en zwaaien (`zwaait` in `spel.js`) staan wolken en matglas stil en mag het beeld even grover. Dat hoort zo.
- Een blad mag tijdens het groeien nooit springen: `schik()` laat het per stapje hooguit een haarbreedte verschuiven. Alleen na het neerzetten van een pot zoekt hij één keer een nieuwe plek (`nieuwePlek`).
- `rekenaar.js` rekent planten uit in de achtergrond met dezelfde `planten.js`. Gebruik in `reken()` en alles wat daaronder valt dus geen `document`.
- Shopplaatjes staan in `fotos/`, gemaakt met `test/fotos.py`. Het spel tekent ze niet zelf.
- Hooguit 10 planten per soort in de grond, ook common: `MAX_SOORT`. Wie er al meer heeft, houdt ze.
- Geld erbij of eraf gaat altijd via `boek(cent, waarvoor)`, dan staat het op het bankafschrift. `st.std` is de standaard leeftijd uit de instellingen, `oudVan(p)` de leeftijd die voor een pot geldt.
- Wat iemand koopt staat in `koopStek` en `KRIJG`.
- Losse stekken en planten kies je met een tik, ook meer tegelijk (`keuze`, `uitgekozen()`), om te verkopen, geven of ruilen. In een pot is dat `verk`.

## Bloeien, gele bladeren en uitlopen (`05-bloeien-en-vallen.js`)
- `BLOEI` zegt per soort vanaf welke groei hij bloeit en na hoeveel uur er een nieuwe bloem komt. `bd` per plant telt de seconden op de gewone klok (`bloeiKlok` in `spel.js`), `bloemStand` maakt daar knop, open, verwelkt van. Teken een bloem altijd met `bloemStand`, `verwelk`, `merk` en `laatLos`; dan valt hij ook echt naar beneden (`laatVallen`).
- Oude bladeren gaan via `sterf` en `vergeel`: 5 minuten growth. `GROEITIJD` daar moet gelijk zijn aan `groei` in `spel.js`.
- Knippen zet een 1 achter de snede in `cut`: dan komt de nieuwe scheut uit de node (`sneden`, `scheut`, `stomp` in 02). Oude sneden zonder 1 blijven zoals ze waren.
- Staat er een plant naast (`vol` bij de buren), dan draait `schik()` bladeren naar voren.
- `tot` in `SOORTEN` is een eigen maximum per soort (orbea 12), anders geldt `MAX_SOORT`.

## Vrienden en cadeaus (alleen op de website)
- `database/vrienden.sql` staat al in de database Plant Collector. Vragen, ja zeggen, kijken en stoppen gaan via `WOLK.vriend`. Het stuurt alleen wat je door het raam ziet, nooit geld of inventory. Komt er een nieuw veld in de tuin dat je in het raam ziet, zet het dan ook in `vb_vriend_kijk` en in `vanVriend()`.
- Op bezoek staat de tuin van je vriend in `st` en die van jou in `bezoek.st`. Alles wat bewaart, ophaalt of verandert moet dan stoppen: begin nieuwe functies daarvoor met `if (bezoek) return`.
- `python3 test/vrienden.py` test bezoek, cadeau en meerdere tegelijk kiezen met een nagemaakte database.

## Live zetten
1. `git pull` en kijk of een andere chat iets heeft veranderd.
2. `node bouw.mjs live`: maakt `planten.js`, verhoogt `?v=` en zet de bestanden voor het spel in Claude klaar in `.claude-spel/`.
3. Commit en push naar `main`, en publiceer alles uit `.claude-spel/` naar het spel in Claude: `index.html`, `spel.js`, `planten.js`, `rekenaar.js`, en de map `fotos` als die is veranderd.
