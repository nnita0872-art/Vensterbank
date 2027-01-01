"""Zijn de bestaande planten nog precies gelijk? Vergelijkt planten.js met de versie in git, punt voor punt en kleur voor kleur.
   python3 test/planten.py [ref] [soort ...]     ref is standaard origin/main. Een soort die je expres verandert, hoort hier dus 'ANDERS' te geven en de rest niet."""
import sys, time
from hulp import *
JS = '''([soorten])=>{const uit={};const som=(h,a)=>{for(let i=0;i<a.length;i++)h=Math.imul(h^(Math.round(a[i]*1e4)|0),16777619);return h};
const vorm=g=>{let h=7,n=0;g.traverse(m=>{if(!m.isMesh)return;for(const k of ['position','uv','color','aW']){const a=m.geometry.attributes[k];if(a){h=som(h,a.array);n+=a.count}}if(m.geometry.index)h=som(h,m.geometry.index.array)});return n+':'+h};
const blad=g=>{const r=[];g.traverse(m=>{const t=m.isMesh&&m.material;if(!t)return;r.push(t.roughness,t.bumpScale,t.color?t.color.getHex():0);for(const k of ['map','alphaMap','bumpMap']){const c=t[k]&&t[k].image;if(c&&c.getContext){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=7;for(let i=0;i<d.length;i+=4)h=Math.imul(h^(d[i]|d[i+1]<<8|d[i+2]<<16),16777619);r.push(h)}}});return r.join()};
const A=window.OUD,B=window.PLANT;
for(const s of soorten){const fout=[];let n=0;const kijk=(naam,f)=>{n++;let a,b;try{a=f(A)}catch(e){a='oud: '+e.message}try{b=f(B)}catch(e){b='nieuw: '+e.message}if(a!==b)fout.push(naam)};
 if((()=>{try{A.plant(s,[{id:1,g:.5}]);return false}catch(e){return true}})()){uit[s]=['NIEUW'];continue}
 kijk('bladtekening',P=>blad(P.plant(s,[{id:29,g:1}])));
 for(const g of [.05,.1,.2,.35,.5,.7,.85,1,1.3,1.6]){for(const z of [17,230,999])kijk('groei '+g+' plant '+z,P=>vorm(P.plant(s,[{id:z,g}])));
  kijk('pot met 3, groei '+g,P=>vorm(P.plant(s,[0,1,2].map(i=>({id:60+i*7,g:g*(1-i*.1),...(i?{u:1,mo:60}:{})})),{planken:[0,40],l:40,r:40,buren:[]})));
  kijk('wortels, groei '+g,P=>{const t=[{id:17,g}];return vorm(P.onder(s,t,P.plant(s,t).userData.starts))});}
 for(const w of [.2,.6,1])kijk('stek in water '+w,P=>vorm(P.glas(s,[{id:5,g:.2,w},{id:6,g:.3,w}])));
 kijk('nodes',P=>[.1,.5,1,1.5].map(g=>P.nodes(s,{id:17,g})).join());
 kijk('knippen',P=>{const t={id:17,g:1},o=P.plant(s,[t],{planken:[0],l:40,r:40,buren:[],snij:{keus:null}}),l=o.userData.punten.filter(p=>p.m);return l.map(p=>{const r=P.knip(s,t,p.m,1);return JSON.stringify(r)+vorm(P.plant(s,[{...t,...r.rest}]))+vorm(P.stek(s,{id:900,w:0,...P.eigen(s,t),...r.stek}))}).join()});
 uit[s]=[n,...fout]}return uit}'''
async def main():
    a = sys.argv[1:]; ref = a.pop(0) if a and a[0] not in SOORTEN else 'origin/main'; t = time.time()
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(); await pg.set_content('<canvas></canvas>'); await pg.add_script_tag(path=REPO + 'three.min.js')
        await pg.add_script_tag(content=git('planten.js', ref)); await pg.evaluate('window.OUD=window.PLANT'); await pg.add_script_tag(content=open(REPO + 'planten.js').read())
        fout = 0
        for s in a or SOORTEN:
            r = (await pg.evaluate(JS, [[s]]))[s]
            if r[0] == 'NIEUW': print(f'  {s}: nieuw, nog niets om mee te vergelijken'); continue
            fout += len(r) > 1; print(f'  {s}: ' + (f'gelijk ({r[0]} controles)' if len(r) == 1 else f'ANDERS bij {len(r) - 1} van {r[0]}: ' + ', '.join(r[1:6])))
        await b.close(); print(('GOED' if not fout else f'{fout} soort(en) veranderd'), f'- vergeleken met {ref} in {time.time() - t:.0f} s'); sys.exit(bool(fout))
asyncio.run(main())
