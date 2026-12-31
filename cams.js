// Six sample outside cameras and the view above the house, for the ZoneRevive demo.
// The pictures were made by computer. Nothing here is a real feed.
const N=['door','drive','gate','patio','pool','dock','visitor','car'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// the part of each picture that stays in view when the screen is narrow
const FX=[.47,.5,.5,.42,.5,.42],FY=[.5,.55,.55,.7,.75,.65];
// where each camera sits in the view above the house
const PIN=[[.735,.46],[.81,.55],[.4,.5],[.56,.6],[.845,.655],[.245,.8]];
export function create(canvas,ready=()=>{}){
 const c=canvas.getContext('2d'),pic={};let w=0,h=0,pr=1,night=false,held=false,to=-1,was=-1,go=1,last=0,ring=0,arrT=-1,due=0,moving=[],lt=0;
 const get=(k,u)=>{if(!pic[k]){const m=pic[k]=new Image;m.onload=ready;m.src=u}return pic[k]},cam=k=>get(k,'cams/'+k+'.webp'),air=()=>get('air','house.webp?v=2');
 const ok=m=>m.complete&&m.naturalWidth,ease=k=>k<.5?4*k**3:1-(-2*k+2)**3/2,cl=k=>Math.min(1,Math.max(0,k));
 // fit a picture to a box; f is the point to keep in view, z zooms in on it
 const box=(m,r,fx,fy,z=1)=>{const s=Math.max(r.w/m.naturalWidth,r.h/m.naturalHeight)*z,W=m.naturalWidth*s,H=m.naturalHeight*s;return{x:Math.min(0,Math.max(r.w-W,r.w/2-fx*W)),y:Math.min(0,Math.max(r.h-H,r.h/2-fy*H)),W,H}};
 const put=(m,r,fx,fy,z,a=1)=>{if(!ok(m)||a<=0)return null;const b=box(m,r,fx,fy,z);c.globalAlpha=a;c.drawImage(m,r.x+b.x,r.y+b.y,b.W,b.H);c.globalAlpha=1;return b};
 const glow=(r,b,x,y,R,col,a)=>{if(!b||a<=0)return;const X=r.x+b.x+x*b.W,Y=r.y+b.y+y*b.H,Q=R*b.W,g=c.createRadialGradient(X,Y,0,X,Y,Q);g.addColorStop(0,col);g.addColorStop(1,'#0000');c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;c.fillRect(X-Q,Y-Q,Q*2,Q*2);c.globalAlpha=1;c.globalCompositeOperation='source-over'};
 let visit=0,car=0;
 const step=t=>{const dt=Math.min(.25,Math.max(0,t-lt)),u=t%48;lt=t;ring=calm?+held:cl(ring+(held?dt/.7:-dt/.7));
  if(due){arrT=due>1?t-20:t;due=0}if(arrT>=0&&t-arrT>45)arrT=-1;const a=arrT>=0?t-arrT:-1;
  // a delivery in the first part of each round, the car later on; the arrival demo brings the car at once
  visit=calm?0:cl((u-6)/.8)*cl((19-u)/.8);car=a>=0?cl((a-2.4)/1.1):calm?0:cl((u-27)/1.1)*cl((44-u)/1.1);lamp=a>=0?cl(a/2.2):calm?0:cl((u-25)/2)*cl((45-u)/1);
  moving=[held||visit>0,a>=0&&a<9||car>0&&car<1||lamp>0&&car<1,!calm&&u>20&&u<34,false,false,false]};
 let lamp=0;
 const scene=(i,r,t)=>{const d=i===6?0:i,fire=.5+.22*Math.sin(t*9)+.16*Math.sin(t*14.3)+.12*Math.sin(t*5.1);c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.fillStyle='#1c1f22';c.fillRect(r.x,r.y,r.w,r.h);
  if(d===0){const f=i===6?ring:0,fx=FX[0]+(.52-FX[0])*f,fy=.5-.12*f,z=1+.32*ease(f);put(cam('door'),r,fx,fy,z);put(cam('visitor'),r,fx,fy,z,i===6?ring:visit)}
  else if(d===1){const b=put(cam('drive'),r,FX[1],FY[1],1);if(car<1)glow(r,b,.38,.72,.3,'#ffe2ae',lamp*(1-car)*.5);put(cam('car'),r,FX[1],FY[1],1,car)}
  else{const b=put(cam(N[d]),r,FX[d],FY[d],1);if(d===3)glow(r,b,.495,.775,.11,'#ff8a35',calm?.3:.55*fire)}
  c.restore()};
 const size=(a,b,z=1)=>{const q=Math.min((devicePixelRatio||1)*z,2,2400/a);if(a===w&&b===h&&q===pr)return;w=a;h=b;pr=q;canvas.width=Math.round(a*q);canvas.height=Math.round(b*q);c.setTransform(q,0,0,q,0,0);c.imageSmoothingQuality='high'};
 // night on a real camera is grey; the view above the house only gets darker
 const tint=s=>{if(canvas.style.filter!==s)canvas.style.filter=s};
 const draw=(rects,t)=>{step(t);tint(night?'grayscale(1) contrast(1.18) brightness(1.12)':'');for(const r of rects)scene(r.i,r,t)};
 let view=null;
 const band=t=>{step(t);const m=air(),dt=calm?9:Math.min(.1,Math.max(0,t-last));last=t;go=Math.min(1,go+dt/1.9);const r={x:0,y:0,w,h},e=ease(go),k=to<0?1-e:e,g=to<0?was:to;c.fillStyle='#1b2238';c.fillRect(0,0,w,h);tint(night?(k>.5?'grayscale(1) contrast(1.18) brightness(1.12)':'brightness(.5) saturate(.75) hue-rotate(12deg)'):'');if(!ok(m))return;
  // a slow drift over the house; tall screens stay on the terrace, where a camera can always be tapped
  const tall=w/h<1,s=calm?0:Math.sin(t*(tall?.1:.07)),hx=tall?.585+.035*s:.52+.02*s,hy=tall?.6:.5,hz=(tall?1.22:1.05)+(calm?0:.03*Math.sin(t*.09)),p=g<0?[hx,hy]:PIN[g],z=hz+k*3.4;
  view=box(m,r,hx+(p[0]-hx)*Math.min(1,k*1.6),hy+(p[1]-hy)*Math.min(1,k*1.6),z);c.drawImage(m,view.x,view.y,view.W,view.H);
  const a=cl((k-.5)/.4);if(g>=0&&a>0){c.globalAlpha=1;const q=cam(N[g]);if(ok(q)){c.save();c.globalAlpha=a;const o=box(q,r,FX[g],FY[g],1.22-.22*k);c.drawImage(q,o.x,o.y,o.W,o.H);c.restore();if(a>=1)scene(g,r,t)}}};
 return{size,draw,band,setNight:v=>{night=v},arrive:now=>{due=now?2:1},arriving:()=>due>0||arrT>=0,hold:v=>{held=v;if(v)cam('visitor')},moving:()=>moving,clear:()=>c.clearRect(0,0,w,h),
  flyTo:i=>{was=to;to=i;go=0;if(i>=0)cam(N[i])},pins:()=>PIN.map(([x,y])=>view?[view.x+x*view.W,view.y+y*view.H,true]:[0,0,false]),at:()=>to,arrived:()=>go>=1}}
