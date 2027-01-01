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

// The primaries bend away from the wrist. Dark vanes share a narrow
// moonlit edge, while the underside catches light from the violet fire.
function pinion(g,x,y,tx,ty,bow,w,bright){
 const dx=tx-x,dy=ty-y,l=Math.hypot(dx,dy);
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(.28*l,-bow-w,.74*l,-bow*.82-w*.3,l,0);
 g.lineTo(l*.78,-bow*.39);
 g.lineTo(l*.63,-bow*.48);
 g.lineTo(l*.72,-bow*.27);
 g.quadraticCurveTo(l*.26,-bow*.28+w*1.56,0,0);
 g.fillStyle=bright?'#dbceff':'#9983ed';g.fill();
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(.3*l,-bow-w+1.8,.7*l,-bow*.82-w*.3+1.5,l,0);
 g.lineTo(.68*l,-bow*.53);
 g.lineTo(.57*l,-bow*.52);
 g.lineTo(.67*l,-bow*.32);
 g.quadraticCurveTo(.32*l,-bow*.25+w*1.3,0,0);
 g.fillStyle='#0a0719';g.fill();
 cut(g,'#312052',0,0,.36*l,-bow*.8-w*.47,.63*l,-bow*.73,.38*l,-bow*.41,.26*l,-bow*.32+w*.48);
 cut(g,bright?'#bbaafa':'#68559b',.17*l,-bow*.51-w*.1,.34*l,-bow*.7-w*.26,.64*l,-bow*.74,.42*l,-bow*.64);
 cut(g,'#8147bd',.26*l,-bow*.24+w*.73,.54*l,-bow*.36+w*.4,.4*l,-bow*.26+w*.63);
 g.restore();
}

