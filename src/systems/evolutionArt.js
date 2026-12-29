import {drawAuralisCrest} from './auralisCore.js?v=5';
import {aetherTilt} from './aetherArt.js?v=5';
import {drawEmberCrest} from './emberCrest.js';
import {drawNatureCrest} from './natureArt.js?v=2';
import {facet} from './gemArt.js';
import {coreSpriteFrame, drawFrame} from './pixelSprites.js?v=25';

const {sin,cos,PI}=Math;
const tau=PI*2;
const white='#fffcec',gold='#ffce64',frost='#a6fcff',sky='#368fff';
const wine='#60082c',scarlet='#ff264e';

export function evolutionTier(id,p){
 if(!p)return 0;
 if(id!=='vengeance')return Math.min(4,p.evoTier||0);
 // Crimson gains exclusive perks in place of the four level rewards.
 const perks=Number(!!p.vengeanceCrimsonMomentum)+Number(!!p.vengeanceBloodFrenzy)+
  Number(!!p.vengeanceRuthlessPursuit)+Number(!!p.vengeanceBloodConversion)+Number(!!p.vengeanceSanguineReservoir);
 return Math.min(4,perks+(p.crimsonRedTide||0)+(p.vengeanceRedHarvest||0)+(p.vengeanceLastRites||0));
}

// The point of the stone is on +X. Keep the top and bottom planes
// different values so a gem stays readable after the combat reduction.
function shard(g,x,y,length,width,angle,dark,body,light){
 g.save();g.translate(x,y);g.rotate(angle);
 const shoulder=length*.37;
 facet(g,dark,0,0,shoulder,-width,length,0,shoulder,width);
 facet(g,body,1,0,shoulder,-width+1,length,0,shoulder,width*.53);
 facet(g,light,1,0,shoulder,-width+1,length,0,shoulder,-1);
 facet(g,white,shoulder,-width+1,length,0,shoulder,-width*.45);
 g.restore();
}

function arc(g,r,a,b,width,color){
 g.strokeStyle=color;g.lineWidth=width;
 g.beginPath();g.arc(0,0,r,a,b);g.stroke();
}

function frostCrest(g,tier,t){
 // The twin lances split into a six-armed crystal. The third tier
 // branches at the tips, the fourth grows another interleaved star.
 if(tier===1){
  for(let side=-1;side<=1;side+=2){
   g.save();g.scale(side,1);g.translate(40,2*sin(t*2.4));
   shard(g,-4,29,60,9,-1.47,'#193883',sky,frost);
   shard(g,0,13,27,5,-.95,'#276fc1',sky,white);
   g.restore();
  }
  return;
 }
 const full=tier===4;
 g.rotate(t*.32);
 for(let i=0;i<6;i++){
  g.rotate(PI/3);
  const pulse=sin(3*t+i),end=57+tier+2*pulse;
  if(full){
   facet(g,'#339aff91',28,0,47,0,47,27,24,41,13,24);
   facet(g,frost,45,-2,48,0,48,28,24,43,22,41,46,26);
   shard(g,31,18,30,7,PI/6,'#4159ae','#607cff',white);
  }
  if(tier>=3){
   for(let s=-1;s<=1;s+=2){
    shard(g,38,s*3,full?24:20,5,s*.73,'#1d539c',sky,frost);
   }
  }
  shard(g,23,0,end-23,9,0,'#1e499e',sky,frost);
  facet(g,white,33,0,41,-3,end,0,41,2);
 }
}

function flashCrest(g,tier,t){
 const count=tier===1?2:tier===4?6:4;
 g.rotate(t*.55+.22);
 for(let i=0;i<count;i++){
  g.rotate(tau/count);
  const blue=tier>=3&&i%2===1;
  const mid=blue?'#418aff':'#ff8b12',bright=blue?'#80edff':'#ffeb49';
  const tip=56+sin(t*5+i)*2;
  // Hooked bolts keep the energy separate from the gold setting.
  facet(g,blue?'#1d286c':'#8f330f',23,2,52,-32,44,-7,tip+3,-15,33,24,39,3);
  facet(g,mid,23,2,51,-31,43,-5,tip+2,-15,33,23,41,0);
  facet(g,bright,23,2,51,-31,38,-5,tip,-14,33,23,46,-5);
  facet(g,white,28,-2,51,-31,36,-6,tip,-14,33,23,50,-9);
  if(tier>=3){
   const k=6+Math.round(3*sin(i*17+t*9));
   g.save();g.rotate(.49);
   facet(g,bright,39,-14,50,-5,47,k,57,15,44,k,47,-4);
   shard(g,45,0,14,5,0,mid,bright,white);
   g.restore();
  }
 }
}

