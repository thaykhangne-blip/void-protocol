import {auralisRose} from '../../../data/elementColors.js?v=2';
import {pearl,gold,rim,rose,silk} from './auralisLight.js?v=10';
import {facet,glint,halo,ramp} from '../gemArt.js';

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
 g.fillStyle=bright?'#ffebee':'#cd91a7';g.fill();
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

// Local coordinates describe the right wing of a 128 px frame. The pale
// barbs catch the light above a darker vane. Long feathers bend later
// than the shoulder so the tips float through the turn of each beat.
const ivory='#fffaf1',blush='#ffdbe6',lilac='#cc89a0',plum='#512b67';
function feather(g,base,light,x,y,ax,ay,bx,by,u,v,cx,cy,dx,dy){
 g.beginPath();g.moveTo(x,y);
 g.bezierCurveTo(ax,ay,bx,by,u,v);
 g.bezierCurveTo(cx,cy,dx,dy,x,y);
 g.fillStyle=base;g.fill();
 g.strokeStyle='#4b1b55ce';g.lineWidth=1.05;g.stroke();
 g.beginPath();g.moveTo(x,y);
 g.bezierCurveTo(ax,ay,bx,by,u,v);
 g.bezierCurveTo(bx*.58+cx*.42,by*.58+cy*.42,ax*.48+dx*.52,ay*.48+dy*.52,x,y);
 g.fillStyle=light;g.fill();
 // Pick out a fine shaft along the original curve without changing the tip.
 g.beginPath();g.moveTo(x,y);
 g.bezierCurveTo((ax+dx)/2,(ay+dy)/2,(bx+cx)/2,(by+cy)/2,u,v);
 g.strokeStyle='#fff9e5cb';g.lineWidth=.85;g.stroke();
}

function upperWing(g,t,evolved){
 const beat=sin(t),lag=sin(t-.68);
 const fall=3.1*lag,fan=2.5*sin(t-1.06);
 const wrist=22+beat,y=-34-2*beat;
 const down=ramp(g,30,-22,19,9,plum,'#b67592','#ffcfda','#9b536d');
 const flight=ramp(g,36,-32,54,36,'#fff7e8','#ed91a1','#ffe8eb','#fffbf3');
 const satin=ramp(g,27,-30,52,20,ivory,'#fff2f4','#ffe7ed','#fffbf3');
 const edge=ramp(g,19,-31,18,2,'#fffefa','#ffe2dc','#ffacaa','#fff7e3');
 g.save();
 g.rotate(-.078*beat);
 // The inner arch leaves a crescent of negative space beside the jewel.
 g.beginPath();g.moveTo(4,0);
 g.bezierCurveTo(20,-8,26,-18,wrist,y);
 g.bezierCurveTo(45,-26,45,-5,38,1);
 g.quadraticCurveTo(30,8,4,0);
 g.fillStyle=down;g.fill();
 for(let i=0;i<4;i++){
  const x=5.5+i*4.5,y=-1-i*2,tip=21+i*4.6;
  const h=7-i*2.15+sin(t-i*.18)*1.7;
  feather(g,plum,down,x,y,x+10,y-4,tip-1,h-8,tip,h,tip-6,h,x+4,y+5);
 }
 for(let i=0;i<4;i++){
  const x=6+i*4,y=-1-i*3.6;
  feather(g,down,i===3?blush:auralisRose,x,y,x+7,y-4,x+11,y-7,x+16,y-4+i*1.3,
   x+10,y+2,x+6,y+3);
 }
 // Outer primaries overlap like shingles, with one long, hooked tip.
 if(evolved)feather(g,flight,ivory,28,-31,48,-40,52,-17,58,-12+fall,47,-12,36,-18);
 feather(g,lilac,flight,27,-30,44,-22,58,-2,56+fan*.4,16+fall,52,8,36,7);
 feather(g,flight,satin,28,-27,48,-12,59,-4,43+fan,39+fall,49,14,36,8);
 feather(g,blush,satin,27,-25,44,-14,45,5,42+fan,18+fall,34,11,33,-7);
 feather(g,flight,satin,29,-34,45,-26,55,-20,55+fan,-10+fall,50,-16,39,-9);
 feather(g,flight,'#fff0f5',26,-36,30,-40,40,-27,48,-27+fall*.65,41,-22,29,-24);
 // Scapular ridge, lit from the hourglass.
 feather(g,blush,edge,wrist,y,29,-35,38,-9,44+fan,2+fall,35,-3,28,-11);
 feather(g,'#ffaebb',ivory,wrist,y,27,-36,37,-27,42,-19+fall*.42,34,-24,28,-19);
 feather(g,'#ffd6b8',ivory,wrist,y,26,-27,32,-22,33,-8+fall*.4,29,-15,22,-15);
 g.beginPath();g.moveTo(4,0);
 g.bezierCurveTo(10,-9,28,-10,wrist,y);
 g.bezierCurveTo(20,-14,23,-8,4,0);
 g.fillStyle=edge;g.fill();
 feather(g,blush,ivory,6,-1,8,-5,14,-6,20,-6,15,-2,12,-1);
 g.restore();
}

