// One selected entry owns the simulation. The example has no player, save,
// audio, or fleet atlas. All boss attacks use the game's volley generators.
import {orbitalImage,orbitalScenes} from '../world/orbitalScenery.js?v=9';
import {moveSpecialist,phaseOut,claimHusk} from '../../modes/patrols.js?v=1';
import {advanceTitan} from '../../modes/titans.js?v=5';
import {advanceBoss} from '../../modes/survival.js?v=12';
import {advanceHollowSun} from '../../modes/hollowSun.js?v=3';
import {drawHollowSun,drawJets} from '../world/hollowSunArt.js?v=4';
import {drawBossWarning} from '../world/survivalArt.js?v=5';
import {drawSalvoCharge,drawHostileShot,drawPatrolAttack} from './hostileArt.js?v=2';
import {paintFieldUnit} from './enemyArt.js?v=8';
import {CombatVisuals,buildGlows} from '../combatVisuals.js?v=55';

const ignore=()=>{};
const volley={tempo:1,speed:1,shots:5},captainVolley={...volley,speed:1.1};
const down=Math.PI/2,tau=2*Math.PI;

export function attackExample(item,helpers,second=false,alternate=second){
 const {sun,titan,well,captain,role}=item;
 const extent=sun?660:titan?412:well?370:captain?216:item.isBoss?294:role==='warden'?256:144;
 const center=sun||role==='warden'||item.pattern==='nova'||item.pattern==='oracle';
 const e={...item,x:extent/2,y:extent*(center ? .5 : .33),r:item.r||10,
  hp:second?45:100,maxHp:100,cd:0,bossPhase:second?2:1};
 if(captain)e.pattern=alternate?'fork':'fan';
 if(sun)Object.assign(e,{r:76,baseR:76,fire:.45,jetTimer:1.9,gravityTick:1,direction:second?-1:1,spin:second?Math.PI/4:0});
 const target={x:e.x,y:extent*.81,r:10},shots=[];
 const drops=role==='collector'?[{x:e.x,y:extent*.62,life:5,value:1}]:[];
 if(item.special){
  e.y=extent*.25;
  target.y=extent*(role==='leech' ? .62 : .78);
  if(role==='mimic'){e.inactive=true;e.baitTime=.68;}
  if(role==='parasite')claimHusk({x:e.x,y:extent*.42,role:'chaser',type:'Cinder Wraith',
   color:'#ff7556',r:8,maxHp:100},[e]);
 }
 let age=0,fired=false;
 function step(dt){
  age+=dt;
  for(const b of shots){
   b.x+=dt*b.vx;b.y+=dt*b.vy;b.life-=dt;
  }
  if(sun){
   target.x=e.x+195;target.y=e.y+72;
   advanceHollowSun(e,target,dt,shots,1,ignore,ignore);
  }else if(item.isBoss){
   if(age<.3||fired)return;
   if(titan)advanceTitan(e,dt,target.x,target.y,volley,shots,0);
   else if(well){
    if(!e.salvo)e.salvo=helpers.lockSectorFan(down,second,alternate);
    else if((e.salvo.left-=dt)<=0){
     helpers.fireSectorFan(e,shots,0);
     e.salvo=null;
    }
   }else advanceBoss(e,dt,captain?captainVolley:volley,down,shots,0);
   if(!e.salvo&&shots.length)fired=true;
  }else if(item.special){
   if(role==='stalker'&&age>.42&&!fired){phaseOut(e);fired=true;}
   moveSpecialist(e,dt,role==='mimic'?62:role==='collector'?23:36,target,0,drops,ignore);
  }else if(role==='artillery'||role==='shooter'){
   const heavy=role==='artillery',speed=heavy?145:115,life=heavy?4:3;
   const left=(heavy?1.2:.8)-age;
   e.cd=left;
   if(heavy&&left<=.9){e.telegraph=left;e.aimAngle=down;}
   if(left<=0&&!fired){
    shots.push({attack:role,x:e.x,y:e.y,vx:0,vy:speed,r:heavy?5:3,life,launchLife:life,color:e.color});
    fired=true;
   }
  }else if(role==='rammer'){
   e.chargeVy=132;e.chargeVx=0;
   if(age>=.3)e.chargeWindup=.88-age;
   if(age>.88){
    e.chargeTime=1.36-age;
    e.y=extent*.33+Math.min(.48,age-.88)*e.chargeVy;
   }
  }else if(role==='warden')e.shieldPulse=age<.7 ? .7-age : 3.5-age;
  else{
   const travel=Math.min(1,age/1.1);
   e.y=extent*(.28+travel*.31);
   if(role==='hunter')e.x=extent*(.5+.11*Math.sin(tau*travel));
   if(age>=1.1){e.contactSwing=1.34-age;e.contactAngle=down;}
  }
 }
 return {e,shots,drops,extent,step,duration:sun?5.6:titan?3.6:item.isBoss?2.9:2.3};
}