const spectrum=[
 ['#902344','#ff5657','#ffce62'],['#2444b6','#4dd8ff','#c8ffff'],
 ['#8e4128','#ffe83d','#fffdb9'],['#006759','#53f590','#d8ffc3']
];
function prismCrest(g,tier,t){
 const twist=t*.51+PI/4;
 // Four colors correspond to Fire, Ice, Lightning and Nature.
 for(let i=0;i<4;i++){
  const [dark,body,light]=spectrum[i];
  const drift=sin(3*t+i);
  g.save();g.rotate(twist+i*PI/2);
  if(tier>=2){
   facet(g,body,47,0,53,0,0,53,0,47);
   facet(g,light,51,0,53,0,0,53,0,51);
   facet(g,dark,39,-20,53,0,39,20,40,0);
   facet(g,light,41,-18,54,0,41,18,45,0);
   shard(g,41,-17,10,4,-.32,dark,body,white);
   shard(g,41,17,10,4,.32,dark,body,white);
  }
  if(tier>=3){
   g.save();g.rotate(PI/4);
   const reach=tier===4?61:53;
   facet(g,'#593585',25,-9,reach,0,25,9);
   shard(g,32,0,reach-32,7,0,'#552f92','#e981ff',white);
   g.restore();
  }
  if(tier===4){
   facet(g,light,55,-3,57,0,42,42,39,43);
   facet(g,'#f3bdff',40,40,42,42,0,57,0,54);
   shard(g,42,-16,15,4,0,dark,body,light);
   shard(g,42,16,15,4,0,dark,body,light);
  }
  shard(g,33+drift*2,0,22+2*tier,10+tier,0,dark,body,light);
  facet(g,white,41,0,44,-3,50,0,44,3);
  g.restore();
 }
}

function crimsonCrest(g,tier,t){
 // Crimson's visual stages follow the exclusive perks rather than levels.
 const ridge=tier>=3?gold:'#ff8a9a';
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const beat=sin(3*t)*3;
  if(tier>=3){
   facet(g,wine,12,-9,19,-38,33,-51+beat,27,-32,28,-15);
   facet(g,ridge,13,-9,21,-37,33,-51+beat,24,-34,26,-19);
   shard(g,15,20,33,6,1.37,wine,scarlet,ridge);
  }
  if(tier===4){
   const y=-35+beat;
   // Membranes sag between the fingers of the wing.
   facet(g,'#35062c',16,10,43,y,71,-19+beat,60,0,70,25,49,12,39,31,27,21,22,34);
   facet(g,'#b90e41',18,9,44,y,70,-19+beat,59,0,68,23,46,8,39,26,32,12);
   facet(g,wine,22,8,44,y,55,-16,43,-6,39,20,32,10);
   facet(g,scarlet,43,y,71,-19+beat,59,-1,70,25,52,1,63,-16);
   facet(g,ridge,22,-1,43,y,71,-19+beat,44,y+6,39,31,37,0);
   facet(g,ridge,43,y,54,-1,70,25,53,5);
   facet(g,wine,47,-23,62,-17,55,-4);
  }
  g.translate(0,beat);
  // A pair of curved, inward-facing sickles.
  g.fillStyle=wine;g.beginPath();g.moveTo(19,37);
  g.quadraticCurveTo(61,22,53,-32);g.quadraticCurveTo(30,-12,19,37);g.fill();
  g.fillStyle=scarlet;g.beginPath();g.moveTo(19,37);
  g.quadraticCurveTo(58,20,53,-32);g.quadraticCurveTo(42,9,19,37);g.fill();
  facet(g,ridge,19,37,43,13,53,-32,48,7,40,22);
  if(tier>=2)shard(g,43,9,32,7,1.87,wine,scarlet,ridge);
  g.restore();
 }
 if(tier>=2)shard(g,0,30,23+tier*2,7,PI/2,wine,scarlet,ridge);
}

