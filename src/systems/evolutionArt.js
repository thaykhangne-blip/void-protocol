import {drawNatureCrest} from './natureArt.js';
import {coreSpriteFrame, drawFrame} from './pixelSprites.js?v=20';

const tau=Math.PI*2;
const spectrum=['#ff678e','#ffb340','#fff697','#84ff9c','#79fbff','#6d8dff','#ca7aff','#ff90d7'];
const palettes={
 ember:['#ff501a','#ffcb55'],frost:['#339dff','#adffff'],flash:['#ffc328','#fff5ab'],
 nature:['#10ce71','#d5ff7a'],elemental:spectrum,vengeance:['#ec123a','#ff849d'],
 remielle:['#ff97c6','#fff3dc'],nova:['#bb984d','#fff3ad']
};

export function evolutionTier(id,p){
 if(!p)return 0;
 if(id!=='vengeance')return Math.min(4,p.evoTier||0);
 // Crimson gains exclusive perks in place of the four level rewards.
 const perks=Number(!!p.vengeanceCrimsonMomentum)+Number(!!p.vengeanceBloodFrenzy)+
  Number(!!p.vengeanceRuthlessPursuit)+Number(!!p.vengeanceBloodConversion)+Number(!!p.vengeanceSanguineReservoir);
 return Math.min(4,perks+(p.crimsonRedTide||0)+(p.vengeanceRedHarvest||0)+(p.vengeanceLastRites||0));
}

function facet(g,length,width,bend,color,edge){
 g.fillStyle=color;
 g.beginPath();
 g.moveTo(-length*.52,0);
 g.lineTo(0,-width);
 if(bend)g.quadraticCurveTo(length*.64,-width*.5,length,bend);
 else g.lineTo(length,0);
 g.lineTo(0,width);
 g.fill();
 g.fillStyle=edge;
 g.beginPath();
 g.moveTo(-length*.4,0);
 g.lineTo(0,-width*.7);
 g.lineTo(length,bend);
 g.fill();
 g.fillStyle='#fff7cf';
 g.fillRect(-.8,-.8,1.6,1.6);
}

