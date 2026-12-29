import {pearl,gold,rim,rose,silk} from './auralisLight.js?v=3';
import {facet,glint,halo,ramp} from './gemArt.js';

const {sin,cos,PI}=Math;
const tau=2*PI;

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
 g.fillStyle=bright?'#edbbd3':'#ab7da6';g.fill();
 g.strokeStyle='#714870';g.lineWidth=.85;g.stroke();
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(len*.23,bow-w,len*.69,bow-w*.83,len,0);
 g.quadraticCurveTo(.5*len,bow*2,0,0);
 g.fillStyle=bright?pearl:silk;g.fill();
 g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(len*.5,bow*1.9,len,0);
 g.strokeStyle=bright?gold:'#f5d8f2';g.lineWidth=.92;g.stroke();
 g.restore();
}

const ivory='#fffaf1';

// The notch, shaded vane and narrow white ridge each need to read on
// the 128px grid. Mirror the whole wing so its feathers beat together.
function plume(g,x,y,tx,ty,w,bow,light,backing){
 const length=Math.hypot(tx-x,ty-y),a=length*.24,b=length*.51,c=length*.78;
 const h=bow*.68;
 g.save();g.translate(x,y);g.rotate(Math.atan2(ty-y,tx-x));
 const colors=backing||ramp(g,0,0,length,0,'#512960','#b72f82','#f66bab','#ffc7e4',ivory);
 facet(g,'#532451',0,0,a,h-.82*w,b,bow-w,c,h-.62*w,length,0,
  c,h+.65*w,b,bow+w,a,h+.81*w);
 facet(g,colors,1,0,a,h-.6*w,b,bow-.83*w,c,h-.46*w,length,0,
  c,h+.49*w,b,bow+.78*w,a,h+.63*w);
 // Live crest plumes have a solid backing. Bake the smaller facets
 // only into the body strip during preload.
 if(!backing){
  facet(g,'#943882',a,h,b,bow+w*.86,c-2,h+.5*w,b+3,bow+.25*w);
  facet(g,'#ffb1d8',b,bow,c,h+.42*w,c+3,h*.6,length,0,c,h-.24*w);
 }
 facet(g,light?ivory:'#ffdfeb',2,0,a,h-.6*w,b,bow-.84*w,c,h-.58*w,
  length,0,c,h-.12*w,b+2,bow-.34*w,b+5,bow,a,h-.12*w);
 facet(g,'#fff6cd',1,0,b,bow-1,length,0,b,bow+.65);
 if(!backing)facet(g,'#ffffff',b-1,bow-1,c,h-.39*w,length,0,c,h);
 g.restore();
}

function upperWing(g,t,evolved){
 const beat=sin(t),lag=sin(t-.65),fan=sin(t-1.2);
 g.save();g.rotate(-.055*beat);
 const y=-15-1.8*beat;
 // The long outer feathers open first. Shorter coverts overlap the
 // roots, leaving sky between the wing and the upper crystal.
 plume(g,10,0,48+2*fan,6-3*lag,6,3,false);
 plume(g,16,-6,56+fan,-5-4*lag,7,3,false);
 plume(g,20,y+3,61,-20-4*lag,7.7,3,true);
 plume(g,21,y,58,-35-4*lag,7.5,4,true);
 plume(g,20,y,44+fan,-46-3*lag,7,5,true);
 if(evolved)plume(g,21,y,31+fan,-42-3*lag,5.2,3,true);
 plume(g,10,0,38,-3-3*beat,5.3,2,false);
 plume(g,15,-4,45,y+1,6,2,true);
 plume(g,18,-8,38,y-12,5,3,true);
 plume(g,7,1,25,y-10,4.8,4,true);
 facet(g,'#f09a77',11,0,22,y+2,29,y,24,y+7);
 facet(g,gold,11,0,21,y+3,27,y,22,y+7);
 facet(g,'#ff529d',16,-4,22,y+4,24,y+4,22,y+6);
 glint(g,25,y+2,1.4+1.25*lag,ivory);
 g.restore();
}

function lowerWing(g,t,evolved){
 const sway=sin(t-1.35),fall=sin(t-.9);
 g.save();g.translate(10,4);g.rotate(.086*fall);
 plume(g,0,0,13+sway,33,5.5,-4,false);
 plume(g,1,2,25+2*sway,(evolved?48:44)+sway,7,-6,true);
 plume(g,1,1,37+sway,29+2*fall,7,-4,true);
 plume(g,1,1,42+2*sway,12+2*fall,5.7,-1,true);
 plume(g,0,0,21,23+sway,5.5,-4,false);
 plume(g,0,0,28,11+2*fall,5.3,-2,true);
 glint(g,18,10+fall,1.2-1.1*sway,gold);
 g.restore();
}