// Show the attack in context and keep off-tile shots clipped. The caller
// moves the same canvas between entries, including keyboard selections.
export function createAttackPreview(media,cores,helpers){
 const canvas=document.createElement('canvas'),tile=document.createElement('canvas');
 const side=320;
 canvas.width=canvas.height=side;
 canvas.className='field-attack';
 const g=canvas.getContext('2d'),v=new CombatVisuals(null,buildGlows(cores));
 let item,scene,cycle,age,pose=-1;
 function start(next,lap=0){
  if(next!==item&&canvas.style){
   const sky=orbitalScenes[next.sector]||orbitalScenes.survival;
   canvas.style.setProperty('--sky','url("'+orbitalImage(sky)+'")');
  }
  item=next;cycle=lap;age=0;pose=-1;
  // Show both patterns before showing the faster second phase.
  const rage=(item.captain||item.well)?cycle%4>=2:cycle%2===1;
  scene=attackExample(item,helpers,rage,cycle%2===1);
 }
 function draw(dt,reduced=false){
  if(age>=scene.duration)start(item,cycle+1);
  const {e,extent,shots}=scene;
  if(reduced){
   // A single representative pose, after the shots have cleared the hull.
   dt=item.role==='stalker'?1.38:item.sun?3.85:item.titan?2.16:item.well?1.29:item.isBoss?1.28:
    item.role==='artillery'?1.48:item.role==='rammer' ? .7:1.1;
  }
  for(let left=dt;left>1e-6;left-=1/60)scene.step(Math.min(1/60,left));
  age+=dt;
  v.reduced=reduced;
  v.time=reduced?0:age;
  g.clearRect(0,0,side,side);
  g.save();g.scale(side/extent,side/extent);
  g.imageSmoothingEnabled=false;
  if(item.sun){
   drawHollowSun(g,helpers.sunTexture(),e.x,e.y,e.r,v.time,e.bossPhase);
   g.save();g.translate(e.x,e.y);drawJets(g,e.jet,reduced);g.restore();
  }else if(e.inactive){
   if(e.role==='mimic')helpers.drawFirstAid(g,e.x,e.y,true);
  }else{
   if(scene.drops[0]?.life>0){
    const d=scene.drops[0];
    g.fillStyle='#ff79b8';g.fillRect(d.x-4,d.y-4,8,8);
    g.fillStyle='#fff0fa';g.fillRect(d.x-2,d.y-2,3,3);
   }
   const rate=item.span?11:item.titan?16:item.well?9:10;
   const frame=Math.floor(v.time*rate)%(item.titan?20:8);
   if(frame!==pose){
    paintFieldUnit(tile,e.reanimated?{...e,local:true,sector:0}:item,frame,media);
    pose=frame;
   }
   const size=e.span||Math.round(e.r*(e.titan?4.1:item.well?3.1:item.isBoss?2.85:3.1));
   g.drawImage(tile,Math.round(e.x-size/2),Math.round(e.y-size/2),size,size);
   if(e.isBoss){
    drawBossWarning(g,e,v);
    if(e.salvo)drawSalvoCharge(g,e,v);
   }else{
    if(item.role==='warden'){
     g.save();g.strokeStyle='#b8a0ff';g.globalAlpha=.45;g.setLineDash([4,4]);
     g.beginPath();g.arc(e.x,e.y,112,0,tau);g.stroke();g.restore();
    }
    drawPatrolAttack(g,e,v);
    if(e.telegraph>0||e.chargeWindup>0||e.husk||e.stolen)helpers.drawPatrolCue(g,e);
   }
  }
  for(const b of shots)if(b.life>0)drawHostileShot(g,b,v);
  g.restore();
 }
 return {canvas,start,draw};
}
