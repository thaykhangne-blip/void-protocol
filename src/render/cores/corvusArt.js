// The heart, its split setting and folded wings share the 128px core grid.
// Small crows and loose feathers use fewer, bolder cuts at combat scale.
import {facet as cut,glint,halo,ramp} from './gemArt.js';

const {cos,sin,PI}=Math;
const ink='#10091c',plum='#391665',violet='#8238d6',lilac='#c794ff',ice='#f2e5ff';
const blue='#887dff',mist='#dec9ff',black='#0b0619';

export function quill(g,x,y,a,len,w,bright=false){
 g.save();g.translate(x,y);g.rotate(a);
 const l=len;
 cut(g,bright?mist:'#a277ff',0,0,w,.19*l,.78*w,.47*l,.3*w,.4*l,.67*w,.59*l,-.32*w,l,-w,.5*l,-.74*w,.21*l);
 cut(g,bright?'#8d43fd':ink,0,0,.75*w,.22*l,.5*w,.39*l,0,.33*l,.49*w,.58*l,-.32*w,.96*l,-.71*w,.49*l);
 cut(g,bright?ice:'#9151d2',0,.06*l,.12*w,.48*l,-.32*w,l,-.24*w,.48*l);
 g.restore();
}

// Dark flight feathers have a swept outer vane, a silver notch and a
// narrow reflective spine. Draw them back to front, from tip to wrist.
function feather(g,x,y,tx,ty,w,bow,light){
 const dx=tx-x,dy=ty-y,l=Math.hypot(dx,dy);
 const color=light?'#dfc3ff':'#8249e5';
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(.32*l,bow-w*1.7,l,0);
 g.lineTo(.55*l,bow*.52+w*.55);
 g.lineTo(.44*l,bow*.52+w*.19);
 g.lineTo(.47*l,bow*.52+w*.68);
 g.quadraticCurveTo(.15*l,bow*.36+w,0,0);
 g.fillStyle=color;g.fill();
 g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(.35*l,bow-w*1.24,l*.96,0);
 g.lineTo(.58*l,bow*.5+w*.29);g.lineTo(.36*l,bow*.47-w*.04);
 g.lineTo(.42*l,bow*.49+w*.49);g.lineTo(.16*l,w*.4);
 g.fillStyle=light?plum:ink;g.fill();
 cut(g,light?'#a04df5':'#421485',0,0,.36*l,bow*.48-w*.5,.8*l,bow*.23,.25*l,bow*.38+.1*w);
 cut(g,light?ice:blue,.26*l,bow*.39-w*.2,.49*l,bow*.5-w*.25,l,0,.5*l,bow*.49);
 g.restore();
}

function mantle(g,tier,t){
 // The shoulder lifts before the long primaries. Each successive feather
 // trails its neighbour so the fan opens and folds in a single wave.
 const up=sin(t),tip=sin(t-.88),span=tier*.86;
 const wrist=-22-4*up;
 const x=55+span+2*tip,y=-39-7*tip;
 for(let i=0;i<5;i++){
  const lag=sin(t-.48-i*.16);
  const end=27+12*i-1.12*i*i+span+lag*2;
  feather(g,13+5*i,wrist+17-3*i,end,40-8*i-1.72*i*i-7*lag,9-i*.38,-16+2*i,i===1||i===4);
 }
 if(tier>=2)feather(g,10,6,20+3*tier,46+4*tip,6,-9,true);
 if(tier>=3)feather(g,27,-4,49+2*tier,21-5*tip,5,-8,true);
 // Indigo upperwing and a silver leading edge catch the light in turn.
 for(let i=0;i<4;i++){
  feather(g,10+6*i,wrist+15-4*i,35+8*i,15-12*i-1.34*i*i-6*tip,8-i,-9,i===1);
 }
 cut(g,'#c596ff',7,6,16,-16,30,wrist-4,40,wrist-5,x,y,x-6,y+20,34,-8,24,3);
 cut(g,ink,9,4,18,-15,30,wrist-2,40,wrist-3,x-3,y+5,x-9,y+18,30,-9,21,4);
 cut(g,'#563199',14,-8,27,wrist+2,42,wrist-2,31,-12,28,-14,21,-5);
 cut(g,blue,15,-7,26,wrist+3,38,wrist+1,26,wrist+7);
 cut(g,ice,17,-11,28,wrist,40,wrist-2,26,wrist+4);
 cut(g,'#ad81ff',34,wrist+9,x-3,y+5,x-10,y+16);
 for(let i=0;i<3;i++)feather(g,10+i*5,-i*5,26+i*8,15-i*9-4*up,5.6,-6,i===0);
 if(tier>0)feather(g,17,-12,37+2*tier,-41-tier*3-4*up,5.2,-5,true);
 glint(g,34+6*tip,wrist-2,1.8+1.45*cos(t-.55),ice);
}

