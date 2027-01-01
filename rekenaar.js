/* Rekent planten uit in de achtergrond, zodat het beeld niet hapert terwijl er iets groeit. Gebruikt dezelfde tekencode als het spel */
self.window = self; const q = new URL(self.location).search; importScripts('three.min.js', 'planten.js' + q); postMessage({ klaar: 1 });
onmessage = e => { const { nr, soort, takken, omg } = e.data; try { const k = PLANT.pak(soort, takken, omg); postMessage({ nr, k }, k.m.flatMap(m => Object.values(m).map(a => a.buffer))); } catch (f) { postMessage({ nr, fout: String(f) }); } };
