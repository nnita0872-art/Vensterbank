"""Werkt het spel nog? Speelt de belangrijkste handelingen echt na en kijkt of er niks buiten beeld valt.
   python3 test/spel.py [breedte ...]   standaard 375 en 1280. Beelden staan in test/uit/"""
import sys, time
from hulp import *
MATEN = {360: 640, 375: 740, 1280: 800, 1900: 900}
BUITEN = "[...document.querySelectorAll('#panel button,#panel h2,#panel p')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.balk,.kies,.opzij,.reel,.duimen')&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+1)}).map(e=>e.id||e.textContent)"
goed = fout = 0
def moet(naam, ok, extra=''):
    global goed, fout
    goed += bool(ok); fout += not ok
    if not ok: print('  FOUT:', naam, extra)
async def ronde(b, w):
    h = MATEN.get(w, 800); t = tuin(); t['geld'] = 999999; pg = await spel(b, w, h, t); E = pg.evaluate
    async def kies(i): await E(f'T.dicht();T.dicht();T.tap({i})'); await rust(pg)
    async def past(naam): moet(f'{w} {naam} past in beeld', not (l := await E(BUITEN)), l); await pg.screenshot(path=f'{UIT}{w}-{naam}.png')
    P = lambda i: E(f'JSON.parse(JSON.stringify(T.st.pots[{i}]))'); los = lambda: E('T.st.los.map(k=>k.id)')
    nr = lambda id: E(f'T.st.pots.findIndex(q=>(q.p||q.glas||{{k:[]}}).k.some(k=>k.id==={id}))')
    await pg.screenshot(path=f'{UIT}{w}-raam.png'); w0 = await E('T.totaal()')
    # tikken op een plant doet niks, zijn balkje kiest hem, en de knop laat zien hoeveel stekken er kunnen
    i = await nr(21); await kies(i); x, y = await E(f'(()=>{{const l=T.plek({i});return T.scherm(l.x,l.y+5,0)}})()'); await pg.mouse.click(x, y); await pg.wait_for_timeout(200); moet('tik op de pot of plant doet niks', await E('[T.sel,T.wijs]') == [i, None]); await pg.click('#wijs-22'); moet('balkje kiest de plant', await E('T.wijs') == 22); moet('aantal stekken op de knop', (await pg.inner_text('#knipn')).strip() == str(await E('T.knipbaar(T.st.pots[T.sel].p)')))
    # glas: één stek kiezen en eruit halen
    i = await nr(101); await kies(i); await past('glas'); await pg.click('#wijs-103'); await pg.click('#eruit'); await rust(pg); moet('alleen de gekozen stek uit het glas', [k['id'] for k in (await P(i))['glas']['k']] == [101, 102] and 103 in await los())
    # één plant verkopen, en een stek die nog vastzit
    i = await nr(21); await kies(i); await past('plant'); await pg.click('#sell'); await pg.click('#wijs-22'); await past('verkopen'); await pg.click('#deze'); await rust(pg); moet('één plant te koop', [k['id'] for k in (await P(i))['p']['k']] == [21, 23] and await E('T.st.markt.length') == 1)
    await pg.click('#sell'); await pg.click('#stuk'); await rust(pg); await E("document.querySelectorAll('.knipk')[1].click()"); await rust(pg); await past('stek-verkopen'); await pg.click('#verkoopstuk'); await rust(pg); moet('stek van de plant te koop', await E('T.st.markt.length') == 2); await E('T.DO.snijuit();T.acted()')
    # stekken knippen
    await kies(await nr(31)); n = len(await los()); await pg.click('#knip'); await rust(pg); await E("document.querySelectorAll('.knipk')[0].click()"); await rust(pg); await past('knippen'); await pg.click('#snijd'); await rust(pg); moet('stek geknipt', len(await los()) == n + 1); await E('T.DO.snijuit&&T.acted()')
    # plant uit de pot en in een lege pot
    await kies(await nr(71)); await pg.click('#uitpot'); await rust(pg); moet('plant in je hand', await E('T.hand') == 'heel.71'); await past('in-je-hand'); leeg = await E('T.st.pots.findIndex(q=>!q.p&&!q.t&&q.r===1)'); await E(f'T.tap({leeg})'); await rust(pg); moet('plant weer in een pot', await nr(71) >= 0 and 71 not in await los())
    # vasthouden en opbergen: de balk gaat opzij en zit nooit over de plant
    await E('T.dicht();T.dicht()'); await rust(pg); i = await nr(41); x, y = await E(f'(()=>{{const l=T.plek({i});return T.scherm(l.x,l.y+5,0)}})()'); await pg.mouse.move(x, y); await pg.mouse.down()
    try: await pg.wait_for_selector('#panel.opzij', timeout=4000); r = await E("(()=>{const r=document.querySelector('#panel').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"); moet('balk niet over de plant', r[2] < x - 20 or r[0] > x + 20); await pg.screenshot(path=f'{UIT}{w}-vasthouden.png'); await pg.mouse.move((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, steps=5)
    except Exception as e: moet('balk gaat opzij', False, str(e)[:80])
    await pg.mouse.up(); await rust(pg); moet('opgeborgen in de inventory', await nr(41) < 0 and await E('T.st.inv.vol.length') == 1); await past('inventory')
    # radar in de kaart, en het kruisje in de kaart
    await kies(await nr(51)); await pg.click('#radar'); await rust(pg); moet('radar aan', await pg.is_visible('#kijkuit')); await past('radar'); await pg.click('#kijkuit'); await rust(pg); await pg.click('#sluit'); moet('kruisje sluit de kaart', await E('T.sel') is None)
    # wat je koopt, en kopen en meteen verkopen geeft nooit winst
    for s in SOORTEN: await E(f"T.st.los=[];T.st.geld=999999;T.DO.buy('{s}')"); k, v, c = await E(f"[T.st.los[0],T.stekWaarde(T.st.los[0]),T.SOORTEN['{s}'].koop]"); moet(f'{s} kopen', await E('T.st.los.length') == 1 and v < c and k['w'] == (1 if s in ('pilea', 'calathea', 'spat') else 0) and bool(k.get('kn')) == (s in ('alocasia', 'retic')), [k, v, c])
    # de nieuwste soorten: knippen of delen, wortelen, en in een pot zetten
    vol = await E("T.st.pots.findIndex(q=>!q.p&&!q.t)")
    for s in ('trad', 'zenzi', 'spat'):
        await E(f"(()=>{{T.st.los=[];T.st.pots[{vol}].p={{s:'{s}',k:[{{id:7001,g:1.1,b:0}}{",{id:7002,g:.3,u:1,mo:7001,b:0}" if s == 'spat' else ''}],n:1}};T.acted()}})()"); await rust(pg); await kies(vol); await rust(pg); await pg.click('#knip'); await rust(pg); await past('knippen-' + s); await E("document.querySelectorAll('.knipk')[1 % document.querySelectorAll('.knipk').length].click()"); await rust(pg); await pg.click('#snijd'); await rust(pg); moet(s + ' gestekt', await E('T.st.los.map(k=>k.s)') == [s], await E('T.st.los')); await E('T.DO.snijuit();T.acted()'); await rust(pg)
    await E(f"T.st.pots[{vol}].p=null;T.st.los=[];T.acted()"); await rust(pg)
    await E('T.acted()')
    # hooguit 12 van een soort in de grond, common telt niet mee; stekken in water mogen altijd
    r = await E("(()=>{const o=JSON.stringify(T.st),t=[];for(const [s,id] of [['monstera',9000],['pilea',9100]]){for(const q of T.st.pots)if(!q.t)q.p=null;const P=T.st.pots.filter(q=>!q.t);for(let i=0;i<4;i++)P[i].p={s,k:[0,1,2].map(j=>({id:id+i*3+j,g:.3,b:0}))};T.st.los=[{id:id+50,s,g:.3,w:1}];const leeg=T.st.pots.findIndex(q=>!q.t&&!q.p);T.DO.naar?0:0;T.zet(s,leeg);t.push(T.inGrond(s))}T.neem(JSON.parse(o));return t})()"); moet('hooguit 12 in de grond', r == [12, 13], r); await rust(pg)
    # info op de kaart zelf, en het deel Potten
    await E("T.open('shop')"); await rust(pg); await pg.click('#info-pothos'); moet('info op de kaart', await pg.is_visible('#kaart-pothos .feit')); await past('shop-info'); await pg.click('#info-pothos'); moet('info weer dicht', not await pg.is_visible('#kaart-pothos .feit')); await pg.click('#duim-zamio'); await pg.wait_for_timeout(300); moet('naar de zamio', await E("document.querySelector('.duimen [aria-current=true]').id") == 'duim-zamio'); await pg.click('#tab-potten'); await pg.click('#duim-glas'); await pg.wait_for_timeout(900); n = await E('T.st.inv.glas'); await pg.click('#koop-glas'); moet('glas gekocht', await E('T.st.inv.glas') == n + 1); await past('shop-potten'); await E('T.dicht()')
    # shop, groeien, opslaan
    await E("T.dicht();T.open('shop')"); await rust(pg); await pg.screenshot(path=f'{UIT}{w}-shop.png'); moet('shopfotos geladen', await E("[...document.querySelectorAll('.reel img,.duimen img')].every(i=>i.naturalWidth>0)")); await E('T.dicht()')
    await E('T.st.run=9000;T.st.t-=9000*1000;T.advance();T.acted()'); await rust(pg); v = await E('JSON.stringify([T.st.pots.map(q=>[q.p,q.glas]),T.st.los,T.st.inv])'); await pg.reload(); await rust(pg); moet('zelfde tuin na opnieuw openen', v == await E('JSON.stringify([T.st.pots.map(q=>[q.p,q.glas]),T.st.los,T.st.inv])'))
    moet('geen foutmeldingen', not pg.fouten, pg.fouten[:3]); await pg.context.close()
async def main():
    t = time.time()
    async with async_playwright() as p:
        b = await browser(p)
        await asyncio.gather(*(ronde(b, w) for w in map(int, sys.argv[1:] or [375, 1280])))
        await b.close()
    print('GOED' if not fout else 'NIET GOED', f'- {goed} van {goed + fout} in {time.time() - t:.0f} s'); sys.exit(bool(fout))
asyncio.run(main())