export function drawFuneralIcon(g){
 // A split obsidian crystal. Both vanes meet at the bright crescent seam.
 g.save();g.translate(64,64);g.rotate(.64);
 const face=ramp(g,-16,-18,17,18,'#b4a1ff','#6723bd',ink,'#8545e9');
 cut(g,lilac,2,-69,14,-28,12,-18,18,-7,11,19,6,23,-3,69,-15,28,-12,14,-19,3,-12,-28);
 cut(g,face,2,-66,13,-28,11,-18,17,-7,10,18,5,23,-3,66,-14,28,-11,14,-18,3,-11,-28);
 // Leave distinct dark and light planes when scaled down to the satellite.
 cut(g,ramp(g,0,-52,0,3,ink,'#2d145d',black,'#6f28a7'),2,-65,4,-21,-10,3,-12,-25);
 cut(g,'#542391',2,-64,-4,-32,-11,-27);
 cut(g,blue,-11,-27,-4,-32,-6,-16,-12,-9);
 cut(g,plum,2,-65,13,-28,4,-21);
 cut(g,'#a46aff',2,-65,8,-36,13,-28);
 cut(g,violet,4,-21,11,-18,17,-7,9,-10,-10,3);
 cut(g,ramp(g,-5,1,13,11,'#7823cb',ink,black,'#432c93'),-10,3,9,-10,16,-6,10,16,1,23);
 cut(g,'#392278',9,-10,16,-6,10,16,8,6);
 cut(g,'#a067ff',16,-6,10,18,5,23,8,9);
 cut(g,ramp(g,-10,9,-1,59,'#3c0c7d','#8932ed',plum,black),-10,3,1,23,-3,65,-14,28);
 cut(g,'#9053ff',-10,3,-6,25,-14,28);
 cut(g,ramp(g,-14,28,-3,65,ice,blue,plum),-14,28,-6,25,-3,65);
 cut(g,ink,1,23,5,23,-3,65);
 cut(g,ice,-19,3,-12,-28,-15,-3,-10,3,-14,9);
 cut(g,ice,2,-69,4,-23,2,-19,1,-29);
 cut(g,mist,4,-21,13,-28,6,-19);
 cut(g,mist,17,-7,11,19,9,17);
 cut(g,ice,-3,69,-6,25,-4,32);
 // Reflections along the fracture and the two separated splinters.
 halo(g,-6,2,22,violet);
 cut(g,lilac,5,-25,-6,3,2,26,-12,3);
 cut(g,ice,4,-21,-8,3,1,23,-11,3);
 cut(g,ice,-9,3,9,-10,2,-3);
 cut(g,'#dfc9ffa6',-14,28,-5,24,1,23,-7,26);
 cut(g,'#cfbcffb0',-11,-27,-4,-32,3,-21,-4,-31);
 cut(g,'#b4afffb5',-4,-30,-4,-13,-6,-10);
 cut(g,'#b4afffb5',1,23,7,5,8,4);
 cut(g,ice,-3,69,6,23,3,32);
 for(const [x,y] of [[-2,-24],[-8,-8],[6,-5],[4,9],[-9,18],[-4,37]]){
  g.fillStyle=mist;g.fillRect(x,y,1.3,1.3);
 }
 glint(g,-9,3,6,ice);glint(g,8,-37,3,mist);
 for(const s of [-1,1]){
  g.save();g.scale(s,s);g.translate(24,9);
  cut(g,lilac,2,-14,4,-3,-3,11,-2,0);
  cut(g,violet,2,-14,1,-2,-3,11,4,-3);
  cut(g,ice,2,-14,-2,0,0,1);
  g.restore();
 }
 g.restore();
}

