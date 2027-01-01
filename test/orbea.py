"""Meet bij de orbea of er iets door elkaar gaat: stengel door stengel, stengel of bloem door de pot, bloem door stengel. En of hij vloeiend groeit.
   python3 test/orbea.py [A|B|C]"""
import sys, json
from hulp import *
JS = '''([v])=>{const P=PLANT;if(v)P.STIJL.orbea=v;const uit={};const potR=y=>y<8.2?4.55+Math.max(0,y-.2)*.1266:6.3;
const kijk=(tk,naam)=>{const o=P.plant('orbea',tk,{planken:[0],l:60,r:60,buren:[],wind:P.nieuweWind()}),[b,s]=o.children.filter(m=>m.isMesh),p=s.geometry.attributes.position.array,d=[...o.userData.stuk[1],p.length/3],st=[];let pot=0,ss=0,bs=0,bp=0,hoog=0,breed=0;
 for(let i=0;i<d.length-1;i++){const n=d[i+1]-d[i];if(n<100||(n-1)%24)continue;const rij=[];for(let k=d[i];k<d[i+1]-1;k+=24){let x=0,y=0,z=0;for(let q=0;q<24;q++){x+=p[(k+q)*3]/24;y+=p[(k+q)*3+1]/24;z+=p[(k+q)*3+2]/24}let R=9;for(let q=0;q<24;q++)R=Math.min(R,Math.hypot(p[(k+q)*3]-x,p[(k+q)*3+1]-y,p[(k+q)*3+2]-z));rij.push([x,y,z,R]);for(let q=0;q<24;q++){const X=p[(k+q)*3],Y=p[(k+q)*3+1],Z=p[(k+q)*3+2],r=Math.hypot(X,Z);hoog=Math.max(hoog,Y);breed=Math.max(breed,Math.abs(X));if(Y<10.45&&r>5.55&&r<potR(Y)+.05)pot++}}st.push(rij)}
 for(let i=0;i<st.length;i++)for(let j=0;j<i;j++){let m=0;for(const a of st[i])if(a[1]>9.6)for(const c of st[j]){const q=(a[3]+c[3])*1.02-Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]);if(q>m)m=q}if(m>.05)ss++}
 const bv=b?b.geometry.attributes.position:null;if(bv)for(let i=0;i<bv.count;i++){const x=bv.getX(i),y=bv.getY(i),z=bv.getZ(i),r=Math.hypot(x,z);if(y<10.5&&r<potR(y))bp++;let in_=0;for(const t of st)for(const a of t)if(Math.hypot(x-a[0],y-a[1],z-a[2])<a[3]*1.15){in_=1;break}bs+=in_}
 const punten=(b?bv.count:0)+p.length/3;P.weg(o);return{naam,stengels:st.length,pot,ss,bs,bp,bloem:bv?bv.count:0,hoog:+hoog.toFixed(1),breed:+breed.toFixed(1),punten}};
const l=[];for(const g of [.35,.7,1,1.3,1.6])for(const z of [17,48,230,404,777,999,1234,5001]){l.push(kijk([{id:z,g}],'1x '+z+' '+g));l.push(kijk([{id:z,g},{id:z+31,g:g*.9}],'2x '+z+' '+g))}
/* vloeiend groeien: grootste sprong van een punt tussen twee heel kleine stapjes */
let sprong=0,bij='';for(const z of [17,230,999]){let vorig=null;for(let g=.3;g<1.6;g+=.0015){const o=P.plant('orbea',[{id:z,g}],{planken:[0],l:60,r:60,buren:[]}),s=new THREE.Box3().setFromObject(o),n=[s.min.x,s.max.x,s.max.y,s.min.z,s.max.z];if(vorig)n.forEach((q,i)=>{const e=Math.abs(q-vorig[i]);if(e>sprong){sprong=e;bij=z+' bij '+g.toFixed(3)}});vorig=n;P.weg(o)}}
return{l,sprong,bij}}'''
async def main():
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(); await pg.set_content('<canvas></canvas>'); await pg.add_script_tag(path=REPO + 'three.min.js'); await pg.add_script_tag(path=REPO + 'planten.js')
        r = await pg.evaluate(JS, [(sys.argv + [None])[1]]); l = r['l']
        for wat in ('1x', '2x'):
          l = [x for x in r['l'] if x['naam'][:2] == wat]; print(wat)
          for k, t in (('ss', 'stengel door stengel'), ('pot', 'punten van stengels in de potrand'), ('bp', 'punten van bloemen in de pot'), ('bs', 'punten van bloemen in een stengel')):
              e = sorted((x for x in l if x[k]), key=lambda x: -x[k]); print(f"{t}: {sum(x[k] for x in e)} bij {len(e)} van {len(l)} potten", [(x['naam'], x[k]) for x in e[:6]])
        l = r['l']; print('hoogste', max(x['hoog'] for x in l), 'breedste', max(x['breed'] for x in l), 'meeste punten', max(x['punten'] for x in l), 'bloempunten', sum(x['bloem'] for x in l)); print('grootste sprong', round(r['sprong'], 3), r['bij']); await b.close()
asyncio.run(main())
