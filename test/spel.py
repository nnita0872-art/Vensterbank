"""Werkt het spel nog? Speelt de belangrijkste handelingen echt na en kijkt of er niks buiten beeld valt.
   python3 test/spel.py [breedte ...] [deel ...]   standaard 375 en 1280, en alle delen. Beelden staan in test/uit/
   Delen: plant, inventory, radar, kopen, soorten, shop, bloei, nieuw, instellingen, opslaan. Bijvoorbeeld: python3 test/spel.py 375 shop"""
import sys, time
from hulp import *
MATEN = {360: 640, 375: 740, 1280: 800, 1900: 900}
BUITEN = "[...document.querySelectorAll('#panel button,#panel h2,#panel p')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.balk,.inv,.kies,.reel,.duimen')&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+1)}).map(e=>e.id||e.textContent)"
goed = fout = 0
DELEN = ['plant', 'inventory', 'radar', 'kopen', 'soorten', 'shop', 'bloei', 'nieuw', 'instellingen', 'opslaan']
KIES = [a for a in sys.argv[1:] if not a.isdigit()]; BREED = [int(a) for a in sys.argv[1:] if a.isdigit()] or [375, 1280]
if set(KIES) - set(DELEN): sys.exit('Onbekend deel. Kies uit: ' + ', '.join(DELEN))
wil = lambda d: not KIES or d in KIES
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
    if wil('plant'):
        # nog een keer op de gekozen plant tikken sluit hem weer; zijn balkje kiest hem, en de knop laat zien hoeveel stekken er kunnen
        i = await nr(21); await kies(i); x, y = await E(f'(()=>{{const l=T.plek({i});return T.scherm(l.x,l.y+5,0)}})()'); await pg.mouse.click(x, y); await pg.wait_for_timeout(200); moet('tik op de gekozen plant sluit hem', await E('T.sel') is None); await kies(i); await pg.click('#wijs-22'); moet('balkje kiest de plant', await E('T.wijs') == 22); moet('aantal stekken op de knop', (await pg.inner_text('#knipn')).strip() == str(await E('T.knipbaar(T.st.pots[T.sel].p)')))
        # glas: één stek kiezen en eruit halen
        i = await nr(101); await kies(i); await past('glas'); await pg.click('#wijs-103'); await pg.click('#eruit'); await rust(pg); moet('alleen de gekozen stek uit het glas', [k['id'] for k in (await P(i))['glas']['k']] == [101, 102] and 103 in await los())
        # één plant verkopen, en een stek die nog vastzit
        i = await nr(21); await kies(i); await past('plant'); await pg.click('#sell'); await pg.click('#wijs-22'); await past('verkopen'); await pg.click('#deze'); await rust(pg); moet('één plant te koop', [k['id'] for k in (await P(i))['p']['k']] == [21, 23] and await E('T.st.markt.length') == 1)
        await pg.click('#sell'); await pg.click('#stuk'); await rust(pg); await E("document.querySelectorAll('.knipk')[1].click()"); await rust(pg); await past('stek-verkopen'); await pg.click('#verkoopstuk'); await rust(pg); moet('stek van de plant te koop', await E('T.st.markt.length') == 2); await E('T.DO.snijuit();T.acted()')
        # stekken knippen
        await kies(await nr(31)); n = len(await los()); await pg.click('#knip'); await rust(pg); await E("document.querySelectorAll('.knipk')[0].click()"); await rust(pg); await past('knippen'); await pg.click('#snijd'); await rust(pg); moet('stek geknipt', len(await los()) == n + 1); k0 = await E('T.sel'); await E('T.DO.klaarknip();T.acted()'); await rust(pg); moet('je blijft bij de plant na het knippen', await E('T.sel') == k0 and not await E('T.inricht'))
        # plant uit de pot en in een lege pot
        await kies(await nr(71)); await pg.click('#uitpot'); await rust(pg); moet('plant in de inventory', 71 in await los() and not await E('T.inricht')); await E('T.dicht()'); await pg.click('#stekken'); await rust(pg); await pg.click("[id='hand-los.71']"); await past('in-je-hand'); leeg = await E('T.st.pots.findIndex(q=>!q.p&&!q.t&&q.r===1)'); await E(f'T.tap({leeg})'); await rust(pg); moet('plant weer in een pot', await nr(71) >= 0 and 71 not in await los())
    if wil('inventory'):
        # vasthouden klapt niks open; slepen naar de doos bergt op, en uit het open vlak sleep je hem terug en weer erin
        midden = lambda q: E("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", q); pak = lambda i: E(f'(()=>{{const l=T.plek({i});return T.scherm(l.x,l.y+5,0)}})()')
        async def sleep(a, b, tel=0): await pg.mouse.move(*a); await pg.mouse.down(); await pg.wait_for_timeout(tel); await pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, steps=6); await pg.mouse.move(*b, steps=6); await pg.wait_for_timeout(150); await pg.mouse.up(); await rust(pg)
        await E('T.dicht();T.dicht()'); await rust(pg); await E('T.naar(41)'); await rust(pg); i = await nr(41); a = await pak(i); await pg.mouse.move(*a); await pg.mouse.down(); await pg.wait_for_timeout(600); moet('vasthouden klapt niks open', not await pg.is_visible('#panel')); await pg.mouse.up(); await rust(pg)
        await sleep(a, await midden('#stekken'), 600); moet('opgeborgen in de doos', await nr(41) < 0 and await E('T.st.inv.vol.length') == 1)
        await pg.click('#stekken'); await rust(pg); await past('inventory'); r = await E("(()=>{const r=document.querySelector('#panel').getBoundingClientRect();return [r.left,r.right]})()"); g = [await pak(j) for j in range(len(await E('T.st.pots.map(q=>1)')))]; moet('geen pot onder de inventory', w > 600 or all(x < r[0] or x > r[1] for x, _ in g), r)
        vrij = [j for j, (x, y) in enumerate(g) if 30 < x < r[0] - 30 and 90 < y < h - 20 and await E(f'!T.st.pots[{j}].t')]; doel = g[vrij[len(vrij) // 2]]; await E("document.getElementById('hand-vol.0').scrollIntoView({block:'center'})"); await sleep(await midden("[id='hand-vol.0']"), [doel[0], doel[1]]); ok = await nr(41) >= 0; moet(f'{w} uit de inventory gesleept', ok and await E('T.inricht'), [doel, ok, await E('T.inricht'), await E("document.querySelector('#toastt').textContent"), await E('T.st.inv.vol.length')])
        if ok: await sleep(await pak(await nr(41)), await midden('#panel .invkop')); moet('weer in de inventory gesleept', await nr(41) < 0 and await E('T.st.inv.vol.length') == 1)
        # alles ligt los: elke stek een eigen vakje, potten in hun eigen deel, en één slepen of verkopen raakt er maar één
        n = len(await los()); moet('elke stek een eigen vakje', await E("document.querySelectorAll('.inv [id^=\"hand-los\"]').length") == n, n); eerste = (await los())[-1]; await pg.click(f"[id='hand-los.{eerste}']"); await pg.click('#verkoopstek'); await rust(pg); moet('maar één stek verkocht', len(await los()) == n - 1 and eerste not in await los())
        await pg.click('#invvak-potten'); moet('potten apart', await E("[...document.querySelectorAll('.inv button')].every(b=>/^hand-(pot|glas|bak|plank)/.test(b.id))")); await past('inventory-potten'); moet('verdienste per uur', await E('T.perUur()') > 0); await pg.click('#invvak-planten')
        await E('T.dicht()'); await rust(pg)
    if wil('radar'):
        # radar in de kaart, en het kruisje in de kaart
        await kies(await nr(51)); await pg.click('#radar'); await rust(pg); moet('radar aan', await pg.is_visible('#kijkuit')); await past('radar'); await pg.click('#kijkuit'); await rust(pg); await pg.click('#sluit'); moet('kruisje sluit de kaart', await E('T.sel') is None)
    if wil('kopen'):
        # wat je koopt, en kopen en meteen verkopen geeft nooit winst
        for s in await E('Object.keys(T.SOORTEN)'): await E(f"T.st.los=[];T.st.geld=999999;T.DO.buy('{s}')"); k, v, c = await E(f"[T.st.los[0],T.stekWaarde(T.st.los[0]),T.SOORTEN['{s}'].koop]"); moet(f'{s} kopen', await E('T.st.los.length') == 1 and v < c and k['w'] == (1 if s in ('pilea', 'calathea', 'spat') else 0) and bool(k.get('kn')) == (s in ('alocasia', 'retic', 'loco')), [k, v, c])
    if wil('soorten'):
        # de nieuwste soorten: knippen of delen, wortelen, en in een pot zetten
        vol = await E("T.st.pots.findIndex(q=>!q.p&&!q.t)")
        for s in ('trad', 'zenzi', 'spat'):
            await E(f"(()=>{{T.st.los=[];T.st.pots[{vol}].p={{s:'{s}',k:[{{id:7001,g:1.1,b:0}}{",{id:7002,g:.3,u:1,mo:7001,b:0}" if s == 'spat' else ''}],n:1}};T.acted()}})()"); await rust(pg); await kies(vol); await rust(pg); await pg.click('#knip'); await rust(pg); await past('knippen-' + s); await E("document.querySelectorAll('.knipk')[1 % document.querySelectorAll('.knipk').length].click()"); await rust(pg); await pg.click('#snijd'); await rust(pg); moet(s + ' gestekt', await E('T.st.los.map(k=>k.s)') == [s], await E('T.st.los')); await E('T.DO.snijuit();T.acted()'); await rust(pg)
        await E(f"T.st.pots[{vol}].p=null;T.st.los=[];T.acted()"); await rust(pg)
        await E('T.acted()')
        # de Loco: één keer te koop zodra hij is aangeslagen, groeit altijd door, met grotere en kleinere bladeren
        await E(f"(()=>{{Math.random0=Math.random;Math.random=()=>.5;const s=T.st;s.los=[];s.eens={{}};s.geld=999999;T.DO.buy('loco');const k=s.los[0];T.DO.buy('loco');window.L1=[s.los.length,s.geld];s.los=[];T.DO.buy('loco');window.L2=s.los.length;const e=s.los.pop();s.pots[{vol}].p={{s:'loco',k:[{{id:e.id,g:.08,b:0,q:0}}]}};s.run=90000;s.t-=90000*1000;T.advance();Math.random=Math.random0;T.DO.buy('loco');T.acted()}})()"); await rust(pg); await kies(vol); await rust(pg); k = (await P(vol))['p']['k'][0]
        moet('Loco maar één keer te koop', await E('[window.L1[0],window.L2,T.st.los.length,T.st.eens.loco.ok]') == [1, 1, 0, 1], await E('[window.L1,window.L2,T.st.los.length,T.st.eens]')); moet('Loco blijft groeien', k['n'] > 30 and len(k['bl']) > 30, k.get('n')); moet('Loco past onder de plank', await E(f'PLANT.locoHoog(T.st.pots[{vol}].p.k[0])') < 73); moet('Loco heeft knolletjes', len(k.get('c', [])) in (1, 2), k.get('c')); moet('geen knop Leeftijd', not await pg.is_visible('#oud')); await past('loco'); await pg.click('#radar'); await rust(pg); await past('loco-radar'); await pg.click('#pakknol') if await pg.is_visible('#pakknol') else None
        await E(f"T.DO.kijkuit();T.dicht();T.dicht();T.st.pots[{vol}].p=null;T.st.los=[];T.st.run=0;T.acted()"); await rust(pg)
        # hooguit 10 van een soort in de grond; stekken in water mogen altijd
        r = await E("(()=>{const o=JSON.stringify(T.st),t=[];T.st.inv.vol=[];for(const [s,id] of [['monstera',9000],['pilea',9100],['pothos',9200]]){for(const q of T.st.pots)if(!q.t)q.p=null;const P=T.st.pots.filter(q=>!q.t);for(let i=0;i<3;i++)P[i].p={s,k:[0,1,2].map(j=>({id:id+i*3+j,g:.3,b:0}))};for(const z of [50,51]){T.st.los=[{id:id+z,s,g:.3,w:1}];T.zet(s,T.st.pots.findIndex(q=>!q.t&&!q.p))}t.push(T.inGrond(s))}T.neem(JSON.parse(o));return t})()"); moet('hooguit 10 in de grond, ook common', r == [10, 10, 10], r); await rust(pg)
    if wil('shop'):
        # info op de kaart zelf, en het deel Potten
        await E("T.open('shop')"); await rust(pg); await pg.click('#info-pothos'); moet('info op de kaart', await pg.is_visible('#kaart-pothos .feit')); await past('shop-info'); await pg.click('#info-pothos'); moet('info weer dicht', not await pg.is_visible('#kaart-pothos .feit')); await pg.click('#duim-zamio'); await pg.wait_for_timeout(300); moet('naar de zamio', await E("document.querySelector('.duimen [aria-current=true]').id") == 'duim-zamio'); await pg.click('#tab-potten'); await pg.click('#duim-glas'); await pg.wait_for_timeout(900); n = await E('T.st.inv.glas'); await pg.click('#koop-glas'); moet('glas gekocht', await E('T.st.inv.glas') == n + 1); await past('shop-potten'); await E('T.dicht()')
    if wil('bloei'):
        # bloeien op de gewone klok: 1 uur in bloei, verwelken, eraf, en later een nieuwe; een volgroeide plant laat zijn gele bladeren vallen
        moet('bloeit 1 uur, verwelkt en komt terug', await E("(()=>{const q=T.st.pots.find(q=>q.p&&q.p.s==='hoya'),k=q.p.k[0],P=PLANT,n=(k.z||k.id)&&0,z=x=>{const s=P.bloemStand('pilea',{id:5,g:1,bd:x},0,1,1);return [+(s.q>0),+(s.open>.5),+(s.welk>0)].join('')};return [z(600),z(1700),z(5200),z(5400),z(5600),z(5600+P.bloeiRonde('pilea',{id:5}))].join()==='100,110,110,111,000,000'&&P.bloemStand('pilea',{id:5,g:1,bd:P.bloeiRonde('pilea',{id:5})+3000},0,1,1).open===1})()"))
        moet('bloeiklok loopt zonder growth', await E("(()=>{const q=T.st.pots.find(q=>q.p&&q.p.s==='hoya'),k=q.p.k.find(k=>PLANT.bloeit('hoya',k));if(!k)return 'geen';T.st.run=0;const a=k.bd;T.st.t-=3600e3;T.advance();return Math.abs(k.bd-a-3600)<5})()"))
        moet('nieuwe scheut na knippen', await E("PLANT.knip('coleus',{id:31,g:.8},4,1).rest.cut.some(c=>c[2]===1)&&PLANT.knip('pilea',{id:31,g:1,cut:[[9,1.2,1]]},12,1).rest.cut[0][2]===1"))
    if wil('nieuw'):
        # orbea en hoya kerrii: waarde, hooguit 12 orbea's, orbea wortelt niet in water, en knippen houdt alles bij elkaar
        moet('prijzen orbea en kerrii', await E("[T.waarde({s:'orbea',k:[{id:17,g:1}]}),T.waarde({s:'kerrii',k:[{id:17,g:1}]}),T.SOORTEN.orbea.slot,T.SOORTEN.kerrii.slot]") == [2500, 3000, 25000, 30000], await E("[T.waarde({s:'orbea',k:[{id:17,g:1}]}),T.waarde({s:'kerrii',k:[{id:17,g:1}]})]"))
        for soort in ('orbea', 'kerrii'):
            await E(f"(()=>{{T.dicht();T.dicht();T.st.run=0;window.BEWAAR=JSON.stringify(T.st.pots);window.BL=JSON.stringify(T.st.los);const i=T.st.pots.findIndex(q=>!q.t&&q.p);T.st.pots[i].p={{s:'{soort}',k:[{{id:7001,g:1,b:0}},{{id:7002,g:.8,b:0}}]}};T.st.los=[];T.acted();T.tap(i)}})()"); await rust(pg); await past(soort)
            await pg.click('#knip'); await rust(pg); await E("document.querySelectorAll('.knipk')[1].click()"); await rust(pg); await past(soort + '-knippen'); await pg.click('#snijd'); await rust(pg); k = (await E('T.st.los'))[0]; moet(f'{soort} geknipt', k['s'] == soort and k['w'] == 0, k)
            await E(f"(()=>{{T.dicht();T.dicht();const q=T.st.pots.find(q=>q.p&&q.p.s==='{soort}');q.p=null;T.acted()}})()"); await rust(pg)
            await E(f"(()=>{{const i=T.st.pots.findIndex(q=>!q.t&&!q.p);T.zet('{soort}',i)}})()"); await rust(pg); moet(f'{soort} wortelt direct in de aarde', await E(f"T.st.pots.some(q=>q.p&&q.p.s==='{soort}'&&q.p.k.length===1&&q.p.k[0].w<1)"))
            await E("(()=>{T.dicht();T.dicht();T.st.pots=JSON.parse(BEWAAR);T.st.los=JSON.parse(BL);T.acted()})()"); await rust(pg)
    if wil('instellingen'):
        # bankafschrift en standaard leeftijd
        await E("T.dicht();T.st.bank=[];T.DO.buy('pothos');T.DO.koop('glas');T.st.markt=[{s:'hoya',naam:'Hoya Flamingo Dream stek',m:70,t:Date.now()-5}];T.advance();T.acted()"); moet('alles op het bankafschrift', await E('T.st.bank.map(b=>b.m)') == [70, -300, -250], await E('T.st.bank')); await pg.click('#money'); await rust(pg); moet('drie regels', await E("document.querySelectorAll('.bank div').length") == 3); await past('bank')
        await E("T.dicht();T.open('instel')"); await rust(pg); await E("(()=>{const e=document.querySelector('#stdoud');e.value=1.4;e.dispatchEvent(new Event('input',{bubbles:true}))})()"); moet('standaard leeftijd', await E("[T.oudVan({s:'pilea',k:[]}),T.oudVan({s:'pilea',k:[],oud:.8})]") == [1.4, .8]); await past('instellingen'); await E('delete T.st.std;T.dicht()')
    if wil('opslaan'):
        # shop, groeien, opslaan
        await E("T.dicht();T.open('shop')"); await rust(pg); await pg.screenshot(path=f'{UIT}{w}-shop.png'); moet('shopfotos geladen', await E("[...document.querySelectorAll('.reel img,.duimen img')].every(i=>i.naturalWidth>0)")); await E('T.dicht()')
        await E('T.st.run=9000;T.st.t-=9000*1000;T.advance();T.acted()'); await rust(pg); v = await E('JSON.stringify([T.st.pots.map(q=>[q.p,q.glas]),T.st.los,T.st.inv],(k,v)=>k=="bd"||k=="rt"?0:v)'); await pg.reload(); await rust(pg); moet('zelfde tuin na opnieuw openen', v == await E('JSON.stringify([T.st.pots.map(q=>[q.p,q.glas]),T.st.los,T.st.inv],(k,v)=>k=="bd"||k=="rt"?0:v)'))
    moet('geen foutmeldingen', not pg.fouten, pg.fouten[:3]); await pg.context.close()
async def main():
    t = time.time()
    async with async_playwright() as p:
        b = await browser(p)
        await asyncio.gather(*(ronde(b, w) for w in BREED))
        await b.close()
    print('GOED' if not fout else 'NIET GOED', f'- {goed} van {goed + fout} in {time.time() - t:.0f} s'); sys.exit(bool(fout))
asyncio.run(main())
