import {evolutionTier} from '../evolutionArt.js?v=51';
import {mark} from './evolutionMarks.js?v=1';

// Inlays are drawn in shot-local coordinates, after the regular or signature sprite.
const finishes={
 ember:['#ff6122','#ffdb65',[-16,-4,-6,-1,-10,-5,7,0,-13,4,-6,1]],
 frost:['#46bfff','#caffff',[-12,0,-4,-4,11,0,-4,4]],
 elemental:['#936bff','#ffbcff',[-6,-4,0,-7,6,-3,6,3,0,6,-6,3]],
 vengeance:['#920434','#ff6682',[-13,0,3,-3,12,0,3,3]],
 remielle:['#ffd76b','#fffad6',[-13,0,-3,-1,1,-6,0,-1,11,0,0,1,1,6,-3,1]],
 nature:['#26ad72','#c9ff87',[-8,0,-2,-4,7,0,-2,4]],
 flash:['#ffb62d','#fff8ab'],
 nova:['#bc80ff','#ffe594'],
 corvus:['#774bda','#d8b8ff']
};
// The first cut stays inside the head. Subsequent ranks split the wake,
// add edged fins, then leave a second pair of smaller cuts in the tail.
export function finishShot(g,id,b,tier,fade=1){
 const art=finishes[id];
 if(!tier||!art?.[2]||b.elementalSummon||fade<=0)return;
 const [shade,light,shape]=art,prism=id==='elemental';
 const tint=prism?b.color||light:light;
 g.save();
 g.translate(b.x,b.y);
 g.rotate(Math.atan2(b.vy,b.vx));
 const size=(b.fromSideCannon?.72:1)*(.93+tier*.07);
 g.scale(size,size);
 g.globalAlpha*=fade*(.72+.06*tier);
 g.fillStyle=tint;
 g.strokeStyle=shade;g.lineWidth=2.4;g.lineJoin='round';
 g.beginPath();g.moveTo(shape[0],shape[1]);
 for(let i=2;i<shape.length;i+=2)g.lineTo(shape[i],shape[i+1]);
 g.closePath();g.stroke();
 // Retain Prism's rotating faces and the element color at its center.
 if(prism){g.strokeStyle=tint;g.lineWidth=1.5;g.stroke();}
 else{
  g.fill();g.fillStyle=shade;
  g.beginPath();g.moveTo(shape[0],shape[1]);g.lineTo(7,0);g.lineTo(-3,3);g.fill();
 }
 if(tier>=2){
  for(let side=-1;side<=1;side+=2){
   g.save();
   g.scale(1,side);
   g.translate(-11,5+tier);
   g.rotate(id==='remielle'||id==='nature'?2.65:-.34);
   g.scale(.84,.71);
   mark(g,id,0,tier>=3,tint);
   g.restore();
  }
 }
 if(tier>=3){
  g.beginPath();g.moveTo(-34,0);g.lineTo(-13,-2.5);g.lineTo(prism?-6:6,0);g.lineTo(-13,2.5);
  g.fillStyle=shade;g.fill();
  g.strokeStyle='#fffdea';g.lineWidth=2;
  g.beginPath();g.moveTo(-28,0);g.lineTo(prism?-6:5,0);g.stroke();
 }
 if(tier===4){
  for(let side=-1;side<=1;side+=2){
   g.save();g.scale(1,side);g.translate(-28,7);g.rotate(.17);
   g.scale(.65,.59);mark(g,id,1,false,tint);g.restore();
  }
 }
 g.restore();
}

// Pin the spine and both return channels to the original bolt endpoints.
// Normal and charged bolts share geometry, including side-cannon hits.
export function finishBolt(g,arc,tier,reduced=false){
 if(!tier||arc.pts.length<2||arc.life<=0)return;
 const blue=arc.kind==='charged'||arc.kind?.startsWith('thunder');
 const fade=Math.min(1,arc.life/arc.maxLife);
 g.save();
 g.globalAlpha*=fade*(reduced?.5:.88);
 g.lineJoin='round';
 for(let lane=0;lane<(tier<3?1:tier-1);lane++){
  g.beginPath();
  for(let i=1;i<arc.pts.length;i++){
   const a=arc.pts[i-1],b=arc.pts[i],dx=b.x-a.x,dy=b.y-a.y;
   const len=Math.hypot(dx,dy);
   if(!len)continue;
   const bend=(lane===1?1:lane===2?-1:i%2?1:-1)*Math.min(.45,(lane?14:3+tier)/len);
   const x=(a.x+b.x)/2-dy*bend,y=(a.y+b.y)/2+dx*bend;
   g.moveTo(a.x,a.y);g.lineTo(x,y);g.lineTo(b.x,b.y);
   if(!lane&&tier>=2&&i%2){
    g.moveTo(x,y);g.lineTo(x-dy*bend*1.6,y+dx*bend*1.6);
    g.lineTo(x-dy*bend*1.9+dx*.3,y+dx*bend*1.9+dy*.3);
   }
  }
  g.strokeStyle=blue?'#52baff':'#ffa622';g.lineWidth=lane?2.6:3.6+tier*.35;g.stroke();
  if(!lane||tier===4){
   g.strokeStyle=blue?'#c6faff':'#fffbad';g.lineWidth=lane?1.4:2.2;g.stroke();
  }
 }
 g.restore();
}

