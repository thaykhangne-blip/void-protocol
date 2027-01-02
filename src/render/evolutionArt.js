import {drawCrimsonCrest} from './cores/crimson/crimsonArt.js?v=7';
import {drawAuralisCrest} from './cores/auralis/auralisCore.js?v=14';
import {drawCorvusCrest} from './cores/corvusArt.js?v=11';
import {drawFrostCrest} from './cores/frostArt.js?v=2';
import {drawEmberCrest} from './cores/ember/emberCrest.js?v=3';
import {drawNatureCrest} from './cores/natureArt.js?v=2';
import {facet} from './cores/gemArt.js';
import {coreSpriteFrame, drawFrame} from './pixelSprites.js?v=51';

const {sin,cos,PI}=Math;
const tau=PI*2;
const white='#fffcec',gold='#ffce64';

export function evolutionTier(id,p){
 if(!p)return 0;
 const tier=Math.min(4,Math.max(p.evoTier||0,Math.floor((p.ascension||0)/5)));
 if(id!=='vengeance')return tier;
 // Exclusive perks may unlock a form before its guaranteed milestone.
 const perks=Number(!!p.vengeanceCrimsonMomentum)+Number(!!p.vengeanceBloodFrenzy)+
  Number(!!p.vengeanceRuthlessPursuit)+Number(!!p.vengeanceBloodConversion)+Number(!!p.vengeanceSanguineReservoir);
 return Math.min(4,Math.max(tier,perks+(p.crimsonRedTide||0)+(p.vengeanceRedHarvest||0)+(p.vengeanceLastRites||0)));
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

// Aether keeps its original silhouette at every milestone. Scale
// only its artwork, including the disk and the animated foreground.
export function aetherScale(tier=0){
 return 1+Math.min(4,Math.max(0,tier))*.1;
}

const crests={
 ember:drawEmberCrest,corvus:drawCorvusCrest,frost:drawFrostCrest,flash:flashCrest,nature:drawNatureCrest,
 elemental:prismCrest,vengeance:drawCrimsonCrest,remielle:drawAuralisCrest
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
 corvus:[1,.97,.94,.92,.9],
 ember:[1,.96,.96,.96,.96],frost:[1,.86,.83,.79,.73],
 flash:[1,.76,.76,.76,.76],nature:[1,.76,.76,.75,.74],
 elemental:[1,.81,.78,.76,.73],vengeance:[1,.98,.98,.98,.98],
 remielle:[1,.87,.81,.79,.72]
};

// Select the same animated body in combat, at stations and in portraits.
export function coreArtForTier(media,id,tier){
 const art=(tier>=3&&media.evolved?.get(id))||media.art?.get(id);
 return art?.forTier?.(tier)??art;
}

export function paintEvolution(canvas,media,id,tier,time,reduced){
 const art=coreArtForTier(media,id,tier);
 if(!art)return;
 const g=canvas.getContext('2d'),half=canvas.width*.5;
 let r=half*(portraitScale[id]?.[tier]??1);
 if(id==='nova'){
  const scale=aetherScale(tier);
  if(canvas===art.portrait){
   // Scale the whole loadout portrait to preserve its native pixel grid.
   if(canvas.style.scale!==String(scale))canvas.style.scale=String(scale);
  }else{
   // Story portraits, evolution cards and Codex tiles have fixed bounds.
   r=half*scale/aetherScale(4);
  }
 }
 g.clearRect(0,0,canvas.width,canvas.height);
 g.save();
 g.translate(half,half);
 drawCrest(g,id,tier,r,reduced?0:time);
 const sheet=art.pose?.(time,reduced)??art.preview;
 g.imageSmoothingEnabled=r*2<sheet.height;
 const frame=coreSpriteFrame(sheet,time,reduced);
 drawFrame(g,sheet,frame,-r,-r,r*2);
 g.restore();
}
