"""Maakt alle shopplaatjes in de map fotos, met de tekencode van het spel zelf.
   python3 test/fotos.py [soort ...]   zonder soort: allemaal. Gaat vanzelf bij node bouw.mjs live als de planten zijn veranderd"""
import sys, base64, hashlib
import hulp; hulp.LUIK = hulp.LUIK.replace('window.T={', 'window.T={foto,fotoVan,maakFotos,dingFotos,potFoto,')
from hulp import *
MAP = REPO + 'fotos/'; os.makedirs(MAP, exist_ok=True)
WEBP = "async (u,q)=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',q)}"
async def main():
    alles = not sys.argv[1:]
    async with async_playwright() as p:
        b = await browser(p); t = tuin(); t['pots'] = [{**q, 'p': None} for q in t['pots'] if not q.get('t')]; pg = await spel(b, 1100, 1100, t); E = pg.evaluate
        namen = [s + n for s in (sys.argv[1:] or await E('Object.keys(T.SOORTEN)')) for n in ('groot', 'mini', 'jong')]
        if alles: namen += [k + n for k in ['glas', 'bak'] + [f'pot{c}' for c in range(6)] for n in ('', 'groot', 'grootmini')]
        await E('l=>{for(const n of l)delete T.foto[n]}', namen)
        for s in sys.argv[1:] or await E('Object.keys(T.SOORTEN)'): await E(f"(T.fotoVan('{s}','groot'),T.fotoVan('{s}','jong'),0)")
        if alles: await E("(T.maakFotos(),[0,1,2,3,4,5].forEach(c=>{T.potFoto(c);T.dingFotos(c)}),0)")
        som = 0
        for n in namen:
            d = base64.b64decode((await E(f"({WEBP})(T.foto['{n}'],.9)")).split(',')[1]); open(MAP + n + '.webp', 'wb').write(d); som += len(d)
        print(len(namen), 'plaatjes,', som // 1024, 'kB', pg.fouten); await b.close()
asyncio.run(main())