function heart(g,tier,t){
 // A fractured amethyst keel below two swept brows. Keep the eye whites
 // and the bright central cleft wide enough to survive the 48px filter.
 cut(g,black,0,-21,13,-30,24,-15,18,11,0,41,-18,11,-24,-15,-13,-30);
 cut(g,'#d4a9ff',0,-17,13,-26,21,-13,15,10,0,35,-15,10,-21,-13,-13,-26);
 cut(g,ramp(g,0,-22,0,33,ice,lilac,violet,plum),0,-15,12,-24,19,-12,13,9,0,31,-14,8,-19,-12,-12,-24);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  cut(g,'#6826c9',7,-9,14,-22,19,-12,14,8,0,31);
  cut(g,'#af68ff',10,-7,14,6,0,31);
  cut(g,ice,14,6,0,34,6,16);
  cut(g,'#4e2199',5,9,15,1,9,7,12,8,3,19,8,10);
  cut(g,ink,-1,1,2,-17,12,-21,27,-27,21,-14,25,-13,14,0,6,3,0,13);
  cut(g,plum,1,-5,7,-16,18,-20,24,-24,15,-11,7,-6);
  cut(g,'#bd8cff',2,-7,15,-17,22,-20,15,-14,18,-15,10,-9);
  cut(g,'#fffbff',3,-4,18,-13,13,-5,7,-2);
  cut(g,blue,5,-3,12,-4,4,1);
  cut(g,lilac,19,1,27,-4,15,14,17,7,8,17,12,6);
  cut(g,ink,20,2,24,-1,14,11);
  g.restore();
 }
 // A deep bezel sets off the amethyst. The light travels down the keel.
 cut(g,black,0,-32,9,-14,4,1,8,7,0,32,-8,7,-4,1,-9,-14);
 cut(g,'#be95ff',0,-28,7,-14,0,4,-7,-14);
 cut(g,blue,0,-26,6,-14,0,1);
 cut(g,'#6f34d2',0,-26,-6,-14,0,1);
 cut(g,'#fffaff',0,-23,4,-13,0,-3,-3,-14);
 cut(g,ice,0,1,5,7,0,26,-5,7);
 cut(g,'#9c61ff',0,5,4,8,0,26);
 cut(g,'#cda2ff',0,5,-4,8,0,21);
 halo(g,0,-12,14+4*sin(t),'#af59ff');
 glint(g,0,-12,4+sin(t),ice);
 glint(g,0,12+7*sin(t),2+cos(t),ice);
 if(tier>=2)glint(g,10,8,2+2*sin(t),ice);
}

export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 const lift=sin(t);
 g.save();g.translate(64,64-1.5*lift);
 halo(g,0,0,63,'#7137df');
 // Thin bifurcated lunar diadem with a suspended star in its opening.
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const y=-53+1.6*lift;
  g.beginPath();g.moveTo(3,y);
  g.quadraticCurveTo(32,y-1,43,-21);
  g.quadraticCurveTo(26,y+5,3,y+3);
  g.fillStyle=mist;g.fill();
  cut(g,'#9b74ff',2,y+7,17,y+9,27,y+15,13,y+11);
  cut(g,lilac,2,31,17,14,13,32,5,45);
  cut(g,plum,6,31,15,20,10,32,6,41);
  if(tier>=3)feather(g,13,-17,27+lift*2,-51-3*lift,6,4,true);
  if(tier>=4)feather(g,3,-9,15,-57-2*lift,7,3,true);
  mantle(g,tier,t);
  g.restore();
 }
 halo(g,0,1,32,'#a349ff');
 heart(g,tier,t);
 const y=-42-1.25*tier+2*lift;
 cut(g,ice,0,y-12,-6,y,0,y+11,6,y);
 cut(g,plum,0,y-8,-4,y,0,y+8,4,y);
 cut(g,violet,0,y-8,4,y,0,y+5);
 glint(g,0,y,2.4+sin(t),ice);
 const end=55+2*cos(t-.4);
 cut(g,'#edddff',0,34,5,42,0,end,-5,42);
 cut(g,'#8542f3',0,37,3,42,0,end-3,-3,42);
 cut(g,mist,0,37,0,end-4,-3,42);
 glint(g,0,end-1,1.8-1.3*cos(t),ice);
 for(let i=0;i<tier*2;i++){
  const a=PI*i/tier+t;
  glint(g,50*cos(a),47*sin(a),1.4+1.2*cos(t*2+i),i%2?lilac:ice);
 }
 g.restore();
}