function gleam(g,x,y,w,h,glow=true){
 g.save();g.translate(x,y);
 if(glow)halo(g,0,0,w*1.6,'#ffc75f');
 g.beginPath();g.moveTo(0,-h);
 for(const k of [1,-1]){
  g.bezierCurveTo(k*w*.09,-k*h*.16,k*w*.16,-k*h*.09,k*w,0);
  g.bezierCurveTo(k*w*.16,k*h*.09,k*w*.09,k*h*.16,0,k*h);
 }
 if(!glow){g.lineWidth=1.6;g.strokeStyle='#ffdda87d';g.stroke();}
 g.fillStyle=pearl;g.fill();
 g.restore();
}

// A pair of cut rose-quartz drops meet at the white star. The reflected
// streaks cross the facets while the outline holds still.
function crystal(g,t,lower){
 g.save();
 if(lower)g.scale(-.91,-.93);
 const shift=2*sin(t);
 const rim=ramp(g,-16,-32,14,-12,'#fff4cd','#e27989',pearl,'#f5b481',gold);
 facet(g,'#632245',0,-39,13,-32,17,-21,14,-14,0,2,-14,-14,-17,-21,-13,-32);
 facet(g,rim,0,-38,12,-31,16,-21,13,-14,0,1,-13,-14,-16,-21,-12,-31);
 facet(g,'#ab174f',0,-36,11,-30,14,-21,11,-15,0,-1,-11,-15,-14,-21,-11,-30);
 facet(g,'#ff5593',0,-36,5,-27,0,-16,-9,-24);
 facet(g,'#ff9fb7',0,-36,11,-30,6,-26);
 facet(g,'#ffdbd7',0,-36,-11,-30,-6,-26);
 facet(g,'#ef317e',-11,-30,-6,-26,-14,-21);
 facet(g,'#ec2271',6,-26,11,-30,14,-21,7,-15);
 facet(g,'#8c1155',6,-26,14,-21,11,-15,0,-3);
 facet(g,'#ff498c',14,-21,11,-15,0,-3,7,-17);
 facet(g,'#ff85c8',-14,-21,-6,-26,0,-2,-11,-15);
 facet(g,'#ea1c72',-14,-21,-7,-16,0,-2,-11,-15);
 facet(g,'#fff4e5',-11,-30,-6,-26,-7,-16,-14,-21);
 const glass=ramp(g,shift-4,-29,shift+4,-7,'#fff3ee','#ff739f','#ff3379','#ffdc98');
 facet(g,glass,0,-31,6,-26,7,-16,0,-2,-7,-16,-6,-26);
 facet(g,'#ffe2de',-6,-26,0,-31,shift,-20,-7,-16);
 facet(g,'#ffb2b7',shift,-20,6,-26,7,-16,0,-2);
 facet(g,pearl,-13,-30,0,-38,-6,-31,-14,-21);
 facet(g,'#fff3bf',12,-31,16,-21,13,-15,14,-22);
 facet(g,'#fff5d9',-9,-17,0,-3,8,-15,0,0);
 facet(g,'#fffbf0be',-6,-26,shift,-31,3+shift,-29,-5,-21);
 glint(g,7,-27+shift,1.5+sin(t),ivory);
 glint(g,-9,-20-shift,2.25-cos(t),pearl);
 g.restore();
}

function aureole(g,t,evolved){
 const y=-46-Math.round(1.4*cos(t)),r=evolved?25:22;
 const band=ramp(g,-r,y,r,y,gold,'#d77870',ivory,'#ec9887',pearl);
 g.beginPath();g.ellipse(0,y,r,4.7,0,0,tau);
 g.lineWidth=3;g.strokeStyle='#96385e';g.stroke();
 g.lineWidth=2;g.strokeStyle=band;g.stroke();
 g.lineWidth=1;g.strokeStyle=pearl;g.stroke();
 for(const side of [-1,1]){
  glint(g,side*(r-2),y-2,1.6+side*sin(t),ivory);
  glint(g,side*20,32+2*sin(t),1.4-cos(t),silk);
 }
 gleam(g,0,y-1,6+.7*cos(t),10+sin(t));
 gleam(g,0,43+cos(t),3+sin(t),5.5);
}

export function drawAuralisFrame(g,t,evolved){
 g.translate(64,64);
 halo(g,0,-2,49,'#c92e7d');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  lowerWing(g,t,evolved);
  upperWing(g,t,evolved);
  g.restore();
 }
 aureole(g,t,evolved);
 crystal(g,t,false);
 crystal(g,t+.85,true);
 facet(g,'#ffb478',-17,0,-5,-4,0,-14,5,-4,17,0,5,4,0,14,-5,4);
 facet(g,gold,-16,0,-4,-3,0,-13,4,-3,16,0,4,3,0,13,-4,3);
 gleam(g,0,0,14+cos(t),13+1.6*sin(t));
 glint(g,0,0,3+sin(t),pearl);
}

