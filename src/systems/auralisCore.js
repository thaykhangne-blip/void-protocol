import {facet,glint,halo,ramp} from './gemArt.js';

const {sin,cos,PI}=Math;
const tau=2*PI;
const white='#fffbed',sun='#ffed8a',gold='#ffbf27',rose='#ff58af',silk='#ffd5ea';

// Shorter, broader cuts than the large Finale feathers keep the two vanes
// and the golden shaft legible when the pilot is only a few pixels wide.
export function pinion(g,x,y,angle,len,w,bow,bright){
 g.save();
 g.translate(x,y);
 g.rotate(angle);
 g.beginPath();
 g.moveTo(0,0);
 g.bezierCurveTo(len*.23,bow-w,len*.69,bow-w*.83,len,0);
 g.quadraticCurveTo(len*.94,bow*.34+w*.45,len*.71,bow*.83+w*.85);
 g.lineTo(len*.64,bow+.39*w);
 g.lineTo(len*.67,bow+w);
 g.bezierCurveTo(len*.41,bow+1.44*w,len*.12,w+bow,0,0);
 g.fillStyle=bright?'#ff98ca':'#e257a2';g.fill();
 g.strokeStyle='#8a305d';g.lineWidth=.85;g.stroke();
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(len*.23,bow-w,len*.69,bow-w*.83,len,0);
 g.quadraticCurveTo(.5*len,bow*2,0,0);
 g.fillStyle=bright?white:silk;g.fill();
 g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(len*.5,bow*1.9,len,0);
 g.strokeStyle=bright?sun:'#ffbdd8';g.lineWidth=.92;g.stroke();
 g.restore();
}

function wing(g,t,evolved){
 const lift=sin(t),sweep=sin(t-.46);
 const x=29+lift*1.6,y=-14-lift*5;
 // The wrist rises first. The flight feathers open in order down the fan.
 if(evolved){
  for(let i=0;i<4;i++){
   pinion(g,12,5,.4+i*.27+.10*sweep,42-i*3,5,5,i%2===0);
  }
 }
 for(let i=0;i<7;i++){
  const a=-.81+i*.376-.18*sin(t-i*.115);
  const l=34-i*.93+cos(i*.88)*1.8;
  pinion(g,x-i*2,y+i*2,a,l,5.25-i*.13,4-i*.56,i<3||i===5);
 }
 // Overlap the long outer feathers with a rounded inner row.
 for(let i=0;i<6;i++){
  const k=i/5;
  pinion(g,x-3-k*15,y+2+k*(10+4*lift),-.28+k*1.29-.13*sweep,18-4*k,4.5,2.3,true);
 }
 g.beginPath();g.moveTo(9,-3);
 g.quadraticCurveTo(x-4,y-6,x+5,y-4);
 g.quadraticCurveTo(x+12,y-3,x+20,y-10-2*sweep);
 g.strokeStyle='#b4582d';g.lineWidth=4;g.stroke();
 g.strokeStyle=gold;g.lineWidth=2.8;g.stroke();
 g.strokeStyle='#fff6ae';g.lineWidth=1.2;g.stroke();
 glint(g,x+5,y-4,1.8+1.4*cos(t),sun);
}