export function drawCorvusCrest(g,tier,t){
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  // Two pointed eclipses surround the outermost feather tips.
  if(tier>=2){
   const d=48+tier,rock=1.2*sin(t*4.71);
   g.beginPath();g.moveTo(31,-42);
   g.bezierCurveTo(d+4,-24,d+5,8,36,34);
   g.bezierCurveTo(d-1,10,d+1,-20,31,-42);
   g.fillStyle=lilac;g.fill();
   cut(g,ice,d-2,-12+rock,d+1,rock,d-3,12+rock,d-5,rock);
   cut(g,violet,d-2,-7+rock,d,rock,d-3,9+rock);
  }
  if(tier>=3)feather(g,9,26,38,41,4,10,true);
  if(tier===4){
   feather(g,23,25,49,27,5,10,true);
   cut(g,ice,31,-34,43,-48,41,-35,32,-23);
   cut(g,violet,33,-33,41,-44,39,-32);
  }
  for(let i=0;i<tier;i++){
   const a=.47+.24*i+.045*sin(t*4.71+i);
   const x=48*cos(a),y=48*sin(a);
   cut(g,i%2?lilac:ice,x-2,y,x,y-4,x+2,y,x,y+4);
   cut(g,plum,x-1,y,x,y-2,x,y+3);
  }
  g.restore();
 }
}

// Spread wings share a wrist. The long primaries separate on the upstroke,
// and the shorter, brighter coverts follow a fraction of a beat later.
function flightWing(g,beat,detail){
 const wrist=-15-3*beat;
 if(detail){
  // Long separated primaries, then the overlapping secondary fan. The
  // outer feathers trail the wrist more than the short shoulder feathers.
  for(let i=0;i<8;i++){
   const x=64-i*2.4-i*i*.53;
   const y=-23+10*i-.64*i*i-beat*(9-i*.6);
   feather(g,26-i*2.85,wrist+4+i*1.53,x,y,4.9+i*.36,5+1.1*i,i===0||i===4);
  }
  for(let i=0;i<5;i++){
   const end=45-4*i-i*i*.66;
   feather(g,19-i*3,wrist+6+i*1.5,end,-7+i*6-beat*3,4.7+i*.3,6,i===1);
  }
 }else{
  for(let i=0;i<4;i++){
   const x=60-i*11,y=-20+i*12-beat*10;
   cut(g,ink,11+i*4,0,31,-9,x,y,x-6,y+10,7,12);
   cut(g,'#c28aff',22,1,x,y,x-8,y+9);
  }
 }
 cut(g,ink,2,0,12,wrist+6,21,wrist,34,wrist+2,48,wrist-2,37,wrist+9,15,0);
 cut(g,plum,3,0,18,wrist+2,38,wrist+4,26,-6,21,-7,12,4);
 cut(g,blue,6,0,19,wrist,37,wrist+2,21,wrist+4);
 cut(g,ice,9,-4,19,wrist,28,wrist+1,18,wrist+3);
 cut(g,'#bb6fff',8,3,14,-4,25,-5,16,-2);
 if(detail){
  cut(g,'#743aca',12,-5,21,wrist+4,31,wrist+4,20,wrist+8);
  cut(g,lilac,20,wrist+5,24,wrist+4,23,wrist+6);
  cut(g,ice,32,wrist+4,44,wrist,36,wrist+4);
 }
}