// Evolution adds light behind the wing pairs, leaving the hourglass clear.
// These live accents use solid cuts so they stay crisp during flight.
export function drawAuralisCrest(g,tier,time){
 const phase=time*tau*.75;
 const pulse=sin(phase);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  // Two ribbons of light dip below the tail feathers.
  const drop=48+2*pulse;
  g.beginPath();g.moveTo(22,12);
  g.bezierCurveTo(30,30,20,drop-5,2,drop);
  g.bezierCurveTo(18,drop-8,24,31,22,12);
  g.fillStyle='#fbd2ab';g.fill();
  g.beginPath();g.moveTo(15,8);
  g.bezierCurveTo(25,31,11,40,7,42);
  g.strokeStyle=ivory;g.lineWidth=.9;g.stroke();
  if(tier>=2){
   // Prism Flight unfurls a separate pair of long, back-swept plumes.
   const tip=53+sin(phase-.75)*2;
   plume(g,24,-21,tip-1,29,7,-9,true,'#e274a7');
   plume(g,24,-20,tip+4,8,6,-7,true,'#e274a7');
   plume(g,22,-19,tip+3,-7,6,-6,false,'#a04078');
   plume(g,21,-22,51,-15,5,-6,true,'#e274a7');
   g.beginPath();g.moveTo(17,-24);
   g.bezierCurveTo(43,-17,52,4,48,33+pulse*2);
   g.lineWidth=1.1;g.strokeStyle=gold;g.stroke();
  }
  if(tier>=3){
   // A crown of open feathers curves up around the floating halo.
   const top=-52+1.7*pulse;
   plume(g,16,-19,48,top+9,7,-5,false,'#a04078');
   plume(g,17,-20,34,top,6,-4,true,'#e274a7');
   plume(g,15,-24,22,top+2,5,-3,true,'#e274a7');
  }
  if(tier===4){
   // One of the four lights travels along each end of the two arcs.
   const angle=.53+pulse*.095;
   for(const sign of [-1,1]){
    g.save();g.scale(1,sign);
    g.beginPath();g.arc(0,0,59,.18,1.46);
    g.strokeStyle='#d799aa66';g.lineWidth=3.4;g.stroke();
    g.strokeStyle=gold;g.lineWidth=.84;g.stroke();
    const a=sign===1?angle:angle+.31;
    gleam(g,59*cos(a),59*sin(a),4,6,false);
    g.restore();
   }
  }
  g.restore();
 }
 gleam(g,0,48+2*pulse,5,7,false);
 if(tier===4){
  gleam(g,0,-56,7,10,false);
  g.beginPath();g.ellipse(0,-46,19,4,0,0,tau);
  g.strokeStyle='#fff0c4';g.lineWidth=1.1;g.stroke();
 }
}

// Point of contact stays at (61,40). Both feather fans trail the moving
// point, including when a side cannon fires the same Lumine projectile.
export function drawLumineShot(g,t){
 g.translate(61,40);
 const tail=ramp(g,-60,0,0,0,'#ab78c000','#bf86bc','#ffc8d7',gold,pearl);
 facet(g,tail,-60,0,-16,-3,0,0,-16,3);
 halo(g,-6,0,22,'#edafcd');
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(1,s);
  for(let i=0;i<3;i++){
   const a=PI-.48+.17*i+.1*sin(t-i*.52);
   pinion(g,-6-i*3,1,a,38-5*i,4.2,4-i,true);
  }
  for(let i=0;i<3;i++){
   const u=(i/3+t/tau)%1;
   glint(g,-11-45*u,4+u*11+2*sin(t+3*i),2.35*sin(PI*u),i%2?rim:silk);
  }
  g.restore();
 }
 // The hot point stays fixed as the two pink vanes flex behind it.
 facet(g,ivory,-27,0,-6,-6,3,0,-6,6);
 facet(g,rose,-24,0,-6,-5,0,0,-6,5);
 facet(g,'#ffcf72',-18,0,-7,-3,0,0,-7,3);
 gleam(g,0,0,10,7+sin(t));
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
   glint(g,1.29*x,y*1.24,2.5*(1-u),gold);
  }
  g.restore();
 }
 g.beginPath();g.ellipse(0,0,4+28*d,2+9*d,-.22,0,tau);
 g.lineWidth=1.6*(1-u)+.2;g.strokeStyle=gold;g.stroke();
 gleam(g,0,0,15*(1-u)**3+1,11*(1-u)**2+1);
}