function setting(g,t,evolved){
 const reflection=4*sin(t);
 const rim=ramp(g,-17,-21,14,28,'#b55124',sun,white,gold,'#ce641a',sun,'#fffed0');
 const face=ramp(g,-9+reflection,-15,9+reflection,16,'#fff9ec','#ff7cbb','#ff268a','#cf146e','#ff62b1',silk);
 facet(g,'#75254d',0,-30,20,-5,16,13,0,33,-16,13,-20,-5);
 facet(g,rim,0,-28,19,-5,15,12,0,31,-15,12,-19,-5);
 facet(g,'#9c3b37',0,-22,14,-4,11,10,0,24,-11,10,-14,-4);
 facet(g,face,0,-20,12,-4,9,10,0,22,-9,10,-12,-4);
 facet(g,'#ffe5f3',0,-20,-4,-5,-12,-4);
 facet(g,'#fd71b1',0,-20,12,-4,5,-6);
 facet(g,'#b51363',12,-4,9,10,3,5);
 facet(g,'#ff92cc',-12,-4,-9,10,-4,4);
 facet(g,'#ffafce',-9,10,0,22,4,9);
 facet(g,'#ffe4ef',0,22,4,9,9,10);
 // A four-point glint inside the stone, independent of the moving crown.
 const d=9+1.5*cos(2*t);
 facet(g,white,0,-d,2,-1,7,0,2,2,0,d,-2,2,-7,0,-2,-1);
 for(let i=0;i<2;i++){
  g.save();g.scale(i?1:-1,1);
  facet(g,gold,10,-12,23,-19,17,-4,13,-4);
  facet(g,white,11,-12,23,-19,15,-10);
  facet(g,sun,14,5,22,0,17,11,4,22);
  facet(g,'#ce641b',16,8,22,0,17,11,4,22);
  if(evolved){
   facet(g,sun,8,20,18,17,6,32,4,26);
   facet(g,white,8,20,18,17,9,23);
  }
  g.restore();
 }
 const drop=35+1.7*cos(t);
 facet(g,gold,0,26,5,drop,0,drop+10,-5,drop);
 facet(g,sun,0,28,0,drop+9,-4,drop);
 facet(g,rose,0,drop-4,2.3,drop,0,drop+5,-2.3,drop);
 glint(g,-7,-10+reflection,2+sin(t),white);
 glint(g,0,drop+9,2+1.6*sin(t),sun);
}

function aureole(g,t,evolved){
 const y=-34-2*cos(t);
 const r=evolved?26:21;
 halo(g,0,y,25,'#ffb229');
 for(let i=0;i<(evolved?2:1);i++){
  g.beginPath();
  g.ellipse(0,y+i*5,r-i*5,5-i,.025*sin(t),0,tau);
  g.lineWidth=i?2.3:4.6;g.strokeStyle='#be5328';g.stroke();
  g.lineWidth=i?1.7:3.3;g.strokeStyle=gold;g.stroke();
  g.lineWidth=i?.74:1.5;g.strokeStyle='#fffac6';g.stroke();
 }
 facet(g,gold,0,y-14,4,y-3,9,y,3,y+2,0,y+12,-3,y+2,-9,y,-4,y-3);
 facet(g,white,0,y-12,2,y,0,y+7,-2,y);
 glint(g,-r*cos(t),y-5*sin(t),3.4,sun);
}

export function drawAuralisFrame(g,t,evolved){
 g.translate(64,65);
 halo(g,0,1,54,'#fa438d');
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);wing(g,t,evolved);g.restore();
 }
 aureole(g,t,evolved);
 setting(g,t,evolved);
}

// Point of contact stays at (61,40). Both feather fans trail the moving
// point, including when a side cannon fires the same Lumine projectile.
export function drawLumineShot(g,t){
 g.translate(61,40);
 const tail=ramp(g,-60,0,0,0,'#ff4da100','#ff448d','#ff94d0',white);
 facet(g,tail,-60,0,-16,-3,0,0,-16,3);
 halo(g,-6,0,22,'#ff82bd');
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(1,s);
  for(let i=0;i<3;i++){
   const a=PI-.48+.17*i+.1*sin(t-i*.52);
   pinion(g,-6-i*3,1,a,38-5*i,4.2,4-i,true);
  }
  for(let i=0;i<3;i++){
   const u=(i/3+t/tau)%1;
   glint(g,-11-45*u,4+u*11+2*sin(t+3*i),2.35*sin(PI*u),i%2?gold:silk);
  }
  g.restore();
 }
 facet(g,gold,-29,0,-6,-6,11,0,-6,6);
 facet(g,rose,-20,0,-6,-4,8,0,-6,4);
 facet(g,white,-29,0,-5,-1,11,0,-5,1);
 glint(g,0,0,4+1.6*sin(t),sun);
}

export function drawLumineHit(g,u){
 g.translate(40,40);
 const d=1-(1-u)**3;
 g.globalAlpha=1-u*u;
 halo(g,0,0,2+28*(1-u),rose);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  for(let i=0;i<4;i++){
   const a=-1.08+i*.59+u*.22;
   const x=cos(a)*22*d,y=sin(a)*22*d-7*u*u;
   pinion(g,x,y,a-.46*u,4+13*(1-u),3*(1-u),2,i%2===0);
   glint(g,1.29*x,y*1.24,2.5*(1-u),sun);
  }
  g.restore();
 }
 glint(g,0,0,15*(1-u)**3,sun);
}
