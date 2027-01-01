import sys; pass
from hulp import *
import base64
JS='''([rijen,kol,S,H,cm,midY])=>{const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(2);R.setSize(S,H);R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor('#a9d3e6');
const e=new THREE.Scene();e.background=new THREE.Color('#9a948a');const v=(w,h,k,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.1),new THREE.MeshBasicMaterial({color:new THREE.Color(...k)}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};v(7,6,[3,3.1,3.1],-4,4,5);v(5,4,[3,3.2,3.4],0,2,-6);const env=new THREE.PMREMGenerator(R).fromScene(e,.02).texture;
const uit=document.createElement('canvas');uit.width=S*2*kol.length;uit.height=H*2*rijen.length;const x=uit.getContext('2d'),log=[];
window.PUNT=rijen[0].punt;rijen.forEach((st,r)=>{Object.assign(PLANT.STIJL,st);kol.forEach(([s,pots,g],k)=>{const sc=new THREE.Scene();sc.environment=env;const l=new THREE.DirectionalLight('#fff8ec',1.7);l.position.set(-70,150,130);sc.add(l,new THREE.HemisphereLight('#fff','#c9c2b2',2.1));const hout=new THREE.Mesh(new THREE.BoxGeometry(400,1.4,16.5),new THREE.MeshStandardMaterial({color:'#59402f',roughness:.8}));hout.position.set(0,-.7,PLANT.POT.rand-8.25);sc.add(hout);
 const X=pots.map((_,i)=>(i-(pots.length-1)/2)*19),gr=[],al=[];const W=pots.map(()=>PLANT.nieuweWind());for(let ro=0;ro<(st.schoon?3:1);ro++)pots.forEach((n,i)=>{W[i].pas=null;const buren=X.map((a,j)=>({x:a-X[i],y:0,glas:false,vlak:gr[j]?gr[j].o.userData.vlak:null})).filter((_,j)=>j!==i);const o=PLANT.plant(s,Array.from({length:n},(_,q)=>({id:400+i*57+q*31,g:g*(1-q*.08)})),{planken:[0,-60],l:60+X[i],r:60-X[i],buren,wind:W[i],fijn:true,direct:1});gr[i]={o,x:X[i]}});gr.forEach(({o},i)=>{const G=new THREE.Group();G.add(PLANT.pot([3,4,0,1][i]),o);G.position.x=X[i];sc.add(G)});
 const d=doorheen(gr);{const t={};d.steel.forEach(p=>{t[p.wat]=(t[p.wat]||0)+1});log.push([r,g,d.steel.length,d.blad.length,d.bladeren,t]);}if(window.PUNT)d.steel.forEach(p=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.25),new THREE.MeshBasicMaterial({color:'red',depthTest:false}));b.renderOrder=9;b.position.set(p[0],p[1],p[2]);sc.add(b)});const c=new THREE.PerspectiveCamera(20,S/H,10,900),a=cm/2/Math.tan(10*Math.PI/180);c.position.set(0,midY+a*.13,a);c.lookAt(0,midY,0);R.render(sc,c);x.drawImage(R.domElement,k*S*2,r*H*2)})});return [uit.toDataURL('image/png'),JSON.stringify(log)]}'''
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg=await b.new_page(); await pg.set_content('<canvas></canvas>')
    for f in ('three.min.js','planten.js','test/door.js'): await pg.add_script_tag(path=REPO+f)
    a=json.loads(sys.argv[1]); u,l=await pg.evaluate(JS,a); open(sys.argv[2],'wb').write(base64.b64decode(u.split(',')[1])); print('rij, groei, door steel, door blad, bladeren',l); await b.close()
asyncio.run(main())
