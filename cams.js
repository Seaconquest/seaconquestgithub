// Six sample exterior cameras. One small 3D property, seen from six places, drawn live. No real camera feeds.
import * as T from './three.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
export const VIEWS=[
 {n:'Front door',p:[2.3,3.05,9.9],l:[-.7,1.15,5.2],f:58},
 {n:'Driveway',p:[2.2,4.3,6.3],l:[8.2,.4,14.6],f:62},
 {n:'Side gate',p:[-9.4,3.3,-4.6],l:[-11.6,.9,3.2],f:62},
 {n:'Patio',p:[8.6,3.5,-5.6],l:[-.6,.5,-9.2],f:60},
 {n:'Pool',p:[-9.6,4.6,-6],l:[1,-.3,-14.2],f:58},
 {n:'Dock',p:[.2,3.7,-20.6],l:[7.4,.7,-28.6],f:58},
 {n:'Doorbell',p:[.75,2.0,8.35],l:[-.45,1.32,6],f:50}];
const tex=(w,h,draw,rx=1,ry=1,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const speck=(base,cols,n,a,sz=[1,3])=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.globalAlpha=rr(a*.3,a);g.fillStyle=cols[i%cols.length];const s=rr(...sz);g.fillRect(rnd()*w,rnd()*h,s,s*rr(.6,2))}g.globalAlpha=1};
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});

