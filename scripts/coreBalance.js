// Reproducible combat probes. No rendering, dodging, XP or room rewards.
// Run with node scripts/coreBalance.js [seed count]. Uses the shipped combat code.
import {dashForms} from '../src/systems/dashForms.js';
import {fireCinderBarrage,guideCinderFireball} from '../src/abilities/autoAttacks/cinder.js';
import {frostRadius} from '../src/render/effects/castArts.js';
import * as scaling from '../src/abilities/ultimateScaling.js';
import {Script} from 'node:vm';
import {runtimeFile, runtimeSource} from '../tests/runtimeSource.js';
import {cores,elements} from '../src/data/cores.js';
import {voidWeapons} from '../src/data/voidWeapons.js';
import {ascensions,evolutionStep} from '../src/data/ascension.js';
import {newPerks,coreRelics,PERK_MAX_RANK,normalizeRelicLabel} from '../src/data/perks.js';
import {BASE_ATK,applyVoidWeaponStats,getVoidWeaponBonuses} from '../src/systems/voidWeapons.js';
import {perkOwner,tickPerkTimers,secondWindHeal} from '../src/systems/perkRules.js';
import {createRicochetSystem} from '../src/systems/ricochet.js';
import {shotContact} from '../src/systems/impact.js';
import {pointSegmentDistance} from '../src/utils/geometry.js';
import {emberRadius} from '../src/render/abilitySprites.js';
import {executeAutoAttack} from '../src/abilities/autoAttacks/execute.js';
import {nextAetherBeam,inAetherBeam} from '../src/abilities/autoAttacks/nova.js';
import {getPrimaryAttackTarget as selectPrimaryAttackTarget} from '../src/abilities/targeting.js';
import {advanceCrystalFlight,trackAuralisTarget} from '../src/abilities/auralisCrystal.js';

const runtime=new Script([
 runtimeSource('coreRelics'),runtimeSource('combat'),
 ...['progression/leveling','progression/dash','progression/player','loop/drones','loop/summons',
 'loop/combatQueue','loop/passives','loop/playerShots'].map(runtimeFile),
 runtimeFile('campaign/rooms').match(/function restorePhaseFlowStats[^]+?\n}/)[0],
 runtimeFile('campaign/worlds').match(/function nativeElementForCore[^]+?\n}/)[0]
].join('\n'));
const noop=()=>{},one=()=>1;
const inputs={...scaling,fireCinderBarrage,guideCinderFireball,frostRadius,dashForms,cores,elements,ascensions,evolutionStep,newPerks,coreRelics,PERK_MAX_RANK,normalizeRelicLabel,
 BASE_ATK,applyVoidWeaponStats,getVoidWeaponBonuses,perkOwner,tickPerkTimers,secondWindHeal,createRicochetSystem,
 shotContact,pointSegmentDistance,emberRadius,executeAutoAttack,inAetherBeam,selectPrimaryAttackTarget,
 advanceCrystalFlight,trackAuralisTarget};
const seconds=30,hz=30;
// Auto-attacks are ES modules, while the combat loop runs in the VM. Both
// must use the simulation clock for the six-second Thunderfield debuff.
let time=0;
const clock={now:()=>time*1000};
const layouts={close:[[72,0]],boss:[[174,0]],pack:[[148,0],[172,24],[172,-24],[195,0],[150,48],[150,-48]],
 spread:[[110,0],[-110,80],[0,-175],[0,180],[280,0],[-290,-50]]};