export function finishVine(g,f,tier,fade,reduced=false){
 if(!tier||fade<=0)return;
 const dx=f.tx-f.x,dy=f.ty-f.y,len=Math.hypot(dx,dy);
 if(len<1)return;
 g.save();g.translate(f.x,f.y);g.rotate(Math.atan2(dy,dx));
 g.globalAlpha*=fade*(reduced?.55:.91);
 const n=Math.min(2+tier,Math.max(1,Math.floor(len/19)));
 const h=Math.min(len*.18,7+tier*2);
 for(let lane=0;lane<(tier>=3?2:1);lane++){
  g.beginPath();g.moveTo(0,0);
  for(let i=0;i<n;i++){
   const x=len*(i+1)/n,side=(i+lane)%2?1:-1;
   g.quadraticCurveTo(x-len/(2*n),side*h,x,0);
  }
  g.strokeStyle=lane?'#57ffb4':'#d3ff79';g.lineWidth=2.6;g.stroke();
 }
 if(tier>=2)for(let i=1;i<n;i++){
  g.save();g.translate(len*i/n,0);g.scale(1,i%2?1:-1);
  g.rotate(.89);g.translate(7,0);
  mark(g,'nature',i,tier>=3);
  if(tier===4){
   g.translate(-12,-9);g.scale(.74,.74);mark(g,'remielle',0,true);
  }
  g.restore();
 }
 g.restore();
}

// Source-atop preserves the silhouette and alpha of the isolated ability pass.
// No new pixels outside the cast, including on transparent gaps in the wings.
export function finishCast(g,id,p,v){
 const tier=evolutionTier(id,p),art=finishes[id];
 if(!tier||!art)return;
 const q=v.ultimateCast?(v.time-v.ultimateCast.start)/1.24:1;
 const e=v.skillCast?(v.time-v.skillCast.start)/.74:1;
 const lingering=q>=1&&e>=1;
 const field=p.sovereign>0||p.frostStormTimer>0||p.natureUltBuffTimer>0||p.vengeanceUltTimer>0||p.flashFieldTimer>0;
 const sustained=field||p.skillActive>0||p.elementalEmpowerTimer>0||p.frostEmpowerTimer>0||p.skillShield>0;
 if(lingering&&!sustained)return;
 const large=lingering?field:q<1&&q<=e,age=lingering?.66:large?q:e;
 if(age>=1||age<0)return;
 const radius=lingering?150:large?(v.ultimateCast?.range||340):180;
 const phase=v.reduced?0:age;
 const strength=(.22+tier*.04)*Math.max(sustained?.55:0,1-age*age)*(v.reduced?.68:1);
 g.save();g.translate(p.x,p.y);
 g.globalCompositeOperation='source-atop';
 const ink=g.createRadialGradient(0,0,0,0,0,radius);
 ink.addColorStop(0,id==='nova'?'transparent':art[0]);
 if(id==='nova')ink.addColorStop(.2,'transparent');
 ink.addColorStop(.22+.45*phase,art[1]);
 ink.addColorStop(.33+.45*phase,art[0]);
 if(tier>=3){
  ink.addColorStop(.41+.45*phase,'#fffceb');
  ink.addColorStop(.48+.45*phase,art[0]);
 }
 ink.addColorStop(1,art[1]);
 g.globalAlpha=id==='elemental'?strength*.55:strength;g.fillStyle=ink;
 g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fill();
 if(tier>=2){
  const count=id==='frost'?6:id==='elemental'?4:large?12:8;
  g.rotate((large?1:-1)*phase*.35);
  g.globalAlpha=strength*1.6;
  g.lineWidth=tier===4?6:3.5;
  g.lineJoin='round';
  g.beginPath();
  for(let i=0;i<count;i++){
   g.rotate(2*Math.PI/count);
   g.strokeStyle=id==='elemental'?['#ff9d69','#82eeff','#baff89','#ffaef9'][i]:tier>=3?'#fffce9':art[1];
   if(id==='elemental')g.beginPath();
   const r=radius;
   g.moveTo(0,0);
   switch(id){
    case 'ember':g.bezierCurveTo(r*.5,-r*.34,r*.64,r*.26,r,0);break;
    case 'frost':
     g.lineTo(r,0);
     for(let j=1;j<=3;j++){
      const x=r*j/4;g.moveTo(x,-r*.09);g.lineTo(x+r*.09,0);g.lineTo(x,r*.09);
     }break;
    case 'flash':g.lineTo(r*.55,-12);g.lineTo(r*.44,11);g.lineTo(r,0);break;
    case 'nature':g.quadraticCurveTo(r*.5,-r*.32,r,0);g.quadraticCurveTo(r*.55,r*.17,0,0);break;
    case 'elemental':g.lineTo(r,0);g.lineTo(0,r);break;
    case 'vengeance':g.lineTo(r,-r*.14);g.lineTo(r*.3,0);break;
    case 'remielle':g.quadraticCurveTo(r*.72,0,r,-r*.27);break;
    case 'corvus':g.bezierCurveTo(r*.18,r*.21,r*.74,-r*.14,r,-r*.4);break;
    case 'nova':if((i+1)/count<.28)continue;g.moveTo(r*(i+1)/count,0);g.arc(0,0,r*(i+1)/count,0,Math.PI*1.6);break;
   }
   if(id==='elemental')g.stroke();
  }
  if(id!=='elemental')g.stroke();
  // Sweep over existing cast pixels, staying clear of Black Sun's center.
  if(tier>=3){
   for(let i=0;i<tier-2;i++){
    const r=radius*(.29+.47*phase+i*.18);
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);
    g.strokeStyle=art[0];g.lineWidth=11;g.stroke();
    g.strokeStyle=i?art[1]:'#fffce9';g.lineWidth=4;g.stroke();
   }
  }
 }
 g.restore();
}
