"""Gedeeld door alle tests: het spel openen met een volle testtuin. Nodig: pip install playwright pillow, en Chrome of Chromium."""
import asyncio, json, os, re, shutil, subprocess
from playwright.async_api import async_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
UIT = REPO + 'test/uit/'; os.makedirs(UIT, exist_ok=True)
CHROME = next((p for p in (shutil.which(n) for n in ('google-chrome', 'chromium', 'chromium-browser')) if p), None)
SOORTEN = re.search(r'const TEKEN = \{ ([^}]+) \}', open(REPO + 'planten.js').read()).group(1).replace(' ', '').split(',')
# geeft de tests toegang tot de binnenkant van het spel; zit niet in het echte spel
LUIK = "window.T={valt,get bezoek(){return bezoek},kopie,naarHuis,get verk(){return verk},oudVan,past7:()=>Math.floor((rechtsMax()-linksMin())/16)+1,inGrond,perUur,naar(id){const i=st.pots.findIndex(q=>q.p&&q.p.k.some(k=>k.id===id));if(st.sm&&i>=0){rol=plek(i).y+10;kader();Object.assign(view,doel)}},neem,zet(s,i){sel=i;DO.plant(st.los[0].id);sel=null},get st(){return st},get sel(){return sel},get wijs(){return wijs},get kaart(){return kaart},get hand(){return hand},get inricht(){return inricht},DO,scherm,plek,tap,dicht,open,acted,advance,draw,lees,totaal,waarde,stekWaarde,prik,knipbaar,SOORTEN,groepen:()=>groepen,bezig:()=>Object.keys(doel).some(k=>Math.abs(doel[k]-view[k])>.05)||Math.abs(inzet()-view.i)>.5||groepen.length<st.pots.length||werkt.size>0||groepen.some(g=>!g)||st.pots.some((q,i)=>groepen[i]&&groepen[i].k!==sleutel(q,i))};\n"

def git(pad, ref):
    return subprocess.run(['git', '-C', REPO, 'show', f'{ref}:{pad}'], capture_output=True, text=True, check=True).stdout

def tuin():
    """Elke soort staat erin, met meer planten per pot waar dat kan, plus een glas, een bakje en lege potten."""
    k = lambda i, g, **x: {'id': i, 'g': g, 'b': 0, **x}
    P = lambda s, *l, **x: {'s': s, 'k': list(l), **x}
    pots = [P('pilea', k(11, .95), k(12, .6, u=1, mo=11), k(13, .4, u=1, mo=11)), P('monstera', k(21, .9), k(22, .7), k(23, .5)), P('coleus', k(31, .9), k(32, .7)), P('pothos', k(41, .9), k(42, .7), k(43, .5), nm='Rankje'),
            P('calathea', k(51, 1), k(52, .6, u=1, mo=51)), P('alocasia', k(61, 1, c=[{'id': 900, 'r': 1, 'p': 0}, {'id': 901, 'r': .5, 'p': 1}]), k(62, .6)), P('zamio', k(71, 1), oud=1.2), P('hoya', k(81, 1), k(82, .7)), None, None]
    st = {'v': 3, 'geld': 50000, 't': 0, 'a': 1, 'n': 5000, 'welkom': 1, 'saldo': 36000, 'run': 0, 'seen': 0, 'nat': 1, 'l': 2, 'r': 2, 'bont': 1, 'vrij': 1, 'extra': 0, 'jong': {}, 'h': [60, 0], 'open': {s: 1 for s in SOORTEN},
          'inv': {'pot': [2], 'glas': 1, 'bak': 1, 'vol': []}, 'los': [{'id': 300, 's': 'pothos', 'g': .25, 'w': 1}], 'markt': []}
    st['pots'] = [{'c': i % 6, 'p': p, 'r': 0 if i in (3, 7, 9) else 1, 'x': -60 if i == 9 else 76 if i == 8 else -84 + i * 20} for i, p in enumerate(pots)]
    st['pots'] += [{'c': 0, 'p': None, 't': 'glas', 'r': 0, 'x': -20, 'glas': {'s': 'pothos', 'k': [{'id': 101, 'g': .2, 'w': .4}, {'id': 102, 'g': .25, 'w': 1}, {'id': 103, 'g': .15, 'w': .6}]}},
                   {'c': 0, 'p': None, 't': 'bak', 'r': 0, 'x': 0, 'glas': {'s': 'alocasia', 'k': [{'id': 111, 'g': .08, 'w': .5, 'kn': 1}, {'id': 112, 'g': .08, 'w': .9, 'kn': 1}]}}]
    return st

async def browser(p):
    return await p.chromium.launch(executable_path=CHROME, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])

async def spel(b, breed=375, hoog=740, st=None, koppel=''):
    """Opent het echte spel (zonder inloggen en zonder internet) en wacht tot alle planten er staan."""
    c = await b.new_context(viewport={'width': breed, 'height': hoog}, reduced_motion='reduce'); pg = await c.new_page(); pg.fouten = []
    pg.on('pageerror', lambda e: pg.fouten.append(str(e)))
    merk = "\naddEventListener('hashchange'"; js = open(REPO + 'spel.js').read(); assert merk in js, 'hulp.py: plek voor het testluik niet gevonden'; js = js.replace(merk, '\n' + LUIK + merk, 1)
    async def geef(r):
        u = r.request.url.split('?')[0]
        if not u.startswith('http://v.localhost/'): return await r.abort()
        f = u[19:] or 'index.html'
        if f == 'spel.js': return await r.fulfill(body=js, content_type='text/javascript')
        if f == 'koppeling.js': return await r.fulfill(body=koppel, content_type='text/javascript')
        await r.fulfill(path=REPO + f) if os.path.exists(REPO + f) else await r.abort()
    await c.route('**/*', geef)
    await pg.add_init_script("if(!localStorage.getItem('vensterbank-v1')){const s=%s;s.t=Date.now();localStorage.setItem('vensterbank-v1',JSON.stringify(s))}" % json.dumps(st or tuin()))
    await pg.goto('http://v.localhost/'); await rust(pg); return pg

async def rust(pg):
    for _ in range(200):
        await pg.wait_for_timeout(120)
        if not await pg.evaluate('T.bezig()'): break
    await pg.wait_for_timeout(200)