function mantle(g,tier,t){
 const up=sin(t),lag=sin(t-.9);
 const wrist=-29-4*up-tier*.94,span=tier*.85;
 // Lower wings fall like a split train beneath the higher, arched pair.
 for(let i=0;i<3;i++){
  const end=46-i*10+span+2*lag;
  pinion(g,9,1+3*i,end,31+i*8+3*sin(t-i*.41),4+i*2,7,i===2);
 }
 if(tier>=2)pinion(g,13,6,53+span,26-5*lag,17,6,true);
 for(let i=0;i<6;i++){
  const lift=sin(t-.42-.14*i);
  const x=59-i*.72-.81*i*i+1.8*lift;
  const y=-9+i*10-6*lift;
  pinion(g,28-i*3.4,wrist+4+3.42*i,x,y,13-i*1.7,10-i*.28,i===0||i===3);
 }
 // The shoulder is a continuous dihedral, with short coverts underneath.
 const h=wrist-7;
 g.beginPath();g.moveTo(9,-4);
 g.bezierCurveTo(18,-35,23,h-5,38,h);
 g.quadraticCurveTo(53,h+5,59,-16-5*lag);
 g.quadraticCurveTo(38,wrist-7,30,wrist+9);
 g.lineTo(22,-6);g.lineTo(16,-2);g.closePath();
 g.fillStyle='#100c22';g.fill();
 g.beginPath();g.moveTo(11,-12);g.bezierCurveTo(26,h-14,40,h-12,57,h+18);
 g.bezierCurveTo(39,h-5,28,h-3,11,-12);
 g.fillStyle=ramp(g,13,-12,49,h,'#7c32b8','#312447','#786caa','#524578');g.fill();
 g.beginPath();g.moveTo(15,-21);g.bezierCurveTo(26,h-10,40,h-12,57,h+18);
 g.strokeStyle='#ccc8ff';g.lineWidth=1.4;g.stroke();
 cut(g,'#0d0821',24,h+7,34,h-1,44,h+4,40,h+4,48,h+10,31,h+4);
 cut(g,'#6d5991',17,-20,26,wrist-4,37,h+3,27,wrist);
 cut(g,'#f2ecff',20,-25,26,wrist-4,33,h+1,28,wrist-3);
 for(let i=0;i<4;i++){
  pinion(g,23-i*3,wrist+7+i*3.8,49-i*5,-17+i*8-5*lag,8-i*.75,5.5,i===2);
 }
 cut(g,'#0b0616',8,0,17,-20,30,wrist+5,24,-14,29,-18,18,4);
 cut(g,'#8941af',11,-2,21,-21,18,-11,23,-15,15,1);
 cut(g,'#e6b6ff',14,-7,20,-19,18,-10);
 if(tier>=1){
  pinion(g,14,-8,30+span,-51-4*lag,3,7,true);
  cut(g,'#d5bdf9',17,-26,31+span,-51-4*lag,23,-24);
  cut(g,'#5f3988',18,-26,30+span,-49-4*lag,23,-28);
 }
 if(tier>=3)pinion(g,25,-27,48+span,-48-2*up,2,5,true);
 glint(g,33+6*lag,h+2,1.9+1.1*cos(t),mist);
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

// A four-point flame is repeated at the heart of the dash rift.
function star(g,x,y,rx,ry,color){
 g.beginPath();g.moveTo(x,y-ry);
 for(const s of [1,-1]){
  g.quadraticCurveTo(x+s*.075*rx,y-s*.09*ry,x+s*rx,y);
  g.quadraticCurveTo(x+s*.075*rx,y+s*.09*ry,x,y+s*ry);
 }
 g.fillStyle=color;g.fill();
}

function heart(g,t){
 const pulse=.5+.5*cos(t);
 // Long black setting, a violet geode and two opposing silver clasps.
 cut(g,black,0,-32,18,-16,13,10,21,27,13,22,0,56,-13,22,-21,27,-13,10,-18,-16);
 cut(g,'#c9b9ef',0,-25,16,-13,13,3,0,43,-13,3,-16,-13);
 cut(g,ramp(g,0,-25,0,37,'#67329e','#ea99ff','#a820ea','#380e76','#f970ff'),0,-23,15,-12,10,6,0,40,-10,6,-15,-12);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  cut(g,'#602080',0,-23,14,-12,11,-3,7,-12);
  cut(g,'#ffa7ff',1,-22,10,-11,2,-13,0,13);
  cut(g,'#571680',0,36,11,2,5,7,3,17);
  cut(g,'#de88ff',0,30,2,14,9,5);
  // The collar flares up into a pair of dark silver horns.
  cut(g,'#d4c8fe',0,-21,10,-26,18,-41,14,-22,21,-27,11,-11,4,-16);
  cut(g,ink,0,-20,11,-25,17,-38,12,-18,18,-24,11,-13,4,-17);
  cut(g,'#77489a',5,-19,15,-32,10,-17);
  cut(g,'#dcb5ff',0,13,14,-3,22,-12,16,5,18,4,7,17,1,29);
  cut(g,ink,0,16,19,-7,13,9,16,6,7,15,2,26);
  cut(g,'#735289',6,12,16,-1,12,8);
  cut(g,'#fff7ff',1,13,15,-3,8,8);
  // A split obsidian train frames the tapered tip without filling it.
  cut(g,'#8876ba',5,21,14,12,18,21,32,40,17,34,21,46,10,38,0,56);
  cut(g,black,6,22,13,13,16,22,30,39,14,31,20,44,9,36,0,54);
  cut(g,'#3b1b5a',9,27,13,17,17,25,26,36,12,29,15,34);
  cut(g,'#ba6fe8',15,28,13,18,25,35);
  cut(g,'#ead7fb',1,48,5,29,7,31);
  g.restore();
 }
 cut(g,'#250934',0,-35,7,-24,0,-13,-7,-24);
 cut(g,'#fce8ff',0,-32,5,-24,0,-17,-5,-24);
 cut(g,'#ad49ff',0,-30,4,-24,0,-18,-3,-24);
 cut(g,'#59189c',0,-30,4,-24,0,-18);
 halo(g,0,-5,16+5*pulse,'#bb1aff');
 halo(g,0,-5,10,'#fc65ed');
 star(g,0,-5,13,18,'#e082ff');
 star(g,0,-5,7+3*pulse,9+3*pulse,'#fff6ff');
 glint(g,0,-5,2+2*pulse,ice);
 glint(g,0,33+5*sin(t),2+pulse,lilac);
}