// Local space around the jewel. The first two tiers grow a mantle, the third
// changes the jewel and the fourth adds a second, counter-moving layer.
export function drawCrest(g,id,tier,r,t){
 if(!tier||!palettes[id])return;
 const colors=palettes[id],pair=id==='remielle';
 const count=pair?2*Math.min(4,tier+1):id==='frost'?6:id==='elemental'?8:id==='vengeance'&&tier===1?2:4;
 const phase=t*(id==='flash'?0.84:id==='vengeance'?-.88:.7);
 g.save();
 g.shadowBlur=0;
 g.scale(r/50,r/50);
 if(id==='nature'){
  drawNatureCrest(g,tier,t);
  g.restore();
  return;
 }
 if(id==='ember'){
  // Each tier kindles more free-rising cinders around the gem.
  for(let i=0;i<tier*3;i++){
   const u=(t*.75+i*.382)%1,side=i%2?1:-1;
   const x=side*(29+(i*7%11)-7*u)+3*Math.sin(t*4+i);
   const y=30-72*u,h=(6+tier*1.5)*Math.sin(Math.PI*u);
   g.globalAlpha=Math.sin(Math.PI*u);
   g.fillStyle=colors[i%3?0:1];
   g.beginPath();
   g.moveTo(x,y);
   g.quadraticCurveTo(x-side*4,y-h*.6,x+side*Math.sin(i+t*5)*4,y-h);
   g.quadraticCurveTo(x+side*3,y-h*.4,x,y);
   g.fill();
   g.fillStyle='#fff1a2';
   g.fillRect(x-1,y-2,1.5,2);
  }
  g.restore();
  return;
 }
 if(id==='nova'){
  // Each tier adds a pair of lensed streaks behind the photon ring.
  // Stay clear of the shadow and keep the front of the disk unobstructed.
  g.rotate(-.136);
  for(let layer=0;layer<tier;layer++){
   const radius=30+layer*3.2+(tier>=3?1.6:0);
   const spin=phase*(layer%2?-1:1)/(1+layer*.24);
   const sweep=.94-.12*layer;
   for(let side=0;side<2;side++){
    const a=spin+side*Math.PI+layer*1.8+1.5;
    g.beginPath();
    g.strokeStyle=side?'#fff4caaa':'#f7ca79b8';
    g.lineWidth=1.1;
    g.arc(0,0,radius,a-sweep,a);
    g.stroke();
    g.save();
    g.rotate(a);
    g.translate(radius,0);
    g.rotate(Math.PI*.5);
    facet(g,2.7,1.15,0,colors[side],'#fffdf3');
    g.restore();
   }
  }
  g.restore();
  return;
 }
 for(let i=0;i<count;i++){
  const wave=Math.sin(t*3+i*1.4),side=i%2?-1:1;
  const color=colors[i%colors.length],light=colors[(i+1)%colors.length];
  g.save();
  if(pair){
   g.scale(side,1);
   g.rotate(-.84+(i>>1)*.46+Math.sin(t*3.6)*.13);
  }else g.rotate(i*tau/count+phase);
  if(id!=='flash')g.translate(41+tier*1.5+wave*1.6,0);
  if(id==='flash'){
   // Slim trails stop at each orbiting stone. Leave open sky between
   // the four settings so the inner pendants remain distinct.
   const radius=48+tier*1.5,blue=tier>=3&&i%2===1;
   g.beginPath();
   g.arc(0,0,radius,-.22-tier*.12,-.075);
   g.strokeStyle=blue?'#9beaffad':'#ffe484bd';
   g.lineWidth=1;
   g.stroke();
   g.translate(radius,0);
   g.rotate(Math.PI/2);
   facet(g,4+tier+wave,1.8+tier*.24,0,blue?'#5398e7':color,blue?'#cdffff':'#fffde4');
  }else if(id==='vengeance'){
   g.fillStyle=colors[0];
   g.beginPath();
   g.moveTo(-7,-19);
   g.quadraticCurveTo(10+tier*1.3,0,-9,27);
   g.quadraticCurveTo(6,0,-7,-19);
   g.fill();
   if(tier>=2){
    g.strokeStyle=tier>=3?'#ffcd84':colors[1];g.lineWidth=1.1;
    g.beginPath();g.arc(-47,0,57,-.24,.5+wave*.12);g.stroke();
   }
   g.translate(5,3);
   g.rotate(Math.PI/2);
   facet(g,10,3,0,tier>=3?'#ffbf6d':colors[1],'#fff');
  }else{
   const bend=id==='remielle'?7+wave*4:0;
   facet(g,6+tier*1.8+wave,2+tier*.58,bend,id==='elemental'?color:colors[0],id==='elemental'?'#fff':colors[1]);
   if(tier>=2){
    g.translate(-4,7);
    g.rotate(.46);
    facet(g,6,2,bend*.5,light,'#fff');
   }
  }
  g.restore();
 }
 if(tier===4){
  for(let i=0;i<8;i++){
   g.save();
   g.rotate(i*tau/8-phase*.93);
   g.translate(57+2*Math.sin(i+t*3),0);
   if(id==='flash')facet(g,3+Math.cos(t*3+i),1.35,0,i%2?'#83ceff':'#ffd33d','#fff');
   else facet(g,4+2*Math.cos(t*4+i),2,0,colors[i%colors.length],'#fff');
   g.restore();
  }
 }
 g.restore();
}

export function paintEvolution(canvas,media,id,tier,time,reduced){
 const art=(tier>=3&&media.evolved?.get(id))||media.art?.get(id);
 if(!art)return;
 const g=canvas.getContext('2d'),half=canvas.width*.5;
 const r=id==='nova'?half:id==='ember'&&tier?half*(.89+.02*tier):half*(tier ? .76-.012*tier : 1);
 g.clearRect(0,0,canvas.width,canvas.height);
 g.save();
 g.translate(half,half);
 drawCrest(g,id,tier,r,reduced?0:time);
 g.imageSmoothingEnabled=r*2<art.preview.height;
 drawFrame(g,art.preview,coreSpriteFrame(art.preview,time,reduced),-r,-r,r*2);
 g.restore();
}