function lowerWing(g,t,evolved){
 const lift=sin(t-.87),sway=sin(t-1.4);
 g.save();g.translate(9,7);
 g.rotate(.12*lift);
 const long=(evolved?49:46)+2*sway;
 const vane=ramp(g,0,0,26,38,'#9f4a6d','#fab1be','#ffe8de','#ffbbba');
 const sun=ramp(g,0,4,24,42,ivory,'#ffe4df','#fff3f6',blush);
 feather(g,lilac,vane,0,0,6,5,3,19,2,22,9,18,7,4);
 feather(g,lilac,vane,0,0,10,7,13,16,9,29,6,19,3,8);
 feather(g,vane,sun,1,1,13,2,31,19,30,25,20,18,13,24);
 feather(g,vane,sun,0,0,9,6,31,17,26+sway*2,long,22,34,10,32);
 feather(g,blush,sun,0,0,7,6,19,12,18+sway,34,8,22,10,16);
 feather(g,'#ee91a3',sun,0,0,8,3,24,6,26,15,15,8,11,16);
 feather(g,'#ffd9d3',ivory,0,0,9,3,14,11,19,19,9,15,5,9);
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

// The two drops refract the same light at their shared point. Keep
// lavender on the outer cuts and let the gold show through the center.
function crystal(g,t,lower){
 g.save();
 if(lower)g.scale(.91,-.9);
 const shift=sin(t)*2.1;
 const face=ramp(g,0,-35,0,0,'#9a1c57','#ffa4af','#ffe7ec','#ffd27b','#fffbdc');
 const edge=ramp(g,-13,-22,13,-22,ivory,'#ffd4c6','#fff6d9','#9d295d',ivory);
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(-3,-9,-13.5,-12,-13.5,-22);
 g.bezierCurveTo(-13.5,-29,-6,-35,0,-35);
 g.bezierCurveTo(6,-35,13.5,-29,13.5,-22);
 g.bezierCurveTo(13.5,-12,3,-9,0,0);
 g.fillStyle=face;g.fill();
 g.strokeStyle='#551939';g.lineWidth=2.4;g.stroke();
 g.strokeStyle=edge;g.lineWidth=1.25;g.stroke();
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  facet(g,side===1?'#ab174f':'#ffa5b4',0,-35,8,-30,10,-24,5,-26,0,-30);
  facet(g,'#ffedfb',0,-35,4,-32,8,-30,6,-30);
  facet(g,side===1?'#ff778b':'#ffdacc',0,-30,5,-26,0,-16);
  facet(g,side===1?'#ffccb2':'#fff2e9',5,-26,10,-24,5,-19,0,-16);
  facet(g,side===1?'#94124f':'#da355f',10,-24,13,-21,10,-15,7,-12);
  facet(g,'#ff9891',10,-24,7,-12,0,-1,5,-18);
  facet(g,'#ffde89',5,-18,0,-1,0,-12);
  facet(g,ivory,13,-21,10,-24,5,-26,10,-25);
  facet(g,'#fff8edb5',0,-2,6,-15,11,-20,5,-12);
  facet(g,side===1?'#ffa9a7':'#ffded9',5,-26,10,-24,7,-20,5,-18);
  facet(g,'#fff8dd',0,-34,5,-31,9,-29,4,-30);
  g.restore();
 }
 const glass=ramp(g,shift-3,-28,shift+4,-14,'#fff8f7',lower?'#ffc58e':'#ffb7ba','#ffeba7');
 facet(g,glass,0,-30,5,-25,0,-16,-5,-25);
 facet(g,'#ffffffce',-9,-27,0,-33,-5,-25,-9,-23);
 facet(g,'#ffe9d1',-5,-25,0,-30,shift,-23,0,-16);
 facet(g,'#ff8d87',shift,-23,5,-25,0,-16);
 glint(g,7,-22-shift,1.1+cos(t),ivory);
 halo(g,shift*.35,lower?-18:-12,lower?11:9,'#ffea9c');
 gleam(g,shift*.4,-12,2.5+.6*cos(t),5);
 glint(g,-9,-26+shift,1.6+.7*sin(t),ivory);
 g.restore();
}

