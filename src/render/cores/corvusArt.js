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
 const lift=1.6*sin(t),span=tier*1.8;
 // A high arched wrist and long outer primaries frame a dark negative space.
 for(let i=0;i<5;i++){
  const x=17+6*i,y=-3-4*i;
  const tip=17+9*i+span*.92,low=39-7*i-i*i*1.9+lift+2*cos(t+i*.75);
  feather(g,x,y,tip,low,10-i*.6,-17+2*i,tier>=2&&i===3);
 }
 for(let i=0;i<4;i++){
  const u=i/3;
  feather(g,10+6*i,-6-4*i,32+8*i+span*.49,12-13*i-9*u*u+lift,9-i,-8,i===1||tier>2&&i===3);
 }
 cut(g,'#ba81ff',7,4,15,-17,29,-25,40,-26,53+span*.5,-40-lift,48,-21,31,-10,25,0);
 cut(g,ink,9,2,17,-16,30,-23,41,-25,51+span*.5,-36-lift,44,-19,28,-9,21,3);
 cut(g,'#442478',14,-8,23,-17,43,-25,31,-13,28,-15,21,-5);
 cut(g,blue,15,-7,25,-18,38,-20,27,-16);
 cut(g,ice,17,-11,26,-19,32,-19,24,-16);
 for(let i=0;i<3;i++)feather(g,11+i*5,0-i*4,27+i*7,14-i*9+lift,5,-5,i===0);
 if(tier>0)feather(g,17,-12,39+2*tier,-41-tier*3+lift,5.2,-5,true);
 if(tier>=3)feather(g,25,6,49+2*tier,25+lift,6,-12,true);
}

function blade(g){
 // Concave obsidian blade and a continuous white cutting edge.
 g.beginPath();g.moveTo(-35,-36);
 g.bezierCurveTo(-20,-61,27,-60,45,-25);
 g.quadraticCurveTo(55,-6,52,14);
 g.bezierCurveTo(43,-15,9,-32,-21,-20);
 g.fillStyle=lilac;g.fill();
 g.beginPath();g.moveTo(-34,-36);
 g.bezierCurveTo(-17,-59,29,-57,46,-19);
 g.lineTo(52,12);
 g.bezierCurveTo(38,-18,9,-37,-21,-23);
 g.fillStyle=ink;g.fill();
 cut(g,plum,-24,-39,-10,-48,9,-49,27,-41,39,-27,23,-37,24,-32,9,-39,4,-36,-8,-40);
 cut(g,'#9855ff',-26,-31,-6,-39,12,-37,31,-26,44,-12,21,-27,11,-29,13,-32,-9,-30);
 cut(g,blue,-9,-50,9,-48,26,-40,10,-45,3,-44);
 g.beginPath();g.moveTo(-23,-21);
 g.bezierCurveTo(10,-38,46,-12,52,14);
 g.bezierCurveTo(40,-14,6,-28,-23,-18);
 g.fillStyle=ice;g.fill();
 cut(g,'#bca4ff',-11,-43,3,-48,-2,-43,10,-45,4,-41,16,-41,6,-39,-4,-40);
 cut(g,ice,-16,-40,-9,-45,-11,-41);
 cut(g,lilac,23,-34,28,-29,17,-34,11,-40);
 cut(g,mist,32,-25,39,-17,28,-25);
}

export function scythe(g,x,y,angle,size,double=false,skull=false,time=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size/112,size/112);
 cut(g,lilac,-25,-43,-19,-45,14,38,19,43,16,55,9,46);
 cut(g,ink,-23,-42,-20,-43,13,39,16,46,15,51,10,44);
 cut(g,'#9855ff',-17,-24,-9,-14,8,32,1,21);
 cut(g,ice,10,41,17,44,16,53,14,46);
 blade(g);
 if(double){g.save();g.translate(-40,-9);g.scale(-.68,.78);blade(g);g.restore();}
 for(let i=0;i<3;i++)quill(g,-23-i*4,-34+i*2,.05+i*.25+.17*sin(time+i),32-i*6,4,i===1);
 cut(g,lilac,-33,-40,-25,-48,-14,-47,-8,-38,-19,-18,-29,-31);
 cut(g,skull?ice:plum,-32,-40,-24,-47,-15,-45,-10,-38,-20,-20,-23,-30,-30,-33);
 if(skull){
  cut(g,'#9164d7',-31,-40,-25,-45,-28,-38,-22,-31,-25,-31);
  cut(g,'#52328b',-10,-38,-12,-41,-18,-31,-19,-22,-14,-31);
  cut(g,blue,-20,-44,-23,-40,-20,-34,-17,-40);
  cut(g,violet,-26,-35,-22,-34,-20,-25,-23,-31);
 }
 cut(g,skull?ink:ice,-29,-41,-21,-38,-22,-33,-27,-35);
 cut(g,skull?ink:ice,-11,-41,-18,-38,-17,-33,-14,-35);
 cut(g,'#9262c9',-20,-35,-16,-32,-20,-19);
 cut(g,ice,-22,-47,-20,-54,-17,-46,-20,-40);
 cut(g,ice,-28,-44,-39,-49,-31,-40);
 g.restore();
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
 cut(g,ink,0,-31,8,-13,4,5,0,20,-6,6,-4,-6,-8,-14);
 cut(g,blue,0,-26,6,-13,1,0,4,3,0,16,-4,4,-2,0,-6,-13);
 cut(g,'#d183ff',0,-19,5,-12,0,-3,-4,-11);
 cut(g,ice,0,-20,2,-10,0,-3,-3,-12);
 cut(g,'#fffaff',0,0,3,4,0,15,-2,5);
 glint(g,0,-12,3+sin(t),ice);
 glint(g,-10,8,2+2*cos(t),lilac);
 if(tier>=2)glint(g,10,8,2+2*sin(t),ice);
}