function ravenHead(g){
 // A narrow ivory brow and a curved upper mandible keep the profile
 // readable against the wing, even on the half-resolution effect layer.
 cut(g,lilac,-11,-5,-8,-14,-3,-18,5,-18,10,-15,13,-10,11,-4,8,4,0,19,-9,6,-13,8,-11,0,-14,1);
 cut(g,ink,-11,-3,-7,-14,-2,-17,4,-17,9,-14,12,-9,8,3,0,17,-8,4,-12,7,-10,-2);
 cut(g,'#6338a5',-10,-6,-7,-14,-1,-17,6,-16,9,-13,4,-14,-2,-13);
 cut(g,'#27113e',-10,-2,-3,-9,1,-3,8,-2,4,7,-2,10,-8,4);
 cut(g,'#9e77ff',-11,3,-8,-4,-3,0,2,1,-3,3,-8,0);
 cut(g,plum,-10,6,-7,2,2,6,-6,6);
 cut(g,lilac,-7,-10,-1,-15,4,-15,-2,-14);
 cut(g,ice,-7,-12,-2,-16,4,-17,-1,-15);
 // Beak projects clear of the neck with a dark break between the jaws.
 g.beginPath();g.moveTo(7,-11);g.quadraticCurveTo(22,-10,22,-1);
 g.quadraticCurveTo(17,-5,9,-3);g.lineTo(4,-4);
 g.fillStyle=mist;g.fill();
 cut(g,ink,7,-10,16,-8,20,-5,22,-1,16,-4,6,-3,10,-6);
 cut(g,'#8155bf',6,-5,11,-9,17,-7,12,-7);
 cut(g,lilac,7,-4,17,-5,9,-2,4,-2);
 cut(g,ice,10,-9,13,-8,11,-8);
 cut(g,'#8e5cdc',-3,-12,5,-11,10,-13,7,-10,3,-9);
 cut(g,'#fffaff',-1,-10,6,-10,4,-8,2,-8);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  cut(g,'#6f36be',0,9,10,1,8,8,6,7,1,16);
  cut(g,lilac,0,10,10,1,6,7,3,9);
  g.restore();
 }
 cut(g,ice,0,6,2.3,10,0,16,-2.3,10);
}

// The Sovereign's wrists lead the wingbeat. The long tips follow, spread
// on the downstroke and come together again as the wrists lift.
function sovereignWing(g,t){
 const beat=sin(t),wrist=-15-4*beat;
 const lift=sin(t-.56);
 for(let i=0;i<7;i++){
  const x=65-i*2.8-i*i*.69,y=-26+12*i-.75*i*i-(11-i)*lift;
  feather(g,24-i*2.8,wrist+3+i*1.65,x,y,5.4+.16*i,6+i,i===0||i===5);
 }
 cut(g,ink,4,2,16,wrist-2,25,wrist-3,43,wrist+2,55,wrist,31,0,17,6);
 cut(g,'#8848ec',5,1,17,wrist-1,26,wrist-3,48,wrist+2,25,wrist+2);
 cut(g,ice,7,-1,17,wrist-1,26,wrist-3,21,wrist,16,wrist+3);
 for(let i=0;i<4;i++){
  feather(g,19-i*3,wrist+3+i*2,48-i*6-i*i*.86,wrist+7+i*7-lift*2,5.4,7,i===2);
 }
 // Inlaid amethyst coverts along the shoulder.
 cut(g,ink,4,2,16,wrist+2,26,wrist,43,wrist+3,25,-4,19,-6,12,4);
 cut(g,'#5326a4',7,0,17,wrist+3,39,wrist+3,24,-7,20,-9,14,-2);
 cut(g,blue,9,0,17,wrist+2,26,wrist,20,wrist+4);
 cut(g,mist,13,-4,20,wrist+5,30,wrist+4,21,wrist+7);
 cut(g,ice,17,wrist+9,20,wrist+4,23,wrist+5,20,wrist+7);
 cut(g,lilac,28,wrist+7,32,wrist+4,42,wrist+3);
}