// Continue the projected disk behind the sprite. The near and far
// sides share an axis but differ in brightness and direction of travel.
function aetherCrest(g,tier,t){
 g.rotate(aetherTilt);
 const reach=[0,55,61,61,65][tier];
 g.lineCap='round';
 for(const side of [-1,1]){
  const bright=side<0,warp=tier===1?0:-side*(tier===4?5:3);
  g.save();g.scale(side,1);
  if(tier>=2){
   // The second tier adds a cooler, folded-over outer layer. The image
   // below the disk is shorter than the one above it.
   const height=tier>2?36:34;
   g.beginPath();g.moveTo(0,-height);
   g.bezierCurveTo(27,-height,23,-6,reach,warp);
   g.bezierCurveTo(18,2,22,21,0,22);
   g.fillStyle=bright?'#c15e1c5c':'#92462745';g.fill();
   for(let i=0;i<3;i++){
    const h=height-i*1.72;
    g.beginPath();g.moveTo(0,-h);
    g.bezierCurveTo(26,-h,23,-6+i,reach-i,warp);
    g.strokeStyle=bright?'#ffb85d97':'#ef8c3d70';
    g.lineWidth=i===1?1.5:.8;g.stroke();
   }
  }
  g.beginPath();g.moveTo(17,-8);
  g.bezierCurveTo(32,-5,43,warp-6,reach,warp);
  g.bezierCurveTo(44,warp+7,29,6,17,3);
  g.fillStyle=bright?'#ee8f36b3':'#b755228a';g.fill();
  for(let i=0;i<3;i++){
   const y=i*2.2-2;
   g.beginPath();g.moveTo(19,1+y);
   g.bezierCurveTo(29,y,47,warp+y*1.5,reach,warp);
   g.strokeStyle=bright?'#ffe29fc8':'#f7a34f9a';
   g.lineWidth=i===1?2:.66;g.stroke();
  }
  for(let i=0;i<7;i++){
   const a=t*side*1.23+i*tau/7;
   const u=.5+.5*cos(a),x=28+(reach-28)*u;
   const y=warp*u+sin(a)*2;
   g.beginPath();g.moveTo(x-6*sin(a),y+.62*cos(a));g.lineTo(x,y);
   g.strokeStyle=bright?'#fff9dccf':'#ffdc8bbd';g.lineWidth=.8;g.stroke();
  }
  g.restore();
 }
 if(tier<3)return;
 // A collimated jet grows at the third and fourth milestones. Only
 // ejecta move through the jet. Its length and direction stay fixed.
 const length=tier===4?65:46,width=tier===4?6:3;
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  for(let i=0;i<3;i++){
   const w=width*(1-i*.36),tip=length-i*3;
   g.beginPath();g.moveTo(-w,20);g.lineTo(w,20);
   g.quadraticCurveTo(w*.27,35,0,tip);
   g.quadraticCurveTo(-w*.27,35,-w,20);
   g.fillStyle=i===0?'#ff932f62':i===1?'#ffc352d4':'#fffdf4';g.fill();
  }
  if(tier===4){
   for(const dir of [-1,1]){
    g.beginPath();g.moveTo(dir*4,27);
    g.bezierCurveTo(dir*2,36,dir*.9,40,dir*1.6,57);
    g.strokeStyle='#ffdf917a';g.lineWidth=.9;g.stroke();
   }
  }
  for(let i=0;i<11;i++){
   const u=(t*.86+i*.618)%1;
   const y=26+(length-29)*u,x=sin(7*i+u*3)*width*(.85-u*.65);
   g.fillStyle=i%3?'#ffd177ad':'#fff9d9';
   g.fillRect(x,y,1,1+u*2);
  }
  g.restore();
 }
}

const crests={
 ember:drawEmberCrest,frost:frostCrest,flash:flashCrest,nature:drawNatureCrest,
 elemental:prismCrest,vengeance:crimsonCrest,remielle:drawAuralisCrest,nova:aetherCrest
};

// Draw the same live geometry in combat, story portraits and the loadout.
// Only the portrait is fitted to its square. Collision radii never change.
export function drawCrest(g,id,tier,r,t){
 const paint=crests[id];
 if(!tier||!paint)return;
 g.save();
 g.shadowBlur=0;
 g.scale(r/50,r/50);
 paint(g,tier,t);
 g.restore();
}

const portraitScale={
 ember:[1,.94,.73,.73,.65],frost:[1,.82,.79,.77,.73],
 flash:[1,.76,.76,.76,.76],nature:[1,.76,.76,.75,.74],
 elemental:[1,.81,.78,.76,.73],vengeance:[1,.86,.84,.79,.66],
 remielle:[1,.87,.81,.79,.72],nova:[1,.90,.81,.81,.74]
};

export function paintEvolution(canvas,media,id,tier,time,reduced){
 const art=(tier>=3&&media.evolved?.get(id))||media.art?.get(id);
 if(!art)return;
 const g=canvas.getContext('2d'),half=canvas.width*.5;
 const r=half*(portraitScale[id]?.[tier]??1);
 g.clearRect(0,0,canvas.width,canvas.height);
 g.save();
 g.translate(half,half);
 drawCrest(g,id,tier,r,reduced?0:time);
 g.imageSmoothingEnabled=r*2<art.preview.height;
 const frame=coreSpriteFrame(art.preview,time,reduced);
 drawFrame(g,art.preview,frame,-r,-r,r*2);
 g.restore();
}