// A thin current of magic connects the two wing jewels. The bright
// edge leads the translucent ribbon as it curves around the setting.
function witchfire(g,t,tier){
 const y=6+6*sin(t-.4),x=39+tier*1.5+1.5*cos(t);
 g.beginPath();g.moveTo(0,16);
 g.bezierCurveTo(12,17,31,y-11,x,y);
 g.bezierCurveTo(28,y-5,19,21,0,16);
 g.fillStyle='#a735f8c9';g.fill();
 g.beginPath();g.moveTo(0,16);
 g.bezierCurveTo(14,18,32,y-9,x,y);
 g.strokeStyle='#ef8bff';g.lineWidth=1;g.stroke();
 halo(g,x,y,19,'#9100ff');
 halo(g,x,y,10,'#bd27f7');
 g.beginPath();g.moveTo(x,y+6);
 g.bezierCurveTo(x-12,y+3,x-4,y-7,x+4,y-16);
 g.bezierCurveTo(x-2,y-3,x+13,y-1,x,y+6);
 g.fillStyle='#b931fb';g.fill();
 g.beginPath();g.moveTo(x+12,y-6);
 g.bezierCurveTo(x+14,y+8,x-8,y+12,x-8,y+2);
 g.bezierCurveTo(x-6,y+11,x+12,y+4,x+12,y-6);
 g.fillStyle='#eb8dff';g.fill();
 star(g,x,y,5.5,8,'#ffd7ff');
 glint(g,x+6*sin(2*t),y-6+4*cos(2*t),1.6,lilac);
 if(tier>=2){
  for(let i=0;i<7;i++){
   const u=i/6;
   const a=13+(x-13)*u,b=21+(y-21)*u+10*sin(PI*u);
   cut(g,i%2?lilac:ice,a-1.6,b,a,b-1.5,a+1.6,b,a,b+1.5);
  }
 }
}

export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 const rise=sin(t);
 g.save();g.translate(64,64-1.5*rise);
 halo(g,0,0,62,'#7021b3');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  mantle(g,tier,t);
  g.restore();
 }
 halo(g,0,-8,30,'#8b34e2');
 heart(g,t);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  witchfire(g,t,tier);
  g.restore();
 }
 const y=-44+2*rise;
 halo(g,0,y,16,'#b038ff');
 star(g,0,y,6,10,'#d77aff');
 star(g,0,y,3,7,ice);
 if(tier>=4){
  cut(g,mist,-11,y-9,0,y-4,11,y-9,0,y-1);
  glint(g,0,y-9,3,ice);
 }
 g.restore();
}

