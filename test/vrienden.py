"""Cadeau krijgen en bij een vriend door het raam kijken, met een nagemaakte database in de browser.
   python3 test/vrienden.py"""
import sys
from hulp import *
NEP = """
const V = window.NEP = { l: [], post: [], tuin: null, a: 5, log: [] };
window.TAKEN = { wie: () => 'ik@voorbeeld.nl', nr: () => 'ik', haal: async () => null, tel: () => null, uit() {} };
window.WOLK = { haal: async () => null, zet: async (id, d) => { V.log.push(['zet', d.geld, d.pots.length]); return true; },
  post: async (n, id, b) => { V.log.push([n]); if (n === 'lijst') return V.post; if (n === 'neem') { V.post.find(x => x.id === b.p_id).status = 'genomen'; } if (n === 'klaar') V.post = V.post.filter(x => x.id !== b.p_id); return 'ok'; },
  vriend: async (n, id, b) => { V.log.push(['v' + n]); if (n === 'lijst') return V.l; if (n === 'vraag') { V.l.push({ id: b.p_id, mij: true, wie: b.p_naar, status: 'open', hier: false, kijkt: false }); return 'ok'; } if (n === 'ja') V.l.find(x => x.id === b.p_id).status = 'ja'; if (n === 'weg') V.l = V.l.filter(x => x.id !== b.p_id); if (n === 'kijk') return V.dicht ? null : { a: V.a, hier: true, data: b.p_a === V.a ? null : V.tuin }; return 'ok'; } };
"""
fout = 0
def zonder(x): # de klokjes voor bloei (bd) en gele bladeren (rt) lopen altijd door
    return [zonder(y) for y in x] if isinstance(x, list) else {k: zonder(y) for k, y in x.items() if k not in ('bd', 'rt')} if isinstance(x, dict) else x
def moet(n, ok, x=''):
    global fout; fout += not ok; print('  goed' if ok else '  FOUT', n, '' if ok else x)