export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 g.save();g.translate(64,64+Math.round(1.5*sin(t)));
 halo(g,0,0,63,'#7531dc');
 // The crescent orbits behind the shoulders, with a gap above the crown.
 g.save();g.rotate(-.31+.11*sin(t));
 g.beginPath();g.moveTo(-42,-19);
 g.bezierCurveTo(-30,-61,17,-69,51,-23);
 g.bezierCurveTo(16,-53,-20,-43,-42,-19);
 g.fillStyle=mist;g.fill();
 cut(g,ink,-39,-23,-25,-43,-6,-51,11,-50,30,-42,44,-30,20,-42,0,-43,-25,-34);
 cut(g,violet,-36,-26,-18,-43,1,-48,24,-44,-1,-45,-21,-38);
 cut(g,lilac,-29,-35,-33,-31,16,42,15,54,23,49,19,42);
 cut(g,ink,-30,-34,-31,-31,18,44,17,51,21,48);
 glint(g,-27,-37,3+cos(t),ice);g.restore();
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if(tier>=2)feather(g,6,12,22+tier*3,44,7,-7,true);
  mantle(g,tier,t);
  if(tier>=3)feather(g,13,-17,27+sin(t)*2,-52,6,4,true);
  if(tier>=4)feather(g,3,-9,14,-60+sin(t),8,3,true);
  cut(g,lilac,3,29,18,15,11,32,4,39);
  cut(g,plum,6,31,15,20,10,32,6,36);
  g.restore();
 }
 halo(g,0,1,34,'#a349ff');
 heart(g,tier,t);
 const y=-34-3*tier+2*sin(t);
 cut(g,lilac,0,y-11,-6,y,0,y+11,6,y);
 cut(g,plum,0,y-8,-4,y,0,y+7,4,y);
 glint(g,0,y,2+sin(t),ice);
 quill(g,0,35,.04*cos(t),18+2*tier,5,true);
 for(let i=0;i<tier*2;i++){
  const a=2*PI*i/(tier*2)+t*.5;
  glint(g,49*cos(a),46*sin(a),1.7+1.4*cos(t*2+i),i%2?lilac:ice);
 }
 g.restore();
}

export function drawCorvusCrest(g,tier,t){
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  // Higher evolutions grow a pair of broken lunar crowns.
  if(tier>=2){
   const d=48+tier*.96;
   g.beginPath();g.moveTo(26,-43);
   g.quadraticCurveTo(d+16,-25,d-7,28);
   g.quadraticCurveTo(d+7,-10,26,-43);
   g.fillStyle=lilac;g.fill();
   cut(g,ice,d-4,-13,d,0,d-6,10,d-8,0);
  }
  if(tier>=3)feather(g,9,27,41,42,4,10,true);
  if(tier===4){
   feather(g,23,25,49,27,5,10,true);
   cut(g,ice,32,-34,45,-48,42,-35,32,-23);
   cut(g,violet,34,-33,43,-44,39,-32);
  }
  for(let i=0;i<tier;i++){
   const a=.42+.24*i+.045*sin(t*2+i);
   quill(g,46*cos(a),46*sin(a),a-1,7+tier,2,i%2===0);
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

export function crow(g,x,y,w,t,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/128,w/128);
 const beat=sin(t),large=w>=90;
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  g.rotate(-beat*(large?.08:.17));
  flightWing(g,beat,large);
  g.restore();
 }
 if(large){
  for(let i=-1;i<=1;i++)quill(g,4*i,9,-i*.34,13-Math.abs(i)*4,2.2,true);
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
 for(let i=0;i<7;i++){
  const a=i*2*PI/7+u*.48,r=3+u*26;
  quill(g,cos(a)*r,sin(a)*r,a-PI/2,14*(1-u)+3,3,i%2===0);
 }
 g.rotate(-.58);
 cut(g,ice,-32*u,0,0,-4*(1-u),32*u,0,0,4*(1-u));
 glint(g,0,0,13*(1-u),lilac);
 g.restore();
}

// Paint behind the filtered body so the wings never hide the gemstone.
export function drawCorvusPose(g,p,tier,r,time,dash,heading){
 const matriarch=p.path==='Raven Matriarch';
 const open=p.counterFlash>0?1:p.wingTime>0?sin(p.wingTime/.38*PI):0;
 g.save();g.scale(r/64,r/64);
 if(p.path==='Dread Reaper')scythe(g,7,-4,-.4+.13*sin(time*2),150,true,false,time);
 if(dash>0||open||matriarch){
  if(dash>0)g.rotate(heading+PI/2);
  const span=1+.6*open+(matriarch?.4:.04*tier);
  for(const s of [-1,1]){
   g.save();g.scale(s*span,1.55);
   g.rotate(dash>0?1.12:matriarch?.33-.36*open:.51-.52*open);
   flightWing(g,dash>0?-.5:open+.15*cos(time*4),true);
   g.restore();
  }
 }
 g.restore();
}
