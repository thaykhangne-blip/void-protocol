// GENERATED FILE. Edit src/game-bootstrap.js and the files in src/systems/ or src/ui/ instead.

import { createMovement, movementKey, nextPortal } from './systems/controls.js';
import {createIconSet} from './ui/icons.js';
import { preloadCoreMedia, coreCue } from './systems/coreMedia.js?v=4';
import { CombatVisuals, arenaCursor } from './systems/combatVisuals.js?v=4';
import { buildAbilitySprites, drawAbilities, emberRadius } from './systems/abilitySprites.js';
import {buildWell, coreFrames, drawFrame, frameNumber} from './systems/pixelSprites.js?v=2';
import { arenaSize, canvasSize, mazeCellSize, reflowArena, uiZoom, shouldSimulate, shouldPaint } from './systems/framePolicy.js?v=2';
import { worlds, tutorialWorld, tutorialTips } from './data/worlds.js?v=2';
import { cores, elements } from './data/cores.js';
import { PERKCODEXDATA, PERK_MAX_RANK, PERK_RARITY } from './data/perks.js';
import { pointSegmentDistance } from './utils/geometry.js';
import { createRicochetSystem } from './systems/ricochet.js';
import { worldIntroScenes, worldOutroScenes, inRunCommsScenes, allStoryScenes, corporateMemos, campaignInterludes, campaignConvergenceScene } from './data/story.js';
import { createNarrativeSystem } from './systems/narrative.js?v=2';
import { getElementalSummonCount, getUltimateMasteryRank } from './abilities/ultimateScaling.js';
import { getPrimaryAttackTarget as selectPrimaryAttackTarget } from './abilities/targeting.js';
import { getProjectileDamageMultiplier } from './abilities/autoAttacks/projectiles.js';
import { executeAutoAttack } from './abilities/autoAttacks/execute.js';
import { getVoidWeapon, getOwnedVoidWeapons, equipVoidWeapon, unequipVoidWeapon, getVoidWeaponBonuses, normalizeVoidWeaponSave, refineVoidWeapon, grantVoidWeapon as grantVoidWeaponToSave, MAX_VOID_WEAPON_REFINEMENT, resolveVoidWeaponMilestoneReward } from './systems/voidWeapons.js';
import { voidWeapons } from './data/voidWeapons.js';
import { companions } from './data/companions.js';
import { getCompanion, getOwnedCompanions, equipCompanion, unequipCompanion, normalizeCompanionSave, unlockCompanionSystemAfterClear, grantCompanion, createCompanionCombatState, getCompanionDamageAmplification, isCompanionExecuteTarget, getCompanionExecutionDamage } from './systems/companions.js';

window.__voidLoaderMedia?.(0);
const coreMedia = await preloadCoreMedia({
 art: document.getElementById('coreAtlas').href,
 sounds: document.getElementById('coreSounds').href,
 effects: document.getElementById('combatAtlas').href,
 drones: document.getElementById('droneAtlas').href,
 items: document.getElementById('itemAtlas').href,
 icons: document.getElementById('iconAtlas').href,
 bosses: document.getElementById('bossAtlas').href,
 worlds: document.getElementById('worldAtlas').href,
 horizon: document.getElementById('titleArt').href
},window.__voidLoaderMedia);

const highlightVoidWeaponNumbers = value => String(value ?? '').replace(/(\d+(?:\.\d+)?%?)/g, '<span style="color:#5de8ff;font-weight:700;text-shadow:0 0 8px rgba(93,232,255,.18)">$1</span>');

(()=>{
'use strict';
const c=document.getElementById('game'),ctx=c.getContext('2d');
const $=id=>document.getElementById(id);
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const combatVisuals=new CombatVisuals(coreMedia.effects);
const abilitySprites=buildAbilitySprites(cores);
const {icon,itemIcon,perkIcon,abilityIcon,drawIcon}=createIconSet(coreMedia);
let W,H,canvasDirty=true,uiScale=1;

function resizeGameCanvas(){
 const viewportWidth=Math.max(1,window.innerWidth),viewportHeight=Math.max(1,window.innerHeight);
 const {width,height}=arenaSize(viewportWidth,viewportHeight);
 const size=canvasSize(viewportWidth,viewportHeight,window.devicePixelRatio);
 if(W===width&&H===height&&c.width===size.width&&c.height===size.height)return;
 W=width;
 H=height;
 c.width=size.width;
 c.height=size.height;
 ctx.setTransform(c.width/W,0,0,c.height/H,0,0);
 ctx.imageSmoothingEnabled=false;
 canvasDirty=true;
}
resizeGameCanvas();

const movement=createMovement();
let selectedPortal=null,hoveredPortal=null;
let state='start',portalTransition=null,roomTransition=null,pausedFrom='playing',player,bullets=[],lasers=[],lightningArcs=[],enemyShots=[],enemies=[],particles=[],damageTexts=[],xpDrops=[],stars=[],room=1,cleared=0,kills=0,energy=0,shards=0,roomTime=0,spawnTimer=0,collapseTimer=0,collapseAge=0,blackHole=null,portals=[],build=[],core=null,element=null,toastTimer=0,toastPriority=0,last=0,dash=0,dashCooldown=0,dashTrails=[],shootCd=0,run=1,shopVisits=0,shopStock=null,shopPurchased=[],ultFx=[],skillMissiles=[],natureDrones=[],elementalSummons=[],skillFx=[],featherTraps=[],remielleFeathersSpawnedThisRoom=0,ultLevel=0,ultCastFlash=0,level=1,xp=0,xpNext=30,levelUpsPending=0,coreEvolutionQueue=[],pendingPortalReveal=false,pendingWorldComplete=false,pendingTutorialAdvance=false,stageXpEarned=0,stageXpCap=24,roomPlan=[],roomType='singularity',roomObjective={},escortRoute=null,objectiveNodes=[],keyNodes=[],keyMaze=null,challengeModifier=null,environmentHazards=[],hazardSpawnTimer=3.5,hazardHitCooldown=0,roomKills=0,defenseShip=null,cargoRoute=null,objectiveClearing=false,pendingCoreSkill=false,clearFxType='singularity';let rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let roomCombatStats={damageDealt:0,healingReceived:0,damageReceived:0,companionDamageDealt:0,companionHealing:0,companionShieldAbsorbed:0,companionDamagePrevented:0,companionExecutions:0,companionBarrierGranted:0};let companionCombatState=createCompanionCombatState();

const GAME_VERSION="0.7.2";

// COMBAT MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

let combatStatsDirty = true;
function recordCombatMetric(key,amount){
 if(!Object.prototype.hasOwnProperty.call(roomCombatStats,key)||!Number.isFinite(amount)||amount<=0)return;
 roomCombatStats[key]+=amount;
 combatStatsDirty=true;
}

const CORE_TARGET_RANGE=440,RICOCHET_LINK_RANGE=160;const ELEMENTAL_CORE_ELEMENTS=[{name:'FIRE',color:'#ff4358'},{name:'FROST',color:'#52dcff'},{name:'LIGHTNING',color:'#ffe66d'},{name:'NATURE',color:'#65ed83'}];

function withinCoreRange(a,b,range=CORE_TARGET_RANGE){return !!(a&&b)&&dist(a,b)<=range;}

function addLightningArc(a,b){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len,steps=Math.max(4,Math.min(8,Math.round(len/24))),pts=[{x:a.x,y:a.y}];for(let i=1;i<steps;i++){const t=i/steps,offset=(Math.random()-.5)*Math.min(34,len*.18);pts.push({x:a.x+dx*t+px*offset,y:a.y+dy*t+py*offset})}pts.push({x:b.x,y:b.y});lightningArcs.push({pts,life:.19,maxLife:.19});}

function triggerChainAttack(source,damage){let from=source;const hit=new Set([source]);const isFlash=core?.id==='flash';const criticalCascade=isFlash&&!!source?.lastHitWasCrit;const chainCount=isFlash?Math.min(4,Math.max(2,2+(player?.flashChainBonus||0)+(criticalCascade?(player?.flashCritChainTargets||0):0))):(player?.chainLightning||0);for(let i=0;i<chainCount;i++){const candidates=enemies.filter(o=>o.hp>0&&!hit.has(o)&&withinCoreRange(player,o)&&dist(o,from)<RICOCHET_LINK_RANGE);if(isFlash&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&!hit.has(blackHole)&&withinCoreRange(player,blackHole)&&dist(blackHole,from)<RICOCHET_LINK_RANGE)candidates.push(blackHole);const next=candidates.sort((a,b)=>dist(a,from)-dist(b,from))[0];if(!next)break;addLightningArc(from,next);if(isFlash&&enemies.includes(next))next.flashUltVulnerabilityUntil=performance.now()+6000;applyDamage(next,damage*(isFlash?0.58:0.55)*(isFlash?(player?.flashChainPower||1)*(criticalCascade?1+(player?.flashCritChainBonus||0):1):1),'#ffe875',true,'CHAIN');burst(next.x,next.y,'#ffe875',7);hit.add(next);from=next;}}


let tutorialTipVisible=false;
const SAVE_KEY='void_orb_save_v1';let saveData={unlockedWorlds:1,totalRuns:0,bestRooms:[0,0,0,0],hardModeByWorld:{},sfxEnabled:true,musicEnabled:true,musicVolume:0.32,uiScale:1,lastWorld:0,coreCurrency:0,coreUpgrades:{},voidWeaponInventory:{},equippedVoidWeapons:{},voidWeaponClaims:[],pendingVoidWeaponRewards:[],storyProgress:{seenScenes:[],recoveredFiles:[]}};try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const parsed=JSON.parse(raw);saveData={...saveData,...parsed};saveData.coreCurrency=Math.max(0,Number(saveData.coreCurrency)||0);saveData.coreUpgrades=saveData.coreUpgrades&&typeof saveData.coreUpgrades==='object'?saveData.coreUpgrades:{};saveData.unlockedWorlds=Math.max(1,Math.min(4,Number(saveData.unlockedWorlds)||1));saveData.bestRooms=Array.isArray(saveData.bestRooms)?[0,1,2,3].map(i=>Number(saveData.bestRooms[i])||0):[0,0,0,0];saveData.hardModeByWorld=saveData.hardModeByWorld&&typeof saveData.hardModeByWorld==='object'?saveData.hardModeByWorld:{}}}catch(e){}saveData=normalizeVoidWeaponSave(saveData);persist();try{const legacy=saveData.coreUpgrades||{};if(Object.values(legacy).some(v=>v&&typeof v==='object')){const shared={};for(const value of Object.values(legacy)){if(value&&typeof value==='object')for(const [key,rank] of Object.entries(value))shared[key]=Math.max(Number(shared[key])||0,Number(rank)||0)}for(const key of ['atk','crit','rate','hull','armor','speed'])if(Number.isFinite(Number(legacy[key])))shared[key]=Math.max(Number(shared[key])||0,Number(legacy[key])||0);saveData.coreUpgrades=shared;localStorage.setItem(SAVE_KEY,JSON.stringify(saveData))}}catch(e){}saveData.storyProgress=saveData.storyProgress&&typeof saveData.storyProgress==='object'?saveData.storyProgress:{seenScenes:[],recoveredFiles:[]};saveData.storyProgress.seenScenes=Array.isArray(saveData.storyProgress.seenScenes)?saveData.storyProgress.seenScenes:[];saveData.storyProgress.recoveredFiles=Array.isArray(saveData.storyProgress.recoveredFiles)?saveData.storyProgress.recoveredFiles:[];const DEV_MODE_PASSWORD_SHA256='4a1c5ba9bab4ffbd545fc0e59e31ffa673a1c7dd06e6bccccc432245d922ba14';let developerMode=false;const CORE_UNLOCK_REQUIREMENTS={remielle:{worldIndex:2,label:'WORLD 3'},nature:{worldIndex:0,label:'WORLD 1'},elemental:{worldIndex:1,label:'WORLD 2'},vengeance:{worldIndex:2,label:'WORLD 3'},nova:{worldIndex:2,label:'WORLD 3'}};let currentWorld=Math.max(0,Math.min(3,saveData.lastWorld||0)),settingsReturn='paused',pausedPageNodes=null,pausedOverlayVisible=false,pausedModalClassName='';let sfxEnabled=saveData.sfxEnabled!==false,musicEnabled=saveData.musicEnabled!==false,musicVolume=Math.max(0,Math.min(1,Number(saveData.musicVolume??0.32))),audioCtx=null,sfxLast={},musicTimer=null,musicStep=0,musicBus=null,musicTrackIndex=-1;

function getPriorityTarget(origin,maxRange=Infinity,excluded=[]){if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&!excluded.includes(blackHole)&&dist(origin,blackHole)<=maxRange)return blackHole;let objective=null,objectiveDistance=Infinity,target=null,best=maxRange;for(const e of enemies){if(!e||e.hp<=0||e.inactive||excluded.includes(e))continue;const d=dist(origin,e);if(d>maxRange)continue;if(e.isMiniBoss||e.isFinalBoss||e.isBoss||e.role==='miniboss'||e.role==='boss'){if(d<objectiveDistance){objectiveDistance=d;objective=e;}}else if(d<best){best=d;target=e;}}return objective||target;}

function nearestTarget(maxRange=Infinity){return getPriorityTarget(player,maxRange)}

function getPrimaryAttackTarget(){const coreTargetRange=CORE_TARGET_RANGE;return selectPrimaryAttackTarget({player,core,coreTargetRange,nearestTarget});}

function drawPrimaryTargetIndicator(target){if(!target)return;const pulse=.5+.5*Math.sin(performance.now()*.006),radius=(target.r||10)+14+pulse*1.2,elementalRainbow=core?.id==='elemental';ctx.save();ctx.translate(target.x,target.y);ctx.globalAlpha=.95;ctx.lineWidth=elementalRainbow?2.2:1.8;ctx.shadowBlur=10+pulse*5+(elementalRainbow?5:0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.32,color=elementalRainbow?rainbowCoreColor(i*90+performance.now()*.04):(core?.color||'#72f6ff');ctx.strokeStyle=color;ctx.shadowColor=color;ctx.beginPath();ctx.arc(0,0,radius,a,(i+1)*Math.PI/2-.32);ctx.stroke();}ctx.shadowBlur=0;ctx.globalAlpha=.9;ctx.lineWidth=elementalRainbow?2:1.2;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4+performance.now()*.00012,x=Math.cos(a),y=Math.sin(a),color=elementalRainbow?rainbowCoreColor(i*90+45+performance.now()*.04):'#ffffff';ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x*(radius+2),y*(radius+2));ctx.lineTo(x*(radius+(elementalRainbow?7:6)),y*(radius+(elementalRainbow?7:6)));ctx.stroke();}ctx.fillStyle=elementalRainbow?rainbowCoreColor(180+performance.now()*.04):(core?.color||'#72f6ff');ctx.globalAlpha=.95;ctx.beginPath();ctx.arc(0,0,elementalRainbow?2.2:1.8,0,Math.PI*2);ctx.fill();ctx.restore()}

function applyLumineBuildup(target,amount=1){
 if(core?.id!=='remielle'||!target||target.hp<=0)return;
 target.lumineStacks=(target.lumineStacks||0)+amount;
 target.lumineTimer=5;
 if(target.lumineStacks>=4){
  const stored=player.voidflares||0;
  const activeCrystals=Math.min(5,featherTraps.filter(f=>!f.hit&&f.life>0).length);
  const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
  const dawnBonus=player.voidWeaponPassive==='last-light-first-dawn'?1+activeCrystals*([.08,.10,.12,.14,.16][rank-1]):1;
  const dmg=player.damage*(1.35*(player.luminizeMult||1)+stored*.12)*(target.voidflareDotTimer>0?1.5:1)*dawnBonus;
  applyDamage(target,dmg,'#ffb5e2',true,'LUMOX');
  target.lumineStacks=0;target.lumineTimer=0;
  player.voidflares=Math.min(player.maxVoidflares||3,stored+1);
  if(player.voidWeaponPassive==='last-light-first-dawn'){
   const count=[2,3,4,5,6][rank-1];
   const featherDamage=player.damage*([.75,.90,1.05,1.20,1.35][rank-1]);
   const featherTargets=enemies.filter(e=>e.hp>0&&e!==target&&dist(e,target)<300).sort((a,b)=>dist(a,target)-dist(b,target));
   for(let n=0;n<count;n++){
    const featherTarget=featherTargets[n%Math.max(1,featherTargets.length)]||target;
    const angle=Math.atan2(featherTarget.y-target.y,featherTarget.x-target.x)+(n-count/2)*.20;
    skillMissiles.push({x:target.x,y:target.y,vx:Math.cos(angle)*90,vy:Math.sin(angle)*90,speed:390,damage:featherDamage,life:4,targetId:featherTarget.id??null,targetCore:featherTarget===blackHole,color:'#ffb5e2',r:4,lightFeather:true,extraPierce:rank,hitTargets:[]});
   }
   if(Math.random()<[.25,.30,.35,.40,.45][rank-1]&&featherTraps.filter(f=>!f.hit&&f.life>0).length<8){
    featherTraps.push({x:target.x+rand(-8,8),y:target.y+rand(-8,8),age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true,fromWeaponCrystal:true});
   }
  }
  burst(target.x,target.y,'#ffd8f0',11);
  notify(`AURALIS · LUMOX · VOID BURST ${player.voidflares}/${player.maxVoidflares||3}`);
  updateUI();
 }
}

function firePhaseFlowAttack(tag='PRISM FLIGHT',origin=null,excludedTargetId=null){if(!player||core?.id!=='remielle')return false;const source=origin||player;const enemyTarget=enemies.filter(e=>e.hp>0&&e.id!==excludedTargetId&&withinCoreRange(source,e)).sort((a,b)=>dist(source,a)-dist(source,b))[0]||null;const coreTarget=(blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(source,blackHole))?blackHole:null;const target=enemyTarget||coreTarget;if(!target)return false;// Prism Flight is a rapid passive-stack applicator; keep its original cadence but sharply reduce per-strike damage.
 const rank=player.skillLevel||0,power=player.phaseFlowPower||0,dmg=player.damage*(.14+rank*.025)*(1+power*.06)*(1+(player.remielleSkillRelic||0)*.08);const hit=(victim,suffix='')=>{applyDamage(victim,dmg,'#ff9ed8',true,tag+suffix);if(enemies.includes(victim))applyLumineBuildup(victim);burst(victim.x,victim.y,'#fff0fa',7);skillFx.push({type:'lightLance',x:source.x,y:source.y,tx:victim.x,ty:victim.y,life:.20,max:.20,radius:(victim.r||10)+8,color:'#ffd8f0'});};hit(target);if(enemyTarget&&coreTarget&&target!==coreTarget&&withinCoreRange(source,coreTarget)){hit(coreTarget,' · SINGULAR CORE');}return target}
const triggerRicochetChain=createRicochetSystem({getPlayer:()=>player,getCore:()=>core,getEnemies:()=>enemies,getSkillFx:()=>skillFx,dist,applyDamage,addLightningArc,burst});

function launchElementalVerdantSalvo(target,damage){
 const missileCount=3+Math.min(2,player?.elementalMissileBonus||0);
 for(let i=0;i<missileCount;i++){
  skillMissiles.push({
   x:player.x+rand(-7,7),y:player.y+rand(-7,7),
   vx:target?rand(-45,45):0,vy:target?rand(-45,45):0,
   speed:360+(player.skillLevel||0)*16,
   damage:damage*.52*(player?.elementalMissilePower||1)*(player?.elementalDamageMult||1)*1.12,
   critChance:.40,life:4.5,
   targetId:target&&target!==blackHole?(target.id??null):null,
   targetRef:target&&target!==blackHole?target:null,
   targetCore:target===blackHole,color:'#70e58a',r:5,elementalMissile:true
  });
 }
 burst(player.x,player.y,'#70e58a',8+missileCount);
}
const ELEMENTAL_EFFECT_MARKS={FIRE:{icon:'🔥',color:'#ff7a50'},FROST:{icon:'❄',color:'#7be8ff'},LIGHTNING:{icon:'ϟ',color:'#ffe875'},AETHER:{icon:'✦',color:'#fff0a6'},NATURE:{icon:'❧',color:'#70e58a'}};
const ELEMENTAL_EFFECT_DURATION=8;

function addElementalEffect(target,elementName){
 if(!target||!ELEMENTAL_EFFECT_MARKS[elementName])return;
 if(!target.elementalEffects||Array.isArray(target.elementalEffects))target.elementalEffects={};
 // Refresh only this element's timer; all other elemental marks keep their own expiry.
 target.elementalEffects[elementName]=ELEMENTAL_EFFECT_DURATION;
}

function updateElementalEffects(target,dt){
 if(!target?.elementalEffects||Array.isArray(target.elementalEffects))return;
 for(const [name,remaining] of Object.entries(target.elementalEffects)){
  const next=remaining-dt;
  if(next<=0)delete target.elementalEffects[name];
  else target.elementalEffects[name]=next;
 }
}

function drawElementalEffectIcons(target){
 const effects=Object.keys(target?.elementalEffects||{}).filter(name=>ELEMENTAL_EFFECT_MARKS[name]&&(target.elementalEffects[name]||0)>0);
 if(!effects.length)return;
 const gap=12,total=(effects.length-1)*gap,x0=target.x-total/2,y=target.y-(target.r||10)-27;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px monospace';
 effects.forEach((name,i)=>{const mark=ELEMENTAL_EFFECT_MARKS[name],x=x0+i*gap;ctx.fillStyle='rgba(8,12,25,.88)';ctx.fillRect(x-6,y-7,12,13);ctx.strokeStyle=mark.color;ctx.lineWidth=1;ctx.strokeRect(x-6,y-7,12,13);if(!drawIcon(ctx,name==='AETHER'?'void':name.toLowerCase(),x,y,11)){ctx.fillStyle=mark.color;ctx.fillText(mark.icon,x,y);}});
 ctx.restore();
}

function applyElementalStrike(target,elementName,damage,boosted=false,source='ELEMENTAL AUTO ATTACK'){
 const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);if(!target||target.hp<=0||!spec)return;
 addElementalEffect(target,elementName);
 const bonus=(player?.elementalDamageMult||1)*(boosted?1.12:1)*(1);
 applyDamage(target,damage*bonus,spec.color,true,source+' · '+spec.name);
 if(elementName==='FIRE'){
  target.burn=Math.max(target.burn||0,boosted?3.8:2.6);
  target.burnStacks=boosted?5:Math.max(1,target.burnStacks||1);
  target.burnDps=Math.max(target.burnDps||0,(boosted?Math.max(9,(player?.damage||10)*.9):9)*(player?.burnMult||1)*(player?.elementalBurnPower||1));
  target.burnFx=0;target.burnTick=0;target.burnPending=0;
 }else if(elementName==='FROST'){
  if(boosted){
   const alreadyFrozen=(target.frozen||0)>0;
   target.frostStacks=0;target.frozen=Math.max(target.frozen||0,2.5);target.slow=Math.max(target.slow||0,2.5);target.iced=true;
   if(!alreadyFrozen&&enemies.includes(target))notify('CONVERGENCE · INSTANT FREEZE');
   skillFx.push({type:'frostPulse',x:target.x,y:target.y,life:.32,max:.32,radius:(target.r||10)+18,color:'#52dcff'});
  }else{
   target.frostStacks=(target.frostStacks||0)+1+(player?.elementalFrostBonus||0);
   target.slow=Math.max(target.slow||0,1.5);target.iced=true;
   if(target.frostStacks>=Math.max(2,5-(player?.elementalFrostBonus||0))){target.frostStacks=0;target.frozen=Math.max(target.frozen||0,1.25);target.slow=Math.max(target.slow||0,1.25);if(enemies.includes(target))notify('PRISM FROST · TARGET FROZEN');}
  }
 }else if(elementName==='LIGHTNING'&&enemies.includes(target)){
  const chainLimit=(boosted?4:2)+(player?.elementalChainBonus||0);
  const links=enemies.filter(e=>e!==target&&e.hp>0&&withinCoreRange(target,e)&&dist(target,e)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(target,a)-dist(target,b)).slice(0,chainLimit);
  for(const next of links){addLightningArc(target,next);addElementalEffect(next,'LIGHTNING');applyDamage(next,damage*(boosted?.60:.32)*(player?.elementalChainPower||1)*(boosted?1.12:1),spec.color,true,boosted?'CONVERGENCE LIGHTNING CHAIN':'ELEMENTAL LIGHTNING CHAIN');burst(next.x,next.y,spec.color,boosted?7:4);}
 }else if(elementName==='NATURE'){if(boosted&&source==='ELEMENTAL Q')launchElementalVerdantSalvo(target,damage);target.vineBound=Math.max(target.vineBound||0,boosted?3.5:1.4);target.rooted=Math.max(target.rooted||0,boosted?3.5:1.4);
  if(boosted){skillFx.push({type:'natureVine',x:player.x,y:player.y,tx:target.x,ty:target.y,life:.24,max:.24,radius:(target.r||10)+8,color:'#65ed83'});skillFx.push({type:'vineImpact',x:target.x,y:target.y,life:.30,max:.30,radius:(target.r||10)+13,color:'#65ed83'});}
 }
 burst(target.x,target.y,spec.color,boosted?7:4);
}

function applyElementalAutoSplash(primary,elementName,damage){
 const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);if(!primary||!spec)return;
 const radius=34,splashDamage=damage*.35;
 let hits=0;
 for(const e of enemies){
  if(e===primary||e.hp<=0||dist(primary,e)>radius)continue;
  addElementalEffect(e,elementName);
  applyDamage(e,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
  burst(e.x,e.y,spec.color,3);hits++;
 }
 if(blackHole&&blackHole!==primary&&!blackHole.inactive&&blackHole.hp>0&&dist(primary,blackHole)<=radius){
  addElementalEffect(blackHole,elementName);
  applyDamage(blackHole,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
  burst(blackHole.x,blackHole.y,spec.color,3);hits++;
 }
 burst(primary.x,primary.y,spec.color,5);
 if(hits)skillFx.push({type:'elementalSplash',x:primary.x,y:primary.y,life:.22,max:.22,radius,color:spec.color});
}

function configureVoidWeaponAutoAttack(target){
 if(!player?.voidWeaponPassive||!target)return;
 const effect=player.voidWeaponPassive;
 if(!['cinder-oath','stillpoint','eventide-array','thunderclap-protocol'].includes(effect))return;
 player.voidWeaponAutoCount=(player.voidWeaponAutoCount||0)+1;
 const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
 if(effect==='eventide-array'&&player.voidWeaponAutoCount>=[5,5,4,4,3][rank-1]){
  player.voidWeaponAutoCount=0;player.voidWeaponChargedAttack=true;player.voidWeaponChargedTarget=target===blackHole?blackHole:(enemies.filter(e=>e.hp>0).sort((a,b)=>dist(player,a)-dist(player,b))[0]||target);
 }else if(effect==='thunderclap-protocol'&&player.voidWeaponAutoCount>=[6,5,4,3,3][rank-1]){
  player.voidWeaponAutoCount=0;player.voidWeaponChargedAttack=true;player.voidWeaponChargedTarget=target;
 }else if(effect==='cinder-oath'){
  const fireballCount=[1,1,2,2,2][rank-1];
  for(let n=0;n<fireballCount;n++){
   const angle=Math.atan2(target.y-player.y,target.x-player.x)+(n-(rank-1)/2)*.12;
   bullets.push({x:player.x+Math.cos(angle)*12,y:player.y+Math.sin(angle)*12,vx:Math.cos(angle)*Math.max(220,player.shotSpeed*.76),vy:Math.sin(angle)*Math.max(220,player.shotSpeed*.76),r:3.5,life:3.2,rangeLeft:CORE_TARGET_RANGE*2,damage:player.damage*.42,color:'#ff5a36',type:'voidWeaponFireball',pierce:0,hitEnemies:[],homingTarget:target,homingTargetLocked:true,homingTargetLost:false,fromVoidWeapon:true});
  }
 }
}

function shoot(){
 // Black Sun suspends Aether's ring pulses and all auto-attack-triggered Void Weapon effects.
 if(core?.id==='nova'&&skillFx.some(f=>f.type==='aetherBlackSun'&&f.life>0))return null;
 const echoAttackTarget=activeCompanion()?.id==='echo'?getPrimaryAttackTarget():null;
 player.voidWeaponOnPrimaryAttack=configureVoidWeaponAutoAttack;
 const nextShootCd=executeAutoAttack({player,blackHole,enemies,addEnergy,core,CORE_TARGET_RANGE,getPrimaryAttackTarget,sfx,pick,ELEMENTAL_CORE_ELEMENTS,bullets,launchElementalVerdantSalvo,natureDrones,withinCoreRange,dist,skillFx,rand,applyDamage,triggerRicochetChain,burst,pointSegmentDistance,W,H,lasers,RICOCHET_LINK_RANGE,addLightningArc,element,energy,firePhaseFlowAttack});
 player.voidWeaponOnPrimaryAttack=null;
 if(player?.voidWeaponPassive==='eventide-array'&&player.voidWeaponChargedAttack&&core?.id==='nova'&&!skillFx.some(f=>(f.type==='aetherWell'&&f.weaponEnhanced||f.type==='aetherCollapse'&&f.weaponEnhanced)&&f.life>0)){
  const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));const target=player.voidWeaponChargedTarget&&player.voidWeaponChargedTarget.hp>0?player.voidWeaponChargedTarget:enemies.filter(e=>e.hp>0).sort((a,b)=>dist(player,a)-dist(player,b))[0];const x=target?.x??player.x,y=target?.y??player.y;const radius=[118,132,148,164,184][rank-1]*(1+(player.aetherWellRadiusBonus||0));const damage=[2,2.25,2.5,2.75,3][rank-1];const duration=2.1+rank*.12;
  // Eventide Array may maintain only one Void Weapon singularity at a time.
  for(let i=skillFx.length-1;i>=0;i--){const fx=skillFx[i];if(fx.type==='aetherWell'&&fx.weaponEnhanced)skillFx.splice(i,1);}
  skillFx.push({type:'aetherWell',x:Math.max(24,Math.min(W-24,x)),y:Math.max(24,Math.min(H-24,y)),life:duration,max:duration,radius,color:'#fff0a6',damage:player.damage*.18,collapseDamage:player.damage*damage*(player.aetherCollapseMult||1),tickTimer:.15,weaponEnhanced:true});burst(x,y,'#fff0a6',22);notify(`EVENTIDE ARRAY · SINGULARITY ${rank}/5`);player.voidWeaponChargedAttack=false;player.voidWeaponChargedTarget=null;
 }else if(player?.voidWeaponPassive==='thunderclap-protocol'&&player.voidWeaponChargedAttack&&core?.id==='flash'){
  const first=player.voidWeaponChargedTarget||getPrimaryAttackTarget();const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
  const maxJumps=[3,4,5,6,7][rank-1],damage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]),cascadeBonus=[.20,.25,.30,.35,.40][rank-1];
  const hit=new Set();let from=first;
  if(first){hit.add(first);applyDamage(first,damage,'#fff7b0',true,'OVERLOAD CIRCUIT');burst(first.x,first.y,'#fff7b0',14);}
  for(let n=0;first&&n<maxJumps;n++){
   const next=enemies.filter(e=>e.hp>0&&!hit.has(e)&&withinCoreRange(player,e)&&dist(e,from)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(a,from)-dist(b,from))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(blackHole,from)<RICOCHET_LINK_RANGE?blackHole:null);
   if(!next)break;
   addLightningArc(from,next);
   const jumpDamage=damage*.58*(1+Math.min(3,n+1)*cascadeBonus);
   applyDamage(next,jumpDamage,'#ffe875',true,'OVERLOAD CIRCUIT · CHAIN');
   hit.add(next);if(next!==blackHole)burst(next.x,next.y,'#fff4a8',8);from=next;
  }
  player.voidWeaponChargedAttack=false;player.voidWeaponChargedTarget=null;
 }
 if(nextShootCd!==null){
  shootCd=nextShootCd;
  combatVisuals.kick=Math.max(combatVisuals.kick,.78);
 }
 if(nextShootCd!==null&&echoAttackTarget&&activeCompanion()?.id==='echo'){companionCombatState.hitCount=(companionCombatState.hitCount||0)+1;const echoDef=getCompanion('echo');if(companionCombatState.hitCount>=(echoDef?.passive.attackThreshold||10)){companionCombatState.hitCount=0;triggerEchoHarmonicBurst(echoDef);}}
}
// Bound transient visual work and compact live-effect arrays without per-frame filter allocations.
const MAX_PARTICLES=900;

function pushParticle(p){if(particles.length<MAX_PARTICLES)particles.push(p);}

function compactEffectsByLife(list){let write=0;for(let read=0;read<list.length;read++){const item=list[read];if(item.life>0)list[write++]=item;}list.length=write;return list;}

function burst(x,y,color,n=8){for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),v=rand(25,170);pushParticle({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.2,.65),max:.65,color,size:Math.random()<.7?2:3})}}

function supernovaBurst(x,y,r,color='#aabaff',boss=false){const palette=boss?['#ffffff','#aabaff','#bd92ff','#72f6ff','#ff79b8','#ffcf8a']:[color,'#ffffff','#72f6ff','#bd92ff'];const count=boss?150:88;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,heavy=Math.random()<.22,speed=heavy?rand(190,420):rand(65,270),life=heavy?rand(.65,1.35):rand(.35,.95),c=palette[Math.floor(Math.random()*palette.length)],start=rand(0,Math.max(4,r*.72));pushParticle({x:x+Math.cos(a)*start,y:y+Math.sin(a)*start,vx:Math.cos(a)*speed+rand(-24,24),vy:Math.sin(a)*speed+rand(-24,24),life,max:life,color:c,size:heavy?rand(2.5,5.5):rand(1,3.4),drag:.94});}for(let i=0;i<(boss?3:2);i++)ultFx.push({type:'shockwave',x,y,r:Math.max(8,r*.25),maxR:r*(boss?5.5:4),life:.75+i*.16,max:.75+i*.16,color:palette[i%palette.length]});burst(x,y,'#ffffff',boss?35:20);}

function floatDamage(x,y,amount,color,crit=false,tag=''){const value=Math.max(1,Math.round(amount));damageTexts.push({x:x+rand(-5,5),y:y-7,vx:rand(-10,10),vy:crit?-42:-28,life:crit?1.05:.78,max:crit?1.05:.78,text:(crit?'CRIT ':'')+value,color,crit});}

function applyDamage(target,amount,color,allowCrit=true,tag='',forceCrit=false){if(!target||amount<=0)return 0;const appliesAetherRend=/AETHER|BLACK SUN|SINGULARITY SHARD|EVENTIDE ARRAY/i.test(String(tag||''))||(core?.id==='nova'&&target===blackHole);if(appliesAetherRend){target.aetherRendStacks=Math.min(10,(target.aetherRendStacks||0)+((player?.aetherRendPulseBonus&&/GRAVITY|STASIS|BLACK SUN/i.test(String(tag||'')))?2:1));if(Number.isFinite(target.damage)){if(!Number.isFinite(target.aetherBaseDamage))target.aetherBaseDamage=target.damage;target.damage=target.aetherBaseDamage*(1-target.aetherRendStacks*.05);}}let multiplier=getCompanionDamageAmplification(target,performance.now());const isCompanionDamage=String(tag||'').startsWith('COMPANION ');if(!isCompanionDamage){if((target.echoMarkUntil||0)>performance.now())multiplier*=1.10;if(activeCompanion()?.id==='echo'&&(companionCombatState.signatureTimer||0)>0)multiplier*=1.15;}if(core?.id==='vengeance'&&player?.vengeanceCrimsonMomentum)multiplier*=1.12;if((target.aetherRendStacks||0)>0)multiplier*=1+(target.aetherRendStacks||0)*.05;if(player?.voidWeaponPassive==='blood-dividend'){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1)),healthPct=100*Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))),lowHealthBonus=healthPct<50?[.20,.25,.30,.35,.40][rank-1]:0,perPoint=[.005,.006,.007,.008,.009][rank-1],cap=[.50,.60,.70,.80,.90][rank-1],highHealthBonus=Math.min(cap,Math.max(0,healthPct-50)*perPoint);multiplier*=1+lowHealthBonus+highHealthBonus;}if(player?.voidWeaponPassive==='verdant-covenant'){const activeDrones=Math.min(5,natureDrones.filter(d=>d.hp>0).length);multiplier*=1+activeDrones*([.05,.06,.07,.08,.09][(player.voidWeaponRank||1)-1]||.05);}if(player?.voidWeaponPassive==='stillpoint'&&(target.frozen||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);if(player?.voidWeaponPassive==='cinder-oath'&&(target.burn||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);if(player?.voidWeaponPassive==='prism-paradox'){const effectNames=Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name);const effectCount=Math.min(3,new Set(effectNames).size);if(effectCount)multiplier*=1+effectCount*([.08,.10,.12,.14,.16][(player.voidWeaponRank||1)-1]||.08);}if(core?.id==='vengeance'&&player?.vengeanceBloodFrenzy&&player.hp<player.maxHp*.5)multiplier*=1.18;if(core?.id==='vengeance'&&player?.vengeanceRuthlessPursuit&&target.hp/Math.max(1,target.maxHp||target.hp)<.3)multiplier*=1.2;if(target===blackHole&&target.isFinalBoss&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0)multiplier*=.20;if((target.stunned||0)>0)multiplier*=(target.stunDamageTaken||1.25)*(core?.id==='flash'?1+(player?.flashStunDamageBonus||0):1);const activeElementCount=core?.id==='elemental'?Object.values(target.elementalEffects||{}).filter(remaining=>remaining>0).length:0;if(core?.id==='frost'&&(player?.skillShield||0)>0&&(player?.skillShieldHp||0)>0)multiplier*=1.25+Math.max(1,level)*.0075;if(core?.id==='nature'){const activeDrones=natureDrones.filter(d=>d.hp>0).length;if(activeDrones)multiplier*=1+.10*activeDrones;if(player?.natureEvergreenCovenant&&activeDrones)multiplier*=1+.10*activeDrones;}if(core?.id==='ember'&&player?.emberLastSpark&&player.hp<player.maxHp*.35)multiplier*=1.15;if(core?.id==='flash'&&(target.flashUltVulnerabilityUntil||0)>performance.now()&&/(SOLAR|FLARE|SNOWSTORM|RADIANT FINALE|VERDANT OVERDRIVE|THUNDERFIELD|PRISMATIC CATACLYSM|BLACK SUN|PHASE NOVA|VOIDFLARE|VOID BURST)/i.test(String(tag)))multiplier*=1.25;if(core?.id==='frost'&&player?.shatterglass&&target.slow>0)multiplier*=1.15;if(core?.id==='ember'&&player?.infernoCrown&&target.burn>0)multiplier*=1.2;if((core?.id==='nova'||core?.id==='elemental')&&target.novaVuln>0)multiplier*=1.2;if(core?.id==='nova'&&player?.aetherOrbitalResonance&&skillFx.some(fx=>fx.type==='aetherWell'&&dist(target,fx)<(fx.radius||0)))multiplier*=1.15;if(core?.id==='ember'&&player?.cinderMark&&(target.burn||0)>0)multiplier*=1.18;if(core?.id==='frost'&&player?.shatterProtocol){if((target.frozen||0)>0)multiplier*=1.25;else if((target.slow||0)>0)multiplier*=1.10;}if(core?.id==='frost'&&player?.frostFractureBonus&&(target.frozen||0)>0)multiplier*=1+player.frostFractureBonus;if(core?.id==='remielle'&&player?.prismatic&&(target.lumineStacks||0)>0)multiplier*=1.15;if(player?.lastStand>0&&player.hp<=player.maxHp*.35)multiplier*=1+.15*Math.min(2,player.lastStand);if((player?.dashMomentumTimer||0)>0&&(player?.phaseMomentumRank||0)>0)multiplier*=1+.10*Math.min(2,player.phaseMomentumRank);if((player?.singularityHunter||0)>0&&(target===blackHole||target.isMiniBoss||target.isFinalBoss))multiplier*=1+.12*Math.min(3,player.singularityHunter);if(core?.id==='vengeance'&&(player.bloodlettingTimer||0)>0&&String(tag).startsWith('CRIMSON REAVER')){const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));multiplier*=1.25+.5*missing;}let prismEffectNames=player?.voidWeaponPassive==='prism-paradox'?Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name):[];const prismEffectCount=new Set(prismEffectNames).size;const prismThreshold=[3,3,2,2,2][Math.max(1,Math.min(5,player?.voidWeaponRank||1))-1];let prismDetonation=player?.voidWeaponPassive==='prism-paradox'&&prismEffectCount>=prismThreshold&&!String(tag).includes('PRISMATIC DETONATION');const crit=!!forceCrit||(allowCrit&&Math.random()<(player?.critChance??.12));target.lastHitWasCrit=crit;if(crit&&(player?.criticalBattery||0)>0)energy=Math.min(100,energy+2*Math.min(3,player.criticalBattery));let critDamageMultiplier=player?.critDamage??1.8;if(crit&&core?.id==='frost'){const frozenCount=enemies.filter(enemy=>enemy.hp>0&&(enemy.frozen||0)>0).length+(blackHole&&!blackHole.inactive&&blackHole.hp>0&&(blackHole.frozen||0)>0?1:0);critDamageMultiplier+=frozenCount*.12;}if(crit&&core?.id==='ember'&&(target.burn||0)>0)critDamageMultiplier+=.25+Math.max(1,level)*.01;if(crit&&player?.voidWeaponPassive==='prism-paradox')critDamageMultiplier+=([.20,.25,.30,.35,.40][(player.voidWeaponRank||1)-1]||.20);if(crit&&core?.id==='elemental'&&activeElementCount>0)critDamageMultiplier*=1+.08*Math.min(5,activeElementCount);if(crit&&core?.id==='nova'&&tag==='AETHER')critDamageMultiplier+=player?.novaLaserCritBonus||0;const dealt=amount*multiplier*(crit?critDamageMultiplier:1);let remaining=dealt;if(target===blackHole&&target.isFinalBoss&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0){target.breakHp=Math.max(0,(target.breakHp??target.breakMaxHp)-amount*(crit?(player?.critDamage??1.8):1));if(target.breakHp<=0){target.breakStun=4.5;target.breakFlash=1.2;target.breakHp=0;target.stunned=4.5;target.stunDamageTaken=1;burst(target.x,target.y,'#ffffff',46);skillFx.push({type:'bossShieldPulse',x:target.x,y:target.y,life:1.1,max:1.1,radius:112,color:'#ffffff'});sfx('ultimate');notify('BREAK STUN · BOSS VULNERABLE');}}const bossBroken=target===blackHole&&target.isFinalBoss&&(target.bossPhase||1)===2&&(target.breakStun||0)>0;if((target.shieldHp||0)>0&&!bossBroken){const absorbed=Math.min(target.shieldHp,remaining);target.shieldHp-=absorbed;remaining-=absorbed;if(absorbed>0)floatDamage(target.x,target.y,absorbed,'#9f9cff',false,'SHIELD');}const actualHpDamage=Math.max(0,Math.min(Math.max(0,target.hp),remaining));recordCombatMetric('damageDealt',actualHpDamage+Math.max(0,dealt-remaining));if(String(tag).startsWith('COMPANION '))recordCombatMetric('companionDamageDealt',Math.max(0,actualHpDamage+Math.max(0,dealt-remaining)));target.hp-=remaining;
 if(!isCompanionDamage&&dealt>0)combatVisuals.hit(core?.id,target,crit);
 floatDamage(target.x,target.y,dealt,color||core?.color||'#eaf5ff',crit,tag);if(crit)burst(target.x,target.y,color||core?.color||'#fff',5);if(core?.id==='flash'&&player?.flashLinkTimer>0&&!String(tag).startsWith('LINK SHARE')){const group=target.flashLinkGroup||[];for(const linked of enemies){if(linked!==target&&linked.hp>0&&linked.flashLinkedUntil>0&&group.includes(linked.id??linked.flashLinkId)){const share=Math.min(linked.hp,dealt*.42);linked.hp-=share;floatDamage(linked.x,linked.y,share,'#ffe875',false,'LINK SHARE');addLightningArc(target,linked);}}}if(prismDetonation){const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));const detonationDamage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]);const spreadRange=82;const spreadTargets=enemies.filter(nearby=>nearby!==target&&nearby.hp>0&&dist(nearby,target)<=spreadRange);skillFx.push({type:'prismDetonation',x:target.x,y:target.y,life:.32,max:.32,radius:spreadRange,color:'#ff71cd',targets:spreadTargets.slice(0,6).map(nearby=>({x:nearby.x,y:nearby.y}))});ultFx.push({type:'shockwave',x:target.x,y:target.y,r:4,maxR:spreadRange,life:.3,max:.3,color:'#ff71cd'});if(target.hp>0)applyDamage(target,detonationDamage,'#ff71cd',false,'PRISMATIC DETONATION');for(const nearby of spreadTargets){for(const effectName of prismEffectNames){if(!(nearby.elementalEffects||{})[effectName])addElementalEffect(nearby,effectName);}burst(nearby.x,nearby.y,'#ff71cd',3);skillFx.push({type:'prismDetonationHit',x:nearby.x,y:nearby.y,life:.28,max:.28,color:'#ff71cd'});}burst(target.x,target.y,'#fff0ff',8);}return dealt}

function coreSkillCooldown(){return Math.max(5,(core?.id==='vengeance'?16:core?.id==='ember'?14:core?.id==='frost'?16:core?.id==='remielle'?13:core?.id==='elemental'?Math.max(7,16-(player?.elementalCooldownBonus||0)):core?.id==='nova'?13:11)-(player?.skillLevel||0)*1.5)*cooldownFactor()}

function useCoreSkill(){if(state==='paused'&&pausedFrom==='playing'&&player&&core){pendingCoreSkill=true;notify('E SKILL QUEUED · ACTIVATES ON RESUME');return;}if(state!=='playing'||!player||!core)return;if(core.id==='nature'){const droneCap=player.natureDroneCap||2;natureDrones=natureDrones.filter(d=>d.hp>0);if(natureDrones.length&&!natureDrones.some(d=>d.type==='support')){const promoted=natureDrones[0];promoted.type='support';promoted.maxHp=42;promoted.hp=Math.min(promoted.hp,42);}player.natureDrones=natureDrones;if(natureDrones.length>=droneCap){if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}player.natureDroneCharges--;player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;const eligible=natureDrones.filter(d=>d.hp>0);eligible.forEach(d=>{d.empowerTimer=12;});burst(player.x,player.y,'#baffc5',24);combatVisuals.cast(core.id,player);playCoreSound(core.id,'skill');notify('VERDANT RESONANCE · DRONE DAMAGE +25% · HEALING +25% · 12s');updateUI();return;}if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}}if(core.id!=='nature'&&(player.skillCooldown||0)>0){indicateUnavailable(hud.skillHud);return;}if(core.id==='remielle'&&(player.skillActive||0)>0){restorePhaseFlowStats();}const lv=player.skillLevel||0;if(core.id==='nature'){player.skillCooldown=0;player.natureDroneCooldown=0;}else player.skillCooldown=coreSkillCooldown();player.skillActive=core.id==='nature'?0:core.id==='ember'?5.5+lv*1.25:core.id==='frost'?12:core.id==='remielle'?6.5+lv*1.1+(player.phaseFlowBonus||0)+(player.phaseFlowDuration||0)*.8+(player.remielleSkillRelic||0)*.7:core.id==='elemental'?0:core.id==='flash'?8:core.id==='vengeance'?8:core.id==='nova'?10:0;player.skillRingTick=0;const skillEnergy=15;addEnergy(skillEnergy);notify(`E SKILL · +${skillEnergy} ULTIMATE ENERGY`);
 combatVisuals.cast(core.id,player);
 playCoreSound(core.id,'skill');
 if(core.id==='vengeance'){
  const bloodCost=Math.round(player.hp*.30);player.hp=Math.max(1,player.hp-bloodCost);player.bloodlettingTimer=12;player.skillActive=12;player.skillCooldown=16*cooldownFactor();
  const shieldRequested=Math.round(player.maxHp*.30*1.30);const shieldGain=grantVengeanceShield(shieldRequested);player.vengeanceShieldCap=player.vengeanceShieldHp;player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,12);
  burst(player.x,player.y,'#ff304f',28);burst(player.x,player.y,'#ff9baf',14);skillFx.push({type:'bloodletting',x:player.x,y:player.y,life:1,max:1,radius:player.r+48,color:'#ff304f'});notify(`CRIMSON SURGE · -${bloodCost} HP · +${shieldGain} PERMANENT SHIELD · AUTO ATTACK +${Math.round(25+50*(1-player.hp/player.maxHp))}% · 12s`);updateUI();
 }
 else if(core.id==='elemental'){
  player.elementalEmpowerTimer=10;burst(player.x,player.y,'#ffffff',26);
  for(let i=0;i<ELEMENTAL_CORE_ELEMENTS.length;i++){
   const prism=ELEMENTAL_CORE_ELEMENTS[i],angle=i*Math.PI*2/ELEMENTAL_CORE_ELEMENTS.length;
   burst(player.x+Math.cos(angle)*16,player.y+Math.sin(angle)*16,prism.color,10);
   skillFx.push({type:'prismConvergence',x:player.x,y:player.y,life:.62,max:.62,radius:38+i*10,color:prism.color,elementIndex:i});
  }
  notify('ELEMENTAL CONVERGENCE ACTIVE · 10s · ELEMENTAL ATTACKS EMPOWERED');
 }
 else if(core.id==='ember'){burst(player.x,player.y,'#ff9a36',24);notify(`RING OF FIRE · ${player.skillActive.toFixed(1)}s`);}
 else if(core.id==='frost'){player.skillActive=12+(player.frostSkillRelic||0)*.7;player.frostEmpowerTimer=player.skillActive;player.frostBaseFireRate=player.fireRate;player.fireRate*=1.65;skillFx.push({type:'crystalAscendancy',x:player.x,y:player.y,life:player.skillActive,max:player.skillActive,radius:player.r+34+lv*3,color:'#a8f4ff'});burst(player.x,player.y,'#e8fdff',24);notify(`CRYSTAL ASCENDANCY · +65% ATK SPEED · EMPOWERED CRYSTAL ARROWS · ${player.skillActive.toFixed(1)}s`);}
 else if(core.id==='nature'){const droneCap=player.natureDroneCap||2;player.natureDroneCharges--;player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;const haveSupport=natureDrones.some(d=>d.type==='support'&&d.hp>0);const type=haveSupport?'dps':'support';natureDrones.push({type,x:player.x+(type==='support'?-20:20),y:player.y-16,hp:type==='support'?42:34,maxHp:type==='support'?42:34,angle:rand(0,6.28),attackTimer:.25,healTimer:1,life:Infinity,boost:0});player.natureDrones=natureDrones;burst(player.x,player.y,'#70e58a',14);notify(type==='support'?'SUPPORT DRONE DEPLOYED':'DPS DRONE DEPLOYED');}else if(core.id==='flash'){const stunDuration=(2.8+lv*.45)*(1+(player.flashStunDurationBonus||0));const targets=enemies.filter(e=>e.hp>0).sort((a,b)=>dist(player,a)-dist(player,b)).slice(0,3);for(const e of targets){addLightningArc(player,e);e.stunned=Math.max(e.stunned||0,stunDuration);e.stunDamageTaken=1.25;applyDamage(e,player.damage*(.72+lv*.12),'#ffe875',true,'STATIC SHOCK');burst(e.x,e.y,'#fff8c2',12);skillFx.push({type:'flashStun',x:e.x,y:e.y,life:stunDuration,max:stunDuration,radius:e.r+10,color:'#ffe875'});}notify(`STATIC SHOCK · ${targets.length} ENEMIES STUNNED · +35% DAMAGE TAKEN`);}
 else if(core.id==='remielle'){player.phaseFlowTick=.12;player.inv=Math.max(player.inv,.25);player.phaseFlowBaseCrit=null;player.phaseFlowBaseRate=player.fireRate;player.phaseFlowBaseSpeed=null;player.phaseFlowCritBonus=0;player.fireRate*=1.25;player.skillShield=player.skillActive;player.skillShieldMax=Math.round(player.maxHp*.25);player.skillShieldHp=player.skillShieldMax;burst(player.x,player.y,'#ff9ed8',22);notify(`AURALIS · DAYBREAK WALTZ · ATK Speed +25% · FLY SPEED +25% · SHIELD ${player.skillShieldMax}`,2);}
 else if(core.id==='nova'){
 const x=player.x,y=player.y;
 const radius=(142+lv*10)*(1+(player.aetherWellRadiusBonus||0));
 const stasisBonus=Math.min(1.8,player.aetherStasisBonus||0),wellDurationBonus=Math.min(2.4,player.aetherWellDurationBonus||0);skillFx.push({type:'aetherStasis',x,y,originX:x,originY:y,vx:0,vy:0,life:10+stasisBonus+wellDurationBonus,max:10+stasisBonus+wellDurationBonus,radius,color:'#fff0a6',damage:player.damage*(.20+lv*.045),collapseDamage:player.damage*(1.15+lv*.20)*(player.aetherCollapseMult||1),tickTimer:.2,phase:'stasis',weaponEnhanced:false,stasisBonus,wellDurationBonus});
 burst(x,y,'#fff0a6',24);burst(x,y,'#08070a',12);
 notify('AETHER · EVENT HORIZON · 5s STASIS → 4s MOVING SINGULARITY → COLLAPSE',2);}
 updateUI();}

function updateCoreSkill(dt){if(!player||!core)return;clampVengeanceShields();player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-dt);player.frostEmergencyTimer=Math.max(0,(player.frostEmergencyTimer||0)-dt);if(player.frostEmergencyTimer<=0)player.frostEmergencyShield=0;player.frostEmpowerTimer=Math.max(0,(player.frostEmpowerTimer||0)-dt);if(player.skillCooldown>0)player.skillCooldown=Math.max(0,player.skillCooldown-dt);if(core.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)player.elementalEmpowerTimer=Math.max(0,player.elementalEmpowerTimer-dt);if(player.skillActive>0){player.skillActive=Math.max(0,player.skillActive-dt);if(player.skillActive===0&&core.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){player.maxHp+=player.bloodlettingMaxHpPenalty;player.bloodlettingMaxHpPenalty=0;player.bloodlettingTimer=0;player.hp=Math.min(player.hp,player.maxHp);burst(player.x,player.y,'#ff304f',12);notify('BLOODLETTING ENDED · Max HP RESTORED');updateUI();}if(player.skillActive===0&&player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined){restorePhaseFlowStats();updateUI();}if(player.skillActive===0&&core.id==='frost'&&player.frostBaseFireRate!==undefined){player.fireRate=player.frostBaseFireRate;delete player.frostBaseFireRate;updateUI();}if(core.id==='ember'){player.skillRingTick-=dt;if(player.skillRingTick<=0){player.skillRingTick=.48;const radius=emberRadius(player);for(const e of enemies){if(e.hp>0&&dist(player,e)<radius+e.r){applyDamage(e,player.damage*(.62+(player.skillLevel||0)*.20)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');e.burn=Math.max(e.burn||0,1.5);e.burnDps=Math.max(e.burnDps||0,(8+(player.skillLevel||0)*3+(player.emberSkillRelic||0)*4)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;}}if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,player.damage*(.42+(player.skillLevel||0)*.12)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');}}else if(core.id==='remielle'){player.phaseFlowTick=(player.phaseFlowTick||0)-dt;if(player.phaseFlowTick<=0){const baseInterval=Math.max(.20,.42-(player.skillLevel||0)*.035);const upgradedInterval=baseInterval*(1-(player.phaseFlowCadence||0)*.12);player.phaseFlowTick=upgradedInterval;const strikes=1+Math.min(3,player.phaseFlowExtraStrikes||0);for(let strike=0;strike<strikes;strike++)firePhaseFlowAttack(strikes>1?`PRISM FLIGHT ${strike+1}/${strikes}`:'PRISM FLIGHT');}}}if(core.id==='frost'&&(player.skillActive||0)>0){player.frostFieldTick=(player.frostFieldTick||0)-dt;if(player.frostFieldTick<=0){player.frostFieldTick=.45;const radius=92+(player.skillLevel||0)*10+(player.frostSkillRelic||0)*8;for(const e of enemies){if(e.hp>0&&dist(player,e)<radius+e.r){e.frostStacks=Math.min(4,(e.frostStacks||0)+1);e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);e.iced=true;burst(e.x,e.y,'#8cecff',3);}}skillFx.push({type:'frostPulse',x:player.x,y:player.y,life:.22,max:.22,radius,color:'#8cecff'});}}if(core.id==='flash'&&(player.skillActive||0)>0){player.flashLinkTimer=Math.max(0,(player.flashLinkTimer||0)-dt);for(const e of enemies){if(e.flashLinkedUntil>0)e.flashLinkedUntil=Math.max(0,e.flashLinkedUntil-dt)}if(player.flashLinkTimer<=0)player.flashLinkTargets=[];}if((player.flashFieldTimer||0)>0){player.flashFieldTimer=Math.max(0,player.flashFieldTimer-dt);player.flashFieldTick=(player.flashFieldTick||0)-dt;if(player.flashFieldTick<=0){player.flashFieldTick=.62/(player.flashQSpeed||1);const target=pick(enemies.filter(e=>e.hp>0));if(target){const strikeDmg=player.damage*(.72+(player.ultLevel||0)*.12)*(player.flashFieldPower||1);addLightningArc({x:target.x,y:0},{x:target.x,y:target.y});applyDamage(target,strikeDmg,'#ffe875',true,'THUNDERFIELD');burst(target.x,target.y,'#fff6a8',9);const nearby=enemies.filter(e=>e!==target&&e.hp>0&&dist(e,target)<155).sort((a,b)=>dist(a,target)-dist(b,target)).slice(0,2);for(const e of nearby){addLightningArc(target,e);applyDamage(e,strikeDmg*.48,'#ffe875',false,'THUNDERFIELD CHAIN');burst(e.x,e.y,'#fff6a8',5)}}}}if((player.frostStormTimer||0)>0){
 const frostUltRange=Math.max(W,H)*.8;
 player.frostStormTimer=Math.max(0,player.frostStormTimer-dt);
 player.frostIcicleAngle=(player.frostIcicleAngle||0)+dt*3.8;
 const orbit=[];
 for(let i=0;i<6;i++){
  const angle=player.frostIcicleAngle+i*Math.PI/3;
  const ix=player.x+Math.cos(angle)*82,iy=player.y+Math.sin(angle)*62;
  orbit.push({x:ix,y:iy});
  for(const e of enemies){
   if(e.hp>0&&dist({x:ix,y:iy},e)<=(e.r||8)+15){
    e.frostQMarked=true;e.frozen=Math.max(e.frozen||0,8);e.slow=Math.max(e.slow||0,8);e.iced=true;
   }
  }
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist({x:ix,y:iy},blackHole)<=(blackHole.r||20)+15){
   blackHole.frostQMarked=true;blackHole.frozen=Math.max(blackHole.frozen||0,8);
  }
 }
 skillFx.push({type:'frostIcicleOrbit',x:player.x,y:player.y,angle:player.frostIcicleAngle,life:.06,max:.06,radius:82});
 if(player.frostStormTimer<=0){
  const finisher=player.damage*(2.2+(player.ultLevel||0)*.35)*(player.frostStormPower||1);
  let hitCount=0;
  for(const e of enemies){
   if(e.hp<=0)continue;
   const frozen=(e.frozen||0)>0||!!e.frostQMarked;
   applyDamage(e,finisher*(frozen?1.5:1),'#dffbff',false,'GLACIAL CATASTROPHE');
   e.frostQMarked=false;e.frostStacks=0;e.frozen=Math.max(e.frozen||0,2.5+(player.ultLevel||0)*.25);e.slow=Math.max(e.slow||0,e.frozen);e.iced=true;
   skillFx.push({type:'glacialDetonation',x:e.x,y:e.y,life:.7,max:.7,radius:90});burst(e.x,e.y,'#e8fdff',24);hitCount++;
  }
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0){
   const frozen=(blackHole.frozen||0)>0||!!blackHole.frostQMarked;
   applyDamage(blackHole,finisher*(frozen?1.5:1),'#e8fdff',false,'GLACIAL CATASTROPHE');
   blackHole.frostQMarked=false;burst(blackHole.x,blackHole.y,'#e8fdff',32);
  }
  skillFx.push({type:'snowstorm',x:player.x,y:player.y,life:.9,max:.9,radius:frostUltRange,color:'#8cecff'});
  burst(player.x,player.y,'#e8fdff',64);
  notify(`GLACIAL CATASTROPHE · GLOBAL BURST · ${hitCount} ENEMIES HIT`);
 }
} if(player.skillShield>0){player.skillShield=Math.max(0,player.skillShield-dt);if(player.skillShield===0){player.skillShieldHp=0;player.skillShieldMax=0;}if(core.id==='frost'||core.id==='remielle')updateUI();}for(const fx of skillFx){
 const previousLife=fx.life;fx.life-=dt;
 if(fx.type==='frostField'){fx.x=player.x;fx.y=player.y;}
 if(fx.type==='aetherStasis'&&state==='playing'){
  const elapsed=fx.max-fx.life,stasisDuration=5+(fx.stasisBonus||0),remain=Math.max(0,stasisDuration-elapsed);
  if(elapsed<stasisDuration){
   // During stasis the field is anchored to the moving Aether core, not the cast location.
   fx.x=player.x;fx.y=player.y;fx.phase='stasis';fx.tickTimer=(fx.tickTimer||0)-dt;
   for(const e of enemies){if(e.hp<=0||dist(e,fx)>fx.radius+(e.r||0))continue;e.stunned=Math.max(e.stunned||0,Math.min(remain,dt*1.5));e.stunDamageTaken=1;if(fx.tickTimer<=0)applyDamage(e,fx.damage,'#fff0a6',false,'AETHER EVENT HORIZON STASIS');if(player.aetherSlowFieldRank>0){e.slow=Math.max(e.slow||0,1.2);e.aetherFieldSlowTimer=Math.max(e.aetherFieldSlowTimer||0,1.2);}if(player.aetherSlowFieldRank>0){e.slow=Math.max(e.slow||0,1.2);e.aetherFieldSlowTimer=Math.max(e.aetherFieldSlowTimer||0,1.2);}}
   if(fx.tickTimer<=0)fx.tickTimer=.32;
  fx.soundPulseTimer=(fx.soundPulseTimer||0)-dt;if(fx.soundPulseTimer<=0){sfx('aether_black_sun_pulse');fx.soundPulseTimer=.92;}
  }else if(elapsed<stasisDuration+4+(fx.wellDurationBonus||0)){
   if(fx.phase!=='moving'){
    fx.phase='moving';fx.x=player.x;fx.y=player.y;
    // Prefer the singularity, then a boss. Otherwise aim at the densest enemy cluster.
    let aimTarget=blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:null;
    if(!aimTarget)aimTarget=enemies.filter(e=>e.hp>0&&(e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden')).sort((a,b)=>dist(player,a)-dist(player,b))[0]||null;
    let aimX=0,aimY=0;
    if(aimTarget){aimX=aimTarget.x-fx.x;aimY=aimTarget.y-fx.y;}
    else{
     const alive=enemies.filter(e=>e.hp>0);
     let best=null,bestCount=0;
     for(const candidate of alive){const group=alive.filter(e=>dist(candidate,e)<=145);if(group.length>bestCount){best=group;bestCount=group.length;}}
     if(best&&best.length){aimX=best.reduce((sum,e)=>sum+e.x,0)/best.length-fx.x;aimY=best.reduce((sum,e)=>sum+e.y,0)/best.length-fx.y;}
     else{const randomAngle=Math.random()*Math.PI*2;aimX=Math.cos(randomAngle);aimY=Math.sin(randomAngle);}
    }
    const aimLength=Math.hypot(aimX,aimY)||1;fx.vx=aimX/aimLength;fx.vy=aimY/aimLength;
    burst(fx.x,fx.y,'#fff7cf',14);
   }
   fx.x=Math.max(32,Math.min(W-32,fx.x+fx.vx*185*dt));fx.y=Math.max(32,Math.min(H-32,fx.y+fx.vy*185*dt));
   fx.tickTimer=(fx.tickTimer||0)-dt;
   for(const e of enemies){if(e.hp<=0)continue;const dx=fx.x-e.x,dy=fx.y-e.y,d=Math.hypot(dx,dy)||1;if(d>=fx.radius)continue;const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',pull=(boss?64:285*(1+(player.aetherPullStrengthBonus||0)))*(1-d/fx.radius)*dt;e.x+=dx/d*pull;e.y+=dy/d*pull;if(fx.tickTimer<=0)applyDamage(e,fx.damage*(boss?.65:1),'#fff0a6',false,'AETHER EVENT HORIZON GRAVITY');if(player.aetherSlowFieldRank>0&&!boss){e.slow=Math.max(e.slow||0,1.2);e.aetherFieldSlowTimer=Math.max(e.aetherFieldSlowTimer||0,1.2);}if(player.aetherSlowFieldRank>0&&!boss){e.slow=Math.max(e.slow||0,1.2);e.aetherFieldSlowTimer=Math.max(e.aetherFieldSlowTimer||0,1.2);}}
   if(fx.tickTimer<=0)fx.tickTimer=.32;
  }else if(fx.phase!=='collapse'){
   fx.phase='collapse';burst(fx.x,fx.y,'#fff7cf',20);burst(fx.x,fx.y,'#050509',12);skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.72,max:.72,radius:fx.radius,color:'#fff0a6'});
   for(const e of enemies){if(e.hp<=0)continue;const d=dist(e,fx);if(d<fx.radius*1.12){const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';applyDamage(e,fx.collapseDamage*(boss?2:1)*(1-d/(fx.radius*1.12)*.35),'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');}}
   if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,fx)<fx.radius+blackHole.r)applyDamage(blackHole,fx.collapseDamage*2,'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');
  }
 }
 if(fx.type==='aetherBlackSun'&&state==='playing'){
  fx.x=player.x;fx.y=player.y;
  // Black Sun grants continuous invulnerability for the entire transformation.
  player.inv=Math.max(player.inv,dt+.05);
  fx.tickTimer=(fx.tickTimer||0)-dt;
  for(const e of enemies){if(e.hp<=0)continue;const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;const blackSunRadius=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0));if(d2>=blackSunRadius*blackSunRadius)continue;const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';const pull=(boss?72:430*(1+(player.aetherPullStrengthBonus||0)))*(1-d/blackSunRadius)*dt;e.x+=dx/d*pull;e.y+=dy/d*pull;if(d<=Math.max(32,player.r+18))fx.capturedEnemies.add(e.id??e);if(fx.tickTimer<=0)applyDamage(e,fx.damage*(boss?.55:1),'#fff0a6',false,'BLACK SUN GRAVITY');if(player.aetherSlowFieldRank>0&&!boss){e.slow=Math.max(e.slow||0,1.2);e.aetherFieldSlowTimer=Math.max(e.aetherFieldSlowTimer||0,1.2);}}
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0)&&fx.tickTimer<=0)applyDamage(blackHole,fx.damage*.55,'#fff0a6',false,'BLACK SUN GRAVITY');
  if(fx.tickTimer<=0)fx.tickTimer=.32;
  if(previousLife>0&&fx.life<=0){
   const capturedCount=Math.min(20,fx.capturedEnemies.size),collapseMultiplier=Math.min(2.5,1+capturedCount*.075+Math.min(.60,capturedCount*(player.aetherCollapsePerCaptureBonus||0)));
   sfx('aether_black_sun_collapse');burst(fx.x,fx.y,'#fff7cf',64);burst(fx.x,fx.y,'#fff0a6',48);burst(fx.x,fx.y,'#08070a',34);burst(fx.x,fx.y,'#ffffff',28);
   skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:fx.radius,color:'#fff7cf',ultimate:true});skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:fx.radius,color:'#fff0a6'});
   for(const e of enemies){if(e.hp<=0||dist(e,fx)>fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))*1.08)continue;const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';const bossMultiplier=boss?2*(1+(player.aetherBossCollapseBonus||0)):1;applyDamage(e,Math.min(player.damage*12,fx.collapseDamage*collapseMultiplier*bossMultiplier),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');}
   if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*16,fx.collapseDamage*collapseMultiplier*2*(1+(player.aetherBossCollapseBonus||0))),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');
   if((player.aetherAftershockRank||0)>0){const secondaryRatio=.35*Math.min(1,player.aetherAftershockRank);for(const e of enemies){if(e.hp<=0)continue;const d=dist(e,fx);if(d>fx.radius*1.25||d<fx.radius*.42)continue;const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';applyDamage(e,Math.min(player.damage*4,fx.collapseDamage*collapseMultiplier*secondaryRatio*(boss?1.5:1)),'#fff0a6',false,'AETHER BLACK SUN AFTERSHOCK');}skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.85,max:.85,radius:fx.radius*1.25,color:'#fff0a6'});}notify('BLACK SUN COLLAPSE · '+capturedCount+' ENEMIES CONSUMED · '+Math.round((collapseMultiplier-1)*100)+'% BONUS DAMAGE',2);
  }
 }
 if((fx.type==='aetherWell'||fx.type==='aetherUltWell')&&state==='playing'){
  const isUlt=fx.type==='aetherUltWell',isWeapon=!!fx.weaponEnhanced,r=fx.radius||112,r2=r*r;fx.tickTimer=(fx.tickTimer||0)-dt;
  for(const e of enemies){if(e.hp<=0)continue;const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;if(d2>=r2)continue;const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',falloff=1-d/r,pull=(boss?(isUlt?92:isWeapon?68:60):(isUlt?420:isWeapon?360:280))*falloff*dt;e.x+=dx/d*pull;e.y+=dy/d*pull;if(fx.tickTimer<=0)applyDamage(e,fx.damage*(boss?.55:1)*(player.aetherOrbitalResonance?1.15:1),'#fff0a6',false,isUlt?'BLACK SUN GRAVITY':isWeapon?'EVENTIDE ARRAY GRAVITY':'AETHER GRAVITY');}
  if(fx.tickTimer<=0)fx.tickTimer=.32;
  if(previousLife>0&&fx.life<=0){const trapped=enemies.filter(e=>e.hp>0&&dist(e,fx)<r*1.15).length,crowdMultiplier=isUlt?1+Math.min(6,Math.max(0,trapped-1))*.12:1;burst(fx.x,fx.y,'#fff7cf',isUlt?64:30);burst(fx.x,fx.y,'#fff0a6',isUlt?48:18);burst(fx.x,fx.y,'#08070a',isUlt?34:12);burst(fx.x,fx.y,'#ffffff',isUlt?28:8);if(isUlt){skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:r,color:'#fff7cf',ultimate:true});skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:r,color:'#fff0a6'});}for(const e of enemies){if(e.hp<=0)continue;const d=dist(e,fx);if(d<r*1.15){const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';applyDamage(e,fx.collapseDamage*crowdMultiplier*(boss?.65:1)*(1-d/(r*1.15)*.35),'#fff7cf',true,isUlt?'AETHER BLACK SUN COLLAPSE':'AETHER SINGULARITY COLLAPSE');}}if(!isUlt)skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.42,max:.42,radius:r,color:'#fff0a6',weaponEnhanced:isWeapon});}
 }
}
compactEffectsByLife(skillFx);
 for(const m of skillMissiles){m.life-=dt;let target=m.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:(m.targetRef&&m.targetRef.hp>0?m.targetRef:(m.targetId!=null?enemies.find(e=>e.hp>0&&e.id===m.targetId):null));if(!target&&!m.targetCore){let nearest=null,nearestDistance=Infinity;for(const e of enemies){if(e.hp<=0)continue;const d=dist(m,e);if(d<nearestDistance){nearestDistance=d;nearest=e;}}target=nearest;if(target){m.targetId=target.id??null;m.targetRef=target;}}if(!target&&blackHole&&!blackHole.inactive&&blackHole.hp>0)target=blackHole;if(target){const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy)||1,turn=Math.min(1,dt*6.5);const tx=dx/d*m.speed,ty=dy/d*m.speed;m.vx+=(tx-m.vx)*turn;m.vy+=(ty-m.vy)*turn;m.x+=m.vx*dt;m.y+=m.vy*dt;if(d<target.r+m.r+5){const crit=!m.voidWeaponSeed&&!m.lightFeather&&Math.random()<(m.critChance??0.25);const missileDamage=m.damage*(crit?Math.max(1.8,player.critDamage||1.8):1);applyDamage(target,missileDamage,m.color||'#ffb84d',false,crit?(m.elementalMissile?'ELEMENTAL NOVA CRIT':m.lightFeather?'DAWN FEATHER CRIT':'HOMING CRIT'):(m.elementalMissile?'ELEMENTAL NOVA':m.lightFeather?'DAWN FEATHER':m.voidWeaponSeed?'PREDATORY BLOOM':'HOMING'));burst(m.x,m.y,crit?'#fff0a8':(m.color||'#ffb84d'),crit?12:7);if(m.voidWeaponSeed&&m.voidWeaponSeedSplash){for(const nearby of enemies){if(nearby!==target&&nearby.hp>0&&dist(nearby,target)<=76){applyDamage(nearby,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');burst(nearby.x,nearby.y,'#aaffb2',5);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&target!==blackHole&&dist(blackHole,target)<=76)applyDamage(blackHole,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');}if(m.lightFeather&&(m.extraPierce||0)>0){m.hitTargets=m.hitTargets||[];m.hitTargets.push(target===blackHole?'core':(target.id??target));let next=null,nextDistance=220;for(const e of enemies){if(e.hp<=0||m.hitTargets.includes(e.id)||e===target)continue;const d=dist(e,m);if(d<nextDistance){nextDistance=d;next=e;}}if(next){m.targetRef=next;m.targetId=next.id??null;m.targetCore=next===blackHole;m.x=target.x;m.y=target.y;m.life=Math.max(m.life,.1);m.extraPierce--;continue;}}m.life=0;}}else{m.x+=m.vx*dt;m.y+=m.vy*dt;}}
 skillMissiles=skillMissiles.filter(m=>m.life>0&&m.x>-20&&m.x<W+20&&m.y>-20&&m.y<H+20);if(core.id==='frost'||core.id==='remielle')updateUI();}

let ultimateCinematic=null,ultimateCosmicRaf=0;
function startUltimateCosmicParticles(overlay,accent){
 let canvas=overlay.querySelector('canvas');
 if(!canvas){canvas=document.createElement('canvas');Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%'});overlay.appendChild(canvas);}
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const size=canvasSize(innerWidth,innerHeight,1);
 if(canvas.width!==size.width||canvas.height!==size.height){
  canvas.width=size.width;
  canvas.height=size.height;
 }
 ctx.setTransform(size.width/innerWidth,0,0,size.height/innerHeight,0,0);
 const w=()=>innerWidth,h=()=>innerHeight,cx=()=>w()/2,cy=()=>h()/2;
 const particles=Array.from({length:155},()=>({x:Math.random()*w(),y:Math.random()*h(),vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,size:.35+Math.random()*1.35,tw:Math.random()*Math.PI*2,alpha:.25+Math.random()*.65,streak:Math.random()<.14}));
 const nebula=Array.from({length:7},()=>({x:Math.random()*w(),y:Math.random()*h(),r:45+Math.random()*120,a:.018+Math.random()*.035,phase:Math.random()*6.28}));
 let start=performance.now(),last=start;
 const frame=now=>{
  if(!ultimateCinematic||!overlay.isConnected){ultimateCosmicRaf=0;return;}
  const elapsed=now-start,dt=Math.min(2,(now-last)/16.67);last=now;
  ctx.clearRect(0,0,w(),h());
  // Narrow, restrained edge bloom; most of the frame stays dark and readable.
  const edge=ctx.createRadialGradient(cx(),cy(),Math.min(w(),h())*.34,cx(),cy(),Math.max(w(),h())*.78);
  edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(.72,accent+'08');edge.addColorStop(1,accent+'20');
  ctx.fillStyle=edge;ctx.fillRect(0,0,w(),h());
  // Faint nebula clouds, blurred and slow-moving rather than a solid colored wash.
  for(const n of nebula){
   n.phase+=.002*dt;
   const g=ctx.createRadialGradient(n.x+Math.sin(n.phase)*10,n.y+Math.cos(n.phase)*8,0,n.x,n.y,n.r);
   g.addColorStop(0,accent+'0a');g.addColorStop(1,accent+'00');
   ctx.fillStyle=g;ctx.fillRect(n.x-n.r,n.y-n.r,n.r*2,n.r*2);
  }
  for(const p of particles){
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.x<0)p.x=w();if(p.x>w())p.x=0;if(p.y<0)p.y=h();if(p.y>h())p.y=0;
   const twinkle=.45+.55*(.5+.5*Math.sin(elapsed*.004+p.tw));
   ctx.globalAlpha=p.alpha*twinkle;
   if(p.streak){
    ctx.strokeStyle=accent;ctx.lineWidth=.45;
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*26,p.y-p.vy*26);ctx.stroke();
   }
   // White-hot stars with only a subtle accent tint.
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
   if(p.size>1.25&&twinkle>.82){
    ctx.globalAlpha*=.45;ctx.strokeStyle=accent;ctx.lineWidth=.45;
    ctx.beginPath();ctx.moveTo(p.x-p.size*2.4,p.y);ctx.lineTo(p.x+p.size*2.4,p.y);ctx.moveTo(p.x,p.y-p.size*2.4);ctx.lineTo(p.x,p.y+p.size*2.4);ctx.stroke();
   }
  }
  // Sparse, hairline orbital traces instead of large graphic ellipses.
  ctx.globalAlpha=.09;ctx.strokeStyle=accent;ctx.lineWidth=.65;
  ctx.beginPath();ctx.ellipse(cx(),cy(),w()*.2,h()*.145,-.16+Math.sin(elapsed*.0003)*.025,.15,Math.PI*1.55);ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx(),cy(),w()*.27,h()*.19,.24+Math.sin(elapsed*.00025)*.02,3.4,Math.PI*2.02);ctx.stroke();
  ctx.globalAlpha=1;
  if(elapsed<1900)ultimateCosmicRaf=requestAnimationFrame(frame);else{ctx.clearRect(0,0,w(),h());ultimateCosmicRaf=0;}
 };
 if(ultimateCosmicRaf)cancelAnimationFrame(ultimateCosmicRaf);
 ultimateCosmicRaf=requestAnimationFrame(frame);
}
function castUltimate(){
 if(state!=='playing'||!player||!core)return;
 if(energy<100){indicateUnavailable(hud.ultimateHud);return;}
 if(ultimateCinematic)return;
 const accent=core.color||'#72f6ff';
 ultimateCinematic={timer:1.7,duration:1.7,color:accent};
 if(reducedMotion.matches)return;
 let overlay=$('ultimateCinematicOverlay');
 if(!overlay){
  overlay=document.createElement('div');overlay.id='ultimateCinematicOverlay';
  Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'9999',pointerEvents:'none',opacity:'0',overflow:'hidden',transition:'opacity 1.7s ease',boxShadow:'inset 0 0 0 0 '+accent});
  document.body.appendChild(overlay);
 }
 overlay.style.background='radial-gradient(ellipse at center, '+accent+'12 0%, transparent 58%)';
 overlay.style.boxShadow='inset 0 0 48px 8px '+accent+'88, inset 0 0 92px 18px '+accent+'22';
 overlay.style.opacity='1';
 startUltimateCosmicParticles(overlay,accent);
}
function endUltimateCinematic(){
 const overlay=$('ultimateCinematicOverlay');
 if(overlay){overlay.style.opacity='0';overlay.style.boxShadow='inset 0 0 0 0 transparent';overlay.style.background='';const particleCanvas=overlay.querySelector('canvas');if(particleCanvas){const pctx=particleCanvas.getContext('2d');pctx&&pctx.clearRect(0,0,particleCanvas.width,particleCanvas.height);}}
 if(ultimateCosmicRaf){cancelAnimationFrame(ultimateCosmicRaf);ultimateCosmicRaf=0;}
 ultimateCinematic=null;
}
function resolveUltimateCast(){
 if(state!=='playing'||!player||!core)return;
 const minimum=100;
 if(energy<minimum){indicateUnavailable(hud.ultimateHud);return;}
 playCoreSound(core.id,'ultimate');const spent=energy;energy=Math.min(100,(player.afterglowCapacitor||0)*8);const lv=ultLevel,energyPower=(.65+spent/100)*(1+lv*.18),center={x:player.x,y:player.y},ultRange=Math.min(520,Math.max(340,Math.min(W,H)*.55));const inUltRange=target=>!!target&&dist(center,target)<=ultRange+(target.r||0);ultCastFlash=reducedMotion.matches?0:.55;
 combatVisuals.cast(core.id,player,true,ultRange);
 const fxColor=core.id==='ember'?'#ff9c65':core.id==='frost'?'#8cecff':core.id==='remielle'?'#ff9ed8':'#c18aff';
 if(core.id==='ember'){
   const dmg=(55+lv*22)*energyPower*(1+lv*.18);burst(player.x,player.y,'#ff6a2a',35);burst(player.x,player.y,'#d72638',26);
   for(let i=0;i<enemies.length;i++){const e=enemies[i];if(e.hp<=0||!inUltRange(e))continue;applyDamage(e,dmg, '#ff9c65',true,'SOLAR');e.burn=Math.max(e.burn||0,3.1+lv*.35);e.burnDps=Math.max(e.burnDps||0,(12+lv*3)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;e.burnPending=0;burst(e.x,e.y,'#ff9a36',10)}
   if(blackHole&&inUltRange(blackHole)){applyDamage(blackHole,dmg*.8,'#ff9c65',true,'FLARE');burst(blackHole.x,blackHole.y,'#ff9a36',22)}
   notify(`SOLAR FLARE · ${spent} ENERGY CONSUMED`);
 }else if(core.id==='frost'){
   const tickDmg=player.damage*(.34+lv*.08)*energyPower;player.frostStormTimer=8;player.frostStormTick=0;player.frostQMarkedIds=[];player.frostIcicleTick=0;player.frostIcicleAngle=0;player.frostStormPower=energyPower;player.ultLevel=lv;player.inv=Math.max(player.inv,.45);burst(player.x,player.y,'#8cecff',42);burst(player.x,player.y,'#e8fdff',24);skillFx.push({type:'snowstorm',x:player.x,y:player.y,life:8,max:8,radius:ultRange,color:'#8cecff'});
   // A separate immediate instance makes the singular core/boss feel the storm's heavier impact.
   if(blackHole&&!blackHole.inactive&&blackHole.hp>0)applyDamage(blackHole,tickDmg,'#dffbff',true,'SNOWSTORM IMPACT');
   notify(`SNOWSTORM · 8s DAMAGE OVER TIME · THEN GLOBAL FREEZE · ${spent} ENERGY CONSUMED`);
 }else if(core.id==='remielle'){
   const flares=player.voidflares||0;const lightCrystalCount=Math.min(4,featherTraps.filter(f=>!f.hit&&f.life>0).length);
   // Q is now a lighter burst followed by a five-second, Void Burst-scaled damage-over-time debuff.
   const dmg=player.damage*(.92+lv*.24)*energyPower*(1+lv*.08)*(1+lightCrystalCount*.12);
   const flareDps=player.damage*(.22+lv*.04)*flares*energyPower*(1+lightCrystalCount*.12);
   player.voidflares=0;burst(player.x,player.y,'#ff9ed8',30);burst(player.x,player.y,'#fff0fa',16);ultFx.push({x:player.x,y:player.y,r:125+lv*12,life:.45,max:.45,color:'#ff9ed8'});const ultimateCrystalCount=5,candidates=[...enemies.filter(e=>e.hp>0&&inUltRange(e)),...(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole)?[blackHole]:[])].sort((a,b)=>dist(player,a)-dist(player,b));for(let i=0;i<ultimateCrystalCount;i++){const target=candidates.length?candidates[i%candidates.length]:null,angle=(Math.PI*2*i/ultimateCrystalCount)+rand(-.12,.12),spread=target?30:0,angleFallback=rand(0,Math.PI*2),fallbackX=Math.max(28,Math.min(W-28,player.x+Math.cos(angleFallback)*rand(90,230))),fallbackY=Math.max(28,Math.min(H-28,player.y+Math.sin(angleFallback)*rand(70,180))),shardX=target?Math.max(28,Math.min(W-28,target.x+Math.cos(angle)*spread)):fallbackX,shardY=target?Math.max(28,Math.min(H-28,target.y+Math.sin(angle)*spread)):fallbackY;featherTraps.push({x:player.x,y:player.y,originX:player.x,originY:player.y,destinationX:shardX,destinationY:shardY,launchElapsed:0,launchDuration:.38,age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromUltimate:true,crystalZone:true,zoneAge:0,zoneTick:.5,zoneRadius:58,targetedOnCast:!!target});}
   for(const e of enemies){if(e.hp<=0||!inUltRange(e))continue;applyDamage(e,dmg,'#ff9ed8',true,'RADIANT FINALE');e.voidflareDotTimer=8;e.voidflareDotDps=flareDps;e.voidflareDotTick=0; e.lumineStacks=0;e.lumineTimer=0;burst(e.x,e.y,'#ffd8f0',8);skillFx.push({type:'lightLance',x:player.x,y:player.y,tx:e.x,ty:e.y,life:.18,max:.18,radius:e.r+8,color:'#ff9ed8'});}
   if(blackHole&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,dmg*1.05,'#ffb5e2',true,'RADIANT FINALE');blackHole.voidflareDotTimer=8;blackHole.voidflareDotDps=flareDps;blackHole.voidflareDotTick=0;}notify(`AURALIS · RADIANT FINALE · ${flares} VOID BURST · 8s DOT · +50% LUMOX DAMAGE`,2);
 }else if(core.id==='nature'){
   const dmg=player.damage*(.72+lv*.16)*energyPower*(1+lv*.10);
   const bindBonus=1.65;
   burst(player.x,player.y,'#70e58a',44);burst(player.x,player.y,'#c8ffd1',22);
   ultFx.push({x:player.x,y:player.y,r:ultRange,life:.65,max:.65,color:'#70e58a'});
   for(const e of enemies){if(e.hp<=0||!inUltRange(e))continue;const bound=(e.rooted||0)>0||(e.vineBound||0)>0||(e.natureBind||0)>0;const dealt=dmg*(bound?bindBonus:1);applyDamage(e,dealt,'#70e58a',true,bound?'VERDANT OVERDRIVE · ROOTED':'VERDANT OVERDRIVE');e.natureOverdriveBind=Math.max(e.natureOverdriveBind||0,2);burst(e.x,e.y,'#70e58a',bound?13:8);skillFx.push({type:'natureHeal',x:e.x,y:e.y,life:.42,max:.42,radius:e.r+14,color:'#70e58a'});}
   if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole))applyDamage(blackHole,dmg,'#70e58a',true,'VERDANT OVERDRIVE');
   if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}player.natureOverdrive=12+(player.natureOverdriveBonus||0);player.natureUltBuffTimer=12;player.natureUltDamageMult=1.30;player.natureUltRateMult=1.25;player.natureUltHealMult=1.75;player.damage*=player.natureUltDamageMult;player.fireRate*=player.natureUltRateMult;
   notify(`VERDANT OVERDRIVE · GLOBAL DAMAGE ·  +30% ATK · +25% ATK Speed · +75% HEALING · 12s`);
 }else if(core.id==='vengeance'){
   const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));const shieldRequested=Math.round(player.maxHp*(.50+.50*missing)*1.30);const shieldGain=grantVengeanceShield(shieldRequested);player.vengeanceShieldCap=player.vengeanceShieldHp;player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,14);player.vengeanceUltTimer=14;player.vengeanceShieldRegenTimer=1;burst(player.x,player.y,'#ff304f',34);burst(player.x,player.y,'#ffb3c0',18);skillFx.push({type:'vengeanceRampage',x:player.x,y:player.y,life:14,max:14,radius:player.r+36,color:'#ff304f'});notify(`SANGUINE RAMPAGE · +${shieldGain} PERMANENT SHIELD ·  +6.5% MAX HP SHIELD / SECOND · 14s`);updateUI();
 }else if(core.id==='flash'){player.flashFieldTimer=10;player.flashFieldTick=0;player.flashFieldPower=energyPower;player.inv=Math.max(player.inv,.35);burst(player.x,player.y,'#fff6a8',34);notify(`THUNDERFIELD · PERIODIC LIGHTNING STRIKES · 10s · ${spent} ENERGY CONSUMED`);
 }else if(core.id==='elemental'){
   // Every cast deals the direct elemental burst. Mini-cores are limited by mastery rank.
   const summonCap=getElementalSummonCount(lv),allowedSummonCoreIds=['ember','frost','nature','flash','nova'],available=cores.filter(c=>allowedSummonCoreIds.includes(c.id));
   const burstDamage=(48+lv*18)*energyPower*(1+lv*.15);skillFx.push({type:'prismCataclysm',x:player.x,y:player.y,life:.78,max:.78,radius:Math.min(ultRange+90,220+lv*24+spent*.25),color:'#ff71cd'});
   let hitCount=0;
   for(const target of enemies){if(target.hp<=0||!inUltRange(target))continue;applyDamage(target,burstDamage,'#ff71cd',true,'PRISMATIC CATACLYSM');hitCount++;burst(target.x,target.y,pick(ELEMENTAL_CORE_ELEMENTS).color,8);}
   if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,burstDamage,'#ff71cd',true,'PRISMATIC CATACLYSM');hitCount++;}
   const activeSummons=elementalSummons.filter(s=>s.lifeTimer>0);
   const activeCount=activeSummons.length;
   // Recasting Q refreshes every already-active mini-core instead of wasting the summon portion of the ultimate.
   // The refreshed duration and fire-rate buff remain tied to the current ultimate's summon cap.
   for(const summon of activeSummons){summon.lifeTimer=12;summon.buffTimer=12;summon.attackTimer=Math.min(summon.attackTimer||0,.1);}
   const summonCount=Math.max(0,summonCap-activeCount);
   const rankFiveDamageMult=lv>=5?1.5:1;
   // Shuffle the available core types for each Q, then exclude types already active.
   const activeCoreIds=new Set(elementalSummons.filter(s=>s.lifeTimer>0).map(s=>s.coreId));
   const pool=available.filter(c=>!activeCoreIds.has(c.id));
   for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
   const chosen=pool.slice(0,summonCount);
   for(let i=0;i<chosen.length;i++){
    const summonCore=chosen[i],slot=activeCount+i,angle=slot*Math.PI*2/Math.max(1,summonCap);
    elementalSummons.push({coreId:summonCore.id,name:summonCore.name||summonCore.title||summonCore.id,color:summonCore.color||'#72f6ff',x:player.x+Math.cos(angle)*34,y:player.y+Math.sin(angle)*34,r:6,angle,attackTimer:.1,fireRateMult:1.65,buffTimer:12,lifeTimer:12,damageMult:rankFiveDamageMult,slot});
    burst(player.x+Math.cos(angle)*34,player.y+Math.sin(angle)*34,summonCore.color||'#72f6ff',12);
   }
   if(lv>=5)for(const summon of elementalSummons)summon.damageMult=Math.max(summon.damageMult||1,1.5);
   const summonMessage=summonCount?('+'+summonCount+' MINI-CORE'+(summonCount===1?'':'S')):'MINI-CORE LIMIT REACHED';
   notify('PRISMATIC CATACLYSM · '+hitCount+' TARGETS HIT · '+summonMessage+' · '+(activeCount+summonCount)+'/'+summonCap+' ACTIVE · '+(lv>=5?'+50% MINI-CORE DAMAGE · ':'')+'+65% ATK Speed · 12s');
 }else if(core.id==='nova'){
   const duration=10+Math.min(1.2,player.aetherBlackSunDurationBonus||0);
   const radius=Math.min(Math.max(W,H)*.72,Math.max(360,Math.min(W,H)*.62))*(1+(player.aetherWellRadiusBonus||0));
   const rawCollapseDamage=player.damage*(2.8+lv*.55)*energyPower*(1+lv*.12)*(player.aetherCollapseMult||1);const collapseDamage=Math.min(player.damage*8,rawCollapseDamage);
   // Detonate lingering Aether singularities and Eventide Array wells before Black Sun begins.
   // Clear any queued Eventide proc and remove ring visuals already in flight.
   player.voidWeaponChargedAttack=false;player.voidWeaponChargedTarget=null;
   const lingeringWells=skillFx.filter(f=>f.type==='aetherWell'||f.type==='aetherUltWell'||(f.type==='aetherStasis'&&f.phase==='moving'));
   for(const well of lingeringWells){
    const wellRadius=well.radius||112,wellDamage=well.collapseDamage||player.damage*1.5;
    burst(well.x,well.y,'#fff7cf',22);burst(well.x,well.y,'#050509',12);
    skillFx.push({type:'aetherCollapse',x:well.x,y:well.y,life:.55,max:.55,radius:wellRadius,color:'#fff0a6'});
    for(const enemy of enemies){if(enemy.hp<=0||dist(enemy,well)>wellRadius*1.12)continue;const boss=enemy.isMiniBoss||enemy.isFinalBoss||enemy.role==='boss'||enemy.role==='miniboss'||enemy.role==='warden';applyDamage(enemy,Math.min(player.damage*4,wellDamage)*(boss?1.5:1),'#fff7cf',true,'AETHER SINGULARITY DETONATION');}
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,well)<=wellRadius+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*6,wellDamage*1.5),'#fff7cf',true,'AETHER SINGULARITY DETONATION');
   }
   skillFx=skillFx.filter(f=>!lingeringWells.includes(f)&&f.type!=='aetherRingPulse');
   skillFx.push({type:'aetherBlackSun',x:player.x,y:player.y,life:duration,max:duration,radius,color:'#fff0a6',damage:player.damage*(.17+lv*.035)*energyPower*(1+Math.min(.24,player.aetherBlackSunDamageBonus||0)),collapseDamage,tickTimer:.2,capturedEnemies:new Set(),isUltimate:true});
   sfx('aether_black_sun_start');burst(player.x,player.y,'#fff0a6',38);burst(player.x,player.y,'#050509',28);burst(player.x,player.y,'#fff7cf',16);
   notify('AETHER · BLACK SUN · 10s TRANSFORMATION · CONSUME ENEMIES TO AMPLIFY COLLAPSE',2);
 }else{
   const {headingX:ax,headingY:ay}=movement;const old={x:player.x,y:player.y};player.x=Math.max(16,Math.min(W-16,player.x+ax*(155+lv*28)));player.y=Math.max(16,Math.min(H-16,player.y+ay*(155+lv*28)));player.inv=Math.max(player.inv,.42);player.ultHaste=12+lv;
   const radius=Math.min(ultRange,115+lv*16+spent*.35),dmg=(42+lv*20)*energyPower*(1+lv*.18);burst(old.x,old.y,'#fff0a6',22);burst(player.x,player.y,'#fff7cf',36);ultFx.push({x:player.x,y:player.y,r:radius,life:.42,max:.42,color:'#fff0a6'});
   for(const e of enemies){if(e.hp>0&&dist(player,e)<radius){applyDamage(e,dmg,'#fff0a6',true,'AETHER');let dx=e.x-player.x,dy=e.y-player.y,l=Math.hypot(dx,dy)||1;e.x+=dx/l*18;e.y+=dy/l*18;burst(e.x,e.y,'#bd7aff',7)}}
   if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,dmg,'#fff0a6',true,'AETHER');
   notify(`PHASE NOVA · ${spent} ENERGY · OVERCLOCK ${player.ultHaste.toFixed(0)}s`);
 }
 updateUI();
}

function rainbowCoreColor(offset=0){const h=((performance.now()*.12+offset)%360+360)%360/60,c=.7,x=c*(1-Math.abs(h%2-1)),m=.3;let rgb=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}

function coreTrail(){if(!player||!core)return;const color=core.id==='elemental'?rainbowCoreColor(rand(0,100)):(core.color||'#72f6ff');pushParticle({x:player.x+rand(-3,3),y:player.y+rand(-3,3),vx:rand(-12,12),vy:rand(-12,12),life:core.id==='nova'?.32:core.id==='remielle'?.26:.22,max:core.id==='nova'?.32:core.id==='remielle'?.26:.22,color,size:core.id==='ember'?3:2});}

function updateDamageTexts(dt){for(const d of damageTexts){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy-=7*dt;d.life-=dt;}compactEffectsByLife(damageTexts); }

function enemyContactDamage(e){
 if(!e||!player||player.inv>0||(player.contactInv||0)>0)return;
 // Collision grants a shared 1.5s contact-only grace period for every core.
 player.contactInv=1.5;
 const roleMultipliers={chaser:1,runner:.78,shooter:.72,tank:1.38,hunter:1.08,artillery:.86,rammer:1.42,warden:1.58,miniboss:1.75};
 let multiplier=roleMultipliers[e.role]??.95;
 if(e.isMiniBoss)multiplier=1.85;
 if(e.role==='rammer'&&(e.chargeTime||0)>0)multiplier=2.05;
 const rawDamage=Math.max(8,Math.round((e.damage||18)*multiplier));
 // Reuse the shared damage pipeline so armor, Aegis Circuit, invulnerability,
 // and Frost/Auralis skill shields all mitigate or absorb the impact.
 damagePlayer(rawDamage);
}

function grantVengeanceShield(amount,pool='vengeanceShieldHp'){if(!player||core?.id!=='vengeance')return 0;const cap=Math.max(0,player.maxHp*1.5),current=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0),granted=Math.min(Math.max(0,Number(amount)||0),Math.max(0,cap-current));player[pool]=Math.max(0,player[pool]||0)+granted;return granted;}

function clampVengeanceShields(){if(!player||core?.id!=='vengeance')return;const cap=Math.max(0,player.maxHp*1.5),total=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0);if(total>cap){let excess=total-cap;const blood=Math.min(excess,Math.max(0,player.vengeanceHealingShield||0));player.vengeanceHealingShield=Math.max(0,(player.vengeanceHealingShield||0)-blood);excess-=blood;if(excess>0)player.vengeanceShieldHp=Math.max(0,(player.vengeanceShieldHp||0)-excess);}player.vengeanceShieldCap=Math.max(0,player.vengeanceShieldHp||0);}

function restoreHull(amount){if(!player||!Number.isFinite(Number(amount)))return 0;const baseValue=Math.max(0,Number(amount)),healingCompanion=activeCompanion(),value=baseValue*(healingCompanion?.id==='solace'?healingCompanion.passive.incomingHealingMultiplier:1);if(player.vengeanceBloodConversion&&core?.id==='vengeance'){const granted=grantVengeanceShield(value,'vengeanceHealingShield');if(granted>0){recordCombatMetric('healingReceived',granted);floatDamage(player.x,player.y-player.r-12,granted,'#ff7189',false,'BLOOD SHIELD');burst(player.x,player.y,'#ff304f',3);}updateUI();return granted;}const before=player.hp;player.hp=Math.min(player.maxHp,player.hp+value);const restored=player.hp-before;if(restored>0){for(let i=0;i<Math.min(7,Math.max(3,Math.ceil(restored/4)));i++){const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.25;pushParticle({x:player.x+Math.cos(a)*rand(5,player.r+5),y:player.y+Math.sin(a)*rand(5,player.r+5),vx:Math.cos(a)*rand(8,32),vy:-rand(24,58),life:rand(.65,1.05),max:1.05,color:'#72ff9b',size:3,glyph:'+'});}burst(player.x,player.y,'#72ff9b',Math.min(12,Math.max(4,Math.ceil(restored/3))));}recordCombatMetric('healingReceived',restored);updateUI();return restored;}

function aetherRendAttackMultiplier(target){return 1-Math.min(10,Math.max(0,Number(target?.aetherRendStacks)||0))*.05;}

function hasAetherBlackHoleField(){return !!((skillFx||[]).some(fx=>['aetherWell','aetherUltWell','aetherStasis','aetherBlackSun'].includes(fx.type)&&fx.life>0));}

function hasAetherEventideSingularity(){return !!((skillFx||[]).some(fx=>(fx.type==='aetherWell'&&fx.weaponEnhanced||fx.type==='aetherCollapse'&&fx.weaponEnhanced)&&fx.life>0));}

function damagePlayer(d){if((skillFx||[]).some(fx=>fx.type==='aetherBlackSun'&&fx.life>0))return;if(player.inv>0)return;sfx('damage');const incomingDamage=Math.max(0,Number(d)||0);beginCompanionIncomingDamage(incomingDamage);if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));d=incomingDamage*(1-[.15,.20,.25,.30,.35][rank-1]);}else if(core?.id==='vengeance'){const missingHpRatio=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));const vengeanceReduction=Math.min(.75,missingHpRatio*.75);d=incomingDamage*(1-vengeanceReduction);}else d=incomingDamage;const companionMultiplier=companionDamageTakenMultiplier();recordCombatMetric('companionDamagePrevented',Math.max(0,d*(1-companionMultiplier)));d*=companionMultiplier;const hasSkillShield=(core?.id==='frost'||core?.id==='remielle')&&(player.skillShield||0)>0&&(player.skillShieldHp||0)>0;if(hasSkillShield){const frostShieldHit=core?.id==='frost';const absorbed=Math.min(Math.max(0,d),player.skillShieldHp);recordCombatMetric('damageReceived',absorbed);if(frostShieldHit){const attacker=enemies.filter(e=>e.hp>0&&dist(player,e)<player.r+42+e.r).sort((a,b)=>dist(player,a)-dist(player,b))[0];if(attacker){attacker.frostStacks=0;attacker.frozen=Math.max(attacker.frozen||0,2.2);attacker.slow=Math.max(attacker.slow||0,2.2);attacker.iced=true;burst(attacker.x,attacker.y,'#e8fdff',16);notify('CRYO SHIELD COUNTER · ATTACKER FROZEN');}}player.skillShieldHp=Math.max(0,player.skillShieldHp-absorbed);d-=absorbed;floatDamage(player.x,player.y-8,absorbed,'#8cecff',false,'SHIELD');burst(player.x,player.y,'#8cecff',5);if(player.skillShieldHp<=0){player.skillShield=0;notify('CRYO SHIELD BROKEN');burst(player.x,player.y,'#e1ffff',16)}}if(d>0)d=Math.max(.5,d*(1-Math.min(.7,((player.armor||0)+companionDefenseBonus())/100))*(1-Math.min(.24,(player.aegisCircuit||0)*.08))*(core?.id==='frost'&&player.frostGlacierHeart?0.92:1)*(core?.id==='nature'&&player.natureEvergreenCovenant?1-Math.min(.30,natureDrones.filter(drone=>drone.hp>0).length*.06):1));if(d>0)d=absorbCompanionShields(d);if(core?.id==='vengeance'&&(player.vengeanceHealingShield||0)>0&&d>0){const absorbed=Math.min(d,player.vengeanceHealingShield);recordCombatMetric('damageReceived',absorbed);player.vengeanceHealingShield-=absorbed;d-=absorbed;floatDamage(player.x,player.y-8,absorbed,'#ff7189',false,'BLOOD CONVERSION');burst(player.x,player.y,'#ff304f',4);}if(core?.id==='vengeance'&&(player.vengeanceShieldHp||0)>0&&d>0){const absorbed=Math.min(d,player.vengeanceShieldHp);recordCombatMetric('damageReceived',absorbed);player.vengeanceShieldHp-=absorbed;d-=absorbed;floatDamage(player.x,player.y-8,absorbed,'#ff526b',false,'BLOOD SHIELD');burst(player.x,player.y,'#ff304f',4);}if(d>0){if(core?.id==='frost'&&(player.frostEmergencyShield||0)>0&&(player.frostEmergencyTimer||0)>0){const wardAbsorb=Math.min(d,player.frostEmergencyShield);player.frostEmergencyShield-=wardAbsorb;d-=wardAbsorb;recordCombatMetric('damageReceived',wardAbsorb);floatDamage(player.x,player.y-10,wardAbsorb,'#baf6ff',false,'WARD');}if(d>0){recordCombatMetric('damageReceived',d);player.hp-=d;floatDamage(player.x,player.y,d,'#ff709d',false,'-');player.inv=.65;}if(core?.id==='frost'&&player.hp>0&&player.hp<=player.maxHp*.5&&(player.frostEmergencyCooldown||0)<=0&&(player.frostEmergencyTimer||0)<=0){player.frostEmergencyShield=Math.round(player.maxHp*.30);player.frostEmergencyTimer=8;player.frostEmergencyCooldown=14;skillFx.push({type:'frostEmergencyWard',x:player.x,y:player.y,life:8,max:8,radius:player.r+24});burst(player.x,player.y,'#e8fdff',22);notify('EMERGENCY WARD · 30% MAX HP · 8s');}}burst(player.x,player.y,core?.id==='frost'&&(player.skillShield||0)>0?'#8cecff':core?.id==='remielle'&&(player.skillShield||0)>0?'#ff9ed8':'#ff6c9d',12);updateUI();if(player.hp<=0){player.hp=0;saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);persist();state='dead';showModal('SIGNAL LOST',`YOU REACHED ROOM ${room}`,'The void has claimed this particle. Every run is data. Every death is a very rude lesson.',[{glyph:'↻',title:'REBOOT PARTICLE',desc:'Start a new run with a fresh core.',action:()=>{run++;start()}}]);}updateUI()}

function killEnemy(e){if(core?.id==='remielle'&&featherTraps.filter(f=>f.fromKillCrystal&&!f.hit&&f.life>0).length<5){featherTraps.push({x:e.x,y:e.y,age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true});burst(e.x,e.y,'#ffd8f0',5);}sfx('kill');addEnergy(3+(player.energyOnKill||0));addShards(Math.floor(rand(3,7)+(player.shardBonus||0)));if(e.isMiniBoss){const bonusShards=55+room*2;addShards(bonusShards);gainXP(70+room*7);notify(`MINI-BOSS DEFEATED · +${bonusShards} SHARDS · BONUS XP`);supernovaBurst(e.x,e.y,e.r||22,e.color||'#fff',true);}if(player.lifeSiphon)restoreHull(player.lifeSiphon);if(core?.id==='ember'&&e.burn>0&&player.phoenixHeal)restoreHull(player.phoenixHeal);if(core?.id==='ember'&&e.burn>0&&player.burnSplash){for(const other of enemies){if(other!==e&&other.hp>0&&dist(e,other)<78){applyDamage(other,player.damage*.45,'#ff9c65',false,'ASHFALL');other.burn=Math.max(other.burn||0,1.8);other.burnDps=Math.max(other.burnDps||0,6*(player.burnMult||1));other.burnFx=0;other.burnTick=0;other.burnPending=0;}}}kills++;if(blackHole&&!blackHole.inactive){blackHole.kills=(blackHole.kills||0)+1;}if(['horde','ambush','challenge'].includes(roomType)&&!e.isMiniBoss){roomObjective.kills=(roomObjective.kills||0)+1;roomKills=roomObjective.kills;if(roomType==='challenge'&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();}}const rawValue=Math.round(9+room*1.4+level*.8);const remaining=Math.max(0,stageXpCap-stageXpEarned);const taper=Math.pow(Math.max(0,1-stageXpEarned/Math.max(1,stageXpCap)),0.65);const value=Math.min(remaining,Math.max(0,Math.round(rawValue*taper)));if(value>0){stageXpEarned+=value;xpDrops.push({x:e.x,y:e.y,vx:rand(-28,28),vy:rand(-35,5),r:4,value,life:12,pulse:rand(0,6)})}if(e.isFinalBoss||e.isBoss||e.role==='boss')supernovaBurst(e.x,e.y,e.r||30,e.color||'#bd92ff',true);else if(e.isMiniBoss||e.role==='miniboss')supernovaBurst(e.x,e.y,e.r||22,e.color||'#aabaff',false);else burst(e.x,e.y,e.color||'#9cb5ff',7)}



// COMPANION COMBAT RUNTIME. Concatenated by scripts/build.js.
function resetCompanionCombatRuntime(){companionCombatState=createCompanionCombatState();if(player){player.companionShieldHp=0;player.companionBarrierHp=0;player.companionBarrierTimer=0;player.companionSanctuaryHealRemaining=0;}}
function activeCompanion(){return player&&saveData?.companionSystemUnlocked?getCompanion(saveData.equippedCompanionId):null;}
function companionDefenseBonus(){const c=activeCompanion();return c?.id==='bastion'?Math.max(8,(Number(player?.armor)||0)*c.passive.defBonusRatio):0;}
function companionDamageTakenMultiplier(){const c=activeCompanion();if(c?.id!=='solace')return 1;if(player.hp/Math.max(1,player.maxHp)<c.signature.triggerHpRatio&&(companionCombatState.signatureCooldown||0)<=0){companionCombatState.signatureCooldown=c.signature.cooldown;companionCombatState.signatureTimer=c.signature.duration;player.companionSanctuaryHealRemaining=player.maxHp*c.signature.healingMaxHpRatio;companionCombatState.signatureHealTick=0;burst(player.x,player.y,c.color,18);skillFx.push({type:'companionSanctuary',x:player.x,y:player.y,life:c.signature.duration,max:c.signature.duration,radius:player.r+36,color:c.color});sfx('companion_sanctuary');notify('SOLACE · SANCTUARY ACTIVATED');}return 1;}
function beginCompanionIncomingDamage(raw){const c=activeCompanion();if(c?.id!=='bastion'||(player.companionBarrierHp||0)>0||(companionCombatState.signatureCooldown||0)>0||raw<player.maxHp*c.signature.triggerDamageMaxHpRatio)return;player.companionBarrierHp=player.maxHp*c.signature.barrierMaxHpRatio;recordCombatMetric('companionBarrierGranted',player.companionBarrierHp);player.companionBarrierTimer=c.signature.duration;companionCombatState.signatureCooldown=c.signature.cooldown;burst(player.x,player.y,c.color,18);sfx('companion_bastion_barrier');notify('BASTION · BULWARK BARRIER');}
function absorbCompanionShields(d){let left=Math.max(0,Number(d)||0);for(const [key,label,color] of [['companionBarrierHp','BULWARK','#f0ad58'],['companionShieldHp','SOLACE SHIELD','#ffd978']]){const pool=Math.max(0,Number(player?.[key])||0);if(left<=0||pool<=0)continue;const used=Math.min(pool,left);player[key]=Math.max(0,pool-used);left=Math.max(0,left-used);recordCombatMetric('damageReceived',used);recordCombatMetric('companionShieldAbsorbed',used);floatDamage(player.x,player.y-8,used,color,false,label);burst(player.x,player.y,color,3);if(key==='companionBarrierHp'&&player[key]<=0)player.companionBarrierTimer=0;}updateUI();return left;}
function companionInRange(target,range){return !!target&&target.hp>0&&!target.inactive&&Number.isFinite(target.x)&&Number.isFinite(target.y)&&dist(player,target)<=range+(target.r||0);}
function getCompanionTarget(c){const list=enemies.filter(e=>companionInRange(e,c.stats.targetingRange));if(blackHole&&!blackHole.inactive&&companionInRange(blackHole,c.stats.targetingRange))list.push(blackHole);return list.sort((a,b)=>c.id==='ruin'?(a.hp/Math.max(1,a.maxHp||a.hp))-(b.hp/Math.max(1,b.maxHp||b.hp)||0)||dist(player,a)-dist(player,b):dist(player,a)-dist(player,b))[0]||null;}
function companionWorldPosition(now=performance.now()*.001){const c=activeCompanion();if(!player||!c)return{x:player?.x||0,y:player?.y||0};const follow=c.stats.followDistance||48;return{x:player.x+Math.cos(now*.8+Math.PI*.72)*follow,y:player.y+Math.sin(now*.8+Math.PI*.72)*follow*.72};}
function fireRuinVolley(c,target){sfx('companion_ruin_fire');const origin=companionWorldPosition();for(let i=0;i<(c.basicAttack.projectileCount||2);i++){const spread=(i-(Math.max(1,c.basicAttack.projectileCount||2)-1)/2)*.18,angle=Math.atan2(target.y-origin.y,target.x-origin.x)+spread;companionCombatState.projectiles.push({x:origin.x+Math.cos(angle)*12,y:origin.y+Math.sin(angle)*12,target,life:3.5,speed:330,damage:c.stats.attack+player.damage*.32,color:c.color,r:4,angle});}skillFx.push({type:'companionRuinVolley',x:origin.x,y:origin.y,life:.22,max:.22,radius:22,color:c.color});}
function hitRuin(c,p,t){sfx('companion_ruin_hit');const now=performance.now(),eligible=isCompanionExecuteTarget(t,blackHole);if(eligible&&(companionCombatState.signatureCooldown||0)<=0){companionCombatState.signatureCooldown=c.signature.cooldown;const marked=(t.companionDeathMarkUntil||0)>now,chance=marked?c.signature.markedExecutionChance:c.signature.baseExecutionChance;if(Math.random()<chance){applyDamage(t,Math.max(1,t.hp),'#e0d2ff',false,'COMPANION FINAL JUDGMENT');recordCombatMetric('companionExecutions',1);t.hp=0;burst(t.x,t.y,'#e0d2ff',14);sfx('companion_execute');notify('RUIN · FINAL JUDGMENT');return;}applyDamage(t,getCompanionExecutionDamage(t),'#c2a5ff',false,'COMPANION FINAL JUDGMENT');}applyDamage(t,p.damage,c.color,false,'COMPANION RUPTURE');if(t.hp>0)t.companionDeathMarkUntil=now+c.passive.duration*1000;burst(t.x,t.y,c.color,4);}
function updateRuinProjectiles(dt,c){for(const p of companionCombatState.projectiles){p.life-=dt;const t=p.target;if(p.life<=0||!t||t.hp<=0||t.inactive){p.life=0;continue;}const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,p.speed*dt);p.x+=dx/d*step;p.y+=dy/d*step;if(d<=(t.r||0)+p.r+step){hitRuin(c,p,t);p.life=0;}}companionCombatState.projectiles=companionCombatState.projectiles.filter(p=>p.life>0);}

function echoSonicPulse(c){
 const origin=companionWorldPosition(),radius=c.basicAttack.radius||145,now=performance.now(),targets=[];
 for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
 if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
 for(const t of targets){applyDamage(t,(c.basicAttack.damage||5)+(player.damage||0)*.10,c.color,false,'COMPANION ECHO · SONIC PULSE');t.echoMarkUntil=now+(c.basicAttack.markDuration||4)*1000;burst(t.x,t.y,c.color,4);}
 sfx('companion_echo_pulse');skillFx.push({type:'companionEchoPulse',x:origin.x,y:origin.y,life:.48,max:.48,radius,color:c.color});
}
function triggerEchoHarmonicBurst(c){
 const origin=companionWorldPosition(),radius=c.passive.burstRadius||145,damage=(player.damage||0)*(c.passive.burstDamageRatio||2),targets=[];
 for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
 if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
 for(const t of targets){applyDamage(t,damage,c.color,false,'COMPANION ECHO · HARMONIC BURST');burst(t.x,t.y,c.color,7);}
 companionCombatState.signatureTimer=c.signature.duration||4;sfx('companion_echo_burst');
 skillFx.push({type:'companionEchoBurst',x:origin.x,y:origin.y,life:1.05,max:1.05,radius,color:c.color});burst(origin.x,origin.y,'#ffffff',28);burst(origin.x,origin.y,c.color,22);notify('ECHO · HARMONIC BURST');
}

function bastionShockwave(c){sfx('companion_bastion_wave');let hits=0;for(const t of enemies){if(t.hp<=0||dist(player,t)>c.basicAttack.radius+(t.r||0))continue;applyDamage(t,c.basicAttack.damage+player.damage*.08,c.color,false,'COMPANION SEISMIC STRIKE');t.stunned=Math.max(t.stunned||0,1);if(!(t.isBoss||t.isMiniBoss||t.isFinalBoss||t.role==='boss'||t.role==='miniboss')){const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1,push=c.basicAttack.knockbackStrength*.18;t.x=Math.max(t.r||8,Math.min(W-(t.r||8),t.x+dx/d*push));t.y=Math.max(t.r||8,Math.min(H-(t.r||8),t.y+dy/d*push));}hits++;}skillFx.push({type:'companionBastionWave',x:player.x,y:player.y,life:.42,max:.42,radius:c.basicAttack.radius,color:c.color});burst(player.x,player.y,c.color,Math.min(12,4+hits*2));}
function updateCompanionCombat(dt){if(!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;const c=activeCompanion();if(!c){if(companionCombatState.companionId)resetCompanionCombatRuntime();return;}if(companionCombatState.companionId!==c.id){companionCombatState=createCompanionCombatState();companionCombatState.companionId=c.id;companionCombatState.attackTimer=c.id==='solace'?0:(c.stats.attackInterval||1.5);}companionCombatState.signatureCooldown=Math.max(0,(companionCombatState.signatureCooldown||0)-dt);companionCombatState.signatureTimer=Math.max(0,(companionCombatState.signatureTimer||0)-dt);player.companionBarrierTimer=Math.max(0,(player.companionBarrierTimer||0)-dt);if(player.companionBarrierTimer<=0)player.companionBarrierHp=0;
 if(c.id==='solace'){companionCombatState.attackTimer-=dt;if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;const heal=player.maxHp*c.basicAttack.healingMaxHpRatio+c.stats.attack*c.basicAttack.healingAttackRatio,restored=restoreHull(heal);recordCombatMetric('companionHealing',restored);if(restored>0){sfx('companion_solace_heal');floatDamage(player.x,player.y-player.r-12,restored,c.color,false,core?.id==='vengeance'&&player.vengeanceBloodConversion?'BLOOD SHIELD':'HEAL');burst(player.x,player.y,c.color,8);skillFx.push({type:'companionSolaceHeal',x:player.x,y:player.y,life:.55,max:.55,radius:player.r+30,color:c.color});}energy=Math.min(100,energy+1);updateUI();}if(companionCombatState.signatureTimer>0&&(player.companionSanctuaryHealRemaining||0)>0){companionCombatState.signatureHealTick=(companionCombatState.signatureHealTick||0)-dt;if(companionCombatState.signatureHealTick<=0){companionCombatState.signatureHealTick=.5;const amount=Math.min(player.companionSanctuaryHealRemaining,player.maxHp*c.signature.healingMaxHpRatio*.5/c.signature.duration);player.companionSanctuaryHealRemaining-=amount;const restored=restoreHull(amount);recordCombatMetric('companionHealing',restored);updateUI();}}else if(companionCombatState.signatureTimer<=0)player.companionSanctuaryHealRemaining=0;
 }else if(c.id==='ruin'){updateRuinProjectiles(dt,c);companionCombatState.attackTimer-=dt;if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;const target=getCompanionTarget(c);if(target)fireRuinVolley(c,target);}}
 else if(c.id==='bastion'){companionCombatState.attackTimer-=dt;if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;bastionShockwave(c);}}
 else if(c.id==='echo'){companionCombatState.attackTimer-=dt;if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;echoSonicPulse(c);}}
}
function drawCompanionCombat(ctx){
 if(!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;
 const c=activeCompanion();if(!c)return;
 const now=performance.now()*.001,position=companionWorldPosition(now),x=position.x,y=position.y,pulse=.5+.5*Math.sin(now*4);
 ctx.save();ctx.translate(x,y);ctx.scale(.5,.5);ctx.translate(-x,-y);
 if(c.id==='solace'){ctx.translate(x,y);ctx.scale(2,2);ctx.translate(-x,-y);}
 // Keep the inventory silhouette visible in orbit. The procedural bodies
 // below are also used when the icon sheet fails to load.
 const size=c.id==='solace'?26:38;
 const breath=reducedMotion.matches?1:1+.07*pulse;
 if(coreMedia.icons){
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  drawIcon(ctx,c.id,x,y,size*breath);
  ctx.restore();
 }else if(c.id==='ruin'){
  // Ruin: a predatory void relic, with a jagged crown, orbiting blades, and a glaring core.
  ctx.globalAlpha=.22+pulse*.18;ctx.fillStyle='#7e43ff';ctx.shadowColor='#b68aff';ctx.shadowBlur=30;
  ctx.beginPath();ctx.arc(x,y,17+pulse*2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.save();ctx.translate(x,y);ctx.rotate(-now*.8);ctx.strokeStyle='#d9c6ff';ctx.lineWidth=1.5;ctx.globalAlpha=.9;
  ctx.beginPath();ctx.arc(0,0,15,Math.PI*.12,Math.PI*1.02);ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,15,Math.PI*1.18,Math.PI*1.9);ctx.stroke();
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?'#8e62f5':'#ff526d';ctx.strokeStyle='#eadfff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(3.2,-8);ctx.lineTo(0,-5);ctx.lineTo(-3.2,-8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
  ctx.restore();
  ctx.fillStyle='#170d2b';ctx.strokeStyle='#a884ff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x+9,y-4);ctx.lineTo(x+7,y+7);ctx.lineTo(x,y+11);ctx.lineTo(x-7,y+7);ctx.lineTo(x-9,y-4);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(x,y);ctx.rotate(now*1.7);ctx.fillStyle='#ff526d';ctx.shadowColor='#ff315f';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,0);ctx.lineTo(0,6);ctx.lineTo(-4,0);ctx.closePath();ctx.fill();ctx.restore();
 }else if(c.id==='bastion'){
  // Bastion: a compact armored fortress with three massive floating plates and a seismic core.
  ctx.globalAlpha=.2+pulse*.12;ctx.fillStyle='#f0ad58';ctx.shadowColor='#ffb84d';ctx.shadowBlur=28;ctx.beginPath();ctx.arc(x,y,19+pulse*2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.save();ctx.translate(x,y);ctx.rotate(now*.45);
  ctx.strokeStyle='#ffe2a8';ctx.lineWidth=1.4;ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(16,-9);ctx.lineTo(16,9);ctx.lineTo(0,19);ctx.lineTo(-16,9);ctx.lineTo(-16,-9);ctx.closePath();ctx.stroke();
  for(let i=0;i<3;i++){const a=now*.65+i*Math.PI*2/3;ctx.save();ctx.rotate(a);ctx.translate(0,-14);ctx.rotate(-a*.7);ctx.fillStyle='#8e6030';ctx.strokeStyle='#ffe0a0';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,-4);ctx.lineTo(5,4);ctx.lineTo(0,7);ctx.lineTo(-5,4);ctx.lineTo(-6,-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#ffd58a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,3);ctx.moveTo(-2,0);ctx.lineTo(2,0);ctx.stroke();ctx.restore();}
  ctx.restore();
  ctx.fillStyle='#422b19';ctx.strokeStyle='#fff0cb';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x+8,y);ctx.lineTo(x,y+8);ctx.lineTo(x-8,y);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffd58a';ctx.shadowColor='#ffbd59';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,2.7+pulse,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 }else if(c.id==='solace'){
  ctx.globalAlpha=.22+pulse*.16;ctx.fillStyle=c.color;ctx.shadowColor=c.color;ctx.shadowBlur=24;ctx.beginPath();ctx.arc(x,y,15.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  for(let i=0;i<3;i++){ctx.save();ctx.translate(x,y);ctx.rotate(now*(i%2?-.7:.55)+i*Math.PI/3);ctx.strokeStyle=i===1?'#fff':c.color;ctx.globalAlpha=.55+pulse*.25;ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(0,0,8+i*2.2,3.5+i*.65,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  const blink=.18+.82*Math.pow(Math.max(0,Math.sin(now*5.2)),3),starR=5+blink*3.5,ray=9+blink*6;ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.globalAlpha=.55+blink*.45;ctx.fillStyle='#fff';ctx.shadowColor='#fff4c7';ctx.shadowBlur=8+blink*18;ctx.beginPath();ctx.moveTo(0,-ray);ctx.quadraticCurveTo(starR*.38,-starR*.38,ray,0);ctx.quadraticCurveTo(starR*.38,starR*.38,0,ray);ctx.quadraticCurveTo(-starR*.38,starR*.38,-ray,0);ctx.quadraticCurveTo(-starR*.38,-starR*.38,0,-ray);ctx.closePath();ctx.fill();ctx.restore();
 }else if(c.id==='echo'){
  ctx.globalAlpha=.20+pulse*.18;ctx.fillStyle=c.color;ctx.shadowColor=c.color;ctx.shadowBlur=27;ctx.beginPath();ctx.arc(x,y,15+pulse*2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.save();ctx.translate(x,y);ctx.rotate(now*.9);ctx.strokeStyle='#d9fbff';ctx.lineWidth=1.5;ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(0,0,18,8,0,0,Math.PI*2);ctx.stroke();ctx.rotate(Math.PI/2);ctx.beginPath();ctx.ellipse(0,0,18,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  for(let i=0;i<4;i++){const a=now*.55+i*Math.PI/2;ctx.save();ctx.translate(x+Math.cos(a)*12,y+Math.sin(a)*12);ctx.rotate(a);ctx.strokeStyle='#ffffff';ctx.fillStyle=c.color;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,3.2,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
  ctx.fillStyle='#15343b';ctx.strokeStyle='#d9fbff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fill();
 }else{
  ctx.globalAlpha=.22+pulse*.16;ctx.fillStyle=c.color;ctx.shadowColor=c.color;ctx.shadowBlur=24;ctx.beginPath();ctx.arc(x,y,13.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  for(let i=0;i<3;i++){const a=now*.8+i*Math.PI*2/3;ctx.save();ctx.translate(x+Math.cos(a)*8,y+Math.sin(a)*8);ctx.rotate(a);ctx.fillStyle=c.color;ctx.strokeStyle='#ffe7bf';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3,0);ctx.lineTo(0,3.5);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 }
 // Shared orbit arc and label keep the companion readable at gameplay scale.
 ctx.globalAlpha=.9;ctx.strokeStyle=c.id==='ruin'?'#ff526d':c.id==='bastion'?'#ffe0a0':c.color;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,c.id==='bastion'?21: c.id==='ruin'?20:12,now*.7,now*.7+Math.PI*1.25);ctx.stroke();
 ctx.globalAlpha=.95;ctx.fillStyle=c.color;ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(c.name.toUpperCase(),x,y-27);
 if((player.companionBarrierHp||0)>0){ctx.globalAlpha=.6;ctx.strokeStyle='#f0ad58';ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,player.r+18+pulse*3,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
 for(const fx of skillFx.filter(f=>['companionBastionWave','companionSanctuary','companionSolaceHeal','companionEchoPulse','companionEchoBurst'].includes(f.type)&&f.life>0)){
  const progress=1-Math.max(0,fx.life/Math.max(.001,fx.max));ctx.save();ctx.globalAlpha=Math.max(0,fx.life/Math.max(.001,fx.max))*(fx.type==='companionSolaceHeal'?.7:.8);ctx.strokeStyle=fx.color;ctx.shadowColor=fx.color;ctx.shadowBlur=fx.type==='companionBastionWave'?14:20;ctx.lineWidth=fx.type==='companionBastionWave'?3:fx.type==='companionSolaceHeal'?2:1.8;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||24)*((fx.type==='companionBastionWave'||fx.type==='companionSolaceHeal'||fx.type==='companionEchoPulse'||fx.type==='companionEchoBurst')?.25+.95*progress:1),0,Math.PI*2);ctx.stroke();
  if(fx.type==='companionBastionWave'){ctx.globalAlpha*=.7;for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=(fx.radius||24)*(.2+.9*progress);ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*rr,fx.y+Math.sin(a)*rr);ctx.lineTo(fx.x+Math.cos(a)*(rr+8),fx.y+Math.sin(a)*(rr+8));ctx.stroke();}}
  if(fx.type==='companionSolaceHeal'){ctx.globalAlpha*=.8;for(let i=0;i<4;i++){const a=now*1.8+i*Math.PI/2,rr=(fx.radius||24)*(.25+.8*progress);ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*rr,fx.y+Math.sin(a)*rr);ctx.lineTo(fx.x+Math.cos(a)*(rr+7),fx.y+Math.sin(a)*(rr+7));ctx.stroke();}}if(fx.type==='companionEchoPulse'){ctx.globalAlpha*=.58;ctx.lineWidth=1.2;for(let i=0;i<3;i++){const rr=(fx.radius||24)*(.2+.25*i+.65*progress);ctx.beginPath();ctx.ellipse(fx.x,fx.y,rr,rr*.58,now*.2,0,Math.PI*2);ctx.stroke();}}if(fx.type==='companionEchoBurst'){const fade=Math.max(0,1-progress);ctx.globalAlpha=.95*fade;ctx.strokeStyle='#ffffff';ctx.shadowColor='#70e8f2';ctx.shadowBlur=26;ctx.lineWidth=3.2;for(let i=0;i<3;i++){const rr=(fx.radius||24)*(.18+i*.24+.55*progress);ctx.beginPath();ctx.arc(fx.x,fx.y,rr,0,Math.PI*2);ctx.stroke();}ctx.save();ctx.translate(fx.x,fx.y);ctx.rotate(now*.7);ctx.lineWidth=2.2;ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,inner=(fx.radius||24)*(.24+.06*Math.sin(i*2.4)),outer=(fx.radius||24)*(.42+.58*progress);ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);}ctx.stroke();ctx.rotate(-now*1.4);ctx.fillStyle='#ffffff';ctx.shadowBlur=32;ctx.beginPath();ctx.arc(0,0,5+18*fade,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.restore();
 }
 for(const t of enemies){if((t.companionDeathMarkUntil||0)<=performance.now()||t.hp<=0)continue;ctx.save();const markPulse=.65+.35*Math.sin(now*9);ctx.globalAlpha=markPulse;ctx.strokeStyle='#d7b7ff';ctx.shadowColor='#9c62ff';ctx.shadowBlur=12;ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,(t.r||8)+5+Math.sin(now*7)*2,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(t.x-4,t.y-4);ctx.lineTo(t.x+4,t.y+4);ctx.moveTo(t.x+4,t.y-4);ctx.lineTo(t.x-4,t.y+4);ctx.stroke();ctx.restore();}
 for(const t of [...enemies,...(blackHole&&blackHole.hp>0?[blackHole]:[])]){if((t.echoMarkUntil||0)<=performance.now()||t.hp<=0)continue;ctx.save();const yy=t.y-(t.r||8)-25,p=.7+.3*Math.sin(now*8);ctx.globalAlpha=p;ctx.fillStyle='rgba(7,22,31,.92)';ctx.strokeStyle='#70e8f2';ctx.shadowColor='#70e8f2';ctx.shadowBlur=9;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(t.x,yy,7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('◎',t.x,yy);ctx.restore();}
 for(const p of companionCombatState.projectiles){ctx.save();ctx.globalAlpha=Math.min(1,p.life/1.5);ctx.strokeStyle='#ff526d';ctx.shadowColor='#a884ff';ctx.shadowBlur=16;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-8,p.y+5);ctx.stroke();ctx.fillStyle='#fff2ff';ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();ctx.restore();}
}


window.portalInteractionActive=false;
// CAMPAIGN MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

const narrative=createNarrativeSystem({
 dialog:$('storyDialog'),
 getProgress:()=>saveData.storyProgress,saveProgress:()=>persist(),getCoreId:()=>core?.id,
 onStart:()=>{
  // Retire the selector or archive immediately so it cannot show through the briefing.
  $('overlay').classList.remove('closing');
  $('overlay').classList.add('hidden');
  $('modal').replaceChildren();
  state='cutscene';
  last=performance.now();
 },
 onEnd:()=>{last=performance.now()},onSound:()=>sfx('ui'),onType:()=>sfx('text')
});
let roomDialogueShown=new Set();const milestoneDeliveriesPresented=new Set();

function world(){return currentWorld===-1?tutorialWorld:(worlds[currentWorld]||worlds[0])}

function allWorldsCleared(){return worlds.length===4&&worlds.every((w,i)=>(Number(saveData.bestRooms?.[i])||0)>=w.rooms)}

function hardModeActive(){return currentWorld>=0&&!!saveData.hardModeByWorld?.[currentWorld]&&allWorldsCleared()}

function setWorldHardMode(index,enabled){if(index<0||index>=worlds.length||!allWorldsCleared())return;saveData.hardModeByWorld=saveData.hardModeByWorld||{};saveData.hardModeByWorld[index]=!!enabled;persist()}

function nativeElementForCore(id){return elements.find(e=>e.name===({ember:'FIRE',frost:'FROST',nova:'AETHER',remielle:'LUMINE',nature:'NATURE',flash:'LIGHTNING','elemental':'PRISM',vengeance:'BLOOD'}[id]||'AETHER'))||elements[2]}

function randomCargoDock(exclude){let pt={x:W/2,y:H/2};for(let i=0;i<40;i++){pt={x:rand(95,W-95),y:rand(85,H-85)};if(!exclude||dist(pt,exclude)>=Math.min(390,Math.min(W,H)*.72))break;}return pt;}

function createCargoRoute(delivered=0,total=10){const from=randomCargoDock(),to=randomCargoDock(from),swap=Math.random()<.5;return{from:swap?to:from,to:swap?from:to,fromLabel:swap?'B':'A',toLabel:swap?'A':'B',picked:false,delivered,total};}

function saveRunCheckpoint(){
 if(currentWorld<0||!player||!core)return;
 saveData.campaignCheckpoint={world:currentWorld,room:Math.max(1,Math.min(world().rooms,room||1)),cleared:cleared||0,updatedAt:Date.now(),runState:{coreId:core.id,player:JSON.parse(JSON.stringify(player)),build:JSON.parse(JSON.stringify(build||[])),level,xp,xpNext,shards,energy,kills,ultLevel,shopVisits,stageXpEarned,stageXpCap,roomPlan:JSON.parse(JSON.stringify(roomPlan||[])),worldState:{width:W,height:H,roomTime,spawnTimer,roomKills,roomType,roomObjective:JSON.parse(JSON.stringify(roomObjective||{})),blackHole:blackHole?(()=>{const savedHole=JSON.parse(JSON.stringify(blackHole));for(const key of ['hp','maxHp','fire','gravityTick'])if(savedHole[key]===null&&blackHole[key]===Infinity)savedHole[key]=Infinity;return savedHole})():null,enemies:JSON.parse(JSON.stringify(enemies||[])),natureDrones:JSON.parse(JSON.stringify(natureDrones||[])),enemyShots:JSON.parse(JSON.stringify(enemyShots||[])),bullets:JSON.parse(JSON.stringify(bullets||[])),lasers:JSON.parse(JSON.stringify(lasers||[])),xpDrops:JSON.parse(JSON.stringify(xpDrops||[])),portals:JSON.parse(JSON.stringify(portals||[])),environmentHazards:JSON.parse(JSON.stringify(environmentHazards||[])),defenseShip:defenseShip?JSON.parse(JSON.stringify(defenseShip)):null,cargoRoute:cargoRoute?JSON.parse(JSON.stringify(cargoRoute)):null,escortRoute:escortRoute?JSON.parse(JSON.stringify(escortRoute)):null,objectiveNodes:JSON.parse(JSON.stringify(objectiveNodes||[])),keyNodes:JSON.parse(JSON.stringify(keyNodes||[])),keyMaze:keyMaze?JSON.parse(JSON.stringify(keyMaze)):null,challengeModifier:challengeModifier?JSON.parse(JSON.stringify(challengeModifier)):null,hazardSpawnTimer,hazardHitCooldown,objectiveClearing,collapseTimer,collapseAge,roomTypeName:roomType,checkpointState:state}}};
 saveData.lastWorld=currentWorld;persist();
}

function start(resumeSavedRun=false){
 movement.clear(true);
 const unshownDelivery=(saveData.pendingVoidWeaponRewards||[])[0];if(unshownDelivery){showVoidWeaponDelivery(unshownDelivery,()=>start(resumeSavedRun));return;}
 // Release the world-selection preview as soon as gameplay starts; previews are procedural canvas effects, not reusable run assets.
 hoveredWorldPreview=null;
 environmentHazards=[];hazardSpawnTimer=3.5;hazardHitCooldown=0;escortRoute=null;objectiveNodes=[];keyNodes=[];keyMaze=null;challengeModifier=null;featherTraps=[];roomDialogueShown=new Set();
 const checkpoint=resumeSavedRun&&saveData.campaignCheckpoint&&Number(saveData.campaignCheckpoint.world)===currentWorld?saveData.campaignCheckpoint:null;
 if(!resumeSavedRun)saveData.campaignCheckpoint=null;
 if(!resumeSavedRun)saveData.totalRuns=(saveData.totalRuns||0)+1;
 persist();player=newPlayer();resetCompanionCombatRuntime();bullets=[];lasers=[];lightningArcs=[];enemyShots=[];enemies=[];particles=[];damageTexts=[];xpDrops=[];portals=[];blackHole=null;
 room=checkpoint?Math.max(1,Math.min(world().rooms,Number(checkpoint.room)||1)):1;cleared=checkpoint?Math.max(0,Number(checkpoint.cleared)||room-1):0;
 kills=0;energy=0;shards=0;level=1;xp=0;xpNext=30;levelUpsPending=0;coreEvolutionQueue=[];pendingPortalReveal=false;pendingWorldComplete=false;pendingTutorialAdvance=false;stageXpEarned=0;stageXpCap=24;dash=0;dashCooldown=0;dashTrails=[];shopVisits=0;ultFx=[];skillMissiles=[];skillFx=[];ultLevel=0;ultCastFlash=0;build=[];core=null;element=null;
 roomPlan=checkpoint?.runState?.roomPlan?.length?checkpoint.runState.roomPlan:makeRoomPlan();
 const saved=checkpoint?.runState;
 if(saved&&saved.coreId&&Array.isArray(saved.build)&&saved.player&&typeof saved.player==='object'){
  const savedCore=cores.find(item=>item.id===saved.coreId);
  if(savedCore){core=savedCore;element=nativeElementForCore(savedCore.id);player=Object.assign(newPlayer(),saved.player);player.core=core;player.element=element;const restoredWeaponBonus=getVoidWeaponBonuses(saveData,core.id);player.voidWeaponPassive=restoredWeaponBonus.signaturePassive?.effectId||null;player.voidWeaponRefinementLevel=restoredWeaponBonus.refinementLevel||0;player.voidWeaponRank=restoredWeaponBonus.signaturePassive?.rank||0;player.voidWeaponDamageBonus=restoredWeaponBonus.stats.damage||0;if(!player.voidWeaponStatBonusesApplied){player.damage*=1+(restoredWeaponBonus.stats.atkPct||0)+(restoredWeaponBonus.stats.damage||0);player.critChance=Math.min(.95,(player.critChance||0)+(restoredWeaponBonus.stats.critChance||0));player.critDamage=(player.critDamage||1.8)+(restoredWeaponBonus.stats.critDamage||0);player.fireRate=(player.fireRate||1)*(1+(restoredWeaponBonus.stats.fireRate||0));player.maxHp=Math.round((player.maxHp||100)*(1+(restoredWeaponBonus.stats.hpPct||0)));player.hp=Math.min(player.hp||player.maxHp,player.maxHp);player.armor=Math.round((player.armor||0)*(1+(restoredWeaponBonus.stats.armorPct||0)));player.voidWeaponStatBonusesApplied=true;}build=saved.build;level=Math.max(1,Number(saved.level)||1);xp=Math.max(0,Number(saved.xp)||0);xpNext=Math.max(30,Number(saved.xpNext)||30);shards=Math.max(0,Number(saved.shards)||0);energy=Math.max(0,Number(saved.energy)||0);kills=Math.max(0,Number(saved.kills)||0);ultLevel=Math.max(0,Number(saved.ultLevel)||0);shopVisits=Math.max(0,Number(saved.shopVisits)||0);stageXpEarned=Math.max(0,Number(saved.stageXpEarned)||0);stageXpCap=Math.max(1,Number(saved.stageXpCap)||24);}
 }
 enterRoom();
 if(saved&&core){
  // enterRoom initializes a fresh encounter and clears temporary effects, so reapply the exact saved player state afterward.
  player=Object.assign(newPlayer(),saved.player);player.core=core;player.element=element;const restoredWeaponBonus=getVoidWeaponBonuses(saveData,core.id);player.voidWeaponPassive=restoredWeaponBonus.signaturePassive?.effectId||null;player.voidWeaponRefinementLevel=restoredWeaponBonus.refinementLevel||0;player.voidWeaponRank=restoredWeaponBonus.signaturePassive?.rank||0;player.voidWeaponDamageBonus=restoredWeaponBonus.stats.damage||0;if(!player.voidWeaponStatBonusesApplied){player.damage*=1+(restoredWeaponBonus.stats.atkPct||0)+(restoredWeaponBonus.stats.damage||0);player.critChance=Math.min(.95,(player.critChance||0)+(restoredWeaponBonus.stats.critChance||0));player.critDamage=(player.critDamage||1.8)+(restoredWeaponBonus.stats.critDamage||0);player.fireRate=(player.fireRate||1)*(1+(restoredWeaponBonus.stats.fireRate||0));player.maxHp=Math.round((player.maxHp||100)*(1+(restoredWeaponBonus.stats.hpPct||0)));player.hp=Math.min(player.hp||player.maxHp,player.maxHp);player.armor=Math.round((player.armor||0)*(1+(restoredWeaponBonus.stats.armorPct||0)));player.voidWeaponStatBonusesApplied=true;}
  const ws=saved.worldState;
  if(ws&&typeof ws==='object'){
   roomTime=Number(ws.roomTime)||0;spawnTimer=Number(ws.spawnTimer)||.8;roomKills=Number(ws.roomKills)||0;
   roomType=ws.roomType||roomType;roomObjective=ws.roomObjective||roomObjective;
   blackHole=ws.blackHole?JSON.parse(JSON.stringify(ws.blackHole)):blackHole;if(blackHole?.inactive){if(blackHole.hp==null)blackHole.hp=Infinity;if(blackHole.maxHp==null)blackHole.maxHp=Infinity;if(blackHole.fire==null)blackHole.fire=Infinity;if(blackHole.gravityTick==null)blackHole.gravityTick=Infinity;}
   enemies=Array.isArray(ws.enemies)?JSON.parse(JSON.stringify(ws.enemies)):[];
   natureDrones=Array.isArray(ws.natureDrones)?JSON.parse(JSON.stringify(ws.natureDrones)):[];player.natureDrones=natureDrones;
   enemyShots=Array.isArray(ws.enemyShots)?JSON.parse(JSON.stringify(ws.enemyShots)):[];
   bullets=Array.isArray(ws.bullets)?JSON.parse(JSON.stringify(ws.bullets)):[];
   lasers=Array.isArray(ws.lasers)?JSON.parse(JSON.stringify(ws.lasers)):[];
   xpDrops=Array.isArray(ws.xpDrops)?JSON.parse(JSON.stringify(ws.xpDrops)):[];
   portals=Array.isArray(ws.portals)?JSON.parse(JSON.stringify(ws.portals)):[];
   environmentHazards=Array.isArray(ws.environmentHazards)?JSON.parse(JSON.stringify(ws.environmentHazards)):[];
   defenseShip=ws.defenseShip?JSON.parse(JSON.stringify(ws.defenseShip)):null;
   cargoRoute=ws.cargoRoute?JSON.parse(JSON.stringify(ws.cargoRoute)):null;
   escortRoute=ws.escortRoute?JSON.parse(JSON.stringify(ws.escortRoute)):null;objectiveNodes=Array.isArray(ws.objectiveNodes)?JSON.parse(JSON.stringify(ws.objectiveNodes)):[];keyNodes=Array.isArray(ws.keyNodes)?JSON.parse(JSON.stringify(ws.keyNodes)):[];keyMaze=ws.keyMaze?JSON.parse(JSON.stringify(ws.keyMaze)):null;
   if(keyMaze)keyMaze.keys=keyNodes;
   // Pre-scaling saves lack dimensions. A centered maze preserves both extents.
   if(ws.width&&ws.height)reflowRoom(ws.width,ws.height);
   else if(keyMaze)reflowRoom(keyMaze.ox*2+keyMaze.cols*keyMaze.cell,keyMaze.oy*2+keyMaze.rows*keyMaze.cell);
   challengeModifier=ws.challengeModifier?JSON.parse(JSON.stringify(ws.challengeModifier)):null;
   hazardSpawnTimer=Number(ws.hazardSpawnTimer)||3.5;hazardHitCooldown=Number(ws.hazardHitCooldown)||0;
   // A campaign-menu save is taken from a paused active room. Never resume into a stale room-clear/collapse state.
   objectiveClearing=!!ws.objectiveClearing;collapseTimer=Number(ws.collapseTimer)||0;collapseAge=Number(ws.collapseAge)||0;pendingPortalReveal=!!ws.pendingPortalReveal;pendingWorldComplete=!!ws.pendingWorldComplete;
  }
  state='playing';hideModal();updateUI();last=performance.now();notify(saved.worldState?'RUN RESTORED · ROOM STATE RECOVERED':'RUN RESTORED · CORE, STATS AND BUILD RECOVERED');
 }
 else showCoreSelection();
}

function makeRoomPlan(){
 if(currentWorld===-1)return [null,'horde','horde','horde','horde'];
 const total=world().rooms,plan=Array(total+1).fill('singularity');
 // Encounter pacing is deliberately authored in four acts: teach, vary, combine, then test mastery.
 // Boss rooms remain fixed milestones. Each act introduces mechanics before asking players to handle them under pressure.
 const acts={
  early:['singularity','singularity','horde','singularity'],
  standard:['horde','defense','cargo','survival','singularity','horde'],
  advanced:['ambush','escort','multiObjective','defense','cargo','horde','survival'],
  elite:['lockdown','challenge','ambush','escort','multiObjective','challenge']
 };
 let previous='';
 const choose=(pool)=>{let options=pool.filter(type=>type!==previous);if(!options.length)options=pool;const type=pick(options);previous=type;return type;};
 for(let n=1;n<=total;n++){
  if([5,10,15].includes(n)){plan[n]='miniboss';previous='miniboss';continue;}
  if(n===total){plan[n]='finalboss';continue;}
  let pool;
  if(n<=4)pool=acts.early;
  else if(n<=9)pool=acts.standard;
  else if(n<=14)pool=acts.advanced;
  else pool=acts.elite;
  // Seed a recognizable ramp: early rooms teach the core loop; advanced objectives arrive only after the first miniboss.
  if(n===1)plan[n]='singularity';
  else if(n===2)plan[n]='horde';
  else if(n===3)plan[n]='singularity';
  else if(n===4)plan[n]='horde';
  else plan[n]=choose(pool);
 }
 // Keep the fixed milestones readable and guarantee at least one introduction to each advanced objective by the late game.
 if(total>=20){plan[16]='lockdown';plan[18]='challenge';plan[19]='multiObjective';}
 return plan;
}

function restorePhaseFlowStats(){if(!player)return;if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)player.fireRate=player.phaseFlowBaseRate;player.phaseFlowCritBonus=0;player.phaseFlowBaseCrit=null;player.phaseFlowBaseRate=null;player.phaseFlowBaseSpeed=null;player.skillShield=0;player.skillShieldHp=0;player.skillShieldMax=0;}

function clearAuralisRoomEffects(){if(core?.id!=='remielle'||!player)return;restorePhaseFlowStats();player.skillActive=0;player.phaseFlowTick=0;skillFx=skillFx.filter(fx=>fx.type!=='lightLance');updateUI();}

function roomTypeName(){return ({singularity:'SINGULARITY HUNT',miniboss:'MINI-BOSS ENCOUNTER',finalboss:'FINAL BOSS',horde:'HOSTILE SWARM',defense:'SHIP DEFENSE',cargo:'CARGO RUN',survival:'SURVIVAL',ambush:'AMBUSH WAVES',escort:'SHIP ESCORT',multiObjective:'BEACON CONTROL',lockdown:'KEY HUNT',challenge:'HIGH-RISK CHALLENGE'})[roomType]||'COMBAT'}

function clearFlashRoomEffects(){if(player){player.flashFieldTimer=0;player.flashFieldTick=0;player.flashLinkTimer=0;player.flashLinkTargets=[];}for(const e of enemies){e.flashLinkedUntil=0;e.flashLinkGroup=[];e.stunned=0;}lightningArcs=[];skillFx=skillFx.filter(fx=>!['flashLinkPulse','flashStun'].includes(fx.type));}

function clearNatureRoomEffects(){skillFx=skillFx.filter(fx=>!['natureVine','natureRay','vineLeaf','vineImpact','natureHeal','natureMuzzle','natureDroneVine','natureOverdrive','natureOverdrivePulse'].includes(fx.type));bullets=bullets.filter(b=>!b.natureDroneShot&&!b.natureDroneVine);damageTexts=damageTexts.filter(d=>!String(d.text||'').includes('HP'));}

function completeObjectiveRoom(){if(state!=='playing'||objectiveClearing)return;if(roomType==='challenge'&&challengeModifier){addShards(challengeModifier.bonusShards);notify(`CONTRACT CLEARED · +${challengeModifier.bonusShards} BONUS SHARDS`);}objectiveClearing=true;clearFxType=roomType;clearAuralisRoomEffects();clearFlashRoomEffects();clearNatureRoomEffects();state='collapse';collapseTimer=1.15;collapseAge=0;pendingPortalReveal=false;enemies=[];enemyShots=[];bullets=[];lasers=[];addEnergy(15);blackHole={x:W/2,y:H/2,r:8,baseR:8,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,isObjectiveClear:true,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};notify('OBJECTIVE COMPLETE · +15 ENERGY');for(let i=0;i<32;i++)burst(W/2+rand(-50,50),H/2+rand(-40,40),pick(['#72f6ff','#83ffc5','#ffe38a']),2)}

function failDefense(){if(state==='dead')return;state='dead';saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);persist();showModal('ESCORT DESTROYED','SHIP LOST','The ship was destroyed before the defense timer expired. The void has a truly terrible logistics department.',[{glyph:'↻',title:'REBOOT PARTICLE',desc:'Start a new run with a fresh core and build.',action:()=>{run++;start()}}])}

function clearRoomProjectiles(){bullets.length=0;lasers.length=0;enemyShots.length=0;skillMissiles.length=0;lightningArcs.length=0;particles.length=0;damageTexts.length=0;skillFx=[];ultFx=[];featherTraps=[];}

function enterRoom(){
 movement.clear();
 combatVisuals.reset();
 // Start each new room from the edge selected when the core entered the portal.
 if(player){
  const entry=player.portalEntryEdge?{edge:player.portalEntryEdge}:randomCoreEdge(),pad=(player.r||12)+10;
  player.portalEntryEdge=null;
  player.roomEntry={elapsed:0,duration:.72,startX:entry.edge==='left'?-pad:entry.edge==='right'?W+pad:entry.edge==='top'?W/2:entry.edge==='bottom'?W/2:entry.x,startY:entry.edge==='top'?-pad:entry.edge==='bottom'?H+pad:entry.edge==='left'||entry.edge==='right'?H/2:entry.y,targetX:W/2,targetY:H/2};
  player.x=player.roomEntry.startX;player.y=player.roomEntry.startY;
 }
 // Room transitions must always release Aether's Black Sun auto-attack lock from the previous room.
 shootCd=0;if(player)player.voidWeaponOnPrimaryAttack=null;
 if(currentWorld>=0&&room===10){
  const evidence=corporateMemos.find(entry=>entry.worldIndex===currentWorld&&entry.unlockRoom===10);
  if(evidence&&!saveData.storyProgress.recoveredFiles.includes(evidence.id)){
   saveData.storyProgress.recoveredFiles.push(evidence.id);persist();
   if(typeof toast==='function')toast('CLASSIFIED RECORD RECOVERED');
  }
 }companionCombatState.projectiles=[];roomCombatStats={damageDealt:0,healingReceived:0,damageReceived:0,companionDamageDealt:0,companionHealing:0,companionShieldAbsorbed:0,companionDamagePrevented:0,companionExecutions:0,companionBarrierGranted:0};combatStatsDirty=true;clearRoomProjectiles();clearFlashRoomEffects();clearAuralisRoomEffects();clearNatureRoomEffects();featherTraps=[];remielleFeathersSpawnedThisRoom=0;skillFx=[];ultFx=[];if(player){if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)restorePhaseFlowStats();if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}player.natureUltBuffTimer=0;player.natureOverdrive=0;player.natureUltDamageMult=1;player.natureUltRateMult=1;player.natureUltHealMult=1;player.frostStormTimer=0;player.frostStormTick=0;player.frostStormPower=1;player.flashFieldTimer=0;player.flashFieldTick=0;player.flashFieldPower=1;player.voidflareDotTimer=0;player.voidflareDotDps=0;player.voidflareDotTick=0;player.ultHaste=0;if(core?.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){player.maxHp+=player.bloodlettingMaxHpPenalty;player.bloodlettingMaxHpPenalty=0;player.bloodlettingTimer=0;player.hp=Math.min(player.hp,player.maxHp);}player.vengeanceUltTimer=0;player.vengeanceShieldHp=0;player.vengeanceShieldCap=0;player.vengeanceShieldDuration=0;player.skillActive=0;player.skillShield=0;player.skillShieldHp=0;player.skillShieldMax=0;player.inv=0;player.bound=0;player.frozen=0;player.slow=0;player.burn=0;player.burnDps=0;player.burnTick=0;player.natureBind=0;player.natureOverdriveBind=0;player.flashFieldTimer=0;player.flashLinkTimer=0;player.flashLinkTargets=[];}stageXpEarned=0;stageXpCap=Math.max(36,Math.round(xpRequired(level)*1.25));portals=[];clearRoomProjectiles();enemies=[];roomTime=0;spawnTimer=.8;objectiveClearing=false,pendingCoreSkill=false,clearFxType='singularity';roomKills=0;defenseShip=null;cargoRoute=null;escortRoute=null;objectiveNodes=[];keyNodes=[];challengeModifier=null;const miniBossRoom=currentWorld!==-1&&[5,10,15].includes(room),finalBossRoom=currentWorld!==-1&&room===20;roomType=miniBossRoom?'miniboss':finalBossRoom?'finalboss':(roomPlan[room]||'singularity');const coreActive=['singularity','miniboss','finalboss'].includes(roomType);roomObjective={type:roomType,kills:0,target:currentWorld===-1?([0,2,3,3,4][room]||3):roomType==='ambush'?12+Math.ceil(room*.65)+currentWorld*2:10+Math.ceil(room*1.1)+currentWorld*2+Math.floor(Math.max(0,level-1)/8),duration:['survival','escort'].includes(roomType)?(currentWorld===-1?22:30+Math.min(15,room*.35)):currentWorld===-1?18:35,progress:0,bonus:0};const lateStageCoreFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;const coreHp=Math.round((finalBossRoom?1850+currentWorld*420:135+room*17)*(1+(level-1)*.078)*(1+currentWorld*.18+Math.pow(currentWorld,2)*.012)*(1+room*.022+Math.pow(room,1.2)*.003+Math.pow(room/20,2)*.08)*(currentWorld===-1?1:finalBossRoom?2.4:miniBossRoom?2.0:(2.5+currentWorld*.75)*(room>=10?1.35:1))*lateStageCoreFactor);if(coreActive){const progression=1+Math.max(0,level-1)*.035+Math.max(0,cleared)*.012;blackHole={x:rand(170,W-170),y:rand(120,H-120),r:finalBossRoom?43:19,baseR:finalBossRoom?43:19,hp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),maxHp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),spin:0,elite:finalBossRoom||miniBossRoom,isFinalBoss:finalBossRoom,fire:finalBossRoom?.95:miniBossRoom?1.15:1.6,gravityTick:finalBossRoom?.9:1.2,age:0,kills:0,dangerRadius:finalBossRoom?220:miniBossRoom?190:172,shieldHp:0,shieldMax:0,shieldRecasts:0,shieldCooldown:rand(10,14),singularityShieldTimer:rand(8,12),singularityShieldActive:0,halfHpMinionsSpawned:false,minionTimer:2.8,bossPhase:1,breakVulnerable:0,breakRecover:0,breakMaxHp:Math.round(coreHp*(.18+currentWorld*.025)),breakHp:Math.round(coreHp*(.18+currentWorld*.025)),debuffTimer:5,variant:(room===5?0:room===10?1:2)};}else{blackHole={x:-1000,y:-1000,r:1,baseR:1,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};}if(hardModeActive()&&blackHole&&!blackHole.inactive&&Number.isFinite(blackHole.hp)){blackHole.hp=Math.round(blackHole.hp*1.65);blackHole.maxHp=blackHole.hp;blackHole.dangerRadius*=1.12;blackHole.fire=Math.max(.55,(blackHole.fire||1)*.82);blackHole.gravityTick=Math.max(.55,(blackHole.gravityTick||1)*.82);}if(roomType==='defense'||roomType==='escort')defenseShip={x:W*.5,y:H*.5,r:22,hp:currentWorld===-1?900:roomType==='escort'?560:420,maxHp:currentWorld===-1?900:roomType==='escort'?560:420};if(hardModeActive()&&defenseShip){defenseShip.hp=Math.round(defenseShip.hp*1.35);defenseShip.maxHp=defenseShip.hp;}if(roomType==='escort'){escortRoute={points:[{x:W*.18,y:H*.25},{x:W*.82,y:H*.25},{x:W*.82,y:H*.75},{x:W*.18,y:H*.75},{x:W*.5,y:H*.5}],index:0,speed:Math.max(34,Math.min(W,H)*.13)};roomObjective.duration=currentWorld===-1?22:42;}if(roomType==='cargo')cargoRoute=createCargoRoute(0,currentWorld===-1?3:10);if(roomType==='multiObjective'){objectiveNodes=Array.from({length:3},(_,i)=>({x:W*(.22+i*.28),y:H*(i===1?.72:.30),r:25,progress:0,captured:false,label:['A','B','C'][i],color:['#72f6ff','#ffe38a','#c29aff'][i]}));roomObjective.target=3;}if(roomType==='lockdown'){keyMaze=createKeyMaze();keyNodes=keyMaze.keys;roomObjective.target=3;}if(roomType==='challenge'){challengeModifier=pick([{name:'OVERCHARGED',enemyHp:1.18,enemyDamage:1.48,bonusShards:110+room*5},{name:'FRAGILE REALITY',enemyHp:1.55,enemyDamage:1.15,bonusShards:120+room*5},{name:'NO SAFE ZONE',enemyHp:1.28,enemyDamage:1.30,bonusShards:130+room*5}]);roomObjective.target=8+Math.floor(room/4)+Math.max(0,currentWorld);roomObjective.kills=0;roomObjective.bonus=challengeModifier.bonusShards;}player.x=W/2;player.y=H/2;if(player.roomEntry){player.x=player.roomEntry.startX;player.y=player.roomEntry.startY;}if(roomType==='lockdown'&&keyMaze){
  if(player.roomEntry){
   player.roomEntry.targetX=keyMaze.start.x;
   player.roomEntry.targetY=keyMaze.start.y;
  }else{player.x=keyMaze.start.x;player.y=keyMaze.start.y;}
 }
 player.inv=1.5;if(currentWorld===-1&&room===4)energy=100;if(miniBossRoom)spawnMiniBoss();if(finalBossRoom)notify(`${world().name} · FINAL BOSS: ${world().boss}`);else if(miniBossRoom)notify(`${world().name} · MINI-BOSS DETECTED`);else if(roomType==='singularity')notify(`${world().name} · GRAVITY WELL DETECTED`);else if(roomType==='horde')notify(currentWorld===-1?`TRAINING DRILL ${room}/4 · PRACTICE AND CLEAR THE DRONES`:`CLEAR THE SWARM · ELIMINATE ${roomObjective.target} HOSTILES`);else if(roomType==='defense')notify('SHIP DEFENSE · SURVIVE FOR 35 SECONDS');else if(roomType==='cargo')notify('CARGO RUN · COMPLETE 10 SHIP-TO-SHIP DELIVERIES');else if(roomType==='survival')notify(`SURVIVE FOR ${roomObjective.duration} SECONDS`);else if(roomType==='ambush')notify(`AMBUSH · ELIMINATE ${roomObjective.target} HOSTILES`);else if(roomType==='escort')notify(`SHIP ESCORT · REACH ALL ${escortRoute.points.length} WAYPOINTS`);else if(roomType==='multiObjective')notify('BEACON CONTROL · CAPTURE ALL 3 BEACONS');else if(roomType==='lockdown')notify('KEY HUNT · FIND ALL 3 ACCESS KEYS');else if(roomType==='challenge')notify(`HIGH-RISK CONTRACT · ${challengeModifier.name} · ELIMINATE ${roomObjective.target} HOSTILES · BONUS ${challengeModifier.bonusShards} SHARDS`);$('phase').textContent=`W${currentWorld+1} · RUN ${String(run).padStart(2,'0')} · ${String(room).padStart(2,'0')}/${world().rooms}`;if(currentWorld===-1&&player&&core)showTutorialTip()}

function createKeyMaze(){const cols=15,rows=9,cell=mazeCellSize(W,H,cols,rows),ox=Math.round((W-cols*cell)/2),oy=Math.round((H-rows*cell)/2);const grid=Array.from({length:rows},()=>Array(cols).fill(1)),stack=[[1,1]];grid[1][1]=0;while(stack.length){const [x,y]=stack[stack.length-1],dirs=[[0,-2],[2,0],[0,2],[-2,0]].sort(()=>Math.random()-.5),next=dirs.map(([dx,dy])=>[x+dx,y+dy,dx,dy]).find(([nx,ny])=>nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===1);if(!next){stack.pop();continue;}const [nx,ny,dx,dy]=next;grid[y+dy/2][x+dx/2]=0;grid[ny][nx]=0;stack.push([nx,ny]);}const walls=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x])walls.push({x:ox+x*cell,y:oy+y*cell,w:cell,h:cell});const start={x:ox+cell*1.5,y:oy+cell*1.5};const queue=[[1,1,0]],seen=new Set(['1,1']),reachable=[];while(queue.length){const [x,y,d]=queue.shift();if(grid[y]?.[x]===0)reachable.push({x,y,d});for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===0&&!seen.has(k)){seen.add(k);queue.push([nx,ny,d+1]);}}}reachable.sort((a,b)=>b.d-a.d);const picks=[reachable[Math.floor(reachable.length*.18)],reachable[Math.floor(reachable.length*.52)],reachable[0]].filter(Boolean);const keys=picks.map((p,i)=>({x:ox+(p.x+.5)*cell,y:oy+(p.y+.5)*cell,r:10,collected:false,index:i+1}));return {cols,rows,cell,ox,oy,walls,start,keys};}

function mazeBlocked(x,y,r){if(roomType!=='lockdown'||!keyMaze)return false;for(const wall of keyMaze.walls){const nx=Math.max(wall.x,Math.min(x,wall.x+wall.w)),ny=Math.max(wall.y,Math.min(y,wall.y+wall.h));if((x-nx)**2+(y-ny)**2<(r+1)*(r+1))return true;}return false;}

function spawnEnemy(){if(currentWorld===-1&&enemies.filter(e=>e.hp>0).length>=([0,2,2,3,3][room]||3))return false;let side=Math.floor(Math.random()*4),x=side===0?0:side===1?W:rand(0,W),y=side===2?0:side===3?H:rand(0,H);if(Math.hypot(x-player.x,y-player.y)<150){x=x<W/2?W:0;y=rand(0,H)}const allEnemySpecs=world().enemies;let enemyPool;if(currentWorld===-1){const tutorialMaxRoleIndex=room<=2?1:room===3?2:room===4?3:room===5?5:allEnemySpecs.length-1;enemyPool=allEnemySpecs.slice(0,tutorialMaxRoleIndex+1);}else{const roleUnlockRoom={chaser:1,runner:1,shooter:1,tank:5,hunter:8,artillery:11,rammer:14,warden:17};enemyPool=allEnemySpecs.filter(spec=>(roleUnlockRoom[spec.role]??20)<=room);if(room>=20)enemyPool=allEnemySpecs;}const spec=pick(enemyPool);const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;const lateSpeedFactor=currentWorld===-1||room<10?1:1.05+(room-10)*.012;const nexusUpgrades=saveData.coreUpgrades||{};const nexusThreatBonus=Math.min(.42,(Number(nexusUpgrades.atk)||0)*.035+(Number(nexusUpgrades.rate)||0)*.018+(Number(nexusUpgrades.hull)||0)*.012+(Number(nexusUpgrades.armor)||0)*.012+(Number(nexusUpgrades.speed)||0)*.01);const runThreatBonus=Math.min(.24,Math.max(0,level-1)*.006);const scale=(1+room*.078+(level-1)*.07+Math.pow(room/20,2)*.08)*(currentWorld===-1?.48:(1+currentWorld*.19+Math.pow(currentWorld,2)*.018))*(1+nexusThreatBonus+runThreatBonus)*lateStageFactor*(challengeModifier?.enemyHp||1);const baseHp=['tank','warden'].includes(spec.role)?48+room*3.2:['shooter','artillery'].includes(spec.role)?34+room*2.5:29+room*2.2;const hp=Math.round(baseHp*scale*spec.hp);const speedBase=({shooter:58,artillery:48,tank:rand(42,55),warden:47,rammer:rand(65,78),hunter:rand(112,132),runner:rand(105,124)})[spec.role]??rand(72,94);const damageBase=({tank:22,warden:15,shooter:12,artillery:16,runner:15,hunter:16,rammer:21})[spec.role]??17;const enemy={id:'enemy-'+Math.random().toString(36).slice(2),x,y,r:['tank','warden'].includes(spec.role)?12:['shooter','artillery'].includes(spec.role)?9:8,hp,maxHp:hp,speed:(speedBase+room*(['tank','warden'].includes(spec.role)?.5:1.2))*spec.speed*(currentWorld===-1?.78:(1+Math.min(.28,level*.008)+room*.001+currentWorld*.018))*lateSpeedFactor,damage:damageBase*(1+room*.021+(level-1)*.028+Math.pow(room/20,2)*.045)*(currentWorld===-1?.42:(1+currentWorld*.065+Math.pow(currentWorld,2)*.012))*(1+Math.min(.22,nexusThreatBonus*.55+runThreatBonus*.45))*lateDamageFactor*spec.damage*(challengeModifier?.enemyDamage||1),type:spec.type,role:spec.role,color:spec.color,cd:rand(.8,1.6),slow:0,burn:0,frostStacks:0,frozen:0,telegraph:0,shieldHp:0,shieldMax:0,shieldPulse:rand(.5,1.6),chargeTime:0,chargeWindup:0,chargeX:0,chargeY:0,chargeVx:0,chargeVy:0};if(roomType==='challenge'){enemy.isElite=true;enemy.hp=Math.round(enemy.hp*2.15);enemy.maxHp=enemy.hp;enemy.damage*=1.7;enemy.speed*=1.12;enemy.shieldMax=Math.round(enemy.hp*.22);enemy.shieldHp=enemy.shieldMax;}if(hardModeActive()){enemy.hp=Math.round(enemy.hp*1.65);enemy.maxHp=enemy.hp;enemy.damage*=1.35;enemy.speed*=1.12;enemy.hardShieldTimer=rand(5,9);enemy.hardShieldActive=0;enemy.hardShieldCycle=rand(11,15);}enemies.push(enemy)}

function spawnBossMinion(kind='mini'){if(!player||!blackHole||enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length>=20)return;const angle=rand(0,Math.PI*2),radius=rand(90,155),x=Math.max(18,Math.min(W-18,blackHole.x+Math.cos(angle)*radius)),y=Math.max(18,Math.min(H-18,blackHole.y+Math.sin(angle)*radius));const scale=(1+room*.065+Math.max(0,level-1)*.055)*(1+Math.max(0,currentWorld)*.16);const hp=Math.round((kind==='boss'?48:35)*scale*(kind==='boss'?10:8)),worldColors=['#ff865f','#80eaff','#8bffc7','#d5a0ff'];const guardian={id:'guardian-minion-'+Math.random().toString(36).slice(2),x,y,r:kind==='boss'?10:9,hp,maxHp:hp,speed:(kind==='boss'?115:96)*(1+Math.max(0,currentWorld)*.08),damage:(kind==='boss'?16:12)*(1+room*.018+Math.max(0,level-1)*.025)*(1+Math.max(0,currentWorld)*.09),type:kind==='boss'?'SINGULARITY GUARD':'CORE WARDEN',role:'hunter',color:worldColors[Math.max(0,currentWorld)]||'#d5a0ff',cd:rand(.6,1.2),slow:0,burn:0,frostStacks:0,frozen:0,telegraph:0,shieldHp:0,shieldMax:0,guardianMinion:true};if(hardModeActive()){guardian.hp=Math.round(guardian.hp*1.65);guardian.maxHp=guardian.hp;guardian.damage*=1.35;guardian.speed*=1.12;guardian.hardShieldTimer=rand(5,9);guardian.hardShieldActive=0;guardian.hardShieldCycle=rand(11,15);}enemies.push(guardian);burst(x,y,worldColors[Math.max(0,currentWorld)]||'#d5a0ff',9);sfx('portal');}

function applyWorldBossDebuff(bh){if(!player||!bh)return;const worldIndex=Math.max(0,currentWorld);if(worldIndex===0){player.burn=Math.max(player.burn||0,3.5);player.burnDps=Math.max(player.burnDps||0,Math.max(4,player.maxHp*.025));burst(player.x,player.y,'#ff9c65',12);notify('BOSS CURSE · IGNITED');}else if(worldIndex===1){player.frozen=Math.max(player.frozen||0,1.1);player.slow=Math.max(player.slow||0,2.4);burst(player.x,player.y,'#8cecff',14);notify('BOSS CURSE · FROSTBOUND');}else if(worldIndex===2){player.bound=Math.max(player.bound||0,1.8);burst(player.x,player.y,'#8bffc7',14);notify('BOSS CURSE · ROOT BIND');}else{const angle=Math.atan2(player.y-bh.y,player.x-bh.x);for(let i=0;i<3;i++){const a=angle+(i-1)*.32;enemyShots.push({x:bh.x+Math.cos(a)*bh.r,y:bh.y+Math.sin(a)*bh.r,vx:Math.cos(a)*235,vy:Math.sin(a)*235,r:6,life:4,color:'#d6a0ff',homing:true,turnRate:2.2,damage:18+currentWorld*4});}burst(bh.x,bh.y,'#d6a0ff',12);notify('BOSS CURSE · HOMING MISSILES');}sfx('damage');}

function spawnMiniBoss(){const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;const hp=Math.round((620+room*58+Math.pow(room,1.2)*2)*(1+(level-1)*.078)*(1+currentWorld*.22+Math.pow(currentWorld,2)*.012)*lateStageFactor);const colors=['#ff754f','#78eaff','#86ffc2','#d4a0ff'];const names=['CINDER JUGGERNAUT','CRYO WARDEN','VERDANT EXECUTIONER','RIFT COLOSSUS'];const color=colors[currentWorld]||'#d4a0ff';const miniBoss={id:'miniboss-'+currentWorld+'-'+room+'-'+Math.random().toString(36).slice(2),x:player.x<W/2?W-70:70,y:rand(90,H-90),r:23,hp,maxHp:hp,speed:(48+room*.7+currentWorld*5)*(1+Math.min(.15,(level-1)*.004)+currentWorld*.025)*(currentWorld!==-1&&room>=10?1.05+(room-10)*.012:1),damage:(24+room*.65+currentWorld*5)*(1+(level-1)*.025)*(1+currentWorld*.04)*lateDamageFactor,type:names[currentWorld]||'VOID CHAMPION',role:'miniboss',isMiniBoss:true,color,cd:1.25,slow:0,burn:0,frostStacks:0,frozen:0,minionTimer:2.2,shieldTriggered:false,shieldHp:0,shieldMax:0,shieldPulse:0,shieldCooldown:rand(7,11),shieldRecasts:0};if(hardModeActive()){miniBoss.hp=Math.round(miniBoss.hp*1.65);miniBoss.maxHp=miniBoss.hp;miniBoss.damage*=1.35;miniBoss.speed*=1.12;}enemies.push(miniBoss);}

function finishPortalRoom(){
 window.portalInteractionActive=false;
 if(roomTransition||portalTransition)return;
 roomTransition={phase:'out',elapsed:0,fadeOut:.22,fadeIn:.38,callback:finishPortalRoomNow};
 state='roomTransition';hideModal();return;
}

function finishPortalRoomNow(){
 window.portalInteractionActive=false;
 if(player&&(player.repairMatrix||0)>0){const restored=Math.min(Math.max(0,player.maxHp-player.hp),8*Math.min(3,player.repairMatrix));if(restored>0){player.hp+=restored;recordCombatMetric('healingReceived',restored);damageTexts.push({x:player.x+rand(-4,4),y:player.y-player.r-10,vx:0,vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#83ffc5',crit:false});burst(player.x,player.y,'#83ffc5',5);}}cleared++;if(currentWorld>=0){saveData.campaignCheckpoint={world:currentWorld,room:Math.min(world().rooms,room+1),cleared:cleared,updatedAt:Date.now()};saveData.lastWorld=currentWorld;persist()}if(room>=world().rooms){saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,world().rooms);saveData.campaignCheckpoint=null;persist();completeWorld();return}room++;enterRoom();saveRunCheckpoint();state='playing';hideModal();last=performance.now();updateUI()}

function continueAfterRoomClear(){
 if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();return;}
 if(pendingPortalReveal){pendingPortalReveal=false;showPortals();return;}
 if(pendingTutorialAdvance){pendingTutorialAdvance=false;if(room>=world().rooms){state='tutorialcomplete';tutorialTipVisible=false;$('tutorialTip').hidden=true;showModal('TRAINING SIMULATION · COMPLETE','YOU ARE READY','', [{title:'RETURN TO WORLD SELECT',glyph:'⌂',color:'#72f6ff',desc:'Confirm to return to campaign select.',action:()=>{if(window.__voidTutorialTypeTimer)clearInterval(window.__voidTutorialTypeTimer);hideModal();state='worldselect';showWorldSelect();}}]);const modal=$('modal'),message='MOVEMENT CALIBRATED. DASH PROTOCOL VERIFIED. CORE SKILL ONLINE. ULTIMATE DISCHARGED. TRAINING COMPLETE. YOUR CAMPAIGN BEGINS NOW.';const desc=modal.querySelector('p');desc.classList.add('tutorial-typewriter');desc.textContent='';if(window.__voidTutorialTypeTimer)clearInterval(window.__voidTutorialTypeTimer);let typeIndex=0;window.__voidTutorialTypeTimer=setInterval(()=>{if(state!=='tutorialcomplete'||!desc.isConnected){clearInterval(window.__voidTutorialTypeTimer);return;}desc.textContent=message.slice(0,++typeIndex);if(typeIndex%3===0)sfx('text');if(typeIndex>=message.length)clearInterval(window.__voidTutorialTypeTimer);},28);return;}room++;enterRoom();state='playing';hideModal();last=performance.now();updateUI();}
}

function randomCoreEdge(){
 const edge=Math.floor(Math.random()*4);
 const pad=(player?.r||12)+10;
 if(edge===0)return {edge:'top',x:W/2,y:pad};
 if(edge===1)return {edge:'bottom',x:W/2,y:H-pad};
 if(edge===2)return {edge:'left',x:pad,y:H/2};
 return {edge:'right',x:W-pad,y:H/2};
}
function showPortals(){
 // Companion access unlocks after clearing World 1, Room 10. Persist before showing the milestone delivery.
 if(currentWorld===0&&room>=10&&!saveData.companionSystemUnlocked){
  const unlock=unlockCompanionSystemAfterClear(saveData,currentWorld,room);
  saveData=unlock.saveData;
  if(unlock.newlyUnlocked){
   persist();
   showModal('NEW SYSTEM UNLOCKED','COMPANION REGISTRY','Your core can now equip one recruited Companion. Companions are obtained through Mystery Deliveries and persist between runs. Open CODEX → COMPANIONS from the campaign menu to manage your collection.',[{glyph:'→',color:'#72f6ff',title:'CONTINUE CAMPAIGN',desc:'Proceed to the room reward and portal selection.',action:()=>showPortals()}]);
   return;
  }
 }
 // Safety net: every campaign milestone must present its delivery before room dialogue.
 if(currentWorld>=0&&[5,10,15,20].includes(room)){
  const milestoneKey=`${currentWorld}:${room}`;
  if(!milestoneDeliveriesPresented.has(milestoneKey)){
   const pending=(saveData.pendingVoidWeaponRewards||[]).find(item=>Number(item.worldId)===Number(currentWorld)&&Number(item.roomNumber)===Number(room));
   let delivery=pending;
   if(!delivery){
    const roll=Math.random();let rarity=null;
    if(roll<.05)rarity='legendary';else if(roll<.17)rarity='unique';else if(roll<.50)rarity='rare';
    if(rarity){const pool=voidWeapons.filter(weapon=>weapon.rarity===rarity);const weapon=pool[Math.floor(Math.random()*pool.length)];const grant=grantVoidWeaponToSave(saveData,weapon.id,1);saveData=grant.saveData;delivery={type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments:grant.convertedFragments||0,worldId:currentWorld,roomNumber:room,claimKey:`fallback:${currentWorld}:${room}:${Date.now()}`};}
    else{const amount=15+currentWorld*5;saveData.coreCurrency=(saveData.coreCurrency||0)+amount;delivery={type:'nexus-fragments',amount,worldId:currentWorld,roomNumber:room,claimKey:`fallback:${currentWorld}:${room}:${Date.now()}`};}
    saveData.pendingVoidWeaponRewards=[...(saveData.pendingVoidWeaponRewards||[]),delivery];persist();
   }
   milestoneDeliveriesPresented.add(milestoneKey);
   showVoidWeaponDelivery(delivery,()=>showPortals());
   return;
  }
 }
 // Portal selection is an in-run canvas state, not a menu. Remove any stale menu back controls.
 document.querySelectorAll('#worldHoloBack,.world-holo-back').forEach(button=>button.remove());
 const dialogueScene=currentWorld>=0?inRunCommsScenes.find(scene=>scene.worldIndex===currentWorld&&scene.room===room):null;
 if(dialogueScene&&!roomDialogueShown.has(room)){
  roomDialogueShown.add(room);
  const evidenceId=['log-ashen-safety','log-cryo-shutdown','log-verdant-vendor','log-event-core-memory'][currentWorld];
  const hasEvidence=saveData.storyProgress.recoveredFiles.includes(evidenceId);
  const sceneForPlay=room===18&&hasEvidence?{...dialogueScene,subtitle:'Recovered evidence has changed the shape of the transmission.',lines:[...dialogueScene.lines,{speaker:'THE CORE',role:'CROSS-REFERENCED RECORD',text:['The containment risk was recorded before deployment. They sent you anyway.','The shutdown request was rejected by every department. The crew paid for their indecision.','The procurement file confirms the savings depended on removing support. The system was left to fail alone.','I followed both preservation and deletion orders. They called the contradiction my malfunction.'][currentWorld]}]}:dialogueScene;
  narrative.play(sceneForPlay,{force:true,markSeen:true,presentation:'field',onComplete:()=>showPortals()});return;
 }
 awardCoreCurrency();
 // Exit toward a random edge, then enter portal selection from the opposite side.
 const exit=randomCoreEdge(),opposite={top:'bottom',bottom:'top',left:'right',right:'left'}[exit.edge];
 player.portalExitEdge=exit.edge;
 player.portalDeparture={elapsed:0,duration:.55,startX:player.x,startY:player.y,targetX:exit.x,targetY:exit.y,edge:exit.edge,arrivalEdge:opposite};
 player.portalArrival=null;
 clearRoomProjectiles();clearAuralisRoomEffects();clearNatureRoomEffects();featherTraps=[];state='portalDepart';blackHole=null;enemies=[];
 const perksInBuild=(build||[]).filter(Boolean);
 const exchangeFrom=perksInBuild.length?pick(perksInBuild):'No existing perk';
 const exchangeOptions=createGeneralPerks().filter(p=>perkAvailable(p));
 const exchangeTo=exchangeOptions.length?pick(exchangeOptions):null;
 const pool=[
  {type:'heal',color:'#83ffc5',glyph:'✚',label:'REPAIR GATE',desc:'Restore 40% of your core hull'},
  {type:'exchange',color:'#d2a0ff',glyph:'⇄',label:'PERK EXCHANGE',desc:exchangeTo?'Exchange '+exchangeFrom+' for '+exchangeTo.title:'No available perk exchange',exchangeFrom,exchangeTo},
  {type:'event',color:'#ff79b8',glyph:'?',label:'ANOMALY',desc:'Choose a cosmic reward'},
  {type:'shop',color:'#b28cff',glyph:'▣',label:'VOID MARKET',desc:'Buy combat perks with Void Shards'},
  {type:'forge',color:'#ffe38a',glyph:'⚒',label:'VOID FORGE',desc:'Rank up owned perks with Void Shards'}
 ];
 const count=Math.floor(rand(2,5)),chosen=[];while(chosen.length<count){const i=Math.floor(Math.random()*pool.length);if(!chosen.includes(pool[i]))chosen.push(pool[i])}
 const portalSpreadX=Math.min(W*.13,190),portalSpreadY=Math.min(H*.14,115);const spots=count===2?[{x:W/2-portalSpreadX*.8,y:H/2},{x:W/2+portalSpreadX*.8,y:H/2}]:count===3?[{x:W/2-portalSpreadX,y:H/2-portalSpreadY},{x:W/2+portalSpreadX,y:H/2-portalSpreadY},{x:W/2,y:H/2+portalSpreadY}]:[{x:W/2-portalSpreadX,y:H/2-portalSpreadY},{x:W/2+portalSpreadX,y:H/2-portalSpreadY},{x:W/2-portalSpreadX,y:H/2+portalSpreadY},{x:W/2+portalSpreadX,y:H/2+portalSpreadY}];
 portals=chosen.map((p,i)=>({...p,...spots[i],r:25,pulse:rand(0,6),age:0}));player.x=W/2;player.y=H/2;player.inv=0;
 selectedPortal=portals[0];hoveredPortal=null;
 $('phase').textContent=`W${currentWorld+1} · ${world().name} · PORTAL SELECT`;updateUI()
}

function beginCoreCollapse(){if(state!=='playing')return;clearFxType='singularity';clearAuralisRoomEffects();clearFlashRoomEffects();clearNatureRoomEffects();state='collapse';collapseTimer=2.45;collapseAge=0;pendingPortalReveal=false;const coreShardReward=blackHole?.isFinalBoss?160:blackHole?.elite?30:18;addShards(coreShardReward);notify(blackHole?.isFinalBoss?`FINAL BOSS DEFEATED · +${coreShardReward} VOID SHARDS`:`SINGULARITY DESTROYED · +${coreShardReward} VOID SHARDS`);for(const orb of xpDrops){orb.life=999;orb.corePull=true;}addEnergy(25);if(blackHole?.elite)kills++;bullets=[];enemyShots=[];supernovaBurst(blackHole.x,blackHole.y,blackHole.r||34,blackHole.isFinalBoss?'#ff79b8':'#bd92ff',!!blackHole.isFinalBoss);notify('SINGULARITY COLLAPSE IMMINENT');}

function beginPortalTransition(portal){
 if(state!=='portal'||portalTransition||roomTransition||!player||!portal)return;
 portals.forEach(candidate=>{candidate.selected=candidate===portal;});
 portalTransition={type:portal.type,portalData:{exchangeFrom:portal.exchangeFrom,exchangeTo:portal.exchangeTo},x:portal.x,y:portal.y,startX:player.x,startY:player.y,color:portal.color||core?.color||'#72f6ff',glyph:portal.glyph||'◉',label:portal.label||'DESTINATION',elapsed:0,travelDuration:1.05,duration:1.62,hold:0,seed:Math.random()*Math.PI*2};
 state='portalTransition';sfx('portal');
}

function enterPortal(type,portalData=null){window.portalInteractionActive=true;state='portal';environmentHazards=[];hazardSpawnTimer=Math.max(1.8,4.2-(Math.max(0,currentWorld)*.35));hazardHitCooldown=0;portals=[];burst(player.x,player.y,'#72f6ff',12);if(type==='heal'){const healed=restoreHull(Math.ceil(player.maxHp*.4));updateUI();showModal('REPAIR GATE','CORE RESTORED',`The gate repairs ${Number(healed.toFixed(1)).toLocaleString('en-US',{maximumFractionDigits:1})} hull.`,[{glyph:'✚',color:'#83ffc5',title:'CONTINUE',desc:'Proceed with your repaired core.',action:finishPortalRoom}]);return}if(type==='exchange'){const oldPerk=portalData?.exchangeFrom||'No existing perk';const offer=portalData?.exchangeTo||null;if(!offer){showModal('PERK EXCHANGE','NO VALID OFFER','No general perk is available. This portal cannot be refreshed.',[{glyph:'→',title:'CONTINUE',desc:'Leave the exchange untouched.',action:finishPortalRoom}]);return}showPerkExchange(offer);return}if(type==='event'){showAnomaly();return}if(type==='shop'){shopVisits++;shopStock=null;shopPurchased=[];showShop();return}if(type==='forge'){showVoidForge();return}}



// PROGRESSION MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function clearToast(){toastTimer=0;toastPriority=0;const t=$('toast');if(t){t.classList.remove('show');t.textContent='';}}

function notify(){clearToast()}

function addEnergy(amount){const before=energy;energy=Math.max(0,Math.min(100,energy+amount));if(energy-before<amount&&amount>0)notify('ULTIMATE ENERGY AT CAP · 100');updateUI();return energy-before;}

function addShards(amount){const gain=Math.max(0,Math.floor(amount*(1+.10*Math.min(3,player?.salvageDividend||0))));shards=Math.max(0,shards+gain);updateUI();return shards;}

function xpRequired(lv){return Math.floor(30+lv*18+Math.max(0,lv-4)*5)}

function applyCoreEvolution(lv){
 if(!player||![5,10,15,20].includes(lv))return null;
 player.evolutions=player.evolutions||[];
 if(player.evolutions.some(e=>e.level===lv))return null;
 const id=core?.id||'ember';let name='',desc='';
 if(id==='ember'){
  if(lv===5){player.burnMult=1.30;name='CINDERHEART';desc='Burn damage increased by 30%, including Ring of Fire and other burn sources.'}
  if(lv===10){player.burnSplash=true;name='ASHFALL';desc='Burning enemies explode on defeat, damaging and igniting nearby enemies.'}
  if(lv===15){player.phoenixHeal=3;name='PHOENIX FURNACE';desc='Defeating a burning enemy restores 3 HP.'}
  if(lv===20){player.infernoCrown=true;name='INFERNO CROWN';desc='Deal 20% more damage to burning enemies.'}
 }else if(id==='frost'){
  if(lv===5){player.frostSlowDuration=2.4;name='PERMAFROST';desc='Ice hits slow enemies for 50% longer.'}
  if(lv===10){player.armor+=12;player.maxHp+=12;restoreHull(12);name='GLACIAL BASTION';desc:'+12 DEF, +12 Max HP, and restore 12 HP.'}
  if(lv===15){player.shatterglass=true;name='SHATTERGLASS';desc='Deal 15% more damage to slowed enemies.'}
  if(lv===20){player.absoluteZero=true;player.frostSlowDuration=3.2;name='ABSOLUTE ZERO';desc='Slow lasts 3.2s.'}
 }else if(id==='nova'){
  if(lv===5){player.aetherStasisBonus=(player.aetherStasisBonus||0)+.6;name='AETHER: EVENT HORIZON';desc='Event Horizon stasis lasts 0.6s longer before the singularity begins moving.'}
  if(lv===10){player.aetherCollapsePerCaptureBonus=(player.aetherCollapsePerCaptureBonus||0)+.12;name='AETHER: SINGULARITY AMPLIFIER';desc='Collapse damage gains +12% per additional enemy caught, up to +60%.'}
  if(lv===15){player.aetherSlowFieldRank=1;name='AETHER: GRAVITATIONAL RESONANCE';desc='Enemies hit by Aether field pulses are slowed by 20% for 1.2s.'}
  if(lv===20){player.aetherAftershockRank=1;name='AETHER: BLACK SUN AFTERSHOCK';desc='Black Sun collapse releases a secondary shockwave dealing 35% of collapse damage.'}
 }else if(id==='flash'){
  if(lv===5){player.flashChainPower=(player.flashChainPower||1)*1.10;name='ARC CONDUCTOR';desc='Lightning chain hits deal 10% more damage.'}
  if(lv===10){player.flashStunDurationBonus=(player.flashStunDurationBonus||0)+.20;name='STATIC CHARGE';desc='Static Shock stuns last 20% longer.'}
  if(lv===15){player.critDamage=(player.critDamage||1.8)*1.12;name='CAPACITOR SURGE';desc='Critical-hit damage increased by 12%.'}
  if(lv===20){player.flashQPower=(player.flashQPower||1)*1.10;player.flashQSpeed=(player.flashQSpeed||1)*1.15;name='THUNDERFIELD OVERDRIVE';desc='Thunderfield strikes 15% faster and deal 10% more damage.'}
 }else if(id==='remielle'){
  if(lv===5){player.luminizeMult=(player.luminizeMult||1)*1.2;name='PRISMATIC SNARE';desc='Lumox burst damage increased by 20%.'}
  if(lv===10){player.phaseFlowBonus=(player.phaseFlowBonus||0)+1.5;name='PRISM FLIGHT';desc='Daybreak Waltz lasts 1.5 seconds longer, allowing more autonomous light strikes.'}
  if(lv===15){player.prismatic=true;name='PRISMATIC';desc='Enemies carrying Lumine Buildup take 15% more damage from all your attacks.'}
  if(lv===20){player.maxVoidflares=4;player.luminizeMult=(player.luminizeMult||1)*1.25;name='LUMINOUS ARMORY';desc='Light swords reach their maximum size and quantity; store a fourth Void Burst and gain +25% Lumox damage.'}
 }else if(id==='nature'){
  if(lv===5){player.natureDroneCap=3;natureDrones=natureDrones.filter(d=>d.hp>0);natureDrones.forEach((d,i)=>{d.type=i===0?'support':'dps';d.maxHp=d.type==='support'?42:34;d.hp=Math.min(d.hp,d.maxHp);});while(natureDrones.length<3){const i=natureDrones.length,type=i===0?'support':'dps',angle=i*Math.PI*2/3;natureDrones.push({type,x:player.x+Math.cos(angle)*24,y:player.y+Math.sin(angle)*24,hp:type==='support'?42:34,maxHp:type==='support'?42:34,angle,attackTimer:.25,healTimer:1,life:Infinity,boost:0});}player.natureDrones=natureDrones;name='ROOT NETWORK';desc='Immediately deploys 2 DPS drones and 1 healing support drone, raising the active drone limit to 3.'}
  if(lv===10){player.natureDroneCap=4;natureDrones=natureDrones.filter(d=>d.hp>0);natureDrones.forEach((d,i)=>{d.type=i===0?'support':'dps';d.maxHp=d.type==='support'?42:34;d.hp=Math.min(d.hp,d.maxHp);});while(natureDrones.length<4){const i=natureDrones.length,type=i===0?'support':'dps',angle=i*Math.PI/2;natureDrones.push({type,x:player.x+Math.cos(angle)*24,y:player.y+Math.sin(angle)*24,hp:type==='support'?42:34,maxHp:type==='support'?42:34,angle,attackTimer:.25,healTimer:1,life:Infinity,boost:0});}player.natureDrones=natureDrones;name='SYMBIOSIS';desc='Immediately deploys 3 DPS drones and 1 healing support drone, raising the active drone limit to 4.'}
  if(lv===15){player.natureDpsDamageUpgrade=(player.natureDpsDamageUpgrade||0)+1;name='PREDATOR BLOOM';desc='DPS drones deal 16% more damage.'}
  if(lv===20){player.natureWorldtreeProtocol=(player.natureWorldtreeProtocol||0)+1;name='WORLDTREE PROTOCOL';desc='DPS drone attacks deal 20% more damage.'}
 }else if(id==='elemental'){
  if(lv===5){player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;name='SPECTRUM CALIBRATION';desc='Elemental attacks deal 10% more damage.'}
  if(lv===10){player.elementalCooldownBonus=2;name='CHROMATIC TEMPEST';desc='Elemental Convergence cooldown reduced by 2 seconds.'}
  if(lv===15){player.elementalDamageMult=(player.elementalDamageMult||1)*1.12;name='CONVERGENCE';desc='Elemental attack damage increased by another 12%.'}
  if(lv===20){player.elementalUltMult=(player.elementalUltMult||1)*1.25;name='FOURFOLD CATACLYSM';desc='Prismatic Cataclysm deals 25% more damage.'}
 }
 if(!name)return null;
 // Every evolution grants permanent core-specific stat growth as well as its unique mechanic.
 // These are applied once because the milestone is recorded only after this block.
 let growthDesc='';
 if(id==='ember'){
  player.damage+=1;player.maxHp+=8;restoreHull(8);player.armor=(player.armor||0)+2;
  growthDesc='Core growth: +1 ATK, +8 Max HP (restore 8 HP), +2 DEF.';
 }else if(id==='frost'){
  player.damage+=.8;player.maxHp+=10;player.hp=Math.min(player.maxHp,player.hp+10);player.armor=(player.armor||0)+3;
  growthDesc='Core growth: +0.8 ATK, +10 Max HP (restore 10 HP), +3 DEF.';
 }else if(id==='nova'){
  player.damage+=.8;player.maxHp+=6;player.hp=Math.min(player.maxHp,player.hp+6);
  growthDesc='Core growth: +0.8 ATK, +6 Max HP (restore 6 HP).';
 }else if(id==='flash'){
  player.damage+=.6;player.maxHp+=5;restoreHull(5);
  growthDesc='Core growth: +0.6 ATK, +5 Max HP (restore 5 HP).';
 }else if(id==='remielle'){
  player.damage+=.8;player.maxHp+=7;player.hp=Math.min(player.maxHp,player.hp+7);
  growthDesc='Core growth: +0.8 ATK, +7 Max HP (restore 7 HP).';
 }else if(id==='elemental'){
  player.damage*=1.10;player.maxHp+=8;restoreHull(8);
  growthDesc='Core growth: +1 ATK, +8 Max HP (heal 8).';
 }
 desc += ' ' + growthDesc + ' These gains are also listed in ORBITAL BUILD → EVOLUTION STAT GAINS.';
 const evo={level:lv,name,desc,core:id,color:core?.color||'#fff',growth:growthDesc};
 player.evolutions.push(evo);player.evoTier=player.evolutions.length;
 // Level evolutions do not scale orb size; only HP, attack damage, and DEF increase as stats.
 build.push('LV '+lv+' · '+name);
 burst(player.x,player.y,evo.color,22);
 return evo;
}

function showCoreEvolution(){
 if(!coreEvolutionQueue.length)return;
 const evo=coreEvolutionQueue[0];state='evolution';sfx('level');
 showModal('CORE EVOLUTION · LEVEL '+evo.level,evo.name,evo.desc,[{glyph:core?.glyph||'✦',color:evo.color,title:'EVOLUTION UNLOCKED',desc:'Evolution unlocked. Your core gains a new effect and stronger stats for this run.',action:()=>{
  coreEvolutionQueue.shift();
  if(coreEvolutionQueue.length){showCoreEvolution();return;}
  state='playing';updateUI();
  if(levelUpsPending>0){showLevelUp();return;}
  hideModal();last=performance.now();
  if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();}
  else if(pendingPortalReveal||pendingTutorialAdvance){continueAfterRoomClear();}
 }}]);
 const portrait=coreMedia.art?.get(core?.id)?.portrait;
 if(portrait)$('modal').querySelector('.choice .orb').replaceChildren(portrait);
}

function playCoreLevelUpEffect(){
 if(!player)return;
 const x=player.x,y=player.y;
 burst(x,y,'#ffe38a',24);
 for(let i=0;i<18;i++){
  const a=(Math.PI*2*i/18)+rand(-.08,.08),speed=rand(42,105);
  pushParticle({x:x+Math.cos(a)*rand(5,player.r+4),y:y+Math.sin(a)*rand(5,player.r+4),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-18,life:rand(.45,.85),max:.85,color:i%3===0?'#fff2b0':'#ffc857',size:3,glyph:i%3===0?'✦':'+'});
 }
 skillFx.push({type:'levelUpHalo',x,y,life:.62,max:.62,color:'#ffd76a',r:player.r+10});
}

function gainXP(amount){
 xp+=amount;
 while(xp>=xpNext){
  xp-=xpNext;level++;xpNext=xpRequired(level);levelUpsPending++;
  player.maxHp+=3;restoreHull(5);player.damage+=.35;player.armor=(player.armor||0)+1;
  if([5,10,15,20].includes(level)){
   player.damage+=1.2;player.maxHp+=8;restoreHull(8);
   const evo=applyCoreEvolution(level);if(evo)coreEvolutionQueue.push(evo);
  }else notify('ORB LEVEL UP · LV '+level);
 }
 updateUI();
 if((coreEvolutionQueue.length||levelUpsPending>0)&&state==='playing'){
  playCoreLevelUpEffect();
  state='levelupIntro';
  setTimeout(()=>{
   if(state!=='levelupIntro')return;
   state='playing';
   if(coreEvolutionQueue.length)showCoreEvolution();
   else if(levelUpsPending>0)showLevelUp();
  },560);
 }
}

function perkRank(title){const t=String(title||'').toUpperCase();switch(t){
 case 'OVERCHARGED PHOTONS':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS')+buildCount('MARKET: DENSE PHOTONS');
 case 'DENSE PHOTONS':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
 case 'ACCELERATED CYCLE':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
 case 'RAPID PULSAR':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
 case 'REACTIVE PLATING':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
 case 'REINFORCED SHELL':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
 case 'PREDICTIVE TARGETING':return Math.max(0,Math.min(10,Number(player?.predictiveTargetingRank)||0));
 case 'ULTIMATE MASTERY':return ultLevel||0;
 case 'EMBER: INFERNAL CONFLUX':return player?.emberSkillRelic||0;
 case 'FROST: ABSOLUTE AEGIS':return player?.frostSkillRelic||0;
 case 'AETHER: BLACK SUN CATALYST':return player?.novaSkillRelic||0;
 case 'AURALIS: DAYBREAK CHORUS':return player?.remielleSkillRelic||0;
 case 'EMBER: PYRE CASCADE':return player?.pyreCascade||0;
 case 'FROST: CRYSTAL RESONANCE':return player?.crystalResonance||0;
 case 'AETHER: GRAVITATIONAL LENS':return Math.round((player?.aetherPullStrengthBonus||0)/.18);
 case 'AETHER: BLACK SUN CATALYST':return player?.novaSkillRelic||0;
 case 'AETHER: EVENT HORIZON':case 'EVENT HORIZON':return Math.round((player?.aetherStasisBonus||0)/.6);
 case 'AETHER: SINGULARITY AMPLIFIER':case 'SINGULARITY AMPLIFIER':return Math.round((player?.aetherCollapsePerCaptureBonus||0)/.12);
 case 'AETHER: COLLAPSING STAR':return Math.round((player?.aetherBossCollapseBonus||0)/.20);
 case 'AETHER: GRAVITY WELL':return Math.round((player?.aetherWellDurationBonus||0)/.8);
 case 'AETHER: LUMINAL OVERDRIVE':return Math.round((player?.aetherBlackSunRadiusBonus||0)/.12);
 case 'AETHER: ORBITAL RESONANCE':return player?.aetherRendPulseBonus?1:0;
 case 'AETHER: BLACK SUN AFTERSHOCK':case 'BLACK SUN AFTERSHOCK':return player?.aetherAftershockRank||0;
 case 'AETHER: GRAVITATIONAL RESONANCE':case 'GRAVITATIONAL RESONANCE':return player?.aetherSlowFieldRank||0;
 case 'PRISM: CUBIC OVERLOAD':return player?.elementalCubeOverload||0;
 case 'PRISM: CHAIN REACTION':return player?.elementalChainReaction||0;
 case 'PRISM: FROST LATTICE':return player?.elementalFrostLattice||0;
 case 'PRISM: VERDANT SWARM':return player?.elementalVerdantSwarm||0;
 case 'PRISM: BURNING CONSTELLATION':return player?.elementalBurningConstellation||0;
 case 'PIERCING PHOTONS':return player?.pierce||0;
 case 'VOID SIPHON':return Math.floor((player?.lifeSiphon||0)/2);
 
 case 'SIDE CANNONS':return player?.sideCannons||0;
 case 'HOMING GUIDANCE':return player?.homingProjectiles||0;
 case 'MISSILE SALVO':return player?.autoMissiles||0;
 case 'RICOCHET CIRCUIT':return player?.ricochet||0;
 case 'CHAIN LIGHTNING':return player?.chainLightning||0;
 case 'CRITICAL PAYLOAD':return Math.max(0,Math.round(((player?.critDamage||1.8)-1.8)/.25));
 case 'SALVAGE PROTOCOL':return player?.shardBonus||0;
 case 'CAPACITOR KILLCHAIN':return Math.floor((player?.energyOnKill||0)/2);
 case 'MAGNETAR FIELD':return Math.max(0,Math.round(((player?.magnet||55)-55)/45));
 case 'PULSE REACTOR':return Math.ceil((player?.pulseAura||0)/24);
 case 'LIGHT FIELD':return player?.lightField||0;case 'PHASE RESERVE':return player?.extraDashChargeRank||0;case 'AFTERGLOW CAPACITOR':return player?.afterglowCapacitor||0;case 'SALVAGE DIVIDEND':return player?.salvageDividend||0;case 'LAST STAND':return player?.lastStand||0;case 'PHASE MOMENTUM':return player?.phaseMomentumRank||0;case 'REPAIR MATRIX':return player?.repairMatrix||0;case 'CRITICAL BATTERY':return player?.criticalBattery||0;case 'SINGULARITY HUNTER':return player?.singularityHunter||0;
 case 'AEGIS CIRCUIT':return player?.aegisCircuit||0;case 'OVERCLOCK RELAY':return player?.overclockRelay||0;
 case 'PRISM FLIGHT: SWIFT CURRENT':return player?.phaseFlowCadence||0;
 case 'PRISM FLIGHT: LASTING RADIANCE':return player?.phaseFlowDuration||0;
 case 'PRISM FLIGHT: PRISM ECHO':return player?.phaseFlowPower||0;
 case 'PRISM FLIGHT: MULTIPLICITY':return player?.phaseFlowExtraStrikes||0;
 case 'CORE SKILL MASTERY':return player?.skillLevel||0;
 case 'GLASS CANNON':return buildCount('GLASS CANNON');
 case 'CORE RESONANCE':case 'AURALIS: CORE RESONANCE':return buildCount('RESONANCE');
 case 'ARMOR MATRIX':return Math.ceil((player?.armor||0)/8);
 case 'PHASE DRIVE':return Math.min(3,buildCount('PHASE DRIVE'));
 case 'TEMPORAL COMPRESSION':return player?.cooldownReduction||0;
 default:return buildCount(t);
}}

// Use the shared rank table; perks without a listed cap can keep stacking.

function perkMaxRank(title){const key=String(title||'').trim().toUpperCase();return PERK_MAX_RANK[key]??Infinity}

function perkAvailable(o){if(String(o.title||'').trim().toUpperCase()==='AURALIS: CORE RESONANCE'&&core?.id!=='remielle')return false;return perkRank(o.title)<perkMaxRank(o.title)}

function coreExclusiveWeight(perk){const title=String(perk?.title||'').trim().toUpperCase();const prefixes={ember:['EMBER:'],frost:['FROST:'],nova:['AETHER:'],nature:['NATURE:'],flash:['FLASH:'],vengeance:['CRIMSON:'],remielle:['AURALIS:','PRISM FLIGHT:'],'elemental':['PRISM:']}[core?.id]||[];return prefixes.some(prefix=>title.startsWith(prefix))?6:1}

function randomPerks(options,count=3){const pool=options.filter(perkAvailable),picks=[],limit=Math.min(count,pool.length);while(picks.length<limit&&pool.length){const totalWeight=pool.reduce((sum,o)=>sum+coreExclusiveWeight(o),0);let roll=Math.random()*totalWeight,index=pool.length-1;for(let i=0;i<pool.length;i++){roll-=coreExclusiveWeight(pool[i]);if(roll<0){index=i;break}}picks.push(pool.splice(index,1)[0])}return picks}

function createGeneralPerks(){return [
 {id:'homing-guidance',title:'HOMING GUIDANCE',glyph:'◎',color:'#d2a0ff',cost:70,maxRank:1,rank:()=>player?.homingProjectiles||0,desc:'Primary auto-attack and side-cannon projectiles steer toward a living target.',action:()=>{player.homingProjectiles=1;build.push('Homing Guidance')}},
 {id:'phase-reserve',title:'PHASE RESERVE',glyph:'◇',color:'#9deaff',cost:65,maxRank:1,rank:()=>player?.extraDashChargeRank||0,desc:'Gain one extra dash charge. Charges recharge one at a time.',action:()=>{player.extraDashChargeRank=1;player.dashCharges=Math.min(2,(player.dashCharges||0)+1);build.push('Phase Reserve')}},
 {id:'afterglow-capacitor',title:'AFTERGLOW CAPACITOR',glyph:'✹',color:'#c29aff',cost:60,maxRank:3,rank:()=>player?.afterglowCapacitor||0,desc:'Your ultimate refunds 8 energy per rank after use.',action:()=>{player.afterglowCapacitor=Math.min(3,(player.afterglowCapacitor||0)+1);build.push('Afterglow Capacitor '+player.afterglowCapacitor)}},
 {id:'salvage-dividend',title:'SALVAGE DIVIDEND',glyph:'⬡',color:'#ffe38a',cost:45,maxRank:3,rank:()=>player?.salvageDividend||0,desc:'Collect 10% more Void Shards per rank.',action:()=>{player.salvageDividend=Math.min(3,(player.salvageDividend||0)+1);build.push('Salvage Dividend '+player.salvageDividend)}},
 {id:'last-stand',title:'LAST STAND',glyph:'♥',color:'#ff79b8',cost:55,maxRank:2,rank:()=>player?.lastStand||0,desc:'Deal 15% more damage per rank while at or below 35% HP.',action:()=>{player.lastStand=Math.min(2,(player.lastStand||0)+1);build.push('Last Stand '+player.lastStand)}},
 {id:'phase-momentum',title:'PHASE MOMENTUM',glyph:'➤',color:'#72f6ff',cost:60,maxRank:2,rank:()=>player?.phaseMomentumRank||0,desc:'After dashing, deal 10% more damage per rank for 2.5s.',action:()=>{player.phaseMomentumRank=Math.min(2,(player.phaseMomentumRank||0)+1);build.push('Phase Momentum '+player.phaseMomentumRank)}},
 {id:'repair-matrix',title:'REPAIR MATRIX',glyph:'✚',color:'#83ffc5',cost:50,maxRank:3,rank:()=>player?.repairMatrix||0,desc:'Restore 8 HP per rank when you leave a cleared room.',action:()=>{player.repairMatrix=Math.min(3,(player.repairMatrix||0)+1);build.push('Repair Matrix '+player.repairMatrix)}},
 {id:'critical-battery',title:'CRITICAL BATTERY',glyph:'ϟ',color:'#ffe875',cost:55,maxRank:3,rank:()=>player?.criticalBattery||0,desc:'Critical hits grant 2 ultimate energy per rank.',action:()=>{player.criticalBattery=Math.min(3,(player.criticalBattery||0)+1);build.push('Critical Battery '+player.criticalBattery)}},
 {id:'singularity-hunter',title:'SINGULARITY HUNTER',glyph:'◉',color:'#c29aff',cost:70,maxRank:3,rank:()=>player?.singularityHunter||0,desc:'Deal 12% more damage per rank to singularities and bosses.',action:()=>{player.singularityHunter=Math.min(3,(player.singularityHunter||0)+1);build.push('Singularity Hunter '+player.singularityHunter)}},
 {id:'aegis-circuit',title:'AEGIS CIRCUIT',glyph:'⬢',color:'#8cecff',cost:55,maxRank:3,rank:()=>player?.aegisCircuit||0,desc:'Reduce incoming damage by 8% per rank, after DEF.',action:()=>{player.aegisCircuit=Math.min(3,(player.aegisCircuit||0)+1);build.push('Aegis Circuit '+player.aegisCircuit)}},
 {id:'overclock-relay',title:'OVERCLOCK RELAY',glyph:'»',color:'#ff9ed8',cost:60,maxRank:2,rank:()=>player?.overclockRelay||0,desc:'Gain up to 8% ATK Speed per rank as Ultimate Energy fills.',action:()=>{player.overclockRelay=Math.min(2,(player.overclockRelay||0)+1);build.push('Overclock Relay '+player.overclockRelay)}}
]}

function showLevelUp(){if(levelUpsPending<=0||state!=='playing')return;sfx('level');state='levelup';const options=[{title:'OVERCHARGED PHOTONS',glyph:'✦',color:'#ffe38a',desc:'ATK +2.2.',action:()=>player.damage+=2.2},{title:'PREDICTIVE TARGETING',glyph:'◎',color:'#72f6ff',desc:`Crit Chance +5% (rank ${perkRank('PREDICTIVE TARGETING')}/10 → ${Math.min(10,perkRank('PREDICTIVE TARGETING')+1)}/10).`,action:()=>{player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);player.critChance=Math.min(.6,(player.critChance||.12)+.05)}},{title:'REACTIVE PLATING',glyph:'⬡',color:'#83ffc5',desc:'+18 Max HP and restore 18 HP.',action:()=>{player.maxHp+=18;restoreHull(18)}},{title:'ACCELERATED CYCLE',glyph:'»',color:'#c29aff',desc:'ATK Speed +15%.',action:()=>player.fireRate*=1.15},{title:'KINETIC DRIVE',glyph:'➤',color:'#ff8fcb',desc:'Movement Speed +10%; ATK Speed +8%.',action:()=>{player.speed*=1.1;player.fireRate*=1.08}},{title:'ULTIMATE MASTERY',glyph:'✹',color:core?.color||'#c29aff',desc:`Rank ${ultLevel}/5 → ${Math.min(5,ultLevel+1)}/5 · Ultimate damage +18% per rank.`,action:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}},{title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',desc:'Shots pierce one additional enemy.',action:()=>player.pierce=Math.min(4,(player.pierce||0)+1)},{title:'VOID SIPHON',glyph:'♥',color:'#ff79b8',desc:'Defeating enemies restores 2 HP.',action:()=>player.lifeSiphon=(player.lifeSiphon||0)+2},{title:'SIDE CANNONS',glyph:'⊣',color:core?.id==='nova'?'#fff0a6':'#72f6ff',desc:core?.id==='nova'?`TWIN CANNON RANK ${(player.sideCannons||0)+1}/2 · Aether fires +1 extra beam per rank (2 → 3 → 4 beams).`:`RANK ${(player.sideCannons||0)+1}/2 · Adds two small, glowing companion stars per rank, matching your core color; rank 2 gives four stars.`,action:()=>player.sideCannons=Math.min(2,(player.sideCannons||0)+1)},{title:'MISSILE SALVO',glyph:'➤',color:'#d2a0ff',desc:'Launch a homing missile every 5s. Higher ranks shorten the interval to 3.8s and 2.8s.',action:()=>{player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1)}} ,{title:'RICOCHET CIRCUIT',glyph:'↗',color:'#72f6ff',desc:'Attacks bounce to nearby enemies for 65% damage. Each rank adds a bounce (max 3).',action:()=>player.ricochet=Math.min(3,(player.ricochet||0)+1)},{title:'CHAIN LIGHTNING',glyph:'ϟ',color:'#ffe875',desc:'Hits chain to nearby enemies for 55% damage. Each rank adds a target (max 3).',action:()=>player.chainLightning=Math.min(3,(player.chainLightning||0)+1)},{title:'CRITICAL PAYLOAD',glyph:'✹',color:'#ffe38a',desc:'Crit Damage multiplier +25%.',action:()=>player.critDamage=Math.min(3.5,player.critDamage+.25)},{title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',desc:'Gain +1 Void Shard per enemy kill.',action:()=>player.shardBonus=(player.shardBonus||0)+1},{title:'CAPACITOR KILLCHAIN',glyph:'ϟ',color:'#c29aff',desc:'Gain +2 extra energy whenever you defeat an enemy.',action:()=>player.energyOnKill=(player.energyOnKill||0)+2},{title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',desc:'Collect XP shards from 45 pixels farther away.',action:()=>player.magnet=(player.magnet||55)+45},{title:'PULSE REACTOR',glyph:'✺',color:'#72f6ff',desc:'Every 2.25s, release a damaging pulse (90px radius, 38% attack damage). Higher ranks increase range and damage.',action:()=>{player.pulseAura=Math.min(170,(player.pulseAura||0)+24);player.pulseTimer=Math.min(player.pulseTimer||2.25,1)}},{title:'LIGHT FIELD',glyph:'☼',color:'#fff0a8',desc:'Create a light field that damages nearby enemies every 0.3s. Higher ranks increase its size and damage (max 3).',action:()=>{player.lightField=Math.min(3,(player.lightField||0)+1);player.lightFieldTimer=0;build.push('Light Field '+player.lightField)}},{title:'TEMPORAL COMPRESSION',glyph:'◷',color:'#9deaff',desc:`Ability cooldowns -10% per rank (rank ${player.cooldownReduction||0} → ${Math.min(3,(player.cooldownReduction||0)+1)}), affecting E skill, dash, and Missile Salvo.`,action:()=>{player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);build.push('Temporal Compression '+player.cooldownReduction)}},{title:'CORE SKILL MASTERY',glyph:core?.id==='ember'?'♨':core?.id==='frost'?'❄':'➤',color:core?.color||'#72f6ff',desc:`Upgrade ${core?.id==='ember'?'Ring of Fire':core?.id==='frost'?'Cryo Shield':core?.id==='remielle'?'Daybreak Waltz · Prism Flight':core?.id==='flash'?'Static Shock · Thunderfield':core?.id==='nature'?'Symbiotic Deployment · Verdant Overdrive · 2 charges':core?.id==='vengeance'?'Crimson Surge':core?.id==='nova'?'Event Horizon':'Core Skill'} (rank ${player.skillLevel||0} → ${Math.min(3,(player.skillLevel||0)+1)}): major boost to damage, duration or protection, plus shorter cooldown.`,action:()=>{player.skillLevel=Math.min(3,(player.skillLevel||0)+1);player.skillCooldown=Math.min(player.skillCooldown||0,1);build.push('Core Skill Mastery '+player.skillLevel)}},{title:'GLASS CANNON',glyph:'⚔',color:'#ff5a36',desc:'ATK +35%, but Max HP -12.',action:()=>{player.damage*=1.35;player.maxHp=Math.max(30,player.maxHp-12);player.hp=Math.min(player.hp,player.maxHp)}}];const coreSignaturePerks={ember:{title:'EMBER: CINDER MARK',glyph:'♨',color:'#ff9c65',desc:'Burning enemies take 18% more damage from your attacks.',action:()=>{player.cinderMark=true;build.push('Ember: Cinder Mark')}},frost:{title:'FROST: SHATTER PROTOCOL',glyph:'❄',color:'#8cecff',desc:'Deal 25% more damage to frozen enemies and 10% more damage to chilled enemies.',action:()=>{player.shatterProtocol=true;build.push('Frost: Shatter Protocol')}},nova:{title:'AETHER: ORBITAL RESONANCE',glyph:'◉',color:'#fff7cf',desc:'Enemies inside your black hole take 15% more damage. Singularity collapse damage +15%.',action:()=>{player.aetherOrbitalResonance=true;player.aetherRendPulseBonus=true;build.push('Aether: Orbital Resonance')}},'elemental':{title:'PRISM: SPECTRUM MASTERY',glyph:'◈',color:'#ff71cd',rarity:'rare',desc:'RARE · Fire, Frost, Lightning, and Nature damage +15%.',action:()=>{player.elementalSignature=true;player.elementalDamageMult=(player.elementalDamageMult||1)*1.15;player.elementalUltMult=(player.elementalUltMult||1)*1.10;build.push('Prism: Spectrum Mastery')}}};if(core?.id==='flash'||core?.id==='elemental'){for(let i=options.length-1;i>=0;i--)if(options[i].title==='CHAIN LIGHTNING')options.splice(i,1);}const signature=coreSignaturePerks[core?.id];if(signature&&!player[({ember:'cinderMark',frost:'shatterProtocol',nova:'aetherOrbitalResonance','elemental':'elementalSignature'})[core.id]])options.push(signature);
// Additional exclusive relics bring every core to ten distinct perks.
// These apply immediate, tangible run stats and are restricted to their matching core.
const coreExclusiveAdditions={
 ember:[
 ['EMBER: KINDLED ENGINE','♨','ATK +0.8.',false,()=>{player.damage+=.8}],
 ['EMBER: SCORCHING WAKE','♨','ATK Speed +10%.',false,()=>{player.fireRate*=1.10}],
 ['EMBER: ASHEN APPETITE','♥','Max HP +8 and restore 8 HP.',false,()=>{player.maxHp+=8;player.hp=Math.min(player.maxHp,player.hp+8)}],
 ['EMBER: SUNFIRE RESERVOIR','☼','Max HP +12 and restore 12 HP.',false,()=>{player.maxHp+=12;player.hp=Math.min(player.maxHp,player.hp+12)}],
 ['EMBER: CROWN OF CINDERS','♛','Burn damage +12%; burning enemies are more vulnerable to your fire kit.',true,()=>{player.burnMult=(player.burnMult||1)*1.12}],
 ['EMBER: IGNITION CASCADE','☄','Crit Chance +5%.',true,()=>{player.critChance=Math.min(.75,(player.critChance||0)+.05)}],
 ['EMBER: LAST SPARK','✹','RARE · Deal 15% more damage while below 35% HP.',true,()=>{player.emberLastSpark=true}]
 ],
 frost:[
 ['FROST: RIME PLATING','❄','DEF +4.',false,()=>{player.armor=Math.min(60,(player.armor||0)+4)}],
 ['FROST: WINTER PULSE','❄','ATK +0.8.',false,()=>{player.damage+=.8}],
 ['FROST: STILLWATER FOCUS','◇','Crit Damage +15%.',false,()=>{player.critDamage=(player.critDamage||1.5)*1.15}],
 ['FROST: BLUE HOUR','✧','Max HP +10 and restore 10 HP.',false,()=>{player.maxHp+=10;player.hp=Math.min(player.maxHp,player.hp+10)}],
 ['FROST: GLACIER HEART','⬡','Reduce incoming damage by 8%.',true,()=>{player.frostGlacierHeart=true}],
 ['FROST: SHARDSTORM','❄','Crit Chance +5%.',true,()=>{player.critChance=Math.min(.6,(player.critChance||0)+.05)}],
 ['FROST: ZERO-POINT FRACTURE','✦','RARE · Frozen enemies take 15% more damage.',true,()=>{player.frostFractureBonus=.15}]
 ],
 nova:[
 ['AETHER: GRAVITATIONAL LENS','✦','Singularity fields pull ordinary enemies 18% harder and tighten grouping around their center.',false,()=>{player.aetherPullStrengthBonus=(player.aetherPullStrengthBonus||0)+.18}],
 ['AETHER: EVENT HORIZON','◉','Event Horizon stasis lasts 0.6s longer before the singularity begins moving.',false,()=>{player.aetherStasisBonus=(player.aetherStasisBonus||0)+.6}],
 ['AETHER: SINGULARITY AMPLIFIER','✦','Collapse damage gains +12% per enemy caught, up to +60%.',false,()=>{player.aetherCollapsePerCaptureBonus=(player.aetherCollapsePerCaptureBonus||0)+.12}],
 ['AETHER: COLLAPSING STAR','✹','RARE · Black Sun deals 20% more collapse damage to bosses and singularity cores.',true,()=>{player.aetherBossCollapseBonus=(player.aetherBossCollapseBonus||0)+.20}],
 ['AETHER: GRAVITY WELL','◉','RARE · Event Horizon moving-singularity phase lasts +0.8s per rank, up to +2.4s.',true,()=>{player.aetherWellDurationBonus=Math.min(2.4,(player.aetherWellDurationBonus||0)+.8)}],
 ['AETHER: LUMINAL OVERDRIVE','✦','RARE · Black Sun gravity field reaches 12% farther.',true,()=>{player.aetherBlackSunRadiusBonus=(player.aetherBlackSunRadiusBonus||0)+.12}],
 ['AETHER: BLACK SUN AFTERSHOCK','◉','Black Sun collapse releases a secondary shockwave dealing 35% of collapse damage.',true,()=>{player.aetherAftershockRank=1}],
 ['AETHER: GRAVITATIONAL RESONANCE','◎','Enemies hit by Aether field pulses are slowed by 20% for 1.2s.',false,()=>{player.aetherSlowFieldRank=1}]
 ],
 flash:[
 ['FLASH: VOLTAGE SPIKE','ϟ','ATK +0.8.',false,()=>{player.damage+=.8}],
 ['FLASH: ARC FLASH','ϟ','ATK Speed +10%.',false,()=>{player.fireRate*=1.10}],
 ['FLASH: STORM CHASER','➤','Move Speed +8%.',true,()=>{player.speed*=1.08}],
 ['FLASH: OVERLOAD WINDOW','ϟ','Lightning chains deal 15% more damage.',true,()=>{player.flashChainPower=(player.flashChainPower||1)*1.15}]
 ],
 nature:[
 ['NATURE: DEEP ROOTS','❧','Max HP +12 and restore 12 HP.',false,()=>{player.maxHp+=12;player.hp=Math.min(player.maxHp,player.hp+12)}],
 ['NATURE: POLLEN ARMOR','❧','DEF +3.',false,()=>{player.armor=Math.min(60,(player.armor||0)+3)}],
 ['NATURE: HUNTER BLOOM','✿','DPS drone attacks deal 16% more damage.',true,()=>{player.natureDpsDamageUpgrade=(player.natureDpsDamageUpgrade||0)+1}],
 ['NATURE: LIVING CANOPY','❧','DEF +4.',true,()=>{player.armor=Math.min(60,(player.armor||0)+4)}]
 ],
 elemental:[
 ['PRISM: SPECTRAL FOCUS','◈','ATK +0.8.',false,()=>{player.damage+=.8}],
 ['PRISM: FOURFOLD RESONANCE','◈','Crit Chance +4%.',false,()=>{player.critChance=Math.min(.75,(player.critChance||0)+.04)}],
 ['PRISM: CHROMATIC SHELL','⬢','Max HP +10 and restore 10 HP.',true,()=>{player.maxHp+=10;player.hp=Math.min(player.maxHp,player.hp+10)}],
 ['PRISM: ELEMENTAL AFTERSHOCK','✦','Elemental damage +15%.',true,()=>{player.elementalDamageMult=(player.elementalDamageMult||1)*1.15}]
 ],
 vengeance:[
 ['CRIMSON: IRON OATH','⟡','DEF +4.',false,()=>{player.armor=Math.min(70,(player.armor||0)+4)}],
 ['CRIMSON: REDLINE INSTINCT','♥','ATK +1.',true,()=>{player.damage+=1}],
 ['CRIMSON: BLOOD MOON','☠','Crit Chance +5%.',true,()=>{player.critChance=Math.min(.6,(player.critChance||0)+.05)}]
 ]
};

function makeCoreExclusivePerk(coreId,entry){const [title,glyph,desc,rare,effect]=entry;return {title,glyph,color:({ember:'#ff4b2e',frost:'#8cecff',nova:'#fff7cf',flash:'#ffe875',nature:'#70e58a',elemental:'#ff71cd',vengeance:'#ff304f'})[coreId],rarity:rare?'rare':undefined,desc:(rare?'RARE · ':'')+desc,action:()=>{effect();build.push(title);updateUI();}};}

const exclusiveCorePerks={flash:{title:'FLASH: STORM CIRCUIT',glyph:'ϟ',color:'#ffe875',rarity:'rare',desc:`RARE · +1 chain jump and +15% chain damage per rank (max 2).`,action:()=>{player.flashChainBonus=Math.min(2,(player.flashChainBonus||0)+1);player.flashChainPower=(player.flashChainPower||1)*1.15;build.push('Flash: Storm Circuit')}},
flashStatic:{title:'FLASH: STATIC OVERLOAD',glyph:'ϟ',color:'#ffe875',desc:'Stunned enemies take 10% more damage from all sources.',action:()=>{player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;build.push('Flash: Static Overload')}},
flashCascade:{title:'FLASH: CAPACITOR CASCADE',glyph:'ϟ',color:'#ffe875',desc:'A critical primary hit makes its chain deal 15% more damage and jump one extra time per rank.',action:()=>{player.flashCritChainBonus=Math.min(.30,(player.flashCritChainBonus||0)+.15);player.flashCritChainTargets=Math.min(2,(player.flashCritChainTargets||0)+1);build.push('Flash: Capacitor Cascade')}},
flashThunder:{title:'FLASH: THUNDER GOD',glyph:'ϟ',color:'#ffe875',rarity:'rare',desc:'RARE · Thunderfield strikes 30% faster and deals 20% more damage.',action:()=>{player.flashQPower=(player.flashQPower||1)*1.20;player.flashQSpeed=(player.flashQSpeed||1)*1.30;build.push('Flash: Thunder God')}},
flashNervous:{title:'FLASH: NERVOUS SYSTEM',glyph:'ϟ',color:'#ffe875',desc:'Static Shock stuns last 25% longer and stunned enemies take 10% more damage.',action:()=>{player.flashStunDurationBonus=(player.flashStunDurationBonus||0)+.25;player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;build.push('Flash: Nervous System')}},
flashWire:{title:'FLASH: LIVE WIRE',glyph:'ϟ',color:'#ffe875',desc:'Crit Chance +6%; ATK Speed +10%.',action:()=>{player.critChance=Math.min(.75,(player.critChance||0)+.06);player.fireRate*=1.10;build.push('Flash: Live Wire')}},ember:{title:'EMBER: PYRE CASCADE',glyph:'♨',color:'#ff9c65',rarity:'rare',desc:`RARE · Burn potency +15% per rank (rank ${player.pyreCascade||0} → ${Math.min(3,(player.pyreCascade||0)+1)}).`,action:()=>{player.pyreCascade=Math.min(3,(player.pyreCascade||0)+1);player.burnMult=(player.burnMult||1)*1.15;build.push('Ember: Pyre Cascade '+player.pyreCascade)}},frost:{title:'FROST: CRYSTAL RESONANCE',glyph:'❄',color:'#8cecff',rarity:'rare',desc:`RARE · +2 DEF and +3 % critical chance per rank (rank ${player.crystalResonance||0} → ${Math.min(3,(player.crystalResonance||0)+1)}).`,action:()=>{player.crystalResonance=Math.min(3,(player.crystalResonance||0)+1);player.armor=Math.min(60,(player.armor||0)+2);player.critChance=Math.min(.6,(player.critChance||0)+.03);build.push('Frost: Crystal Resonance '+player.crystalResonance)}},nova:{title:'AETHER: GRAVITATIONAL LENS',glyph:'◉',color:'#fff7cf',rarity:'rare',desc:`RARE · Singularity radius +12% and collapse damage +12% per rank (rank ${player.aetherGravitationalLensRank||0} → ${Math.min(3,(player.aetherGravitationalLensRank||0)+1)}/3).`,action:()=>{player.aetherGravitationalLensRank=Math.min(3,(player.aetherGravitationalLensRank||0)+1);player.aetherWellRadiusBonus=(player.aetherWellRadiusBonus||0)+.12;player.aetherCollapseMult=(player.aetherCollapseMult||1)*1.12;build.push('Aether: Gravitational Lens '+player.aetherGravitationalLensRank)}},
elementalCube:{title:'PRISM: CUBIC OVERLOAD',glyph:'⬢',color:'#ff71cd',desc:`Cube damage +10% and cube size +6% per rank (rank ${player.elementalCubeOverload||0} → ${Math.min(3,(player.elementalCubeOverload||0)+1)}).`,action:()=>{player.elementalCubeOverload=Math.min(3,(player.elementalCubeOverload||0)+1);player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;player.elementalCubeSizeBonus=Math.min(.18,(player.elementalCubeSizeBonus||0)+.06);build.push('Prism: Cubic Overload '+player.elementalCubeOverload)}},
elementalChain:{title:'PRISM: CHAIN REACTION',glyph:'ϟ',color:'#ffe66d',desc:`Lightning chains hit +1 additional enemy and deal +15% chain damage per rank (rank ${player.elementalChainReaction||0} → ${Math.min(2,(player.elementalChainReaction||0)+1)}).`,action:()=>{player.elementalChainReaction=Math.min(2,(player.elementalChainReaction||0)+1);player.elementalChainBonus=player.elementalChainReaction;player.elementalChainPower=(player.elementalChainPower||1)*1.15;build.push('Prism: Chain Reaction '+player.elementalChainReaction)}},
elementalFrost:{title:'PRISM: FROST LATTICE',glyph:'❄',color:'#52dcff',desc:`Frost hits add +1 chill stack and need one fewer stack to freeze per rank (rank ${player.elementalFrostLattice||0} → ${Math.min(2,(player.elementalFrostLattice||0)+1)}).`,action:()=>{player.elementalFrostLattice=Math.min(2,(player.elementalFrostLattice||0)+1);player.elementalFrostBonus=player.elementalFrostLattice;build.push('Prism: Frost Lattice '+player.elementalFrostLattice)}},
elementalVerdant:{title:'PRISM: VERDANT SWARM',glyph:'❧',color:'#70e58a',rarity:'rare',desc:`RARE · During Elemental Convergence, every Nature cube launches a salvo of 3 homing seed missiles; Verdant Swarm adds +1 missile and +5% missile damage per rank (rank ${player.elementalVerdantSwarm||0} → ${Math.min(2,(player.elementalVerdantSwarm||0)+1)}). Missiles retain 40% crit chance.`,action:()=>{player.elementalVerdantSwarm=Math.min(2,(player.elementalVerdantSwarm||0)+1);player.elementalMissileBonus=player.elementalVerdantSwarm;player.elementalMissilePower=(player.elementalMissilePower||1)*1.05;build.push('Prism: Verdant Swarm '+player.elementalVerdantSwarm)}}, elementalBurn:{title:'PRISM: BURNING CONSTELLATION',glyph:'♨',color:'#ff4358',rarity:'rare',desc:`RARE · Fire burn damage +20% per rank (rank ${player.elementalBurningConstellation||0} → ${Math.min(2,(player.elementalBurningConstellation||0)+1)}).`,action:()=>{player.elementalBurningConstellation=Math.min(2,(player.elementalBurningConstellation||0)+1);player.elementalBurnPower=(player.elementalBurnPower||1)*1.20;build.push('Prism: Burning Constellation '+player.elementalBurningConstellation)}}};const vengeanceExclusivePerks=[{title:'CRIMSON: CRIMSON MOMENTUM',glyph:'➤',color:'#ff526b',desc:'ATK +12%.',action:()=>{player.vengeanceCrimsonMomentum=true;build.push('Crimson: Crimson Momentum');}},{title:'CRIMSON: BLOOD FRENZY',glyph:'♥',color:'#ff304f',desc:'Deal +18% damage while below 50% HP.',action:()=>{player.vengeanceBloodFrenzy=true;build.push('Crimson: Blood Frenzy');}},{title:'CRIMSON: RUTHLESS PURSUIT',glyph:'☠',color:'#ff7189',desc:'Deal +20% damage to enemies below 30% health.',action:()=>{player.vengeanceRuthlessPursuit=true;build.push('Crimson: Ruthless Pursuit');}},{title:'CRIMSON: SANGUINE RESERVOIR',glyph:'⬡',color:'#ff8fa3',desc:'Blood Shield gained from damage and Sanguine Rampage is increased by 20%.',action:()=>{player.vengeanceSanguineReservoir=true;build.push('Crimson: Sanguine Reservoir');}},
{title:'CRIMSON: BLOOD CONVERSION',glyph:'♥',color:'#ff304f',rarity:'rare',desc:'RARE · All healing you receive becomes Blood Shield instead of restoring HP. Shield can exceed missing HP and absorbs incoming damage.',action:()=>{player.vengeanceBloodConversion=true;const current=player.hp;player.hp=player.maxHp;const missing=Math.max(0,player.maxHp-current);player.hp=current;if(missing>0)grantVengeanceShield(missing,'vengeanceHealingShield');build.push('Crimson: Blood Conversion');updateUI();}},
{title:'CRIMSON: RED HARVEST',glyph:'⟡',color:'#ff304f',rarity:'rare',desc:'RARE · Crimson crescent blades deal +18% damage and restore 2% of damage dealt as Blood Shield.',action:()=>{player.vengeanceRedHarvest=Math.min(3,(player.vengeanceRedHarvest||0)+1);player.vengeanceBladeDamage=(player.vengeanceBladeDamage||1)*1.18;build.push('Crimson: Red Harvest '+player.vengeanceRedHarvest);}},
{title:'CRIMSON: LAST RITES',glyph:'☠',color:'#ff7189',desc:'Gain 5% damage reduction from missing HP; Sanguine Rampage starts with 20% more Shield.',action:()=>{player.vengeanceLastRites=Math.min(3,(player.vengeanceLastRites||0)+1);build.push('Crimson: Last Rites '+player.vengeanceLastRites);}}
];
if(core?.id==='vengeance'){for(const perk of vengeanceExclusivePerks){const already=perk.title==='CRIMSON: BLOOD CONVERSION'?player.vengeanceBloodConversion:perk.title==='CRIMSON: RED HARVEST'?(player.vengeanceRedHarvest||0)>=3:perk.title==='CRIMSON: LAST RITES'?(player.vengeanceLastRites||0)>=3:perk.title==='CRIMSON: CRIMSON MOMENTUM'?player.vengeanceCrimsonMomentum:perk.title==='CRIMSON: BLOOD FRENZY'?player.vengeanceBloodFrenzy:perk.title==='CRIMSON: RUTHLESS PURSUIT'?player.vengeanceRuthlessPursuit:perk.title==='CRIMSON: SANGUINE RESERVOIR'?player.vengeanceSanguineReservoir:false;if(!already)options.push(perk);}}
for(const entry of (coreExclusiveAdditions[core?.id]||[])){const perk=makeCoreExclusivePerk(core.id,entry);if(perkAvailable(perk))options.push(perk);}
const exclusiveCore=exclusiveCorePerks[core?.id];if(exclusiveCore&&perkAvailable(exclusiveCore))options.push(exclusiveCore);if(core?.id==='flash'){for(const key of ['flashStatic','flashCascade','flashThunder','flashNervous','flashWire']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}}if(core?.id==='elemental'){for(const key of ['elementalCube','elementalChain','elementalFrost','elementalVerdant','elementalBurn']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}}const rareSkillPerks={ember:{title:'EMBER: INFERNAL CONFLUX',glyph:'♨',color:'#ff9c65',desc:`RARE · Ring of Fire deals +22% damage and burn DPS +4 per rank; radius +8 (rank ${player.emberSkillRelic||0} → ${Math.min(3,(player.emberSkillRelic||0)+1)}).`,action:()=>{player.emberSkillRelic=Math.min(3,(player.emberSkillRelic||0)+1);build.push('Ember: Infernal Conflux '+player.emberSkillRelic)}},frost:{title:'FROST: ABSOLUTE AEGIS',glyph:'❄',color:'#8cecff',desc:`RARE · Cryo Shield gains +14% Max HP capacity and +0.7s duration per rank (rank ${player.frostSkillRelic||0} → ${Math.min(3,(player.frostSkillRelic||0)+1)}).`,action:()=>{player.frostSkillRelic=Math.min(3,(player.frostSkillRelic||0)+1);build.push('Frost: Absolute Aegis '+player.frostSkillRelic)}},nova:{title:'AETHER: BLACK SUN CATALYST',glyph:'◉',color:'#fff7cf',rarity:'rare',desc:`RARE · Black Sun lasts +0.4s per rank and gains +8% periodic damage per rank (rank ${player.novaSkillRelic||0} → ${Math.min(3,(player.novaSkillRelic||0)+1)}).`,action:()=>{player.novaSkillRelic=Math.min(3,(player.novaSkillRelic||0)+1);player.aetherBlackSunDurationBonus=(player.aetherBlackSunDurationBonus||0)+.4;player.aetherBlackSunDamageBonus=Math.min(.24,(player.aetherBlackSunDamageBonus||0)+.08);build.push('Aether: Black Sun Catalyst '+player.novaSkillRelic)}},remielle:{title:'AURALIS: DAYBREAK CHORUS',glyph:'✧',color:'#ff9ed8',desc:`RARE · Prism Flight strikes deal +22% damage and Daybreak Waltz lasts +0.7s per rank (rank ${player.remielleSkillRelic||0} → ${Math.min(3,(player.remielleSkillRelic||0)+1)}).`,action:()=>{player.remielleSkillRelic=Math.min(3,(player.remielleSkillRelic||0)+1);build.push('Auralis: Daybreak Chorus '+player.remielleSkillRelic)}}};const rareCoreSkill=rareSkillPerks[core?.id];if(rareCoreSkill&&perkAvailable(rareCoreSkill))options.push({...rareCoreSkill,rarity:'rare'});if(core?.id==='nature'){options.push({title:'NATURE: WORLDTREE PROTOCOL',glyph:'❧',color:'#70e58a',rarity:'rare',desc:`RARE · Verdant Overdrive lasts 3s longer and boosts drone healing and damage by 20%.`,action:()=>{player.natureWorldtreeProtocol=Math.min(3,(player.natureWorldtreeProtocol||0)+1);player.natureOverdriveBonus=(player.natureOverdriveBonus||0)+3;build.push('Nature: Worldtree Protocol '+player.natureWorldtreeProtocol)}},{title:'NATURE: EVERGREEN COVENANT',glyph:'✧',color:'#70e58a',rarity:'rare',desc:'RARE · Each living drone grants +10% damage and 6% damage reduction.',action:()=>{player.natureEvergreenCovenant=true;build.push('Nature: Evergreen Covenant')}});}if(core?.id==='remielle'){options.push({title:'PRISM FLIGHT: SWIFT CURRENT',glyph:'✧',rarity:'rare',color:'#ff9ed8',desc:`Prism Flight strikes 12% faster per rank (rank ${player.phaseFlowCadence||0} → ${(player.phaseFlowCadence||0)+1}).`,action:()=>{player.phaseFlowCadence=Math.min(3,(player.phaseFlowCadence||0)+1);build.push('Prism Flight: Swift Current '+player.phaseFlowCadence)}},{title:'PRISM FLIGHT: LASTING RADIANCE',glyph:'✧',rarity:'rare',color:'#ffe3f4',desc:`Daybreak Waltz lasts 0.8 seconds longer per rank (rank ${player.phaseFlowDuration||0} → ${(player.phaseFlowDuration||0)+1}).`,action:()=>{player.phaseFlowDuration=Math.min(3,(player.phaseFlowDuration||0)+1);build.push('Prism Flight: Lasting Radiance '+player.phaseFlowDuration)}},{title:'PRISM FLIGHT: PRISM ECHO',glyph:'✧',rarity:'rare',color:'#ffd8f0',desc:`Prism Flight strikes and automatic third-attack procs deal 18% more damage per rank (rank ${player.phaseFlowPower||0} → ${(player.phaseFlowPower||0)+1}).`,action:()=>{player.phaseFlowPower=Math.min(3,(player.phaseFlowPower||0)+1);build.push('Prism Flight: Prism Echo '+player.phaseFlowPower)}},{title:'PRISM FLIGHT: MULTIPLICITY',glyph:'✧',color:'#ffb7e7',rarity:'rare',desc:`RARE · Each Prism Flight pulse launches one additional strike per rank (rank ${player.phaseFlowExtraStrikes||0} → ${Math.min(3,(player.phaseFlowExtraStrikes||0)+1)}), up to 4 strikes per pulse.`,action:()=>{player.phaseFlowExtraStrikes=Math.min(3,(player.phaseFlowExtraStrikes||0)+1);build.push('Prism Flight: Multiplicity '+player.phaseFlowExtraStrikes)}})}options.push(...createGeneralPerks().map(({id,cost,rank,maxRank,...perk})=>perk));if(player.sideCannons>=2){for(let i=options.length-1;i>=0;i--)if(options[i].title==='SIDE CANNONS')options.splice(i,1)}let picks=randomPerks(options,3);if(!picks.length){levelUpsPending--;notify('ALL PERKS MAXED · LEVEL BONUS RETAINED');if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{hideModal();last=performance.now();if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal||pendingTutorialAdvance){continueAfterRoomClear()}else state='playing'}return}showModal('EXPERIENCE THRESHOLD · LEVEL '+level,'CHOOSE AN UPGRADE','Choose an upgrade to strengthen your core.',picks.map(o=>({title:o.title,glyph:o.glyph,color:o.color,desc:o.desc,rarity:o.rarity,action:()=>{o.action();build.push(o.title);levelUpsPending--;updateUI();if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{hideModal();last=performance.now();if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal){pendingPortalReveal=false;showPortals()}else state='playing'}}})));}

function cooldownFactor(){return 1-.10*Math.min(3,player?.cooldownReduction||0)}

function dashChargeCapacity(){return 1+Math.min(1,player?.extraDashChargeRank||0)}

function dashCooldownDuration(){return Math.max(1.4,3.5-Math.min(3,player?.dashPower||0)*.55)*cooldownFactor()}

function performDash(){if(state!=='playing'||!player||(player.dashCharges||0)<=0)return;sfx('dash');const ox=player.x,oy=player.y;const {headingX:dx,headingY:dy}=movement;dashTrails.push({x:ox,y:oy,dx,dy,life:.26,max:.26,active:true,color:core?.id==='elemental'?rainbowCoreColor(rand(0,180)):(core?.color||'#72f6ff'),phase:rand(0,Math.PI*2)});if(dashTrails.length>8)dashTrails.shift();dash=.17;if(dashCooldown<=0)dashCooldown=dashCooldownDuration();player.dashCharges=Math.max(0,(player.dashCharges||0)-1);if((player.phaseMomentumRank||0)>0)player.dashMomentumTimer=2.5;player.inv=Math.max(player.inv,.25);player.x=Math.max(12,Math.min(W-12,player.x+dx*86));player.y=Math.max(12,Math.min(H-12,player.y+dy*86));}

function newPlayer(){return{x:W/2,y:H/2,r:8,hp:100,maxHp:100,speed:190,damage:10,fireRate:1,shotSpeed:400,shots:1,inv:0,element:null,core:null,dashPower:0,magnet:55,ultHaste:0,critChance:.12,critDamage:1.8,armor:0,evoTier:0,pierce:0,orbitals:0,orbitalStates:[],lifeSiphon:0,shardBonus:0,energyOnKill:0,pulseAura:0,pulseTimer:0,extraDashChargeRank:0,dashCharges:1,afterglowCapacitor:0,salvageDividend:0,lastStand:0,phaseMomentumRank:0,dashMomentumTimer:0,repairMatrix:0,criticalBattery:0,singularityHunter:0,aegisCircuit:0,overclockRelay:0,lightField:0,lightFieldTimer:0,cooldownReduction:0,skillLevel:0,emberSkillRelic:0,frostSkillRelic:0,novaSkillRelic:0,remielleSkillRelic:0,skillCooldown:0,skillActive:0,skillRingTick:0,skillShield:0,skillShieldHp:0,skillShieldMax:0,frostFieldTick:0,frostStormTimer:0,frostStormTick:0,sideCannons:0,autoMissiles:0,autoMissileTimer:4,voidflares:0,maxVoidflares:3,luminizeMult:1,prismatic:false,phaseFlowBonus:0,phaseFlowTick:0,phaseFlowAttackCount:0,phaseFlowCadence:0,phaseFlowDuration:0,phaseFlowPower:0,phaseFlowExtraStrikes:0,elementalEmpowerTimer:0,elementalDamageMult:1,elementalUltMult:1,elementalCooldownBonus:0,elementalSignature:false,elementalCubeSizeBonus:0,elementalCubeOverload:0,elementalChainBonus:0,elementalChainPower:1,elementalChainReaction:0,elementalFrostBonus:0,elementalFrostLattice:0,elementalMissileBonus:0,elementalMissilePower:1,elementalVerdantSwarm:0,elementalBurnPower:1,elementalBurningConstellation:0,bloodlettingTimer:0,bloodlettingMaxHpPenalty:0,vengeanceUltTimer:0,vengeanceShieldCap:0,vengeanceShieldHp:0,vengeanceShieldDuration:0,natureDrones:[],natureDroneCharges:2,natureDroneCap:2,natureDroneChargeTimer:0,natureOverdrive:0,natureAttackTimer:0,flashLinkTimer:0,flashFieldTimer:0,flashFieldTick:0,flashLinkTargets:[]}}

function applyCoreDefaults(o){
 combatVisuals.reset();
 // Assign core stats from canonical base values; never multiply whatever a prior run left behind.
 core=o;element=nativeElementForCore(o.id);
 player.core=o;player.element=element;
 player.damage=10*(o.dmg??1);
 player.speed=190*(o.speed??1);
 player.fireRate=1*(o.fireRate??1);
 player.shots=Number.isFinite(o.shots)?o.shots:1;player.baseShots=player.shots;player.projectileDamagePenalty=.12;
 player.r=o.r??8;
 player.maxHp=o.maxHp??100;player.hp=player.maxHp;
 player.armor=(o.armor??0)+(o.id==='vengeance'?30:0);player.critChance=o.critChance??.12;player.pierce=o.pierce??0;
 player.critDamage=1.8;player.shotSpeed=400;player.dashPower=0;player.magnet=55;player.ultHaste=0;
 // Shared permanent upgrades are applied to each core's canonical starting stats on every new run.
 const perm=saveData.coreUpgrades||{};const upgradeRank=id=>Math.max(0,Number(perm[id])||0);player.damage+=.5*upgradeRank('atk');player.critChance=Math.min(.75,player.critChance+.02*upgradeRank('crit'));player.fireRate*=1+.04*upgradeRank('rate');player.maxHp+=5*upgradeRank('hull');player.hp=player.maxHp;player.armor+=2*upgradeRank('armor');player.speed*=1+.03*upgradeRank('speed');const weaponBonus=getVoidWeaponBonuses(saveData,o.id);player.voidWeaponPassive=weaponBonus.signaturePassive?.effectId||null;player.voidWeaponRefinementLevel=weaponBonus.refinementLevel||0;player.voidWeaponRank=weaponBonus.signaturePassive?.rank||0;player.voidWeaponStatBonusesApplied=true;player.voidWeaponPassiveTimer=0;player.voidWeaponAutoCount=0;player.voidWeaponChargedAttack=false;player.voidWeaponNatureTimer=5;player.voidWeaponDamageBonus=weaponBonus.stats.damage||0;player.damage+=(weaponBonus.stats.atkFlat||((weaponBonus.stats.atkPct||0)*10))+(weaponBonus.stats.damage||0);player.critChance=Math.min(.95,player.critChance+(weaponBonus.stats.critChance||0));player.critDamage+=weaponBonus.stats.critDamage||0;player.fireRate*=1+(weaponBonus.stats.fireRate||0);player.maxHp=Math.round(player.maxHp*(1+(weaponBonus.stats.hpPct||0)));player.hp=player.maxHp;player.armor=Math.round(player.armor*(1+(weaponBonus.stats.armorPct||0)));player.voidWeaponNatureTimer=5;player.voidWeaponBloodTimer=0;player.inv=1.2;player.evoTier=0;player.evolutions=[];player.pierce=o.pierce??0;player.orbitals=0;player.orbitalStates=[];
 player.cooldownReduction=0;player.predictiveTargetingRank=0;player.lifeSiphon=0;player.shardBonus=0;player.energyOnKill=0;player.pulseAura=0;player.pulseTimer=0;player.extraDashChargeRank=0;player.dashCharges=1;player.afterglowCapacitor=0;player.salvageDividend=0;player.lastStand=0;player.phaseMomentumRank=0;player.dashMomentumTimer=0;player.repairMatrix=0;player.criticalBattery=0;player.singularityHunter=0;player.aegisCircuit=0;player.overclockRelay=0;player.lightField=0;player.lightFieldTimer=0;player.skillLevel=0;player.skillCooldown=0;player.skillActive=0;player.skillRingTick=0;player.skillShield=0;player.skillShieldHp=0;player.skillShieldMax=0;player.frostFieldTick=0;player.frostStormTimer=0;player.frostStormTick=0;skillMissiles=[];natureDrones=[];skillFx=[];player.natureDrones=natureDrones;player.natureDroneCharges=2;player.natureDroneCap=2;player.natureDroneChargeTimer=0;player.natureOverdrive=0;player.natureOverdriveBonus=0;player.natureWorldtreeProtocol=0;player.natureEvergreenCovenant=false;player.natureDpsDamageUpgrade=0;player.aetherGravitationalLensRank=0;player.aetherBlackSunDurationBonus=0;player.aetherBlackSunDamageBonus=0;player.natureAttackTimer=0;player.natureAttackCount=0;player.flashChainBonus=0;player.flashChainPower=1;player.flashCritChainBonus=0;player.flashCritChainTargets=0;player.flashStunDurationBonus=0;player.flashStunDamageBonus=0;player.flashQPower=1;player.flashQSpeed=1;player.novaOverclock=false;player.novaOverclockCount=0;player.cinderMark=false;player.shatterProtocol=false;player.frostFractureBonus=0;player.frostGlacierHeart=false;player.emberLastSpark=false;player.prismEcho=false;player.prismEchoCount=0;player.burnMult=1;player.burnSplash=false;player.phoenixHeal=0;player.infernoCrown=false;player.frostSlowDuration=1.6;player.shatterglass=false;player.absoluteZero=false;player.laserDamageMult=1;player.laserWidthBonus=0;player.laserVulnerability=false;player.ricochet=0;player.voidflares=0;player.maxVoidflares=3;player.luminizeMult=1;player.prismatic=false;player.phaseFlowBonus=0;player.phaseFlowTick=0;player.phaseFlowAttackCount=0;player.phaseFlowCadence=0;player.phaseFlowDuration=0;player.phaseFlowPower=0;player.phaseFlowExtraStrikes=0;player.phaseFlowCritBonus=0;player.phaseFlowBaseCrit=null;player.phaseFlowBaseRate=null;player.phaseFlowBaseSpeed=null;player.elementalEmpowerTimer=0;player.elementalDamageMult=1;player.elementalUltMult=1;player.elementalCooldownBonus=0;player.elementalSignature=false;player.elementalCubeSizeBonus=0;player.elementalCubeOverload=0;player.elementalChainBonus=0;player.elementalChainPower=1;player.elementalChainReaction=0;player.elementalFrostBonus=0;player.elementalFrostLattice=0;player.elementalMissileBonus=0;player.elementalMissilePower=1;player.elementalVerdantSwarm=0;player.elementalBurnPower=1;player.elementalBurningConstellation=0;player.bloodlettingTimer=0;player.bloodlettingMaxHpPenalty=0;player.vengeanceUltTimer=0;player.vengeanceShieldCap=0;player.vengeanceShieldHp=0;
 energy=0;ultLevel=0;build=[];shootCd=0;
}
const coreUpgradeDefs=[{id:'atk',name:'ATTACK MATRIX',glyph:'⚔',desc:'+0.5 ATK per rank.',base:40,max:20},{id:'crit',name:'CRITICAL LENS',glyph:'✹',desc:'+2 % critical chance per rank.',base:55,max:15},{id:'rate',name:'ATK SPEED CONTROL',glyph:'ϟ',desc:'+4% ATK Speed per rank.',base:50,max:20},{id:'hull',name:'MAX HP REINFORCEMENT',glyph:'⬡',desc:'+5 Max HP per rank.',base:35,max:20},{id:'armor',name:'DEF LATTICE',glyph:'▦',desc:'+2 DEF per rank.',base:45,max:15},{id:'speed',name:'PHASE DRIVE',glyph:'➤',desc:'+3% movement speed per rank.',base:45,max:15}];

function coreUpgradeRank(coreId,id){const upgrades=saveData.coreUpgrades||{};if(Number.isFinite(Number(upgrades[id])))return Number(upgrades[id]);let best=0;for(const value of Object.values(upgrades)){if(value&&typeof value==='object')best=Math.max(best,Number(value[id])||0)}return best}

function coreUpgradeCost(def,rank){return Math.floor(def.base*Math.pow(1.34,rank))}

function showVoidWeaponTenPull(rewards,onDone){
 const valid=(rewards||[]).filter(reward=>reward&&reward.claimKey);
 if(!valid.length){onDone?.();return;}
 const single=valid.length===1;
 const rarityRank=reward=>reward.type==='companion'?5:reward.type!=='weapon'?0:reward.rarity==='legendary'?5:reward.rarity==='unique'?4:3;
 const topRank=Math.max(...valid.map(rarityRank));
 const tier=topRank>=5?'gold':topRank>=4?'purple':'blue';
 const accent=tier==='gold'?'#ffd66b':tier==='purple'?'#c69aff':'#72dfff';
 let phase='box',revealed=false,boxOpening=false;
 state='voidWeaponDelivery';
 const overlay=$('overlay'),modal=$('modal');
 overlay.classList.remove('hidden','closing');
 modal.className='modal void-delivery-modal void-ten-pull-modal';
 const render=()=>{
  if(phase==='box'){
   modal.innerHTML='<div class="eyebrow">VOID SHOP · MYSTERY DELIVERY</div><h2>'+(boxOpening?'OPENING MYSTERY BOX':'MYSTERY BOX')+'</h2><p>'+(boxOpening?'The seal is breaking…':single?'One reward inside. Open to reveal it.':'Ten rewards inside. Open to reveal them.')+'</p><div class="void-delivery-stage '+(boxOpening?'is-opening':'is-sealed')+'" style="--delivery-accent:'+accent+'"><div class="void-delivery-orbit orbit-one"></div><div class="void-delivery-orbit orbit-two"></div><div class="void-delivery-scan" aria-hidden="true"></div><div class="void-delivery-rune-ring" aria-hidden="true">◇ · ✦ · ◇ · ✧ · ◇ · ✦ · ◇ · ✧</div><div class="void-delivery-box">'+icon('chest','')+'<span class="delivery-box-glow"></span><span class="delivery-box-lid"></span><span class="delivery-box-mark">'+(boxOpening?'✦':'?')+'</span><span class="delivery-box-base"></span></div>'+(boxOpening?'<div class="void-delivery-sparks" aria-hidden="true">✦ · ✧ · ✦</div>':'')+'</div><p class="void-delivery-hint">'+(boxOpening?'OPENING…':single?'ONE REWARD SEALED INSIDE':'THE BOX CONTAINS 10 REWARDS')+'</p><div class="void-delivery-actions"><button class="btn void-delivery-primary" id="voidTenPullAction" '+(boxOpening?'disabled':'')+'>'+(boxOpening?'OPENING…':'OPEN MYSTERY BOX')+'</button></div>';
   const beginOpening=()=>{if(boxOpening)return;sfx('ui');boxOpening=true;render();setTimeout(()=>{phase='sequence';render();},820);};
   modal.querySelector('#voidTenPullAction')?.addEventListener('click',beginOpening);
   modal.querySelector('.void-delivery-stage')?.addEventListener('click',beginOpening);
   return;
  }
  const cards=valid.map((reward,index)=>{
   const weapon=reward.type==='weapon'?getVoidWeapon(reward.weaponId):null;
   const companion=reward.type==='companion'?getCompanion(reward.companionId):null;
   const rank=rarityRank(reward);
   const cardTier=rank>=5?'gold':rank>=4?'purple':'blue';
   const color=companion?.color||(rank>=5?'#ffd66b':rank>=4?'#c69aff':'#72dfff');
   const glyph=weapon||companion?itemIcon(weapon||companion):icon('fragments','✧');
   const title=reward.presentationOnly?'MILESTONE REWARD':(weapon?.name||companion?.name||'NEXUS FRAGMENTS');
   const detail=reward.presentationOnly?'ALREADY CLAIMED':(companion?'LEGENDARY ★★★★★ COMPANION'+(reward.convertedFragments?' · +'+reward.convertedFragments+' FRAGMENTS':''):weapon?(weapon.rarity==='legendary'?'LEGENDARY ★★★★★':weapon.rarity==='unique'?'UNIQUE ★★★★':'RARE ★★★')+' VOID WEAPON':'+ '+reward.amount+' FRAGMENTS');
   const conversion=reward.convertedFragments?'<em class="void-duplicate-conversion">'+icon('fragments','✦')+' CONVERTED TO '+reward.convertedFragments.toLocaleString()+' FRAGMENTS</em>':'';
   return '<article class="void-ten-pull-card tier-'+cardTier+'" style="--pull-accent:'+color+';animation-delay:'+(index*35)+'ms"><span class="void-ten-pull-index">PULL '+String(index+1).padStart(2,'0')+'</span><div class="void-ten-pull-glyph">'+(revealed?glyph:icon('unknown','?'))+'</div><b>'+(revealed?title:'SEALED')+'</b><small>'+(revealed?detail:'MYSTERY REWARD')+'</small>'+(revealed?conversion:'')+'</article>';
  }).join('');
  modal.innerHTML='<div class="eyebrow">VOID SHOP · MYSTERY DELIVERY</div><h2>'+(revealed?(single?'REWARD REVEALED':'10 RESULTS REVEALED'):(single?'SINGLE PULL':'TEN-PULL SEQUENCE'))+'</h2><p>'+(revealed?(single?'Your reward has been revealed.':'All ten rewards have been revealed together. Highest rarity determines the reveal animation.'):(single?'Reveal the reward to identify its contents.':'Reveal all ten results together.'))+'</p><div class="void-ten-pull-stage tier-'+tier+' '+(revealed?'is-revealed':'is-sealed')+'" style="--pull-accent:'+accent+'"><div class="void-ten-pull-rings" aria-hidden="true"></div><div class="void-ten-pull-grid '+(single?'is-single':'')+'">'+cards+'</div></div><div class="void-delivery-actions"><button class="btn void-delivery-primary" id="voidTenPullAction" style="--delivery-accent:'+accent+'">'+(revealed?'SECURE '+(single?'REWARD':'REWARDS'):(single?'REVEAL REWARD':'REVEAL ALL 10'))+'</button></div>';
  modal.querySelector('#voidTenPullAction')?.addEventListener('click',()=>{
   sfx('ui');
   if(!revealed){revealed=true;render();return;}
   const claims=new Set(valid.filter(reward=>!reward.presentationOnly).map(reward=>reward.claimKey));
   if(claims.size){saveData.pendingVoidWeaponRewards=(saveData.pendingVoidWeaponRewards||[]).filter(item=>!claims.has(item.claimKey));persist();}
   hideModal();setTimeout(()=>onDone?.(),340);
  });
 };
 render();
}

function showCoreUpgradeSystem(back=showMainMenu,initialTab='upgrades'){
 let activeTab=initialTab;
 state='voidShop';$('overlay').classList.remove('hidden','closing');const modal=$('modal');
 const render=()=>{
  modal.className='modal core-upgrade-modal void-shop-modal';
  const upgrade=saveData.coreUpgrades||{};
  const upgradesHtml=coreUpgradeDefs.map(d=>{const rank=coreUpgradeRank(null,d.id),cost=coreUpgradeCost(d,rank),max=rank>=d.max;return `<div class="core-upgrade-card"><div class="core-upgrade-icon">${perkIcon(d.glyph,d.name)}</div><b>${d.name}</b><small>${d.desc}</small><div class="core-upgrade-rank">RANK ${rank} / ${d.max}</div><button class="btn" data-upgrade="${d.id}" ${max||saveData.coreCurrency<cost?'disabled':''}>${max?'MAX RANK':`UPGRADE · ${cost} ${icon('fragments','✦')}`}</button></div>`}).join('');
  modal.innerHTML=`<div class="eyebrow">NEXUS EXCHANGE</div><h2>VOID SHOP</h2><p>Spend Nexus Fragments on permanent core upgrades or mystery deliveries. Core upgrades are saved between runs.</p><div class="currency-banner">${icon('fragments','✦')} NEXUS FRAGMENTS <b>${saveData.coreCurrency||0}</b></div><nav class="void-shop-tabs"><button type="button" data-shop-tab="upgrades" ${activeTab==='upgrades'?'aria-current="page"':''}>PERMANENT UPGRADES</button><button type="button" data-shop-tab="boxes" ${activeTab==='boxes'?'aria-current="page"':''}>MYSTERY DELIVERIES</button></nav>${activeTab==='upgrades'?'<div class="core-upgrade-grid">'+upgradesHtml+'</div>':`<section class="void-shop-boxes"><div class="void-shop-box-art">${icon('chest','')}<span>?</span><i></i><i></i></div><h3>MYSTERY DELIVERY</h3><p>Each opening grants one reward: 2.5% Legendary Void Weapon, 2.5% Legendary Companion, 12% Unique weapon, 33% Rare weapon, or 50% Nexus Fragments. Ten pulls cost 4,500 Fragments instead of 5,000, saving 10%.</p><div class="void-shop-purchase-row"><button type="button" class="btn" id="buyMysteryOne" ${!developerMode&&saveData.coreCurrency<500?'disabled':''}>OPEN ×1 <b>${developerMode?'FREE · DEV MODE':'500 '+icon('fragments','✦')}</b></button><button type="button" class="btn" id="buyMysteryTen" ${!developerMode&&saveData.coreCurrency<4500?'disabled':''}><span class="void-pull-discount-tag">SAVE 10%</span>OPEN ×10 <b>${developerMode?'FREE · DEV MODE':'4,500 '+icon('fragments','✦')}</b></button></div></section>`}<div class="menu-actions"><button class="btn" id="coreUpgradeBack">← BACK</button></div><p class="save-note">Purchases and permanent upgrades are saved in this browser.</p>`;
  modal.querySelectorAll('[data-shop-tab]').forEach(b=>b.onclick=()=>{activeTab=b.dataset.shopTab;render()});
  modal.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{const d=coreUpgradeDefs.find(x=>x.id===b.dataset.upgrade),rank=coreUpgradeRank(null,d.id),cost=coreUpgradeCost(d,rank);if(!d||rank>=d.max||saveData.coreCurrency<cost)return;saveData.coreCurrency-=cost;saveData.coreUpgrades[d.id]=rank+1;persist();sfx('ui');render()});
  const buy=count=>{
   const cost=count===10?4500:500;if(!developerMode&&saveData.coreCurrency<cost)return;
   if(!developerMode)saveData.coreCurrency-=cost;
   const rewards=[];
   for(let i=0;i<count;i++){
    const nextPity=Math.min(60,Math.max(0,Number(saveData.voidWeaponPity)||0)+1);
    const guaranteedLegendary=nextPity>=60;
    const roll=Math.random();let pool=null;let rarity=null;
    if(guaranteedLegendary||roll<.05){rarity='legendary';pool=voidWeapons.filter(w=>w.rarity==='legendary');}
    else if(roll<.17){rarity='unique';pool=voidWeapons.filter(w=>w.rarity==='unique');}
    else if(roll<.50){rarity='rare';pool=voidWeapons.filter(w=>w.rarity==='rare');}
    if(rarity==='legendary'){
      const mustBeSignature=Boolean(saveData.voidWeaponNextLegendarySignature);
      const awardCompanion=!guaranteedLegendary&&!mustBeSignature&&Math.random()>=0.5;
      saveData.voidWeaponPity=0;
      if(awardCompanion){
        const companionPool=companions.filter(companion=>companion.rarity==='legendary');
        const companion=companionPool[Math.floor(Math.random()*companionPool.length)];
        const grant=grantCompanion(saveData,companion.id,1);saveData=grant.saveData;
        rewards.push({type:'companion',companionId:companion.id,rarity:companion.rarity,stars:companion.stars,convertedFragments:grant.convertedFragments||0,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
      }else{
        const eligible=mustBeSignature?pool.filter(w=>w.category==='signature'):pool;
        const weapon=eligible[Math.floor(Math.random()*eligible.length)];
        if(mustBeSignature)saveData.voidWeaponNextLegendarySignature=false;
        else if(guaranteedLegendary&&weapon.category==='general')saveData.voidWeaponNextLegendarySignature=true;
        const grant=grantVoidWeaponToSave(saveData,weapon.id,1);saveData=grant.saveData;
        const convertedFragments=grant.convertedFragments||0;
        rewards.push({type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
      }
    }else{
      saveData.voidWeaponPity=nextPity;
      if(pool?.length){const weapon=pool[Math.floor(Math.random()*pool.length)];const grant=grantVoidWeaponToSave(saveData,weapon.id,1);saveData=grant.saveData;const convertedFragments=grant.convertedFragments||0;rewards.push({type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});}
      else{const amount=50;saveData.coreCurrency+=amount;rewards.push({type:'nexus-fragments',amount,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});}
    }
   }
   saveData.pendingVoidWeaponRewards=[...(saveData.pendingVoidWeaponRewards||[]),...rewards];persist();sfx('ui');
   const finish=()=>showCoreUpgradeSystem(back,'boxes');
   hideModal();
   showVoidWeaponTenPull(rewards,finish);
  };
  modal.querySelector('#buyMysteryOne')?.addEventListener('click',()=>buy(1));
  modal.querySelector('#buyMysteryTen')?.addEventListener('click',()=>buy(10));
  modal.querySelector('#coreUpgradeBack').onclick=back;
 };
 render();
}

function awardCoreCurrency(){if(currentWorld===-1)return;const reward=8+(currentWorld+1)*5+Math.max(0,room-1)*3;saveData.coreCurrency=(saveData.coreCurrency||0)+reward;persist();}

function coreUnlockRequirement(id){return CORE_UNLOCK_REQUIREMENTS[id]||null;}

function isCoreUnlocked(id){if(developerMode)return true;const req=coreUnlockRequirement(id);if(!req)return true;const requiredWorld=worlds[req.worldIndex];return !!requiredWorld&&(saveData.bestRooms?.[req.worldIndex]||0)>=requiredWorld.rooms;}

function coreUnlockMessage(id){const req=coreUnlockRequirement(id);return req?`LOCKED · COMPLETE ${req.label} TO UNLOCK`:'CORE LOCKED';}

function showVoidWeaponInventory(coreId){
 const modal=$('modal');
 const coreName=cores.find(item=>item.id===coreId)?.name||coreId.toUpperCase();
 const render=()=>{
  const owned=getOwnedVoidWeapons(saveData);
  const equippedId=saveData.equippedVoidWeapons?.[coreId]||null;
  const equipped=equippedId?getVoidWeapon(equippedId):null;
  modal.className='modal void-weapon-inventory-modal';
  modal.innerHTML=`<button type="button" class="world-holo-back" id="voidWeaponInventoryBack" aria-label="Back to core selection" title="Back to core selection">←</button>
   <div class="eyebrow">ARMORY</div><h2>VOID WEAPONS</h2>
   <p>Equip a weapon to <b>${coreName}</b>. Any core can use any weapon, but signature passives only work with their matching core.</p>
   <div class="void-weapon-current">${equipped?'<span class="void-weapon-current-glyph" style="color:'+equipped.color+'">'+itemIcon(equipped)+'</span><div><small>CURRENTLY EQUIPPED</small><b>'+equipped.name+'</b><em>'+(equipped.category==='general'?'GENERAL PASSIVE ACTIVE':equipped.signatureCoreId===coreId?'SIGNATURE PASSIVE ACTIVE':'STATS ONLY · SIGNATURE INACTIVE')+'</em></div><button type="button" class="btn" id="voidWeaponUnequip">UNEQUIP</button>':'<span class="void-weapon-current-glyph">'+icon('attack','＋')+'</span><div><small>CURRENT LOADOUT</small><b>EMPTY SLOT</b><em>Equip one weapon to this core.</em></div>'}</div>
   <div class="void-weapon-inventory-list">${owned.length?owned.map(weapon=>{const isEquipped=weapon.id===equippedId,signature=weapon.signatureCoreId===coreId;const rank=weapon.refinementLevel||0,canRefine=weapon.copies>1&&rank<MAX_VOID_WEAPON_REFINEMENT;return '<article class="void-weapon-card '+(isEquipped?'is-equipped':'')+'" style="--weapon-accent:'+weapon.color+'"><div class="void-weapon-card-head"><span class="void-weapon-card-glyph">'+itemIcon(weapon)+'</span><div><b>'+weapon.name+'</b><small>'+(weapon.rarity||'legendary').toUpperCase()+' · COPIES '+weapon.copies+' · RANK '+rank+'/'+MAX_VOID_WEAPON_REFINEMENT+'</small></div><span class="void-weapon-card-status">'+(isEquipped?'EQUIPPED':'OWNED')+'</span></div><p class="void-weapon-card-desc">'+weapon.description+'</p><div class="void-weapon-stats">'+weaponStatMarkup(weapon)+'</div><div class="void-weapon-passive"><small>'+weapon.passive.name+(weapon.category==='general'?' · GENERAL':signature?' · SIGNATURE ACTIVE':' · SIGNATURE: '+(cores.find(item=>item.id===weapon.signatureCoreId)?.name||weapon.signatureCoreId))+'</small><p>'+highlightVoidWeaponNumbers(weapon.passive.description)+'</p></div><button type="button" class="btn void-weapon-equip-button" data-equip-weapon="'+weapon.id+'" '+(isEquipped?'disabled':'')+'>'+(isEquipped?'CURRENTLY EQUIPPED':'EQUIP TO '+coreName.toUpperCase())+'</button><button type="button" class="btn void-weapon-refine-button" data-refine-weapon="'+weapon.id+'" '+(!canRefine?'disabled':'')+'>'+(rank>=MAX_VOID_WEAPON_REFINEMENT?'MAX REFINEMENT':canRefine?'REFINE · USE 1 COPY':'NEED AN EXTRA COPY')+'</button></article>';}).join(''):'<div class="void-weapon-empty"><span>'+icon('chest','◇')+'</span><b>NO WEAPONS YET</b><p>Clear milestone rooms to earn mystery deliveries. Most contain Nexus Fragments, but some hold a Void Weapon.</p></div>'}</div>`;
  $('voidWeaponInventoryBack').onclick=()=>showCoreSelection(coreId);
  const unequipButton=$('voidWeaponUnequip');
  if(unequipButton)unequipButton.onclick=()=>{const result=unequipVoidWeapon(saveData,coreId);saveData=result.saveData;persist();sfx('ui');render();};
  modal.querySelectorAll('[data-equip-weapon]').forEach(button=>button.addEventListener('click',()=>{const result=equipVoidWeapon(saveData,coreId,button.dataset.equipWeapon);if(!result.equipped){notify('COULD NOT EQUIP WEAPON');return;}saveData=result.saveData;persist();sfx('ui');render();}));
  modal.querySelectorAll('[data-refine-weapon]').forEach(button=>button.addEventListener('click',()=>{const result=refineVoidWeapon(saveData,button.dataset.refineWeapon);if(!result.refined){notify(result.reason==='max-refinement'?'MAX RANK REACHED':'NEED AN EXTRA COPY');return;}saveData=result.saveData;persist();sfx('ui');notify('WEAPON REFINED · RANK '+result.level);render();}));
 };
 $('overlay').classList.remove('hidden','closing');
 render();
}

function showCoreSelection(previewCoreId=null){
 $('overlay').classList.remove('companion-inventory-overlay');
 // Backfill Companion access for existing saves that completed the campaign before this system was added.
 const campaignAlreadyPassedUnlock=(Number(saveData.bestRooms?.[0])||0)>=10||Number(saveData.lastWorld)>0||Number(saveData.campaignCheckpoint?.world)>0||(typeof allWorldsCleared==='function'&&allWorldsCleared());
 if(!saveData.companionSystemUnlocked&&campaignAlreadyPassedUnlock){saveData=normalizeCompanionSave(saveData);saveData.companionSystemUnlocked=true;persist();}
 clearToast();state='coreselect';const modal=$('modal');let selected=Math.max(0,cores.findIndex(c=>c.id===(previewCoreId||player.coreId)));
 modal.className='modal world-hologram-modal core-hologram-modal';
 modal.innerHTML=`<button type="button" class="world-holo-back" id="coreHoloBack" aria-label="Back to world select" title="Back to world select">←</button>
 <div class="world-holo-topline"><span class="eyebrow">CORE DATABASE / ORIGIN MATRIX</span><span class="world-holo-signal"><i></i> CORE LINK STABLE</span></div>
 <h2>SELECT YOUR CORE</h2><p class="world-holo-subtitle">Choose a core and inspect its abilities.</p>
 <div class="world-holo-stage core-holo-stage"><div class="world-holo-scanline"></div>
 <div class="core-holo-side-icons core-holo-abilities" id="coreHoloAbilities" aria-label="Core abilities"></div>
 <div class="core-holo-side-icons core-holo-evolutions" id="coreHoloEvolutions" aria-label="Core evolution ranks"></div><div class="world-holo-planet-wrap core-holo-visual"><div class="world-holo-orbit world-holo-orbit-a"></div><div class="world-holo-orbit world-holo-orbit-b"></div>
 <div class="world-holo-planet core-holo-planet" id="coreHoloPlanet"><div class="world-holo-planet-surface"></div><div class="world-holo-atmosphere"></div><div class="world-holo-planet-ring"></div><span id="coreHoloGlyph" aria-hidden="true"></span></div></div>
 <div class="world-holo-data"><div class="world-holo-kicker" id="coreHoloKicker">ORIGIN 01 / CORE MATRIX</div><h3 id="coreHoloName"></h3><div class="world-holo-rule"><span></span></div>
 <p class="world-holo-description" id="coreHoloDescription" tabindex="0" aria-live="polite"></p>
 <div class="world-holo-readouts core-holo-readouts"><div><small>ATTACK</small><b id="coreHoloAttack">—</b></div><div><small>MAX HP</small><b id="coreHoloSpeed">—</b></div><div><small>DEF</small><b id="coreHoloHull">—</b></div><div><small>ELEMENT</small><b id="coreHoloElement">—</b></div><div><small>ATK SPEED</small><b id="coreHoloFireRate">—</b></div><div><small>SIZE</small><b id="coreHoloSize">—</b></div></div>
 <div class="core-loadout-row"><div class="void-weapon-equipment" id="coreVoidWeaponSlot"></div><div class="companion-equipment" id="coreCompanionSlot"></div></div>
 <button class="world-holo-deploy" id="coreHoloDeploy">SELECT CORE <span>→</span></button></div></div>
 <div class="world-holo-navigation"><button type="button" class="world-holo-step" id="coreHoloPrev" aria-label="Previous core">←</button><div class="world-holo-track" id="coreHoloTrack">${cores.map((c,i)=>`<button type="button" class="world-holo-node" data-holo-core="${i}" style="--world-accent:${c.color}" aria-label="Select ${c.name}"><span>${String(i+1).padStart(2,'0')}</span><b>${c.name.replace(/\s+CORE$/i, '')}</b><i></i></button>`).join('')}</div><button type="button" class="world-holo-step" id="coreHoloNext" aria-label="Next core">→</button></div>
 <div class="world-holo-footer"><span>CORE MASTERY PERSISTS</span></div>`;
 // Reattach cached canvases when returning from inventory or a run.
 modal.querySelectorAll('[data-holo-core]').forEach((button,i)=>{
  const sprite=coreMedia.art?.get(cores[i].id)?.sprite;
  if(sprite)button.querySelector('span').replaceChildren(sprite);
 });
 const desc=$('coreHoloDescription');
 const statsFor=c=>{const id=(c.id||'').toLowerCase();const map={ember:['','100','0','FIRE','0.84/s','Large'],frost:['','82','18','FROST','1.00/s','Small'],nova:['','78','0','AETHER','1.00/s','Medium'],flash:['','62','0','LIGHTNING','1.38/s','Small'],remielle:['','88','0','LUMINE','1.12/s','Small'],nature:['','90','0','NATURE','1.00/s','Medium'],elemental:['','86','0','SPECTRUM','1.05/s','Medium'],vengeance:['','96','0','BLOOD','0.58/s','Large']};const stats=map[id]||['','100','0','UNKNOWN','1.00/s','Medium'];return [String(Number((10*(c.dmg??1)).toFixed(1))),...stats.slice(1)];};

function selectCore(index,animate=true){selected=(index+cores.length)%cores.length;const c=cores[selected],unlocked=isCoreUnlocked(c.id),vals=statsFor(c);
 modal.style.setProperty('--world-accent',c.color||'#72f6ff');modal.style.setProperty('--world-secondary',c.color||'#174c78');modal.dataset.selectedCore=String(selected);
 $('coreHoloPlanet').className='world-holo-planet core-holo-planet core-holo-'+c.id+(c.id==='elemental'?' elemental-spectrum':'')+(animate?' is-arriving':'');
 const portrait=coreMedia.art?.get(c.id)?.portrait;
 $('coreHoloGlyph').replaceChildren(portrait || c.glyph);
 portraitFrame=-1;
 if(animate)playCoreSound(c.id,'preview');
 const coreIconInfo={
 ember:{a:[['✦','NORMAL ATTACK','Fire shots ignite enemies, dealing burn damage over time.'],['✧','PASSIVE','Critical hits against burning enemies deal +25% critical damage, gaining another +1% per player level.'],['E','CORE SKILL','RING OF FIRE · Cooldown 14s. Surround yourself with a damaging orange fire ring that burns nearby enemies.'],['Q','ULTIMATE','SOLAR FLARE · Spend 100 energy to scorch all enemies and ignite them, dealing burst damage followed by burn damage over time.']],e:[['♨','LV 5','Burn damage +30% from all sources.'],['✹','LV 10','Burning enemies explode on defeat, damaging and igniting nearby enemies.'],['✦','LV 15','Defeating a burning enemy restores 3 HP.'],['☀','LV 20','Deal 20% more damage to burning enemies.']]},
 frost:{a:[['❄','NORMAL ATTACK','Ice bolts apply chill. At 5 stacks, enemies freeze briefly.'],['✧','PASSIVE','While a shield is active, Frost deals +25% damage, gaining another +0.75% per player level.'],['E','CORE SKILL','Gain a shield and a frost field that chills enemies. Enemies that hit the shield freeze instantly.'],['Q','ULTIMATE','A 5-second blizzard damages enemies, then freezes survivors.']],e:[['❄','LV 5','Ice hits slow enemies for 50% longer.'],['⬡','LV 10','Gain +12 DEF and +12 MAX HP, then restore 12 HP.'],['✧','LV 15','Deal 15% more damage to slowed enemies.'],['❅','LV 20','Chill/slow duration is set to 3.2 seconds.']]},
 nova:{a:[['◉','NORMAL ATTACK','Fire two pale-gold piercing beams toward your target. Twin Cannon adds one extra beam per rank: 2 beams at base, 3 at rank 1, and 4 at rank 2. Beam hits deal Aether damage and apply Rend.'],['✦','PASSIVE','Aether beams, Event Horizon, Black Sun, and Void Weapon singularities apply Aether Rend. Each stack reduces enemy ATK by 5% and increases damage taken by 5%, up to 10 stacks. Works on enemies, minibosses, bosses, and the Singularity.'],['E','CORE SKILL','EVENT HORIZON · A field follows you for 5 seconds, immobilizing nearby enemies and dealing Aether damage while applying Rend. It then launches a black hole toward the Singularity, a boss, the densest enemy cluster, or a random direction before collapsing.'],['Q','ULTIMATE','BLACK SUN · Spend 100 energy to become invulnerable for 10 seconds and draw nearby enemies in. Existing Aether singularities detonate on activation. Primary beam attacks and their Void Weapon triggers pause during the transformation. The final blast grows with each unique enemy consumed; bosses and the Singularity take 100% more explosion damage.']],e:[['◉','LV 5','Event Horizon / singularity radius +8%.'],['ϟ','LV 10','Singularity detonation damage +10%.'],['◈','LV 15','Enemies inside Aether singularities take 15% more periodic damage.'],['◉','LV 20','Black Sun detonation damage +15%.']]},
 flash:{a:[['ϟ','NORMAL ATTACK','Lightning jumps to nearby enemies for 58% of primary-hit damage per hop.'],['✦','PASSIVE','Enemies hit by chain lightning take +25% ultimate damage for 6 seconds.'],['E','CORE SKILL','Stuns nearby enemies and makes them take 25% more damage.'],['Q','ULTIMATE','Calls down lightning strikes for 10 seconds.']],e:[['ϟ','LV 5','Chains jump to two additional enemies and deal 15% more chain damage.'],['⚡','LV 10','Stunned enemies take 20% more damage.'],['✦','LV 15','Critical hits increase chain damage and add one chain jump.'],['☼','LV 20','Thunderfield strikes 30% faster and deals 20% more damage.']]},
 remielle:{a:[['✦','NORMAL ATTACK','Feather shots build Lumine. At 4 stacks, Lumox deals bonus damage and grants a Void Burst.'],['✧','PASSIVE','Enemy defeats generate Light Crystals that attack nearby enemies and boost Void Burst damage.'],['E','CORE SKILL','Enter Prism Flight, gaining ATK Speed, projectile speed, a small shield, and repeated light strikes.'],['Q','ULTIMATE','Deals burst damage, creates Light Crystal zones, and applies damage over time.']],e:[['❀','LV 5','Lumox burst damage increased by 20%.'],['✧','LV 10','Daybreak Waltz lasts 1.5 seconds longer.'],['◌','LV 15','Enemies carrying Lumine Buildup take 15% more damage.'],['✦','LV 20','Store a fourth Void Burst and gain +25% Lumox damage.']]},
 nature:{a:[['❧','NORMAL ATTACK','Vines root enemies for 2 seconds, but rooted enemies can still attack.'],['✦','PASSIVE','Each living summoned drone increases damage from all sources by +10%.'],['E','CORE SKILL','Summon drones that orbit, attack nearby enemies, and heal you and allies.'],['Q','ULTIMATE','Boosts active drones, improving healing, damage, attack buffs, and speed.']],e:[['❧','LV 5','Vine binds last 0.5 seconds longer per rank.'],['❧','LV 10','Support drones heal more and provide a stronger attack buff.'],['❧','LV 15','DPS drones deal more damage and attack faster.'],['✦','LV 20','Verdant Overdrive lasts longer and improves drone output.']]},
 elemental:{a:[['◈','NORMAL ATTACK','Fires projectiles that randomly deal Fire, Frost, Lightning, or Nature damage.'],['✦','PASSIVE','Critical hits gain bonus critical damage per active elemental effect, up to +40%.'],['E','CORE SKILL','Applies all four elemental effects for 10 seconds.'],['Q','ULTIMATE','Strikes every enemy and the singular core with all four elements.']],e:[['◈','LV 5','Elemental attacks deal 10% more damage.'],['✺','LV 10','Elemental Convergence cooldown reduced by 2 seconds.'],['✦','LV 15','Elemental damage increased by another 12%.'],['◈','LV 20','Prismatic Cataclysm deals 25% more damage.']]},
 vengeance:{a:[['⟡','NORMAL ATTACK','Fire piercing crimson crescent blades. Every second hit fires a bonus blade that cleaves nearby enemies and applies stacking Bleed.'],['✦','PASSIVE · DEFIANCE','For each 1% of MAX HP missing, gain +0.75% damage reduction, up to 75%.'],['E','CORE SKILL · CRIMSON SURGE','Sacrifice current HP to gain a shield and stronger attacks for 12 seconds.'],['Q','ULTIMATE · SANGUINE RAMPAGE','Gain a powerful shield that regenerates over 14 seconds, gaining 6.5% MAX HP shield per second.']],e:[['⟡','LV 5','ATK increased by 12%.'],['♥','LV 10','Deal 18% more damage below 50% HP.'],['☠','LV 15','Deal 20% more damage to enemies below 30% HP.'],['✦','LV 20','Gain more missing-HP damage reduction and a stronger starting shield.']]}
 };
 const safeAttr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const iconStrip=(items,ability=false)=>items.map(([glyph,title,tip],i)=>'<button type="button" class="core-holo-mini-icon" data-tip-title="'+safeAttr(title)+'" data-tip-desc="'+safeAttr(tip)+'" aria-label="'+safeAttr(title+': '+tip)+'">'+(ability?abilityIcon(c.id,i,glyph):perkIcon(glyph,title))+'<small>'+safeAttr(title.split(' · ')[0])+'</small></button>').join('');
 const iconInfo=coreIconInfo[c.id]||coreIconInfo.ember;
 $('coreHoloAbilities').innerHTML='<div class="core-holo-icon-heading">ABILITIES</div>'+iconStrip(iconInfo.a,true);
 $('coreHoloEvolutions').innerHTML='<div class="core-holo-icon-heading">EVOLUTION</div>'+iconStrip(iconInfo.e);
 $('coreHoloKicker').textContent='ORIGIN '+String(selected+1).padStart(2,'0')+' / '+(unlocked?'ACCESS GRANTED':'ACCESS RESTRICTED');$('coreHoloName').textContent=c.name.toUpperCase();
 $('coreHoloAttack').textContent=vals[0];$('coreHoloSpeed').textContent=vals[1];$('coreHoloHull').textContent=vals[2];$('coreHoloElement').textContent=vals[3];$('coreHoloFireRate').textContent=vals[4];$('coreHoloSize').textContent=vals[5];
 const weaponId=saveData.equippedVoidWeapons?.[c.id],equippedWeapon=weaponId?getVoidWeapon(weaponId):null,weaponSlot=$('coreVoidWeaponSlot');
 if(weaponSlot){const signatureActive=!!equippedWeapon&&equippedWeapon.signatureCoreId===c.id;weaponSlot.innerHTML=equippedWeapon?'<button type="button" class="void-weapon-slot is-equipped '+(signatureActive?'is-signature-active':'')+'" id="manageCoreWeapon" style="--weapon-accent:'+equippedWeapon.color+'"><span class="void-weapon-slot-glyph">'+itemIcon(equippedWeapon)+'</span><span class="void-weapon-slot-copy"><small>VOID WEAPON EQUIPPED</small><b>'+equippedWeapon.name+'</b><em>'+(signatureActive?'✦ SIGNATURE PASSIVE ACTIVE':'GENERAL STATS ACTIVE')+'</em></span><span class="void-weapon-slot-action">MANAGE →</span></button>':'<button type="button" class="void-weapon-slot" id="manageCoreWeapon"><span class="void-weapon-slot-glyph">'+icon('attack','＋')+'</span><span class="void-weapon-slot-copy"><small>VOID WEAPON SLOT</small><b>NO WEAPON</b><em>Equip for stat bonuses.</em></span><span class="void-weapon-slot-action">INVENTORY →</span></button>';
  $('manageCoreWeapon')?.addEventListener('click',()=>showVoidWeaponInventory(c.id));
 }
 const companionSlot=$('coreCompanionSlot'),companionId=saveData.equippedCompanionId,companion=companionId?getCompanion(companionId):null,companionUnlocked=!!saveData.companionSystemUnlocked;
 if(companionSlot){companionSlot.innerHTML=companion?'<button type="button" class="companion-equipment-slot is-equipped" id="manageCoreCompanion" style="--companion-accent:'+companion.color+'"><span class="companion-equipment-glyph">'+itemIcon(companion)+'</span><span class="companion-equipment-copy"><small>COMPANION EQUIPPED</small><b>'+companion.name+'</b><em>✦ COMBAT SUPPORT ACTIVE</em></span><span class="companion-equipment-action">MANAGE →</span></button>':'<button type="button" class="companion-equipment-slot" id="manageCoreCompanion"><span class="companion-equipment-glyph">'+icon(companionUnlocked?'star':'lock','◇')+'</span><span class="companion-equipment-copy"><small>COMPANION SYSTEM</small><b>'+(companionUnlocked?'NO COMPANION':'COMPANION LOCKED')+'</b><em>'+(companionUnlocked?'Equip 1 companion for support.':'Clear World 1, Room 10 to unlock.')+'</em></span><span class="companion-equipment-action">'+(companionUnlocked?'ROSTER ↗':'LOCKED')+'</span></button>';
 $('manageCoreCompanion').disabled=!companionUnlocked;
 $('manageCoreCompanion')?.addEventListener('click',()=>{if(companionUnlocked)showCompanionInventory(c.id);});
 }
 const deploy=$('coreHoloDeploy');deploy.disabled=!unlocked;deploy.innerHTML=unlocked?'SELECT CORE <span>→</span>':'CORE LOCKED <span>⌁</span>';
 $('coreHoloPrev').disabled=selected===0;$('coreHoloNext').disabled=selected===cores.length-1;
 modal.querySelectorAll('[data-holo-core]').forEach((b,i)=>{b.classList.toggle('active',i===selected);b.classList.toggle('locked',!isCoreUnlocked(cores[i].id));b.classList.remove('has-signature-weapon');const badge=b.querySelector('.signature-weapon-badge');if(badge)badge.remove();b.setAttribute('aria-current',i===selected?'true':'false');});
 revealSelection(modal.querySelector('[data-holo-core="'+selected+'"]'));
 desc.textContent=unlocked?c.desc:coreUnlockMessage(c.id);
 desc.scrollTop=0;
 }

function deployCore(){const c=cores[selected];if(!isCoreUnlocked(c.id)){notify(coreUnlockMessage(c.id));return;}playCoreSound(c.id,'deploy');applyCoreDefaults(c);saveRunCheckpoint();notify(c.name+' selected · '+player.shots+' projectile'+(player.shots===1?'':'s'));const enterRun=()=>{hideModal();state='playing';last=performance.now();updateUI();showTutorialTip()};const intro=currentWorld>=0?worldIntroScenes[currentWorld]:null;if(intro)narrative.play(intro,{force:true,markSeen:true,onComplete:enterRun});else enterRun();}
 modal.querySelectorAll('[data-holo-core]').forEach((b,i)=>b.addEventListener('click',()=>selectCore(i)));$('coreHoloPrev').onclick=()=>selectCore(Math.max(0,selected-1));$('coreHoloNext').onclick=()=>selectCore(Math.min(cores.length-1,selected+1));$('coreHoloDeploy').onclick=deployCore;$('coreHoloBack').onclick=showWorldSelect;
 setupSelectorControls('coreHolo');
 selectCore(selected,false);
}

function showCoreDetails(id){
 const data={
 ember:{element:'FIRE',accent:'#ff9c65',base:'ATK ×1.35 · Move Speed ×0.90 · ATK Speed ×0.84 · Max HP 100 · Orb radius 11',passive:"EMBER PASSIVE — Critical hits against burning enemies deal +25% critical damage, gaining another +1% per player level.",normal:'Fire shots ignite enemies, dealing burn damage over time.',skill:'E · RING OF FIRE — Cooldown 14s. Surrounds you with a damaging ring that burns enemies. Skill upgrades increase its damage, size, and duration.',ultimate:'Q · SOLAR FLARE — At 100 energy, damages all enemies and sets them on fire. Mastery increases damage and burn duration.',visual:'Fire ring, ember bursts, and burn effects. Evolutions add explosions and healing.',evolutions:'LV5 Cinderheart: burn damage +30%. LV10 Ashfall: burning enemies explode on defeat. LV15 Phoenix Furnace: restore 3 HP when a burning enemy dies. LV20 Inferno Crown: +20% damage to burning enemies.',exclusive:'Rare relic: stronger Ring of Fire. Other perks improve burn damage; evolutions add explosions, healing, and bonus damage.'},
 frost:{element:'FROST',accent:'#8cecff',base:'ATK ×0.80 · Move Speed ×1.00 · ATK Speed ×1.00 · Max HP 82 · DEF 18 · Crit Chance 28% · 1 Ice Bolt',passive:"FROST PASSIVE — While a shield is active, Frost deals +25% damage, gaining another +0.75% per player level.",normal:'Ice bolts apply chill. At 5 stacks, enemies freeze briefly.',skill:'E · CRYO SHIELD — Gain a shield and surround yourself with a frost field that chills enemies. Enemies that hit your shield freeze instantly.',ultimate:'Q · SNOWSTORM — At 100 energy, a blizzard damages all enemies for 5 seconds, then freezes survivors. Bosses take an extra hit.',visual:'Ice bolts, frost bursts, and a visible shield. Evolutions improve freeze effects.',evolutions:'LV5 Permafrost: slow lasts 50% longer. LV10 Glacial Bastion: +12 DEF, +12 Max HP, and heal 12. LV15 Shatterglass: +15% damage to slowed enemies. LV20 Absolute Zero: chill/slow duration is set to 3.2s.',exclusive:'Absolute Aegis increases Cryo Shield capacity and duration; Crystal Resonance adds DEF and Crit Chance; Shatter Protocol boosts damage against frozen and chilled enemies.'},
 nova:{element:'AETHER (BLACK SUN)',accent:'#fff7cf',base:'ATK ×0.90 · Move Speed ×1.28 · ATK Speed ×1.00 · Max HP 78 · Twin piercing beams',passive:"AETHER PASSIVE — Aether beams, Event Horizon, Black Sun, and Void Weapon singularities apply Aether Rend: each stack reduces enemy ATK by 5% and increases damage taken by 5%, up to 10 stacks. Applies to regular enemies, singularity cores, minibosses, and bosses.",normal:'Fire two pale-gold piercing beams toward your target. Twin Cannon adds one extra beam per rank: 2 beams at base, 3 at rank 1, and 4 at rank 2. Beam hits deal Aether damage and apply Rend.',skill:'E · EVENT HORIZON — 10-second sequence: immobilizes enemies in range for 5 seconds while dealing Aether damage and applying Rend, then launches a moving singularity for 4 seconds before a final collapse.',ultimate:'Q · BLACK SUN — Requires 100 energy. Transform into a Black Sun for 10 seconds, becoming invulnerable while continuously pulling nearby enemies into the core. The final explosion gains damage for every unique enemy consumed. Bosses and the Singularity take 100% additional explosion damage.',visual:'Pale-gold piercing beams are Aether’s primary attack. Event Horizon forms a stasis well before releasing a moving singularity, while Black Sun becomes a dense dark orb wrapped in collapsing photon rings.',evolutions:'LV5 Event Horizon: singularity radius +8%. LV10 Singularity Amplifier: detonation damage +10%. LV15 Gravitational Resonance: enemies inside Aether singularities take 15% more periodic damage. LV20 Black Sun Aftershock: Black Sun detonation damage +15%.',exclusive:'Aether upgrades improve singularity radius, collapse damage, and Black Sun duration and damage.'},
 remielle:{element:'LUMINE',accent:'#ff9ed8',base:'ATK ×0.88 · Move Speed ×1.12 · ATK Speed ×1.12 · Max HP 88 · Crit Chance 15% · Stores up to 3 Void Burst charges (4 after Luminous Armory)',passive:"Each enemy slain generates 1 Light Crystal on the field. After 3 seconds, Light Crystals launch toward the nearest enemy. Up to 5 Light Crystals can be generated from slain enemies. Additionally, each Light Crystal on the field increases Void Burst damage by 12%, up to 48%.",normal:'Feather shots build Lumine. At 4 stacks, Lumox deals bonus damage and grants a Void Burst. Q uses stored Void Burst.',skill:'E · DAYBREAK WALTZ / PRISM FLIGHT — Cooldown 13s. Enter Prism Flight for 6.5s, gaining 25% ATK Speed and projectile speed, a small shield, and repeated light strikes. Upgrades extend its duration.',ultimate:'Q · RADIANT FINALE — Requires 100 energy. Deals burst damage to nearby enemies and the singularity core, then creates 5 Light Crystal zones that damage enemies nearby. Applies 8 seconds of damage over time, scaled by stored Void Burst. Affected enemies take 50% more Lumox damage.',visual:'Pink feather shots, Lumox bursts, and bright Prism Flight strikes.',evolutions:'LV5 Prismatic Snare: Lumox burst damage +20%. LV10 Prism Flight: Daybreak Waltz lasts 1.5s longer. LV15 Prismatic: marked enemies take +15% damage. LV20 Luminous Armory: store a fourth Void Burst and gain +25% Lumox damage.',exclusive:'Exclusive perks can strengthen Prism Flight strikes, extend its duration, add extra strikes, and improve Lumox. Evolution names and effects are listed separately above.'},
 nature:{element:'NATURE',accent:'#70e58a',base:'ATK ×0.92 · Move Speed ×1.05 · ATK Speed ×1.00 · Max HP 90 · Support-and-summon specialist',passive:"NATURE PASSIVE — Each living summoned drone increases damage from all sources by +10%.",normal:'Vines root hit enemies for 2 seconds, but they can still attack.',skill:'E · SYMBIOTIC DEPLOYMENT — Summon drones that orbit, attack nearby enemies, and heal you and allies. Evolves at LV5 to command 3 DPS drones, then at LV10 to command 3 DPS drones + 1 support drone (4 total).' ,ultimate:'Q · VERDANT OVERDRIVE — Boosts all active drones for 12 seconds, improving healing, damage, attack buffs, and speed.',visual:'Green vines and support and attack drones. Verdant Overdrive boosts them with a bright green glow.',evolutions:'LV5 Root Network: immediately deploys 2 DPS drones and 1 support drone, raising the active limit to 3. LV10 Symbiosis: immediately deploys 3 DPS drones and 1 support drone, raising the active limit to 4. LV15 Predator Bloom: DPS drones deal 16% more damage. LV20 Worldtree Protocol: DPS drone attacks deal 20% more damage.',exclusive:'Root Network improves vine bind duration; Symbiosis improves support-drone healing and attack buffs; Predator Bloom improves DPS drones; Worldtree Protocol extends and strengthens Verdant Overdrive. Rare perks can improve drone durability and damage reduction.'},flash:{element:'LIGHTNING',accent:'#ffe875',base:'ATK ×0.62 · Move Speed ×1.42 · ATK Speed ×1.38 · Max HP 62 · DEF 0 · Crit Chance 38% · 2 chain hops at 58% damage each',passive:"FLASH PASSIVE — Enemies hit by chain lightning take +25% damage from ultimate abilities for 6 seconds.",normal:'Lightning jumps to up to two nearby enemies for 58% of primary-hit damage per hop. Flash is fast with a high critical chance, but very little hull.',skill:'E · STATIC SHOCK — Stuns up to 3 nearby enemies and makes them take 25% more damage. Stun duration can grow through mastery and perks.',ultimate:'Q · THUNDERFIELD — At 100 energy, calls down lightning strikes for 10 seconds. Strike frequency and damage scale with Overdrive upgrades.',visual:'A gold-white lightning shard with branching arcs and bright impact flashes.',evolutions:'LV5 Arc Conductor: chain damage +10%. LV10 Static Charge: Static Shock stuns last 20% longer. LV15 Capacitor Surge: critical-hit damage +12%. LV20 Thunderfield Overdrive: strikes 15% faster and deal 10% more damage.',exclusive:'Storm Circuit adds chain jumps and damage; Static Overload increases damage taken by stunned enemies; Capacitor Cascade empowers chains after a critical primary hit; Thunder God strengthens Thunderfield.'},
 'elemental':{element:'SPECTRUM',accent:'#ff71cd',base:'ATK ×0.92 · Move Speed ×1.08 · ATK Speed ×1.05 · Max HP 86 · Crit Chance 18%',passive:"ELEMENTAL PASSIVE — Critical hits deal +8% critical damage per active elemental effect on the target, up to +40% with four active effects.",normal:'Fires glowing, cube-shaped projectiles that randomly deal Fire, Frost, Lightning, or Nature damage.',skill:'E · ELEMENTAL CONVERGENCE — Cooldown 16s. E only activates a 10-second buff; it does not apply enemy effects by itself. During the buff, Fire hits apply 5 burn stacks, Frost hits instantly freeze, Nature hits bind for 3.5 seconds, every Nature cube attack launches 3 homing seed missiles with 40% crit chance, and Lightning hits chain to up to 4 additional enemies for increased damage. Verdant Swarm adds more missiles.',ultimate:'Q · PRISMATIC CATACLYSM — At 100 energy, strike every enemy and the singular core with Fire, Frost, Lightning, and Nature at once. Ultimate Mastery improves the damage of every element.',visual:'A four-color Prism core that cycles Fire, Frost, Lightning, and Nature cube shots. Fire burns, Frost slows and freezes, Lightning chains between enemies, and Nature roots targets. E empowers elemental attacks for 10 seconds; Q strikes all enemies and the singular core with all four elements.',evolutions:'LV5 Spectrum Calibration: +10% elemental damage. LV10 Chromatic Tempest: Elemental Convergence cooldown reduced by 2 seconds. LV15 Convergence: +12% elemental damage. LV20 Fourfold Cataclysm: Prismatic Cataclysm deals 25% more damage.',exclusive:'Spectrum Mastery boosts all four elemental damage types; Cubic Overload strengthens cube damage and size; Chain Reaction improves lightning chains; Frost Lattice accelerates chill and lowers the freeze threshold; Verdant Swarm adds homing seed missiles during Elemental Convergence; Burning Constellation increases burn damage.'},
 vengeance:{element:'BLOOD',accent:'#ff304f',base:'ATK ×1.35 · Move Speed ×1.02 · ATK Speed ×0.58 · Max HP 96 · DEF 30 · Crit Chance 14% · Piercing crimson blades',passive:"VENGEANCE PASSIVE · DEFIANCE — For each 1% of Max HP missing, gain +0.75% damage reduction, up to 75% damage reduction.",normal:'Fire crimson crescent blades that pierce targets and cleave nearby enemies. Missing missing HP grants up to 75% damage reduction.',skill:'E · CRIMSON SURGE — Cooldown 16s. Sacrifice 30% of current HP, gain a shield equal to 39% max HP for 12 seconds, and increase auto-attack damage by 25% plus 0.5% per percentage point of missing HP for 12 seconds. The shield expires when the effect ends.',ultimate:'Q · SANGUINE RAMPAGE — At 100 energy, gain a shield equal to 65% max HP plus 0.65% per percentage point of missing HP. For 14 seconds, generate another 6.5% max HP as shield every second. All shield from this effect expires after 14 seconds.',visual:'Crimson crescent blades, red energy arcs, a crimson core avatar, and a persistent shield bar.',evolutions:'LV5 Crimson Momentum: +12% attack damage. LV10 Blood Frenzy: +18% damage below 50% HP. LV15 Ruthless Pursuit: +20% damage against enemies below 30% HP. LV20 Last Rites: increases missing-HP damage reduction by 5 % and gives Sanguine Rampage +20% starting shield.',exclusive:'Crimson Momentum increases attack damage; Blood Frenzy boosts damage below 50% HP; Ruthless Pursuit boosts damage against enemies below 30% health; Sanguine Reservoir increases Blood Shield gain; Blood Conversion converts healing into Blood Shield; Red Harvest boosts crimson-blade damage and grants Blood Shield from damage dealt; Last Rites improves missing-HP damage reduction and Sanguine Rampage shield capacity.'}
 }[id];if(!data)return showCoreSelection();
 $('overlay').classList.remove('hidden','closing');const modal=$('modal');modal.className='modal core-details-modal';
 const name=cores.find(c=>c.id===id).name;
 const statRows={ember:[['ATK','×1.35'],['ATK SPEED','×0.84'],['MOVE SPD','×0.90'],['MAX HP','100'],['ELEMENT','FIRE']],frost:[['ATK','×0.80'],['ATK SPEED','×1.00'],['MOVE SPD','×1.00'],['MAX HP','82'],['DEF','18'],['CRIT','28%'],['ELEMENT','FROST']],nova:[['ATK','×0.90'],['ATK SPEED','×1.00'],['MOVE SPD','×1.28'],['MAX HP','78'],['WEAPON','TWIN BEAMS']],remielle:[['ATK','×0.88'],['ATK SPEED','×1.12'],['MOVE SPD','×1.12'],['MAX HP','88'],['CRIT','15%'],['VOID BURST','3 (4 evolved)'],['ELEMENT','LUMINE']],nature:[['ATK','×0.92'],['ATK SPEED','×1.00'],['MOVE SPD','×1.05'],['MAX HP','90'],['ELEMENT','NATURE']],flash:[['ATK','×0.62'],['ATK SPEED','×1.38'],['MOVE SPD','×1.42'],['MAX HP','62'],['DEF','0'],['CRIT','38%'],['ELEMENT','LIGHTNING']] ,'elemental':[['ATK','×0.92'],['ATK SPEED','×1.05'],['MOVE SPD','×1.08'],['MAX HP','86'],['CRIT','18%'],['ELEMENT','SPECTRUM']],vengeance:[['ATK','×1.35'],['ATK SPEED','×0.58'],['MOVE SPD','×1.02'],['MAX HP','96'],['CRIT','14%'],['WEAPON','CRIMSON STAR'],['ELEMENT','BLOOD']]}[id]||[];
 const statMarkup=statRows.map(([k,v])=>`<div class="core-stat"><span>${k}</span><b>${v}</b></div>`).join('');
 const abilities=[{key:'⚔',name:'NORMAL ATTACK',desc:data.normal},{key:'✦',name:'PASSIVE',desc:data.passive},{key:'E',name:'CORE SKILL',desc:data.skill},{key:'Q',name:'ULTIMATE',desc:data.ultimate}];
 const abilityMarkup=abilities.map((a,i)=>`<div class="core-ability-icon" tabindex="0" data-tip-title="${a.name.replace(/"/g,'&quot;')}" data-tip-desc="${a.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${a.name}: ${a.desc.replace(/"/g,'&quot;')}"><span>${abilityIcon(id,i,a.key)}</span><small>${a.name}</small></div>`).join('');
 const evoGrowth={ember:'Core growth: +10% attack damage, +8 Max HP (heal 8), +2 DEF.',frost:'Core growth: +8% attack damage, +10 Max HP (heal 10), +3 DEF.',nova:'Core growth: +8% attack damage, +6 Max HP (heal 6).',remielle:'Core growth: +8% attack damage, +7 Max HP (heal 7).',nature:'Core growth: +8% attack damage, +6 Max HP (heal 6), +4% drone efficacy.','elemental':'Core growth: +10% attack damage, +8 Max HP (heal 8).',vengeance:'Core growth: +10% attack damage, +8 Max HP (heal 8).'}[id];
 const evoNames={ember:[['♨','Cinderheart','Burn damage +30% from all sources, including Ring of Fire.'],['✹','Ashfall','Burning enemies explode on defeat, damaging and igniting nearby enemies.'],['✦','Phoenix Furnace','Defeating a burning enemy restores 3 HP.'],['☀','Inferno Crown','Deal 20% more damage to burning enemies.']],frost:[['❄','Permafrost','Ice hits slow enemies for 50% longer.'],['⬡','Glacial Bastion','Gain +12 DEF and +12 Max HP, then restore 12 HP.'],['✧','Shatterglass','Deal 15% more damage to slowed enemies.'],['❅','Absolute Zero','Chill/slow duration is set to 3.2 seconds.']],nova:[['◉','Event Horizon','Singularity radius +8%.'],['✦','Singularity Amplifier','Singularity detonation damage +10%.'],['◈','Gravitational Resonance','Enemies inside Aether singularities take 15% more periodic damage.'],['◉','Black Sun Aftershock','Black Sun detonation damage +15.']],remielle:[['❀','Prismatic Snare','Lumox burst damage increased by 20%.'],['✧','Prism Flight','Daybreak Waltz lasts 1.5 seconds longer, allowing more autonomous light strikes.'],['◌','Prismatic','Enemies carrying Lumine Buildup take 15% more damage from all your attacks.'],['✦','Luminous Armory','Store a fourth Void Burst and gain +25% Lumox damage.']],nature:[['❧','Root Network','Vine binds last 0.5 seconds longer per rank.'],['❧','Symbiosis','Support drones heal more and provide a stronger attack buff.'],['❧','Predator Bloom','DPS drones deal more damage and attack faster.'],['✦','Worldtree Protocol','Verdant Overdrive lasts longer and improves drone output.']],flash:[['ϟ','Storm Circuit','Lightning chains jump to two additional enemies and deal 15% more chain damage.'],['⚡','Static Overload','Stunned enemies take 20% more damage from all sources.'],['✦','Capacitor Cascade','Critical normal attacks increase chain damage and add one chain jump.'],['☼','Thunder God','Thunderfield strikes 30% faster and deals 20% more damage.']],'elemental':[['◈','Spectrum Calibration','Elemental attacks deal 10% more damage.'],['✺','Chromatic Tempest','Elemental Convergence cooldown reduced by 2 seconds.'],['✦','Convergence','Elemental damage increased by another 12%.'],['◈','Fourfold Cataclysm','Prismatic Cataclysm deals 25% more damage.']],'vengeance':[['⟡','Crimson Momentum','ATK increased by 12%.'],['♥','Blood Frenzy','Deal 18% more damage while below 50% HP.'],['☠','Ruthless Pursuit','Deal 20% more damage to enemies below 30% HP.'],['✦','Last Rites','Gain 5 % of missing-HP damage reduction and start Sanguine Rampage with 20% more shield.']]}[id];
 const evoMarkup=evoNames.map((e,i)=>{const detail=`${e[2]} ${evoGrowth}`;return `<div class="core-evo-icon" tabindex="0" data-tip-title="LV ${[5,10,15,20][i]} · ${e[1]}" data-tip-desc="${detail.replace(/&/g,'&amp;').replace(/"/g,'&quot;') }" aria-label="Level ${[5,10,15,20][i]} ${e[1]}: ${detail}"><span>${perkIcon(e[0],e[1])}</span><small>LV ${[5,10,15,20][i]}</small></div>`}).join('');
 const exclusiveItemsByCore={
  ember:[
   {name:'Infernal Conflux',glyph:'♨',desc:'Empowers Ring of Fire with stronger pulses, more potent burn, and a wider area.'},
   {name:'Pyre Cascade',glyph:'✦',desc:'Makes burn effects increasingly potent.'},
   {name:'Cinder Mark',glyph:'♨',desc:'Burning enemies become more vulnerable to Ember attacks.'},
   {name:'Cinderheart',glyph:'♨',desc:'Burn damage increases by 30% from all sources.'},
   {name:'Ashfall',glyph:'☄',desc:'Burning enemies erupt when defeated, damaging and igniting nearby foes.'},
   {name:'Phoenix Furnace',glyph:'♥',desc:'Defeating burning enemies restores hull.'},
   {name:'Inferno Crown',glyph:'♛',desc:'Deal more damage to burning enemies.'}
  ],
  frost:[
   {name:'Absolute Aegis Relic',glyph:'❄',desc:'Strengthens Cryo Shield by increasing its protection and extending its duration.'},
   {name:'Crystal Resonance',glyph:'✦',desc:'Improves defensive plating and critical-hit potential.'},
   {name:'Shatter Protocol',glyph:'❄',desc:'Frost attacks deal increased damage to frozen and chilled enemies.'},
   {name:'Permafrost',glyph:'❄',desc:'Ice hits keep enemies slowed for longer.'},
   {name:'Glacial Bastion',glyph:'⬡',desc:'Increases DEF and Max HP, then restores HP.'},
   {name:'Shatterglass',glyph:'◇',desc:'Deal 15% more damage to slowed enemies.'},
   {name:'Absolute Zero',glyph:'❅',desc:'Sets chill/slow duration to 3.2 seconds.'}
  ],
  nova:[
   {name:'Supernova Guidance',glyph:'✦',desc:'Homing Missile Salvo launches a larger, harder-hitting volley.'},
   {name:'Prismatic Overdrive',glyph:'✦',desc:'Boosts attack power and firing speed.'},
   {name:'Prism Echo',glyph:'✧',desc:'Strengthens Aether beam damage and improves the bonus effect triggered by empowered beam attacks.'},
   {name:'Prism Focus',glyph:'✧',desc:'Increases Aether twin-beam damage.'},
   {name:'Overclock',glyph:'ϟ',desc:'Every fourth Aether auto-attack deals +35% damage and gains a wider beam hitbox.'},
   {name:'Spectrum Burn',glyph:'◈',desc:'Aether beam hits mark enemies so they take increased damage.'},
   {name:'Event Horizon',glyph:'◉',desc:'Strengthens Aether beam damage and widens the beam hitbox.'}
  ],
  nature:[
   {name:'Root Network',glyph:'❧',desc:'Extends vine bind duration by 0.5 seconds per rank, up to 3 ranks.'},
   {name:'Symbiosis',glyph:'❧',desc:'Support drone restores more hull and grants a stronger attack buff.'},
   {name:'Predator Bloom',glyph:'❧',desc:'DPS drone deals more damage and attacks more frequently.'},
   {name:'Worldtree Protocol',glyph:'✦',desc:'RARE · Verdant Overdrive lasts 3s longer and boosts all drones.'},
   {name:'Seedling Reserve',glyph:'❧',desc:'Drone charges recharge faster and newly summoned drones gain bonus maximum HP.'},
   {name:'Evergreen Covenant',glyph:'✧',desc:'RARE · Each living drone adds 10% damage and 6% damage reduction.'}
  ],
  flash:[
   {name:'Storm Circuit',glyph:'ϟ',desc:'Adds chain jumps and increases chain damage.'},
   {name:'Static Overload',glyph:'⚡',desc:'Stunned enemies take increased damage from all sources.'},
   {name:'Capacitor Cascade',glyph:'✦',desc:'Critical normal attacks empower lightning chains.'},
   {name:'Thunder God',glyph:'☼',desc:'Thunderfield strikes faster and hits harder.'},
   {name:'Nervous System',glyph:'⚡',desc:'Extends stun duration and increases damage taken by stunned enemies.'},
   {name:'Live Wire',glyph:'ϟ',desc:'Improves critical chance and attack speed.'}
  ],
  remielle:[
   {name:'Daybreak Chorus',glyph:'✧',desc:'Empowers Prism Flight strikes and extends Daybreak Waltz.'},
   {name:'Swift Current',glyph:'✧',desc:'Prism Flight strikes happen more rapidly.'},
   {name:'Lasting Radiance',glyph:'✧',desc:'Keeps Prism Flight active for longer.'},
   {name:'Prism Echo',glyph:'✧',desc:'Strengthens Prism Flight strikes and automatic follow-up attacks.'},
   {name:'Multiplicity',glyph:'✧',desc:'Adds extra luminous strikes to each Prism Flight pulse.'},
   {name:'Prismatic Snare',glyph:'❀',desc:'Increases the burst damage when Lumox triggers.'},
   {name:'Prism Flight',glyph:'✧',desc:'Daybreak Waltz lasts longer. Every third attack fires a light strike.'},
   {name:'Prismatic',glyph:'◌',desc:'Enemies carrying Lumine Buildup take increased damage from your attacks.'},
   {name:'Luminous Armory',glyph:'✦',desc:'Allows an additional Void Burst to be stored and further strengthens Lumox.'}
  ],
  vengeance:[
   {name:'Crimson Momentum',glyph:'➤',desc:'Vengeance-exclusive · Auto-attack damage +12%.'},
   {name:'Blood Frenzy',glyph:'♥',desc:'Vengeance-exclusive · Deal +18% damage while below 50% HP.'},
   {name:'Ruthless Pursuit',glyph:'☠',desc:'Vengeance-exclusive · Deal +20% damage to enemies below 30% HP.'},
   {name:'Sanguine Reservoir',glyph:'⬡',desc:'Vengeance-exclusive · Shield gained from Sanguine Rampage and shield generation is increased by 20%.'},
   {name:'Blood Conversion',glyph:'♥',desc:'RARE · All healing is converted into Blood Shield instead of restoring HP.'},
   {name:'Red Harvest',glyph:'⟡',desc:'RARE · Missing HP further increases damage and attack speed.'}
  ],
  'elemental':[
   {name:'Spectrum Mastery',glyph:'◈',desc:'RARE · Fire, Frost, Lightning, and Nature damage +15%.'},
   {name:'Cubic Overload',glyph:'⬢',desc:'RARE · Cube damage and projectile size increase per rank.'},
   {name:'Chain Reaction',glyph:'ϟ',desc:'RARE · Lightning chains hit more enemies and deal more damage.'},
   {name:'Frost Lattice',glyph:'❄',desc:'RARE · Faster chill buildup and an easier freeze threshold.'},
   {name:'Verdant Swarm',glyph:'✦',desc:'RARE · During Elemental Convergence, each Aether hit launches additional homing missiles with 40% crit chance.'},
   {name:'Burning Constellation',glyph:'♨',desc:'RARE · Fire burn damage increases per rank.'}
  ]
 };
 const exclusiveItems=exclusiveItemsByCore[id]||[];
 const motifs={ember:'<i class="motif-fire"></i><i class="motif-fire m2"></i><i class="motif-fire m3"></i>',frost:'<i class="motif-ice"></i><i class="motif-ice m2"></i><i class="motif-ice m3"></i>',nova:'<i class="motif-laser"></i><i class="motif-laser m2"></i><i class="motif-star"></i>',remielle:'<i class="motif-feather"></i><i class="motif-feather m2"></i><i class="motif-feather m3"></i>','elemental':'<i class="motif-elemental"></i><i class="motif-elemental m2"></i><i class="motif-elemental m3"></i>',flash:'<i class="motif-lightning"></i><i class="motif-lightning m2"></i><i class="motif-lightning m3"></i>',nature:'<i class="motif-leaf"></i><i class="motif-leaf m2"></i><i class="motif-leaf m3"></i>',vengeance:'<i class="motif-crimson"></i><i class="motif-crimson m2"></i><i class="motif-crimson m3"></i>'}[id];
 modal.innerHTML=`<div class="eyebrow">${data.element} CORE</div><h2 style="color:${data.accent}">${cores.find(c=>c.id===id).glyph} ${name}</h2><div class="core-detail-scroll core-visual-layout"><section class="core-detail-block core-stats-block"><h3>CORE STATS</h3><div class="core-stat-grid">${statMarkup}</div></section><section class="core-detail-block core-visual-block"><h3>CORE PREVIEW</h3><div class="core-visual-stage orb-render-stage ${id}" aria-label="${name} orb render"><div class="orb-render ${id}"><i class="orb-aura"></i><i class="orb-wing wing-left"></i><i class="orb-wing wing-right"></i><i class="orb-core"></i><i class="orb-orbit orbit-one"></i><i class="orb-orbit orbit-two"></i><i class="orb-spark spark-one"></i><i class="orb-spark spark-two"></i></div></div></section><section class="core-detail-block core-abilities-block"><h3>ABILITIES</h3><div class="core-ability-grid">${abilityMarkup}</div></section><section class="core-detail-block core-evolutions-block"><h3>EVOLUTIONS</h3><div class="core-evo-grid">${evoMarkup}</div></section><section class="core-detail-block core-exclusive-block"><h3>EXCLUSIVE CORE PERKS</h3><div class="core-exclusive-icons">${exclusiveItems.map((u,i)=>`<span tabindex="0" role="button" data-tip-title="${u.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" data-tip-desc="${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${u.name}: ${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${perkIcon(u.glyph,u.name)}<small>${u.name}</small></span>`).join('')}</div></section></div><div class="menu-actions"><button class="btn" id="coreDetailsBack">← BACK TO ORB SELECTION</button></div>`;
 const portrait=coreMedia.art?.get(id)?.portrait;
 if(portrait)modal.querySelector('.orb-render-stage').replaceChildren(portrait);
 $('coreDetailsBack').onclick=()=>showCoreSelection(id);
}



// MENUS MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function showModal(eyebrow,title,desc,choices){$('overlay').classList.remove('hidden','closing');let m=$('modal');m.className='modal choice-modal';m.classList.toggle('upgrade-modal',/EXPERIENCE THRESHOLD|EVOLVE YOUR ORB|EVOLUTION/i.test(eyebrow+' '+title));m.innerHTML=`<div class="eyebrow">${eyebrow}</div><h2>${title}</h2><p>${desc}</p><div class="choices">${choices.map((x,i)=>{const rare=PERK_RARITY[String(x.title||'').trim().toUpperCase()]==='rare';return `<button class="choice ${rare?'rare-choice':''}" data-i="${i}"><span class="orb" style="color:${x.color||'#72f6ff'}">${perkIcon(x.glyph||'✦',x.title)}</span><span class="choice-copy"><b>${x.title}${rare?'<em class="rare-tag">RARE</em>':''}</b><small>${String(x.desc||'').replace(/^RARE ·\s*/,'').replace(/\bhull\b/gi,'HP').replace(/\bATK Speed\b/gi,'ATK Speed').replace(/\barmor\b/gi,'DEF')}</small></span></button>`}).join('')}</div>`;m.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{sfx('ui');choices[i].action()});}

function showVoidWeaponDelivery(reward,onDone){
 if(typeof onDone!=='function')return;
 const milestoneKey=reward&&Number.isInteger(Number(reward.worldId))&&Number.isInteger(Number(reward.roomNumber))?`${Number(reward.worldId)}:${Number(reward.roomNumber)}`:null;
 if(!reward||!reward.claimKey){if(milestoneKey)milestoneDeliveriesPresented.add(milestoneKey);onDone();return;}
 if(milestoneKey)milestoneDeliveriesPresented.add(milestoneKey);
 showVoidWeaponTenPull([reward],onDone);
}

function confirmInGame(title,desc,confirmTitle,onConfirm,onCancel,cancelTitle='CANCEL'){
 showModal('SYSTEM CONFIRMATION',title,desc,[
  {glyph:'⚠',color:'#ffe38a',title:confirmTitle,desc:'Check the details before confirming. This may replace or delete your current checkpoint.',action:onConfirm},
  {glyph:'↩',color:'#72f6ff',title:cancelTitle,desc:'Keep your current checkpoint and go back.',action:onCancel}
 ]);
 const cancel=$('modal').querySelector('[data-i="1"]');
 cancel.classList.add('cancel-action');
 cancel.focus({preventScroll:true});
}

function showTutorialTip(){const tip=$('tutorialTip');if(currentWorld!==-1||!player||!tutorialTips[room]){tip.hidden=true;tutorialTipVisible=false;return}const data=tutorialTips[room];$('tutorialTipTitle').textContent=data.title;$('tutorialTipBody').textContent=data.body;tip.hidden=false;tutorialTipVisible=true;const dismiss=$('tutorialTipDismiss');dismiss.textContent=room===world().rooms?'GOT IT':'CONTINUE';}

function dismissTutorialTip(){tutorialTipVisible=false;$('tutorialTip').hidden=true;last=performance.now()}$('tutorialTipDismiss').onclick=dismissTutorialTip;

const menuIcons={
 play:'M3 1h2v1h2v2h3v2h3v1h2v2h-2v1h-3v2H7v2H5v1H3z',
 shop:'M3 1h10v2h1v2h1v4h-1v6H2V9H1V5h1V3h1zM4 9v4h3V9zm5 0v4h3V9zM3 4v3h2V4zm4 0v3h2V4zm4 0v3h2V4z',
 codex:'M1 2h5v1h4V2h5v12h-5v1H6v-1H1zm2 2v8h3v1h1V5H6V4zm10 0h-3v1H9v8h1v-1h3z',
 settings:'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v1h1v2h-1v2h-2v-1h-2v2H6v-2H4v1H2v-2H1v-2h1v-1H0V6h2V5H1V3h1V1h2v1h2zm0 5v1H5v4h1v1h4v-1h1V6h-1V5z',
 credits:'M7 0h2v4h2v1h1v2h4v2h-4v2h-1v1H9v4H7v-4H5v-1H4V9H0V7h4V5h1V4h2z',
 arrow:'M6 2h2v2h2v2h2v4h-2v2H8v2H6v-2h1v-2h2V6H7V4H6z'
};
function menuIcon(name){
 if(coreMedia.icons&&name!=='arrow')return icon(name==='play'?'launch':name);
 return `<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor"><path fill-rule="evenodd" d="${menuIcons[name]}"/></svg>`;
}

// Hand-lettered on a 96-unit grid. Scale the mark as one image so the
// stepped shadows and highlights stay registered on narrow menus.
const titleMark=`<svg aria-hidden="true" viewBox="0 0 104 41" shape-rendering="crispEdges">
 <defs>
  <linearGradient id="ice" x2="0" y2="1">
   <stop offset=".5" stop-color="#fffef4"/><stop offset=".5" stop-color="#c1ecff"/>
   <stop offset=".82" stop-color="#9ad8ff"/><stop offset=".82" stop-color="#6297ff"/>
  </linearGradient>
  <linearGradient id="fire" x2="0" y2="1">
   <stop offset=".36" stop-color="#fffbaa"/><stop offset=".36" stop-color="#ffcf56"/>
   <stop offset=".72" stop-color="#ffac4c"/><stop offset=".72" stop-color="#ff6950"/>
  </linearGradient>
  <g id="voidFace" fill-rule="evenodd">
   <path d="M4 1h7v11h2v4h3v-4h2V1h7v12h-2v4h-3v3h-3v2h-6v-2H8v-3H6v-4H4z"/>
   <path d="M32 1h15v2h3v3h2v11h-2v3h-3v2H32v-2h-3v-3h-2V6h2V3h3z M36 6v2h-2v7h2v2h7v-2h2V8h-2V6z"/>
   <path d="M55 1h14v5h-3v11h3v5H55v-5h3V6h-3z"/>
   <path d="M72 1h17v2h4v3h2v11h-2v3h-4v2H72z M79 6v11h7v-2h2V8h-2V6z"/>
  </g>
  <path id="wordO" fill-rule="evenodd" d="M2 0h7v2h2v7H9v2H2V9H0V2h2zm1 3v5h5V3z"/>
  <g id="protocolFace" fill-rule="evenodd" transform="translate(0 26)">
   <path d="M0 0h9v2h2v4H9v2H3v3H0zm3 3v2h5V3z M13 0h9v2h2v4h-2v2h1v1h1v2h-4V9h-2V7h-2v4h-3zm3 3v2h5V3z"/>
   <use href="#wordO" x="26"/><path d="M39 0h11v3h-4v8h-4V3h-3z"/>
   <use href="#wordO" x="52"/><path d="M67 0h9v3h-8v5h8v3h-9V9h-2V2h2z"/>
   <use href="#wordO" x="78"/><path d="M91 0h3v8h7v3H91z"/>
  </g>
 </defs>
 <g transform="translate(3 0) skewX(-5)">
  <use href="#voidFace" y="2" stroke="#251950" stroke-width="2" fill="#663ebf"/>
  <use href="#voidFace" y="1" fill="#575abb"/>
  <use href="#voidFace" fill="url(#ice)"/>
  <path fill="#3865df" d="M24 16h6v-1h5v-1h5v-2h6v-2h5V9h5v2h-4v2h-6v2h-6v1h-6v1H24z"/>
  <path fill="#6affff" d="M22 15h7v-1h6v-1h5v-2h6V9h5V8h5v1h-4v2h-5v1h-5v2h-6v1h-6v1h-8z"/>
  <path fill="#fff" d="M50 4h1v3h3v1h-3v3h-1V8h-3V7h3z"/>
  <use href="#protocolFace" y="2" fill="#8f2a69" stroke="#361649" stroke-width="1"/>
  <use href="#protocolFace" y="1" fill="#cb3e54"/>
  <use href="#protocolFace" fill="url(#fire)"/>
 </g>
</svg>`;

function showMainMenu(){
 clearToast();
 hoveredWorldPreview=null;
 tutorialTipVisible=false;
 $('tutorialTip').hidden=true;
 state='start';
 $('phase').textContent='CAMPAIGN MENU';
 $('overlay').classList.remove('hidden','closing');
 const modal=$('modal'), checkpoint=saveData.campaignCheckpoint;
 modal.className='modal main-menu-modal';
 modal.innerHTML=`
  <div class="launch-menu">
   <div class="launch-kicker">A COSMIC ROGUELIKE</div>
   <h2 aria-label="Void Protocol">${titleMark}</h2>
   <div class="launch-progress">
    <span><b>${saveData.unlockedWorlds} / ${worlds.length}</b> WORLDS UNLOCKED</span>
    <span><b>${saveData.totalRuns}</b> ${saveData.totalRuns===1?'RUN':'RUNS'}</span>
   </div>
   <nav class="launch-actions" aria-label="Main menu">
    ${checkpoint?`<button class="launch-primary" id="resumeCampaign">${menuIcon('play')}<span>RESUME RUN<small>WORLD ${Number(checkpoint.world)+1} · ROOM ${Number(checkpoint.room)}</small></span>${menuIcon('arrow')}</button>`:''}
    <button class="${checkpoint?'launch-new':'launch-primary'}" id="startCampaign">${menuIcon('play')}${checkpoint?'NEW RUN':'START CAMPAIGN'}${menuIcon('arrow')}</button>
    <button id="openCoreUpgrade">${menuIcon('shop')}VOID SHOP</button>
    <button id="openUnifiedCodex">${menuIcon('codex')}CODEX</button>
    <button id="openSettings">${menuIcon('settings')}SETTINGS</button>
    <button id="openCredits">${menuIcon('credits')}CREDITS</button>
   </nav>
   <div class="launch-footer"><span>Saved in this browser</span><span>BETA v${GAME_VERSION}</span></div>
  </div>`;
 $('overlay').scrollTop=0;
 $('startCampaign').onclick=showWorldSelect;
 const savedCore=coreMedia.art?.get(checkpoint?.runState?.coreId);
 if(savedCore)$('resumeCampaign').firstElementChild.replaceWith(savedCore.sprite);
 if(checkpoint)$('resumeCampaign').onclick=()=>{
  currentWorld=Math.max(0,Math.min(worlds.length-1,Number(checkpoint.world)||0));
  saveData.lastWorld=currentWorld;
  persist();
  run++;
  start(true);
 };
 $('openCoreUpgrade').onclick=()=>showCoreUpgradeSystem(showMainMenu);
 $('openUnifiedCodex').onclick=()=>showUnifiedCodex('perks');
 $('openCredits').onclick=showCredits;
 $('openSettings').onclick=()=>showSettings('start');
}
function showUnifiedCodex(tab='perks'){
 if(tab==='weapons')showVoidWeaponCodex();
 else if(tab==='companions')showCompanionCodex();
 else if(tab==='story')showStoryArchive();
 else showPerkCodex();
}

function addUnifiedCodexTabs(active){
 const modal=$('modal');if(!modal)return;
 modal.classList.add('unified-codex-modal');
 modal.querySelectorAll('.world-holo-back').forEach(button=>button.remove());
 const tabs='<nav class="unified-codex-tabs" aria-label="Codex sections"><button type="button" data-unified-codex-tab="perks" '+(active==='perks'?'aria-current="page"':'')+'>PERK CODEX</button><button type="button" data-unified-codex-tab="weapons" '+(active==='weapons'?'aria-current="page"':'')+'>VOID WEAPONS</button><button type="button" data-unified-codex-tab="companions" '+(active==='companions'?'aria-current="page"':'')+'>COMPANIONS</button><button type="button" data-unified-codex-tab="story" '+(active==='story'?'aria-current="page"':'')+'>STORY ARCHIVE</button></nav>';
 modal.insertAdjacentHTML('afterbegin',tabs);
 let content=modal.querySelector('.unified-codex-content');
 if(!content){
  content=document.createElement('div');content.className='unified-codex-content';
  const children=Array.from(modal.children).filter(child=>!child.matches('.unified-codex-tabs'));
  children.forEach(child=>content.appendChild(child));
  modal.appendChild(content);
 }
 modal.querySelectorAll('[data-unified-codex-tab]').forEach(button=>button.onclick=()=>showUnifiedCodex(button.dataset.unifiedCodexTab));
 const tabsNode=modal.querySelector('.unified-codex-tabs');
 tabsNode.insertAdjacentHTML('afterbegin','<button type="button" class="unified-codex-back" aria-label="Back to main menu">←</button>');
 tabsNode.querySelector('.unified-codex-back').onclick=showMainMenu;
}

function showCredits(){state='credits';$('overlay').classList.remove('hidden','closing');$('modal').className='modal credits-modal';sfx('portal');$('modal').innerHTML=`<div class="eyebrow credits-eyebrow">VOID PROTOCOL · THE PEOPLE BEHIND THE VOID</div><h2 class="credits-title">CREDITS<span class="credits-title-glint"> //</span></h2><p class="credits-typewriter" aria-label="A little universe takes a lot of moving parts. Every category is credited to its creator."></p><div class="credits-terminal-line"><span>ARCHIVE ACCESS GRANTED</span><span>14 RECORDS FOUND</span></div><div class="credits-list"><section class="credits-card"><span class="credits-symbol">✦</span><h3>GAME DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌘</span><h3>PROGRAMMING &amp; ENGINEERING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">◈</span><h3>GAMEPLAY &amp; SYSTEMS</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">✧</span><h3>ART DIRECTION &amp; VISUAL DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">♫</span><h3>AUDIO &amp; SOUND DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">▤</span><h3>STORY &amp; WORLD BUILDING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⚙</span><h3>UI/UX DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌁</span><h3>TESTING &amp; QUALITY ASSURANCE</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">∞</span><h3>PRODUCTION</h3><p>thaykhangne</p></section><section class="credits-card credits-inspired-secret" title="CLASSIFIED · DOUBLE-CLICK TO DECRYPT"><span class="credits-symbol">✧</span><h3>INSPIRED BY</h3><p>A certain company, iykyk.</p></section><section class="credits-card"><span class="credits-symbol">🐾</span><h3>CHIEF NAP OFFICER</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐈</span><h3>PAWDUCTIVITY CONSULTANT</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐟</span><h3>QUALITY ASSURANCE · TREATS</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🌙</span><h3>LATE-NIGHT SUPERVISION</h3><p>Mr. Fox</p></section></div><div class="menu-actions"><button class="btn" id="creditsBack">← MAIN MENU</button></div>`;const intro=$('modal').querySelector('.credits-typewriter');if(window.__voidCreditsTypeTimer)clearInterval(window.__voidCreditsTypeTimer);const introText=intro.getAttribute('aria-label');let typeIndex=0;intro.textContent='';window.__voidCreditsTypeTimer=setInterval(()=>{if(state!=='credits'||!intro.isConnected){clearInterval(window.__voidCreditsTypeTimer);return}intro.textContent=introText.slice(0,++typeIndex);if(typeIndex%2===0)sfx('text');if(typeIndex>=introText.length)clearInterval(window.__voidCreditsTypeTimer)},24);$('modal').querySelectorAll('.credits-card').forEach((card,index)=>{card.style.setProperty('--credit-index',index);card.addEventListener('pointerenter',()=>sfx('ui'),{passive:true})});const inspiredSecret=$('modal').querySelector('.credits-inspired-secret');let secretClicks=0;let secretClickTimer=null;if(inspiredSecret){inspiredSecret.addEventListener('dblclick',()=>{sfx('ultimate');const popup=document.createElement('div');popup.className='credits-easter-egg-backdrop';popup.style.cssText='position:fixed!important;inset:0!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:16px!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:auto!important;z-index:2147483647!important;transform:none!important';popup.innerHTML=`<section class="credits-easter-egg" role="dialog" aria-modal="true" aria-labelledby="vcorpRoastTitle"><div class="credits-easter-egg-tag">UNAUTHORIZED TRANSMISSION · V CORP</div><h3 id="vcorpRoastTitle">A MESSAGE FOR THE “V” COMPANY</h3><p>Dear V: GET YOUR SHIT TOGETHER. You cannot keep cutting staff and shrinking teams, then act baffled when those left behind inherit three people's workloads. A smaller headcount is not a strategy if the work stays the same.</p><p>Stop slashing budgets and calling it “efficiency.” Stop dumping abandoned tasks, spreadsheets, emergencies, and pointless processes on managers. If they spend more time feeding corporate machinery than supporting their teams, the machinery is the problem. Fix it.</p><p>Retire the busywork, performative meetings, and shiny initiatives that solve nothing. Staff are not an infinite resource. Burnout is not an operating model, and “do more with less” is no miracle spell. It is how you lose good people and exhaust everyone who remains.</p><p>Stop prescribing three deep breaths as if inhaling could fix the workplace. “Stop and breathe” does not make impossible workloads reasonable, reverse budget cuts, or remove the causes of stress. Breathing may help in the moment; presenting it as the solution to an organizational problem does not.</p><p>And those “Mindful Green” trips: sending exhausted employees trekking is not automatically wellbeing. For people already drained, hiking until their legs give out is another obligation with nicer scenery. It can look like a cheaper substitute for a genuinely restful hotel retreat, with comfortable accommodation and time to recover. Nature is not the problem; confusing exertion with restoration is.</p><p>Real wellbeing means sustainable workloads, adequate staffing and budgets, supportive managers, and time to recover. Offer breathing exercises if you must, but do not use them to teach employees to tolerate conditions leadership should fix. People do not need cheerful reminders to regulate themselves while more work piles up. They need the workplace to stop making them this stressed.</p><p>Set priorities. Fund what matters. Cut bureaucracy before cutting the people doing the work. Give teams realistic workloads, let managers manage, and own the consequences of your decisions. A green dashboard does not mean a healthy company if everyone behind it is on fire.</p><p>Get your shit together, V. Stop confusing cost-cutting with leadership, exhaustion with commitment, and survival mode with strategy. Your employees should not have to hold the operation together with duct tape while executives congratulate themselves on the budget.</p><p class="credits-easter-egg-signoff">TRANSMISSION ENDS · NO EXECUTIVE SUMMARY PROVIDED</p><button type="button" class="btn" data-dismiss-vcorp>ACKNOWLEDGE THE ROAST</button></section>`; document.body.appendChild(popup);const close=()=>{popup.remove();document.removeEventListener('keydown',onKey);sfx('ui')};popup.querySelector('[data-dismiss-vcorp]').onclick=close;popup.addEventListener('click',event=>{if(event.target===popup)close()});const onKey=event=>{if(event.key==='Escape'&&popup.isConnected){event.preventDefault();close();document.removeEventListener('keydown',onKey)}};document.addEventListener('keydown',onKey);popup.querySelector('button').focus()})}$('creditsBack').onclick=()=>{sfx('ui');showMainMenu()}}

function showStoryArchive(){
 state='storyarchive';const progress=saveData.storyProgress||{seenScenes:[],recoveredFiles:[]};
 const seen=new Set(progress.seenScenes||[]),files=new Set(progress.recoveredFiles||[]);
 const scenes=allStoryScenes.filter(scene=>seen.has(scene.id));
 const memos=corporateMemos.filter(memo=>files.has(memo.id));
 const worldsWithProgress=[0,1,2,3].map(index=>({index,name:worlds[index]?.name||('WORLD '+(index+1)),recovered:memos.filter(memo=>memo.worldIndex===index).length,total:corporateMemos.filter(memo=>memo.worldIndex===index).length}));
 const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 $('overlay').classList.remove('hidden','closing');const modal=$('modal');modal.className='modal story-archive-modal';
 const sceneCards=scenes.length?scenes.map(scene=>'<button type="button" class="story-archive-scene" data-replay-scene="'+esc(scene.id)+'" style="--story-accent:'+esc(scene.accent||'#72f6ff')+'"><small>'+esc(scene.chapter)+'</small><b>'+esc(scene.title)+'</b><span>REPLAY TRANSMISSION ↗</span></button>').join(''):'<p class="story-archive-empty">No briefings recovered yet. Start a campaign assignment to begin building the archive.</p>';
 const memoCards=memos.length?memos.map(memo=>'<article class="story-memo"><div class="story-memo-code">'+esc(memo.code)+' · INTERNAL</div><h3>'+esc(memo.title)+'</h3><p class="story-memo-summary">'+esc(memo.summary)+'</p><details><summary>OPEN DOCUMENT</summary><p>'+esc(memo.body)+'</p></details></article>').join(''):'<p class="story-archive-empty">Incident reports unlock after a world is cleared. V Corp assures you the missing paperwork is a feature.</p>';
 modal.innerHTML='<div class="eyebrow">RECOVERED RECORDS · ACCESS RESTRICTED</div><h2>V CORP STORY ARCHIVE</h2><p>Revisit transmissions and internal documents. Records are stored locally with your campaign save.</p><section class="story-archive-section"><div class="story-archive-heading"><h3>WORLD INVESTIGATION</h3><span>PROGRESS</span></div><div class="story-archive-grid">'+worldsWithProgress.map(world=>'<article class="story-memo"><div class="story-memo-code">WORLD '+(world.index+1)+'</div><h3>'+esc(world.name)+'</h3><p class="story-memo-summary">'+world.recovered+' / '+world.total+' records recovered</p><p class="story-memo-summary">'+(world.recovered===world.total?'Investigation complete.':'Reach Room 10 for classified evidence; clear the world to recover remaining reports.')+'</p></article>').join('')+'</div></section><section class="story-archive-section"><div class="story-archive-heading"><h3>TRANSMISSIONS</h3><span>'+scenes.length+' / '+allStoryScenes.length+' RECOVERED</span></div><div class="story-archive-grid">'+sceneCards+'</div></section><section class="story-archive-section"><div class="story-archive-heading"><h3>INTERNAL MEMOS</h3><span>'+memos.length+' / '+corporateMemos.length+' RECOVERED</span></div><div class="story-memo-list">'+memoCards+'</div></section>';
 modal.querySelectorAll('[data-replay-scene]').forEach(button=>button.onclick=()=>{const scene=allStoryScenes.find(item=>item.id===button.dataset.replayScene);if(scene)narrative.replay(scene,showStoryArchive)});
 
 addUnifiedCodexTabs('story');
}

// Both screens receive the same owned entry, including its refinement and passive bonuses.
function weaponStatMarkup({stats}){
 return '<span>ATK <b>+'+stats.atkFlat.toFixed(1)+'</b></span>'+
  '<span>MAX HP <b>+'+Math.round(stats.hpPct*100)+'%</b></span>'+
  '<span>DEF <b>+'+Math.round(stats.armorPct*100)+'%</b></span>';
}

function showVoidWeaponCodex(){
 state='voidweapon-codex';
 let category='all';
 const modal=$('modal');
 const render=()=>{
  const ownedMap=Object.fromEntries(getOwnedVoidWeapons(saveData).map(weapon=>[weapon.id,weapon]));
  const ownedCount=voidWeapons.filter(weapon=>ownedMap[weapon.id]).length;
  const refinedCount=voidWeapons.filter(weapon=>(saveData.voidWeaponRefinements?.[weapon.id]||0)>0).length;
  const categoryWeapons=voidWeapons.filter(weapon=>category==='all'||(weapon.category||'signature')===category);
  const categoryOwnedCount=categoryWeapons.filter(weapon=>ownedMap[weapon.id]).length;
  const equippedEntries=Object.entries(saveData.equippedVoidWeapons||{});
  const entries=categoryWeapons;
  const cards=entries.map(weapon=>{
   const owned=ownedMap[weapon.id],rank=owned?.refinementLevel||0;
   const equippedCores=equippedEntries.filter(([,id])=>id===weapon.id).map(([id])=>cores.find(c=>c.id===id)?.name||id.toUpperCase());
   const hidden=!owned;
   return '<article class="void-weapon-codex-card '+(hidden?'is-undiscovered':'is-discovered')+'" style="--weapon-accent:'+(hidden?'#60718a':weapon.color)+'">'+
    '<div class="void-weapon-codex-card-head"><span class="void-weapon-codex-glyph">'+itemIcon(weapon,hidden)+'</span><div><small>'+(hidden?'SIGNAL UNRESOLVED':(weapon.rarity||'legendary').toUpperCase()+' · '+(weapon.category==='general'?'GENERAL':'SIGNATURE')+' · '+(weapon.rarity==='legendary'?'★★★★★':weapon.rarity==='unique'?'★★★★':'★★★'))+'</small><h3>'+(hidden?'UNKNOWN VOID WEAPON':weapon.name)+'</h3></div><span class="void-weapon-codex-rank">'+(hidden?'LOCKED':'R'+rank+'/'+MAX_VOID_WEAPON_REFINEMENT)+'</span></div>'+
    (hidden?'<p class="void-weapon-codex-secret">Weapon identity and signature data remain classified until the weapon is recovered.</p><div class="void-weapon-codex-lock">◇ UNDISCOVERED</div>':
     '<p class="void-weapon-codex-description">'+weapon.description+'</p>'+
     '<div class="void-weapon-codex-stats">'+weaponStatMarkup(owned)+'</div>'+
     '<div class="void-weapon-codex-passive"><small>'+weapon.passive.name+'</small><p>'+highlightVoidWeaponNumbers(owned.passive.description)+'</p></div>'+
     '<div class="void-weapon-codex-footer"><span>OWNED ×'+owned.copies+'</span><span>'+(rank>=MAX_VOID_WEAPON_REFINEMENT?'MAX RANK':'RANK '+rank+' · '+(MAX_VOID_WEAPON_REFINEMENT-rank)+' TO MAX')+'</span></div>'+
     '<div class="void-weapon-codex-equipment">'+(equippedCores.length?'EQUIPPED · '+equippedCores.join(', '):'NOT CURRENTLY EQUIPPED')+'</div>')+
    '</article>';
  }).join('');
  modal.className='modal void-weapon-codex-modal';
  modal.innerHTML=
   '<div class="eyebrow">ARCHIVE / WEAPON REGISTRY</div><h2>VOID WEAPON CODEX</h2>'+
   '<p>Recovered weapons reveal their stats and passive effects. Refinement raises a weapon to Rank V, improving its listed stats and rank-scaled passive.</p>'+
   '<div class="void-weapon-codex-summary"><div><b>'+ownedCount+' / '+voidWeapons.length+'</b><small>WEAPONS DISCOVERED</small></div><div><b>'+refinedCount+'</b><small>WEAPONS REFINED</small></div><div><b>'+Object.keys(saveData.voidWeaponRefinements||{}).filter(id=>(saveData.voidWeaponRefinements[id]||0)>=MAX_VOID_WEAPON_REFINEMENT).length+'</b><small>MAX RANK</small></div></div>'+
   '<div class="void-weapon-codex-filters"><button type="button" data-weapon-category="all" class="'+(category==='all'?'active':'')+'">ALL CATEGORIES</button><button type="button" data-weapon-category="general" class="'+(category==='general'?'active':'')+'">GENERAL · '+voidWeapons.filter(w=>w.category==='general').length+'</button><button type="button" data-weapon-category="signature" class="'+(category==='signature'?'active':'')+'">SIGNATURE · '+voidWeapons.filter(w=>w.category!=='general').length+'</button></div>'+
   '<div class="void-weapon-codex-grid">'+(cards||'<div class="void-weapon-empty">NO ENTRIES IN THIS FILTER.</div>')+'</div>'+
   '';
  
  
  modal.querySelectorAll('[data-weapon-category]').forEach(button=>button.onclick=()=>{category=button.dataset.weaponCategory;render();});
  addUnifiedCodexTabs('weapons');
 };
 $('overlay').classList.remove('hidden','closing');
 sfx('portal');
 render();
}



function showCompanionInventory(previewCoreId){
 state='companion-inventory';
 const modal=$('modal');
 const render=()=>{
  const safe=normalizeCompanionSave(saveData);
  const owned=getOwnedCompanions(safe);
  const equippedId=safe.equippedCompanionId||null;
  modal.className='modal companion-inventory-modal';$('overlay').classList.add('companion-inventory-overlay');
  const cards=companions.map(companion=>{
   const copies=safe.companionInventory?.[companion.id]||0;
   const isOwned=copies>0,equipped=equippedId===companion.id;
   return '<article class="companion-inventory-card '+(equipped?'is-equipped':'')+(isOwned?'':' is-locked')+'" style="--companion-accent:'+(isOwned?companion.color:'#60718a')+'">'+
    '<div class="companion-inventory-card-head"><span class="companion-inventory-glyph">'+itemIcon(companion,!isOwned)+'</span><div><small>'+(isOwned?companion.rarity.toUpperCase()+' · '+companion.role.map(role=>role.replace(/-/g,' ')).join(' / '):'SIGNAL UNRESOLVED')+'</small><h3>'+(isOwned?companion.name:'UNKNOWN COMPANION')+'</h3><p>'+(isOwned?companion.epithet:'Not yet recruited')+'</p></div><span class="companion-inventory-status">'+(equipped?'EQUIPPED':isOwned?'OWNED ×'+copies:'LOCKED')+'</span></div>'+
    (isOwned?'<p class="companion-inventory-description">'+companion.visual+'</p>':'<p class="companion-inventory-description">Recruit this companion from Mystery Deliveries to add it to your collection.</p>')+'<div class="companion-inventory-ability"><span class="companion-inventory-ability-icon" aria-hidden="true">'+icon('attack','⚔')+'</span><div><small>BASIC ATTACK · '+companion.basicAttack.name+'</small><p>'+companion.basicAttack.description+'</p></div></div><div class="companion-inventory-ability"><span class="companion-inventory-ability-icon" aria-hidden="true">'+icon('star','✧')+'</span><div><small>PASSIVE · '+companion.passive.name+'</small><p>'+companion.passive.description+'</p></div></div>'+'<div class="companion-inventory-ability companion-inventory-signature"><span class="companion-inventory-ability-icon" aria-hidden="true">'+icon('sun','✦')+'</span><div><small>SIGNATURE · '+companion.signature.name+'</small><p>'+companion.signature.description+'</p></div></div>'+
    '<button type="button" class="btn companion-inventory-equip" data-companion-inventory-action="'+companion.id+'" '+(!isOwned||!safe.companionSystemUnlocked?'disabled':'')+'>'+(equipped?'UNEQUIP COMPANION':!safe.companionSystemUnlocked?'SYSTEM LOCKED':!isOwned?'NOT RECRUITED':'EQUIP COMPANION')+'</button></article>';
  }).join('');
  const placeholders=Array.from({length:4},(_,i)=>'<article class="companion-inventory-card is-locked" style="--companion-accent:#60718a"><div class="companion-inventory-card-head"><span class="companion-inventory-glyph">'+icon('lock','?')+'</span><div><small>ROSTER SLOT '+String(i+5).padStart(2,'0')+'</small><h3>UNKNOWN COMPANION</h3><p>Future content</p></div><span class="companion-inventory-status">LOCKED</span></div><p class="companion-inventory-description">This roster slot is reserved for a future companion.</p></article>').join('');
  modal.innerHTML='<button type="button" class="world-holo-back" id="companionInventoryBack" aria-label="Back to core selection" title="Back to core selection">←</button>'+
   '<div class="eyebrow">LOADOUT / COMPANION INVENTORY</div><h2>COMPANION INVENTORY</h2><p>Manage your recruited companions. Equip one companion to provide combat support to your core.</p>'+
   '<div class="companion-inventory-summary"><div><b>'+owned.length+' / 8</b><small>RECRUITED</small></div><div><b>'+(equippedId?owned.find(item=>item.id===equippedId)?.name||'NONE':'NONE')+'</b><small>EQUIPPED</small></div><div><b>'+(safe.companionSystemUnlocked?'ONLINE':'LOCKED')+'</b><small>SYSTEM STATUS</small></div></div>'+
   (!safe.companionSystemUnlocked?'<div class="companion-codex-unlock">SYSTEM LOCKED · CLEAR WORLD 1, ROOM 10 TO UNLOCK COMPANION EQUIPMENT.</div>':'')+
   '<div class="companion-inventory-grid">'+cards+placeholders+'</div>';
  $('companionInventoryBack').onclick=()=>showCoreSelection(previewCoreId);
  modal.querySelectorAll('[data-companion-inventory-action]').forEach(button=>button.onclick=()=>{
   const id=button.dataset.companionInventoryAction;
   const result=safe.equippedCompanionId===id?unequipCompanion(safe):equipCompanion(safe,id);
   if(!result.equipped&&!result.unequipped){sfx('damage');return;}
   saveData=result.saveData;persist();sfx('ui');render();
  });
 };
 $('overlay').classList.remove('hidden','closing');
 sfx('portal');render();
}

function showCompanionCodex(){
 state='companion-codex';
 const modal=$('modal');
 const render=()=>{
  const safe=normalizeCompanionSave(saveData);
  const ownedMap=Object.fromEntries(getOwnedCompanions(safe).map(companion=>[companion.id,companion]));
  const roster=companions.map(companion=>{
   const owned=ownedMap[companion.id],equipped=safe.equippedCompanionId===companion.id;
   const locked=!safe.companionSystemUnlocked,hidden=!owned;
   const detail=hidden?'Companion data remains classified until this unit is recruited.':
    '<p class="companion-codex-description">'+companion.visual+'</p>'+
    '<div class="companion-codex-kit"><small>BASIC ATTACK · '+companion.basicAttack.name+'</small><p>'+companion.basicAttack.description+'</p><small>PASSIVE · '+companion.passive.name+'</small><p>'+companion.passive.description+'</p><small>SIGNATURE · '+companion.signature.name+'</small><p>'+companion.signature.description+'</p></div>'+
    '<div class="companion-codex-footer"><span>OWNED ×'+safe.companionInventory[companion.id]+'</span><span>'+(equipped?'CURRENTLY EQUIPPED':'AVAILABLE')+'</span></div>';
   return '<article class="companion-codex-card '+(hidden?'is-undiscovered':'is-discovered')+(equipped?' is-equipped':'')+'" style="--companion-accent:'+(hidden?'#60718a':companion.color)+'">'+
    '<div class="companion-codex-card-head"><span class="companion-codex-glyph">'+itemIcon(companion,hidden)+'</span><div><small>'+(hidden?'SIGNAL UNRESOLVED':companion.rarity.toUpperCase()+' · '+('★'.repeat(companion.stars))+' · '+companion.role.map(role=>role.replace(/-/g,' ')).join(' / '))+'</small><h3>'+(hidden?'UNKNOWN COMPANION':companion.name)+'</h3><p>'+(hidden?'Identity classified':companion.epithet)+'</p></div></div>'+
    (hidden?'<p class="companion-codex-description">Companion identity and abilities are hidden until recruited.</p><div class="companion-codex-lock">◇ UNDISCOVERED</div>':detail)+
    '</article>';
  }).join('');
  const placeholders=Array.from({length:5},(_,i)=>'<article class="companion-codex-card is-undiscovered" style="--companion-accent:#60718a"><div class="companion-codex-card-head"><span class="companion-codex-glyph">'+icon('lock','?')+'</span><div><small>ROSTER SLOT '+String(i+4).padStart(2,'0')+' · CLASSIFIED</small><h3>UNKNOWN COMPANION</h3><p>Signal not yet recovered</p></div></div><p class="companion-codex-description">This registry entry will become available in a future content update.</p><div class="companion-codex-lock">◇ UNDISCOVERED</div></article>').join('');
  modal.className='modal companion-codex-modal';
  modal.innerHTML='<div class="eyebrow">ARCHIVE / COMPANION REGISTRY</div><h2>COMPANION COLLECTION</h2><p>Recruit a companion from Mystery Deliveries, then equip one unit to accompany your core. Companions are persistent campaign collectibles.</p>'+
   '<div class="companion-codex-summary"><div><b>'+Object.keys(ownedMap).length+' / 8</b><small>RECRUITED</small></div><div><b>'+(safe.equippedCompanionId?ownedMap[safe.equippedCompanionId]?.name||'NONE':'NONE')+'</b><small>EQUIPPED COMPANION</small></div><div><b>'+(safe.companionSystemUnlocked?'UNLOCKED':'LOCKED')+'</b><small>ACCESS STATUS</small></div></div>'+
   (!safe.companionSystemUnlocked?'<div class="companion-codex-unlock">SYSTEM LOCKED · CLEAR WORLD 1, ROOM 10 TO UNLOCK COMPANION EQUIPMENT.</div>':'')+
   '<div class="companion-codex-grid">'+roster+placeholders+'</div>';
  addUnifiedCodexTabs('companions');
 };
 $('overlay').classList.remove('hidden','closing');
 sfx('portal');render();
}

function showPerkCodex(){state='codex';const perks=PERKCODEXDATA;
const groups=[
{key:'general',title:'CORE SYSTEMS & UNIVERSAL PERKS',sub:'Universal upgrades available to every core.',accent:'#72f6ff',test:p=>!p[0].startsWith('EMBER:')&&!p[0].startsWith('FROST:')&&!p[0].startsWith('AETHER:')&&!p[0].startsWith('AURALIS:')&&!p[0].startsWith('FLASH:')&&!p[0].startsWith('NATURE:')&&!p[0].startsWith('PRISM:')&&!p[0].startsWith('PRISM FLIGHT:')&&p[0]!=='AURALIS CORE · LUMINE'&&!['CINDERHEART','ASHFALL','PHOENIX FURNACE','INFERNO CROWN','PERMAFROST','GLACIAL BASTION','SHATTERGLASS','ABSOLUTE ZERO','PRISM FOCUS','OVERCLOCK','SPECTRUM BURN','EVENT HORIZON','ARC CONDUCTOR','STATIC CHARGE','CAPACITOR SURGE','THUNDERFIELD OVERDRIVE','PRISMATIC SNARE','PRISM FLIGHT','SWIFT CURRENT','LASTING RADIANCE','PRISM ECHO','MULTIPLICITY','PRISMATIC','LUMINOUS WINGS'].includes(p[0])},
{key:'ember',title:'EMBER EXCLUSIVE',sub:'Burn and Ring of Fire upgrades.',accent:'#ff9c65',test:p=>p[0].startsWith('EMBER:')||['CINDERHEART','ASHFALL','PHOENIX FURNACE','INFERNO CROWN'].includes(p[0])},
{key:'frost',title:'FROST EXCLUSIVE',sub:'Chill, critical hits, DEF, and Shield upgrades.',accent:'#8cecff',test:p=>p[0].startsWith('FROST:')||['PERMAFROST','GLACIAL BASTION','SHATTERGLASS','ABSOLUTE ZERO'].includes(p[0])},

{key:'flash',title:'FLASH EXCLUSIVE',sub:'Chain lightning, critical-hit upgrades, and core evolutions.',accent:'#ffe875',test:p=>p[0].startsWith('FLASH:')||['ARC CONDUCTOR','STATIC CHARGE','CAPACITOR SURGE','THUNDERFIELD OVERDRIVE'].includes(p[0])},
{key:'nature',title:'NATURE EXCLUSIVE',sub:'Vine and drone upgrades.',accent:'#70e58a',test:p=>p[0].startsWith('NATURE:')},
{key:'elemental',title:'PRISM CORE EXCLUSIVE',sub:'Cube projectiles and four-element combo upgrades.',accent:'#ff71cd',test:p=>p[0].startsWith('PRISM:')},
{key:'vengeance',title:'CRIMSON CORE EXCLUSIVE',sub:'Blood shields, crimson blades, and berserker scaling.',accent:'#ff304f',test:p=>p[0].startsWith('CRIMSON:')},
{key:'remielle',title:'AURALIS EXCLUSIVE',sub:'Lumine and Prism Flight upgrades.',accent:'#ff9ed8',test:p=>p[0].startsWith('AURALIS:')||['PRISMATIC SNARE','PRISM FLIGHT','PRISM FLIGHT: SWIFT CURRENT','PRISM FLIGHT: LASTING RADIANCE','PRISM FLIGHT: PRISM ECHO','PRISM FLIGHT: MULTIPLICITY','PRISMATIC','LUMINOUS WINGS'].includes(p[0])},
{key:'nova',title:'AETHER EXCLUSIVE',sub:'Singularity, Event Horizon, and Black Sun upgrades.',accent:'#fff7cf',test:p=>p[0].startsWith('AETHER:')||['EVENT HORIZON','SINGULARITY AMPLIFIER','GRAVITATIONAL RESONANCE','BLACK SUN AFTERSHOCK'].includes(p[0])}
];
const card=(p)=>{const rare=PERK_RARITY[String(p[0]||'').trim().toUpperCase()]==='rare';return `<article class="codex-entry ${rare?'codex-featured':''}"><b>${perkIcon(p[1],p[0])} ${p[0]}${rare?'<span class="codex-rarity">RARE</span>':''}</b><small>${String(p[2]||'').replace(/^RARE ·\s*/,'')}</small></article>`;};
const sections=groups.map(g=>{const seen=new Set();const sameBuffAliases={general:new Set(['RAPID PULSAR','ULTIMATE AMPLIFIER','CORE RESONANCE'])};const items=perks.filter(g.test).filter(p=>{const key=p[0].normalize('NFKC').replace(/\s+/g,' ').trim().toUpperCase();if(seen.has(key))return false;seen.add(key);if(sameBuffAliases[g.key]?.has(key))return false;return true});return items.length?`<section id="codex-section-${g.key}" class="codex-section" style="--codex-accent:${g.accent}"><div class="codex-section-head"><h3>${g.title}</h3><p>${g.sub}</p><span>${items.length} ENTRIES</span></div><div class="codex-list">${items.map(card).join('')}</div></section>`:''}).join('');
$('overlay').classList.remove('hidden','closing');$('modal').className='modal codex-modal';$('modal').innerHTML=`<div class="eyebrow">UPGRADES</div><h2>PERK CODEX</h2><p>Browse universal upgrades and core-specific perks.</p><div class="codex-feature-key"><span>✦ RARE PERKS</span><span class="codex-jump-links"><button type="button" data-codex-jump="ember">EMBER</button><button type="button" data-codex-jump="frost">FROST</button><button type="button" data-codex-jump="nova">AETHER</button><button type="button" data-codex-jump="remielle">AURALIS</button><button type="button" data-codex-jump="flash">FLASH</button><button type="button" data-codex-jump="nature">NATURE</button><button type="button" data-codex-jump="elemental">ELEMENTAL</button><button type="button" data-codex-jump="vengeance">VENGEANCE</button></span></div><div class="codex-sections">${sections}</div>`;$('modal').querySelectorAll('[data-codex-jump]').forEach(btn=>btn.onclick=()=>{const target=$('codex-section-'+btn.dataset.codexJump);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});});addUnifiedCodexTabs('perks');}

function beginSelectedWorld(idx){currentWorld=idx;saveData.lastWorld=idx;persist();hoveredWorldPreview=idx;worldPreviewChangedAt=performance.now();state='worldloading';$('phase').textContent='LOADING WORLD';$('overlay').classList.remove('hidden','closing');const w=world();$('modal').innerHTML=`<div class="world-loading"><div class="eyebrow">WORLD INITIALIZATION</div><h2>${w.name}</h2><p>Preparing environment and initializing your run…</p><div class="world-loading-track"><span></span></div><small>PLEASE WAIT</small></div>`;setTimeout(()=>{if(state!=='worldloading')return;run++;start()},650)}

function showWorldSelect(){
 clearToast();hoveredWorldPreview=null;tutorialTipVisible=false;$('tutorialTip').hidden=true;state='worldselect';$('phase').textContent='WORLD SELECT';$('overlay').classList.remove('hidden','closing');
 const initial=Math.max(0,Math.min(worlds.length-1,Number(saveData.lastWorld)||0));
 let selected=initial;
 const modal=$('modal');
 modal.className='modal world-hologram-modal';
 modal.innerHTML=`<button type="button" class="world-holo-back" id="worldHoloBack" aria-label="Back to main menu" title="Back to main menu">←</button><div class="world-holo-topline"><span class="eyebrow">CAMPAIGN SELECT / PLANETARY DATABASE</span><span class="world-holo-signal"><i></i> HOLO LINK STABLE</span></div>
 <h2>CHOOSE YOUR WORLD</h2>
 <p class="world-holo-subtitle">Choose a destination. Each world brings new threats.</p>
 <div class="world-holo-stage">
   <div class="world-holo-scanline"></div>
   <div class="world-holo-planet-wrap"><div class="world-holo-orbit world-holo-orbit-a"></div><div class="world-holo-orbit world-holo-orbit-b"></div><div class="world-holo-planet" id="worldHoloPlanet"><div class="world-holo-planet-surface"></div><div class="world-holo-atmosphere"></div><div class="world-holo-planet-ring"></div></div><div class="world-holo-planet-shadow"></div><div class="world-holo-coordinate" id="worldHoloCoords">SECTOR 01 / 04</div></div>
   <div class="world-holo-data">
     <div class="world-holo-kicker" id="worldHoloKicker">DESTINATION 01 / 04</div>
     <div class="world-holo-name-row"><h3 id="worldHoloName"></h3><button type="button" id="worldDifficultyToggle" class="world-difficulty-toggle" aria-pressed="false" disabled title="Clear all four worlds to unlock Hard difficulty"><span class="difficulty-toggle-track"><i></i></span><span class="difficulty-toggle-label">NORMAL</span></button></div>
     <div class="world-holo-rule"><span></span></div>
     <p class="world-holo-description" id="worldHoloDescription" aria-live="polite"></p>
     <div class="world-holo-readouts"><div><small>ROOMS</small><b id="worldHoloRooms">20</b></div><div><small>BEST CLEAR</small><b id="worldHoloBest">0 / 20</b></div><div><small>THREAT</small><b id="worldHoloThreat">MODERATE</b></div></div>
     <div class="world-holo-lock" id="worldHoloLock"></div>
     <button class="world-holo-deploy" id="worldHoloDeploy">DEPLOY TO WORLD <span>→</span></button>
   </div>
 </div>
 <div class="world-holo-navigation"><button type="button" class="world-holo-step" id="worldHoloPrev" aria-label="Previous world">←</button><div class="world-holo-track" id="worldHoloTrack">${worlds.map((w,i)=>`<button type="button" class="world-holo-node" data-holo-world="${i}" style="--world-accent:${w.accent}" aria-label="Select ${w.name}"><span>${String(i+1).padStart(2,'0')}</span><b>${w.name}</b><i></i></button>`).join('')}</div><button type="button" class="world-holo-step" id="worldHoloNext" aria-label="Next world">→</button></div>
 <div class="world-holo-footer"><span>← / →  SWITCH WORLD</span><span>PROGRESS SAVED LOCALLY</span></div>
`;
 const name=$('worldHoloName'),description=$('worldHoloDescription'),planet=$('worldHoloPlanet');
 const worldThreat=['ELEVATED','HIGH','SEVERE','CRITICAL'];

function selectWorld(index,animate=true){
  selected=(index+worlds.length)%worlds.length;
  const w=worlds[selected],unlocked=selected<saveData.unlockedWorlds,best=saveData.bestRooms[selected]||0;
  hoveredWorldPreview=selected;worldPreviewChangedAt=performance.now();
  modal.style.setProperty('--world-accent',w.accent);modal.style.setProperty('--world-secondary',w.secondary);
  modal.dataset.selectedWorld=String(selected);
  if(coreMedia.worlds){
   let surface=planet.querySelector('canvas');
   if(!surface){
    surface=document.createElement('canvas');
    surface.width=surface.height=128;
    surface.setAttribute('aria-hidden','true');
    planet.replaceChildren(surface);
   }
   const g=surface.getContext('2d');
   g.clearRect(0,0,128,128);
   g.drawImage(coreMedia.worlds,(selected%2)*128,Math.floor(selected/2)*128,128,128,0,0,128,128);
  }
  planet.dataset.planet=String(selected);planet.className='world-holo-planet planet-'+selected+(animate?' is-arriving':'');
  if($('worldHoloKicker'))$('worldHoloKicker').textContent='DESTINATION '+String(selected+1).padStart(2,'0')+' / '+String(worlds.length).padStart(2,'0')+(unlocked?' · ACCESS GRANTED':' · ACCESS RESTRICTED');
  if($('worldHoloCoords'))$('worldHoloCoords').textContent=['ASH BELT / 04.19.8','CRYO SECTOR / 11.02.4','VERDANT ZONE / 07.28.1','EVENT EDGE / 00.00.0'][selected];
  if(name)name.textContent=w.name;
  const difficultyToggle=$('worldDifficultyToggle'),hardUnlocked=allWorldsCleared(),hardSelected=!!saveData.hardModeByWorld?.[selected];
  if(difficultyToggle){difficultyToggle.disabled=!hardUnlocked;difficultyToggle.setAttribute('aria-pressed',String(hardSelected));difficultyToggle.classList.toggle('is-hard',hardSelected);difficultyToggle.title=hardUnlocked?'Switch this world between Normal and Hard difficulty':'Clear all four worlds to unlock Hard difficulty';const difficultyLabel=difficultyToggle.querySelector('.difficulty-toggle-label');if(difficultyLabel)difficultyLabel.textContent=hardSelected?'HARD':'NORMAL';}
  if($('worldHoloRooms'))$('worldHoloRooms').textContent=String(w.rooms).padStart(2,'0');
  if($('worldHoloBest'))$('worldHoloBest').textContent=best+' / '+w.rooms;
  if($('worldHoloThreat'))$('worldHoloThreat').textContent=worldThreat[selected];
  if($('worldHoloLock'))$('worldHoloLock').textContent=unlocked?'● UPLINK READY · DESTINATION STABLE':'▰ LOCKED · CLEAR THE PREVIOUS WORLD TO UNLOCK';
  const worldLock=$('worldHoloLock');if(worldLock)worldLock.classList.toggle('is-locked',!unlocked);
  const deploy=$('worldHoloDeploy');deploy.disabled=!unlocked;deploy.innerHTML=unlocked?'DEPLOY TO WORLD <span>→</span>':'DESTINATION LOCKED <span>⌁</span>';
  $('worldHoloPrev').disabled=selected===0;$('worldHoloNext').disabled=selected===worlds.length-1;
  modal.querySelectorAll('[data-holo-world]').forEach((b,i)=>{b.classList.toggle('active',i===selected);b.classList.toggle('locked',i>=saveData.unlockedWorlds);b.setAttribute('aria-current',i===selected?'true':'false');});
  const active=modal.querySelector('[data-holo-world="'+selected+'"]');if(active)revealSelection(active);
  description.textContent=w.desc;
 }

function deploy(){
  if(selected>=saveData.unlockedWorlds)return;
  const idx=selected;
  if(saveData.campaignCheckpoint){confirmInGame('DELETE THE SAVED RUN?','Starting a new run deletes the previous checkpoint, including its core, stats, and build. This cannot be undone.','DELETE & START NEW RUN',()=>{saveData.campaignCheckpoint=null;beginSelectedWorld(idx)},showWorldSelect,'KEEP SAVE');return}
  saveData.campaignCheckpoint=null;beginSelectedWorld(idx);
 }
 modal.querySelectorAll('[data-holo-world]').forEach((b,i)=>b.addEventListener('click',()=>selectWorld(i)));
 const difficultyToggle=$('worldDifficultyToggle');if(difficultyToggle)difficultyToggle.onclick=()=>{if(!allWorldsCleared())return;setWorldHardMode(selected,!saveData.hardModeByWorld?.[selected]);selectWorld(selected,false);};
 $('worldHoloPrev').onclick=()=>selectWorld(Math.max(0,selected-1));
 $('worldHoloNext').onclick=()=>selectWorld(Math.min(worlds.length-1,selected+1));
 $('worldHoloDeploy').onclick=deploy;
 setupSelectorControls('worldHolo');
 $('worldHoloBack').onclick=showMainMenu;
 selectWorld(initial,false);
}

function completeWorld(){
 const w=world();
 if(currentWorld===-1){tutorialTipVisible=false;$('tutorialTip').hidden=true;showModal('TUTORIAL COMPLETE','READY FOR CAMPAIGN','Tutorial complete. Your campaign progress is unchanged.',[{glyph:'✦',color:'#72f6ff',title:'ENTER CAMPAIGN',desc:'Choose one of the four campaign worlds.',action:showWorldSelect},{glyph:'↻',color:'#ffe38a',title:'REPEAT TUTORIAL',desc:'Practice the controls and objectives again.',action:()=>{currentWorld=-1;run++;start()}}]);return;}
 const completedIndex=currentWorld;
 saveData.bestRooms[completedIndex]=Math.max(saveData.bestRooms[completedIndex]||0,w.rooms);
 if(completedIndex<3)saveData.unlockedWorlds=Math.max(saveData.unlockedWorlds,completedIndex+2);else saveData.unlockedWorlds=4;
 for(const memo of corporateMemos.filter(entry=>entry.worldIndex===completedIndex)){
  if(!saveData.storyProgress.recoveredFiles.includes(memo.id))saveData.storyProgress.recoveredFiles.push(memo.id);
 }
 persist();
 const showWorldResult=()=>{
  if(completedIndex<3){
   const next=worlds[completedIndex+1];state='worldcomplete';
   showModal('WORLD CLEARED',w.name+' CONQUERED','All '+w.rooms+' rooms cleared. '+next.name+' unlocked. Your build resets when you enter a new world.',[{glyph:next.symbol,color:next.accent,title:'ENTER '+next.name,desc:'Start '+next.name+' · '+next.rooms+' rooms.',action:()=>{currentWorld=completedIndex+1;saveData.lastWorld=currentWorld;persist();run++;start()}},{glyph:'⌂',color:'#72f6ff',title:'CAMPAIGN MAP',desc:'Return to world select.',action:showWorldSelect}]);
  }else{
   state='worldcomplete';
   showModal('CAMPAIGN COMPLETE','THE VOID IS QUIET','Campaign complete. V Corp has scheduled a meeting to congratulate itself on the incident response.',[{glyph:'↻',color:'#72f6ff',title:'PLAY AGAIN',desc:'Choose a world and start a new run.',action:showWorldSelect},{glyph:'⌂',color:'#ffe38a',title:'MAIN MENU',desc:'Return to the title screen.',action:showMainMenu}]);
  }
 };
 const outro=worldOutroScenes[completedIndex];
 const showFinalEvidenceTransmission=()=>{
  if(completedIndex===3){
   const progress=saveData.storyProgress||{seenScenes:[],recoveredFiles:[]};
   const recovered=new Set(progress.recoveredFiles||[]);
   const worldMemoCounts=[0,1,2,3].map(index=>corporateMemos.filter(memo=>memo.worldIndex===index&&recovered.has(memo.id)).length);
   const allWorldsInvestigated=worldMemoCounts.every(count=>count>0);
   campaignConvergenceScene.subtitle=allWorldsInvestigated
    ?'All four investigations connected. The evidence chain is complete.'
    :'The record is incomplete, but the pattern is clear. The remaining evidence stays in the archive.';
   narrative.play(campaignConvergenceScene,{force:true,markSeen:true,onComplete:showWorldResult});
  }else if(campaignInterludes[completedIndex]){
   narrative.play(campaignInterludes[completedIndex],{force:true,markSeen:true,onComplete:showWorldResult});
  }else showWorldResult();
 };
 if(outro)narrative.play(outro,{force:true,markSeen:true,onComplete:showFinalEvidenceTransmission});else showFinalEvidenceTransmission();
}

const buildPanelNode=document.querySelector('.build-panel');const buildPanelHome=buildPanelNode?.parentNode;const buildPanelMarker=document.createComment('Orbital Build returns to its home outside the arena');if(buildPanelNode&&buildPanelHome)buildPanelHome.insertBefore(buildPanelMarker,buildPanelNode);

function returnBuildPanelHome(){if(buildPanelNode&&buildPanelMarker.parentNode)buildPanelMarker.parentNode.insertBefore(buildPanelNode,buildPanelMarker.nextSibling);buildPanelNode?.classList.remove('pause-build-panel');const stats=$('orbitalCurrentStats'),perks=$('orbitalEarnedPerks');if(stats)stats.remove();if(perks)perks.remove()}

function showOrbitalBuild(){if(state!=='paused')return;showModal('PAUSED · CHARACTER DETAILS','ORBITAL BUILD','View your stats, evolutions, and perks. The run stays paused.',[{glyph:'←',color:'#72f6ff',title:'BACK TO PAUSE MENU',desc:'Back to the pause menu.',action:()=>{returnBuildPanelHome();showPauseMenu()}}]);const modal=$('modal');modal.classList.add('build-modal');if(buildPanelNode){modal.appendChild(buildPanelNode);buildPanelNode.classList.add('pause-build-panel');if(statsContent)statsContent.classList.remove('collapsed');if(statsToggle){statsToggle.textContent='− HIDE STATS';statsToggle.setAttribute('aria-expanded','true');}}
let currentStats=$('orbitalCurrentStats');if(!currentStats){currentStats=document.createElement('section');currentStats.id='orbitalCurrentStats';currentStats.className='panel orbital-current-stats';currentStats.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';currentStats.innerHTML='<h3 style="margin:0 0 10px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">CURRENT COMBAT STATS</h3><div id="orbitalCurrentStatsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px"></div>';}
const statGrid=currentStats.querySelector('#orbitalCurrentStatsGrid');
if(statGrid){
 const rows=[['CORE',core?.name||'Unbound',core?.color||'#72f6ff'],['ELEMENT',element?.name||'None',element?.color||'#72f6ff'],['BASE ATK',Math.round(10*(core?.dmg??1)),'#ffe38a'],['ATK BONUS',((Math.max(0,((player?.damage||0)/Math.max(1,10*(core?.dmg??1)))-1))*100).toFixed(1)+'%','#ffe38a'],['CRIT CHANCE',Math.round((player?.critChance||0)*100)+'%','#ff9ed8'],['CRIT DAMAGE',Math.round((player?.critDamage||1)*100)+'%','#ff9ed8'],['ATK SPEED',(player?.fireRate||0).toFixed(2)+'/s','#72f6ff'],['PROJECTILES / BEAMS',String(player?.shots||1),'#72f6ff'],['PROJECTILE SPEED',Math.round(player?.shotSpeed||0),'#72f6ff'],['MOVEMENT SPEED',Math.round(player?.speed||0),'#72f6ff'],['BASE DEF',Math.round(core?.id==='frost'?18:0),'#8cecff'],['DEF BONUS',Math.round(Math.min(.7,(player?.armor||0)/100)*100)+'%','#8cecff'],['HP',Math.ceil(player?.hp||0)+' / '+Math.ceil(player?.maxHp||0),'#ff789d'],['ULTIMATE MASTERY',(ultLevel||0)+' / 5','#c29aff']];
 if(core?.id==='remielle')rows.push(['VOID BURST',(player?.voidflares||0)+' / '+(player?.maxVoidflares||3),'#ff9ed8']);
 const weaponBonus=getVoidWeaponBonuses(saveData,core?.id||'');
 statGrid.innerHTML=rows.map(([label,value,color])=>'<div style="min-width:0;padding:9px 11px;background:linear-gradient(145deg,#111b2d,#0c1424);border:1px solid #263550;border-radius:7px"><div style="font-size:9px;letter-spacing:1px;color:#8799b7;margin-bottom:5px">'+label+'</div><strong style="font-size:13px;color:'+color+';overflow-wrap:anywhere;white-space:normal">'+value+'</strong></div>').join('');
 let weaponPanel=statGrid.querySelector('#orbitalVoidWeaponPanel');
 if(weaponBonus.weapon){
  const accent=weaponBonus.weapon.color||'#72f6ff';
  const passive=weaponBonus.signaturePassive;
  const rank=passive?Math.max(1,Math.min(5,passive.rank||1)):0;
  const rankLabel=['I','II','III','IV','V'][rank-1]||'—';
  const panel=document.createElement('section');
  panel.id='orbitalVoidWeaponPanel';
  panel.style.cssText='grid-column:1/-1;min-width:0;position:relative;overflow:hidden;margin-top:2px;padding:13px 15px 14px;background:linear-gradient(120deg,rgba(16,27,46,.98),rgba(10,17,31,.98));border:1px solid '+accent+'55;border-left:3px solid '+accent+';border-radius:8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.025)';
  panel.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px"><div style="min-width:0"><div style="font-size:9px;letter-spacing:1.5px;color:#8799b7;margin-bottom:4px">VOID WEAPON · SIGNATURE SYSTEM</div><div style="font-size:15px;font-weight:800;letter-spacing:.15px;color:'+accent+'">'+weaponBonus.weapon.name+'</div></div><span style="flex-shrink:0;padding:5px 8px;border:1px solid '+accent+'55;border-radius:5px;background:'+accent+'12;color:'+accent+';font-size:9px;font-weight:800;letter-spacing:1px">'+(passive?'REFINEMENT '+rankLabel:'NON-SIGNATURE CORE')+'</span></div>'+(passive?'<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px"><span style="width:5px;height:5px;border-radius:50%;background:'+accent+';box-shadow:0 0 8px '+accent+';flex-shrink:0"></span><span style="font-size:10px;letter-spacing:1.1px;color:#a9b8d2">SIGNATURE PASSIVE</span><strong style="font-size:12px;color:#f1f5ff">'+passive.name+'</strong></div><p style="margin:0;color:#b9c7df;font-size:12px;line-height:1.7;overflow-wrap:anywhere">'+highlightVoidWeaponNumbers(passive.description)+'</p>':'<p style="margin:0;color:#9aaac7;font-size:12px;line-height:1.6">The signature passive activates only when this weapon is equipped to '+(weaponBonus.weapon.signatureCoreId||'its matching core').toUpperCase()+'.</p>');
  statGrid.appendChild(panel);
 }
}
if(currentStats.parentNode!==modal)modal.appendChild(currentStats);
let earned=$('orbitalEarnedPerks');if(!earned){earned=document.createElement('section');earned.id='orbitalEarnedPerks';earned.className='panel orbital-earned-perks';earned.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;max-height:34vh;overflow:auto;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';earned.innerHTML='<h3 style="margin:0 0 4px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">PERKS ACQUIRED THIS RUN</h3><div style="font-size:11px;color:#72819e;margin-bottom:6px">Hover over or focus an icon to view its description and rank.</div><div id="orbitalEarnedPerksList"></div>';}
const list=earned.querySelector('#orbitalEarnedPerksList');if(list){list.innerHTML=typeof perkRankMarkup==='function'?perkRankMarkup():'<div class="upgrade" style="color:#72819e">Perk details unavailable.</div>';const grid=list.querySelector('.perk-icon-grid');if(grid){grid.style.gridTemplateColumns='repeat(auto-fill,minmax(46px,1fr))';grid.style.gap='9px';grid.style.padding='8px 2px 12px';}earned.querySelector('h3').textContent='PERKS ACQUIRED THIS RUN';}
if(!earned.isConnected)modal.appendChild(earned);}

function showFlightManual(returnState='paused'){settingsReturn=returnState;state='settings';$('overlay').classList.remove('hidden','closing');const modal=$('modal');modal.className='modal manual-modal';modal.innerHTML=`<div class="eyebrow">PILOT REFERENCE</div><h2>FLIGHT MANUAL</h2><p>Controls at a glance.</p><div class="manual-content"><strong>WASD</strong> · Move your core. Drag on touchscreens.<br><strong>E</strong> · Use your core skill<br><strong>Q</strong> · Cast your ultimate at 100 energy<br><strong>SPACE</strong> · Dash in your current or last movement direction<br><strong>PRIMARY ATTACK</strong> · Aims and fires automatically at targets in range<br><strong>PORTALS</strong> · Select with WASD and enter with E, or click a gate<br><strong>ESC / P</strong> · Pause or resume<br><strong>T</strong> · Toggle combat stats<br><br>Black holes pull you in. Stay outside the glowing danger ring.</div><div class="menu-actions"><button class="btn" id="manualBack">← BACK TO SETTINGS</button></div>`;$('manualBack').onclick=()=>showSettings(returnState);}

function hideModal(){const overlay=$('overlay'),modal=$('modal');if(overlay.classList.contains('hidden'))return;overlay.classList.remove('closing');void overlay.offsetWidth;overlay.classList.add('closing');const finish=()=>{if(overlay.classList.contains('closing')){overlay.classList.add('hidden');overlay.classList.remove('closing')}modal.style.animation='';};overlay.addEventListener('animationend',

function onEnd(e){if(e.target!==overlay||e.animationName!=='uiOverlayOut')return;overlay.removeEventListener('animationend',onEnd);finish()});setTimeout(()=>{if(overlay.classList.contains('closing'))finish()},320)}

function pauseGame(){movement.clear();if(state==='paused'){restorePausedPage();return;}if(player&&core&&['playing','portal','roomTransition'].includes(state))saveRunCheckpoint();const nonPausable=['start','worldselect','settings','dead','menu','codex','storyarchive','cutscene','worldcomplete'];if(!player||nonPausable.includes(state))return;pausedFrom=state;const overlay=$('overlay'),modal=$('modal');pausedOverlayVisible=!overlay.classList.contains('hidden')&&!overlay.classList.contains('closing');pausedModalClassName=modal.className;pausedPageNodes=pausedOverlayVisible?Array.from(modal.childNodes):null;state='paused';showPauseMenu()}

function restorePausedPage(){returnBuildPanelHome();state=pausedFrom;const overlay=$('overlay'),modal=$('modal');if(pausedOverlayVisible&&pausedPageNodes){modal.replaceChildren(...pausedPageNodes);modal.className=pausedModalClassName;overlay.classList.remove('hidden')}else hideModal();pausedPageNodes=null;pausedOverlayVisible=false;pausedModalClassName='';last=performance.now();if(pendingCoreSkill){pendingCoreSkill=false;if(state==='playing')useCoreSkill();}}

function resumeGame(){restorePausedPage()}

function showPauseMenu(){
 returnBuildPanelHome();
 showModal('RUN PAUSED',world().name,'Room '+room+' / '+world().rooms+' · '+(core?.name||'Unbound'),[
  {glyph:menuIcon('play'),color:'#72f6ff',title:'RESUME RUN',desc:'Return to the current room.',action:resumeGame},
  {glyph:'◈',color:'#ff9ed8',title:'ORBITAL BUILD',desc:'Check your stats and perks. The run stays paused.',action:showOrbitalBuild},
  {glyph:menuIcon('settings'),color:'#c29aff',title:'SETTINGS',desc:'Adjust audio and interface size.',action:()=>showSettings('paused')},
  {glyph:'↻',color:'#ffe38a',title:'RESTART RUN',desc:'Erase this run’s checkpoint and restart from Room 1.',action:()=>{confirmInGame('RESTART THIS RUN?','This deletes your current run checkpoint, core, stats, and build. You will restart from Room 1.','DELETE CHECKPOINT & RESTART',()=>{returnBuildPanelHome();saveData.campaignCheckpoint=null;persist();run++;start()},showPauseMenu,'KEEP PLAYING')}},
  {glyph:'⌂',color:'#72f6ff',title:'CAMPAIGN MENU',desc:'Save your current checkpoint and return to world selection.',action:()=>{confirmInGame('RETURN TO CAMPAIGN MENU?',"Your current checkpoint will be saved. Starting a new run will replace it.",'SAVE & RETURN TO WORLDS',()=>{saveRunCheckpoint();returnBuildPanelHome();showWorldSelect()},showPauseMenu,'STAY IN RUN')}}
 ]);
 $('modal').classList.add('pause-menu');
}

function showSettings(returnState='paused'){
 settingsReturn=returnState;state='settings';$('overlay').classList.remove('hidden','closing');
 const settingsModal=$('modal');settingsModal.className='modal settings-modal';
 settingsModal.innerHTML=`<div class="eyebrow">CONFIGURATION</div><h2>SETTINGS</h2>
 <div class="setting-row ui-scale-row"><div style="flex:1;min-width:0"><b>UI SIZE</b><br><span>Adjust text and controls.</span><input id="uiScale" aria-label="UI size" type="range" min="80" max="150" step="10" value="${Math.round(saveData.uiScale*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="uiScaleValue">${Math.round(saveData.uiScale*100)}%</b></div>
 <div class="setting-row"><div><b>BACKGROUND MUSIC</b></div><button class="btn" id="musicToggle" aria-label="Background music" aria-pressed="${musicEnabled}">${musicEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div style="flex:1"><b>MUSIC VOLUME</b><input id="musicVolume" aria-label="Music volume" type="range" min="0" max="100" value="${Math.round(musicVolume*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="musicVolumeValue">${Math.round(musicVolume*100)}%</b></div>
 <div class="setting-row"><div><b>SOUND EFFECTS</b></div><button class="btn" id="sfxToggle" aria-label="Sound effects" aria-pressed="${sfxEnabled}">${sfxEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div><b>DEVELOPER MODE</b><br><span>${developerMode?'All cores and companions unlocked for this browser session.':'Unlock all cores and companions for testing. Password is required; mode resets on page reload.'}</span></div><button class="btn" id="developerModeToggle">${developerMode?'ON · DISABLE':'OFF · ENABLE'}</button></div>
 ${developerMode?'<div class="setting-row"><div><b>VOID WEAPON TEST LOADOUT</b><br><span>Unlock every Void Weapon at Refinement I and save the loadout to this browser.</span></div><button class="btn" id="grantDeveloperVoidWeapons">GRANT ALL · R1</button></div>':''}
 <div class="setting-row" id="developerPasswordPanel" style="display:none;flex-direction:column;align-items:stretch;gap:8px">
  <label for="developerPassword" style="font-size:11px;color:var(--muted)">DEVELOPER PASSWORD</label>
  <input id="developerPassword" type="password" autocomplete="off" spellcheck="false" placeholder="Enter password" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #3d5c7c;border-radius:4px;background:#080e1b;color:var(--text);font:inherit">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><button class="btn" id="developerPasswordSubmit">UNLOCK DEVELOPER MODE</button><small id="developerPasswordError" role="status" style="color:#ff9b9b"></small></div>
 </div>
 <div class="setting-row"><div><b>FLIGHT MANUAL</b><br><span>View controls and gameplay tips.</span></div><button class="btn" id="manualOpen">OPEN</button></div>
 <div class="setting-row"><div><b>PAUSE KEY</b><br><span>Escape or P opens the pause menu.</span></div><b>ESC / P</b></div>
 <p class="version-note">BETA v${GAME_VERSION}</p><div class="menu-actions"><button class="btn" id="settingsBack">← BACK</button></div>`;
 function setAudioToggle(id,enabled){
  const button=$(id);
  button.setAttribute('aria-pressed',String(enabled));
  button.textContent=enabled?'ON':'OFF';
 }
 $('sfxToggle').onclick=()=>{sfxEnabled=!sfxEnabled;saveData.sfxEnabled=sfxEnabled;persist();if(sfxEnabled)sfx('ui');else stopCoreSounds();setAudioToggle('sfxToggle',sfxEnabled)};
 $('musicToggle').onclick=()=>{musicEnabled=!musicEnabled;saveData.musicEnabled=musicEnabled;persist();if(musicEnabled)startMusic();else stopMusic();setAudioToggle('musicToggle',musicEnabled)};
 $('uiScale').oninput=e=>{const scale=applyUiScale(Number(e.target.value)/100);saveData.uiScale=scale;persist();$('uiScaleValue').textContent=Math.round(scale*100)+'%';};
 $('musicVolume').oninput=e=>{musicVolume=Math.max(0,Math.min(1,Number(e.target.value)/100));saveData.musicVolume=musicVolume;persist();$('musicVolumeValue').textContent=Math.round(musicVolume*100)+'%';if(musicEnabled){startMusic();updateMusicVolume()}};
 $('manualOpen').onclick=()=>showFlightManual(returnState);
 $('developerModeToggle').onclick=()=>{if(developerMode){developerMode=false;showSettings(returnState);return;}const panel=$('developerPasswordPanel');if(panel)panel.style.display='flex';const input=$('developerPassword');const error=$('developerPasswordError');if(error)error.textContent='';if(input){input.value='';input.focus();}};
 const grantDeveloperVoidWeapons=$('grantDeveloperVoidWeapons');if(grantDeveloperVoidWeapons)grantDeveloperVoidWeapons.onclick=()=>{for(const weapon of voidWeapons){saveData.voidWeaponInventory[weapon.id]=Math.max(1,Number(saveData.voidWeaponInventory[weapon.id])||0);saveData.voidWeaponRefinements[weapon.id]=1;}saveData=normalizeVoidWeaponSave(saveData);persist();sfx('ui');notify('ALL VOID WEAPONS UNLOCKED · REFINEMENT I');showSettings(returnState);};
 const submitDeveloperPassword=async()=>{const input=$('developerPassword'),error=$('developerPasswordError');if(!input||!error)return;if(!window.crypto?.subtle){error.textContent='Secure hashing is unavailable in this browser.';return;}try{const bytes=new TextEncoder().encode(input.value);const digest=await window.crypto.subtle.digest('SHA-256',bytes);const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');if(hash===DEV_MODE_PASSWORD_SHA256){developerMode=true;saveData=normalizeCompanionSave(saveData);saveData.companionSystemUnlocked=true;for(const companion of companions){if(!(saveData.companionInventory[companion.id]>0)){saveData=grantCompanion(saveData,companion.id,1).saveData;}}persist();showSettings(returnState);notify('ALL CORES AND COMPANIONS UNLOCKED · DEV MODE');}else{input.value='';error.textContent='Incorrect password.';input.focus();}}catch(err){error.textContent='Could not verify password in this browser.';}};
 $('developerPasswordSubmit').onclick=submitDeveloperPassword;
 $('developerPassword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitDeveloperPassword();}});
 $('settingsBack').onclick=()=>{if(returnState==='paused'){state='paused';showPauseMenu()}else if(returnState==='start'){showMainMenu()}else{state='playing';hideModal()}};
}

function perkExchangeInfo(name){
 const key=String(name||'').toUpperCase();
 const general=createGeneralPerks().find(p=>key===p.title.toUpperCase()||key.startsWith(p.title.toUpperCase()+' '));
 if(general)return {desc:general.desc,rare:false};
 const standard={
 'OVERCHARGED PHOTONS':'ATK +2.2.',
 'PREDICTIVE TARGETING':'Crit Chance +5%.',
 'REACTIVE PLATING':'+18 Max HP and restore 18 HP.',
 'ACCELERATED CYCLE':'ATK Speed +15%.',
 'KINETIC DRIVE':'Movement Speed +10%; ATK Speed +8%.',
 'ULTIMATE MASTERY':'Ultimate damage +18% per mastery rank.',
 'PIERCING PHOTONS':'Shots pierce one additional enemy.',
 'VOID SIPHON':'Defeating enemies restores 2 HP.',
 'SIDE CANNONS':'Adds two side weapons per attack; rank 2 increases the total to four.',
 'MISSILE SALVO':'Launches homing missiles automatically. Higher ranks reduce the launch interval.',
 'RICOCHET CIRCUIT':'Attacks bounce to nearby enemies for 65% damage; ranks add bounces.',
 'CHAIN LIGHTNING':'Hits chain to nearby enemies for 55% damage; ranks add targets.',
 'CRITICAL PAYLOAD':'Crit Damage multiplier +25%.',
 'SALVAGE PROTOCOL':'Gain +1 Void Shard per enemy kill.',
 'CAPACITOR KILLCHAIN':'Gain +2 ultimate energy whenever you defeat an enemy.',
 'MAGNETAR FIELD':'Collect XP shards from 45 pixels farther away.',
 'PULSE REACTOR':'Releases a damaging pulse every 2.25 seconds; ranks increase range and damage.',
 'LIGHT FIELD':'Damages nearby enemies every 0.3 seconds; ranks increase size and damage.',
 'TEMPORAL COMPRESSION':'Ability cooldowns reduced by 10% per rank.',
 'CORE SKILL MASTERY':'Upgrades your core E skill, improving its power or duration and reducing cooldown.',
 'GLASS CANNON':'ATK +3.5, but Max HP -12.'
 };
 if(standard[key])return {desc:standard[key],rare:false};
 const rare=/^(EMBER:|FROST:|AETHER:|FLASH:|NATURE:|PRISM:|AURALIS:|PRISM FLIGHT:)/i.test(name)||/SPECTRUM MASTERY|INFERNAL CONFLUX|ABSOLUTE AEGIS|SUPERNOVA GUIDANCE|DAYBREAK CHORUS|WORLDTREE PROTOCOL|EVERGREEN COVENANT/i.test(name);
 const exclusive=[
  [/CINDER MARK/,'Burning enemies take 18% more damage from your attacks.'],
  [/SHATTER PROTOCOL/,'Deal 25% more damage to frozen enemies and 10% more damage to chilled enemies.'],
  [/PRISM ECHO/,'Aether shard damage +15%; every fifth attack fires an empowered echo shard.'],
  [/SPECTRUM MASTERY/,'All four elemental damage types +15%; elemental ultimate damage +10%.'],
  [/STORM CIRCUIT/,'Adds one chain jump and +15% chain damage per rank.'],
  [/STATIC OVERLOAD/,'Stunned enemies take 10% more damage from all sources.'],
  [/CAPACITOR CASCADE/,'Critical primary hits empower chain damage and add a chain jump per rank.'],
  [/THUNDER GOD/,'Thunderfield strikes 30% faster and deals 20% more damage.'],
  [/NERVOUS SYSTEM/,'Static Shock stuns last 25% longer; stunned enemies take 10% more damage.'],
  [/LIVE WIRE/,'Crit Chance +6 % and ATK Speed +10%.'],
  [/PYRE CASCADE/,'Burn potency +15% per rank.'],
  [/CRYSTAL RESONANCE/,'Gain +2 DEF and +3 % critical chance per rank.'],
  [/PRISMATIC OVERDRIVE/,'ATK +1.2 and ATK Speed +8% per rank.'],
  [/CUBIC OVERLOAD/,'Elemental cube damage +10% and cube size +6% per rank.'],
  [/CHAIN REACTION/,'Lightning chains hit one additional enemy and deal +15% chain damage per rank.'],
  [/FROST LATTICE/,'Frost hits add one chill stack and freeze requires fewer stacks per rank.'],
  [/AETHER SWARM/,'Nature cube salvos gain one homing seed missile and +5% missile damage per rank.'],
  [/BURNING CONSTELLATION/,'Fire burn damage +20% per rank.'],
  [/INFERNAL CONFLUX/,'Ring of Fire damage +22%, burn DPS +4, and radius +8 per rank.'],
  [/ABSOLUTE AEGIS/,'Cryo Shield gains +14% Max HP capacity and +0.7 seconds duration per rank.'],
  [/SUPERNOVA GUIDANCE/,'Homing Missiles launch two additional missiles and deal +18% damage per rank.'],
  [/DAYBREAK CHORUS/,'Prism Flight strikes deal +22% damage and Daybreak Waltz lasts +0.7 seconds per rank.'],
  [/WORLDTREE PROTOCOL/,'Verdant Overdrive lasts 3 seconds longer and boosts drone healing and damage by 20%.'],
  [/EVERGREEN COVENANT/,'Each living drone grants +10% damage and 6% damage reduction.'],
  [/SWIFT CURRENT/,'Prism Flight strikes 12% faster per rank.'],
  [/LASTING RADIANCE/,'Daybreak Waltz lasts 0.8 seconds longer per rank.'],
  [/MULTIPLICITY/,'Each Prism Flight pulse launches one additional strike per rank, up to four strikes.']
 ];
 const matched=exclusive.find(([pattern])=>pattern.test(name));
 if(matched)return {desc:matched[1],rare};
 return {desc:rare?'Core-exclusive upgrade. The effect is already active on your core.':'Previously acquired upgrade. Its effect is already active on your core.',rare};
}

function showPerkExchange(offer){
 const owned=(build||[]).map((name,index)=>({name,index,...perkExchangeInfo(name)})).filter(x=>x.name);
 if(!owned.length){showModal('PERK EXCHANGE','NO PERKS TO EXCHANGE','You need at least one owned perk to trade for this fixed offer.',[{glyph:'↩',color:'#72f6ff',title:'LEAVE EXCHANGE',desc:'Keep the fixed offer unused.',action:finishPortalRoom}]);return}
 $('overlay').classList.remove('hidden','closing');const m=$('modal');m.className='modal trade-modal';
 let selectedIndex=null;
 const render=()=>{
  m.innerHTML=`<div class="eyebrow">FIXED PERK EXCHANGE</div><h2>CHOOSE A PERK TO TRADE</h2><p>Select one of your owned perks to exchange for the fixed offer on the right. The offer cannot be refreshed.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:16px;align-items:stretch"><section style="border:1px solid #334565;background:#0c1425;border-radius:6px;padding:12px;min-width:0"><div style="font-size:10px;letter-spacing:1.5px;color:#9aabc8;margin-bottom:10px">YOUR PERKS · SELECT ONE</div><div style="display:grid;gap:7px;max-height:300px;overflow-y:auto">${owned.map(x=>`<button type="button" data-perk-index="${x.index}" class="choice" style="width:100%;border-color:${selectedIndex===x.index?'#72f6ff':'#334565'};background:${selectedIndex===x.index?'#153044':'#111a2d'}"><b style="margin:0 0 4px;color:${x.rare?'#d5a5ff':'#e5eefc'}">${perkIcon(x.glyph||'✦',x.name)} ${x.rare?'RARE / EXCLUSIVE · ':''}${x.name}</b><small style="display:block;white-space:normal;line-height:1.4;margin-top:5px;color:#aebdd6">${x.desc}</small><small style="display:block;margin-top:5px;color:${selectedIndex===x.index?'#72f6ff':'#8498b8'}">${selectedIndex===x.index?'SELECTED FOR EXCHANGE':'SELECT TO TRADE'}</small></button>`).join('')}</div></section><section style="border:1px solid ${offer.color||'#d2a0ff'};background:linear-gradient(145deg,#201b35,#101a2a);border-radius:6px;padding:14px;min-width:0"><div style="font-size:10px;letter-spacing:1.5px;color:#c7a9ff;margin-bottom:12px">FIXED OFFER · NO REFRESH</div><div style="font-size:28px;color:${offer.color||'#d2a0ff'}">${perkIcon(offer.glyph||'✦',offer.title)}</div><h3 style="font-size:13px;color:${offer.color||'#d2a0ff'};margin:8px 0">${offer.title}</h3><p style="font-size:11px;line-height:1.5;color:#a9b8d2;margin:0">${offer.desc||'A general perk.'}</p><div style="font-size:10px;color:#ffe38a;margin-top:14px">THIS OFFER IS PREDETERMINED</div></section></div><div class="menu-actions" style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn" id="declineExchange">DECLINE</button><button class="btn primary" id="acceptExchange" ${selectedIndex===null?'disabled':''}>EXCHANGE SELECTED PERK</button></div>`;
  m.querySelectorAll('[data-perk-index]').forEach(btn=>btn.onclick=()=>{selectedIndex=Number(btn.dataset.perkIndex);render()});
  m.querySelector('#declineExchange').onclick=finishPortalRoom;
  m.querySelector('#acceptExchange').onclick=()=>{if(selectedIndex===null)return;const idx=build.findIndex((name,i)=>i===selectedIndex);if(idx<0)return;build.splice(idx,1);offer.action();build.push(offer.title);updateUI();finishPortalRoom()};
 };
 render();
}

function showVoidForge(){
 state='forge';$('overlay').classList.remove('hidden','closing');const m=$('modal');m.className='modal trade-modal';
 const owned=[];
 const add=(id,title,glyph,color,rank,maxRank,cost,desc,apply)=>{if(rank>0&&rank<maxRank)owned.push({id,title,glyph,color,rank,maxRank,cost:cost+rank*20,desc,apply})};
 for(const p of createGeneralPerks()){const rank=Number(p.rank?.()||0),max=Number(typeof p.maxRank==='function'?p.maxRank():p.maxRank??99);if(rank>0&&rank<max)add(p.id,p.title,p.glyph,p.color,rank,max,30,p.desc,()=>p.action());}
 const count=n=>buildCount(n.toUpperCase());
 add('overcharged','OVERCHARGED PHOTONS','✦','#ffe38a',perkRank('OVERCHARGED PHOTONS'),5,35,'ATK +22%.',()=>{player.damage+=2.2;build.push('Overcharged Photons')});
 add('predictive','PREDICTIVE TARGETING','◎','#d2a0ff',perkRank('PREDICTIVE TARGETING'),10,30,'Crit Chance +5 % per rank.',()=>{player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);player.critChance=Math.min(.75,(player.critChance||.12)+.05);build.push('Predictive Targeting')});
 add('plating','REACTIVE PLATING','⬡','#83ffc5',perkRank('REACTIVE PLATING'),5,35,'Max HP +18 and restore 18 HP.',()=>{player.maxHp+=18;restoreHull(18);build.push('Reactive Plating')});
 add('cycle','ACCELERATED CYCLE','»','#72f6ff',perkRank('ACCELERATED CYCLE'),5,35,'ATK Speed +15%.',()=>{player.fireRate*=1.15;build.push('Accelerated Cycle')});
 add('ultimate','ULTIMATE MASTERY','✹','#c29aff',ultLevel,5,40,'Ultimate damage +18% per rank.',()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)});
 add('piercing','PIERCING PHOTONS','↠','#9deaff',player.pierce||0,5,35,'Shots pierce one additional enemy per rank.',()=>{player.pierce=Math.min(5,(player.pierce||0)+1);build.push('Piercing Photons')});
 add('siphon','VOID SIPHON','♥','#ff79b8',Math.floor((player.lifeSiphon||0)/2),5,35,'Defeating enemies restores 2 HP per rank.',()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')});
 add('sidecannons','SIDE CANNONS','⊣','#72f6ff',player.sideCannons||0,2,50,'Add two small, glowing companion stars per rank, matching the selected core color.',()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')});
 add('missiles','MISSILE SALVO','➤','#d2a0ff',player.autoMissiles||0,3,55,'Launch homing missiles more frequently.',()=>{player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);build.push('Missile Salvo '+player.autoMissiles)});
 add('ricochet','RICOCHET CIRCUIT','↗','#ff9ed8',player.ricochet||0,3,50,'Attacks bounce to additional nearby enemies.',()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')});
 add('chain','CHAIN LIGHTNING','ϟ','#ffe875',player.chainLightning||0,3,50,'Chain attacks jump to additional enemies.',()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')});
 add('critical','CRITICAL PAYLOAD','✹','#ffe875',Math.max(0,Math.round(((player.critDamage||1.8)-1.8)/.25)),5,35,'Crit Damage multiplier +25%.',()=>{player.critDamage=(player.critDamage||1.8)+.25;build.push('Critical Payload')});
 add('salvage','SALVAGE PROTOCOL','⬡','#ffe38a',player.shardBonus||0,5,30,'Gain additional Void Shards from enemy kills.',()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')});
 const upgradedThisVisit=new Set();
 const render=()=>{const current=owned.filter(o=>o.rank<o.maxRank);m.innerHTML=`<div class="eyebrow">PORTAL DESTINATION · VOID FORGE</div><h2>UPGRADE YOUR BUILD</h2><p>Spend Void Shards to rank up perks you already own. Each upgrade applies immediately, and the next rank costs more.</p><div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0;color:#ffe38a;font-weight:700"><span>${icon('shards','⬡')} ${shards} VOID SHARDS</span><span>${current.length} AVAILABLE UPGRADES</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px;max-height:min(52vh,430px);overflow:auto;padding:2px">${current.map(o=>{const used=upgradedThisVisit.has(o.id);return `<button type="button" data-forge-id="${o.id}" class="choice forge-choice" ${used?'disabled':''} style="--forge-accent:${o.color};text-align:left;border-color:${o.color};min-width:0;${used?'opacity:.48;cursor:not-allowed':''}"><b style="color:${o.color};display:block;margin-bottom:5px">${perkIcon(o.glyph,o.title)} ${o.title}</b><small style="display:block;color:#aebdd6;white-space:normal;line-height:1.4">${o.desc}</small><small style="display:block;margin-top:7px;color:#ffe38a">${used?'UPGRADED THIS VISIT':`RANK ${o.rank}/${o.maxRank} → ${o.rank+1}/${o.maxRank} · ${icon('shards','⬡')} ${o.cost}`}</small></button>`}).join('')||'<div style="grid-column:1/-1;padding:20px;color:#aebdd6;text-align:center">No owned perks can be upgraded further. Your build has apparently achieved peak paperwork.</div>'}</div><div class="menu-actions" style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn" id="forgeLeave">CONTINUE</button></div>`;
 m.querySelectorAll('[data-forge-id]').forEach(btn=>btn.onclick=()=>{const o=current.find(x=>x.id===btn.dataset.forgeId);if(!o||upgradedThisVisit.has(o.id))return;if(shards<o.cost){notify(shards<o?.cost?'NOT ENOUGH VOID SHARDS':'UPGRADE UNAVAILABLE');return}shards-=o.cost;o.apply();upgradedThisVisit.add(o.id);updateUI();notify(o.title+' UPGRADED');render()});
 m.querySelector('#forgeLeave').onclick=finishPortalRoom;
 };
 render();
}

function showAnomaly(){const events=[
 {title:'VOID SHARDS',glyph:'⬡',color:'#ffe38a',desc:'Gain 18 Void Shards.',action:()=>addShards(18)},
 {title:'EXPERIENCE CACHE',glyph:'✦',color:'#72f6ff',desc:'Gain 35 experience.',action:()=>gainXP(35)},
 {title:'ULTIMATE ENERGY',glyph:'ϟ',color:'#c29aff',desc:'Gain 35 ultimate energy.',action:()=>addEnergy(35)},
 {title:'NEXUS FRAGMENTS',glyph:'✧',color:'#ff9ed8',desc:'Gain 12 Nexus Fragments for permanent core upgrades.',action:()=>{saveData.coreCurrency=(saveData.coreCurrency||0)+12;persist();notify('ANOMALY REWARD · +12 NEXUS FRAGMENTS')}}
 ];const e=pick(events);showModal('UNCHARTED ANOMALY','COSMIC EVENT',`The anomaly yields: ${e.title}.`,[{glyph:e.glyph,color:e.color,title:e.title,desc:e.desc,action:()=>{e.action();updateUI();showModal('EVENT RESOLVED','REWARD SECURED',`Reward received: ${e.title}.`,[{glyph:'→',title:'CONTINUE FLIGHT',desc:'Proceed to the next room.',action:finishPortalRoom}])}}])}

function buildCount(label){return build.filter(x=>x.toUpperCase().includes(label.toUpperCase())).length}

function marketRank(id){switch(id){case'repair':return 0;case'damage':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');case'rate':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');case'hull':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');case'resonance':return buildCount('RESONANCE');case'sidecannons':return player.sideCannons||0;case'missilesalvo':return player.autoMissiles||0;case'ultimate':return ultLevel;case'pierce':return player.pierce||0;case'siphon':return Math.floor((player.lifeSiphon||0)/2);case'ricochet':return player.ricochet||0;case'chain':return player.chainLightning||0;case'critpayload':return Math.max(0,Math.round(((player.critDamage||1.8)-1.8)/.25));case'salvage':return player.shardBonus||0;case'capacitor':return Math.floor((player.energyOnKill||0)/2);case'magnetar':return Math.max(0,Math.round(((player.magnet||55)-55)/45));case'pulse':return Math.ceil((player.pulseAura||0)/24);case'glass':return buildCount('GLASS CANNON');case'cooldown':return player?.cooldownReduction||0;default:return 0}}

function perkRankMarkup(){
 const rows=[
  ['Overcharged Photons',perkRank('OVERCHARGED PHOTONS'),'✦','ATK +2.2 per rank.'],
  ['Homing Guidance',perkRank('HOMING GUIDANCE'),'◎','Primary auto-attack and side-cannon projectiles steer toward a living target.'],
  ['Dense Photons',buildCount('MARKET: DENSE PHOTONS'),'✧','Increases projectile density and attack output.'],
  ['Predictive Targeting',perkRank('PREDICTIVE TARGETING'),'◎','Crit Chance +5 % per rank.'],
  ['Reactive Plating',buildCount('REACTIVE PLATING'),'⬡','Max HP +18 and restore 18 HP per rank.'],
  ['Reinforced Shell',buildCount('MARKET: REINFORCED SHELL'),'⬢','Increases defensive resilience.'],
  ['Accelerated Cycle',perkRank('ACCELERATED CYCLE'),'»','ATK Speed +15% per rank.'],
  ['Rapid Pulsar',buildCount('MARKET: RAPID PULSAR'),'ϟ','Improves attack cadence.'],
  ['Kinetic Drive',buildCount('KINETIC DRIVE'),'➤','Movement Speed +10% and Projectile Speed +8% per rank.'],
  ['Ultimate Mastery',ultLevel,'✹','Ultimate damage +18% per mastery rank.'],
  ['Piercing Photons',player.pierce||0,'↠','Shots pierce additional enemies.'],
  ['Void Siphon',Math.floor((player.lifeSiphon||0)/2),'♥','Defeating enemies restores hull.'],
  ['Side Cannons',player.sideCannons||0,'⊣','Adds two small, glowing companion stars per rank, matching the selected core color.'],
  ['Missile Salvo',player.autoMissiles||0,'➤','Automatically launches homing missiles; ranks shorten the interval.'],
  ['Ricochet Circuit',player.ricochet||0,'↗','Attacks bounce to nearby hostiles for reduced damage.'],
  ['Chain Lightning',player.chainLightning||0,'ϟ','Hits arc to nearby enemies; ranks add chain targets.'],
  ['Critical Payload',Math.max(0,Math.round(((player.critDamage||1.8)-1.8)/.25)),'✹','Crit Damage multiplier +25% per rank.'],
  ['Salvage Protocol',player.shardBonus||0,'⬡','Gain additional Void Shards per enemy kill.'],
  ['Capacitor Killchain',Math.floor((player.energyOnKill||0)/2),'ϟ','Gain extra ultimate energy when defeating enemies.'],
  ['Magnetar Field',Math.max(0,Math.round(((player.magnet||55)-55)/45)),'◎','Collect XP shards from farther away.'],
  ['Pulse Reactor',perkRank('PULSE REACTOR'),'✺','Every 2.25s, pulse nearby enemies for 38% attack damage. Range and damage scale with rank.'],
  ['Phase Reserve',perkRank('PHASE RESERVE'),'◇','Gain one extra dash charge. Charges recharge one at a time.'],
  ['Afterglow Capacitor',perkRank('AFTERGLOW CAPACITOR'),'✹','Your ultimate refunds 8 energy per rank after use.'],
  ['Salvage Dividend',perkRank('SALVAGE DIVIDEND'),'⬡','Collect 10% more Void Shards per rank.'],
  ['Last Stand',perkRank('LAST STAND'),'♥','Deal 15% more damage per rank at 35% hull or lower.'],
  ['Phase Momentum',perkRank('PHASE MOMENTUM'),'➤','After dashing, deal 10% more damage per rank for 2.5s.'],
  ['Repair Matrix',perkRank('REPAIR MATRIX'),'✚','Restore 8 HP per rank when leaving a cleared room.'],
  ['Critical Battery',perkRank('CRITICAL BATTERY'),'ϟ','Critical hits grant 2 ultimate energy per rank.'],
  ['Singularity Hunter',perkRank('SINGULARITY HUNTER'),'◉','Deal 12% more damage per rank to singularities and bosses.'],
  ['Aegis Circuit',perkRank('AEGIS CIRCUIT'),'⬢','Reduce incoming damage by 8% per rank, after DEF.'],
  ['Overclock Relay',perkRank('OVERCLOCK RELAY'),'»','Gain up to 8% ATK Speed per rank as ultimate energy fills.'],
  ['Light Field',player.lightField||0,'☼','Nearby enemies take recurring elementless damage; ranks increase radius and damage.'],
  ['Prism Flight: Swift Current',player.phaseFlowCadence||0,'✧','Prism Flight strikes occur 12% faster per rank.'],
  ['Prism Flight: Lasting Radiance',player.phaseFlowDuration||0,'✧','Daybreak Waltz / Prism Flight lasts longer per rank.'],
  ['Prism Flight: Prism Echo',player.phaseFlowPower||0,'✧','Prism Flight strikes deal increased damage per rank.'],
  ['Prism Flight: Multiplicity',player.phaseFlowExtraStrikes||0,'✧','Adds additional strikes per Prism Flight pulse per rank.'],
  ['Core Skill Mastery',player.skillLevel||0,'✦','Improves your core skill and reduces its cooldown.'],
  ['Infernal Conflux',player.emberSkillRelic||0,'♨','Ember skill: Ring of Fire damage, burn and radius increased per rank.'],
  ['Absolute Aegis',player.frostSkillRelic||0,'❄','Frost skill: shield capacity and duration increased per rank.'],
  ['Singularity Focus',player.novaSkillRelic||0,'◉','Aether skill: increases Black Sun duration, radius, and collapse damage.'],
  ['Daybreak Chorus',player.remielleSkillRelic||0,'✧','Auralis skill: Prism Flight damage and duration increased per rank.'],
  ['Worldtree Protocol',player.natureWorldtreeProtocol||0,'❧','Nature rare perk: extends Verdant Overdrive and improves drone performance.'],
  ['Evergreen Covenant',player.natureEvergreenCovenant?1:0,'✧','Nature rare perk: living drones increase damage and reduce incoming damage.'],
  ['Temporal Compression',player.cooldownReduction||0,'◷','Ability, dash and Missile Salvo cooldowns reduced per rank.'],
  ['Glass Cannon',buildCount('GLASS CANNON'),'⚔','ATK +3.5, but Max HP -12 per rank.'],
  ['Core Resonance',perkRank('CORE RESONANCE'),'✹','Enhances core-related combat effects.'],
  ['Pyre Cascade',player.pyreCascade||0,'♨','Ember exclusive: burn potency +18% per rank.'],
  ['Crystal Resonance',player.crystalResonance||0,'❄','Frost exclusive: DEF and Crit Chance increase per rank.'],
  ['Gravitational Lens',player.prismaticOverdrive||0,'◉','Aether exclusive: black-hole radius and collapse damage increase per rank.']
 ];
 const active=rows.filter(([,rank])=>Number(rank)>0);
 const normalize=value=>String(value||'').replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*[·:]\s*/i,'').replace(/\s+\d+$/,'').replace(/\s+/g,' ').trim().toUpperCase();
 const variants=value=>{const full=normalize(value);const tail=full.includes(':')?full.slice(full.lastIndexOf(':')+1).trim():full;return [...new Set([full,tail])];};
 const extraMap=new Map();
 for(const raw of (build||[])){
  const label=String(raw||'').trim().replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*·\s*/i,'').replace(/\s+\d+$/,'').trim();
  if(!label)continue;
  const labelVariants=variants(label);
  if(active.some(([name])=>variants(name).some(v=>labelVariants.includes(v))))continue;
  const codex=PERKCODEXDATA.find(([title])=>variants(title).some(v=>labelVariants.includes(v)));
  const display=codex?codex[0]:label;
  const key=normalize(display);
  if(!extraMap.has(key))extraMap.set(key,{name:display,glyph:codex?.[1]||'✦',desc:codex?.[2]||'Acquired this run.',rank:'✓'});
 }
 const extras=[...extraMap.values()];
 const displayRows=[
  ...active.map(([name,rank,glyph,desc])=>({name,rank,glyph,desc,acquired:false})),
  ...extras.map(({name,rank,glyph,desc})=>({name,rank,glyph,desc,acquired:true}))
 ];
 if(!displayRows.length)return '<div class="upgrade" style="color:#72819e">No perks acquired yet.</div>';
 const colorFor=name=>/NATURE|WORLDTREE|EVERGREEN|SYMBIOSIS|ROOT NETWORK|PREDATOR BLOOM|SEEDLING/i.test(name)?'#70e58a':/FLASH|LIGHTNING|STORM CIRCUIT|LIVE WIRE|THUNDER GOD|STATIC OVERLOAD|NERVOUS SYSTEM|CAPACITOR CASCADE/i.test(name)?'#ffe875':/EMBER|PYRE|CINDER|INFERNAL CONFLUX/i.test(name)?'#ff9b68':/FROST|CRYSTAL|AEGIS|SHATTER/i.test(name)?'#8cecff':/AURALIS|PRISM FLIGHT|DAYBREAK CHORUS|LUMINOUS WINGS/i.test(name)?'#ff9ed8':/NOVA|SUPERNOVA|PRISMATIC OVERDRIVE/i.test(name)?'#c29aff':'#ffe38a';
 return '<div class="perk-icon-grid">'+displayRows.map(({name,rank,glyph,desc,acquired})=>{
  const color=colorFor(name);
  const rankLabel=acquired?'Acquired this run':('rank '+rank);
  const safeName=String(name).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const safeDesc=String(desc).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  return '<div class="perk-icon-item" tabindex="0" style="--perk-color:'+color+'" aria-label="'+safeName+', '+rankLabel+'. '+safeDesc+'"><span class="perk-icon-glyph">'+perkIcon(glyph,name)+'</span><span class="perk-icon-rank">'+rank+'</span><span class="perk-hover-card"><b>'+safeName+'</b><em>'+(acquired?'ACQUIRED':('Rank '+rank))+'</em><span>'+safeDesc+'</span></span></div>';
 }).join('')+'</div>';
}

function marketCost(baseCost,rank=0){const progression=1.2+Math.max(0,room-1)*.01+Math.max(0,currentWorld)*.08;return Math.ceil((baseCost+rank*15)*progression)}

function showShop(){state='shop';let items=[
 {id:'repair',title:'HP REPAIR',glyph:'✚',color:'#83ffc5',cost:20,desc:'Restore 35 HP.',buy:()=>{restoreHull(35)}},
 {id:'damage',title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',cost:35,rank:()=>marketRank('damage'),maxRank:5,desc:'Permanent ATK +2.',buy:()=>{player.damage+=2;build.push('Market: Dense photons')}},
 {id:'rate',title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',cost:30,rank:()=>marketRank('rate'),maxRank:5,desc:'ATK Speed +18%.',buy:()=>{player.fireRate*=1.18;build.push('Market: Rapid pulsar')}},
 {id:'hull',title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',cost:30,rank:()=>marketRank('hull'),maxRank:5,desc:'Max HP +20 and heal 20.',buy:()=>{player.maxHp+=20;restoreHull(20);build.push('Market: Reinforced shell')}},
 {id:'resonance',title:'AURALIS: CORE RESONANCE',glyph:'☼',color:'#ff9ed8',cost:60,rank:()=>marketRank('resonance'),maxRank:5,desc:'Empower LIGHT: ATK +1.5.',buy:()=>{player.damage+=1.5;build.push('LIGHT RESONANCE')}},
 {id:'sidecannons',title:'SIDE CANNONS',glyph:'⊣',color:'#72f6ff',cost:65,rank:()=>marketRank('sidecannons'),maxRank:2,desc:`RANK ${Math.min(2,(player.sideCannons||0)+1)}/2 · Adds two small, glowing companion stars per rank, matching your core color; rank 2 gives four stars.`,buy:()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')}},{id:'missilesalvo',title:'MISSILE SALVO',glyph:'➤',color:'#d2a0ff',cost:70,rank:()=>marketRank('missilesalvo'),maxRank:3,desc:'Automatically launch homing missiles every few seconds. Each rank increases frequency.',buy:()=>{player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);build.push('Missile Salvo '+player.autoMissiles)}},{id:'ultimate',title:'ULTIMATE MASTERY',glyph:'✹',color:core?.color||'#c29aff',cost:55,rank:()=>ultLevel,maxRank:5,desc:`Rank ${ultLevel}/5 · Ultimate damage +18% per rank.`,buy:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}},{id:'pierce',title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',cost:45,rank:()=>marketRank('pierce'),maxRank:4,desc:'Shots pierce one additional enemy.',buy:()=>{player.pierce=Math.min(4,(player.pierce||0)+1);build.push('Piercing Photons')}},{id:'siphon',title:'VOID SIPHON',glyph:'♥',color:'#ff79b8',cost:45,rank:()=>marketRank('siphon'),maxRank:5,desc:'Restore 2 HP whenever an enemy dies.',buy:()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')}},{id:'ricochet',title:'RICOCHET CIRCUIT',glyph:'↗',color:'#72f6ff',cost:65,rank:()=>marketRank('ricochet'),maxRank:3,desc:'Attacks bounce to nearby enemies for 65% damage. Each rank adds a bounce (max 3).',buy:()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')}},{id:'chain',title:'CHAIN LIGHTNING',glyph:'ϟ',color:'#ffe875',cost:65,rank:()=>marketRank('chain'),maxRank:3,desc:'Hits chain to nearby enemies for 55% damage. Each rank adds a target (max 3).',buy:()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')}},{id:'critpayload',title:'CRITICAL PAYLOAD',glyph:'✹',color:'#ffe38a',cost:55,rank:()=>marketRank('critpayload'),maxRank:7,desc:'Crit Damage multiplier +25%.',buy:()=>{player.critDamage=Math.min(3.5,player.critDamage+.25);build.push('Critical Payload')}},{id:'salvage',title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',cost:50,rank:()=>marketRank('salvage'),maxRank:5,desc:'Gain +1 Void Shard per enemy kill.',buy:()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')}},{id:'capacitor',title:'CAPACITOR KILLCHAIN',glyph:'ϟ',color:'#c29aff',cost:55,rank:()=>marketRank('capacitor'),maxRank:5,desc:'Gain +2 extra energy per enemy kill.',buy:()=>{player.energyOnKill=(player.energyOnKill||0)+2;build.push('Capacitor Killchain')}},{id:'magnetar',title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',cost:45,rank:()=>marketRank('magnetar'),maxRank:5,desc:'XP pickup range +45.',buy:()=>{player.magnet=(player.magnet||55)+45;build.push('Magnetar Field')}},{id:'pulse',title:'PULSE REACTOR',glyph:'✺',color:'#72f6ff',cost:70,rank:()=>marketRank('pulse'),maxRank:8,desc:'Every 2.25s, release a damaging pulse (90px radius, 38% attack damage). Higher ranks increase range and damage.',buy:()=>{player.pulseAura=Math.min(170,(player.pulseAura||0)+24);player.pulseTimer=Math.min(player.pulseTimer||2.25,1);build.push('Pulse Reactor')}},{id:'lightfield',title:'LIGHT FIELD',glyph:'☼',color:'#fff0a8',cost:65,rank:()=>player.lightField||0,maxRank:3,desc:'A luminous aura deals strong elementless damage every 0.30 seconds to nearby enemies. Higher ranks increase radius and damage.',buy:()=>{player.lightField=Math.min(3,(player.lightField||0)+1);player.lightFieldTimer=0;build.push('Light Field '+player.lightField)}},{id:'cooldown',title:'TEMPORAL COMPRESSION',glyph:'◷',color:'#9deaff',cost:55,rank:()=>marketRank('cooldown'),maxRank:3,desc:'Reduce core-skill, dash, and homing-missile cooldowns by 10% per rank.',buy:()=>{player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);build.push('Temporal Compression '+player.cooldownReduction)}},{id:'glass',title:'GLASS CANNON',glyph:'⚔',color:'#ff5a36',cost:45,rank:()=>marketRank('glass'),maxRank:3,desc:'ATK +35%, Max HP -12.',buy:()=>{player.damage*=1.35;player.maxHp=Math.max(30,player.maxHp-12);player.hp=Math.min(player.hp,player.maxHp);build.push('Glass Cannon')}
 }];if(!shopStock){const eligibleItems=items.filter(it=>it.id!=='resonance'||core?.id==='remielle');shopStock=[...eligibleItems].sort(()=>Math.random()-.5).slice(0,6);}items=shopStock;$('overlay').classList.remove('hidden','closing');if(core?.id==='flash')items=items.filter(it=>it.id!=='chain');let m=$('modal');m.className='modal trade-modal';m.innerHTML=`<div class="eyebrow">ROOM ${room} · TRADING POST</div><h2>VOID MARKET</h2><p><span style="color:#ffe38a;font-size:15px">${icon('shards','⬡')}</span> <b style="color:#ffe38a">${shards}</b> VOID SHARDS AVAILABLE. Each item can be bought once per visit. Prices include a 20% base increase, plus 1% per room and 8% per world. Rank upgrades add 15 Shards before these increases.</p><div class="choices">${items.map((it,i)=>{const rank=it.rank?it.rank():0,cost=marketCost(it.cost,rank),bought=(shopPurchased||[]).includes(it.id),maxRank=typeof it.maxRank==='function'?it.maxRank():it.maxRank,maxed=maxRank!==undefined&&rank>=maxRank,disabled=bought||maxed||shards<cost;const rankText=it.rank?(maxed?`MAX RANK ${rank}`:`RANK ${rank} → ${rank+1}`):'ONE-TIME ITEM';return `<button class="choice ${it.rarity==='rare'?'rare-choice':''}" data-item="${i}" ${disabled?'disabled':''} style="opacity:${disabled?.48:1}"><span class="orb" style="color:${it.color}">${bought?'✓':perkIcon(it.glyph,it.title)}</span><span><b>${it.title} · ${cost} ${icon('shards','⬡')}</b><small>${rankText}${bought?' · PURCHASED THIS VISIT':''}${maxed?' · MAXED OUT':''}</small><small>${it.desc}</small></span></button>`}).join('')}</div><div class="menu-actions"><button class="btn" id="leaveShop">LEAVE MARKET →</button></div>`;m.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{let it=items[Number(b.dataset.item)],rank=it.rank?it.rank():0,cost=marketCost(it.cost,rank);const maxRank=typeof it.maxRank==='function'?it.maxRank():it.maxRank;if((shopPurchased||[]).includes(it.id)||(maxRank!==undefined&&rank>=maxRank)||shards<cost)return;shards-=cost;it.buy();shopPurchased=shopPurchased||[];shopPurchased.push(it.id);notify(`${it.title} PURCHASED`);updateUI();showShop()});$('leaveShop').onclick=finishPortalRoom;updateUI()}

function chooseUpgrade(){state='upgrade';let options=[{title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',desc:'ATK +3.',action:()=>player.damage+=3},{title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',desc:'ATK Speed +25%.',action:()=>player.fireRate*=1.25},{title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',desc:'Restore 35 HP and gain +10 Max HP.',action:()=>{player.maxHp+=10;restoreHull(35)}},{title:'ARMOR MATRIX',glyph:'▦',color:'#83ffc5',desc:'Gain 8 DEF to reduce incoming damage.',action:()=>player.armor=Math.min(60,player.armor+8)},{title:'PHASE DRIVE',glyph:'➤',color:'#ff8fcb',desc:`Movement speed +12%; dash cooldown reduced to ${Math.max(1.4,3.5-Math.min(3,(player.dashPower||0)+1)*.55).toFixed(2)}s.`,action:()=>{player.speed*=1.12;player.dashPower=Math.min(3,player.dashPower+1)}},{title:'ULTIMATE MASTERY',glyph:'✹',color:core?.color||'#c29aff',desc:`Ultimate mastery ${ultLevel} → ${ultLevel+1}: stronger ultimate power.`,action:()=>{ultLevel=Math.min(5,ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}},{title:'AURALIS: CORE RESONANCE',glyph:'☼',color:'#ff9ed8',desc:'Empower LIGHT: attack damage +15%.',action:()=>{player.damage*=1.15;build.push('LIGHT RESONANCE')}},{title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',desc:'Shots pierce one additional enemy.',action:()=>player.pierce=Math.min(4,(player.pierce||0)+1)},{title:'VOID SIPHON',glyph:'♥',color:'#ff79b8',desc:'Restore 2 HP whenever an enemy dies.',action:()=>player.lifeSiphon=(player.lifeSiphon||0)+2},{title:'SIDE CANNONS',glyph:'⊣',color:'#72f6ff',desc:`RANK ${(player.sideCannons||0)+1}/2 · Adds two ${core?.id==='nature'?'lesser vines':core?.id==='flash'?'lightning arcs':core?.id==='nova'?'laser cannons':core?.id==='remielle'?'luminous lances':'side cannons'} per attack; rank 2 gives four total.`,action:()=>player.sideCannons=Math.min(2,(player.sideCannons||0)+1)},{title:'MISSILE SALVO',glyph:'➤',color:'#d2a0ff',desc:'Launch a homing missile every 5s. Higher ranks shorten the interval to 3.8s and 2.8s.',action:()=>{player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1)}} ,{title:'RICOCHET CIRCUIT',glyph:'↗',color:'#72f6ff',desc:'Attacks bounce to nearby enemies for 65% damage. Each rank adds a bounce (max 3).',action:()=>player.ricochet=Math.min(3,(player.ricochet||0)+1)},{title:'CHAIN LIGHTNING',glyph:'ϟ',color:'#ffe875',desc:'Hits chain to nearby enemies for 55% damage. Each rank adds a target (max 3).',action:()=>player.chainLightning=Math.min(3,(player.chainLightning||0)+1)},{title:'CRITICAL PAYLOAD',glyph:'✹',color:'#ffe38a',desc:'Crit Damage multiplier +25%.',action:()=>player.critDamage=Math.min(3.5,player.critDamage+.25)},{title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',desc:'Gain +1 Void Shard per enemy kill.',action:()=>player.shardBonus=(player.shardBonus||0)+1},{title:'CAPACITOR KILLCHAIN',glyph:'ϟ',color:'#c29aff',desc:'Gain +2 extra energy whenever you defeat an enemy.',action:()=>player.energyOnKill=(player.energyOnKill||0)+2},{title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',desc:'Collect XP shards from 45 pixels farther away.',action:()=>player.magnet=(player.magnet||55)+45},{title:'PULSE REACTOR',glyph:'✺',color:'#72f6ff',desc:'Every 2.25s, release a damaging pulse (90px radius, 38% attack damage). Higher ranks increase range and damage.',action:()=>{player.pulseAura=Math.min(170,(player.pulseAura||0)+24);player.pulseTimer=Math.min(player.pulseTimer||2.25,1)}},{title:'LIGHT FIELD',glyph:'☼',color:'#fff0a8',desc:'Create a light field that damages nearby enemies every 0.3s. Higher ranks increase its size and damage (max 3).',action:()=>{player.lightField=Math.min(3,(player.lightField||0)+1);player.lightFieldTimer=0;build.push('Light Field '+player.lightField)}},{title:'TEMPORAL COMPRESSION',glyph:'◷',color:'#9deaff',desc:`Ability cooldowns -10% per rank (rank ${player.cooldownReduction||0} → ${Math.min(3,(player.cooldownReduction||0)+1)}), affecting E skill, dash, and Missile Salvo.`,action:()=>{player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);build.push('Temporal Compression '+player.cooldownReduction)}},{title:'CORE SKILL MASTERY',glyph:core?.id==='ember'?'♨':core?.id==='frost'?'❄':'➤',color:core?.color||'#72f6ff',desc:`Upgrade ${core?.id==='ember'?'Ring of Fire':core?.id==='frost'?'Cryo Shield':core?.id==='remielle'?'Daybreak Waltz · Prism Flight':core?.id==='flash'?'Static Shock · Thunderfield':core?.id==='nature'?'Symbiotic Deployment · Verdant Overdrive · 2 charges':core?.id==='vengeance'?'Crimson Surge':'Homing Missiles'} (rank ${player.skillLevel||0} → ${Math.min(3,(player.skillLevel||0)+1)}): major boost to damage, duration or protection, plus shorter cooldown.`,action:()=>{player.skillLevel=Math.min(3,(player.skillLevel||0)+1);player.skillCooldown=Math.min(player.skillCooldown||0,1);build.push('Core Skill Mastery '+player.skillLevel)}},{title:'GLASS CANNON',glyph:'⚔',color:'#ff5a36',desc:'ATK +35%, but Max HP -12.',action:()=>{player.damage*=1.35;player.maxHp=Math.max(30,player.maxHp-12);player.hp=Math.min(player.hp,player.maxHp)}}];const coreSignaturePerks={ember:{title:'EMBER: CINDER MARK',glyph:'♨',color:'#ff9c65',desc:'Burning enemies take 18% more damage from your attacks.',action:()=>{player.cinderMark=true;build.push('Ember: Cinder Mark')}},frost:{title:'FROST: SHATTER PROTOCOL',glyph:'❄',color:'#8cecff',desc:'Deal 25% more damage to frozen enemies and 10% more damage to chilled enemies.',action:()=>{player.shatterProtocol=true;build.push('Frost: Shatter Protocol')}},nova:{title:'AETHER: ORBITAL RESONANCE',glyph:'◉',color:'#fff7cf',desc:'Enemies inside Event Horizon take 15% more damage, and singularity collapse damage increases by 15%.',action:()=>{player.aetherOrbitalResonance=true;player.aetherCollapseMult=(player.aetherCollapseMult||1)*1.15;build.push('Aether: Orbital Resonance')}},'elemental':{title:'PRISM: SPECTRUM MASTERY',glyph:'◈',color:'#ff71cd',rarity:'rare',desc:'RARE · Fire, Frost, Lightning, and Nature damage +15%.',action:()=>{player.elementalSignature=true;player.elementalDamageMult=(player.elementalDamageMult||1)*1.15;player.elementalUltMult=(player.elementalUltMult||1)*1.10;build.push('Prism: Spectrum Mastery')}}};if(core?.id==='flash'){for(let i=options.length-1;i>=0;i--)if(options[i].title==='CHAIN LIGHTNING')options.splice(i,1);}const signature=coreSignaturePerks[core?.id];if(signature&&!player[({ember:'cinderMark',frost:'shatterProtocol',nova:'aetherOrbitalResonance','elemental':'elementalSignature'})[core.id]])options.push(signature);const exclusiveCorePerks={flash:{title:'FLASH: STORM CIRCUIT',glyph:'ϟ',color:'#ffe875',rarity:'rare',desc:`RARE · +1 chain jump and +15% chain damage per rank (max 2).`,action:()=>{player.flashChainBonus=Math.min(2,(player.flashChainBonus||0)+1);player.flashChainPower=(player.flashChainPower||1)*1.15;build.push('Flash: Storm Circuit')}},ember:{title:'EMBER: PYRE CASCADE',glyph:'♨',color:'#ff9c65',rarity:'rare',desc:`RARE · Burn potency +15% per rank (rank ${player.pyreCascade||0} → ${Math.min(3,(player.pyreCascade||0)+1)}).`,action:()=>{player.pyreCascade=Math.min(3,(player.pyreCascade||0)+1);player.burnMult=(player.burnMult||1)*1.15;build.push('Ember: Pyre Cascade '+player.pyreCascade)}},frost:{title:'FROST: CRYSTAL RESONANCE',glyph:'❄',color:'#8cecff',rarity:'rare',desc:`RARE · +2 DEF and +3 % critical chance per rank (rank ${player.crystalResonance||0} → ${Math.min(3,(player.crystalResonance||0)+1)}).`,action:()=>{player.crystalResonance=Math.min(3,(player.crystalResonance||0)+1);player.armor=Math.min(60,(player.armor||0)+2);player.critChance=Math.min(.6,(player.critChance||0)+.03);build.push('Frost: Crystal Resonance '+player.crystalResonance)}},nova:{title:'AETHER: GRAVITATIONAL LENS',glyph:'◉',color:'#fff7cf',rarity:'rare',desc:`RARE · Black-hole radius +12% and collapse damage +12% per rank (rank ${player.prismaticOverdrive||0} → ${Math.min(3,(player.prismaticOverdrive||0)+1)}).`,action:()=>{player.prismaticOverdrive=Math.min(3,(player.prismaticOverdrive||0)+1);player.aetherWellRadiusBonus=(player.aetherWellRadiusBonus||0)+.12;player.aetherCollapseMult=(player.aetherCollapseMult||1)*1.12;build.push('Aether: Gravitational Lens '+player.prismaticOverdrive)}},
elementalCube:{title:'PRISM: CUBIC OVERLOAD',glyph:'⬢',color:'#ff71cd',rarity:'rare',desc:`RARE · Cube damage +10% and cube size +6% per rank (rank ${player.elementalCubeOverload||0} → ${Math.min(3,(player.elementalCubeOverload||0)+1)}).`,action:()=>{player.elementalCubeOverload=Math.min(3,(player.elementalCubeOverload||0)+1);player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;player.elementalCubeSizeBonus=Math.min(.18,(player.elementalCubeSizeBonus||0)+.06);build.push('Prism: Cubic Overload '+player.elementalCubeOverload)}},
elementalChain:{title:'PRISM: CHAIN REACTION',glyph:'ϟ',color:'#ffe66d',rarity:'rare',desc:`RARE · Lightning chains hit +1 additional enemy and deal +15% chain damage per rank (rank ${player.elementalChainReaction||0} → ${Math.min(2,(player.elementalChainReaction||0)+1)}).`,action:()=>{player.elementalChainReaction=Math.min(2,(player.elementalChainReaction||0)+1);player.elementalChainBonus=player.elementalChainReaction;player.elementalChainPower=(player.elementalChainPower||1)*1.15;build.push('Prism: Chain Reaction '+player.elementalChainReaction)}},
elementalFrost:{title:'PRISM: FROST LATTICE',glyph:'❄',color:'#52dcff',rarity:'rare',desc:`RARE · Frost hits add +1 chill stack and need one fewer stack to freeze per rank (rank ${player.elementalFrostLattice||0} → ${Math.min(2,(player.elementalFrostLattice||0)+1)}).`,action:()=>{player.elementalFrostLattice=Math.min(2,(player.elementalFrostLattice||0)+1);player.elementalFrostBonus=player.elementalFrostLattice;build.push('Prism: Frost Lattice '+player.elementalFrostLattice)}},
elementalVerdant:{title:'PRISM: VERDANT SWARM',glyph:'❧',color:'#70e58a',rarity:'rare',desc:`RARE · During Elemental Convergence, every Nature cube launches a salvo of 3 homing seed missiles; Verdant Swarm adds +1 missile and +5% missile damage per rank (rank ${player.elementalVerdantSwarm||0} → ${Math.min(2,(player.elementalVerdantSwarm||0)+1)}). Missiles retain 40% crit chance.`,action:()=>{player.elementalVerdantSwarm=Math.min(2,(player.elementalVerdantSwarm||0)+1);player.elementalMissileBonus=player.elementalVerdantSwarm;player.elementalMissilePower=(player.elementalMissilePower||1)*1.05;build.push('Prism: Verdant Swarm '+player.elementalVerdantSwarm)}},
elementalBurn:{title:'PRISM: BURNING CONSTELLATION',glyph:'♨',color:'#ff4358',rarity:'rare',desc:`RARE · Fire burn damage +20% per rank (rank ${player.elementalBurningConstellation||0} → ${Math.min(2,(player.elementalBurningConstellation||0)+1)}).`,action:()=>{player.elementalBurningConstellation=Math.min(2,(player.elementalBurningConstellation||0)+1);player.elementalBurnPower=(player.elementalBurnPower||1)*1.20;build.push('Prism: Burning Constellation '+player.elementalBurningConstellation)}}};const exclusiveCore=exclusiveCorePerks[core?.id];if(exclusiveCore&&perkAvailable(exclusiveCore))options.push(exclusiveCore);if(core?.id==='elemental'){for(const key of ['elementalCube','elementalChain','elementalFrost','elementalNova','elementalBurn']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}}const rareSkillPerks={ember:{title:'EMBER: INFERNAL CONFLUX',glyph:'♨',color:'#ff9c65',desc:`RARE · Ring of Fire deals +22% damage and burn DPS +4 per rank; radius +8 (rank ${player.emberSkillRelic||0} → ${Math.min(3,(player.emberSkillRelic||0)+1)}).`,action:()=>{player.emberSkillRelic=Math.min(3,(player.emberSkillRelic||0)+1);build.push('Ember: Infernal Conflux '+player.emberSkillRelic)}},frost:{title:'FROST: ABSOLUTE AEGIS',glyph:'❄',color:'#8cecff',desc:`RARE · Cryo Shield gains +14% Max HP capacity and +0.7s duration per rank (rank ${player.frostSkillRelic||0} → ${Math.min(3,(player.frostSkillRelic||0)+1)}).`,action:()=>{player.frostSkillRelic=Math.min(3,(player.frostSkillRelic||0)+1);build.push('Frost: Absolute Aegis '+player.frostSkillRelic)}},nova:{title:'AETHER: BLACK SUN CATALYST',glyph:'◉',color:'#fff7cf',rarity:'rare',desc:`RARE · Black Sun lasts +0.35s per rank; singularity radius +8% and capped detonation damage +10% per rank (rank ${player.novaSkillRelic||0} → ${Math.min(3,(player.novaSkillRelic||0)+1)}).`,action:()=>{player.novaSkillRelic=Math.min(3,(player.novaSkillRelic||0)+1);player.aetherWellRadiusBonus=(player.aetherWellRadiusBonus||0)+.08;player.aetherCollapseMult=(player.aetherCollapseMult||1)*1.10;build.push('Aether: Black Sun Catalyst '+player.novaSkillRelic)}},remielle:{title:'AURALIS: DAYBREAK CHORUS',glyph:'✧',color:'#ff9ed8',desc:`RARE · Prism Flight strikes deal +22% damage and Daybreak Waltz lasts +0.7s per rank (rank ${player.remielleSkillRelic||0} → ${Math.min(3,(player.remielleSkillRelic||0)+1)}).`,action:()=>{player.remielleSkillRelic=Math.min(3,(player.remielleSkillRelic||0)+1);build.push('Auralis: Daybreak Chorus '+player.remielleSkillRelic)}}};const rareCoreSkill=rareSkillPerks[core?.id];if(rareCoreSkill&&perkAvailable(rareCoreSkill))options.push({...rareCoreSkill,rarity:'rare'});if(core?.id==='nature'){options.push({title:'NATURE: WORLDTREE PROTOCOL',glyph:'❧',color:'#70e58a',rarity:'rare',desc:`RARE · Verdant Overdrive lasts 3s longer and boosts drone healing and damage by 20%.`,action:()=>{player.natureWorldtreeProtocol=Math.min(3,(player.natureWorldtreeProtocol||0)+1);player.natureOverdriveBonus=(player.natureOverdriveBonus||0)+3;build.push('Nature: Worldtree Protocol '+player.natureWorldtreeProtocol)}},{title:'NATURE: EVERGREEN COVENANT',glyph:'✧',color:'#70e58a',rarity:'rare',desc:'RARE · Each living drone grants +10% damage and 6% damage reduction.',action:()=>{player.natureEvergreenCovenant=true;build.push('Nature: Evergreen Covenant')}});}if(core?.id==='remielle'){options.push({title:'PRISM FLIGHT: SWIFT CURRENT',glyph:'✧',rarity:'rare',color:'#ff9ed8',desc:'Prism Flight strikes 12% faster per rank.',action:()=>{player.phaseFlowCadence=Math.min(3,(player.phaseFlowCadence||0)+1);build.push('Prism Flight: Swift Current '+player.phaseFlowCadence)}},{title:'PRISM FLIGHT: LASTING RADIANCE',glyph:'✧',rarity:'rare',color:'#ffe3f4',desc:'Daybreak Waltz lasts 0.8 seconds longer per rank.',action:()=>{player.phaseFlowDuration=Math.min(3,(player.phaseFlowDuration||0)+1);build.push('Prism Flight: Lasting Radiance '+player.phaseFlowDuration)}},{title:'PRISM FLIGHT: PRISM ECHO',glyph:'✧',rarity:'rare',color:'#ffd8f0',desc:'Prism Flight attacks deal 18% more damage per rank.',action:()=>{player.phaseFlowPower=Math.min(3,(player.phaseFlowPower||0)+1);build.push('Prism Flight: Prism Echo '+player.phaseFlowPower)}},{title:'PRISM FLIGHT: MULTIPLICITY',glyph:'✧',color:'#ffb7e7',rarity:'rare',desc:`RARE · Each Prism Flight pulse launches one additional strike per rank (rank ${player.phaseFlowExtraStrikes||0} → ${Math.min(3,(player.phaseFlowExtraStrikes||0)+1)}), up to 4 strikes per pulse.`,action:()=>{player.phaseFlowExtraStrikes=Math.min(3,(player.phaseFlowExtraStrikes||0)+1);build.push('Prism Flight: Multiplicity '+player.phaseFlowExtraStrikes)}})}options.push(...createGeneralPerks().map(({id,cost,rank,maxRank,...perk})=>perk));if(player.sideCannons>=2){for(let i=options.length-1;i>=0;i--)if(options[i].title==='SIDE CANNONS')options.splice(i,1)}let picks=randomPerks(options,3);if(!picks.length){notify('ALL PERKS MAXED · CONTINUING');finishPortalRoom();return}showModal('PORTAL DESTINATION · REWARD','EVOLVE YOUR ORB','Choose one upgrade, then launch into the next room.',picks.map(o=>({title:o.title,glyph:o.glyph,color:o.color,desc:o.desc,rarity:o.rarity,action:()=>{o.action();build.push(o.title);updateUI();finishPortalRoom()}})))}



// AUDIO MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// Audio synthesis, sound effects, and procedural world music.

function getAudioContext(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}catch(e){return null}}

function ensureAudio(){return sfxEnabled?getAudioContext():null}

function musicTone(freq,when,duration,wave='square',volume=.045,detune=0){const ac=getAudioContext();if(!ac||!musicBus||!musicEnabled)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(freq,when);if(detune)o.detune.setValueAtTime(detune,when);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.012);g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(musicBus);o.start(when);o.stop(when+duration+.025)}catch(e){}}

function musicKick(when){const ac=getAudioContext();if(!ac||!musicBus||!musicEnabled)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(125,when);o.frequency.exponentialRampToValueAtTime(42,when+.11);g.gain.setValueAtTime(.08,when);g.gain.exponentialRampToValueAtTime(.0001,when+.13);o.connect(g);g.connect(musicBus);o.start(when);o.stop(when+.14)}catch(e){}}

function startMusic(){
 if(!musicEnabled)return;
 const ac=getAudioContext();if(!ac)return;
 if(!musicBus){musicBus=ac.createGain();musicBus.gain.value=musicVolume;musicBus.connect(ac.destination)}else musicBus.gain.setTargetAtTime(musicVolume,ac.currentTime,.04);
 const trackIndex=Math.max(0,Math.min(3,currentWorld<0?0:currentWorld));
 if(musicTimer&&musicTrackIndex===trackIndex)return;
 if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 musicTrackIndex=trackIndex;musicStep=0;
 // Four original, procedurally synthesized world themes. Each has its own tempo,
 // tonal palette, melody, bass movement, and percussion character.
 const tracks=[
  {name:'THE ABYSSAL FRONTIER',tempo:138,root:110,scale:[0,3,5,7,10,12,15,17],melody:[0,7,12,10,7,3,5,7,0,7,15,12,10,7,5,3],bass:[0,0,0,0,-5,-5,-5,-5,-3,-3,-3,-3,-7,-7,-7,-7],wave:'triangle',lead:'square',leadVol:.027,bassVol:.078,beat:4,drum:118},
  {name:'FROSTBOUND SILENCE',tempo:116,root:82.41,scale:[0,2,5,7,9,12,14,17],melody:[12,9,7,5,2,5,9,12,14,12,9,7,5,2,0,5],bass:[0,0,-3,-3,-5,-5,-3,-3,-7,-7,-5,-5,-3,-3,0,0],wave:'sine',lead:'triangle',leadVol:.031,bassVol:.065,beat:8,drum:92},
  {name:'NEON SUPERNOVA',tempo:156,root:98,scale:[0,2,4,7,9,12,14,16],melody:[0,4,7,12,9,7,4,2,0,7,12,16,14,12,9,4],bass:[0,0,0,7,-5,-5,-3,-3,-7,-7,-5,-5,-3,-3,0,0],wave:'sawtooth',lead:'square',leadVol:.022,bassVol:.07,beat:4,drum:145},
  {name:'THE VERDANT CIRCUIT',tempo:126,root:92.5,scale:[0,2,5,7,9,12,14,17],melody:[0,5,9,12,9,7,5,2,0,5,12,14,12,9,7,5],bass:[0,0,-5,-5,-3,-3,0,0,-7,-7,-5,-5,-3,-3,0,0],wave:'sine',lead:'triangle',leadVol:.03,bassVol:.073,beat:6,drum:108}
 ];
 const track=tracks[trackIndex],stepMs=60000/track.tempo/2;
 musicTimer=setInterval(()=>{
  if(!musicEnabled||!audioCtx||audioCtx.state!=='running')return;
  // If the player enters another world, switch to its soundtrack without restarting the app.
  const liveIndex=Math.max(0,Math.min(3,currentWorld<0?0:currentWorld));
  if(liveIndex!==musicTrackIndex){startMusic();return}
  const now=audioCtx.currentTime+.015,step=musicStep%16,semi=track.melody[step];
  musicTone(track.root*2*Math.pow(2/1,semi/12),now,stepMs/1000*.78,track.lead,track.leadVol);
  if(step%2===0){const b=track.bass[step];musicTone(track.root*Math.pow(2,b/12),now,stepMs/1000*1.45,track.wave,track.bassVol)}
  if(step%track.beat===0)musicKick(now);
  else if(step%4===2)musicTone(track.drum*9,now,.03,'square',trackIndex===2?.013:.008);
  if(step===7||step===15)musicTone(track.root*6,now,.05,'sine',.014,trackIndex===1?-8:5);
  musicStep=(musicStep+1)%16;
 },stepMs);
}

function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}if(musicBus&&audioCtx){musicBus.gain.setTargetAtTime(0,audioCtx.currentTime,.035)}}

function updateMusicVolume(){if(musicBus&&audioCtx&&musicEnabled)musicBus.gain.setTargetAtTime(musicVolume,audioCtx.currentTime,.04)}

// Keep browsing quiet and interruptible. Short previews and full casts use
// different envelopes on the same decoded samples, without per-cast decoding.
const activeCoreSounds = new Set();
function stopCoreSounds(){
 for(const {source,gain} of activeCoreSounds){
  const now=source.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0,now,.005);
  source.stop(now+.025);
 }
 activeCoreSounds.clear();
}

function playCoreSound(id, action){
 if(!sfxEnabled)return;
 const preview=action==='preview';
 const menu=preview||action==='deploy';
 const fallback=()=>{
  if(menu)return sfx('ui');
  sfx(id==='nova'&&action==='skill' ? 'aether_event_horizon' : 'ultimate');
 };
 const cue=coreCue(id);
 if(!cue||!coreMedia.sounds)return fallback();
 const ac=ensureAudio();
 if(!ac)return;
 try{
  if(menu)stopCoreSounds();
  const source=ac.createBufferSource(), gain=ac.createGain();
  const voice={source,gain};
  const now=ac.currentTime;
  const ultimate=action==='ultimate';
  const rate=preview ? 1.18 : ultimate ? .82 : 1;
  const duration=preview ? .54 : cue.duration;
  const end=now+duration/rate;
  const volume=preview ? .13 : ultimate ? .39 : .27;
  source.buffer=coreMedia.sounds;
  source.playbackRate.value=rate;
  gain.gain.setValueAtTime(volume,now);
  gain.gain.setValueAtTime(volume,end-(preview ? .12 : .04));
  gain.gain.linearRampToValueAtTime(0,end);
  source.connect(gain).connect(ac.destination);
  source.onended=()=>{
   activeCoreSounds.delete(voice);
   source.disconnect();
   gain.disconnect();
  };
  source.start(now,cue.offset,duration);
  activeCoreSounds.add(voice);
 }catch{
  fallback();
 }
}

function aetherLayer(ac,frequency,endFrequency,duration,wave,volume,delay=0){
 try{const now=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(frequency,now);o.frequency.exponentialRampToValueAtTime(Math.max(28,endFrequency),now+duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+duration+.02)}catch(e){}
}
function sfx(type){
 if(!sfxEnabled)return;
 const now=performance.now(),minGap=type==='shoot'?95:type==='hit'?35:type==='text'?28:type==='aether_beam'?115:type==='aether_black_sun_pulse'?720:type==='companion_ruin_fire'?420:type==='companion_ruin_hit'?110:type==='companion_solace_heal'?700:type==='companion_sanctuary'?2500:type==='companion_bastion_wave'?450:type==='companion_bastion_barrier'?2500:type==='companion_echo_pulse'?250:type==='companion_echo_burst'?650:0;
 if(minGap&&now-(sfxLast[type]||0)<minGap)return;sfxLast[type]=now;
 const ac=ensureAudio();if(!ac)return;
 // Companion effects use short, distinct layers with event-level throttling.
 if(type==='companion_ruin_fire'){aetherLayer(ac,760,310,.085,'sawtooth',.018);aetherLayer(ac,1450,680,.055,'triangle',.012,.012);return}
 if(type==='companion_ruin_hit'){aetherLayer(ac,330,95,.11,'sawtooth',.026);aetherLayer(ac,1050,420,.07,'triangle',.014,.012);return}
 if(type==='companion_execute'){aetherLayer(ac,620,42,.32,'sawtooth',.045);aetherLayer(ac,1180,180,.25,'triangle',.025,.025);aetherLayer(ac,90,34,.28,'sine',.045,.045);return}
 if(type==='companion_solace_heal'){aetherLayer(ac,660,990,.18,'sine',.024);aetherLayer(ac,990,1320,.2,'triangle',.014,.045);return}
 if(type==='companion_sanctuary'){aetherLayer(ac,220,660,.42,'sine',.04);aetherLayer(ac,440,880,.48,'triangle',.025,.06);aetherLayer(ac,1320,1760,.28,'sine',.012,.16);return}
 if(type==='companion_bastion_wave'){aetherLayer(ac,145,55,.2,'sine',.045);aetherLayer(ac,280,90,.16,'sawtooth',.02,.015);return}
 if(type==='companion_bastion_barrier'){aetherLayer(ac,180,420,.34,'sine',.035);aetherLayer(ac,520,1040,.3,'triangle',.022,.035);aetherLayer(ac,1250,760,.2,'sine',.012,.11);return}
 if(type==='companion_echo_pulse'){aetherLayer(ac,520,180,.18,'sine',.032);aetherLayer(ac,1040,520,.14,'triangle',.018,.025);return}
 if(type==='companion_echo_burst'){aetherLayer(ac,260,70,.42,'sine',.055);aetherLayer(ac,520,1040,.3,'triangle',.03,.035);aetherLayer(ac,1560,780,.24,'sine',.018,.09);return}
 // Aether gets layered, synthesized effects rather than one generic beep.
 if(type==='aether_beam'){aetherLayer(ac,980,260,.105,'sawtooth',.025);aetherLayer(ac,185,72,.09,'sine',.035,.012);aetherLayer(ac,1500,720,.045,'triangle',.012,.018);return}
 if(type==='aether_black_sun_start'){aetherLayer(ac,190,34,.9,'sine',.065);aetherLayer(ac,420,58,.72,'sawtooth',.025,.04);aetherLayer(ac,980,150,.62,'triangle',.018,.12);return}
 if(type==='aether_black_sun_pulse'){aetherLayer(ac,105,48,.42,'sine',.035);aetherLayer(ac,340,120,.34,'triangle',.016,.025);aetherLayer(ac,760,260,.22,'sawtooth',.009,.06);return}
 if(type==='aether_black_sun_collapse'){aetherLayer(ac,220,30,.78,'sine',.075);aetherLayer(ac,680,55,.56,'sawtooth',.035,.025);aetherLayer(ac,1250,180,.42,'triangle',.026,.055);aetherLayer(ac,90,38,.65,'square',.018,.08);return}
 if(type==='aether_event_horizon'){aetherLayer(ac,520,80,.42,'sine',.045);aetherLayer(ac,1150,240,.28,'triangle',.02,.035);return}
 const presets={shoot:[560,230,.055,'square',.035],shoot_ember:[260,105,.095,'sawtooth',.045],shoot_frost:[760,420,.085,'triangle',.04],shoot_nova:[920,130,.19,'sawtooth',.035],hit:[220,95,.075,'triangle',.045],kill:[390,690,.12,'sine',.055],xp:[720,1080,.09,'sine',.035],damage:[155,70,.16,'sawtooth',.055],ultimate:[120,520,.38,'sawtooth',.075],portal:[330,880,.22,'sine',.05],ui:[520,660,.045,'sine',.025],text:[840,520,.025,'square',.012],dash:[260,720,.1,'triangle',.04],level:[660,990,.16,'sine',.045]};
 const q=presets[type]||presets.ui;try{const osc=ac.createOscillator(),gain=ac.createGain();osc.type=q[3];osc.frequency.setValueAtTime(q[0],ac.currentTime);osc.frequency.exponentialRampToValueAtTime(Math.max(35,q[1]),ac.currentTime+q[2]);gain.gain.setValueAtTime(q[4],ac.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+q[2]);osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(ac.currentTime+q[2]+.01)}catch(e){}
}


// RENDERING MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// Canvas drawing and visual presentation helpers.

// Reusable particle batches. Reused between frames to avoid per-frame bucket allocations.
const particleDrawBuckets=new Map();
const particleGlyphs=[];
function drawParticleBatches(target,items){
 for(const bucket of particleDrawBuckets.values())bucket.length=0;
 particleGlyphs.length=0;
 for(let i=0;i<items.length;i++){
  const p=items[i],alpha=Math.max(0,Math.min(1,p.life/Math.max(.001,p.max)));
  if(alpha<=0)continue;
  if(p.glyph){particleGlyphs.push(p);continue;}
  const opacity=Math.max(1,Math.min(8,Math.round(alpha*8))),key=(p.color||'#ffffff')+'|'+opacity;
  let bucket=particleDrawBuckets.get(key);
  if(!bucket){bucket=[];particleDrawBuckets.set(key,bucket);}
  bucket.push(p);
 }
 for(const [key,bucket] of particleDrawBuckets){
  if(!bucket.length)continue;
  const split=key.lastIndexOf('|'),color=key.slice(0,split),opacity=Number(key.slice(split+1))/8;
  target.globalAlpha=opacity;target.fillStyle=color;target.beginPath();
  for(let i=0;i<bucket.length;i++){const p=bucket[i],size=Math.max(2,Math.round(p.size||2));target.rect(Math.round(p.x),Math.round(p.y),size,size);}
  target.fill();
 }
 target.globalAlpha=1;
 for(let i=0;i<particleGlyphs.length;i++){
  const p=particleGlyphs[i];target.save();
  target.globalAlpha=Math.max(0,p.life/Math.max(.001,p.max));
  target.font='bold '+(p.glyph==='+'?'20px':'17px')+' monospace';
  target.textAlign='center';target.textBaseline='middle';
  target.shadowColor=p.color||'#72ff9b';target.shadowBlur=p.glyph==='+'?13:10;
  target.fillStyle=p.color||'#72ff9b';target.fillText(p.glyph,p.x,p.y);target.restore();
 }
 target.globalAlpha=1;
}

// Reusable offscreen sprite cache. Static, expensive canvas primitives are
// rasterized once and then blitted during the frame loop.
const renderSpriteCache = new Map();
const enemyBodySpriteCache = new Map();
function getRenderSprite(key, width, height, drawSprite) {
 const cacheKey=key+'@'+width+'x'+height;
 let sprite=renderSpriteCache.get(cacheKey);
 if(sprite)return sprite;
 const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.ceil(width));
 canvas.height=Math.max(1,Math.ceil(height));
 const spriteCtx=canvas.getContext('2d');
 if(!spriteCtx)return null;
 drawSprite(spriteCtx,canvas.width,canvas.height);
 renderSpriteCache.set(cacheKey,canvas);
 return canvas;
}
// Hostile rounds keep the shooter's tint. The bright rim marks the hit radius
// and its dark outline stays legible over explosions of the same color.
let hostileRim;
const portalIcons={heal:'repair',exchange:'exchange',event:'unknown',shop:'shop',forge:'forge'};
const wellSprites=new Map();
function prewarmRenderAssets(){
 for(const w of [tutorialWorld,...worlds])wellSprites.set(w.id,buildWell(w.accent));
 hostileRim=getRenderSprite('hostile-round',12,12,g=>{
  // Single-pixel light and dark rings frame the underlying enemy tint.
  for(let y=0;y<12;y++)for(let x=0;x<12;x++){
   const d=Math.hypot(x-5.5,y-5.5);
   if(d>5.5||(d<3.1&&d>1.1))continue;
   g.fillStyle=d>4.25?'#190f24':'#fff7d2';
   g.fillRect(x,y,1,1);
  }
 });
 // The event-horizon center is static; only its surrounding accretion bands animate.
 for(const [key,color] of [['aether-horizon','#000000'],['aether-ult-horizon','#02010a']]){
  getRenderSprite(key,96,96,(spriteCtx,w,h)=>{
   const cx=w/2,cy=h/2,r=w*.43;
   const gradient=spriteCtx.createRadialGradient(cx-r*.18,cy-r*.2,1,cx,cy,r);
   gradient.addColorStop(0,color);
   gradient.addColorStop(.76,color);
   gradient.addColorStop(.9,key.includes('ult')?'#171329':'#100b12');
   gradient.addColorStop(1,'#000000');
   spriteCtx.fillStyle=gradient;
   spriteCtx.beginPath();spriteCtx.arc(cx,cy,r,0,Math.PI*2);spriteCtx.fill();
   spriteCtx.strokeStyle=key.includes('ult')?'rgba(255,247,207,.8)':'rgba(255,211,153,.8)';
   spriteCtx.lineWidth=1.2;spriteCtx.beginPath();spriteCtx.arc(cx,cy,r*.94,0,Math.PI*2);spriteCtx.stroke();
  });
 }
}

let lastStatusMarkup;
function renderStatusHud(){
 const host=hud.statusHud;
 const effects=[];if(core?.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)effects.unshift({icon:'◈',label:'Elemental Convergence',time:player.elementalEmpowerTimer,type:'buff',color:'#ff71cd',className:'elemental-convergence'});if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));const reduction=Math.round([15,20,25,30,35][rank-1]);effects.unshift({icon:'◉',label:'Eventide Aegis · '+reduction+'% DMG Reduction',value:reduction+'%',permanent:true,type:'buff',color:'#fff7cf',className:'eventide-aegis'});}if(core?.id==='remielle')effects.push({icon:'✧',label:'VOID BURST',value:String(player.voidflares||0)+'/'+String(player.maxVoidflares||3),permanent:true,type:'buff',color:'#ff9ed8'});if(player.inv>0)effects.push({icon:'✧',label:'Invulnerable',time:player.inv,type:'buff',color:'#b9f8ff'});if(core?.id==='ember'&&(player.skillActive||0)>0)effects.push({icon:'♨',label:'Ring of Fire',time:player.skillActive,type:'buff',color:'#ff4b2e'});if(core?.id==='frost'&&(player.frostEmpowerTimer||0)>0)effects.push({icon:'✧',label:'Crystal Ascendancy',time:player.frostEmpowerTimer,type:'buff',color:'#a8f4ff'});if(core?.id==='frost'&&(player.frostEmergencyTimer||0)>0)effects.push({icon:'⬡',label:'Emergency Ward',time:player.frostEmergencyTimer,type:'buff',color:'#dffbff'});if(core?.id==='remielle'&&(player.skillActive||0)>0){effects.push({icon:'✧',label:'Prism Flight',time:player.skillActive,type:'buff',color:'#ff9ed8'});if((player.skillShieldHp||0)>0)effects.push({icon:'⬡',label:'Dawn Shield '+Math.ceil(player.skillShieldHp),time:player.skillShield,type:'buff',color:'#ffb7e7'});}if((player.ultHaste||0)>0)effects.push({icon:'ϟ',label:'Overclock',time:player.ultHaste,type:'buff',color:'#c18aff'});const markup=effects.slice(0,6).map(e=>{const permanent=!!e.permanent,display=permanent?(e.value??e.label):(Number.isFinite(e.time)?e.time.toFixed(1)+'s':'');const detail=permanent?e.label:(e.label+': '+(Number.isFinite(e.time)?e.time.toFixed(1)+'s remaining':''));return '<div class="status-chip '+e.type+(e.className?' '+e.className:'')+'" title="Player · '+detail+'"><span class="status-icon" style="color:'+e.color+'">'+perkIcon(e.icon,e.label)+'</span><span class="status-time">'+display+'</span></div>';}).join('');
 if(markup!==lastStatusMarkup){
  host.innerHTML=markup;
  lastStatusMarkup=markup;
 }
 const display=effects.length?'grid':'none';
 if(host.style.display!==display)host.style.display=display;
}

function drawDashChargeDiamonds(){
 if(!player||!core||state!=='playing')return;
 const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
 const size=4.5,spacing=13,totalW=(cap-1)*spacing+size*2;
 let y=player.y+(player.r||7)+16;
 if(y+size>H-4)y=Math.max(size+4,player.y-(player.r||7)-17);
 const startX=player.x-totalW/2+(cap>1?0:0);
 const pulse=.5+.5*Math.sin(performance.now()*.009);
 for(let i=0;i<cap;i++){
  const x=startX+size+i*spacing,ready=i<charges;
  ctx.save();ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();
  ctx.lineWidth=1.15;ctx.strokeStyle=ready?'#d8f3ff':'#62728d';ctx.fillStyle=ready?'#9fe8ff':'rgba(8,15,29,.92)';
  ctx.shadowColor=ready?'#72dfff':'transparent';ctx.shadowBlur=ready?5+pulse*5:0;
  if(ready)ctx.fill();ctx.stroke();ctx.restore();
 }
}

function drawCinematicWorldBackdrop(wc){
 if(coreMedia.worlds&&wc.id>=0){
  const size=Math.floor(Math.min(W,H)*.59);
  const x=Math.floor(W*.79-size/2),y=Math.floor(H*.24-size/2);
  ctx.drawImage(coreMedia.worlds,(wc.id%2)*128,Math.floor(wc.id/2)*128,128,128,x,y,size,size);
  return;
 }
 const t=performance.now()*.001, unit=Math.min(W,H);
 ctx.save();
 // World landmarks are intentionally oversized, low-contrast silhouettes.
 // The gameplay grid and combat actors are rendered above this scenery.
 const haze=ctx.createRadialGradient(W*.78,H*.3,2,W*.78,H*.3,Math.max(W,H)*.6);
 haze.addColorStop(0,(wc.accent||'#72f6ff')+'14');haze.addColorStop(1,'#02040d00');
 ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
 if(wc.id===0){
  // ASHEN REACH: a huge ball of living fire, with turbulent surface currents and licking flames.
  const x=W*.79,y=H*.23,r=unit*.17;
  const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*2.05);
  halo.addColorStop(0,'#ff672c24');halo.addColorStop(.48,'#e94b2520');halo.addColorStop(1,'#ff4b1800');
  ctx.fillStyle=halo;ctx.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.2);
  // Flames rise and curl around the silhouette, rather than forming solar rays.
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<30;i++){
   const a=i*Math.PI*2/30,inner=r*(.91+.035*Math.sin(t*1.8+i)),length=r*(.16+.11*(.5+.5*Math.sin(t*1.45+i*2.17))),width=r*(i%3===0?.095:.06);
   ctx.save();ctx.rotate(a);ctx.globalAlpha=.2+.08*(.5+.5*Math.sin(t*1.6+i));ctx.fillStyle=i%3===0?'#ffcf68':'#ff6333';ctx.beginPath();ctx.moveTo(inner,-width*.55);ctx.quadraticCurveTo(inner+length*.35,-width*.5,inner+length*.72,-width*.12);ctx.quadraticCurveTo(inner+length*1.1,0,inner+length*.72,width*.12);ctx.quadraticCurveTo(inner+length*.25,width*.5,inner,width*.55);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.restore();
  const fireball=ctx.createRadialGradient(x-r*.32,y-r*.35,r*.025,x,y,r);
  fireball.addColorStop(0,'#ffe8a0');fireball.addColorStop(.2,'#ffb044');fireball.addColorStop(.48,'#ff702c');fireball.addColorStop(.73,'#d63825');fireball.addColorStop(.92,'#71202a');fireball.addColorStop(1,'#27101c');
  ctx.fillStyle=fireball;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  // Rolling plasma streams animate across the surface.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.985,0,Math.PI*2);ctx.clip();
  for(let i=0;i<24;i++){
   const yy=y-r+i*r*.085+Math.sin(t*1.25+i*.8)*r*.045;
   ctx.globalAlpha=.12+.09*(.5+.5*Math.sin(t*1.7+i));ctx.strokeStyle=i%3===0?'#ffd06a':'#9f2428';ctx.lineWidth=r*(i%4===0?.055:.025);
   ctx.beginPath();ctx.moveTo(x-r,yy);ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t+i)*r*.15,x+r*.25,yy+Math.cos(t*.9+i)*r*.12,x+r,yy+Math.sin(t*1.1+i)*r*.07);ctx.stroke();
  }
  ctx.restore();
  // Sparks drift upward around the fireball.
  for(let i=0;i<24;i++){const px=x+Math.sin(i*2.4+t*(.35+i%4*.08))*r*(1.05+(i%3)*.12),py=((i*47-t*(10+i%5*4))%(H+30)+H+30)%(H+30)-15;ctx.globalAlpha=.1+.1*(.5+.5*Math.sin(t*2+i));ctx.fillStyle=i%3?'#ff9b53':'#ffe4a0';ctx.fillRect(px,py,1+(i%2),1+(i%2));}
 }else if(wc.id===1){
  // CRYO ARCHIVE: a ringed ice giant, mostly shadowed to preserve combat readability.
  const x=W*.79,y=H*.24,r=unit*.155;
  const planet=ctx.createRadialGradient(x-r*.45,y-r*.42,r*.02,x,y,r);
  planet.addColorStop(0,'#9ddde9');planet.addColorStop(.3,'#397a9c');planet.addColorStop(.72,'#16334d');planet.addColorStop(1,'#07101f');
  ctx.save();ctx.translate(x,y);ctx.rotate(-.24+t*.035);
  ctx.globalAlpha=.3;ctx.strokeStyle='#a9f4ff';ctx.lineWidth=unit*.035;ctx.beginPath();ctx.ellipse(0,0,r*1.65,r*.42,0,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.18;ctx.strokeStyle='#d6fcff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r*1.78,r*.47,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  ctx.globalAlpha=1;ctx.fillStyle=planet;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();ctx.globalAlpha=.2;ctx.strokeStyle='#b4f8ff';ctx.lineWidth=2;
  for(let i=0;i<9;i++){const yy=y-r+i*r*.23+Math.sin(t*.7+i*.65)*3;ctx.beginPath();ctx.moveTo(x-r,yy);ctx.bezierCurveTo(x-r*.3,yy+8+Math.sin(t+i)*2,x+r*.3,yy-7,x+r,yy+4);ctx.stroke();}
  ctx.restore();
  ctx.globalAlpha=.22;ctx.strokeStyle='#a8eaff';ctx.lineWidth=1;
  for(let i=0;i<8;i++){const px=(i*127+t*3)%(W+20)-10,py=(i*79+Math.sin(t+i)*18)%H;ctx.beginPath();ctx.moveTo(px,py-5-i%3*2);ctx.lineTo(px+3,py);ctx.lineTo(px,py+5+i%3*2);ctx.lineTo(px-3,py);ctx.closePath();ctx.stroke();}
 }else if(wc.id===2){
  // VERDANT RUIN: a planet wrapped in living vines, with animated tendrils and glowing nodes.
  const x=W*.8,y=H*.24,r=unit*.17;
  const planet=ctx.createRadialGradient(x-r*.38,y-r*.4,r*.035,x,y,r);
  planet.addColorStop(0,'#356d50');planet.addColorStop(.4,'#183b2d');planet.addColorStop(.76,'#0b211c');planet.addColorStop(1,'#030b0d');
  ctx.fillStyle=planet;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  // Broad looping vines cross the planet's face and slowly crawl over its surface.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.99,0,Math.PI*2);ctx.clip();
  for(let i=0;i<11;i++){
   const yy=y-r+i*r*.19+Math.sin(t*.65+i*.9)*r*.055;
   ctx.globalAlpha=.16+.06*(.5+.5*Math.sin(t+i));ctx.strokeStyle=i%3===0?'#a0d878':'#3f8b55';ctx.lineWidth=i%3===0?3.5:2.3;
   ctx.beginPath();ctx.moveTo(x-r,yy);
   ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t*.7+i)*r*.2,x-r*.1,yy-Math.cos(t*.6+i)*r*.2,x+r*.15,yy+Math.sin(t*.8+i)*r*.13);
   ctx.bezierCurveTo(x+r*.45,yy+Math.cos(t*.65+i)*r*.2,x+r*.6,yy-Math.sin(t*.7+i)*r*.16,x+r,yy+Math.cos(t+i)*r*.1);ctx.stroke();
   if(i%2===0){const nx=x+Math.sin(t*.45+i)*r*.35,ny=yy+Math.cos(t*.5+i)*r*.12;ctx.globalAlpha=.22+.1*(.5+.5*Math.sin(t*2+i));ctx.fillStyle='#a8f58a';ctx.beginPath();ctx.arc(nx,ny,2.5+Math.sin(t*2+i)*.7,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
  // Tendrils grow in from the edges, swaying slowly; leaf pairs move with each vine.
  ctx.lineCap='round';
  for(let i=0;i<8;i++){
   const left=i%2===0, bx=left?W*.015:W*.985, by=H*(.22+(i%4)*.2), dir=left?1:-1;
   const sway=Math.sin(t*.65+i*1.3)*W*.018, reach=W*(.045+(i%3)*.012);
   ctx.globalAlpha=.19;ctx.strokeStyle='#3e8551';ctx.lineWidth=2.5+(i%2);
   ctx.beginPath();ctx.moveTo(bx,by+H*.16);ctx.bezierCurveTo(bx+dir*reach*.3+sway,by+H*.04,bx+dir*reach*.15-sway,by-H*.05,bx+dir*reach+sway,by-H*.14);ctx.stroke();
   for(let j=0;j<3;j++){const q=(j+1)/4,lx=bx+dir*reach*q+sway*q,ly=by+H*.16-H*.3*q+Math.sin(t*.65+i*1.3)*8*q;ctx.save();ctx.translate(lx,ly);ctx.rotate(dir*(.35+Math.sin(t*.8+i+j)*.16));ctx.beginPath();ctx.ellipse(dir*5,-2,3.2,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  // Spores pulse and drift around the living planet.
  for(let i=0;i<20;i++){const px=(i*97+t*(2+i%3)*2)%(W+16)-8,py=(i*59+Math.sin(t*.6+i)*12+H)%H;ctx.globalAlpha=.1+.12*(.5+.5*Math.sin(t*1.8+i));ctx.fillStyle='#9affbc';ctx.beginPath();ctx.arc(px,py,1+i%2,0,Math.PI*2);ctx.fill();}
 }else if(wc.id===3){
  // EVENT HORIZON: a huge distant black hole with a broken, slowly rotating accretion ring.
  const x=W*.78,y=H*.27,r=unit*.17;
  ctx.save();ctx.translate(x,y);ctx.rotate(-.32+t*.032);
  for(let i=0;i<5;i++){ctx.globalAlpha=.1+i*.025;ctx.strokeStyle=i%2?'#e68dff':'#8d77ff';ctx.lineWidth=2+i*.4;ctx.beginPath();ctx.ellipse(0,0,r*(1+i*.13),r*(.3+i*.035),0,i*.28,Math.PI*1.7+i*.22);ctx.stroke();}
  ctx.restore();
  const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*1.5);halo.addColorStop(0,'#090617');halo.addColorStop(.52,'#4b267a28');halo.addColorStop(1,'#4b267a00');ctx.fillStyle=halo;ctx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3);
  const hole=ctx.createRadialGradient(x-r*.15,y-r*.18,1,x,y,r*.78);hole.addColorStop(0,'#000');hole.addColorStop(.72,'#03030a');hole.addColorStop(.9,'#100b25');hole.addColorStop(1,'#080712');
  ctx.fillStyle=hole;ctx.beginPath();ctx.arc(x,y,r*.78,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#d6b0ff';ctx.globalAlpha=.18;ctx.lineWidth=1;
  for(let i=0;i<13;i++){const a=i*2.399+t*.045,rr=r*(.9+(i%4)*.18),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a+.4)*(8+i%3*5),py+Math.sin(a+.4)*(8+i%3*5));ctx.stroke();}
 }
 ctx.restore();
}
let hoveredWorldPreview=null,worldPreviewChangedAt=0;

// The accretion disk is drawn once at a fixed resolution. Only the orbiting
// lights and stars need animation. Keep this texture independent of viewport size.
function drawMenuSingularity(g,width,height){
 g.translate(width/2,height/2);
 g.rotate(-.29);
 const halo=g.createRadialGradient(0,0,130,0,0,550);
 halo.addColorStop(0,'#d4c3ff');
 halo.addColorStop(.12,'#9265ffba');
 halo.addColorStop(.38,'#5b42c74a');
 halo.addColorStop(1,'#13204700');
 g.fillStyle=halo;
 g.fillRect(-560,-560,1120,1120);
 const spectrum=g.createLinearGradient(-530,0,530,0);
 for(const [offset,color] of [[0,'#2744ae00'],[.24,'#4fcaff'],[.46,'#f5f0ff'],[.68,'#db91ff'],[.8,'#9359fc'],[1,'#454cce00']]){
  spectrum.addColorStop(offset,color);
 }
 g.strokeStyle=spectrum;
 function arc(x,y,r,h,start,end,weight,opacity){
  g.globalAlpha=opacity;
  g.lineWidth=weight;
  g.beginPath();
  g.ellipse(x,y,r,h,0,start,end);
  g.stroke();
 }
 function bands(start,end){
  g.globalCompositeOperation='lighter';
  for(let i=0;i<95;i++){
   const r=184+i*3.75;
   arc(0,0,r,r*.195,start,end,i%9===0?2.1:.8,(1-i/96)*(.13+.09*Math.cos(i*.7)));
  }
  for(let i=0;i<450;i++){
   const a=start+(end-start)*((i*.618)%1);
   const r=182+((i*113)%305);
   arc(0,0,r,r*.195,a,Math.min(end,a+.03+(i%31)*.008),.7+i%4*.32,.12+(i%13)*.021);
  }
  g.globalCompositeOperation='source-over';
  g.globalAlpha=1;
 }
 bands(Math.PI,Math.PI*2);
 const aperture=g.createRadialGradient(0,0,0,0,0,183);
 aperture.addColorStop(0,'#01020a');
 aperture.addColorStop(.75,'#030514');
 aperture.addColorStop(.92,'#151135');
 aperture.addColorStop(.975,'#8661ed');
 aperture.addColorStop(1,'#e6dcff');
 g.fillStyle=aperture;
 g.beginPath();g.arc(0,0,183,0,Math.PI*2);g.fill();
 g.shadowColor='#9e74ff';g.shadowBlur=12;
 arc(0,0,184,184,0,Math.PI*2,3,1);
 g.shadowBlur=0;
 for(let i=0;i<30;i++)arc(0,0,187+i*2,187+i,0,Math.PI*2,1,.2/(1+.18*i));
 bands(0,Math.PI);
 g.globalAlpha=1;
}

function drawMenuCinematicBackground(){
 const portrait=innerWidth<=1100&&innerHeight>=innerWidth;
 if(coreMedia.horizon){
  const w=portrait?Math.max(W,Math.min(H*.85,W*1.74)):Math.max(W,H*1.6);
  const h=Math.round(w*9/16);
  const x=Math.round(portrait?Math.max(W-w,W*.5-w*.72):(W-w)*.67);
  const y=portrait?0:Math.floor((H-h)*.45);
  ctx.fillStyle='#040522';
  ctx.fillRect(0,0,W,H);
  ctx.drawImage(coreMedia.horizon,x,y,Math.round(w),h);
  // A slow field of twinkling pixels, with rare four-point stars.
  const tick=reducedMotion.matches?0:Math.floor(performance.now()/90);
  for(let i=0;i<86;i++){
   const sx=(i*337+87)%W,sy=(i*i*61+41)%H;
   if(Math.hypot(sx-x-w*.72,sy-y-h*.42)<h*.2)continue;
   const p=(i*13+tick)%41;
   ctx.fillStyle=i%3?'#acbffe':'#fff8cb';
   if(p>32){
    ctx.fillRect(sx,sy,2,2);
    if(p===35||p===36){
     ctx.fillRect(sx-2,sy,6,2);
     ctx.fillRect(sx,sy-3,2,8);
    }
   }
  }
  return;
 }
 const t=performance.now()*.001;
 const x=portrait?W*.5:W*.72,y=portrait?H*.17:H*.49;
 const size=portrait?Math.min(W*1.25,H*.63):Math.min(W*.82,H*1.36);
 ctx.save();
 ctx.fillStyle='#030613';
 ctx.fillRect(0,0,W,H);
 for(let i=0;i<Math.max(100,Math.floor(W*H/3500));i++){
  const z=(i%3)+1,xx=((i*137.5+t*(2+z*3))%(W+30))-15,yy=(i*79.7+Math.sin(t*.25+i)*10)%H;
  ctx.globalAlpha=.2+.45*(.5+.5*Math.sin(t*1.3+i));
  ctx.fillStyle=i%7===0?'#b9a7ff':i%5===0?'#72f6ff':'#d8e5ff';
  ctx.fillRect(xx,yy,z*.58,z*.58);
 }
 ctx.globalAlpha=1;
 const disk=getRenderSprite('menu-singularity',1120,1120,drawMenuSingularity);
 if(disk)ctx.drawImage(disk,x-size/2,y-size/2,size,size);
 ctx.translate(x,y);ctx.rotate(-.29);
 for(let i=0;i<cores.length;i++){
  const angle=t*(.045+i*.002)+i*2.4,r=size*(.295+(i%3)*.051);
  const ox=Math.cos(angle)*r,oy=Math.sin(angle)*r*.72;
  const color=cores[i].color;
  ctx.globalAlpha=.35;ctx.strokeStyle=color;
  ctx.beginPath();ctx.ellipse(0,0,r,r*.72,0,angle-.23,angle);ctx.stroke();
  ctx.globalAlpha=.9;
  ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(ox,oy,Math.max(2,size*.0045),0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
 }
 ctx.restore();
}

function drawAetherSingularity(fx){
 const t=performance.now()*.001,isUlt=fx.type==='aetherUltWell'||!!fx.ultimate,isCollapse=fx.type==='aetherCollapse';
 const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=Math.max(0,fx.life/Math.max(.001,fx.max));
 const fieldRadius=(fx.radius||80)*(isCollapse?.25+progress*.9:1);
 const diskRadius=Math.min(isUlt?76:58,Math.max(22,fieldRadius*(isUlt?.34:fx.weaponEnhanced?.31:.29)));
 const horizonRadius=Math.max(7,diskRadius*(isUlt?.22:.19)),spin=t*(isUlt?-.9:-1.25);
 ctx.save();ctx.translate(fx.x,fx.y);
 // Keep the field readable without rebuilding gradients or dashed strokes every frame.
 ctx.globalAlpha=(isCollapse?fade*.2:.09)*(isUlt?1.2:1);
 ctx.strokeStyle=isUlt?'#fff7cf':'#ffb765';ctx.lineWidth=isUlt?1.2:.8;ctx.beginPath();ctx.arc(0,0,fieldRadius,0,Math.PI*2);ctx.stroke();
 if(isCollapse){
  const pulse=1-progress,expansion=fieldRadius*(.18+progress*1.18);
  ctx.globalAlpha=fade*.62;ctx.strokeStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=18;ctx.lineWidth=2.2+fade*2;
  ctx.beginPath();ctx.arc(0,0,expansion,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=fade*.42;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,expansion*.72,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=fade*.16;ctx.fillStyle='#fff0a6';ctx.beginPath();ctx.arc(0,0,Math.max(2,fieldRadius*(.12+pulse*.12)),0,Math.PI*2);ctx.fill();
  ctx.restore();return;
 }
 // Flat translucent layers replace per-frame radial gradients and shadow filters.
 ctx.globalAlpha=(isUlt?.16:.12)*fade;ctx.fillStyle=isUlt?'#fff0a6':'#ff8b36';ctx.beginPath();ctx.arc(0,0,diskRadius*1.1,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=.16*fade;ctx.fillStyle='#130c12';ctx.beginPath();ctx.ellipse(0,0,diskRadius,diskRadius*.27,Math.sin(t*.18)*.025,0,Math.PI*2);ctx.fill();
 ctx.rotate(-.12+Math.sin(t*.18)*.025);
 const bands=[
  {r:diskRadius,ry:.27,color:'rgba(255,157,76,0.42)',width:1.05,phase:spin},
  {r:diskRadius*.72,ry:.19,color:'rgba(255,190,120,0.48)',width:.9,phase:-spin*.72}
 ];
 for(const band of bands){
  ctx.save();ctx.rotate(band.phase*.08);ctx.globalAlpha=fade;ctx.strokeStyle=band.color;ctx.lineWidth=band.width;
  ctx.beginPath();ctx.ellipse(0,0,band.r,band.r*band.ry,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='rgba(255,210,151,0.72)';ctx.lineWidth=band.width+.2;ctx.beginPath();
  ctx.ellipse(0,0,band.r,band.r*band.ry,0,spin*.45,spin*.45+Math.PI*(.65+band.r/diskRadius*.18));ctx.stroke();ctx.restore();
 }
 // Fewer orbiting photon knots; no per-particle shadow blur.
 ctx.save();ctx.globalCompositeOperation='lighter';
 const knots=isUlt?5:3;
 for(let i=0;i<knots;i++){
  const a=spin*(.8+i*.055)+i*Math.PI*2/knots,rr=diskRadius*(.58+(i%3)*.09);
  ctx.globalAlpha=fade*(i%2?.45:.65);ctx.fillStyle=i%3===0?'#ffe0ae':'#ff9a52';
  ctx.beginPath();ctx.arc(Math.cos(a)*rr,Math.sin(a)*rr*.23,i%3===0?1.15:.8,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 const horizonSprite=getRenderSprite(isUlt?'aether-ult-horizon':'aether-horizon',96,96,()=>{});
 if(horizonSprite){
  ctx.globalAlpha=fade;
  ctx.drawImage(horizonSprite,-horizonRadius*1.28,-horizonRadius*1.28,horizonRadius*2.56,horizonRadius*2.56);
 }else{
  ctx.globalAlpha=.72*fade;ctx.strokeStyle='rgba(255,211,153,.8)';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,horizonRadius*1.14,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,horizonRadius,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}

function draw(){
 let orbSize=7;
 const overPortal=state==='portal'&&!!hoveredPortal;
 const cursor=arenaCursor(state,overPortal);
 if(c.style.cursor!==cursor)c.style.cursor=cursor;
 ctx.clearRect(0,0,W,H);
 if(state==='start'||(state==='worldselect'&&hoveredWorldPreview===null)){drawMenuCinematicBackground();return;}
 if(state==='worldloading'){const w=world();ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=.14;ctx.fillStyle=w.secondary;ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();ctx.globalAlpha=.22;drawCinematicWorldBackdrop(w);ctx.restore();for(const s of stars){ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));ctx.fillStyle=s.s===1?'#a9c4ee':w.accent;ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)}ctx.globalAlpha=1;return;}
 if(state==='worldselect'){
  // Tutorial hover intentionally reuses the main-menu scene; campaign previews never retain its singularity ring.
  if(hoveredWorldPreview===null||hoveredWorldPreview===-1){drawMenuCinematicBackground();return;}
  const savedWorld=currentWorld,previewWorld=hoveredWorldPreview;
  currentWorld=previewWorld;const preview=world();
  const fade=reducedMotion.matches?1:Math.min(1,Math.max(0,(performance.now()-worldPreviewChangedAt)/180));
  ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.12*fade;ctx.fillStyle=preview.secondary;ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.save();ctx.globalAlpha=.13*fade;drawCinematicWorldBackdrop(preview);ctx.restore();
  for(let star of stars){ctx.globalAlpha=fade*star.a*(.75+.25*Math.sin(performance.now()/800+star.p));ctx.fillStyle=star.s===1?'#a9c4ee':preview.accent;ctx.fillRect(Math.floor(star.x),Math.floor(star.y),star.s,star.s);}
  ctx.globalAlpha=1;ctx.strokeStyle=preview.secondary+'99';ctx.lineWidth=1;
  for(let gx=0;gx<W;gx+=40){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();}
  for(let gy=0;gy<H;gy+=40){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke();}
  ctx.save();ctx.globalAlpha=.48*fade;ctx.fillStyle='#030611';ctx.fillRect(0,0,W,H);ctx.restore();
  currentWorld=savedWorld;return;
 }
 ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);const wc=state==='cutscene'?(worlds[narrative.worldIndex]||world()):world();ctx.save();ctx.globalAlpha=.15;ctx.fillStyle=wc.secondary;ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();ctx.globalAlpha=.45;drawCinematicWorldBackdrop(wc);ctx.restore();for(let s of stars){ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));ctx.fillStyle=s.s===1?'#a9c4ee':wc.accent;ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)}ctx.globalAlpha=1;ctx.strokeStyle=wc.secondary+'52';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.save();ctx.globalAlpha=.48;ctx.fillStyle='#030611';ctx.fillRect(0,0,W,H);ctx.restore();
 // A transmission shows only its world backdrop, including replays outside a run.
 if(state==='cutscene')return;
// Keep the cast behind enemies, projectiles and the player's hitbox.
 if(player&&core&&(state==='playing'||state==='collapse')){
  drawAbilities(ctx,abilitySprites,core.id,player,combatVisuals,ultimateCinematic);
 }
if(portals.length){for(const p of portals){let pulse=Math.sin((p.pulse||0)*3)*3,appear=Math.min(1,(p.age||0)/.7),pop=1-Math.pow(1-appear,3),hovered=state==='portal'&&selectedPortal===p;ctx.save();ctx.globalAlpha=appear;ctx.translate(p.x,p.y);ctx.scale(.25+.75*pop,.25+.75*pop);ctx.rotate((p.pulse||0)*.25);ctx.strokeStyle=p.color;ctx.lineWidth=p.selected?4:3;ctx.shadowColor=p.color;ctx.shadowBlur=p.selected?24:hovered?12:0;ctx.globalAlpha=appear*(p.selected?.9:.55+.2*Math.sin((p.pulse||0)*3));ctx.beginPath();ctx.ellipse(0,0,p.r+8+pulse,p.r*.72+4+pulse*.4,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=appear;ctx.fillStyle='#10152b';ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,p.r-3,0,Math.PI*2);ctx.stroke();ctx.rotate(-(p.pulse||0)*.25);
 ctx.shadowBlur=0;
 if(hovered){
  ctx.strokeStyle='#fff';ctx.lineWidth=2;
  ctx.strokeRect(-p.r-6,-p.r-6,p.r*2+12,p.r*2+12);
 }
 if(!drawIcon(ctx,portalIcons[p.type],0,0,p.r*1.38)){
  ctx.fillStyle=p.color;ctx.font='bold 20px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.glyph,0,0);
 }
 ctx.restore();ctx.save();ctx.globalAlpha=appear;ctx.fillStyle=p.color;ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(p.label,p.x,p.y+p.r+24);ctx.fillStyle='#aab8d4';ctx.font='10px monospace';ctx.fillText(p.desc,p.x,p.y+p.r+39);ctx.restore()}ctx.fillStyle='#e9f3ff';ctx.font='12px monospace';ctx.textAlign='center';/* Destination instructions are already shown in the HUD notification. */}if(blackHole&&!blackHole.inactive){let b=blackHole;ctx.save();const gravPulse=.5+.5*Math.sin(performance.now()*.004);ctx.strokeStyle=b.isFinalBoss?'#ff5da8':b.elite?'#ff72bd':'#a77aff';ctx.globalAlpha=.12+gravPulse*.12;ctx.lineWidth=1.5;ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(b.x,b.y,(b.dangerRadius||(b.elite?190:172))+gravPulse*5,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;ctx.translate(b.x,b.y);
const well=wellSprites.get(wc.id);
const boss=b.isFinalBoss&&wc.id>=0&&coreMedia.bosses?.[4+wc.id];
if(boss){
 const size=Math.round(b.r*3.1);
 drawFrame(ctx,boss,frameNumber(combatVisuals.time,9,reducedMotion.matches),-size/2,-size/2,size);
 // The tips of the wings extend past the damage zone.
 ctx.strokeStyle='#ff91b9';
 ctx.lineWidth=1.5;
 ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.stroke();
 ctx.setLineDash([]);
}else if(well&&!b.isFinalBoss){
 const size=(b.r+1)*64/14;
 drawFrame(ctx,well,frameNumber(combatVisuals.time,10,reducedMotion.matches),-size/2,-size/2,size);
}else{
 ctx.rotate(b.spin*.3);
 for(let i=0;i<3;i++){ctx.strokeStyle=i===0?wc.accent:i===1?wc.secondary:'#40266f';ctx.lineWidth=2+i;ctx.beginPath();ctx.ellipse(0,0,b.r+10+i*8,b.r*.55+4+i*3,.35,0,Math.PI*2);ctx.stroke()}
if(b.isFinalBoss){const rr=b.r,phase=b.bossPhase||1,p=.5+.5*Math.sin(performance.now()*.004);
 ctx.shadowBlur=22;ctx.shadowColor=wc.accent;ctx.fillStyle=wc.secondary;ctx.strokeStyle=wc.accent;ctx.lineWidth=3;
 if(currentWorld===0){ // ASHEN TYRANT: vast draconic wings and horns surrounding the singularity
  ctx.beginPath();ctx.moveTo(-rr*.45,-rr*.15);ctx.lineTo(-rr*1.95,-rr*1.3*(1+p*.08));ctx.lineTo(-rr*1.55,-rr*.28);ctx.lineTo(-rr*1.85,rr*.65);ctx.lineTo(-rr*.72,rr*.42);ctx.lineTo(-rr*.35,rr*.72);ctx.lineTo(0,rr*.48);ctx.lineTo(rr*.35,rr*.72);ctx.lineTo(rr*.72,rr*.42);ctx.lineTo(rr*1.85,rr*.65);ctx.lineTo(rr*1.55,-rr*.28);ctx.lineTo(rr*1.95,-rr*1.3*(1+p*.08));ctx.lineTo(rr*.45,-rr*.15);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff5a36';ctx.beginPath();ctx.moveTo(-rr*.42,-rr*.35);ctx.lineTo(-rr*.62,-rr*1.18);ctx.lineTo(-rr*.12,-rr*.75);ctx.lineTo(0,-rr*1.42);ctx.lineTo(rr*.12,-rr*.75);ctx.lineTo(rr*.62,-rr*1.18);ctx.lineTo(rr*.42,-rr*.35);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffe18b';ctx.lineWidth=rr*.09;ctx.beginPath();ctx.moveTo(-rr*.55,rr*.45);ctx.lineTo(-rr*.9,rr*1.05);ctx.lineTo(-rr*.3,rr*.78);ctx.moveTo(rr*.55,rr*.45);ctx.lineTo(rr*.9,rr*1.05);ctx.lineTo(rr*.3,rr*.78);ctx.stroke();
 }else if(currentWorld===1){ // GLACIAL LEVIATHAN: crystal fins and a crown of ice blades
  ctx.beginPath();ctx.moveTo(-rr*.35,-rr*.2);ctx.lineTo(-rr*1.7,-rr*1.25);ctx.lineTo(-rr*1.35,-rr*.25);ctx.lineTo(-rr*1.8,rr*.25);ctx.lineTo(-rr*.6,rr*.55);ctx.lineTo(-rr*.28,rr*.9);ctx.lineTo(0,rr*.55);ctx.lineTo(rr*.28,rr*.9);ctx.lineTo(rr*.6,rr*.55);ctx.lineTo(rr*1.8,rr*.25);ctx.lineTo(rr*1.35,-rr*.25);ctx.lineTo(rr*1.7,-rr*1.25);ctx.lineTo(rr*.35,-rr*.2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#eaffff';for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(k*rr*.25,-rr*.55);ctx.lineTo(k*rr*.25-rr*.14,-rr*1.25-Math.abs(k)*rr*.05);ctx.lineTo(k*rr*.25+rr*.14,-rr*.55);ctx.closePath();ctx.fill();}
 }else if(currentWorld===2){ // WORLDROOT COLOSSUS: branching antlers, vines and leaf-blades
  ctx.beginPath();ctx.moveTo(-rr*.4,-rr*.25);ctx.lineTo(-rr*1.75,-rr*1.1);ctx.lineTo(-rr*1.35,-rr*.25);ctx.lineTo(-rr*1.55,rr*.55);ctx.lineTo(-rr*.62,rr*.35);ctx.lineTo(-rr*.3,rr*.85);ctx.lineTo(0,rr*.5);ctx.lineTo(rr*.3,rr*.85);ctx.lineTo(rr*.62,rr*.35);ctx.lineTo(rr*1.55,rr*.55);ctx.lineTo(rr*1.35,-rr*.25);ctx.lineTo(rr*1.75,-rr*1.1);ctx.lineTo(rr*.4,-rr*.25);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#baff9f';ctx.lineWidth=rr*.055;ctx.beginPath();ctx.moveTo(-rr*.38,-rr*.2);ctx.lineTo(-rr*.8,-rr*1.25);ctx.lineTo(-rr*.78,-rr*.82);ctx.moveTo(-rr*.8,-rr*1.25);ctx.lineTo(-rr*1.12,-rr*1.1);ctx.moveTo(rr*.38,-rr*.2);ctx.lineTo(rr*.8,-rr*1.25);ctx.lineTo(rr*.78,-rr*.82);ctx.moveTo(rr*.8,-rr*1.25);ctx.lineTo(rr*1.12,-rr*1.1);ctx.stroke();
 }else{ // EVENT EATER: fractured wings, orbiting shards and void tendrils
  for(let k=0;k<4;k++){const a=k*Math.PI/2+performance.now()*.00025;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(-rr*.3,-rr*.2);ctx.lineTo(-rr*.9,-rr*1.55);ctx.lineTo(-rr*.48,-rr*1.25);ctx.lineTo(0,-rr*1.75);ctx.lineTo(rr*.22,-rr*.6);ctx.lineTo(rr*.55,-rr*.2);ctx.lineTo(rr*.3,rr*.42);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 }
 ctx.shadowBlur=0;
}
ctx.rotate(-b.spin*.7);ctx.fillStyle=b.isFinalBoss?'#180515':'#020208';ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.fill();if(b.isFinalBoss){ctx.strokeStyle='#ff5da8';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,b.r*.68,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffb6df';ctx.beginPath();ctx.arc(0,0,b.r*.22,0,Math.PI*2);ctx.fill();}ctx.strokeStyle=wc.accent;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r+2,0,Math.PI*2);ctx.stroke();
}
if((b.shieldHp||0)>0){const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(b.shieldPulse||0));ctx.globalAlpha=.72+shieldPulse*.25;ctx.strokeStyle=b.isFinalBoss?'#ff79c6':'#a8f6ff';ctx.fillStyle=b.isFinalBoss?'rgba(255,121,198,.08)':'rgba(168,246,255,.08)';ctx.lineWidth=3;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18+shieldPulse*12;ctx.beginPath();ctx.arc(0,0,b.r+12+shieldPulse*3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([4,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,b.r+19+shieldPulse*3,performance.now()*.001,performance.now()*.001+Math.PI*1.65);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;ctx.shadowBlur=8;ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r+27,-Math.PI/2,Math.PI*1.5);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,b.r+27,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,b.shieldHp/Math.max(1,b.shieldMax||1))));ctx.stroke();}ctx.restore();drawElementalEffectIcons(b);let bw=b.isFinalBoss?150:b.elite?110:90;ctx.fillStyle='#25213c';ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw,5);ctx.fillStyle=wc.accent;ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw*Math.max(0,b.hp/b.maxHp),5);if((b.aetherRendStacks||0)>0){ctx.save();ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=8;ctx.fillText(`◉ REND ${b.aetherRendStacks}/10`,b.x,b.y-b.r-53);ctx.restore();}if(b.isFinalBoss&&(b.bossPhase||1)===2){const breakW=bw,breakY=b.y-b.r-19,breakRatio=Math.max(0,Math.min(1,(b.breakHp??b.breakMaxHp)/Math.max(1,b.breakMaxHp)));ctx.fillStyle='#262b39';ctx.fillRect(b.x-breakW/2,breakY,breakW,5);ctx.fillStyle='#ffffff';ctx.fillRect(b.x-breakW/2,breakY,breakW*breakRatio,5);if((b.breakStun||0)>0){ctx.save();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r+26+Math.sin(performance.now()*.02)*3,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffffff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('CORE BROKEN · '+b.breakStun.toFixed(1)+'s',b.x,b.y-b.r-47);ctx.restore();}}ctx.fillStyle='#b9a8d9';ctx.font='11px Relay,monospace';ctx.textAlign='center';ctx.fillText(b.isFinalBoss?'FINAL BOSS · '+world().boss:b.elite?world().name+' ELITE WELL':world().name+' WELL',b.x,b.y-b.r-34);ctx.fillStyle=b.elite?'#ff9acb':'#c7adff';ctx.font='10px Relay,monospace';ctx.fillText(b.isFinalBoss?'FINAL ENCOUNTER · DEFEAT TO ADVANCE':'EXPANDING · '+Math.round(b.dangerRadius||172)+' DANGER',b.x,b.y-b.r-48)}
if(state==='playing'&&['defense','escort'].includes(roomType)&&defenseShip){const sh=defenseShip;ctx.save();ctx.translate(sh.x,sh.y);ctx.shadowColor='#72f6ff';ctx.shadowBlur=14;ctx.fillStyle='#162d45';ctx.strokeStyle='#8cecff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(27,0);ctx.lineTo(14,18);ctx.lineTo(-14,18);ctx.lineTo(-27,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#d9fbff';ctx.fillRect(-7,-5,14,12);ctx.restore();ctx.fillStyle='#22283d';ctx.fillRect(sh.x-32,sh.y-36,64,5);ctx.fillStyle=sh.hp/sh.maxHp>.5?'#72f6ff':'#ff709d';ctx.fillRect(sh.x-32,sh.y-36,64*Math.max(0,sh.hp/sh.maxHp),5);ctx.fillStyle='#d8f8ff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText(roomType==='escort'?'EVACUATION SHIP':'DEFENSE SHIP',sh.x,sh.y-43);if(roomType==='escort'&&escortRoute){const next=escortRoute.points[escortRoute.index];if(next){ctx.save();ctx.strokeStyle='#83ffc5';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(sh.x,sh.y);ctx.lineTo(next.x,next.y);ctx.stroke();ctx.restore();ctx.fillStyle='#83ffc5';ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillText(`WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length}`,W/2,40);}}}if(state==='playing'&&roomType==='multiObjective'){for(const node of objectiveNodes){ctx.save();ctx.translate(node.x,node.y);ctx.strokeStyle=node.captured?'#83ffc5':node.color;ctx.fillStyle=node.captured?'#83ffc533':node.color+'22';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,node.r+5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,node.r, -Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,node.progress/9));ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle=node.captured?'#83ffc5':'#e9f3ff';ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(node.captured?'✓':node.label,0,0);ctx.restore();}}if(state==='playing'&&roomType==='lockdown'&&keyMaze){ctx.save();ctx.fillStyle='rgba(7,12,30,.96)';ctx.strokeStyle='#6578a8';ctx.lineWidth=1.5;ctx.shadowColor='#7d91cb';ctx.shadowBlur=7;for(const wall of keyMaze.walls){ctx.fillRect(wall.x,wall.y,wall.w,wall.h);ctx.strokeRect(wall.x+.75,wall.y+.75,wall.w-1.5,wall.h-1.5);ctx.strokeStyle='rgba(172,194,255,.22)';ctx.beginPath();ctx.moveTo(wall.x+4,wall.y+4);ctx.lineTo(wall.x+wall.w-4,wall.y+wall.h-4);ctx.moveTo(wall.x+wall.w-4,wall.y+4);ctx.lineTo(wall.x+4,wall.y+wall.h-4);ctx.stroke();ctx.strokeStyle='#6578a8';}ctx.restore();ctx.fillStyle='#ffe38a';ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillText('KEY MAZE · FIND ALL 3 ACCESS KEYS',W/2,24);for(const key of keyNodes){if(key.collected)continue;const pulse=.5+.5*Math.sin(performance.now()*.006+key.index);ctx.save();ctx.translate(key.x,key.y);ctx.rotate(performance.now()*.001*(key.index%2?1:-1));ctx.shadowColor='#ffe38a';ctx.shadowBlur=9+pulse*7;ctx.fillStyle='#ffe38a';ctx.strokeStyle='#fff2bd';ctx.beginPath();ctx.moveTo(0,-key.r);ctx.lineTo(key.r*.65,0);ctx.lineTo(0,key.r);ctx.lineTo(-key.r*.65,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}if(state==='playing'&&roomType==='challenge'&&challengeModifier){ctx.fillStyle='#ff9b79';ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillText(`HIGH-RISK CONTRACT · ${challengeModifier.name} · +${challengeModifier.bonusShards} SHARDS`,W/2,H-40);}if(state==='playing'&&roomType==='cargo'&&cargoRoute){const drawDock=(pt,label,color)=>{const pulse=.5+.5*Math.sin(performance.now()*.006+(label.startsWith('B')?Math.PI:0));ctx.save();ctx.translate(pt.x,pt.y);ctx.globalAlpha=.68+.32*pulse;ctx.shadowColor=color;ctx.shadowBlur=8+14*pulse;ctx.scale(1+.09*pulse,1+.09*pulse);ctx.strokeStyle=color;ctx.fillStyle=color+'22';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-18,-10);ctx.lineTo(18,-10);ctx.lineTo(13,12);ctx.lineTo(-13,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.fillRect(-7,-6,14,12);ctx.restore();ctx.save();ctx.globalAlpha=.72+.28*pulse;ctx.shadowColor=color;ctx.shadowBlur=6+10*pulse;ctx.fillStyle=color;ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText(label,pt.x,pt.y-23);ctx.restore()};drawDock(cargoRoute.from,`${cargoRoute.fromLabel} · ${cargoRoute.picked?'LOADED':'PICKUP'}`,cargoRoute.picked?'#83ffc5':'#ffe38a');drawDock(cargoRoute.to,`${cargoRoute.toLabel} · DELIVERY`,cargoRoute.picked?'#72f6ff':'#71819e');ctx.fillStyle='#d9f9ff';ctx.font='bold 10px monospace';ctx.textAlign='center';if(cargoRoute.picked){ctx.save();ctx.strokeStyle='#83ffc5';ctx.setLineDash([5,6]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(cargoRoute.to.x,cargoRoute.to.y);ctx.stroke();ctx.restore()}}

function drawEnemyCreatureBody(e,target,spriteMode=false){
 const ctx=target;
 const color=e.slow>0?'#8cecff':(e.color||'#93a8ff'),role=e.role||'chaser',worldIndex=Math.max(0,currentWorld),now=performance.now()*.001;
 const dark=['#5c1c2b','#174565','#174b36','#28123f'][worldIndex]||'#17152b';
 const light=['#ffd08a','#d4fbff','#d5ff9d','#ffd2ff'][worldIndex]||'#dce7ff';
 const px=Math.max(2,Math.round(e.r/4)),r=e.r;
 ctx.save();ctx.translate(spriteMode?target.canvas.width/2:Math.round(e.x),spriteMode?target.canvas.height/2:Math.round(e.y));ctx.rotate((role==='runner'||role==='hunter'?Math.sin(now*4+(e.x||0))*.08:0));
 ctx.shadowColor=color;ctx.shadowBlur=e.isMiniBoss?12:5;ctx.fillStyle=color;ctx.strokeStyle=light;ctx.lineWidth=Math.max(1,px*.55);ctx.lineJoin='miter';
 const poly=pts=>{ctx.beginPath();ctx.moveTo(pts[0][0]*r,pts[0][1]*r);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]*r,pts[i][1]*r);ctx.closePath();ctx.fill();ctx.stroke();};
 const spike=(x1,y1,x2,y2,x3,y3)=>poly([[x1,y1],[x2,y2],[x3,y3]]);
 if(e.isMiniBoss){
   const pulse=.5+.5*Math.sin(now*3.2),wing=1+pulse*.12;
   ctx.shadowBlur=22;ctx.shadowColor=color;
   if(worldIndex===0){ // Cinder Juggernaut: unmistakable fire-dragon silhouette
     poly([[-.42,-.48],[-1.25,-1.15],[-1.05,-.35],[-1.42,.18],[-.72,.04],[-.45,.58],[0,.82],[.45,.58],[.72,.04],[1.42,.18],[1.05,-.35],[1.25,-1.15],[.42,-.48],[.18,-.9],[-.18,-.9]]);
     poly([[-.34,-.5],[-.48,-1.28],[-.12,-.95],[0,-1.48],[.22,-.98],[.52,-1.2],[.36,-.48],[.55,-.05],[.22,.35],[-.22,.35],[-.55,-.05]]);
     ctx.fillStyle='#ffdf87';ctx.beginPath();ctx.moveTo(-r*.12,-r*.48);ctx.lineTo(0,-r*.08);ctx.lineTo(r*.12,-r*.48);ctx.closePath();ctx.fill();
     ctx.fillStyle='#fff3bc';ctx.fillRect(-r*.34,-r*.22,r*.16,r*.11);ctx.fillRect(r*.18,-r*.22,r*.16,r*.11);
     ctx.strokeStyle='#ffdb72';ctx.lineWidth=px*1.3;ctx.beginPath();ctx.moveTo(-r*.25,r*.45);ctx.lineTo(-r*.7,r*.95);ctx.lineTo(-r*.22,r*.72);ctx.moveTo(r*.25,r*.45);ctx.lineTo(r*.7,r*.95);ctx.lineTo(r*.22,r*.72);ctx.stroke();
   }else if(worldIndex===1){ // Cryo Warden: armoured ice leviathan with crystal crown
     poly([[-.28,-.45],[-.7,-1.28],[-.16,-.88],[0,-1.52],[.2,-.88],[.7,-1.28],[.3,-.42],[.95,-.1],[.65,.7],[.22,.95],[0,.6],[-.22,.95],[-.65,.7],[-.95,-.1]]);
     for(let k=-1;k<=1;k++){ctx.fillStyle=k===0?'#f2ffff':'#a5f4ff';poly([[k*.34,-.45],[k*.62,-.98],[k*.48,-.22]]);}
     ctx.strokeStyle='#efffff';ctx.lineWidth=px;ctx.beginPath();ctx.moveTo(-r*.75,0);ctx.lineTo(-r*1.35,-r*.25);ctx.lineTo(-r*.95,r*.48);ctx.moveTo(r*.75,0);ctx.lineTo(r*1.35,-r*.25);ctx.lineTo(r*.95,r*.48);ctx.stroke();
     ctx.fillStyle='#eaffff';ctx.fillRect(-r*.3,-r*.12,r*.18,r*.13);ctx.fillRect(r*.12,-r*.12,r*.18,r*.13);
   }else if(worldIndex===2){ // Verdant Executioner: antlered thorn titan
     poly([[-.48,-.4],[-1.05,-1.2],[-.88,-.52],[-1.35,-.72],[-.92,-.12],[-1.1,.55],[-.5,.35],[-.2,.88],[0,.55],[.2,.88],[.5,.35],[1.1,.55],[.92,-.12],[1.35,-.72],[.88,-.52],[1.05,-1.2],[.48,-.4]]);
     ctx.strokeStyle='#baff9f';ctx.lineWidth=px*1.5;ctx.beginPath();ctx.moveTo(-r*.3,-r*.5);ctx.lineTo(-r*.7,-r*1.2);ctx.lineTo(-r*.72,-r*.85);ctx.moveTo(r*.3,-r*.5);ctx.lineTo(r*.7,-r*1.2);ctx.lineTo(r*.72,-r*.85);ctx.moveTo(-r*.5,r*.18);ctx.quadraticCurveTo(-r*1.35,r*.35,-r*1.12,r*.92);ctx.moveTo(r*.5,r*.18);ctx.quadraticCurveTo(r*1.35,r*.35,r*1.12,r*.92);ctx.stroke();
     ctx.fillStyle='#d5ff9d';ctx.beginPath();ctx.ellipse(0,0,r*.24,r*.38,0,0,Math.PI*2);ctx.fill();
     ctx.fillStyle='#efffd0';ctx.fillRect(-r*.3,-r*.2,r*.16,r*.1);ctx.fillRect(r*.14,-r*.2,r*.16,r*.1);
   }else{ // Rift Colossus: fractured eldritch crown and floating void shards
     for(let k=0;k<4;k++){const a=k*Math.PI/2+now*.18;ctx.save();ctx.rotate(a);poly([[-.32,-.42],[-.82,-1.25],[-.48,-1.08],[-.12,-1.48],[.1,-.72],[.5,-.35],[.42,.38],[0,.62],[-.42,.38]]);ctx.restore();}
     ctx.strokeStyle='#ff9bdd';ctx.lineWidth=px;for(let k=0;k<4;k++){const a=k*Math.PI/2-now*.3;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);ctx.lineTo(Math.cos(a)*r*1.42,Math.sin(a)*r*1.42);ctx.lineTo(Math.cos(a+.3)*r*1.15,Math.sin(a+.3)*r*1.15);ctx.stroke();}
     ctx.fillStyle='#fff0ff';ctx.beginPath();ctx.moveTo(0,-r*.42);ctx.lineTo(r*.2,0);ctx.lineTo(0,r*.4);ctx.lineTo(-r*.2,0);ctx.closePath();ctx.fill();
   }
   // Animated appendages make minibosses read as living, dangerous creatures rather than a core with a label.
   ctx.save();ctx.shadowBlur=14;ctx.shadowColor=color;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';
   const tendrils=worldIndex===0?4:worldIndex===1?3:worldIndex===2?5:6;
   for(let t=0;t<tendrils;t++){
     const side=t%2===0?-1:1,slot=Math.floor(t/2),baseX=side*r*(.42+slot*.12),baseY=r*(.05+slot*.22);
     const sway=Math.sin(now*3.5+t*1.7)*r*.28,reach=r*(.62+(slot%3)*.18);
     ctx.lineWidth=Math.max(1.5,px*(worldIndex===3?1.05:.8));
     ctx.beginPath();ctx.moveTo(baseX,baseY);
     ctx.bezierCurveTo(baseX+side*reach*.4,baseY+sway,baseX+side*reach*.65,baseY-sway-reach*.25,baseX+side*(reach+sway*.35),baseY+side*Math.cos(now*2+t)*r*.45);
     ctx.stroke();
     const tipX=baseX+side*(reach+sway*.35),tipY=baseY+side*Math.cos(now*2+t)*r*.45;
     ctx.fillStyle=worldIndex===0?'#ffe18b':worldIndex===1?'#eaffff':worldIndex===2?'#caff9d':'#ffb5f1';
     ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.lineTo(tipX-side*px*1.8,tipY-px*2);ctx.lineTo(tipX-side*px*.5,tipY+px*2.2);ctx.closePath();ctx.fill();
   }
   // World-specific face/core glow, plus a pulsing outer threat ring.
   ctx.globalAlpha=.72+.2*Math.sin(now*4);ctx.lineWidth=px;
   ctx.strokeStyle=worldIndex===0?'#ff9b58':worldIndex===1?'#a5f4ff':worldIndex===2?'#aaff7b':'#f28cff';
   ctx.beginPath();ctx.arc(0,0,r*(1.18+.05*Math.sin(now*3)),0,Math.PI*2);ctx.stroke();ctx.restore();
   // Shared boss markings, glowing eyes and a clear elite silhouette.
   ctx.shadowBlur=0;ctx.strokeStyle=light;ctx.lineWidth=px*1.2;ctx.beginPath();ctx.arc(0,0,r*.56,0,Math.PI*2);ctx.stroke();
 }else if(role==='tank'){
   poly([[-.72,-.48],[-.42,-.92],[.42,-.92],[.72,-.48],[.86,.35],[.4,.85],[-.4,.85],[-.86,.35]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.48,-r*.25,r*.96,r*.5);ctx.fillStyle=light;
   ctx.fillRect(-r*.32,-r*.12,r*.18,r*.12);ctx.fillRect(r*.14,-r*.12,r*.18,r*.12);
   ctx.strokeStyle=dark;ctx.lineWidth=px;ctx.strokeRect(-r*.62,-r*.58,r*1.24,r*1.16);
   for(let k=-1;k<=1;k++)spike(k*.38,-.72,k*.38,-1.18,k*.18,-.76);
 }else if(role==='shooter'){
   poly([[-.15,-1],[.72,-.48],[.72,.48],[-.15,1],[-.7,.45],[-.7,-.45]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,r*.48,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(-r*.12,-r*.18,r*.58,r*.36);ctx.fillStyle=dark;ctx.fillRect(r*.1,-r*.08,r*.42,r*.16);
   for(let k=0;k<3;k++){ctx.globalAlpha=.75;ctx.fillStyle=light;ctx.fillRect(-r*.8,(k-1)*r*.34,px*1.5,px*1.5);}ctx.globalAlpha=1;
 }else if(role==='artillery'){
   poly([[0,-1], [.48,-.45],[.9,-.2],[.62,.18],[.65,.72],[0,.48],[-.65,.72],[-.62,.18],[-.9,-.2],[-.48,-.45]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,-r*.1,r*.38,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.strokeStyle=light;ctx.lineWidth=px*1.3;ctx.beginPath();ctx.moveTo(0,-r*.18);ctx.lineTo(r*.8,-r*.82);ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(r*.58,-r*.96,r*.38,px*1.5);
 }else if(role==='runner'||role==='hunter'){
   poly([[-.15,-1],[.42,-.32],[.92,-.12],[.35,.18],[.7,.82],[0,.55],[-.7,.95],[-.42,.2],[-.88,-.2],[-.35,-.32]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.22,-r*.22,r*.68,r*.25);ctx.fillStyle=light;ctx.fillRect(r*.12,-r*.18,r*.24,r*.12);
   spike(-.3,.35,-.85,.8,-.32,.58);spike(.25,.15,.85,.58,.3,.45);
 }else if(role==='rammer'){
   poly([[-.95,-.45],[-.48,-.75],[.2,-.7],[.68,-.38],[1,0],[.68,.38],[.2,.7],[-.48,.75],[-.95,.45],[-.68,0]]);
   spike(.35,-.45,1.2,-.75,.72,-.12);spike(.35,.45,1.2,.75,.72,.12);
   ctx.fillStyle=dark;ctx.fillRect(-r*.35,-r*.2,r*.68,r*.4);ctx.fillStyle=light;ctx.fillRect(-r*.2,-r*.08,r*.45,px*1.5);
 }else if(role==='warden'){
   poly([[0,-1],[.62,-.62],[.82,0],[.62,.62],[0,1],[-.62,.62],[-.82,0],[-.62,-.62]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,r*.53,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.strokeStyle=light;ctx.lineWidth=px;ctx.beginPath();ctx.moveTo(-r*.32,0);ctx.lineTo(0,-r*.3);ctx.lineTo(r*.32,0);ctx.lineTo(0,r*.3);ctx.closePath();ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(-px,-r*.15,px*2,px*2);
 }else{
   poly([[0,-1],[.34,-.42],[.95,-.35],[.52,.12],[.68,.78],[0,.48],[-.68,.78],[-.52,.12],[-.95,-.35],[-.34,-.42]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.43,-r*.2,r*.86,r*.42);ctx.fillStyle=light;ctx.fillRect(-r*.3,-r*.08,r*.2,px*1.4);ctx.fillRect(r*.1,-r*.08,r*.2,px*1.4);
 }
 // Each world gets a different visual signature, not just a palette swap.
 ctx.shadowBlur=0;ctx.strokeStyle=light;ctx.lineWidth=px;
 if(worldIndex===0){ // scorched: magma seams and horned crown
   ctx.strokeStyle='#ffcf79';ctx.beginPath();ctx.moveTo(-r*.22,-r*.45);ctx.lineTo(-r*.02,-r*.08);ctx.lineTo(-r*.22,r*.22);ctx.moveTo(r*.2,-r*.3);ctx.lineTo(r*.02,r*.08);ctx.stroke();
   if(role!=='artillery') {spike(-.35,-.58,-.58,-1.12,-.18,-.7);spike(.35,-.58,.58,-1.12,.18,-.7);}
 }else if(worldIndex===1){ // cryo: crystalline fins
   ctx.strokeStyle='#d4fbff';ctx.fillStyle='#83eaff';spike(-.5,-.35,-1.05,-.88,-.55,-.08);spike(.5,-.35,1.05,-.88,.55,-.08);
   ctx.fillStyle='#efffff';ctx.fillRect(-px,-r*.55,px*2,px*2);
 }else if(worldIndex===2){ // verdant: thorns and a glowing seed-core
   ctx.strokeStyle='#b8ff9d';ctx.fillStyle='#9df0b1';spike(-.35,-.5,-.85,-.95,-.2,-.66);spike(.35,.5,.85,.95,.2,.66);
   ctx.fillStyle='#163e2d';ctx.beginPath();ctx.ellipse(0,0,r*.22,r*.34,-.35,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d5ff9d';ctx.stroke();
 }else{ // event horizon: fractured void halo
   ctx.strokeStyle='#ff9bdd';ctx.beginPath();ctx.arc(0,0,r+px*2,now,-now+Math.PI*1.4);ctx.stroke();ctx.strokeStyle='#d6a6ff';ctx.beginPath();ctx.moveTo(-r*.7,-r*.7);ctx.lineTo(r*.7,r*.7);ctx.moveTo(r*.7,-r*.7);ctx.lineTo(-r*.7,r*.7);ctx.stroke();
 }
 ctx.restore();
}
// Cache static standard-enemy bodies; animated overlays and special enemies stay live.

function drawEnemyCreature(e){
 const role=e.role||'chaser',worldIndex=Math.max(0,currentWorld);
 const strip=e.isMiniBoss?coreMedia.bosses?.[worldIndex]:coreMedia.drones?.get(role);
 if(strip){
  const size=Math.round(e.r*(e.isMiniBoss?2.45:2.9));
  const x=Math.round(e.x-size/2),y=Math.round(e.y-size/2);
  drawFrame(ctx,strip,frameNumber(combatVisuals.time,10,reducedMotion.matches||e.frozen>0),x,y,size);
  if(e.isMiniBoss)return;
  // Reinstate the world and slow-status colors along the drone's visor.
  ctx.fillStyle=e.slow>0?'#8cecff':e.color;
  const eye=Math.max(2,Math.round(e.r*.25));
  ctx.fillRect(Math.round(e.x)-eye*2,Math.round(e.y),eye,2);
  ctx.fillRect(Math.round(e.x)+eye,Math.round(e.y),eye,2);
  return;
 }
 if(e.isMiniBoss||role==='runner'||role==='hunter'||worldIndex===3){
  drawEnemyCreatureBody(e,ctx,false);return;
 }
 const radius=Math.max(2,Math.round(e.r||8));
 const color=e.slow>0?'#8cecff':(e.color||'#93a8ff');
 const key=[worldIndex,role,radius,color].join('|');
 let sprite=enemyBodySpriteCache.get(key);
 if(!sprite){
  const size=Math.ceil(radius*4.2),canvas=document.createElement('canvas');
  canvas.width=size;canvas.height=size;
  const spriteCtx=canvas.getContext('2d');
  if(!spriteCtx){drawEnemyCreatureBody(e,ctx,false);return;}
  drawEnemyCreatureBody(e,spriteCtx,true);
  sprite=canvas;enemyBodySpriteCache.set(key,sprite);
  if(enemyBodySpriteCache.size>160)enemyBodySpriteCache.delete(enemyBodySpriteCache.keys().next().value);
 }
 ctx.drawImage(sprite,Math.round(e.x)-sprite.width/2,Math.round(e.y)-sprite.height/2);
}

for(const e of enemies){if(e.hp>0&&(e.stunned||0)>0){ctx.save();const spin=performance.now()*.006;ctx.strokeStyle='#ffe7a0';ctx.fillStyle='#fff3bd';ctx.shadowColor='#ffe7a0';ctx.shadowBlur=8;for(let si=0;si<3;si++){const a=spin+si*Math.PI*2/3,sx=e.x+Math.cos(a)*12,sy=e.y-e.r-13+Math.sin(a)*4;ctx.save();ctx.translate(sx,sy);ctx.rotate(a+performance.now()*.003);ctx.beginPath();ctx.moveTo(0,-4.5);ctx.lineTo(1.4,-1.4);ctx.lineTo(4.5,0);ctx.lineTo(1.4,1.4);ctx.lineTo(0,4.5);ctx.lineTo(-1.4,1.4);ctx.lineTo(-4.5,0);ctx.lineTo(-1.4,-1.4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}if(e.isElite&&e.hp>0){ctx.save();const pulse=.5+.5*Math.sin(performance.now()*.009+(e.x+e.y)*.01);ctx.strokeStyle='#ffb45f';ctx.shadowColor='#ff6b45';ctx.shadowBlur=9+pulse*8;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5+pulse*2,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='warden'&&e.hp>0){ctx.save();ctx.strokeStyle='#b8a0ff';ctx.globalAlpha=.45;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(e.x,e.y,112,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.shieldHp>0){ctx.save();ctx.strokeStyle='#b8a0ff';ctx.shadowColor='#b8a0ff';ctx.shadowBlur=8;ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='artillery'&&e.telegraph>0){ctx.save();ctx.globalAlpha=.25+.45*(1-e.telegraph/.9);ctx.strokeStyle=e.color||'#ffcf8a';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.aimX??player.x,e.aimY??player.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(e.aimX??player.x,e.aimY??player.y,12+Math.sin(performance.now()*.02)*3,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='rammer'&&(e.chargeWindup>0||e.chargeTime>0)){ctx.save();ctx.globalAlpha=e.chargeWindup>0?.48:.7;ctx.strokeStyle='#ff6f8d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.chargeX,e.chargeY);ctx.stroke();ctx.globalAlpha=.95;ctx.strokeStyle='#ffd4df';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.chargeX,e.chargeY);ctx.stroke();ctx.restore();}}for(const feather of featherTraps){ctx.save();const launching=feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38);if(feather.crystalZone&&!feather.homing&&!launching){const now=performance.now()*.001;for(const wave of (feather.waveRings||[])){ctx.save();ctx.globalAlpha=Math.max(0,wave.life/wave.maxLife)*.48;ctx.strokeStyle='#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=5;ctx.lineWidth=1;ctx.beginPath();ctx.arc(feather.x,feather.y,wave.radius,0,Math.PI*2);ctx.stroke();ctx.restore();}const phase=now*4.2+feather.zoneAge*5+((feather.x+feather.y)%7),blink=.5+.5*Math.sin(phase),pulse=.5+.5*Math.sin(now*2.8+feather.zoneAge*4),radius=feather.zoneRadius*(.94+.045*pulse),fade=.48+.42*blink;ctx.save();ctx.globalAlpha=.045+.045*pulse;const haze=ctx.createRadialGradient(feather.x,feather.y,feather.zoneRadius*.12,feather.x,feather.y,feather.zoneRadius);haze.addColorStop(0,'#ffb9e9');haze.addColorStop(.72,'#ff9ed8');haze.addColorStop(1,'rgba(255,158,216,0)');ctx.fillStyle=haze;ctx.beginPath();ctx.arc(feather.x,feather.y,feather.zoneRadius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=fade*.55;ctx.strokeStyle='#ffd8f0';ctx.shadowColor='#ffb9e9';ctx.shadowBlur=4+blink*5;ctx.lineWidth=.7+blink*.45;ctx.setLineDash([2.5,5]);ctx.lineDashOffset=-now*10;ctx.beginPath();ctx.arc(feather.x,feather.y,radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=fade*.42;ctx.lineWidth=.65;ctx.shadowBlur=3;ctx.beginPath();ctx.arc(feather.x,feather.y,radius*(.78+.025*pulse),0,Math.PI*2);ctx.stroke();for(let k=0;k<3;k++){const a=-now*(.75+k*.12)+k*Math.PI*2/3+feather.zoneAge,orbit=radius*(.7+.035*Math.sin(now*3+k));const px=feather.x+Math.cos(a)*orbit,py=feather.y+Math.sin(a)*orbit;ctx.globalAlpha=(.22+.65*(.5+.5*Math.sin(phase+k*2.1)))*fade;ctx.fillStyle=k===1?'#fffaff':'#ffd8f0';ctx.shadowBlur=4;ctx.beginPath();ctx.arc(px,py,1+blink*.45,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=.5+.35*blink;ctx.fillStyle='#fff4fc';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(feather.x,feather.y,1.2+blink*.5,0,Math.PI*2);ctx.fill();ctx.restore();}const target=feather.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:enemies.find(e=>e.id===feather.targetId&&e.hp>0);if(launching){ctx.translate(feather.x,feather.y);const dx=feather.destinationX-feather.originX,dy=feather.destinationY-feather.originY;ctx.rotate(Math.atan2(dy,dx)+Math.PI/2);const t=Math.min(1,(feather.launchElapsed||0)/(feather.launchDuration||.38));ctx.globalAlpha=.85;ctx.strokeStyle='#ff9ed8';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=15;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,10+22*(1-t));ctx.stroke();ctx.globalAlpha=.65;for(let k=0;k<3;k++){const back=7+k*5;ctx.fillStyle=k===0?'#fff4fc':'#ff9ed8';ctx.beginPath();ctx.arc(-Math.sin(t*18+k)*2,-back,1.2-k*.2,0,Math.PI*2);ctx.fill();}}else if(feather.homing&&target){ctx.translate(feather.x,feather.y);ctx.rotate(Math.atan2(target.y-feather.y,target.x-feather.x)+Math.PI/2);}else{ctx.translate(feather.x,feather.y);ctx.rotate(-.6+feather.age*.18);}const shardPulse=.5+.5*Math.sin(performance.now()*.012+feather.age*2);ctx.globalAlpha=launching?1:feather.homing?.94:.58+.16*shardPulse;ctx.shadowColor='#ffb9ed';ctx.shadowBlur=launching?18:feather.homing?12:6;ctx.fillStyle='#ffbde9';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(3.2,-3.5);ctx.lineTo(1.25,9);ctx.lineTo(0,12);ctx.lineTo(-1.5,8);ctx.lineTo(-3.1,-3.5);ctx.closePath();ctx.fill();ctx.fillStyle='#fff4fc';ctx.globalAlpha*=.88;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(.9,-2);ctx.lineTo(0,7);ctx.lineTo(-.8,-2);ctx.closePath();ctx.fill();ctx.strokeStyle='#fffaff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(0,11);ctx.moveTo(0,-3);ctx.lineTo(2.5,-4);ctx.moveTo(0,2);ctx.lineTo(-1.8,1);ctx.stroke();ctx.restore();}for(let e of enemies){drawElementalEffectIcons(e);if((e.vineBound||0)>0&&e.hp>0){ctx.save();const pulse=.5+.18*Math.sin(performance.now()*.012);ctx.strokeStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=10;ctx.lineWidth=2.2;ctx.globalAlpha=.88;ctx.beginPath();ctx.arc(e.x,e.y,e.r+7+pulse*2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.42;ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+12+pulse*2,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.restore();}if((e.lumineStacks||0)>0){ctx.save();ctx.strokeStyle='#ff9ed8';ctx.lineWidth=1.5;ctx.shadowColor='#ff9ed8';ctx.shadowBlur=7;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4+(e.lumineStacks||0)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff0fa';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('✧'+e.lumineStacks,e.x,e.y-e.r-14);ctx.restore()}if(e.novaVuln>0){ctx.save();ctx.strokeStyle='#fff7cf';ctx.lineWidth=2;ctx.shadowColor='#fff0a6';ctx.shadowBlur=10;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.restore()}drawEnemyCreature(e);ctx.fillStyle='#dce7ff';ctx.font=e.isMiniBoss?'12px Relay,monospace':'10px Relay,monospace';ctx.textAlign='center';ctx.fillText(e.type.toUpperCase(),e.x,e.y-e.r-(e.isMiniBoss?15:9));ctx.fillStyle='#111629';ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,e.isMiniBoss?68:e.r*2, e.isMiniBoss?5:2);ctx.fillStyle=e.isMiniBoss?'#ffbd67':'#ff759b';ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,(e.isMiniBoss?68:e.r*2)*Math.max(0,e.hp/e.maxHp),e.isMiniBoss?5:2);if((e.shieldHp||0)>0){ctx.fillStyle=e.isMiniBoss?'#a8f6ff':'#b8a0ff';ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1)),2);ctx.save();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+17,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=7;ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+17,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1))));ctx.stroke();ctx.restore();if(e.isMiniBoss){ctx.save();const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(e.shieldPulse||0));ctx.globalAlpha=.65+shieldPulse*.3;ctx.strokeStyle='#a8f6ff';ctx.fillStyle='rgba(168,246,255,.07)';ctx.shadowColor='#72dfff';ctx.shadowBlur=16+shieldPulse*10;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+8+shieldPulse*3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+14+shieldPulse*3,-performance.now()*.001,Math.PI*1.25-performance.now()*.001);ctx.stroke();ctx.restore();}}if(e.frozen>0){ctx.strokeStyle='#e5fdff';ctx.lineWidth=3;ctx.strokeRect(e.x-e.r-5,e.y-e.r-5,e.r*2+10,e.r*2+10);ctx.fillStyle='#d8fbff';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText('❄ FROZEN',e.x,e.y-e.r-24)}if((e.aetherRendStacks||0)>0){ctx.save();ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=6;ctx.fillText(`◉ REND ${e.aetherRendStacks}/10`,e.x,e.y-e.r-25);ctx.restore();}if(e.slow>0||e.frozen>0){ctx.strokeStyle='#80eaff';ctx.lineWidth=2;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.fillStyle='#0c3145';ctx.fillRect(e.x-24,e.y-e.r-20,48,9);ctx.fillStyle='#a8f4ff';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText(e.frozen>0?'❄ FROZEN '+e.frozen.toFixed(1)+'s':`❄ CHILL ${e.frostStacks||0}/5`,e.x,e.y-e.r-13)}if(e.burn>0){let flick=Math.floor(performance.now()/85)%2;ctx.strokeStyle=flick?'#ff4d2e':'#ff9c65';ctx.lineWidth=2;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.fillStyle='#4b1720';ctx.fillRect(e.x-20,e.y-e.r-20,40,10);ctx.fillStyle='#d72638';ctx.fillRect(e.x-19,e.y-e.r-19,38,8);ctx.fillStyle='#fff2bd';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText(`BURN ${e.burn.toFixed(1)}s`,e.x,e.y-e.r-13);ctx.fillStyle=flick?'#ff4d2e':'#ff9c65';ctx.fillRect(e.x-3,e.y-e.r-8,3,4);ctx.fillRect(e.x+2,e.y-e.r-10,3,5)}}
for(const h of environmentHazards){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.angle);ctx.shadowColor=h.kind==='comet'?'#ff805e':'#9db9d9';ctx.shadowBlur=h.kind==='comet'?17:8;if(h.kind==='comet'){const tail=ctx.createLinearGradient(-h.r*4,0,h.r,0);tail.addColorStop(0,'rgba(255,106,75,0)');tail.addColorStop(.65,'rgba(255,133,88,.24)');tail.addColorStop(1,'rgba(255,214,158,.9)');ctx.strokeStyle=tail;ctx.lineWidth=h.r*1.05;ctx.beginPath();ctx.moveTo(-h.r*4,0);ctx.lineTo(h.r*.4,0);ctx.stroke();ctx.fillStyle='#ff8b64';ctx.beginPath();ctx.arc(0,0,h.r*.72,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe0b0';ctx.beginPath();ctx.arc(h.r*.15,-h.r*.12,h.r*.35,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle='#7188a8';ctx.strokeStyle='#c5d7ef';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-h.r,-h.r*.35);ctx.lineTo(-h.r*.25,-h.r);ctx.lineTo(h.r*.85,-h.r*.55);ctx.lineTo(h.r,h.r*.25);ctx.lineTo(h.r*.15,h.r);ctx.lineTo(-h.r*.8,h.r*.55);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#dbe6f3';ctx.globalAlpha=.6;ctx.fillRect(-h.r*.2,-h.r*.4,h.r*.45,h.r*.25);}ctx.restore();}for(const arc of lightningArcs){ctx.save();ctx.globalAlpha=Math.max(0,arc.life/arc.maxLife);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#ffe875';ctx.shadowColor='#fff2a8';ctx.shadowBlur=7;ctx.lineWidth=3;ctx.beginPath();arc.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowBlur=2;ctx.lineWidth=1;ctx.beginPath();arc.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();
 const first=arc.pts[0], end=arc.pts[arc.pts.length-1];
 combatVisuals.streak(ctx,'flash',first.x,first.y,end.x,end.y,arc.life/arc.maxLife);
}
for(const o of xpDrops){
 ctx.save();
 ctx.globalAlpha=Math.min(1,o.life);
 const size=o.r*3+(reducedMotion.matches?0:Math.sin(o.pulse)*1.2);
 if(!drawIcon(ctx,'cube',o.x,o.y,size)){
  ctx.translate(o.x,o.y);ctx.rotate(o.pulse*.25);
  ctx.fillStyle='#ff79b8';ctx.fillRect(-o.r,-o.r,o.r*2,o.r*2);
  ctx.fillStyle='#fff0fa';ctx.fillRect(-1,-1,2,2);
 }
 ctx.restore();
}
for(const beam of lasers){const fade=Math.max(0,beam.life/beam.maxLife),x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length,sideBeam=!!beam.isSideCannon;ctx.save();ctx.lineCap='round';if(beam.coreId==='nova'){
// Nova beam: ring-matched orange halo, dark channel, and a traveling energy pulse.
const progress=1-fade,beamLength=Math.max(1,beam.length);
ctx.globalAlpha=(.13+.08*fade);ctx.strokeStyle='#fff0a6';ctx.lineWidth=sideBeam?8:22;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=.76+.18*fade;ctx.strokeStyle='#ffad52';ctx.lineWidth=sideBeam?4:11;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=1;ctx.strokeStyle='#160b05';ctx.lineWidth=sideBeam?2.2:5.5;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=.9;ctx.strokeStyle='#ffd29a';ctx.lineWidth=sideBeam?.65:1.1;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
// A short, smoothly moving highlight travels down the beam instead of leaving a static hard stripe.
if(!sideBeam&&beamLength>30){
 const dashLength=Math.min(beamLength*.16,Math.max(18,beamLength*.09));
 ctx.globalAlpha=.9*fade+.12;ctx.strokeStyle='#ffe0b0';ctx.lineWidth=2.1;
 ctx.setLineDash([dashLength,beamLength+dashLength]);ctx.lineDashOffset=-progress*(beamLength+dashLength);
 ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
}
ctx.globalAlpha=.9;ctx.fillStyle='#ffb45e';ctx.beginPath();ctx.arc(beam.x,beam.y,sideBeam?2:3,0,Math.PI*2);ctx.fill();
}else{const beamColor=sideBeam?'#d2a0ff':'#9a42ff';ctx.globalAlpha=(sideBeam?.12:.2)+(sideBeam?.14:.22)*fade;ctx.strokeStyle=beamColor;ctx.shadowColor=beamColor;ctx.shadowBlur=sideBeam?12:24;ctx.lineWidth=sideBeam?9:18;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=(sideBeam?.5:.65)+(sideBeam?.25:.3)*fade;ctx.strokeStyle=beamColor;ctx.shadowBlur=sideBeam?8:15;ctx.lineWidth=sideBeam?4:8;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=1;ctx.strokeStyle=sideBeam?'#ead2ff':'#c78aff';ctx.shadowBlur=sideBeam?4:8;ctx.lineWidth=sideBeam?1.8:4;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#fff2ff';ctx.shadowBlur=sideBeam?3:7;ctx.lineWidth=sideBeam?.7:1.4;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.fillStyle='#fff';ctx.shadowBlur=sideBeam?7:14;ctx.beginPath();ctx.arc(beam.x,beam.y,sideBeam?2:3.5,0,Math.PI*2);ctx.fill();}ctx.restore()}for(const trail of dashTrails){const fade=Math.max(0,trail.life/trail.max),length=142,perpX=-trail.dy,perpY=trail.dx,phase=(performance.now()*.006)+(trail.phase||0),wave=Math.sin(phase)*9,tx=trail.x-trail.dx*length,ty=trail.y-trail.dy*length;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const grad=ctx.createLinearGradient(tx,ty,trail.x,trail.y);grad.addColorStop(0,trail.color+'00');grad.addColorStop(.42,trail.color+'22');grad.addColorStop(1,trail.color+'99');ctx.globalAlpha=fade*.52;ctx.strokeStyle=grad;ctx.shadowColor=trail.color;ctx.shadowBlur=9;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*wave,ty+trail.dy*length*.38+perpY*wave,trail.x-trail.dx*length*.3-perpX*wave*.65,trail.y-trail.dy*length*.3-perpY*wave*.65,trail.x,trail.y);ctx.stroke();ctx.globalAlpha=fade*.35;ctx.shadowBlur=4;ctx.strokeStyle=trail.color;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(tx+perpX*2,ty+perpY*2);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*(wave+2),ty+trail.dy*length*.38+perpY*(wave+2),trail.x-trail.dx*length*.3-perpX*(wave*.65-2),trail.y-trail.dy*length*.3-perpY*(wave*.65-2),trail.x,trail.y);ctx.stroke();ctx.globalAlpha=fade*.18;ctx.strokeStyle='#ffffff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*wave,ty+trail.dy*length*.38+perpY*wave,trail.x-trail.dx*length*.3-perpX*wave*.65,trail.y-trail.dy*length*.3-perpY*wave*.65,trail.x,trail.y);ctx.stroke();ctx.restore();
 if(!reducedMotion.matches)combatVisuals.drawShot(ctx,core?.id,trail.x,trail.y,trail.dx,trail.dy,58,fade*.8);
}for(let b of bullets){
 if(combatVisuals.projectile(ctx,b,player?.elementalCubeSizeBonus))continue;
 ctx.save();if(b.type!=='ray'&&b.type!=='lumine'&&!b.natureDroneShot){const ang=Math.atan2(b.vy,b.vx),len=b.vengeanceBlade?18:b.type==='prism'?13:11;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=.28;ctx.strokeStyle=b.color||'#8cecff';ctx.lineWidth=b.vengeanceBlade?4:2.4;ctx.lineCap='round';ctx.shadowColor=b.color||'#8cecff';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(-2,0);ctx.stroke();ctx.globalAlpha=.58;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-len*.75,0);ctx.lineTo(-1,0);ctx.stroke();ctx.restore();}if(b.type==='ray'){const ang=Math.atan2(b.vy,b.vx),len=34;ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=.3;ctx.strokeStyle='#a95cff';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(4,0);ctx.stroke();ctx.globalAlpha=.95;ctx.strokeStyle='#ffb84d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(4,0);ctx.stroke();ctx.strokeStyle='#fff1ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-len+2,0);ctx.lineTo(3,0);ctx.stroke();ctx.fillStyle='#f5dfff';ctx.fillRect(-2,-2,5,4)}else if(b.type==='lumine'){const t=performance.now(),ang=Math.atan2(b.vy,b.vx),blink=.62+.38*(.5+.5*Math.sin(t*.024+(b.x+b.y)*.025)),lifeFade=Math.max(.45,Math.min(1,(b.life||1)/1.6));ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=blink*lifeFade;/* Auralis: blinking four-point star with glittering stardust */ctx.save();ctx.globalAlpha=lifeFade*.38;ctx.strokeStyle='#ff9ed8';ctx.lineWidth=2.4;ctx.lineCap='round';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=13;ctx.beginPath();ctx.moveTo(-19,0);ctx.quadraticCurveTo(-11,-2,-5,0);ctx.stroke();ctx.restore();for(let s=0;s<4;s++){const phase=t*.0035+s*2.399+(b.x-b.y)*.018,orbit=7+(s%2)*2,sx=Math.cos(phase)*orbit-2,sy=Math.sin(phase)*orbit*.72;ctx.save();ctx.globalAlpha=lifeFade*(.18+.22*(.5+.5*Math.sin(t*.018+s*1.7)));ctx.fillStyle=s%2?'#fff4fc':'#ffb8e4';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=3;ctx.beginPath();ctx.arc(sx,sy,s%3===0?1:.65,0,Math.PI*2);ctx.fill();ctx.restore()}const pulse=.88+.12*Math.sin(t*.022+(b.x+b.y)*.04),r=9.2*pulse;ctx.save();ctx.scale(1,pulse);ctx.shadowColor='#ff9ed8';ctx.shadowBlur=18+blink*13;ctx.fillStyle='#ff9ed8';ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.22,-r*.22);ctx.lineTo(r,0);ctx.lineTo(r*.22,r*.22);ctx.lineTo(0,r);ctx.lineTo(-r*.22,r*.22);ctx.lineTo(-r,0);ctx.lineTo(-r*.22,-r*.22);ctx.closePath();ctx.fill();ctx.fillStyle='#fff1fa';ctx.shadowColor='#ffffff';ctx.shadowBlur=11;ctx.beginPath();ctx.moveTo(0,-r*.68);ctx.lineTo(r*.15,0);ctx.lineTo(0,r*.68);ctx.lineTo(-r*.15,0);ctx.closePath();ctx.fill();ctx.restore();ctx.restore();continue;}else if(b.natureDroneShot){const ang=Math.atan2(b.vy,b.vx);ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.shadowColor='#39ff79';ctx.shadowBlur=18;ctx.strokeStyle='#baffca';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-8,-4,0,0);ctx.quadraticCurveTo(4,3,8,0);ctx.stroke();ctx.strokeStyle='#39ff79';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-7,-1);ctx.quadraticCurveTo(-5,-7,0,-4);ctx.moveTo(0,2);ctx.quadraticCurveTo(4,7,7,3);ctx.stroke();ctx.fillStyle='#39ff79';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(2,-4);ctx.lineTo(-3,0);ctx.lineTo(2,4);ctx.closePath();ctx.fill();ctx.fillStyle='#edfff0';ctx.beginPath();ctx.arc(3,0,1.8,0,Math.PI*2);ctx.fill();ctx.restore();continue;}else if(b.type==='aether'){const t=performance.now()*.001,ang=Math.atan2(b.vy,b.vx),pulse=.85+.15*Math.sin(t*16+b.x*.04),r=b.isSideCannon?4.1:6.2;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(ang);ctx.globalAlpha=b.aetherOverclocked ? .98 : .9;ctx.shadowColor=b.aetherOverclocked?'#ffffff':'#fff0a6';ctx.shadowBlur=b.aetherOverclocked?22:15;ctx.strokeStyle=b.aetherOverclocked?'rgba(255,255,255,.9)':'rgba(255,240,166,.78)';ctx.lineWidth=b.isSideCannon ? .8 : 1.15;ctx.beginPath();ctx.ellipse(0,0,r*1.7,r*.48,t*2.8,.15,Math.PI*1.85);ctx.stroke();ctx.fillStyle='#07070b';ctx.beginPath();ctx.arc(0,0,r*.63,0,Math.PI*2);ctx.fill();ctx.fillStyle=b.aetherOverclocked?'#ffffff':'#fff0a6';ctx.beginPath();ctx.moveTo(r*1.15,0);ctx.lineTo(0,-r*.72);ctx.lineTo(-r*.62,0);ctx.lineTo(0,r*.72);ctx.closePath();ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(r*.55,0);ctx.lineTo(0,-r*.42);ctx.lineTo(-r*.32,0);ctx.lineTo(0,r*.42);ctx.closePath();ctx.fill();ctx.globalAlpha=.8;ctx.fillStyle='#fff7cf';ctx.beginPath();ctx.arc(-r*.85,Math.sin(t*10+b.y*.03)*r*.28,r*.16*pulse,0,Math.PI*2);ctx.fill();}else if(core?.id==='ember'&&b.type!=='ray'){const t=performance.now(),blink=.58+.42*(.5+.5*Math.sin(t*.026+(b.x+b.y)*.035)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.15):4;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.globalAlpha=blink*fade;const g=ctx.createRadialGradient(-r*.25,-r*.25,1,0,0,r*2.5);g.addColorStop(0,'#fff8ce');g.addColorStop(.25,'#ffe36b');g.addColorStop(.62,'#ff7a2f');g.addColorStop(1,'#ff3b18');ctx.shadowColor='#ff692d';ctx.shadowBlur=13+blink*10;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*(1+.08*Math.sin(t*.03)),0,Math.PI*2);ctx.fill();ctx.globalAlpha*=.85;ctx.strokeStyle='#fff1b0';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r*1.35,0,Math.PI*2);ctx.stroke();}else if(core?.id==='frost'&&b.type!=='ray'){const t=performance.now(),blink=.55+.45*(.5+.5*Math.sin(t*.024+(b.x-b.y)*.03)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.35):4;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.globalAlpha=blink*fade;ctx.shadowColor='#80eaff';ctx.shadowBlur=14+blink*11;ctx.strokeStyle='#6fe5ff';ctx.lineWidth=1.6;ctx.lineCap='round';for(let a=0;a<6;a++){const ang=a*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(ang)*r*.18,Math.sin(ang)*r*.18);ctx.lineTo(Math.cos(ang)*r*1.35,Math.sin(ang)*r*1.35);ctx.stroke();const tipX=Math.cos(ang)*r*1.35,tipY=Math.sin(ang)*r*1.35;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.lineTo(tipX-Math.cos(ang-.58*side)*r*.48,tipY-Math.sin(ang-.58*side)*r*.48);ctx.stroke();}}ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(0,0,r*.32,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=.7;ctx.beginPath();ctx.arc(0,0,r*1.48,0,Math.PI*2);ctx.stroke();}else if(b.type==='crimson'){const t=performance.now(),blink=.62+.38*(.5+.5*Math.sin(t*.022+(b.x+b.y)*.03)),fade=Math.max(.55,Math.min(1,(b.life||1)/.22));ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));ctx.globalAlpha=blink*fade;const scale=b.vengeanceBonusProjectile?.45:b.vengeanceBlade?(b.fromSideCannon?1.05:1.55):1;ctx.scale(scale,scale);ctx.shadowColor='#ff304f';ctx.shadowBlur=b.vengeanceBonusProjectile?7:17+blink*13;ctx.fillStyle='#ff304f';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(2.2,-2.2);ctx.lineTo(8,0);ctx.lineTo(2.2,2.2);ctx.lineTo(0,8);ctx.lineTo(-2.2,2.2);ctx.lineTo(-8,0);ctx.lineTo(-2.2,-2.2);ctx.closePath();ctx.fill();ctx.shadowBlur=5;ctx.fillStyle='#ff9bba';ctx.beginPath();ctx.moveTo(0,-4.5);ctx.lineTo(1.2,-1.2);ctx.lineTo(4.5,0);ctx.lineTo(1.2,1.2);ctx.lineTo(0,4.5);ctx.lineTo(-1.2,1.2);ctx.lineTo(-4.5,0);ctx.lineTo(-1.2,-1.2);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffd8e2';ctx.lineWidth=.7;ctx.stroke();}else if(b.type==='ice'){ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));const s=b.frostEmpowered?1.9:1.35;const pulse=.88+.12*Math.sin(performance.now()*.012+(b.x+b.y)*.025);ctx.globalAlpha=.94;ctx.shadowColor='#9beeff';ctx.shadowBlur=b.frostEmpowered?22:13;ctx.fillStyle=b.frostEmpowered?'rgba(220,251,255,.96)':'rgba(150,232,250,.92)';ctx.strokeStyle='#f7ffff';ctx.lineWidth=1.05;ctx.beginPath();ctx.moveTo(0,-11*s*pulse);ctx.lineTo(4.2*s,-3.1*s);ctx.lineTo(3.2*s,5.5*s);ctx.lineTo(0,10*s);ctx.lineTo(-3.2*s,5.5*s);ctx.lineTo(-4.2*s,-3.1*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.moveTo(0,-9*s);ctx.lineTo(2.1*s,-2.7*s);ctx.lineTo(.55*s,5.9*s);ctx.lineTo(0,8*s);ctx.lineTo(-.7*s,1*s);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.82)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-8*s);ctx.lineTo(0,8*s);ctx.moveTo(-3.1*s,-2.5*s);ctx.lineTo(0,1*s);ctx.lineTo(3.1*s,-2.5*s);ctx.stroke();}else if(b.type==='prism'){ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));const sz=(b.fromSideCannon?4.3:5.6)*(1+Math.min(.25,(player?.elementalCubeSizeBonus||0)));ctx.shadowColor=b.color||'#ff71cd';ctx.shadowBlur=18;ctx.fillStyle=b.color||'#ff71cd';ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.95;ctx.beginPath();ctx.moveTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.lineTo(-sz*.88,-sz*.35);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=b.color||'#ff71cd';ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.lineTo(0,sz);ctx.lineTo(-sz*.88,sz*.25);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.moveTo(0,sz*.3);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(sz*.88,sz*.25);ctx.lineTo(0,sz);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(sz*.88,sz*.25);ctx.lineTo(0,sz);ctx.lineTo(-sz*.88,sz*.25);ctx.closePath();ctx.stroke();}else{ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));ctx.shadowColor='#ff4d25';ctx.shadowBlur=10;ctx.fillStyle='#ff4b25';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(1,-3);ctx.lineTo(-4,-2);ctx.lineTo(-2,0);ctx.lineTo(-4,2);ctx.lineTo(1,3);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd15c';ctx.fillRect(-1,-2,4,4);ctx.fillStyle='#fff5d5';ctx.fillRect(1,-1,2,2)}ctx.restore()}
combatVisuals.drawHits(ctx);
if(enemyShots.length){
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 for(const b of enemyShots){
  ctx.fillStyle=b.color;
  ctx.beginPath();
  ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
  ctx.fill();
  const extent=b.r*1.45;
  if(hostileRim)ctx.drawImage(hostileRim,b.x-extent,b.y-extent,extent*2,extent*2);
 }
 ctx.restore();
}
drawParticleBatches(ctx,particles);for(const fx of skillFx){if(fx.type==='natureHeal'||fx.type==='aetherShockwave'){
 const u=1-fx.life/fx.max;
 ctx.save();
 ctx.strokeStyle=fx.color;
 ctx.globalAlpha=(1-u)*(reducedMotion.matches ? .35 : .85);
 ctx.lineWidth=2;
 ctx.beginPath();
 ctx.arc(fx.x,fx.y,fx.radius*(reducedMotion.matches?1:.4+u*.75),0,Math.PI*2);
 ctx.stroke();
 ctx.restore();
}else if(fx.type==='eventideHealPulse'){const p=1-fx.life/fx.max,r=(fx.radius||28)+p*34;ctx.save();ctx.globalAlpha=Math.max(0,1-p)*.8;ctx.strokeStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p)+.7;ctx.beginPath();ctx.arc(fx.x,fx.y,r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=Math.max(0,1-p)*.28;ctx.fillStyle='#baffd7';ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,player?.r||8)+p*12,0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='autoProjectileFade'){ctx.save();const p=1-fx.life/fx.max;ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle=fx.color||'#8cecff';ctx.shadowColor=fx.color||'#8cecff';ctx.shadowBlur=10;ctx.lineWidth=1.8*(1-p);ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(2,0);ctx.lineTo(-7,4);ctx.moveTo(-3,-6);ctx.lineTo(5,0);ctx.lineTo(-3,6);ctx.stroke();ctx.restore();}else if(fx.type==='autoAttackImpact'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=1-p,r=(fx.radius||14)*(.35+p*.9);ctx.globalAlpha=fade*.9;ctx.strokeStyle=fx.color||'#8cecff';ctx.shadowColor=fx.color||'#8cecff';ctx.shadowBlur=12;ctx.lineWidth=2.2*fade;ctx.beginPath();ctx.arc(fx.x,fx.y,r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=fade*.75;for(let n=0;n<6;n++){const a=n*Math.PI/3+p*.5;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*r*.45,fx.y+Math.sin(a)*r*.45);ctx.lineTo(fx.x+Math.cos(a)*(r+5),fx.y+Math.sin(a)*(r+5));ctx.stroke();}ctx.restore();}else if(fx.type==='crimsonProjectileFade'){ctx.save();const p=1-fx.life/fx.max;ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle='#ff304f';ctx.shadowColor='#ff304f';ctx.shadowBlur=9;ctx.lineWidth=1.6*(1-p);ctx.beginPath();ctx.moveTo(-5,-5);ctx.lineTo(5,5);ctx.moveTo(-5,5);ctx.lineTo(5,-5);ctx.stroke();ctx.restore();}else if(fx.type==='vengeanceCrescentImpact'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);const fade=1-p;const r=(fx.radius||30)*(.35+p*.9);ctx.globalAlpha=fade*.85;ctx.strokeStyle='#ff526b';ctx.shadowColor='#ff304f';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p)+.5;ctx.beginPath();ctx.arc(fx.x,fx.y,r,-.8+p*.5,2.35+p*.5);ctx.stroke();ctx.globalAlpha=fade*.7;ctx.strokeStyle='#ffd6df';ctx.shadowBlur=8;ctx.lineWidth=1;ctx.beginPath();ctx.arc(fx.x,fx.y,r*.68,2.4+p*.4,4.6+p*.4);ctx.stroke();ctx.restore();}else if(fx.type==='vengeanceRampage'&&core?.id==='vengeance'&&(player.vengeanceUltTimer||0)>0){fx.x=player.x;fx.y=player.y;}if(fx.type==='bloodletting'||fx.type==='vengeanceRampage'){ctx.save();const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=(fx.type==='vengeanceRampage'?.55:.9)*(1-progress*.55);ctx.strokeStyle=fx.color||'#ff304f';ctx.shadowColor=fx.color||'#ff304f';ctx.shadowBlur=18;ctx.lineWidth=fx.type==='vengeanceRampage'?3:4;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||50)*(fx.type==='vengeanceRampage'?.82+progress*.28:.25+progress),0,Math.PI*2);ctx.stroke();if(fx.type==='vengeanceRampage'){ctx.setLineDash([5,7]);ctx.lineDashOffset=-performance.now()*.035;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||50)*1.2,0,Math.PI*2);ctx.stroke();}ctx.restore();}else if(fx.type==='prismConvergence'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),t=performance.now()*.001;ctx.translate(fx.x,fx.y);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=(1-p)*.7;ctx.strokeStyle=fx.color;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,0,(fx.radius||48)*(.25+p),t*.7+fx.elementIndex*.8,t*.7+Math.PI*1.1+fx.elementIndex*.8);ctx.stroke();ctx.globalAlpha=(1-p)*.35;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,(fx.radius||48)*(.42+p*.72),0,Math.PI*2);ctx.stroke();const a=t*.8+fx.elementIndex*Math.PI/2,r=(fx.radius||48)*(.35+p*.65);ctx.translate(Math.cos(a)*r,Math.sin(a)*r);ctx.rotate(a);ctx.fillStyle=fx.color;ctx.globalAlpha=(1-p)*.75;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(3,0);ctx.lineTo(0,4);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.restore();}else if(fx.type==='prismDetonation'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=1-p;ctx.strokeStyle='#ff71cd';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||82)*p,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#69eaff';ctx.lineWidth=1;for(const target of (fx.targets||[]).slice(0,6)){ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(target.x,target.y);ctx.stroke();ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.moveTo(target.x,target.y-3);ctx.lineTo(target.x+3,target.y);ctx.lineTo(target.x,target.y+3);ctx.lineTo(target.x-3,target.y);ctx.closePath();ctx.fill();}ctx.restore();}else if(fx.type==='prismCataclysm'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),t=performance.now()*.001,r=(fx.radius||220)*(.12+p*.88);ctx.translate(fx.x,fx.y);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.sin(p*Math.PI)*.78;const colors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];for(let i=0;i<4;i++){const a=t*.35+i*Math.PI/2;ctx.save();ctx.rotate(a);ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r*.76,r*.2,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha*=.8;ctx.fillStyle=colors[i];ctx.beginPath();ctx.moveTo(r*.76,0);ctx.lineTo(r*.69,-5);ctx.lineTo(r*.69,5);ctx.closePath();ctx.fill();ctx.restore();}ctx.globalAlpha=Math.sin(p*Math.PI)*.5;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r*.22,0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='pulseReactor'){ctx.save();const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=.85*(1-progress);ctx.strokeStyle=fx.color||'#72f6ff';ctx.shadowColor=fx.color||'#72f6ff';ctx.shadowBlur=18;ctx.lineWidth=3;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.45*(1-progress);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(1,(fx.radius||90)*progress*.76),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.07*(1-progress);ctx.fillStyle=fx.color||'#72f6ff';ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='flashStun'){ctx.save();const fade=Math.max(0,fx.life/fx.max);ctx.globalAlpha=fade;ctx.strokeStyle='#fff6a8';ctx.shadowColor='#ffe875';ctx.shadowBlur=12;ctx.lineWidth=2;for(let i=0;i<3;i++){const a=performance.now()*.004+i*Math.PI*2/3;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*4,fx.y+Math.sin(a)*4);ctx.lineTo(fx.x+Math.cos(a+.45)*fx.radius,fx.y+Math.sin(a+.45)*fx.radius);ctx.stroke();}ctx.restore();}else if(fx.type==='flashLinkPulse'){ctx.save();ctx.globalAlpha=.9;ctx.strokeStyle='#ffe875';ctx.shadowColor='#ffe875';ctx.shadowBlur=12;ctx.lineWidth=1.5;
for(const e of enemies){if(e.hp>0&&e.flashLinkedUntil>0){ctx.beginPath();ctx.arc(e.x,e.y,e.r+6+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}}ctx.restore();}else if(fx.type==='crystalAscendancy'||fx.type==='frostEmergencyWard'){ctx.save();const fade=Math.max(0,fx.life/Math.max(.001,fx.max)),t=performance.now()*.001;ctx.globalAlpha=.65*fade;ctx.strokeStyle=fx.type==='crystalAscendancy'?'#a8f4ff':'#e8fdff';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.lineWidth=fx.type==='crystalAscendancy'?2:2.5;const pulse=1+Math.sin(t*4)*.06;ctx.beginPath();ctx.arc(player.x,player.y,(fx.radius||40)*pulse,0,Math.PI*2);ctx.stroke();for(let k=0;k<8;k++){const a=t*(fx.type==='crystalAscendancy'?.8:-.45)+k*Math.PI/4,r=(fx.radius||40)*1.35;const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#e8fdff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(3,0);ctx.lineTo(0,7);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();}else if(fx.type==='frostIcicleOrbit'){ctx.save();ctx.globalAlpha=.95;for(let k=0;k<6;k++){const a=(fx.angle||0)+k*Math.PI/3,x=player.x+Math.cos(a)*82,y=player.y+Math.sin(a)*62;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.shadowColor='#9af0ff';ctx.shadowBlur=22;ctx.fillStyle='#c9f8ff';ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(6,2);ctx.lineTo(0,13);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}else if(fx.type==='frostIcicle'){ctx.save();ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.shadowColor='#9af0ff';ctx.shadowBlur=18;ctx.fillStyle='#c9f8ff';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(6,2);ctx.lineTo(0,12);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}else if(fx.type==='glacialDetonation'||fx.type==='frostEmpoweredBurst'){ctx.save();const p=1-fx.life/fx.max;ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle='#c9f8ff';ctx.shadowColor='#79eaff';ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||36)*p,0,Math.PI*2);ctx.stroke();for(let k=0;k<6;k++){const a=k*Math.PI/3+p*.5,r=(fx.radius||36)*p;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*r*.35,fx.y+Math.sin(a)*r*.35);ctx.lineTo(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);ctx.stroke();}ctx.restore();}else if(fx.type==='snowstorm'){ctx.save();const fade=Math.min(1,fx.life/Math.max(.001,fx.max));const radius=fx.radius||Math.max(W,H)*.62;const wash=ctx.createRadialGradient(fx.x,fx.y,Math.min(W,H)*.08,fx.x,fx.y,radius);wash.addColorStop(0,'rgba(104,220,255,.17)');wash.addColorStop(.55,'rgba(105,211,255,.12)');wash.addColorStop(1,'rgba(120,225,255,.025)');ctx.globalAlpha=.9*fade;ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);ctx.globalAlpha=.62*fade;ctx.fillStyle='#a8efff';ctx.shadowColor='#74dcff';ctx.shadowBlur=11;const t=performance.now()*.001;for(let i=0;i<180;i++){const seed=i*2.3999632297;const band=i%6;const baseR=Math.sqrt(((i*47)%181)/180);const angle=seed+t*(.55+(i%7)*.13)*(i%2===0?1:-1);const rx=(W*.12+baseR*W*.62)*(band%2===0?1:.78);const ry=(H*.10+baseR*H*.62)*(band%3===0?.72:1);const driftX=Math.sin(t*.9+i*1.71)*18;const driftY=Math.cos(t*.7+i*1.13)*14;const x=fx.x+Math.cos(angle)*rx+driftX;const y=fx.y+Math.sin(angle)*ry+driftY;const len=4+(i%6)*2.2;ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI*.5+Math.sin(t+i)*.35);ctx.globalAlpha=(.25+(i%5)*.12)*fade;ctx.fillRect(-.7,-len*.5,1.4,len);ctx.restore();}/* Removed orbit-like swirl lines; scattered snow particles remain. */ctx.restore();}else if(fx.type==='prismDetonation'){ctx.save();const progress=1-Math.max(0,fx.life/fx.max),fade=Math.max(0,fx.life/fx.max);ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#69eaff';ctx.lineWidth=1;for(const dest of (fx.targets||[]).slice(0,6)){ctx.globalAlpha=.42*fade;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();}const crystalColors=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];for(let i=0;i<3;i++){const a=progress*1.8+i*Math.PI*2/3,r=fx.radius*(.2+.48*progress),cx=fx.x+Math.cos(a)*r,cy=fx.y+Math.sin(a)*r,size=4+Math.sin(progress*Math.PI)*2;ctx.save();ctx.translate(cx,cy);ctx.rotate(a+Math.PI/4);ctx.globalAlpha=.9*fade;ctx.fillStyle=crystalColors[i];ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.72,-size*.25);ctx.lineTo(size*.48,size*1.25);ctx.lineTo(0,size*1.65);ctx.lineTo(-size*.48,size*1.25);ctx.lineTo(-size*.72,-size*.25);ctx.closePath();ctx.fill();ctx.globalAlpha=.9*fade;ctx.strokeStyle='#f7ffff';ctx.lineWidth=.8;ctx.stroke();ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(0,size*1.65);ctx.lineTo(size*.72,-size*.25);ctx.stroke();ctx.restore();}ctx.restore();}else if(fx.type==='prismDetonationHit'){ctx.save();const progress=1-Math.max(0,fx.life/fx.max);ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.strokeStyle='#69eaff';ctx.shadowBlur=0;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx.x-5,fx.y);ctx.lineTo(fx.x+5,fx.y);ctx.moveTo(fx.x,fx.y-5);ctx.lineTo(fx.x,fx.y+5);ctx.stroke();for(let i=0;i<3;i++){const a=i*Math.PI*2/3+progress*2,r=5+progress*5;ctx.save();ctx.translate(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);ctx.rotate(a);ctx.fillStyle=['#ff9b45','#69eaff','#75f0a5'][i];ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.beginPath();ctx.moveTo(0,-3.5);ctx.lineTo(2,0);ctx.lineTo(0,3.5);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();}else if(fx.type==='lightLance'){ctx.save();ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.strokeStyle=fx.color||'#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=16;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.restore();}}for(const fx of ultFx){const k=Math.max(0,Math.min(1,1-(fx.life/Math.max(.001,fx.max)))),fade=Math.max(0,Math.min(1,fx.life/Math.max(.001,fx.max)));const radius=Math.max(0,Number.isFinite(fx.maxR)?fx.maxR*k:(Number.isFinite(fx.r)?fx.r*k:0));ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle=fx.color||'#ff9ed8';ctx.shadowColor=fx.color||'#ff9ed8';ctx.shadowBlur=fx.type==='shockwave'?18:0;ctx.lineWidth=fx.type==='shockwave'?Math.max(1,5*(1-k)):4;ctx.beginPath();ctx.arc(fx.x,fx.y,radius,0,Math.PI*2);ctx.stroke();ctx.lineWidth=fx.type==='shockwave'?1.5:1;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(0,radius*.72),0,Math.PI*2);ctx.stroke();ctx.restore()}if(ultCastFlash>0){ctx.save();ctx.globalAlpha=ultCastFlash*.18;ctx.fillStyle=core?.color||'#fff';ctx.fillRect(0,0,W,H);ctx.restore()}for(const d of damageTexts){ctx.save();ctx.globalAlpha=Math.min(1,d.life/d.max);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=d.crit?'18px Relay,monospace':'13px Relay,monospace';ctx.lineWidth=d.crit?3:2;ctx.strokeStyle='#070914';ctx.strokeText(d.text,d.x,d.y);ctx.fillStyle=d.color;ctx.shadowColor=d.color;ctx.shadowBlur=d.crit?8:0;ctx.fillText(d.text,d.x,d.y);ctx.restore()}ctx.globalAlpha=1;
const playerSprite=coreMedia.art?.get(core?.id)?.body;
if(!playerSprite&&player&&core?.id==='elemental'&&state==='playing'){const t=performance.now()*.001;ctx.save();ctx.translate(player.x,player.y);ctx.globalAlpha=.8;const prismColors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];for(let i=0;i<4;i++){const a=t*.65+i*Math.PI/2,r=player.r+7;ctx.save();ctx.rotate(a);ctx.translate(r,0);ctx.rotate(Math.PI/4);ctx.fillStyle=prismColors[i];ctx.fillRect(-2,-2,4,4);ctx.restore();}ctx.strokeStyle='#ffb9ed';ctx.globalAlpha=.45;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+4,0,Math.PI*2);ctx.stroke();ctx.restore();}if(player&&core){const equippedSignatureId=saveData.equippedVoidWeapons?.[core.id],signatureWeapon=equippedSignatureId?voidWeapons.find(w=>w&&w.id===equippedSignatureId&&w.signatureCoreId===core.id):null;if(signatureWeapon){const t=performance.now()*.001,pulse=.5+.5*Math.sin(t*2),accent=signatureWeapon.color||core.color||'#72f6ff';ctx.save();ctx.translate(player.x,player.y);ctx.globalCompositeOperation='source-over';ctx.strokeStyle=accent;ctx.fillStyle=accent;if(signatureWeapon.id==='prism-paradox'){const prismRing=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];ctx.lineWidth=1.5;for(let i=0;i<4;i++){ctx.beginPath();ctx.strokeStyle=prismRing[i];ctx.globalAlpha=.78+pulse*.12;ctx.arc(0,0,player.r+10+pulse,i*Math.PI/2+t*.18,(i+1)*Math.PI/2+t*.18);ctx.stroke();}ctx.globalAlpha=.28;ctx.strokeStyle='#f7ffff';ctx.lineWidth=.7;ctx.beginPath();ctx.arc(0,0,player.r+12+pulse,0,Math.PI*2);ctx.stroke();}else{ctx.globalAlpha=.22+pulse*.1;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+10+pulse,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.12+pulse*.07;ctx.beginPath();ctx.arc(0,0,player.r+12+pulse,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=.58;for(let i=0;i<3;i++){const a=t*(signatureWeapon.id==='eventide-array'?1.1:.45)+i*Math.PI*2/3,rr=player.r+14+(i%2)*4,x=Math.cos(a)*rr,y=Math.sin(a)*rr;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(signatureWeapon.id==='cinder-oath'||signatureWeapon.id==='blood-dividend'){ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(2,0);ctx.lineTo(0,4);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();}else if(signatureWeapon.id==='stillpoint'){ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.moveTo(0,-3);ctx.lineTo(0,3);ctx.stroke();}else if(signatureWeapon.id==='eventide-array'){ctx.fillRect(-1,-5,2,10);}else if(signatureWeapon.id==='thunderclap-protocol'){ctx.beginPath();ctx.moveTo(-3,-4);ctx.lineTo(1,-1);ctx.lineTo(-2,1);ctx.lineTo(3,4);ctx.stroke();}else if(signatureWeapon.id==='verdant-covenant'){ctx.beginPath();ctx.ellipse(0,0,2,4,a*.25,0,Math.PI*2);ctx.fill();}else if(signatureWeapon.id==='prism-paradox'){const crystal=['#ff9b45','#69eaff','#75f0a5'][i];ctx.fillStyle=crystal;ctx.shadowColor=crystal;ctx.shadowBlur=4;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3,0);ctx.lineTo(1.7,4);ctx.lineTo(0,5);ctx.lineTo(-1.7,4);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.shadowBlur=0;}else{ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(2,0);ctx.lineTo(0,4);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();}ctx.restore();}ctx.restore();}if(core.id==='remielle'&&(player.skillShield||0)>0&&(player.skillShieldHp||0)>0){const t=performance.now()*.012,pulse=.5+.5*Math.sin(t);ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.42+pulse*.48;const aura=ctx.createRadialGradient(player.x,player.y,player.r*.25,player.x,player.y,player.r+34+pulse*8);aura.addColorStop(0,'rgba(255,255,255,.7)');aura.addColorStop(.42,'rgba(255,255,255,.34)');aura.addColorStop(.78,'rgba(255,255,255,.12)');aura.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(player.x,player.y,player.r+39,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.7+pulse*.3;ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=22+pulse*20;ctx.lineWidth=2.2+pulse*1.3;ctx.beginPath();ctx.arc(player.x,player.y,player.r+8+pulse*4,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.55+pulse*.4;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(player.x,player.y,player.r+17+(1-pulse)*5,0,Math.PI*2);ctx.stroke();ctx.restore();}if(state==='playing')drawPrimaryTargetIndicator(getPrimaryAttackTarget());orbSize=(core?.id==='ember'?10:core?.id==='frost'||core?.id==='nova'?6:core?.id==='remielle'?10:7)+(player.evoTier||0)*.65;if((player.lightField||0)>0){ctx.save();const rank=player.lightField,rad=82+rank*20,t=performance.now()*.0015;ctx.globalAlpha=.12+Math.sin(t*2)*.025;ctx.fillStyle='#fff0a8';ctx.beginPath();ctx.arc(player.x,player.y,rad,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.5;ctx.strokeStyle='#fff4c2';ctx.lineWidth=1.2;ctx.setLineDash([3,7]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.arc(player.x,player.y,rad,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<8+rank*3;i++){const a=t*(.35+(i%3)*.1)+i*Math.PI*2/(8+rank*3),rr=rad*(.72+.2*Math.sin(t+i));ctx.globalAlpha=.35+.35*Math.sin(t*2+i);ctx.fillStyle='#fff9df';ctx.beginPath();ctx.arc(player.x+Math.cos(a)*rr,player.y+Math.sin(a)*rr,1+(i%2)*.4,0,Math.PI*2);ctx.fill()}ctx.restore();}if(core.id==='ember'&&(player.skillActive||0)>0){ctx.save();const t=performance.now()*.001,pulse=.5+.5*Math.sin(t*5),radius=78+(player.skillLevel||0)*12;ctx.globalCompositeOperation='lighter';const haze=ctx.createRadialGradient(player.x,player.y,radius-13,player.x,player.y,radius+15);haze.addColorStop(0,'rgba(255,103,35,0)');haze.addColorStop(.48,'rgba(255,91,28,.13)');haze.addColorStop(.72,'rgba(255,172,58,.19)');haze.addColorStop(1,'rgba(255,91,28,0)');ctx.fillStyle=haze;ctx.beginPath();ctx.arc(player.x,player.y,radius+15,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.62+pulse*.22;ctx.strokeStyle='#ff672f';ctx.lineWidth=5;ctx.shadowColor='#ff7b32';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(player.x,player.y,radius,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.92;ctx.strokeStyle='#ffc45b';ctx.lineWidth=1.8;ctx.shadowBlur=0;ctx.beginPath();ctx.arc(player.x,player.y,radius-2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.76;ctx.strokeStyle='#fff0ad';ctx.lineWidth=.8;ctx.setLineDash([2,8]);ctx.lineDashOffset=-t*34;ctx.beginPath();ctx.arc(player.x,player.y,radius-7,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<40;i++){const a=i*Math.PI*2/40+t*(i%2?-.22:.16),f=.5+.5*Math.sin(t*6+i*1.7),inner=radius-4+Math.sin(t*3+i)*2,outer=radius+5+f*(8+(i%4)*2);ctx.globalAlpha=.28+.6*f;ctx.strokeStyle=i%4===0?'#fff5c2':i%2===0?'#ffad43':'#ff5428';ctx.lineWidth=1+(i%3)*.35;ctx.beginPath();ctx.moveTo(player.x+Math.cos(a)*inner,player.y+Math.sin(a)*inner);ctx.quadraticCurveTo(player.x+Math.cos(a+.055)*(outer+4),player.y+Math.sin(a+.055)*(outer+4),player.x+Math.cos(a+.018)*outer,player.y+Math.sin(a+.018)*outer);ctx.stroke();}ctx.restore();}if(core.id==='frost'&&(player.skillShield||0)>0){ctx.save();const fieldRadius=92+(player.skillLevel||0)*10+(player.frostSkillRelic||0)*8;const fieldPulse=.5+.5*Math.sin(performance.now()*.004);const fieldGrad=ctx.createRadialGradient(player.x,player.y,player.r+5,player.x,player.y,fieldRadius);fieldGrad.addColorStop(0,'rgba(100,220,255,0.025)');fieldGrad.addColorStop(.62,'rgba(100,220,255,0.09)');fieldGrad.addColorStop(1,'rgba(100,220,255,0.19)');ctx.fillStyle=fieldGrad;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.68+fieldPulse*.2;ctx.strokeStyle='#8cecff';ctx.lineWidth=2.2;ctx.shadowColor='#8cecff';ctx.shadowBlur=14;ctx.setLineDash([7,5]);ctx.lineDashOffset=-performance.now()*.018;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.22+fieldPulse*.12;ctx.lineWidth=1;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius*.82,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.save();ctx.strokeStyle='#8cecff';ctx.lineWidth=3;ctx.globalAlpha=.65+.25*Math.sin(performance.now()*.015);ctx.shadowColor='#8cecff';ctx.shadowBlur=17;ctx.beginPath();ctx.arc(player.x,player.y,player.r+23+(player.skillLevel||0)*3,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e1ffff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(player.x,player.y,player.r+12,0,Math.PI*2);ctx.stroke();ctx.restore();}if(core.id==='remielle'&&(player.skillActive||0)>0){ctx.save();const t=performance.now()*.004,ring=player.r+17;ctx.globalAlpha=.55+.25*Math.sin(t*1.4);ctx.strokeStyle='#ffbde9';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=12;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(player.x,player.y,ring+Math.sin(t)*2,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=t*.45+i*Math.PI/4,rr=ring+4+Math.sin(t*1.7+i)*2,x=player.x+Math.cos(a)*rr,y=player.y+Math.sin(a)*rr,size=2.3+(i%2)*.6;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/4);ctx.globalAlpha=.55+.4*(.5+.5*Math.sin(t*2+i));ctx.fillStyle='#fff5fc';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.55,0);ctx.lineTo(0,size*1.8);ctx.lineTo(-size*.55,0);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-size*1.1,0);ctx.lineTo(size*1.1,0);ctx.moveTo(0,-size*1.1);ctx.lineTo(0,size*1.1);ctx.strokeStyle='#ffbde9';ctx.lineWidth=.7;ctx.stroke();ctx.restore();}ctx.restore();}}for(const m of skillMissiles){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(Math.atan2(m.vy,m.vx));ctx.fillStyle=m.color||'#ffb84d';ctx.shadowColor=m.color||'#ffb84d';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-3);ctx.lineTo(-2,0);ctx.lineTo(-5,3);ctx.closePath();ctx.fill();ctx.restore();}if(player){let target=nearestTarget(['nature','flash','remielle','nova','elemental'].includes(core?.id)?CORE_TARGET_RANGE:Infinity);let aim=target?Math.atan2(target.y-player.y,target.x-player.x):Math.atan2(movement.headingY,movement.headingX),pulse=.5+.5*Math.sin(performance.now()*.009);ctx.save();ctx.translate(player.x,player.y);if(core?.id==='vengeance'){const t=performance.now()*.004,heat=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));ctx.save();ctx.globalAlpha=.24+heat*.24;ctx.fillStyle='#ff304f';ctx.shadowColor='#ff304f';ctx.shadowBlur=14+heat*20;ctx.beginPath();ctx.arc(0,0,player.r+8+heat*4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ff304f';ctx.lineWidth=1.5+heat;ctx.beginPath();ctx.arc(0,0,player.r+6+Math.sin(t)*2,t,t+Math.PI*1.65);ctx.stroke();if((player.bloodlettingTimer||0)>0){ctx.setLineDash([3,4]);ctx.lineDashOffset=-performance.now()*.025;ctx.strokeStyle='#ffc2cc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,player.r+15,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,player.bloodlettingTimer/8)));ctx.stroke();ctx.setLineDash([]);}if((player.vengeanceUltTimer||0)>0){ctx.strokeStyle='#ffb3c0';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,player.r+19,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,player.vengeanceUltTimer/6)));ctx.stroke();}ctx.restore();}if(state==='portalTransition'&&portalTransition){const flight=Math.max(0,Math.min(1,portalTransition.elapsed/portalTransition.travelDuration)),ease=flight*flight*(3-2*flight),scale=1-.86*ease;ctx.scale(scale,scale);}const hpRatio=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))),shieldNow=Math.max(0,player.skillShieldHp||0)+(core?.id==='vengeance'?Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0):0),shieldRatio=Math.max(0,Math.min(1,shieldNow/Math.max(1,core?.id==='vengeance'?player.maxHp*1.5:(player.skillShieldMax||player.maxHp))));if(core?.id==='elemental'&&(player.elementalEmpowerTimer||0)>0){const t=performance.now()*.0028,pulse=.5+.5*Math.sin(t*2),radius=player.r+17+pulse*3;ctx.save();const aura=ctx.createRadialGradient(0,0,2,0,0,player.r+31);aura.addColorStop(0,'rgba(255,113,205,.22)');aura.addColorStop(.55,'rgba(117,132,255,.10)');aura.addColorStop(1,'rgba(117,132,255,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,player.r+31,0,Math.PI*2);ctx.fill();ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>{const start=t+i*Math.PI*2/ELEMENTAL_CORE_ELEMENTS.length;ctx.beginPath();ctx.arc(0,0,radius,start,start+Math.PI*.28);ctx.strokeStyle=prism.color;ctx.lineWidth=2.2;ctx.shadowColor=prism.color;ctx.shadowBlur=9+pulse*5;ctx.globalAlpha=.72+pulse*.25;ctx.stroke();});ctx.globalAlpha=.4+pulse*.3;ctx.strokeStyle='#ffffff';ctx.shadowColor='#ff71cd';ctx.shadowBlur=16;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+10+pulse*2,0,Math.PI*2);ctx.stroke();ctx.restore();}if(core?.id==='vengeance'&&(player.vengeanceShieldHp||0)>0){ctx.save();const p=.5+.5*Math.sin(performance.now()*.012);ctx.globalAlpha=.58+p*.22;ctx.strokeStyle='#ff304f';ctx.fillStyle='rgba(255,48,79,.09)';ctx.shadowColor='#ff304f';ctx.shadowBlur=20;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,player.r+14+p*2,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffc2cc';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+9,0,Math.PI*2);ctx.stroke();ctx.restore();}if(shieldNow>0&&core?.id!=='remielle'){ctx.save();ctx.globalAlpha=.3+.12*Math.sin(performance.now()*.009);ctx.strokeStyle='#8cecff';ctx.fillStyle='rgba(140,236,255,.08)';ctx.shadowColor='#72dfff';ctx.shadowBlur=20;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,player.r+12,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
if(!playerSprite){
 ctx.strokeStyle=core?.id==='nova'?'#ff9a59':(core?.color||'#72f6ff');ctx.lineWidth=core?.id==='nova'?1.5:1;ctx.globalAlpha*=.45+pulse*.35;ctx.beginPath();ctx.arc(0,0,player.r+4+pulse*2,0,Math.PI*2);ctx.stroke();
}
ctx.globalAlpha=player.inv>0&&Math.floor(performance.now()/75)%2===0?.4:1;
if(!playerSprite&&core?.id==='nova'){
// Aether's binary singularity: pale-gold photon rings with near-white highlights.
const t=performance.now()*.001,orbit=t*.72,pulse=.5+.5*Math.sin(t*2);
const sep=player.r*.58,br=player.r*.57,rx=player.r+29,ry=player.r+7;
ctx.save();ctx.globalCompositeOperation='source-over';
// Rear accretion arcs: a crisp bright line plus a wider translucent halo.
ctx.globalAlpha=.22+.10*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=7;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,Math.PI,Math.PI*2);ctx.stroke();
ctx.globalAlpha=.96;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.4;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,Math.PI,Math.PI*2);ctx.stroke();
ctx.globalAlpha=.95;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;
ctx.beginPath();ctx.ellipse(0,0,rx-5,ry-2,-.08,Math.PI,Math.PI*2);ctx.stroke();
for(let i=0;i<2;i++){
 const x=(i===0?1:-1)*Math.cos(orbit)*sep,y=(i===0?1:-1)*Math.sin(orbit)*sep*.42;
 // Black event horizons with layered pale-gold photon rings.
 ctx.globalAlpha=.18+.08*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=5;
 ctx.beginPath();ctx.arc(x,y,br+1.2,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=1;ctx.fillStyle='#000000';ctx.beginPath();ctx.arc(x,y,br,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=i===0?'#ffffff':'#fff0a6';ctx.lineWidth=1.35+pulse*.25;
 ctx.beginPath();ctx.arc(x,y,br+1,0,Math.PI*2);ctx.stroke();
}
ctx.globalAlpha=.24+.10*pulse;ctx.strokeStyle='#fff7cf';ctx.lineWidth=7;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,0,Math.PI);ctx.stroke();
ctx.globalAlpha=.98;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.5;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,0,Math.PI);ctx.stroke();
ctx.globalAlpha=.98;ctx.strokeStyle='#fff7cf';ctx.lineWidth=1;
ctx.beginPath();ctx.ellipse(0,0,rx-5,ry-2,-.08,0,Math.PI);ctx.stroke();
// Four tiny moving points; no per-frame glow or gradient allocations.
for(let i=0;i<4;i++){
 const a=orbit*1.7+i*Math.PI/2,x=Math.cos(a)*(player.r+17),y=Math.sin(a)*(player.r+5);
 ctx.globalAlpha=.5+.35*Math.sin(t*3+i);ctx.fillStyle=i%2?'#fff0a6':'#ffffff';ctx.fillRect(x-1,y-1,2,2);
}
ctx.restore();
}
if(!playerSprite&&core?.id==='frost'){ctx.strokeStyle='#8cecff';ctx.globalAlpha=.8;for(let i=0;i<4;i++){let a=performance.now()*.001+i*Math.PI/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*11,Math.sin(a)*11);ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);ctx.stroke()}ctx.globalAlpha=1;}if(core?.id==='ember'&&(player.evoTier||0)>0){const t=performance.now()*.004;ctx.save();ctx.globalAlpha=.55+.2*Math.sin(t);ctx.strokeStyle='#ff9b45';ctx.fillStyle='#ff6b35';ctx.shadowColor='#ff6b35';ctx.shadowBlur=12+player.evoTier*3;for(let i=0;i<4+player.evoTier*2;i++){const a=t+i*Math.PI*2/(4+player.evoTier*2),inner=orbSize+3,outer=inner+5+player.evoTier*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.quadraticCurveTo(Math.cos(a+.16)*outer*1.2,Math.sin(a+.16)*outer*1.2,Math.cos(a)*outer,Math.sin(a)*outer);ctx.quadraticCurveTo(Math.cos(a-.12)*outer*.8,Math.sin(a-.12)*outer*.8,Math.cos(a)*inner,Math.sin(a)*inner);ctx.fill();}ctx.restore();}if(core?.id==='frost'&&(player.evoTier||0)>0){ctx.save();ctx.strokeStyle='#aaf3ff';ctx.fillStyle='rgba(150,235,255,.28)';ctx.shadowColor='#8cecff';ctx.shadowBlur=8+player.evoTier*3;for(let i=0;i<4+player.evoTier*2;i++){const a=performance.now()*.0005+i*Math.PI*2/(4+player.evoTier*2),rr=player.r+5+player.evoTier*2;ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-3-player.evoTier);ctx.lineTo(3+player.evoTier,0);ctx.lineTo(0,3+player.evoTier);ctx.lineTo(-3-player.evoTier,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}if(core?.id==='nova'&&(player.sideCannons||0)>0){
 const emitterCount=Math.max(1,Math.min(2,player.sideCannons||0)),t=performance.now()*.001;
 // Side Cannon emitters are tiny event horizons embedded in Aether's rim.
 // Each perk rank adds one emitter, placed at the edge where its beam exits.
 const emitterAngles=Array.from({length:emitterCount},(_,i)=>t*1.4+i*Math.PI*2/emitterCount);
 for(let i=0;i<emitterCount;i++){
  const a=emitterAngles[i],rr=player.r+2.5,x=Math.cos(a)*rr,y=Math.sin(a)*rr,pulse=.5+.5*Math.sin(t*8+i*2.1);
  ctx.save();ctx.translate(x,y);
  const glow=ctx.createRadialGradient(0,0,1,0,0,7+pulse*1.5);
  glow.addColorStop(0,'rgba(255,255,255,.95)');glow.addColorStop(.28,'rgba(255,231,160,.72)');glow.addColorStop(.62,'rgba(255,190,92,.2)');glow.addColorStop(1,'rgba(255,190,92,0)');
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,7+pulse*1.5,0,Math.PI*2);ctx.fill();
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#02030a';ctx.strokeStyle='#ffe7a0';ctx.lineWidth=.8;ctx.shadowColor='#fff0ad';ctx.shadowBlur=5+pulse*4;
  ctx.beginPath();ctx.arc(0,0,2.6,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,246,205,.95)';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(0,0,4.2,1.5,t*.8+i,0,Math.PI*2);ctx.stroke();
  ctx.restore();
 }
}
if(core?.id==='nova'&&(player.evoTier||0)>0){ctx.save();ctx.strokeStyle='#ff9a59';ctx.shadowColor='#ff9a59';ctx.shadowBlur=0;ctx.lineWidth=1+player.evoTier*.25;for(let i=0;i<player.evoTier;i++){ctx.globalAlpha=.6-i*.08;ctx.beginPath();ctx.ellipse(0,0,player.r+7+i*5,player.r+3+i*4,performance.now()*.0007*(i%2?1:-1),0,Math.PI*2);ctx.stroke();}ctx.restore();}if(core?.id==='nature'&&(player.evoTier||0)>0){const tier=Math.min(4,player.evoTier),t=performance.now()*.001;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const ringR=player.r+7+tier*2.5;ctx.globalAlpha=.58+tier*.07;ctx.strokeStyle='#70e58a';ctx.shadowColor='#4cff82';ctx.shadowBlur=8+tier*4;ctx.lineWidth=1+tier*.35;ctx.setLineDash(tier>=2?[3,4]:[2,5]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.arc(0,0,ringR,t*.45,t*.45+Math.PI*1.72);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.85;for(let i=0;i<2+tier*2;i++){const a=-t*(.45+tier*.08)+i*Math.PI*2/(2+tier*2),inner=player.r+2,outer=player.r+8+tier*3;ctx.save();ctx.rotate(a);ctx.translate((inner+outer)*.5,0);ctx.rotate(Math.PI/2);ctx.fillStyle=i%2?'#b8ff9d':'#55d979';ctx.shadowColor='#70e58a';ctx.shadowBlur=7+tier*2;ctx.beginPath();ctx.moveTo(0,-(4+tier));ctx.quadraticCurveTo(5+tier,-1,0,5+tier);ctx.quadraticCurveTo(-5-tier,-1,0,-(4+tier));ctx.fill();ctx.strokeStyle='#d9ffd0';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-(3+tier));ctx.lineTo(0,3+tier);ctx.stroke();ctx.restore();}if(tier>=2){ctx.globalAlpha=.65;ctx.strokeStyle='#c5ffad';ctx.lineWidth=1.1;for(let i=0;i<4;i++){const a=t*.35+i*Math.PI/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*(player.r+2),Math.sin(a)*(player.r+2));ctx.quadraticCurveTo(Math.cos(a+.35)*(player.r+13+tier*2),Math.sin(a+.35)*(player.r+13+tier*2),Math.cos(a+.55)*(player.r+17+tier*2),Math.sin(a+.55)*(player.r+17+tier*2));ctx.stroke();}}if(tier>=3){for(let i=0;i<tier+2;i++){const a=-t*.8+i*Math.PI*2/(tier+2),rr=player.r+17+Math.sin(t*2+i)*3;ctx.globalAlpha=.55+.35*Math.sin(t*2+i);ctx.fillStyle='#e2ffd1';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(Math.cos(a)*rr,Math.sin(a)*rr,1.2+(tier-2)*.35,0,Math.PI*2);ctx.fill();}}if(tier>=4){ctx.globalAlpha=.8;ctx.strokeStyle='#e0ffc7';ctx.lineWidth=1.2;ctx.shadowBlur=15;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.18,inner=player.r+8,outer=player.r+20+(i%2)*4;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a+.12)*outer,Math.sin(a+.12)*outer);ctx.stroke();}}ctx.restore();}
if(!playerSprite&&core?.id==='flash'){const t=performance.now()*.006;ctx.save();ctx.rotate(t*.18);ctx.strokeStyle='#ffe875';ctx.shadowColor='#ffe875';ctx.shadowBlur=13;ctx.lineWidth=1.8;for(let i=0;i<3;i++){const a=i*Math.PI*2/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*5,Math.sin(a)*5);ctx.lineTo(Math.cos(a+.18)*15,Math.sin(a+.18)*15);ctx.lineTo(Math.cos(a-.12)*21,Math.sin(a-.12)*21);ctx.stroke();ctx.beginPath();ctx.arc(Math.cos(a)*17,Math.sin(a)*17,2.1,0,Math.PI*2);ctx.fillStyle='#fffbd0';ctx.fill();}ctx.restore();ctx.fillStyle='#fff';ctx.shadowColor='#ffe875';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(6,-2);ctx.lineTo(2,1);ctx.lineTo(7,8);ctx.lineTo(-2,3);ctx.lineTo(1,0);ctx.lineTo(-5,-4);ctx.closePath();ctx.fill();}// Ensure Frost and Nature have a solid, colored core beneath their detail effects.
if(!playerSprite&&(core?.id==='frost'||core?.id==='nature')){
 const frost=core.id==='frost';
 const fill=ctx.createRadialGradient(-orbSize*.28,-orbSize*.32,orbSize*.08,0,0,orbSize*1.08);
 if(frost){fill.addColorStop(0,'#ffffff');fill.addColorStop(.28,'#e5fdff');fill.addColorStop(.58,'#8deaff');fill.addColorStop(.82,'#42b9e2');fill.addColorStop(1,'#145b91');}
 else{fill.addColorStop(0,'#e7ffd9');fill.addColorStop(.38,'#8bed9a');fill.addColorStop(.78,'#35b866');fill.addColorStop(1,'#176c48');}
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.shadowBlur=0;
 ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,orbSize,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=frost?'#d7fbff':'#baffad';ctx.lineWidth=1.15;ctx.stroke();ctx.restore();
}
// Keep the portrait upright as aim changes. Preserve the surrounding
// evolution, shield and ability effects and the original collision radius.
const useSprite=playerSprite && !(core.id==='nova'&&skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0));
if(useSprite)combatVisuals.drawBody(ctx,playerSprite,core,orbSize+8,dash>0);
ctx.rotate(aim);
if(!useSprite&&core?.id==='elemental'){const grad=ctx.createLinearGradient(-orbSize,-orbSize,orbSize,orbSize);ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>grad.addColorStop(i/(ELEMENTAL_CORE_ELEMENTS.length-1),prism.color));ctx.fillStyle=grad;ctx.shadowColor='#ff71cd';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(0,-orbSize-2);ctx.lineTo(orbSize*.92,orbSize*.72);ctx.lineTo(-orbSize*.92,orbSize*.72);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,1.4,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}else if(!useSprite&&core?.id==='flash'){ctx.fillStyle='#fff8bb';ctx.shadowColor='#ffe875';ctx.shadowBlur=16;ctx.beginPath();ctx.moveTo(0,-orbSize-3);ctx.lineTo(orbSize*.7,-orbSize*.1);ctx.lineTo(orbSize*.1,orbSize*.25);ctx.lineTo(orbSize,orbSize+3);ctx.lineTo(-orbSize*.35,orbSize*.3);ctx.lineTo(-orbSize*.05,0);ctx.lineTo(-orbSize,-orbSize*.5);ctx.closePath();ctx.fill();}else if(core?.id==='remielle'){const t=performance.now()*.001;const evo=Math.max(0,player.evoTier||0),starCount=Math.min(12,2+evo*2),starSize=2.2+Math.min(4,evo*.45),shard=orbSize*(1+Math.min(1.1,evo*.09));if(!useSprite){ctx.save();ctx.rotate(t*.32);ctx.shadowColor='#ff9ed8';ctx.shadowBlur=18;ctx.fillStyle='#fff0fb';ctx.strokeStyle='#ff9ed8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-shard*1.25);ctx.lineTo(shard*.42,-shard*.24);ctx.lineTo(shard,0);ctx.lineTo(shard*.28,shard*.25);ctx.lineTo(0,shard*1.05);ctx.lineTo(-shard*.3,shard*.28);ctx.lineTo(-shard,0);ctx.lineTo(-shard*.35,-shard*.25);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}for(let si=0;si<starCount;si++){const a=t*(1.05+si%3*.22)+si*Math.PI*2/starCount;const orbit=orbSize*(1.75+((si%2)*.5)+evo*.08);const sx=Math.cos(a)*orbit,sy=Math.sin(a)*orbit*.78;const pulse=.75+.25*Math.sin(t*5+si);ctx.save();ctx.translate(sx,sy);ctx.rotate(-a+t*.4);ctx.globalAlpha=.65+.35*pulse;ctx.fillStyle=si%3===0?'#fff':'#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=7+evo;ctx.beginPath();ctx.moveTo(0,-starSize*1.7*pulse);ctx.lineTo(starSize*.42,0);ctx.lineTo(0,starSize*1.7*pulse);ctx.lineTo(-starSize*.42,0);ctx.lineTo(0,-starSize*1.7*pulse);ctx.fill();ctx.beginPath();ctx.moveTo(-starSize*1.25*pulse,0);ctx.lineTo(0,-starSize*.38);ctx.lineTo(starSize*1.25*pulse,0);ctx.lineTo(0,starSize*.38);ctx.closePath();ctx.fill();ctx.restore();}}else if(!useSprite&&core?.id==='nova'){
const t=performance.now()*.001;
if(skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0)){
 ctx.save();const pulse=.5+.5*Math.sin(t*3),r=orbSize+3+player.r*.3;
 ctx.globalAlpha=.28+.12*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,r*3.9,r*1.2,t*.25,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.9;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(0,0,r*3.9,r*1.2,t*.25,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.6;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(0,0,r*2.7,r*.78,-t*.35,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,r*1.35,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff7cf';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,r*1.38,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<8;i++){const a=-t*1.4+i*Math.PI/4,rr=r*(2.05+(i%2)*.28);ctx.globalAlpha=.55+.3*Math.sin(t*4+i);ctx.fillStyle=i%2?'#fff0a6':'#ffffff';ctx.fillRect(Math.cos(a)*rr-1,Math.sin(a)*rr*.38-1,2,2);}
 ctx.restore();
}else{
 const sep=orbSize*.48,br=orbSize*.52;ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.2;ctx.strokeStyle='#fff0a6';ctx.lineWidth=4;
 for(let i=0;i<2;i++){const a=t*.72+i*Math.PI,x=Math.cos(a)*sep,y=Math.sin(a)*sep*.4;ctx.beginPath();ctx.arc(x,y,br+1.2,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=1;for(let i=0;i<2;i++){const a=t*.72+i*Math.PI,x=Math.cos(a)*sep,y=Math.sin(a)*sep*.4;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(x,y,br,0,Math.PI*2);ctx.fill();ctx.strokeStyle=i===0?'#ffffff':'#fff0a6';ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(x,y,br+.65,0,Math.PI*2);ctx.stroke();}ctx.restore();
}
}else if(core?.id==='ember'){
ctx.save();ctx.globalCompositeOperation='lighter';
if(!useSprite){
const pulse=.5+.5*Math.sin(performance.now()*.004);
const glow=ctx.createRadialGradient(0,0,orbSize*.12,0,0,orbSize*2.15);
glow.addColorStop(0,'rgba(255,255,220,1)');
glow.addColorStop(.22,'rgba(255,194,91,.78)');
glow.addColorStop(.52,'rgba(255,126,43,.28)');
glow.addColorStop(1,'rgba(255,90,24,0)');
ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,orbSize*2.15,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=.75+pulse*.2;ctx.strokeStyle='#ff9c65';ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,orbSize*(1.22+pulse*.04),0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=1;ctx.fillStyle='#ff9c65';ctx.beginPath();ctx.arc(0,0,orbSize,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.arc(-orbSize*.12,-orbSize*.12,orbSize*.72,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.arc(-orbSize*.16,-orbSize*.16,orbSize*.4,0,Math.PI*2);ctx.fill();
}
// Lightweight cinders: fewer particles, no per-particle canvas shadow blur.
const emberTime=combatVisuals.time;
for(let i=0;i<(reducedMotion.matches?0:useSprite?3:7);i++){
 const drift=(emberTime*(.18+(i%3)*.045)+i*.173)%1;
 const angle=i*2.399963+emberTime*(i%2?.18:-.13);
 const radius=orbSize*(1.3+drift*1.05);
 const px=Math.cos(angle)*radius;
 const py=Math.sin(angle)*radius*.82-drift*orbSize*.4;
 const size=(i%3===0?1.55:1)*(1-drift*.3);
 ctx.globalAlpha=.62*(1-drift)*(.8+.2*Math.sin(emberTime*6+i));
 ctx.fillStyle=i%3===0?'#fff0ad':i%3===1?'#ffb34b':'#ff7433';
 ctx.beginPath();ctx.arc(px,py,size,0,Math.PI*2);ctx.fill();
}
ctx.globalAlpha=1;
ctx.restore();}
if(player.evoTier>0){ctx.strokeStyle=core?.color||'#fff';ctx.lineWidth=1.5;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(0,0,orbSize+4+(player.evoTier%2),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='7px monospace';ctx.textAlign='center';ctx.fillText('+'+player.evoTier,0,-orbSize-7);}const aimStarColor=core?.id==='ember'?'#ffcf78':core?.id==='frost'?'#aaf3ff':core?.id==='nova'?'#ffb477':core?.id==='nature'?'#a7ffb4':core?.id==='elemental'?'#ffffff':core?.id==='vengeance'?'#ff9aaa':core?.id==='flash'?'#fff2a8':'#ffbde9';const tip=orbSize+(useSprite?9:5),p=.8+.2*Math.sin(performance.now()*.012);ctx.save();ctx.translate(tip,0);ctx.rotate(performance.now()*.003);ctx.globalAlpha=.85+.15*p;ctx.fillStyle='#fff';ctx.strokeStyle=aimStarColor;ctx.lineWidth=.8;ctx.shadowColor=aimStarColor;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(0,-3.8*p);ctx.lineTo(1.25,0);ctx.lineTo(0,3.8*p);ctx.lineTo(-1.25,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-2.5,0);ctx.lineTo(2.5,0);ctx.moveTo(0,-2.5);ctx.lineTo(0,2.5);ctx.stroke();ctx.restore();ctx.shadowBlur=0;ctx.restore();
if(!playerSprite){ctx.strokeStyle=(core?.color||'#5ce9ff')+'77';ctx.beginPath();ctx.arc(player.x,player.y,player.r+5,0,Math.PI*2);ctx.stroke();}
// Compact health/shield bars float above the player; no numbers and no circular health indicator.
const barW=34,barH=4,barX=Math.round(player.x-barW/2),barY=Math.round(player.y-player.r-15);
ctx.save();ctx.shadowBlur=0;ctx.fillStyle='rgba(5,8,18,.9)';ctx.fillRect(barX-1,barY-1,barW+2,barH+5);ctx.fillStyle='#283044';ctx.fillRect(barX,barY,barW,barH);ctx.fillStyle=hpRatio<.3?'#ff405f':'#ff709d';ctx.fillRect(barX,barY,barW*hpRatio,barH);ctx.fillStyle='#283044';ctx.fillRect(barX,barY+barH+1,barW,2);if(shieldNow>0){ctx.fillStyle='#ffffff';ctx.fillRect(barX,barY+barH+1,barW*shieldRatio,2);if(core?.id==='vengeance'){ctx.save();ctx.font='bold 7px monospace';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='#ffd4dc';ctx.shadowColor='#ff304f';ctx.shadowBlur=4;ctx.fillText('+'+Math.ceil(shieldNow),player.x,barY-2);ctx.restore();}}ctx.restore();drawDashChargeDiamonds();}
if(state==='collapse'&&blackHole){ctx.save();ctx.textAlign='center';if(blackHole.isObjectiveClear){const t=Math.max(0,Math.min(1,Number.isFinite(collapseAge)?collapseAge/1.15:0)),ease=1-Math.pow(1-t,3),pulse=Math.max(24,24+ease*Math.max(1,Number.isFinite(W)?W:1,Number.isFinite(H)?H:1)*.62);let accent='#72f6ff',headline='OBJECTIVE COMPLETE',subline='ROUTE STABILIZED';if(clearFxType==='defense'){accent='#83ffc5';headline='DEFENSE SUCCESSFUL';subline='VESSEL SECURED'}else if(clearFxType==='cargo'){accent='#ffe38a';headline='CARGO DELIVERED';subline='TRANSFER COMPLETE'}else if(clearFxType==='survival'){accent='#72f6ff';headline='SURVIVAL CONFIRMED';subline='THREAT WINDOW CLOSED'}else if(clearFxType==='horde'||clearFxType==='ambush'){accent='#ff9ed8';headline='HOSTILES ELIMINATED';subline='COMBAT ZONE SECURE'}ctx.globalAlpha=.10+(1-t)*.16;ctx.fillStyle=accent;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.strokeStyle=accent;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.globalAlpha=Math.max(.08,.72-t*.62-i*.14);ctx.beginPath();ctx.arc(W/2,H/2,Math.max(1,pulse-i*34),0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;ctx.lineWidth=3;ctx.beginPath();ctx.arc(W/2,H/2,Math.max(8,54-t*18),-Math.PI*.8,-Math.PI*.8+Math.PI*2*t);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W/2-15,H/2);ctx.lineTo(W/2-4,H/2+12);ctx.lineTo(W/2+20,H/2-17);ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.fillText(headline,W/2,36);ctx.fillStyle=accent;ctx.font='bold 10px monospace';ctx.fillText(subline,W/2,H-20)}else{const t=Math.max(0,Math.min(1,collapseAge/2.45)),ease=1-Math.pow(1-t,3),coreR=Math.max(1,blackHole.r||1),cx=blackHole.x,cy=blackHole.y;ctx.globalAlpha=.025+(1-t)*.13;ctx.fillStyle='#b28cff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;const flash=Math.max(0,1-t*4.5);if(flash>0){const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(8,coreR+ease*100));glow.addColorStop(0,`rgba(255,255,255,${flash*.9})`);glow.addColorStop(.16,`rgba(210,190,255,${flash*.55})`);glow.addColorStop(1,'rgba(150,100,255,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,Math.max(8,coreR+ease*100),0,Math.PI*2);ctx.fill()}ctx.save();ctx.translate(cx,cy);ctx.rotate(collapseAge*1.7);ctx.globalAlpha=Math.max(0,1-t*.9);const debrisCount=18;for(let i=0;i<debrisCount;i++){const a=i*Math.PI*2/debrisCount,travel=coreR+ease*(45+(i%5)*17),x=Math.cos(a)*travel,y=Math.sin(a)*travel*.72;ctx.save();ctx.translate(x,y);ctx.rotate(a+collapseAge*(i%2?2:-2));ctx.fillStyle=['#ffffff','#d9c2ff','#9b82ff','#72f6ff'][i%4];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-2,-5-(i%4));ctx.lineTo(3,0);ctx.lineTo(-1,6+(i%3));ctx.closePath();ctx.fill();ctx.restore()}ctx.restore();ctx.globalAlpha=Math.max(0,1-t*1.6);ctx.strokeStyle='#f4eaff';ctx.shadowColor='#c9a7ff';ctx.shadowBlur=22;ctx.lineWidth=2.5*(1-t)+.5;ctx.beginPath();ctx.arc(cx,cy,Math.max(1,coreR+ease*115),0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.fillText('SINGULARITY COLLAPSING',W/2,36)}ctx.restore()}if(state==='start'){ctx.fillStyle='#fff';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(state==='start'?'VOID PROTOCOL · CAMPAIGN READY':'CHOOSE A CORE TO BEGIN',W/2,H-24)}else if(state==='collapse'){ctx.fillStyle=blackHole?.isObjectiveClear?'#72f6ff':'#d8c5ff';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(blackHole?.isObjectiveClear?(clearFxType==='defense'?'DEFENSE COMPLETE · ROUTE STABILIZING':clearFxType==='cargo'?'CARGO DELIVERED · ROUTE STABILIZING':clearFxType==='survival'?'SURVIVAL COMPLETE · ROUTE STABILIZING':(clearFxType==='horde'||clearFxType==='ambush')?'HOSTILES ELIMINATED · ROUTE STABILIZING':'OBJECTIVE COMPLETE · ROUTE STABILIZING'):'SINGULARITY DESTROYED · STABILIZING WORMHOLES…',W/2,H-20)}else if(state==='portal'){/* Portal guidance is already shown in the notification box. */}
if(state==='levelup'){ctx.fillStyle='#ffb5df';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText('LEVEL UP · SELECT A PERK',W/2,H-20)}if(state==='upgrade'){ctx.fillStyle='#ffe38a';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText('ANOMALY COLLAPSED · SELECT EVOLUTION',W/2,H-20)}
if(state==='portal'&&portals.length&&player){
 const label=shards+' VOID SHARDS',y=player.y+player.r+25;
 ctx.save();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px monospace';
 const width=ctx.measureText(label).width+40;
 ctx.fillStyle='rgba(7,9,20,.92)';ctx.strokeStyle='rgba(255,227,138,.9)';ctx.lineWidth=1;
 ctx.fillRect(player.x-width/2,y-11,width,22);
 ctx.strokeRect(player.x-width/2,y-11,width,22);
 ctx.fillStyle='#ffe38a';
 const x=player.x-width/2+15;
 if(!drawIcon(ctx,'shards',x,y,16))ctx.fillText('⬡',x,y);
 ctx.fillText(label,player.x+9,y);
 ctx.restore();
}
// Nature vine attack visuals and binding coils.
for(const fx of skillFx){if(fx.type==='aetherTwinBeam'){
 combatVisuals.streak(ctx,'nova',fx.x1,fx.y1,fx.x2,fx.y2,fx.life/fx.max);
 ctx.save();const alpha=Math.max(0,fx.life/fx.max);ctx.globalAlpha=alpha;ctx.strokeStyle=fx.color||'#ffe7a0';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=7;ctx.lineCap='round';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx.x1,fx.y1);ctx.lineTo(fx.x2,fx.y2);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#090b12';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(fx.x1,fx.y1);ctx.lineTo(fx.x2,fx.y2);ctx.stroke();ctx.restore();}else if(['aetherStasis','aetherWell','aetherUltWell','aetherBlackSun','aetherCollapse'].includes(fx.type)){drawAetherSingularity(fx);}else if(fx.type==='levelUpHalo'){ctx.save();const p=1-Math.max(0,fx.life/fx.max);ctx.globalAlpha=Math.sin(Math.PI*p)*.9;ctx.strokeStyle='#ffd76a';ctx.shadowColor='#ffc857';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p*.55);ctx.beginPath();ctx.arc(fx.x,fx.y,fx.r+p*48,0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='bossSummonPulse'||fx.type==='bossShieldPulse'){ctx.save();const f=Math.max(0,fx.life/fx.max),progress=1-f;ctx.globalAlpha=f*.9;ctx.strokeStyle=fx.color||'#a8f6ff';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.lineWidth=fx.type==='bossShieldPulse'?3:2;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,fx.radius*(.35+progress*.8)),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=f*.35;ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,fx.radius*progress*.8),0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='natureRay'){
 combatVisuals.streak(ctx,'nature',fx.x,fx.y,fx.tx,fx.ty,fx.life/fx.max);
 ctx.save();const fade=Math.max(0,fx.life/fx.max);const dx=fx.tx-fx.x,dy=fx.ty-fx.y,angle=Math.atan2(dy,dx);ctx.globalAlpha=fade;ctx.lineCap='round';ctx.shadowColor='#39ff79';ctx.shadowBlur=10;ctx.strokeStyle='rgba(32,112,48,.48)';ctx.lineWidth=fx.width*2;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.shadowBlur=5;ctx.strokeStyle='#39ff79';ctx.lineWidth=fx.width*.7;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#d2ffda';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();for(let n=1;n<=13;n++){const t=n/14,x=fx.x+dx*t,y=fx.y+dy*t,side=n%2?1:-1;ctx.save();ctx.translate(x,y);ctx.rotate(angle+side*.85);ctx.fillStyle=n%2?'#77f58b':'#c9ffd1';ctx.beginPath();ctx.ellipse(side*(fx.width*.55),0,2,7,side*.35,0,Math.PI*2);ctx.fill();ctx.restore()}ctx.restore();}else if(fx.type==='natureMuzzle'){ctx.save();const f=Math.max(0,fx.life/fx.max);ctx.globalAlpha=f;ctx.translate(fx.x,fx.y);ctx.shadowColor='#39ff79';ctx.shadowBlur=18;ctx.strokeStyle='#baffca';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,fx.radius*(1.25-f*.25),0,Math.PI*2);ctx.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2+performance.now()*.008;ctx.fillStyle=i%2?'#39ff79':'#c8ffd5';ctx.beginPath();ctx.ellipse(Math.cos(a)*fx.radius*.7,Math.sin(a)*fx.radius*.7,2.5,5,a,0,Math.PI*2);ctx.fill();}ctx.restore();}else if(fx.type==='natureVine'){
 combatVisuals.streak(ctx,'nature',fx.x,fx.y,fx.tx,fx.ty,fx.life/fx.max);
 ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.strokeStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=5;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(fx.x,fx.y);const mx=(fx.x+fx.tx)/2,my=(fx.y+fx.ty)/2;ctx.quadraticCurveTo(mx+Math.sin(performance.now()*.03)*9,my+Math.cos(performance.now()*.025)*9,fx.tx,fx.ty);ctx.stroke();ctx.strokeStyle='#c7ffd0';ctx.lineWidth=.85;ctx.stroke();ctx.restore();}else if(fx.type==='vineImpact'){ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.strokeStyle='#c7ffd0';ctx.shadowColor='#70e58a';ctx.shadowBlur=14;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(fx.x,fx.y,fx.radius*(1-fx.life/fx.max*.35),0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='vineLeaf'){ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.translate(fx.x,fx.y);ctx.rotate(performance.now()*.006);ctx.fillStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=7;ctx.beginPath();ctx.ellipse(0,0,3,7,.6,0,Math.PI*2);ctx.fill();ctx.restore();}}
// Side Cannons are represented visually as small companion stars matching the selected core.
if(player&&core&&(player.sideCannons||0)>0&&['playing','paused','portal','collapse','levelup','upgrade','shop'].includes(state)){
 ctx.save();
 const count=Math.min(4,Math.max(2,(player.sideCannons||0)*2));
 const color=core.color||({ember:'#ff9c65',frost:'#8cecff',nova:'#fff0a6',remielle:'#ff9ed8',nature:'#70e58a',flash:'#ffe875',elemental:'#ff71cd',vengeance:'#ff304f'}[core.id]||'#72f6ff');
 const time=performance.now()*.001;
 for(let i=0;i<count;i++){
  const a=time*1.25+i*Math.PI*2/count;
  const orbit=player.r+11+Math.sin(time*2+i)*1.5;
  const x=player.x+Math.cos(a)*orbit,y=player.y+Math.sin(a)*orbit;
  const size=2.8+Math.sin(time*4+i*1.7)*.45;
  ctx.save();ctx.translate(x,y);ctx.rotate(time*1.8+i);
  ctx.globalAlpha=.78+Math.sin(time*3+i)*.18;ctx.shadowColor=color;ctx.shadowBlur=10;ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.55,-size*.35);ctx.lineTo(size*1.55,0);ctx.lineTo(size*.45,size*.35);ctx.lineTo(0,size*1.8);ctx.lineTo(-size*.45,size*.35);ctx.lineTo(-size*1.55,0);ctx.lineTo(-size*.55,-size*.35);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff';ctx.globalAlpha*=.8;ctx.beginPath();ctx.arc(0,0,.8,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();
}
// Elemental Q mini-cores persist between rooms and orbit the player while firing at nearby threats.
if(elementalSummons.length&&player&&state==='playing'){for(const d of elementalSummons){ctx.save();ctx.strokeStyle=d.color+'55';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(d.x,d.y);ctx.stroke();ctx.translate(d.x,d.y);ctx.shadowColor=d.color;ctx.shadowBlur=d.buffTimer>0?24:13;ctx.fillStyle=d.color;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(8,0);ctx.lineTo(0,9);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.rotate(performance.now()*.002);ctx.fillStyle='#ffffff';ctx.fillRect(-2,-2,4,4);if(d.buffTimer>0){ctx.globalAlpha=.85;ctx.strokeStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,13+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}ctx.restore();}}
// Nature Core companion sprites and tether glows are drawn above combat entities for clear readability.
if(core?.id==='nature'&&player&&state==='playing'){for(const d of natureDrones){ctx.save();ctx.strokeStyle=d.type==='support'?'rgba(112,229,138,.22)':'rgba(181,255,192,.16)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(d.x,d.y);ctx.stroke();ctx.restore();ctx.save();ctx.translate(d.x,d.y);if((d.empowerTimer||0)>0){ctx.save();const auraPulse=.5+.5*Math.sin(performance.now()*.009+d.angle);ctx.globalAlpha=.18+.10*auraPulse;ctx.fillStyle='#9dffb0';ctx.shadowColor='#8aff9f';ctx.shadowBlur=24;ctx.beginPath();ctx.arc(0,0,22+2*auraPulse,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.strokeStyle='#e2ffe7';ctx.shadowBlur=20;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18+3*auraPulse,0,Math.PI*2);ctx.stroke();ctx.restore();}if((player.natureUltBuffTimer||0)>0){ctx.save();ctx.globalAlpha=.5+.25*Math.sin(performance.now()/100+d.angle);ctx.shadowBlur=24;ctx.shadowColor='#70ff91';ctx.strokeStyle='#9dffb0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15+2*Math.sin(performance.now()/130+d.angle),0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(70,255,120,.14)';ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.rotate((d.angle||0)*.4);ctx.shadowBlur=(player.natureUltBuffTimer||0)>0?27:16;ctx.shadowColor=d.type==='support'?'#70e58a':'#b5ffc0';ctx.fillStyle=d.type==='support'?'#2e9d58':'#70e58a';ctx.strokeStyle='#d7ffe0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(9,0);ctx.lineTo(0,10);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#effff0';ctx.beginPath();ctx.arc(0,0,2.5,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();ctx.translate(d.x,d.y);ctx.fillStyle='#10261b';ctx.fillRect(-11,-18,22,4);ctx.fillStyle='#83ff9e';ctx.fillRect(-10,-17,20*Math.max(0,d.hp/d.maxHp),2);ctx.strokeStyle='#d7ffe0';ctx.lineWidth=.7;ctx.strokeRect(-11,-18,22,4);ctx.restore();}}
// Portal flight, warp streaks, and full-scene transition fades.
if(portalTransition){
 const tr=portalTransition,travel=Math.max(0,Math.min(1,tr.elapsed/tr.travelDuration)),ease=travel*travel*(3-2*travel),fade=Math.max(0,Math.min(1,(tr.elapsed-1.02)/(tr.duration-1.02))),pulse=.5+.5*Math.sin(performance.now()*.018);
 ctx.save();
 // Warp streaks converge on the selected destination as the core accelerates.
 ctx.globalAlpha=(1-fade)*(.12+ease*.58);ctx.strokeStyle=tr.color;ctx.shadowColor=tr.color;ctx.shadowBlur=10+ease*15;ctx.lineWidth=1;
 for(let i=0;i<30;i++){
  const a=i*Math.PI*2/30+(tr.seed||0)+performance.now()*.00012;
  const inner=8+ease*24,outer=35+ease*Math.max(W,H)*.62;
  ctx.beginPath();ctx.moveTo(tr.x+Math.cos(a)*inner,tr.y+Math.sin(a)*inner);ctx.lineTo(tr.x+Math.cos(a)*outer,tr.y+Math.sin(a)*outer);ctx.stroke();
 }
 // Bright event horizon and expanding destination rings.
 ctx.globalAlpha=(1-fade)*(.65+ease*.3);ctx.strokeStyle=tr.color;ctx.shadowBlur=18+ease*20;ctx.lineWidth=2+ease*2;
 for(let i=0;i<3;i++){const radius=12+ease*(34+i*16)+pulse*4;ctx.globalAlpha=(1-fade)*(.7-i*.16);ctx.beginPath();ctx.ellipse(tr.x,tr.y,radius,radius*(.68+i*.08),performance.now()*.0002*(i%2?1:-1),0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=(1-fade)*.9;ctx.fillStyle='#020207';ctx.beginPath();ctx.arc(tr.x,tr.y,5+ease*20,0,Math.PI*2);ctx.fill();
 // The last part of the flight becomes a deliberate blackout before the next room loads.
 ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();
}
if(roomTransition){
 const fade=roomTransition.phase==='out'?Math.min(1,roomTransition.elapsed/roomTransition.fadeOut):1-Math.min(1,roomTransition.elapsed/roomTransition.fadeIn);
 if(fade>0){ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();}
}
 drawCompanionCombat(ctx);
 // Portal interaction takes place inside the void: hide the arena and render drifting stars.
 if(window.portalInteractionActive===true||(state==='portalTransition'&&portalTransition&&portalTransition.elapsed>=portalTransition.travelDuration)||(state==='portal'&&!$('overlay')?.classList.contains('hidden'))){
  ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);
  const tm=performance.now()*.001;
  for(let i=0;i<110;i++){
   const seed=i*127.1+311.7;
   const x=((Math.sin(seed)*43758.5453)%1+1)%1*W;
   const y=((Math.sin(seed*1.71)*24634.6345)%1+1)%1*H;
   const twinkle=.25+.65*(.5+.5*Math.sin(tm*(1.1+(i%5)*.24)+i));
   const drift=(tm*(3+(i%7)*1.5))%(H+12);
   ctx.globalAlpha=twinkle;ctx.fillStyle=i%9===0?'#9beaff':'#e4e9ff';
   ctx.beginPath();ctx.arc(x,(y+drift)%H, i%13===0?1.5:.65,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }

}


// INPUT MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

// Bind to disposable selector children. The modal itself is reused by every screen.
function setupSelectorControls(prefix){
 const modal=$('modal'), track=$(prefix+'Track');
 const stage=modal.querySelector('.world-holo-stage');
 let wheelDelta=0, lastStep=-Infinity;
 function step(event){
  if(event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  const description=event.target.closest('#coreHoloDescription');
  if(description&&description.scrollHeight>description.clientHeight)return;
  // Let short viewports scroll to the loadout and deploy button.
  if(modal.scrollHeight>modal.clientHeight+1 || $('overlay').scrollHeight>$('overlay').clientHeight+1)return;
  event.preventDefault();
  if(event.timeStamp-lastStep<160)return;
  wheelDelta+=event.deltaMode ? Math.sign(event.deltaY)*60 : event.deltaY;
  if(Math.abs(wheelDelta)<55)return;
  $(prefix+(wheelDelta>0?'Next':'Prev')).click();
  wheelDelta=0;
  lastStep=event.timeStamp;
 }
 for(const node of [stage,track.parentElement])node.addEventListener('wheel',step,{passive:false});
 modal.scrollTop=0;
 $('overlay').scrollTop=0;
}

// Scroll only the horizontal strip. scrollIntoView also moves the surrounding page.
function revealSelection(button,instant=false){
 const track=button.parentElement;
 const bounds=track.getBoundingClientRect(), rect=button.getBoundingClientRect();
 const delta=rect.left<bounds.left?rect.left-bounds.left:Math.max(0,rect.right-bounds.right);
 if(delta)track.scrollBy({left:delta/uiScale,behavior:instant||reducedMotion.matches?'instant':'smooth'});
}

function handleGameKey(e){
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
 const target=e.target;
 const editing=target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName);
 if(editing && e.code!=='Escape')return;
 if(state==='portalTransition'||state==='roomTransition'||state==='worldloading')return;

 if(e.code==='Escape'){
  const back=document.querySelector('#modal .cancel-action, #modal.build-modal [data-i="0"], #manualBack, #settingsBack, #creditsBack, #coreUpgradeBack, #voidWeaponInventoryBack, #companionInventoryBack, #coreDetailsBack, #coreHoloBack, #worldHoloBack, .unified-codex-back');
  if(back && !$('overlay').classList.contains('hidden') && !$('overlay').classList.contains('closing')){
   e.preventDefault();
   if(!e.repeat)back.click();
   return;
  }
 }
 if(state==='worldselect'||state==='coreselect'){
  const prefix=state==='worldselect'?'worldHolo':'coreHolo';
  if(!$(prefix+'Deploy'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   $(prefix+(e.key==='ArrowRight'?'Next':'Prev')).click();
   if(target?.matches('.world-holo-node'))$(prefix+'Track').querySelector('.active')?.focus({preventScroll:true});
  }else if(e.key==='Enter'&&!target?.closest('button')&&!e.repeat){
   e.preventDefault();
   $(prefix+'Deploy').click();
  }
  return;
 }
 if(!['playing','portal','shop','paused','collapse','levelup','upgrade','evolution','forge'].includes(state))return;
 if(e.code==='Escape'||e.code==='KeyP'){
  e.preventDefault();
  if(!e.repeat)pauseGame();
  return;
 }
 if(state==='portal'&&portals.length){
  const enter=e.code==='KeyE'||(e.code==='Enter'&&!target?.closest('button'));
  if(!enter&&!movementKey(e.code))return;
  e.preventDefault();
  if(e.repeat)return;
  if(enter)beginPortalTransition(selectedPortal||portals[0]);
  else selectedPortal=nextPortal(portals,selectedPortal,e.code);
  return;
 }
 if(e.code==='KeyE'&&state==='paused'&&!e.repeat){useCoreSkill();return;}
 if(state!=='playing')return;
 if(tutorialTipVisible){
  if(e.code==='Enter'||e.code==='Space'){
   e.preventDefault();
   if(!e.repeat)dismissTutorialTip();
   return;
  }
  if(!movementKey(e.code)||e.repeat)return;
  dismissTutorialTip();
 }
 if(movementKey(e.code)){
  e.preventDefault();
  if(!e.repeat)movement.key(e.code,true);
  return;
 }
 if(!['KeyT','Space','KeyQ','KeyE'].includes(e.code))return;
 // Retain native Space activation for keyboard-focused HUD buttons.
 if(e.code==='Space'&&target?.closest('button')?.matches(':focus-visible'))return;
 e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyT')toggleCombatStats();
 if(e.code==='KeyQ')castUltimate();
 if(e.code==='KeyE')useCoreSkill();
 if(e.code==='Space')performDash();
}

function setupInputHandlers(){
 function point(e){
  const r=c.getBoundingClientRect();
  return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
 }
 function portalAt(e){
  const {x,y}=point(e);
  return portals.find(p=>Math.hypot(x-p.x,y-p.y)<=p.r+16);
 }
 function startEnabledMusic(){if(musicEnabled)startMusic();}
 document.addEventListener('pointerdown',startEnabledMusic);
 document.addEventListener('keydown',startEnabledMusic);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)movement.clear();
  else startEnabledMusic();
 });
 c.style.touchAction='none';
 c.addEventListener('pointermove',e=>{
  if(state==='portal'){
   hoveredPortal=portalAt(e);
   if(hoveredPortal)selectedPortal=hoveredPortal;
  }else if(state==='playing'&&movement.touch?.id===e.pointerId){
   const {x,y}=point(e);
   movement.touchAt(e.pointerId,x,y,player);
  }
 });
 c.addEventListener('pointerleave',()=>{hoveredPortal=null;});
 c.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  c.focus({preventScroll:true});
  if(state==='portal'){
   const target=portalAt(e);
   if(target)beginPortalTransition(target);
  }else if(state==='playing'&&player&&!tutorialTipVisible&&['touch','pen'].includes(e.pointerType)){
   const {x,y}=point(e);
   movement.touchAt(e.pointerId,x,y,player);
   c.setPointerCapture(e.pointerId);
  }
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  c.addEventListener(event,e=>movement.releaseTouch(e.pointerId));
 }
 window.addEventListener('keydown',handleGameKey);
 window.addEventListener('keyup',e=>movement.key(e.code,false));
 window.addEventListener('blur',()=>movement.clear());
}


function setupTooltipHandlers(){
const perkGlobalTooltip=document.createElement('div');perkGlobalTooltip.id='perkGlobalTooltip';perkGlobalTooltip.setAttribute('role','tooltip');perkGlobalTooltip.innerHTML='<b></b><em></em><span></span>';document.body.appendChild(perkGlobalTooltip);let activePerkIcon=null;

function showPerkTooltip(icon){if(!icon)return;const card=icon.querySelector('.perk-hover-card');if(!card)return;activePerkIcon=icon;const title=card.querySelector('b')?.textContent||'Perk',rank=card.querySelector('em')?.textContent||'',desc=card.querySelector('span')?.textContent||'';perkGlobalTooltip.querySelector('b').textContent=title;perkGlobalTooltip.querySelector('em').textContent=rank;perkGlobalTooltip.querySelector('span').textContent=desc;const color=getComputedStyle(icon).getPropertyValue('--perk-color').trim()||'#ffe38a';perkGlobalTooltip.style.setProperty('--perk-color',color);perkGlobalTooltip.classList.add('visible');const r=icon.getBoundingClientRect(),w=Math.min(220,window.innerWidth-20),inBuildMenu=!!icon.closest('.build-modal,.pause-build-panel');let left;left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2));perkGlobalTooltip.style.left=left+'px';const h=perkGlobalTooltip.getBoundingClientRect().height;let top=r.top-h-9;if(top<8)top=Math.min(window.innerHeight-h-8,r.bottom+9);top=Math.max(8,Math.min(window.innerHeight-h-8,top));perkGlobalTooltip.style.top=top+'px'}

function hidePerkTooltip(icon){if(icon&&activePerkIcon!==icon)return;activePerkIcon=null;perkGlobalTooltip.classList.remove('visible')}document.addEventListener('mouseover',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon)showPerkTooltip(icon)});document.addEventListener('mouseout',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon&&!icon.contains(e.relatedTarget))hidePerkTooltip(icon)});document.addEventListener('focusin',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon)showPerkTooltip(icon)});document.addEventListener('focusout',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon&&!icon.contains(e.relatedTarget))hidePerkTooltip(icon)});document.addEventListener('scroll',()=>{if(activePerkIcon?.isConnected)showPerkTooltip(activePerkIcon);else hidePerkTooltip() },true);window.addEventListener('resize',()=>{if(activePerkIcon?.isConnected)showPerkTooltip(activePerkIcon);else hidePerkTooltip()});const coreGlobalTooltip=document.createElement('div');coreGlobalTooltip.id='coreGlobalTooltip';coreGlobalTooltip.setAttribute('role','tooltip');coreGlobalTooltip.innerHTML='<b></b><p></p>';document.body.appendChild(coreGlobalTooltip);let activeCoreTip=null;

const coreTipSelector='.core-ability-icon,.core-evo-icon,.core-exclusive-icons>span,.core-holo-mini-icon';
function showCoreGlobalTip(el){if(!el||!el.matches(coreTipSelector))return;const title=el.dataset.tipTitle||el.querySelector('.core-hover-tip b')?.textContent||el.getAttribute('title')||el.querySelector('small')?.textContent||'Details';const desc=el.dataset.tipDesc||el.querySelector('.core-hover-tip p')?.textContent||el.getAttribute('title')||el.getAttribute('aria-label')||'';if(!desc)return;activeCoreTip=el;coreGlobalTooltip.querySelector('b').textContent=title;coreGlobalTooltip.querySelector('p').textContent=desc;coreGlobalTooltip.classList.add('visible');const r=el.getBoundingClientRect(),w=Math.min(300,window.innerWidth-20);let left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2));coreGlobalTooltip.style.left=left+'px';const h=coreGlobalTooltip.getBoundingClientRect().height;let top=r.top-h-9;if(top<8)top=Math.min(window.innerHeight-h-8,r.bottom+9);coreGlobalTooltip.style.top=Math.max(8,top)+'px'}

function hideCoreGlobalTip(el){if(el&&activeCoreTip!==el)return;activeCoreTip=null;coreGlobalTooltip.classList.remove('visible')}
// Replacing the ability icons under a stationary pointer fires mouseover.
// Require real pointer movement so arrow-key navigation can dismiss the tip.
document.addEventListener('mousemove',e=>{
 if(e.target===c)return;
 const el=e.target.closest?.(coreTipSelector);
 if(el&&el!==activeCoreTip)showCoreGlobalTip(el);
});
document.addEventListener('mouseout',e=>{const el=e.target.closest?.(coreTipSelector);if(el&&!el.contains(e.relatedTarget))hideCoreGlobalTip(el)});document.addEventListener('focusin',e=>{const el=e.target.closest?.(coreTipSelector);if(el)showCoreGlobalTip(el)});document.addEventListener('focusout',e=>{const el=e.target.closest?.(coreTipSelector);if(el&&!el.contains(e.relatedTarget))hideCoreGlobalTip(el)});document.addEventListener('keydown',e=>{
 if(activeCoreTip && ['Escape','ArrowLeft','ArrowRight','Enter'].includes(e.key))hideCoreGlobalTip();
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('.core-holo-mini-icon'))hideCoreGlobalTip();
});
document.addEventListener('click',e=>{
 const button=e.target.closest?.('.core-holo-mini-icon');
 if(button)showCoreGlobalTip(button);
 else if(activeCoreTip&&!activeCoreTip.isConnected)hideCoreGlobalTip();
});
document.addEventListener('scroll',()=>{if(activeCoreTip?.isConnected)showCoreGlobalTip(activeCoreTip);else hideCoreGlobalTip()},true);window.addEventListener('resize',()=>{if(activeCoreTip?.isConnected)showCoreGlobalTip(activeCoreTip);else hideCoreGlobalTip()});
}


// The arena HUD lives outside the reusable modal. Its nodes survive every room.
const hud = Object.fromEntries([
 'particlePanel', 'pauseBtn', 'roomHud', 'roomTitle', 'roomDetails', 'roomObjective',
 'hptext', 'hpbar', 'shieldbar', 'shieldTrack', 'shardCountHud', 'levelText', 'xpbar',
 'ultimateHud', 'ultimatePct', 'skillHud', 'skillStatus', 'dashHud', 'dashStatus', 'statusHud',
 'combatStatsToggle', 'combatStatsPanel', 'companionMetrics'
].map(id => [id, $(id)]));
hud.particlePanel.querySelector('.shard-glyph').innerHTML=icon('shards','⬡');
if(coreMedia.icons){
 hud.ultimateHud.querySelector('b').insertAdjacentHTML('afterbegin',icon('sun'));
}
let skillIconCore;
const metricRows = Object.keys(roomCombatStats).map(key => ({
 key, value:$(key+'Value'), bar:$(key+'Bar')
}));
const metricFormat = new Intl.NumberFormat();

function setHudText(node, text){
 if(node.textContent !== text)node.textContent = text;
}

function setHudTitle(node, title){
 if(node.title !== title)node.title = title;
}

function setHudWidth(node, percentage){
 const width = Math.max(0, Math.min(100, percentage)) + '%';
 if(node.style.width !== width)node.style.width = width;
}

function setCombatStatsOpen(open){
 hud.combatStatsPanel.hidden = !open;
 hud.combatStatsToggle.setAttribute('aria-expanded', String(open));
 const label = (open ? 'Close' : 'Open') + ' room combat statistics (T)';
 hud.combatStatsToggle.setAttribute('aria-label', label);
 hud.combatStatsToggle.title = label;
 if(open)flushCombatStats();
}

function toggleCombatStats(){
 if(state !== 'playing' || !player)return;
 setCombatStatsOpen(hud.combatStatsPanel.hidden);
 sfx('ui');
}

function setupCombatHudHandlers(){
 hud.combatStatsToggle.addEventListener('click', toggleCombatStats);
 setCombatStatsOpen(false);
}

// Multiple hits in a frame share one formatting and DOM pass. Keep raw totals at full precision.
function flushCombatStats(){
 if(!combatStatsDirty || hud.combatStatsPanel.hidden)return;
 combatStatsDirty = false;
 let peak = 1;
 for(const {key} of metricRows)peak = Math.max(peak, roomCombatStats[key]);
 hud.companionMetrics.hidden = !activeCompanion() &&
  !metricRows.some(({key}) => key.startsWith('companion') && roomCombatStats[key] > 0);
 for(const {key, value, bar} of metricRows){
  const total = roomCombatStats[key];
  setHudText(value, metricFormat.format(Math.round(total)));
  setHudWidth(bar, total / peak * 100);
 }
}

function roomObjectiveText(){
 switch(roomType){
  case 'horde':
  case 'ambush': return `ELIMINATED ${roomObjective.kills||0}/${roomObjective.target}`;
  case 'survival': return `SURVIVE ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'defense': return `SHIP HP ${Math.ceil(defenseShip?.hp||0)} / ${defenseShip?.maxHp||420} · HOLD ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'escort': return `WAYPOINT ${escortRoute?.index||0}/${escortRoute?.points?.length||0} · SHIP HP ${Math.ceil(defenseShip?.hp||0)}`;
  case 'multiObjective': return `BEACONS ${objectiveNodes.filter(n=>n.captured).length}/3 · CAPTURE ALL`;
  case 'lockdown': return `ACCESS KEYS ${keyNodes.filter(k=>k.collected).length}/3`;
  case 'challenge': return `ELIMINATED ${roomObjective.kills||0}/${roomObjective.target||0} · BONUS +${challengeModifier?.bonusShards||0} SHARDS`;
  case 'cargo': return cargoRoute ? `DELIVERIES ${cargoRoute.delivered}/${cargoRoute.total} · ${cargoRoute.picked?'DELIVER TO '+cargoRoute.toLabel:'PICK UP AT '+cargoRoute.fromLabel}` : 'CARGO TRANSFER';
  case 'miniboss': return 'DEFEAT SINGULARITY + MINI-BOSS';
  case 'finalboss': return 'DEFEAT THE FINAL BOSS';
  default: return 'DESTROY THE SINGULARITY';
 }
}

function renderRoomHud(){
 const destination = world();
 const threat = currentWorld === -1 ? 'TRAINING' : 'THREAT W'+(currentWorld+1);
 setHudText(hud.roomTitle, `${destination.name.toUpperCase()} · ROOM ${String(room).padStart(2,'0')} / ${destination.rooms}`);
 setHudText(hud.roomDetails, `LV ${level} · ${enemies.length} HOSTILE${enemies.length===1?'':'S'} · ${roomTypeName()} · ${threat}`);
 setHudText(hud.roomObjective, roomObjectiveText());
 hud.roomObjective.classList.toggle('critical', roomType==='defense' && defenseShip?.hp<70);
}

let hudDirty = true;
function updateUI(){
 hudDirty = true;
}

function renderVitals(){
 const shieldHp = Math.max(0,player.skillShieldHp||0)+Math.max(0,player.companionShieldHp||0)+
  Math.max(0,player.companionBarrierHp||0)+(core?.id==='vengeance' ?
   Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0) : 0);
 const hp = Math.ceil(player.hp);
 setHudText(hud.hptext,`${hp} / ${player.maxHp}${shieldHp>0?' + '+Math.ceil(shieldHp)+' SHIELD':''}`);
 setHudWidth(hud.hpbar,player.hp/player.maxHp*100);
 hud.particlePanel.classList.toggle('low-hp',player.hp < player.maxHp * .3);
 const shieldVisible = shieldHp > 0;
 if(hud.shieldTrack.hidden === shieldVisible)hud.shieldTrack.hidden = !shieldVisible;
 if(shieldVisible){
  setHudWidth(hud.shieldbar,shieldHp/Math.max(1,player.maxHp)*100);
  setHudTitle(hud.shieldbar,`Shield ${Math.ceil(shieldHp)} / ${player.skillShieldMax||shieldHp} · ${(player.skillShield||0).toFixed(1)}s remaining`);
 }
 setHudText(hud.shardCountHud, String(shards));
 setHudText(hud.levelText, `LV ${level} · ${xp} / ${xpNext} XP`);
 setHudWidth(hud.xpbar, xp/xpNext*100);
 const color = core?.color || '#b28cff';
 if(hud.ultimatePct.textContent !== energy+'%' || hud.ultimateHud.dataset.color !== color){
  setHudText(hud.ultimatePct,energy+'%');
  hud.ultimateHud.dataset.color = color;
  hud.ultimateHud.style.setProperty('--energy',Math.min(100,energy)+'%');
  hud.ultimateHud.style.setProperty('--core-color',color);
  hud.ultimateHud.classList.toggle('ready',energy>=100);
 }
 setHudTitle(hud.ultimateHud,`${ultimateNames[core?.id]||'Ultimate'} · ${energy}/100 energy · Q to cast · consumes all energy${core?.id==='remielle'?' · Void Burst '+(player.voidflares||0)+'/'+(player.maxVoidflares||3):''}`);
}

const skillNames = {
 ember:'Ring of Fire', frost:'Crystal Ascendancy', remielle:'Daybreak Waltz',
 elemental:'Elemental Convergence', flash:'Static Shock', nature:'Symbiotic Deployment',
 vengeance:'Crimson Surge', nova:'Event Horizon'
};
const ultimateNames = {
 ember:'Solar Flare', frost:'Snowstorm', remielle:'Radiant Finale',
 elemental:'Prismatic Cataclysm', flash:'Thunderfield', nature:'Verdant Overdrive',
 vengeance:'Sanguine Rampage', nova:'Black Sun'
};

// Failed casts highlight the existing energy or cooldown readout.
const unavailableTimers=new WeakMap();
function indicateUnavailable(button){
 clearTimeout(unavailableTimers.get(button));
 button.classList.add('unavailable');
 unavailableTimers.set(button,setTimeout(()=>button.classList.remove('unavailable'),520));
}

function renderAbilities(){
 if(coreMedia.icons&&core&&skillIconCore!==core.id){
  skillIconCore=core.id;
  hud.skillHud.querySelector('b').innerHTML=abilityIcon(core.id,2,'')+'E';
 }
 const cap = dashChargeCapacity(), charges = Math.min(cap,Math.max(0,player.dashCharges??1));
 const pips = '◆'.repeat(charges)+'◇'.repeat(cap-charges);
 const cooldown = dashCooldown > 0 ? dashCooldown.toFixed(1)+'s' : '';
 setHudText(hud.dashStatus,pips+' '+(charges>=cap?'READY':cooldown||'RECHARGING'));
 hud.dashHud.classList.toggle('ready',charges>0);
 setHudTitle(hud.dashHud,`Dash along your last movement direction · SPACE · ${charges}/${cap} charges · ${cooldown?cooldown+' to next charge':'Ready'}`);

 const skillCd = player.skillCooldown||0;
 if(core?.id==='nature'){
  const count = player.natureDroneCharges||0, max = Math.min(2,player.natureDroneCap||2);
  const time = Math.max(0,player.natureDroneChargeTimer||0).toFixed(1)+'s';
  const pips = '◆'.repeat(count)+'◇'.repeat(Math.max(0,max-count));
  setHudText(hud.skillStatus,pips+' '+(count<max?time:'READY'));
  hud.skillHud.classList.toggle('ready',count>0 && skillCd<=0);
  setHudTitle(hud.skillHud,`Symbiotic Deployment · E · ${count}/${max} charges · ${count<max?time+' until next charge':'Fully charged'} · ${natureDrones.filter(d=>d.hp>0).length}/${player.natureDroneCap||2} drones`);
 }else{
  setHudText(hud.skillStatus,skillCd>0?skillCd.toFixed(1)+'s':player.skillActive>0?'ACTIVE':'READY');
  hud.skillHud.classList.toggle('ready',skillCd<=0);
  setHudTitle(hud.skillHud,`${skillNames[core?.id]||'Core skill'} · E · ${skillCd>0?skillCd.toFixed(1)+'s cooldown':'Ready'} · Rank ${player.skillLevel||0}`);
 }
}

let hudState;
function renderHud(){
 const playing = state==='playing' && !!player;
 if(state !== hudState){
  hudState = state;
  if(!playing)movement.clear();
  c.tabIndex = playing || state==='portal' ? 0 : -1;
  hud.roomHud.hidden = !playing && state!=='portal';
  hud.particlePanel.style.display = playing?'block':'none';
  hud.combatStatsToggle.style.display = playing?'flex':'none';
  for(const button of [hud.ultimateHud,hud.skillHud,hud.dashHud]){
   button.style.display = playing?'grid':'none';
  }
  hud.pauseBtn.style.display = ['playing','portal','shop','collapse','levelup','upgrade','evolution'].includes(state)?'inline-flex':'none';
  if(!playing){
   setCombatStatsOpen(false);
   hud.statusHud.style.display = 'none';
  }
  hudDirty = true;
 }
 if(state==='portal' && portals.length){
  const gate=selectedPortal||portals[0];
  setHudText(hud.roomTitle,gate.label);
  setHudText(hud.roomDetails,gate.desc);
  hud.roomObjective.classList.remove('critical');
  setHudText(hud.roomObjective,'WASD  SELECT   ·   E  ENTER');
 }
 if(!playing)return;
 if(hudDirty){
  hudDirty = false;
  renderVitals();
 }
 renderRoomHud();
 renderAbilities();
 renderStatusHud();
 flushCombatStats();
}


// GAME LOOP MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// update() and frame() share the runtime lexical closure by design.

function updateAetherBeamQueue(dt){
 if(!player||!player.aetherBeamQueue?.length)return;
 const queue=player.aetherBeamQueue;
 // Advance only the head item so later beams retain their full 0.3s spacing.
 const beam=queue[0];if(!beam)return;beam.delay-=dt;if(beam.delay>0)return;
 queue.shift();
 sfx('aether_beam');
 const candidates=enemies.filter(e=>e&&e.hp>0);
 if(blackHole&&blackHole.hp>0&&!blackHole.inactive)candidates.push(blackHole);
 let target=null,nearestDistance=Infinity;for(const candidate of candidates){const d=dist(player,candidate);if(d<nearestDistance){nearestDistance=d;target=candidate;}}
 const angle=Number.isFinite(beam.angle)?beam.angle:(target?Math.atan2(target.y-player.y,target.x-player.x):0),length=beam.length||700;
 let originX=player.x,originY=player.y;
 if(beam.rotatingEmitter){const count=Math.max(1,Math.min(4,beam.beamCount||2)),time=performance.now()*.001,emitterAngle=time*1.4+beam.beamIndex*Math.PI*2/count,radius=player.r+2.5;originX=player.x+Math.cos(emitterAngle)*radius;originY=player.y+Math.sin(emitterAngle)*radius;}
 const x2=originX+Math.cos(angle)*length,y2=originY+Math.sin(angle)*length;
 skillFx.push({type:'aetherTwinBeam',x1:originX,y1:originY,x2,y2,life:.22,max:.22,color:'#ffe7a0'});
 const ux=Math.cos(angle),uy=Math.sin(angle);
 const usedTargets=beam.used instanceof Set?beam.used:(beam.used=new Set(Array.isArray(beam.used)?beam.used:[]));for(const t of candidates){const dx=t.x-originX,dy=t.y-originY,along=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux);if(along<0||along>length||side>(t.r||10)+7||usedTargets.has(t))continue;usedTargets.add(t);applyDamage(t,beam.damage,'#ffe7a0',true,'AETHER TWIN BEAM');const knockImmune=t===blackHole||t.isMiniBoss||t.isFinalBoss||t.isBoss||t.role==='boss'||t.role==='miniboss'||t.role==='warden';if(!knockImmune){const knock=Math.min(38,14+beam.damage*.025),kd=Math.hypot(dx,dy)||1;t.x+=dx/kd*knock;t.y+=dy/kd*knock;t.stunned=Math.max(t.stunned||0,.5);}burst(t.x,t.y,'#ffe7a0',5);}
}
function update(dt){
 updateAetherBeamQueue(dt);
 if(ultimateCinematic){
  ultimateCinematic.timer-=dt;
  if(ultimateCinematic.timer<=0){
   endUltimateCinematic();
   resolveUltimateCast();
  }
  return;
 }
 // Keep short presentation-only effects alive while gameplay is paused for the level-up reveal.
 if(state==='levelupIntro'){
  for(const star of stars){star.y+=((star.s===1?24:46)+(star.p%2)*7)*dt;star.x-=(((star.s===1?24:46)+(star.p%2)*7)*.13)*dt;if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}if(star.x<-2)star.x=W+2;}
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;}
  compactEffectsByLife(particles);
  for(const fx of skillFx){fx.life-=dt;}
  compactEffectsByLife(skillFx);
  return;
 }
 // Drift the starfield while the Explorer is in flight. Nearby/brighter stars move faster to create depth.
 if(player&&['playing','portal','collapse','portalTransition','roomTransition'].includes(state)){
  for(const star of stars){
   const speed=(star.s===1?24:46)+(star.p%2)*7;
   star.y+=speed*dt;
   star.x-=speed*.13*dt;
   if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
   if(star.x<-2)star.x=W+2;
  }
 }
 if(blackHole)updateElementalEffects(blackHole,dt);
 if(player)player.eventideHealTimer=2.5;
 if(elementalSummons.length&&player&&state==='playing'){for(const d of elementalSummons){d.lifeTimer=Math.max(0,(d.lifeTimer??12)-dt);d.buffTimer=Math.max(0,(d.buffTimer||0)-dt);if(d.lifeTimer<=0)continue;d.angle=(d.angle||0)+dt*.8;const orbit=38+(d.slot||0)*5,targetX=player.x+Math.cos(d.angle)*orbit,targetY=player.y+Math.sin(d.angle)*orbit;d.x+=(targetX-d.x)*Math.min(1,dt*5);d.y+=(targetY-d.y)*Math.min(1,dt*5);d.attackTimer-=dt;if(d.attackTimer<=0){const target=getPriorityTarget(d,CORE_TARGET_RANGE)||getPriorityTarget(d,Infinity);if(target){const angle=Math.atan2(target.y-d.y,target.x-d.x),rate=d.buffTimer>0?d.fireRateMult:1,baseDamage=player.damage*.42*(d.damageMult||1);d.attackTimer=Math.max(.12,1/((player.fireRate||1)*rate));if(d.coreId==='nova'){const vx=Math.cos(angle),vy=Math.sin(angle),edgeX=vx>0?(W-d.x)/vx:vx<0?(0-d.x)/vx:Infinity,edgeY=vy>0?(H-d.y)/vy:vy<0?(0-d.y)/vy:Infinity,length=Math.min(CORE_TARGET_RANGE,Math.max(0,Math.min(edgeX>0?edgeX:Infinity,edgeY>0?edgeY:Infinity)));lasers.push({x:d.x,y:d.y,angle,vx,vy,length:Number.isFinite(length)?length:Math.max(W,H),damage:baseDamage*.70,color:'#ffb84d',life:.16,maxLife:.16,ticks:1,tickTimer:0,hitRadius:4,ricochetsLeft:0,ricochetChecked:false,elementalSummon:true,sourceCore:d.coreId});}else if(d.coreId==='flash'){let from=d;const hit=new Set();for(let n=0;n<3;n++){const preferred=n===0&&target&&withinCoreRange(d,target)&&!hit.has(target)?target:null;const next=preferred||(enemies.filter(e=>e.hp>0&&!hit.has(e)&&withinCoreRange(d,e)&&dist(from,e)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(from,a)-dist(from,b))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole)&&dist(from,blackHole)<RICOCHET_LINK_RANGE?blackHole:null));if(!next)break;addLightningArc(from,next);applyDamage(next,baseDamage*(n===0?1:.58),'#ffe875',true,'MINI-CORE CHAIN LIGHTNING');if(next!==blackHole)burst(next.x,next.y,'#fff4a8',5);hit.add(next);from=next;}}else if(d.coreId==='nature'){const vineTarget=getPriorityTarget(d,CORE_TARGET_RANGE)||((blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole))?blackHole:null);if(vineTarget){skillFx.push({type:'natureVine',x:d.x,y:d.y,tx:vineTarget.x,ty:vineTarget.y,life:.24,max:.24,radius:8,color:'#70e58a'});applyDamage(vineTarget,baseDamage,'#70e58a',true,'MINI-CORE VINE STRIKE');if(vineTarget!==blackHole){vineTarget.bound=Math.max(vineTarget.bound||0,2);vineTarget.vineBound=Math.max(vineTarget.vineBound||0,2);}burst(vineTarget.x,vineTarget.y,'#aaffb2',6);}}else{const isFrost=d.coreId==='frost',color=isFrost?'#5bdcff':'#ff743d';bullets.push({x:d.x,y:d.y,vx:Math.cos(angle)*(isFrost?360:330),vy:Math.sin(angle)*(isFrost?360:330),r:isFrost?4:4.5,damage:baseDamage,color,el:isFrost?'FROST':'FIRE',type:isFrost?'ice':'fire',life:2.2,rangeLeft:760,pierce:0,hitEnemies:[],elementalSummon:true,sourceCore:d.coreId});}}}}elementalSummons=elementalSummons.filter(d=>d.lifeTimer>0);}
 if(roomTransition){
  const transition=roomTransition;transition.elapsed+=dt;
  if(transition.phase==='out'&&transition.elapsed>=transition.fadeOut){
   transition.phase='in';transition.elapsed=0;transition.callback?.();
  }else if(transition.phase==='in'&&transition.elapsed>=transition.fadeIn){roomTransition=null;}
  return;
 }
 if(state==='portalTransition'&&portalTransition&&player){
  const transition=portalTransition;
  transition.elapsed=Math.min(transition.duration,transition.elapsed+dt);
  for(const portal of portals){portal.pulse=(portal.pulse||0)+dt;portal.age=(portal.age||0)+dt;}
  const travel=Math.max(0,Math.min(1,transition.elapsed/transition.travelDuration)),ease=travel*travel*(3-2*travel);
  if(!transition.coreEnteredPortal&&transition.elapsed>=transition.travelDuration){const edges=['top','bottom','left','right'],edge=edges[Math.floor(Math.random()*edges.length)],pad=(player.r||12)+24;player.portalEntryEdge=edge;player.x=edge==='left'?-pad:edge==='right'?W+pad:W/2;player.y=edge==='top'?-pad:edge==='bottom'?H+pad:H/2;player.portalArrival=null;player.portalDeparture=null;transition.coreEnteredPortal=true;}else if(!transition.coreEnteredPortal){player.x=transition.startX+(transition.x-transition.startX)*ease;player.y=transition.startY+(transition.y-transition.startY)*ease;}
  if(transition.elapsed>=transition.duration){
   transition.hold+=dt;
   if(transition.hold>=.12){const destination=transition.type,portalData=transition.portalData;portalTransition=null;enterPortal(destination,portalData);last=performance.now();}
  }
  return;
 }
 if(tutorialTipVisible&&currentWorld===-1)return;updateDamageTexts(dt);if(state==='playing')updateCompanionCombat(dt);if(player?.dashMomentumTimer>0)player.dashMomentumTimer=Math.max(0,player.dashMomentumTimer-dt);if(player?.voidWeaponBloodTimer>0)player.voidWeaponBloodTimer=Math.max(0,player.voidWeaponBloodTimer-dt);if(player&&core&&state==='playing'&&(player.pulseAura||0)>0){const pulseRank=Math.min(8,Math.ceil(player.pulseAura/24));player.pulseTimer=(player.pulseTimer||0)-dt;if(player.pulseTimer<=0){player.pulseTimer=2.25;const radius=80+pulseRank*10,pulseDamage=player.damage*(.38+(pulseRank-1)*.10),pulseColor=core.color||'#72f6ff';skillFx.push({type:'pulseReactor',x:player.x,y:player.y,life:.48,max:.48,radius,color:pulseColor});burst(player.x,player.y,pulseColor,Math.min(18,7+pulseRank));for(const target of enemies){if(target.hp>0&&dist(player,target)<=radius+(target.r||0)){applyDamage(target,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(target.x,target.y,pulseColor,3);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<=radius+(blackHole.r||0)){applyDamage(blackHole,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(blackHole.x,blackHole.y,pulseColor,5);}}}
// Nature Core: persistent companion AI. Drones orbit the player, support healing/buffs, and fire visible thorn bolts.
if(core?.id==='nature'&&player&&state==='playing'){
 player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-dt);
 const natureChargeCap=Math.min(2,player.natureDroneCap||2);if(player.natureDroneChargeTimer<=0&&(player.natureDroneCharges||0)<natureChargeCap){player.natureDroneCharges=(player.natureDroneCharges||0)+1;player.natureDroneChargeTimer=player.natureDroneCharges<natureChargeCap?12:0;}
 natureDrones=natureDrones.filter(d=>d.hp>0);player.natureDrones=natureDrones;
 natureDrones.forEach((d,i)=>{d.empowerTimer=Math.max(0,(d.empowerTimer||0)-dt);d.empowered=(d.empowerTimer||0)>0;d.angle=(d.angle||0)+dt*(d.type==='support'?.9:1.3);const tx=player.x+Math.cos(d.angle+i*Math.PI)*42,ty=player.y+Math.sin(d.angle+i*Math.PI)*30;d.x+=(tx-d.x)*Math.min(1,dt*4);d.y+=(ty-d.y)*Math.min(1,dt*4);d.attackTimer=(d.attackTimer||0)-dt;d.healTimer=(d.healTimer||0)-dt;
 if(d.type==='support'){if(d.healTimer<=0){d.healTimer=Math.max(.25,1.5-(player.natureSupportRateUpgrade||0)*.15-(player.natureUltBuffTimer>0?.45:0));energy=Math.min(100,energy+1);const healAmount=(player.natureOverdrive>0?5:3)*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?(player.natureUltHealMult||1):1);const healUnit=(unit,x,y,radius=10)=>{const before=unit.hp;unit.hp=Math.min(unit.maxHp,unit.hp+healAmount);const restored=unit.hp-before;if(restored>0){damageTexts.push({x:x+rand(-4,4),y:y-radius-10,vx:rand(-5,5),vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#70e58a',crit:false});burst(x,y-radius*.25,'#70e58a',3);}return restored;};healUnit(player,player.x,player.y,player.r);for(const ally of natureDrones){healUnit(ally,ally.x,ally.y,9);skillFx.push({type:'natureHeal',x:ally.x,y:ally.y,life:.55,max:.55,radius:18,color:'#70e58a'});}player.natureAttackBuff=Math.max(player.natureAttackBuff||0,2.5);skillFx.push({type:'natureHeal',x:player.x,y:player.y,life:.55,max:.55,radius:25,color:'#70e58a'});}}
 else if(d.attackTimer<=0){const inRange=e=>e&&e.hp>0&&!e.inactive&&withinCoreRange(player,e)&&dist(d,e)<=CORE_TARGET_RANGE;const priorityTargets=enemies.filter(e=>inRange(e)&&(e.isMiniBoss||e.isBoss||e.role==='boss'||e.role==='miniboss'));const singularityTarget=blackHole&&inRange(blackHole)?blackHole:null;const objectiveTargets=[...priorityTargets,...(singularityTarget?[singularityTarget]:[])];const regularTargets=enemies.filter(e=>inRange(e)&&!priorityTargets.includes(e));const target=objectiveTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0]||regularTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0];if(target){d.attackTimer=Math.max(.22,1.05-(player.natureDpsRateUpgrade||0)*.12-(player.natureUltBuffTimer>0?.25:0));energy=Math.min(100,energy+1);const worldtreeBonus=player.natureWorldtreeProtocol?1+.20*Math.min(3,player.natureWorldtreeProtocol):1;bullets.push({x:d.x,y:d.y,vx:(target.x-d.x)/Math.max(1,dist(d,target))*420,vy:(target.y-d.y)/Math.max(1,dist(d,target))*420,damage:player.damage*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?1.30:1)*(player.natureOverdrive>0?1.20:.95)*(1+(player.natureDpsDamageUpgrade||0)*.16)*worldtreeBonus,r:4.5,life:1.8,rangeLeft:CORE_TARGET_RANGE,color:'#70e58a',natureDroneShot:true,natureDroneVine:true,owner:'natureDrone'});skillFx.push({type:'natureMuzzle',x:d.x,y:d.y,life:.24,max:.24,radius:14,color:'#b5ffc0'});}}
 });
 if(player.natureOverdrive>0)player.natureOverdrive=Math.max(0,player.natureOverdrive-dt);if(player.natureUltBuffTimer>0){player.natureUltBuffTimer=Math.max(0,player.natureUltBuffTimer-dt);if(player.natureUltBuffTimer===0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;player.natureUltDamageMult=1;player.natureUltRateMult=1;player.natureUltHealMult=1;}}
}
if(player?.voidWeaponPassive==='verdant-covenant'&&core?.id==='nature'&&state==='playing'){
 const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
 const cadence=[5,4,4,3,3][rank-1];
 const activeDrones=natureDrones.filter(d=>d.hp>0);
 if(!(player.voidWeaponPassiveTimer>0))player.voidWeaponPassiveTimer=cadence;
 player.voidWeaponPassiveTimer-=dt;
 if(player.voidWeaponPassiveTimer<=0){
  player.voidWeaponPassiveTimer=cadence;
  for(const drone of activeDrones){
   const target=enemies.filter(e=>e.hp>0&&withinCoreRange(player,e)&&dist(drone,e)<=CORE_TARGET_RANGE).sort((a,b)=>dist(drone,a)-dist(drone,b))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(drone,blackHole)<=CORE_TARGET_RANGE?blackHole:null);
   if(!target)continue;
   skillMissiles.push({x:drone.x,y:drone.y,vx:0,vy:0,speed:340,damage:player.damage*([.80,1,1.20,1.40,1.60][rank-1]),life:4,targetId:target.id??null,targetCore:target===blackHole,color:'#70e58a',r:4,voidWeaponSeed:true,voidWeaponSeedSplash:activeDrones.length>=3});
   skillFx.push({type:'natureMuzzle',x:drone.x,y:drone.y,life:.22,max:.22,radius:12,color:'#b5ffc0'});
  }
 }
}
for(const arc of lightningArcs)arc.life-=dt;compactEffectsByLife(lightningArcs);if(state==='collapse'){collapseAge+=dt;collapseTimer-=dt;if(blackHole){blackHole.spin+=dt*5;blackHole.r=Math.max(1,blackHole.r*(1-dt*.85));}for(const orb of xpDrops){orb.pulse+=dt*8;const dx=player.x-orb.x,dy=player.y-orb.y,d=Math.hypot(dx,dy)||1;const speed=360+Math.min(620,d*1.5);orb.x+=dx/d*speed*dt;orb.y+=dy/d*speed*dt;if(d<player.r+orb.r+8){sfx('xp');gainXP(orb.value);orb.life=0;burst(player.x,player.y,'#ff79b8',4)}}compactEffectsByLife(xpDrops);for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);if(collapseTimer<=0&&(xpDrops.length===0||(currentWorld>=0&&[5,10,15,20].includes(room)))){environmentHazards=[];hazardSpawnTimer=3.5;hazardHitCooldown=0;const defeatedFinalBoss=!!blackHole?.isFinalBoss;let newlyAwardedMilestoneReward=null;if(currentWorld>=0&&[5,10,15,20].includes(room)){const milestoneReward=resolveVoidWeaponMilestoneReward(saveData,currentWorld,room);if(milestoneReward.awarded){saveData=milestoneReward.saveData;newlyAwardedMilestoneReward=milestoneReward.reward||null;persist();}}blackHole=null;const pendingDelivery=newlyAwardedMilestoneReward||(saveData.pendingVoidWeaponRewards||[]).find(item=>Number(item.worldId)===Number(currentWorld)&&Number(item.roomNumber)===Number(room));const continueAfterCollapse=()=>{if(levelUpsPending>0||coreEvolutionQueue.length){state='playing';pendingWorldComplete=defeatedFinalBoss;pendingPortalReveal=!defeatedFinalBoss&&currentWorld!==-1;pendingTutorialAdvance=!defeatedFinalBoss&&currentWorld===-1;if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(defeatedFinalBoss){completeWorld()}else if(currentWorld===-1){pendingTutorialAdvance=true;continueAfterRoomClear()}else showPortals()};if(pendingDelivery){pendingPortalReveal=false;pendingWorldComplete=false;pendingTutorialAdvance=false;showVoidWeaponDelivery(pendingDelivery,continueAfterCollapse)}else continueAfterCollapse()}return}if(state==='portalDepart'){if(player?.portalDeparture){const a=player.portalDeparture;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){const edge=a.arrivalEdge,pad=(player.r||12)*2;player.portalArrival={elapsed:0,duration:.72,startX:edge==='left'?-pad:edge==='right'?W+pad:W/2,startY:edge==='top'?-pad:edge==='bottom'?H+pad:H/2,targetX:W/2,targetY:H/2};player.portalDeparture=null;state='portal';}}return}if(state==='portal'){if(portals.length===0&&$('overlay')?.classList.contains('hidden')&&!portalTransition&&!roomTransition){showPortals();return;}if(player?.portalArrival){const a=player.portalArrival;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){player.x=a.targetX;player.y=a.targetY;player.portalArrival=null;}}environmentHazards=[];hazardSpawnTimer=3.5;hazardHitCooldown=0;for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);for(const portal of portals){portal.pulse=(portal.pulse||0)+dt;portal.age=(portal.age||0)+dt}return}if(state!=='playing')return;if(player?.roomEntry){const a=player.roomEntry;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){player.x=a.targetX;player.y=a.targetY;player.roomEntry=null;}else{return;}}roomTime+=dt;if(((['defense','survival'].includes(roomType)&&((roomType==='defense')?defenseShip:true)))){if(roomTime>=roomObjective.duration){completeObjectiveRoom();return;}if(state!=='playing')return;}if(roomType==='escort'&&defenseShip&&escortRoute){const target=escortRoute.points[escortRoute.index];if(target){const dx=target.x-defenseShip.x,dy=target.y-defenseShip.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,escortRoute.speed*dt);defenseShip.x+=dx/d*step;defenseShip.y+=dy/d*step;if(d<5){escortRoute.index++;if(escortRoute.index>=escortRoute.points.length){completeObjectiveRoom();return;}notify(`ESCORT WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length} SECURED`);}}}if(roomType==='multiObjective'&&objectiveNodes.length){for(const node of objectiveNodes){if(node.captured)continue;const contested=enemies.some(e=>e.hp>0&&dist(e,node)<58);if(!contested&&dist(player,node)<68){node.progress=Math.min(9,node.progress+dt);if(node.progress>=9){node.captured=true;roomObjective.kills=(roomObjective.kills||0)+1;addEnergy(5);burst(node.x,node.y,node.color,18);notify(`BEACON ${node.label} CAPTURED · ${roomObjective.kills}/3`);}}else node.progress=Math.max(0,node.progress-dt*.5);}if(objectiveNodes.every(n=>n.captured)){completeObjectiveRoom();return;}}if(roomType==='lockdown'&&keyNodes.length){for(const key of keyNodes){if(!key.collected&&dist(player,key)<key.r+player.r+4){key.collected=true;roomObjective.kills=(roomObjective.kills||0)+1;addEnergy(4);burst(key.x,key.y,'#ffe38a',12);notify(`ACCESS KEY ${key.index}/3 RECOVERED`);}}if(keyNodes.every(k=>k.collected)){completeObjectiveRoom();return;}}if(roomType==='cargo'&&cargoRoute){if(!cargoRoute.picked&&Math.hypot(player.x-cargoRoute.from.x,player.y-cargoRoute.from.y)<32){cargoRoute.picked=true;notify(`CARGO ${cargoRoute.delivered+1}/${cargoRoute.total} SECURED · DELIVER TO SHIP ${cargoRoute.toLabel}`);}if(cargoRoute.picked&&Math.hypot(player.x-cargoRoute.to.x,player.y-cargoRoute.to.y)<34){cargoRoute.delivered++;if(cargoRoute.delivered>=cargoRoute.total){completeObjectiveRoom();return;}const delivered=cargoRoute.delivered,total=cargoRoute.total;cargoRoute=createCargoRoute(delivered,total);notify(`DELIVERY ${cargoRoute.delivered}/${cargoRoute.total} COMPLETE · PICK UP AT SHIP ${cargoRoute.fromLabel}`);}}updateCoreSkill(dt);if(core?.id==='remielle'){featherTraps=featherTraps.filter(feather=>feather&&typeof feather==='object');for(const feather of featherTraps){if(feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38)){feather.launchElapsed=(feather.launchElapsed||0)+dt;const launchT=Math.min(1,feather.launchElapsed/(feather.launchDuration||.38)),launchEase=1-Math.pow(1-launchT,3);feather.x=feather.originX+(feather.destinationX-feather.originX)*launchEase;feather.y=feather.originY+(feather.destinationY-feather.originY)*launchEase;if(launchT>=1){feather.x=feather.destinationX;feather.y=feather.destinationY;burst(feather.x,feather.y,'#ffd8f0',5);}}else feather.age=(feather.age||0)+dt;if(feather.crystalZone&&!feather.homing&&feather.launchElapsed>=(feather.launchDuration||.38)){feather.zoneAge=(feather.zoneAge||0)+dt;feather.zoneTick=(feather.zoneTick??.5)-dt;feather.waveTimer=(feather.waveTimer??.72)-dt;feather.waveRings=feather.waveRings||[];if(feather.waveTimer<=0){feather.waveTimer+=.72;feather.waveRings.push({radius:10,life:.48,maxLife:.48,hitIds:[]});}for(const wave of feather.waveRings){wave.radius+=220*dt;wave.life-=dt;for(const e of enemies){if(e.hp>0&&!wave.hitIds.includes(e.id)&&Math.abs(dist(feather,e)-wave.radius)<=Math.max(9,e.r*.45)){wave.hitIds.push(e.id);applyDamage(e,feather.damage*.12,'#ff9ed8',false,'LIGHT CRYSTAL WAVE');e.lightCrystalWaveDotTimer=Math.max(e.lightCrystalWaveDotTimer||0,1.5);e.lightCrystalWaveDotDps=Math.max(e.lightCrystalWaveDotDps||0,feather.damage*.12);e.lightCrystalWaveDotTick=.5;burst(e.x,e.y,'#ffd8f0',3);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&!wave.hitCore&&Math.abs(dist(feather,blackHole)-wave.radius)<=Math.max(9,blackHole.r*.45)){wave.hitCore=true;applyDamage(blackHole,feather.damage*.12,'#ff9ed8',false,'LIGHT CRYSTAL WAVE');}}feather.waveRings=feather.waveRings.filter(w=>w.life>0);if(feather.zoneTick<=0){feather.zoneTick+=.5;for(const e of enemies){if(e.hp>0&&dist(feather,e)<=feather.zoneRadius+e.r){applyDamage(e,feather.damage*.22,'#ff9ed8',false,'LIGHT CRYSTAL');burst(e.x,e.y,'#ffd8f0',2);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(feather,blackHole)<=feather.zoneRadius+blackHole.r)applyDamage(blackHole,feather.damage*.22,'#ff9ed8',false,'LIGHT CRYSTAL');}if(feather.zoneAge>=3){feather.homing=true;feather.crystalZone=false;const target=getPriorityTarget(feather,Infinity);feather.targetId=target&&target!==blackHole?(target.id??null):null;feather.targetCore=target===blackHole;feather.targetRef=target&&target!==blackHole?target:null;feather.targetedOnCast=false;}}else if(!feather.homing&&feather.age>=3){feather.homing=true;const target=getPriorityTarget(feather,Infinity);feather.targetId=target&&target!==blackHole?(target.id??null):null;feather.targetCore=target===blackHole;feather.targetRef=target&&target!==blackHole?target:null;}if(feather.homing&&!feather.hit){let target=feather.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:(feather.targetRef&&feather.targetRef.hp>0?feather.targetRef:(feather.targetId!=null?enemies.find(e=>e.id===feather.targetId&&e.hp>0):null));if(!target){target=getPriorityTarget(feather,Infinity);if(target){feather.targetId=target===blackHole?null:(target.id??null);feather.targetCore=target===blackHole;feather.targetRef=target===blackHole?null:target;}}if(target){const dx=target.x-feather.x,dy=target.y-feather.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,360*dt);feather.x+=dx/d*step;feather.y+=dy/d*step;if(d<=target.r+9){applyDamage(target,feather.damage,'#ff9ed8',false,'HOMING FEATHER');applyLumineBuildup(target,1);burst(target.x,target.y,'#ffd8f0',7);feather.hit=true;feather.life=0;}}else feather.life-=dt;}else if(!feather.homing&&!feather.crystalZone&&feather.age<3)feather.life=8-feather.age;}featherTraps=featherTraps.filter(f=>!f.hit&&f.life>0);}else featherTraps=[];if((player.autoMissiles||0)>0){player.autoMissileTimer=(player.autoMissileTimer??4)-dt;if(player.autoMissileTimer<=0){const rank=player.autoMissiles;player.autoMissileTimer=(rank===1?5:rank===2?3.8:2.8)*cooldownFactor();const target=getPriorityTarget(player,Infinity);if(target){skillMissiles.push({x:player.x,y:player.y,vx:0,vy:0,speed:300+rank*25,damage:player.damage*(.7+rank*.12),life:4.5,targetId:target.id??'core',targetCore:target===blackHole,color:'#d2a0ff',r:4,autoSalvo:true});burst(player.x,player.y,'#d2a0ff',5);}}}if(player.pulseAura){player.pulseTimer=(player.pulseTimer||0)-dt;if(player.pulseTimer<=0){player.pulseTimer=2.25;const radius=player.pulseAura;burst(player.x,player.y,core?.color||'#c29aff',14);ultFx.push({x:player.x,y:player.y,r:radius,life:.28,max:.28,color:core?.color||'#c29aff'});for(const e of enemies){updateElementalEffects(e,dt);if(e.hp>0&&dist(player,e)<radius)applyDamage(e,player.damage*.38,core?.color||'#c29aff',false,'PULSE');}if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,player.damage*.25,core?.color||'#c29aff',false,'PULSE');}}if(player.lightField>0){player.lightFieldTimer=(player.lightFieldTimer||0)-dt;if(player.lightFieldTimer<=0){player.lightFieldTimer=.30;const rank=player.lightField,radius=82+rank*20,dot=player.damage*(.24+rank*.09);for(const e of enemies){if(e.hp>0&&dist(player,e)<=radius+e.r)applyDamage(e,dot,'#fff0a8',false,'LIGHT FIELD');}if(Math.random()<.65)burst(player.x+rand(-radius*.65,radius*.65),player.y+rand(-radius*.65,radius*.65),'#fff0a8',1);}}if(core?.id==='vengeance'){if((player.bloodlettingTimer||0)>0){player.bloodlettingTimer=Math.max(0,player.bloodlettingTimer-dt);if(player.bloodlettingTimer===0){player.skillActive=0;skillFx=skillFx.filter(fx=>fx.type!=='bloodletting');notify('CRIMSON SURGE ENDED');updateUI();}}if((player.vengeanceShieldDuration||0)>0){player.vengeanceShieldDuration=Math.max(0,player.vengeanceShieldDuration-dt);if(player.vengeanceShieldDuration===0){player.vengeanceShieldHp=0;player.vengeanceShieldCap=0;notify('VENGEANCE SHIELD EXPIRED');updateUI();}}if((player.vengeanceUltTimer||0)>0){player.vengeanceUltTimer=Math.max(0,player.vengeanceUltTimer-dt);player.vengeanceShieldRegenTimer=(player.vengeanceShieldRegenTimer||1)-dt;if(player.vengeanceShieldRegenTimer<=0){player.vengeanceShieldRegenTimer+=1;const regen=grantVengeanceShield(player.maxHp*.05*1.30);player.vengeanceShieldCap=player.vengeanceShieldHp;burst(player.x+rand(-player.r,player.r),player.y+rand(-player.r,player.r),'#ff526b',3);updateUI();}if(player.vengeanceUltTimer===0){skillFx=skillFx.filter(fx=>fx.type!=='vengeanceRampage');notify('SANGUINE RAMPAGE ENDED');updateUI();}}}if(player.inv>0)player.inv-=dt;if(player.contactInv>0)player.contactInv=Math.max(0,player.contactInv-dt);if(dash>0){dash-=dt;const trail=dashTrails[dashTrails.length-1];if(trail?.active){trail.x=player.x;trail.y=player.y;trail.life=.22;if(dash<=0)trail.active=false;}}for(const trail of dashTrails)if(!trail.active)trail.life-=dt;compactEffectsByLife(dashTrails);if(dashCooldown>0)dashCooldown=Math.max(0,dashCooldown-dt);if(player&&dashCooldown<=0&&(player.dashCharges||0)<dashChargeCapacity()){player.dashCharges=(player.dashCharges||0)+1;if(player.dashCharges<dashChargeCapacity())dashCooldown=dashCooldownDuration();}if(shootCd>0)shootCd-=dt;if(shootCd<=0)shoot();if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0){$('toast').classList.remove('show');toastPriority=0}}if(player.ultHaste>0)player.ultHaste=Math.max(0,player.ultHaste-dt);if(ultCastFlash>0)ultCastFlash=Math.max(0,ultCastFlash-dt);for(const fx of ultFx)fx.life-=dt;compactEffectsByLife(ultFx);
const haste=core?.id==='remielle'&&(player.skillActive||0)>0?1.25:1;
let step=player.speed*haste*(dash>0?2.8:1)*dt;
if(movement.touch)step=Math.min(step,movement.updateTouch(player));
if(movement.x||movement.y){
 const nx=player.x+movement.x*step,ny=player.y+movement.y*step;
 if(!mazeBlocked(nx,player.y,player.r))player.x=nx;
 if(!mazeBlocked(player.x,ny,player.r))player.y=ny;
}
player.x=Math.max(12,Math.min(W-12,player.x));
player.y=Math.max(12,Math.min(H-12,player.y));
// Environmental hazards are indestructible and become more frequent in later worlds; cargo routes are especially exposed.
const hazardTier=Math.max(0,currentWorld)+Math.max(0,Math.floor((room-1)/4));
if(hazardHitCooldown>0)hazardHitCooldown=Math.max(0,hazardHitCooldown-dt);
if(hazardTier>=1){hazardSpawnTimer-=dt;const hazardInterval=Math.max(1.25,4.6-hazardTier*.42-(roomType==='cargo'?1.05:0));if(hazardSpawnTimer<=0){hazardSpawnTimer=rand(hazardInterval*.72,hazardInterval*1.28);const edge=Math.floor(Math.random()*4),margin=28;let hx,hy;if(edge===0){hx=rand(0,W);hy=-margin}else if(edge===1){hx=W+margin;hy=rand(0,H)}else if(edge===2){hx=rand(0,W);hy=H+margin}else{hx=-margin;hy=rand(0,H)}const tx=rand(W*.12,W*.88),ty=rand(H*.12,H*.88),angle=Math.atan2(ty-hy,tx-hx)+rand(-.28,.28),speed=105+hazardTier*11+rand(0,40);environmentHazards.push({x:hx,y:hy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:rand(9,15)+Math.min(5,hazardTier),kind:Math.random()<.52?'comet':'debris',spin:rand(-3,3),angle:rand(0,Math.PI*2),life:10,color:Math.random()<.5?'#ff9b73':'#9eb8d6'});}}
for(const h of environmentHazards){h.x+=h.vx*dt;h.y+=h.vy*dt;h.angle+=h.spin*dt;h.life-=dt;if(hazardHitCooldown<=0&&Math.hypot(player.x-h.x,player.y-h.y)<player.r+h.r+2){const rawDamage=Math.max(10,Math.round(player.maxHp*(roomType==='cargo'?.19:.15)));hazardHitCooldown=.85;damagePlayer(rawDamage);burst(h.x,h.y,'#ffb17a',9);notify(`ENVIRONMENTAL IMPACT · ${rawDamage} DAMAGE`);if(player.hp<=0)break;}}
environmentHazards=environmentHazards.filter(h=>h.life>0&&h.x>-70&&h.x<W+70&&h.y>-70&&h.y<H+70);
if(Math.random()<.8)coreTrail();
for(const orb of xpDrops){orb.pulse+=dt*5;orb.life-=dt;const dd=dist(player,orb);if(dd<player.magnet+orb.r){const l=dd||1;orb.x+=(player.x-orb.x)/l*(130+Math.max(0,player.magnet-dd)*2)*dt;orb.y+=(player.y-orb.y)/l*(130+Math.max(0,player.magnet-dd)*2)*dt;}if(dist(player,orb)<player.r+orb.r+4){gainXP(orb.value);orb.life=0;burst(orb.x,orb.y,'#ff79b8',5);if(state==='levelup')break}}compactEffectsByLife(xpDrops);
// Gravity well pulls the player and projectiles toward its centre.
let bh=blackHole;if(!bh||typeof bh!=='object')return;bh.age=(bh.age||0)+dt;if((roomType==='miniboss'||bh.isFinalBoss)&&!bh.inactive){bh.minionTimer=(bh.minionTimer??3)-dt;if(bh.minionTimer<=0&&enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length<Math.min(26,8+currentWorld*2+Math.floor(level/3))){if(bh.isFinalBoss&&bh.bossPhase===2){const batch=Math.min(Math.floor(rand(5,8)),Math.max(0,26-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));for(let i=0;i<batch;i++)spawnBossMinion('boss');bh.minionTimer=6.5;}else{bh.minionTimer=bh.isFinalBoss?2.8:Math.max(3.4,5.2-room*.035);spawnBossMinion(bh.isFinalBoss?'boss':'mini');}}if(bh.isFinalBoss){if((bh.bossPhase||1)===1&&bh.hp<=bh.maxHp*.52){bh.bossPhase=2;if(!bh.shieldTriggered){bh.shieldTriggered=true;bh.shieldMax=Math.round(bh.maxHp*.38);bh.shieldHp=bh.shieldMax;bh.shieldPulse=0;burst(bh.x,bh.y,'#ff79c6',42);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.9,max:.9,radius:88,color:'#ff79c6'});sfx('ultimate');notify('FINAL BOSS · PHASE II · AEGIS SHIELD ACTIVE');}bh.breakVulnerable=0;bh.breakRecover=0;bh.breakStun=0;bh.breakHp=bh.breakMaxHp;bh.debuffTimer=2;burst(bh.x,bh.y,'#ff79c6',38);sfx('ultimate');notify('FINAL BOSS · PHASE II · BREAK THE CORE');}if(bh.bossPhase===2){if((bh.breakStun||0)>0){bh.breakStun=Math.max(0,bh.breakStun-dt);bh.stunned=bh.breakStun;if(bh.breakStun===0){bh.breakHp=bh.breakMaxHp;bh.stunned=0;notify('BOSS GUARD RESTORED · BREAK BAR RECHARGED');}}else{bh.breakHp=Math.max(0,bh.breakHp??bh.breakMaxHp);}}bh.debuffTimer=(bh.debuffTimer??5)-dt;if(bh.debuffTimer<=0){bh.debuffTimer=bh.isFinalBoss?6:7;if(bh.isFinalBoss)applyWorldBossDebuff(bh);}}}if(roomType==='singularity'&&!bh.inactive&&bh.hp>0){if(!bh.halfHpMinionsSpawned&&bh.hp<=bh.maxHp*.5){bh.halfHpMinionsSpawned=true;const batch=Math.min(4,Math.max(0,16-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));for(let i=0;i<batch;i++)spawnBossMinion('mini');burst(bh.x,bh.y,'#ffffff',24);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.75,max:.75,radius:82,color:'#ffffff'});sfx('portal');notify('SINGULARITY BREACH · CORE WARDENS DEPLOYED');}if((bh.singularityShieldActive||0)>0){bh.singularityShieldActive=Math.max(0,bh.singularityShieldActive-dt);if(bh.singularityShieldActive===0){bh.shieldHp=0;bh.shieldMax=0;notify('SINGULARITY AEGIS · SHIELD COLLAPSED');}}else{bh.singularityShieldTimer=(bh.singularityShieldTimer??rand(8,12))-dt;if(bh.singularityShieldTimer<=0){bh.shieldMax=Math.round(bh.maxHp*.24);bh.shieldHp=bh.shieldMax;bh.singularityShieldActive=4.5;bh.singularityShieldTimer=rand(13,17);bh.shieldPulse=0;burst(bh.x,bh.y,'#ffffff',28);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.8,max:.8,radius:90,color:'#ffffff'});sfx('ultimate');notify('SINGULARITY AEGIS · SHIELD ACTIVE');}}}if(bh.shieldHp>0&&bh.hp>0){bh.shieldPulse=(bh.shieldPulse||0)+dt*5;}if(bh.shieldTriggered&&(bh.shieldHp||0)<=0&&bh.hp>0&&(bh.isFinalBoss||roomType==='miniboss')){bh.shieldCooldown=(bh.shieldCooldown??rand(10,14))-dt;if(bh.shieldCooldown<=0&&(bh.shieldRecasts||0)<2){bh.shieldRecasts=(bh.shieldRecasts||0)+1;bh.shieldMax=Math.round(bh.maxHp*(bh.isFinalBoss?(bh.shieldRecasts===1?.22:.16):(bh.shieldRecasts===1?.28:.20)));bh.shieldHp=bh.shieldMax;bh.shieldPulse=0;bh.shieldCooldown=rand(12,17);burst(bh.x,bh.y,bh.isFinalBoss?'#ff79c6':'#a8f6ff',30);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.85,max:.85,radius:bh.isFinalBoss?102:78,color:bh.isFinalBoss?'#ff79c6':'#a8f6ff'});sfx('ultimate');notify(bh.isFinalBoss?'FINAL BOSS AEGIS · SHIELD REACTIVATED':'SINGULARITY AEGIS · SHIELD REACTIVATED');}}if(bh.lumineTimer>0){bh.lumineTimer=Math.max(0,bh.lumineTimer-dt);if(bh.lumineTimer===0)bh.lumineStacks=0;}if(bh.isFinalBoss){const ba=Math.atan2(player.y-bh.y,player.x-bh.x);bh.x+=Math.cos(ba)*18*dt;bh.y+=Math.sin(ba)*18*dt;bh.x=Math.max(65,Math.min(W-65,bh.x));bh.y=Math.max(65,Math.min(H-65,bh.y));}const killGrowth=1+Math.min(1.35,(bh.kills||0)*.09);const growthTime=Math.min(150,bh.age*killGrowth);bh.r=Math.min(bh.baseR+(bh.elite?24:19),bh.baseR+growthTime*(bh.elite?.16:.13));bh.dangerRadius=Math.min(bh.elite?252:232,(bh.elite?190:172)+growthTime*(bh.elite?.40:.36));let dx=bh.x-player.x,dy=bh.y-player.y,d=Math.hypot(dx,dy)||1;const gravityRange=255+Math.min(45,growthTime*.3);if(d<gravityRange){let force=(1-d/gravityRange)*(bh.elite?145:120);player.x+=dx/d*force*dt;player.y+=dy/d*force*dt;}if(d<bh.dangerRadius){bh.gravityTick-=dt;if(bh.gravityTick<=0){bh.gravityTick=bh.isFinalBoss?.8:bh.elite?1.05:1.4;damagePlayer((bh.isFinalBoss?21:bh.elite?16:10)*aetherRendAttackMultiplier(bh));burst(player.x,player.y,bh.elite?'#ff72bd':'#bb85ff',8);notify(bh.elite?'ELITE GRAVITY SURGE':'GRAVITY PULSE');}}if(d<bh.r+player.r+4&&(player.contactInv||0)<=0){player.contactInv=1.5;damagePlayer((bh.isFinalBoss?36:22+room*1.2+(level-1)*1.5)*aetherRendAttackMultiplier(bh));}if((roomType==='miniboss')&&bh.hp>0&&!bh.shieldTriggered&&bh.hp<=bh.maxHp*.30){bh.shieldTriggered=true;bh.shieldMax=Math.round(bh.maxHp*.50);bh.shieldHp=bh.shieldMax;burst(bh.x,bh.y,'#a8f6ff',30);sfx('ultimate');notify('MINIBOSS AEGIS · 50% HP SHIELD');}bh.spin+=dt;bh.fire-=dt;if(bh.fire<=0&&roomTime>1.5){bh.fire=bh.isFinalBoss?.95:bh.elite?1.05:1.65;let a=Math.atan2(player.y-bh.y,player.x-bh.x);for(let j=0;j<(bh.isFinalBoss?9:bh.elite?5:3);j++){let aa=a+(j-((bh.isFinalBoss?9:bh.elite?5:3)-1)/2)*(bh.isFinalBoss?.18:.22);enemyShots.push({x:bh.x+Math.cos(aa)*bh.r,y:bh.y+Math.sin(aa)*bh.r,vx:Math.cos(aa)*(bh.isFinalBoss?205:bh.elite?190:150),vy:Math.sin(aa)*(bh.isFinalBoss?205:bh.elite?190:150),r:bh.isFinalBoss?5:4,life:3,damage:(12*(1+room*.02+(level-1)*.025))*aetherRendAttackMultiplier(bh),color:bh.isFinalBoss?'#ff79c6':bh.elite?'#ff72bd':'#bb85ff'})}}
spawnTimer-=dt;const hostileCap=currentWorld===-1?3:Math.min(30,4+Math.floor(room/2.5)+Math.floor(currentWorld/1)+(room>=10?2:0)+(roomType==='escort'?7:0)+(roomType==='multiObjective'?9:0)+(roomType==='challenge'?4:0));const hordeStillNeedsKills=!['horde','ambush'].includes(roomType)||roomObjective.kills<roomObjective.target;const roomStillNeedsCore=roomType!=='miniboss'||blackHole.hp>0;if(roomType!=='finalboss'&&roomStillNeedsCore&&spawnTimer<=0&&hordeStillNeedsKills&&enemies.filter(e=>!e.isMiniBoss).length<hostileCap){spawnEnemy();spawnTimer=Math.max(.18,(1.6-room*.035)*(roomType==='escort'?.48:roomType==='multiObjective'?.42:roomType==='challenge'?.62:1)*(currentWorld!==-1&&room>=10?Math.max(.65,.85-.02*(room-10)):1)*(roomType==='survival'?Math.max(.48,1-roomTime/roomObjective.duration*.52):roomType==='challenge'?Math.max(.58,1-(roomObjective.kills||0)/Math.max(1,roomObjective.target)*.28):1))}
for(const beam of lasers){beam.life-=dt;beam.tickTimer-=dt;while(beam.ticks>0&&beam.tickTimer<=0){const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;const beamHits=enemies.filter(e=>e.hp>0&&e!==beam.fromEnemy&&pointSegmentDistance(e.x,e.y,beam.x,beam.y,x2,y2)<=e.r+beam.hitRadius).sort((a,b)=>((a.x-beam.x)*beam.vx+(a.y-beam.y)*beam.vy)-((b.x-beam.x)*beam.vx+(b.y-beam.y)*beam.vy));player.novaLaserCritBonus=core?.id==='nova'?beamHits.length*.12:0;let pierceIndex=0;for(const e of beamHits){if(e.hp>0){const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));const lineBonus=player?.voidWeaponPassive==='eventide-array'&&!beam.isSideCannon?(beam.voidWeaponEnhanced?1+4*([.12,.15,.18,.21,.24][rank-1]):1+Math.min(4,pierceIndex)*([.12,.15,.18,.21,.24][rank-1])):1;applyDamage(e,beam.damage*lineBonus,beam.color,true,beam.voidWeaponEnhanced?'EVENTIDE ARRAY · AETHER':'AETHER');pierceIndex++;if(!beam.ricochetChecked&&(beam.ricochetsLeft??(player.ricochet||0))>0){beam.ricochetChecked=true;const next=enemies.filter(o=>o!==e&&o.hp>0&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(e,a)-dist(e,b))[0];if(next){const ra=Math.atan2(next.y-e.y,next.x-e.x),vx=Math.cos(ra),vy=Math.sin(ra),length=dist(e,next)+next.r+8;lasers.push({x:e.x,y:e.y,angle:ra,vx,vy,length,damage:beam.damage*.65,color:beam.color,life:.13,maxLife:.13,ticks:1,tickTimer:0,hitRadius:beam.hitRadius,ricochetsLeft:(beam.ricochetsLeft??(player.ricochet||0))-1,ricochetChecked:false,isRicochet:true,fromEnemy:e});burst(e.x,e.y,beam.color,4)}}if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,beam.damage);if(element?.name==='VOID')applyDamage(e,2,element.color,true,'VOID');}}if(!bh.inactive&&pointSegmentDistance(bh.x,bh.y,beam.x,beam.y,x2,y2)<=bh.r+beam.hitRadius)applyDamage(bh,beam.damage,beam.color,true,'AETHER');player.novaLaserCritBonus=0;beam.ticks--;beam.tickTimer+=.065;} }compactEffectsByLife(lasers);
if(bullets.length){
const projectileCollisionCellSize=128,projectileCollisionGrid=new Map();let maxProjectileRadius=0;for(const projectile of bullets){if(Number.isFinite(projectile.r))maxProjectileRadius=Math.max(maxProjectileRadius,projectile.r);}for(const enemy of enemies){if(enemy.hp<=0)continue;const reach=(enemy.r||0)+maxProjectileRadius,minX=Math.floor((enemy.x-reach)/projectileCollisionCellSize),maxX=Math.floor((enemy.x+reach)/projectileCollisionCellSize),minY=Math.floor((enemy.y-reach)/projectileCollisionCellSize),maxY=Math.floor((enemy.y+reach)/projectileCollisionCellSize);for(let gx=minX;gx<=maxX;gx++){for(let gy=minY;gy<=maxY;gy++){const key=gx+','+gy;let bucket=projectileCollisionGrid.get(key);if(!bucket){bucket=[];projectileCollisionGrid.set(key,bucket);}bucket.push(enemy);}}}
for(let b of bullets){if(b.vengeanceBonusProjectile||(player?.homingProjectiles||0)>0){if(!Object.prototype.hasOwnProperty.call(b,'homingTargetLocked')){b.homingTargetLocked=true;b.homingTarget=getPriorityTarget(player,CORE_TARGET_RANGE,b.hitEnemies||[])||null;b.homingTargetLost=false;}const homingTarget=b.homingTarget;if(homingTarget&&!b.homingTargetLost){if(homingTarget.hp<=0||homingTarget.inactive){b.homingTargetLost=true;b.homingTarget=null;}else{const speed=Math.hypot(b.vx,b.vy)||player.shotSpeed||300,currentAngle=Math.atan2(b.vy,b.vx),targetAngle=Math.atan2(homingTarget.y-b.y,homingTarget.x-b.x),delta=Math.atan2(Math.sin(targetAngle-currentAngle),Math.cos(targetAngle-currentAngle)),turn=Math.max(-5.5*dt,Math.min(5.5*dt,delta)),angle=currentAngle+turn;b.vx=Math.cos(angle)*speed;b.vy=Math.sin(angle)*speed;}}}if(Number.isFinite(b.rangeLeft)){if(b.rangeLeft<=0){b.life=0;continue;}const speed=Math.hypot(b.vx,b.vy)||1,step=Math.min(dt,b.rangeLeft/speed);b.x+=b.vx*step;b.y+=b.vy*step;b.rangeLeft=Math.max(0,b.rangeLeft-speed*step);}else{b.x+=b.vx*dt;b.y+=b.vy*dt;}b.life-=dt;const bulletCellKey=Math.floor(b.x/projectileCollisionCellSize)+','+Math.floor(b.y/projectileCollisionCellSize),collisionCandidates=projectileCollisionGrid.get(bulletCellKey)||[];for(let e of collisionCandidates){if(e.hp>0&&!(b.hitEnemies||[]).includes(e)&&dist(b,e)<e.r+b.r){(b.hitEnemies||(b.hitEnemies=[])).push(e);if(player?.homingProjectiles&&b.pierce>0)b.homingTarget=null;if(core?.id==='elemental'&&b.prismElement){const boosted=(player.elementalEmpowerTimer||0)>0;applyElementalStrike(e,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK');applyElementalAutoSplash(e,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));}else{if(b.fromVoidWeapon){applyDamage(e,b.damage,b.color,true,'INFERNAL BARRAGE');e.burn=Math.max(e.burn||0,2.6);e.burnDps=Math.max(e.burnDps||0,Math.max(8,(player.damage||10)*.45)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;e.burnPending=0;const splashRadius=62;for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=splashRadius){applyDamage(nearby,b.damage*.45,'#ff9c65',false,'INFERNAL BARRAGE SPLASH');nearby.burn=Math.max(nearby.burn||0,2);nearby.burnDps=Math.max(nearby.burnDps||0,(player.damage||10)*.24);nearby.burnFx=0;}}burst(e.x,e.y,'#ff5a36',9);}else{if(b.type==='aether')player.novaLaserCritBonus=(b.aetherPierceCount||0)*.12;applyDamage(e,b.damage,b.color,true,b.type==='aether'?'AETHER':b.vengeanceBlade?'CRIMSON REAVER':'',(!!b.forceCrit||(core?.id==='frost'&&(player?.frostEmpowerTimer||0)>0)));if(b.frostEmpowered){skillFx.push({type:'frostEmpoweredBurst',x:e.x,y:e.y,life:.32,max:.32,radius:34});for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=(nearby.r||8)+68){applyDamage(nearby,b.damage*.65,'#baf6ff',false,'CRYSTAL SPLINTER',true);nearby.slow=Math.max(nearby.slow||0,1.4);nearby.frostStacks=Math.min(5,(nearby.frostStacks||0)+1);}}}if(b.type==='aether'){player.novaLaserCritBonus=0;b.aetherPierceCount=(b.aetherPierceCount||0)+1;if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);}}if(b.vengeanceBlade){e.bleedStacks=Math.min(3,(e.bleedStacks||0)+1);e.bleedDuration=3;e.bleedDps=Math.max(e.bleedDps||0,player.damage*.35);if(!(e.bleedTick>0))e.bleedTick=.5;if(!b.vengeanceBonusProjectile){player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;if(player.vengeanceAutoHitCount>=2){player.vengeanceAutoHitCount=0;const bonusTarget=enemies.filter(o=>o.hp>0&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);if(bonusTarget){const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;for(let shot=0;shot<bonusCount;shot++){const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;bullets.push({x:originX,y:originY,vx:Math.cos(angle)*player.shotSpeed*.9,vy:Math.sin(angle)*player.shotSpeed*.9,r:2.5,life:2,rangeLeft:CORE_TARGET_RANGE*1.5,damage:player.damage,color:'#ff304f',type:'crimson',pierce:1,hitEnemies:[],vengeanceBlade:true,vengeanceBonusProjectile:true,homingTarget:bonusTarget,homingTargetLocked:true,homingTargetLost:false});}}}}burst(e.x,e.y,'#ff304f',10);burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);skillFx.push({type:'vengeanceCrescentImpact',x:e.x,y:e.y,life:.30,max:.30,radius:Math.max(24,e.r*1.9),color:'#ff304f'});for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=76&&!(b.hitEnemies||[]).includes(nearby)){(b.hitEnemies||(b.hitEnemies=[])).push(nearby);applyDamage(nearby,b.damage*.62,'#ff526b',true,'CRIMSON REAVER CLEAVE');burst(nearby.x,nearby.y,'#ff526b',5);}}}if(b.elementalSummon&&b.sourceCore==='ember'){e.burn=Math.max(e.burn||0,3);e.burnDps=Math.max(e.burnDps||0,b.damage*.22);burst(e.x,e.y,'#ff4b2e',5);}if(b.elementalSummon&&b.sourceCore==='frost'){e.frostStacks=(e.frostStacks||0)+1;e.slow=Math.max(e.slow||0,1.8);if(e.frostStacks>=5){e.frostStacks=0;e.frozen=Math.max(e.frozen||0,1.15);applyDamage(e,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');burst(e.x,e.y,'#e8fdff',9);}else burst(e.x,e.y,'#8cecff',4);}}if(b.natureDroneVine){e.vineBound=Math.max(e.vineBound||0,2);skillFx.push({type:'natureVine',x:b.x,y:b.y,tx:e.x,ty:e.y,life:.22,max:.22});skillFx.push({type:'vineImpact',x:e.x,y:e.y,life:.28,max:.28,radius:e.r+10});burst(e.x,e.y,'#70e58a',5);}if((b.ricochetsLeft??(player.ricochet||0))>0){const remainingBounces=(b.ricochetsLeft??(player.ricochet||0))-1;const next=enemies.filter(o=>o!==e&&o.hp>0&&!(b.hitEnemies||[]).includes(o)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,c)=>dist(e,a)-dist(e,c))[0];if(next){const ra=Math.atan2(next.y-e.y,next.x-e.x);bullets.push({x:e.x,y:e.y,vx:Math.cos(ra)*Math.max(250,player.shotSpeed*1.25),vy:Math.sin(ra)*Math.max(250,player.shotSpeed*1.25),r:b.r,damage:b.damage*.65,color:b.color,type:b.type,life:1.25,rangeLeft:Math.min(RICOCHET_LINK_RANGE,dist(e,next)+next.r+8),pierce:0,hitEnemies:[e],ricochetsLeft:remainingBounces,isRicochet:true,homingTarget:player?.homingProjectiles?next:null,homingTargetLocked:!!player?.homingProjectiles,homingTargetLost:false});burst(e.x,e.y,b.color,4)}}if((b.pierce||0)>0)b.pierce--;else b.life=0;if(core?.id==='ember'||element?.name==='FIRE'){e.burn=Math.max(e.burn||0,core?.id==='ember'?2.4:2.1);e.burnDps=Math.max(e.burnDps||0,(core?.id==='ember'?8:10)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;e.burnPending=0;} if(element?.name==='FROST'||core?.id==='frost'){if(core?.id==='frost'&&player?.voidWeaponPassive==='stillpoint'&&(e.frozen||0)>0&&!b.fromVoidWeapon){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));const shatterDamage=player.damage*([1,1.25,1.5,1.75,2][rank-1]);applyDamage(e,shatterDamage,'#e8fdff',false,'GLACIAL SHATTER');skillFx.push({type:'frostPulse',x:e.x,y:e.y,life:.32,max:.32,radius:(e.r||10)+35,color:'#8cecff'});burst(e.x,e.y,'#e8fdff',12);const chill=[1,1,2,2,3][rank-1];for(const nearby of enemies){if(nearby.hp>0&&dist(e,nearby)<=(e.r||10)+45){nearby.frostStacks=(nearby.frostStacks||0)+chill;nearby.slow=Math.max(nearby.slow||0,1.5);if(nearby.frostStacks>=5){nearby.frostStacks=0;nearby.frozen=Math.max(nearby.frozen||0,1.25);}}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(e,blackHole)<=(e.r||10)+45){blackHole.frostStacks=(blackHole.frostStacks||0)+chill;blackHole.slow=Math.max(blackHole.slow||0,1.5);}}e.frostStacks=(e.frostStacks||0)+1;e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);e.iced=true;if(e.frostStacks>=5){e.frostStacks=0;e.frozen=Math.max(e.frozen||0,1.25);e.slow=Math.max(e.slow||0,1.25);notify('FROZEN · '+e.type.toUpperCase());burst(e.x,e.y,'#c9f8ff',10)}else burst(e.x,e.y,'#8cecff',5);}skillFx.push({type:'autoAttackImpact',x:e.x,y:e.y,life:.22,max:.22,radius:Math.max(10,(e.r||8)+5),color:b.color||'#8cecff'});burst(e.x,e.y,b.color||'#8cecff',5);if(core?.id==='remielle')applyLumineBuildup(e);if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,b.damage);if(element?.name==='VOID'){applyDamage(e,2,element.color,true,'VOID');}burst(b.x,b.y,b.color,3);break}}if(!bh.inactive&&dist(b,bh)<bh.r+b.r+2){if(core?.id==='elemental'&&b.prismElement){const boosted=(player.elementalEmpowerTimer||0)>0;applyElementalStrike(bh,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK');applyElementalAutoSplash(bh,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));}else applyDamage(bh,b.damage,b.color,true,b.vengeanceBlade?'CRIMSON REAVER':'');if(b.vengeanceBlade){if(!b.vengeanceBonusProjectile){player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;if(player.vengeanceAutoHitCount>=2){player.vengeanceAutoHitCount=0;const bonusTarget=enemies.filter(o=>o.hp>0&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);if(bonusTarget){const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;for(let shot=0;shot<bonusCount;shot++){const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;bullets.push({x:originX,y:originY,vx:Math.cos(angle)*player.shotSpeed*.9,vy:Math.sin(angle)*player.shotSpeed*.9,r:2.5,life:2,rangeLeft:CORE_TARGET_RANGE*1.5,damage:player.damage,color:'#ff304f',type:'crimson',pierce:1,hitEnemies:[],vengeanceBlade:true,vengeanceBonusProjectile:true,homingTarget:bonusTarget,homingTargetLocked:true,homingTargetLost:false});}}}}burst(bh.x,bh.y,'#ff304f',12);burst(bh.x+rand(-5,5),bh.y+rand(-5,5),'#ffd3dc',4);skillFx.push({type:'vengeanceCrescentImpact',x:bh.x,y:bh.y,life:.30,max:.30,radius:Math.max(28,bh.r*.7),color:'#ff304f'});}if(b.elementalSummon&&b.sourceCore==='ember'){bh.burn=Math.max(bh.burn||0,3);bh.burnDps=Math.max(bh.burnDps||0,b.damage*.22);burst(bh.x,bh.y,'#ff4b2e',5);}if(b.elementalSummon&&b.sourceCore==='frost'){bh.frostStacks=(bh.frostStacks||0)+1;bh.slow=Math.max(bh.slow||0,1.8);if(bh.frostStacks>=5){bh.frostStacks=0;bh.frozen=Math.max(bh.frozen||0,1.15);applyDamage(bh,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');burst(bh.x,bh.y,'#e8fdff',9);}else burst(bh.x,bh.y,'#8cecff',4);}skillFx.push({type:'autoAttackImpact',x:bh.x,y:bh.y,life:.22,max:.22,radius:Math.max(14,(bh.r||12)*.45),color:b.color||'#8cecff'});burst(bh.x,bh.y,b.color||'#8cecff',6);if(core?.id==='remielle')applyLumineBuildup(bh);b.life=0;burst(b.x,b.y,b.color,3)}}for(const b of bullets){if((b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10)&&!b.despawnFx){b.despawnFx=true;skillFx.push({type:'autoProjectileFade',x:b.x,y:b.y,angle:Math.atan2(b.vy,b.vx),life:.22,max:.22,color:b.color||'#8cecff',shape:b.type||'default'});}}bullets=bullets.filter(b=>b.life>0&&b.x>-10&&b.x<W+10&&b.y>-10&&b.y<H+10);

}
// Wardens only need the grid on a shield pulse.
const wardenAuraCellSize=112;
const wardenAuraGrid=enemies.some(e=>e.role==='warden'&&e.hp>0&&e.shieldPulse<=dt)?new Map():null;
if(wardenAuraGrid)for(const enemy of enemies){if(enemy.hp<=0)continue;const gx=Math.floor(enemy.x/wardenAuraCellSize),gy=Math.floor(enemy.y/wardenAuraCellSize),key=gx+','+gy;let bucket=wardenAuraGrid.get(key);if(!bucket){bucket=[];wardenAuraGrid.set(key,bucket);}bucket.push(enemy);}
for(let e of enemies){if(e.rooted>0)e.rooted=Math.max(0,e.rooted-dt);if(e.hp<=0)continue;if(e.isMiniBoss){e.minionTimer=(e.minionTimer??2.2)-dt;if(e.minionTimer<=0){e.minionTimer=4.2;if(enemies.filter(m=>m.hp>0&&m.guardianMinion).length<8){spawnBossMinion('mini');burst(e.x,e.y,e.color||'#a8f6ff',12);skillFx.push({type:'bossSummonPulse',x:e.x,y:e.y,life:.55,max:.55,radius:42,color:e.color||'#a8f6ff'});sfx('portal');notify('MINI-BOSS · CORE WARDENS SUMMONED');}}if(!e.shieldTriggered&&e.hp<=e.maxHp*.55){e.shieldTriggered=true;e.shieldMax=Math.round(e.maxHp*.40);e.shieldHp=e.shieldMax;e.shieldPulse=0;burst(e.x,e.y,'#a8f6ff',32);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.8,max:.8,radius:62,color:e.color||'#a8f6ff'});sfx('ultimate');notify('MINI-BOSS AEGIS · 40% SHIELD ACTIVE');}if(e.shieldTriggered&&(e.shieldHp||0)<=0&&e.hp>0){e.shieldCooldown=(e.shieldCooldown??rand(8,12))-dt;if(e.shieldCooldown<=0&&e.shieldRecasts<2){e.shieldRecasts=(e.shieldRecasts||0)+1;e.shieldMax=Math.round(e.maxHp*(e.shieldRecasts===1?.24:.18));e.shieldHp=e.shieldMax;e.shieldPulse=0;e.shieldCooldown=rand(9,13);burst(e.x,e.y,e.color||'#a8f6ff',24);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.75,max:.75,radius:68,color:e.color||'#a8f6ff'});sfx('ultimate');notify(`MINI-BOSS AEGIS · ${Math.round(e.shieldMax/e.maxHp*100)}% SHIELD REACTIVATED`);}}if((e.shieldHp||0)>0)e.shieldPulse=(e.shieldPulse||0)+dt*5;}if(e.novaVuln>0)e.novaVuln=Math.max(0,e.novaVuln-dt);if(e.lumineTimer>0){e.lumineTimer=Math.max(0,e.lumineTimer-dt);if(e.lumineTimer===0)e.lumineStacks=0;}if(e.voidflareDotTimer>0){e.voidflareDotTimer=Math.max(0,e.voidflareDotTimer-dt);e.voidflareDotTick=(e.voidflareDotTick||0)+dt;if(e.voidflareDotTick>=.5){const ticks=Math.floor(e.voidflareDotTick/.5);e.voidflareDotTick-=ticks*.5;const dot=(e.voidflareDotDps||0)*.5*ticks; if(dot>0){applyDamage(e,dot,'#ff9ed8',false,'VOID BURST');burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ffd8f0',1);}}}if((e.lightCrystalWaveDotTimer||0)>0){e.lightCrystalWaveDotTimer=Math.max(0,e.lightCrystalWaveDotTimer-dt);e.lightCrystalWaveDotTick=(e.lightCrystalWaveDotTick??.5)-dt;if(e.lightCrystalWaveDotTick<=0){e.lightCrystalWaveDotTick+=.5;applyDamage(e,(e.lightCrystalWaveDotDps||0)*.5,'#ffb9e9',false,'CRYSTAL WAVE DOT');}}if((e.bleedDuration||0)>0){e.bleedDuration=Math.max(0,e.bleedDuration-dt);e.bleedTick=(e.bleedTick??.5)-dt;if(e.bleedTick<=0){const bleedDamage=(e.bleedDps||0)*.5*Math.max(1,e.bleedStacks||1);if(bleedDamage>0&&e.hp>0){applyDamage(e,bleedDamage,'#ff304f',false,'BLEED');burst(e.x,e.y,'#ff304f',10);burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);}e.bleedTick=.5;}if(e.bleedDuration<=0){e.bleedStacks=0;e.bleedDps=0;}}if(e.burn>0){e.burn-=dt;const dot=(e.burnDps||8)*dt*Math.max(1,e.burnStacks||1);if(e.burn<=0)e.burnStacks=0;e.hp-=dot;e.burnPending=(e.burnPending||0)+dot;e.burnTick=(e.burnTick||0)-dt;if(e.burnTick<=0){floatDamage(e.x,e.y,e.burnPending,'#ff9c65',false,'BURN');e.burnPending=0;e.burnTick=.28;}e.burnFx=(e.burnFx||0)-dt;if(e.burnFx<=0){e.burnFx=.12;burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ff6b32',2);if(Math.random()<.65)burst(e.x+rand(-e.r,e.r),e.y-e.r,'#ffc45c',1)}}if(e.vineBound>0)e.vineBound=Math.max(0,e.vineBound-dt);if(e.slow>0)e.slow=Math.max(0,e.slow-dt);if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);if(e.stunned>0)e.stunned=Math.max(0,e.stunned-dt);const liveNatureDrones=core?.id==='nature'?natureDrones.filter(d=>d.hp>0):[];if(e.natureTargetDroneId===undefined&&liveNatureDrones.length&&Math.random()<.48)e.natureTargetDroneId=liveNatureDrones[Math.floor(Math.random()*liveNatureDrones.length)].id;let enemyTarget=['defense','escort'].includes(roomType)&&defenseShip?defenseShip:player;if(core?.id==='nature'&&liveNatureDrones.length&&e.natureTargetDroneId!==undefined){const chosen=liveNatureDrones.find(d=>d.id===e.natureTargetDroneId);if(chosen)enemyTarget=chosen;else{e.natureTargetDroneId=undefined;}}const targetX=enemyTarget.x,targetY=enemyTarget.y;let ex=targetX-e.x,ey=targetY-e.y,el=Math.hypot(ex,ey)||1;if(hardModeActive()&&!e.isMiniBoss&&!e.isFinalBoss&&e.role!=='warden'){if((e.hardShieldActive||0)>0){e.hardShieldActive=Math.max(0,e.hardShieldActive-dt);if(e.hardShieldActive===0){e.shieldHp=0;e.shieldMax=0;e.hardShieldTimer=e.hardShieldCycle||rand(11,15);}}else{e.hardShieldTimer=(e.hardShieldTimer??rand(5,9))-dt;if(e.hardShieldTimer<=0){e.hardShieldMax=Math.round(e.maxHp*.22);e.shieldMax=Math.max(e.shieldMax||0,e.hardShieldMax);e.shieldHp=Math.max(e.shieldHp||0,e.hardShieldMax);e.hardShieldActive=2.8;e.hardShieldCycle=rand(11,15);e.shieldPulse=0;burst(e.x,e.y,'#ffe38a',9);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.55,max:.55,radius:34,color:'#ffe38a'});}}}const moveFactor=(e.frozen>0||e.stunned>0||e.vineBound>0)?0:e.slow>0?.55:1;
if(e.frozen<=0&&(e.stunned||0)<=0){if(e.role==='miniboss'){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt;e.cd-=dt;if(e.cd<=0){e.cd=1.65;const aim=Math.atan2(targetY-e.y,targetX-e.x);for(let k=0;k<5;k++){const aa=aim+(k-2)*.22;enemyShots.push({x:e.x+Math.cos(aa)*e.r,y:e.y+Math.sin(aa)*e.r,vx:Math.cos(aa)*165,vy:Math.sin(aa)*165,r:4,life:3,color:e.color,damage:14+room*.45});}}}
else if(e.role==='artillery'){if(el>235){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<175){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}if(e.telegraph>0){e.telegraph-=dt;if(e.telegraph<=0){const aa=e.aimAngle||Math.atan2(targetY-e.y,targetX-e.x);enemyShots.push({x:e.x,y:e.y,vx:Math.cos(aa)*145,vy:Math.sin(aa)*145,r:5,life:4,color:e.color,damage:e.damage*1.15});e.cd=2.8;}}else{e.cd-=dt;if(e.cd<=0){e.aimAngle=Math.atan2(targetY-e.y,targetX-e.x);e.aimX=targetX;e.aimY=targetY;e.telegraph=.9;e.cd=3.7;}}}
else if(e.role==='rammer'){if(e.chargeWindup>0){e.chargeWindup-=dt;if(e.chargeWindup<=0)e.chargeTime=.48;}else if(e.chargeTime>0){e.chargeTime-=dt;e.x+=e.chargeVx*dt;e.y+=e.chargeVy*dt;if(e.chargeTime<=0){e.chargeVx=0;e.chargeVy=0;e.cd=1.8;}}else{e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt;e.cd-=dt;if(e.cd<=0){e.chargeWindup=.58;e.chargeX=targetX;e.chargeY=targetY;const ca=Math.atan2(e.chargeY-e.y,e.chargeX-e.x);const chargeSpeed=e.speed*3.25;e.chargeVx=Math.cos(ca)*chargeSpeed;e.chargeVy=Math.sin(ca)*chargeSpeed;e.cd=2.8;}}}
else if(e.role==='shooter'){if(el>175){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<125){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}e.cd-=dt;if(e.cd<=0){e.cd=2.2;enemyShots.push({x:e.x,y:e.y,vx:ex/el*115,vy:ey/el*115,r:3,life:3,color:'#ff9d83',damage:e.damage});}}
else if(e.role==='warden'){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt;e.shieldPulse-=dt;if(wardenAuraGrid&&e.shieldPulse<=0){e.shieldPulse=2.8;const cellX=Math.floor(e.x/wardenAuraCellSize),cellY=Math.floor(e.y/wardenAuraCellSize),auraRadiusSq=112*112;for(let gx=cellX-2;gx<=cellX+2;gx++){for(let gy=cellY-2;gy<=cellY+2;gy++){const bucket=wardenAuraGrid.get(gx+','+gy);if(!bucket)continue;for(const ally of bucket){if(ally===e||ally.hp<=0||ally.isMiniBoss)continue;const dx=ally.x-e.x,dy=ally.y-e.y;if(Math.abs(dx)>=112||Math.abs(dy)>=112||dx*dx+dy*dy>=auraRadiusSq)continue;ally.shieldMax=Math.max(ally.shieldMax||0,ally.maxHp*.18);ally.shieldHp=Math.min(ally.shieldMax,Math.max(ally.shieldHp||0,ally.maxHp*.18));}}}burst(e.x,e.y,'#b8a0ff',7);}}
else{const flank=e.role==='hunter'?Math.sin(roomTime*3+(e.x+e.y)*.02)*24:0;e.x+=((ex/el)*e.speed*moveFactor-(ey/el)*flank*.45)*dt;e.y+=((ey/el)*e.speed*moveFactor+(ex/el)*flank*.45)*dt;}
if(['defense','escort'].includes(roomType)&&defenseShip&&dist(e,defenseShip)<e.r+defenseShip.r){defenseShip.hp=Math.max(0,defenseShip.hp-(e.damage||18)*.42*dt*(challengeModifier?.enemyDamage||1));if(defenseShip.hp<=0){failDefense();return;}}if(dist(e,player)<e.r+player.r+2)enemyContactDamage(e)}}
for(let e of enemies){if(e.hp<=0&&!e.dead){e.dead=true;killEnemy(e)}}enemies=enemies.filter(e=>e.hp>0);if(['horde','ambush'].includes(roomType)&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();return}
for(let b of enemyShots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let droneHit=false;if(core?.id==='nature'){for(const d of natureDrones){if(d.hp>0&&dist(b,d)<b.r+9){d.hp=Math.max(0,d.hp-(b.damage??10));burst(d.x,d.y,'#ff9d83',3);b.life=0;droneHit=true;break;}}}if(!droneHit&&dist(b,player)<b.r+player.r){damagePlayer((b.damage??(12*(1+room*.02+(level-1)*.025)))*(challengeModifier?.enemyDamage||1));b.life=0}if(['defense','escort'].includes(roomType)&&defenseShip&&dist(b,defenseShip)<b.r+defenseShip.r){defenseShip.hp=Math.max(0,defenseShip.hp-5);b.life=0;if(defenseShip.hp<=0){failDefense();return}}let dd=dist(b,bh);if(!bh.inactive&&dd<bh.r+b.r)b.life=0}enemyShots=enemyShots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
if(bh.hp<=0&&state==='playing'&&!enemies.some(e=>e.isMiniBoss&&e.hp>0)){bh.hp=0;beginCoreCollapse()}for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);updateUI()}

let lastPaint=-Infinity,paintedState,paintedPreview;
// Only repaint the small portrait on menu frames. The paused arena stays asleep.
let portraitFrame=-1;
function frame(t){
 const dt=Math.max(0,Math.min(.033,(t-last)/1000||0));
 last=t;
 const active=shouldSimulate(state,roomTransition,ultimateCinematic);
 if(active){
  combatVisuals.advance(dt,player,reducedMotion.matches);
  update(dt);
 }
 if(state==='coreselect'&&coreMedia.art){
  const next=frameNumber(t*.001,14,reducedMotion.matches,coreFrames);
  if(portraitFrame!==next||canvasDirty){
   const art=coreMedia.art.get(cores[$('modal').dataset.selectedCore]?.id);
   if(art?.portrait.isConnected){
    const g=art.portrait.getContext('2d');
    g.clearRect(0,0,art.portrait.width,art.portrait.height);
    drawFrame(g,art.preview,next,0,0,art.portrait.width);
   }
   portraitFrame=next;
  }
 }
 const changed=canvasDirty||paintedState!==state||paintedPreview!==hoveredWorldPreview;
 if(shouldPaint(state,t-lastPaint,changed,active,reducedMotion.matches)){
  renderHud();
  draw();
  canvasDirty=false;
  paintedState=state;
  paintedPreview=hoveredWorldPreview;
  lastPaint=t;
 }
 requestAnimationFrame(frame);
}


// RUNTIME MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData))}catch(e){}}

function applyUiScale(value=saveData.uiScale){
 const preference=Math.max(.8,Math.min(1.5,Number(value)||1));
 saveData.uiScale=preference;
 uiScale=uiZoom(innerWidth,innerHeight,preference);
 document.documentElement.style.setProperty('--ui-scale',String(uiScale));
 document.querySelector('.wrap').style.zoom=String(uiScale);
 return preference;
}

function reflowRoom(oldWidth,oldHeight){
 if(oldWidth===W&&oldHeight===H)return;
 const activeMaze=roomType==='lockdown'?keyMaze:null;
 reflowArena(oldWidth,oldHeight,W,H,[
  [player,blackHole,defenseShip,cargoRoute?.from,cargoRoute?.to,portalTransition,
   player?.roomEntry,player?.portalDeparture,player?.portalArrival,movement.touch,combatVisuals.ultimateCast],
  escortRoute?.points,objectiveNodes,keyNodes,portals,enemies,environmentHazards,enemyShots,
  bullets,lasers,lightningArcs,skillMissiles,skillFx,ultFx,featherTraps,elementalSummons,natureDrones,
  companionCombatState.projectiles,particles,damageTexts,dashTrails,xpDrops,stars
 ],activeMaze,player);
 combatVisuals.lastX=combatVisuals.lastY=null;
 if(activeMaze&&player?.roomEntry){
  player.roomEntry.targetX=activeMaze.start.x;
  player.roomEntry.targetY=activeMaze.start.y;
 }
}

function fitGameScreen(){
 const oldWidth=W,oldHeight=H;
 applyUiScale();
 resizeGameCanvas();
 reflowRoom(oldWidth,oldHeight);
 const target=Math.max(145,Math.ceil(W*H/6200));
 while(stars.length<target)stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()<.85?1:2,a:rand(.15,.8),p:rand(0,6)});
 stars.length=target;
 const selected=document.querySelector('#modal .world-holo-track .active');
 if(selected)revealSelection(selected,true);
}
fitGameScreen();
window.addEventListener('resize',fitGameScreen);
reducedMotion.addEventListener('change',()=>{canvasDirty=true;});

prewarmRenderAssets();
setupInputHandlers();
setupTooltipHandlers();
setupCombatHudHandlers();
hud.ultimateHud.onclick=()=>{sfx('ui');castUltimate();};
hud.skillHud.onclick=()=>{sfx('ui');useCoreSkill();};
hud.dashHud.onclick=performDash;
hud.pauseBtn.onclick=()=>{sfx('ui');pauseGame();};
showMainMenu();
requestAnimationFrame(frame);
window.__voidLoaderReady?.();



})();
