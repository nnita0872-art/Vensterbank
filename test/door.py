"""Gaan er bladeren door stengels of door elkaar? Telt het per soort, over jonge, volwassen, oude en volle potten.
   python3 test/door.py [soort ...]"""
import sys, time
from hulp import *
JS = '''([s,stijl,max])=>{Object.assign(PLANT.STIJL,stijl||{});const uit={};for(const [naam,n,G] of [['alleen',1,[.35,.7,1,1.6]],['volle pot',max,[.5,1,1.6]]]){let st=0,bl=0,k=0,t=0;for(const g of G)for(const z of [17,230,999]){const o=PLANT.plant(s,Array.from({length:n},(_,i)=>({id:z+i*31,g:g*(1-i*.1),...(i&&(s==='pilea'||s==='calathea')?{u:1,mo:z}:{})})),{planken:[0],l:60,r:60,buren:[],wind:PLANT.nieuweWind()});const d=doorheen([{o}]);st+=d.steel.length;bl+=d.blad.length;k++;t+=d.bladeren;PLANT.weg(o)}uit[naam]=[st/k,bl/k,t/k].map(x=>+x.toFixed(1))}return uit}'''
MAX = {'pothos': 5, 'pilea': 5, 'monstera': 3, 'calathea': 4, 'zamio': 1, 'alocasia': 3, 'coleus': 2, 'hoya': 3, 'calli': 2, 'retic': 2, 'spat': 5, 'zenzi': 1, 'trad': 5, 'loco': 3, 'kerrii': 2, 'orbea': 2}
async def main():
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(); await pg.set_content('<canvas></canvas>')
        for f in ('three.min.js', 'planten.js', 'test/door.js'): await pg.add_script_tag(path=REPO + f)
        a = sys.argv[1:]; stijl = json.loads(a.pop()) if a and a[-1].startswith('{') else {}
        print(f'{"gemiddeld per pot":18}{"alleen: door steel / blad / aantal":>40}{"volle pot: door steel / blad / aantal":>44}')
        for s in a or SOORTEN:
            t = time.time(); r = await pg.evaluate(JS, [s, stijl, MAX.get(s, 2)]); print(f'{s:18}{str(r["alleen"]):>40}{str(r["volle pot"]):>44}   {time.time() - t:.0f} s')
        await b.close()
if __name__ == '__main__': asyncio.run(main())