function run(core,mode,layout,seed){
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rand=(a,b)=>a+random()*(b-a);
 const saveData={bestRooms:{}};
 const weapon=voidWeapons.find(w=>w.signatureCoreId===core.id);
 if(mode==='upgraded')saveData.coreUpgrades={atk:4,crit:4,rate:5};
 if(mode==='signature'||mode==='upgraded')Object.assign(saveData,{equippedVoidWeapons:{[core.id]:weapon.id},voidWeaponInventory:{[weapon.id]:1}});
 const a={...inputs,saveData,core,nextAetherBeam:(p,dt,acquire,aim)=>nextAetherBeam(p,dt,acquire,aim,random),
  roomObjective:{kills:0},kills:0,roomKills:0,shards:0,stageXpCap:0,stageXpEarned:0,
  Math:Object.assign(Object.create(Math),{random}),rand,pick:arr=>arr[Math.floor(random()*arr.length)],
  W:960,H:600,player:null,level:1,room:1,currentWorld:0,cleared:0,roomType:'horde',roomCombatStats:{damageDealt:0,healingReceived:0},
  elementalSummons:[],natureDrones:[],featherTraps:[],enemies:[],blackHole:null,enemyShots:[],dashTrails:[],skillMissiles:[],lasers:[],
  particles:[],skillFx:[],ultFx:[],bullets:[],lightningArcs:[],damageTexts:[],movement:{},dashCooldown:0,dash:0,toastTimer:0,
  state:'playing',drill:null,survival:null,energy:0,ultLevel:0,build:[],hud:{},performance:clock,
  dist:(p,q)=>Math.hypot(q.x-p.x,q.y-p.y),trainingAction:one,activeCompanion:noop,getCompanionDamageAmplification:one,
  companionDamageTakenMultiplier:one,absorbCompanionShields:v=>v,companionDefenseBonus:()=>0,beginCompanionIncomingDamage:noop,
  combatVisuals:{reset:noop,hit:noop,cast:noop,contact:noop},coreMedia:{},roamingSector:()=>false,signatures:{hit:noop,emit:noop},pushOnHit:noop,impactAngle:noop,
  updateUI:noop,notify:noop,indicateUnavailable:noop,sfx:noop,playCoreSound:noop,persist:noop,showModal:noop};
 runtime.runInNewContext(a);
 a.clearToast=a.burst=a.pushParticle=a.floatDamage=a.supernovaBurst=noop;
 const p=a.player=a.newPlayer();
 a.applyCoreDefaults(core);
 if(mode==='upgraded')p.skillLevel=a.ultLevel=2;
 if((mode==='signature'||mode==='upgraded')&&p.voidWeaponPassive!==weapon.id)throw Error('Signature missing '+core.id);
 let serial=0;
 const hp=mode==='wave'?45:1e7;
 const ship=([dx,dy])=>({id:++serial,x:p.x+dx,y:p.y+dy,r:layout==='pack'||layout==='spread'?10:24,
  hp,maxHp:hp,type:'drone',damage:10,age:0,speed:0});
 const all=layouts[layout].map(ship);
 if(layout==='boss'||layout==='close')a.blackHole=all[0];
 else a.enemies=all;
 const bh=a.blackHole??{inactive:true,hp:0};
 time=0;
 const dt=1/hz;
 // Keep targeting geometry fixed. In the wave test, replace dead ships after
 // resolving the entire frame's on-kill effects, including chain reactions.
 for(let frame=0;frame<hz*seconds;frame++){
  time=frame/hz;
  for(const [i,t] of all.entries()){
   t.x=p.x+layouts[layout][i][0];t.y=p.y+layouts[layout][i][1];
  }
  if(mode!=='basic'&&p.skillCooldown<=0&&(core.id!=='nature'||p.natureDroneCharges>0))a.useCoreSkill();
  if(mode!=='basic'&&mode!=='skill'&&frame===hz*5){a.energy=100;a.resolveUltimateCast();}
  if(mode==='pressure'&&frame%(hz*2)===0){
   a.damagePlayer(12*a.aetherRendAttackMultiplier(bh),true,'singularity');
   if(p.hp<=0)return time;
  }
  if(a.blackHole)a.updateElementalEffects(bh,dt);
  a.updatePrismAllies(dt);
  a.updateAlliedDrones(dt);
  a.advanceLightningArcs(dt);
  a.updateCoreSkill(dt);
  a.updatePassiveAttacks(dt);
  a.updateAetherBeamQueue(dt);
  a.updatePlayerShots(dt,bh);
  for(const t of all){
   for(const key of ['stunned','frozen','vineBound','rooted','slow','novaVuln'])if(t[key]>0)t[key]=Math.max(0,t[key]-dt);
   if(t.lumineTimer>0&&((t.lumineTimer-=dt)<=0))t.lumineStacks=0;
   a.tickVoidBurst(t,dt);
   if(t!==bh&&t.lightCrystalWaveDotTimer>0){
    t.lightCrystalWaveDotTimer=Math.max(0,t.lightCrystalWaveDotTimer-dt);
    t.lightCrystalWaveDotTick=(t.lightCrystalWaveDotTick??.5)-dt;
    if(t.lightCrystalWaveDotTick<=0){
     t.lightCrystalWaveDotTick+=.5;
     a.applyDamage(t,(t.lightCrystalWaveDotDps||0)*.5,'#ffb9e9',false,'CRYSTAL WAVE DOT');
    }
   }
   if(t!==bh&&t.elementalEffects)a.updateElementalEffects(t,dt);
   if(t.bleedDuration>0)a.tickBladeBleed(t,dt);
   if(t.burn>0)a.tickEnemyBurn(t,dt);
  }
  if(mode==='wave'&&all.some(t=>t.hp<=0)){
   a.resolveDefeatedEnemies();
   for(const [i,t] of all.entries())if(t.hp<=0)all[i]=ship(layouts[layout][i]);
   a.enemies=all;
  }
 }
 if(mode==='wave')return a.kills;
 const damage=all.reduce((sum,t)=>sum+t.maxHp-t.hp,0);
 if(!Number.isFinite(damage)||damage<=0)throw Error('Invalid damage '+core.id);
 return mode==='pressure'?seconds:damage/seconds;
}
const count=Number(process.argv[2]||6);
if(!Number.isSafeInteger(count)||count<1)throw Error('Expected a positive seed count');
const cases=[['basic','boss'],['skill','boss'],['full','boss'],['full','close'],['full','pack'],['full','spread'],['signature','boss'],['signature','pack'],['upgraded','boss'],['upgraded','pack'],['wave','spread'],['pressure','boss']];
console.log('30s mean DPS, E on cooldown, one Q at 5s, wave in kills, pressure in seconds alive');
console.log('core        basic    +E    +Q   close    pack spread sigBoss sigPack upBoss upPack   wave  alive');
const realClock=globalThis.performance;
try{
 globalThis.performance=clock;
 for(const core of cores){
  const results=cases.map(([mode,layout])=>{
   try{
    let sum=0;
    for(let i=0;i<count;i++)sum+=run(core,mode,layout,723+i*947);
    return (sum/count).toFixed(1).padStart(7);
   }catch(error){throw new Error([core.id,mode,layout].join(' '),{cause:error});}
  });
  console.log(core.id.padEnd(10),results.join(''));
 }
}finally{
 globalThis.performance=realClock;
}