export function drawCorvusCrest(g,tier,t){
 // The outer arcs are open at the shoulder, with the points descending
 // along the lower wings. Keep these live accents cheap in combat.
 const beat=sin(t*1.5*PI);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if(tier>=2){
   const x=48+tier*.65;
   g.beginPath();g.moveTo(x,-18);
   g.quadraticCurveTo(x+1,31,20,47);
   g.quadraticCurveTo(x+4,23,x,-18);
   g.fillStyle='#c899ff';g.fill();
   star(g,x-3,12+3*beat,3,6,ice);
  }
  if(tier>=3){
   cut(g,'#b883eb',4,41,21,35,15,45,16,40,6,52);
   cut(g,ink,6,42,18,37,8,48);
  }
  if(tier===4){
   g.beginPath();g.moveTo(6,-48);
   g.quadraticCurveTo(25,-53,44,-32);
   g.quadraticCurveTo(22,-50,6,-46);
   g.fillStyle=mist;g.fill();
   star(g,39,-37,4,9,lilac);
   star(g,29,38,5,9,ice);
  }
  star(g,25,32+4*beat,3,5,lilac);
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
   const y=-13+10*i-.66*i*i-beat*(10-i*.6);
   pinion(g,26-i*2.85,wrist+4+i*1.53,x,y,9-i*.7,7.4-i*.23,i===0||i===4);
  }
  for(let i=0;i<5;i++){
   const end=45-4*i-i*i*.66;
   pinion(g,19-i*3,wrist+6+i*1.5,end,-7+i*6-beat*3,5,5.4,i===1);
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

// Pull each corner towards the center, leaving four long, fine points.
function fissure(g,w,h,color){
 g.beginPath();g.moveTo(0,-h);
 for(const s of [1,-1]){
  g.bezierCurveTo(s*.036*w,-s*.11*h,s*.09*w,-s*.033*h,s*w,0);
  g.bezierCurveTo(s*.09*w,s*.033*h,s*.036*w,s*.11*h,0,s*h);
 }
 g.fillStyle=color;g.fill();
}

const corvusRift={
 haze:'#4b239baf',abyss:'#080418',fold:'#5226a695',bank:'#43198f98',
 shadow:'#0a061e',slate:'#11062ec7',ridge:'#b189ff98',mid:'#26215f',
 fleck:'#a985e9',stone:'#100927',filament:'#873defc4',streak:'#9852ff',
 shard:'#ad84ff',core:'#170d35',edge:'#6257b3',glint:'#dec9ff',
 outer:'#703ae0',inner:'#d144fe',hot:'#ff87ff',white:'#fff9ff',
 star:'#f2e5ff'
};
const sirenRift={
 haze:'#077d9faf',abyss:'#02081a',fold:'#1169ae95',bank:'#00648398',
 shadow:'#03122a',slate:'#081e39c7',ridge:'#86efff98',mid:'#144168',
 fleck:'#7cdeef',stone:'#021128',filament:'#09c4eec4',streak:'#33efff',
 shard:'#6cfcff',core:'#061734',edge:'#178cba',glint:'#bffbff',
 outer:'#078ade',inner:'#0adedf',hot:'#70ffff',white:'#f2ffff',
 star:'#eaffff'
};

// The origin is fixed in the arena. The seam opens vertically, the
// horizontal tear follows, then the two edges pull back into the star.
// No screen-wide flash or per-frame gradient is needed on the pixel layer.
export function drawCorvusRift(g,fade,v,phase=0,id='corvus'){
 const p=id==='siren'?sirenRift:corvusRift;
 const u=1-fade,reduced=v.reduced;
 const open=Math.min(1,u/.16);
 const close=Math.min(1,fade/.47);
 const bloom=reduced ? .64 : (1-(1-open)**3)*close;
 const height=reduced?42:34+45*bloom+6*sin(PI*u);
 const width=reduced?28:12+50*bloom;
 const time=reduced?0:v.time*5+phase;
 g.globalAlpha*=Math.min(1,fade*3.6)*(reduced ? .68 : 1);
 v.glow(g,id,0,0,width*2.6,height*1.8,.36);
 v.glow(g,id,0,0,width*2.45,68,.56);
 // A black fissure with a blue-violet penumbra stays visible on top of
 // bright planets. The pointed ends are always upright, even on diagonals.
 fissure(g,width*1.18,height*1.07,p.haze);
 fissure(g,width,height,p.abyss);
 if(!reduced){
  for(const side of [-1,1]){
   g.save();g.scale(side,side);
   // Sheared banks on either side of the tear. Offset the two halves
   // so the tip of each fracture is distinct from the one opposite it.
   for(let j=0;j<2;j++){
    g.save();
    if(j)g.rotate(PI*.5);
    const l=j?height:width;
    for(const edge of [-1,1]){
     g.save();g.scale(1,edge);
     const q=sin(time+edge*2+side+j),h=(j?9:15)*bloom*(1+.14*q);
     const ridge=l*(.41+.11*cos(time*.83+edge*2-side+j));
     // Two torn ridges with short luminous cuts between their folds.
     cut(g,p.fold,0,0,10,h*1.23,16,h*(1.27+q*.22),13,h*.77,l*.63,h*(.91+.2*q),l*.57,h*.47,l*1.07,h*.4,l*.76,0);
     cut(g,p.bank,0,0,3,h*1.56,l*.34,h*(1+.21*q),l*.27,h*.7,l*.69,h*.68,l*.57,h*.25,l*1.15,0);
     cut(g,p.shadow,0,-1,0,h,l*.32,h*(1+.13*q),l*.26,h*.65,l*.64,h*.51,l*.49,h*.3,l*1.15,0);
     cut(g,p.slate,l*.17,h*.44,ridge,h*(.9+.32*q),ridge-5,h*.49,ridge+12,h*.4,ridge+6,h*.23,l,h*.1,l*.3,-1);
     cut(g,p.ridge,ridge-8,h*.67,ridge,h*(.86+.32*q),ridge-2,h*.52);
     cut(g,p.mid,l*.19,h*.64,l*.49,h*.47,l*.38,h*.29,l*.79,h*.23,l*.48,h*.09);
     g.fillStyle=p.fleck;
     g.fillRect(ridge-2,h*1.24,1.5,1.5);
     g.fillStyle=p.stone;
     g.fillRect(ridge+6,h*.85,2.2,2.2);
     cut(g,p.filament,0,0,l*.29,h*.44,l*.23,h*.23,l*.65,h*.09,l*.54,0);
     cut(g,p.streak,0,0,l*.36,h*.21,l*.25,h*.08,l*.71,0);
     g.restore();
    }
    g.restore();
   }
   // Lift small chunks out of the dark rim, then draw them back in.
   for(let i=0;i<9;i++){
    const k=(i*7%9)/9;
    const a=time*.64+i*2.4+side*.9;
    const x=(22+41*k+5*sin(a))*bloom;
    const y=(i%2?-1:1)*(9+29*(1-k)+7*cos(a))*bloom;
    const s=(i%3?1.3:4.2)*bloom;
    cut(g,p.shard,x-s,y-s,x+s*.68,y-s*1.5,x+s,y+s,x-s*1.2,y+s*.4);
    cut(g,p.core,x-s,y-s,x+s*.5,y-s*.82,x+s,y+s,x-s*1.2,y+s*.4);
    if(i%3===0){
     cut(g,p.edge,x-s,y-s,x+s*.5,y-s*.82,x-.1*s,y+.2*s);
     g.fillStyle=p.glint;g.fillRect(x+5,y-1,1.6,1.6);
    }
   }
   g.restore();
  }
 }
 v.glow(g,id,0,0,width*1.65,18,.46);
 v.glow(g,id,0,0,14,height*1.65,.51);
 const pulse=reduced?1:.98+.06*cos(time*2);
 fissure(g,width*.75,height*.79,p.outer);
 fissure(g,width*.54,height*.49,p.inner);
 fissure(g,width*.48*pulse,height*.4*pulse,p.hot);
 fissure(g,width*.34*pulse,height*.29*pulse,p.white);
 cut(g,p.star,-width*.49,0,0,-1.1,width*.49,0,0,1.1);
 cut(g,p.star,0,-height*.42,1.1,0,0,height*.42,-1.1,0);
 v.glow(g,id,0,0,32,32,.67);
}

// Only attacks, counters and Raven Matriarch spread the extra wings.
export function drawCorvusPose(g,p,tier,r,time){
 const matriarch=p.path==='Raven Matriarch';
 const beat=p.wingTime>0?sin(p.wingTime/.38*PI):0;
 const open=p.counterFlash>0?1:beat;
 if(!open&&!matriarch)return;
 const span=1+.88*open+(matriarch?.42:.04*tier);
 const tilt=(matriarch?.36:.63)-.69*open;
 g.save();g.scale(r/64,r/64);
 if(!matriarch)g.globalAlpha*=Math.min(1,4*open);
 for(const s of [-1,1]){
  g.save();g.scale(s*span,1.42+.24*open);
  g.rotate(tilt);
  flightWing(g,open+.15*cos(time*4),true);
  g.restore();
 }
 g.restore();
}
