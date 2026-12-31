import {facet} from './gemArt.js';
import {iceDrop} from './frostArt.js?v=2';
import {clamp,ease,stamp} from '../effects/castPrimitives.js';
import {drawIceField,frostRadius} from '../effects/castArts.js?v=10';
import {crystal,filament,shine} from '../effects/elementFx.js?v=4';

const {cos,sin,PI}=Math;
const turn=2*PI,ice='#b4f5ff',iris='#b4adff',snow='#f8fcff';

function star(g,x,y,r){
 // Small stars need a solid center and single-cell rays even halfway
 // through a pulse. Keep the larger stars' layered sapphire facets.
 if(r<=8){
  if(r<.8)return;
  const dx=Math.floor(x/2)*2,dy=Math.floor(y/2)*2;
  const n=2*Math.round(r/2);
  g.fillStyle=ice;
  g.fillRect(dx-n,dy,n*2+2,2);
  g.fillRect(dx,dy-n-2,2,n*2+6);
  if(r>4){
   g.fillStyle=iris;g.fillRect(dx-2,dy-2,6,6);
   g.fillStyle=snow;g.fillRect(dx,dy-4,2,10);
  }
  g.fillStyle=snow;g.fillRect(dx-2,dy,6,2);
  return;
 }
 facet(g,ice,x-r,y,x-r*.19,y-r*.2,x,y-r*1.65,x+r*.19,y-r*.2,
  x+r,y,x+r*.19,y+r*.2,x,y+r*1.65,x-r*.19,y+r*.2);
 facet(g,snow,x-r*.48,y,x,y-r,x+r*.48,y,x,y+r);
 facet(g,'#3e59c4',x-r*.38,y,x,y-r*.81,x+r*.38,y,x,y+r*.81);
 facet(g,iris,x-r*.38,y,x,y-r*.81,x,y+r*.81);
 facet(g,snow,x-r*.16,y,x,y-r*.54,x+r*.16,y,x,y+r*.54);
}

// The tapered edge and the narrow silver seam share a single curve.
// Alpha falls off at the ends of the cast, keeping the lanes open.
function streamer(g,x,y,cx,cy,tx,ty,w){
 g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(cx,cy,tx,ty);
 g.quadraticCurveTo(cx+w,cy+w*.6,x,y);
 g.fillStyle='#91bcff69';g.fill();
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,tx,ty);
 filament(g,'#5883fc',1.4,'#c3f5ffdd');
}

// Snowstorm gathers above the pilot. The back crystals hang higher than
// the front ones. The entire crown folds down into the cast origin.
function canopy(g,s,v,u,scale){
 const lift=ease(u*3),fold=ease((u-.81)/.19);
 const size=scale*lift*(1-.82*fold);
 if(size<.01)return;
 const y=-105*(1-fold);
 g.save();
 g.scale(size,size);
 g.globalAlpha*=lift;
 v.glow(g,'frost',0,y,440,224,.51);
 v.glow(g,'frost',0,0,238,238,.45);
 // A faint curtain rises from the rear rim. Leave the middle clear
 // for the hanging prism, even at the peak of the charge.
 for(let i=0;i<24;i++){
  const a=(i+.5)*PI/24,x=143*cos(a),h=y-36*sin(a);
  const d=(30+19*sin(u*11+i*.67))*lift;
  facet(g,i%2?'#85afff23':'#ad98ff1d',x-6,h,x*1.09,h-d,x+6,h);
  if(i%3===1)shine(g,x*1.09,h-d,2.4*sin(a),ice);
 }
 for(let i=0;i<3;i++){
  const r=152-i*29,ry=r*.25;
  g.beginPath();g.ellipse(0,y-i*8,r,ry,0,0,turn);
  filament(g,'#6683ff',i===1?2.2:1.5,i===1?ice:'#c0c6ff9c');
  const a=u*turn*(i%2?-.85:.68)+i*PI/3;
  g.beginPath();g.ellipse(0,y-i*8,r,ry,0,a-1.2,a);
  filament(g,'#b4efff',2,snow);
  star(g,r*cos(a),y-i*8+ry*sin(a),6);
 }
 for(let i=0;i<10;i++){
  const a=i*turn/10+u*1.3;
  const x=152*cos(a),h=y+38*sin(a);
  const len=(58+13*sin(a)+8*cos(i*5+u*9))*ease((u-.025*(i%5))*3);
  g.save();g.globalAlpha*=.7+.28*sin(a);
  crystal(g,x,h+len*.35,PI/2,len,4.5,i%2?iris:'#5485ff');
  star(g,x,h,6);
  shine(g,x,h+len*.91,3,ice);
  g.restore();
 }
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const drift=17*sin(u*8+side);
  streamer(g,147,y-7,157+drift,28,7,36,26);
  streamer(g,8,44,125,4+drift,106,y+17,-16);
  // Beaded arcs follow the outer ribbon into the crown.
  for(let j=0;j<19;j++){
   const k=(j+u*5)%19/19,b=1-k;
   const x=7*b*b+2*k*b*(178+drift)+147*k*k;
   const h=36*b*b+2*k*b*28+(y-7)*k*k;
   if(j%6===0)star(g,x,h,4*sin(PI*k));
   else shine(g,x,h,1.5*sin(PI*k),iris);
  }
  g.restore();
 }
 // The long prism ends just above the player. It catches the light
 // along one edge before the satellites converge.
 const len=144+13*sin(8*u);
 const top=y-66;
 iceDrop(g,0,top,20,len);
 v.glow(g,'frost',0,top+len*.36,172,88,.58);
 star(g,0,top+len*.36,33);
 for(let i=0;i<18;i++){
  const k=(u*1.36+i*.382)%1,a=turn*i/18+u;
  const r=176-118*k;
  const x=r*cos(a),h=59-k*208;
  stamp(g,s,true,x,h,12+10*sin(i),a,sin(k*PI)*.86);
  if(i%3===0)shine(g,x+7,h-9,4*sin(k*PI),snow);
 }
 stamp(g,s,false,0,top+len*.36,67,0,.14);
 g.restore();
}