export function crow(g,x,y,w,t,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/128,w/128);
 const beat=sin(t),large=w>=90;
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  if(large)sovereignWing(g,t);
  else{g.rotate(-beat*.17);flightWing(g,beat,false);}
  g.restore();
 }
 if(large){
  for(let i=-2;i<=2;i++)quill(g,3*i,5,-i*.22,21-Math.abs(i)*4,3.5,i===0);
  g.scale(.82,.9);
  ravenHead(g);
 }else{
  cut(g,lilac,-12,5,-9,-16,3,-21,19,-7,7,-4,0,24);
  cut(g,ink,-9,3,-7,-14,4,-18,14,-7,5,-6,0,17);
  cut(g,ice,-3,-10,8,-9,2,-3);
  cut(g,ice,-6,3,7,2,0,17);
 }
 g.restore();
}
export function drawCorvusImpact(g,u){
 g.save();g.translate(40,40);g.globalAlpha*=1-u;
 halo(g,0,0,35,violet);
 // The impact strip is baked once. A dark incision behind the light
 // spine keeps contact readable on both pale shields and dark hulls.
 g.rotate(-.68);
 const reach=5+30*(1-(1-u)**3);
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  cut(g,ink,-3,-5,reach,-9*u,2,6);
  cut(g,lilac,-3,-4,reach,-9*u,2,4);
  cut(g,ice,0,-2,reach,-9*u,0,2);
  quill(g,reach*.36,3+u*16,.54+u,14-8*u,3.6,true);
  quill(g,-reach*.5,4+u*9,.93+u,12-5*u,3);
  g.restore();
 }
 glint(g,0,0,10*(1-u),ice);
 g.restore();
}

// Local +X is the pilot's heading. Lay the vanes down from the shoulder
// to the tip, then let the two loose primaries drift apart as speed fades.
export function drawCorvusDash(g,length,fade,t){
 const spread=1-fade,beat=sin(t*13);
 const l=length*.91;
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  const lift=15+spread*13+beat*3;
  for(let i=0;i<3;i++){
   const x=-l*(1-i*.13),y=lift*(.34+.62*i);
   g.beginPath();g.moveTo(2,2);
   g.bezierCurveTo(-l*.32,4,-l*.46,y+18,x,y);
   g.quadraticCurveTo(x*.59,y*.77,2,2);
   g.fillStyle=i===2?'#9765f896':'#7234eea8';g.fill();
   feather(g,-3,3+i*2,x,y,5-i,5+i*2,i===1);
   g.beginPath();g.moveTo(-9,5+i*2);
   g.quadraticCurveTo(-l*.48,5+y+5*i,x,y);
   g.strokeStyle=i===1?ice:'#b89bff';g.lineWidth=i===1?2.3:1.4;g.stroke();
  }
  const x=-l*(.6+.18*spread),y=lift*1.46;
  quill(g,x,y,1.21-spread*.57,21-6*spread,4,true);
  cut(g,ice,x+27,y-5,x+31,y-3,x+27,y-1,x+19,y-2);
  cut(g,lilac,x-18,y-9,x-12,y-8,x-18,y-6,x-26,y-7);
  g.restore();
 }
 cut(g,plum,0,-6,-l*.35,-4,-l*1.12,0,-l*.35,4,0,6);
 cut(g,mist,0,-3,-l*.34,-2,-l*1.12,0,-l*.34,2,0,3);
}

// The dash starts with a downstroke and folds into a narrow glide. The
// silhouette stays behind the pilot so the bright eye remains visible.
export function drawCorvusPose(g,p,tier,r,time,dash,heading){
 const matriarch=p.path==='Raven Matriarch';
 const beat=p.wingTime>0?sin(p.wingTime/.38*PI):0;
 const open=p.counterFlash>0?1:beat;
 if(!(dash>0||open||matriarch))return;
 const glide=dash>0?Math.min(1,dash/.17):0;
 const flare=sin(PI*glide);
 const span=dash>0?1.02+.44*glide+.7*flare:1+.88*open+(matriarch?.42:.04*tier);
 const tilt=dash>0?1.12-.42*flare:(matriarch?.36:.63)-.69*open;
 g.save();g.scale(r/64,r/64);
 if(dash>0)g.rotate(heading+PI/2);
 if(!matriarch)g.globalAlpha*=Math.min(1,4*(glide||open));
 for(const s of [-1,1]){
  g.save();g.scale(s*span,1.42+.24*open);
  g.rotate(tilt);
  flightWing(g,dash>0?glide*2-1:open+.15*cos(time*4),true);
  g.restore();
 }
 g.restore();
}
