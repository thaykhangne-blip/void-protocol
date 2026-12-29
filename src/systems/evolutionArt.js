import {drawEmberCrest} from './emberCrest.js';
import {drawNatureCrest} from './natureArt.js?v=2';
import {facet} from './gemArt.js';
import {coreSpriteFrame, drawFrame} from './pixelSprites.js?v=21';

const {sin,cos,PI}=Math;
const tau=PI*2;
const white='#fffcec',gold='#ffce64',frost='#a6fcff',sky='#368fff';
const rose='#ff94ca',wine='#60082c',scarlet='#ff264e';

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

function auralisCrest(g,tier,t){
 const beat=sin(3*t);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  // White-gold quills stay visible under the short pink flight feathers.
  for(let i=0;i<tier+1;i++){
   const length=44+4*cos(i*.9+t*3)+tier*2;
   g.save();g.translate(11,6);
   g.rotate(1.04-i*.25+beat*.085);
   facet(g,'#a63369',-4,0,17,-9,length-10,-7,length,2,27,5,15,4);
   facet(g,rose,-4,0,17,-9,length-10,-7,length,2,29,3,18,0);
   facet(g,'#ffe4e3',-2,-1,21,-8,length,2,24,-1);
   facet(g,white,5,-1,19,-6,length,2,23,-2);
   facet(g,white,25,-3,38,-6,33,-2);
   g.restore();
  }
  if(tier>=3){
   shard(g,23,-9,38+beat*2,8,-.88,'#ab295a',rose,white);
   shard(g,19,-8,32,5,-1.21,'#d89b76','#ffdea4',white);
  }
  g.restore();
 }
 if(tier===4){
  arc(g,50,PI+.59,tau-.59,2,'#ffedc5');
  for(let i=-2;i<=2;i++){
   const a=i*.39-PI/2;
   shard(g,41*cos(a),41*sin(a),19+beat*2,5,a,'#bf6895',rose,white);
  }
  shard(g,0,36,25,6,PI/2,'#be5b83',rose,white);
 }
}

// Continue the inclination and warm approaching limb of paintAetherStrip.
// All light is behind the strip, keeping the shadow and front stream intact.
function aetherCrest(g,tier,t){
 g.rotate(-.136);
 g.lineCap='round';
 const phase=.5+.5*sin(t*1.9);
 const radius=tier>=3?26:23;
 // The far side of the disk bends back down into the equatorial plane.
 // Layer a diffuse image, two narrow echoes and a hotter approaching edge.
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  for(let i=0;i<=tier;i++){
   const r=radius+i*2.6;
   const rise=r*(side===-1?1.27:1.05);
   g.beginPath();
   g.moveTo(-r*1.86,0);
   g.bezierCurveTo(-r*.91,-1,-r*.98,rise,0,rise);
   g.bezierCurveTo(r*.94,rise,r*.91,0,r*1.86,0);
   g.strokeStyle=i?'#fbad4524':'#ffb44732';g.lineWidth=i?3:7;g.stroke();
   g.strokeStyle=i?'#ffce7560':'#fff2abdb';g.lineWidth=i ? .42 : 1;g.stroke();
  }
  g.restore();
 }
 // Faster inner filaments and a wide, slower outer disk.
 for(let i=0;i<tier+1;i++){
  const r=51+tier*1.7-i*3.7;
  const a=t*(1.15+i*.26)+i*2.4;
  g.save();g.scale(1,.152+i*.028);
  arc(g,r,0,tau,7,'#ed99251c');
  arc(g,r,0,tau,1.3,'#ffcd6496');
  arc(g,r,a,a+1.95,3.2,'#ffe698ce');
  arc(g,r-1,PI*.55,PI*1.35,2.5,'#fff6cacc');
  g.restore();
 }
 if(tier>=2){
  // An outer stream is still spiraling into the disk plane.
  g.save();g.rotate(-.28);
  g.scale(1,.34);
  for(let i=0;i<2;i++){
   const a=PI*i+t*.67;
   arc(g,57,a,a+2.52,6,'#fbb44825');
   arc(g,57,a+.25,a+2.4,2.8,'#ffcf77c5');
   arc(g,56,a+1.62,a+2.33,2.1,'#fffbd4');
  }
  g.restore();
  // Small incandescent knots shear into trails as they fall inward.
  for(let i=0;i<18;i++){
   const u=(t*.25+i*.618)%1;
   const a=i*2.4+u*(2+u*3),r=57-28*u;
   const power=sin(PI*u);
   g.save();g.scale(1,.42+.19*sin(i*1.85));
   g.globalAlpha*=power;
   arc(g,r,a-.38,a,1.1,'#ffbf57b0');
   arc(g,r,a-.075,a,1.75,'#fffad2');
   g.restore();
  }
 }
 if(tier>=3){
  // Two caustics sweep around the horizon at different speeds.
  for(let i=0;i<2;i++){
   const a=t*(i ? .43 : .72)+PI*i;
   const r=44+5*i+phase;
   arc(g,r,a,a+2.4,7,'#ffac3910');
   arc(g,r,a+.17,a+2.26,3,'#ffbf4820');
   arc(g,r,a+.35,a+2.23,1,'#ffc960c4');
   arc(g,r-.5,a+1,a+1.95,1.4,'#fff4c8');
   arc(g,r+2,a+.42,a+1.73,.52,'#ffcf7b');
  }
 }
 if(tier===4){
  // An expanding aftershock and two collimated, tapering plasma plumes.
  const age=(t*.58+.32)%1;
  g.save();g.globalAlpha*=sin(age*PI);
  arc(g,42+age*23,0,tau,3,'#fcb34838');
  arc(g,42+age*23,0,tau,.7,'#ffde7bbf');
  g.restore();
  for(const side of [-1,1]){
   g.save();g.scale(1,side);
   for(let j=0;j<3;j++){
    const width=[6,2,.62][j];
    g.strokeStyle=['#ffac372e','#ffcd638a','#fffad2'][j];
    g.beginPath();g.moveTo(0,22);
    g.quadraticCurveTo(-2+phase*4,42,0,59+j*2);
    g.lineWidth=width;g.stroke();
   }
   for(let i=0;i<12;i++){
    const u=(i*.38+t*.53)%1;
    const x=sin(i*1.7+u*5)*(2+u*6);
    const y=26+u*37;
    g.fillStyle=i%3?'#ffca63a1':'#fffed8';
    g.fillRect(x,y,.74,1.2+u*2);
   }
   g.restore();
  }
 }
}

const crests={
 ember:drawEmberCrest,frost:frostCrest,flash:flashCrest,nature:drawNatureCrest,
 elemental:prismCrest,vengeance:crimsonCrest,remielle:auralisCrest,nova:aetherCrest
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
 remielle:[1,.87,.79,.75,.7],nova:[1,.86,.81,.78,.73]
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
 drawFrame(g,art.preview,coreSpriteFrame(art.preview,time,reduced),-r,-r,r*2);
 g.restore();
}