// Crystal Ascendancy opens six petals. Snowstorm sends longer shards
// down the same axes before they break off and fade.
function blossom(g,s,v,u,range,large){
 const front=range*ease(u*1.68),fade=clamp((1-u)*1.65);
 const gap=Math.min(front,Math.max(20,front*clamp((u-.12)*1.18)));
 const span=front-gap;
 const rotation=-PI/2+.36*ease(u);
 g.save();g.globalAlpha*=fade*ease(7*u);
 const halo=Math.min(large?344:181,front*2);
 v.glow(g,'frost',0,0,halo,halo,.32);
 stamp(g,s,false,0,0,large?80:46,rotation,.25);
 for(let i=0;i<6;i++){
  const a=rotation+i*PI/3;
  g.save();g.rotate(a);
  const w=Math.min(large?13:7,span*.1);
  const l=Math.min(large?105:54,span*.78);
  const x=front-l*.58;
  streamer(g,gap,0,gap+span*.48,-span*.31,front,0,w*2);
  if(large)streamer(g,gap,0,gap+span*.58,span*.24,front,0,-w*1.6);
  g.beginPath();g.moveTo(gap,0);g.lineTo(front,0);
  filament(g,'#717cff',1.55,ice);
  // Split the tip into a fluted ice flower.
  for(let side=-1;side<=1;side+=2){
   const root=front-l*.75;
   crystal(g,root,side*l*.12,side*.69,l*.56,w*.44,iris);
   shine(g,root+l*.24,side*l*.32,2.5,snow);
  }
  v.glow(g,'frost',x,0,large?96:56,large?76:48,.48);
  g.save();g.globalAlpha*=.8;
  crystal(g,x,0,0,l,w,'#486bed');
  crystal(g,x,0,0,l*.73,w*.55,ice);
  star(g,x,0,w*1.5);
  g.restore();
  g.beginPath();g.arc(0,0,front,-.39,.39);
  filament(g,'#7d80ff',1.4,'#cbfaffb8');
  shine(g,front,0,4,ice);
  if(large){
   for(let j=1;j<10;j++){
    const k=j/10;
    const y=span*.29*k*(1-k);
    if(j===5)star(g,gap+span*k,y,5);
    else shine(g,gap+span*k,y,1.5,ice);
   }
  }
  g.restore();
 }
 const count=large?18:6;
 for(let i=0;i<count;i++){
  const k=clamp((u-(i%3)*.04)*1.14);
  const a=rotation+turn*(i+.5)/count+.32*(1-k);
  const d=range*ease(k)*(.82+.18*sin(i*4));
  const size=(large?35:22)*(.58+.48*sin(k*PI));
  stamp(g,s,true,d*cos(a),d*sin(a),size,a+PI/2,sin(k*PI)*.81);
  if(large)shine(g,d*cos(a)+5,d*sin(a)-7,3*sin(k*PI),iris);
 }
 g.restore();
}

