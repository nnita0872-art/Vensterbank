// Maakt planten.js uit bron/planten. Gebruik:
//   node bouw.mjs            planten.js opnieuw maken
//   node bouw.mjs live       ook het versienummer in index.html ophogen, en de bestanden voor het spel in Claude klaarzetten in .claude-spel/
import fs from 'fs'; import crypto from 'crypto'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const map = 'bron/planten/', som = t => crypto.createHash('sha256').update(t).digest('hex'), lees = f => fs.readFileSync(f, 'utf8');
const volgorde = lees(map + 'volgorde.txt').split('\n').filter(Boolean), los = fs.readdirSync(map).filter(f => f.endsWith('.js') && !volgorde.includes(f.slice(0, -3)));
if (los.length) { console.error('Staat niet in volgorde.txt: ' + los.join(', ')); process.exit(1); }
const merk = map + '.gebouwd';
/* iemand heeft planten.js zelf aangepast: dan niet stilletjes overschrijven */
if (fs.existsSync(merk) && som(lees('planten.js')) !== lees(merk).trim()) { console.error('planten.js is met de hand veranderd. Zet die wijziging eerst in bron/planten (kijk met: git diff planten.js), draai daarna: git checkout planten.js && node bouw.mjs'); process.exit(1); }
const ruw = volgorde.map(f => lees(map + f + '.js').trimEnd()).join('\n\n') + '\n', uit = ruw + `window.PLANT.nr = '${som(ruw).slice(0, 12)}';\n`; fs.writeFileSync('planten.js', uit); fs.writeFileSync(merk, som(uit) + '\n');
for (const f of ['planten.js', 'spel.js', 'koppeling.js']) execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
console.log('planten.js gemaakt uit', volgorde.length, 'bestanden');
if (process.argv[2] === 'live') {
  const nr = Math.max(...[...lees('index.html').matchAll(/js\?v=(\d+)/g)].map(m => +m[1])); const html = lees('index.html').replace(/(js\?v=)\d+/g, '$1' + (nr + 1)); fs.writeFileSync('index.html', html);
  /* zijn de planten veranderd, maak dan nieuwe shopplaatjes */
  const nu = som(uit + lees('spel.js').match(/const BEELD = .*/)[0]), oud = fs.existsSync('fotos/.nr') ? lees('fotos/.nr') : ''; if (nu !== oud) { execFileSync('python3', ['test/fotos.py'], { stdio: 'inherit' }); fs.writeFileSync('fotos/.nr', nu); }
  fs.rmSync('.claude-spel', { recursive: true, force: true }); fs.mkdirSync('.claude-spel/fotos', { recursive: true }); for (const f of fs.readdirSync('fotos').filter(f => f.endsWith('.webp'))) fs.copyFileSync('fotos/' + f, '.claude-spel/fotos/' + f);
  for (const f of ['planten.js', 'spel.js', 'rekenaar.js']) fs.copyFileSync(f, '.claude-spel/' + f);
  /* het spel in Claude heeft een eigen kop; alles vanaf het lettertype is gelijk aan de website */
  fs.writeFileSync('.claude-spel/index.html', lees('bron/kop-claude.html').trimEnd() + '\n' + html.slice(html.indexOf('<link rel="preload" href="outfit')).replace(/\?v=\d+/g, ''));
  console.log('versie', nr + 1, '- klaar voor de repo en voor het spel in Claude (.claude-spel/)');
}
