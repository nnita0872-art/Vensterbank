"""Eén overzichtsplaat van een soort, om zelf te bekijken: 10 stadia (kolommen) x 6 verschillende planten (rijen). Gaat buiten het spel om en is daardoor snel.
   python3 test/plaat.py soort          -> test/uit/plaat-soort.png, en test/uit/dichtbij-soort.png (voet, aanhechting en blad van dichtbij)"""
import sys, time
from hulp import *
JS = '''([s,dicht])=>{const S=dicht?520:230,G=dicht?[.35,.7,1,1.3]:[.05,.1,.2,.35,.5,.7,.85,1,1.3,1.6],Z=dicht?[17,230]:[17,48,230,404,777,999],P=PLANT;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(S,S);R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor('#a9d3e6');const sc=new THREE.Scene(),l=new THREE.DirectionalLight('#fff8ec',1.7);l.position.set(-50,90,80);sc.add(l,new THREE.HemisphereLight('#fff','#c9c2b2',2.1));
const e=new THREE.Scene();e.background=new THREE.Color('#9a948a');const pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(e,.02).texture;
const uit=document.createElement('canvas');uit.width=S*G.length;uit.height=S*Z.length;const x=uit.getContext('2d');x.font='15px sans-serif';const c=new THREE.PerspectiveCamera(18,1,10,900);
Z.forEach((z,r)=>G.forEach((g,k)=>{const o=new THREE.Group();const pl=P.plant(s,[{id:z,g}],{planken:[0],l:60,r:60,buren:[],fijn:dicht});o.add(P.pot(r),pl);P.dikte(o,dicht);sc.add(o);const d=new THREE.Box3().setFromObject(o),m=new THREE.Vector3(),q=new THREE.Vector3();d.getCenter(m);d.getSize(q);let h=Math.max(q.x,q.y)*1.08,y=m.y,X=m.x;if(dicht){h=Math.max(9,Math.min(16,q.y*.5));y=10+h*.32;X=0}const a=h/2/Math.tan(9*Math.PI/180);c.position.set(X,y+a*.14,a);c.lookAt(X,y,0);R.render(sc,c);x.drawImage(R.domElement,k*S,r*S,S,S);x.fillStyle='#123';x.fillText(Math.round(g*100)+'%',k*S+6,r*S+18);sc.remove(o);P.weg(o)}));return uit.toDataURL('image/png')}'''
async def main():
    import base64; s = sys.argv[1]; t = time.time()
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(); await pg.set_content('<canvas></canvas>'); await pg.add_script_tag(path=REPO + 'three.min.js'); await pg.add_script_tag(path=REPO + 'planten.js')
        for naam, d in (('plaat', False), ('dichtbij', True)):
            u = await pg.evaluate(JS, [s, d]); f = f'{UIT}{naam}-{s}.png'; open(f, 'wb').write(base64.b64decode(u.split(',')[1])); print(f)
        await b.close(); print(f'{time.time() - t:.0f} s')
asyncio.run(main())