async def ronde(b, w, h):
    mijn = tuin(); mijn['geld'] = 12345; mijn['run'] = 0; zijn = tuin(); zijn['l'] = zijn['r'] = 0; zijn['pots'] = [{'c': i, 'p': {'s': s, 'k': [{'id': 8000 + i * 10 + j, 'g': g, 'b': 0} for j, g in enumerate(l)], **({'nm': '<b>Gekke</b>'} if i == 0 else {})}, 'r': 1, 'x': -32 + i * 16} for i, (s, l) in enumerate([('calathea', [.9]), ('pilea', [.8, .5]), ('coleus', [1])])] + [{'c': 3, 'p': None, 'r': 0, 'x': 0}, {'c': 1, 'p': {'s': 'bestaatniet', 'k': []}, 'r': 1, 'x': 32}]; zijn['h'] = [50, 0]
    if w < 600: zijn['sm'] = 0
    pg = await spel(b, w, h, mijn, NEP); E = pg.evaluate; zie = lambda n: pg.screenshot(path=f'{UIT}{w}-{n}.png')
    await E('z=>{NEP.tuin=z;NEP.tuin.t=Date.now();NEP.post=[{id:"11111111-1111-4111-8111-111111111111",soort:"gift",mij:false,van:"anna@voorbeeld.nl",naar:"ik@voorbeeld.nl",data:[{id:5,s:"hoya",g:.3,w:1},{id:6,s:"coleus",g:.3,w:1}],status:"open"}];NEP.l=[{id:"22222222-1111-4111-8111-111111111111",mij:false,wie:"bram@voorbeeld.nl",status:"open",hier:false,kijkt:false}]}', zijn)
    await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_selector('#panel.cadeau #pakuit', timeout=45000); await pg.wait_for_timeout(500); await zie('cadeau'); n = len(await E('T.st.los')); await pg.click('#pakuit'); await pg.wait_for_selector('#cadeauklaar', timeout=9000); await pg.wait_for_timeout(1200); await zie('cadeau-open'); moet('cadeau in de inventory', len(await E('T.st.los')) == n + 2); await pg.click('#cadeauklaar')
    await rust(pg); await pg.click('#instel'); await pg.click('#vriendenlijst'); await pg.wait_for_timeout(600); await zie('vrienden-vraag'); await pg.click('[id^=vriendja]'); await pg.wait_for_timeout(600); await pg.fill('#vriendmail', 'cato@voorbeeld.nl'); await pg.click('#vriendform .go'); await pg.wait_for_timeout(600); moet('vraag gestuurd', await E('NEP.l.length') == 2); await zie('vrienden')
    thuis = await E('JSON.stringify(T.kopie())'); await pg.click('[id^=naarvriend]'); await pg.wait_for_function('T.bezoek', timeout=20000); await rust(pg); await pg.wait_for_timeout(500); await zie('bezoek')
    moet('je ziet de planten van je vriend', [q['p'] and q['p']['s'] for q in await E('T.st.pots')] == ['calathea', 'pilea', 'coleus', None, None], await E('T.st.pots')); moet('eigen tuin blijft bewaard', await E('T.kopie().geld') == 12345)
    # kijken mag, aanraken niet
    X = 'JSON.stringify(T.st.pots.map(q=>[q.r,q.x]))'; x0 = await E(X); x, y = await E('(()=>{const l=T.plek(1);return T.scherm(l.x,l.y+5,0)})()'); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.wait_for_timeout(500); await pg.mouse.move(x + 90, y - 20, steps=5); await pg.mouse.up(); await rust(pg); moet('verslepen kan niet', await E(X) == x0)
    i = await E('T.st.pots.findIndex(q=>q.p&&q.p.s==="calathea")'); await E(f'T.tap({i})'); await rust(pg); await zie('bezoek-plant'); moet('geen knoppen om iets te doen', await E("[...document.querySelectorAll('#panel button')].map(b=>b.id)") == ['sluit', 'info-calathea'], await E("[...document.querySelectorAll('#panel button')].map(b=>b.id)")); moet('bijnaam is gewone tekst', '<b>Gekke</b>' in await pg.inner_text('#panel')); await pg.click('#sluit')
    # je vriend verzet een pot, zet er een bij en haalt er een weg: dat zie je vanzelf
    await E('()=>{const d=JSON.parse(JSON.stringify(NEP.tuin));d.pots.splice(2,1);d.pots[0].x=32;d.pots.push({c:2,p:{s:"hoya",k:[{id:8100,g:.9,b:0}]},r:0,x:16});NEP.tuin=d;NEP.a=6}'); await pg.wait_for_function('T.st.pots.some(q=>q.p&&q.p.s==="hoya")', timeout=15000); await rust(pg); await zie('bezoek-live'); moet('veranderingen komen live door', sorted((q['p'] or {}).get('s', '') for q in await E('T.st.pots')) == ['', '', 'calathea', 'hoya', 'pilea'] and (w < 600 or await E('T.st.pots.find(q=>q.p&&q.p.s==="calathea").x') == 32)); moet('elke pot staat op zijn plek', await E('T.st.pots.every((q,i)=>Math.abs(T.groepen()[i].o.position.x-q.x)<.1)'))
    await pg.click('#naarhuis'); await rust(pg); moet('thuis is alles nog hetzelfde', zonder(json.loads(thuis)['pots']) == zonder((await E('T.kopie()'))['pots']) and await E('T.st.geld') == 12345); moet('nooit iets van je vriend bewaard', await E("NEP.log.filter(x=>x[0]==='zet').every(x=>x[1]===12345)"), await E('NEP.log')); moet('opgeslagen tuin is van jou', await E("JSON.parse(localStorage.getItem('vensterbank-v1')).geld") == 12345)
    # stopt de vriendschap, dan ga je vanzelf naar huis
    await pg.click('#instel'); await pg.click('#vriendenlijst'); await pg.wait_for_timeout(500); await pg.click('[id^=naarvriend]'); await pg.wait_for_function('T.bezoek', timeout=20000); await E('NEP.dicht=1'); await pg.wait_for_function('!T.bezoek', timeout=15000); moet('terug naar huis als het niet meer mag', True)
    # meerdere tegelijk geven en verkopen, en Erbij laat altijd eerst kiezen
    await E('()=>{T.dicht();T.dicht();T.st.los.length=0;[901,902,903,904].forEach((id,i)=>T.st.los.push({id,s:i<3?"pilea":"hoya",g:.3,w:1}));}'); vak = lambda i: f"[id='hand-los.{i}']"; los = 'T.st.los.map(k=>k.id)'
    await pg.click('#stekken'); await rust(pg); await pg.click(vak(901)); await pg.click(vak(904)); await pg.wait_for_timeout(200); await zie('meer-gekozen'); await pg.click('#geef'); await pg.fill('#aan', 'anna@voorbeeld.nl'); await zie('meer-geven'); await pg.click('#geefform .go'); await pg.wait_for_timeout(800)
    moet('twee tegelijk gegeven', sorted(await E(los)) == [902, 903] and await E("NEP.log.some(x=>x[0]==='stuur')"), await E(los))
    await E('T.dicht();T.dicht()'); await pg.click('#stekken'); await rust(pg); n = await E('T.st.markt.length'); await pg.click(vak(902)); await pg.click(vak(903)); await pg.click('#verkoopstek'); await rust(pg); moet('twee tegelijk te koop', await E('T.st.markt.length') == n + 2 and not await E(los), await E(los))
    await E('T.dicht();T.dicht()'); i = await E('T.st.pots.findIndex(q=>q.p&&q.p.s==="pilea")'); await E('()=>{T.st.los.push({id:905,s:"pilea",g:.3,w:1})}'); await E(f'T.st.pots[{i}].p.k.length=Math.min(2,T.st.pots[{i}].p.k.length);T.tap({i})'); await rust(pg); n = await E(f'T.st.pots[{i}].p.k.length'); await pg.click('#erbij'); await rust(pg); moet('erbij laat eerst kiezen', await E(f'T.st.pots[{i}].p.k.length') == n and await E(los) == [905]); await zie('erbij'); await pg.click('#erbij-905'); await rust(pg); moet('gekozen stek staat erbij', await E(f'T.st.pots[{i}].p.k.length') == n + 1 and not await E(los))
    moet('geen foutmeldingen', not pg.fouten, pg.fouten[:3]); await pg.context.close()
async def main():
    async with async_playwright() as p:
        b = await browser(p)
        for w, h in ((1280, 800), (375, 740)): print(w); await ronde(b, w, h)
        await b.close()
    print('NIET GOED' if fout else 'GOED'); sys.exit(bool(fout))
asyncio.run(main())