function aureole(g,t,evolved){
 const y=-42-1.2*cos(t),r=evolved?24:22;
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  g.beginPath();g.moveTo(5,y-4.4);
  g.bezierCurveTo(r+6,y-4,r+6,y+2.4,6,y+4);
  g.bezierCurveTo(r+3,y+2,r+3,y-3,5,y-4.4);
  g.strokeStyle=gold;g.lineWidth=.72;g.stroke();
  g.fillStyle=pearl;g.fill();
  g.restore();
 }
 gleam(g,0,y-1.4,6+.7*cos(t),10+sin(t));
 gleam(g,0,37+cos(t),3+sin(t),5.5);
}

export function drawAuralisFrame(g,t,evolved){
 g.translate(64,64);
 halo(g,0,-2,41,'#ffc5ca');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  lowerWing(g,t,evolved);
  upperWing(g,t,evolved);
  g.restore();
 }
 aureole(g,t,evolved);
 crystal(g,t,false);
 crystal(g,t,true);
 gleam(g,0,0,9+cos(t),9+1.6*sin(t));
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
   feather(g,'#c06b88',blush,24,-21,49,-29,tip+4,7,tip-1,29,47,9,31,-1);
   feather(g,'#ffc0c7',ivory,24,-20,45,-20,tip,0,tip+4,8,52,-12,44,-18);
   feather(g,lilac,'#f7d4e7',22,-19,40,-35,tip,-16,tip+3,-7,43,-19,34,-13);
   feather(g,'#e699a7',ivory,21,-22,32,-33,46,-24,51,-15,38,-22,28,-14);
   g.beginPath();g.moveTo(17,-24);
   g.bezierCurveTo(43,-17,52,4,48,33+pulse*2);
   g.lineWidth=1.1;g.strokeStyle=gold;g.stroke();
  }
  if(tier>=3){
   // A crown of open feathers curves up around the floating halo.
   const top=-52+1.7*pulse;
   feather(g,'#e99fa9',blush,16,-19,21,-44,38,-36,48,top+9,45,-27,33,-16);
   feather(g,'#ffd7dc',ivory,17,-20,19,-37,31,-38,34,top,36,-32,25,-24);
   feather(g,'#e591aa',ivory,15,-24,15,-35,22,-38,22,top+2,26,-40,20,-28);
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
 const tail=ramp(g,-60,0,0,0,'#ab78c000',auralisRose,'#ffe8e9',gold,pearl);
 facet(g,tail,-60,0,-16,-3,0,0,-16,3);
 halo(g,-6,0,22,'#ffe2d9');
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
