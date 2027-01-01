# Vensterbank

Plantenspel. Afgeronde taken uit Spiritual Pressure worden growth (1 uur taken = 15 minuten growth).

- `spel.js`: spelregels en prijzen (bovenaan bij INSTELLINGEN)
- `bron/planten/`: hoe de planten getekend worden, per soort een bestand. `node bouw.mjs` maakt daar `planten.js` van
- `test/`: controles, zie `CLAUDE.md`
- `koppeling.js`: inloggen met je Spiritual Pressure e-mail en taken lezen (schrijft niets terug)

Na een wijziging: `node bouw.mjs live` verhoogt `?v=` in `index.html`, dan ziet iedereen de nieuwe versie.