export function create(canvas){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setClearColor(0,0);
 const S=new T.Scene(),W=new T.Group();S.add(W);
 const add=(geo,mat,x=0,y=0,z=0,o={})=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);if(o.s)m.scale.set(...o.s);m.castShadow=o.c!==false;m.receiveShadow=o.v!==false;(o.to||W).add(m);return m};
 const box=(w,h,d,mat,x,y,z,o)=>add(new T.BoxGeometry(w,h,d),mat,x,y+h/2,z,o);
 // ---- sky, one for dusk and one for night
 const sky=(stops,stars)=>tex(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h*.56);stops.forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);
  if(stars){g.fillStyle='#fff';for(let i=0;i<420;i++){g.globalAlpha=rr(.15,.9);const s=rr(.4,1.5);g.fillRect(rnd()*w,rnd()*h*.45,s,s)}g.globalAlpha=1}
  else for(let i=0;i<60;i++){const x=rnd()*w,y=h*rr(.27,.47),l=rr(50,210),k=g.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,i%3?'rgba(255,176,120,.32)':'rgba(120,70,110,.34)');k.addColorStop(1,'rgba(255,170,120,0)');g.save();g.translate(x,y);g.scale(l,rr(3,10));g.fillStyle=k;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore()}
  g.fillStyle=stars?'#0a0f1c':'#3a3540';g.fillRect(0,h*.52,w,h)});
 const skies=[sky([[0,'#16305f'],[.5,'#3f5c96'],[.68,'#8a7fa8'],[.8,'#d98f86'],[.9,'#f3a56a'],[1,'#ffcf8a']]),sky([[0,'#02040c'],[.6,'#0a1430'],[1,'#22335c']],true)];
 const pm=new T.PMREMGenerator(R),envs=skies.map(t=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide})));return pm.fromScene(s,.01).texture});
 const dome=new T.Mesh(new T.SphereGeometry(150,40,20),new T.MeshBasicMaterial({map:skies[0],side:T.BackSide,fog:false,toneMapped:true}));dome.rotation.y=2;S.add(dome);
 S.fog=new T.Fog('#d9a58c',45,150);
 const sun=new T.DirectionalLight('#ffbf86',3.4);sun.position.set(-24,15,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.09;sun.target.position.set(0,0,-7);S.add(sun,sun.target);
 const hemi=new T.HemisphereLight('#8fa4d8','#55503c',.7);S.add(hemi);
 const lamp=(c,i,d,x,y,z)=>{const p=new T.PointLight(c,i,d,1.7);p.position.set(x,y,z);p.userData.i=i;S.add(p);return p};
 const lamps=[lamp('#ffc98a',14,9,-1,2.75,6.5),lamp('#ffc27a',12,11,6,3.1,7.4),lamp('#ffb066',12,11,-1,2.6,-7),lamp('#ffcf95',9,10,4.6,2.6,-27),lamp('#ffcf95',7,9,-10.4,2.9,1)],fire=lamp('#ff7a2a',13,8,.6,.9,-10);
 const poolL=lamp('#4fe0ff',10,12,-1,.6,-15.5);
 // ---- materials
 const stucco=M('#e9e2d6',{map:tex(256,256,speck('#fff',['#d8d2c8','#f7f3ec'],5000,.35),4,2)}),
 dark=M('#26282b',{roughness:.5,metalness:.4}),
 plank=(a,b,n,rx,ry)=>tex(256,256,(g,w,h)=>{for(let i=0;i<n;i++){const y=i*h/n;g.fillStyle=i%2?a:b;g.fillRect(0,y,w,h/n);for(let k=0;k<26;k++){g.globalAlpha=.13;g.fillStyle=k%2?'#2c1606':'#e8b887';g.fillRect(rnd()*w,y+rnd()*h/n,rr(30,160),1)}g.globalAlpha=1;g.fillStyle='rgba(20,10,4,.75)';g.fillRect(0,y,w,2)}},rx,ry),
 wood=M('#ffffff',{map:plank('#a87d58','#956c49',8,1,1),roughness:.6}),deck=M('#ffffff',{map:plank('#a08468','#93775b',8,3,3),roughness:.75}),
 stone=M('#ffffff',{map:tex(512,512,(g,w,h)=>{g.fillStyle='#5b554c';g.fillRect(0,0,w,h);for(let y=0;y<16;y++){let x=-rnd()*40;while(x<w){const q=rr(28,84),c=rr(120,186)|0;g.fillStyle=`rgb(${c},${c*.94|0},${c*.85|0})`;g.fillRect(x,y*32,q-3,29);x+=q}}},1.4,1.4),roughness:.95}),
 conc=M('#ffffff',{map:tex(512,512,(g,w,h)=>{speck('#b3aea5',['#8f8a82','#cdc8be','#7f7a72'],9000,.28)(g,w,h);g.strokeStyle='rgba(60,55,50,.55)';g.lineWidth=3;g.strokeRect(0,0,w,h)},1,1)}),
 pave=(rx,ry)=>{const m=conc.clone();m.map=conc.map.clone();m.map.repeat.set(rx,ry);return m},
 lawn=M('#ffffff',{map:tex(512,512,speck('#6d8f42',['#5b7d36','#86a652','#769a48','#4d6d2e','#9cb566'],26000,.5,[1,4]),12,12),roughness:1}),
 asphalt=M('#ffffff',{map:tex(256,256,speck('#3b3c40',['#2b2c30','#55565a'],6000,.5),14,3),roughness:.9}),
 leaf=M('#ffffff',{map:tex(256,256,speck('#35531f',['#28431a','#587a30','#6f8f3f','#1d3414'],5200,.75,[3,8]),2,2),roughness:.95}),
 room=(k)=>tex(256,192,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffe2a8');q.addColorStop(1,'#c98440');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(120,66,28,.34)';if(k){g.fillRect(24,96,90,96);g.fillRect(140,40,64,50);g.fillRect(150,120,80,72)}else{g.fillRect(0,130,150,62);g.fillRect(176,60,14,132);g.beginPath();g.arc(183,56,26,Math.PI,0);g.fill()}g.fillStyle='rgba(255,244,214,.55)';g.fillRect(0,0,16,h);g.fillRect(w-16,0,16,h)}),
 glass=[0,1].map(k=>{const t=room(k);return new T.MeshStandardMaterial({color:'#20262c',roughness:.06,metalness:.1,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.95})}),
 bulb=new T.MeshBasicMaterial({color:'#ffe0a8'}),black=M('#141414',{roughness:.45}),white=M('#f4f2ee',{roughness:.35}),cushion=M('#e6e0d2'),blue=M('#2d4f6d');
 const win=(w,h,x,y,z,k=0,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;W.add(g);add(new T.PlaneGeometry(w,h),glass[k],0,h/2,.03,{to:g,c:false});[[w+.12,.08,0,0],[w+.12,.08,0,h],[.08,h,-w/2,h/2],[.08,h,w/2,h/2]].forEach(([a,b,X,Y])=>add(new T.BoxGeometry(a,b,.12),dark,X,Y,.03,{to:g}));for(let i=1;i<Math.round(w/1.5);i++)add(new T.BoxGeometry(.05,h,.08),dark,-w/2+i*w/Math.round(w/1.5),h/2,.04,{to:g})};
 const glowT=tex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,210,140,.9)');q.addColorStop(.35,'rgba(255,190,110,.32)');q.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),glowM=new T.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55,polygonOffset:true,polygonOffsetFactor:-4});
 const glow=(x,y,z,s)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),glowM);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);W.add(m)};
 const path=(x,z,y=0)=>{add(new T.CylinderGeometry(.03,.03,.5,8),black,x,y+.25,z);add(new T.CylinderGeometry(.11,.14,.06,12),black,x,y+.53,z);add(new T.CylinderGeometry(.08,.08,.05,10),bulb,x,y+.48,z,{c:false});glow(x,y+.03,z,2.3)};
 // ---- ground
 const G=(w,d,m,x,y,z)=>{const q=add(new T.PlaneGeometry(w,d),m,x,y,z,{c:false,r:[-Math.PI/2,0,0]});return q};
 G(130,38,lawn,0,0,-2);G(130,8,asphalt,0,.01,21);G(130,1.8,pave(58,1),0,.05,16.1);box(130,.12,.25,conc,0,0,17.05);
 for(let i=-15;i<16;i++)G(2,.14,M('#d9c25a'),i*4.2,.02,21);
 G(130,40,lawn,0,0,45);
 G(6.4,9.2,pave(3,4),6.2,.03,10.7);
 for(let i=0;i<8;i++)box(1.9,.07,.86,conc,-1+Math.sin(i*.5)*.18,0,6.9+i*1.07);
 // ---- house
 box(12,3.2,10,stucco,-3,0,0);box(9.4,2.9,8.4,stucco,-3.3,3.4,-.2);box(6.6,3.1,10.4,stucco,6.2,0,.4);
 box(12.9,.26,11.3,dark,-3,3.2,.1);box(10.6,.24,9.8,dark,-3.3,6.3,-.2);box(7.4,.26,11.6,dark,6.2,3.1,.4);
 box(3.5,3.2,.16,stone,-6.9,0,5.03);box(2.7,2.9,.1,wood,-6.1,3.4,4.06);box(2.5,3.2,.14,wood,-2.95,0,5.02);
 win(2.6,1.7,-6.9,.95,5.12,0);win(3.5,1.7,-1.6,4,4.06,1);win(1.6,1.7,-6.1,4,4.13,0);win(1.7,2.3,2,.45,5.02,1);
 // garage door
 const gd=M('#ffffff',{map:tex(256,256,(g,w,h)=>{g.fillStyle='#3a3d41';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle='#4a4e53';g.fillRect(6,i*51+4,w-12,43)}}),roughness:.5});box(4.9,2.4,.1,gd,6.2,0,5.62);for(let i=0;i<4;i++)add(new T.PlaneGeometry(.95,.32),glass[0],4.55+i*1.1,2.12,5.69,{c:false});
 // front door and porch
 box(1.25,2.5,.1,M('#ffffff',{map:plank('#7a3f1c','#6d3515',6,1,1),roughness:.4}),-.7,.12,5.03);box(.05,1.2,.07,M('#d8d8d8',{metalness:.9,roughness:.25}),-.25,.8,5.12);
 add(new T.PlaneGeometry(.42,2.4),glass[0],.28,1.35,5.02,{c:false});box(3.6,.12,2,conc,-.6,0,6);box(4.4,.16,2.5,wood,-.6,2.95,6.2);box(.14,2.95,.14,dark,-2.6,0,7.2);box(.14,2.95,.14,dark,1.4,0,7.2);
 [-1.7,.5].forEach(x=>add(new T.CylinderGeometry(.09,.09,.03,14),bulb,x,2.94,6.1,{c:false}));box(.13,.26,.05,black,.72,1.15,5.03);const bellLed=add(new T.TorusGeometry(.035,.009,8,20),new T.MeshBasicMaterial({color:'#4fb4ff'}),.72,1.23,5.09,{c:false});
 box(1,.02,.6,M('#5d4634'),-.7,.12,5.75);
 [[-2.1,5.6],[1.05,5.6]].forEach(([x,z])=>{add(new T.CylinderGeometry(.3,.22,.6,18),M('#33363a',{roughness:.5}),x,.42,z);add(new T.IcosahedronGeometry(.42,2),leaf,x,.98,z)});
 // back of house
 win(5.6,2.5,-4.6,.15,-5.03,0,Math.PI);win(3,2.5,1.1,.15,-5.03,1,Math.PI);win(3.4,1.7,-5.4,4,-4.43,1,Math.PI);win(2.6,1.7,-1,4,-4.43,0,Math.PI);win(3.2,2.2,6.2,.4,-4.83,1,Math.PI);
 win(1.6,1.3,-9.03,1.1,-1.6,1,-Math.PI/2);
 G(19,5.6,deck,0,.06,-7.8);
 for(const x of[-3.8,-.4,3])for(const z of[-6.2,-9.7])box(.16,2.8,.16,dark,x,.05,z);for(const z of[-6.2,-9.7])box(7.4,.2,.16,dark,-.4,2.85,z);for(let i=0;i<15;i++)box(.07,.15,4.1,wood,-3.9+i*.5,3.05,-7.95);
 for(let i=0;i<=12;i++){const x=-3.8+i*.567,s=Math.abs(((i%6)-3)/3);add(new T.SphereGeometry(.045,8,8),bulb,x,2.62+.18*s*s,-9.7,{c:false})}
 const sofa=(x,z,ry,w=2.3)=>{const g=new T.Group();g.position.set(x,.06,z);g.rotation.y=ry;W.add(g);const b=(a,h,d,m,X,Y,Z)=>add(new T.BoxGeometry(a,h,d),m,X,Y+h/2,Z,{to:g});b(w,.26,.9,wood,0,.08,0);b(w-.1,.2,.8,cushion,0,.34,.03);b(w,.5,.16,cushion,0,.4,-.36);b(.14,.42,.9,wood,-w/2,.1,0);b(.14,.42,.9,wood,w/2,.1,0);b(.4,.34,.14,blue,-w/3,.54,-.2);b(.4,.34,.14,M('#d5a13a'),w/3,.54,-.2)};
 sofa(-1.4,-7.1,0);sofa(-3.2,-8.7,Math.PI/2,1.9);sofa(1.6,-8.2,-Math.PI/2,1.5);
 add(new T.CylinderGeometry(.62,.5,.4,28),stone,-.8,.27,-8.7);
 add(new T.CylinderGeometry(.7,.56,.42,32),stone,.6,.27,-11.2-.0);fire.position.set(.6,.95,-11.2);const flames=[...Array(7)].map((_,i)=>add(new T.ConeGeometry(.1,.55,7),new T.MeshBasicMaterial({color:i%2?'#ffb347':'#ff7a2a',transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),.6+Math.cos(i*.9)*.24*(i>0),.7,-11.2+Math.sin(i*.9)*.24*(i>0),{c:false,v:false}));glow(.6,.09,-11.2,4.5);
 G(17,8.8,pave(8,4),-.5,.045,-14.6);
 // dining set and grill
 box(1.9,.06,.95,wood,6.1,.72,-7.8);[[5.4,-8.1],[6.8,-8.1],[5.4,-7.5],[6.8,-7.5]].forEach(([x,z])=>box(.06,.7,.06,dark,x,.05,z));[[5.6,-8.7,0],[6.6,-8.7,0],[5.6,-6.9,1],[6.6,-6.9,1]].forEach(([x,z,b])=>{box(.46,.07,.46,cushion,x,.45,z);box(.46,.5,.05,wood,x,.5,z+(b?.22:-.22));for(const a of[-.19,.19])for(const c of[-.19,.19])box(.035,.42,.035,dark,x+a,.05,z+c)});
 // ---- pool
 const nT=(rx,ry)=>{const N=128,H=new Float32Array(N*N);for(let k=0;k<16;k++){const a=Math.round(rr(-5,5)),b=Math.round(rr(-5,5)),p=rnd()*TAU,q=1/(1+Math.hypot(a,b));for(let y=0;y<N;y++)for(let x=0;x<N;x++)H[y*N+x]+=q*Math.sin((a*x+b*y)/N*TAU+p)}
  const t=tex(N,N,g=>{const d=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],dy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x],i=(y*N+x)*4;d.data[i]=128-dx*330;d.data[i+1]=128-dy*330;d.data[i+2]=255;d.data[i+3]=255}g.putImageData(d,0,0)},rx,ry,false);return t};
 const pn=nT(3,2),sn=nT(46,24);
 const caust=tex(256,256,(g,w,h)=>{g.fillStyle='#0f8fa8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(170,255,255,.5)';for(let i=0;i<70;i++){g.lineWidth=rr(1,3.4);g.beginPath();const x=rnd()*w,y=rnd()*h,r=rr(9,26);g.ellipse(x,y,r,r*rr(.5,1),rnd()*3,0,TAU);g.stroke()}},3,1.6);
 const pool=G(10.4,4.6,new T.MeshStandardMaterial({color:'#0a3c48',roughness:.07,normalMap:pn,normalScale:new T.Vector2(.35,.35),emissive:'#ffffff',emissiveMap:caust,emissiveIntensity:.62}),-1,.07,-15.2);
 [[10.9,.35,0,2.45],[10.9,.35,0,-2.45],[.35,5.2,5.35,0],[.35,5.2,-5.35,0]].forEach(([w,d,x,z])=>box(w,.14,d,M('#d8d1c2'),-1+x,0,-15.2+z));
 [[-7.6,-13.2],[-7.6,-15],[-7.6,-16.8]].forEach(([x,z])=>{const g=new T.Group();g.position.set(x,.06,z);g.rotation.y=Math.PI/2;W.add(g);add(new T.BoxGeometry(.75,.12,1.5),cushion,0,.34,.2,{to:g});add(new T.BoxGeometry(.75,.12,.85),cushion,0,.6,-.82,{to:g,r:[.75,0,0]});add(new T.BoxGeometry(.8,.06,1.9),wood,0,.25,0,{to:g});for(const a of[-.32,.32])for(const b of[-.8,.8])add(new T.BoxGeometry(.06,.25,.06),wood,a,.12,b,{to:g})});
 const umb=(x,z)=>{add(new T.CylinderGeometry(.035,.035,2.6,8),wood,x,1.3,z);add(new T.ConeGeometry(1.5,.55,8,1,true),new T.MeshStandardMaterial({color:'#f3ead8',side:T.DoubleSide,roughness:.9}),x,2.55,z)};umb(-7.9,-14.1);
 // ---- seawall, bay and dock
 box(130,1.3,.5,stone,0,-1.15,-21.2);box(130,.14,.75,conc,0,.1,-21.2);
 const sea=add(new T.PlaneGeometry(240,120),new T.MeshStandardMaterial({color:'#0f3a4c',roughness:.16,metalness:.15,normalMap:sn,normalScale:new T.Vector2(.16,.16)}),0,-.75,-81,{c:false,r:[-Math.PI/2,0,0]});
 for(let i=0;i<46;i++){const h=rr(1.2,5),x=-75+i*3.3+rr(-1,1);box(rr(2,4.4),h,2,M(i%3?'#4b4a5a':'#5d5562'),x,-.7,-112+rr(-4,4),{c:false});for(let k=0;k<2;k++)add(new T.PlaneGeometry(.34,.28),bulb,x+rr(-1.2,1.2),rr(0,h-1),-106.5,{c:false,v:false})}
 for(let i=0;i<14;i++){const m=add(new T.SphereGeometry(rr(9,17),16,8),M('#4d4a63'),-80+i*12.5,-6,-135,{c:false,s:[1.6,.8,.5]});m.receiveShadow=false}
 G(2.3,13,deck,4.6,.16,-27.4).castShadow=true;box(2.3,.18,13,wood,4.6,-.04,-27.4);
 for(let z=-22;z>=-33.6;z-=2.9)for(const x of[3.35,5.85]){add(new T.CylinderGeometry(.15,.15,2.7,12),M('#5a4632'),x,-.1,z);add(new T.CylinderGeometry(.16,.16,.06,12),white,x,1.27,z)}
 for(const z of[-23.4,-27.7,-32]){add(new T.CylinderGeometry(.06,.06,.7,8),dark,3.65,.5,z);add(new T.BoxGeometry(.15,.14,.15),bulb,3.65,.9,z,{c:false});glow(4.2,.2,z,2.8)}
 // motor yacht: hull lofted from stern (0) to bow (1)
 const yacht=new T.Group();yacht.position.set(8.7,-.75,-28.2);W.add(yacht);
 {const L=11.5,B=1.75,n=26,pts=[],idx=[],row=7;for(let i=0;i<=n;i++){const s=i/n,b=B*(s<.45?1:Math.pow(1-Math.pow((s-.45)/.55,2.1),.8)),sh=1.35+.75*s*s,z=-L/2+L*s;
   [[-b,sh,.35*s],[-b*.96,.62+.3*s,.12*s],[-b*.74*(1-.25*s),-.05,-.35*s],[0,-.42+.3*s*s,-.55*s],[b*.74*(1-.25*s),-.05,-.35*s],[b*.96,.62+.3*s,.12*s],[b,sh,.35*s]].forEach(([x,y,d])=>pts.push(x,y,z+d));if(i<n)for(let k=0;k<row-1;k++){const a=i*row+k,c=a+row;idx.push(a,a+1,c,a+1,c+1,c)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();const hull=M('#f7f7f5',{roughness:.18,side:T.DoubleSide});add(g,hull,0,0,0,{to:yacht});
  const dg=[],di=[];for(let i=0;i<=n;i++){const o=i*row*3;dg.push(pts[o]*.97,pts[o+1]-.08,pts[o+2],-pts[o]*.97,pts[o+1]-.08,pts[o+2]);if(i<n){const a=i*2;di.push(a,a+2,a+1,a+1,a+2,a+3)}}const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(dg,3));d.setIndex(di);d.computeVertexNormals();add(d,M('#b98a5a',{side:T.DoubleSide}),0,0,0,{to:yacht});
  box(3.4,1.3,.08,hull,0,.05,-L/2,{to:yacht});
  const side=(p,w,m,y)=>{const q=new T.Shape();p.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));const e=new T.ExtrudeGeometry(q,{depth:w,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});e.rotateY(-Math.PI/2);e.translate(w/2,y,0);return add(e,m,0,0,0,{to:yacht})};
  const smoked=new T.MeshStandardMaterial({color:'#0c1116',roughness:.05,metalness:.3,emissive:'#ffb866',emissiveIntensity:.22});
  side([[-3.4,0],[-3.1,1.25],[1.1,1.25],[2.7,0]],2.3,hull,1.35);side([[-2.9,.42],[-2.8,1.02],[1.28,1.02],[2.02,.42]],2.44,smoked,1.35);side([[-4.6,0],[-4.5,.12],[1.3,.12],[1.5,0]],2.7,hull,2.62);
  side([[-2.2,0],[-2.1,.42],[.5,.42],[1,0]],1.9,hull,2.75);side([[.15,.4],[-.15,.95],[-.1,.95],[.35,.4]],1.7,smoked,2.75);side([[-2.6,0],[-2.05,1.35],[-1.7,1.35],[-1.9,0]],2.1,hull,2.75);box(2.2,.07,2.6,white,0,4.08,-1.4,{to:yacht});add(new T.CylinderGeometry(.42,.42,.16,20),white,0,4.27,-1.9,{to:yacht});add(new T.CylinderGeometry(.02,.03,1.6,6),white,.7,4.9,-2.2,{to:yacht});
  for(let i=0;i<8;i++){const s=.52+i*.06,b=B*Math.pow(1-Math.pow((s-.45)/.55,2.1),.8)*.92;for(const k of[-1,1])add(new T.CylinderGeometry(.018,.018,.65,6),M('#dcdcdc',{metalness:.9,roughness:.2}),k*b,1.35+.75*s*s+.32,-L/2+L*s+.35*s,{to:yacht})}
  add(new T.SphereGeometry(.05,8,8),bulb,.7,5.72,-2.2,{to:yacht,c:false});for(const z of[-3,-.5,2])add(new T.CapsuleGeometry(.14,.5,4,10),blue,-1.9,.75,z,{to:yacht});
  yacht.rotation.y=Math.PI}
 // small skiff
 // ---- neighbours, so the street has a horizon
 const roofM=M('#6b4a3c'),wallC=['#d9cbb4','#c9d0d2','#e2d3c2','#cfc4b0'],hood=(x,z,ry,k)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;W.add(g);const m=M(wallC[k%4]);box(11,3.2,8,m,0,0,0,{to:g});box(6.4,2.7,7,m,k%2?-2:2,3.2,0,{to:g});const rf=(w,d,h,X,Y)=>{const c=new T.ConeGeometry(.7071,1,4);c.rotateY(Math.PI/4);add(c,roofM,X,Y+h/2,0,{to:g,s:[w+1,h,d+1]})};rf(11,8,1.7,0,3.2);rf(6.4,7,1.7,k%2?-2:2,5.9);for(const X of[-3.6,0,3.6])add(new T.PlaneGeometry(1.7,1.3),glass[k%2],X,1.7,4.02,{to:g,c:false});add(new T.PlaneGeometry(2,1.2),glass[(k+1)%2],k%2?-2:2,4.6,3.52,{to:g,c:false})};
 [[-27,33],[-10,34],[7,33],[24,34],[41,33],[-44,34]].forEach(([x,z],i)=>hood(x,z,Math.PI,i));[[-28,0],[-45,1],[30,0],[47,1]].forEach(([x,z],i)=>hood(x,z,0,i+1));
 const treeG=new T.IcosahedronGeometry(1.7,3);{const p=treeG.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).multiplyScalar(1+.12*Math.sin(p.getX(i)*5)*Math.sin(p.getY(i)*6)+.08*Math.sin(p.getZ(i)*9));p.setXYZ(i,v.x,v.y,v.z)}treeG.computeVertexNormals()}
 const tree=(x,z,k)=>{add(new T.CylinderGeometry(.14*k,.2*k,2.4*k,8),M('#5b4631'),x,1.2*k,z);add(treeG,leaf,x,3.2*k,z,{s:[k,k*.95,k]});add(treeG,leaf,x+.9*k,2.7*k,z+.4*k,{s:[k*.65,k*.6,k*.65]})};
 [[-18.6,30,1.2],[-1.5,28,1],[15.5,29,1.25],[32,29,1.1],[-35,29,1.1],[19,6,1.2],[20.5,-7,1.4],[-19,3,1.2],[-20,-12,1.5],[18,-17,1.1],[-34,-14,1.4],[38,-13,1.4],[-21,13.6,1.05],[22,14,1]].forEach(a=>tree(...a));
 // ---- plants
 const frond=tex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<64;i++){const x=10+i*3.75,l=30*Math.sin(Math.PI*Math.min(1,(i+5)/66))**.55;for(const s of[-1,1]){g.strokeStyle=['#4f7030','#64873c','#3c5a24'][i%3];g.lineWidth=2.6;g.beginPath();g.moveTo(x,32);g.quadraticCurveTo(x+7,32+s*l*.6,x+15,32+s*l);g.stroke()}}g.strokeStyle='#8d9a50';g.lineWidth=3;g.beginPath();g.moveTo(0,32);g.lineTo(w,32);g.stroke()}),frM=new T.MeshStandardMaterial({map:frond,alphaTest:.35,side:T.DoubleSide,roughness:.8}),bark=M('#ffffff',{map:tex(64,256,(g,w,h)=>{for(let i=0;i<22;i++){g.fillStyle=i%2?'#8a7355':'#75603f';g.fillRect(0,i*12,w,12);g.fillStyle='#4d3d27';g.fillRect(0,i*12,w,2)}},1,2)}),palms=[];
 const frG=new T.PlaneGeometry(2.7,.95,9,2);{const p=frG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1.35,y=p.getY(i);p.setXYZ(i,x*.93,.42*x-.3*x*x-Math.abs(y)*.35,y)}frG.computeVertexNormals()}
 const palm=(x,z,h,k=1)=>{const g=new T.Group();g.position.set(x,0,z);W.add(g);const bx=rr(-.5,.5),bz=rr(-.4,.4),c=new T.CatmullRomCurve3([V(0,0,0),V(bx*.2,h*.4,bz*.2),V(bx,h,bz)]);add(new T.TubeGeometry(c,12,.15*k,9),bark,0,0,0,{to:g});const cr=new T.Group();cr.position.set(bx,h,bz);g.add(cr);for(let i=0;i<19;i++){const q=new T.Group();q.rotation.set(0,i*2.4,0);const m=add(frG,frM,0,0,0,{to:q,r:[0,0,.75-i*.075],s:[k,k,k]});cr.add(q)}palms.push(cr)};
 [[-7.6,9.8,5.6],[2.35,13.2,6.6],[10.9,9,5.2],[-13.6,-9,6.2],[8.9,-12.4,5.6],[9.6,-17.8,6.8],[-12.6,-18.4,6],[-12.3,13.4,6.6],[14.8,-6,6.4],[13,-15,4.8]].forEach(a=>palm(...a));
 const bushG=new T.IcosahedronGeometry(.5,4);{const p=bushG.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+.1*Math.sin(v.x*17)*Math.sin(v.y*19+1)+.09*Math.sin(v.z*23+v.x*9));p.setXYZ(i,v.x,v.y,v.z)}bushG.computeVertexNormals()}
 const spots=[];const line=(x0,z0,x1,z1,n,s=1)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):0;spots.push([x0+(x1-x0)*t+rr(-.15,.15),z0+(z1-z0)*t+rr(-.12,.12),s*rr(.8,1.35)])}};
 line(-8.6,6,-3.3,6,8);line(1.7,5.7,2.6,5.7,2,.8);line(2.55,7,2.55,14.6,9,.8);line(10,6.6,10,14.8,9,1);line(-13.6,-4,-13.6,3.4,9,1.2);line(-8,-20.3,1,-20.3,12,1);line(8.6,-10.6,8.6,-19.6,9,1.1);line(10.3,-5.6,10.3,-9.8,5,1.2);line(-14.5,14.6,-3,14.9,16,.9);line(-10.4,-13,-10.4,-19,7,1.1);
 const bi=new T.InstancedMesh(bushG,leaf,spots.length),mt=new T.Matrix4(),col=new T.Color();spots.forEach(([x,z,s],i)=>{mt.compose(V(x,.36*s,z),new T.Quaternion().setFromEuler(new T.Euler(0,rnd()*6,0)),V(s,s*rr(.8,1.15),s));bi.setMatrixAt(i,mt);bi.setColorAt(i,col.setHSL(.22+rnd()*.07,.35,rr(.62,.95)))});bi.castShadow=bi.receiveShadow=true;W.add(bi);
 const fl=new T.InstancedMesh(new T.SphereGeometry(.055,6,5),M('#ffffff',{roughness:.6}),spots.length*7);let fi=0;spots.forEach(([x,z,s],i)=>{for(let k=0;k<7;k++){const a=rnd()*TAU,b=rr(.15,1.1),q=.54*s;mt.makeTranslation(x+Math.cos(a)*Math.sin(b)*q,.36*s+Math.cos(b)*q,z+Math.sin(a)*Math.sin(b)*q);fl.setMatrixAt(fi,mt);fl.setColorAt(fi++,col.set(i%3?'#f2efe6':'#e0567a'))}});W.add(fl);
 const bladeG=new T.ConeGeometry(.016,.2,3);bladeG.translate(0,.1,0);const NB=5200,bl=new T.InstancedMesh(bladeG,M('#7b9a40'),NB);for(let i=0;i<NB;i++){let x,z;if(i<2400){x=rr(-9,2.2);z=rr(7,14.8);if(Math.abs(x+1)<1.15)x-=2.6}else if(i<3500){x=rr(-13.4,-9.9);z=rr(-4,4)}else{x=rr(-9,8);z=rr(-20.6,-19.2)}mt.compose(V(x,0,z),new T.Quaternion().setFromEuler(new T.Euler(rr(-.4,.4),0,rr(-.4,.4))),V(1,rr(.6,1.5),1));bl.setMatrixAt(i,mt);bl.setColorAt(i,col.setHSL(.23+rnd()*.05,.4,rr(.4,.8)))}bl.receiveShadow=true;W.add(bl);
 for(let i=0;i<5;i++){path(-2.35,7.4+i*1.75);path(.4,8.2+i*1.75)}[[-5.8,-12.2],[4.8,-12.2],[4.8,-18.3],[-6.2,-18.6]].forEach(a=>path(...a));
 // ---- side yard: fence and gate
 for(let i=0;i<34;i++)box(.09,1.85,.32,wood,-14.3,0,-8+i*.36);const fr=(x0,x1)=>{for(let x=x0;x<x1;x+=.2)box(.17,1.85,.06,wood,x,0,4.4)};fr(-14.2,-12.3);fr(-10.7,-9.05);const gate=new T.Group();gate.position.set(-12.25,0,4.4);W.add(gate);for(let i=0;i<8;i++)add(new T.BoxGeometry(.15,1.75,.05),wood,.1+i*.19,.95,0,{to:gate});add(new T.BoxGeometry(1.5,.09,.07),dark,.76,1.55,.04,{to:gate});add(new T.BoxGeometry(1.5,.09,.07),dark,.76,.35,.04,{to:gate});[-12.38,-10.68].forEach(x=>{box(.18,2.1,.18,dark,x,0,4.4);add(new T.BoxGeometry(.22,.16,.22),bulb,x,2.2,4.4,{c:false})});glow(-11.5,.05,4,3.6);
 for(let i=0;i<9;i++)box(1.5,.06,.72,conc,-11.5+(i%2?.08:-.08),0,-3.9+i*.92);
 [[-9.45,-.9],[-9.45,2]].forEach(([x,z])=>box(.62,1.05,.62,M(z>0?'#33553a':'#2f3f55',{roughness:.6}),x,0,z));
 // ---- cars
 const car=(c)=>{const g=new T.Group(),paint=new T.MeshPhysicalMaterial({color:c,roughness:.25,metalness:.55,clearcoat:1,clearcoatRoughness:.08}),ex=(p,w,m,b=.09)=>{const s=new T.Shape();s.moveTo(...p[0]);p.slice(1).forEach(q=>q.length>2?s.quadraticCurveTo(...q):s.lineTo(...q));const e=new T.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:14});e.translate(0,0,-w/2+b);return add(e,m,0,0,0,{to:g})};
  ex([[-2.2,.38],[-2.28,.62,-2.2,.9],[-2.05,1.02],[-1.2,1.08],[.95,1.04],[2,.88,2.2,.72],[2.28,.4],[2.1,.34],[-2.1,.34]],1.86,paint);const gl=new T.MeshStandardMaterial({color:'#0b0f13',roughness:.04,metalness:.4});ex([[-1.75,1.04],[-1.35,1.5,-.6,1.56],[.05,1.55,.35,1.42],[1.2,1.04]],1.56,gl,.12);ex([[-1.2,1.53],[-.6,1.6,-.1,1.56],[.2,1.5],[-.1,1.49],[-1.1,1.49]],1.34,paint,.05);
  for(const x of[-1.4,1.42])for(const z of[-.84,.84]){add(new T.CylinderGeometry(.36,.36,.24,26),black,x,.36,z,{to:g,r:[Math.PI/2,0,0]});add(new T.CylinderGeometry(.22,.22,.26,10),M('#b9bcc0',{metalness:.9,roughness:.25}),x,.36,z,{to:g,r:[Math.PI/2,0,0]});for(const q of[0,1]){const sp=add(new T.BoxGeometry(.4,.05,.27),black,x,.36,z,{to:g,c:false});sp.userData.q=q;(g.spokes=g.spokes||[]).push(sp)}}
  for(const z of[-.66,.66]){add(new T.BoxGeometry(.06,.1,.4),new T.MeshBasicMaterial({color:'#fff4d8'}),2.3,.68,z,{to:g,c:false});(g.tails=g.tails||[]).push(add(new T.BoxGeometry(.06,.1,.44),new T.MeshBasicMaterial({color:'#ff2b20'}),-2.32,.8,z,{to:g,c:false}))}W.add(g);return g};
 const parked=car('#8f1a1f');parked.position.set(7.4,.03,11.2);parked.rotation.y=-Math.PI/2;const passing=car('#29436b');
 // coming home: the red car leaves its spot, then drives in from the street and parks facing the garage
 const PATH=new T.CatmullRomCurve3([V(-11,.03,19.3),V(-5,.03,19.3),V(0,.03,19.25),V(3.6,.03,18.6),V(6.4,.03,16.6),V(7.3,.03,14),V(7.4,.03,12.6),V(7.4,.03,11)]),LEN=PATH.getLength();let arrT=-1,due=0;const beam=add(new T.PlaneGeometry(6.5,4.2),new T.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.8,polygonOffset:true,polygonOffsetFactor:-6}),4.6,.06,0,{to:parked,c:false,v:false,r:[-Math.PI/2,0,0]});beam.visible=false;
 const inbound=t=>{const k=Math.min(1,(t-arrT)/6),e=1-Math.pow(1-k,2.1),p=PATH.getPointAt(e),d=PATH.getTangentAt(e);parked.position.copy(p);parked.rotation.y=Math.atan2(-d.z,d.x);parked.spokes.forEach(s=>s.rotation.z=-e*LEN/.36+s.userData.q*Math.PI/2);parked.tails.forEach(m=>{m.material.color.set(k>.45&&k<1?'#ff5a4a':'#a81812');m.scale.set(1,k>.45&&k<1?1.5:1,1)});beam.visible=k<1;if(k>=1)arrT=-1};
 // ---- people and a dog
 const person=(shirt,pants,hold)=>{const g=new T.Group(),k=M('#d9a27c'),s=M(shirt),p=M(pants),limb=(m,r,l,x,y)=>{const j=new T.Group();j.position.set(x,y,0);add(new T.CapsuleGeometry(r,l,5,10),m,0,-l/2-r*.4,0,{to:j});g.add(j);return j};
  add(new T.CapsuleGeometry(.19,.36,6,14),s,0,1.2,0,{to:g,s:[1.1,1,.72]});add(new T.SphereGeometry(.125,18,14),k,0,1.68,0,{to:g,s:[.92,1.12,1]});add(new T.SphereGeometry(.135,18,10,0,TAU,0,1.45),M('#2c1d12'),0,1.7,-.012,{to:g});add(new T.CylinderGeometry(.055,.06,.12,10),k,0,1.53,0,{to:g});
  if(hold){add(new T.CylinderGeometry(.14,.145,.08,16),s,0,1.79,0,{to:g});add(new T.BoxGeometry(.2,.02,.14),s,0,1.755,.16,{to:g});add(new T.BoxGeometry(.42,.3,.32),M('#b98a56'),0,1.17,.36,{to:g});add(new T.BoxGeometry(.43,.05,.33),M('#e2cfa8'),0,1.17,.36,{to:g})}
  const l=[limb(p,.085,.62,-.105,.86),limb(p,.085,.62,.105,.86)],a=[limb(s,.06,.46,-.27,1.4),limb(s,.06,.46,.27,1.4)];add(new T.SphereGeometry(.016,8,8),black,-.045,1.7,.12,{to:g});add(new T.SphereGeometry(.016,8,8),black,.045,1.7,.12,{to:g});l.forEach(j=>add(new T.BoxGeometry(.12,.09,.27),black,0,-.8,.05,{to:j}));if(hold)a.forEach((j,i)=>{j.rotation.x=-1.05;j.rotation.z=i?-.2:.2});W.add(g);
  g.walk=(ph,on)=>{const q=on?Math.sin(ph)*.55:0;l[0].rotation.x=q;l[1].rotation.x=-q;if(!hold){a[0].rotation.x=-q*.8;a[1].rotation.x=q*.8}g.position.y=on?Math.abs(Math.cos(ph))*.03:0};g.arms=a;return g};
 const visitor=person('#7a4a22','#4a3520',true),guest=person('#e8e4da','#2f4766');
 const dog=(()=>{const g=new T.Group(),m=M('#c89a5a');add(new T.CapsuleGeometry(.14,.42,6,12),m,0,.46,0,{to:g,r:[Math.PI/2,0,0]});add(new T.SphereGeometry(.13,14,12),m,0,.68,.38,{to:g});add(new T.CapsuleGeometry(.055,.1,4,8),m,0,.64,.52,{to:g,r:[Math.PI/2,0,0]});add(new T.SphereGeometry(.03,8,8),black,0,.66,.61,{to:g});for(const x of[-.09,.09])add(new T.BoxGeometry(.04,.16,.09),M('#8a6232'),x*1.4,.68,.34,{to:g});g.l=[[-.08,.22],[.08,.22],[-.08,-.22],[.08,-.22]].map(([x,z])=>{const j=new T.Group();j.position.set(x,.42,z);add(new T.CapsuleGeometry(.035,.3,4,8),m,0,-.2,0,{to:j});g.add(j);return j});g.t=new T.Group();g.t.position.set(0,.55,-.32);add(new T.CapsuleGeometry(.03,.28,4,8),m,0,.12,-.1,{to:g.t,r:[-.7,0,0]});g.add(g.t);W.add(g);return g})();
 // ---- timeline, 44 s loop
 const LOOP=44,route=[V(-1,0,15.2),V(-1.05,0,11),V(-.85,0,8),V(-.35,.1,6.05)],curve=new T.CatmullRomCurve3(route);let held=false,tNow=0,moving=Array(6).fill(false),night=false;
 const step=t=>{tNow=t;const u=t%LOOP;
  let k=0,on=false,back=false;if(held){k=1}else if(u>3&&u<12){k=(u-3)/9;on=true}else if(u>=12&&u<19)k=1;else if(u>=19&&u<28){k=1-(u-19)/9;on=back=true}
  visitor.visible=held||(u>3&&u<28);const p=curve.getPointAt(k),d=curve.getTangentAt(k);visitor.walk(t*6.2,on);visitor.position.x=p.x;visitor.position.z=p.z;visitor.position.y+=Math.max(0,.12-Math.max(0,p.z-6.6)*.2);visitor.rotation.y=back?Math.atan2(-d.x,-d.z):on?Math.atan2(d.x,d.z):held?Math.PI*.12+Math.sin(t*.8)*.12:Math.PI*.92+Math.sin(t*.7)*.1;
  const c1=((u-8)/6),c2=((u-31)/6),ca=c1>0&&c1<1?c1:c2>0&&c2<1?1-c2:-1;if(due){arrT=due>1?t-6:t;due=0}const inb=arrT>=0;if(inb)inbound(t);passing.visible=ca>=0&&!inb;passing.position.set(-34+68*Math.max(ca,0),.01,ca===c1?19.3:22.7);passing.rotation.y=c1>0&&c1<1?0:Math.PI;
  const dg=u>20&&u<30?(u-20)/10:-1;dog.visible=dg>=0;dog.position.set(-11.5+Math.sin(u*1.3)*.4,0,3.4-dg*8.6);dog.rotation.y=Math.PI+Math.cos(u*1.3)*.15;dog.l.forEach((j,i)=>j.rotation.x=Math.sin(t*11+(i%3?0:Math.PI))*.5);dog.t.rotation.z=Math.sin(t*14)*.5;
  const g=u>14&&u<36?(u-14)/22:-1;guest.visible=g>=0;const gx=7.6-12.4*Math.max(g,0);guest.walk(t*5.6,true);guest.position.x=gx;guest.position.z=-12.35;guest.rotation.y=-Math.PI/2;
  yacht.position.y=-.75+Math.sin(t*.9)*.05;yacht.rotation.z=Math.sin(t*.7)*.018;yacht.rotation.x=Math.sin(t*.52)*.008;pn.offset.set(t*.03,t*.021);sn.offset.set(t*.011,t*.017);caust.offset.set(Math.sin(t*.3)*.06,t*.012);
  palms.forEach((q,i)=>{q.rotation.z=Math.sin(t*.8+i)*.035;q.rotation.x=Math.cos(t*.63+i*2)*.03});flames.forEach((f,i)=>{f.scale.y=.75+.45*Math.sin(t*9+i*2.1);f.scale.x=f.scale.z=.9+.25*Math.sin(t*7+i)});fire.intensity=(night?16:11)*(.85+.15*Math.sin(t*11)+.1*Math.sin(t*17.3));
  bellLed.material.color.set(held&&Math.sin(t*9)>0?'#ffffff':'#4fb4ff');
  moving=[held||(u>6&&u<27),arrT>=0||passing.visible||(u>3&&u<7)||(u>24&&u<28),dog.visible,guest.visible&&g<.93,guest.visible,false]};
 const setNight=v=>{night=v;S.environment=envs[v?1:0];S.environmentIntensity=v?.28:.62;dome.material.map=skies[v?1:0];sun.color.set(v?'#8fb0ff':'#ffb679');sun.intensity=v?.35:3.1;hemi.intensity=v?.22:.55;S.fog.color.set(v?'#101a30':'#d9a58c');lamps.forEach(l=>l.intensity=l.userData.i*(v?1.5:.8));poolL.intensity=v?16:7;glowM.opacity=v?.75:.4;pool.material.emissiveIntensity=v?.85:.5;glass.forEach(g=>g.emissiveIntensity=v?1.15:.8);R.toneMappingExposure=v?1.15:.86;R.shadowMap.needsUpdate=true};
 setNight(false);step(0);
 const cams=VIEWS.map(v=>{const c=new T.PerspectiveCamera(v.f,1.6,.1,320);c.position.set(...v.p);c.lookAt(...v.l);return c});
 // the view from above the water, and the flight from there into each camera
 const air=new T.PerspectiveCamera(40,2,.2,320),home=new T.PerspectiveCamera(),qa=new T.Quaternion(),pa=V(0,0,0);let from=null,to=-1,go=1,last=0;
 const setHome=(t,a)=>{const o=Math.sin(t*.09)*.22-.66,d=a<1?52:39;home.position.set(Math.sin(o)*d,a<1?19:13.5+Math.sin(t*.13)*.8,-12-Math.cos(o)*d*.86);home.lookAt(.6,a<1?.5:.6,-12);home.fov=a<1?48:40};
 const flyTo=i=>{from={p:air.position.clone(),q:air.quaternion.clone(),f:air.fov};to=i;go=0};
 const band=t=>{step(t);const a=w/h,dt=Math.min(.1,Math.max(0,t-last));last=t;setHome(t,a);const g=to<0?home:cams[to],f=to<0?home.fov:a<1?Math.min(84,VIEWS[to].f*1.25):VIEWS[to].f*.86;go=Math.min(1,go+dt/2.1);const e=go<.5?4*go**3:1-(-2*go+2)**3/2;
  if(go>=1||!from){air.position.copy(g.position);air.quaternion.copy(g.quaternion);air.fov=f}else{pa.lerpVectors(from.p,g.position,e);pa.y+=Math.sin(Math.PI*e)*3.4;air.position.copy(pa);air.quaternion.copy(qa.slerpQuaternions(from.q,g.quaternion,e));air.fov=from.f+(f-from.f)*e}
  const k=to<0?e:1-e;air.aspect=a;air.setViewOffset(w,h,a<1?0:-w*.1*k,a<1?-h*.05*k:-h*.03*k,w,h);air.updateProjectionMatrix();air.updateMatrixWorld();R.setViewport(0,0,w,h);R.setScissorTest(false);R.shadowMap.needsUpdate=true;R.render(S,air)};
 const PIN=[[-.7,3.4,6.6],[6.2,3.5,6],[-11.5,2.5,4.4],[-.4,3.4,-8],[-1,.6,-15.2],[4.6,1.4,-30]].map(a=>V(...a));
 const pins=()=>PIN.map(q=>{const v=pa.copy(q).project(air);return[(v.x+1)/2*w,(1-v.y)/2*h,v.z<1]});
 let w=0,h=0,next=0;
 let pr=0;const size=(a,b,z=1)=>{const q=Math.min((devicePixelRatio||1)*z,2.5,1900/a);if(a===w&&b===h&&q===pr)return;w=a;h=b;pr=q;R.setPixelRatio(q);R.setSize(a,b,false);next=0};
 // rects: [{i,x,y,w,h}] in CSS pixels. Draws `n` of them per call so phones keep up.
 const draw=(rects,t,n=2)=>{step(t);if(!rects.length)return;R.shadowMap.needsUpdate=true;for(let k=0;k<Math.min(n,rects.length);k++){const r=rects[next++%rects.length],c=r.i<0?air:cams[r.i];c.aspect=r.w/r.h;const v=VIEWS[r.i];if(v)c.fov=r.w/r.h<1.25?Math.min(84,v.f*1.22):v.f;c.updateProjectionMatrix();R.setViewport(r.x,h-r.y-r.h,r.w,r.h);R.setScissor(r.x,h-r.y-r.h,r.w,r.h);R.setScissorTest(true);R.render(S,c);R.shadowMap.needsUpdate=false}};
 return{size,draw,setNight,arrive:now=>{due=now?2:1},arriving:()=>due>0||arrT>=0,hold:v=>held=v,moving:()=>moving,clear:()=>{R.setScissorTest(false);R.clear();next=0},band,flyTo,pins,at:()=>to,arrived:()=>go>=1,info:R.info};
}