// The finisher locks into place before its branches shear outwards.
// Its center is the position recorded on the last storm tick.
function freeze(g,s,v,u,r){
 const front=r*ease(u*1.67);
 const gap=Math.min(front,Math.max(22,front*ease((u-.37)*1.6)));
 const length=front-gap;
 g.save();g.globalAlpha*=clamp(1.4*(1-u))*ease(9*u);
 v.glow(g,'frost',0,0,420,420,.31);
 stamp(g,s,false,0,0,122,-.12,.32);
 g.rotate(-PI/2);
 for(let i=0;i<6;i++){
  g.rotate(PI/3);
  g.beginPath();g.moveTo(gap,0);g.lineTo(front,0);
  for(let j=0;j<3;j++){
   const x=gap+length*(.14+.22*j);
   const w=length*(.15-.026*j)*ease(4*u-j*.4);
   for(let side=-1;side<=1;side+=2){
    const y=side*w;
    g.moveTo(x,0);g.lineTo(x+w,y);
    g.moveTo(x+.52*w,y*.52);g.lineTo(x+.94*w,y*.52);
    g.moveTo(x+.52*w,y*.52);g.lineTo(x+.52*w,y*.94);
   }
  }
  filament(g,'#767cff',2,ice);
  const h=Math.min(68,length*.37);
  crystal(g,front-h*.57,0,0,h,h*.16,iris);
  v.glow(g,'frost',front-h*.57,0,100,96,.58);
  star(g,front-h*.57,0,h*.29);
  star(g,gap+length*.58,0,h*.21);
  stamp(g,s,true,front*.78,front*.37,54,PI/2+u,.76);
  stamp(g,s,true,front*.84,-front*.34,37,PI/2-u,.68);
 }
 g.restore();
}

// The trails run along the actual collision ellipse. Grow them during
// the last second to telegraph the freeze without moving the bright tips.
function storm(g,s,p,v){
 const final=ease(1-p.frostStormTimer/1.2);
 for(let i=0;i<6;i++){
  const a=(p.frostIcicleAngle||0)+i*PI/3;
  const x=82*cos(a),y=62*sin(a);
  if(v.reduced){
   stamp(g,s,true,x,y,46,a+PI/2,1);
   continue;
  }
  const tail=a-.52-final*.46;
  g.beginPath();g.ellipse(0,0,82,62,0,tail,a);
  filament(g,'#6b83ff',1.5,ice);
  g.beginPath();g.ellipse(0,0,75,56,0,tail+.15,a);
  g.strokeStyle='#b5abffae';g.lineWidth=1;g.stroke();
  const tilt=Math.atan2(62*cos(a),-82*sin(a));
  stamp(g,s,true,x,y,30,tilt+PI/2,.53);
  v.glow(g,'frost',x,y,65,65,.64+.26*final);
  crystal(g,x,y,tilt,33,6,i%2?iris:'#519bff');
  star(g,x,y,5+2*final);
  shine(g,82*cos(tail),62*sin(tail),2+sin(v.time*5+i),ice);
 }
}

// The ward follows the pilot, even when the original hit is off-screen.
export function drawFrostWard(g,fx,p,v){
 if(!(p.frostEmergencyShield>0))return;
 const t=v.reduced?0:v.time,r=fx.radius||40;
 g.save();g.translate(p.x,p.y);
 g.shadowBlur=0;
 g.globalAlpha*=.79*clamp(fx.life);
 for(let i=0;i<4;i++){
  const a=i*PI/2+t*.45;
  g.beginPath();g.arc(0,0,r,a-.71,a+.71);
  filament(g,'#839aff',1.65,ice);
  star(g,r*cos(a),r*sin(a),5);
 }
 g.restore();
}

export function drawFrostCast(g,s,p,v,cinematic,e,q,scale,fxs){
 if(p.frostEmpowerTimer>0){
  drawIceField(g,p,v);
  const t=v.reduced?0:v.time;
  for(let i=0;i<3;i++){
   const a=i*turn/3+t*1.7;
   const r=35+4*sin(4*t+i);
   const x=cos(a)*r,y=sin(a)*r*.85;
   stamp(g,s,true,x,y,28,a+PI/2,.52);
   if(!v.reduced)star(g,x,y,4);
  }
 }
 for(const fx of fxs){
  if(fx.type!=='frostShatter')continue;
  const u=clamp(1-fx.life/fx.max);
  g.save();g.translate(fx.x-p.x,fx.y-p.y);
  if(v.reduced)stamp(g,s,false,0,0,100,0,1-u);
  else freeze(g,s,v,u,fx.radius);
  g.restore();
 }
 if(p.frostStormTimer>0)storm(g,s,p,v);
 if(v.reduced){
  if(cinematic)stamp(g,s,false,0,-25,126,0,.55);
  else if(q<1)stamp(g,s,false,v.ultimateCast.x-p.x,v.ultimateCast.y-p.y,126,0,.72*(1-q));
  else if(e<1)stamp(g,s,false,0,-25,90,0,.72*(1-e));
 }else if(cinematic){
  canopy(g,s,v,clamp(1-cinematic.timer/cinematic.duration),scale);
 }else{
  if(e<1)blossom(g,s,v,e,frostRadius(p),false);
  if(q<1){
   g.save();g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
   blossom(g,s,v,q,Math.min(v.ultimateCast.range,320*scale),true);
   g.restore();
  }
 }
}
