// The hardware picture turns under your finger: 25 drawn views, 3 degrees apart. They load when the section comes near.
(()=>{
const fig=document.getElementById('turn');if(!fig||navigator.connection&&navigator.connection.saveData)return;
const box=fig.querySelector('.tv'),lab=fig.querySelector('.tn'),rng=lab.querySelector('input'),N=25,MID=12,cv=document.createElement('canvas'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let im=null,at=MID,want=MID,raf=0,shown=false,touched=false;cv.width=1200;cv.height=667;cv.setAttribute('aria-hidden','true');cv.hidden=true;
const paint=()=>{const i=Math.round(at);g.drawImage(im[i],0,0,1200,667);cv.hidden=i===MID&&Math.abs(want-at)<.05};
const run=()=>{raf=0;at+=(want-at)*(calm?1:.22);if(Math.abs(want-at)<.05)at=want;paint();if(at!==want)raf=requestAnimationFrame(run)};
const to=v=>{want=Math.max(0,Math.min(N-1,v));rng.value=Math.round(want);if(!raf)raf=requestAnimationFrame(run)};
const swing=()=>{if(calm||touched||shown||!im)return;shown=true;[[17,0],[7,900],[MID,1900]].forEach(([v,t])=>setTimeout(()=>touched||to(v),t))};
const load=async()=>{if(load.on)return;load.on=true;try{const a=await Promise.all([...Array(N).keys()].map(async i=>{const m=new Image;m.src=`turn/${String(i).padStart(2,'0')}.webp?v=2`;await m.decode();return m}));im=a;box.append(cv);lab.hidden=false;fig.classList.add('can');if(near)swing()}catch{load.on=false}};
let near=false;new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)load()},{rootMargin:'500px 0px'}).observe(box);new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near)swing()},{threshold:.6}).observe(box);
let x0=0,v0=0,drag=false;box.addEventListener('pointerdown',e=>{if(!im||e.button)return;touched=drag=true;x0=e.clientX;v0=want;box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(drag)to(v0-(e.clientX-x0)/box.clientWidth*N*1.3)});['pointerup','pointercancel'].forEach(t=>box.addEventListener(t,()=>drag=false));
rng.oninput=()=>{touched=true;to(+rng.value)};
})();
